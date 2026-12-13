---
title: "Lenny Guides — Praktisch handboek"
description: "Praktische gidsen, labo-opstellingen en browsertools voor AI-codingworkflows, Linux, Wayland en onderwijs."
---

# Lenny Guides — Praktisch handboek

Praktische gidsen, postmortems, Linux-configuraties en kleine browsertools vanuit dagelijks werk met codingagents en praktijklessen IT. Alles staat in platte Markdown- en YAML-bestanden die je zelf kan lezen, testen en aanpassen op je eigen toestel.

<div class="almanac-hub-strip">
  <span>Onderdeel van <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> naast <a href="https://lennertvhoy.github.io/governing-ai-agents/">Governing AI Agents (gids, PDF &amp; audio)</a>, <a href="https://lennertvhoy.github.io/field-notes/">Field Notes</a> en de <a href="https://github.com/lennertvhoy/Lenny_Guides">GitHub-broncode</a>.</span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Atom-feed</a> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a></span>
</div>

---

## Interactieve labs (Engels)

Deze tools draaien rechtstreeks in je browser, zonder extra bibliotheken of trackers.

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 01 · Tokens &amp; quotum</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Bekijk waarom lange chats steeds sneller tokens opstoken, test een frisse herstart na 120 beurten en simuleer hoe elf parallelle sessies samen je quotum opgebruiken.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Spaced review</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Verken hoe geheugencurves met FSRS-5 verlopen, waarom StudyState pas na herhaald bewijs groen licht geeft en spoel tot 400 dagen vooruit.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/delegation-router/">
    <span class="almanac-lab-kicker">Lab 03 · Beslisboom</span>
    <span class="almanac-lab-title">Delegation &amp; Compute Router</span>
    <span class="almanac-lab-desc">Kies op basis van risico, omkeerbaarheid en privacy tussen een gewoon script, een goedkoper model, een sterke reviewer of zelf doen.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 04 · Mutatietesten</span>
    <span class="almanac-lab-title">Would Your Tests Catch This?</span>
    <span class="almanac-lab-desc">Plant 8 echte fouten in een CSV-exporter, bekijk welke zwakke tests toch groen blijven en spoor te strikte byte-checks op.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/timeline/">
    <span class="almanac-lab-kicker">Lab 05 · Archief 2022–2026</span>
    <span class="almanac-lab-title">Builder Timeline</span>
    <span class="almanac-lab-desc">Filter 30+ gedateerde mijlpalen van PowerShell-subnetting tot Arch Linux, onafhankelijke controles en lokale ROCm-tools.</span>
  </a>
</div>

---

## Snel kiezen op basis van je vraag

- **Er loopt nu iets mis en je wil meteen een eerste controle.** Open **[Probleem diagnosticeren](diagnostics/index.md)** om vanuit 11 concrete symptomen rechtstreeks naar de eerste check te gaan.
- **Een agent stookt quotum op, dwaalt af of levert tests op die fouten doorlaten.** Lees [Het Postmortem-museum](prompts/agent-failure-modes.md) en [Het gecorreleerde-verificatieprobleem](prompts/correlated-verifier-problem.md), test je checks in [Halen je tests deze fouten eruit?](interactive/mutation-testing-lab.md) of de [Context-Burn Simulator](interactive/context-burn-simulator.md) en bekijk [De Prompt-wapenkamer](prompts/prompt-patterns.md) en [Veldtechnieken voor Prompting](prompts/field-prompting-techniques.md).
- **Je wil dat agents projectstatus in platte bestanden bijhouden.** Begin met [Waarom platte bestanden winnen](essays/why-plain-files-win.md) en kies daarna [ProjectState v6](workflows/projectstate.md) voor projectwerk of [StudyState](workflows/studystate.md) om te leren.
- **Je wil scherp bepalen wat je wel of niet uitbesteedt.** Lees [Bewust delegeren](essays/conscious-delegation.md), gebruik de [Delegation & Compute Router](interactive/delegation-router.md) en leg je vaste grenzen vast in [Grenzen](safety/boundaries.md).
- **Wayland, muisinvoer, ROCm of Mullvad werkt tegen.** Ga rechtstreeks naar [Wayland Raw Accel & Input](linux/wayland-raw-accel-and-input.md), [Wayland Hotplug & Ergonomics](linux/wayland-hotplug-and-ergonomics.md), [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md) of [Mullvad & Tailscale](systems/mullvad-and-tailscale.md).
- **Je wil het overzicht in 9 hoofdstukken (met PDF en audiogids van 50 minuten).** Open **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/)** (Engels).
- **Je wil het open boekontwerp bekijken.** Open het **[Nederlandstalig overzicht van *The Last Light*](book/index.md)** (22 hoofdstukken in het Engels over oordeelsvermogen en delegeren).

---

## Alle 18 Nederlandstalige pagina's

Achttien kernpagina's van dit handboek zijn in het Nederlands geschreven. Vaste vaktermen zoals `repo first`, `tailnet`, `shell`, `MagicDNS`, `spaced review` en `handoff` blijven overal gelijk volgens de [vertaallijst](TRANSLATION_GLOSSARY.md).

### Startpagina, diagnose, boekoverzicht & essays (5)

1. **[Startpagina (deze pagina)](index.md)**: overzicht van alle Nederlandse pagina's, de 5 interactieve labs en de Engelstalige dossiers.
2. **[Probleem diagnosticeren](diagnostics/index.md)**: symptoomgerichte index die 11 concrete agent-, test-, Linux- en lesproblemen koppelt aan de eerste controle.
3. **[The Last Light (Nederlands overzicht)](book/index.md)**: samenvatting, leesroutes en koppelingen naar het Engelstalige boekontwerp.
4. **[Bewust delegeren](essays/conscious-delegation.md)**: waarom je AI-agents niet blind vertrouwt en hoe je zelf controle houdt.
5. **[Waarom platte bestanden winnen](essays/why-plain-files-win.md)**: waarom gewone Markdown- en YAML-bestanden onder Git elke chatthread overleven.

### AI-workflows, prompts & postmortems (6)

6. **[ProjectState v6](workflows/projectstate.md)**: projectsturing in vier platte bestanden met hooks en vastgelegde teststappen voor echte gebruikers.
7. **[StudyState](workflows/studystate.md)**: studieplanning in Markdown en YAML met FSRS-5 spaced review en strenge controle op echte beheersing.
8. **[Veldtechnieken voor Prompting](prompts/field-prompting-techniques.md)**: dertien korte stuuringrepen uit 129 echte sessies (mediaan 17 woorden) met korte oefeningen voor in de klas.
9. **[De Prompt-wapenkamer](prompts/prompt-patterns.md)**: zeven kopieerbare promptpatronen tegen afdwalen en ongeverifieerde "klaar"-meldingen.
10. **[Het Postmortem-museum](prompts/agent-failure-modes.md)**: zeven echte agent-incidenten (153,1M-token chat, 11 parallelle forks, 92% vastgelopen wachtrij) en hoe ze opgelost raakten.
11. **[Het gecorreleerde-verificatieprobleem](prompts/correlated-verifier-problem.md)**: waarom groene lokale checks en reviews in dezelfde sessie samen fouten kunnen missen, met concrete vangnetten in platte bestanden.

### Opstelling, systemen & veiligheid (5)

12. **[Studentenopstelling](getting-started/student-setup.md)**: veilige werkplek met SSH, Tailscale, Herdr, Termux, StudyState en ProjectState.
13. **[Herdr](guides/herdr.md)**: blijvende terminalwerkruimte voor codingagents die langer draaien dan één venster.
14. **[Tailscale](guides/tailscale.md)**: privé mesh-VPN zodat je laptop of telefoon veilig bij je host kan zonder open poorten.
15. **[Termux](guides/termux.md)**: Linux-terminal, SSH-sleutels en Git rechtstreeks op Android.
16. **[Grenzen (Boundaries)](safety/boundaries.md)**: zes echte harde grenzen tegenover ongevraagde remmen voordat een agent code of echte data aanraakt.

### Oudere gidsen (2, bewaard voor bestaande links)

17. **[StateDD (vervangen door ProjectState)](guides/statedd.md)**: oudere projectworkflow met 8 bestanden, opgevolgd door [ProjectState v6](workflows/projectstate.md).
18. **[StudyDD (vervangen door StudyState)](guides/studydd.md)**: oudere leerworkflow, opgevolgd door [StudyState](workflows/studystate.md).

---

## Engelstalige dossiers & boek

De diepere systeemdossiers, benchmarks, interactieve labs en het boekontwerp zijn in het Engels geschreven. Pagina's zonder `.nl.md`-versie vallen via de taalschakelaar automatisch terug op het Engels.

| Onderdeel | Inhoud in het kort | Startpagina's |
| :--- | :--- | :--- |
| **Interactieve labs** | Token- & quotumsimulator, FSRS-5-geheugencurve, beslisboom voor delegeren, CSV-mutatielab en tijdlijn | [Context-Burn Simulator](interactive/context-burn-simulator.md) · [FSRS-5 Visualizer](interactive/fsrs-readiness-visualizer.md) · [Delegation Router](interactive/delegation-router.md) · [Mutation Testing Lab](interactive/mutation-testing-lab.md) · [Builder Timeline](interactive/timeline.md) |
| **AI-workflows (vervolg)** | Werk in golven verdelen, herbruikbare `SKILL.md`-modules, templates, veilig omgaan met sleutels en verborgen test-bureaubladen | [Wave Orchestration](workflows/wave-orchestration.md) · [Reusable Skills](workflows/reusable-skills.md) · [Templates & Checklists](workflows/templates-and-checklists.md) · [Secret Hygiene](safety/secret-hygiene-and-exports.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| **Prompts & archief** | Vuistregels, anti-patronen, vier jaar veldnotities, afgevoerde projecten en open vragen | [Decisions & Heuristics](prompts/decisions-and-heuristics.md) · [No-BS Glossary](prompts/no-bs-glossary.md) · [4 Years of Field Notes](ideas/field-notes-and-history.md) · [Project Graveyard](ideas/project-graveyard.md) · [Ideas & Open Problems](ideas/ideas-and-open-problems.md) |
| **Linux & Local AI** | Arch/Omarchy, Wayland-ergonomie & muiscurven, gamen naast X3D-tuning, Proton-valkuilen, back-ups, ROCm-spraak en MCP-servers | [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Wayland Raw Accel](linux/wayland-raw-accel-and-input.md) · [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Wine & Proton Traps](linux/wine-and-proton-traps.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) · [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) |
| **Systemen & Onderwijs** | Mullvad + Tailscale split tunneling, bediening vanaf je telefoon en checklists voor praktijklabo's | [Mullvad & Tailscale](systems/mullvad-and-tailscale.md) · [Mobile Front Door](systems/mobile-front-door.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| **The Last Light** | Open boekontwerp (22 hoofdstukken en 7 bijlagen) over oordeelsvermogen, cognitieve schuld en verificatie | [Overzicht van *The Last Light*](book/index.md) |

---

## Publieke repositories

Alle broncode achter deze gidsen staat publiek op GitHub en in het overzicht op **[lennertvhoy.github.io](https://lennertvhoy.github.io/)**:

- [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template): projectstructuur in 4 platte bestanden met hooks en vastgelegde teststappen.
- [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template): studieplanning in platte bestanden met FSRS-5 spaced review en strenge beheersingscontrole.
- [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template): kleine Python-template met getypeerde YAML-contracten en duidelijke scheiding tussen vaste status en kladsporen.
- [StatePort-Source](https://github.com/lennertvhoy/StatePort-Source): lokaal open-core platform (AGPL-3.0) om AI-apps in platte bestanden met goedkeuringen en logbewijzen te draaien.
- [SupportPlane](https://github.com/lennertvhoy/SupportPlane): support-cockpit met expliciete goedkeuringen, synthetische testdata en auditlogboeken (lokale sandbox).
- [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel): C-proxy zonder extra bibliotheken (`evdev` → `uinput`) voor muiscurven onder Wayland/XWayland met een 3D-richtbenchmark.
- [krita-mcp](https://github.com/lennertvhoy/krita-mcp): Python MCP-server (enkel standaardbibliotheek) en Krita 6-plugin over een lokale `0600` Unix-socket met undo-logboek.
- [rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts): lokale neurale spraaksynthese (VoxCPM2) via systemd-socket voor AMD ROCm en CUDA.
- [omarchy-warm-catppuccin-theme](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme): warm Catppuccin Mocha-kleurenpalet voor Omarchy Linux over Hyprland, balk, Neovim en terminal.
- [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine): Rust-onderzoeksengine voor oneindig schaak en koningsontsnapping binnen een eindig venster.
- [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos): procedurele 4K-renderer op basis van Blender en Python.
- [LenniesAmazingCIDRConverter](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter): PowerShell 7-script dat IPv4-subnetting en VLSM stap voor stap uitrekent voor netwerklabo's.

---

*Engels is de hoofdtaal van dit handboek; 18 kernpagina's zijn in het Nederlands geschreven. Gebruik de taalschakelaar bovenaan om te wisselen.*
