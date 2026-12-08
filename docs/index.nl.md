# Lenny Guides — A Builder's Almanac

Vier jaar dagelijks bouwen met AI-agents, Linux afstellen en lesgeven leverden één vaste regel op: vertrouw het mechanisme, niet het verhaal. Deze almanak bundelt elke geteste configuratie, postmortem, promptvorm, repo-first workflow en het boek *The Last Light* in gewone tekstbestanden die je zelf kan lezen, controleren en uitvoeren.

---

## Snel kiezen op basis van wat je zoekt

- **Ik wil meteen bruikbare prompts stelen.** Begin bij [Prompt Patterns](prompts/prompt-patterns.md) en [ProjectState](workflows/projectstate.md) (Engels).
- **Wayland, muisinvoer of mijn VPN werkt tegen.** Ga naar [Wayland Hotplug & Ergonomics](linux/wayland-hotplug-and-ergonomics.md), [Wayland Raw Accel & Input](linux/wayland-raw-accel-and-input.md) of [Mullvad & Tailscale](systems/mullvad-and-tailscale.md).
- **Ik wil echte AI-incidenten zonder marketing.** Lees [Agent Failure Modes](prompts/agent-failure-modes.md) en het essay [Conscious Delegation](essays/conscious-delegation.md).
- **Ik wil dat agents status onthouden zonder SaaS-lock-in.** Lees [Why Plain Files Win](essays/why-plain-files-win.md) en bekijk [ProjectState](workflows/projectstate.md) of [StudyState](workflows/studystate.md).
- **Ik wil het boek over menselijk blijven naast AI lezen.** Open [*The Last Light*](book/index.md).

---

## Nederlandstalige gidsen (startpunt)

De basisopzet voor studenten, leerkrachten en solobouwers is volledig in het Nederlands beschikbaar. Alle termen volgen de vaste [vertaallijst](TRANSLATION_GLOSSARY.md) zodat begrippen zoals `repo first`, `tailnet`, `shell`, `MagicDNS` en `handoff` overal gelijk blijven.

- [Studentenopzet](getting-started/student-setup.nl.md) — Bouw een veilige, mobielvriendelijke werkplek met Herdr, Tailscale, Termux, StudyState en ProjectState.
- [Herdr](guides/herdr.nl.md) — Blijvende terminalwerkruimte voor agents die langer draaien dan één venster.
- [Tailscale](guides/tailscale.nl.md) — Privé mesh-VPN zodat je laptop of telefoon veilig bij je host kan zonder open poorten.
- [Termux](guides/termux.nl.md) — Terminal, SSH-sleutels en Git rechtstreeks op Android.
- [Grenzen (Boundaries)](safety/boundaries.nl.md) — Welke harde grenzen altijd blijven gelden voordat een agent code, geld of productiedata aanraakt.

---

## Engelstalige gidsen en dossiers

De nieuwere dossiers voor AI-orkestratie, Linux-onderhoud, lokale GPU-modellen en lesmateriaal zijn in het Engels geschreven. Pagina's zonder `.nl.md`-versie vallen via de taalschakelaar automatisch terug op het Engels.

| Onderdeel | Inhoud in het kort | Startpagina's |
| :--- | :--- | :--- |
| **Essays** | Kernideeën over bewust delegeren en waarom platte bestanden in Git altijd winnen | [Conscious Delegation](essays/conscious-delegation.md) · [Why Plain Files Win](essays/why-plain-files-win.md) |
| **AI Playbooks** | `ProjectState`, `StudyState`, golf-orkestratie, herbruikbare `SKILL.md`-modules, geheimhygiëne en headless bureaubladen | [ProjectState](workflows/projectstate.md) · [StudyState](workflows/studystate.md) · [Wave Orchestration](workflows/wave-orchestration.md) · [Reusable Skills](workflows/reusable-skills.md) · [Secret Hygiene](safety/secret-hygiene-and-exports.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| **Prompts & Postmortems** | Geteste promptpatronen, échte quota- en verificatiefouten en beslisregels | [Prompt Patterns](prompts/prompt-patterns.md) · [Agent Failure Modes](prompts/agent-failure-modes.md) · [Decisions & Heuristics](prompts/decisions-and-heuristics.md) |
| **Linux & Local AI** | Arch/Omarchy, Wayland-ergonomie, gaming naast X3D-tuning, Proton-valkuilen, schijfbehoud, ROCm-spraak en MCP-servers | [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Wine & Proton Traps](linux/wine-and-proton-traps.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) · [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) |
| **Systems & Teaching** | Mullvad + Tailscale split tunneling, bediening vanaf je telefoon en labo-checklists zonder opvulling | [Mullvad & Tailscale](systems/mullvad-and-tailscale.md) · [Mobile Front Door](systems/mobile-front-door.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| **The Last Light** | Het volledige open boek (22 hoofdstukken en 7 bijlagen) over oordeelsvermogen, cognitieve schuld en verificatie | [Overzicht van *The Last Light*](book/index.md) |

---

## Open-source repositories en portfolio

Alle code achter deze gidsen staat publiek op GitHub, gebundeld via het [portfolio](https://lennertvhoy.github.io/):

- [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) — Repo-first projectstructuur met hooks en externe verificatiebewijzen.
- [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) — Repo-first leeromgeving met FSRS-5 en bewijsgestuurde toetsing.
- [StatePort-Source](https://github.com/lennertvhoy/StatePort-Source) — Lokaal platform om StateSpec-apps met goedkeuringen en herstelpunten te draaien.
- [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) — Deterministische Python-referentieomgeving met strikte grenzen tussen stabiele staat en tijdelijke sporen.
- [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine) — Rust-onderzoeksengine voor oneindig schaak en koningsontsnapping binnen een eindig venster.
- [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel) — C-proxy (`evdev` → `uinput`) voor muiscurven onder Wayland/XWayland met 3D-richtbenchmark.
- [krita-mcp](https://github.com/lennertvhoy/krita-mcp) — Afhankelijkheidsvrije MCP-server en Krita 6-plugin over een lokale Unix-socket.
- [rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) — Socket-geactiveerde lokale neurale spraaksynthese (VoxCPM2) voor AMD ROCm en CUDA.
- [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos) — Procedurele 4K *sumi-e*- en kosmosrenderer op basis van Blender en Python.
- [LenniesAmazingCIDRConverter](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) — PowerShell 7-rekentool voor subnetten en VLSM stap voor stap, gebouwd voor netwerklabo's.

---

*Engels is de canonieke taal van de kennisbank. Gebruik de taalschakelaar bovenaan om tussen Nederlands en Engels te wisselen.*
