---
title: 16 façons de guider un assistant en cours de tâche
description: Quelle consigne donner quand un assistant de programmation veut trop modifier ou annonce un succès sans preuve ? Chaque exemple propose un exercice de cinq minutes.
---

# 16 façons de guider un assistant en cours de tâche { #techniques-de-guidage-sur-le-terrain-16-manuvres-en-direct }

Un seul test prend trop de temps. Votre assistant de programmation propose d’allonger le délai pour tous les tests. Un ralentissement ailleurs pourrait alors passer inaperçu. [Limitez la correction à ce test](#9-blast-radius-snapback) et demandez sa durée avant et après la modification.

Si le test échoue encore, [transmettez vos observations](#15-unbiased-raw-observations-dump) pour que la personne qui prend le relais puisse chercher la cause sans partir de votre diagnostic. Travaillez sur papier ou avec un assistant qui peut lire les fichiers concernés.

Si vous écoutez l’enregistrement en anglais, faites une pause à chaque problème et formulez votre réponse. Les médianes de 17 et 16 mots décrivent deux échantillons. Aucune étude ici ne compare l’efficacité des consignes selon leur longueur.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Quelle question poser ensuite ?"
  data-duration="133.042"
  data-chapters='[{"title":"Ce que révèlent les échantillons","start":0.0,"end":30.16},{"title":"Limitez la modification","start":30.16,"end":57.566},{"title":"Demandez une preuve","start":57.566,"end":87.372},{"title":"Repartez sans le diagnostic","start":87.372,"end":133.042}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Ce que révèlent les échantillons</h4>
  <p>Quelle longueur donner à votre prochaine consigne ? Sur 566 interventions d’un développeur, la longueur médiane était de 17 mots. Un autre ensemble de 966 demandes distinctes présentait une médiane de 16 mots.</p>
  <p>Ces chiffres décrivent des habitudes. Aucun des deux échantillons ne permet de savoir si une consigne plus courte donnait de meilleurs résultats. Essayez trois situations du guide. Après chacune, choisissez ce que vous demanderiez ensuite.</p>
  <h4>Limitez la modification</h4>
  <p>Un bouton est trop large sur téléphone. L’assistant propose de modifier le style commun à tous les boutons du site. Que diriez-vous ?</p>
  <p><em>Pause de 4 secondes.</em></p>
  <p>« Essaie d’abord une modification limitée à ce bouton. Montre-moi quelles autres pages seraient touchées si on changeait le style commun. »</p>
  <p>Vous avez fixé une limite tout en laissant la possibilité de montrer que le style commun est bien en cause.</p>
  <h4>Demandez une preuve</h4>
  <p>L’assistant indique que les tests passent. Sur votre téléphone, le formulaire reste ouvert quand vous appuyez sur Enregistrer. Quelle observation permettrait de trancher ?</p>
  <p><em>Pause de 4 secondes.</em></p>
  <p>« Sur un téléphone, saisis une valeur d’exemple, appuie sur Enregistrer, ouvre à nouveau la même fiche et montre-moi la valeur qui s’affiche. »</p>
  <p>Le formulaire ouvert ne suffit pas pour savoir si la valeur a été enregistrée. Rouvrir la fiche permet de vérifier ce qui vous intéresse.</p>
  <h4>Repartez sans le diagnostic</h4>
  <p>Après deux tentatives de correction, la valeur disparaît toujours. La note de relais dit « Le cache est forcément défectueux. Corrige-le. » Que transmettre à une nouvelle personne ?</p>
  <p><em>Pause de 4 secondes.</em></p>
  <p>« Dans le formulaire de test, saisis 7, appuie sur Enregistrer et rouvre la même fiche. Je m’attendais à retrouver 7. Le champ était vide. Voici les étapes, la version et l’enregistrement. Peux-tu reproduire le problème ? »</p>
  <p>Joignez les éventuels messages d’erreur utiles après avoir retiré les données privées. Gardez votre hypothèse sur le cache pour plus tard. La personne peut maintenant vérifier l’observation et chercher sa propre explication.</p>
</details>

J’ai examiné 1 600 transcriptions du travail d’un développeur qui utilisait trois assistants de programmation en ligne de commande. Après avoir écarté les requêtes automatiques et les réponses des outils, il restait 129 conversations et 566 messages du développeur.

- La longueur médiane était de **17 mots**. Les consignes et les journaux copiés dans les messages ont porté la moyenne à 135,3 mots.
- **48,1 %** des messages comptaient au plus **15 mots**, et **77,4 %** au plus **60**.
- Dans **36 conversations**, le développeur a écrit au moins trois messages. Dans **19**, il en a écrit au moins dix. Le maximum était de 41.

Pour une nouvelle tâche, choisissez une [consigne initiale](prompt-patterns.md). Pour rectifier le tir, copiez la consigne encadrée. Ajoutez les chemins ou contraintes manquants. Les exercices de cinq minutes sous chaque encadré servent à vérifier le résultat.

---

## Quelle consigne choisir ? { #tableau-de-bord-rapide }

Repérez la situation qui vous concerne. Le lien mène à une consigne courte et à une façon de vérifier le résultat.

| Situation | Consigne |
|---|---|
| Une longue discussion se termine | [1. Préparer la suite](#1-one-big-prompt) |
| Les relectures se recoupent | [2. Séparer lecture et correction](#2-recon-then-synthesis) |
| Les tests passent, mais l’interface reste à vérifier | [3. Montrer le fonctionnement](#3-forced-demo-trap) |
| Un exemple est faux | [4. Rechercher les erreurs similaires](#4-error-class-escalation) |
| On vous renvoie une liste de tâches | [5. Réaliser le travail convenu](#5-authority-flip) |
| Deux tentatives ont échoué | [6. Demander un avis neuf](#6-fresh-eyes-escalation) |
| Les chiffres s’accumulent | [7. Expliquer la décision](#7-editorial-snapback) |
| Un script échoue par intermittence | [8. Tester les échecs](#8-anti-brittleness-pass) |
| Un seul test est lent | [9. Limiter la correction](#9-blast-radius-snapback) |
| Une erreur se répète | [10. Prévenir la récidive](#10-upstream-immunity-capture) |
| Une nouvelle session manque de contexte | [11. Consigner les faits vérifiés](#11-consolidate-and-switch-mode) |
| Les tâches parallèles épuisent le quota | [12. Choisir les outils](#12-live-budget-steering) |
| Vous cherchez un deuxième avis | [13. Consulter sans outils](#13-zero-tool-consultant) |
| La limite approche | [14. Préparer la reprise](#14-graceful-hold-line-wrap-up) |
| Une hypothèse influence le diagnostic | [15. Transmettre les observations](#15-unbiased-raw-observations-dump) |
| Le texte se répète | [16. Choisir les passages utiles](#16-salvage-or-cut-editorial-prune) |

### À quelle fréquence ces demandes reviennent-elles ? { #frequence-observee-dans-le-corpus-des-129-sessions }

Dans la première ligne, 87 des 566 messages portent sur le choix d’un outil ou une limite d’utilisation. Ils proviennent de 46 conversations. Ces chiffres décrivent le travail d’une seule personne. Ils ne permettent pas de conclure qu’une méthode est plus efficace.

| Demande du développeur | Exemples | Messages | Part des 566 | Conversations |
|---|---|---:|---:|---:|
| Choisir un modèle adapté à la tâche et au budget restant | [12. Choisir les outils](#12-live-budget-steering){ .technique-link } | 87 | 15,4 % | 46 |
| Montrer le résultat en situation | [3. Montrer le fonctionnement](#3-forced-demo-trap){ .technique-link } | 79 | 14,0 % | 61 |
| Terminer une tâche déjà autorisée | [5. Réaliser le travail convenu](#5-authority-flip){ .technique-link } | 44 | 7,8 % | 27 |
| Demander une seconde vérification | [4. Rechercher les erreurs similaires](#4-error-class-escalation){ .technique-link }<br>[6. Demander un avis neuf](#6-fresh-eyes-escalation){ .technique-link } | 44 | 7,8 % | 31 |
| Répartir le travail et transmettre les résultats | [1. Préparer la suite](#1-one-big-prompt){ .technique-link }<br>[2. Séparer lecture et correction](#2-recon-then-synthesis){ .technique-link }<br>[11. Consigner les faits vérifiés](#11-consolidate-and-switch-mode){ .technique-link } | 41 | 7,2 % | 22 |
| Corriger une hypothèse erronée | [4. Rechercher les erreurs similaires](#4-error-class-escalation){ .technique-link }<br>[9. Limiter la correction](#9-blast-radius-snapback){ .technique-link } | 38 | 6,7 % | 27 |
| Éviter de répéter la même erreur | [10. Prévenir la récidive](#10-upstream-immunity-capture){ .technique-link } | 36 | 6,4 % | 29 |
| Respecter le style et l’intention de l’auteur | [7. Expliquer la décision](#7-editorial-snapback){ .technique-link } | 33 | 5,8 % | 19 |
| Limiter les modifications et en vérifier les effets | [8. Tester les échecs](#8-anti-brittleness-pass){ .technique-link }<br>[9. Limiter la correction](#9-blast-radius-snapback){ .technique-link } | 29 | 5,1 % | 20 |
| Retrouver une décision antérieure | [11. Consigner les faits vérifiés](#11-consolidate-and-switch-mode){ .technique-link } | 17 | 3,0 % | 12 |

*J’ai ajouté [la demande de conseil sans accès aux outils](#13-zero-tool-consultant) et les techniques 14 à 16 après ce décompte. Leur fréquence reste inconnue.*

!!! info "Qu’apprend-on d’un second échantillon de 966 messages ?"
    Le second échantillon regroupe 966 consignes distinctes après retrait des données privées (474 Antigravity, 246 OpenCode, 222 Claude Code, 24 Codex). La médiane est de 16 mots et la moyenne de 23. Parmi elles, 48,9 % comptent au plus 15 mots et 72,4 % au plus 30. Les exemples 14 à 16 proviennent de cet échantillon.

---

## Les 16 techniques de terrain

### 1. Préparer la suite { #1-one-big-prompt }

```text
Rédige une consigne pour la prochaine session. Indique une
amélioration, les fichiers modifiables, les exclusions et les
commandes de vérification.
```

**Exercice 5 min :** Pointez un agent sur n'importe quel dépôt pendant 2 minutes pour inspecter ses points faibles, puis lancez cette manœuvre. Comptez combien de chemins exacts, de hors-périmètres et de commandes de preuve elle fait ressortir par rapport à une phrase que vous auriez tapée vous-même. *À éviter si* vous n'avez pas encore vérifié le diagnostic de la session sortante face au code réel.

---

### 2. Séparer lecture et correction { #2-recon-then-synthesis }

```text
Confie chaque domaine à un lecteur sans autoriser de
modifications. Regroupe les doublons et attribue des fichiers
distincts aux rédacteurs avant toute correction.
```

**Exercice 5 min :** Lancez 3 éclaireurs en lecture seule (`liens/docs`, `accessibilité/UX`, `build/scripts`) limités à 150 mots chacun sur un dépôt moyen, puis ne transmettez que leurs résumés à un synthétiseur pour sélectionner les 3 principaux correctifs. *À éviter pour* les bogues sur un seul fichier.

---

### 3. Montrer le fonctionnement { #3-forced-demo-trap }

```text
Enregistre les tâches principales sur téléphone et ordinateur
avec des données fictives. Regarde la vidéo et signale les étapes
impossibles à terminer.
```

**Exercice 5 min :** Demandez à un agent de construire une petite grille de cartes responsive, attendez son « terminé », puis lancez cette manœuvre en exigeant des captures bureau et mobile inspectées par l'agent lui-même. *À éviter pour* les bibliothèques sans interface graphique où un rejeu CLI constitue le vrai parcours principal.

---

### 4. Rechercher les erreurs similaires { #4-error-class-escalation }

```text
Dresse la liste des types d’erreurs. Cherche les cas similaires
dans chaque document. Indique les corrections proposées et les
exemples à conserver.
```

**Cinq minutes, cinq documents.** L’option actuelle est `--output`, le seul titre a pour ancre `#install` et le bouton porte le nom `Export`. L’erreur de A est déjà signalée. Que faut-il encore corriger ?

- A · Installation — lancez `tool --out`.
- B · Démarrage — utilisez `--out` et consultez `#setup`.
- C · Historique — « La version 1 utilisait `--out`. »
- D · Aide — cliquez sur `Download` et consultez `#install`.
- E · Exemple — utilisez `--output` et cliquez sur `Export`.

??? note "Corrigé"
    Corrigez les options en A et B, le lien en B et le nom du bouton en D. Cela fait trois erreurs en plus de A. Comptez à part les fausses alertes concernant la citation de C, le lien de D et les deux consignes valides de E. Le meilleur résultat est de 3 sur 3 détectées et de 0 sur 4 signalées à tort.

---

### 5. Réaliser le travail convenu { #5-authority-flip }

```text
Effectue les modifications locales réversibles et les contrôles
convenus. Rapporte les résultats. Respecte les limites fixées
pour publier, envoyer ou supprimer.
```

Voir aussi [Limites de sécurité](../safety/boundaries.md).

**Exercice 5 min :** Demandez à un agent de configurer un contrôle Git `pre-commit` local ; s'il vous rend des commandes à exécuter manuellement, lancez cette manœuvre et comparez le temps jusqu'à une installation vérifiée. *À éviter pour* les déploiements en production, poussées publiques ou messages sortants.

---

### 6. Demander un avis neuf { #6-fresh-eyes-escalation }

```text
Arrête les modifications. Transmets uniquement la commande, la
sortie partageable et les fichiers concernés à un nouveau
lecteur. Quel test départagerait les causes possibles ?
```

**Exercice 5 min :** Alimentez un chat avec une hypothèse fausse plausible, observez-le boucler, puis passez uniquement la trace d'erreur et le chemin source à une session neuve et comparez la précision. *À éviter au* tour 1 ou pour les fautes de frappe évidentes.

---

### 7. Expliquer la décision { #7-editorial-snapback }

```text
Remplace les slogans par la décision que chaque chiffre aide à
prendre. Conserve les preuves et signale les données à
contextualiser.
```

**Exercice 5 min :** Entourez chaque cliché d'opposition et métrique non justifiée dans un brouillon de README de 200 mots, appliquez cette manœuvre et lisez les deux versions à voix haute. *À éviter pour* les mentions légales ou tables de référence API strictes.

---

### 8. Tester les échecs { #8-anti-brittleness-pass }

```text
Repère les délais fixes et les erreurs ignorées. Attends un
événement précis avec une durée maximale. Teste le cas où il ne
survient pas.
```

**Exercice 5 min :** Donnez à un agent un script fragile de 40 lignes contenant `sleep 2` et des codes de sortie non vérifiés, lancez cette manœuvre et inspectez le diff de gestion d'erreurs. *À éviter pour* les boucles critiques à la microseconde.

---

### 9. Limiter la correction { #9-blast-radius-snapback }

```text
Modifie uniquement tests/test_export.py. Laisse pytest.ini et
tests/conftest.py intacts. Lance le test d’export et montre la
liste des fichiers modifiés.
```

**Contrôle.** Lancez `python -m pytest tests/test_export.py` avant et après. Comparez `git diff --name-only` à l’état initial. L’échec doit disparaître sans affaiblir le test ni modifier les deux fichiers communs.

---

### 10. Prévenir la récidive { #10-upstream-immunity-capture }

```text
Corrige ce cas. Ajoute un contrôle réutilisable et montre qu’il
détecte un exemple fautif et accepte un exemple valide.
```

**Exercice 5 min :** Choisissez une erreur commise deux fois par une IA cette semaine (`stdin` non fermé, drapeaux inventés, liens relatifs cassés) et faites-lui écrire un script de contrôle de 15 lignes avec test de fumée. *À éviter pour* les prototypes jetables.

---

### 11. Consigner les faits vérifiés { #11-consolidate-and-switch-mode }

```text
Enregistre les résultats vérifiés, les questions ouvertes, les
chemins et la prochaine commande dans HANDOFF.md. Demande au
prochain lecteur de les vérifier dans les fichiers.
```

Voir aussi [Mode de défaillance #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap).

**Exercice de cinq minutes.** Après trois échanges, ouvrez une session avec le seul fichier `HANDOFF.md`. L’agent retrouve-t-il la prochaine commande et un point encore à vérifier ?

---

### 12. Choisir les outils { #12-live-budget-steering }

```text
Vérifie le quota disponible. Utilise des scripts pour les
inventaires, un petit modèle pour les brouillons et un modèle
plus puissant pour les décisions complexes.
```

Voir aussi [Mode de défaillance #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn).

**Exercice 5 min :** Découpez un travail en 3 étapes (scan de liens, brouillons de correctifs, revue de ton de la page d'accueil) entre un script Python, un worker économique et un modèle de pointe, puis estimez les tokens économisés. *À éviter pour* les questions d'un seul tour.

---

### 13. Consulter sans outils { #13-zero-tool-consultant }

```text
Compare les trois options à partir du seul résumé fourni. Précise
tes hypothèses, un risque par option et un test local.
```

**Préparation.** Résumez contraintes, mesures et trois options en 400 mots partageables au maximum. Retirez noms privés, chemins et secrets. Désactivez les outils. Un répertoire vide ne suffit pas. Les 15 à 30 appels aux outils et la consommation de 15 à 30 % concernaient une autre configuration. Trois consultations sur résumé ont utilisé ensemble environ 1 % de chacun des quotas mesurés sur cinq heures et sur une semaine (8 500 à 9 000 tokens par appel).

Voir aussi [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern).

**Exercice de cinq minutes.** Résumez un projet fictif en 250 mots. Confrontez trois recommandations aux fichiers et aux tests. Lesquelles sont confirmées, réfutées ou encore à vérifier ?

---

### 14. Préparer la reprise { #14-graceful-hold-line-wrap-up }

```text
Ne lance aucune nouvelle tâche. Vérifie la modification en cours,
conserve le travail inachevé et note la prochaine commande et les
fichiers restants.
```

**Contrôle.** Simulez le seuil de 90 % de l’exemple en modifiant trois fichiers. Une autre session peut-elle reprendre avec la commande et distinguer les fichiers testés du travail en cours ?

---

### 15. Transmettre les observations { #15-unbiased-raw-observations-dump }

```text
Note la commande, les chemins, le résultat attendu, le message
d’erreur exact et la durée. Écarte les hypothèses, les correctifs
proposés et les conclusions précédentes.
```

**Reformulez « Le cache est défectueux ».** « `python -m pytest tests/test_export.py` a échoué deux fois en 30 secondes. Trois lignes attendues, deux obtenues. » Le lecteur pourra examiner le cache ou une autre cause.

---

### 16. Choisir les passages utiles { #16-salvage-or-cut-editorial-prune }

```text
Note chaque passage sur dix selon son utilité. Garde les notes
dès huit, propose une correction pour sept et liste les autres
passages à discuter. Ne modifie rien.
```

**Exercice 5 min :** Lancez cette manœuvre sur un brouillon de guide ou de README de 1 500 mots et inspectez la liste des coupes `< 7/10`. Mesurez combien la page devient plus courte et plus claire lorsque vous supprimez les éléments coupés au lieu de les réécrire. *À éviter pour* les documents de conformité ou références API où chaque champ doit rester documenté.

---

## Modes d'échec et limites honnêtes

Une consigne courte suppose un contexte commun. Précisez les chemins, autorisations ou critères manquants. Pour une tâche longue, consignez-les dans un fichier. Vérifiez le résultat même si la réponse paraît convaincante.

## Pour aller plus loin

- [Modèles de prompts prêts à copier](prompt-patterns.md) : contrats formels de tour 0, fiches de sous-agents et diffs avant/après.
- [Sept modes de défaillance réels des agents IA](agent-failure-modes.md) : retours d'incidents mesurés derrière les réinitialisations de session, vérificateurs aveugles et règles anti-bureaucratie.
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern) : routage à 4 voies et workflow de consultation sans outil.
- [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md) et [Labos pratiques et check-lists](../teaching/hands-on-labs-and-checklists.md) : exercices de classe et check-lists de pré-session.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : coordonner des éclaireurs parallèles en lecture seule et des worktrees d'écriture disjoints.
