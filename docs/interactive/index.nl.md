---
title: Interactieve labs
description: Vier proeven in je browser over een ontbrekende rij, herhalingen, de kosten van een chat en muisinstellingen.
lang: nl
hide: [toc]
translation_key: labs-and-demos
---

# Interactieve labs

**Alle tests slagen. Zouden ze een ontbrekende rij opmerken?** Begin met het eerste labo. Twee rijen hebben hetzelfde nummer en bij de export verdwijnt er één.

Je hebt een browser met JavaScript nodig. Je hoeft niets te installeren of een account aan te maken. Sommige resultaten zijn in het Engels. Voor de vierde proef heb je een computer met een muis nodig.

[Verder lezen](#verder-lezen) · [Luister](#listen) `[EN]`

<div class="lab-directory">
  <a class="lab-entry" href="mutation-testing-lab/">
    <span class="lab-kicker">Labo 01 · Mutatietesten</span>
    <span class="lab-title">Halen je tests deze fouten eruit?</span>
    <span class="lab-desc">Kies de basistest die 0 van de 8 fouten vindt. Vink daarna controle 7 aan. Vind je de ontbrekende rij zonder een van beide geldige bestanden af te keuren?</span>
  </a>
  <a class="lab-entry" href="fsrs-readiness-visualizer/">
    <span class="lab-kicker">Labo 02 · Gespreid herhalen</span>
    <span class="lab-title">Wanneer herhaal je de leerstof?</span>
    <span class="lab-desc">Probeer vijf herhalingen in twee schema’s. Verschuif de examendatum en vergelijk de geschatte kans dat je het antwoord nog weet. Kijk wanneer je in elk schema het laatst herhaalde.</span>
  </a>
  <a class="lab-entry" href="context-burn-simulator/">
    <span class="lab-kicker">Labo 03 · Chatkosten</span>
    <span class="lab-title">Wat kost een lang gesprek?</span>
    <span class="lab-desc">Een token is een stukje tekst dat het model verwerkt. Verander het aantal beurten en vergelijk de geschatte invoerkosten met de hele voorgeschiedenis en met een korte samenvatting.</span>
  </a>
  <a class="lab-entry" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="lab-kicker">Labo 04 · Proefopzet [EN]</span>
    <span class="lab-title">Volg een bewegend doelwit ↗</span>
    <span class="lab-desc">Vergelijk een vaste en een wisselende gevoeligheid op hetzelfde traject. Gebruik een muis en een computer met een browser die de aanwijzer kan vastzetten (Pointer Lock). Met Esc geef je hem weer vrij.</span>
  </a>
</div>

## Verder lezen

- **Probleem oplossen** · [Probleem diagnosticeren](../diagnostics/index.md) · [Studieplanner StudyState](../workflows/studystate.md) · [Bewust delegeren](../essays/conscious-delegation.md)
- **Verdieping** · [Het probleem van gekoppelde controles](../prompts/correlated-verifier-problem.md) · [Zeven echte foutpatronen bij AI-agents](../prompts/agent-failure-modes.md) · [Lokaal vs. cloud kiezen](../local-ai/local-vs-cloud-routing.md) · [AI-toolkit voor de klas](../teaching/classroom-ai-toolkit.md) · [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

## Audiogids { #listen }

[Engelstalige inleiding bij de vier labo’s](https://lennertvhoy.github.io/Lenny_Guides/interactive/#listen) `[EN]` · Twee bestanden zien er anders uit. Welk bestand zou je aanvaarden?

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/labs-overview.mp3"
  data-key="lg-labs-overview"
  data-title="Vier proeven in je browser"
  data-duration="147.586"
  data-chapters='[{"title":"De ontbrekende rij","start":0.0,"end":56.248},{"title":"Vijf herhalingen in twee schema’s","start":56.248,"end":91.278},{"title":"Wat kost een kort antwoord?","start":91.278,"end":119.012},{"title":"Muisinstellingen eerlijk vergelijken","start":119.012,"end":147.586}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/labs-overview.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>De ontbrekende rij</h4>
  <p>Alle tests slagen en toch is iemand een rij gegevens kwijt. Hoe kan dat? In het eerste labo hebben twee rijen het nummer 7. In de ene staat de letter a, in de andere de letter b. Bij de export blijft er per nummer maar één rij over. Met één rij als invoer kun je die fout nooit ontdekken.</p>
  <p>Begin met de basistest die geen enkele fout vindt. Vink controle 7 aan. Die leest het bestand opnieuw in en gaat na of beide waarden er nog in de oorspronkelijke volgorde in staan.</p>
  <p>Vergelijk nu twee bestanden waarin komma’s de waarden scheiden. Het ene programma zet elk veld tussen aanhalingstekens. Het andere doet dat alleen waar het nodig is, bijvoorbeeld bij een naam met een komma. Welk bestand is juist?</p>
  <p><em>2 seconden bedenktijd.</em></p>
  <p>Ze kunnen allebei juist zijn. Lees de rijen in met een ander programma en vergelijk de waarden. Als beide schrijfwijzen mogen, zou je met een vergelijking byte per byte een geldig bestand afkeuren.</p>
  <h4>Vijf herhalingen in twee schema’s</h4>
  <p>Probeer in het geheugenlabo vijf herhalingen met dezelfde beoordelingen voor beide schema’s. In het ene volgen de herhalingen elkaar snel op. In het andere liggen ze verder uit elkaar. Verschuif de examendatum en vergelijk de geschatte kans dat je op die dag het antwoord nog weet.</p>
  <p>Kijk wanneer je de vraag in elk schema het laatst te zien kreeg. Een recentere herhaling kan de vergelijking beïnvloeden. Het labo telt herhalingen en meet geen studie-uren. De studieplanner beoordeelt apart hoe goed je voorbereid bent, op basis van nagekeken werk. Geen van beide scores voorspelt je examencijfer.</p>
  <h4>Wat kost een kort antwoord?</h4>
  <p>De chatsimulator telt tokens, de stukjes tekst die een model verwerkt. Stel dat bij elke vraag alle vorige berichten meegaan. Zelfs voor een antwoord van één woord kan het model dan veel tekst moeten verwerken.</p>
  <p>Verander het aantal beurten. Vergelijk de raming met die voor een nieuwe chat die met een samenvatting begint. Ga na wat je dienst verstuurt, hergebruikt en aanrekent vóór je uit het verschil afleidt hoeveel je zou besparen.</p>
  <h4>Muisinstellingen eerlijk vergelijken</h4>
  <p>Voor de laatste proef heb je een muis nodig en een browser op je computer die de muisaanwijzer kan vastzetten. Met Esc geef je hem weer vrij.</p>
  <p>Volg een bewegend doelwit. Probeer eerst een vaste gevoeligheid en daarna een instelling waarbij de gevoeligheid toeneemt als je de muis sneller beweegt. Behoud dezelfde startwaarde, het getal dat het traject van het doelwit bepaalt. Wissel een paar keer af en vergelijk hoelang je gemiddeld op het doelwit blijft. Kies je nog altijd de instelling die eerst het prettigst aanvoelde?</p>
</details>
