---
title: "Vos tests repèrent-ils une commande manquante ?"
description: "Repérez une commande manquante grâce aux tests par mutation tout en acceptant les deux usages valides des guillemets."
---

# Vos tests repèrent-ils une commande manquante ? { #laboratoire-interactif-vos-tests-attraperaient-ils-ceci }

L’export doit garder **toutes les commandes dans l’ordre**. Avec une seule commande, impossible de voir que le programme ne garde que la dernière par client. Quelles données révéleraient cette erreur ?

Pour tester par mutation, on introduit une erreur par copie du programme. Le score compte les erreurs détectées par les contrôles qui acceptent les deux usages valides des guillemets.

[Essayez les tests](#mt-app). Passez de **Trois contrôles (3/8)** à **Test de base seul (0/8)**, puis cochez le contrôle **n° 7**.

Un navigateur avec JavaScript suffit, sans compte ni installation. La matrice, le détail des erreurs et les exports restent en partie en anglais.

??? info "Test de base et règles de validité du fichier CSV"
    Le code généré exporte des valeurs séparées par des virgules (CSV). Le test de base compte les lignes, mais reçoit uniquement `1,ok`. Avec `(7,a), (7,b)`, le comptage détecterait la ligne manquante dans la version M7. Le contrôle n° 7 vérifie aussi que les deux valeurs restent dans le bon ordre.

    Le score indique combien des huit erreurs introduites dans un export de valeurs séparées par des virgules (CSV) vos tests détectent. Chaque version défectueuse est un *mutant*. Un test valide qui détecte l’erreur élimine le mutant. Sinon, le mutant survit.

    **Contrat de l'exportateur :** UTF-8, séparateur virgule, en-tête `id,value`, fins de ligne CRLF (`\r\n`), préservation stricte des chaînes (y compris les formes Unicode décomposées **NFD** telles que `e` + accent combinant `\u0301` pour `é`) et identifiants dupliqués autorisés dans l'ordre d'entrée.

    - **Référence A** met des guillemets de façon minimale (uniquement pour les champs contenant `,`, `"`, `\r` ou `\n`, en doublant les `"` internes).
    - **Référence B** entoure chaque champ de guillemets sans exception (en doublant aussi les `"` internes).

    Chaque assertion s'exécute d'abord sur **les deux références valides**. Toute vérification qui rejette soit la Référence A soit la Référence B est signalée comme un **faux positif fragile** et exclue de votre score de mutation.

<div class="mt-wrap" id="mt-app" role="region" aria-label="Laboratoire de tests par mutation : Vos tests attraperaient-ils ceci ?">

  <p class="mt-lesson" id="mt-restore" hidden></p>
  <div class="mt-presets-bar" role="group" aria-label="Préréglages de suites de tests">
    <span class="mt-eyebrow">Choisissez vos tests</span>
    <button type="button" class="mt-preset-btn" data-preset="naive" aria-pressed="false">Test de base seul (0/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="partial" aria-pressed="true">Trois contrôles (3/8)</button>
    <button type="button" class="mt-preset-btn" data-preset="brittle" aria-pressed="false">Comparer chaque octet</button>
    <button type="button" class="mt-preset-btn" data-preset="full" aria-pressed="false">Les huit contrôles (8/8)</button>
    <button type="button" class="mt-pred-switch" id="mt-pred-toggle" role="switch" aria-checked="false">
      <span class="mt-pred-dot" aria-hidden="true"></span>
      <span>Mode prédiction</span>
    </button>
    <p class="mt-preset-caption" id="mt-preset-caption" aria-live="polite"></p>
    <button type="button" class="mt-jump" id="mt-to-duplicate" hidden>Aller au contrôle n° 7</button>
  </div>

  <div class="mt-pred-panel" id="mt-pred-panel" hidden>
    <div class="mt-practice" role="group" aria-labelledby="mt-practice-title">
      <strong id="mt-practice-title" class="li-heading">Exercice sur M2</strong>
      <p class="mt-lesson">Avant de lancer les huit contrôles, écrivez un champ qui révèle M2. M2 ne double que le premier guillemet droit. Saisissez la valeur telle que vous voulez la lire, sans mise en forme CSV.</p>
      <p class="mt-lesson" id="mt-practice-rule">Ce champ teste M2 séparément. Vos prévisions et le score des tests restent inchangés. Cochez le contrôle n° 2 pour tester les guillemets dans la suite.</p>
      <label class="mt-lesson" for="mt-quote-field">Votre champ fictif pour M2</label>
      <input id="mt-quote-field" type="text" autocomplete="off" spellcheck="false" aria-describedby="mt-practice-rule mt-quote-result">
      <p class="mt-lesson" id="mt-quote-result" aria-live="polite"></p>
    </div>

    <span class="mt-pred-title">Sélectionnez les erreurs qui devraient échapper à vos contrôles. Lancez les tests pour comparer.</span>
    <p class="mt-lesson">Commencez par les trois contrôles. Un saut de ligne peut-il perdre un de ses deux caractères ? Après le test, examinez une erreur de prévision dans la matrice.</p>
    <div class="mt-pred-grid" id="mt-pred-grid"></div>
    <div class="mt-pred-head">
      <button type="button" class="mt-pred-run-btn" id="mt-pred-run">Vérifier mes prévisions</button>
      <div class="mt-pred-score" id="mt-pred-score" aria-live="polite"></div>
    </div>
  </div>

  <strong class="li-heading">Résultats des tests</strong>
  <p class="mt-lesson">Chaque erreur compte une fois si un contrôle coché la détecte et accepte les deux versions valides. Les prévisions et l’exercice ne comptent pas.</p>

  <div class="mt-kpis" aria-live="polite">
    <div class="mt-kpi" id="mt-kpi-kills" data-tone="warn">
      <span class="mt-kpi-label">Erreurs détectées</span>
      <span class="mt-kpi-val" id="mt-kpi-kills-val">—</span>
      <span class="mt-kpi-sub" id="mt-kpi-kills-sub">Assertions sémantiques valides uniquement</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-surv" data-tone="danger">
      <span class="mt-kpi-label">Erreurs manquées</span>
      <span class="mt-kpi-val" id="mt-kpi-surv-val">—</span>
      <span class="mt-kpi-sub" id="mt-kpi-surv-sub">Défauts passant l'IC sans alerte</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-fp" data-tone="good">
      <span class="mt-kpi-label">Faux positifs</span>
      <span class="mt-kpi-val" id="mt-kpi-fp-val">0</span>
      <span class="mt-kpi-sub" id="mt-kpi-fp-sub">Assertions exclues rejetant Réf A/B</span>
    </div>
    <div class="mt-kpi" id="mt-kpi-ref" data-tone="good">
      <span class="mt-kpi-label">Références valides</span>
      <span class="mt-kpi-val" id="mt-kpi-ref-val">2 / 2 PASS</span>
      <span class="mt-kpi-sub" id="mt-kpi-ref-sub">Réf A (minimal) &amp; Réf B (tout entre guillemets)</span>
    </div>
  </div>

  <div class="mt-banner" id="mt-banner" data-tone="warn" aria-live="polite">
    <span class="mt-banner-tag">CHARGEMENT</span>
    Activez JavaScript pour exécuter la suite de mutation en direct dans le navigateur, ou consultez la matrice statique des mutants ci-dessous.
  </div>

  <div class="mt-workbench">
    <div class="mt-panel">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Choisissez vos contrôles (1 à 10)</span>
        <span class="mt-panel-sub">Le test de base reste actif</span>
      </div>
      <p class="mt-lesson">Le client 7 passe deux commandes. Le fichier doit contenir <code>7,a</code> puis <code>7,b</code>. Le contrôle n° 7 vérifie les deux lignes et leur ordre. M7 ne garde que la seconde commande.</p>
      <div class="mt-assert-list" id="mt-assert-list"></div>
      <output class="li-result" id="mt-check-total"></output>
      <button type="button" class="mt-jump" id="mt-back-to-run" hidden>Revenir aux prévisions</button>

      <div class="mt-custom-wrap" id="mt-custom-wrap" hidden>
        <div class="mt-custom-head">
          <label for="mt-custom-csv">#9 Fichier CSV local · même nombre de colonnes par ligne</label>
          <label class="mt-file-label">
            Charger un .csv local
            <input type="file" accept=".csv,text/csv" class="mt-file-input" id="mt-custom-file">
          </label>
        </div>
        <p class="mt-lesson">Utilisez des données fictives. Le lien partage les contrôles et la ligne sélectionnée. Les rapports contiennent les résultats. Votre texte et le nom du fichier restent ici. Si vous modifiez ou chargez des données, le lien omet le contrôle n° 9 et le score peut changer. Chargez les lignes fictives pour partager un exemple reproductible.</p>
        <button type="button" class="mt-preset-btn" id="mt-example">Charger les lignes fictives</button>
        <textarea class="mt-custom-area" autocomplete="off" id="mt-custom-csv" spellcheck="false" aria-label="Entrée CSV rectangulaire personnalisée"></textarea>
        <p class="mt-lesson" id="mt-custom-result" aria-live="polite"></p>
        <p class="mt-custom-err" id="mt-custom-err" hidden aria-live="polite"></p>
      </div>
    </div>

    <div class="mt-matrix-card">
      <div class="mt-panel-head">
        <span class="mt-panel-title">Matrice des détections en direct (cliquez sur une ligne ou cellule)</span>
        <span class="mt-panel-sub">Analyseur RFC-4180 strict indépendant</span>
      </div>
      <div class="mt-matrix-nav">
        <button type="button" class="mt-preset-btn" data-matrix-start aria-controls="mt-matrix-svg">← Résultats</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="-1" aria-controls="mt-matrix-svg">← Précédent</button>
        <button type="button" class="mt-preset-btn" data-matrix-shift="1" aria-controls="mt-matrix-svg">Suivant →</button>
      </div>
      <div class="mt-svg-scroll" tabindex="0" role="region" aria-label="Faire défiler les contrôles 1 à 10">
        <svg id="mt-matrix-svg" class="mt-matrix-svg" role="group" aria-label="Matrice de détection des tests par mutation"></svg>
      </div>
      <div class="mt-matrix-legend" aria-hidden="true">
        <span><span class="mt-pill mt-pill--good">OK</span> Référence valide réussie</span>
        <span><span class="mt-pill mt-pill--good">KILL</span> Mutant attrapé par contrôle valide</span>
        <span><span class="mt-pill mt-pill--danger">PASS</span> Mutant survivant au contrôle</span>
        <span><span class="mt-pill mt-pill--warn">EXCL</span> Assertion fragile exclue</span>
        <span><span class="mt-pill mt-pill--danger">FP!</span> Réf A/B valide rejetée</span>
        <span><strong>SMK</strong> = test minimal de base</span>
      </div>
    </div>
  </div>

  <div class="mt-inspector-card" id="mt-inspector" aria-live="polite"></div>

  <p class="mt-lesson" id="mt-privacy" aria-live="polite"></p>
  <div class="li-toolbar" role="toolbar" aria-label="Partage d'expérience et export de preuves" style="margin-top: 1rem;">
    <div class="li-toolbar-group">
      <span class="li-toolbar-label">Partager &amp; Exporter</span>
      <button type="button" class="li-btn li-btn--primary" id="mt-share-btn">Copier le lien partageable</button>
      <button type="button" class="li-btn" id="mt-reset-btn">Réinitialiser</button>
    </div>
    <div class="li-toolbar-group">
      <button type="button" class="li-btn" id="mt-export-md">Copier en Markdown</button>
      <button type="button" class="li-btn" id="mt-export-json">Exporter JSON</button>
      <button type="button" class="li-btn" id="mt-export-csv">Exporter CSV</button>
      <span class="li-status" id="mt-toolbar-status" aria-live="polite"></span>
    </div>
  </div>

</div>

Si vous ajoutez uniquement le contrôle n° 7, **1/8** signifie que vous avez repéré la commande manquante. Les sept autres erreurs passent inaperçues.

<noscript markdown="1">
<div class="admonition info">
<p class="admonition-title">Matrice de référence statique (JavaScript désactivé)</p>
<p>Chaque mutant ci-dessous passe un test naïf d'en-tête <code>id,value</code> et de nombre de lignes tout en échouant sur son assertion sémantique ciblée. L'assertion #10 (octets exacts) rejette la Référence B valide et est exclue comme faux positif fragile.</p>
</div>

| Code | Mutant | Défaut injecté | Assertion sémantique ciblée | Test minimal naïf |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | Fuite de virgule | Omet les guillemets quand seule une virgule déclenche | #1 `a,b` reste dans une seule cellule | Survivant |
| **M2** | Premier échappement | Ne double que le premier `"` au lieu de tous | #2 `a"b"c` survit à l'aller-retour | Survivant |
| **M3** | Pliage de saut de ligne | Normalise `\r\n` imbriqué en `\n` | #3 `a\r\nb` préserve les deux octets | Survivant |
| **M4** | Queue coupée | Omet un champ vide final | #4 `7,` conserve 2 cellules (`"7"`, `""`) | Survivant |
| **M5** | ID numérique | Convertit les chaînes de chiffres en entiers (`"007"` → `"7"`) | #5 `007` reste la chaîne `"007"` | Survivant |
| **M6** | Rognage silencieux | Supprime les espaces périphériques (`" x "` → `"x"`) | #6 ` x ` préserve les deux espaces | Survivant |
| **M7** | Collision de clé | Indexe les lignes par `id`, écrasant les doublons précédents | #7 `(7,a),(7,b)` survivent dans l'ordre | Survivant |
| **M8** | Dérive Unicode | Applique une normalisation NFC au texte décomposé | #8 `e\u0301` reste décomposé | Survivant |
</noscript>


---

## Quand deux fichiers différents sont-ils tous les deux valides ? { #brittleness }

Si les règles imposent de conserver les valeurs et l’ordre des lignes, une comparaison octet par octet peut rejeter un fichier valide. Choisissez **Comparer chaque octet** ou cochez **#10 Octets exacts**. Où le test attend-il des guillemets ?

- **Référence A** écrit `id,value\r\n1,alpha\r\n2,"a,b"\r\n`.
- **Référence B** écrit `"id","value"\r\n"1","alpha"\r\n"2","a,b"\r\n`.

Les deux sorties s'analysent exactement en la même matrice `[["id","value"], ["1","alpha"], ["2","a,b"]]` selon RFC-4180 strict. Pourtant, un test par instantané `Exact bytes` fait échouer immédiatement la Référence B. Dans de vrais dépôts, et particulièrement lorsque des agents IA écrivent à la fois l'implémentation et les tests dans la même session, les instantanés verrouillés aux octets créent deux risques opposés :

1. **Faux positifs sur des refactorisations valides :** Changer de bibliothèque, de règle de guillemets ou d'ordre de clés JSON casse l'intégration continue alors que le comportement est identique.
2. **Angles morts corrélés :** Si le test ne fait que refléter la mise en forme d'un cas nominal choisi par l'auteur, il peut rejeter des variantes conformes tout en laissant passer une corruption silencieuse des données.

Relisez le fichier avec un analyseur indépendant. Vérifiez le nombre de cellules, les chaînes exactes, l’encodage et l’ordre. Testez les deux façons valides de placer les guillemets.

**Les espaces comptent-ils ?** Un programme lit `[1,2]` et `[1, 2]` comme la même liste. Accepteriez-vous le second fichier comme copie exacte d’un original signé ?

??? tip "Vérifiez votre réponse"
    Comparez les valeurs lues pour la liste. Si la signature couvre les octets d’origine, conservez chaque octet, espaces compris. Dans une cellule CSV, un espace peut changer la valeur. Essayez le contrôle n° 6.

---

## Quelles erreurs échappent au test de base ? { #survivors }

Pour repérer une erreur, il faut des données qui la déclenchent et un test qui en vérifie les effets. Les huit versions défectueuses (`M1` à `M8`) passent le contrôle de l’en-tête et du nombre de lignes avec `1,ok`. Choisissez **Test de base seul (0/8)** ou activez le **Mode prédiction**. Ajoutez les contrôles un à un et voyez quelles erreurs pourraient encore toucher les utilisateurs.

- **Perte de données silencieuse (`M4`, `M7`) :** Les champs vides finaux disparaissent et les clés dupliquées écrasent les lignes précédentes sans lever aucune exception.
- **Dérive silencieuse de type ou d'encodage (`M5`, `M6`, `M8`) :** Les zéros initiaux dans les codes postaux ou identifiants (`"007"`), les espaces significatifs (`" x "`) et l'Unicode décomposé (`e\u0301`) mutent sans bruit tant que les assertions ne vérifient pas l'identité stricte des chaînes.
- **Consommateurs en aval corrompus (`M1`, `M2`, `M3`) :** Les virgules sans guillemets décalent les colonnes, les guillemets partiellement échappés cassent les analyseurs stricts et les CRLF écrasés faussent les sommes de contrôle dans les champs multilignes.

En **évaluation pédagogique** comme en **ingénierie assistée par IA**, « tous les tests passent » n'a de sens qu'avec la question associée : ***quels défauts concrets auraient fait passer cette suite au rouge ?*** Compter les mutants survivants transforme une confiance floue en score falsifiable.

## Pour aller plus loin

Le premier test a raté une ligne parce que son exemple contenait un seul identifiant. [Découvrez pourquoi deux contrôles peuvent manquer la même erreur](../prompts/correlated-verifier-problem.md).

- [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) : pourquoi l'auto-vérification corrélée produit de faux verts.
- [Simulateur de consommation de contexte et de quotas](context-burn-simulator.md) : mesurer le coût de vérification et de consultation.
