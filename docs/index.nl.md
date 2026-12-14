---
title: Lenny Guides
description: Praktische gidsen, probleemoplossing en browserlabs voor AI-codingworkflows, Linux-systemen, lokale AI en IT-onderwijs.
lang: nl
translation_key: home-index
---

# Lenny Guides

Praktische gidsen, labo-opstellingen, Linux-configuraties en kleine browserlabs uit dagelijks werk met AI-codingagents en praktijklessen IT. Alles staat in gewone Markdown- en YAML-bestanden die je rechtstreeks kan lezen, testen en aanpassen. *(Op de [Engelse startpagina](https://lennertvhoy.github.io/Lenny_Guides/) `[EN]` vind je ook een korte Engelstalige audiogids bij deze site.)*

<div class="almanac-hub-strip">
  <span>Onderdeel van <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Broncode op GitHub</a></span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Atom-feed</a> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a></span>
</div>

## Uitgelichte gidsen

- **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`:** Praktisch handboek in 9 hoofdstukken (met printbare PDF en audiogids) over het aansturen van codingagents met platte bestanden, onafhankelijke checks en echte quotalimieten.
- **[Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]`:** Stap-voor-stap veldnotitie over het draaien van een lokale autonome agent op een gewone consumenten-GPU met al het uitgaand verkeer strikt via Tor.

---

## Start vanuit je vraag

- **Er loopt nu iets mis en je wil meteen een eerste controle:** Open **[Probleem diagnosticeren](diagnostics/index.md)** om 19 veelvoorkomende problemen rechtstreeks aan de eerste controle te koppelen.
- **Je wil een veilige werkplek opzetten met SSH, Tailscale, `tmux` en Termux:** Start met [Studentenopstelling](getting-started/student-setup.md), [Tailscale](guides/tailscale.md) en [Termux](guides/termux.md).
- **Je wil project- of studiestatus in platte bestanden bijhouden:** Gebruik [ProjectState](workflows/projectstate.md) voor projecten, [StudyState](workflows/studystate.md) voor gespreid herhalen met **FSRS-5** (Free Spaced Repetition Scheduler), [Wave Orchestration](workflows/wave-orchestration.md) `[EN]` voor parallelle agentbatches, [Safe Parallel Merges & Quarantine](workflows/parallel-git-merges-and-quarantine.md) `[EN]` voor veilige parallelle Git-merges en 14-dagenquarantaine, [Queue Scheduling & Anti-Stall Health](workflows/queue-scheduling-and-anti-stall.md) `[EN]` voor eerlijke wachtrijbewaking en quotumschalen, [Reusable Skills](workflows/reusable-skills.md) `[EN]` voor herbruikbare CLI-workflows, [Weighted Dimension Grading](workflows/weighted-dimension-grading.md) `[EN]` voor kwaliteitsprioritering over meerdere repo's of [Starter Templates & Checklists](workflows/templates-and-checklists.md) `[EN]`.
- **Je wil heldere afspraken over delegeren, werking onder de motorkap en grenzen:** Lees [Bewust delegeren](essays/conscious-delegation.md), [Turtles All the Way Down](essays/turtles-to-silicon.md) `[EN]` (van prompt tot GPU-geheugen en logische poorten), [Veiligheidsgrenzen](safety/boundaries.md), [Secret Hygiene & Exports](safety/secret-hygiene-and-exports.md) `[EN]`, [Data Isolation & Crash-Safe Outboxes](safety/data-isolation-and-crash-safe-outbox.md) `[EN]` (gescheiden datadomeinen en crashveilige verzending) en [Headless Hyprland Desktop for GUI Agents](safety/headless-agent-desktop.md) `[EN]`.
- **Een agent stookt quotum op, vergeet regels of schrijft zwakke tests:** Lees [Seven Real AI Agent Failure Modes](prompts/agent-failure-modes.md) `[EN]`, [The Correlated Verifier Problem](prompts/correlated-verifier-problem.md) `[EN]`, [Copy-Paste Prompt Patterns](prompts/prompt-patterns.md) `[EN]` en [Field Prompting Techniques](prompts/field-prompting-techniques.md) `[EN]`.
- **Je geeft IT-les of zoekt concrete labo-oefeningen:** Bekijk [Classroom AI Toolkit](teaching/classroom-ai-toolkit.md) `[EN]` en [Hands-On Labs & Checklists](teaching/hands-on-labs-and-checklists.md) `[EN]`.
- **Je zoekt Linux-, VPN- of lokale AI-configuraties:** Zie [Local vs. Cloud Routing](local-ai/local-vs-cloud-routing.md) `[EN]`, [ROCm Local TTS & VRAM](local-ai/rocm-local-tts-and-vram.md) `[EN]`, [Zero-Dep MCP Servers](local-ai/building-zero-dep-mcp-servers.md) `[EN]`, [Shared SQLite Memory & Session Brief MCP](local-ai/shared-sqlite-memory-mcp.md) `[EN]` (gedeeld lokaal SQLite-geheugen voor alle coding-CLI's), [Mullvad VPN & Tailscale](linux/mullvad-and-tailscale.md) `[EN]`, [Backups & Disk Survival](linux/backups-and-disk-survival.md) `[EN]` en [Gaming Coexistence & cgroup Isolation](linux/gaming-coexistence-and-x3d.md) `[EN]`.

---

## Interactieve labs `[EN]`

Vier browsertools die lokaal in je browser draaien zonder backend of trackers (zie [Alle interactieve labs](interactive/index.md)):

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 01 · Mutatietesten [EN]</span>
    <span class="almanac-lab-title">Halen je tests deze fouten eruit?</span>
    <span class="almanac-lab-desc">Test 10 assertions tegen 8 ingebouwde randgevalbugs in een CSV-exporter, bekijk welke zwakke tests toch groen blijven en spoor te strakke checks op.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Gespreid leren [EN]</span>
    <span class="almanac-lab-title">FSRS-5 Readiness Visualizer</span>
    <span class="almanac-lab-desc">Vergelijk blokken met gespreid herhalen op examendag, bekijk FSRS-5-geheugencurves en spoel tot 365 dagen vooruit.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 03 · Tokens &amp; quotum [EN]</span>
    <span class="almanac-lab-title">Context-Burn &amp; Quota Simulator</span>
    <span class="almanac-lab-desc">Zie waarom lange chats kwadratisch duurder worden, vergelijk API-kosten met quotalimieten en test herstarts na 120 beurten.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="almanac-lab-kicker">Lab 04 · 3D-muisbenchmark [EN]</span>
    <span class="almanac-lab-title">3D Aim Curve Benchmark ↗</span>
    <span class="almanac-lab-desc">Test eigen muisacceleratiecurves rechtstreeks in een 3D-WebGL-schietbaan naast wayland-raw-accel (open-source Linux Wayland-muiscurve-tool).</span>
  </a>
</div>

---

## Alle 10 Nederlandstalige pagina's

1. **[Startpagina (deze pagina)](index.md)**: overzicht van de gidsen en interactieve labs.
2. **[Probleem diagnosticeren](diagnostics/index.md)**: symptoomgerichte tabel met 19 veelvoorkomende fouten en hun eerste controle.
3. **[Interactieve labs](interactive/index.md)**: overzicht van de 4 browsertools.
4. **[Studentenopstelling](getting-started/student-setup.md)**: werkplek opzetten met SSH, Tailscale, `tmux`, Termux, ProjectState en StudyState.
5. **[Tailscale](guides/tailscale.md)**: versleuteld privénetwerk en veilige `tailscale serve`-configuratie.
6. **[Termux](guides/termux.md)**: Android SSH-client met keepalives voor snelle checks onderweg.
7. **[ProjectState](workflows/projectstate.md)**: projectopvolging in 4 platte bestanden met hooks en afgebakende opleverchecks.
8. **[StudyState](workflows/studystate.md)**: studieplanning in Markdown en YAML met FSRS-5 en strenge controles op echte beheersing.
9. **[Bewust delegeren](essays/conscious-delegation.md)**: de vijf-vragen-kaarttest, de Cisco VLAN 50-case en omgaan met cognitieve schuld.
10. **[Veiligheidsgrenzen](safety/boundaries.md)**: zes echte grenzen tegenover ongevraagde remmen.

*De diepere Linux-, lokale AI- en promptdossiers zijn in het Engels geschreven en staan hierboven met `[EN]` aangeduid.*
