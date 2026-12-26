---
title: Retrouver ses notes avec l’IA
description: Créez un index local avec Python et SQLite pour que vos assistants de programmation retrouvent les mêmes décisions.
---

# Retrouver ses notes avec l’IA { #serveur-mcp-de-memoire-partagee-sur-sqlite }

Vous changez d’assistant de programmation ? Donnez-lui accès aux décisions de la veille. Un script Python indexe les fichiers de votre choix dans SQLite, une base de données stockée dans un fichier local. Les assistants peuvent y faire une recherche et demander un résumé du projet. Les deux fonctions sont en lecture seule.

**Faites le test en local** avec Bash, Git et Python 3.11 ou plus récent sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL). La bibliothèque standard suffit. Le test dans le terminal ne nécessite ni compte IA, ni paquet Python supplémentaire, ni serveur externe.

!!! info "Vérifier votre installation"
    SQLite doit prendre en charge la recherche en texte intégral (FTS5, Full-Text Search version 5). La première commande doit indiquer une version au moins égale à 3.11 et la seconde se terminer sans erreur.

    1. `PY3="$(command -v python3)" && "$PY3" --version`
    2. `python3 -c "import sqlite3; sqlite3.connect(':memory:').execute('CREATE VIRTUAL TABLE t USING fts5(x)')"`

    Si `/usr/bin/python3` désigne une version plus ancienne, comme Python 3.9 sur certains Mac, sélectionnez Python 3.11 ou plus récent et refaites les vérifications. Utilisez le chemin absolu indiqué par `echo "$PY3"` dans les quatre configurations et le test en terminal. Pour vérifier la suppression des données, installez `sqlite3` et `strings` (GNU `binutils` sous Linux ou Xcode Command Line Tools sous macOS).

Le **Model Context Protocol (MCP)** permet à un assistant d’appeler des outils locaux. Claude Code, OpenAI Codex CLI, Gemini CLI et OpenCode le prennent en charge. Tout autre client peut convenir s’il échange les requêtes et les réponses via l’entrée et la sortie standard (`stdio`). JSON-RPC (JavaScript Object Notation Remote Procedure Call) définit comment associer chaque réponse à sa requête dans un texte structuré.

Regroupez dans une même base uniquement les fichiers qui peuvent être partagés avec les mêmes personnes. Réservez la lecture et l’écriture au propriétaire (`0600`).

## Que perd-on en changeant d’assistant ? { #probleme }

Chaque CLI (interface en ligne de commande) de codage IA conserve son propre historique de session isolé. Quand vous passez de Claude Code à Codex CLI, ou que vous ouvrez une nouvelle session le lendemain, le nouvel agent démarre sans aucune mémoire des décisions d'architecture, de l'état du projet ou des bogues résolus la veille.

Sans index local partagé, deux défauts prévisibles surviennent :

1. **Redécouvertes répétées :** Chaque agent lance `grep` et relit dix fichiers Markdown depuis zéro, brûlant des jetons de contexte et répétant d'anciennes erreurs.
2. **Dumps de contexte obèses :** Coller des manuels complets ou des journaux de discussion dans les prompts système gonfle chaque tour et chasse le vrai code que vous voulez modifier.

## Comment fonctionnent la recherche et les résumés ? { #ce-qui-fonctionne-vraiment }

Indexez uniquement les fichiers texte compacts et riches en signal que vous maintenez déjà (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `README.md`, `SKILL.md`, runbooks, journaux de décisions closes et commits Git marqués d'un ADR, Architecture Decision Record) dans une unique base locale SQLite FTS5, puis exposez deux outils sobres en lecture seule via un serveur MCP JSON-RPC 2.0 sur `stdio` :

- `search(query, limit)` : renvoie des extraits FTS5 classés par BM25 (un score standard de pertinence pour la recherche plein texte) avec les chemins de fichiers source et les titres de sections.
- `brief(project)` : renvoie une fiche projet strictement plafonnée (`<= 5 Ko`, soit 5 120 octets) combinant la vue d'ensemble du projet, l'état courant et les décisions récentes.

Deux pragmas SQLite assurent la sécurité des lectures et écritures concurrentes : **WAL** (Write-Ahead Logging, qui laisse plusieurs lecteurs interroger pendant que l'indexeur valide) et **`busy_timeout`** (combien de millisecondes SQLite attend un verrou d'écriture avant de renvoyer une erreur).

```mermaid
flowchart LR
    FILES["Docs texte du dépôt<br/>(PROJECT.md, STATE.yaml, AGENTS.md, runbooks)"] -->|"index_memory.py<br/>(cron ou hook git)"| DB["memory.db<br/>(SQLite FTS5, WAL, chmod 0600)"]
    DB -->|"Requêtes lecture seule<br/>(busy_timeout=5000)"| MCP["memory_mcp.py<br/>(MCP stdio en stdlib Python)"]
    MCP -->|"search() et brief() <= 5 Ko"| CLIENTS["Claude Code / Codex CLI /<br/>Gemini CLI / OpenCode"]
```

## Créer et tester l’index { #configuration-et-commandes }

### 1. Indexer les fichiers du projet { #1-schema-sqlite-fts5-minimal-et-indexeur }

Exécutez `mkdir -p ~/.local/bin`, puis enregistrez le script sous `~/.local/bin/index_memory.py`. Examinez les répertoires choisis. Les fichiers retenus et les titres des commits Git peuvent contenir du texte privé. Le nom et la taille ne suffisent pas à repérer les secrets.

```python
#!/usr/bin/env python3
"""Index high-signal Markdown and YAML project docs into SQLite FTS5."""
from __future__ import annotations

import argparse
import hashlib
import os
import sqlite3
import subprocess
import time
from pathlib import Path

TARGET_NAMES = {
    "PROJECT.md",
    "STATE.yaml",
    "AGENTS.md",
    "README.md",
    "SKILL.md",
    "DECISIONS.md",
}
TARGET_DIRS = {"runbooks", "decisions", "adr"}
SKIP_PARTS = {".git", "node_modules", ".venv", "venv", "__pycache__", "dist", "build"}
MAX_FILE_BYTES = 256_000


def init_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    # Create file with 0600 permissions before SQLite writes data
    fd = os.open(db_path, os.O_CREAT | os.O_RDWR, 0o600)
    os.close(fd)
    os.chmod(db_path, 0o600)

    conn = sqlite3.connect(db_path, timeout=5.0)
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA busy_timeout = 5000;")
    conn.execute("PRAGMA secure_delete = ON;")
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS docs (
            id INTEGER PRIMARY KEY,
            path TEXT UNIQUE NOT NULL,
            project TEXT NOT NULL,
            kind TEXT NOT NULL,
            sha256 TEXT NOT NULL,
            mtime REAL NOT NULL,
            body TEXT NOT NULL
        );

        CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
            path,
            project,
            kind,
            body,
            content='docs',
            content_rowid='id',
            tokenize='porter unicode61'
        );

        CREATE TRIGGER IF NOT EXISTS docs_ai AFTER INSERT ON docs BEGIN
            INSERT INTO docs_fts(rowid, path, project, kind, body)
            VALUES (new.id, new.path, new.project, new.kind, new.body);
        END;

        CREATE TRIGGER IF NOT EXISTS docs_ad AFTER DELETE ON docs BEGIN
            INSERT INTO docs_fts(docs_fts, rowid, path, project, kind, body)
            VALUES ('delete', old.id, old.path, old.project, old.kind, old.body);
        END;

        CREATE TRIGGER IF NOT EXISTS docs_au AFTER UPDATE ON docs BEGIN
            INSERT INTO docs_fts(docs_fts, rowid, path, project, kind, body)
            VALUES ('delete', old.id, old.path, old.project, old.kind, old.body);
            INSERT INTO docs_fts(rowid, path, project, kind, body)
            VALUES (new.id, new.path, new.project, new.kind, new.body);
        END;
        """
    )
    return conn


def should_index(path: Path) -> bool:
    if any(part in SKIP_PARTS for part in path.parts):
        return False
    if path.name.startswith(".env") or path.suffix in {".pem", ".key", ".db", ".sqlite"}:
        return False
    if path.name in TARGET_NAMES:
        return True
    if path.suffix.lower() in {".md", ".yaml", ".yml"} and any(d in path.parts for d in TARGET_DIRS):
        return True
    return False


def recent_git_decisions(repo_dir: Path) -> str:
    """Extract recent commits tagged with 'decision:' or 'ADR' (Architecture Decision Record)."""
    if not (repo_dir / ".git").exists():
        return ""
    try:
        out = subprocess.check_output(
            [
                "git",
                "-C",
                str(repo_dir),
                "log",
                "-n",
                "30",
                "--extended-regexp",
                "--grep=decision|ADR",
                "--regexp-ignore-case",
                "--format=%cs %h %s",
            ],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=5,
        )
        return out.strip()
    except (subprocess.SubprocessError, OSError):
        return ""


def index_roots(conn: sqlite3.Connection, roots: list[Path]) -> tuple[int, int]:
    seen_paths: set[str] = set()
    updated = 0

    for root in roots:
        root = root.expanduser().resolve()
        if not root.is_dir():
            raise FileNotFoundError(root)

        # Walk once per root, pruning heavy/ignored directories in-place
        def stop_on_error(exc):
            raise exc

        for dirpath, dirs, filenames in os.walk(root, onerror=stop_on_error):
            current_dir = Path(dirpath)
            if (current_dir / ".git").exists():
                decisions = recent_git_decisions(current_dir)
                if decisions:
                    vpath = f"{current_dir}/__git_decisions__"
                    seen_paths.add(vpath)
                    digest = hashlib.sha256(decisions.encode("utf-8")).hexdigest()
                    row = conn.execute("SELECT sha256 FROM docs WHERE path = ?", (vpath,)).fetchone()
                    if not row or row[0] != digest:
                        conn.execute(
                            """
                            INSERT INTO docs(path, project, kind, sha256, mtime, body)
                            VALUES (?, ?, 'git-decision', ?, ?, ?)
                            ON CONFLICT(path) DO UPDATE SET
                                project=excluded.project, kind=excluded.kind,
                                sha256=excluded.sha256, mtime=excluded.mtime, body=excluded.body
                            """,
                            (vpath, current_dir.name, digest, time.time(), decisions),
                        )
                        updated += 1

            dirs[:] = [d for d in dirs if d not in SKIP_PARTS]

            for fname in filenames:
                path = current_dir / fname
                if path.is_symlink() or not should_index(path) or not path.is_file():
                    continue
                stat = path.stat()
                if stat.st_size > MAX_FILE_BYTES:
                    continue
                body = path.read_text(encoding="utf-8", errors="ignore")

                spath = str(path)
                seen_paths.add(spath)
                rel = path.relative_to(root)
                project = rel.parts[0] if len(rel.parts) > 1 else root.name
                kind = path.name.lower()
                digest = hashlib.sha256(body.encode("utf-8")).hexdigest()

                row = conn.execute("SELECT sha256 FROM docs WHERE path = ?", (spath,)).fetchone()
                if row and row[0] == digest:
                    continue

                conn.execute(
                    """
                    INSERT INTO docs(path, project, kind, sha256, mtime, body)
                    VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT(path) DO UPDATE SET
                        project=excluded.project, kind=excluded.kind,
                        sha256=excluded.sha256, mtime=excluded.mtime, body=excluded.body
                    """,
                    (spath, project, kind, digest, stat.st_mtime, body),
                )
                updated += 1

    # Prune deleted source files from the index
    existing = {r[0] for r in conn.execute("SELECT path FROM docs").fetchall()}
    removed = existing - seen_paths
    for stale in removed:
        conn.execute("DELETE FROM docs WHERE path = ?", (stale,))

    conn.commit()
    return updated, len(removed)


def main() -> int:
    ap = argparse.ArgumentParser(description="Index local project docs into SQLite FTS5.")
    ap.add_argument("--db", default="~/.local/share/agent-memory/personal.db")
    ap.add_argument("roots", nargs="+", help="Directories to scan (e.g. ~/Projects)")
    args = ap.parse_args()

    conn = init_db(Path(args.db).expanduser())
    try:
        updated, removed = index_roots(conn, [Path(r) for r in args.roots])
        total = conn.execute("SELECT COUNT(*) FROM docs").fetchone()[0]
        print(f"Indexed {total} docs ({updated} updated, {removed} removed) -> {Path(args.db).expanduser()}")
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Lancez votre première construction d'index (remplacez `~/Projects` par votre propre racine de dépôts si elle diffère) :

```bash
mkdir -p ~/.local/bin
ls -d ~/Projects  # Confirm your repo root exists
chmod +x ~/.local/bin/index_memory.py
~/.local/bin/index_memory.py --db ~/.local/share/agent-memory/personal.db ~/Projects
```

!!! note "Passez toujours toutes les racines à conserver dans cette base"
    `index_memory.py` élague tout document indexé absent lors de l'exécution courante. Si vous indexez habituellement `~/Projects` et `~/Notes` dans `personal.db`, ne passer que `~/Projects` lors d'un appel ultérieur supprimera les lignes de `~/Notes` de l'index.

### 2. Ajouter les fonctions search et brief { #2-serveur-mcp-stdio-sans-dependances-search-et-brief }

Enregistrez ceci sous `~/.local/bin/memory_mcp.py` (`chmod +x ~/.local/bin/memory_mcp.py`). Il ouvre la base en mode URI lecture seule (`mode=ro`), fixe `busy_timeout = 5000`, assainit les requêtes FTS5 brutes afin que les tirets ou deux-points ne fassent pas planter SQLite, et plafonne `brief(project)` strictement à `5 120` octets (`5 Ko`).

```python
#!/usr/bin/env python3
"""Zero-dependency Python stdlib MCP server over stdio for SQLite FTS5 memory."""
from __future__ import annotations

import json
import os
import re
import sqlite3
import sys
from pathlib import Path

DB_PATH = Path(os.environ.get("MEMORY_DB_PATH", "~/.local/share/agent-memory/personal.db")).expanduser().resolve()
MAX_BRIEF_BYTES = 5120  # Hard 5 KB cap

TOOLS = [
    {
        "name": "search",
        "description": "Search indexed project docs, runbooks, skills, and closed Git decisions.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Keywords or phrase to search"},
                "limit": {"type": "integer", "minimum": 1, "maximum": 20, "default": 5},
            },
            "required": ["query"],
        },
    },
    {
        "name": "brief",
        "description": "Return a compact (<= 5 KB) project brief combining overview, state, and recent decisions.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project": {"type": "string", "description": "Project directory name"},
            },
            "required": ["project"],
        },
    },
]


def open_ro() -> sqlite3.Connection:
    if not DB_PATH.is_file():
        raise FileNotFoundError(f"Memory DB not found: {DB_PATH}")
    conn = sqlite3.connect(f"{DB_PATH.as_uri()}?mode=ro", uri=True, timeout=5.0)
    conn.execute("PRAGMA busy_timeout = 5000;")
    return conn


def safe_fts_query(raw: str) -> str:
    """Quote tokens so punctuation like hyphens or dots never trigger FTS5 syntax errors."""
    tokens = re.findall(r"[\w./-]+", raw)
    if not tokens:
        return ""
    return " AND ".join(f'"{t}"' for t in tokens[:12])


def run_search(query: str, limit: int = 5) -> str:
    fts_q = safe_fts_query(query)
    if not fts_q:
        return "No valid search terms provided."
    limit = max(1, min(int(limit), 20))

    conn = open_ro()
    try:
        rows = conn.execute(
            """
            SELECT d.project, d.path,
                   snippet(docs_fts, 3, '[', ']', ' ... ', 24) AS snip
            FROM docs_fts
            JOIN docs d ON d.id = docs_fts.rowid
            WHERE docs_fts MATCH ?
            ORDER BY bm25(docs_fts)
            LIMIT ?
            """,
            (fts_q, limit),
        ).fetchall()
    finally:
        conn.close()

    if not rows:
        return f"No matches for: {query}"
    lines = [f"- [{proj}] {path}\n  {snip.strip()}" for proj, path, snip in rows]
    return "\n".join(lines)


def run_brief(project: str) -> str:
    priority = ("project.md", "state.yaml", "agents.md", "git-decision", "readme.md")
    conn = open_ro()
    try:
        rows = conn.execute(
            "SELECT kind, path, body FROM docs WHERE lower(project) = lower(?)",
            (project.strip(),),
        ).fetchall()
    finally:
        conn.close()

    if not rows:
        return f"No indexed documents found for project '{project}'."

    rank = {k: i for i, k in enumerate(priority)}
    rows.sort(key=lambda r: (rank.get(r[0], 99), r[1]))

    chunks: list[str] = [f"# Brief: {project}\n"]
    used = len(chunks[0].encode("utf-8"))
    for kind, path, body in rows:
        header = f"\n## {kind} ({path})\n"
        trimmed = body.strip()[:1400]
        piece = header + trimmed + "\n"
        piece_bytes = len(piece.encode("utf-8"))
        if used + piece_bytes > MAX_BRIEF_BYTES - 48:
            remaining = MAX_BRIEF_BYTES - used - 48
            if remaining > 120:
                chunks.append(piece.encode("utf-8")[:remaining].decode("utf-8", errors="ignore"))
            chunks.append("\n[truncated at 5 KB cap]")
            break
        chunks.append(piece)
        used += piece_bytes

    return "".join(chunks)


def handle(req: dict) -> dict | None:
    method = req.get("method")
    req_id = req.get("id")
    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "sqlite-memory-mcp", "version": "1.0.0"},
            },
        }
    if method == "notifications/initialized":
        return None
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        params = req.get("params", {})
        name = params.get("name")
        args = params.get("arguments", {}) or {}
        try:
            if name == "search":
                text = run_search(str(args.get("query", "")), int(args.get("limit", 5)))
            elif name == "brief":
                text = run_brief(str(args.get("project", "")))
            else:
                raise ValueError(f"Unknown tool: {name}")
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": text}]}}
        except Exception as exc:
            return {"jsonrpc": "2.0", "id": req_id, "result": {"isError": True, "content": [{"type": "text", "text": str(exc)}]}}
    if req_id is None:
        return None
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Method not found"}}


def main() -> int:
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError:
            err = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
            sys.stdout.write(json.dumps(err) + "\n")
            sys.stdout.flush()
            continue
        resp = handle(req)
        if resp is not None:
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

### 3. Connecter son assistant de programmation { #3-enregistrer-une-fois-sur-les-quatre-cli-de-codage-ia }

Utilisez toujours des chemins absolus pour `python3` et pour `memory_mcp.py` afin que les lanceurs graphiques et les sessions non interactives n'échouent jamais sur un `PATH` tronqué. Remplacez `/path/to/home` par votre vrai répertoire personnel (`echo "$HOME"`). Sous macOS (ou partout où `/usr/bin/python3` est antérieur à 3.11), résolvez d'abord votre binaire Python 3.11+ avec `PY3="$(command -v python3)" && "$PY3" --version` et utilisez ce chemin au lieu de `/usr/bin/python3`.

**Claude Code** (via CLI ou `~/.claude.json`) :

```bash
claude mcp add --transport stdio memory \
  -e MEMORY_DB_PATH="$HOME/.local/share/agent-memory/personal.db" \
  -- /usr/bin/python3 "$HOME/.local/bin/memory_mcp.py"
```

**OpenAI Codex CLI** (`~/.codex/config.toml`) :

```toml
[mcp_servers.memory]
command = "/usr/bin/python3"
args = ["/path/to/home/.local/bin/memory_mcp.py"]

[mcp_servers.memory.env]
MEMORY_DB_PATH = "/path/to/home/.local/share/agent-memory/personal.db"
```

**Gemini CLI** (`~/.gemini/settings.json`) :

```json
{
  "mcpServers": {
    "memory": {
      "command": "/usr/bin/python3",
      "args": ["/path/to/home/.local/bin/memory_mcp.py"],
      "env": {
        "MEMORY_DB_PATH": "/path/to/home/.local/share/agent-memory/personal.db"
      }
    }
  }
}
```

**OpenCode** (`~/.config/opencode/opencode.json`) :

```json
{
  "mcp": {
    "memory": {
      "type": "local",
      "command": ["/usr/bin/python3", "/path/to/home/.local/bin/memory_mcp.py"],
      "environment": {
        "MEMORY_DB_PATH": "/path/to/home/.local/share/agent-memory/personal.db"
      }
    }
  }
}
```

### 4. Tester une recherche dans le terminal { #4-verifier-le-serveur-mcp-de-bout-en-bout }

Testez le protocole filaire `stdio` directement depuis un shell propre avant d'ouvrir n'importe quel CLI d'IA :

```bash
printf '%s\n%s\n%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search","arguments":{"query":"decision","limit":3}}}' \
| MEMORY_DB_PATH="$HOME/.local/share/agent-memory/personal.db" /usr/bin/python3 "$HOME/.local/bin/memory_mcp.py"
```

<!-- check-procedure -->
- **Vérification:** Exécutez `stat -c '%a %n' ~/.local/share/agent-memory/personal.db` (macOS : `stat -f '%Lp %N' ~/.local/share/agent-memory/personal.db`) et lancez la sonde JSON-RPC `stdio` en trois lignes ci-dessus.
- **Attendu:** Les permissions indiquent `600`, et la sonde renvoie trois lignes JSON valides contenant `"serverInfo"`, à la fois `search` et `brief` dans `tools/list`, ainsi que des extraits classés (ou `"No matches"` si la base est vide) sans tracebacks Python.
- **Si différent:** Confirmez l'existence de la base en lançant d'abord `index_memory.py`, exécutez `chmod 0600 ~/.local/share/agent-memory/personal.db`, et vérifiez votre chemin Python avec `command -v python3` (`>= 3.11`).

## Effacer les données et résoudre les problèmes { #sqlite-vacuum }

### Pourquoi un texte supprimé peut rester dans SQLite { #pourquoi-supprimer-un-fichier-source-ne-lefface-pas-de-sqlite }

Supprimer un fichier laisse sa ligne en base jusqu’au prochain nettoyage réussi. Même ensuite, l’index de recherche, les pages libres ou le journal d’écriture anticipée (WAL) peuvent garder des traces. Copiez `index_memory.py` dans un répertoire vide, enregistrez ce script à côté sous `check_removal.py` et lancez `python3 check_removal.py`. Il ne supprime que son propre fichier fictif.

```python
import sqlite3
import tempfile
from pathlib import Path
from index_memory import init_db, index_roots

MARK = b"canary8472sample"

def contains_marker(db):
    found = False
    for suffix in ("", "-wal", "-shm", "-journal"):
        path = Path(str(db) + suffix)
        try:
            if path.is_symlink():
                raise OSError("Unexpected symbolic link")
            data = path.read_bytes()
        except FileNotFoundError:
            if suffix:
                continue  # optional sidecar, all connections closed
            raise RuntimeError("Database unavailable")
        except OSError as exc:
            raise RuntimeError("Scan failed") from exc
        if not suffix and not data.startswith(b"SQLite format 3\0"):
            raise RuntimeError("Invalid or empty database")
        found |= MARK in data  # still read every remaining file
    return found

def drill(root):
    db = root / "index.db"
    sources = root / "sources"
    sources.mkdir()
    note = sources / "README.md"
    note.write_bytes(MARK)
    conn = init_db(db)
    try:
        index_roots(conn, [sources])
        count = conn.execute("SELECT count(*) FROM docs_fts WHERE docs_fts MATCH ?",
                             (MARK.decode(),)).fetchone()[0]
    finally:
        conn.close()
    note.unlink()
    if count != 1 or not contains_marker(db):
        raise RuntimeError("Positive control failed")
    print("FOUND after source removal")

    conn = sqlite3.connect(db.as_uri() + "?mode=rw", uri=True)
    try:
        conn.execute("PRAGMA secure_delete=ON")
        deleted = conn.execute("DELETE FROM docs WHERE path=?", (str(note),))
        if deleted.rowcount != 1:
            raise RuntimeError("Unexpected row count")
        conn.execute("INSERT INTO docs_fts(docs_fts) VALUES('rebuild')")
        conn.commit()
        conn.execute("VACUUM")
        if conn.execute("PRAGMA wal_checkpoint(TRUNCATE)").fetchone()[0]:
            raise RuntimeError("Checkpoint busy")
    finally:
        conn.close()
    if contains_marker(db):
        raise RuntimeError("Marker remains")
    print("ABSENT in scanned files")

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        drill(Path(folder).resolve())
```

Attendez `FOUND` puis `ABSENT`. Une base absente, une erreur de lecture ou un point de contrôle bloqué interrompt l’exercice. Fermez les autres connexions avant d’examiner une copie. Cet exemple charge les fichiers entiers en mémoire et recherche une suite précise d’octets. Des fragments, d’autres encodages, des instantanés ou des sauvegardes peuvent subsister. Remplacez tout identifiant compromis.

### Gardez les bases personnelle et professionnelle physiquement séparées

N'indexez jamais de documentation employeur, de données étudiantes ou de dossiers clients dans votre `memory.db` personnelle. Maintenez deux bases distinctes avec des variables d'environnement séparées (`personal.db` contre `work.db`, toutes deux en `0600`) et ne rattachez que le serveur MCP correspondant dans chaque espace de travail. Voir [Isolation des données et boîte d'envoi sûre en cas de plantage](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) pour les garde-fous automatisés entre domaines.

### Erreurs fréquentes { #tableau-de-depannage }

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| `sqlite3.OperationalError: database is locked` | L'indexeur écrivait pendant qu'un agent interrogeait sans attendre | Activez `PRAGMA journal_mode = WAL;` et fixez `PRAGMA busy_timeout = 5000;` sur les connexions indexeur et lecteur. |
| `fts5: syntax error near "-"` | Requête utilisateur brute passée sans guillemets à `MATCH` | Entourez chaque jeton de guillemets dans `safe_fts_query()` (comme montré dans `memory_mcp.py`) avant d'exécuter `MATCH`. |
| Secret supprimé encore visible via `strings` | Liste libre SQLite ou fichier `-wal` non checkpointé | `PRAGMA secure_delete = ON` → `DELETE` → `INSERT INTO docs_fts(docs_fts) VALUES('rebuild')` → `COMMIT` → `VACUUM` → `PRAGMA wal_checkpoint(TRUNCATE)` |
| Le serveur MCP fonctionne dans le terminal, échoue dans l'IDE | L'hôte non interactif n'a pas le virtualenv ou `~/.local/bin` dans `PATH` | Enregistrez les chemins absolus (`/usr/bin/python3` et le chemin complet du script) ainsi que `MEMORY_DB_PATH` explicite dans la configuration du client. |
| `brief()` coupe du contexte important | `README.md` est énorme et évince `STATE.yaml` | Gardez `STATE.yaml` sous 2 Ko et classez `PROJECT.md` + `STATE.yaml` avant `README.md` dans `priority`. |
| `SyntaxError` ou `TypeError` sous macOS (`dict \| None` ou `list[str]`) | Le client a lancé le `/usr/bin/python3` système d'Apple (Python 3.9) | Résolvez Python 3.11+ via `PY3="$(command -v python3)" && "$PY3" --version` (par exemple `/opt/homebrew/bin/python3`) et remplacez ce chemin dans les quatre configurations MCP. |
| `sqlite3.OperationalError: attempt to write a readonly database` en mode WAL | SQLite ne peut pas créer ou mapper le fichier de mémoire partagée `-shm` dans un répertoire en lecture seule | Gardez le répertoire parent de la base accessible en écriture par votre utilisateur (tout en gardant la connexion `mode=ro`), ou exécutez un checkpoint puis passez à `PRAGMA journal_mode = DELETE;` avant de monter un répertoire en lecture seule. |

Pour les règles d'architecture permettant de garder une mémoire partagée compacte et en texte brut entre outils, voir le chapitre 2 (*Files & Shared Memory*) de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2) [EN].

## Exemples de consignes à adapter { #modeles-de-prompts-prets-a-copier }

### 1. Construire ou étendre l'indexeur pour votre espace de travail

```text
Inspect my local project directories under <PATH_1> and <PATH_2>.
Write a Python 3.11+ standard-library script `index_memory.py` that indexes PROJECT.md,
STATE.yaml, AGENTS.md, README.md, SKILL.md, runbooks, and recent Git decision commits into
a 0600 SQLite FTS5 database in WAL mode with busy_timeout=5000.
Exclude .env*, private keys, and any directory in .gitignore.
Add a unit test proving that deleting a file, rebuilding FTS5, and running VACUUM removes
a canary string from the raw database bytes.
```

### 2. Rétro-équiper un dépôt existant avec les 4 fichiers d'état en texte brut

```text
Inspect this repository without changing product code.
Create four concise plain-text files at the repo root:
1. PROJECT.md (purpose, scope, architecture in <= 40 lines)
2. STATE.yaml (verified current status, active branch, known blockers in <= 40 lines)
3. AGENTS.md (build/test commands, safety boundaries, conventions in <= 50 lines)
4. LOG.md (append-only dated entry summarizing the current baseline)
Keep all four files strictly factual and grounded in what exists in the repository today.
```

### 3. Construire un hook post-compression de `<= 6 Ko`

La compaction (compression de contexte) survient lorsqu'une session IA résume ou élague les anciens tours de conversation pour rester dans sa fenêtre de contexte. Un hook de récupération compact réinjecte l'état vérifié du dépôt juste après la compaction.

```text
Write a small executable hook script `post-compact-brief.py` (Python stdlib only) that
calls our local SQLite memory DB for the current repository name and prints a recovery
summary strictly <= 6,144 bytes containing:
- current git branch and dirty file count
- contents of STATE.yaml (trimmed if needed)
- top 3 open risks or next actions
- last 5 entries from LOG.md
Include a test verifying the output never exceeds 6,144 bytes even on a 50 KB STATE.yaml.
```

### 4. Auditer et purger les chaînes divulguées dans SQLite FTS5 et les fichiers WAL

Collez ce prompt après avoir retiré un secret, une note privée ou un collage accidentel des fichiers source pour vérifier qu'il a disparu des octets bruts de la base ; remplacez `[database path]`, `[source directories]` et `[canary or redacted string]`.

```text
Audit our local SQLite memory index at [database path] fed by [source directories] to confirm that [canary or redacted string] is completely absent from both query results and raw disk bytes.
1. Réindexez les sources vérifiées, reconstruisez FTS5, lancez VACUUM puis contrôlez le résultat de PRAGMA wal_checkpoint(TRUNCATE).
2. Scan the raw binary bytes of `[database path]`, `[database path]-wal`, and `[database path]-shm` for `[canary or redacted string]` (case-insensitive) and print exact match counts (must be 0).
3. Repérez un marqueur fictif avant le nettoyage. Vérifiez ensuite son absence. Échouez si la base manque ou si une lecture échoue.
```

### 5. Lancer un test de branchement MCP multi-CLI et de latence

Collez ce prompt après avoir enregistré un serveur MCP de mémoire locale sur plusieurs CLI de code afin de vérifier que chaque client se connecte proprement sans bloquer sur `stdin` (l'entrée standard) ; remplacez `[MCP server command]`, `[configured CLI list, e.g., Claude Code, Codex, Gemini CLI, OpenCode]` et `[test query]`.

```text
Wiring test only (do not edit product code): verify that our local SQLite memory MCP server started via `[MCP server command]` works cleanly across [configured CLI list, e.g., Claude Code, Codex, Gemini CLI, OpenCode].
1. Send one JSON-RPC `initialize`, `tools/list`, and `tools/call` request for query `[test query]` with stdin closed after input, measuring wall-clock latency in milliseconds.
2. Verify each CLI config file points to the exact same command, uses read-only flags where supported, and prints zero stderr noise on stdout.
3. Return a compact table (CLI, config path, status PASS/FAIL, latency ms, top result path) and fix only broken registration paths if any fail.
```

### 6. Reconstruire l'historique d'un projet à partir des fichiers locaux et de Git avant de reprendre

Collez ce prompt lorsque vous reprenez un ancien projet ou une structure de dépôt oubliée entre plusieurs sessions, pour que l'agent exploite l'historique sur disque au lieu d'improviser ; remplacez `[project or topic keyword]`, `[database path]`, `[workspace root]` et `[handoff file path]`.

```text
Before making any code edits, reconstruct the verified history of [project or topic keyword] using our local SQLite memory DB at [database path] and Git history under [workspace root].
1. Query the index and `git log --oneline -n 30` across matching repos to locate the active branch, last verified commit, abandoned experiments, and open decisions.
2. Separate verified facts on disk from stale or superseded drafts; cite exact file paths and commit hashes for every claim.
3. Write a concise recovery brief (under 80 lines) to [handoff file path] listing: current working state, dead ends already tried, open blockers, and the single smallest next step.
```

## Pour aller plus loin

- [Governing AI Agents, Chapitre 2 : Shared Memory](https://lennertvhoy.github.io/governing-ai-agents/#ch2) [EN] (guide compagnon sur la gouvernance d'agents de codage autonomes)
- [Relier Krita à une IA avec Python](building-zero-dep-mcp-servers.md) (`krita-mcp` est un serveur MCP open source reliant les outils d'IA à l'application de peinture numérique Krita)
- [Isolation des données et boîte d'envoi sûre en cas de plantage](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation)
- [Suivre les décisions du projet dans Git avec ProjectState](../workflows/projectstate.md)
