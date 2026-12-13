# Lenny Guides

Practical guides, browser-based engineering labs, symptom diagnostics, and classroom teaching toolkits covering AI coding workflows, software testing, Linux/ROCm systems, and networking.

- **Live Guides:** [lennertvhoy.github.io/Lenny_Guides](https://lennertvhoy.github.io/Lenny_Guides/) ([Nederlands](https://lennertvhoy.github.io/Lenny_Guides/nl/))
- **Interactive Labs:** [lennertvhoy.github.io/Lenny_Guides/interactive](https://lennertvhoy.github.io/Lenny_Guides/interactive/)
- **Site Hub:** [lennertvhoy.github.io](https://lennertvhoy.github.io/)

## Interactive Browser Labs

- **[Would Your Tests Catch This? (Mutation Testing Lab)](https://lennertvhoy.github.io/Lenny_Guides/interactive/mutation-testing-lab/):** Inject real bugs into a passing CSV exporter and see which assertions catch them and which weak tests stay green.
- **[Spaced-Repetition Memory Decay Visualizer (FSRS-5)](https://lennertvhoy.github.io/Lenny_Guides/interactive/fsrs-readiness-visualizer/):** Compare cramming against spaced repetition over 365 days using the 19-parameter FSRS-5 memory model.
- **[Context-Burn & Token-Cost Simulator](https://lennertvhoy.github.io/Lenny_Guides/interactive/context-burn-simulator/):** Model quadratic token growth in long coding chats, 120-turn plain-file resets, API cost, and parallel worker quota spikes.
- **[3D Aim Curve A/B Benchmark](https://lennertvhoy.github.io/wayland-raw-accel/):** Standalone Pointer-Lock benchmark comparing linear mouse sensitivity against custom acceleration curves.

## Structure

- **Guides & Diagnostics (`docs/diagnostics/`, `docs/essays/`):** Symptom-first troubleshooting index, Conscious Delegation, and From Chat Loop to Silicon.
- **AI Workflows & Prompts (`docs/workflows/`, `docs/prompts/`):** ProjectState, StudyState, wave orchestration, reusable skills, starter templates, seven measured agent failure modes, correlated verifier problem, 13 mid-flight prompting moves, and copy-paste prompt patterns.
- **Safety, Linux & Local AI (`docs/safety/`, `docs/linux/`, `docs/local-ai/`):** Real hard limits vs fake red tape, secret hygiene and clean exports, headless Hyprland desktop isolation, Btrfs/rclone backups, Linux cgroup/Btrfs priority-inversion isolation, Mullvad + Tailscale policy routing, zero-dependency MCP servers, local-vs-cloud model routing, and zero-idle-VRAM AMD ROCm TTS.
- **Getting Started & Teaching (`docs/getting-started/`, `docs/guides/`, `docs/teaching/`):** Student setup, Tailscale, Termux, classroom AI toolkit (exercises, oral drills, rubric, AI use policies), and hands-on networking checklists.

English (`en`) is the canonical language. A selective native Dutch (`.nl.md`) subset is maintained for classroom onboarding, practical setup, workflows, safety boundaries, and diagnostics via `mkdocs-static-i18n`.

## Local development

```bash
python3 scripts/lint_almanac.py
uvx --from mkdocs --with mkdocs-material --with mkdocs-static-i18n mkdocs build --strict
```

## License

Dual-licensed by Lennert Van Hoyweghen:
- **Code, templates, and site configuration:** [MIT License](LICENSE)
- **Editorial content and guides:** [CC BY-SA 4.0](LICENSE)
