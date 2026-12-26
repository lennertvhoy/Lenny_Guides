---
title: Lenny Guides
description: Praktische gidsen, probleemoplossing en browserlabs voor AI-codingworkflows, Linux-systemen, lokale AI en IT-onderwijs.
lang: nl
hide: [toc]
translation_key: home-index
---

# Gidsen { #lenny-guides }

Wanneer kun je een AI-antwoord vertrouwen? Ontdek hoe een taalmodel werkt en zoek een fout die alle tests doorstond. Een browser volstaat.

[Onderwerpen](#kies-je-vraag) · [Hulp](diagnostics/index.md) · [Luister](#listen) `[EN]`

## Je eerste proef

<div class="learning-path" markdown="1">

1. [Hoe verwerkt een taalmodel je woorden?](essays/turtles-to-silicon.md)
   Waarom werkt “maak het korter” in het ene gesprek wel en in het andere niet?
2. [Wat controleer je voor je een taak uitbesteedt?](essays/conscious-delegation.md)
   Bekijk hoe één regel op een router honderden computers toegang geeft in plaats van twee.
3. [Probeer het testlabo](interactive/mutation-testing-lab.md)
   Vink één controle aan en ontdek welke rij ontbreekt in het exportbestand.
4. [Waarom missen twee controles dezelfde fout?](prompts/correlated-verifier-problem.md)
   Vergelijk zichtbare en verborgen tests in een onderzoek naar AI-agents.

</div>

## Kies je vraag

<div class="guide-row" markdown="1">

### Waarom zagen mijn tests de fout niet?

- [Wat de verborgen tests aan het licht brachten](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]`
- [Zeven fouten uit de praktijk](prompts/agent-failure-modes.md)
- [Handboek voor wie AI-agents aanstuurt](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

</div>

<div class="guide-row" markdown="1">

### Wat kan ik aan AI overlaten?

- [Bepaal wat de agent mag](safety/boundaries.md)
- [Hou wachtwoorden uit je export](safety/secret-hygiene-and-exports.md)
- [Vermijd dubbele verzendingen](safety/data-isolation-and-crash-safe-outbox.md)

</div>

<div class="guide-row" markdown="1">

### Hoe start ik een programmeersessie?

- [Startbestanden](workflows/templates-and-checklists.md)
- [Eerste opdracht](prompts/prompt-patterns.md)
- [Stuur onderweg bij](prompts/field-prompting-techniques.md)
- [Herbruik een procedure](workflows/reusable-skills.md)

</div>

<div class="guide-row" markdown="1">

### Wat moet de volgende sessie onthouden?

- [Volg softwarewijzigingen met ProjectState](workflows/projectstate.md)
- [Plan herhalingen met StudyState](workflows/studystate.md)
- [Wat als een betalende aanvraag vastloopt?](https://lennertvhoy.github.io/stateport-recovery/) `[EN]`

</div>

<div class="guide-row" markdown="1">

### Hoe laat ik agents samenwerken?

- [Bepaal de prioriteiten](workflows/weighted-dimension-grading.md)
- [Verdeel het werk](workflows/wave-orchestration.md)
- [Herken een vastgelopen wachtrij](workflows/queue-scheduling-and-anti-stall.md)
- [Voeg wijzigingen samen](workflows/parallel-git-merges-and-quarantine.md)

</div>

<div class="guide-row" markdown="1">

### Kan ik een model op mijn eigen computer draaien?

- [Kies tussen lokaal en in de cloud](local-ai/local-vs-cloud-routing.md)
- [Genereer spraak met een AMD-grafische kaart](local-ai/rocm-local-tts-and-vram.md)

</div>

<div class="guide-row" markdown="1">

### Hoe geef ik een agent toegang tot tools?

- [Schrijf een toolserver in Python](local-ai/building-zero-dep-mcp-servers.md)
- [Deel een doorzoekbare databank](local-ai/shared-sqlite-memory-mcp.md)
- [Isoleer een Linux-desktop](safety/headless-agent-desktop.md)

</div>

<div class="guide-row" markdown="1">

### Hoe combineer ik Linux-diensten?

- [Stuur verkeer via Mullvad en Tailscale](linux/mullvad-and-tailscale.md)
- [Test een agent op het anonimiteitsnetwerk Tor](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]`
- [Zet een back-up terug](linux/backups-and-disk-survival.md)
- [Beperk achtergrondtaken](linux/gaming-coexistence-and-x3d.md)

</div>

<div class="guide-row" markdown="1">

### Hoe bereid ik een les voor?

- [Beoordeel werk met AI](teaching/classroom-ai-toolkit.md)
- [Plan praktijklabo’s](teaching/hands-on-labs-and-checklists.md)
- [Richt een werkplek in](getting-started/student-setup.md)
- [Privénetwerk met Tailscale](guides/tailscale.md)
- [Android-terminal met Termux](guides/termux.md)

</div>

## Interactieve labs

Vergelijk studieschema’s, test een exportbestand, schat de kosten van een chat of probeer muisversnelling uit. [Ontdek de vier labo’s](interactive/index.md) in je browser met JavaScript. Je hebt geen account nodig.

## Beluister de inleiding { #listen }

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

## Hoe deze gidsen geschreven zijn

1. **Concrete metingen boven vage claims:** Tijden, tokentellingen, VRAM-verbruik (videogeheugen op de GPU) en foutcijfers komen uit echte runs.
2. **Publieksveilige voorbeelden:** Geen wachtwoorden, privédomeinen of persoonlijke paden in configuraties of scripts.
3. **Uitleg vanuit wat stukloopt:** Elke niet-vanzelfsprekende vlag of grens legt uit wat er misgaat als je ze weglaat.

*Alle 36 gidsen en interactieve labpagina's zijn beschikbaar in het [Engels](https://lennertvhoy.github.io/Lenny_Guides/) (standaardtaal), Nederlands (`/nl/`) en [Frans](https://lennertvhoy.github.io/Lenny_Guides/fr/) (`/fr/`) via de taalkiezer. De audiobegeleiding bij pagina's die er een hebben is in het Engels ingesproken, met de volledige Nederlandse vertaling eronder.*
