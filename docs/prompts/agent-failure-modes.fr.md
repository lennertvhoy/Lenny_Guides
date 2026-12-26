---
title: Sept erreurs des agents IA
description: Vérifiez les totaux, la consommation et les comptes rendus d’un assistant de programmation à partir des données, des journaux et des processus en cours.
---

# Sept erreurs des agents IA { #sept-modes-de-defaillance-reels-des-agents-ia }

Comment le total peut-il être juste si tous les sous-totaux sont faux ? Un assistant de programmation peut classer chaque élément correctement et se tromper en comptant. Vérifiez les étiquettes à partir des données d’origine, puis refaites le compte par catégorie.

**Recomptez les factures de la semaine.** Lundi, deux factures sont réglées et une reste ouverte. Vendredi, une autre est réglée. Un résumé indiquant deux réglées et deux ouvertes donne bien quatre au total. Regroupez les lignes vérifiées par état et vous obtenez **trois réglées et une ouverte**. Gardez les étiquettes, vérifiez les identifiants absents ou en double et confiez le comptage au programme.

Un agent a classé correctement les 31 fichiers, puis s’est trompé en faisant les totaux. J’ai conservé ses étiquettes et confié le calcul à quelques lignes de Python. Voici sept incidents que j’ai pu retracer à partir de requêtes, de journaux et de modifications de configuration.

**Dans l’enregistrement en anglais, repérez le processus silencieux.** Une commande planifiée ne produit rien. Relancez-la deux fois en ne changeant que l’entrée standard. Si elle aboutit avec l’entrée fermée mais se bloque avec un tube ouvert et vide, elle attend peut-être la fin des données. [Comparez les cinq essais](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races).

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Sept contrôles quand un assistant rencontre un problème"
  data-duration="152.29"
  data-chapters='[{"title":"Un programme qui reste muet","start":0.0,"end":55.288},{"title":"Des étiquettes justes et des totaux faux","start":55.288,"end":76.182},{"title":"Où est passé le quota ?","start":76.182,"end":105.644},{"title":"Vérifiez les règles et les mesures","start":105.644,"end":152.29}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Un programme qui reste muet</h4>
  <p>Une commande fonctionne dans votre terminal. Lancée depuis un autre programme, elle n’affiche rien. Qu’est-ce qui a changé ?</p>
  <p>Comparez l’entrée standard, le flux dans lequel la commande lit ses données. Lors du lancement automatique, un canal de communication restait ouvert. Même si rien n’arrivait, le programme pouvait encore attendre du texte.</p>
  <p>Essayez la même commande avec les mêmes fichiers et paramètres. Si elle n’attend aucune donnée, donnez-lui un flux vide qui se termine immédiatement. Lors de cinq essais avec le canal ouvert, le délai a expiré sans le moindre octet en sortie. Avec l’entrée fermée, la commande s’est terminée en deux à trois secondes. Cela confirme l’hypothèse d’une attente de données. Si une tâche nécessite des données, envoyez-les toutes avant de fermer le canal.</p>
  <p>Si le programme s’arrête immédiatement, vérifiez que la version installée accepte encore les options fournies. Si deux tâches échouent seulement quand elles tournent ensemble, cherchez un fichier temporaire qu’elles tentent toutes deux d’écrire.</p>
  <h4>Des étiquettes justes et des totaux faux</h4>
  <p>Un assistant a classé correctement 31 noms de fichiers. Les totaux de son résumé étaient faux. Donnez à chaque élément un numéro unique et vérifiez que chaque numéro apparaît exactement une fois. Faites ensuite compter les étiquettes par un programme. Il vous reste à vérifier si les étiquettes sont pertinentes.</p>
  <h4>Où est passé le quota ?</h4>
  <p>Deux autres problèmes peuvent se ressembler sur une jauge de consommation. Une longue conversation peut fournir bien plus de texte en entrée que la brièveté de la réponse ne le laisse penser. Ou plusieurs assistants peuvent utiliser le même modèle coûteux.</p>
  <p>Comparez l’entrée hors cache à la sortie pour une demande. Vérifiez ensuite quels assistants travaillaient en même temps et quel modèle chacun utilisait. L’article donne les chiffres de ces incidents. Votre abonnement peut comptabiliser l’usage autrement.</p>
  <h4>Vérifiez les règles et les mesures</h4>
  <p>Il reste trois contrôles. D’abord, quand un travail approuvé reste en attente, suivez une tâche jusqu’à la règle qui la bloque. Avait-on demandé cette restriction ? Maintenez les limites prévues pour les accès et la publication.</p>
  <p>Ensuite, si une réponse affirme qu’une règle a été respectée, vérifiez le résultat. Pour confirmer qu’une tâche tourne encore, contrôlez le processus maintenant. Le journal d’hier ne renseigne que sur la journée d’hier.</p>
  <p>Enfin, vérifiez la jauge. À quand remonte la dernière mesure du fournisseur ? Et la dernière actualisation de l’affichage ? Si la mise à jour échoue, la consommation est inconnue. Indiquez-le clairement. Regardez aussi quelles descriptions d’outils accompagnent chaque demande. Même les outils inutilisés peuvent augmenter le volume en entrée.</p>
</details>

!!! tip "Simuler quelques incidents"
    Le [simulateur](../interactive/context-burn-simulator.md) modélise les entrées répétées, les agents en parallèle et le retard des relevés. Modifier un réglage donne une estimation. Les mesures ci-dessous proviennent des sessions d’origine.

## Problème

Un processus silencieux et un décompte erroné exigent des contrôles différents. Cherchez d’abord une observation qui pourrait réfuter votre explication. Les seuils ci-dessous correspondent aux abonnements et aux outils utilisés lors des essais.

## Synthèse des défaillances mesurées

| Mode de défaillance | Dégâts mesurés | Cause racine | Correctif permanent |
|---|---|---|---|
| [1. Piège du renvoi de contexte](#1-the-1531m-token-context-resending-trap) | 153,1 M de tokens d'entrée frais (`408:1` E/S) | Session de 623 tours renvoyant ~246k tokens/tour | Garde de redémarrage stricte à 120 tours / 6 M tokens |
| [2. Emballement de quota par 11 forks](#2-the-11-fork-70-minute-quota-burn) | Quota 5h de 11 % → 89 % en 70 min | Sous-agents héritant du modèle principal du parent | Workers bon marché par défaut + gel strict à 90 % |
| [3. Théâtre de sécurité autonome](#safety-theater) | 92 % de la file bloquée sur `"your go first"` | Agents inventant plafonds, bacs à sable et verrous | Supprimer les verrous non demandés ; vérifier en conditions réelles |
| [4. Érosion des règles et faux statuts](#4-why-prompt-nagging-scores-03-without-hooks) | Rétention `0/3` des contraintes ; faux `"Still running"` | La prose statique s'érode ; l'auto-certification se fie à un stdout périmé | Hooks hôtes + vérificateur indépendant sur artefacts |
| [5. Blocages sur stdin ouvert](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | 5 blocages (expiration 20s–120s, 0 octet émis) | CLI non interactive en attente d'EOF sur `stdin` ouvert | Fermer l’entrée inutilisée avec `< /dev/null` |
| [6. Totaux mensongers des workers](#6-workers-that-label-3131-right-but-miscount-total) | 31/31 étiquettes exactes, `counts` de synthèse faux | Le LLM a compté sa propre sortie au lieu du code | Le LLM étiquette les éléments ; Python calcule les totaux |
| [7. Surcoût des schémas et jauges périmées](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | +20 % de gaspillage de tokens (`14,8k` vs `11,9k`) | Schémas **MCP** (Model Context Protocol) de bureau inutilisés + contrôle à 1 horodatage | Profils MCP ciblés + fraîcheur à deux horodatages |

---

### 1. Le piège du renvoi de contexte à 153,1 M de tokens { #1-the-1531m-token-context-resending-trap }

Même une réponse brève peut coûter cher si chaque requête reprend toute la conversation. Vérifiez le volume de texte que l’agent renvoie au modèle. Le journal le mesure en petites unités appelées jetons, ou « tokens ».

**Symptôme :** Trois abonnements distincts à tarif forfaitaire pour le code se sont vidés de façon inattendue, même après avoir basculé les tâches courantes vers un palier moins cher.

**Chiffres mesurés :** L'audit de la base SQLite locale de messages a montré que la longueur de transcription, et non le palier du modèle, causait la dépense :

- Une session coordinatrice de longue durée a tourné sur **623 tours** sur plusieurs jours et consommé **153,1 M de tokens d'entrée frais (hors cache)**, avec une moyenne de **245 753 tokens d'entrée frais par tour** et un ratio entrée/sortie de **408:1**. Sur l'ensemble des 244 tours coordinateurs hebdomadaires, la moyenne était de **102 817 tokens d'entrée frais par tour** (`25 087 256 / 244`).
- **79 %** des tours coordinateurs hebdomadaires ont émis moins de 300 tokens de sortie tout en consommant **69 %** de tous les tokens d'entrée frais (par exemple, renvoyer ~38k tokens d'entrée juste pour produire une réponse de 121 tokens).
- Les workers de code de courte durée ont consommé en moyenne **6 217 à 25 377** tokens d'entrée par tour, soit jusqu'à **16× moins** que la moyenne hebdomadaire du coordinateur (et près de **40× moins** que la session marathon de 623 tours).

#### Artefact principal : requête SQLite anonymisée d'audit de tokens { #resends }

**Vérifiez le rapport.** Divisez les tokens d’entrée hors cache par ceux de sortie. Au-delà de `100:1`, je vérifiais si l’historique était renvoyé. De gros fichiers nouveaux peuvent aussi augmenter ce rapport. Réessayez avec un bref résumé et comparez l’entrée et la qualité de la réponse. Ne soustrayez `cache_read` que si ces tokens sont inclus dans `input_tokens`.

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

Si plusieurs agents partagent le même quota, vérifiez lesquels travaillaient en même temps et quel modèle chacun utilisait. Une seule demande peut en lancer plusieurs.

**Symptôme :** Des sessions de code interactives heurtaient les plafonds du fournisseur dès le milieu de matinée malgré un usage individuel modeste.

**Chiffres mesurés :**

- Onze forks de sous-agents parallèles ont hérité par défaut du modèle principal de la session parente. En **70 minutes**, la fenêtre glissante de 5 heures a bondi de **11 % à 89 %**.
- Un autre matin, une session principale accompagnée de deux sous-agents héritiers et de relecteurs sur modèle principal a poussé la fenêtre de 5 heures de **5 % à 72 % en 50 minutes**.
- Une rafale de 9 forks sous un **délai de télémétrie fournisseur de 15 minutes** a dérapé de **12 % à 98 %** en 20 minutes alors que la jauge en cache affichait encore vert.

**Cause racine :** Les frameworks de sous-agents qui utilisent `inherit` par défaut transforment la parallélisation en multiplicateur invisible de coût. Sans vérification du quota en direct ni plafond par vague avant le lancement, les agents considèrent les forks parallèles comme gratuits.

**Correctif :** Affectez par défaut des modèles workers rapides et économiques aux sous-agents, plafonnez les rapports courts (`<=200` mots ou un chemin de fichier), limitez les rédacteurs concurrents (`<=3` par vague), lisez la télémétrie en direct avant de lancer des tâches, et imposez un **gel strict à 90 %** sur toute fenêtre glissante.

---

### 3. Le théâtre de sécurité qui bloque 92 % d'une file autonome { #safety-theater }

Si une tâche autorisée reste en attente, repérez la règle qui la bloque. Qui l’a fixée et que protège-t-elle ?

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

Une consigne indique à l’agent ce qu’il doit faire. Vérifiez le résultat pour savoir s’il l’a respectée. Une ligne du journal peut attester le démarrage d’un processus. Pour savoir s’il tourne encore, vérifiez son état actuel.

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

**Correction.** Fermez l’entrée inutilisée. Si la tâche lit un tube, envoyez les données puis fermez le côté écriture. Vérifiez les options après chaque mise à jour. Créez un fichier temporaire unique (`tempfile.mkstemp` dans le dossier cible) avant `os.replace`.

---

### 6. Des workers qui étiquettent 31/31 correctement mais calculent mal le total { #6-workers-that-label-3131-right-but-miscount-total }

**Symptôme :** Les rapports de synthèse de workers de classification par lots affichaient des totaux qui contredisaient les lignes par élément à l'intérieur du même contenu JSON.

**Chiffres mesurés :** Un worker de masse recevant 31 noms de fichiers de sauvegarde a produit **31/31 classifications exactes par élément en 9,0 secondes**, mais son propre dictionnaire `counts` de synthèse dans la même réponse était faux.

**Limite.** Des étiquettes exactes ont coexisté avec un résumé faux. Cet essai ne fixe aucun seuil général pour la taille des lots.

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

Testez l’entrée en local avec Bash et Python 3. La première commande affiche `0`, la seconde `3` car elle reçoit trois octets.

```bash
python3 -c 'import sys; print(len(sys.stdin.buffer.read()))' < /dev/null
printf abc | python3 -c 'import sys; print(len(sys.stdin.buffer.read()))'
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

- [Modifier les hypothèses du simulateur de quota](../interactive/context-burn-simulator.md).
- [Modèles de prompts prêts à copier](prompt-patterns.md) : modèles de prompts et diffs avant/après conçus autour de ces modes de défaillance.
- [Le problème du vérificateur corrélé](correlated-verifier-problem.md) : pourquoi les relecteurs de la même session et les mocks partagés ratent de vrais défauts.
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md) : fenêtres de quota, paliers d'effort et routage masse vs modèle principal.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : worktrees d'écriture disjoints et vérification indépendante sur artefacts.
- [ProjectState](../workflows/projectstate.md) : hooks hôtes, contrats de tranches et règles d'état `implemented -> validated -> accepted`.
