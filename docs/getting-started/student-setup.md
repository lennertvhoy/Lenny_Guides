---
title: Student Setup
description: Build a clean, mobile-friendly workspace with SSH, Tailscale, tmux, Termux, ProjectState, and StudyState.
lang: en
translation_key: student-setup
---

# Student Setup

Build a safe, mobile-friendly workspace for learning and building with AI coding agents.

## What you will build

- A Linux, macOS, or WSL (Windows Subsystem for Linux) host with SSH and Git.
- A private Tailscale network (an encrypted WireGuard mesh VPN) so your phone reaches your host without public port forwarding.
- Standard `tmux` for persistent terminal sessions that survive SSH drops and laptop sleep.
- Termux on Android as a lightweight mobile SSH client.
- `ProjectState` and `StudyState` plain-file workflows inside your Git repositories.

## Before you start

You need:

- A computer running Linux, macOS, or WSL (Windows Subsystem for Linux).
- An Android phone (optional if you only work on a laptop).
- A GitHub or GitLab account.
- A free Tailscale account (sign in with GitHub, Google, Microsoft, or email).
- An AI model provider or API account for your coding agent (such as an OpenCode, Anthropic, or OpenAI account).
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

Requires [Homebrew](https://brew.sh/) for `brew install tmux`:

```bash
xcode-select --install
brew install tmux
```

Then enable **Remote Login** in System Settings if you want SSH access.

## 2. Install Tailscale

### Linux

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### macOS

Install the official Tailscale app from [tailscale.com/download](https://tailscale.com/download) or via Homebrew:

```bash
brew install --cask tailscale
```

Open the Tailscale app from Applications and sign in.

### WSL (Windows Subsystem for Linux)

For most setups, install the **Windows Tailscale app** on your Windows host so your machine joins the tailnet directly. If you prefer running Tailscale inside WSL2 itself (requires `systemd` enabled in `/etc/wsl.conf`), use the Linux install command above:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### Verify connection

Check status and note your `100.x.y.z` Tailscale IP address:

```bash
tailscale status
tailscale ip -4
```

Optional Tailscale SSH on Linux (only if your Tailscale policy allows it):

```bash
sudo tailscale up --ssh
```

## 3. Start a persistent `tmux` workspace

`tmux` keeps coding agents, builds, and shells alive even when your terminal closes or your phone switches from Wi-Fi to 4G.

Create your project folder, initialize Git, and start a named session inside it:

```bash
mkdir -p ~/Projects/my-project && cd ~/Projects/my-project && git init
tmux new -s work
```

Key `tmux` shortcuts:

- Detach without stopping anything: press `Ctrl+B`, then `d`.
- Split panes side by side: `Ctrl+B`, then `%`.
- Switch panes: `Ctrl+B`, then arrow keys.
- Reattach later from any terminal or phone: `tmux attach -t work`.
- List running sessions: `tmux ls`.

## 4. Install a coding agent

This walkthrough uses **OpenCode** (a terminal AI coding agent; Claude Code and OpenAI Codex CLI work similarly inside `tmux`):

```bash
curl -fsSL https://opencode.ai/install | bash
```

Start it inside one of your `tmux` panes:

```bash
cd ~/Projects/my-project
opencode
```

On first launch, follow the on-screen setup prompt to sign in to your AI provider (or enter your API key) and select your default model.

## 5. Set up Termux on Android

Install:

- Tailscale from Google Play or Tailscale's download page.
- Termux from **F-Droid** (the Play Store build is outdated).

Open Termux and install SSH, Git, and Nano:

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Test SSH to your host using your actual Linux/macOS username and your host's Tailscale IP (`100.x.y.z`). Throughout this guide, `studybox` is an example placeholder for your computer's Tailscale hostname (resolved automatically when **MagicDNS**, Tailscale's built-in device-name DNS, is enabled):

```bash
ssh your-username@studybox     # replace studybox with your host's MagicDNS name
# or
ssh your-username@100.x.y.z    # replace with your Tailscale IP from step 2
```

## 6. Add a mobile-safe SSH config

Create `~/.ssh/config` in Termux with keepalives so mobile network switches do not freeze your session:

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName 100.x.y.z           # replace with your Tailscale IP (or MagicDNS name)
  User your-linux-user         # replace with your username on the host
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

Instead of scattering notes across chat histories, keep project or study state in a minimal set of version-controlled files at the repo root. In `ProjectState`, work is broken into one **slice** (a small, self-contained deliverable) at a time; in `StudyState`, topic reviews are scheduled with **FSRS-5** (Free Spaced Repetition Scheduler, an open-source algorithm that schedules spaced-repetition review dates right before you forget).

**For software projects ([ProjectState](../workflows/projectstate.md)):**

```text
my-project/
  PROJECT.md          # Goal, scope, and non-goals
  STATE.yaml          # Current slice (bounded task), status, blockers, next step
  AGENTS.md           # Repo rules and verification commands
  evidence/           # Receipts and command outputs proving work passed
```

**For coursework and exam prep ([StudyState](../workflows/studystate.md)):**

```text
my-course/
  PROJECT.md                # Course scope, goals, and exam date
  state/STUDYSTATE_MODE.yaml # Separates template from your personal learner repo
  state/SKILL_MAP.yaml      # Topics, skills, and readiness status
  reviews/REVIEW_STATE.yaml # FSRS-5 spaced-repetition review dates and intervals
  AGENTS.md                 # Tutor rules (no giving away answers before recall)
  evidence/                 # Dated recall checks and lab evidence
```

Rule of thumb: every new agent session reads `PROJECT.md`, `STATE.yaml` (or `state/SKILL_MAP.yaml` and `reviews/REVIEW_STATE.yaml` in `StudyState`), and `AGENTS.md` first, and updates state plus `evidence/` before claiming work is done.

## 9. First complete lab assignment (for coursework or solo self-check)

Whether you are submitting this for a course or checking your own setup solo, prove you can start, verify, and close an agent-assisted task cleanly:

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
