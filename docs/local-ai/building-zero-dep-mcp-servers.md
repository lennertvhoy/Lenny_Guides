---
title: Connect Krita to AI with Python
description: Try a small Python server, then see how the Krita drawing app protects your brushstrokes when you undo an AI edit.
---

# Connect Krita to AI with Python { #toolsmithing-zero-dependency-python-mcp-bridge-krita-mcp-case-study }

In the drawing app Krita, you paint over an AI assistant’s edit. What happens when you ask it to undo that edit? See how [the Krita bridge](https://github.com/lennertvhoy/krita-mcp) checks for new brushstrokes before restoring pixels.

**Try the Python example first.** With Python 3 and a Bash terminal, send `ping` and get `pong` back. You need no extra packages, account or drawing app. You can reuse this small server with other desktop apps.

**To try the full bridge**, use Linux, Git and Krita 6 with its Python plugin support (Qt6/PyQt6). Close Krita before installing `krita-mcp`, then reopen it and enable `agent_bridge`.

## Why desktop tools can fail { #problem }

The **Model Context Protocol (MCP)** lets an AI assistant call tools. Many examples use software development kits (SDKs) for Node.js or Python that pull in dozens of packages. Some also open a network port (TCP) on the same machine (`127.0.0.1`) or all interfaces (`0.0.0.0`).

1. **Startup failures.** A Python upgrade can break a virtual environment. If two servers both rename `state.tmp` to `state.json`, one can silently stop working.
2. **Missing undo history.** Krita’s Python methods `Node.setPixelData`, `setOpacity` and `Filter.apply` bypass `Ctrl+Z`. Unrestricted scripts or open ports can expose more of the desktop than intended.
3. **Unused tool descriptions.** Sending every tool definition with every request added thousands of text units (tokens) per turn in [Failure Mode #7](../prompts/agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue), wasting 20% of the input.

## How Python talks to Krita { #what-actually-works }

One Python process uses only the standard library. It reads requests from standard input and writes replies to standard output (together, `stdio`). **JSON-RPC 2.0** is the convention for pairing each call with its reply using an identifier in structured text (JSON).

The plugin receives commands through a Unix socket, a local connection only the owner can read or write (`0600`). It records edits and compares pixel fingerprints (SHA-1) before undoing them. The isolated tests use `Xvfb` (X Virtual Framebuffer, a virtual display) and `bubblewrap` (a Linux sandbox that runs without administrator rights).

```mermaid
flowchart LR
    CLI["MCP Client / Agent CLI"] -->|"JSON-RPC 2.0 (stdio)"| MCP["krita_mcp.py (Python stdlib, ~2,700 LOC)"]
    MCP -->|"JSON lines (Unix socket, chmod 0600)"| BRIDGE["agent_bridge (QLocalServer on Qt event loop)"]
    BRIDGE -->|"Sequential GUI-thread ops + SHA-1 undo journal"| KRITA["Running Krita 6 Instance"]
```

Five engineering boundaries keep `krita-mcp` predictable:

1. **Private Unix socket with live-listener protection:** `agent_bridge` binds `$XDG_RUNTIME_DIR/krita-mcp.sock` (or `$KRITA_MCP_SOCKET`) with `QLocalServer.SocketOption.UserAccessOption` (`chmod 0600`). Before removing an existing socket path, `bridge.py` probes it with `connect()`; if a live instance is serving it, the new instance disables its bridge rather than hijacking the socket.
2. **Bridge-side undo journal with SHA-1 verification:** Because Krita 6 Python pixel edits bypass native `Ctrl+Z`, `agent_bridge` snapshots replaced pixel regions (capped at **48 MB per edit**, **192 MB per document**) and prior property values. On `krita_undo`, it hashes the current region with **SHA-1** before restoring pixels so intervening manual brushstrokes are never silently overwritten.
3. **Deterministic bounds and opt-in scripting:** `rules.py` mirrors validation on both sides: symlink-resolved file paths limited to `$HOME` and `/tmp`, 16,384 px/side and 100 MP document ceilings, 500 shapes / 20,000 points per draw call, 1 MB max JSON payload, 2048 px max `krita_view` export, an action allow-list excluding quit/close/modal dialogs, and `krita_run_script` disabled unless Krita starts with `KRITA_MCP_ALLOW_SCRIPT=1`.
4. **Refuse to edit `kritarc` while Krita is open:** Krita overwrites `~/.config/kritarc` on shutdown, so `install.sh` checks whether Krita is running and leaves `kritarc` untouched rather than writing config edits that disappear on exit.
5. **Lean, scoped tool catalogs:** Keep each MCP server focused on one domain (`26` `krita_*` tools), truncate oversized payloads at the broker boundary, and attach desktop/GUI MCPs only to sessions explicitly doing GUI work.

## Run the examples { #config-and-commands }

### Test a Python server with ping { #minimal-stdlib-json-rpc-20-stdio-skeleton }

Save this Python 3 example as `ping_server.py`. It demonstrates dispatch for well-formed JSON requests over standard input and output. It needs no drawing application.

```python
#!/usr/bin/env python3
import json, sys

TOOLS = [{"name": "ping", "description": "Verify bridge health", "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False}}]

def handle(req):
    method, req_id = req.get("method"), req.get("id")
    if "id" not in req:
        return None  # notification
    if method == "initialize":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": "2024-11-05", "capabilities": {"tools": {}}, "serverInfo": {"name": "stdlib-mcp", "version": "0.1"}}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        params = req.get("params")
        if not isinstance(params, dict) or params.get("name") != "ping":
            return {"jsonrpc": "2.0", "id": req_id,
                    "error": {"code": -32602, "message": "Unknown tool"}}
        if params.get("arguments", {}) != {}:
            return {"jsonrpc": "2.0", "id": req_id,
                    "error": {"code": -32602, "message": "ping takes no arguments"}}
        return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": "pong"}]}}
    return None if req_id is None else {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Method not found"}}

for line in sys.stdin:
    if not line.strip():
        continue
    resp = handle(json.loads(line))
    if resp is not None:
        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()
```

```bash
python3 ping_server.py <<'JSON'
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ping","arguments":{}}}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"absent","arguments":{}}}
JSON
```

Only request 1 returns `pong`. Request 2 keeps its ID and reports `-32602` for invalid parameters. Both use the same method. In the full drawing bridge, `handle_call` in `krita_mcp.py` looks up the tool and runs its configured checks before calling the socket. An unknown name returns a tool result with `isError`. The plugin also uses `rules.py` to check operations inside Krita.

### Install and check the Krita bridge { #installing-and-checking-krita-mcp }

Verify the socket bridge with zero third-party Python dependencies:

```bash
# Close Krita before installing.
git clone https://github.com/lennertvhoy/krita-mcp.git
cd krita-mcp

./install.sh --dry-run
./install.sh
# Restart Krita and enable agent_bridge before checking.
./krita-mcp --check
```

Minimal MCP client registration (`mcpServers` JSON):

```json
{
  "mcpServers": {
    "krita": {
      "command": "/path/to/krita-mcp/krita-mcp"
    }
  }
}
```

### Check the launcher’s search path { #environment }

Non-interactive MCP hosts (IDE sidecars, GUI desktop launchers, or systemd services) rarely source `~/.bashrc` or `~/.zshrc`, so a server that works in your interactive terminal can fail silently on startup due to a stripped `PATH` or missing `XDG_RUNTIME_DIR`.

<!-- check-procedure -->
- **Check:** Compare your interactive shell environment against a clean non-interactive launcher (`env -i HOME="$HOME" PATH="/usr/bin:/bin" XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" /path/to/krita-mcp/krita-mcp --check`).
- **Expected:** Both commands exit successfully and print the Krita version, socket and status.
- **If different:** Replace bare command names (`python3`, `uvx`, `node`) in `mcpServers` JSON with absolute binary paths, pass explicit `env` keys (`XDG_RUNTIME_DIR`, `KRITA_MCP_SOCKET`) in client registration, and confirm `chmod 0600` ownership on the socket path.

### What happens when pixels change before undo { #concrete-json-rpc-20-wire-exchange-sha-1-undo-guard }

The messages below illustrate the conflict. The response fields and values are fictional.

```json
// 1. Client -> krita_mcp.py (stdio)
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"krita_draw_shapes","arguments":{"layer":"Ink","shapes":[{"type":"rect","x":120,"y":80,"width":240,"height":120,"stroke":"#d9a441"}]}}}

// 2. krita_mcp.py -> Client (returns region SHA-1 snapshot ID)
{"jsonrpc":"2.0","id":14,"result":{"content":[{"type":"text","text":"{\"ok\":true,\"undo_id\":\"u-0014\",\"region_sha1\":\"9f2c8e1a4b7d...\",\"bytes_saved\":115200}"}]}}

// 3. If the human paints manually over that region before `krita_undo`, the SHA-1 guard refuses to clobber it:
{"jsonrpc":"2.0","id":15,"result":{"isError":true,"content":[{"type":"text","text":"UNDO_CONFLICT: region SHA-1 changed since u-0014 (expected 9f2c8e1a4b7d, found 41a0bc93e211). Refusing to overwrite manual edits."}]}}
```

### Test Krita on a virtual display { #headless-xvfb-bubblewrap-ci-integration-tests }

Krita 6.0.4 segfaults under `QT_QPA_PLATFORM=offscreen` because Qt's clipboard object is null during startup. To run real end-to-end tests in CI without touching the host's running Krita instance or `~/.config`, `tests/private_krita.py` isolates a headless Krita inside `bubblewrap` (`bwrap`) and `Xvfb`:

- Fresh `tmpfs` over `/tmp` (hides host single-instance locks) and `/run/user/<uid>`.
- `--unshare-net`, `--unshare-ipc`, and `--unshare-pid` so all child processes die cleanly when `bwrap` exits.
- Private temp `HOME`, `XDG_*` directories, and a short `/tmp/kmcp-*` root (keeping `AF_UNIX` local Unix-socket paths well under the ~100-byte kernel limit).
- Private `Xvfb` display (`QT_QPA_PLATFORM=xcb`, `DISPLAY=:77`).

```bash
python3 -B -m unittest -v tests.test_krita_mcp
bash -n install.sh register.sh krita-mcp
python3 -B -m py_compile krita_mcp.py kritarc_switch.py mcp_json_entry.py pykrita/agent_bridge/*.py tests/*.py
python3 -B -m unittest -v tests.test_integration
```

## Limits and troubleshooting { #failure-modes-and-honest-limits }

- **Linux and Krita 6 only:** `krita-mcp` depends on Unix domain sockets and Krita 6's Qt6/PyQt6 APIs.
- **Sequential GUI-thread execution:** `agent_bridge` runs all calls sequentially on Krita's main Qt event loop to avoid thread-safety crashes; heavy filters block subsequent calls until finished.
- **Interleaved manual strokes vs. `krita_undo`:** Painting manually between agent edits intentionally triggers the SHA-1 mismatch guard rather than silently wiping your brushstroke.
- **No auto-launch:** If Krita is not running with `agent_bridge` enabled, tool calls fail cleanly with a short error instead of spawning GUI windows unexpectedly.
- **Zero-dep scope boundary:** Pure stdlib fits local `stdio` + Unix-socket bridges cleanly; remote HTTP/SSE (HTTP with Server-Sent Events) transport or OAuth justifies external libraries or a compiled binary once complexity grows.

## Further reading

- [lennertvhoy/krita-mcp](https://github.com/lennertvhoy/krita-mcp)
- [Run an assistant on a separate Hyprland desktop](../safety/headless-agent-desktop.md) (Hyprland is a Wayland tiling window manager)
- [Safety Boundaries](../safety/boundaries.md)
- [Choose between a script, local AI and cloud AI](local-vs-cloud-routing.md)
