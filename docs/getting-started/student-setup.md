---
title: Set up your computer for class
description: Set up a coding assistant and a terminal session you can resume from your computer or Android phone.
lang: en
translation_key: student-setup
---

# Set up your computer for class { #student-setup }

What happens if you close your terminal halfway through a task? With `tmux`, a program that keeps terminal sessions running, you can reopen the same session and see where your coding assistant is. With an Android phone, you can also check whether the task has finished while you’re away. Allow about **45 minutes** for setup.

## What you will build

- On Linux, macOS or Windows with Ubuntu in the Windows Subsystem for Linux (WSL 2), Git tracks changes and Secure Shell (SSH) lets you log in remotely.
- Tailscale uses WireGuard to encrypt traffic between your devices on a private network. You can leave your router ports closed.
- `tmux` keeps your terminal session on the computer. You can reconnect after a dropped connection or once the computer wakes up.
- Termux gives you an Android terminal for logging in over SSH.
- Keep plain text files in Git to track project progress with `ProjectState` or plan study reviews with `StudyState`.

## Before you start

Choose the parts you need. The same computer can run the session and the coding assistant.

- **On the computer.** Use Linux, macOS or Ubuntu under WSL 2 on Windows. Local Git history works without a GitHub or GitLab account.
- **For step 4.** Use a local model that is already available in OpenCode, or connect to a model provider. A hosted model can require an account or access key and may cost money.
- **For phone access.** Use an Android phone and sign in to Tailscale on both devices. If you only work on the computer, you can skip remote login, step 2 and steps 5 to 7.

!!! warning "Do not expose SSH to the public internet"
    Use Tailscale or your local network. Never forward port 22 on your router for this setup.

## 1. Install Git, SSH, and `tmux` on the host

If you will only work on this computer, install Git, `curl` and `tmux` for your system. Skip the SSH server and the commands that start and check it. Continue at step 3. The full command blocks below include remote login for the phone exercise.

### Windows with Ubuntu in WSL 2

Use the same Ubuntu installation for SSH (Secure Shell, a remote terminal), Tailscale and `tmux`. In PowerShell, check that `wsl -l -v` shows version 2 for Ubuntu. In Ubuntu, run `ps -p 1 -o comm=`. If it prints `systemd`, continue below.

Otherwise follow [Microsoft’s systemd instructions](https://learn.microsoft.com/en-us/windows/wsl/systemd). In Ubuntu, use `sudo nano /etc/wsl.conf` and set `systemd=true` under `[boot]`. Save work in every WSL session before running `wsl --shutdown` in PowerShell. Reopen Ubuntu and repeat the check. Keep Ubuntu open and the computer awake during the phone test.

### Debian / Ubuntu / WSL 2

```bash
sudo apt update
sudo apt install -y git openssh-server curl tmux
sudo systemctl enable --now ssh
systemctl is-active ssh
```

Continue only when the last command prints `active`. On Fedora and Arch, check `sshd` instead.

### Fedora

```bash
sudo dnf install -y git openssh-server curl tmux
sudo systemctl enable --now sshd
systemctl is-active sshd
```

### Arch Linux

```bash
sudo pacman -S --needed git openssh curl tmux
sudo systemctl enable --now sshd
systemctl is-active sshd
```

### macOS

Run `xcode-select --install` and finish the installer. Install [Homebrew](https://brew.sh/), then run `brew install tmux`. For phone access, enable **Remote Login** in System Settings and allow your user account.

## 2. Install Tailscale

### Linux / WSL 2

On Windows, run these commands **inside Ubuntu**. Leave the Windows Tailscale client disconnected. Running both clients can break connections. See [Tailscale’s WSL 2 guide](https://tailscale.com/docs/install/windows/wsl2).

The phone connects to Ubuntu’s SSH server. The Windows address reaches Windows and does not automatically forward the login to Ubuntu. Follow the [course network setup](../guides/tailscale.md#course-wsl) and keep this Ubuntu session running.

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo systemctl enable --now tailscaled
sudo tailscale up
tailscale status
tailscale ip -4
whoami
```

Sign in when prompted. Save the last two results for steps 5 and 6. Use Ubuntu’s address and username on WSL 2.

### macOS

Install [Tailscale](https://tailscale.com/download), open the app and sign in. Note the Mac’s Tailscale address (`100.x.y.z`) in the app and run `whoami` in Terminal for the username.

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

This example uses **OpenCode**, a coding assistant that runs in the terminal. If you already use another terminal assistant, open it in your `tmux` session and check which model is selected.

For OpenCode, use the [installation instructions for your computer](https://opencode.ai/docs/). On Windows, run the Linux commands in Ubuntu. Open a new terminal pane after installation so the shell can find the program. Check its location before starting it.

```bash
cd ~/Projects/my-project
command -v opencode && opencode
```

Choose the model before giving the assistant a task.

- **Local model.** If [Ollama is running with a model available](https://opencode.ai/docs/providers/#ollama), open `/models` and select that model under Ollama. This route needs no cloud account. If the model is missing, check that Ollama is running on the same computer and that you have downloaded a model for generating text.
- **Hosted model.** Use `/connect` to choose your provider and follow its sign-in instructions. Then choose the model in `/models`. Check the price before sending your first request.

Try a harmless check in the empty practice folder. Ask “Which folder are we in? Show the path and leave the files alone.” In another pane in the same folder, run `pwd` and compare the paths. If they differ, correct the working folder before asking for edits.

## 5. Set up Termux on Android

Connect the Android Tailscale app using **the same account as step 2**. Check that the host is online. Install [Termux](https://f-droid.org/packages/com.termux/) and run these commands there.

```bash
pkg update && pkg upgrade -y
pkg install -y openssh git nano
```

Use the [phone key instructions](../guides/termux.md) through the public key check. Replace `alex` and `100.x.y.z` with the results from step 2. Compare the host fingerprint before accepting it.

```bash
ssh -i ~/.ssh/study_phone -o IdentitiesOnly=yes alex@100.x.y.z
```

After login, run `whoami` to confirm the user. **Type `exit` to return to Termux** before editing the phone’s settings.

## 6. Add a mobile-safe SSH config

In Termux, open the SSH configuration. Add the block below with the same two replacements as in step 5. Save and close Nano.

```bash
mkdir -p ~/.ssh
nano ~/.ssh/config
```

```sshconfig
Host studybox
  HostName 100.x.y.z
  User alex
  IdentityFile ~/.ssh/study_phone
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

```bash
chmod 700 ~/.ssh && chmod 600 ~/.ssh/config
```

## 7. Reattach to your `tmux` session from your phone

In Termux, connect using your new shortcut.

```bash
ssh studybox
```

After login, run this on the host.

Check `whoami`, `hostname` and `tmux ls`. Expect your account, the host from step 2 and a session named `work`. If it is missing, verify the host and account before starting a new session.

```bash
tmux attach -t work
```

Press `Ctrl+B`, then `d` to detach. Type `exit` to disconnect.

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

Need a practice task? Try the [30-minute importer repair](../workflows/templates-and-checklists.md#30-minute-first-ai-assisted-project-5-step-exercise) in an empty folder with Bash and Python 3.11 or later. Run `python3 check.py` before and after the fix. Bring back the bug to see the test fail, then fix it again. Keep the output and leave a note explaining how to rerun the test. Return here for the checklist.

Whether you are submitting this for a course or checking your own setup solo, prove you can start, verify, and close an agent-assisted task cleanly:

1. Screenshot or log of a `tmux` session running your agent and shell side by side.
2. Output of `git status --short` and `git diff --stat` showing only scoped files changed.
3. For ProjectState, show the completed task and next step in `STATE.yaml`. For StudyState, show the updated skill in `state/SKILL_MAP.yaml` and next review in `reviews/REVIEW_STATE.yaml`.
4. One concrete artifact inside `evidence/` (exact command run + real output).
5. Short written answer: what is the single source of truth in your repository?
6. Short written answer: why is "the agent said it passed" not acceptable proof?

## What to read next

- [Tailscale](../guides/tailscale.md) and [Termux](../guides/termux.md) for deeper networking, loopback `tailscale serve`, and SSH key setup.
- [ProjectState](../workflows/projectstate.md) and [StudyState](../workflows/studystate.md) for full file schemas and verification gates.
- [Mullvad VPN and Tailscale](../linux/mullvad-and-tailscale.md) if you run a commercial VPN alongside Tailscale.
- [Hands-On Labs & Checklists](../teaching/hands-on-labs-and-checklists.md) and [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) for teaching exercises.
- [Safety Boundaries](../safety/boundaries.md) before letting an agent touch real code.
