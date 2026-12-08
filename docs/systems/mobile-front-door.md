# The Mobile Front Door

Control workstation dev sessions and coding agents from a phone over loopback-bound services, `tailscale serve`, Termux, and Herdr terminal multiplexing—without opening public ports or triggering phone alert fatigue.

## Problem

Leaving coding agents or local web UIs running on a workstation creates an awkward trade-off when you step away from your desk:

- Binding services to `0.0.0.0` or forwarding router ports exposes local agents and workspaces to untrusted networks.
- Running agents inside an ordinary desktop terminal kills them the moment the window closes or the SSH connection drops on cellular handoff.
- Sending every agent log line or hourly "still waiting" update to your phone trains you to ignore real emergencies.

## What actually works

```mermaid
flowchart LR
    P[Phone: Termux + Browser] -->|WireGuard tailnet| TS[Tailscale Interface]
    TS -->|SSH :22| H[Herdr Server<br/>persistent agent panes]
    TS -->|HTTPS proxy<br/>tailscale serve| LB[127.0.0.1:4096<br/>UMask 0077 + Auth]
    H --> A[Workstation Agent / Repo]
    A -.->|Rate-limited push gate<br/>max 2/day, quiet hours| P
```

Four small boundaries make mobile access safe and durable:

1. **Loopback binding + `tailscale serve` (never Funnel, never `0.0.0.0`).** Bind agent web servers strictly to `127.0.0.1` with authentication enabled and `0700`/`0600` file permissions. Proxy traffic exclusively across the encrypted tailnet using `tailscale serve --bg`. Do not enable Tailscale Funnel unless you deliberately want public internet exposure.
2. **Herdr for session persistence across drops.** Run coding agents and dev servers inside `herdr` on the workstation. Detaching with `Ctrl+B` then `q` leaves every pane alive across laptop sleep, SSH timeouts, and mobile network switches. Reattaching over Termux shows the exact workspace and sidebar state (`working`, `blocked`, `done`, `idle`).
3. **Predictable wireless wake fallbacks.** When Wake-on-LAN fails across Wi-Fi adapters, a scheduled `rtcwake` window gives headless hosts a predictable maintenance/morning wake window without exposing IPMI or router ports.
4. **A single, user-owned push gate for phone alerts.** Desktop completion notices belong on the desktop, not your phone. Send mobile push alerts only when a human must act now (failed backup, stalled job blocking a deadline, critical quota error), enforced by a hard gate: maximum 2 normal pushes per day, at least 180 minutes apart, quiet hours (`23:00–07:00`), and 6-hour deduplication per stable problem key.

### Phone vs. workstation split

| Action | Phone (Termux / Mobile Browser) | Workstation |
|---|---|---|
| Check `herdr` sidebar (`blocked` / `done`) | Yes | Yes |
| Read short handoff (`STATUS.md`, `git status`) | Yes | Yes |
| Approve a single bounded prompt | Yes | Yes |
| Review large diffs, merges, or installs | No | Yes |
| Security decisions (`.env`, `sudo`, force-push) | No | Yes |

## Config and commands

### 1. Run the local agent UI strictly on loopback

Create a systemd user unit (for example `~/.config/systemd/user/opencode-serve.service`) that enforces `127.0.0.1`, restrictive umask, and password loading from a `0600` environment file:

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStartPre=/bin/sh -c 'mkdir -p "%h/.local/share/opencode" && chmod 700 "%h/.local/share/opencode"'
ExecStart=/usr/bin/env opencode serve --hostname 127.0.0.1 --port 4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Store `OPENCODE_SERVER_PASSWORD` in `~/.config/agent-serve/env` with `chmod 600` (never commit it). Enable and start the unit:

```bash
chmod 600 ~/.config/agent-serve/env
systemctl --user daemon-reload
systemctl --user enable --now opencode-serve.service
```

Verify it listens only on loopback and rejects unauthenticated requests:

```bash
ss -ltn | grep 4096
# Expected: LISTEN ... 127.0.0.1:4096

curl -i http://127.0.0.1:4096/
# Expected: HTTP/1.1 401 Unauthorized
```

### 2. Proxy over Tailscale without public exposure

Expose the loopback port exclusively to devices signed into your tailnet:

```bash
tailscale serve --bg 4096
```

If ACME certificate provisioning for HTTPS is still pending on a new tailnet node, you can temporarily serve HTTP inside the WireGuard tunnel (transport remains encrypted end-to-end by Tailscale):

```bash
tailscale serve --bg --http=80 4096
```

Confirm the active serve mapping:

```bash
tailscale serve status
```

### 3. Harden Termux SSH and attach to Herdr

In Termux on Android, keep `~/.ssh/config` resilient against mobile NAT timeouts:

```sshconfig
Host <host>
  HostName <host>
  User <user>
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Connect from Termux and reattach to your workstation workspace or running server:

```bash
ssh <host>
cd ~/Projects/<repo>
herdr
```

Or attach a remote CLI session directly to the loopback/tailnet server once authenticated:

```bash
opencode attach http://127.0.0.1:4096
```

## Failure modes and honest limits

- **Mullvad VPN silently drops `tailscale serve` and SSH replies.** If the workstation also runs Mullvad with lockdown mode, inbound tailnet traffic fails unless the early table-52 policy rule (`priority 100`) and `tailscaled` exclusion drop-in from [Mullvad VPN and Tailscale](mullvad-and-tailscale.md) are active.
- **Android background killing.** Aggressive vendor battery savers pause Tailscale or Termux when the screen locks. Exempt both apps from battery optimization in Android settings.
- **Small-screen approval traps.** Approving shell commands or large diffs on a virtual keyboard causes misreads and accidental taps. Keep phone interactions limited to status inspection, `git status`, and single-step unblocking; defer merges, package installs, and credential changes until back at the workstation.
- **Push gate discipline.** Bypassing rate limits or quiet hours for "task finished" notices recreates alert fatigue within days. Reserve phone pushes strictly for actionable blocks or risks.

## Further reading

- [Mullvad VPN and Tailscale](mullvad-and-tailscale.md) — policy routing and `mullvad-exclude` fixes required when a commercial VPN runs on the same host.
- [Herdr guide](../guides/herdr.md) — prefix keys, sidebar states, and pane management.
- [Termux guide](../guides/termux.md) — installing Termux from F-Droid and setting up SSH keys.
- [Tailscale guide](../guides/tailscale.md) — initial workstation and phone onboarding.
- [Safety Boundaries](../safety/boundaries.md) — rules for what belongs on a phone versus a workstation.
