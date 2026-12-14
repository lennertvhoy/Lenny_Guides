---
title: Termux
description: Turn an Android phone into a lightweight Linux SSH client with keepalives for quick status checks, Git inspection, and tmux reattachment.
lang: en
translation_key: guide-termux
---

# Termux

## One-line summary

Termux turns your Android phone into a small Linux terminal so you can SSH into your study machine, reattach to `tmux` (a terminal multiplexer that keeps shells running after you disconnect), and check Git repositories on the go.

## What it does

Termux provides a real Linux-like command line on Android:

- `ssh` to connect to remote machines such as your study host.
- `git` to inspect repositories, pull changes, and check handoffs.
- `nano` for tiny quick edits.
- Standard Unix tools (`ls`, `cd`, `cat`, `grep`) so your normal commands work unchanged.

It is not a replacement for a laptop or IDE, but it keeps you unblocked when you only have your phone.

## When to use it

Use Termux for short, low-risk tasks away from your desk:

- Running `git status` or `git log` in `~/Projects/my-project`.
- Reattaching to a `tmux` session to see whether a long build finished.
- Reading short logs or status files on the go.
- Approving a single bounded next step.

Leave large diffs, merges, security decisions, and installs for a full keyboard and screen.

## What you need

- An Android phone or tablet (referred to as `student-phone` in examples below).
- Termux installed from **F-Droid** (the Google Play build is unmaintained and outdated).
- Your host computer (referred to as `studybox` in examples below) reachable over LAN or [Tailscale](tailscale.md) (a private WireGuard mesh VPN), with SSH enabled.
- About 15 minutes for initial setup.

## Install and verify

1. Install Termux from [F-Droid](https://f-droid.org/packages/com.termux/).
2. Update packages and install OpenSSH, Git, and Nano:

   ```bash
   pkg update && pkg upgrade -y
   pkg install -y openssh git nano
   ```

3. Verify each tool prints a version string:

   ```bash
   ssh -V
   git --version
   nano --version
   ```

## Your first real workflow

### 1. Create or copy an SSH key

Generate a dedicated key pair on the phone (or copy an existing private key into `~/.ssh/`):

```bash
ssh-keygen -t ed25519 -C "<your-username>@student-phone"
```

Copy the public key to `studybox` using `ssh-copy-id` (replacing `<your-username>` and `100.x.y.z` with your host username and Tailscale IP):

```bash
ssh-copy-id <your-username>@100.x.y.z
```

If `ssh-copy-id` is not available or password login is disabled on `studybox`, print the public key with `cat ~/.ssh/id_ed25519.pub` and append that single line to `~/.ssh/authorized_keys` on `studybox`, then lock permissions on the host:

```bash
# Run on studybox if you copied the key manually
mkdir -p ~/.ssh && chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys
```

### 2. Add mobile SSH keepalives (`~/.ssh/config`)

Mobile carriers and Wi-Fi handoffs drop idle TCP connections quietly. Add `ServerAliveInterval` and `ServerAliveCountMax` in `~/.ssh/config` so stale connections detect drops cleanly instead of freezing:

```sshconfig
Host studybox
  HostName 100.x.y.z       # replace with your Tailscale IP (or MagicDNS name)
  User <your-username>     # replace with your Linux/macOS username
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Lock permissions on your SSH directory and config:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/config ~/.ssh/id_ed25519
```

### 3. Connect and check your project

```bash
ssh studybox
cd ~/Projects/my-project
git status
```

If you run background tasks or coding agents inside `tmux` on `studybox`, reattach directly with `tmux attach` and detach again with `Ctrl+B` then `d` before typing `exit`.

## Common problems and fixes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ssh: command not found` | OpenSSH is not installed. | Run `pkg install -y openssh`. |
| `Connection refused` | SSH server stopped on `studybox` or firewall blocks port 22. | Check `sudo systemctl status sshd` (`ssh` on Debian/Ubuntu) on `studybox` and confirm Tailscale is up. |
| `Permission denied (publickey)` | Public key missing on `studybox` or key permissions too open. | Add the `.pub` line to `~/.ssh/authorized_keys`; run `chmod 600 ~/.ssh/id_ed25519` in Termux. |
| Termux freezes or closes when switching apps | Android battery optimization or an old Play Store build. | Reinstall from F-Droid and exempt Termux from battery optimization in Android settings. |
| SSH hangs after switching Wi-Fi to 4G/5G | Idle NAT table dropped without keepalive packets. | Add `ServerAliveInterval 30` and `ServerAliveCountMax 3` to `~/.ssh/config`. |
| Special keys (`Ctrl`, `Esc`, `|`) are hard to type | Default mobile keyboard hides terminal keys. | Use Termux's built-in extra keys row above the keyboard or install a programmer keyboard. |

## Safety notes

!!! warning "Phone is for short checks"
    Large diffs, credential changes, and destructive commands belong on a laptop.

- Keep a screen lock and full-device encryption enabled if you store SSH private keys on your phone.
- Never store passwords or API keys in plain-text phone notes.
- If you lose your phone, delete its line from `~/.ssh/authorized_keys` on `studybox` immediately.
- Connect over [Tailscale](tailscale.md) rather than exposing port 22 directly on public Wi-Fi.

## What to read next

- [Tailscale](tailscale.md): reach `studybox` from anywhere and expose loopback web UIs via `tailscale serve`.
- [Student Setup](../getting-started/student-setup.md): set up SSH, Git, and `tmux` on your main machine.
- [Safety Boundaries](../safety/boundaries.md): rules for separating quick phone checks from workstation work.
