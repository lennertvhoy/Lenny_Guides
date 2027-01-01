---
title: Pourquoi deux contrôles peuvent manquer la même erreur
description: Testez la version reçue par les utilisateurs, lisez le fichier produit avec un autre programme et laissez la personne qui vérifie se faire sa propre idée.
lang: fr
---

# Pourquoi deux contrôles peuvent manquer la même erreur { #le-probleme-du-verificateur-correle }

Deux contrôles peuvent manquer la même erreur. Si tous deux examinent votre dossier de travail, ils y trouvent même les fichiers que vous avez oublié de livrer. Que se passe-t-il quand quelqu’un télécharge le projet ?

En écrivant le test et le programme, vous pouvez faire deux fois la même erreur de raisonnement. Et si la personne qui relit votre code commence par votre explication, elle risque de vérifier uniquement les lignes que vous avez signalées.

!!! info "Lire et expérimenter dans le navigateur"
    Vous pouvez comparer les résultats de l’étude et [essayer le labo de tests](../interactive/mutation-testing-lab.md) sans rien installer. Seuls les exemples en ligne de commande, facultatifs, nécessitent Git, Bash, `diff` et Python 3 sous Linux, macOS ou Windows avec le sous-système Windows pour Linux (WSL).

**Deux vérifications à distinguer dans l’enregistrement en anglais.** Comparez les identifiants pour repérer un commit manquant. Un module local non suivi par Git ne figure dans aucune des deux listes. Même si elles concordent, lancez les tests dans un nouveau clone pour révéler l’échec de l’import.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/correlated-verifier.mp3"
  data-key="lg-correlated-verifier"
  data-title="Ce que deux contrôles réussis peuvent manquer"
  data-duration="127.124"
  data-chapters='[{"title":"Deux raisons pour lesquelles un fichier manque","start":0.0,"end":63.808},{"title":"Relisez avec un autre programme","start":63.808,"end":101.31},{"title":"Posez une question à la personne qui vérifie","start":101.31,"end":127.124}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/correlated-verifier.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Deux raisons pour lesquelles un fichier manque</h4>
  <p>Les tests passent sur votre ordinateur. Une analyse du même dossier ne signale rien non plus. Que se passe-t-il quand quelqu’un installe la version réellement disponible au téléchargement ?</p>
  <p>Faites deux expériences distinctes dans un projet d’exercice. Modifiez d’abord un fichier suivi par Git et enregistrez cette modification dans une version locale, appelée commit. Laissez ce commit hors de la branche partagée. Récupérez une nouvelle copie de cette branche. Comparez les identifiants des commits et les empreintes calculées pour chaque fichier suivi. Les identifiants diffèrent et le fichier modifié a une empreinte différente.</p>
  <p>Repartez maintenant de commits identiques. Un test importe un module auxiliaire présent uniquement sur votre ordinateur. Git n’a jamais suivi ce fichier. Les deux listes l’omettent, donc toutes les empreintes peuvent coïncider.</p>
  <p>Installez les dépendances déclarées dans un environnement vierge et relancez les tests dans la nouvelle copie. L’importation échoue. Ce test révèle le module manquant. Si vous devez aussi vérifier le contenu des anciens commits, examinez l’historique séparément.</p>
  <h4>Relisez avec un autre programme</h4>
  <p>Imaginez un export de valeurs séparées par des virgules. Un test remplace le composant qui écrit le fichier par une imitation et compte deux appels. Le programme oublie les guillemets autour d’un nom contenant une virgule. Le composant reçoit toujours deux appels.</p>
  <p>Relisez le vrai fichier avec un autre programme. Le nom a-t-il été coupé en deux champs ? Vérifiez aussi un code comme 007. Les deux zéros initiaux sont-ils toujours là ? Essayez deux programmes corrects. L’un met chaque champ entre guillemets, l’autre le fait seulement si nécessaire. Un test utile accepte les deux et repère le nom coupé.</p>
  <h4>Posez une question à la personne qui vérifie</h4>
  <p>Supposons qu’une modification supprime une espace à la fin d’un champ. Précisez les données à utiliser et ce que le fichier doit conserver. Laissez la personne réaliser l’export et examiner le résultat avant d’entendre votre explication.</p>
  <p>Demandez quels cas elle a vérifiés et ce qui reste incertain. Deux personnes qui lisent le même résumé rassurant peuvent passer à côté de la même espace.</p>
</details>

J’ai réalisé **316 essais** dans [StatePort](https://lennertvhoy.github.io/StatePort-Site/) `[EN]`, une application locale qui permet à un agent de travailler sur des fichiers. J’ai gardé certains tests hors du dossier de travail de l’agent. Lors de **36 des 138 essais valides dans le cloud**, tous les tests visibles ont réussi, mais un contrôle caché a échoué.

Pour le quiz, 15 des 18 essais menés à terme dans le cloud ont échoué au même contrôle. J’avais demandé un identifiant unique pour chaque réponse proposée. Mon test caché exigeait aussi que le programme refuse un identifiant de **tentative** déjà utilisé. J’avais omis cette règle dans la consigne. Pour l’autre exercice, la consigne exigeait bien la détection d’une évaluation modifiée.

Cela concerne 31 essais sur 34 pour les exercices d’étude et 5 sur 104 pour les tâches de développement. Ces chiffres ne permettent ni d’expliquer chaque échec ni de prédire le risque pour votre projet. Le [rapport de mesure](https://lennertvhoy.github.io/StatePort-Site/papers/stateport-empirical-benchmark-v1.0.html) `[EN]` traite séparément les tentatives de correction locales.

!!! tip "Tester en direct dans votre navigateur"
    Pour voir une suite de tests rester verte à 100 % tout en ratant de vrais bogues, ou rejeter une autre implémentation valide parce qu'elle impose des octets exacts, ouvrez **[Vos tests attraperaient-ils ceci ?](../interactive/mutation-testing-lab.md)**.

---

## Matrice récapitulative : trois pièges de corrélation

| Piège de corrélation | Ce qui reste invisible | Garde-fou en fichiers plats | Re-test par injection de faute |
|---|---|---|---|
| [1. Arborescence locale prise pour l'artefact livré](#delivery) | Commits non poussés, métadonnées de commits, fichiers temp non suivis | `release-manifest.tsv` (**TSV**, valeurs séparées par tabulations listant chemins + empreintes **SHA-256**, Secure Hash Algorithm 256 bits) vs clone distant tout neuf | Comparer les commits, puis tester les imports dans un clone neuf |
| [2. Mocks reflétant les hypothèses de l'implémentation](#mocks) | Cas limites réels de sérialisation/guillemets partagés par le code et le mock | `consumer-cases.tsv` (entrées et sorties attendues rédigées indépendamment) | Injecter un défaut de guillemets sur virgule dans le véritable exportateur CSV |
| [3. Relecteur de la même session héritant du récit du développeur](#anchoring) | Régressions non mentionnées hors du cadrage de l'auteur | `claim.md` + artefact brut remis à un vérificateur sans historique rédigeant `challenge.md` | Introduire une régression non signalée à côté d'un correctif sans rapport |

!!! note "Calcul rapide de bon sens sur l'indépendance"
    Supposons que votre suite de tests principale rate **20 %** des bogues subtils aux limites, et qu'un second contrôle vraiment indépendant en rate **10 %**. Si leurs angles morts ne sont pas corrélés, la probabilité que les deux ratent le même bogue est de `20% x 10% = 2%`. Supposons maintenant que les deux contrôles partagent un angle mort de **5 %** (par exemple, les deux testent le répertoire de travail local au lieu d'un clone neuf, ou les deux réutilisent la même fixture mock). Même si le second contrôle était fiable à 100 % partout ailleurs, le taux d'échec combiné ne peut jamais descendre sous ce plancher partagé de **5 %**, soit plus du double du taux indépendant de **2 %**.

---

## 1. Arborescence locale prise pour l'artefact livré { #delivery }

Que reçoit la personne qui clone votre projet ? Les tests locaux et la recherche de secrets portent sur les fichiers de votre ordinateur. Repérez les fichiers manquants dans une copie neuve de la branche partagée et cherchez séparément les secrets dans l’historique.

*Incident de livraison observé (anonymisé à partir d'un audit de publication), associé à un re-test par injection de faute.*

Lors d'une préparation de sortie publique, deux contrôles locaux ont passé au vert sur l'arborescence de travail indexée : chaque test unitaire a réussi et un scan regex/secrets a renvoyé **0 alerte**. Un audit contradictoire indépendant a refusé de se fier au rapport sur l'arborescence de travail et a inspecté trois frontières que les contrôles locaux avaient ignorées :

- **Historique complet des commits (`git log --all`) :** D'anciens commits non poussés portaient encore des adresses e-mail privées et des métadonnées d'auteur internes absentes de l'arborescence de travail actuelle.
- **Divergence branche/distant (`origin/main..HEAD`) :** Des commits locaux étaient en avance sur la référence distante suivie, si bien qu'un clone neuf ne contenait même pas les fichiers audités.
- **Fichiers temporaires non suivis :** Des modules de brouillon oubliés traînaient dans le répertoire de travail, invisibles pour `git diff` mais importés silencieusement par les tests locaux.

Les deux contrôles locaux n'avaient réussi que parce qu'ils inspectaient tous les deux la même frontière incomplète : le répertoire de travail courant de l'auteur.

### Garde-fou en fichiers plats : `release-manifest.tsv` face à un clone neuf

**Exercice facultatif.** Partez de la racine d’un dépôt Python de confiance. Vous allez comparer votre commit local à la branche `main` sur `origin`, puis exécuter les tests dans le clone. Cet exemple suppose des fichiers ordinaires, sans sous-modules Git, et des tests utilisant uniquement la bibliothèque standard de Python et `pytest`. Il faut le module Python `venv`, pip et une connexion Internet. Si le projet exige d’autres dépendances, installez-les dans l’environnement temporaire avant les tests.

Le manifeste contient une empreinte par fichier suivi par Git. Deux listes identiques ne garantissent pas la présence des fichiers locaux non suivis. Il faut donc relancer les tests dans le clone.

<!-- check-procedure -->
- **Vérification :** Exécutez le bloc dans Bash. Examinez localement les noms et adresses électroniques de l’historique.
- **Attendu :** Les identifiants des commits concordent, `diff` ne produit aucune sortie, tous les tests passent et les identités peuvent être publiées.
- **Si différent :** Cherchez la cause avant de publier. Une différence de commit ou de fichier, ou un échec des tests, renvoie un code de sortie non nul. La vérification des identités reste manuelle.

```bash
(
  set -euo pipefail
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  remote="$(git remote get-url origin)"
  expected="$(git rev-parse HEAD)"
  git clone --single-branch --branch main "$remote" "$tmp/release"
  actual="$(git -C "$tmp/release" rev-parse HEAD)"

  manifest() {
    python3 - <<'PYTHON'
import hashlib, os, subprocess

print("sha256\tpath")
paths = subprocess.check_output(["git", "ls-files", "-z"])
for path in sorted(paths.split(b"\0")):
    if path:
        with open(path, "rb") as source:
            print(hashlib.sha256(source.read()).hexdigest(), os.fsdecode(path), sep="\t")
PYTHON
  }

  manifest > "$tmp/release-manifest.tsv"
  cd "$tmp/release"
  manifest > "$tmp/clone.tsv"
  git log --all --format='%H | %an <%ae> | %cn <%ce>'

  result=0
  if [[ "$expected" != "$actual" ]]; then
    printf 'HEAD: %s\norigin/main: %s\n' "$expected" "$actual" >&2
    result=1
  fi
  diff -u "$tmp/release-manifest.tsv" "$tmp/clone.tsv" || result=1

  unset PYTHONPATH
  python3 -m venv "$tmp/env"
  "$tmp/env/bin/python" -m pip install pytest
  "$tmp/env/bin/python" -m pytest -q || result=1
  exit "$result"
)
```

**Deux erreurs à reproduire** (<span class="ev-badge ev-reproduced">Reproduit · 2026-12-13</span>). Gardez en local un commit qui modifie un fichier suivi. Les identifiants et les manifestes diffèrent même si les tests passent. Essayez ensuite un cas distinct avec des commits identiques. Un test suivi par Git importe `helper_local.py`, un fichier local non suivi. Il manque dans les deux manifestes. Les tests locaux passent, mais `pytest` dans le clone signale `ModuleNotFoundError`. Lancez Python depuis le clone. Avec `python -m pytest chemin/du/clone` depuis le dossier initial, Python peut encore y trouver le module local.

*Ce que cela ne peut toujours pas prouver :* Les caches d'un **CDN** (Content Delivery Network) ou d'un registre en aval, ni les différences de bibliothèques système sur les machines des utilisateurs.

---

## 2. Corrélation par mocks partagés et hypothèses communes { #mocks }

Dans un test, un objet de substitution appelé *mock* peut remplacer le composant qui écrit le fichier. Compter les appels indique combien de fois le programme a tenté d’écrire. Pour vérifier le contenu des champs, lisez le fichier produit avec un autre programme.

*Injection de faute illustrative fondée sur le contrat d'exportateur CSV **RFC-4180** (la spécification standard du format CSV) dans [Vos tests attraperaient-ils ceci ?](../interactive/mutation-testing-lab.md).*

Prenez un contrat minimal d'exportateur CSV : UTF-8, séparateur virgule, en-tête `id,value`, terminateurs **`CRLF`** (Carriage Return + Line Feed, `\r\n`), conservation stricte des chaînes (`"007"` reste `"007"`) et préservation des identifiants dupliqués dans l'ordre. Lorsqu'un même développeur ou agent écrit l'exportateur et des tests unitaires sur mocks ensemble, les deux partagent couramment des raccourcis (comme découper les lignes sur `,` ou ne tester que des lignes alphanumériques telles que `1,alpha`).

Injectez un seul bogue de guillemets (omettre les guillemets sur les champs dont le seul caractère spécial est une virgule) :

- Les tests avec mocks vérifiant `"write() appelé deux fois"` ou les lignes nominales restent **verts à 100 %**.
- Un véritable consommateur RFC-4180 lisant `id="1", value="a,b"` analyse **trois colonnes** (`["1", "a", "b"]`) au lieu de deux et décale tous les champs suivants vers la droite.

**Lisez les champs.** Les lignes `1,"a,b"` et `"1","a,b"` donnent les deux chaînes `1` et `a,b`. La ligne erronée `1,a,b` donne trois champs. Une comparaison octet par octet avec la première écriture rejetterait la deuxième à tort.

### Garde-fou en fichiers plats : `consumer-cases.tsv` indépendant + parseur strict

Découplez l'oracle de test de l'exportateur :

1. Maintenez **`consumer-cases.tsv`** : une table rédigée indépendamment contenant des entrées adverses et les cellules logiques exactes attendues (stockée en TSV afin que le format de fixture ne puisse pas partager de bogues de guillemets CSV avec le code testé).
2. Analysez les octets bruts produits par l'exportateur via un **parseur CSV strict indépendant** et comparez les cellules logiques plutôt que d'imposer un style de guillemets unique au niveau des octets.

```tsv
# consumer-cases.tsv (test runner decodes literal \r and \n escapes before calling the exporter)
case_id	input_id	input_value	expected_col_0	expected_col_1
comma_only	1	a,b	1	a,b
embedded_quotes	2	a"b"c	2	a"b"c
crlf_inside	3	a\r\nb	3	a\r\nb
leading_zero_id	007	agent	007	agent
trailing_empty	7		7	
whitespace_keep	8	 x 	8	 x 
```

<!-- check-procedure -->
- **Vérification :** Exécutez le véritable exportateur (sans mocks) sur `consumer-cases.tsv`, analysez les octets produits avec un parseur RFC-4180 strict indépendant, et vérifiez que deux exportateurs de référence valides (à guillemets minimaux et à guillemets systématiques) passent exactement la même suite.
- **Attendu :** Les deux exportateurs de référence conformes passent (`0` faux positif), et tout mutant à défaut unique échoue sur le cas exact qui viole le contrat consommateur.
- **Si différent :** Si l'exportateur valide à guillemets systématiques échoue, votre test vérifie des octets de mise en forme plutôt que la sémantique consommateur (voir [tests fragiles](../interactive/mutation-testing-lab.md#brittleness)). Si un mutant survit, ajoutez le cas adverse manquant dans `consumer-cases.tsv`.

**Vérification par injection de faute** (<span class="ev-badge ev-reproduced">Reproduit · 2026-12-13</span>) : Réinjecter le défaut de guillemets sur virgule renvoie `["1", "a", "b"]` (3 cellules) au lieu de `["1", "a,b"]` (2 cellules), échouant immédiatement sur `comma_only` tandis que les deux références valides passent.

*Ce que cela ne peut toujours pas prouver :* Les comportements particuliers non modélisés de tableurs tiers (tels que l'injection de formules Excel ou le reformatage de dates) ou les limites mémoire en flux sur des exports de plusieurs gigaoctets.

**Essayez un export JSON.** Le tableau attendu contient deux enregistrements, A puis B. Peut-on inverser les clés de `{"id":"A","n":1}` ? Oui. Analysez le tableau et comparez les enregistrements et leurs valeurs dans l’ordre prévu. L’ordre des clés dans un objet peut varier. L’absence de B doit faire échouer le test.

### Tester d'abord le moteur de test lui-même { #test-runner-check }

La vérification automatique peut exécuter les anciens tests en oubliant les nouveaux. Par exemple, `python3 -m unittest discover` peut trouver les méthodes de `unittest.TestCase` et ignorer une fonction pytest autonome comme `def test_quoting(): ...`. Un nombre positif de tests ne garantit pas que cette fonction a été exécutée.

Avant d'accorder foi à une suite neuve ou remaniée, plantez volontairement une assertion qui échoue (`assert False, "runner-check"`), lancez la commande de test exacte de votre script de build, confirmez qu'elle échoue bruyamment avec un code de sortie non nul, puis annulez la ligne plantée.

<!-- check-procedure -->
- **Vérification :** Plantez temporairement une assertion qui échoue dans un fichier de test censé être exécuté, lancez la commande de test exacte utilisée en CI ou dans votre script de vérification, et inspectez à la fois le code de sortie et le nombre de tests rapporté.
- **Attendu :** Le moteur sort avec un code non nul, nomme le fichier exact et la fonction de test contenant l'assertion plantée, et rapporte un nombre non nul de tests exécutés.
- **Si différent :** Si la commande sort avec `0` ou rapporte `Ran 0 tests`, corrigez le décalage de framework, le motif de noms de fichiers ou le répertoire de travail avant de faire confiance au moindre résultat vert de cette suite.

---

## 3. Relecteur de la même session héritant du récit du développeur { #anchoring }

Une personne ou un assistant IA qui lit d’abord le résumé de l’auteur risque de se concentrer sur les seules lignes signalées et de manquer une régression ou une information périmée. Donnez d’abord la question et le résultat à vérifier. Gardez l’explication de l’auteur pour la suite.

*Observé sur 12 sessions nocturnes (`142` affirmations auditées, <span class="ev-badge ev-measured">Mesuré · 2026-12-13</span>), associé à un re-test par injection de faute.*

Pendant ces sessions de nuit, des agents ont repris la sortie du tour 14 pour affirmer qu’un processus tournait encore (`"Still running"`). Une vérification indépendante, sans accès à la conversation, a révélé dans systemd, le gestionnaire de services Linux, que le processus s’était déjà arrêté. Consultez le [relevé complet des affirmations](agent-failure-modes.md#hooks).

Introduisez une régression subtile et passée sous silence (comme un `.strip()` accidentel qui rogne des espaces significatifs) pendant un remaniement sans lien, et rédigez un résumé plausible centré sur le correctif prévu. Un relecteur de la même session examine les lignes signalées par l'auteur, voit des tests unitaires au vert et approuve.

### Garde-fou en fichiers plats : `claim.md` remis à un vérificateur sans historique

Imposez l'isolation d'information avec deux fichiers simples :

1. Le constructeur rédige **`claim.md`** contenant *uniquement* des affirmations falsifiables, des chemins d'artefacts et des commandes à exécuter (zéro prose persuasive ni récit de débogage).
2. Un **vérificateur neuf sans historique** ne reçoit que `claim.md` plus le dépôt brut, le diff et les journaux, et rédige **`challenge.md`** avec les commandes fraîchement exécutées, les verdicts (`CONFIRMED`, `WRONG` ou `NOT PROVEN`) et les zones non vérifiées.

```markdown
<!-- claim.md (falsifiable assertions only, no story) -->
# Verification Claim
- Target: working tree diff on `src/exporter.py`
- Claims:
  1. Comma-only values remain in a single CSV cell under strict RFC-4180 parsing.
  2. Leading/trailing spaces in `value` are preserved byte-for-byte.
- Artifacts: `src/exporter.py`, `tests/consumer-cases.tsv`
- Suggested command: `python3 -m unittest tests/test_exporter.py`
```

```markdown
<!-- challenge.md (zero-history verifier output) -->
# Independent Challenge Report
- Input received: `claim.md`, `git diff`, `src/exporter.py`, `tests/consumer-cases.tsv`
- Builder chat history seen: NONE
- Checks executed:
  1. `python3 -m unittest tests/test_exporter.py` -> 6 passed
  2. Added adversarial check for `" x "` -> FAILED: observed `"x"` (line 42 `.strip()`)
- Verdict: WRONG (Claim #2 falsified; undisclosed `.strip()` regression in `src/exporter.py:42`)
- Unchecked gaps: non-ASCII combining marks (`e\u0301`) not yet tested on Windows CRLF reader.
```

<!-- check-procedure -->
- **Vérification :** Remettez `claim.md` ainsi que le diff et les artefacts bruts à une session de vérification neuve sans aucun historique de chat partagé, et inspectez `challenge.md`.
- **Attendu :** `challenge.md` cite les sorties de commandes fraîchement exécutées, teste au moins une limite hors du cas nominal du constructeur et liste explicitement les zones non vérifiées.
- **Si différent :** Rejetez les validations de pure forme (« a l'air bon d'après le résumé ») et relancez la vérification en retirant complètement la transcription du constructeur.

**Vérification par injection de faute** (<span class="ev-badge ev-reproduced">Reproduit · 2026-12-13</span>) : Sous la régression `.strip()` injectée, le relecteur de la même session a raté la modification située hors des lignes surlignées ; le vérificateur sans historique a inspecté tout le diff, testé `" x "` et consigné `WRONG` avec la ligne exacte incriminée.

*Ce que cela ne peut toujours pas prouver :* Des biais partagés d'une même famille de modèles lorsque le constructeur et le vérificateur utilisent le même **LLM** (grand modèle de langage), ou la conformité de `claim.md` aux besoins réels des utilisateurs humains.

!!! warning "Méfiez-vous des commentaires rassurants dans le code"
    Retirer le résumé de conversation du constructeur ne suffit pas si le constructeur a laissé des commentaires rassurants dans le diff lui-même (par exemple `// verified race-free` ou `# safe: validated upstream`). Même un relecteur sans historique traite des commentaires affirmatifs dans le diff comme des points d'ancrage et saute l'examen des lignes voisines. Demandez aux relecteurs aveugles de traiter tout commentaire explicatif dans le diff comme une affirmation non vérifiée à réfuter, jamais comme une preuve.

---

## Quand payer le prix d'une vérification non corrélée

Évitez les clones neufs et les vérificateurs sans historique pour une coquille dans des notes privées. Payez le coût de deux minutes d'isolation dès qu'un faux vert coûte plus cher que la vérification :

- Avant toute poussée publique, étiquette de version ou remise à un étudiant ou client (`release-manifest.tsv`).
- Chaque fois qu'un sérialiseur, parseur ou script de migration franchit une frontière de processus ou de format (`consumer-cases.tsv`).
- Après deux tentatives de correction infructueuses dans une même session ou après toute exécution nocturne autonome (`claim.md` → `challenge.md`).

## Modèles de prompts prêts à copier

Remplacez le texte entre `[crochets]` par vos propres chemins, commandes et diffs avant de coller (adapté du chapitre 4 de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch4) `[EN]`).

### Contrôle du moteur de test et mutation

*(Variante compacte ; voir [Modèles de prompts prêts à copier #18](prompt-patterns.md#18-test-runner-mutation-check) pour le modèle complet paramétré.)*

```text
Before telling me the tests pass for [target code file], prove the test runner and assertions actually catch bugs:
1. Run [exact test command] and show the raw command, exit code, and test count.
2. Temporarily plant one failing assertion in [target test file], re-run [exact test command] to prove it exits non-zero, then revert that line.
3. Temporarily inject one realistic single-line bug into [target code file] (for example, skipping a boundary check or quoting rule), run [exact test command] to confirm at least one test fails, then revert the injected bug.
4. Report the exact output of all three runs. Do not summarize away failures.
```

### Revue de code à l'aveugle sur diff brut

*(Variante compacte ; voir [Modèles de prompts prêts à copier #19](prompt-patterns.md#19-blind-raw-diff-code-review) pour le modèle complet paramétré.)*

```text
Review this change with zero prior context. I am giving you only the claim list, the raw `git diff`, and the files it touches ([changed file paths]).
1. Ignore any reassuring inline comments inside the diff (such as "safe" or "verified race-free"); treat comments as unverified claims.
2. Run [verification command] yourself and inspect raw stdout and exit codes.
3. Probe at least one boundary case outside the happy path (empty input, special characters, concurrency, or missing files).
4. Write a short challenge report with a verdict per claim (`CONFIRMED`, `WRONG`, or `NOT PROVEN`), exact file:line citations for any defect, and a list of unchecked gaps.
Raw git diff:
[paste raw git diff]
```

## Pour aller plus loin

[Ce que les tests cachés ont révélé](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]` retrace une expérience, de la réponse de l’agent au contrôle indépendant.

- [Vos tests attraperaient-ils ceci ?](../interactive/mutation-testing-lab.md) : laboratoire navigateur reproduisant les 8 mutants CSV et la détection des faux positifs.
- [Diagnostiquer un problème](../diagnostics/index.md) : index par symptômes reliant 19 pannes à leur première vérification.
- [Sept modes de défaillance réels des agents IA](agent-failure-modes.md) : registre de vérificateur aveugle et mesures des hooks hôtes `0/3 → 3/3`.
- [Hygiène des secrets et exports](../safety/secret-hygiene-and-exports.md) : règles d'export à sécurité positive et contrôles d'historique propre avant publication.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : séparer les rédacteurs des vérificateurs indépendants sur artefacts seuls.
- [Governing AI Agents : chapitre 4](https://lennertvhoy.github.io/governing-ai-agents/#ch4) `[EN]` : manuel complet de vérification et bibliothèque de prompts.
