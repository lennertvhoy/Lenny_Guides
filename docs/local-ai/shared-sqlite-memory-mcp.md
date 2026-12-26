---
title: Search project notes across AI tools
description: Build a local search index with Python and SQLite so different coding assistants can find the same decisions and project notes.
---

# Search project notes across AI tools { #shared-sqlite-memory-mcp-server }

Switching coding assistants? Give each one a way to find yesterday’s decisions. A Python script indexes selected project files in SQLite, a database stored in one local file. Assistants can search it and request a short project summary. Both tools have read-only access.

**Try it locally** with Bash, Git and Python 3.11 or later on Linux, macOS or Windows with the Windows Subsystem for Linux (WSL). The scripts use the standard library. The terminal test needs no AI account, extra Python packages or external server.

!!! info "Check your setup"
    SQLite needs its full-text search feature (FTS5, Full-Text Search version 5). Run these commands. Check that the version is at least 3.11 and the second command finishes without an error.

    1. `PY3="$(command -v python3)" && "$PY3" --version`
    2. `python3 -c "import sqlite3; sqlite3.connect(':memory:').execute('CREATE VIRTUAL TABLE t USING fts5(x)')"`

    If `/usr/bin/python3` is older, as on Macs with Python 3.9, select Python 3.11 or later and rerun the checks. Use the absolute path from `echo "$PY3"` in the four client examples and the terminal test. For deletion checks, install `sqlite3` and `strings` (GNU `binutils` on Linux or Xcode Command Line Tools on macOS).

The **Model Context Protocol (MCP)** lets assistants call local tools. Claude Code, OpenAI Codex CLI, Gemini CLI and OpenCode support it. Other clients work if they can exchange requests and replies through standard input and output (`stdio`). JSON-RPC (JavaScript Object Notation Remote Procedure Call) defines how to match each request to its reply in structured text.

Use a separate database for each group of files that can be shared together. Set permissions to `0600` so only the owner can read and write it.

## What gets lost when you switch tools? { #problem }

Every AI coding CLI (Command-Line Interface) keeps its own isolated session history. When you switch from Claude Code to Codex CLI, or open a fresh session tomorrow, the new agent starts with zero memory of yesterday's architecture decisions, project status, or solved bugs.

Without a shared local index, two predictable failures happen:

1. **Repeated rediscovery:** Each agent runs `grep` and reads ten Markdown files from scratch, burning prompt tokens and repeating old mistakes.
2. **Oversized context dumps:** Pasting entire runbooks or chat logs into system prompts inflates every turn and crowds out the actual code you want to edit.

## How search and summaries work { #what-actually-works }

Index only the compact, high-signal plain-text files you already maintain (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `README.md`, `SKILL.md`, runbooks, closed decision logs, and Git commits tagged with an ADR, or Architecture Decision Record) into a single local SQLite FTS5 database, then expose two lean read-only tools over a `stdio` JSON-RPC 2.0 MCP server:

- `search(query, limit)`: returns FTS5 snippets ranked by BM25 (a standard relevance-ranking score for full-text search) with source file paths and section headings.
- `brief(project)`: returns a hard-capped project summary (`<= 5 KB`, or 5,120 bytes) combining the project overview, current state, and recent decisions.

Two SQLite pragmas keep concurrent reads and writes safe: **WAL** (Write-Ahead Logging, which lets multiple readers query while the indexer commits) and **`busy_timeout`** (how many milliseconds SQLite waits for a write lock before returning an error).

```mermaid
flowchart LR
    FILES["Plain-text repo docs<br/>(PROJECT.md, STATE.yaml, AGENTS.md, runbooks)"] -->|"index_memory.py<br/>(cron or git hook)"| DB["memory.db<br/>(SQLite FTS5, WAL, chmod 0600)"]
    DB -->|"read-only queries<br/>(busy_timeout=5000)"| MCP["memory_mcp.py<br/>(Python stdlib stdio MCP)"]
    MCP -->|"search() & brief() <= 5 KB"| CLIENTS["Claude Code / Codex CLI /<br/>Gemini CLI / OpenCode"]
```

## Build and test the index { #config-and-commands }

### 1. Index the project files { #1-minimal-sqlite-fts5-schema-and-indexer }

Save the script as `~/.local/bin/index_memory.py` after running `mkdir -p ~/.local/bin`. Choose a reviewed root. Selected files can still contain private text, including Git subjects. Names and size limits alone cannot detect secrets.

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

Run your first index build (replace `~/Projects` with your own repository root if different):

```bash
mkdir -p ~/.local/bin
ls -d ~/Projects  # Confirm your repo root exists
chmod +x ~/.local/bin/index_memory.py
~/.local/bin/index_memory.py --db ~/.local/share/agent-memory/personal.db ~/Projects
```

!!! note "Always pass all roots you want kept in that database"
    `index_memory.py` prunes any indexed document not seen during the current run. If you normally index both `~/Projects` and `~/Notes` into `personal.db`, passing only `~/Projects` on a later run will remove the `~/Notes` rows from the index.

### 2. Add the search and brief tools { #2-zero-dependency-stdio-mcp-server-search-and-brief }

Save this as `~/.local/bin/memory_mcp.py` (`chmod +x ~/.local/bin/memory_mcp.py`). It opens the database in read-only URI mode (`mode=ro`), sets `busy_timeout = 5000`, sanitizes raw FTS5 queries so hyphens or colons do not crash SQLite, and caps `brief(project)` strictly at `5,120` bytes (`5 KB`).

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

### 3. Connect your coding assistant { #3-register-once-across-all-four-ai-coding-clis }

Always use absolute paths for both `python3` and `memory_mcp.py` so GUI launchers and non-interactive sessions never fail on a stripped `PATH`. Replace `/path/to/home` with your actual home directory (`echo "$HOME"`). On macOS (or anywhere `/usr/bin/python3` is older than 3.11), resolve your Python 3.11+ binary first with `PY3="$(command -v python3)" && "$PY3" --version` and use that path instead of `/usr/bin/python3`.

**Claude Code** (via CLI or `~/.claude.json`):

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

### 4. Test a search from the terminal { #4-verify-the-mcp-server-end-to-end }

Test the `stdio` wire protocol directly from a clean shell before opening any AI CLI:

```bash
printf '%s\n%s\n%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search","arguments":{"query":"decision","limit":3}}}' \
| MEMORY_DB_PATH="$HOME/.local/share/agent-memory/personal.db" /usr/bin/python3 "$HOME/.local/bin/memory_mcp.py"
```

<!-- check-procedure -->
- **Check:** Run `stat -c '%a %n' ~/.local/share/agent-memory/personal.db` (macOS: `stat -f '%Lp %N' ~/.local/share/agent-memory/personal.db`) and execute the three-line JSON-RPC `stdio` probe above.
- **Expected:** Permissions report `600`, and the probe returns three valid JSON lines containing `"serverInfo"`, both `search` and `brief` in `tools/list`, and ranked snippets (or `"No matches"` if empty) without Python tracebacks.
- **If different:** Confirm the DB exists by running `index_memory.py` first, run `chmod 0600 ~/.local/share/agent-memory/personal.db`, and verify your Python path with `command -v python3` (`>= 3.11`).

## Remove indexed data and troubleshoot { #sqlite-vacuum }

### Why deleted text can remain in SQLite { #why-deleting-a-source-file-does-not-erase-it-from-sqlite }

Deleting a source leaves its database row until the next successful prune. Even then the full-text index, free pages or the write-ahead log (WAL) can retain bytes. Try this in an empty directory beside a copy of `index_memory.py`. Save as `check_removal.py` and run `python3 check_removal.py`. It only removes its own synthetic input.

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

Expect `FOUND` then `ABSENT`. A missing database, a failed read or a busy checkpoint stops the exercise. Close other readers and writers before checking a copy. This small example reads whole files into memory. It checks one exact byte sequence. Token fragments, other encodings, snapshots and backups can survive. Rotate any exposed credential.

### Keep personal and work databases physically separate

Never index employer documentation, student data, or client records into your personal `memory.db`. Run two separate databases with separate environment variables (`personal.db` vs. `work.db`, both `0600`) and attach only the matching MCP server inside each workspace. See [Data Isolation and Crash-Safe Outbox](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) for automated cross-domain guards.

### Common errors { #troubleshooting-table }

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `sqlite3.OperationalError: database is locked` | Indexer wrote while an agent queried without waiting | Enable `PRAGMA journal_mode = WAL;` and set `PRAGMA busy_timeout = 5000;` on both indexer and reader connections. |
| `fts5: syntax error near "-"` | Raw user query passed unquoted to `MATCH` | Quote every token in `safe_fts_query()` (as shown in `memory_mcp.py`) before running `MATCH`. |
| Deleted secret still visible via `strings` | SQLite freelist or uncheckpointed `-wal` file | `PRAGMA secure_delete = ON` → `DELETE` → `INSERT INTO docs_fts(docs_fts) VALUES('rebuild')` → `COMMIT` → `VACUUM` → `PRAGMA wal_checkpoint(TRUNCATE)` |
| MCP server works in terminal, fails in IDE | Non-interactive host lacks virtualenv or `~/.local/bin` on `PATH` | Register absolute paths (`/usr/bin/python3` and full script path) plus explicit `MEMORY_DB_PATH` in client config. |
| `brief()` cuts off important context | `README.md` is huge and crowds out `STATE.yaml` | Keep `STATE.yaml` under 2 KB and rank `PROJECT.md` + `STATE.yaml` ahead of `README.md` in `priority`. |
| `SyntaxError` or `TypeError` on macOS (`dict \| None` or `list[str]`) | Client launched Apple's system `/usr/bin/python3` (Python 3.9) | Resolve Python 3.11+ via `PY3="$(command -v python3)" && "$PY3" --version` (for example `/opt/homebrew/bin/python3`) and substitute that path in all four MCP configs. |
| `sqlite3.OperationalError: attempt to write a readonly database` in WAL mode | SQLite cannot create or map the `-shm` shared-memory file in a read-only directory | Keep the DB's parent directory writable by your user (while keeping the connection `mode=ro`), or checkpoint and switch to `PRAGMA journal_mode = DELETE;` before mounting a directory read-only. |

For the architecture rules behind keeping shared memory small and plain-text across tools, see Chapter 2 (*Files & Shared Memory*) of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch2).

## Prompts to adapt { #copy-paste-prompt-templates }

### 1. Build or extend the indexer for your workspace

```text
Inspect my local project directories under <PATH_1> and <PATH_2>.
Write a Python 3.11+ standard-library script `index_memory.py` that indexes PROJECT.md,
STATE.yaml, AGENTS.md, README.md, SKILL.md, runbooks, and recent Git decision commits into
a 0600 SQLite FTS5 database in WAL mode with busy_timeout=5000.
Exclude .env*, private keys, and any directory in .gitignore.
Add a unit test proving that deleting a file, rebuilding FTS5, and running VACUUM removes
a canary string from the raw database bytes.
```

### 2. Retrofit an existing repository with the 4 plain-text state files

```text
Inspect this repository without changing product code.
Create four concise plain-text files at the repo root:
1. PROJECT.md (purpose, scope, architecture in <= 40 lines)
2. STATE.yaml (verified current status, active branch, known blockers in <= 40 lines)
3. AGENTS.md (build/test commands, safety boundaries, conventions in <= 50 lines)
4. LOG.md (append-only dated entry summarizing the current baseline)
Keep all four files strictly factual and grounded in what exists in the repository today.
```

### 3. Build a `<= 6 KB` post-compaction hook

Compaction is when an AI session summarizes or trims older conversation turns to stay inside its context window. A compact recovery hook re-injects verified repo state right after compaction.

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

### 4. Audit and scrub leaked strings across SQLite FTS5 and WAL files

Paste after removing a secret, private note, or accidental paste from source files to verify it is purged from raw database bytes; replace `[database path]`, `[source directories]`, and `[canary or redacted string]`.

```text
Audit our local SQLite memory index at [database path] fed by [source directories] to confirm that [canary or redacted string] is completely absent from both query results and raw disk bytes.
1. Re-index reviewed sources, rebuild FTS5, run VACUUM and then check the result of PRAGMA wal_checkpoint(TRUNCATE).
2. Scan the raw binary bytes of `[database path]`, `[database path]-wal`, and `[database path]-shm` for `[canary or redacted string]` (case-insensitive) and print exact match counts (must be 0).
3. Find a synthetic marker before cleanup. Check its absence afterward. Fail on missing storage or read errors.
```

### 5. Run a cross-CLI MCP wiring and latency smoke test

Paste after registering a local memory MCP server across multiple coding CLIs to verify every client connects cleanly without hanging on `stdin` (standard input); replace `[MCP server command]`, `[configured CLI list, e.g., Claude Code, Codex, Gemini CLI, OpenCode]`, and `[test query]`.

```text
Wiring test only (do not edit product code): verify that our local SQLite memory MCP server started via `[MCP server command]` works cleanly across [configured CLI list, e.g., Claude Code, Codex, Gemini CLI, OpenCode].
1. Send one JSON-RPC `initialize`, `tools/list`, and `tools/call` request for query `[test query]` with stdin closed after input, measuring wall-clock latency in milliseconds.
2. Verify each CLI config file points to the exact same command, uses read-only flags where supported, and prints zero stderr noise on stdout.
3. Return a compact table (CLI, config path, status PASS/FAIL, latency ms, top result path) and fix only broken registration paths if any fail.
```

### 6. Reconstruct prior project history across local files and Git before restarting

Paste when picking up an older project or forgotten repo layout across multiple sessions so the agent mines disk history instead of guessing; replace `[project or topic keyword]`, `[database path]`, `[workspace root]`, and `[handoff file path]`.

```text
Before making any code edits, reconstruct the verified history of [project or topic keyword] using our local SQLite memory DB at [database path] and Git history under [workspace root].
1. Query the index and `git log --oneline -n 30` across matching repos to locate the active branch, last verified commit, abandoned experiments, and open decisions.
2. Separate verified facts on disk from stale or superseded drafts; cite exact file paths and commit hashes for every claim.
3. Write a concise recovery brief (under 80 lines) to [handoff file path] listing: current working state, dead ends already tried, open blockers, and the single smallest next step.
```

## Further reading

- [Governing AI Agents, Chapter 2: Shared Memory](https://lennertvhoy.github.io/governing-ai-agents/#ch2) (companion guide on governing autonomous coding agents)
- [Connect Krita to AI with Python](building-zero-dep-mcp-servers.md) (`krita-mcp` is an open-source MCP server bridging AI tools to the Krita digital painting app)
- [Data Isolation and Crash-Safe Outbox](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation)
- [Track project decisions in a repository with ProjectState](../workflows/projectstate.md)
