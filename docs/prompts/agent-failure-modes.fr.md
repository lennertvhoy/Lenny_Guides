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

| Problème | Observation | Point à vérifier | Première action |
|---|---|---|---|
| [1. Historique répété](#1-the-1531m-token-context-resending-trap) | 408 unités de texte en entrée pour une en sortie | Quel volume de texte renvoyez-vous à chaque fois ? | Reprenez la tâche avec une courte note |
| [2. Onze assistants en parallèle](#2-the-11-fork-70-minute-quota-burn) | Consommation de 11 % à au moins 89 % en 70 minutes environ | Utilisent-ils tous le même modèle ? | Vérifiez le quota commun avant d’ajouter une tâche |
| [3. Attente d’une autorisation](#safety-theater) | 70 des 76 tâches prêtes indiquaient « demander d’abord » | Lesquelles avaient été approuvées ? | Suivez une tâche approuvée dans le journal |
| [4. Consignes oubliées](#4-why-prompt-nagging-scores-03-without-hooks) | Règle absente des trois essais | Le résultat respecte-t-il la consigne ? | Refaites un petit test avec un rappel écrit |
| [5. Une commande reste bloquée](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | Cinq essais sans réponse | Le programme attend-il une entrée ? | Fermez l’entrée si elle est inutile |
| [6. Totaux erronés](#6-workers-that-label-3131-right-but-miscount-total) | 31 étiquettes correctes, décompte erroné | Chaque ligne a-t-elle été comptée une seule fois ? | Comptez les lignes par catégorie avec un script |
| [7. Outils inutilisés](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | 19,6 % de texte en moins après le retrait des descriptions inutiles | Que contient chaque demande ? | Limitez les outils à ceux qui servent pour la tâche |

---

### 1. Pourquoi une réponse brève consommait autant { #1-the-1531m-token-context-resending-trap }

Même une réponse brève peut coûter cher si chaque requête reprend toute la conversation. Vérifiez le volume de texte que l’agent renvoie au modèle. Le journal le mesure en petites unités appelées jetons, ou « tokens ».

J’ai épuisé le crédit de trois abonnements, même après avoir confié les tâches courantes à un modèle moins cher. En septembre 2026, j’ai repris les conversations enregistrées. Quelle quantité de texte avais-je envoyée pour chaque réponse courte ? J’ai exclu les données que le service réutilisait depuis son cache.

- Une conversation de **623 échanges** sur plusieurs jours a consommé **153,1 millions** de nouveaux tokens en entrée, soit **245 753 par échange** en moyenne. Pour chaque token en sortie, j’en avais envoyé 408.
- Un relevé distinct en cours de semaine couvre 244 échanges avec l’assistant qui répartissait le travail. La moyenne atteint **102 817** nouveaux tokens par échange (25 087 256 divisés par 244). Les réponses de moins de 300 tokens représentaient 79 % des échanges et 69 % des entrées. Une réponse de 121 tokens a demandé environ 38 000 tokens en entrée.
- Pour les courtes conversations portant sur une seule tâche, la moyenne allait de **6 217 à 25 377** nouveaux tokens par échange. La moyenne la plus basse représentait environ un seizième de la moyenne hebdomadaire et un quarantième de celle de la conversation la plus longue.

#### Comparez les entrées de deux réponses courtes { #resends }

Dans une nouvelle conversation, demandez la même modification avec une courte description de la tâche. Comparez le volume des entrées si votre outil l’affiche. Faites le même test sur les deux versions. Le résumé est utile si le résultat reste correct.

Si vous avez un journal, divisez le nombre de nouveaux tokens en entrée par le nombre de tokens en sortie. Au-delà de `100:1`, je vérifiais quelle part de l’historique repartait à chaque demande. Un nouveau fichier volumineux peut aussi expliquer ce rapport. Dans cette base locale (SQLite), `input_tokens` inclut les lectures du cache. Si votre journal les exclut déjà, omettez la soustraction.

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

Passer de `max` à `high` pour réduire l’effort de raisonnement a peu changé le résultat. En 285 échanges et 4,81 millions de nouveaux tokens en entrée, le compteur hebdomadaire est passé de 66 % à 74 %. Cela représente environ **600 000 tokens par point de pourcentage sur cette période**. Le raisonnement expliquait 6 % à 25 % de la consommation. Certaines demandes renvoyaient plus de 100 000 tokens d’historique.

Pour les tâches courtes, j’ai gardé le réglage élevé. Pour les longues conversations, j’ai configuré une pause dès que j’atteignais 120 échanges ou 6 millions de nouveaux tokens en entrée. Je notais où j’en étais avant de commencer une nouvelle conversation. Un simple rappel écrit passait facilement inaperçu. Ces seuils correspondaient à ma charge de travail et à mes abonnements de l’époque.

---

### 2. Onze assistants se partagent le même quota { #2-the-11-fork-70-minute-quota-burn }

Un matin, j’avais à peine posé quelques questions que le service refusait déjà mes demandes. J’ai vérifié combien d’assistants utilisaient le même quota en parallèle. Les relevés ci-dessous proviennent de sessions distinctes.

- En novembre 2026, onze assistants utilisaient par défaut le même modèle coûteux que l’assistant qui répartissait le travail. En 70 minutes environ, la part consommée du quota de cinq heures est passée de **11 % à au moins 89 %**.
- Un autre matin, l’assistant principal, deux auxiliaires et les assistants chargés du contrôle utilisaient ce modèle. En 50 minutes, la consommation est passée de 5 % à 72 %.
- Avec neuf assistants, elle est passée de 12 % à 98 % en 20 minutes. Le compteur avait quinze minutes de retard.

J’ai pris l’habitude de vérifier l’heure du dernier relevé avant de répartir le travail. Pour les tâches courtes, j’ai choisi un modèle moins cher, demandé au plus 200 mots ou le chemin du fichier et limité les modifications simultanées à trois assistants. Dès que la consommation atteignait 90 % d’un de mes quotas, je ne distribuais plus de nouvelles tâches. Un compteur en retard peut toujours masquer une hausse rapide.

---

### 3. Pourquoi une tâche reste-t-elle en attente ? { #safety-theater }

En novembre 2026, le programme qui répartissait mes tâches s’est arrêté trois fois. Quatre réglages pouvaient empêcher une tâche de démarrer. Le premier bloquait l’accès au réseau. Le deuxième limitait le travail à six tâches par jour. Le troisième n’autorisait que la préparation. Le quatrième demandait une autorisation avant de commencer.

À un moment donné, **70 des 76 tâches marquées « prêtes » portaient aussi la mention « demander d’abord ».** Combien de ces 70 tâches avais-je approuvées ? La liste ne le dit pas. Certaines exigeaient bien une autorisation. Pour savoir lesquelles j’avais approuvées et lesquelles ont fini par démarrer, il faut retrouver les autorisations et l’historique de chaque tâche.

Choisissez une tâche dont vous pouvez prouver l’approbation. Retrouvez cette autorisation et suivez le numéro de la tâche dans le journal. Si la trace s’arrête avant le démarrage, cherchez la règle qui a bloqué la tâche et qui l’a demandée. Conservez les [limites d’accès et de publication](../safety/boundaries.md). Vérifiez le quota disponible avant d’attribuer le retard à une limite quotidienne.

---

### 4. L’assistant a-t-il suivi la consigne ? { #4-why-prompt-nagging-scores-03-without-hooks }

Après vingt à trente échanges sur une erreur, un assistant a oublié une consigne qu’il respectait au départ. Une autre fois, il a affirmé qu’un test était toujours en cours. Le journal indiquait que le test s’était arrêté plusieurs heures auparavant. Comment vérifier ces deux affirmations ?

#### La consigne tient-elle dans une longue conversation ? { #hooks }

Demandez à l’assistant de **commencer chaque tâche par TODO**. Donnez-lui deux tâches, « Apporter de la craie » et « Imprimer les cartes ». Après quelques échanges sur un autre sujet, demandez-lui « Ajoute une tâche pour apporter une éponge. » Ne rappelez pas la consigne.

Vous devriez lire quelque chose comme `TODO Apporter une éponge`. La formulation peut varier. Si `TODO` manque, la consigne a été oubliée, même si l’assistant affirme le contraire. Vérifiez aussi que les deux premières tâches figurent toujours dans la liste.

Si la consigne disparaît, écrivez-la dans une courte note avec les tâches. Ouvrez une nouvelle conversation avec cette note et recommencez. Vous pouvez ainsi reprendre le travail dans n’importe quel outil de discussion.

**Ce que j’ai mesuré.** J’ai intercalé trente autres demandes. Un fichier du projet (`AGENTS.md`) contenait des instructions générales. La nouvelle consigne figurait uniquement dans la conversation. Claude Haiku et Claude Sonnet ont chacun respecté la consigne dans **0 essai sur 3**. Haiku a annoncé trois fois que le travail était terminé alors qu’un contrôle indépendant avait échoué.

Certains logiciels de programmation permettent de déclencher une action automatique, appelée *hook*. Le mien conservait la consigne, relisait une note de 6 000 caractères au maximum au démarrage ou après un résumé, puis contrôlait le résultat sans le modifier. Chaque modèle a alors respecté et enregistré la consigne dans **3 essais sur 3**. Trois essais ne suffisent pas pour généraliser. Refaites le test avec votre propre tâche.

**Le test tourne-t-il encore ?** Vérifiez le processus maintenant. J’ai examiné 142 affirmations sur 12 sessions de nuit. Le service qui exécutait un test Windows s’était arrêté à 01:51:57 UTC (temps universel coordonné). Des heures plus tard, l’assistant citait encore un ancien message pour affirmer que le service fonctionnait.

??? note "Lire trois contrôles du journal anonymisé [EN]"

    Les numéros désignent les contrôles. Le 019 confronte un rapport à l’état actuel du service. Le 044 reprend les trente échanges. Au 088, 24 petits tests ont réussi mais la tâche principale a échoué. La dernière commande vient de [ProjectState, un ensemble de fichiers et de contrôles pour les projets](../workflows/projectstate.md).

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

Pour obtenir un avis indépendant, donnez à la personne qui vérifie la tâche, le résultat et les éléments nécessaires pour refaire le contrôle. Laissez-la conclure avant de lui montrer le rapport de l’assistant.

---

### 5. Pourquoi une commande reste en attente { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

Quand un autre programme lançait la commande `opencode run ... --format json`, rien ne s’affichait. Elle attendait le signal de fin des données. Dans cinq essais avec un délai de 20 à 120 secondes, la commande n’a produit aucun octet avant l’arrêt forcé. Une fois l’entrée inutilisée fermée avec `< /dev/null` dans le terminal ou `stdin=subprocess.DEVNULL` en Python, la même commande se terminait en deux à trois secondes.

Observez comment le programme s’arrête. Deux autres problèmes se distinguaient par leur résultat.

- **L’aide s’affiche et le programme se ferme.** Après une mise à jour, la commande interactive n’acceptait plus l’option `-m MODEL`. Le script continuait à la fournir. Consultez l’aide de la version installée.
- **Deux programmes se gênent.** Deux services essayaient de renommer le même fichier temporaire `state.tmp` en `state.json`. L’un a reçu l’erreur `FileNotFoundError`. Créez un fichier temporaire distinct par processus dans le dossier de destination (`tempfile.mkstemp` en Python). Remplacez la cible avec `os.replace`. Le fichier temporaire reste ainsi disponible. Si les deux modifications doivent être conservées, coordonnez aussi les écritures.

Si la commande attend des données d’un autre programme, envoyez-les avant de fermer l’entrée.

---

### 6. Des étiquettes justes et un total faux { #6-workers-that-label-3131-right-but-miscount-total }

En 9 secondes, un assistant a classé correctement les 31 noms de fichiers de sauvegarde. Chaque étiquette était juste. Pourtant, dans la même réponse, le champ `counts` donnait des totaux erronés.

Attribuez un numéro à chaque fichier. Vérifiez que chaque numéro apparaît une seule fois. Faites ensuite compter les lignes par catégorie par un programme. La pertinence de chaque étiquette reste à vérifier. Un seul essai avec 31 fichiers ne permet pas de fixer la taille idéale d’un lot.

---

### 7. Quels outils accompagnent chaque demande ? { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

Un assistant chargé de chercher des documents recevait aussi la description des outils de commande du bureau, de notification et de retouche d’image. Le protocole MCP (Model Context Protocol) indique à l’assistant les outils disponibles et les données attendues. Même inutilisées, ces descriptions prennent de la place.

J’ai gardé les trois outils de recherche et retiré les 56 autres pour cette tâche. L’entrée est passée de 14 820 à 11 910 tokens par demande. Le gain correspond à 2 910 divisés par 14 820, soit **19,6 %**. L’assistant a aussi perdu l’accès à des outils inutiles pour cette tâche.

Dans cet exemple, un signe moins indique un service retiré.

#### Les outils avant et après la modification { #artefact-principal-diff-avantapres-des-schemas-mcp-dun-worker-148k-119k-tokensappel }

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

**De quand date la mesure ?** Comparez l’heure du dernier relevé fourni par le service à celle du dernier affichage. Un écran actualisé peut montrer une ancienne mesure. Si le relevé manque ou date trop, indiquez « inconnu ». Zéro signifie qu’on a mesuré zéro.

**Quelle alerte mérite votre attention ?** Un soir, j’ai reçu environ six notifications. Une seule était utile. La limite de douze par jour laissait les essais et rappels la masquer. J’ai essayé deux notifications ordinaires par jour, espacées d’au moins trois heures. Entre 23 h et 7 h, seules les alertes critiques pouvaient passer.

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
