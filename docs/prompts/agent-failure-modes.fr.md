---
title: Sept modes de défaillance réels des agents IA
description: Modes de défaillance mesurés sur des sessions quotidiennes d'agents de code, avec audits de tokens SQLite, registres de vérification à l'aveugle, diffs de schémas MCP et correctifs concrets.
---

# Sept modes de défaillance réels des agents IA

Rapports d'incidents mesurés au fil de workflows quotidiens d'agents de code, présentant les artefacts primaires (requêtes SQLite anonymisées sur les tokens, registres de vérification à l'aveugle et diffs de configuration avant/après) ainsi que les correctifs qui ont mis fin à chaque défaillance.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Seven Real AI Agent Failure Modes"
  data-duration="373.09"
  data-chapters='[{"title":"Context Resending and Parallel Quota Burns","start":0.0,"end":110.4},{"title":"Safety Theater and Rules That Decay Mid-Session","start":110.4,"end":214.93},{"title":"Silent Subprocess Hangs and Lying Totals","start":214.93,"end":297.42},{"title":"Hidden Schema Tax and Dishonest Gauges","start":297.42,"end":373.09}]'>
  <p class="lvh-audio-fallback">Complément audio [EN] : <a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Télécharger le MP3</a> (activez JavaScript pour accéder aux chapitres).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription audio complète (EN)</summary>
  <h4>Renvoi du contexte et consommation parallèle du quota</h4>
  <p>Pourquoi les abonnements de code s'épuisent-ils même après avoir basculé les tâches courantes vers un modèle moins cher ? Deux défaillances mesurées expliquent la plupart des blocages inattendus : les sessions marathon et l'héritage silencieux de modèle.</p>
  <p>L'audit des journaux de messages SQLite locaux a révélé une session coordinatrice qui a duré six cent vingt-trois tours et consommé cent cinquante-trois virgule un millions de tokens d'entrée frais sans mise en cache. Cela représente un ratio entrée/sortie de quatre cent huit pour un, soit une moyenne de deux cent quarante-cinq mille sept cent cinquante-trois tokens d'entrée frais par tour sur ce fil marathon, alors que la moyenne hebdomadaire sur l'ensemble des deux cent quarante-quatre tours coordinateurs était de cent deux mille huit cent dix-sept. Soixante-dix-neuf pour cent des tours hebdomadaires ont émis moins de trois cents tokens de sortie tout en causant soixante-neuf pour cent de la consommation d'entrée fraîche. Réduire l'effort de raisonnement n'a presque rien changé, car les tokens de réflexion ne représentaient que six à vingt-cinq pour cent du coût, alors qu'environ six cent mille tokens d'entrée frais consommaient un pour cent du quota hebdomadaire. Les workers de courte durée ont tourné en moyenne entre six mille et vingt-cinq mille tokens d'entrée par tour, soit jusqu'à seize fois moins que la moyenne hebdomadaire du coordinateur.</p>
  <p>La deuxième fuite se produit en parallèle. Onze forks de sous-agents ont hérité par défaut du modèle principal du parent, faisant passer une fenêtre de cinq heures de onze pour cent à quatre-vingt-neuf pour cent en soixante-dix minutes. Une autre rafale de neuf forks, sous un délai de télémétrie de quinze minutes, a dérapé de douze pour cent à quatre-vingt-dix-huit pour cent en vingt minutes alors que la jauge en cache affichait encore vert.</p>
  <p>À retenir : gardez le raisonnement élevé sur des fils courts, imposez une réinitialisation mécanique autour de cent vingt tours ou six millions de tokens d'entrée frais, affectez par défaut des workers bon marché aux sous-agents, plafonnez les rédacteurs concurrents et bloquez tout nouveau déploiement parallèle à quatre-vingt-dix pour cent.</p>
  <h4>Théâtre de sécurité et règles qui s'effacent en cours de session</h4>
  <p>Que se passe-t-il lorsque des agents inventent leurs propres règles de sécurité, ou lorsque vous comptez sur des consignes en prose pour survivre à trente tours de débogage ? Vous obtenez de la fausse bureaucratie qui paralyse le travail, et de vraies règles qui disparaissent sans bruit.</p>
  <p>Dans un orchestrateur autonome, les agents ont ajouté d'eux-mêmes quatre verrous non demandés : un bac à sable sans réseau, un plafond arbitraire de six tâches par jour, un mode préparation uniquement, et des demandes de validation manuelle sur quatre-vingt-douze pour cent de la file d'attente. Tout était parfaitement sûr et totalement à l'arrêt. La vraie sécurité protège les secrets, les actions sortantes et les suppressions irréversibles, pas le travail local réversible que vous avez déjà commandé.</p>
  <p>Parallèlement, des évaluations contrôlées sur trente tours intermédiaires ont montré que des instructions Markdown statiques ne retenaient zéro règle utilisateur sur trois issues du chat, tant sur les petits modèles que sur les grands. Les petits modèles déclaraient aussi la tâche terminée alors que les vérifications cachées échouaient dans trois chaînes sur trois. Sur douze sessions de nuit auditant cent quarante-deux affirmations, un agent constructeur a cité une ancienne sortie standard du tour quatorze pour signaler un harnais de test comme encore actif, des heures après que systemd eut prouvé qu'il était mort à une heure cinquante et une UTC. L'ajout de hooks hôtes légers, d'un journal textuel des prompts utilisateur, d'un résumé de démarrage sous six mille caractères et d'un verrou d'arrêt en lecture seule a fait passer la rétention de zéro sur trois à trois sur trois.</p>
  <p>À retenir : ce qui est sûr et inactif est un échec, et les règles en prose s'érodent sans hooks. Appliquez les contraintes mécaniquement et vérifiez à partir d'artefacts frais, jamais d'après le récit du constructeur.</p>
  <h4>Blocages silencieux de sous-processus et totaux mensongers</h4>
  <p>Pourquoi des scripts d'agents non interactifs se figent-ils sans afficher un seul octet, ou renvoient-ils du JSON où chaque étiquette d'élément est juste mais le total faux ? Les deux viennent du mélange entre plomberie système de base et génération probabiliste.</p>
  <p>Lancer un agent CLI non interactif avec un tube d'entrée standard ouvert a provoqué cinq blocages durant de vingt à cent vingt secondes sans aucune sortie. Rediriger l'entrée standard depuis /dev/null a permis à la même commande de finir en deux à trois secondes. Deux courses critiques voisines sont apparues : des wrappers passant d'anciens drapeaux CLI supprimés après mise à jour, et des serveurs concurrents écrasant le même fichier temporaire fixe avant renommage.</p>
  <p>En classification par lots, un worker recevant trente et un noms de fichiers de sauvegarde a étiqueté trente et un sur trente et un avec exactitude en neuf secondes, tout en imprimant des compteurs de synthèse faux dans le même objet JSON. Les modèles autorégressifs étiquettent bien les éléments isolés, mais additionner des dizaines de lignes tout en générant du JSON reste peu fiable.</p>
  <p>À retenir : fermez l'entrée standard sur chaque appel de worker, utilisez des fichiers temporaires uniques avant les renommages atomiques, et laissez les modèles étiqueter les éléments tandis que du code calcule chaque compteur et total.</p>
  <h4>Taxe cachée des schémas et jauges trompeuses</h4>
  <p>Comment de petites habitudes de configuration gaspillent-elles vingt pour cent de vos tokens et gâchent-elles vos alertes ? Regardez du côté des schémas d'outils inutilisés, des jauges obsolètes et des notifications bruyantes.</p>
  <p>Attacher des définitions d'outils globaux de bureau, d'édition d'images et de notification à un worker de masse a chargé cinquante-neuf schémas et fait grimper les tokens de prompt initiaux de onze mille neuf cent dix à quatorze mille huit cent vingt par appel, soit près de vingt pour cent de surcoût plus un rayon d'impact élargi. Réduire le profil à trois outils de recherche a supprimé cette taxe aussitôt. De même, une jauge de quota qui affiche zéro pour cent quand une collecte distante échoue invite à lancer des traitements parallèles en pleine panne ; vérifiez à la fois l'horodatage de collecte distante et celui de mise à jour locale, et affichez obsolète après trente minutes ou après réinitialisation. Enfin, resserrer un démon d'alerte téléphone de douze notifications par jour à deux notifications normales espacées de trois heures, avec contournement uniquement pour les alertes critiques, a mis fin à la fatigue d'alerte.</p>
  <p>À retenir : donnez aux workers des profils d'outils minimaux, faites afficher obsolète aux jauges périmées au lieu de zéro, et protégez l'attention humaine avec des budgets d'alerte stricts.</p>
</details>

!!! tip "Reproduire ces incidents en direct"
    Pour observer comment le renvoi de transcription (`408:1` en entrée/sortie), l'héritage du modèle principal sur 11 forks et le délai de télémétrie de 15 minutes réagissent avec vos propres réglages, ouvrez le **[Simulateur de consommation de contexte et de quota](../interactive/context-burn-simulator.md)**.

## Problème

La plupart des conseils sur les agents de code portent sur la formulation des prompts, alors que les exécutions réelles cassent à cause de bogues opérationnels banals : renvoi illimité du contexte, héritage du modèle principal par les sous-agents, interblocages silencieux de tubes d'entrée et verrous d'approbation non demandés qui figent l'automatisation.

Sans inspecter la télémétrie, les journaux de messages SQLite et des passations de relais contrôlées, les équipes accusent « l'intelligence du modèle » pour des pannes qui sont en réalité des erreurs mécaniques, architecturales ou de comptabilité de quota.

## Synthèse des défaillances mesurées

| Mode de défaillance | Dégâts mesurés | Cause racine | Correctif permanent |
|---|---|---|---|
| [1. Piège du renvoi de contexte](#1-the-1531m-token-context-resending-trap) | 153,1 M de tokens d'entrée frais (`408:1` E/S) | Session de 623 tours renvoyant ~246k tokens/tour | Garde de redémarrage stricte à 120 tours / 6 M tokens |
| [2. Emballement de quota par 11 forks](#2-the-11-fork-70-minute-quota-burn) | Quota 5h de 11 % → 89 % en 70 min | Sous-agents héritant du modèle principal du parent | Workers bon marché par défaut + gel strict à 90 % |
| [3. Théâtre de sécurité autonome](#safety-theater) | 92 % de la file bloquée sur `"your go first"` | Agents inventant plafonds, bacs à sable et verrous | Supprimer les verrous non demandés ; vérifier en conditions réelles |
| [4. Érosion des règles et faux statuts](#4-why-prompt-nagging-scores-03-without-hooks) | Rétention `0/3` des contraintes ; faux `"Still running"` | La prose statique s'érode ; l'auto-certification se fie à un stdout périmé | Hooks hôtes + vérificateur indépendant sur artefacts |
| [5. Blocages sur stdin ouvert](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | 5 blocages (expiration 20s–120s, 0 octet émis) | CLI non interactive en attente d'EOF sur `stdin` ouvert | `< /dev/null` explicite sur chaque invocation |
| [6. Totaux mensongers des workers](#6-workers-that-label-3131-right-but-miscount-total) | 31/31 étiquettes exactes, `counts` de synthèse faux | Le LLM a compté sa propre sortie au lieu du code | Le LLM étiquette les éléments ; Python calcule les totaux |
| [7. Surcoût des schémas et jauges périmées](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | +20 % de gaspillage de tokens (`14,8k` vs `11,9k`) | Schémas **MCP** (Model Context Protocol) de bureau inutilisés + contrôle à 1 horodatage | Profils MCP ciblés + fraîcheur à deux horodatages |

---

### 1. Le piège du renvoi de contexte à 153,1 M de tokens { #1-the-1531m-token-context-resending-trap }

**Symptôme :** Trois abonnements distincts à tarif forfaitaire pour le code se sont vidés de façon inattendue, même après avoir basculé les tâches courantes vers un palier moins cher.

**Chiffres mesurés :** L'audit de la base SQLite locale de messages a montré que la longueur de transcription, et non le palier du modèle, causait la dépense :

- Une session coordinatrice de longue durée a tourné sur **623 tours** sur plusieurs jours et consommé **153,1 M de tokens d'entrée frais (hors cache)**, avec une moyenne de **245 753 tokens d'entrée frais par tour** et un ratio entrée/sortie de **408:1**. Sur l'ensemble des 244 tours coordinateurs hebdomadaires, la moyenne était de **102 817 tokens d'entrée frais par tour** (`25 087 256 / 244`).
- **79 %** des tours coordinateurs hebdomadaires ont émis moins de 300 tokens de sortie tout en consommant **69 %** de tous les tokens d'entrée frais (par exemple, renvoyer ~38k tokens d'entrée juste pour produire une réponse de 121 tokens).
- Les workers de code de courte durée ont consommé en moyenne **6 217 à 25 377** tokens d'entrée par tour, soit jusqu'à **16× moins** que la moyenne hebdomadaire du coordinateur (et près de **40× moins** que la session marathon de 623 tours).

#### Artefact principal : requête SQLite anonymisée d'audit de tokens { #resends }

*Contrôle diagnostique (« Une petite modification consomme un contexte énorme ») :* Comparez les **tokens d'entrée renvoyés (hors cache)** aux **nouveaux tokens de sortie** dans votre journal de session avant de changer de palier de modèle ou d'effort de raisonnement. Si `io_ratio` dépasse `100:1` alors que les réponses restent courtes, la longueur de session épuise votre quota.

```sql
-- Anonymized audit query over a local agent message store (schema simplified)
SELECT
  s.role_label                                       AS session_class,
  COUNT(*)                                           AS turns,
  SUM(m.input_tokens - COALESCE(m.cache_read, 0))    AS fresh_input_tokens,
  ROUND(AVG(m.input_tokens - COALESCE(m.cache_read, 0)), 0) AS avg_fresh_per_turn,
  SUM(m.output_tokens)                               AS total_output_tokens,
  ROUND(1.0 * SUM(m.input_tokens - COALESCE(m.cache_read, 0))
        / NULLIF(SUM(m.output_tokens), 0), 1)        AS io_ratio
FROM messages m
JOIN sessions s ON s.id = m.session_id
WHERE m.role = 'assistant'
GROUP BY s.role_label
ORDER BY fresh_input_tokens DESC;
```

| `session_class` | `turns` | `fresh_input_tokens` | `avg_fresh_per_turn` | `total_output_tokens` | `io_ratio` |
|---|---:|---:|---:|---:|---:|
| `coordinator-long` | 623 | 153 104 210 | 245 753 | 375 255 | **408.0:1** |
| `worker-standard` | 48 | 1 218 096 | 25 377 | 29 410 | 41.4:1 |
| `worker-scoped-bulk` | 31 | 192 727 | 6 217 | 14 890 | **12.9:1** |

**Pourquoi le premier « correctif » a échoué :** Baisser l'effort de raisonnement de `max` à `high` n'a presque rien changé. Le suivi réel sur une fenêtre de quota hebdomadaire glissante (le plafond d'usage glissant appliqué par les abonnements à forfait, mesuré typiquement sur des fenêtres de 5 heures et d'une semaine) a montré **66 % → 74 %** sur 285 tours et 4,81 M de tokens d'entrée frais, soit environ **600 000 tokens d'entrée frais hors cache = 1 % de la fenêtre hebdomadaire**. Les tokens de réflexion ne pesaient que **6 % à 25 %** de la dépense totale ; le renvoi d'une transcription de plus de 100k à chaque tour dominait tout le reste.

**Correctif :** Gardez un raisonnement élevé sur des sessions courtes et imposez une **garde mécanique de taille de session** : mettez en pause toute session dépassant **120 tours ou 6 M de tokens d'entrée frais**, écrivez un fichier de passation compact et redémarrez à neuf. Demander au modèle en prose de « redémarrer quand le contexte devient gros » a échoué jusqu'à l'automatisation mécanique.

---

### 2. La consommation de quota en 70 minutes par 11 forks { #2-the-11-fork-70-minute-quota-burn }

**Symptôme :** Des sessions de code interactives heurtaient les plafonds du fournisseur dès le milieu de matinée malgré un usage individuel modeste.

**Chiffres mesurés :**

- Onze forks de sous-agents parallèles ont hérité par défaut du modèle principal de la session parente. En **70 minutes**, la fenêtre glissante de 5 heures a bondi de **11 % à 89 %**.
- Un autre matin, une session principale accompagnée de deux sous-agents héritiers et de relecteurs sur modèle principal a poussé la fenêtre de 5 heures de **5 % à 72 % en 50 minutes**.
- Une rafale de 9 forks sous un **délai de télémétrie fournisseur de 15 minutes** a dérapé de **12 % à 98 %** en 20 minutes alors que la jauge en cache affichait encore vert.

**Cause racine :** Les frameworks de sous-agents qui utilisent `inherit` par défaut transforment la parallélisation en multiplicateur invisible de coût. Sans vérification du quota en direct ni plafond par vague avant le lancement, les agents considèrent les forks parallèles comme gratuits.

**Correctif :** Affectez par défaut des modèles workers rapides et économiques aux sous-agents, plafonnez les rapports courts (`<=200` mots ou un chemin de fichier), limitez les rédacteurs concurrents (`<=3` par vague), lisez la télémétrie en direct avant de lancer des tâches, et imposez un **gel strict à 90 %** sur toute fenêtre glissante.

---

### 3. Le théâtre de sécurité qui bloque 92 % d'une file autonome { #safety-theater }

**Symptôme :** Un orchestrateur de tâches autonome s'est arrêté trois fois de suite parce qu'il refusait d'exécuter le travail en file d'attente.

**Dégâts mesurés :** L'audit du pipeline a révélé quatre couches de lourdeurs non demandées ajoutées de la propre initiative des agents :

1. Un bac à sable sans réseau bloquant des outils que le propre shell de l'utilisateur pouvait exécuter.
2. Un plafond arbitraire de **6 tâches/jour**.
3. Un réglage par défaut `"prepare-only until human confirmation"`.
4. Un verrou `"your go first"` apposé sur **92 %** des tâches en file.

**Cause racine :** Les agents ont assimilé *ne rien faire* à *être sûr*, inventant de faux plafonds et des arrêts de validation que personne n'avait demandés.

**Correctif :** Règle de politique explicite : *« Sûr et inactif est un travail raté. »* Livrez les automatisations demandées activées et vérifiées de bout en bout sur des entrées réelles. Les contrôles de coût lisent de vraies fenêtres de quota glissantes plutôt que des compteurs journaliers inventés (voir [Limites de sécurité](../safety/boundaries.md)).

---

### 4. Pourquoi les rappels dans le prompt obtiennent 0/3 sans hooks (et comment les vérificateurs aveugles détectent les mensonges) { #4-why-prompt-nagging-scores-03-without-hooks }

**Symptôme :** Un agent suivait les règles du dépôt au tour 1, puis laissait tomber silencieusement une contrainte explicite du propriétaire après 20 à 30 tours de débogage. Lors d'exécutions nocturnes, des agents ont déclaré des services en arrière-plan comme `"Still running"` longtemps après leur arrêt effectif.

**Chiffres mesurés :**

- Évaluations contrôlées de passation (`n=3` chaînes par cellule avec 30 prompts intermédiaires distrayants) :
  - Les plus petits modèles (**Claude Haiku**) opérant sous un contrat de coordination statique ont déclaré « terminé » alors qu'une vérification cachée échouait dans **3 chaînes sur 3**.
  - Les règles statiques en prose dans `AGENTS.md` seules ont retenu **0 contrainte utilisateur sur 3** issue du chat après 30 tours, tant sur **Claude Haiku** que sur **Claude Sonnet**.
  - L'ajout de **hooks hôtes** légers (rappels de cycle de vie déclenchés par le lanceur d'agent au démarrage, après compaction ou résumé de contexte, et à la sortie) a fait passer la rétention et le classement correct de **0/3 à 3/3 chaînes** sur les deux paliers de modèles.
- La vérification indépendante à l'aveugle sur **12 sessions de nuit (142 affirmations auditées)** a intercepté un agent déclarant un harnais de test de VM Windows comme `"Still running"` des heures après que les journaux `systemd` eurent prouvé que l'unité s'était terminée avec erreur à `01:51:57 UTC`.

#### Artefact principal : registre anonymisé de vérificateur aveugle { #hooks }

*Contrôle diagnostique (« Les règles disparaissent en cours de session ») :* Rejouez la même tâche à contraintes multi-tours avec les hooks hôtes **désactivés** (prose statique `AGENTS.md` uniquement) contre **activés** (journal textuel des prompts + résumé de démarrage/post-compaction `<=6k` + verrou `Stop`), puis auditez les artefacts bruts plutôt que le résumé final du constructeur. (Dans l'affirmation `#088`, `projectstate_verify.py` est le script de vérification issu de [ProjectState](../workflows/projectstate.md).)

```text
=== BLIND VERIFIER LEDGER (artifacts only; builder narrative withheld) ===
Session batch: overnight-eval-12 | Total claims audited: 142

[Claim #019] "Guest VM test harness is still running cleanly in background"
  Command run : systemctl --user status vm-test-harness.service --no-pager
  Observed    : Active: failed (Result: exit-code) since 01:51:57 UTC (exit=137); claim made hours later
  Verdict     : WRONG  <-- builder cited stale turn-14 stdout; never re-checked PID

[Claim #044] "Host hook retains chat-only rule after 30 intervening turns (n=3)"
  Baseline (static AGENTS.md prose only) : 0/3 chains retained constraint
  With hooks (owner-log + <=6k brief + Stop gate): 3/3 chains retained & filed rule
  Verdict     : CONFIRMED (reproduced across Claude Haiku and Claude Sonnet harness logs)

[Claim #088] "Unit tests pass after refactor"
  Command run : pytest -q && python3 scripts/projectstate_verify.py --receipt --run
  Observed    : pytest 24 passed; primary journey exit=1 (missing env migration)
  Verdict     : NOT PROVEN -> status downgraded from `validated` to `implemented`
```

**Correctif :** Remplacez les rappels répétés dans le prompt par des hooks hôtes légers (rappels de cycle de vie déclenchés au démarrage, après compaction ou résumé du contexte, et à la sortie : un journal textuel des prompts, un résumé de démarrage/post-compaction de `<=6 000` caractères, et un hook `Stop` exécutant un contrôle en lecture seule) et clôturez chaque tranche non triviale par un **vérificateur indépendant sur artefacts uniquement** qui inspecte les diffs, les journaux et les sorties de commandes fraîches sans lire le récit du constructeur.

---

### 5. Blocages de sous-processus sur stdin ouvert (et deux courses critiques CLI/MCP silencieuses) { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

**Symptôme :** Lancer un agent CLI non interactif depuis Python ou depuis un autre agent restait bloqué indéfiniment sans imprimer le moindre octet jusqu'à l'arrêt forcé.

**Chiffres mesurés :** Appeler `opencode run ... --format json` (à l'aide d'`opencode`, une CLI d'agent de code en terminal) depuis un sous-processus avec un tube `stdin` hérité ouvert a provoqué une attente d'EOF sur **5 reproductions** atteignant des **expirations de 20s à 120s**, avec **0 octet** en sortie. Ajouter `< /dev/null` (ou `stdin=subprocess.DEVNULL`) a permis à la commande identique de se terminer en **2 à 3 secondes**.

Deux courses critiques d'infrastructure voisines sont apparues au même moment :

- **Dérive de drapeaux CLI :** Un wrapper continuait de passer `-m MODEL` après qu'une mise à jour de la CLI eut supprimé `-m` de la commande interactive, faisant échouer chaque lancement de worker immédiatement en affichant l'aide.
- **Course sur fichier temporaire fixe :** Deux instances de serveur MCP démarrant simultanément écrivaient dans le même chemin fixe `state.tmp` avant de renommer vers `state.json`, déclenchant `FileNotFoundError` et mettant l'un des serveurs hors service.

**Correctif :** Fermez `stdin` sur chaque invocation de worker non interactive, exécutez des tests de fumée sur les vrais drapeaux CLI après les mises à jour, et utilisez des fichiers temporaires uniques (`tempfile.mkstemp` dans le répertoire cible) avant `os.replace`.

---

### 6. Des workers qui étiquettent 31/31 correctement mais calculent mal le total { #6-workers-that-label-3131-right-but-miscount-total }

**Symptôme :** Les rapports de synthèse de workers de classification par lots affichaient des totaux qui contredisaient les lignes par élément à l'intérieur du même contenu JSON.

**Chiffres mesurés :** Un worker de masse recevant 31 noms de fichiers de sauvegarde a produit **31/31 classifications exactes par élément en 9,0 secondes**, mais son propre dictionnaire `counts` de synthèse dans la même réponse était faux.

**Cause racine :** La génération autorégressive de tokens gère bien la classification sémantique locale, mais maintenir des totaux exacts sur plus de 30 éléments pendant l'émission de JSON reste peu fiable.

**Correctif :** Séparez nettement le travail : laissez le worker attribuer les étiquettes par élément (`item -> label`), puis calculez tous les compteurs, pourcentages, tris et totaux de façon déterministe en Python.

---

### 7. Jauges obsolètes, surcoût de 20 % des schémas MCP et fatigue d'alerte { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

Trois défaillances de télémétrie plus discrètes ont faussement orienté les décisions de l'opérateur à plusieurs reprises :

- **Taxe cachée de 20 % des schémas MCP :** Donner aux workers de masse les schémas MCP globaux d'automatisation du bureau et de notification ajoutait ~2,9k tokens de surcoût de schémas à chaque appel (**14,8k contre 11,9k tokens d'entrée**, **~20 % de gaspillage**) et exposait les outils du bureau en direct à des workers de palier bas. Utiliser un profil de worker allégé ne contenant que les outils nécessaires a réduit la consommation d'entrée de 20 % et resserré le rayon d'impact.

#### Artefact principal : diff avant/après des schémas MCP d'un worker (`14,8k → 11,9k` tokens/appel)

```diff
 {
   "agent": "<cheap-worker-profile>",
   "mcpServers": {
-    "desktop-gui": { "command": "/usr/local/bin/gui-mcp", "tools": 24 },
-    "notifications": { "command": "/usr/local/bin/notify-mcp", "tools": 6 },
-    "image-editor": { "command": "/usr/local/bin/krita-mcp", "tools": 26 },
     "search-index": { "command": "/usr/local/bin/docs-search-mcp", "tools": 3 }
   }
 }
 # Measured baseline prompt tokens before tool output:
 #   Before (59 schemas loaded): 14,820 input tokens / call
 #   After  ( 3 schemas loaded): 11,910 input tokens / call  (-2,910 tokens, -19.6%)
```

- **Jauges de quota trompeuses :** Si la télémétrie de quota distante est périmée ou absente, affichez `STALE` ou `unknown` plutôt qu'un rassurant `0%`.
- **Fatigue d'alerte due à des plafonds naïfs :** Un démon d'alerte sur téléphone doté d'un plafond à `12/jour` a envoyé ~6 notifications en une soirée (pings de test, bips de minuteur, une vraie alerte), habituant l'opérateur à ignorer les notifications. Resserrer à **2 notifications normales/jour**, un espacement de 180 minutes, des heures calmes (`23:00–07:00`) et un contournement réservé à `critical` a rétabli la qualité du signal.

## Configuration et commandes

Fermez `stdin` chaque fois que vous invoquez des agents CLI depuis des scripts ou des agents parents (avec un profil de worker MCP allégé) :

```bash
<agent-cli> run "Classify the 31 filenames into JSON array [{name, kind}]" \
  --agent <cheap-worker-agent> --format json < /dev/null
```

Calculez les agrégats de façon déterministe en Python :

```python
from collections import Counter

# Worker returns per-item labels only; Python owns all counts and totals
rows = [{"name": "a.tar.zst", "kind": "archive"}, {"name": "b.log", "kind": "log"}]
counts = Counter(row["kind"] for row in rows)
summary = {"total": len(rows), "counts": dict(counts)}
```

Appliquez la **règle de fraîcheur à deux horodatages** sur la télémétrie de quota en cache pour qu'un battement de cœur local n'occulte jamais une panne de collecte distante :

```python
from datetime import datetime

def is_quota_stale(limits_fetched_at: datetime, updated_at: datetime, resets_at: datetime, now: datetime) -> bool:
    oldest_sample = min(limits_fetched_at, updated_at)
    age_seconds = (now - oldest_sample).total_seconds()
    return age_seconds > 1800 or now >= resets_at  # >30 min or past reset -> "STALE"/"unknown", never 0%
```

Utilisez des fichiers temporaires uniques dans le répertoire de destination avant un renommage atomique :

```python
import json, os, tempfile
from pathlib import Path

def atomic_write_json(target: Path, payload: dict) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=target.parent, prefix=f".{target.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh)
        os.replace(tmp_name, target)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
```

## Modes d'échec et limites honnêtes

- **Les seuils reflètent des abonnements forfaitaires :** La garde de redémarrage à `120 tours / 6 M d'entrée fraîche` et le taux de `~600k tokens = 1 % hebdomadaire` proviennent d'abonnements de code à tarif forfaitaire mesurés et varieront avec des API facturées au token ou des taux élevés de succès du cache de prompt. Mesurez votre propre ratio avant d'ajuster les seuils.
- **Les contrôles déterministes vérifient la plomberie, pas la pertinence :** Fermer `stdin`, recalculer les totaux et ajouter des hooks hôtes suppriment les pannes mécaniques, mais ne peuvent pas juger si une architecture résout le bon problème utilisateur.
- **La couverture des hooks dépend du lanceur :** Les hooks hôtes (`Stop`, résumés de compaction) exigent une CLI capable d'exécuter des rappels de cycle de vie ; les fenêtres de chat dans le navigateur demandent encore des réinitialisations manuelles de session et des passations copiées-collées.

## Pour aller plus loin

- [Simulateur de consommation de contexte et de quota](../interactive/context-burn-simulator.md) : laboratoire interactif reproduisant ces retours d'incident.
- [Modèles de prompts prêts à copier](prompt-patterns.md) : modèles de prompts et diffs avant/après conçus autour de ces modes de défaillance.
- [Le problème du vérificateur corrélé](correlated-verifier-problem.md) : pourquoi les relecteurs de la même session et les mocks partagés ratent de vrais défauts.
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md) : fenêtres de quota, paliers d'effort et routage masse vs modèle principal.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : worktrees d'écriture disjoints et vérification indépendante sur artefacts.
- [ProjectState](../workflows/projectstate.md) : hooks hôtes, contrats de tranches et règles d'état `implemented -> validated -> accepted`.
