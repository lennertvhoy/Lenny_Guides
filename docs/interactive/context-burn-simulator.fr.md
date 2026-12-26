---
title: Combien coûte une longue conversation ?
description: Comparez le coût d’un historique complet avec celui d’un résumé et voyez quand plusieurs tâches épuisent le même quota.
---

# Combien coûte une longue conversation ?

Ici, chaque question reprend tout l’historique. Le calcul porte sur les **jetons d’entrée hors cache**, les fragments de texte que le modèle ne peut pas réutiliser. Le tarif dépend du modèle et exclut les réponses.

La **demande** indique la part du quota nécessaire à toutes les tâches. Un compteur en retard affiche une consommation antérieure. Vérifiez l’heure du relevé avant de lancer une autre tâche.

[Comparez les options](#cb-app) sur 623 tours sans changer de modèle ni de consignes. Gardez tout l’historique, puis essayez un résumé tous les **120 tours**. Ajoutez la limite de **6 millions de jetons hors cache**. Quelles décisions faut-il garder ?

Un navigateur avec JavaScript suffit, sans compte ni installation. Certains résultats sont en anglais.

<div class="cb-wrap" id="cb-app" role="region" aria-label="Simulateur de consommation de contexte et de pièges de quota">

  <div class="cb-presets-head">
    <span class="cb-section-eyebrow">Comparez les jetons hors cache</span>
    <span class="cb-preset-status" id="cb-preset-status" aria-live="polite">Préréglage : Long chat sans limite (623 tours)</span>
  </div>
  <div class="cb-ctrl cb-ctrl--wide">
    <div class="cb-ctrl-top">
      <span class="cb-ctrl-label">Quand recommencer la conversation ?</span>
      <span class="cb-ctrl-hint">Chaque reprise conserve un résumé de 1 500 jetons. La dernière option applique la première limite atteinte. Seule la règle de redémarrage varie entre ces quatre estimations.</span>
    </div>
    <div class="cb-seg-group" role="group" aria-label="Cadence des points de reprise">
      <button type="button" class="cb-seg-btn" data-cp="off" aria-pressed="true">Désactivé (sans limite)<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="turns120" aria-pressed="false">120 tours<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="tokens6m" aria-pressed="false">6 millions de jetons<span class="cb-estimate"></span></button>
      <button type="button" class="cb-seg-btn" data-cp="both" aria-pressed="false">120 tours ou 6 millions de jetons<span class="cb-estimate"></span></button>
    </div>
  </div>

  <p class="cb-ctrl-hint">Le volume se mesure en jetons et le coût en unités pondérées. Un jeton hors cache vaut 1 unité sur le modèle principal ou 0,12 sur le modèle économique. Le prix indicatif est de 3 dollars par million d’unités. Chaque scénario charge ses propres réglages.</p>

  <div class="cb-kpis" aria-live="polite">
    <div class="cb-kpi" id="cb-kpi-tokens" data-tone="danger">
      <span class="cb-kpi-label">Jetons d’entrée hors cache</span>
      <span class="cb-kpi-val" id="cb-kpi-tokens-val">153.1M</span>
      <span class="cb-kpi-sub" id="cb-kpi-tokens-sub">153 071 100 unités pondérées</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-io" data-tone="danger">
      <span class="cb-kpi-label">Entrée par jeton de sortie</span>
      <span class="cb-kpi-val" id="cb-kpi-io-val">408 : 1</span>
      <span class="cb-kpi-sub" id="cb-kpi-io-sub">moy. par tour · contexte pic</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-quota" data-tone="danger">
      <span class="cb-kpi-label">Quota et coût estimés</span>
      <span class="cb-kpi-val" id="cb-kpi-quota-val">2.55&times; plafond hebdo</span>
      <span class="cb-kpi-sub" id="cb-kpi-quota-sub">255,1 % par semaine · 3 $ par million d’unités</span>
    </div>
    <div class="cb-kpi" id="cb-kpi-mult" data-tone="danger">
      <span class="cb-kpi-label">Économie pondérée</span>
      <span class="cb-kpi-val" id="cb-kpi-mult-val">—</span>
      <span class="cb-kpi-sub" id="cb-kpi-mult-sub">référence monolithe sans limite</span>
    </div>
  </div>

  <div class="cb-diagnosis" id="cb-diagnosis" data-tone="danger" aria-live="polite">
    <span class="cb-diagnosis-tag">POINT DE REPRISE</span>
    Activez JavaScript pour inspecter les courbes tour par tour, ou consultez le tableau comparatif calibré ci-dessous.
  </div>

  <p class="cb-ctrl-hint" style="margin: 0 0 0.65rem 0;">
    Testez le résumé. « Garder le numéro du client » oublie les zéros en tête. La nouvelle conversation saura-t-elle que 007 doit rester 007 ?
  </p>

  <strong class="li-heading">Essayez un autre scénario</strong>
  <div class="cb-presets" role="group" aria-label="Scénarios préréglés">
    <button type="button" class="cb-preset-btn" data-preset="monolith" aria-pressed="true">
      <span class="cb-preset-title">Conversation de 623 tours</span>
      <span class="cb-preset-sub">153,1 millions de jetons sans reprise</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="forks11" aria-pressed="false">
      <span class="cb-preset-title">11 agents sur le même modèle</span>
      <span class="cb-preset-sub">11 % → 89 % en 70 minutes</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="lag9" aria-pressed="false">
      <span class="cb-preset-title">Compteur avec 15 minutes de retard</span>
      <span class="cb-preset-sub">9 agents · encore une tâche ?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="consultant" aria-pressed="false">
      <span class="cb-preset-title">Résumé ou accès aux fichiers ?</span>
      <span class="cb-preset-sub">Le conseiller verra-t-il ce qui manque ?</span>
    </button>
    <button type="button" class="cb-preset-btn" data-preset="split" aria-pressed="false">
      <span class="cb-preset-title">Reprise avec un modèle moins cher</span>
      <span class="cb-preset-sub">Consigne courte · aucun outil · 75 % à tarif réduit</span>
    </button>
  </div>

  <div class="cb-chart-card">
    <div class="cb-chart-bar">
      <div class="cb-tabs" role="tablist" aria-label="Mode du graphique de simulation">
        <button type="button" class="cb-tab-btn" role="tab" data-view="cumulative" aria-selected="true">Cumul et % hebdomadaire</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="fiveh" aria-selected="false">Quota sur 5 h et retard du compteur</button>
        <button type="button" class="cb-tab-btn" role="tab" data-view="head2head" aria-selected="false">Résumé ou accès direct</button>
      </div>
      <div class="cb-legend" id="cb-legend"></div>
    </div>

    <div class="cb-svg-shell">
      <svg id="cb-svg" class="cb-svg" viewBox="0 0 680 270" role="img" aria-label="Comparaison à deux courbes entre un monolithe sans limite et une consommation gardée avec points de reprise sur fichiers simples et voie économique"></svg>
      <div class="cb-tooltip" id="cb-tooltip" data-visible="false" aria-hidden="true"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-fiveh-bar" hidden>
      <p class="cb-ctrl-hint">Vérifiez l’heure de la mesure simulée. Lanceriez-vous une autre tâche ? Réglez le retard sur zéro. La demande change-t-elle ?</p>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Retard du compteur</span><span id="cb-val-lag-inline">0 min</span></span>
          <input class="cb-range" id="cb-in-lag-inline" type="range" min="0" max="20" step="1" value="0">
        </label>
      </div>
      <div id="cb-comparison" aria-live="polite"></div>
    </div>

    <div class="cb-h2h-bar" id="cb-h2h-bar" hidden>
      <p class="cb-ctrl-hint">Demandez si on peut importer les numéros de client comme des nombres. Donnez à A un fichier contenant 007 et 7. Dites seulement à B que les numéros sont composés de chiffres. Notez si B demande des exemples. Si vous les envoyez, ajoutez un appel ci-dessous. Chronométrez la préparation et vérifiez que les numéros restent distincts.</p>
      <div class="cb-h2h-top">
        <span class="cb-h2h-title">Comparez les coûts pondérés</span>
        <button type="button" class="cb-pin-btn" id="cb-pin-a" aria-pressed="false" title="Figer la courbe A actuelle pour ajuster les paramètres et comparer">Épingler la courbe A</button>
      </div>
      <div class="cb-h2h-metrics" aria-live="polite">
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">A · Accès direct</span>
          <span class="cb-h2h-v" id="cb-h2h-a">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">B · Résumé</span>
          <span class="cb-h2h-v" id="cb-h2h-b">—</span>
        </div>
        <div class="cb-h2h-stat">
          <span class="cb-h2h-k">Économie pondérée</span>
          <span class="cb-h2h-v" id="cb-h2h-save">—</span>
        </div>
        <div class="cb-h2h-stat" title="Premier tour où le cumul en boucle live dépasse le brief initial + les appels consultant">
          <span class="cb-h2h-k">Premier tour où A coûte plus cher</span>
          <span class="cb-h2h-v" id="cb-h2h-cross">—</span>
        </div>
      </div>
      <div class="cb-h2h-ctrls">
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Appels au conseiller</span><span id="cb-val-consult-calls">2 calls</span></span>
          <input class="cb-range" id="cb-in-consult-calls" type="range" min="1" max="6" step="1" value="2">
        </label>
        <label class="cb-h2h-ctrl">
          <span class="cb-h2h-ctrl-top"><span>Jetons du résumé par appel</span><span id="cb-val-consult-brief">10.0k tok</span></span>
          <input class="cb-range" id="cb-in-consult-brief" type="range" min="4000" max="20000" step="1000" value="10000">
        </label>
      </div>
    </div>

    <div class="cb-chart-foot" id="cb-chart-foot">
      Utilisez les flèches du clavier pour explorer le graphique.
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
      <span class="cb-ctrl-hint">Tours par conversation. Chaque question renvoie l’historique depuis la dernière reprise.</span>
    </div>

    <div class="cb-ctrl">
      <div class="cb-ctrl-top">
        <label class="cb-ctrl-label" for="cb-in-mcp">Serveurs MCP (Model Context Protocol) actifs</label>
        <span class="cb-ctrl-val" id="cb-val-mcp">3 (+13.5k)</span>
      </div>
      <input class="cb-range" id="cb-in-mcp" type="range" min="0" max="8" step="1" value="3">
      <span class="cb-ctrl-hint">Chaque connexion ajoute 4 500 jetons par tour pour décrire les outils.</span>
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
        <label class="cb-ctrl-label" for="cb-in-offload">Part confiée au modèle économique</label>
        <span class="cb-ctrl-val" id="cb-val-offload">0% bulk</span>
      </div>
      <input class="cb-range" id="cb-in-offload" type="range" min="0" max="85" step="5" value="0">
      <span class="cb-ctrl-hint">Modifiez uniquement la part et observez le nombre de jetons hors cache.</span>
    </div>


  </div>

  <output class="li-result" id="cb-workload-result"></output>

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
          <span class="cb-ctrl-val" id="cb-val-thinking">20%</span>
        </div>
        <input class="cb-range" id="cb-in-thinking" type="range" min="6" max="25" step="1" value="20">
        <span class="cb-ctrl-hint">Comparez 12 % à la valeur de référence de 20 %. Seul le quota estimé change.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-lag">Retard du compteur télémétrie</label>
          <span class="cb-ctrl-val" id="cb-val-lag">0 min</span>
        </div>
        <input class="cb-range" id="cb-in-lag" type="range" min="0" max="20" step="1" value="0">
        <span class="cb-ctrl-hint">Seul l’affichage est retardé.</span>
      </div>

      <div class="cb-ctrl">
        <div class="cb-ctrl-top">
          <label class="cb-ctrl-label" for="cb-in-cache">Taux de succès du cache de prompt</label>
          <span class="cb-ctrl-val" id="cb-val-cache">0% cached</span>
        </div>
        <input class="cb-range" id="cb-in-cache" type="range" min="0" max="90" step="5" value="0">
        <span class="cb-ctrl-hint">La réutilisation est gratuite dans cet exemple. Votre fournisseur peut la facturer.</span>
      </div>
    </div>
  </details>

  <div class="cb-config-box">
    <div class="cb-config-head">
      <span class="cb-config-title">Vos réglages</span>
      <button type="button" class="cb-copy-btn" id="cb-copy-btn">Copier la config de garde</button>
    </div>
    <p class="cb-ctrl-hint" style="margin: 0 0 0.5rem 0;">Vous devez programmer ces règles dans votre script. Les précautions facultatives figurent en commentaire. L’économie correspond à vos réglages avant toute pause.</p>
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

Avec les consignes initiales, une reprise tous les 120 tours demande **43,37 millions** de jetons hors cache. Ajouter la limite de 6 millions ramène ce chiffre à **38,21 millions**. Ne raccourcissez l’intervalle que si la conversation suivante distingue encore 007 de 7. Le scénario économique prédéfini commence avec 12 000 jetons sans serveur d’outils. Par rapport aux **143,1 millions** pour la même tâche, l’économie pondérée atteint **92,4 %**.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Tableau de calibration statique (JavaScript désactivé)</p>
<p>Estimations arrondies pour les cinq scénarios.</p>
</div>

| Scénario | Jetons hors cache | Unités pondérées | Entrée par jeton de sortie | Quota estimé |
|---|---:|---:|---:|---|
| Conversation de 623 tours | 153,07 M | 153,07 M | 408 | 255,1 % par semaine |
| 11 agents, 46 tours chacun | 18,72 M | 18,72 M | 61 | 11 % → 89,0 % en 70 minutes |
| 9 agents, 50 tours chacun | 20,59 M | 20,59 M | 76 | 12 % → 97,8 % en 20 minutes |
| Fichiers / résumé, 160 tours | 13,38 / 3,47 M | 13,38 / 0,43 M | 139 pour A | 22,3 % / 0,7 % par semaine |
| Reprise et 75 % sur le modèle économique | 31,83 M | 10,82 M | 85 | 18,0 % par semaine |
</noscript>


---

## Équations du modèle et notes de calibration

Si chaque tour ajoute le même nombre de jetons et renvoie tout l’historique, le volume total de texte envoyé croît approximativement comme le carré du nombre de tours.

Les consignes initiales comprennent la description des outils. Ajoutez 4 500 jetons par serveur d’outils connecté. Comptez les tours à partir de un dans chaque conversation.

```text
B_eff = B_base + 4500 * N_mcp
C_k   = B_eff + handoff + (k_session - 1) * growth_per_turn
```

La première conversation commence sans résumé. Dès qu’un tour atteint une limite activée, le suivant reprend les consignes initiales et un résumé de 1 500 jetons. Sa rédaction est exclue du calcul. Vous pouvez conserver les décisions dans `STATE.yaml` et la prochaine étape dans `HANDOFF.md`.

Multipliez le texte de chaque tour par la fraction hors cache et par le nombre d’agents. Appliquez ensuite le tarif réduit. Ici, `c` désigne la part en cache, `M` le nombre d’agents et `u` la part confiée au modèle économique.

```text
fresh = C_k * (1 - c) * M
weighted = fresh * ((1 - u) + 0.12 * u)
```

**Quota.** Sur un abonnement observé, 600 000 unités représentent environ 1 % du quota hebdomadaire et 240 000 environ 1 % du quota sur cinq heures. Multipliez ces pourcentages par `1 + (r - 20) / 100` pour le réglage de raisonnement `r`. Passer de 20 à 12 réduit la consommation estimée de 8 %. Le tarif d’entrée reste fixe et exclut les réponses. Le rapport suppose 602 jetons de sortie par tour et par agent.

**Retard.** Aucun quota ne se libère pendant la simulation. À la minute `t`, le compteur indique la demande à `max(0, t - retard)`. Avec neuf agents, la demande dépasse 90 % à la minute 19. Le compteur affiche encore les 25,4 % de la minute 4. La comparaison économique vérifie que le prochain tour de tous les agents tient dans le budget. En cas de pause, le reste du travail attend.

**Résumé.** Le conseiller lit uniquement le résumé. Le travail local commence avec 10 000 jetons au maximum et ajoute 55 % de la croissance habituelle, dans la limite de 22 000 jetons supplémentaires. La conversation reprend tous les 60 tours. Vérifiez que trois agents locaux au maximum suffisent pour la même tâche.

## Pour aller plus loin

- [Comment les relectures et les tâches en parallèle épuisent un quota](../prompts/agent-failure-modes.md)
- [Choisir entre les modèles locaux et le cloud](../local-ai/local-vs-cloud-routing.md)
- [ProjectState, une méthode pour conserver les décisions dans des fichiers texte](../workflows/projectstate.md)
