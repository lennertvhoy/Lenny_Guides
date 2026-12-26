---
title: Un script, une IA locale ou le cloud ?
description: Choisissez comment traiter une tâche de programmation selon la confidentialité, le coût et la facilité de vérification.
---

# Un script, une IA locale ou le cloud ? { #ia-locale-contre-modeles-de-pointe-routage-pratique }

Utilisez un script pour les règles fixes et un modèle local pour les données privées. Si vous pouvez partager les données, le tableau vous aide à choisir entre un modèle économique pour les tâches répétitives et un modèle plus puissant pour les questions complexes.

Un modèle peut classer les fichiers. Votre script compte-t-il bien les deux fichiers `README.md` ? Vérifiez qu’il utilise le projet et le chemin.

Testez avec **Python 3 et Bash** sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL), sans paquet supplémentaire, carte graphique ni compte IA. Pour exécuter un modèle sur votre carte graphique (GPU), il faut une carte compatible. Le cloud nécessite un accès à un fournisseur.

!!! info "Comment lire les chiffres de consommation"
    Un jeton est un fragment de texte que le modèle lit ou écrit. Les pourcentages indiquent la part du quota de votre abonnement consommée sur les cinq dernières heures ou la semaine écoulée. Avec une interface de programmation (API) facturée au jeton, vous payez aussi pour le texte renvoyé à chaque échange.

## Où passe le quota ? { #probleme }

Attribuer par défaut le même modèle haut de gamme à tous les assistants a causé trois problèmes décrits dans [Sept modes d'échec réels d'agents IA](../prompts/agent-failure-modes.md).

1. **Requêtes simultanées.** Onze assistants utilisant le même modèle ont fait passer la consommation du quota de cinq heures de **11% à 89% en 70 minutes**. Lors du second essai, neuf assistants l’ont fait passer de **12% à 98% en 20 minutes**. Les chiffres du fournisseur avaient environ 15 minutes de retard et le lanceur ne les avait vérifiés qu’une fois.
2. **Renvoi de toute la conversation.** L'audit d'une longue session de coordination de 623 tours a révélé **153,1 M de jetons d'entrée frais (non mis en cache)** (ratio entrée/sortie de `408:1` ; **~246 k jetons d'entrée frais par tour** sur cette session marathon, pour une moyenne hebdomadaire du coordinateur de **102 817/tour**). Ré-envoyer une transcription de plus de 100 k jetons à chaque tour consommait ~1% d'un quota hebdomadaire tous les **~600 000 jetons d'entrée frais**, alors que les jetons de raisonnement ne représentaient que **6% à 25%** de la dépense totale.
3. **Erreurs de comptage.** Confiez les étiquettes au modèle et le calcul au programme. Voyez [le cas des 31 fichiers](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total). Avec des consignes statiques, les petits modèles ont aussi échoué aux contrôles cachés des trois essais.

## À qui confier la tâche ? { #tableau-de-routage-rapide-delegation-4-voies-de-calcul }

Choisissez la première ligne dont la condition de déclenchement correspond à votre tâche :

| Priorité | Condition de déclenchement | Verdict de délégation | Voie de calcul |
| ---: | :--- | :--- | :--- |
| 1 | Action externe irréversible (envoyer, publier, payer, supprimer des données uniques) | **Refuser l'exécution autonome** | Garde humaine uniquement (brouillon local assaini au maximum) |
| 2 | Données restreintes (secrets, jetons, **PII** [informations personnellement identifiables], dossiers professionnels réglementés) | **Refuser la délégation cloud** | **Voie 1** (Scripts déterministes) ou **Voie 2** (Inférence GPU locale) |
| 3 | Règle purement déterministe (renommages, comptages, transformations syntaxiques) sans enjeu critique | **Déléguer (Sans LLM [Grand modèle de langage])** | **Voie 1 : Scripts déterministes** (Python / Bash / Makefile) |
| 4 | Vous ne savez pas encore vérifier le résultat manuellement (aucune **Carte** mentale du fonctionnement et des pannes du système ; voir [Délégation consciente](../essays/conscious-delegation.md)) | **Faire soi-même (Construire d'abord la Carte)** | Humain seul (IA uniquement comme tuteur conceptuel) |
| 5 | Enjeux élevés, retour arrière coûteux, débogage causal inédit ou vérification lente | **Co-réaliser (L'humain pilote)** | **Voie 4 : Modèle de pointe** + Vérificateur indépendant |
| 6 | Réversible, répétable, rapide à vérifier par des tests ou `git diff` | **Déléguer et superviser** | **Voie 3 : Ouvrier en masse peu coûteux** + Vérificateur indépendant |

### Quatre approches et une vérification indépendante { #les-4-voies-de-calcul-plus-la-verification-independante }

| Voie | Usage | Garde-fous |
| :--- | :--- | :--- |
| **1. Scripts déterministes** | Inventaires, balayages de fichiers, comptages, tris, regex, contrôles YAML/JSON, recherche locale | Zéro jeton LLM. Calculez tous les comptes et totaux en code après l'étiquetage par un ouvrier. |
| **2. Inférence GPU locale** | **TTS** (synthèse vocale) à faible latence, rédaction hors ligne/privée via **Ollama** ou **`llama.cpp`** (moteurs locaux pour modèles à poids ouverts), **OCR** (reconnaissance optique de caractères) locale | Zéro coût d'API et aucune télémétrie cloud ; imposez des gardes d'admission **VRAM** (mémoire vidéo GPU) sur les GPU partagés. |
| **3. Ouvrier en masse peu coûteux** | Classification, tri de journaux, refactorisations mécaniques, brouillons répétitifs | Fermez stdin (`< /dev/null`), retirez les schémas **MCP** (Model Context Protocol, un standard reliant les outils d'IA aux données et fonctions locales) sans rapport (`-20%` en entrée), ne passez que des noms et chemins, jamais de secrets ni de PII. |
| **4. Modèle de pointe** | Architecture, diagnostic causal, finition d'interface, conception pédagogique | Gardez le niveau de raisonnement élevé ; plafonnez mécaniquement la durée de session au lieu de réduire la profondeur de raisonnement. |
| **Étape de vérification : Vérificateur indépendant** | Clôturer des tranches et valider les sorties des ouvriers ou du modèle de pointe | Contexte séparé du producteur ; inspecte uniquement les diffs, artefacts et sorties réelles de commandes. |

```mermaid
flowchart TD
    TASK["Tâche entrante"] --> Q{"Quota glissant >= 90% ?"}
    Q -->|"Oui"| HOLD["BLOQUER les nouveaux forks cloud ; finir le travail actif ; utiliser Voies 1 et 2"]
    Q -->|"Non"| L1{"Purement structurel / recherche / comptage ?"}
    L1 -->|"Oui"| DET["Voie 1 : Scripts déterministes (0 jeton, ~60 ms FTS5)"]
    L1 -->|"Non"| L2{"GPU local / confidentialité / hors ligne ?"}
    L2 -->|"Oui"| LOC["Voie 2 : Inférence GPU locale (TTS local, Ollama/llama.cpp, OCR)"]
    L2 -->|"Non"| L3{"Brouillon mécanique borné / triage ?"}
    L3 -->|"Oui"| BULK["Voie 3 : Ouvrier en masse peu coûteux (stdin fermé, schémas allégés)"]
    L3 -->|"Non"| FRON["Voie 4 : Modèle de pointe (architecture, diagnostic, finition)"]
    BULK --> VER["Vérificateur indépendant (artefacts + diffs uniquement)"]
    FRON --> VER
```

## Quand utiliser un modèle local ? { #quand-linference-gpu-locale-bat-les-api-cloud }

- **Synthèse locale.** Le modèle déjà chargé a produit les premiers sons en 0,1 à 0,35 seconde. [Réglez les moteurs de secours](rocm-local-tts-and-vram.md) avant de traiter du texte privé. La liste par défaut inclut un service en ligne.
- **Rédaction sensible à la confidentialité et hors ligne :** Exécuter des modèles locaux quantifiés via Ollama ou `llama.cpp` (comme les familles Qwen2.5-Coder ou Llama 3.x, dimensionnés selon votre VRAM) avec de l'OCR locale garde les fichiers sensibles hors des API tierces et maintient l'activité quand les quotas cloud atteignent le blocage à 90%.
- **Recherche sans jeton et filtrage d'images :** Le moteur **FTS5** (recherche plein texte intégrée de SQLite) recherche dans des milliers de blocs de documentation en **~60 ms**, et le hachage perceptuel ou MD5 des images évite les appels vision redondants quand l'écran n'a pas changé.

## Quand choisir un modèle plus puissant dans le cloud ? { #quand-les-modeles-cloud-de-pointe-sont-irremplacables }

- **Débogage causal et architecture :** Suivre des conditions de course multi-processus, des interblocages **`cgroup`** (groupe de contrôle Linux) ou des compromis de conception transversaux là où des modèles peu coûteux bricolent des correctifs plausibles au lieu de trouver la cause racine.
- **UI, supports de présentation et pédagogie soignés :** Tout travail exigeant une hiérarchie visuelle forte, un fil narratif net ou une progression pédagogique maîtrisée.
- **Vérification indépendante des artefacts :** Exécuter un vérificateur séparé à haut raisonnement qui ne lit **que** les diffs, fichiers et sorties de commandes plutôt que de croire le résumé du producteur.

## Demander conseil sans partager ses fichiers { #the-zero-tool-frontier-consultant-pattern }

Un modèle peut vous aider à choisir une architecture si vous précisez les contraintes à respecter. Un exemple court réduit aussi le coût des appels répétés aux outils et des descriptions d’outils inutilisés.

1. **Préparez la question en local.** Utilisez un script ou un assistant peu coûteux pour résumer la structure, les mesures, les contraintes et les choix à faire. Retirez les secrets, les données personnelles, les chemins internes et les noms de dépôts privés.
2. **Limitez les accès.** Désactivez outils et connecteurs. Un répertoire en lecture seule permet encore de lire les fichiers. Ne partagez que le texte vérifié.
3. **Vérifiez les conseils en local.** Avant toute modification, demandez à votre assistant de programmation local de vérifier chaque hypothèse, symbole et contrainte dans le code du projet.

Lors d'exécutions mesurées, **3 consultations d'architecture complètes ont coûté ~1% d'une fenêtre de 5 heures et ~1% d'une fenêtre hebdomadaire combinées (~8,5 k à 9 k jetons par appel)** avec zéro exposition du dépôt ou de MCP, contre **15% à 30%** d'une fenêtre glissante lorsqu'un modèle à raisonnement maximal enchaîne des boucles d'outils en direct dans un dépôt. Voir [Techniques de prompt de terrain (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) pour le modèle prêt à copier.

### Que préciser si le modèle demande à voir le code ? { #zero-tool }

**Première question.** « Peut-on fusionner les lignes par nom de fichier ? » On repère un risque, mais on ignore ce qui rend une ligne unique.

**Question précisée.** « Chaque ligne contient `project`, `path` et `category`. Un chemin est unique dans son projet. A et B ont chacun un `README.md`. Un nouvel import peut modifier la catégorie. Quelle clé conserve les deux lignes ? » Retenez `(project, path)`. Vérifiez localement qu’un nouvel import de A modifie seulement A et laisse deux lignes. Extrayez le schéma localement et partagez uniquement des exemples fictifs.

<!-- check-procedure -->
- **Vérification:** Inspectez la note assainie remise au consultant sans outils. Contient-elle les contrats d'interface exacts, l'organisation des fichiers, les chiffres mesurés et les contraintes strictes nécessaires pour répondre à la question ?
- **Attendu:** Le consultant isolé produit des arbitrages de conception concrets et réfutables en une seule passe sans demander à parcourir votre système de fichiers ni à appeler d'outils.
- **Si différent:** Ne lui donnez jamais d'accès en direct au dépôt ni aux outils MCP. Resserrez le pré-condensé localement en extrayant le schéma, le diff ou la mesure manquante par script, puis relancez l'appel isolé.

## Comment maîtriser la consommation { #controles-qui-maintiennent-le-routeur-honnete }

| Contrôle | Panne mesurée évitée |
|---|---|
| **Fermer stdin (`< /dev/null`) sur les ouvriers CLI** | Les exécutions CLI JSON non interactives avec un tube ouvert se sont bloquées 5 fois sur 5 jusqu'au timeout (`20–120 s`) ; `< /dev/null` termine en `2–3 s`. |
| **Retirer les outils MCP sans rapport par ouvrier** | Exposer les schémas d'automatisation bureau ajoutait ~3 k jetons/tour (**14,8 k contre 11,9 k**, **20% de gaspillage**) et élargissait la surface d'incident. |
| **Garde de taille de session (`120` tours ou `6 M` d'entrée fraîche)** | Coupe la taxe de ré-envoi de transcription à `408:1` sans dégrader la profondeur de raisonnement. |
| **Manifeste de modèles à source unique (`models.yaml`)** | Élimine les identifiants de modèles codés en dur dans les scripts (a évité `110` erreurs modèle-indisponible par jour après un renommage fournisseur). |
| **Fraîcheur de quota à deux horodatages + seuils 60% / 70% / 90%** | Calcule la vétusté à partir du plus ancien entre l'horodatage de récupération fournisseur et celui de mise à jour du cache local ; les lectures vieilles de `>30 min` renvoient `STALE`/`unknown`, jamais un faux `0%`. Les déploiements spéculatifs multi-panneaux se mettent en pause à 60%, le backlog général passe en mode Tight à 70%, et toute nouvelle création frappe un blocage dur à 90%. |
| **Comptage déterministe en code** | Les ouvriers attribuent des étiquettes sémantiques ; Python ou Bash calcule chaque somme, tri et total. |
| **Consultation de pointe isolée sans outils** | Ramène les revues d'architecture de **15–30%** d'une fenêtre glissante à **~8,5–9 k jetons/appel**. |

## Réglages et exemples en Python { #configuration-et-commandes }

Modèle de manifeste de modèles à source unique (`models.yaml`) :

```yaml
# Read by wrapper scripts so model renames touch one file, not 20 scripts
workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: high
```

Testez la seconde question en local avec Python 3. Utilisez ensuite seulement `path` comme clé. Le contrôle doit échouer.

```python
from collections import Counter
rows = {}
for project, path, category in [
    ("A", "README.md", "draft"),
    ("B", "README.md", "draft"),
    ("A", "README.md", "ready"),
]:
    key = (project, path)
    rows[key] = category
assert rows == {("A", "README.md"): "ready", ("B", "README.md"): "draft"}
print(Counter(rows.values()))
```

Pour une série plus longue, regroupez un objet JSON par fichier dans un tableau nommé `labels.json`. Comparez les noms à la liste initiale et repérez les doublons avant de compter. Essayez `[{"file":"a.md","category":"draft"},{"file":"b.md","category":"ready"}]`.

```bash
python3 - <<'PYTHON'
import json
from collections import Counter
with open("labels.json", encoding="utf-8") as f:
    labels = json.load(f)
if sorted(row["file"] for row in labels) != ["a.md", "b.md"]:
    raise SystemExit("Check input coverage")
print(Counter(row["category"] for row in labels))
PYTHON
```

Cet exemple Bash distinct ferme l’entrée standard et choisit un répertoire temporaire. Des outils peuvent rester actifs. Utilisez seulement une question fictive.

```bash
(
EMPTY_DIR=$(mktemp -d) || exit 1
trap 'rmdir "$EMPTY_DIR"' EXIT
codex exec --ephemeral --skip-git-repo-check -s read-only -C "$EMPTY_DIR" \
  "A and B each have README.md. Is path alone unique across projects?" < /dev/null
)
```

## Limites et dépannage { #modes-dechec-et-limites-reelles }

- **Retard de télémétrie :** Les compteurs de quota des fournisseurs peuvent avoir **~15 minutes** de retard sur la dépense réelle. Vérifier le quota une seule fois avant de lancer un gros lot risque encore de déraper de 12% à 98%. Plafonnez les vagues parallèles à `<= 3` ouvriers et revérifiez entre chaque vague.
- **Les règles de redémarrage uniquement en prompt échouent :** Dire en prose à une longue session de « redémarrer quand le contexte grossit » échoue systématiquement ; seul un garde-fou mécanique contrôlant le nombre de tours (`120`) et les jetons d'entrée frais (`6 M`) impose la réinitialisation.
- **Dégradation des contrats statiques :** Sur `n=3` chaînes multi-tours contrôlées (30 prompts de distraction), les instructions statiques `AGENTS.md` n'ont conservé **0/3** contraintes purement conversationnelles sur les plus petits modèles, tandis que de légers hooks hôtes ont remonté la rétention à **3/3**.
- **Plafond de VRAM locale :** Sur un GPU de 16 Go, un modèle TTS neuronal 2B (`~8,2–10 Gio` de VRAM) et un grand LLM local quantifié ne peuvent pas rester résidents ensemble sans déchargement ; imposez l'exclusion mutuelle via une vérification d'admission VRAM.

## Exemples de consignes à adapter { #modeles-de-prompts-prets-a-copier }

Remplacez le texte entre `[crochets]` par votre propre chemin de dépôt, chemin de manifeste ou question de conception avant de coller (voir aussi [Planification de file et garde-fous anti-blocage](../workflows/queue-scheduling-and-anti-stall.md) pour ordonnancer proprement les vagues multi-ouvriers).

### Regrouper les réglages et les quotas { #centraliser-la-configuration-des-modeles-et-des-quotas }

```text
Audit [repository path] for hardcoded LLM model IDs and unguarded fan-out loops.
1. List every script or config that hardcodes a model name, and consolidate them into one [manifest path, e.g., models.yaml] manifest separating cheap bulk workers (`workers.model`, `workers.effort`) from frontier verifiers (`verifier.model`, `verifier.effort`).
2. Add a pre-launch quota check that reads real provider usage telemetry, treats readings older than 30 minutes as `STALE` (never `0%`), pauses speculative multi-pane fan-outs at 60%, shifts general backlog to Tight at 70%, and holds new worker spawns at 90% of any rolling window.
3. Ensure every non-interactive CLI worker invocation closes stdin (`< /dev/null`) and computes counts or totals in Python/Bash rather than in model prose.
Show the diff and run a syntax and smoke test on the updated scripts.
```

### Demander un second avis sans accès aux fichiers { #preparer-un-second-avis-sans-outils }

```text
Compress our current architectural question ([architectural question or decision]) into a single sanitized brief under 400 words so we can run a zero-tool, read-only max-reasoning consultation in an empty temporary directory:
1. State the exact problem, interface contracts, measured numbers, and hard constraints.
2. List the two or three candidate designs and the specific trade-offs we need judged.
3. Strip all secrets, PII (Personally Identifiable Information), internal hostnames, local home paths, and private repo names.
4. Do not attach Model Context Protocol (MCP) tool servers or live repo access; I will verify the consultant's recommendations against the real code locally afterward.
```

## Pour aller plus loin

- [Lire un texte à voix haute sur une carte AMD](rocm-local-tts-and-vram.md) : activation par socket et garde-fous VRAM `/sys/class/drm`.
- [Relier Krita à une IA avec Python](building-zero-dep-mcp-servers.md) : éviter la taxe de 20% des schémas MCP.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : vagues parallèles plafonnées et vérificateurs indépendants.
- [Planification de file et garde-fous anti-blocage](../workflows/queue-scheduling-and-anti-stall.md) : garder les files automatisées bornées et réactives.
- [Simulateur de consommation de contexte et quota](../interactive/context-burn-simulator.md) : modéliser interactivement la dépense liée au ré-envoi des transcriptions.
- [Techniques de prompt de terrain (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) : l'exercice du consultant sans outils.
