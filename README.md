# Lenny Guides

Practical guides, browser-based engineering labs, symptom diagnostics, and classroom teaching toolkits covering AI coding workflows, software testing, Linux and AMD graphics cards running the ROCm computing platform, and networking.

- **Live Guides:** [lennertvhoy.github.io/Lenny_Guides](https://lennertvhoy.github.io/Lenny_Guides/) ([Nederlands](https://lennertvhoy.github.io/Lenny_Guides/nl/) · [Français](https://lennertvhoy.github.io/Lenny_Guides/fr/))
- **Interactive Labs:** [lennertvhoy.github.io/Lenny_Guides/interactive](https://lennertvhoy.github.io/Lenny_Guides/interactive/)
- **Site Hub:** [lennertvhoy.github.io](https://lennertvhoy.github.io/)

## Interactive Browser Labs

- **[Would Your Tests Catch This? (Mutation Testing Lab)](https://lennertvhoy.github.io/Lenny_Guides/interactive/mutation-testing-lab/):** Inject real bugs into a passing CSV exporter and see which assertions catch them and which weak tests stay green.
- **[Spaced-Repetition Memory Decay Visualizer (FSRS-5)](https://lennertvhoy.github.io/Lenny_Guides/interactive/fsrs-readiness-visualizer/):** Compare cramming against spaced repetition over 365 days using the 19-parameter **FSRS-5** (Free Spaced Repetition Scheduler) memory model.
- **[Context-Burn & Token-Cost Simulator](https://lennertvhoy.github.io/Lenny_Guides/interactive/context-burn-simulator/):** Model quadratic token growth in long coding chats, periodic 120-turn session resets to plain files, API cost, and parallel worker quota spikes.
- **[3D Aim Curve A/B Benchmark](https://lennertvhoy.github.io/wayland-raw-accel/):** Standalone browser Pointer-Lock benchmark comparing linear mouse sensitivity against custom acceleration curves (built alongside `wayland-raw-accel`, a Linux Wayland mouse-acceleration utility).

## Structure

- **Guides & Diagnostics (`docs/diagnostics/`, `docs/essays/`):** Symptom-first troubleshooting index, Conscious Delegation, and Turtles All the Way Down: From ChatGPT to Logic Gates.
- **AI Workflows & Prompts (`docs/workflows/`, `docs/prompts/`):** **ProjectState** (a 4-file repo-native workflow for coding agents), **StudyState** (a plain-file spaced-repetition study system), wave orchestration, weighted dimension grading, reusable skills, starter templates, seven measured agent failure modes, correlated verifier problem, 16 mid-flight prompting moves, and 34 copy-paste prompt patterns.
- **Safety, Linux & Local AI (`docs/safety/`, `docs/linux/`, `docs/local-ai/`):** Real hard limits vs. fake red tape, secret hygiene and clean exports, headless Hyprland desktop isolation, Btrfs/rclone backups, Linux control-group (`cgroup`) and Btrfs priority-inversion isolation, Mullvad + Tailscale policy routing, zero-dependency MCP (Model Context Protocol) servers, local-vs-cloud model routing, and zero-idle-VRAM AMD ROCm text-to-speech (TTS).
- **Getting Started & Teaching (`docs/getting-started/`, `docs/guides/`, `docs/teaching/`):** Student setup, Tailscale, Termux, classroom AI toolkit (exercises, oral drills, rubric, AI use policies), and hands-on networking checklists.

English (`en`) is the canonical source of truth. All 36 guides, diagnostics, and interactive labs are available in Dutch (`.nl.md`) and French (`.fr.md`) via `mkdocs-static-i18n`. Audio and some interactive results are in English. Edit all three Markdown files together.

## Local development

Use Git, Python 3.12 and Bash on Linux, macOS or Windows with the Windows Subsystem for Linux.

```bash
git clone https://github.com/lennertvhoy/Lenny_Guides.git
cd Lenny_Guides
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
# Check diagnostic index parity, evidence dates, unresolved placeholders, and prose rules
python3 scripts/lint_almanac.py
mkdocs build --strict
```

## License

Dual-licensed by Lennert Van Hoyweghen:
- **Code, templates, and site configuration:** [MIT License](LICENSE)
- **Editorial content and guides:** [CC BY-SA 4.0](LICENSE)
