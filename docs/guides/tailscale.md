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

Tailscale is a mesh VPN built on WireGuard. It installs a small daemon on each device and links them into a private "tailnet." Every device receives a stable `100.x.y.z` IP address and, if **MagicDNS** (Tailscale's automatic device-name DNS) is enabled, a short hostname. Throughout this guide, `studybox` is an example placeholder for your host computer and `student-phone` is an example placeholder for your Android phone. Traffic between your devices is encrypted end-to-end, with no public IP, static IP, or router port forwarding required.

For this guide, that means `student-phone` can SSH into `studybox` over the internet as if both devices sat on the same desk.

## When to use it

- **Remote SSH:** Connect from your phone, another laptop, or a VM back to `studybox`.
- **File sync or Git push:** Work with repositories on `studybox` from another device.
- **Accessing local web UIs:** Reach a dev server, notebook, or local agent UI on `studybox` safely over `tailscale serve`.
- **Reattaching to `tmux` sessions:** Leave builds or coding agents running on `studybox` and check in from `student-phone`.
- **Avoiding router port forwarding:** Keep port 22 closed to the public internet.

You can skip Tailscale when both devices share one trusted local network and you already know the local IP. Even then, Tailscale keeps connections working when you switch networks.

## What you need

- A host running Linux, macOS, or WSL (Windows Subsystem for Linux) (`studybox`).
- An Android phone (`student-phone`).
- Admin rights on `studybox` (`sudo`).
- A Tailscale account (Google, Microsoft, GitHub, or email).
- An SSH server on `studybox` (see [Student Setup](../getting-started/student-setup.md)).
- An SSH client on `student-phone` (see [Termux](termux.md)).

## Install and verify

Run these steps on `studybox` unless noted.

### 1. Install Tailscale

**Linux:**

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```

**macOS:**

Install the official Tailscale app from [tailscale.com/download](https://tailscale.com/download) or via Homebrew:

```bash
brew install --cask tailscale
```

Open Tailscale from Applications, sign in, and skip to step 3.

**WSL (Windows Subsystem for Linux):**


<span id="course-wsl"></span>

**Course setup.** For [Student Setup](../getting-started/student-setup.md), the phone logs into Ubuntu in WSL 2. Disconnect the Windows client. Run the Linux installation above in Ubuntu with `systemd`, then `sudo systemctl enable --now tailscaled` before step 2. Use Ubuntu’s address, account and SSH server. Keep Ubuntu open. For access to Windows itself, [Tailscale recommends the Windows app alone](https://tailscale.com/docs/install/windows/wsl2).

### 2. Start Tailscale and log in (Linux / WSL2 with systemd)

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
PEER_IP="100.x.y.z"
ping -c 3 "$PEER_IP"
```

Replies on both sides confirm the tailnet is up.

## Your first real workflow

After [Termux setup](termux.md), connect from the phone. Run the remaining commands after login.

```bash
ssh studybox
whoami
hostname
tailscale status
```

`whoami` and `hostname` confirm your commands are running on `studybox`, not on your phone.

## Exposing local web UIs safely (`127.0.0.1` + `tailscale serve`) { #loopback-hardening }

Never bind a local agent UI or dev dashboard to `0.0.0.0` or forward router ports just to check it from your phone. Bind strictly to loopback (`127.0.0.1`), enforce password authentication with `0600` file permissions and `UMask=0077` (a systemd setting that makes newly created files readable only by your user), and let `tailscale serve` proxy traffic exclusively inside your encrypted tailnet.

### 1. Run the service strictly on loopback (Linux / systemd)

Use a read-only test dashboard with [rclone serve http](https://rclone.org/commands/rclone_serve_http/) on Linux with Bash, systemd, `ss` and `curl`. It reads `RCLONE_USER` and `RCLONE_PASS` for HTTP Basic authentication. A different application needs its own documented settings. In a fresh test directory, save a unique password from a password manager using letters and digits only for this file format. Keep the file private and outside the served directory.

```bash
(
set -euC
umask 077
mkdir -p ~/.config/systemd/user ~/.config/agent-serve
mkdir ~/.config/agent-serve/dashboard
printf 'Ready\n' > ~/.config/agent-serve/dashboard/index.html
read -rsp 'Dashboard password: ' pass
[[ $pass =~ ^[A-Za-z0-9]+$ ]] || exit 1
printf 'RCLONE_USER=reader\nRCLONE_PASS=%s\n' "$pass" > ~/.config/agent-serve/env
)
```

Save the following unit as `~/.config/systemd/user/local-ui.service`.

```ini
[Unit]
Description=Local Agent Web UI (loopback only)
After=network.target

[Service]
Type=simple
UMask=0077
EnvironmentFile=%h/.config/agent-serve/env
ExecStart=/usr/bin/rclone serve http %h/.config/agent-serve/dashboard --addr 127.0.0.1:4096
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

Check `command -v rclone` and adjust the binary path if necessary. After starting, wait for the service to listen. Proceed only if the **only** listener is `127.0.0.1:4096`, an anonymous request returns **401** and the password prompt succeeds with **200**. A public response, redirect, refusal or timeout means stop.

```bash
systemctl --user daemon-reload
systemctl --user enable --now local-ui.service
systemctl --user restart local-ui.service
```

### 2. Proxy only to your tailnet (never Funnel)

```bash
(
set -euo pipefail
systemctl --user is-active --quiet local-ui.service
listeners=$(ss -H -ltn 'sport = :4096' | awk '{print $4}')
[[ $listeners == 127.0.0.1:4096 ]] || exit 1
probe() {
  curl -q --noproxy '*' -sS --max-time 5 -o /dev/null -w '%{http_code}' "$@" http://127.0.0.1:4096/
}
anon=$(probe)
echo "Anonymous: $anon"
[[ $anon == 401 ]] || exit 1
auth=$(probe --user reader)
echo "Authenticated: $auth"
[[ $auth == 200 ]] || exit 1
tailscale serve --bg 4096
tailscale serve status
)
```

Wait for HTTPS before signing in. Check the displayed tailnet URL from a private browser window on the phone. Expect a password prompt, then `Ready`. Keep Funnel off. Review tailnet permissions and stop sharing with `tailscale serve --https=443 off` for this dedicated endpoint.

## Common problems and fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| `tailscale up` hangs or says `NeedsLogin` | A captive portal, VPN, or firewall blocks login servers. | Finish authentication in a browser, or run `sudo tailscale up --operator=$USER` and open the printed link on another device. |
| Devices do not appear in each other's `tailscale status` | Signed into different Tailscale accounts or tailnets. | Sign out on the phone and sign back in with the exact same account. |
| `ssh` fails with `Connection refused` or `Connection timed out` | SSH daemon stopped, local firewall blocks port 22, or Mullvad VPN lockdown mode drops replies. | Check the SSH service and access rules, then [inspect the routes](../linux/mullvad-and-tailscale.md#route-check). |
| `ping` | A blocked echo reply can hide a working connection. | Test SSH separately. Check policy rules before changing firewall settings. |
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
