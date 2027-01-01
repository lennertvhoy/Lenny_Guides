---
title: Lenny Guides
description: Praktische gidsen, probleemoplossing en browserlabs voor AI-codingworkflows, Linux-systemen, lokale AI en IT-onderwijs.
lang: nl
hide: [toc]
translation_key: home-index
---

<div class="guide-opening" markdown="1">
<div class="guide-intro" markdown="1">

# Gidsen { #lenny-guides }

Wanneer kun je op een antwoord van AI vertrouwen? Bedenk eerst wat er volgens jou in moet staan. Probeer de vier voorbeelden en kijk wat de assistent over het hoofd ziet. Een browser volstaat.

[Onderwerpen](#kies-je-vraag) · [Hulp](diagnostics/index.md) · [Luister](#listen) `[EN]`

</div>
<div class="guide-lessons" markdown="1">

## Je eerste proef

<div class="learning-path" markdown="1">

1. [Welke context heeft een taalmodel nodig?](essays/turtles-to-silicon.md)
   Waarom lukt “Maak het korter” maar in één van de twee gesprekken?
2. [Wat controleer je voor je een taak uitbesteedt?](essays/conscious-delegation.md)
   Je wilt twee computers toegang geven. De regel laat 256 adressen toe. Wat gebeurt er als je het met een derde computer probeert?
3. [Probeer het testlabo](interactive/mutation-testing-lab.md)
   Welke controle vindt de ontbrekende rij in de export? Probeer het uit.
4. [Waarom missen twee controles dezelfde fout?](prompts/correlated-verifier-problem.md)
   Vergelijk zichtbare en verborgen tests in een onderzoek naar AI-agents.

</div>
</div>
</div>

**Lesgeven met alleen een browser?** Lees samen de eerste twee voorbeelden. Waar slaat “het” op? Voor welke derde computer geldt de regel ook? Je kunt hier stoppen zodra je één gemiste fout kunt uitleggen en tonen hoe je ze opspoort.

## Kies je vraag

<div class="guide-row" markdown="1">

### Waarom zagen mijn tests de fout niet?

- [Wat de verborgen tests aan het licht brachten](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]`
- [Zeven fouten uit de praktijk](prompts/agent-failure-modes.md)
- [Wat blijft mensenwerk als AI de code schrijft? (hoofdstuk 9)](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`
- [Je eerste opdracht met een assistent (hoofdstuk 10)](https://lennertvhoy.github.io/governing-ai-agents/#ch10) `[EN]`
- [Het volledige handboek voor wie AI-agents aanstuurt](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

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

[Leeswijzer en bronnen](https://lennertvhoy.github.io/Lenny_Guides/reference/) `[EN]`

## Beluister de inleiding { #listen }

**Waarom kan een kort antwoord zoveel van je quotum kosten?** De app kan het hele gesprek opnieuw meesturen. Vergelijk [de invoer buiten de cache met de nieuwe uitvoer](prompts/agent-failure-modes.md#resends). Voor een antwoord van 121 tokens (stukjes tekst) waren in één geval zo’n 38.000 invoertokens nodig. Herhaal de taak met een korte samenvatting in een nieuwe chat. Daalt de invoer en klopt het antwoord nog? Kort dan eerst de voorgeschiedenis in voor je van model wisselt.

Je hoort de Engelse inleiding `[EN]`. De tekst onder de speler is een vertaling. De labo’s tellen mee in het aantal pagina’s.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="Waarom verbruikt een kort antwoord zoveel van je quotum?"
  data-duration="111.836"
  data-chapters='[{"title":"Begin bij wat je merkt","start":0.0,"end":38.248},{"title":"Toets één verklaring","start":38.248,"end":82.518},{"title":"Zorg dat je de controle kunt herhalen","start":82.518,"end":111.836}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Begin bij wat je merkt</h4>
  <p>Je programmeerassistent zegt “Klaar.” Eén woord. Toch schiet de verbruiksmeter omhoog. Moet je van model veranderen?</p>
  <p>Zoek in het overzicht met problemen naar een kleine wijziging die veel context vergde. Bekijk de verbruiksgegevens van die ene vraag. Vergelijk het aantal nieuwe invoertokens met het aantal uitvoertokens. Tokens zijn stukjes tekst die het model verwerkt. Nieuwe invoer is het deel dat volgens de dienst niet uit de cache kwam.</p>
  <p>Stel dat er twintigduizend nieuwe tokens binnenkomen en er maar tien buiten gaan. Het antwoord is kort. Wat zat er allemaal in de aanvraag?</p>
  <h4>Toets één verklaring</h4>
  <p>Misschien stuurde de toepassing een lang gesprek mee of een uitgebreid resultaat van een hulpmiddel. Uit de aantallen alleen kun je dat niet afleiden. Bekijk de details van de aanvraag als dat kan. Stel daarna dezelfde vraag in een nieuwe chat met een korte samenvatting. Gebruik hetzelfde model en dezelfde hulpmiddelen voor dezelfde taak.</p>
  <p>Vergelijk de aantallen. Was er minder nieuwe invoer? Doorstond het antwoord dezelfde controle? Zo ja, probeer dan de volgende keer een korte overdracht. Blijft de invoer groot, kijk dan welke bestanden en beschrijvingen van hulpmiddelen telkens meegaan.</p>
  <p>Zie je alleen een verbruiksmeter, kijk dan wanneer die is bijgewerkt en of andere taken hetzelfde quotum gebruiken. Aan een sprong op de meter zie je niet hoeveel één antwoord kostte.</p>
  <h4>Zorg dat je de controle kunt herhalen</h4>
  <p>Bewaar voor de volgende sessie een kort tekstbestand met de taak, het model, de hulpmiddelen, de precieze vraag, beide paren aantallen en de uitgevoerde controle. Laat privégegevens weg.</p>
  <p>Moest je bijvoorbeeld een fout in de export herstellen, noteer dan dat twee rijen met hetzelfde nummer in dezelfde volgorde moeten blijven staan. In de volgende sessie kun je dat opnieuw controleren voor je de kortere opdracht aanvaardt. Zo ga je na of de taak ook met minder invoer lukt.</p>
</details>

## Hoe deze gidsen geschreven zijn

1. **Concrete metingen boven vage claims:** Tijden, tokentellingen, VRAM-verbruik (videogeheugen op de GPU) en foutcijfers komen uit echte runs.
2. **Publieksveilige voorbeelden:** Geen wachtwoorden, privédomeinen of persoonlijke paden in configuraties of scripts.
3. **Uitleg vanuit wat stukloopt:** Elke niet-vanzelfsprekende vlag of grens legt uit wat er misgaat als je ze weglaat.

*Met de taalkiezer lees je de gidsen in het Nederlands, [Engels](https://lennertvhoy.github.io/Lenny_Guides/) `[EN]` of [Frans](https://lennertvhoy.github.io/Lenny_Guides/fr/).*
