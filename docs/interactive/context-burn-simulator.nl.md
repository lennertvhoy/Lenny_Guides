---
title: Wat kost een lange chat?
description: Interactieve simulator die onbegrensd tokenverbruik in lange codingchats vergelijkt met checkpoints na 120 beurten in platte bestanden, API-dollarkosten en quota bij parallelle subagents.
lang: nl
---

# Interactief labo: Wat kost een lange chat?

Wat kost één extra vraag in een lange chat? Een token is een stukje tekst dat het model verwerkt. Als je bij elke beurt evenveel tokens toevoegt en de hele geschiedenis opnieuw meestuurt, groeit de totale invoer ongeveer met het kwadraat van het aantal beurten.

Kies een scenario en pas het aantal beurten aan. Vergelijk de geschatte kosten met die van een nieuwe chat die met een korte samenvatting begint. De simulator schat het quotum op basis van één abonnement. Hergebruik van eerdere invoer, kortere gesprekken en andere tarieven beïnvloeden het resultaat.

Dit labo werkt in je browser met JavaScript, zonder account of installatie. Sommige resultaten verschijnen in het Engels.

Voor de incidentanalyses en routeringsregels achter deze cijfers, zie [Zeven echte faalpatronen bij AI-agents](../prompts/agent-failure-modes.md) en [Lokale AI versus frontier-cloudroutering](../local-ai/local-vs-cloud-routing.md).


<div class="cb-wrap" id="cb-app" role="region" aria-label="Context-Burn and Quota-Trap Simulator">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Scenariovoorbeelden (gemeten incidenten &amp; tegenmodellen)</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Scenario: Lange onbegrensde chat (623 beurten)</span>
  </div>
  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    <strong>Probeer dit eerst:</strong> Klik op <strong>Herstarten en een goedkoper model inschakelen</strong> of zet Checkpoint-cadans op <strong>120 beurten / 6M-limiet</strong> om het kwadratische tokenverbruik te zien instorten.
  </p>

  <div class="cb-presets" role="group" aria-label="Scenariovoorbeelden">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Lange onbegrensde chat (623 beurten)</span>
      <span class="cb-preset-sub">153,1 miljoen invoertokens · 408 per uitvoertoken</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents met hetzelfde model</span>
      <span class="cb-preset-sub">Van 11% naar 89% van het vijfuurquotum in 70 minuten</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Vertraagde quotameter (15m vertraging)</span>
      <span class="cb-preset-sub">9 gelijktijdige agents · blind voorbij 90%-stopgrens</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Voorbereide samenvatting vs. live tool-lus</span>
      <span class="cb-preset-sub">Toolloze consultant-calls vs. repo-tool-lus herhalen</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Herstarten en een goedkoper model inschakelen</span>
      <span class="cb-preset-sub">120b / 6M checkpoint · 75% bulkwerk uitbesteed</span>
    </button>
  </div>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Totaal invoertokens</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">tegenover bewaakte gesplitste aanpak</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Invoer : Uitvoer-verhouding</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">gem. per beurt · piekcontext</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Quotaverbruik &amp; API-schatting</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; weeklimiet</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255.1% week · ~$3/1M API</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Besparing vs. basislijn</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">&mdash;</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">lange chat zonder herstart</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">NU CHECKPOINTEN</span>
    Schakel JavaScript in om de verbruikscurves per beurt te bekijken, of gebruik de gekalibreerde vergelijkingstabel hieronder.
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Grafiekmodus simulator">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumulatief verbruik &amp; Week-%</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">5u-venster &amp; Telemetrievertraging</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Rechtstreeks duel: Toolloze consultant</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Vergelijking van twee curves tussen onbegrensd monolithisch tokenverbruik en bewaakte checkpoints met gesplitste verwerking"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Vertraging quotameter (gesynchroniseerd met Geavanceerd)</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Rechtstreeks duel: Curve A (live tool-lus in repo) vs. Curve B (voorbereide samenvatting + toolloze consultant + lokale controle)</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Zet de huidige Curve A-basislijn vast zodat je parameters kan aanpassen en vergelijken">Curve A vastzetten</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Curve A · Live lus</span>
          <span class="cb-h2h-v" id="cb-h2h-a">&mdash;</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Curve B · Toolloos</span>
          <span class="cb-h2h-v" id="cb-h2h-b">&mdash;</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Tokenbesparing / Factor</span>
          <span class="cb-h2h-v" id="cb-h2h-save">&mdash;</span>
        </div>
        <div class="cb-h2h-stat" title="Eerste beurt waarop het cumulatieve verbruik van de live lus de voorbereide samenvatting plus consultant-calls inhaalt">
          <span class="cb-h2h-k">Omslagbeurt (break-even)</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">&mdash;</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Toolloze consultant-aanroepen</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Opgeschoonde samenvatting + antwoord / call</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Gekalibreerd op ~600k verse niet-gecachete invoer = 1% weeklimiet.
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
      <span class="cb-ctrl-hint">Totaal aantal beurten per actieve sessie of fork. Kwadratisch verbruik schaalt met N&sup2;.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">Actieve MCP-servers (Model Context Protocol)</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Modelleert ~4,5k schematokens per actieve server (~20%+ ballast op slanke prompts).</span>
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
        <label class="cb-ctrl-label" for="cb-in-offload">Uitbesteed aan goedkope laag</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Aandeel mechanische of bulkbeurten dat naar een goedkope laag gaat (~0,12&times; frontier-quotagewicht).</span>
    </div>

    <div class="cb-ctrl cb-ctrl--wide">
      <div class="cb-ctrl-top">
        <span class="cb-ctrl-label">Checkpoint-cadans (mechanische sessie-reset naar <code>STATE.yaml</code> + <code>HANDOFF.md</code>)</span>
        <span class="cb-ctrl-hint">Neemt ~1,5k tokens (~6.000 tekens) overdrachtssamenvatting mee</span>
      </div>
      <div class="cb-seg-group" role="group" aria-label="Checkpoint-cadans">
        <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Uit (Onbegrensd)</button>
        <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 beurten</button>
        <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6M invoertokens</button>
        <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">120 beurten / 6M-limiet</button>
      </div>
    </div>
  </div>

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
          <span class="cb-ctrl-val" id="cb-val-thinking">20% (max)</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">6% laag · 12% hoog · 20% max. Merk hoe klein deze knop is tegenover herhaalde context.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Vertraging quotameter</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">Vertraging voordat de verschuivende 5u-meter van de aanbieder actief parallel verbruik toont (15m = blind).</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Prompt-cache-trefkans</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% gecachet</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">0% reproduceert de gemeten verse basislijn; schuif omhoog om cache-gevoeligheid te testen.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Kopieerbaar mechanisch begrenzingsbeleid</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Kopieer config</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">Referentieschema voor je eigen wrapper-scripts of agent-hooks (geen standaard CLI-configuratiebestand).</p>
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

Het scenario met een goedkoper model begint met 12.000 tokens. Zonder herstarts of goedkoper model kost dezelfde taak **143,1 miljoen** equivalente tokens. De lange chat van **153,1 miljoen** begint met een langere opdracht en drie gekoppelde servers. De besparing is berekend vóór afronding.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Statische kalibratietabel (JavaScript uitgeschakeld)</p>
<p>De interactieve SVG-simulator vereist JavaScript, maar alle vijf scenario's en hun exact gekalibreerde uitkomsten staan hieronder samengevat.</p>
</div>

| Scenario | Vorm van werklast | Verbruik verse invoer | I/O-verhouding | Quotagevolg | Structurele les |
|---|---|---:|---:|---:|---|
| **Lange onbegrensde chat (623 beurten)** | 623 beurten, 14,5k basis + 3 MCP (+13,5k), 0,70k/beurt groei, geen checkpoints | `153.1M` | `408 : 1` | `2.55x weeklimiet (255.1%)` | Kwadratisch herverzenden overheerst; redeneren verlagen van `max → high` bespaart slechts ~8% |
| **11 agents met hetzelfde model** | 11 agents met hetzelfde model, elk 46 beurten, 2 MCP-servers, piek van 70 min | `18.7M` | `61 : 1` | `11% → 89.0%` 5u | `inherit` maakt van opschaling een factor 11&times;; gesplitste verwerking houdt die piek onder 35% |
| **Vertraagde quotameter (15m vertraging)** | 9 gelijktijdige agents, 50 beurten/fork, 3 MCP-servers, 15m vertraagde meter (20 min) | `20.6M` | `76 : 1` | `12% → 97.8%` 5u | Overschrijdt de harde stopgrens van 90% na 19m terwijl de meter nog 25,4% toont |
| **Voorbereide samenvatting vs. live tool-lus** | 160 beurten, 2 geïsoleerde toolloze consultant-calls (elk 10k) + goedkope lokale uitvoering vs. live repo-lus | `0.4M` vs `13.4M` | `140 : 1` (A) | `0.7%` vs `22.3%` wk | Oordeelsvorming isoleren in losse samenvattings-calls vermijdt MCP- en geschiedenisherhaling (~30&times; zuiniger na het vroege omslagpunt) |
| **Herstarten en een goedkoper model inschakelen** | 623 beurten, slanke 12k basis, 0 ongebruikte MCP, `120t / 6M`-limiet + 75% goedkope laag | `10.8M` eq. | `29 : 1` | `18.0%` per week | **92,4% bespaard** tegenover 143,1 miljoen voor dezelfde taak (13,2&times; het verbruik) |
</noscript>


---

## Modelvergelijkingen & kalibratienotities

De simulator draait één deterministische set vergelijkingen over alle drie de weergaven, zonder verborgen correctiefactoren per scenario:

1. **Actieve context per beurt** op beurt `k` (van `1` tot `N`):

```text
B_eff = B_base + 4,500 * N_mcp
C_k   = B_eff + (k_session - 1) * growth_per_turn
```

Telkens wanneer een mechanisch checkpoint afgaat (`turns_since_reset >= 120` of `session_fresh_input >= 6,000,000`), springt de geschiedenis terug naar `B_eff + 1,500` tokens (overeenkomend met een `STATE.yaml` + `HANDOFF.md`-overdracht van ongeveer 6.000 tekens).

2. **Frontier-equivalente verse invoer** bij prompt-cache-trefkans `c`, parallelle forks `M` en aandeel `u` op de goedkope laag (de goedkope laag weegt voor `0.12x` van een frontier-quotum):

```text
F_k = C_k * (1 - c) * M * ((1 - u) + 0.12 * u)
```

3. **Omrekening naar quota en API-kosten:**
   - **Vast weekvenster:** `600,000` verse niet-gecachete invoertokens ≈ `1%` weekquotum, geschaald volgens redeneer-inspanning `1 + (r - 20) / 100` (zodat terugstappen van `max` 20% naar `high` 12% ongeveer ~8% bespaart, net als in de incidentanalyse).
   - **Verschuivend 5-uursvenster:** `240,000` verse niet-gecachete invoertokens ≈ `1%` van het 5-uursvenster, met een gestippelde **90%-stopgrens** waarop nieuwe forks stoppen en actieve werkers veilig afronden.
   - **API-referentie per token:** De KPI-kaart rekent het totaal aantal frontier-equivalente verse invoertokens ook rechtstreeks om naar een indicatief dollarbedrag tegen **$3,00 per 1M invoertokens** (typische prijs voor een middensegment frontier-API), zodat API-gebruikers meteen het geldverbruik zien.
   - **Telemetrievertraging:** De getoonde meter op minuut `t` leest het echte cumulatieve verbruik van `max(0, t - L)` minuten eerder en maakt zo zichtbaar hoelang je blind te ver doorloopt.

!!! note "Eerlijk bereik van de kalibratie"
    De verhoudingen `600k = 1% per week` en `240k = 1% per 5u` weerspiegelen waargenomen vaste coding-abonnementen bij verse niet-gecachete invoer. API's met betaling per token en hoge prompt-cache-trefkansen veranderen de dollarcurve; gebruik de schuifregelaar **Prompt-cache-trefkans** onder Geavanceerde parameters om gecachete werklasten rechtstreeks te testen.

## Verder lezen

- [Zeven echte faalpatronen bij AI-agents](../prompts/agent-failure-modes.md): ruwe metingen achter de chat met 153,1 miljoen invoertokens, het verbruik van 11 agents en de extra kosten van gekoppelde tools.
- [Lokale AI versus frontier-cloudroutering](../local-ai/local-vs-cloud-routing.md): rekenroutering in vier lagen en 90%-stopregels voor verschuivende vensters.
- [ProjectState](../workflows/projectstate.md): `STATE.yaml` in platte bestanden en host-hook-overdrachten die sessie-resets overleven.
