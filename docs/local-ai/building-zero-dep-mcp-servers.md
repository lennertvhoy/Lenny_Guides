---
description: Building zero-dependency Python stdlib MCP servers over 0600 Unix domain sockets—covering JSON-RPC 2.0 wire frames, SHA-1 undo conflict guards, bubblewrap + Xvfb CI tests, and lean tool catalogs.
---

# Toolsmithing: Zero-Dependency Python MCP Servers

How to bridge real GUI desktop applications—such as Krita 6 (Qt6/PyQt6)—over `0600` Unix domain sockets using Python's standard library alone, with bridge-side undo journals, SHA-1 pixel-diff checks, isolated `Xvfb` + `bubblewrap` integration tests, and lean tool schemas.

## Problem

Most Model Context Protocol (MCP) tutorials wrap Node or Python SDKs with dozens of transitive dependencies and run over local TCP ports (`127.0.0.1` or `0.0.0.0`). On a real desktop workstation, that approach creates three concrete failures:

1. **Fragile runtime trees & startup races:** Heavy virtual environments or `uvx` wrappers break across host Python updates, and shared temp files (like two MCP servers racing on a fixed `state.tmp` -> `state.json` rename) leave servers silently disconnected.
2. **Broken application undo & unsafe defaults:** GUI plugin APIs often bypass the application's native undo stack (e.g., Krita's Python `Node.setPixelData`, `setOpacity`, and `Filter.apply` do not register with `Ctrl+Z`), while unrestricted scripts or TCP listeners widen the blast radius.
3. **The 20% context-tax trap:** Attaching bloated global MCP schemas to every worker session pads every LLM turn with thousands of unused schema tokens and widens blast radius (see the [measured before/after MCP schema diff](../prompts/agent-failure-modes.md#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue)).

## What actually works

Build the MCP server as a single auditable Python stdlib process speaking JSON-RPC 2.0 over `stdio`, and bridge it to an in-app plugin (`agent_bridge`) over a user-private (`0600`) Unix domain socket.

```mermaid
flowchart LR
    CLI["MCP Client / Agent CLI"] -->|"JSON-RPC 2.0 (stdio)"| MCP["krita_mcp.py (Python stdlib, ~2,700 LOC)"]
    MCP -->|"JSON lines (Unix socket, chmod 0600)"| BRIDGE["agent_bridge (QLocalServer on Qt event loop)"]
    BRIDGE -->|"Sequential GUI-thread ops + SHA-1 undo journal"| KRITA["Running Krita 6 Instance"]
```

Five engineering boundaries keep `krita-mcp` safe and deterministic:

1. **Private Unix socket with live-listener protection:** `agent_bridge` binds `$XDG_RUNTIME_DIR/krita-mcp.sock` (or `$KRITA_MCP_SOCKET`) using `QLocalServer.SocketOption.UserAccessOption` (`chmod 0600`). Before removing an existing socket path, `bridge.py` probes it with `connect()`; if a live Krita instance is serving it, the new instance disables its bridge rather than hijacking the socket.
2. **Bridge-side undo journal with SHA-1 verification:** Because Krita 6 Python pixel and property calls bypass native `Ctrl+Z`, `agent_bridge` snapshots replaced pixel regions (capped at **48 MB per edit**, **192 MB per document**) and prior property values per document. On `krita_undo`, it hashes the current region with **SHA-1** before restoring pixels so intervening manual brushstrokes are never silently overwritten.
3. **Deterministic bounds & disabled-by-default code execution:** `rules.py` mirrors validation on both sides: symlink-resolved file paths limited to `$HOME` and `/tmp`, 16,384 px/side and 100 MP document ceilings, 500 shapes / 20,000 points per draw call, 1 MB max JSON payload, 2048 px max `krita_view` export, an action allow-list excluding quit/close/modal dialogs, and `krita_run_script` disabled unless Krita starts with `KRITA_MCP_ALLOW_SCRIPT=1`.
4. **Refuse to edit `kritarc` while Krita is open:** Krita overwrites `~/.config/kritarc` on shutdown, so `install.sh` checks whether Krita is running and leaves `kritarc` untouched rather than writing config changes that vanish on exit.
5. **Lean, scoped tool catalogs:** Keep each MCP server focused on one domain (`26` `krita_*` tools here), truncate oversized payloads at the broker boundary (preventing raw file dumps from blowing up context windows), and attach desktop/GUI MCPs only to sessions explicitly doing GUI work.

## Config and commands

Verify the socket bridge without installing third-party Python packages:

```bash
git clone https://github.com/lennertvhoy/krita-mcp.git
cd krita-mcp

# Preview symlinks and kritarc updates without writing
./install.sh --dry-run

# Install plugin symlink + launcher (updates kritarc only while Krita is closed)
./install.sh

# Verify live Unix socket connectivity from the stdlib launcher
krita-mcp --check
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

### Launcher Environment & PATH Parity { #environment }

Non-interactive MCP hosts (IDE sidecars, GUI desktop launchers, or systemd services) rarely source `~/.bashrc` or `~/.zshrc`, so a server that works cleanly in your interactive terminal can fail silently on startup due to a stripped `PATH` or missing `XDG_RUNTIME_DIR`.

<!-- check-procedure -->
- **Check:** Compare your interactive shell environment against a clean non-interactive launcher (`env -i HOME="$HOME" PATH="/usr/bin:/bin" XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" /path/to/krita-mcp/krita-mcp --check`).
- **Expected:** The launcher prints `ok` using absolute executable paths and resolves `$XDG_RUNTIME_DIR/krita-mcp.sock` without relying on shell aliases, virtualenv activation, or user `PATH` additions.
- **If different:** Replace bare command names (`python3`, `uvx`, `node`) in `mcpServers` JSON with absolute binary paths, pass explicit `env` keys (`XDG_RUNTIME_DIR`, `KRITA_MCP_SOCKET`) in the client registration, and confirm `chmod 0600` ownership on the socket path.

### Concrete JSON-RPC 2.0 Wire Exchange & SHA-1 Undo Guard

Because `krita_mcp.py` speaks raw newline-delimited JSON-RPC 2.0 over `stdio` and forwards tool calls over `$XDG_RUNTIME_DIR/krita-mcp.sock`, every frame is directly inspectable:

```json
// 1. Client -> krita_mcp.py (stdio)
{"jsonrpc":"2.0","id":14,"method":"tools/call","params":{"name":"krita_draw_shapes","arguments":{"layer":"Ink","shapes":[{"type":"rect","x":120,"y":80,"w":240,"h":120,"stroke":"#d9a441"}]}}}

// 2. krita_mcp.py -> Client (returns region SHA-1 snapshot ID)
{"jsonrpc":"2.0","id":14,"result":{"content":[{"type":"text","text":"{\"ok\":true,\"undo_id\":\"u-0014\",\"region_sha1\":\"9f2c8e1a4b7d...\",\"bytes_saved\":115200}"}]}}

// 3. If the human paints manually over that region before `krita_undo`, the SHA-1 guard refuses to clobber their brushstroke:
{"jsonrpc":"2.0","id":15,"result":{"isError":true,"content":[{"type":"text","text":"UNDO_CONFLICT: region SHA-1 changed since u-0014 (expected 9f2c8e1a4b7d, found 41a0bc93e211). Refusing to overwrite manual edits."}]}}
```

### Headless `Xvfb` + `bubblewrap` CI integration tests

Krita 6.0.4 segfaults at startup under `QT_QPA_PLATFORM=offscreen` because Qt's clipboard object is null during initialization. To run real end-to-end integration tests in CI without touching the host's running Krita instance or `~/.config`, `tests/private_krita.py` isolates a headless Krita inside `bubblewrap` (`bwrap`) and `Xvfb`:

- Fresh `tmpfs` over `/tmp` (hides the host's `/tmp/qtsingleapp-Krita*` single-instance lock so test Krita never forwards args to the user's GUI window) and `/run/user/<uid>`.
- `--unshare-net`, `--unshare-ipc`, and `--unshare-pid` (when `bwrap` exits, every child dies cleanly).
- Private temp `HOME`, `XDG_*` directories, and a short `/tmp/kmcp-*` root (keeping `AF_UNIX` socket paths well under the ~100-byte kernel limit).
- Private `Xvfb` display (`QT_QPA_PLATFORM=xcb`, `DISPLAY=:77`).

```bash
# Pure-Python unit tests (27 tests against fake Unix socket bridge; ~4.4 s, no Krita required)
python3 -B -m unittest -v tests.test_krita_mcp

# Syntax checks across all scripts and plugin files
bash -n install.sh register.sh krita-mcp
python3 -B -m py_compile krita_mcp.py kritarc_switch.py mcp_json_entry.py pykrita/agent_bridge/*.py tests/*.py

# Isolated end-to-end integration tests (requires krita, bwrap, and Xvfb)
python3 -B -m unittest -v tests.test_integration
```

## Failure modes and honest limits

- **Linux & Krita 6 only:** `krita-mcp` relies on Unix domain sockets and Krita 6's Qt6/PyQt6 APIs. Krita 5 (Qt5), macOS, and Windows are unsupported.
- **Sequential GUI-thread execution:** `agent_bridge` executes all requests sequentially on Krita's main Qt event loop to avoid thread-safety crashes; heavy filters or large canvases block subsequent tool calls until finished.
- **Interleaved manual strokes vs. `krita_undo`:** Because pixel edits bypass Krita's native undo stack, painting manually between two agent calls triggers the SHA-1 mismatch guard rather than letting `krita_undo` silently wipe your manual stroke.
- **No auto-launch:** If Krita is not already running with `agent_bridge` enabled, every tool fails cleanly with a one-sentence error instead of spawning GUI windows behind the user's back.
- **Zero-dep scope boundary:** Pure stdlib works cleanly for local `stdio` + Unix-socket bridges; remote HTTP/SSE transport, OAuth, or binary streaming protocols justify external libraries or a small compiled Go/Rust binary once complexity outgrows stdlib `json` + `socket`.

## Further reading

- Primary repository: [lennertvhoy/krita-mcp](https://github.com/lennertvhoy/krita-mcp)
- Headless GUI isolation for agents: [Headless Agent Desktop](../safety/headless-agent-desktop.md)
- Tool-boundary security & prompt-injection limits: [Boundaries](../safety/boundaries.md)
- Routing & avoiding the 20% schema tax: [Local AI vs. Frontier Cloud Routing](local-vs-cloud-routing.md)
