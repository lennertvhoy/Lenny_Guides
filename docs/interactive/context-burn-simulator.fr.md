---
title: Simulateur de consommation de contexte et de pièges de quota
description: Simulateur interactif comparant la consommation de tokens d'un chat de codage sans limite aux points de reprise sur fichiers simples tous les 120 tours, aux coûts API en dollars et aux quotas de sous-agents en parallèle.
---

# Laboratoire interactif : Simulateur de consommation de contexte et de pièges de quota

Combien coûte une question de plus dans un long échange ? Un jeton est un fragment de texte traité par le modèle. Si chaque tour ajoute le même nombre de jetons et renvoie tout l’historique, le volume total de texte envoyé croît approximativement comme le carré du nombre de tours.

Choisissez un scénario, modifiez le nombre de tours et comparez le coût estimé avec celui d’une nouvelle conversation qui commence par un bref résumé. Le calcul du quota repose sur un seul abonnement. La mise en cache, la réduction de l’historique et les tarifs du fournisseur peuvent modifier le résultat.

Ce laboratoire fonctionne dans votre navigateur avec JavaScript, sans compte ni installation. Certains résultats s’affichent en anglais.

Pour les autopsies d'incidents et les règles de routage derrière ces chiffres, consultez [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) et [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md).


<div class="cb-wrap" id="cb-app" role="region" aria-label="Simulateur de consommation de contexte et de pièges de quota">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Scénarios préréglés (incidents mesurés et contrefactuels)</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Préréglage : Long chat sans limite (623 tours)</span>
  </div>
  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    <strong>Essayez d'abord :</strong> Cliquez sur <strong>Redémarrage et modèle moins cher</strong> ou passez la cadence de point de reprise à <strong>120 tours / garde 6M</strong> pour voir s'effondrer la consommation quadratique de tokens.
  </p>

  <div class="cb-presets" role="group" aria-label="Scénarios préréglés">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Long chat sans limite (623 tours)</span>
      <span class="cb-preset-sub">153,1 millions de jetons en entrée · 408 par jeton en sortie</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents en parallèle</span>
      <span class="cb-preset-sub">11 agents sur le même modèle · de 11 % à 89 % du quota de 5 h en 70 min</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Jauge de quota en retard (15 min)</span>
      <span class="cb-preset-sub">9 agents en parallèle · dépassement aveugle du seuil d'arrêt à 90%</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Brief synthétisé vs boucle d'outils en direct</span>
      <span class="cb-preset-sub">Appels consultant sans outil vs relecture de boucle sur dépôt</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Redémarrage et modèle moins cher</span>
      <span class="cb-preset-sub">Point de reprise 120t / 6M · 75% délesté en masse</span>
    </button>
  </div>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Total des tokens en entrée</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">Comparaison avec le scénario de redémarrage</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Ratio Entrée : Sortie</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">moy. par tour · contexte pic</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Conso quota &amp; est. API</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; plafond hebdo</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255,1% hebdo · ~$3/1M API</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Économie vs référence</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">—</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">référence monolithe sans limite</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">POINT DE REPRISE</span>
    Activez JavaScript pour inspecter les courbes tour par tour, ou consultez le tableau comparatif calibré ci-dessous.
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Mode du graphique de simulation">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumul et % hebdomadaire</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">Fenêtre 5h et retard de télémétrie</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Face-à-face : Consultant sans outil</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Comparaison à deux courbes entre un monolithe sans limite et une consommation gardée avec points de reprise sur fichiers simples et voie économique"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Retard du compteur de télémétrie (synchronisé avec Avancé)</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Face-à-face : Courbe A (boucle d'outils en direct sur dépôt) vs Courbe B (brief synthétisé + consultant sans outil + vérification locale)</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Figer la courbe A actuelle pour ajuster les paramètres et comparer">Épingler la courbe A</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Courbe A · Boucle live</span>
          <span class="cb-h2h-v" id="cb-h2h-a">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Courbe B · Sans outil</span>
          <span class="cb-h2h-v" id="cb-h2h-b">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Gain tokens / Facteur</span>
          <span class="cb-h2h-v" id="cb-h2h-save">—</span>
        </div>
        <div class="cb-h2h-stat" title="Premier tour où le cumul en boucle live dépasse le brief initial + les appels consultant">
          <span class="cb-h2h-k">Tour de croisement (seuil)</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">—</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Appels consultant sans outil</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Brief assaini + réponse / appel</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Calibré à ~600k tokens d'entrée non mis en cache = 1% de la fenêtre hebdomadaire.
    </div>
  </div>

  <div class="cb-controls-head">
    <span class="cb-section-eyebrow">Paramètres principaux de charge et de garde</span>
  </div>

  <div class="cb-controls-grid">
    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-turns">Tours</label>
        <span class="cb-ctrl-val" id="cb-val-turns">623 turns</span>
      </div>
      <input class="cb-range" id="cb-in-turns" type="range" min="10" max="650" step="1" value="623">
      <span class="cb-ctrl-hint">Nombre total de tours par session ou fork actif. La consommation quadratique évolue en N&sup2;.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">Serveurs MCP (Model Context Protocol) actifs</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Modélise ~4,5k tokens de schémas par serveur actif (~20%+ de surcharge sur des prompts sobres).</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-forks">Agents utilisant le même modèle</label>
        <span class="cb-ctrl-val" id="cb-val-forks">1 session</span>
      </div>
      <input class="cb-range" id="cb-in-forks" type="range" min="1" max="16" step="1" value="1">
      <span class="cb-ctrl-hint">Chaque agent mène sa propre conversation. Tous utilisent le même quota sur cinq heures.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-offload">Part confiée au modèle moins cher</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Part des tours mécaniques ou en masse routés vers une voie économique (~0,12&times; le poids du quota phare).</span>
    </div>

    <div class="cb-ctrl cb-ctrl--wide">
      <div class="cb-ctrl-top">
        <span class="cb-ctrl-label">Cadence des points de reprise (réinitialisation mécanique vers <code>STATE.yaml</code> + <code>HANDOFF.md</code>)</span>
        <span class="cb-ctrl-hint">Transfère une note de relais d'environ 1,5k tokens (~6 000 caractères)</span>
      </div>
      <div class="cb-seg-group" role="group" aria-label="Cadence des points de reprise">
        <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Désactivé (sans limite)</button>
        <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 tours</button>
        <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6M tokens en entrée</button>
        <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">Garde 120 tours / 6M</button>
      </div>
    </div>
  </div>

  <details style="margin: 0.85rem 0 1rem 0;">
    <summary><strong>Paramètres avancés</strong> (prompt de base, croissance par tour, effort de raisonnement, retard télémétrie, cache de prompt)</summary>
    <div class="cb-controls-grid" style="margin-top: 0.75rem;">
      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-base">Système de base + schémas d'outils</label>
          <span class="cb-ctrl-val" id="cb-val-base">14.5k tok</span>
        </div>
        <input class="cb-range" id="cb-in-base" type="range" min="5000" max="60000" step="500" value="14500">
        <span class="cb-ctrl-hint">Prompt système, instructions du dépôt et déclarations d'outils de base renvoyés à chaque tour.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-growth">Croissance du contexte / tour</label>
          <span class="cb-ctrl-val" id="cb-val-growth">0.70k / turn</span>
        </div>
        <input class="cb-range" id="cb-in-growth" type="range" min="300" max="2500" step="50" value="700">
        <span class="cb-ctrl-hint">Moyenne des messages utilisateur, lectures de fichiers et sorties d'outils ajoutés à l'historique à chaque tour.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-thinking">Surcoût de raisonnement / réflexion</label>
          <span class="cb-ctrl-val" id="cb-val-thinking">20% (max)</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">6% bas · 12% élevé · 20% max. Observez combien ce levier pèse peu face à la relecture du contexte.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Retard du compteur télémétrie</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">Délai avant que la jauge 5h du fournisseur ne reflète la charge parallèle active (15 min = aveugle).</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Taux de succès du cache de prompt</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% cached</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">0% reproduit la référence mesurée sans cache ; montez le curseur pour tester l'effet du cache.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Politique de garde mécanique prête à copier</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Copier la config de garde</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">Schéma de politique de référence pour vos propres scripts enveloppants ou hooks d'agent (pas un fichier de configuration CLI natif).</p>
    <pre class="cb-config-pre" id="cb-config-pre"></pre>
  </div>

  <div class="li-toolbar" role="toolbar" aria-label="Partage d'expérience et export de preuves" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Partager &amp; Exporter</span>
      <button type="button" class="li-btn li-btn--primary" id="cb-share-btn">Copier le lien partageable</button>
      <button type="button" class="li-btn" id="cb-toolbar-reset">Réinitialiser</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="cb-export-md">Copier en Markdown</button>
      <button type="button" class="li-btn" id="cb-export-json">Exporter JSON</button>
      <button type="button" class="li-btn" id="cb-export-csv">Exporter CSV</button>
      <span class="li-status" id="cb-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

Le scénario avec modèle moins cher commence avec 12 000 jetons. Sans redémarrage ni modèle moins cher, la même tâche coûte **143,1 millions** de jetons équivalents. Le scénario à **153,1 millions** démarre avec une consigne plus longue et trois serveurs d’outils. Les économies sont calculées avant arrondi.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Tableau de calibration statique (JavaScript désactivé)</p>
<p>Le simulateur SVG interactif nécessite JavaScript, mais les cinq préréglages et leurs résultats calibrés exacts sont résumés ci-dessous.</p>
</div>

| Scénario | Forme de charge | Entrée fraîche consommée | Ratio E/S | Impact quota | Leçon structurelle |
|---|---|---:|---:|---:|---|
| **Long chat sans limite (623 tours)** | 623 tours, 14,5k de base + 3 MCP (+13,5k), croissance 0,70k/tour, sans point de reprise | `153.1M` | `408 : 1` | `2.55x plafond hebdo (255.1%)` | La relecture quadratique de l'historique domine ; passer le raisonnement de `max` à `high` n'économise que ~8% |
| **11 agents en parallèle** | 11 agents sur le même modèle, 46 tours chacun, 2 serveurs MCP, rafale de 70 min | `18.7M` | `61 : 1` | `11% → 89.0%` 5h | `inherit` transforme l'essaimage en multiplicateur 11&times; ; une voie séparée garde la même rafale sous 35% |
| **Jauge de quota en retard (15 min)** | 9 agents en parallèle, 50 tours/fork, 3 serveurs MCP, jauge retardée de 15 min (20 min) | `20.6M` | `76 : 1` | `12% → 97.8%` 5h | Franchit l'arrêt strict à 90% à la 19e min pendant que la jauge retardée de 15 min affiche encore 25,4% |
| **Brief synthétisé vs boucle d'outils en direct** | 160 tours, 2 appels consultant isolés sans outil (10k chacun) + exécution locale économique vs boucle live | `0.4M` vs `13.4M` | `140 : 1` (A) | `0.7%` vs `22.3%` hebdo | Isoler le jugement dans des appels sur brief évite la relecture MCP/historique (~30&times; plus sobre après le croisement initial) |
| **Redémarrage et modèle moins cher** | 623 tours, base sobre 12k, 0 MCP inactif, garde `120t / 6M` + 75% délesté en voie économique | `10.8M` éq. | `29 : 1` | `18.0%` hebdo | **92,4 % d’économie** par rapport aux 143,1 millions pour la même tâche (13,2 fois le coût) |
</noscript>


---

## Équations du modèle et notes de calibration

Le simulateur applique un unique jeu d'équations déterministes sur les trois vues, sans facteur caché spécifique par préréglage :

1. **Contexte actif par tour** au tour `k` (de `1` à `N`) :

```text
B_eff = B_base + 4,500 * N_mcp
C_k   = B_eff + (k_session - 1) * growth_per_turn
```

Chaque fois qu'un point de reprise mécanique se déclenche (`turns_since_reset >= 120` ou `session_fresh_input >= 6,000,000`), l'historique est réinitialisé à `B_eff + 1,500` tokens (représentant un brief `STATE.yaml` + `HANDOFF.md` d'environ 6 000 caractères).

2. **Entrée fraîche équivalente modèle phare** avec taux de succès du cache de prompt `c`, forks parallèles `M` et fraction délestée en voie économique `u` (voie économique pondérée à `0,12x` le quota phare) :

```text
F_k = C_k * (1 - c) * M * ((1 - u) + 0.12 * u)
```

3. **Conversion en quota et en coût API :**
   - **Fenêtre hebdomadaire forfaitaire :** `600 000` tokens d'entrée frais non mis en cache ≈ `1%` du quota hebdomadaire, modulés par l'effort de raisonnement `1 + (r - 20) / 100` (passer de `max` 20% à `high` 12% économise donc ~8%, conformément à l'analyse d'incident).
   - **Fenêtre glissante de 5 heures :** `240 000` tokens d'entrée frais non mis en cache ≈ `1%` de la fenêtre de 5 heures, avec un **seuil d'arrêt strict à 90%** en pointillés où les nouveaux forks s'arrêtent et les travailleurs en cours concluent proprement.
   - **Référence API au token :** La carte d'indicateur convertit aussi directement le total des tokens d'entrée frais équivalents en un montant API illustratif à **3,00 $ par million de tokens en entrée** (tarif typique d'entrée pour une API phare intermédiaire) afin que les utilisateurs d'API lisent aussitôt la dépense en numéraire.
   - **Retard de télémétrie :** La jauge affichée à la minute `t` lit la consommation cumulée réelle à `max(0, t - L)` minutes plus tôt, rendant visible la fenêtre de dépassement aveugle.

!!! note "Périmètre honnête de calibration"
    Les ratios `600k = 1% hebdo` et `240k = 1% 5h` reflètent des abonnements de codage forfaitaires observés avec entrée fraîche non mise en cache. Les API facturées au token et des taux élevés de succès du cache de prompt modifient la pente financière ; utilisez le curseur **Taux de succès du cache de prompt** sous Paramètres avancés pour tester directement les charges mises en cache.

## Pour aller plus loin

- [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) : les mesures brutes derrière la conversation à 153,1 millions de jetons, l'emballement à 11 forks et les 20% de surcharge de schémas MCP.
- [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md) : routage de calcul à quatre voies et règles de mise en pause à 90% de fenêtre glissante.
- [ProjectState](../workflows/projectstate.md) : `STATE.yaml` en fichiers simples et relais par hooks côté hôte qui survivent aux réinitialisations de session.
