---
title: Log in to your computer with Termux on Android
description: Set up a phone key and check a Git project or resume a terminal session over SSH from Android.
lang: en
translation_key: guide-termux
---

# Log in to your computer with Termux on Android { #termux }

Has your build finished? Termux is a terminal app for Android. Use it to log in to your computer over Secure Shell (SSH) and check your Git project. You need a computer with SSH enabled that you can reach over your local network or Tailscale, a private network for your devices.

## Resume a session after a disconnect { #one-line-summary }

After you log in, your commands run on the computer. If you started a task there in `tmux`, it keeps the terminal session open when your phone disconnects. Log back in and reattach to see the result.

## Tools on your phone { #what-it-does }

Termux gives you a Linux-like command line on Android.

- `ssh` connects to your computer.
- `git` lets you inspect repositories, pull changes and check a teammate’s work.
- `nano` lets you make small edits.
- Familiar Unix commands such as `ls`, `cd`, `cat` and `grep` work here too.

For longer coding sessions, use a laptop with a full development environment.

## When to use it

Use Termux for short, low-risk tasks away from your desk:

- Running `git status` or `git log` in `~/Projects/my-project`.
- Reattaching to a `tmux` session to see whether a long build finished.
- Reading short logs or status files on the go.
- Approving a single bounded next step.

Leave large diffs, merges, security decisions, and installs for a full keyboard and screen.

## What you need

- An Android phone or tablet (referred to as `student-phone` in examples below).
- Termux installed from **F-Droid**.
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

### 1. Create a key for this phone { #1-create-or-copy-an-ssh-key }

Create a new Secure Shell (SSH) key pair on each phone. Give it a unique label and a passphrase. Keep the private file on that phone. If the filename exists, stop and choose another name throughout. Replace `alex` and `100.x.y.z` with the account and address on the computer running the SSH server.

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
ssh-keygen -t ed25519 -f ~/.ssh/study_phone -C study-phone-01
ssh-keygen -lf ~/.ssh/study_phone.pub
```

On the host, read the server fingerprint with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Compare it with the Ed25519 prompt on the phone before accepting. If password login is available, run this in Termux.

```bash
ssh-copy-id -i ~/.ssh/study_phone.pub alex@100.x.y.z
```

Otherwise display `cat ~/.ssh/study_phone.pub` on your phone. On the host run `mkdir -p ~/.ssh && chmod 700 ~/.ssh`, append that one public line with `nano ~/.ssh/authorized_keys` and run `chmod 600 ~/.ssh/authorized_keys`. Compare the phone key fingerprint with `ssh-keygen -lf ~/.ssh/authorized_keys` and keep a record of the label and fingerprint.

### 2. Add mobile SSH keepalives (`~/.ssh/config`)

Mobile carriers and Wi-Fi handoffs drop idle TCP connections quietly. Add `ServerAliveInterval` and `ServerAliveCountMax` in `~/.ssh/config` so stale connections detect drops cleanly instead of freezing:

```sshconfig
Host studybox
  HostName 100.x.y.z
  User alex
  IdentityFile ~/.ssh/study_phone
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Lock permissions on your SSH directory and config:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/config ~/.ssh/study_phone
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
| `Permission denied (publickey)` | Public key missing on `studybox` or key permissions too open. | Add the `.pub` line to `~/.ssh/authorized_keys`; run `chmod 600 ~/.ssh/study_phone` in Termux. |
| Termux freezes or closes when switching apps | Android battery optimization or an old Play Store build. | Reinstall from F-Droid and exempt Termux from battery optimization in Android settings. |
| SSH hangs after switching Wi-Fi to 4G/5G | Idle NAT table dropped without keepalive packets. | Add `ServerAliveInterval 30` and `ServerAliveCountMax 3` to `~/.ssh/config`. |
| Special keys (`Ctrl`, `Esc`, `|`) are hard to type | Default mobile keyboard hides terminal keys. | Use Termux's built-in extra keys row above the keyboard or install a programmer keyboard. |

## Safety notes

!!! warning "Phone is for short checks"
    Large diffs, credential changes, and destructive commands belong on a laptop.

- Keep a screen lock and full-device encryption enabled if you store SSH private keys on your phone.
- Never store passwords or API keys in plain-text phone notes.
- Lost phone? Revoke its network access and remove only the public key matching the recorded fingerprint and label from each host. Close existing sessions. Check a second device still works.
- Connect over [Tailscale](tailscale.md) rather than exposing port 22 directly on public Wi-Fi.

## What to read next

- [Tailscale](tailscale.md): reach `studybox` from anywhere and expose loopback web UIs via `tailscale serve`.
- [Student Setup](../getting-started/student-setup.md): set up SSH, Git, and `tmux` on your main machine.
- [Safety Boundaries](../safety/boundaries.md): rules for separating quick phone checks from workstation work.
