---
title: Student Setup
description: Build a clean, mobile-friendly workspace with SSH, Tailscale, tmux, Termux, ProjectState, and StudyState.
lang: en
translation_key: student-setup
---

# Student Setup

Build a safe, mobile-friendly workspace for learning and building with AI coding agents.

## What you will build

- A Linux, macOS, or WSL host with SSH and Git.
- A private Tailscale network so your phone reaches your host without public port forwarding.
- Standard `tmux` for persistent terminal sessions that survive SSH drops and laptop sleep.
- Termux on Android as a lightweight mobile SSH client.
- `ProjectState` and `StudyState` plain-file workflows inside your Git repositories.

## Before you start

You need:

- A computer running Linux, macOS, or WSL.
- An Android phone (optional if you only work on a laptop).
- A GitHub or GitLab account.
- About 45 minutes for initial setup.

!!! warning "Do not expose SSH to the public internet"
    Use Tailscale or your local network. Never forward port 22 on your router for this setup.

## 1. Install Git, SSH, and `tmux` on the host

### Debian / Ubuntu / WSL

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh || true
```

!!! tip "WSL without systemd"
    If `systemctl` is not available in your WSL distribution, start SSH with `sudo service ssh start`.

### Fedora

```bash
sudo dnf install -y git openssh-server curl tmux
sudo systemctl enable --now sshd
```

### Arch Linux

```bash
sudo pacman -S --needed git openssh curl tmux
sudo systemctl enable --now sshd
```

### macOS

```bash
xcode-select --install
brew install tmux
```

Then enable **Remote Login** in System Settings if you want SSH access.

## 2. Install Tailscale

On the host:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

Verify connection and note your `100.x.y.z` address:

```bash
tailscale status
tailscale ip -4
```

Optional Tailscale SSH (only if your tailnet policy allows it):

```bash
sudo tailscale up --ssh
```

## 3. Start a persistent `tmux` workspace

`tmux` keeps coding agents, builds, and shells alive even when your terminal closes or your phone switches from Wi-Fi to 4G.

Start a named session inside your project folder:

```bash
cd ~/Projects/my-project
tmux new -s work
```

Key `tmux` shortcuts:

- Detach without stopping anything: press `Ctrl+B`, then `d`.
- Split panes side by side: `Ctrl+B`, then `%`.
- Switch panes: `Ctrl+B`, then arrow keys.
- Reattach later from any terminal or phone: `tmux attach -t work`.
- List running sessions: `tmux ls`.

## 4. Install a coding agent

Example with OpenCode:

```bash
curl -fsSL https://opencode.ai/install | bash
```

Start it inside one of your `tmux` panes:

```bash
cd ~/Projects/my-project
opencode
```

## 5. Set up Termux on Android

Install:

- Tailscale from Google Play or Tailscale's download page.
- Termux from **F-Droid** (the Play Store build is outdated).

Open Termux and install SSH, Git, and Nano:

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Test SSH to your host using your actual Linux username and Tailscale IP (or MagicDNS name):

```bash
ssh your-username@studybox
# or
ssh your-username@100.x.y.z
```

## 6. Add a mobile-safe SSH config

Create `~/.ssh/config` in Termux with keepalives so mobile network switches do not freeze your session:

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName studybox
  User your-linux-user
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Lock permissions and connect:

```bash
chmod 700 ~/.ssh && chmod 600 ~/.ssh/config
ssh studybox
```

## 7. Reattach to your `tmux` session from your phone

```bash
ssh studybox
tmux attach -t work
```

You see the exact terminal session running on your laptop. Press `Ctrl+B` then `d` when you are done checking in.

!!! tip "Use your phone for short checks only"
    Good for seeing whether an agent finished, reading `git status`, or unblocking one bounded prompt. Large diffs, merges, and security decisions belong on a laptop.

## 8. Add `ProjectState` or `StudyState` to your repo

Instead of scattering notes across chat histories, keep project or study state in a minimal set of version-controlled files at the repo root:

**For software projects ([ProjectState](../workflows/projectstate.md)):**

```text
my-project/
  PROJECT.md          # Goal, scope, and non-goals
  STATE.yaml          # Current slice, status, blockers, next step
  AGENTS.md           # Repo rules and verification commands
  evidence/           # Receipts and command outputs proving work passed
```

**For coursework and exam prep ([StudyState](../workflows/studystate.md)):**

```text
my-course/
  STUDY.md            # Course scope and exam date
  STATE.yaml          # Topics, FSRS-5 review dates, readiness status
  AGENTS.md           # Tutor rules (no giving away answers before recall)
  logs/               # Dated recall checks and lab evidence
```

Rule of thumb: every new agent session reads `PROJECT.md` (or `STUDY.md`), `STATE.yaml`, and `AGENTS.md` first, and updates `STATE.yaml` plus `evidence/` before claiming work is done.

## 9. First complete lab assignment

Prove you can start, verify, and close an agent-assisted task cleanly:

1. Screenshot or log of a `tmux` session running your agent and shell side by side.
2. Output of `git status --short` and `git diff --stat` showing only scoped files changed.
3. Updated `STATE.yaml` reflecting the completed slice and next step.
4. One concrete artifact inside `evidence/` (exact command run + real output).
5. Short written answer: what is the single source of truth in your repository?
6. Short written answer: why is "the agent said it passed" not acceptable proof?

## What to read next

- [Tailscale](../guides/tailscale.md) and [Termux](../guides/termux.md) for deeper networking, loopback `tailscale serve`, and SSH key setup.
- [ProjectState](../workflows/projectstate.md) and [StudyState](../workflows/studystate.md) for full file schemas and verification gates.
- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md) if you run a commercial VPN alongside Tailscale.
- [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md) and [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) for teaching exercises.
- [Safety Boundaries](../safety/boundaries.md) before letting an agent touch real code.
