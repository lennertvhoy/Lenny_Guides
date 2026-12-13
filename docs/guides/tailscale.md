---
title: Tailscale
description: Connect your devices into a private encrypted mesh VPN and expose loopback-only local services safely with tailscale serve.
lang: en
translation_key: guide-tailscale
---

# Tailscale

## One-line summary

Tailscale connects your devices into one private encrypted network, so your phone can reach your host from anywhere without opening ports on your router.

## What it does

Tailscale is a mesh VPN built on WireGuard. It installs a small daemon on each device and links them into a private "tailnet." Every device receives a stable `100.x.y.z` IP address and, if MagicDNS is enabled, a hostname like `studybox`. Traffic between your devices is encrypted end-to-end, with no public IP, static IP, or router port forwarding required.

For this guide, that means `student-phone` can SSH into `studybox` over the internet as if both devices sat on the same desk.

## When to use it

- **Remote SSH:** Connect from your phone, another laptop, or a VM back to `studybox`.
- **File sync or Git push:** Work with repositories on `studybox` from another device.
- **Accessing local web UIs:** Reach a dev server, notebook, or local agent UI on `studybox` safely over `tailscale serve`.
- **Reattaching to `tmux` sessions:** Leave builds or coding agents running on `studybox` and check in from `student-phone`.
- **Avoiding router port forwarding:** Keep port 22 closed to the public internet.

You can skip Tailscale when both devices share one trusted local network and you already know the local IP. Even then, Tailscale keeps connections working when you switch networks.

## What you need

- A host running Linux, macOS, or WSL (`studybox`).
- An Android phone (`student-phone`).
- Admin rights on `studybox` (`sudo`).
- A Tailscale account (Google, Microsoft, GitHub, or email).
- An SSH server on `studybox` (see [Student Setup](../getting-started/student-setup.md)).
- An SSH client on `student-phone` (see [Termux](termux.md)).

## Install and verify

Run these steps on `studybox` unless noted.

### 1. Install Tailscale

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```

### 2. Start Tailscale and log in

```bash
sudo tailscale up
```

Open the printed URL in a browser, sign in, and approve the device. On a headless server, let your own user manage Tailscale without `sudo` afterward:

```bash
sudo tailscale up --operator=$USER
```

### 3. Check status and find your Tailscale IP

```bash
tailscale status
tailscale ip -4
```

Expected output lists `studybox` as connected and prints a single `100.x.y.z` address. If the state shows `NeedsLogin`, finish the browser login first.

### 4. Install Tailscale on your phone

1. Install the Tailscale app from Google Play or Tailscale's download page.
2. Sign in with the **same account** you used on `studybox`.
3. Turn the connection toggle on.

### 5. Verify both devices reach each other

From `studybox`, ping the phone's Tailscale IP, then reverse from Termux on the phone:

```bash
ping -c 3 <peer-tailscale-ip>
```

Replies on both sides confirm the tailnet is up.

## Your first real workflow

Open Termux on `student-phone` and SSH into `studybox` (replacing `lenny` and `100.x.y.z` with your username and Tailscale IP):

```bash
ssh lenny@100.x.y.z
whoami
hostname
tailscale status
```

`whoami` and `hostname` confirm your commands are running on `studybox`, not on your phone.

## Exposing local web UIs safely (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Never bind a local agent UI or dev dashboard to `0.0.0.0` or forward router ports just to check it from your phone. Bind strictly to loopback (`127.0.0.1`), enforce password authentication with `0600` file permissions and `UMask=0077`, and let `tailscale serve` proxy traffic exclusively inside your encrypted tailnet.

### 1. Run the service strictly on loopback

Example systemd user unit (`~/.config/systemd/user/local-ui.service`):

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStartPre=/bin/sh -c 'mkdir -p "%h/.local/share/agent-ui" && chmod 700 "%h/.local/share/agent-ui"'
ExecStart=/usr/bin/env <your-server-cmd> --hostname 127.0.0.1 --port 4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Store your server password in `~/.config/agent-serve/env` with `chmod 600` (never commit it), then enable the service and verify it binds only to loopback and rejects unauthenticated requests:

```bash
chmod 600 ~/.config/agent-serve/env
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service

ss -ltn | grep 4096
# Expected: LISTEN ... 127.0.0.1:4096

curl -i http://127.0.0.1:4096/
# Expected: HTTP/1.1 401 Unauthorized
```

### 2. Proxy only to your tailnet (never Funnel)

```bash
tailscale serve --bg 4096
tailscale serve status
```

If HTTPS certificate provisioning is still pending on a new node, you can temporarily proxy HTTP inside the WireGuard tunnel (`tailscale serve --bg --http=80 4096`). Do **not** enable `tailscale funnel` unless you intentionally want the service exposed on the public internet.

## Common problems and fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| `tailscale up` hangs or says `NeedsLogin` | A captive portal, VPN, or firewall blocks login servers. | Finish authentication in a browser, or run `sudo tailscale up --operator=$USER` and open the printed link on another device. |
| Devices do not appear in each other's `tailscale status` | Signed into different Tailscale accounts or tailnets. | Sign out on the phone and sign back in with the exact same account. |
| `ssh` fails with `Connection refused` or `Connection timed out` | SSH daemon stopped, local firewall blocks port 22, or Mullvad VPN lockdown mode drops replies. | Run `sudo systemctl status sshd` and check ACLs. If running Mullvad VPN, apply the table-52 rule in [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md). |
| `tailscale status` shows connected, but `ping` fails | Firewall blocks UDP hole punching (`41641`). | Allow outbound UDP; Tailscale falls back to a DERP relay automatically when direct paths are blocked. |
| MagicDNS name does not resolve | MagicDNS is off or DNS cache has not refreshed yet. | Use the `100.x.y.z` IP directly, or enable MagicDNS in the admin console. |
| Tailscale disconnects when the phone screen locks | Android battery optimization pauses background VPNs. | Disable battery optimization for Tailscale in Android app settings. |
| Tailscale SSH blocks normal SSH key login | Tailscale SSH takes over auth on the `tailscale0` interface. | Use `tailscale ssh user@host`, or disable Tailscale SSH if you want standard `sshd` key auth. |

## Safety notes

!!! warning "Keep port 22 closed on your router"
    Tailscale removes any reason to expose SSH to the public internet. Leave router port forwarding off.

- Keep Tailscale updated through your package manager or `sudo tailscale update`.
- Use Tailscale ACLs if you ever share a tailnet with other people.
- Lock your phone with a screen PIN or biometric lock; once connected, it can reach `studybox`.
- Prefer `100.x.y.z` IPs in scripts so DNS timing cannot break automation.

## What to read next

- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md): fix asymmetric reply drops and boot races when a commercial VPN runs alongside Tailscale.
- [Termux](termux.md): configure Android SSH keys and mobile keepalives.
- [Safety Boundaries](../safety/boundaries.md): clear rules for what belongs on a phone versus a workstation.
