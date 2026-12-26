---
title: "Wanneer herhaal je de leerstof?"
description: Onderzoek een juiste gok en vergelijk drie studieschema’s met dezelfde opdrachten en beoordelingen.
lang: nl
---

# Wanneer herhaal je de leerstof? { #interactief-labo-wanneer-herhaal-je-de-leerstof }

Je gokt juist op een meerkeuzevraag. Kan je ook een nieuw probleem oplossen? Het **geheugenmodel** schat de kans dat je het antwoord op een bepaalde dag nog weet. Uit je werk moet blijken of je **klaar bent om verder te gaan**.

De eenvoudige regel kijkt alleen naar je laatste antwoord. De voorzichtige regel, gebaseerd op de studieplanner [StudyState](../workflows/studystate.md), houdt ook rekening met afwisseling en spreiding. Geen van beide scores op 100 voorspelt je examencijfer.

[Begin met ‘Eén gelukstreffer’](#fs-app). Verandert de schatting van het geheugenmodel (Free Spaced Repetition Scheduler, FSRS-5) als je van regel wisselt?

Je hebt een browser met JavaScript nodig, geen account of installatie. Sommige resultaten zijn in het Engels.

<div class="fs-lab" id="fs-app">
  <p class="fs-panel-sub" style="margin: 0 0 0.65rem 0; line-height: 1.5;">
    <code>R(t)</code> is de kans dat je het antwoord na <code>t</code> dagen nog weet. De stabiliteit <code>S</code> geeft aan na hoeveel dagen die kans tot 90% zakt. De planner gaat na of je genoeg hebt laten zien om verder te gaan.
  </p>
  <!-- Mode switcher -->
  <div class="fs-mode-tabs" role="tablist" aria-label="Weergavemodus FSRS-visualizer">
    <button type="button" class="fs-mode-tab" role="tab" id="fs-single-tab" data-mode="single" aria-controls="fs-single-panel" aria-selected="true">Eén tijdlijn en je voorbereiding</button>
    <button type="button" class="fs-mode-tab" role="tab" id="fs-duel-tab" data-mode="duel" aria-controls="fs-duel-panel" aria-selected="false">Vergelijk drie schema’s</button>
  </div>

  <!-- Exam-Day Schedule Duel Panel -->
  <div class="fs-duel-panel" id="fs-duel-panel" role="tabpanel" aria-labelledby="fs-duel-tab" hidden>
    <div class="fs-panel-head">
      <span class="fs-panel-title">Dezelfde opdrachten en beoordelingen op andere dagen</span>
      <span class="fs-panel-sub">In beide blokken oefen je om de halve dag. Het late blok eindigt één dag voor het examen. Het gespreide schema kort de tussenpozen van FSRS zo nodig in. Verschuif de examendag om de schema’s opnieuw te berekenen.</span>
    </div>

    <div class="fs-duel-controls">
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-count">Aantal beurten</label>
          <span class="fs-slider-val" id="fs-duel-count-val">5 beurten</span>
        </div>
        <input class="fs-range" id="fs-duel-count" type="range" min="3" max="8" step="1" value="5">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-exam">Examendag</label>
          <span class="fs-slider-val" id="fs-duel-exam-val">Dag 45</span>
        </div>
        <input class="fs-range" id="fs-duel-exam" type="range" min="14" max="120" step="1" value="45">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-ret">Streefdoel</label>
          <span class="fs-slider-val" id="fs-duel-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-duel-ret" type="range" min="80" max="95" step="1" value="90">
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-profile">Beoordeling per beurt</label>
        <select class="fs-select" id="fs-duel-profile">
          <option value="good">Alles Good (juist · gemiddeld)</option>
          <option value="hard_start">Start met Hard → Good (realistische opbouw)</option>
          <option value="mixed">Mix Good + Easy (sterke herinnering)</option>
        </select>
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-tasks">Opdrachten in elk schema</label>
        <select class="fs-select" id="fs-duel-tasks">
          <option value="varied">Dezelfde afwisseling</option>
          <option value="single">Alleen uit het hoofd</option>
        </select>
      </div>
    </div>
    <p class="fs-panel-sub">Het streefdoel is de kans op een juist antwoord waarmee het model de tussenpozen berekent. Kies alleen oefenen uit het hoofd en kijk hoe de score verandert. De datums en de geschatte kansen blijven gelijk.</p>
    <p class="fs-panel-sub" id="fs-duel-sequence"></p>
    <div class="fs-duel-kpis" aria-live="polite">
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Kans op de examendag</span>
        <span class="fs-duel-kpi-v" id="fs-duel-exam-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-exam-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Laagste kans van de eerste beurt tot het examen</span>
        <span class="fs-duel-kpi-v" id="fs-duel-min-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-min-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Stabiliteit in dagen na de laatste beurt</span>
        <span class="fs-duel-kpi-v" id="fs-duel-stab">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-stab-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Voorbereiding op de examendag (op 100)</span>
        <span class="fs-duel-kpi-v" id="fs-duel-work">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-work-sub">--</span>
      </div>
    </div>

    <div class="fs-duel-dates" id="fs-duel-dates"></div>
    <div class="fs-svg-wrap">
      <svg class="fs-chart-svg" id="fs-duel-svg" viewBox="0 0 760 280" role="img" aria-label="Vroeg, vlak voor het examen en gespreid oefenen"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--cram"></span>Vroeg blok</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--late"></span>Vlak voor het examen</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--spaced"></span>Gespreid</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Streefdoel <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Examendag-markering</span>
    </div>
    <p class="fs-duel-note" id="fs-duel-note" aria-live="polite"></p>
  </div>

  <!-- Single Timeline & Readiness Gate Panel (hidden while Duel tab is active) -->
  <div id="fs-single-panel" role="tabpanel" aria-labelledby="fs-single-tab">
  <!-- 1. Realistic Learner Presets -->
  <div class="fs-presets-bar" role="group" aria-label="Realistische leerlingprofielen">
    <span class="fs-eyebrow">Kies een oefenreeks</span>
    <button type="button" class="fs-preset-btn" data-preset="lucky" aria-pressed="true">Eén gelukstreffer</button>
    <button type="button" class="fs-preset-btn" data-preset="crammer" aria-pressed="false">Vroeg blok</button>
    <button type="button" class="fs-preset-btn" data-preset="steady" aria-pressed="false">Stabiele FSRS-spreiding</button>
    <button type="button" class="fs-preset-btn" data-preset="holiday" aria-pressed="false">Vergeten na vakantie</button>
    <button type="button" class="fs-preset-btn" data-preset="mastery" aria-pressed="false">Examengerichte beheersing</button>
    <p class="fs-preset-caption" id="fs-preset-caption" aria-live="polite"></p>
  </div>

  <div class="fs-gate-box">
    <div class="fs-gate-header">
      <span class="fs-gate-title">Wissel van regel en vergelijk de scores. Verandert de geschatte kans dat je het antwoord nog weet?</span>
      <button type="button" class="fs-switch" id="fs-gate-switch" aria-label="Gebruik de voorzichtige regel van StudyState" role="switch" aria-checked="true">
        <span class="fs-switch-knob" aria-hidden="true"></span>
        <span id="fs-gate-switch-text">AAN · StudyState-controle</span>
      </button>
    </div>
    <div class="fs-gate-compare">
      <div class="fs-compare-col" id="fs-compare-studystate"></div>
      <div class="fs-compare-col" id="fs-compare-naive"></div>
    </div>
    <p class="fs-gate-reason" id="fs-gate-reason" aria-live="polite"></p>
  </div>

  <div id="fs-followup" class="fs-panel">
    <strong>Een leerling kiest €80 als prijs na 20% korting op €100. Hoe ga je na of dat een gok was?</strong>
    <div class="fs-util-row">
      <button type="button" class="fs-btn-subtle" data-followup="repeat">Geef dezelfde keuzes</button>
      <button type="button" class="fs-btn-subtle" data-followup="explain">Laat de berekening voor €60 uitleggen</button>
    </div>
    <span id="fs-followup-result" aria-live="polite"></span>
  </div>

  <!-- 2. Live Metric Readout Cards -->
  <div class="fs-kpi-grid" aria-live="polite">
    <div class="fs-kpi">
      <span class="fs-kpi-label">Huidige herinnering R(now)</span>
      <span class="fs-kpi-value" id="fs-kpi-rnow">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-rnow-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Stabiliteit S (90%-venster)</span>
      <span class="fs-kpi-value" id="fs-kpi-stability">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-stability-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Moeilijkheidsgraad D (1–10)</span>
      <span class="fs-kpi-value" id="fs-kpi-difficulty">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-difficulty-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Volgende geplande herhaling</span>
      <span class="fs-kpi-value" id="fs-kpi-nextdue">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-nextdue-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Examendag R(exam)</span>
      <span class="fs-kpi-value" id="fs-kpi-examr">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-examr-sub">--</span>
    </div>
    <div class="fs-kpi fs-kpi-verdict" id="fs-kpi-verdict-card" data-tier="fragile">
      <span class="fs-kpi-label">Oordeel drempelcontrole</span>
      <span class="fs-kpi-value" id="fs-kpi-verdict">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-verdict-sub">--</span>
      <span class="fs-kpi-sub" id="fs-skips"></span>
    </div>
  </div>

  <!-- 3. Crisp Responsive Inline SVG Forgetting Curve -->
  <div class="fs-chart-card">
    <div class="fs-chart-head">
      <span class="fs-chart-title">Machtswet-vergeetcurve: R(t, S) = (1 + (19/81) · t / S)<sup>−0.5</sup></span>
      <span class="fs-chart-hint">Klik of sleep om de datum te wijzigen tot dag 365</span>
    </div>
    <div class="fs-svg-wrap">
      <p class="fs-duel-note" id="fs-review-dates"></p>
      <svg class="fs-chart-svg" id="fs-chart-svg" viewBox="0 0 760 310" role="img" aria-label="Interactieve FSRS-5-geheugenvervalcurve"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--curve"></span>R(t) verval &amp; prognose</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Streefdoel <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Examendag-markering</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--overdue"></span>Achterstallige schuldzone</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--again"></span>Again</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--hard"></span>Hard</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--good"></span>Good</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--easy"></span>Easy</span>
    </div>
  </div>

  <!-- 4. Interactive Controls: Review History Builder + Time Travel & Gate -->
  <div class="fs-controls-grid">
    <!-- Left Panel: Review History Builder -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Herhalingshistoriek opbouwen</span>
        <span class="fs-panel-sub">Kies dagafstand en voeg een beoordeling toe</span>
      </div>

      <div class="fs-gap-row" role="group" aria-label="Verstreken dagen voor volgende herhaling">
        <button type="button" class="fs-gap-btn" data-gap="0.5" aria-pressed="false">+0.5d</button>
        <button type="button" class="fs-gap-btn" data-gap="1" aria-pressed="false">+1d</button>
        <button type="button" class="fs-gap-btn" data-gap="3" aria-pressed="false">+3d</button>
        <button type="button" class="fs-gap-btn" data-gap="7" aria-pressed="true">+7d</button>
        <button type="button" class="fs-gap-btn" data-gap="14" aria-pressed="false">+14d</button>
        <button type="button" class="fs-gap-btn" data-gap="30" aria-pressed="false">+30d</button>
        <button type="button" class="fs-gap-btn" data-gap="optimal" aria-pressed="false" title="Zet de tussenpoos op het volgende optimale FSRS-5-interval">Optimaal</button>
        <label class="fs-custom-gap" for="fs-custom-gap">
          <span>Aangepast:</span>
          <input class="fs-num-input" id="fs-custom-gap" type="number" min="0.25" max="365" step="0.25" value="7" aria-label="Aangepast aantal dagen">
          <span>d</span>
        </label>
      </div>

      <div class="fs-rating-grid" role="group" aria-label="FSRS-5-beoordeling toevoegen">
        <button type="button" class="fs-rate-btn fs-rate-btn--again" data-rating="1">
          <span class="fs-rate-name">Again [1]</span>
          <span class="fs-rate-meta">fout / onvolledig</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--hard" data-rating="2">
          <span class="fs-rate-name">Hard [2]</span>
          <span class="fs-rate-meta">juist · laag vertrouwen</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--good" data-rating="3">
          <span class="fs-rate-name">Good [3]</span>
          <span class="fs-rate-meta">juist · gemiddeld</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--easy" data-rating="4">
          <span class="fs-rate-name">Easy [4]</span>
          <span class="fs-rate-meta">juist · hoog vertrouwen</span>
        </button>
      </div>

      <div class="fs-util-row">
        <label for="fs-mode-select" class="fs-panel-sub">Bewijsvormen:</label>
        <select class="fs-select" id="fs-mode-select" aria-label="Variatie in bewijsvormen">
          <option value="varied">Gemengde vormen (oproepen / scenario / uitleggen)</option>
          <option value="single">Enkel één vorm (alleen oproepen)</option>
        </select>
        <button type="button" class="fs-btn-subtle" id="fs-skip-btn" title="Sla de beurt over en laat ze openstaan">Geplande beurt overslaan</button>
        <button type="button" class="fs-btn-subtle" id="fs-undo-btn">Ongedaan maken</button>
        <button type="button" class="fs-btn-subtle" id="fs-reset-btn">Alles wissen</button>
      </div>
      <p class="fs-panel-sub" style="margin: 0.35rem 0 0.5rem 0; font-size: 0.78rem;">
        De voorzichtige regel vraagt minstens twee soorten opdrachten. Als je een beurt overslaat, blijft die openstaan. Ligt de geplande datum nog in de toekomst, dan springt de klok naar twee dagen erna. Deel de link om het aantal overgeslagen beurten en de beslissing te tonen.
      </p>

      <p class="fs-panel-sub" aria-live="polite" id="fs-skip-feedback"></p>
      <div class="fs-history-list" id="fs-history-list" aria-label="Opgeslagen herhalingsgebeurtenissen"></div>
    </div>

    <!-- Simulated dates and recall target -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Pas de datums en de gewenste kans aan</span>
        <span class="fs-panel-sub">Schuif tot 365 dagen vooruit</span>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-clock-slider">Simuleer datum van vandaag</label>
          <span class="fs-slider-val" id="fs-clock-val">Dag 2</span>
        </div>
        <input class="fs-range" id="fs-clock-slider" type="range" min="0" max="365" step="1" value="2">
        <div class="fs-quick-jumps">
          <button type="button" class="fs-jump-btn" data-jump="last">Laatste herhaling</button>
          <button type="button" class="fs-jump-btn" data-jump="due">Vervaldag</button>
          <button type="button" class="fs-jump-btn" data-jump="exam">Examendag</button>
          <button type="button" class="fs-jump-btn" data-jump="180">Dag 180</button>
          <button type="button" class="fs-jump-btn" data-jump="365">Dag 365</button>
        </div>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-ret-slider">Streefdoel (<code>desired_retention</code>)</label>
          <span class="fs-slider-val" id="fs-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-ret-slider" type="range" min="80" max="95" step="1" value="90">
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-exam-slider">Examendag-markering</label>
          <span class="fs-slider-val" id="fs-exam-val">Dag 30</span>
        </div>
        <input class="fs-range" id="fs-exam-slider" type="range" min="7" max="180" step="1" value="30">
      </div>
      <output class="li-result" id="fs-time-result"></output>
    </div>
  </div>

  <!-- 5. Live YAML Preview tucked inside details -->
  <details style="margin-top: 1rem;">
    <summary><strong>Live voorbeeld van StudyState YAML</strong> (<code>reviews/REVIEW_STATE.yaml</code> &amp; <code>state/SKILL_MAP.yaml</code>)</summary>
    <div class="fs-yaml-card" style="margin-top: 0.65rem;">
      <div class="fs-yaml-head">
        <div class="fs-yaml-tabs" role="tablist" aria-label="YAML-toestandsvoorbeeld">
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="review" aria-selected="true">reviews/REVIEW_STATE.yaml</button>
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="skill" aria-selected="false">state/SKILL_MAP.yaml</button>
        </div>
        <button type="button" class="fs-copy-btn" id="fs-copy-yaml">Kopieer YAML</button>
      </div>
      <pre class="fs-yaml-pre" id="fs-yaml-pre" aria-live="polite"></pre>
      <div class="fs-yaml-foot">
        <span>Platte bestanden die je over semesters heen kan nakijken, valideren en met <code>git diff</code> vergelijken.</span>
        <span class="fs-yaml-links">
          <a href="../../workflows/studystate/">Lees de StudyState-gids &rarr;</a>
          <a href="https://github.com/lennertvhoy/StudyState_Template" target="_blank" rel="noopener">StudyState_Template op GitHub [EN] &rarr;</a>
        </span>
      </div>
    </div>
  </details>
  </div> <!-- /#fs-single-panel -->

  <!-- 6. Share & Export Toolbar below main simulator -->
  <div class="li-toolbar" role="toolbar" aria-label="Experiment delen en bewijs exporteren" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Delen &amp; Export</span>
      <button type="button" class="li-btn li-btn--primary" id="fs-share-btn">Kopieer deelbare link</button>
      <button type="button" class="li-btn" id="fs-toolbar-reset">Standaardwaarden</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="fs-export-md">Kopieer Markdown</button>
      <button type="button" class="li-btn" id="fs-export-json">Exporteer JSON</button>
      <span class="li-status" id="fs-toolbar-status" aria-live="polite"></span>
    </div>
  </div>
</div>


De geheugencurve gebruikt de 19 parameters van `fsrs-rs` v2.0.0 uit [`StudyState_Template/scripts/review_state.py`](https://github.com/lennertvhoy/StudyState_Template/blob/main/scripts/review_state.py) [EN].

<noscript markdown="1">
<div class="admonition note">
<p class="admonition-title">JavaScript uitgeschakeld: statisch uitgewerkt FSRS-5-voorbeeld</p>
<p>De interactieve curve vereist JavaScript, maar de exacte uitkomsten berekend door <code>StudyState_Template/scripts/review_state.py</code> (bij 90% doelretentie en een maximum van 30 dagen) staan hieronder:</p>
</div>

| Scenario | Herhalingsreeks | Eindstabiliteit `S` | Moeilijkheid `D` | Voorspelde `R(t)` op examen | Naïeve AI-tutor | Conservatieve StudyState-controle |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- |
| **Vroeg blok** | `D0 Hard`, `D0.5 Good`, `D1.0 Good`, `D1.5 Good` | `3.30 d` | `6.44` | `57.5%` (Dag 30) | `exam-ready` (95, vals groen) | `fragile` (`practiced`, 55) |
| **Stabiele FSRS-spreiding** | `D0 Good`, `+1d`, `+4d`, `+12d`, `+32d Good` | `101.89 d` | `5.24` | `95.6%` (Dag 90) | `exam-ready` (95) | `exam-ready` (`confirmed`, 94) |
| **Vergeten na vakantie** | `D0, D3, D12 Good` → `D57 Again` → `D58, D63 Good` | `14.64 d` | `6.75` | `83.5%` (Dag 90) | `exam-ready` (95, vals groen) | `progressing` (`demonstrated`, 77) |
| **Examengerichte beheersing** | `D0, D3 Good`, `D14 Easy`, `D44 Good`, `D90 Easy` | `411.69 d` | `3.60` | `99.2%` (Dag 120) | `exam-ready` (100) | `exam-ready` (`confirmed`, 98) |
| **Eén gelukstreffer** | `D0 Easy` (1 enkel antwoord) | `15.69 d` | `3.22` | `83.1%` (Dag 30) | `exam-ready` (100, vals groen) | `fragile` (`practiced`, 55) |
</noscript>

## Onder de motorkap: FSRS-5-wiskunde & de controle van StudyState

Wanneer je opnieuw oefent, hangt af van wat je nog weet en van hoelang je leerkracht wil wachten om dat na te gaan.

**Welke dag kies je?** Je oefent op dag 20. Het model stelt een tussenpoos van 60 dagen voor. Je leerkracht laat hoogstens 30 dagen tussen twee beurten. Bereken beide datums.

??? tip "Vergelijk de datums"
    Het model stelt dag 80 voor (20 + 60). De planner kiest dag 50 (20 + 30). Zo heb je nog tijd om een fout recht te zetten voor de volgende les. De limiet verandert de afspraak. De schatting blijft dezelfde.

### 1. Machtswet-vergeetcurve (`fsrs-rs` v2.0.0)

FSRS-5 modelleert geheugen met twee variabelen die per item in `reviews/REVIEW_STATE.yaml` bewaard blijven: **stabiliteit** `S` (aantal dagen tot de herinneringskans zakt van 100% naar 90%) en **moeilijkheidsgraad** `D` (begrensd op `[1.0, 10.0]`):

- **Ophaalkans:** `R(t, S) = (1 + (19/81) · (t / S))^(-0.5)`, zo gekalibreerd dat `R(S, S) = 0.90` exact klopt.
- **Volgend optimaal interval:** `I(S, R_d) = (S / (19/81)) · (R_d^(-2) - 1)`. StudyState begrenst geplande intervallen standaard op 30 dagen terwijl onderliggende stabiliteit `S` vrij mag doorgroeien.
- **Blokken op dezelfde dag (`elapsed < 1d`):** Gebruikt de kortetermijnformule van FSRS-5 `S' = S · exp(w17 · (G - 3 + w18))`, zodat snel achter elkaar klikken op één dag geen langetermijnstabiliteit oppompt.
- **Geheugenspoor na vergeten (`Again`):** Laat stabiliteit dalen via `S'_f = min(S, w11 · D^(-w12) · ((S + 1)^w13 - 1) · exp(w14 · (1 - R)))` en duwt de moeilijkheidsgraad wat omhoog, zodat vergeten pijn doet terwijl opnieuw leren wel sneller herstelt dan helemaal opnieuw beginnen.

### 2. Omzetting van StudyState `(grade, confidence)` naar FSRS-score

| StudyState-oordeel | Zelfvertrouwen leerling | FSRS-5-score | Effect op planning |
| :--- | :--- | :--- | :--- |
| `wrong` / `incorrect` | `low` | `1` (`Again`) | Terugval (`lapses += 1`), interval terug op `0d` (herstel zelfde dag) |
| `wrong` / `partial` | `medium` / `high` | `1` (`Again`) | Terugval (`lapses += 1`), interval terug op `1d` |
| `correct` | `low` | `2` (`Hard`) | Herinnering met `w15 = 0.2315` stabiliteitskorting, moeilijkheid stijgt |
| `correct` | `medium` | `3` (`Good`) | Standaard meerdaagse stabiliteitsgroei |
| `correct` | `high` | `4` (`Easy`) | Herinnering met `w16 = 2.9898` stabiliteitsbonus, moeilijkheid daalt |

### 3. Waarom de conservatieve drempelcontrole bestaat

De eenvoudige regel kijkt alleen naar het laatste antwoord. De voorzichtige regel in dit labo houdt ook rekening met afwisseling, spreiding en gemiste beurten.

1. **Eén juist antwoord blijft steken op `practiced` (`55/100`):** `validate_touched_state.py` weigert elke vaardigheid met minder dan 2 afzonderlijke bewijsregels die een gereedheid van `>= 70` opeist.
2. **Eén enkele oefenvorm blijft `fragile`:** Enkel flitskaarten in `recall`-modus oplossen bewijst nooit dat je de stof kan toepassen in `scenario`, `troubleshoot` of `explain-back`.
3. **Terugval en uitstel blokkeren promotie:** Een `wrong`-antwoord begrenst gereedheid op `<= 30` (`weak`); een geplande herhaling overslaan voegt expliciet een `override_count`-regel toe in plaats van de wachtrij stilzwijgend leeg te maken.
4. **Datumsimulatie legt schijnzekerheid bloot:** `scripts/run_tests.py --clock-offset-days 365` in CI controleert of achterstallige herhalingen meteen bovenkomen voordat nieuwe leerstof vrijkomt.

Ga verder in de [StudyState-gids](../workflows/studystate.md) of clone [`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) `[EN]` om je eigen studie-repository in platte bestanden op te zetten.
