---
title: Je notities doorzoeken met AI
description: Maak met Python en SQLite een lokale zoekindex zodat verschillende programmeerassistenten dezelfde projectnotities kunnen doorzoeken.
lang: nl
---

# Je notities doorzoeken met AI { #gedeelde-sqlite-geheugen-mcp-server }

Stap je over naar een andere programmeerassistent? Laat die opzoeken wat je gisteren hebt beslist. Een Pythonscript maakt een index van de projectbestanden die je kiest. De index staat in SQLite, een lokale databank in één bestand. Assistenten kunnen de index doorzoeken en een korte samenvatting opvragen. Ze hebben alleen leesrechten.

**Probeer het lokaal** met Bash, Git en Python 3.11 of hoger op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL). Voor de test in de terminal heb je geen AI-account, extra Pythonpakketten of externe server nodig.

!!! info "Controleer je installatie"
    SQLite moet volledige teksten kunnen doorzoeken met FTS5 (Full-Text Search versie 5). Voer beide opdrachten uit. De eerste moet minstens versie 3.11 tonen. De tweede moet zonder foutmelding eindigen.

    1. `PY3="$(command -v python3)" && "$PY3" --version`
    2. `python3 -c "import sqlite3; sqlite3.connect(':memory:').execute('CREATE VIRTUAL TABLE t USING fts5(x)')"`

    Verwijst `/usr/bin/python3` naar een oudere versie, zoals Python 3.9 op sommige Macs? Kies eerst Python 3.11 of hoger en voer de controles opnieuw uit. Gebruik het volledige pad dat `echo "$PY3"` toont in de vier configuratievoorbeelden en de test in de terminal. Om te controleren of gegevens weg zijn, gebruik je `sqlite3` en `strings` (GNU `binutils` op Linux of Xcode Command Line Tools op macOS).

Via het **Model Context Protocol (MCP)** kunnen assistenten lokale functies aanroepen. Dat kan met Claude Code, OpenAI Codex CLI, Gemini CLI en OpenCode. Andere programma’s kunnen dat ook als ze verzoeken en antwoorden uitwisselen via de standaardinvoer en standaarduitvoer (`stdio`). JSON-RPC legt vast hoe je elk antwoord aan het juiste verzoek koppelt in gestructureerde tekst (JSON).

Zet alleen bestanden die je met dezelfde mensen mag delen in één databank. Geef alleen de eigenaar lees- en schrijfrechten (`0600`).

## Wat gaat verloren als je van assistent wisselt? { #probleem }

Elke programmeerassistent in de terminal (CLI, Command-Line Interface) bewaart zijn eigen gesprekken. Zodra je wisselt van Claude Code naar Codex CLI, of morgen een nieuwe sessie opent, begint de nieuwe agent zonder enige kennis van de architectuurbeslissingen, projectstatus of opgeloste bugs van gisteren.

Zonder een gedeelde lokale index ontstaan twee voorspelbare fouten:

1. **Herhaald opnieuw uitzoeken:** Elke agent draait `grep` en leest tien Markdown-bestanden van nul opnieuw, wat prompttokens verspilt en oude fouten herhaalt.
2. **Te grote contextladingen:** Volledige draaiboeken of chatlogs in systeemprompts plakken blaast elke beurt op en verdringt de code die je echt wil bewerken.

## Zoeken en samenvatten { #wat-in-de-praktijk-werkt }

Indexeer alleen de compacte, informatieve platte tekstbestanden die je toch al bijhoudt (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `README.md`, `SKILL.md`, draaiboeken, afgesloten beslissingslogs en Git-commits gemarkeerd met een ADR, oftewel Architecture Decision Record) in één lokale SQLite FTS5-databank, en stel twee slanke alleen-lezen tools beschikbaar via een `stdio` JSON-RPC 2.0 MCP-server:

- `search(query, limit)`: geeft FTS5-fragmenten terug gerangschikt op BM25 (een standaard relevantiescore voor full-text zoeken) met bronbestandspaden en sectietitels.
- `brief(project)`: geeft een strikt afgeknotte projectsamenvatting (`<= 5 KB`, of 5.120 bytes) met projectoverzicht, huidige status en recente beslissingen.

Twee SQLite-pragma's houden gelijktijdige lees- en schrijfoperaties veilig: **WAL** (Write-Ahead Logging, waardoor meerdere lezers kunnen bevragen terwijl de indexer wegschrijft) en **`busy_timeout`** (hoeveel milliseconden SQLite wacht op een schrijflock voordat het een fout teruggeeft).

```mermaid
flowchart LR
    FILES["Platte repodocs<br/>(PROJECT.md, STATE.yaml, AGENTS.md, runbooks)"] -->|"index_memory.py<br/>(cron of git-hook)"| DB["memory.db<br/>(SQLite FTS5, WAL, chmod 0600)"]
    DB -->|"alleen-lezen queries<br/>(busy_timeout=5000)"| MCP["memory_mcp.py<br/>(Python stdlib stdio MCP)"]
    MCP -->|"search() & brief() <= 5 KB"| CLIENTS["Claude Code / Codex CLI /<br/>Gemini CLI / OpenCode"]
```

## De index maken en testen { #configuratie-en-commandos }

### 1. Indexeer de projectbestanden { #1-minimaal-sqlite-fts5-schema-en-indexer }

Voer `mkdir -p ~/.local/bin` uit en bewaar het script als `~/.local/bin/index_memory.py`. Kijk de bronmap eerst na. Ook geselecteerde bestanden en titels van Git-commits kunnen vertrouwelijke tekst bevatten. De bestandsnaam en grootte zeggen daar weinig over.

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

Draai je eerste indexatie (vervang `~/Projects` als je repository-hoofdmap elders staat):

```bash
mkdir -p ~/.local/bin
ls -d ~/Projects  # Confirm your repo root exists
chmod +x ~/.local/bin/index_memory.py
~/.local/bin/index_memory.py --db ~/.local/share/agent-memory/personal.db ~/Projects
```

!!! note "Geef altijd alle mappen mee die je in die databank wil bewaren"
    `index_memory.py` verwijdert elk geïndexeerd document dat tijdens de huidige run niet werd aangetroffen. Als je normaal zowel `~/Projects` als `~/Notes` in `personal.db` indexeert en later alleen `~/Projects` meegeeft, verdwijnen de rijen van `~/Notes` uit de index.

### 2. Voeg de functies search en brief toe { #2-stdio-mcp-server-zonder-externe-pakketten-search-en-brief }

Bewaar dit als `~/.local/bin/memory_mcp.py` (`chmod +x ~/.local/bin/memory_mcp.py`). Het opent de databank in alleen-lezen URI-modus (`mode=ro`), zet `busy_timeout = 5000`, schermt ruwe FTS5-zoekopdrachten af zodat koppeltekens of dubbele punten SQLite niet laten crashen en begrenst `brief(project)` strikt op `5.120` bytes (`5 KB`).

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

### 3. Koppel je programmeerassistent { #3-een-keer-registreren-in-alle-vier-de-ai-coding-clis }

Gebruik altijd absolute paden voor zowel `python3` als `memory_mcp.py`, zodat GUI-starters en niet-interactieve sessies nooit vastlopen op een uitgeklede `PATH`. Vervang `/path/to/home` door je echte thuismap (`echo "$HOME"`). Op macOS (of overal waar `/usr/bin/python3` ouder is dan 3.11) zoek je eerst je Python 3.11+-binary op met `PY3="$(command -v python3)" && "$PY3" --version` en vul je dat pad in in plaats van `/usr/bin/python3`.

**Claude Code** (via CLI of `~/.claude.json`):

```bash
claude mcp add --transport stdio memory \
  -e MEMORY_DB_PATH="$HOME/.local/share/agent-memory/personal.db" \
  -- /usr/bin/python3 "$HOME/.local/bin/memory_mcp.py"
```

**OpenAI Codex CLI** (`~/.codex/config.toml`):

```toml
[mcp_servers.memory]
command = "/usr/bin/python3"
args = ["/path/to/home/.local/bin/memory_mcp.py"]

[mcp_servers.memory.env]
MEMORY_DB_PATH = "/path/to/home/.local/share/agent-memory/personal.db"
```

**Gemini CLI** (`~/.gemini/settings.json`):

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

**OpenCode** (`~/.config/opencode/opencode.json`):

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

### 4. Test een zoekopdracht in de terminal { #4-controleer-de-mcp-server-van-begin-tot-eind }

Test het `stdio`-berichtenverkeer rechtstreeks vanuit een schone shell voordat je een AI-CLI opent:

```bash
printf '%s\n%s\n%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search","arguments":{"query":"decision","limit":3}}}' \
| MEMORY_DB_PATH="$HOME/.local/share/agent-memory/personal.db" /usr/bin/python3 "$HOME/.local/bin/memory_mcp.py"
```

<!-- check-procedure -->
- **Controle:** Draai `stat -c '%a %n' ~/.local/share/agent-memory/personal.db` (macOS: `stat -f '%Lp %N' ~/.local/share/agent-memory/personal.db`) en voer de drieregelige JSON-RPC `stdio`-test hierboven uit.
- **Verwacht:** De rechten melden `600`, en de test geeft drie geldige JSON-regels terug met `"serverInfo"`, zowel `search` als `brief` in `tools/list`, en gerangschikte tekstfragmenten (of `"No matches"` als de databank leeg is) zonder Python-tracebacks.
- **Indien anders:** Controleer of de DB bestaat door eerst `index_memory.py` te draaien, draai `chmod 0600 ~/.local/share/agent-memory/personal.db` en check je Python-pad met `command -v python3` (`>= 3.11`).

## Gegevens wissen en problemen oplossen { #sqlite-vacuum }

### Waarom gewiste tekst in SQLite kan achterblijven { #waarom-een-bronbestand-wissen-het-niet-uit-sqlite-verwijdert }

Als je een bronbestand wist, blijft de rij staan tot de volgende geslaagde opruiming. Ook daarna kunnen de zoekindex, vrije pagina’s of het schrijflogboek (WAL) nog tekst bevatten. Zet een kopie van `index_memory.py` in een lege map. Bewaar dit voorbeeld ernaast als `check_removal.py` en voer `python3 check_removal.py` uit. Het wist alleen zijn eigen testbestand.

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

Verwacht eerst `FOUND` en dan `ABSENT`. Bij een ontbrekende databank, een leesfout of een geblokkeerde controle stopt de oefening. Sluit andere lezers en schrijvers voor je een kopie controleert. Dit kleine voorbeeld leest hele bestanden in het geheugen. Je zoekt één exacte reeks bytes. Fragmenten, andere coderingen, snapshots en back-ups kunnen blijven bestaan. Vervang uitgelekte sleutels.

### Houd persoonlijke en werkdatabanken fysiek gescheiden

Indexeer nooit bedrijfsdocumentatie, leerlinggegevens of klantendossiers in je persoonlijke `memory.db`. Draai twee aparte databanken met aparte omgevingsvariabelen (`personal.db` tegenover `work.db`, allebei `0600`) en koppel in elke werkruimte alleen de bijbehorende MCP-server. Zie [Gegevens apart houden en berichten bewaren bij een crash](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) voor geautomatiseerde controles tussen domeinen.

### Veelvoorkomende fouten { #probleemoplossingstabel }

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `sqlite3.OperationalError: database is locked` | De indexer schreef terwijl een agent zonder wachttijd bevroeg | Zet `PRAGMA journal_mode = WAL;` aan en stel `PRAGMA busy_timeout = 5000;` in op zowel indexer- als lezerverbindingen. |
| `fts5: syntax error near "-"` | Ruwe zoekopdracht van gebruiker zonder aanhalingstekens naar `MATCH` gestuurd | Zet elk token tussen aanhalingstekens in `safe_fts_query()` (zoals in `memory_mcp.py`) voordat je `MATCH` draait. |
| Gewist geheim nog zichtbaar via `strings` | SQLite-freelist of niet-gecheckpoint `-wal`-bestand | `PRAGMA secure_delete = ON` → `DELETE` → `INSERT INTO docs_fts(docs_fts) VALUES('rebuild')` → `COMMIT` → `VACUUM` → `PRAGMA wal_checkpoint(TRUNCATE)` |
| MCP-server werkt in terminal, faalt in IDE | Niet-interactieve host mist virtualenv of `~/.local/bin` op `PATH` | Registreer absolute paden (`/usr/bin/python3` en volledig scriptpad) plus expliciete `MEMORY_DB_PATH` in de clientconfiguratie. |
| `brief()` snijdt belangrijke context af | `README.md` is enorm en drukt `STATE.yaml` weg | Houd `STATE.yaml` onder 2 KB en zet `PROJECT.md` + `STATE.yaml` vóór `README.md` in `priority`. |
| `SyntaxError` of `TypeError` op macOS (`dict \| None` of `list[str]`) | Client startte Apples systeem-`/usr/bin/python3` (Python 3.9) | Zoek Python 3.11+ met `PY3="$(command -v python3)" && "$PY3" --version` (bv. `/opt/homebrew/bin/python3`) en vul dat pad in bij alle vier de MCP-configs. |
| `sqlite3.OperationalError: attempt to write a readonly database` in WAL-modus | SQLite kan het `-shm`-gedeeldgeheugenbestand niet aanmaken of mappen in een alleen-lezen map | Houd de bovenliggende map van de DB schrijfbaar voor je gebruiker (terwijl de verbinding zelf `mode=ro` blijft), of checkpoint en schakel naar `PRAGMA journal_mode = DELETE;` voordat je een map alleen-lezen aankoppelt. |

Voor de architectuurregels achter het klein en in platte tekst houden van gedeeld geheugen tussen tools, zie Hoofdstuk 2 (*Files & Shared Memory*) van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]`.

## Voorbeeldvragen om aan te passen { #kopieerbare-prompt-sjablonen }

### 1. Maak een index van je bestanden of breid die uit { #1-bouw-de-indexer-of-breid-hem-uit-voor-je-werkruimte }

```text
Inspecteer mijn lokale projectmappen onder <PAD_1> en <PAD_2>.
Schrijf een Python 3.11+ script (alleen standaardbibliotheek) `index_memory.py` dat PROJECT.md,
STATE.yaml, AGENTS.md, README.md, SKILL.md, draaiboeken en recente Git-beslissingscommits indexeert in
een 0600 SQLite FTS5-databank in WAL-modus met busy_timeout=5000.
Sluit .env*, privésleutels en elke map uit .gitignore uit.
Voeg een unittest toe die bewijst dat het verwijderen van een bestand, het herbouwen van FTS5 en het draaien van VACUUM
een teststring uit de ruwe databankbytes wist.
```

### 2. Voeg vier tekstbestanden toe aan een bestaand project { #2-voorzie-een-bestaande-repository-van-de-4-platte-toestandsbestanden }

```text
Inspecteer deze repository zonder productcode aan te passen.
Maak vier beknopte platte tekstbestanden in de hoofdmap van de repo:
1. PROJECT.md (doel, bereik, architectuur in <= 40 regels)
2. STATE.yaml (geverifieerde huidige status, actieve branch, bekende blokkades in <= 40 regels)
3. AGENTS.md (build- en testcommando's, veiligheidsgrenzen, afspraken in <= 50 regels)
4. LOG.md (append-only gedateerd item dat de huidige basislijn samenvat)
Houd alle vier de bestanden strikt feitelijk en gegrond in wat vandaag in de repository bestaat.
```

### 3. Vat het gesprek na inkorting automatisch samen in maximaal 6 KB { #3-bouw-een-samenvattingshook-van-maximaal-6-kb-na-contextcompressie }

Contextcompressie (*compaction*) gebeurt wanneer een AI-sessie oudere beurten samenvat of inkort om binnen het contextvenster te blijven. Een beknopte herstelhook injecteert meteen na compressie weer geverifieerde repotoestand.

```text
Schrijf een klein uitvoerbaar hook-script `post-compact-brief.py` (alleen Python-standaardbibliotheek) dat
onze lokale SQLite-geheugendatabank voor de huidige repositorynaam bevraagt en een herstelsamenvatting
van strikt <= 6.144 bytes afdrukt met:
- huidige git-branch en aantal gewijzigde bestanden
- inhoud van STATE.yaml (ingekort indien nodig)
- top 3 openstaande risico's of volgende acties
- laatste 5 items uit LOG.md
Voeg een test toe die bewijst dat de uitvoer nooit boven 6.144 bytes uitkomt, zelfs bij een STATE.yaml van 50 KB.
```

### 4. Zoek en wis gelekte tekst in de zoekindex en het logboek { #4-audit-en-wis-gelekte-tekst-uit-sqlite-fts5-en-wal-bestanden }

Plak dit nadat je een geheim, privénotitie of onbedoeld geplakte tekst uit bronbestanden hebt gewist om te controleren of alles uit de ruwe databankbytes verdwenen is; vervang `[databankpad]`, `[bronmappen]` en `[kanarie- of verwijderde string]`.

```text
Audit onze lokale SQLite-geheugenindex op [databankpad] gevoed door [bronmappen] om te bevestigen dat [kanarie- of verwijderde string] volledig verdwenen is uit zowel zoekresultaten als ruwe schijfbytes.
1. Indexeer de nagekeken bronnen opnieuw, bouw FTS5 opnieuw op, voer VACUUM uit en controleer daarna het resultaat van PRAGMA wal_checkpoint(TRUNCATE).
2. Scan de ruwe binaire bytes van `[databankpad]`, `[databankpad]-wal` en `[databankpad]-shm` op `[kanarie- of verwijderde string]` (hoofdletterongevoelig) en print de exacte aantallen matches (moet 0 zijn).
3. Zoek de fictieve markering vóór het opruimen. Controleer nadien of ze weg is. Stop bij ontbrekende opslag of leesfouten.
```

### 5. Test de verbinding en meet de wachttijd per assistent { #5-draai-een-mcp-koppelings-en-latentietest-over-alle-clis-heen }

Plak dit na het registreren van een lokale geheugen-MCP-server in meerdere coding-CLI's om te controleren of elke client vlot verbindt zonder op `stdin` (standaardinvoer) te blijven hangen; vervang `[MCP-servercommando]`, `[lijst van ingestelde CLI's, bv. Claude Code, Codex, Gemini CLI, OpenCode]` en `[testzoekopdracht]`.

```text
Alleen koppelingstest (bewerk geen productcode): verifieer dat onze lokale SQLite-geheugen-MCP-server gestart via `[MCP-servercommando]` netjes werkt over [lijst van ingestelde CLI's, bv. Claude Code, Codex, Gemini CLI, OpenCode].
1. Stuur één JSON-RPC `initialize`-, `tools/list`- en `tools/call`-verzoek voor zoekopdracht `[testzoekopdracht]` met gesloten stdin na invoer, en meet de looptijd in milliseconden.
2. Controleer of elk CLI-configbestand naar exact hetzelfde commando wijst, waar ondersteund alleen-lezen vlaggen gebruikt en nul stderr-ruis op stdout afdrukt.
3. Geef een compacte tabel terug (CLI, configpad, status PASS/FAIL, latentie in ms, pad van eerste resultaat) en herstel alleen kapotte registratiepaden als er iets faalt.
```

### 6. Haal de projectgeschiedenis uit lokale bestanden en Git { #6-reconstrueer-eerdere-projectgeschiedenis-uit-lokale-bestanden-en-git-voor-een-herstart }

Plak dit wanneer je een ouder project of vergeten repostructuur over meerdere sessies heen weer oppikt, zodat de agent eerst de schijfgeschiedenis doorzoekt in plaats van te gokken; vervang `[project- of onderwerptrefwoord]`, `[databankpad]`, `[werkruimtepad]` en `[pad naar overdrachtsbestand]`.

```text
Reconstrueer voordat je code aanpast de geverifieerde geschiedenis van [project- of onderwerptrefwoord] met behulp van onze lokale SQLite-geheugendatabank op [databankpad] en de Git-geschiedenis onder [werkruimtepad].
1. Bevraag de index en `git log --oneline -n 30` over bijpassende repo's om de actieve branch, laatste geverifieerde commit, stopgezette experimenten en openstaande beslissingen op te sporen.
2. Scheid geverifieerde feiten op schijf van verouderde of vervangen concepten; vermeld voor elke bewering exacte bestandspaden en commithashes.
3. Schrijf een beknopt hersteloverzicht (onder 80 regels) naar [pad naar overdrachtsbestand] met: huidige werkende status, doodlopende sporen die al getest zijn, open blokkades en de ene kleinste volgende stap.
```

## Verder lezen

- [Governing AI Agents, Hoofdstuk 2: Shared Memory](https://lennertvhoy.github.io/governing-ai-agents/#ch2) `[EN]` (begeleidende gids over het aansturen van autonome codingagents)
- [Koppel Krita aan AI met Python](building-zero-dep-mcp-servers.md) (`krita-mcp` is een open-source MCP-server die AI-tools koppelt aan het digitale tekenprogramma Krita)
- [Gegevens apart houden en berichten bewaren bij een crash](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation)
- [Projectbeslissingen bijhouden in Git met ProjectState](../workflows/projectstate.md)
