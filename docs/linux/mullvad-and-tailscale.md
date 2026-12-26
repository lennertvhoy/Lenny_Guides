---
title: Check the return route with Mullvad and Tailscale
description: Find out which network Linux uses to reply when Tailscale can reach a computer but its web server times out.
---

# Check the return route with Mullvad and Tailscale { #mullvad-vpn-and-tailscale-without-broken-replies }

Why does `tailscale ping` work when the web server on the same computer won’t respond? Tailscale connects your devices over a private network. With Mullvad’s lockdown mode on, Linux may send the web server’s reply through Mullvad’s encrypted tunnel even when the ping took the Tailscale route.

Start with the [read-only route checks](#route-check) from a local console. These examples assume Linux, administrator access, two configured virtual private networks (VPNs), and permission to change routing. A change can interrupt remote access.

## Problem

Mullvad uses WireGuard to carry traffic through its tunnel (`wg0-mullvad`). Its kill switch can block traffic outside the tunnel. Here are five problems to check when you also use Tailscale’s device network (`tailscale0`).

1. **Inbound Tailscale connections time out silently.** `tailscale ping` succeeds and `ss` shows local services listening, yet SSH, dev servers, and streaming ports over the tailnet never finish their handshake.
2. **Boot race leaves `tailscaled` offline.** Wrapping `tailscaled` in `mullvad-exclude` fails at boot if `mullvad-daemon` has not yet created `/sys/fs/cgroup/net_cls/mullvad-exclusions`. `mullvad-exclude` silently launches `tailscaled` outside the exclusion group, and Mullvad's kill switch drops all control-plane traffic.
3. **Dual-stack connection stalls.** When IPv6 is disabled inside the VPN tunnel (and refused by lockdown mode) while the local LAN still advertises global IPv6, `getaddrinfo()` tries every `AAAA` record for roughly 1 second each before falling back to IPv4.
4. **Tunnel drops leak BitTorrent or browser traffic.** Relying on routing tables alone lets a torrent client fall back to the default gateway when the VPN reconnects; conversely, excluding an entire browser binary in the VPN GUI leaks every non-work tab.
5. **Global Tailscale DNS overrides break LAN/AD resolution.** Enabling "Override DNS servers" in Tailscale installs a catch-all `.` rule on Windows endpoints (breaking Active Directory SRV lookups) and turns a single host running a local resolver into a tailnet-wide DNS single point of failure.

## What actually works

### Fix the two Tailscale-vs-Mullvad root causes

```mermaid
flowchart TD
    A[Local service sends reply packet] --> B{ip rule prio 100:<br/>lookup table 52}
    B -->|One selected peer| C[tailscale0]
    B -->|Other destination| D{ip rule prio 5199:<br/>fwmark != 0x6d6f6c65?}
    D -->|Not excluded / unmarked| E[Route via wg0-mullvad]
    D -->|In net_cls:/mullvad-exclusions| F[Bypass tunnel via LAN/WAN]
```

1. **Trace the reply.** In this setup rule 5199 for Mullvad preceded Tailscale’s rule 5200. The excluded network daemon could reach a peer while an unmarked application reply took the Mullvad tunnel. A successful `tailscale ping` tests a different path. Check your actual priorities and routes before changing either.
2. **Wait for the `net_cls` cgroup before starting `tailscaled`.** Order `tailscaled.service` after `mullvad-daemon.service` and poll briefly for `/sys/fs/cgroup/net_cls/mullvad-exclusions` in `ExecStartPre` before calling `mullvad-exclude`.

### Isolate split tunneling by browser profile, not binary

Mullvad's exclusion mechanism uses `net_cls:/mullvad-exclusions`, which child processes inherit. Many corporate Single Sign-On (SSO) portals block shared commercial VPN exit IPs via conditional-access policies, yet excluding a shared browser executable exposes every personal tab. Instead:

- **Dedicated web-app profile:** Launch SSO or employer web apps with an isolated `--user-data-dir` wrapped in a guarded `mullvad-exclude` launcher while your main browser stays inside the tunnel.
- **Selective domain bypass inside a tunneled browser (PAC + local proxy):** Run a minimal HTTP proxy bound strictly to `127.0.0.1:18123` inside `mullvad-exclude` serving a **PAC (Proxy Auto-Config)** script at `/proxy.pac`, and point Firefox (`network.proxy.type = 2`, `network.proxy.autoconfig_url`) at it. Matching work/SSO domains return `PROXY 127.0.0.1:18123` (egressing via the local gateway); everything else returns `DIRECT` (staying inside `wg0-mullvad`).

### Prefer IPv4 on dual-stack hosts without disabling IPv6

Appending `precedence ::ffff:0:0/96  100` to `/etc/gai.conf` adjusts RFC 6724 address sorting so IPv4-mapped addresses win over unreachable global IPv6 on dual-stack hosts, cutting multi-second connection stalls down to milliseconds while keeping IPv6-only hosts reachable.

### Bind torrent clients to `wg0-mullvad`

Interface binding enforces a fail-closed boundary inside the application socket: if `wg0-mullvad` disappears, the client cannot bind to `eth0` or `wlan0` and drops to zero bytes transferred. Disable UPnP/NAT-PMP port forwarding and Local Peer Discovery alongside interface binding.

### Remove MagicDNS single points of failure

1. Keep **Override DNS servers** turned **OFF** in the Tailscale admin console so clients resolve LAN and Active Directory records locally and use Tailscale DNS only for MagicDNS split domains.
2. Lock domain-joined or classroom Windows hosts with `HKLM\SOFTWARE\Policies\Tailscale\UseTailscaleDNSSettings = never` (or `TS_ENABLEDNS=never` during MSI install) so reinstalls cannot re-enable global DNS overrides.
3. When forwarding tailnet names from a local DNS server such as `dnsmasq` or AdGuard Home, forward only your exact tailnet suffix (`[/<your-tailnet>.ts.net/]<magicdns-ip>`), never the generic top-level suffix.

## Config and commands

### 1. Mullvad baseline

```bash
mullvad auto-connect set on
mullvad lockdown-mode set on
mullvad lan set allow
mullvad dns set default --block-malware
```

Leave `mullvad-early-boot-blocking` off unless you intentionally want to block pre-login services, and keep IPv6-in-tunnel off.

### 2. Wait for the exclusion cgroup in `tailscaled`

First verify the exact binary paths and default `ExecStart=` arguments on your distribution (`command -v mullvad-exclude tailscaled` and `systemctl cat tailscaled`), then create `/etc/systemd/system/tailscaled.service.d/10-mullvad-exclude.conf`:

```ini
[Unit]
After=mullvad-daemon.service

[Service]
ExecStartPre=/bin/sh -c 'for i in $(seq 1 20); do [ -d /sys/fs/cgroup/net_cls/mullvad-exclusions ] && exit 0; sleep 0.5; done; exit 1'
ExecStart=
ExecStart=/usr/bin/mullvad-exclude /usr/bin/tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/run/tailscale/tailscaled.sock --port=${PORT} $FLAGS
```

Reload and verify `tailscaled` sits inside `/mullvad-exclusions`:

```bash
sudo systemctl daemon-reload
sudo systemctl restart tailscaled
sed -n 's/^[0-9][0-9]*:net_cls://p' /proc/$(systemctl show tailscaled -p MainPID --value)/cgroup
# Expected: /mullvad-exclusions
```

### 3. Add and persist the early table-52 policy rule

<span id="route-check"></span>
Replace the sample address with one actual peer. Compare its route with a public destination before changing anything. Lower priority numbers run first.

```bash
peer=100.100.10.20
ip -4 rule show
ip -4 route show table 52
ip -4 route get "$peer"
ip -4 route get 1.1.1.1
ip -6 rule show
ip -6 route show table 52
```

Stop if priority 100 is taken, the peer already uses `tailscale0`, or the table lacks a specific route for that peer via `tailscale0`. A `default` route from an exit node could capture public traffic under a broad rule. An advertised `192.0.2.0/24` would also capture `192.0.2.8` even if the public probe looks fine. Inspect each such destination. This example changes only one IPv4 peer.

```bash
sudo ip -4 rule add to "$peer/32" lookup 52 priority 100
ip -4 route get "$peer"     # tailscale0
ip -4 route get 1.1.1.1     # wg0-mullvad
```

Repeat the application test. Undo the trial with `sudo ip -4 rule del to "$peer/32" lookup 52 priority 100`. Only persist a tested result. Substitute the same address in the optional timer service below and disable the timer before undoing a persistent rule.

`/etc/systemd/system/tailscale-mullvad-rule.service`:

```ini
[Unit]
Description=Ensure Tailscale table 52 precedes Mullvad policy rule
After=network-online.target tailscaled.service mullvad-daemon.service

[Service]
Type=oneshot
ExecStart=/bin/sh -ec 'rules=$$(ip -4 rule show priority 100); [ -z "$$rules" ] || exit 0; ip -4 route show table 52 exact 100.100.10.20/32 | grep -qw tailscale0; ip -4 rule add to 100.100.10.20/32 lookup 52 priority 100'
```

`/etc/systemd/system/tailscale-mullvad-rule.timer`:

```ini
[Unit]
Description=Re-check Tailscale table 52 policy rule every 60 seconds

[Timer]
OnBootSec=10s
OnUnitActiveSec=60s

[Install]
WantedBy=timers.target
```

Enable the timer:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tailscale-mullvad-rule.timer
```

### 4. Profile-isolated browser launcher

```bash
#!/usr/bin/env bash
set -euo pipefail
runner=()
if command -v mullvad-exclude >/dev/null && systemctl is-active --quiet mullvad-daemon; then
  runner=(mullvad-exclude)
fi
exec "${runner[@]}" /usr/bin/chromium \
  --app="${1:?usage: web-app-direct <url>}" \
  --user-data-dir="$HOME/.local/share/isolated-webapps/chromium"
```

### 5. IPv4 precedence (`/etc/gai.conf`)

```text
precedence ::ffff:0:0/96  100
```

### 6. Bind qBittorrent to `wg0-mullvad`

In `~/.config/qBittorrent/qBittorrent.conf` (qBittorrent 5.3+):

```ini
[BitTorrent]
Session\Interface=wg0-mullvad
Session\InterfaceName=wg0-mullvad
Session\Encryption=1
Session\AnonymousModeEnabled=true
Session\LSDEnabled=false

[Network]
PortForwardingEnabled=false
```

Verify every listening and outbound socket binds strictly to `%wg0-mullvad`:

```bash
ss -antup | grep qbittorrent
```

### 7. Optional (for mixed Linux/Windows or corporate LAN tailnets): Lock Windows Tailscale DNS policy

```powershell
reg add "HKLM\SOFTWARE\Policies\Tailscale" /v UseTailscaleDNSSettings /t REG_SZ /d never /f
```

Or pass `TS_ENABLEDNS=never` to `msiexec /i tailscale-setup.msi ... /quiet`.

## Failure modes and honest limits

- **Excluded apps still rely on `systemd-resolved`:** Under `lockdown-mode set on`, processes in `/mullvad-exclusions` bypass the packet kill switch, **but `systemd-resolved` is not excluded**. If the tunnel stays connected while `mullvad-daemon` stops or crashes, DNS lookups fail even for excluded browsers.
- **`curl` ignores `/etc/gai.conf` when built with `c-ares`:** Pass `curl --ipv4` if a CLI transfer still hits a 1-second IPv6 timeout per `AAAA` record.
- **Strict Linux `net_cls` assumption:** The `ExecStartPre` check targets the legacy `net_cls` cgroup hierarchy that Mullvad's Linux client uses (`1:net_cls:/mullvad-exclusions`). Verify your distribution mounts `net_cls` before assuming the check path applies unchanged.
- **No automated test suite covers live VPN tunnels here:** Every rule above prevents real observed breakage, but re-verify with `ip route get` and `ss -ltnup` after major Mullvad or Tailscale daemon upgrades.

## Further reading

- [Tailscale guide](../guides/tailscale.md): initial tailnet setup and loopback `tailscale serve` hardening.
- [Termux guide](../guides/termux.md): SSH keepalives and Git checks from Android.
- [Safety Boundaries](../safety/boundaries.md): rules for what belongs on a phone versus a workstation.
