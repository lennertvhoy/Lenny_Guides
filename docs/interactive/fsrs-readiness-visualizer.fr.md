---
title: "Quand faut-il réviser ?"
description: Testez une réponse au hasard et comparez trois calendriers de révision à exercices et évaluations identiques.
---

# Quand faut-il réviser ? { #laboratoire-interactif-visualiseur-de-degradation-memoire-fsrs-5-et-de-preparation }

Vous avez coché la bonne réponse au hasard. Saurez-vous résoudre un autre problème ? Le **rappel** est la probabilité de retrouver la réponse à une date donnée. Le **niveau de préparation** indique si votre travail justifie de passer à la suite.

La règle simple retient votre dernière réponse. La règle prudente, inspirée du planificateur de révisions [StudyState](../workflows/studystate.md), tient aussi compte de la variété et de l’espacement des exercices. Ces scores sur 100 ne prédisent pas votre note à l’examen.

[Essayez « Un coup de chance »](#fs-app). Changer de règle modifie-t-il aussi la probabilité de rappel estimée par le Free Spaced Repetition Scheduler (FSRS-5) ?

Un navigateur avec JavaScript suffit, sans compte ni installation. Certains résultats sont en anglais.

<div class="fs-lab" id="fs-app">
  <p class="fs-panel-sub" style="margin: 0 0 0.65rem 0; line-height: 1.5;">
    <code>R(t)</code> indique la probabilité de rappel après <code>t</code> jours. La stabilité <code>S</code> est le délai avant que cette probabilité tombe à 90 %. Le planificateur vérifie si vos réponses suffisent pour passer à la suite.
  </p>
  <!-- Mode switcher -->
  <div class="fs-mode-tabs" role="tablist" aria-label="Mode du visualiseur FSRS">
    <button type="button" class="fs-mode-tab" role="tab" id="fs-single-tab" data-mode="single" aria-controls="fs-single-panel" aria-selected="true">Chronologie et préparation</button>
    <button type="button" class="fs-mode-tab" role="tab" id="fs-duel-tab" data-mode="duel" aria-controls="fs-duel-panel" aria-selected="false">Comparer trois calendriers</button>
  </div>

  <!-- Exam-Day Schedule Duel Panel -->
  <div class="fs-duel-panel" id="fs-duel-panel" role="tabpanel" aria-labelledby="fs-duel-tab" hidden>
    <div class="fs-panel-head">
      <span class="fs-panel-title">Mêmes exercices et évaluations à des dates différentes</span>
      <span class="fs-panel-sub">Les deux blocs utilisent des intervalles d’une demi-journée. Le bloc tardif finit la veille de l’examen. Le calendrier espacé raccourcit les intervalles de FSRS si nécessaire. Déplacez l’examen pour recalculer les dates.</span>
    </div>

    <div class="fs-duel-controls">
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-count">Nombre identique de révisions</label>
          <span class="fs-slider-val" id="fs-duel-count-val">5 révisions</span>
        </div>
        <input class="fs-range" id="fs-duel-count" type="range" min="3" max="8" step="1" value="5">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-exam">Jour de l'examen</label>
          <span class="fs-slider-val" id="fs-duel-exam-val">Jour 45</span>
        </div>
        <input class="fs-range" id="fs-duel-exam" type="range" min="14" max="120" step="1" value="45">
      </div>
      <div class="fs-duel-ctrl">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-duel-ret">Rétention cible</label>
          <span class="fs-slider-val" id="fs-duel-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-duel-ret" type="range" min="80" max="95" step="1" value="90">
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-profile">Profil de notes supposé</label>
        <select class="fs-select" id="fs-duel-profile">
          <option value="good">Tout Bien (correct · moyen)</option>
          <option value="hard_start">Début Difficile → Bien (progression réaliste)</option>
          <option value="mixed">Mélange Bien + Facile (rappel solide)</option>
        </select>
      </div>
      <div class="fs-duel-ctrl">
        <label class="fs-slider-label" for="fs-duel-tasks">Exercices communs</label>
        <select class="fs-select" id="fs-duel-tasks">
          <option value="varied">Même alternance</option>
          <option value="single">Rappel seul</option>
        </select>
      </div>
    </div>
    <p class="fs-panel-sub">La cible est la probabilité de rappel utilisée pour calculer les intervalles. Choisissez le rappel seul pour voir comment la règle réagit à un seul type d’exercice. Les dates et les probabilités restent identiques.</p>
    <p class="fs-panel-sub" id="fs-duel-sequence"></p>
    <div class="fs-duel-kpis" aria-live="polite">
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Rappel à l’examen</span>
        <span class="fs-duel-kpi-v" id="fs-duel-exam-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-exam-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Rappel minimal de la première révision à l’examen</span>
        <span class="fs-duel-kpi-v" id="fs-duel-min-r">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-min-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Stabilité finale en jours</span>
        <span class="fs-duel-kpi-v" id="fs-duel-stab">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-stab-sub">--</span>
      </div>
      <div class="fs-duel-kpi">
        <span class="fs-duel-kpi-k">Préparation à l’examen (sur 100)</span>
        <span class="fs-duel-kpi-v" id="fs-duel-work">--</span>
        <span class="fs-duel-kpi-sub" id="fs-duel-work-sub">--</span>
      </div>
    </div>

    <div class="fs-duel-dates" id="fs-duel-dates"></div>
    <div class="fs-svg-wrap">
      <svg class="fs-chart-svg" id="fs-duel-svg" viewBox="0 0 760 280" role="img" aria-label="Courbes des révisions précoces, tardives et espacées"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--cram"></span>Bloc précoce</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--late"></span>Dernière minute</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--spaced"></span>Révisions espacées</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Rétention cible <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Repère jour d'examen</span>
    </div>
    <p class="fs-duel-note" id="fs-duel-note" aria-live="polite"></p>
  </div>

  <!-- Single Timeline & Readiness Gate Panel (hidden while Duel tab is active) -->
  <div id="fs-single-panel" role="tabpanel" aria-labelledby="fs-single-tab">
  <!-- 1. Realistic Learner Presets -->
  <div class="fs-presets-bar" role="group" aria-label="Préréglages réalistes d'apprenants">
    <span class="fs-eyebrow">Choisissez une série de révisions</span>
    <button type="button" class="fs-preset-btn" data-preset="lucky" aria-pressed="true">Un coup de chance</button>
    <button type="button" class="fs-preset-btn" data-preset="crammer" aria-pressed="false">Bloc précoce</button>
    <button type="button" class="fs-preset-btn" data-preset="steady" aria-pressed="false">Espacement FSRS régulier</button>
    <button type="button" class="fs-preset-btn" data-preset="holiday" aria-pressed="false">Oubli après les vacances</button>
    <button type="button" class="fs-preset-btn" data-preset="mastery" aria-pressed="false">Maîtrise prête pour l'examen</button>
    <p class="fs-preset-caption" id="fs-preset-caption" aria-live="polite"></p>
  </div>

  <div class="fs-gate-box">
    <div class="fs-gate-header">
      <span class="fs-gate-title">Changez de règle et comparez les scores. La probabilité de rappel change-t-elle ?</span>
      <button type="button" class="fs-switch" id="fs-gate-switch" aria-label="Appliquer la règle prudente de StudyState" role="switch" aria-checked="true">
        <span class="fs-switch-knob" aria-hidden="true"></span>
        <span id="fs-gate-switch-text">ACTIF · Filtre StudyState</span>
      </button>
    </div>
    <div class="fs-gate-compare">
      <div class="fs-compare-col" id="fs-compare-studystate"></div>
      <div class="fs-compare-col" id="fs-compare-naive"></div>
    </div>
    <p class="fs-gate-reason" id="fs-gate-reason" aria-live="polite"></p>
  </div>

  <div id="fs-followup" class="fs-panel">
    <strong>Un élève choisit 80 € après une remise de 20 % sur 100 €. Comment repérer une réponse donnée au hasard ?</strong>
    <div class="fs-util-row">
      <button type="button" class="fs-btn-subtle" data-followup="repeat">Reprendre les mêmes choix</button>
      <button type="button" class="fs-btn-subtle" data-followup="explain">Faire expliquer le calcul pour 60 €</button>
    </div>
    <span id="fs-followup-result" aria-live="polite"></span>
  </div>

  <!-- 2. Live Metric Readout Cards -->
  <div class="fs-kpi-grid" aria-live="polite">
    <div class="fs-kpi">
      <span class="fs-kpi-label">Rappel actuel R(now)</span>
      <span class="fs-kpi-value" id="fs-kpi-rnow">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-rnow-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Stabilité S (fenêtre 90%)</span>
      <span class="fs-kpi-value" id="fs-kpi-stability">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-stability-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Difficulté D (1–10)</span>
      <span class="fs-kpi-value" id="fs-kpi-difficulty">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-difficulty-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Prochaine révision prévue</span>
      <span class="fs-kpi-value" id="fs-kpi-nextdue">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-nextdue-sub">--</span>
    </div>
    <div class="fs-kpi">
      <span class="fs-kpi-label">Rappel à l'examen R(exam)</span>
      <span class="fs-kpi-value" id="fs-kpi-examr">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-examr-sub">--</span>
    </div>
    <div class="fs-kpi fs-kpi-verdict" id="fs-kpi-verdict-card" data-tier="fragile">
      <span class="fs-kpi-label">Verdict du filtre de préparation</span>
      <span class="fs-kpi-value" id="fs-kpi-verdict">--</span>
      <span class="fs-kpi-sub" id="fs-kpi-verdict-sub">--</span>
      <span class="fs-kpi-sub" id="fs-skips"></span>
    </div>
  </div>

  <!-- 3. Crisp Responsive Inline SVG Forgetting Curve -->
  <div class="fs-chart-card">
    <div class="fs-chart-head">
      <span class="fs-chart-title">Courbe d'oubli en loi de puissance : R(t, S) = (1 + (19/81) · t / S)<sup>−0.5</sup></span>
      <span class="fs-chart-hint">Cliquez ou faites glisser pour déplacer la date jusqu’au jour 365</span>
    </div>
    <div class="fs-svg-wrap">
      <p class="fs-duel-note" id="fs-review-dates"></p>
      <svg class="fs-chart-svg" id="fs-chart-svg" viewBox="0 0 760 310" role="img" aria-label="Courbe interactive de dégradation mémoire FSRS-5"></svg>
    </div>
    <div class="fs-chart-legend" aria-hidden="true">
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--curve"></span>Dégradation R(t) &amp; prévision</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--target"></span>Rétention cible <span class="fs-target-value"></span></span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--exam"></span>Repère jour d'examen</span>
      <span class="fs-legend-item"><span class="fs-swatch fs-swatch--overdue"></span>Zone de retard accumulé</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--again"></span>Again (À revoir)</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--hard"></span>Hard (Difficile)</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--good"></span>Good (Bien)</span>
      <span class="fs-legend-item"><span class="fs-dot fs-dot--easy"></span>Easy (Facile)</span>
    </div>
  </div>

  <!-- 4. Interactive Controls: Review History Builder + Time Travel & Gate -->
  <div class="fs-controls-grid">
    <!-- Left Panel: Review History Builder -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Constructeur d'historique de révisions</span>
        <span class="fs-panel-sub">Choisissez l'écart en jours, puis ajoutez une note</span>
      </div>

      <div class="fs-gap-row" role="group" aria-label="Écart en jours écoulés avant la révision suivante">
        <button type="button" class="fs-gap-btn" data-gap="0.5" aria-pressed="false">+0.5j</button>
        <button type="button" class="fs-gap-btn" data-gap="1" aria-pressed="false">+1j</button>
        <button type="button" class="fs-gap-btn" data-gap="3" aria-pressed="false">+3j</button>
        <button type="button" class="fs-gap-btn" data-gap="7" aria-pressed="true">+7j</button>
        <button type="button" class="fs-gap-btn" data-gap="14" aria-pressed="false">+14j</button>
        <button type="button" class="fs-gap-btn" data-gap="30" aria-pressed="false">+30j</button>
        <button type="button" class="fs-gap-btn" data-gap="optimal" aria-pressed="false" title="Régler l'écart sur le prochain intervalle optimal FSRS-5">Optimal</button>
        <label class="fs-custom-gap" for="fs-custom-gap">
          <span>Perso :</span>
          <input class="fs-num-input" id="fs-custom-gap" type="number" min="0.25" max="365" step="0.25" value="7" aria-label="Nombre personnalisé de jours écoulés">
          <span>j</span>
        </label>
      </div>

      <div class="fs-rating-grid" role="group" aria-label="Ajouter une note de révision FSRS-5">
        <button type="button" class="fs-rate-btn fs-rate-btn--again" data-rating="1">
          <span class="fs-rate-name">Again [1]</span>
          <span class="fs-rate-meta">faux / partiel</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--hard" data-rating="2">
          <span class="fs-rate-name">Hard [2]</span>
          <span class="fs-rate-meta">juste · faible</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--good" data-rating="3">
          <span class="fs-rate-name">Good [3]</span>
          <span class="fs-rate-meta">juste · moyen</span>
        </button>
        <button type="button" class="fs-rate-btn fs-rate-btn--easy" data-rating="4">
          <span class="fs-rate-name">Easy [4]</span>
          <span class="fs-rate-meta">juste · élevé</span>
        </button>
      </div>

      <div class="fs-util-row">
        <label for="fs-mode-select" class="fs-panel-sub">Modes de preuve :</label>
        <select class="fs-select" id="fs-mode-select" aria-label="Diversité des modes de preuve">
          <option value="varied">Modes variés (rappel / scénario / explication)</option>
          <option value="single">Mode unique (rappel uniquement)</option>
        </select>
        <button type="button" class="fs-btn-subtle" id="fs-skip-btn" title="Enregistrer un report StudyState sans effacer la dette">Sauter l'échéance (report)</button>
        <button type="button" class="fs-btn-subtle" id="fs-undo-btn">Annuler</button>
        <button type="button" class="fs-btn-subtle" id="fs-reset-btn">Tout effacer</button>
      </div>
      <p class="fs-panel-sub" style="margin: 0.35rem 0 0.5rem 0; font-size: 0.78rem;">
        La règle prudente exige au moins deux types d’exercice. Une révision sautée reste à faire. Si l’échéance est à venir, la date avance jusqu’à deux jours après celle-ci. Le lien conserve le nombre de reports et la décision.
      </p>

      <p class="fs-panel-sub" aria-live="polite" id="fs-skip-feedback"></p>
      <div class="fs-history-list" id="fs-history-list" aria-label="Événements de révision enregistrés"></div>
    </div>

    <!-- Simulated dates and recall target -->
    <div class="fs-panel">
      <div class="fs-panel-head">
        <span class="fs-panel-title">Modifier les dates et le rappel cible</span>
        <span class="fs-panel-sub">Avancez jusqu'à 365 jours</span>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-clock-slider">Simuler la date du jour</label>
          <span class="fs-slider-val" id="fs-clock-val">Jour 2</span>
        </div>
        <input class="fs-range" id="fs-clock-slider" type="range" min="0" max="365" step="1" value="2">
        <div class="fs-quick-jumps">
          <button type="button" class="fs-jump-btn" data-jump="last">Dernière révision</button>
          <button type="button" class="fs-jump-btn" data-jump="due">Jour d'échéance</button>
          <button type="button" class="fs-jump-btn" data-jump="exam">Jour de l'examen</button>
          <button type="button" class="fs-jump-btn" data-jump="180">Jour 180</button>
          <button type="button" class="fs-jump-btn" data-jump="365">Jour 365</button>
        </div>
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-ret-slider">Rétention cible (<code>desired_retention</code>)</label>
          <span class="fs-slider-val" id="fs-ret-val">90%</span>
        </div>
        <input class="fs-range" id="fs-ret-slider" type="range" min="80" max="95" step="1" value="90">
      </div>

      <div class="fs-slider-block">
        <div class="fs-slider-row">
          <label class="fs-slider-label" for="fs-exam-slider">Repère du jour d'examen</label>
          <span class="fs-slider-val" id="fs-exam-val">Jour 30</span>
        </div>
        <input class="fs-range" id="fs-exam-slider" type="range" min="7" max="180" step="1" value="30">
      </div>
      <output class="li-result" id="fs-time-result"></output>
    </div>
  </div>

  <!-- 5. Live YAML Preview tucked inside details -->
  <details style="margin-top: 1rem;">
    <summary><strong>Aperçu YAML StudyState en direct</strong> (<code>reviews/REVIEW_STATE.yaml</code> &amp; <code>state/SKILL_MAP.yaml</code>)</summary>
    <div class="fs-yaml-card" style="margin-top: 0.65rem;">
      <div class="fs-yaml-head">
        <div class="fs-yaml-tabs" role="tablist" aria-label="Aperçu d'état YAML">
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="review" aria-selected="true">reviews/REVIEW_STATE.yaml</button>
          <button type="button" class="fs-yaml-tab" role="tab" data-tab="skill" aria-selected="false">state/SKILL_MAP.yaml</button>
        </div>
        <button type="button" class="fs-copy-btn" id="fs-copy-yaml">Copier le YAML</button>
      </div>
      <pre class="fs-yaml-pre" id="fs-yaml-pre" aria-live="polite"></pre>
      <div class="fs-yaml-foot">
        <span>Des fichiers simples que vous pouvez inspecter, valider et comparer avec <code>git diff</code> d'un semestre à l'autre.</span>
        <span class="fs-yaml-links">
          <a href="../../workflows/studystate/">Lire le guide StudyState &rarr;</a>
          <a href="https://github.com/lennertvhoy/StudyState_Template" target="_blank" rel="noopener">StudyState_Template sur GitHub <code>[EN]</code> &rarr;</a>
        </span>
      </div>
    </div>
  </details>
  </div> <!-- /#fs-single-panel -->

  <!-- 6. Share & Export Toolbar below main simulator -->
  <div class="li-toolbar" role="toolbar" aria-label="Partage d'expérience et export de preuves" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Partager &amp; Exporter</span>
      <button type="button" class="li-btn li-btn--primary" id="fs-share-btn">Copier le lien partageable</button>
      <button type="button" class="li-btn" id="fs-toolbar-reset">Réinitialiser</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="fs-export-md">Copier en Markdown</button>
      <button type="button" class="li-btn" id="fs-export-json">Exporter JSON</button>
      <span class="li-status" id="fs-toolbar-status" aria-live="polite"></span>
    </div>
  </div>
</div>


La courbe utilise les 19 paramètres de `fsrs-rs` v2.0.0 issus de [`StudyState_Template/scripts/review_state.py`](https://github.com/lennertvhoy/StudyState_Template/blob/main/scripts/review_state.py) [EN].

<noscript markdown="1">
<div class="admonition note">
<p class="admonition-title">JavaScript désactivé : exemple statique calculé FSRS-5</p>
<p>La courbe interactive nécessite JavaScript, mais les résultats exacts calculés par <code>StudyState_Template/scripts/review_state.py</code> (à 90% de rétention cible, plafond à 30 jours) figurent ci-dessous :</p>
</div>

| Scénario | Séquence de révisions | Stabilité finale `S` | Difficulté `D` | `R(t)` prévu à l'examen | Tuteur IA naïf | Filtre prudent StudyState |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- |
| **Bloc précoce** | `D0 Hard`, `D0.5 Good`, `D1.0 Good`, `D1.5 Good` | `3.30 d` | `6.44` | `57.5%` (Jour 30) | `exam-ready` (95, faux vert) | `fragile` (`practiced`, 55) |
| **Espacement FSRS régulier** | `D0 Good`, `+1d`, `+4d`, `+12d`, `+32d Good` | `101.89 d` | `5.24` | `95.6%` (Jour 90) | `exam-ready` (95) | `exam-ready` (`confirmed`, 94) |
| **Oubli après les vacances** | `D0, D3, D12 Good` → `D57 Again` → `D58, D63 Good` | `14.64 d` | `6.75` | `83.5%` (Jour 90) | `exam-ready` (95, faux vert) | `progressing` (`demonstrated`, 77) |
| **Maîtrise prête pour l'examen** | `D0, D3 Good`, `D14 Easy`, `D44 Good`, `D90 Easy` | `411.69 d` | `3.60` | `99.2%` (Jour 120) | `exam-ready` (100) | `exam-ready` (`confirmed`, 98) |
| **Un coup de chance** | `D0 Easy` (1 seule réponse) | `15.69 d` | `3.22` | `83.1%` (Jour 30) | `exam-ready` (100, faux vert) | `fragile` (`practiced`, 55) |
</noscript>

## Sous le capot : mathématiques FSRS-5 et filtre de StudyState

La date de révision dépend à la fois de l’estimation du rappel et du délai que votre professeur accepte avant de vérifier vos acquis.

**Quel jour choisir ?** Vous révisez le jour 20. Le modèle propose un intervalle de 60 jours. Votre professeur fixe une limite de 30 jours. Calculez les deux dates.

??? tip "Comparez les dates"
    Le modèle propose le jour 80 (20 + 60). Le planificateur choisit le jour 50 (20 + 30). Ce contrôle laisse le temps de corriger une erreur avant le chapitre suivant. La limite avance le rendez-vous sans modifier l’estimation.

### 1. Courbe d'oubli en loi de puissance (`fsrs-rs` v2.0.0)

FSRS-5 modélise la mémoire avec deux variables stockées par élément dans `reviews/REVIEW_STATE.yaml` : la **stabilité** `S` (nombre de jours pour que la probabilité de rappel passe de 100% à 90%) et la **difficulté** `D` (bornée dans `[1.0, 10.0]`) :

- **Récupérabilité :** `R(t, S) = (1 + (19/81) · (t / S))^(-0.5)`, calibrée pour que `R(S, S) = 0.90` exactement.
- **Prochain intervalle optimal :** `I(S, R_d) = (S / (19/81)) · (R_d^(-2) - 1)`. StudyState plafonne par défaut les intervalles planifiés à 30 jours tout en laissant la stabilité sous-jacente `S` croître librement.
- **Bachotage le jour même (`elapsed < 1d`) :** Utilise la mise à jour à court terme de FSRS-5 `S' = S · exp(w17 · (G - 3 + w18))`, ce qui empêche des clics rapides le même jour de gonfler artificiellement la stabilité à long terme.
- **Trace mnésique après oubli (`Again`) :** Abaisse la stabilité via `S'_f = min(S, w11 · D^(-w12) · ((S + 1)^w13 - 1) · exp(w14 · (1 - R)))` et relève légèrement la difficulté, de sorte qu'un oubli pénalise tout en permettant de réapprendre plus vite qu'en partant de zéro.

### 2. Correspondance `(grade, confidence)` vers la note FSRS dans StudyState

| Verdict StudyState | Confiance de l'apprenant | Note FSRS-5 | Effet sur le planificateur |
| :--- | :--- | :--- | :--- |
| `wrong` / `incorrect` | `low` | `1` (`Again`) | Oubli (`lapses += 1`), intervalle remis à `0d` (remédiation le jour même) |
| `wrong` / `partial` | `medium` / `high` | `1` (`Again`) | Oubli (`lapses += 1`), intervalle remis à `1d` |
| `correct` | `low` | `2` (`Hard`) | Rappel avec pénalité de stabilité `w15 = 0.2315`, la difficulté monte |
| `correct` | `medium` | `3` (`Good`) | Croissance standard de la stabilité sur plusieurs jours |
| `correct` | `high` | `4` (`Easy`) | Rappel avec bonus de stabilité `w16 = 2.9898`, la difficulté baisse |

### 3. Pourquoi le filtre de préparation prudent existe

La règle simple utilise uniquement la dernière réponse. La règle prudente du laboratoire tient aussi compte de la variété des exercices, de leur espacement et des révisions manquées.

1. **Une seule bonne réponse plafonne à `practiced` (`55/100`) :** `validate_touched_state.py` rejette toute compétence revendiquant une préparation `>= 70` avec moins de 2 enregistrements de preuve distincts.
2. **La répétition dans un seul mode reste `fragile` :** Répondre à des cartes en mode `recall` seul ne confirme jamais le transfert vers `scenario`, `troubleshoot` ou `explain-back`.
3. **Les oublis et reports bloquent la promotion :** Une réponse `wrong` plafonne la préparation à `<= 30` (`weak`) ; sauter une révision due ajoute une entrée explicite `override_count` au lieu de vider silencieusement la file.
4. **La simulation de date attrape la confiance périmée :** Exécuter `scripts/run_tests.py --clock-offset-days 365` en intégration continue vérifie que les files de révisions en retard remontent avant d'autoriser de nouveaux chapitres.

Poursuivez avec le [Guide StudyState](../workflows/studystate.md) ou clonez [`StudyState_Template`](https://github.com/lennertvhoy/StudyState_Template) `[EN]` pour créer votre propre dépôt d'étude en fichiers simples.
