---
title: Wat kost een lange chat?
description: Vergelijk de kosten van een lange chat met die van een samenvatting. Onderzoek wanneer meerdere taken samen het quotum opgebruiken.
lang: nl
---

# Wat kost een lange chat?

Hier stuur je bij elke vraag de hele chat mee. We tellen alleen **invoertokens**, stukjes tekst die het model niet uit de cache kan hergebruiken. De prijs hangt af van het model. Antwoorden tellen niet mee.

Je ziet welk deel van je **quotum** alle taken samen nodig hebben. De meter kan achterlopen. Kijk wanneer het verbruik gemeten is voor je een nieuwe taak start.

[Vergelijk de opties](#cb-app) voor 623 beurten met hetzelfde model en dezelfde instructies. Begin zonder herstart. Probeer dan om de **120 beurten** opnieuw te beginnen en voeg de grens van **6 miljoen invoertokens** toe. Welke beslissingen moet de samenvatting bewaren?

Je hebt een browser met JavaScript nodig, geen account of installatie. Sommige resultaten zijn in het Engels.

<div class="cb-wrap" id="cb-app" role="region" aria-label="Context-Burn and Quota-Trap Simulator">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Vergelijk de invoer buiten de cache</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Scenario: Lange onbegrensde chat (623 beurten)</span>
  </div>
  <div class="cb-ctrl cb-ctrl--wide">
    <div class="cb-ctrl-top">
      <span class="cb-ctrl-label">Wanneer begint de chat opnieuw?</span>
      <span class="cb-ctrl-hint">Elke nieuwe chat krijgt een samenvatting van 1.500 tokens. Bij de laatste optie geldt de grens die je eerst bereikt. Alleen het moment van de herstart verschilt tussen de vier schattingen.</span>
    </div>
    <div class="cb-seg-group" role="group" aria-label="Wanneer de chat opnieuw begint">
      <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Uit (Onbegrensd)<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 beurten<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6M invoertokens<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">120 beurten of 6 miljoen tokens<span class="cb-estimate"></span></button>
    </div>
  </div>

  <p class="cb-ctrl-hint">De hoeveelheid tekst staat in tokens, de prijs in gewogen eenheden. Eén invoertoken buiten de cache telt voor 1 eenheid bij het basismodel en voor 0,12 bij het goedkopere model. We rekenen met 3 dollar per miljoen eenheden. Elk scenario laadt nieuwe instellingen.</p>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Invoertokens buiten de cache</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">153.071.100 gewogen eenheden</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Invoer per uitvoertoken</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">gem. per beurt · piekcontext</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Geschat quotum en invoerkosten</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; weeklimiet</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255,1% per week · $3 per miljoen eenheden</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Gewogen besparing</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">&mdash;</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">lange chat zonder herstart</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">NU CHECKPOINTEN</span>
    Schakel JavaScript in om de verbruikscurves per beurt te bekijken, of gebruik de gekalibreerde vergelijkingstabel hieronder.
  </div>

  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    Test je samenvatting. “Bewaar het klantnummer” zegt niets over de nullen vooraan. Weet de volgende chat dat 007 ook 007 moet blijven?
  </p>

  <strong class="li-heading">Probeer een ander scenario</strong>
  <div class="cb-presets" role="group" aria-label="Scenariovoorbeelden">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Lange chat (623 beurten)</span>
      <span class="cb-preset-sub">153,1 miljoen tokens zonder herstart</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents met hetzelfde model</span>
      <span class="cb-preset-sub">11% → 89% in 70 minuten</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Quotameter met 15 minuten vertraging</span>
      <span class="cb-preset-sub">9 agents · nog een taak starten?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Samenvatting of bronbestanden?</span>
      <span class="cb-preset-sub">Merkt de adviseur dat er informatie ontbreekt?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Herstart met een goedkoper model</span>
      <span class="cb-preset-sub">Kortere instructie · geen tools · 75% goedkoper verwerkt</span>
    </button>
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Grafiekmodus simulator">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumulatief verbruik &amp; Week-%</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">Quotum op vijf uur en vertraging</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Samenvatting of bronbestanden</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Vergelijking van twee curves tussen onbegrensd monolithisch tokenverbruik en bewaakte checkpoints met gesplitste verwerking"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <p class="cb-ctrl-hint">Kijk naar het tijdstip van de gesimuleerde meting. Zou je nog een taak starten? Zet de vertraging op nul. Verandert het verwachte verbruik?</p>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Vertraging van de meter</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
      <div id="cb-comparison" aria-live="polite"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <p class="cb-ctrl-hint">Vraag of je klantnummers als getallen mag inlezen. Geef A een bestand met 007 en 7. Vertel B alleen dat de nummers uit cijfers bestaan. Noteer of B voorbeelden vraagt. Stuur je die na? Tel hieronder één gesprek extra. Meet de voorbereidingstijd en controleer of beide nummers apart blijven.</p>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Vergelijk de gewogen kosten</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Zet de huidige Curve A-basislijn vast zodat je parameters kan aanpassen en vergelijken">Curve A vastzetten</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">A · Bronbestanden</span>
          <span class="cb-h2h-v" id="cb-h2h-a">&mdash;</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">B · Samenvatting</span>
          <span class="cb-h2h-v" id="cb-h2h-b">&mdash;</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Gewogen besparing</span>
          <span class="cb-h2h-v" id="cb-h2h-save">&mdash;</span>
        </div>
        <div class="cb-h2h-stat" title="Eerste beurt waarop het cumulatieve verbruik van de live lus de voorbereide samenvatting plus consultant-calls inhaalt">
          <span class="cb-h2h-k">Eerste duurdere beurt voor A</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">&mdash;</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Gesprekken met de adviseur</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Tokens per samenvatting</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Gebruik de pijltjestoetsen om de grafiek te verkennen.
    </div>
  </div>

  <div class="cb-controls-head">
    <span class="cb-section-eyebrow">Kernparameters voor werklast &amp; begrenzing</span>
  </div>

  <div class="cb-controls-grid">
    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-turns">Beurten</label>
        <span class="cb-ctrl-val" id="cb-val-turns">623 beurten</span>
      </div>
      <input class="cb-range" id="cb-in-turns" type="range" min="10" max="650" step="1" value="623">
      <span class="cb-ctrl-hint">Beurten per chat. Elke nieuwe vraag stuurt de tekst sinds de laatste herstart mee.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">Actieve MCP-servers (Model Context Protocol)</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Elke verbinding voegt per beurt 4.500 tokens met uitleg over de tools toe.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-forks">Agents die hetzelfde model gebruiken</label>
        <span class="cb-ctrl-val" id="cb-val-forks">1 sessie</span>
      </div>
      <input class="cb-range" id="cb-in-forks" type="range" min="1" max="16" step="1" value="1">
      <span class="cb-ctrl-hint">Elke agent voert een eigen gesprek. Alle gesprekken tellen mee voor hetzelfde quotum van vijf uur.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-offload">Aandeel voor het goedkopere model</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Wijzig alleen het aandeel. Kijk naar het aantal invoertokens.</span>
    </div>


  </div>

  <output class="li-result" id="cb-workload-result"></output>

  <details style="margin: 0.85rem 0 1rem 0;">
    <summary><strong>Geavanceerde parameters</strong> (basisprompt, groei per beurt, redeneer-inspanning, telemetrievertraging, prompt-cache)</summary>
    <div class="cb-controls-grid" style="margin-top: 0.75rem;">
      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-base">Basissysteem + toolschema</label>
          <span class="cb-ctrl-val" id="cb-val-base">14.5k tok</span>
        </div>
        <input class="cb-range" id="cb-in-base" type="range" min="5000" max="60000" step="500" value="14500">
        <span class="cb-ctrl-hint">Systeemprompt, repo-instructies en basistooldeclaraties die elke beurt opnieuw meegaan.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-growth">Contextgroei / beurt</label>
          <span class="cb-ctrl-val" id="cb-val-growth">0.70k / beurt</span>
        </div>
        <input class="cb-range" id="cb-in-growth" type="range" min="300" max="2500" step="50" value="700">
        <span class="cb-ctrl-hint">Gemiddeld gebruikersbericht + gelezen bestanden + tooluitvoer die elke beurt wordt bijgevoegd.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-thinking">Redeneer- / denkoverhead</label>
          <span class="cb-ctrl-val" id="cb-val-thinking">20%</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">Vergelijk 12% met de standaardwaarde van 20%. Alleen het geschatte quotum verandert.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Vertraging quotameter</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">Alleen de weergave loopt achter.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Prompt-cache-trefkans</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% gecachet</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">In dit voorbeeld kost hergebruik niets. Je aanbieder kan er wel kosten voor aanrekenen.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Je instellingen</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Kopieer config</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">Je moet deze regels zelf in een script verwerken. Extra voorzorgen staan in commentaar. De besparing geldt voor je eigen instellingen vóór een eventuele pauze.</p>
    <pre class="cb-config-pre" id="cb-config-pre"></pre>
  </div>

  <div class="li-toolbar" role="toolbar" aria-label="Experiment delen en bewijs exporteren" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Delen &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="cb-share-btn">Kopieer deelbare link</button>
      <button type="button" class="li-btn" id="cb-toolbar-reset">Standaardwaarden</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="cb-export-md">Kopieer Markdown</button>
      <button type="button" class="li-btn" id="cb-export-json">Exporteer JSON</button>
      <button type="button" class="li-btn" id="cb-export-csv">Exporteer CSV</button>
      <span class="li-status" id="cb-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

Met dezelfde begininstructies verbruikt een herstart om de 120 beurten **43,37 miljoen** invoertokens buiten de cache. Met de extra grens van 6 miljoen daalt dat tot **38,21 miljoen**. Kies het kortere interval alleen als de volgende chat 007 en 7 uit elkaar houdt. Het vooraf ingestelde scenario met het goedkopere model begint met 12.000 tokens zonder toolservers. Tegenover **143,1 miljoen** voor dezelfde taak bespaar je **92,4%** aan gewogen kosten.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Statische kalibratietabel (JavaScript uitgeschakeld)</p>
<p>Afgeronde schattingen voor de vijf scenario’s.</p>
</div>

| Scenario | Invoertokens buiten de cache | Gewogen eenheden | Invoer per uitvoertoken | Geschat verbruik |
|---|---:|---:|---:|---|
| Lange chat van 623 beurten | 153,07 mln. | 153,07 mln. | 408 | 255,1% per week |
| 11 agents, elk 46 beurten | 18,72 mln. | 18,72 mln. | 61 | 11% → 89,0% in 70 minuten |
| 9 agents, elk 50 beurten | 20,59 mln. | 20,59 mln. | 76 | 12% → 97,8% in 20 minuten |
| Bronbestanden / samenvatting, 160 beurten | 13,38 / 3,47 mln. | 13,38 / 0,43 mln. | 139 voor A | 22,3% / 0,7% per week |
| Herstart en 75% naar het goedkopere model | 31,83 mln. | 10,82 mln. | 85 | 18,0% per week |
</noscript>


---

## Modelvergelijkingen & kalibratienotities

Als je bij elke beurt evenveel tokens toevoegt en de hele chat opnieuw meestuurt, groeit de totale invoer ongeveer met het kwadraat van het aantal beurten.

De begininstructies bevatten ook uitleg over de tools. Tel er 4.500 tokens bij per gekoppelde toolserver. Nummer de beurten in elke chat vanaf één.

```text
B_eff = B_base + 4500 * N_mcp
C_k   = B_eff + handoff + (k_session - 1) * growth_per_turn
```

De eerste chat begint zonder samenvatting. Wanneer je na een beurt een ingestelde grens bereikt, begint de volgende beurt met de begininstructies en een samenvatting van 1.500 tokens. Het schrijven van die samenvatting telt niet mee. Bewaar bijvoorbeeld de beslissingen in `STATE.yaml` en de volgende stap in `HANDOFF.md`.

Vermenigvuldig de tekst per beurt met het aandeel buiten de cache en het aantal agents. Pas daarna het lagere tarief toe. Hier is `c` het aandeel uit de cache, `M` het aantal agents en `u` het aandeel voor het goedkopere model.

```text
fresh = C_k * (1 - c) * M
weighted = fresh * ((1 - u) + 0.12 * u)
```

**Quotum.** Op één abonnement kwam 600.000 eenheden ongeveer overeen met 1% van het weekquotum en 240.000 met 1% van het quotum voor vijf uur. Vermenigvuldig de percentages met `1 + (r - 20) / 100` voor redeneerinstelling `r`. Van 20 naar 12 gaan vermindert het geschatte verbruik met 8%. De invoerprijs blijft gelijk. Antwoorden kosten in dit voorbeeld niets. De verhouding gaat uit van 602 uitvoertokens per beurt per agent.

**Vertraging.** Tijdens de simulatie komt er geen quotum vrij. Op minuut `t` toont de meter het verbruik op `max(0, t - vertraging)`. Met negen agents overschrijd je 90% op minuut 19. De meter toont nog 25,4% van minuut 4. In het voorbeeld met het goedkopere model controleer je vooraf of de volgende beurt voor alle agents binnen het budget past. Bij een pauze blijft de rest van het werk liggen.

**Samenvatting.** De adviseur leest alleen je samenvatting. Het lokale werk begint met hoogstens 10.000 tokens. Per beurt komt er 55% van de normale toename bij, tot maximaal 22.000 extra tokens. Na 60 beurten begint een nieuwe chat. Controleer of maximaal drie lokale agents dezelfde taak aankunnen.

## Verder lezen

- [Hoe herhaalde invoer en gelijktijdige taken een quotum opgebruiken](../prompts/agent-failure-modes.md)
- [Kiezen tussen lokale modellen en de cloud](../local-ai/local-vs-cloud-routing.md)
- [ProjectState, een manier om beslissingen in tekstbestanden te bewaren](../workflows/projectstate.md)
