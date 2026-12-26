---
title: Lenny Guides
description: Praktische gidsen, probleemoplossing en browserlabs voor AI-codingworkflows, Linux-systemen, lokale AI en IT-onderwijs.
lang: nl
translation_key: home-index
---

# Lenny Guides

Alle tests slagen. Toch mist een klant een rij in het exportbestand. Welke test had dat kunnen voorkomen? [Spoor acht fouten op in je browser](interactive/mutation-testing-lab.md) of [zoek je eigen probleem op](diagnostics/index.md).

Voor ontwikkelaars, leerkrachten en studenten. Voor de labo’s volstaat een moderne browser met JavaScript. Je hebt geen account nodig. In elke installatiegids lees je wat je nodig hebt.

<div class="almanac-hub-strip">
  <span>Onderdeel van <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Broncode op GitHub</a> <code>[EN]</code></span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Atom-feed</a> <code>[EN]</code> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a> <code>[EN]</code></span>
</div>

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="Hoe je deze gidsen, diagnoses en workflows gebruikt [EN]"
  data-duration="180.75"
  data-chapters='[{"title":"Start bij wat stukliep","start":0.0,"end":57.15},{"title":"Platte bestanden boven chatgeheugen","start":57.15,"end":119.17},{"title":"Test aannames met concreet bewijs","start":119.17,"end":180.75}]'>
  <p class="lvh-audio-fallback">Audiobegeleiding (Engelstalige audio): <a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Download MP3</a> (schakel JavaScript in voor hoofdstukbediening).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Volledig audiotranscript lezen (vertaald)</summary>
  <h4>Start bij wat stukliep</h4>
  <p>Hoe gebruik je een technisch handboek zonder dertig pagina's te lezen die je vandaag niet nodig hebt? Begin bij de fout voor je neus, niet bij de inhoudstafel.</p>
  <p>Stel dat je codingagent in twintig minuten de helft van je rollende quotum erdoor joeg, een regel negeerde die je tien beurten geleden gaf, of elke unittest groen maakte terwijl de echte app stuk is. Dan heb je niets aan algemeen advies over prompts schrijven. Je hebt één vaste eerste controle nodig die een modelfout scheidt van een fout in je configuratie. Daarom openen deze gidsen met een diagnosekaart per symptoom voor negentien veelvoorkomende problemen bij agents, testcontroles, Linux-systemen en lesopstellingen.</p>
  <p>Kernles: gebruik deze site als een werkbank voor probleemoplossing, niet als een handboek om van voor naar achter te lezen. Benoem eerst exact wat er misloopt, draai één concrete check en lees alleen de gids die hoort bij de oorzaak die je net aantoonde.</p>
  <h4>Platte bestanden boven chatgeheugen</h4>
  <p>Waarom hameren deze workflows zo hard op gewone Markdown- en YAML-bestanden in plaats van te vertrouwen op een lange chatgeschiedenis? Omdat taalmodellen geen blijvend geheugen hebben en lange gesprekken stilletjes achteruitgaan.</p>
  <p>Laat je regels, projectstatus of leervoortgang opgesloten zitten in één chatvenster, dan lopen drie zaken mis. Oudere afspraken raken uit beeld, het hele gesprek bij elke beurt opnieuw meesturen vreet je quotum op, en een nieuwe sessie start blind. Door projectstatus, herhalingsschema's en overdrachtsnotities naar kleine, platte bestanden in je repository te verhuizen, los je alle drie tegelijk op. Je leest ze met gewone tools, vergelijkt wijzigingen in Git en geeft ze mee aan een verse agent zonder chatballast.</p>
  <p>Kernles: als een regel, statusupdate of leerpunt morgen nog telt, haal het uit de chat en zet het op schijf in een gewoon bestand.</p>
  <h4>Test aannames met concreet bewijs</h4>
  <p>Wat onderscheidt een bruikbare praktijkgids van een opiniestuk op een blog? Cijfers die je zelf opnieuw kan meten en proefjes die je zelf kan slopen.</p>
  <p>Elke opstelling hier, van gedeeld SQLite-geheugen, veilige parallelle Git-merges en crashbestendige wachtrijen tot lokale spraaksynthese op je GPU, split-tunnel VPN-configuraties en AI-beoordelingsschema's voor de klas, toont wat er echt stukloopt wanneer je een vlag weglaat of een korte weg kiest. Alle zesendertig gidsen zijn beschikbaar in het Engels, Nederlands en Frans. Daarnaast staan er vier lokale browserlabs klaar waarin je fouten in een groene testsuite stopt, blokken vergelijkt met gespreid herhalen, kwadratisch tokenverbruik doorrekent of muisacceleratiecurves test zonder enige tracking.</p>
  <p>Kernles: neem geen enkele regel zomaar op goed geloof aan. Kies één gewoonte waar je vandaag op rekent, test ze tegen een echt foutgeval of in een van de browserlabs, en houd alleen over wat standhoudt.</p>
</details>

## Kies je vraag

**Waarom slaagden de tests?**

[Zoek wat beide controles missen](prompts/correlated-verifier-problem.md) · [Zeven fouten uit de praktijk](prompts/agent-failure-modes.md) · [Handboek voor wie AI-agents aanstuurt](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

**Wat kan ik uitbesteden?**

[Controleer een routerconfiguratie](essays/conscious-delegation.md) · [Bepaal wat de agent mag](safety/boundaries.md) · [Hou wachtwoorden uit je export](safety/secret-hygiene-and-exports.md) · [Vermijd dubbele verzendingen](safety/data-isolation-and-crash-safe-outbox.md)

**Hoe start ik een sessie?**

[Startbestanden](workflows/templates-and-checklists.md) · [Eerste opdracht](prompts/prompt-patterns.md) · [Stuur onderweg bij](prompts/field-prompting-techniques.md) · [Herbruik een procedure](workflows/reusable-skills.md)

**Wat moet de volgende sessie onthouden?**

[Volg softwarewijzigingen met ProjectState](workflows/projectstate.md) · [Plan herhalingen met StudyState](workflows/studystate.md) · [Wat als een betalende aanvraag vastloopt?](https://lennertvhoy.github.io/stateport-recovery/) `[EN]`

**Hoe laat ik agents samenwerken?**

[Bepaal de prioriteiten](workflows/weighted-dimension-grading.md) · [Verdeel het werk](workflows/wave-orchestration.md) · [Herken een vastgelopen wachtrij](workflows/queue-scheduling-and-anti-stall.md) · [Voeg wijzigingen samen](workflows/parallel-git-merges-and-quarantine.md)

**Hoe werkt een taalmodel?**

[Volg een prompt tot in de chip](essays/turtles-to-silicon.md) · [Kies tussen lokaal en in de cloud](local-ai/local-vs-cloud-routing.md) · [Genereer spraak met een AMD-grafische kaart](local-ai/rocm-local-tts-and-vram.md)

**Hoe geef ik een agent toegang tot tools?**

[Schrijf een toolserver in Python](local-ai/building-zero-dep-mcp-servers.md) · [Deel een doorzoekbare databank](local-ai/shared-sqlite-memory-mcp.md) · [Isoleer een Linux-desktop](safety/headless-agent-desktop.md)

**Hoe combineer ik Linux-diensten?**

[Stuur verkeer via Mullvad en Tailscale](linux/mullvad-and-tailscale.md) · [Test een agent op het anonimiteitsnetwerk Tor](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]` · [Zet een back-up terug](linux/backups-and-disk-survival.md) · [Beperk achtergrondtaken](linux/gaming-coexistence-and-x3d.md)

**Hoe bereid ik een les voor?**

[Beoordeel werk met AI](teaching/classroom-ai-toolkit.md) · [Plan praktijklabo’s](teaching/hands-on-labs-and-checklists.md) · [Richt een werkplek in](getting-started/student-setup.md) · [Privénetwerk met Tailscale](guides/tailscale.md) · [Android-terminal met Termux](guides/termux.md)

---

## Interactieve labs

Vier browsertools die lokaal in je browser draaien zonder backend of trackers (zie [Alle interactieve labs](interactive/index.md)):

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Lab 01 · Mutatietesten</span>
    <span class="almanac-lab-title">Halen je tests deze fouten eruit?</span>
    <span class="almanac-lab-desc">Vinden je tests een ontbrekende rij zonder een geldig bestand af te keuren? Probeer tien controles uit op twee correcte en acht foutieve versies.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Lab 02 · Gespreid leren</span>
    <span class="almanac-lab-title">FSRS-5-geheugencurves</span>
    <span class="almanac-lab-desc">Verschuif de examendatum en vergelijk twee studieschema’s met het geheugenmodel Free Spaced Repetition Scheduler (FSRS-5).</span>
  </a>
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Lab 03 · Tokens &amp; quotum</span>
    <span class="almanac-lab-title">Context- en quotasimulator</span>
    <span class="almanac-lab-desc">Vergelijk de kosten van een lang gesprek met die van een nieuwe chat die met een samenvatting begint.</span>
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

*Alle 36 gidsen en interactieve labpagina's zijn beschikbaar in het [Engels](https://lennertvhoy.github.io/Lenny_Guides/) (standaardtaal), Nederlands (`/nl/`) en [Frans](https://lennertvhoy.github.io/Lenny_Guides/fr/) (`/fr/`) via de taalkiezer. De audiobegeleiding bij pagina's die er een hebben is in het Engels ingesproken, met de volledige Nederlandse vertaling eronder.*
