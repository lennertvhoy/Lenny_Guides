---
title: Lenny Guides
description: Praktische gidsen, probleemoplossing en browserlabs voor AI-codingworkflows, Linux-systemen, lokale AI en IT-onderwijs.
lang: nl
translation_key: home-index
---

# Lenny Guides

Praktische gidsen, labo-opstellingen, Linux-configuraties en kleine browserlabs uit dagelijks werk met AI-codingagents en praktijklessen IT. Alles staat in gewone Markdown- en YAML-bestanden die je rechtstreeks kan lezen, testen en aanpassen. *(Op de [Engelse startpagina](https://lennertvhoy.github.io/Lenny_Guides/) `[EN]` vind je ook een korte Engelstalige audiogids bij deze site.)*

<div class="almanac-hub-strip">
  <span>Onderdeel van <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Broncode op GitHub</a> <code>[EN]</code></span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Atom-feed</a> <code>[EN]</code> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a> <code>[EN]</code></span>
</div>

## Uitgelichte gidsen

- **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`:** Praktisch handboek in 9 hoofdstukken (met printbare PDF en audiogids) over het aansturen van codingagents met platte bestanden, onafhankelijke checks en echte quotalimieten.
- **[Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]`:** Stap-voor-stap praktijkverslag over het draaien van een lokale autonome agent op een gewone consumenten-GPU met al het uitgaand verkeer strikt via Tor.

---

## Start vanuit je vraag

- **Er loopt nu iets mis en je wil meteen een eerste controle:** Open **[Probleem diagnosticeren](diagnostics/index.md)** om 19 veelvoorkomende problemen rechtstreeks aan de eerste controle te koppelen.
- **Je wil een veilige werkplek opzetten met SSH, Tailscale, `tmux` en Termux:** Start met [Studentenopstelling](getting-started/student-setup.md), [Tailscale](guides/tailscale.md) en [Termux](guides/termux.md).
- **Je wil project- of studiestatus in platte bestanden bijhouden:** Gebruik [ProjectState](workflows/projectstate.md) voor projecten, [StudyState](workflows/studystate.md) voor gespreid herhalen met **FSRS-5** (Free Spaced Repetition Scheduler), [Parallelle agentbatches](workflows/wave-orchestration.md) om meerdere agents in afgebakende rondes parallel te laten werken, [Veilige parallelle merges & quarantaine](workflows/parallel-git-merges-and-quarantine.md) voor conflictveilige Git-merges en 14-dagenquarantaine, [Wachtrijbeheer & vastlopers opsporen](workflows/queue-scheduling-and-anti-stall.md) voor eerlijke wachtrijbewaking en routering volgens je vrije quotum, [Herbruikbare skills](workflows/reusable-skills.md) voor gedeelde CLI-workflows, [Gewogen kwaliteitsbeoordeling](workflows/weighted-dimension-grading.md) om kwaliteitsverbeteringen over meerdere repo's te prioriteren of [Startsjablonen & checklists](workflows/templates-and-checklists.md).
- **Je wil heldere afspraken over delegeren, werking onder de motorkap en grenzen:** Lees [Bewust delegeren](essays/conscious-delegation.md), [Van prompt tot silicium](essays/turtles-to-silicon.md) (van prompt tot GPU-geheugen en logische poorten), [Veiligheidsgrenzen](safety/boundaries.md), [Geheimen beheren & schone exports](safety/secret-hygiene-and-exports.md), [Gegevens scheiden & crashbestendige outbox](safety/data-isolation-and-crash-safe-outbox.md) (gescheiden datadomeinen en verzending die veilig herstelt na een crash) en [Headless Hyprland-bureaublad](safety/headless-agent-desktop.md).
- **Een agent stookt quotum op, vergeet regels of schrijft zwakke tests:** Lees [Zeven echte foutpatronen bij AI-agents](prompts/agent-failure-modes.md), [Het probleem van gekoppelde controles](prompts/correlated-verifier-problem.md), [Kopieerbare promptpatronen](prompts/prompt-patterns.md) en [Korte bijstuurprompts uit de praktijk](prompts/field-prompting-techniques.md).
- **Je geeft IT-les of zoekt concrete labo-oefeningen:** Bekijk [AI-toolkit voor de klas](teaching/classroom-ai-toolkit.md) en [Praktijklabo's & checklists](teaching/hands-on-labs-and-checklists.md).
- **Je zoekt Linux-, VPN- of lokale AI-configuraties:** Zie [Lokaal vs. cloud kiezen](local-ai/local-vs-cloud-routing.md), [Lokale TTS op AMD ROCm & VRAM](local-ai/rocm-local-tts-and-vram.md), [MCP-servers in standaard-Python](local-ai/building-zero-dep-mcp-servers.md), [Gedeeld SQLite-geheugen via MCP](local-ai/shared-sqlite-memory-mcp.md) (gedeeld lokaal SQLite-geheugen voor alle coding-CLI's), [Mullvad & Tailscale](linux/mullvad-and-tailscale.md), [Back-ups & schijfbeheer](linux/backups-and-disk-survival.md) en [Gamen & cgroup-isolatie](linux/gaming-coexistence-and-x3d.md).

---

## Interactieve labs

Vier browsertools die lokaal in je browser draaien zonder backend of trackers (zie [Alle interactieve labs](interactive/index.md)):

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 01 · Mutatietesten</span>
    <span class="almanac-lab-title">Halen je tests deze fouten eruit?</span>
    <span class="almanac-lab-desc">Test 10 assertions tegen 8 ingebouwde randgevalfouten in een CSV-exporter, bekijk welke zwakke tests toch groen blijven en spoor te strakke checks op.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Gespreid leren</span>
    <span class="almanac-lab-title">FSRS-5-geheugencurves</span>
    <span class="almanac-lab-desc">Vergelijk blokken met gespreid herhalen op examendag, bekijk FSRS-5-geheugencurves en spoel tot 365 dagen vooruit.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 03 · Tokens &amp; quotum</span>
    <span class="almanac-lab-title">Context- en quotasimulator</span>
    <span class="almanac-lab-desc">Zie waarom lange chats kwadratisch duurder worden, vergelijk API-kosten met quotalimieten en test herstarts na 120 beurten.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="almanac-lab-kicker">Lab 04 · 3D-muisbenchmark [EN]</span>
    <span class="almanac-lab-title">3D Aim Curve Benchmark ↗</span>
    <span class="almanac-lab-desc">Test eigen muisacceleratiecurves rechtstreeks in een 3D-WebGL-schietbaan naast wayland-raw-accel (open-source tool voor muisacceleratie onder Linux/Wayland).</span>
  </a>
</div>

---

## Hoe deze gidsen geschreven zijn

1. **Concrete metingen boven vage claims:** Tijden, tokentellingen, VRAM-verbruik (videogeheugen op de GPU) en foutcijfers komen uit echte runs.
2. **Publieksveilige voorbeelden:** Geen wachtwoorden, privédomeinen of persoonlijke paden in configuraties of scripts.
3. **Uitleg vanuit wat stukloopt:** Elke niet-vanzelfsprekende vlag of grens legt uit wat er misgaat als je ze weglaat.

*Alle 36 gidsen en interactieve labpagina's zijn beschikbaar in het [Engels](https://lennertvhoy.github.io/Lenny_Guides/) (standaardtaal), Nederlands (`/nl/`) en [Frans](https://lennertvhoy.github.io/Lenny_Guides/fr/) (`/fr/`) via de taalkiezer.*
