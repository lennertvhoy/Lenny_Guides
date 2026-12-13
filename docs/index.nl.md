---
title: "Lenny Guides — Praktisch handboek"
description: "Praktisch handboek voor repo-first AI-codingworkflows, Linux/Wayland/ROCm-systemen, interactieve engineering-labs, gemeten postmortems en The Last Light."
---

# Lenny Guides — Praktisch handboek

Vier jaar dagelijks bouwen met AI-agents, Linux-werkstations afstellen en praktijklessen geven leverden één vaste regel op: **vertrouw het mechanisme, niet het verhaal.** Dit handboek bundelt elk gemeten postmortem, promptpatroon, repo-first workflow, Wayland/ROCm-config, interactief lab en *The Last Light* in platte bestanden die je zelf kunt lezen, testen en overnemen.

<div class="almanac-hub-strip">
  <span>Onderdeel van de open engineeringbibliotheek naast de <a href="https://lennertvhoy.github.io/">Workshop Hub</a>, <a href="https://lennertvhoy.github.io/governing-ai-agents/">Governing AI Agents (30-min monografie + audio)</a>, <a href="https://lennertvhoy.github.io/field-notes/">Field Notes</a> en de <a href="https://github.com/lennertvhoy/Lenny_Guides">GitHub-broncode</a>.</span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Atom-feed</a> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a></span>
</div>

---

## Interactieve labs (Engels)

Afhankelijkheidsvrije browsertools gebouwd op exact dezelfde wiskunde en postmortemmetingen uit dit handboek.

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 01 · Quota &amp; contextwiskunde</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Reproduceer de 153,1M-token coördinatorval, 11-fork quotasmeltingen en 15-minuten telemetrievertraging — en test de 120-beurten-herstartgrens live.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Spaced review</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Verken het 19-parameter FSRS-5-vervalmodel, conservatieve beheersingspoorten en 400-dagen tijdreizen met live YAML-statusuitvoer.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/delegation-router/">
    <span class="almanac-lab-kicker">Lab 03 · Beslisboom</span>
    <span class="almanac-lab-title">Delegation &amp; Compute Router</span>
    <span class="almanac-lab-desc">Stel inzet, omkeerbaarheid, privacy en je verificatie-Kaart in om de goedkoopste veilige lane te kiezen en meteen een strakke worker-brief te kopiëren.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 04 · Mutatietesten</span>
    <span class="almanac-lab-title">Would Your Tests Catch This?</span>
    <span class="almanac-lab-desc">Kies assertions tegen 8 geïnjecteerde CSV-defecten, voorspel overlevende mutanten en ontmasker broze exacte-byte-checks live.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/timeline/">
    <span class="almanac-lab-kicker">Lab 05 · Archief 2022–2026</span>
    <span class="almanac-lab-title">Builder Timeline &amp; Receipts</span>
    <span class="almanac-lab-desc">Filter 30+ gedateerde mijlpalen van PowerShell-subnetting en multi-agent-tests tot Arch/Omarchy, blinde verifieerders en lokale ROCm-tools.</span>
  </a>
</div>

---

## Snel kiezen op basis van je vraag

- **Er loopt nu iets mis en je wilt meteen de eerste controle.** Open **[Probleem diagnosticeren](diagnostics/index.md)** om vanuit 11 concrete symptomen rechtstreeks naar het juiste anker te springen.
- **Een agent stookt quotum op, dwaalt af of slaagt op gecorreleerde tests.** Lees [Het Postmortem-museum](prompts/agent-failure-modes.md) en [Het gecorreleerde-verificatieprobleem](prompts/correlated-verifier-problem.md), test je assertions in [Zouden je tests dit vangen?](interactive/mutation-testing-lab.md) of de [Context-Burn Simulator](interactive/context-burn-simulator.md) en gebruik zowel de startcontracten uit [De Prompt-wapenkamer](prompts/prompt-patterns.md) als de 13 korte stuuringrepen uit [Veldtechnieken voor Prompting](prompts/field-prompting-techniques.md).
- **Je wilt dat agents status bijhouden zonder SaaS-lock-in.** Begin met [Waarom platte bestanden winnen](essays/why-plain-files-win.md) en kies daarna [ProjectState v6](workflows/projectstate.md) voor projectwerk of [StudyState](workflows/studystate.md) (plus de [FSRS-5 Readiness Visualizer](interactive/fsrs-readiness-visualizer.md)) om te leren.
- **Je wilt eerst scherp bepalen wat je wel of niet delegeert.** Lees [Bewust delegeren](essays/conscious-delegation.md), doorloop de [Delegation & Compute Router](interactive/delegation-router.md) en leg je basisregels vast met [Grenzen](safety/boundaries.md).
- **Wayland, muisinvoer, ROCm of Mullvad werkt tegen.** Ga rechtstreeks naar [Wayland Raw Accel & Input](linux/wayland-raw-accel-and-input.md), [Wayland Hotplug & Ergonomics](linux/wayland-hotplug-and-ergonomics.md), [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md) of [Mullvad & Tailscale](systems/mullvad-and-tailscale.md).
- **Je wilt het 30-minuten destillaat of een 50-minuten audiogids.** Open **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/)** (Engels, met Teaching Edition-PDF en 12 praktijkopstellingen).
- **Je wilt het volledige boek over menselijk blijven naast AI lezen.** Open het **[Nederlandstalig overzicht van *The Last Light*](book/index.md)** (4 interactieve leesroutes, afdrukbare werkbladen en hoofdstukken in het Engels) of bekijk de [Builder Timeline](interactive/timeline.md).

---

## Alle 18 Nederlandstalige pagina's

Achttien kernpagina's van dit handboek zijn volledig in het Nederlands geschreven (deze startpagina, de symptoomgerichte diagnose-index, het Nederlandstalige overzicht van *The Last Light* en de 15 gidsen, essays en postmortems hieronder). Alle termen volgen de vaste [vertaallijst](TRANSLATION_GLOSSARY.md) zodat begrippen zoals `repo first`, `tailnet`, `shell`, `MagicDNS`, `spaced review` en `handoff` overal gelijk blijven.

### Startpagina, diagnose, boekoverzicht & kernessays (5)

1. **[Startpagina (deze pagina)](index.md)** — Overzicht van de Nederlandstalige dekking, de 5 interactieve labs en het Engelstalige vervolg.
2. **[Probleem diagnosticeren](diagnostics/index.md)** — Symptoomgerichte diagnose-index die 11 concrete agent-, verificatie-, Linux/ROCm- en onderwijsproblemen rechtstreeks koppelt aan de eerste controle.
3. **[The Last Light — Nederlands overzicht](book/index.md)** — Nederlandse samenvatting, 4 rolgerichte leesroutes, interactieve werkbladen en rechtstreekse koppelingen naar het Engelstalige boek.
4. **[Bewust delegeren](essays/conscious-delegation.md)** — Waarom je AI-agents niet blind vertrouwt, hoe de Kaart en blinde verificatie werken en waarom schijnveiligheid faalt.
5. **[Waarom platte bestanden winnen](essays/why-plain-files-win.md)** — Waarom versiebeheerde Markdown en YAML onder Git elke propriëtaire chatthread overleven.

### AI-playbooks, prompts & postmortems (6)

5. **[ProjectState v6](workflows/projectstate.md)** — Repo-first projectsturing in vier bestanden met host-hooks (`0/3 -> 3/3` regelbehoud) en externe gebruikersreis-ontvangstbewijzen.
6. **[StudyState](workflows/studystate.md)** — Repo-first leerbrein met FSRS-5 spaced review, conservatieve beheersingsbeoordeling en 400-dagen-CI-tests.
7. **[Veldtechnieken voor Prompting](prompts/field-prompting-techniques.md)** — Dertien korte stuuringrepen uit 129 echte sessies (mediaan 17 woorden) met 5-minutenoefeningen voor in de klas.
8. **[De Prompt-wapenkamer](prompts/prompt-patterns.md)** — Zeven kopieerbare promptpatronen tegen jaknikken, scope-drift en ongeverifieerde "klaar"-claims.
9. **[Het Postmortem-museum](prompts/agent-failure-modes.md)** — Zeven gemeten agent-incidenten (153,1M-token contextval, 11-fork meltdown, 92% wachtrij-freeze, open-stdin hangs) en hun structurele fixes.
10. **[Het gecorreleerde-verificatieprobleem](prompts/correlated-verifier-problem.md)** — Waarom lokaal groene controles, gedeelde mocks en reviewers in dezelfde sessie gezamenlijk falen — met `release-manifest.tsv`, `consumer-cases.tsv` en `claim.md`/`challenge.md`.

### Opstelling, systemen & veiligheid (5)

11. **[Studentenopstelling](getting-started/student-setup.md)** — Bouw een veilige, mobielvriendelijke werkplek met SSH, Tailscale, Herdr, Termux, StudyState en ProjectState.
12. **[Herdr](guides/herdr.md)** — Blijvende terminalwerkruimte voor codingagents die langer draaien dan één venster.
13. **[Tailscale](guides/tailscale.md)** — Privé mesh-VPN zodat je laptop of telefoon veilig bij je host kan zonder open poorten.
14. **[Termux](guides/termux.md)** — Linux-terminal, SSH-sleutels en Git rechtstreeks op Android.
15. **[Grenzen (Boundaries)](safety/boundaries.md)** — Zes echte harde limieten tegenover schijnveiligheid voordat een agent code, geld of echte data aanraakt.

### Legacy-gidsen (2, bewaard voor bestaande links)

16. **[StateDD (Legacy → ProjectState)](guides/statedd.md)** — Oudere 8-bestanden projectworkflow, opgevolgd door [ProjectState v6](workflows/projectstate.md).
17. **[StudyDD (Legacy → StudyState)](guides/studydd.md)** — Oudere leerworkflow, opgevolgd door [StudyState](workflows/studystate.md).

---

## Engelstalige dossiers & boek

De diepere systeemdossiers, benchmark-logboeken, interactieve labs en het volledige boek zijn in het Engels geschreven. Pagina's zonder `.nl.md`-versie vallen via de taalschakelaar automatisch terug op de Engelse bronpagina.

| Onderdeel | Inhoud in het kort | Startpagina's |
| :--- | :--- | :--- |
| **Interactieve labs** | Quota- & contextsimulator, FSRS-5-vervalvisualisatie, delegatierouter, CSV-mutatielab en vierjarige tijdlijn | [Context-Burn Simulator](interactive/context-burn-simulator.md) · [FSRS-5 Visualizer](interactive/fsrs-readiness-visualizer.md) · [Delegation Router](interactive/delegation-router.md) · [Mutation Testing Lab](interactive/mutation-testing-lab.md) · [Builder Timeline](interactive/timeline.md) |
| **AI Playbooks (vervolg)** | Golf-orkestratie, herbruikbare `SKILL.md`-modules, templates, geheimhygiëne en headless bureaubladen | [Wave Orchestration](workflows/wave-orchestration.md) · [Reusable Skills](workflows/reusable-skills.md) · [Templates & Checklists](workflows/templates-and-checklists.md) · [Secret Hygiene](safety/secret-hygiene-and-exports.md) · [Headless Agent Desktop](safety/headless-agent-desktop.md) |
| **Prompts & archief** | Beslisregels, anti-patronen, vier jaar veldnotities, projectkerkhof en open problemen | [Decisions & Heuristics](prompts/decisions-and-heuristics.md) · [No-BS Glossary](prompts/no-bs-glossary.md) · [4 Years of Field Notes](ideas/field-notes-and-history.md) · [Project Graveyard](ideas/project-graveyard.md) · [Ideas & Open Problems](ideas/ideas-and-open-problems.md) |
| **Linux & Local AI** | Arch/Omarchy, Wayland-ergonomie & muiscurven, gaming naast X3D-tuning, Proton-valkuilen, schijfbehoud, ROCm-spraak en MCP-servers | [Arch & Omarchy](linux/arch-omarchy-daily-driver.md) · [Wayland Raw Accel](linux/wayland-raw-accel-and-input.md) · [Gaming & X3D](linux/gaming-coexistence-and-x3d.md) · [Wine & Proton Traps](linux/wine-and-proton-traps.md) · [Backups & Disk Survival](linux/backups-and-disk-survival.md) · [ROCm Local TTS](local-ai/rocm-local-tts-and-vram.md) · [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) · [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) |
| **Systems & Teaching** | Mullvad + Tailscale split tunneling, bediening vanaf je telefoon en praktijkgerichte labo-checklists | [Mullvad & Tailscale](systems/mullvad-and-tailscale.md) · [Mobile Front Door](systems/mobile-front-door.md) · [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) |
| **The Last Light** | Het volledige open boek (22 hoofdstukken en 7 bijlagen) over oordeelsvermogen, cognitieve schuld en verificatie | [Overzicht van *The Last Light*](book/index.md) |

---

## Open-source repositories en Workshop Hub

Alle code achter deze gidsen staat publiek op GitHub en is doorzoekbaar gebundeld in de **[Workshop Hub (lennertvhoy.github.io)](https://lennertvhoy.github.io/)**:

- [ProjectState_Template](https://github.com/lennertvhoy/ProjectState_Template) — Repo-first projectstructuur van 4 bestanden met host-hooks en externe gebruikersreis-ontvangstbewijzen.
- [StudyState_Template](https://github.com/lennertvhoy/StudyState_Template) — Repo-first leerbrein met FSRS-5 spaced review en conservatieve beheersingsbeoordeling.
- [cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template) — Deterministische Python-referentieomgeving met strikte grenzen tussen canonieke status en tijdelijke sporen.
- [StatePort-Source](https://github.com/lennertvhoy/StatePort-Source) — Lokaal open-core platform (AGPL-3.0) om StateSpec-apps met goedkeuringen, ontvangstbewijzen en herstelpunten te draaien.
- [SupportPlane](https://github.com/lennertvhoy/SupportPlane) — Gecontroleerde support-ops-cockpit met expliciete goedkeuringsgrenzen, synthetische testdata en auditsporen.
- [wayland-raw-accel](https://github.com/lennertvhoy/wayland-raw-accel) — Afhankelijkheidsvrije C-proxy (`evdev` → `uinput`) voor muiscurven onder Wayland/XWayland met 3D-richtbenchmark.
- [krita-mcp](https://github.com/lennertvhoy/krita-mcp) — Afhankelijkheidsvrije MCP-server en Krita 6-plugin over een lokale `0600` Unix-socket met undo-journaal.
- [rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) — Socket-geactiveerde lokale neurale spraaksynthese (VoxCPM2) voor AMD ROCm en CUDA.
- [omarchy-warm-catppuccin-theme](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme) — Rustig, warm Catppuccin Mocha-kleurenpalet voor Omarchy Linux over Hyprland, balk, Neovim en terminal.
- [boundary-chess-engine](https://github.com/lennertvhoy/boundary-chess-engine) — Rust-onderzoeksengine voor oneindig schaak en koningsontsnapping binnen een eindig venster.
- [sumi-cosmos](https://github.com/lennertvhoy/sumi-cosmos) — Procedurele 4K *sumi-e*- en kosmosrenderer op basis van Blender en Python.
- [LenniesAmazingCIDRConverter](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) — PowerShell 7-rekentool voor IPv4-subnetting en VLSM stap voor stap, gebouwd voor netwerklabo's.

---

*Engels is de canonieke brontaal van deze kennisbank; 18 kernpagina's zijn volledig in het Nederlands beschikbaar. Gebruik de taalschakelaar bovenaan om tussen Nederlands en Engels te wisselen.*
