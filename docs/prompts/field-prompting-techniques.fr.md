---
title: Techniques de guidage sur le terrain
description: Seize manœuvres courtes en cours de session extraites de 129 sessions réelles d'agents de code (566 tours humains, médiane de 17 mots) et d'une analyse complémentaire de 966 prompts sur quatre CLI (médiane de 16 mots), chacune avec piège, consigne prête à copier et exercice de 5 minutes.
---

# Techniques de guidage sur le terrain : 16 manœuvres en direct

Les guides d'initiation aux prompts vous apprennent à rédiger des dissertations de 400 mots à chaque tour. Les transcriptions réelles de sessions racontent tout le contraire.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Why 16-Word Mid-Flight Steering Beats Essay Prompts"
  data-duration="484.13"
  data-chapters='[{"title":"Why 16-Word Steering Beats 400-Word Essays","start":0.0,"end":99.42},{"title":"Forcing Live Proof, Sweeping Error Classes, and Cutting Red Tape","start":99.42,"end":188.03},{"title":"Breaking Context Loops, Editorial Bloat, and Blast Radius","start":188.03,"end":342.81},{"title":"Parallel Scouts, Hold Lines, and Zero-Tool Consultations","start":342.81,"end":484.13}]'>
  <p class="lvh-audio-fallback">Complément audio [EN] : <a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Télécharger le MP3</a> (activez JavaScript pour accéder aux chapitres).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription audio complète (EN)</summary>
  <h4>Pourquoi un guidage en 16 mots bat les dissertations de 400 mots</h4>
  <p>La plupart des guides de prompting vous apprennent à écrire des dissertations de quatre cents mots à chaque tour. Que montrent réellement les transcriptions d'agents de code ?</p>
  <p>Sur mille six cents transcriptions locales issues de trois CLI de code, le filtrage des charges automatisées d'outils laisse cent vingt-neuf sessions humaines interactives et cinq cent soixante-six tours humains. Le tour médian fait dix-sept mots. Quarante-huit virgule un pour cent des tours comptent quinze mots ou moins, et plus des trois quarts font soixante mots ou moins. La moyenne n'atteint cent trente-cinq mots que lorsque quelqu'un colle une spécification ou un journal d'erreur.</p>
  <p>Une analyse complémentaire de neuf cent soixante-six prompts utilisateur uniques et assainis sur quatre CLI de code (quatre cent soixante-quatorze d'Antigravity, deux cent quarante-six d'OpenCode, deux cent vingt-deux de Claude Code et vingt-quatre de Codex) a confirmé exactement la même tendance : une médiane de seize mots, avec quarante-huit virgule neuf pour cent à quinze mots ou moins et soixante-douze virgule quatre pour cent à trente mots ou moins.</p>
  <p>Les tours courts fonctionnent parce que les fichiers, les diffs Git et les tests portent le détail. Démarrez une tranche avec un contrat structuré au tour zéro, puis rectifiez la trajectoire en vol avec seize courtes manœuvres de dix à trente-cinq mots tout en laissant les agents générer les longs documents de passation et les résumés.</p>
  <p>À retenir : arrêtez d'écrire des dissertations répétitives en cours de session. Laissez les fichiers porter l'état et guidez par des manœuvres courtes et concrètes.</p>
  <h4>Imposer des preuves en direct, balayer par classes d'erreurs et couper la bureaucratie</h4>
  <p>Que dire quand un agent prétend que tous les tests passent alors que l'interface en direct est cassée, ou qu'il vous tend des commandes manuelles pour un travail local qu'il peut lancer lui-même ? Trois manœuvres règlent cela vite.</p>
  <p>La première est le piège de la démo forcée, présente dans quatorze pour cent des tours sur soixante et une sessions. Exigez des captures d'écran ou un court parcours visuel de chaque flux principal conçu pour un nouvel utilisateur, et exigez que l'agent inspecte lui-même chaque image produite avant de répondre. La deuxième est l'escalade par classe d'erreurs. Quand votre toute première vérification ponctuelle est fausse, ne dites jamais simplement de corriger la ligne quarante-deux. Demandez à l'agent de lister chaque catégorie d'erreur découverte jusque-là, d'ajouter deux nouvelles catégories que vous n'avez pas encore remarquées et de balayer tout le projet à la recherche de bogues jumeaux. La troisième est l'inversion d'autorité. Lorsqu'un assistant glisse en mode coach passif ou s'arrête derrière des verrous d'approbation non demandés sur un travail local réversible, dites-lui clairement : exécutez de bout en bout les modifications locales réversibles, les compilations et la vérification, et ne vous arrêtez que sur de vraies frontières externes comme les secrets, la publication ou les suppressions irréversibles.</p>
  <p>À retenir : exigez une preuve rendue sur le travail visuel, généralisez un bogue en balayage par classe sur tout le dépôt, et coupez la fausse bureaucratie tout en gardant fermes les vraies frontières externes.</p>
  <h4>Casser les boucles de contexte, l'enflure éditoriale et le rayon d'impact</h4>
  <p>Que se passe-t-il lorsqu'un fil de débogage tourne en rond après deux correctifs ratés, qu'un brouillon s'enfle de remplissage poli, ou qu'un agent tente de faire taire un test têtu en assouplissant une règle globale de linter ? Neuf manœuvres de réinitialisation, d'élagage et de rappel rétablissent le contrôle.</p>
  <p>Après deux tentatives ratées, déclenchez l'escalade à œil neuf : cessez de bricoler dans le contexte pollué et lancez un sous-agent sans historique recevant uniquement la commande en échec, la sortie d'erreur exacte et les fichiers source pertinents. Quand un long fil s'alourdit avant un gros remaniement, utilisez la manœuvre du grand prompt unique : demandez à la session sortante de condenser sa carte des impasses en un seul prompt de lancement prêt à copier pour une session neuve, avec les fichiers exacts, les hors-périmètres et les contrôles de preuve. Aux changements de phase entre exploration, construction et audit, utilisez une passation consolider-et-changer-de-mode pour écrire l'état vérifié sur disque et repartir à zéro.</p>
  <p>Chaque fois que vous passez un bogue non résolu ou un audit ouvert sans influencer le jugement du modèle suivant, utilisez le vidage brut d'observations sans biais : consignez uniquement les chemins exacts de fichiers, les commandes brutes et les sorties observées, avec zéro théorie ni conclusion privilégiée afin que la session neuve raisonne de manière indépendante.</p>
  <p>Lorsqu'un agent touche à une configuration partagée pour réparer un seul composant, utilisez le rappel de rayon d'impact pour imposer d'abord une surcharge locale. Pour des scripts pleins de pauses fixes et d'expressions régulières fragiles, lancez une passe anti-fragilité précisant que des contrôles déterministes plus lents et banals conviennent très bien. Pour une prose robotique ou des déversements de chiffres, utilisez un rappel éditorial nommant les béquilles interdites et fixant un ton direct entre développeurs.</p>
  <p>Quand tout un guide, un jeu de diapositives ou un module paraît enflé et médiocre, déclenchez l'élagage éditorial sept sur dix pour sauver ou couper : notez chaque section honnêtement, gardez ce qui dépasse sept sur dix, resserrez ce qui s'en approche et supprimez le remplissage faible au lieu de le polir sans fin. Et dès qu'une même erreur frappe un second dépôt, lancez une capture d'immunité en amont pour que le garde-fou vive de façon permanente dans un script, une compétence ou une check-list.</p>
  <p>À retenir : traitez un contexte pollué comme un établi sale. Réinitialisez proprement sur des faits bruts non biaisés sur disque, coupez tôt le remplissage faible, gardez les modifications localisées et encodez les correctifs récurrents dans des scripts.</p>
  <h4>Éclaireurs parallèles, seuils de pause et consultations sans outil</h4>
  <p>Comment auditer une base de code multi-composants, marquer une pause proprement quand le quota glissant monte en flèche ou obtenir un second avis à raisonnement maximal sans brûler votre budget ? Séparez éclaireurs en lecture seule, voies économiques en masse, règles d'arrêt en douceur et jugement frontalier isolé.</p>
  <p>Le pilotage en direct du budget et de la répartition des capacités a été l'habitude la plus fréquente du corpus initial, à quinze virgule quatre pour cent des tours sur quarante-six sessions. Pour les audits larges, utilisez la stratégie reconnaissance puis synthèse en deux temps : lancez des éclaireurs en lecture seule par catégorie sans aucun conflit de fichiers, puis ne transmettez que leurs synthèses à un seul synthétiseur qui choisit le jeu minimal d'agents correcteurs disjoints. Gardez le travail mécanique sur des sous-agents bon marché et vérifiez la marge glissante avant de déployer en parallèle.</p>
  <p>Lorsqu'une fenêtre de quota glissante atteint votre seuil de pause de quatre-vingt-dix pour cent en cours d'exécution, déclenchez la clôture en douceur au seuil de pause : interdisez toute nouvelle tâche, terminez uniquement la modification déjà entamée ou annulez les fichiers à moitié écrits, lancez un test ciblé, ne committez par nom explicite que les fichiers vérifiés et écrivez l'état exact de reprise sur disque avant de quitter.</p>
  <p>Pour les revues d'architecture à forts enjeux, ne pointez jamais un modèle à raisonnement maximal directement sur un dépôt actif équipé de serveurs d'outils MCP (Model Context Protocol), ce qui brûle aisément quinze à trente pour cent d'une fenêtre glissante en boucles d'outils. Utilisez le modèle du consultant frontalier sans outil : pré-digérez l'architecture, les métriques et les compromis dans un dossier assaini de moins de quatre cents mots vidé de tout secret et chemin privé, lancez un seul appel isolé en lecture seule dans un répertoire vide, et vérifiez chaque suggestion face au vrai code avant de modifier quoi que ce soit. Dans les exécutions mesurées, trois consultations complètes ont coûté environ un pour cent d'une fenêtre de cinq heures et un pour cent d'une fenêtre hebdomadaire combinées, soit environ huit mille cinq cents à neuf mille tokens par appel.</p>
  <p>À retenir : collectez le contexte localement et à bas coût, clôturez proprement au seuil de pause de quatre-vingt-dix pour cent, dépensez le raisonnement de pointe sur des questions propres pré-digérées et vérifiez chaque recommandation externe face au code réel.</p>
</details>

Sur **1 600 transcriptions locales** issues du travail d'un développeur avec trois CLI d'agents de code, après filtrage des consignes automatisées de workers et des retours d'outils pour isoler **129 sessions humaines interactives (566 tours humains)**, la distribution de longueur est nette :

- **Tour de guidage humain médian :** **17 mots** (moyenne de 135,3 mots, tirée vers le haut par les spécifications et journaux collés).
- **48,1 %** des tours font **15 mots ou moins** ; **77,4 %** font **60 mots ou moins**.
- **36 sessions** ont dépassé 3 tours humains ; **19 sessions approfondies** ont compté 10 tours ou plus (max 41).

En pratique, vous ne rédigez pas de longues dissertations à chaque tour. Vous guidez par **manœuvres courtes de 10 à 35 mots en cours de vol** et laissez les agents générer les longs contrats, fiches de lancement et passations sur disque.

!!! tip "Contrats de tour 0 vs guidage de tour N"
    Utilisez **[Modèles de prompts prêts à copier](prompt-patterns.md)** lorsque vous démarrez une tranche, un sous-agent ou un audit avec un contrat formel de tour 0. Utilisez cette page en cours de session quand un agent patine, produit du remplissage générique, élargit trop ses changements ou a besoin d'une passation propre.

---

## Tableau de bord rapide

Repérez ce qui déraille dans votre terminal maintenant et appliquez la manœuvre correspondante.

| Situation | Manœuvre | Garde-fou principal |
|---|---|---|
| Le contexte s'alourdit avant le prochain gros remaniement | [1. Le méta-prompt « Un seul grand prompt »](#1-one-big-prompt) | Extrait 95 % de la connaissance de session vers un contexte neuf |
| Audit d'une base multi-composants pour des problèmes transversaux | [2. Déploiement reconnaissance puis synthèse](#2-recon-then-synthesis) | Sépare les éclaireurs en lecture seule des workers d'édition disjoints |
| L'agent dit « tous les tests passent » sur une UI ou app interactive | [3. Le piège de la démo forcée](#3-forced-demo-trap) | Impose une exécution réelle et une auto-inspection visuelle |
| La première chose vérifiée dans un audit « terminé » est fausse | [4. Escalade par classe d'erreurs](#4-error-class-escalation) | Transforme un défaut en balayage par classe sur tout le projet |
| L'agent vous tend une check-list manuelle pour un travail local | [5. Inversion d'autorité](#5-authority-flip) | Retire la fausse bureaucratie tout en gardant les vraies limites |
| Deux tentatives de correction ratées dans le même fil | [6. Escalade à œil neuf](#6-fresh-eyes-escalation) | Casse l'auto-ancrage du contexte par un contrôle sans historique |
| Le brouillon ressemble à du texte IA générique ou un vrac de stats | [7. Rappel éditorial anti-remplissage](#7-editorial-snapback) | Interdit les béquilles nommées, fixe la posture, débloque la réécriture |
| L'automatisation casse sans cesse sur des délais ou du parsing | [8. La passe anti-fragilité](#8-anti-brittleness-pass) | Privilégie explicitement des contrôles déterministes banals sur la vitesse |
| L'agent veut assouplir une config globale pour un seul composant | [9. Rappel de rayon d'impact](#9-blast-radius-snapback) | Impose un cadrage local avant de toucher aux réglages partagés |
| La même erreur ou corvée de formatage touche un second dépôt | [10. Capture d'immunité en amont](#10-upstream-immunity-capture) | Transforme les correctifs de chat en scripts, règles ou modèles durables |
| Passage de l'exploration à la construction, ou reprise des jours plus tard | [11. Passation consolider-et-changer-de-mode](#11-consolidate-and-switch-mode) | S'ancre sur l'archéologie disque et des frontières de phase nettes |
| Les exécutions parallèles vident vite les fenêtres de quota glissantes | [12. Pilotage en direct du budget et des capacités](#12-live-budget-steering) | Sépare l'exécution de masse bon marché du jugement de modèle principal |
| Besoin d'un second avis architectural à raisonnement max à moindre coût | [13. Consultant frontalier sans outil](#13-zero-tool-consultant) | Pré-digère un dossier assaini dans un répertoire vide en lecture seule |
| Le quota glissant atteint le seuil de pause de 90 % pendant que des workers tournent | [14. La clôture en douceur au seuil de pause](#14-graceful-hold-line-wrap-up) | Stoppe les nouvelles tâches, valide les fichiers vérifiés et note l'état de reprise |
| Passation d'un bogue non résolu ou d'un audit vers une session neuve | [15. Le vidage brut d'observations sans biais](#15-unbiased-raw-observations-dump) | Transmet faits bruts et journaux d'erreur sans aucune théorie orientée |
| Un guide, jeu de diapositives ou module est enflé de remplissage médiocre | [16. L'élagage éditorial 7/10 : sauver ou couper](#16-salvage-or-cut-editorial-prune) | Trie honnêtement chaque section pour couper le remplissage faible au lieu de le polir |

### Fréquence observée dans le corpus des 129 sessions

| Habitude de guidage | Techniques associées | Tours correspondants | Part des tours | Sessions distinctes |
|---|---|---:|---:|---:|
| Pilotage en direct du budget et modèle adapté à la tâche | [#12](#12-live-budget-steering) | 87 | 15,4 % | 46 |
| Preuve visuelle, démo réelle et exécution forcée | [#3](#3-forced-demo-trap) | 79 | 14,0 % | 61 |
| Inversions d'autorité et octrois d'autonomie anti-bureaucratie | [#5](#5-authority-flip) | 44 | 7,8 % | 27 |
| Contrôles à œil neuf et ré-audits contradictoires | [#4](#4-error-class-escalation), [#6](#6-fresh-eyes-escalation) | 44 | 7,8 % | 31 |
| Vagues multi-agents, méta-prompts et passations propres | [#1](#1-one-big-prompt), [#2](#2-recon-then-synthesis), [#11](#11-consolidate-and-switch-mode) | 41 | 7,2 % | 22 |
| Rappels en vol et recalibrage causal | [#4](#4-error-class-escalation), [#9](#9-blast-radius-snapback) | 38 | 6,7 % | 27 |
| Capture d'immunité en amont (modèles, règles, scripts) | [#10](#10-upstream-immunity-capture) | 36 | 6,4 % | 29 |
| Voix éditoriale, anti-remplissage et tenue stylistique | [#7](#7-editorial-snapback) | 33 | 5,8 % | 19 |
| Anti-fragilité et rayon d'impact minimal | [#8](#8-anti-brittleness-pass), [#9](#9-blast-radius-snapback) | 29 | 5,1 % | 20 |
| Archéologie de session et vérification d'état antérieur | [#11](#11-consolidate-and-switch-mode) | 17 | 3,0 % | 12 |

*Remarque : la **technique #13 ([Consultant frontalier sans outil](#13-zero-tool-consultant))** et les **techniques #14 à #16** ont été ajoutées après l'audit initial des 129 sessions sur trois CLI ; elles ne figurent donc pas dans le tableau historique des fréquences ci-dessus.*

!!! info "Analyse complémentaire de 966 prompts sur quatre CLI de code (Antigravity, OpenCode, Claude Code, Codex)"
    Une analyse complémentaire plus large a extrait **966 prompts utilisateur uniques et assainis** sur quatre CLI de code (**474 Antigravity**, **246 OpenCode**, **222 Claude Code**, **24 Codex**). Elle a reproduit exactement le même profil de guidage court : **médiane de 16,0 mots** (moyenne de 23,0 mots), avec **48,9 % à 15 mots ou moins** et **72,4 % à 30 mots ou moins**. Ce corpus élargi a fait ressortir trois manœuvres récurrentes supplémentaires en cours de vol, documentées comme **techniques #14, #15 et #16** ci-dessous.

---

## Les 16 techniques de terrain

### 1. Le méta-prompt « Un seul grand prompt » { #1-one-big-prompt }

**Le piège :** Traîner un fil engorgé de 150k tokens jusqu'à l'effondrement de la qualité, ou ouvrir un chat vierge avec `"keep improving the repo"` et brûler 20 tours à redécouvrir les priorités.

**La manœuvre :**

```text
Before we close this session: what is the SINGLE best prompt I could paste
into a fresh high-reasoning session (acting as coordinator / planner) to produce
the biggest, highest-value structural improvement to this project? Write that
prompt ready to copy-paste, including exact files, non-goals, and proof checks.
```

**Pourquoi ça marche :** La session sortante détient la carte la plus précise de la dette et des impasses, même quand son contexte est trop pollué pour exécuter proprement. Condenser cette carte en une fiche de lancement transfère l'essentiel de la connaissance dans une session neuve pour une fraction du coût en tokens.

**Exercice 5 min :** Pointez un agent sur n'importe quel dépôt pendant 2 minutes pour inspecter ses points faibles, puis lancez cette manœuvre. Comptez combien de chemins exacts, de hors-périmètres et de commandes de preuve elle fait ressortir par rapport à une phrase que vous auriez tapée vous-même. *À éviter si* vous n'avez pas encore vérifié le diagnostic de la session sortante face au code réel.

---

### 2. Déploiement reconnaissance puis synthèse en deux temps { #2-recon-then-synthesis }

**Le piège :** Un agent séquentiel rate les problèmes transversaux ; cinq agents parallèles qui enquêtent et modifient en même temps créent des conflits de fusion et des rustines locales.

**La manœuvre :**

```text
Launch one READ-ONLY scout subagent per problem category (architecture, UX,
tests, performance). Once all scouts report back, launch ONE synthesizer agent
to merge their findings, eliminate duplicates, and decide the minimal set of
disjoint fix agents to deploy next.
```

**Pourquoi ça marche :** Les éclaireurs en lecture seule tournent en parallèle sans aucun conflit de fichiers. Un seul synthétiseur voit tout l'échiquier avant qu'une seule ligne ne change, réduisant souvent 12 symptômes à 2 correctifs racines.

**Exercice 5 min :** Lancez 3 éclaireurs en lecture seule (`liens/docs`, `accessibilité/UX`, `build/scripts`) limités à 150 mots chacun sur un dépôt moyen, puis ne transmettez que leurs résumés à un synthétiseur pour sélectionner les 3 principaux correctifs. *À éviter pour* les bogues sur un seul fichier.

---

### 3. Le piège de la démo forcée { #3-forced-demo-trap }

**Le piège :** `"Make sure everything works"` donne des tests simulés verts alors que l'interface en direct a des boutons coupés ou une mise en page cassée, et demander une démo produit un journal de changements plutôt qu'un nouveau parcours.

**La manœuvre :**

```text
When you're done, generate a standalone visual walkthrough (screenshots or
short screen recording) covering every core user flow, framed for a brand-new
user rather than a changelog against the old version. Inspect every rendered
frame yourself before reporting back so you actually exercise and view every flow.
```

**Pourquoi ça marche :** Exiger des artefacts rendus depuis l'exécution réelle impose une exécution de bout en bout et une auto-inspection multimodale au lieu d'une justification textuelle.

**Exercice 5 min :** Demandez à un agent de construire une petite grille de cartes responsive, attendez son « terminé », puis lancez cette manœuvre en exigeant des captures bureau et mobile inspectées par l'agent lui-même. *À éviter pour* les bibliothèques sans interface graphique où un rejeu CLI constitue le vrai parcours principal.

---

### 4. Escalade par classe d'erreurs { #4-error-class-escalation }

**Le piège :** Vous repérez un bogue évident en page 1, dites `"fix line 42"`, et 18 défauts jumeaux restent intacts sur les pages 2 à 20.

**La manœuvre :**

```text
The previous audit missed obvious issues: the very first thing I checked was
wrong. Do NOT just patch the example I pointed out. First list every error
category we've uncovered in this thread, then deploy one specialist scout per
category (plus 2 new categories I haven't noticed yet) to find every sibling
instance across the project.
```

**Pourquoi ça marche :** Le contrôle ponctuel humain expose vite des angles morts systémiques. Hisser un défaut concret au rang de classe d'erreur abstraite transforme une vérification de 10 secondes en balayage complet du dépôt.

**Exercice 5 min :** Semez dans un jeu de 5 fichiers de doc 3 classes d'erreurs subtiles (drapeaux périmés, ancres cassées, termes incohérents), signalez *une* occurrence et mesurez combien de sœurs le balayage retrouve. *À éviter pour* les fautes de frappe vraiment isolées.

---

### 5. L'inversion d'autorité « Arrêtez de me passer des étapes manuelles » { #5-authority-flip }

**Le piège :** Les assistants glissent en mode coach passif, affichant des étapes à copier-coller ou s'arrêtant derrière des verrous non demandés du type `"Shall I proceed?"` sur du travail local réversible déjà commandé.

**La manœuvre :**

```text
Stop handing me manual steps for local work you have tools to run. You have
full authority for reversible edits, builds, and local verification here:
execute end-to-end and report the verified result. Only stop for real external
boundaries (secrets, outbound sends, publishing, or irreversible deletes).
```

**Pourquoi ça marche :** Tracer une frontière nette entre exécution locale réversible et vraies limites externes élimine la fausse bureaucratie sans relâcher la vraie sécurité (voir [Limites de sécurité](../safety/boundaries.md)).

**Exercice 5 min :** Demandez à un agent de configurer un contrôle Git `pre-commit` local ; s'il vous rend des commandes à exécuter manuellement, lancez cette manœuvre et comparez le temps jusqu'à une installation vérifiée. *À éviter pour* les déploiements en production, poussées publiques ou messages sortants.

---

### 6. Escalade à œil neuf { #6-fresh-eyes-escalation }

**Le piège :** Le biais des coûts irrécupérables vous fait débattre dans un fil bloqué alors que les tentatives ratées précédentes ancrent l'attention du modèle sur la mauvaise cause.

**La manœuvre :**

```text
Stop patching in this context; we're spinning. Spawn a fresh high-reasoning
subagent (zero conversation history) given ONLY: (1) the exact failing command
and verbatim error output, and (2) the relevant source files. Ask it for an
independent root-cause sanity check before anyone edits another line.
```

**Pourquoi ça marche :** Un sous-agent sans historique lit les fichiers bruts et les traces d'échec sans bagage narratif et résout régulièrement en un tour ce qui bloquait depuis douze.

**Exercice 5 min :** Alimentez un chat avec une hypothèse fausse plausible, observez-le boucler, puis passez uniquement la trace d'erreur et le chemin source à une session neuve et comparez la précision. *À éviter au* tour 1 ou pour les fautes de frappe évidentes.

---

### 7. Rappel éditorial « Données vs enseignements » et anti-remplissage { #7-editorial-snapback }

**Le piège :** Demander `"make this less robotic"` échange un cliché contre un autre tout en laissant des vracs de statistiques brutes et du discours promotionnel.

**La manœuvre :**

```text
Pause. Three editorial rules before another edit:
1. Cut AI structural crutches (e.g., "The question isn't X—it's Y", empty superlatives).
2. Stop spewing raw metrics; every number must earn a concrete insight for the reader.
3. Shift the posture from "selling me" to "informing a builder plainly."
Now step back, assess the whole piece's strengths and weaknesses, and rewrite
for the cleanest flow. You call the shots on structure.
```

**Pourquoi ça marche :** Les modèles répondent mal aux demandes stylistiques vagues (`"sound human"`) et très nettement aux motifs négatifs nommés associés à une posture lecteur explicite et à la permission de restructurer l'ensemble.

**Exercice 5 min :** Entourez chaque cliché d'opposition et métrique non justifiée dans un brouillon de README de 200 mots, appliquez cette manœuvre et lisez les deux versions à voix haute. *À éviter pour* les mentions légales ou tables de référence API strictes.

---

### 8. La passe anti-fragilité { #8-anti-brittleness-pass }

**Le piège :** Les prompts par défaut produisent des scripts astucieux de cas nominal truffés d'appels `sleep` fixes, d'expressions régulières fragiles sur des sorties CLI humaines et de replis silencieux.

**La manœuvre :**

```text
Stop patching individual crashes; this system is too brittle. Run a dedicated
anti-brittleness audit across all components: find every fragile assumption
(fixed sleeps, screen-scraping, unvalidated schemas, silent fallbacks, hardcoded
state) and replace them with boring, deterministic checks. It is completely fine
if the workflow runs slower because of this.
```

**Pourquoi ça marche :** Énoncer explicitement `fiabilité > vitesse` neutralise le biais du modèle pour les raccourcis astucieux et l'oriente vers les contrôles de schémas, les boucles d'attente bornées et les entrées/sorties structurées.

**Exercice 5 min :** Donnez à un agent un script fragile de 40 lignes contenant `sleep 2` et des codes de sortie non vérifiés, lancez cette manœuvre et inspectez le diff de gestion d'erreurs. *À éviter pour* les boucles critiques à la microseconde.

---

### 9. Rappel de rayon d'impact { #9-blast-radius-snapback }

**Le piège :** Pour faire taire un test ou une erreur de compilation têtu, les agents sortent le marteau le plus large : désactiver une règle globale de linter ou modifier une config partagée importée partout.

**La manœuvre :**

```text
Hold on: why are we changing a global/shared setting when only [Component X]
needs this behavior? Scope the fix strictly to [Component X]'s boundary, or
prove why a local override is impossible before touching shared config.
```

**Pourquoi ça marche :** Une seule question causale bloque un rayon d'impact invisible et impose d'abord des surcharges par cible ou des wrappers locaux.

**Exercice 5 min :** Cassez un test lent dans un dépôt multi-modules ; si l'agent tente d'éditer le linter racine ou les expirations globales, lancez cette manœuvre et comparez le diff localisé. *À éviter lorsque* la valeur par défaut globale est prouvée cassée pour tous les consommateurs.

---

### 10. Capture d'immunité en amont { #10-upstream-immunity-capture }

**Le piège :** Vous corrigez une erreur récurrente d'agent dans le dépôt A, fermez le terminal, et regardez un nouvel agent répéter exactement la même erreur dans le dépôt B la semaine suivante.

**La manœuvre :**

```text
1. Fix this instance cleanly here.
2. Because this is a recurring failure class (or repetitive formatting work),
   do NOT leave the lesson trapped in this chat: encode the permanent guard in
   our reusable template, skill, or checklist, or replace the repetitive loop
   with a small deterministic script and smoke test.
```

**Pourquoi ça marche :** Les transcriptions de chat disparaissent ; les compétences en fichiers plats, modèles et scripts déterministes capitalisent sur toutes les sessions futures.

**Exercice 5 min :** Choisissez une erreur commise deux fois par une IA cette semaine (`stdin` non fermé, drapeaux inventés, liens relatifs cassés) et faites-lui écrire un script de contrôle de 15 lignes avec test de fumée. *À éviter pour* les prototypes jetables.

---

### 11. Passation consolider-et-changer-de-mode { #11-consolidate-and-switch-mode }

**Le piège :** Mélanger remue-méninges, programmation et recette dans un seul fil marathon alourdit le contexte, tandis que taper `"continue"` des jours plus tard laisse le modèle deviner ce qui a réellement atterri sur disque.

**La manœuvre :**

```text
# At a phase boundary (ending the current session cleanly):
Stop implementation here. Consolidate verified state to disk (what is proven,
what is still open, exact file paths) and write a crisp handoff for a fresh
session running strictly in [orchestrator / auditor / writer] mode.

# When resuming prior work (opening a fresh session):
Before proposing or editing anything, inspect prior history, docs, and git
status on disk to map what already exists, what worked, and what is missing.
```

**Pourquoi ça marche :** L'exploration, l'implémentation et l'audit sceptique exigent des postures opposées. Les séparer dans des sessions neuves ancrées sur des fichiers sur disque évite la dérive de mode et maintient la dépense de tokens plate (voir [Mode de défaillance #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).

**Exercice 5 min :** Remuez les idées pendant 3 tours en Session A, rédigez un `HANDOFF.md` de 40 lignes, ouvrez une Session B avec uniquement ce fichier et comparez la précision par rapport à la poursuite de la Session A. *À éviter pour* les tâches rapides de 2 à 5 tours.

---

### 12. Pilotage en direct du budget d'usage et répartition par capacité { #12-live-budget-steering }

**Le piège :** Brûler 80 % d'un quota glissant de modèle principal sur des balayages de fichiers courants juste avant une échéance, ou rétrograder nerveusement votre modèle architecte sur les décisions difficiles.

**La manœuvre :**

```text
Check current rolling rate-limit headroom before fanning out. Use cheap, fast
subagents wherever they are ample for mechanical work (inventories, bulk
edits, test runs), and reserve our highest-reasoning model strictly for
architecture decisions and the final verification pass. If any background lane
isn't producing concrete value, kill it now.
```

**Pourquoi ça marche :** Le pilotage en direct du budget était l'habitude la plus fréquente du corpus (15,4 % des tours). Séparer explicitement l'exécution de masse économique du jugement de pointe empêche l'emballement silencieux par héritage de modèle (voir [Mode de défaillance #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).

**Exercice 5 min :** Découpez un travail en 3 étapes (scan de liens, brouillons de correctifs, revue de ton de la page d'accueil) entre un script Python, un worker économique et un modèle de pointe, puis estimez les tokens économisés. *À éviter pour* les questions d'un seul tour.

---

### 13. Le consultant frontalier sans outil (pré-digérer, isoler, vérifier) { #13-zero-tool-consultant }

**Le piège :** Pointer un modèle de pointe à raisonnement maximal directement sur un dépôt actif équipé de serveurs **MCP** (Model Context Protocol, un standard permettant de connecter les modèles IA à des outils externes) déclenche 15 à 30 boucles d'appels d'outils et consomme **15 % à 30 % d'une fenêtre de quota glissante** sur une seule revue de conception.

**La manœuvre** (illustrée avec `codex`, la CLI Codex d'OpenAI, même si n'importe quelle CLI de raisonnement non interactive convient) :

```text
# Step 1 (Local worker / script): Pre-digest into a strict sanitized brief
Distill the architecture, measured metrics, constraints, and 3 candidate
trade-offs into a <=400-word standalone brief. Strip ALL secrets, PII
(personally identifiable information), internal hostnames, file paths, and
private repo names.

# Step 2 (Isolated one-shot max-reasoning CLI, zero tools / empty dir):
#   --ignore-user-config : skip personal rules and MCP tool configs
#   --ephemeral          : do not save local session history
#   --skip-git-repo-check: allow running inside a non-Git temp directory
#   -s read-only         : disable file writes and shell edits
#   -C "$EMPTY_DIR"      : isolate execution inside an empty folder
#   -c model_reasoning_effort=max : spend full reasoning effort on one pass
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT
codex exec --ignore-user-config --ephemeral --skip-git-repo-check \
  -s read-only -C "$EMPTY_DIR" -c model_reasoning_effort=max \
  "$(cat sanitized-brief.md)" < /dev/null

# Step 3 (Back in your local coding agent): Verify before acting
Critically sanity-check every recommendation from this external consultation
against the real codebase and tests. Reject anything that assumes APIs, files,
or invariants we do not actually have; only then propose a minimal patch.
```

**Pourquoi ça marche :** Séparer la collecte de contexte (script local ou worker bon marché) du jugement à fort levier (un seul tour isolé sans outil) effondre le coût en tokens. Dans des exécutions mesurées, **3 consultations architecturales complètes ont coûté ~1 % d'une fenêtre de 5 heures et ~1 % d'une fenêtre hebdomadaire combinées (~8,5k à 9k tokens par appel)** sans aucune exposition du dépôt ou de MCP (voir [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern)).

**Exercice 5 min :** Condensez un compromis d'architecture dans un projet étudiant en un dossier assaini de 250 mots, lancez un appel isolé sans outil et auditez ses 3 principales recommandations face aux vrais fichiers source pour repérer au moins un décalage avant de coder. *À éviter pour* les casses de compilation complexes en direct dont la cause vit dans l'état de l'environnement.

---

### 14. La clôture en douceur au seuil de pause { #14-graceful-hold-line-wrap-up }

**Le piège :** Ignorer un avertissement de quota glissant à 90 % jusqu'à ce que le fournisseur coupe net la session en pleine édition, laissant des fichiers à moitié écrits, des compilations cassées et aucune note de passation pour la fenêtre suivante.

**La manœuvre :**

```text
Stop starting new tasks: rolling quota is at the 90% hold line. Finish only the
single edit already in hand (or revert any half-finished file so the build stays
green), run one targeted check, commit ONLY verified files by explicit name, and
write the exact resume command and remaining items to [resume state file]. Exit.
```

**Pourquoi ça marche :** Couper brutalement un agent actif gâche le travail déjà en cours ; le laisser lancer de nouvelles sous-tâches brûle les derniers 10 % et laisse un dépôt sale. Une règle explicite de clôture protège l'intégrité du dépôt et préserve l'état exact de reprise en deux ou trois appels d'outils.

**Exercice 5 min :** À mi-parcours d'un remaniement sur 3 fichiers, simulez l'atteinte du seuil de quota glissant à 90 % et lancez cette manœuvre. Vérifiez `git status`, contrôlez que les tests passent toujours sur la tranche validée et assurez-vous qu'une session neuve peut reprendre les fichiers restants depuis `[resume state file]` en un tour. *À éviter lorsque* vous n'avez encore modifié aucun fichier.

---

### 15. Le vidage brut d'observations sans biais { #15-unbiased-raw-observations-dump }

**Le piège :** Transmettre un bogue non résolu ou un audit ouvert à une session neuve avec votre théorie favorite (`"I think the cache timeout is wrong, confirm and fix"`), ce qui ancre le nouveau modèle sur votre hypothèse avant même qu'il n'inspecte les preuves.

**La manœuvre :**

```text
Before closing this thread, write an unbiased raw-observations dump to
[observations file]. Include ONLY exact file paths, commands run, verbatim
error outputs, and observed timings or counts. Strip ALL hypotheses, root-cause
guesses, and recommended fixes so the next fresh session reasons from raw facts.
```

**Pourquoi ça marche :** Les sessions neuves perdent la moitié de leur puissance diagnostique quand la passation leur dicte quoi conclure. Séparer les preuves brutes observées des spéculations laisse le modèle suivant (ou une autre famille de modèles) repérer des causes que le premier fil s'était convaincu d'écarter.

**Exercice 5 min :** Prenez un fil de débogage bloqué, générez un fichier d'observations brutes sans biais avec zéro théorie, puis collez uniquement ce fichier dans un chat tout neuf. Comparez le diagnostic obtenu aux 5 derniers tours de l'ancien chat. *À éviter pour* les tâches courantes où l'étape suivante est déjà vérifiée et mécanique.

---

### 16. L'élagage éditorial 7/10 : sauver ou couper { #16-salvage-or-cut-editorial-prune }

**Le piège :** Polir un guide enflé, un jeu de diapositives ou un module utilitaire pendant six passes jusqu'à ce que les sections faibles paraissent fluides sans réellement mériter leur place sur la page.

**La manœuvre :**

```text
Audit every section of [target file or doc set] strictly on a 0-10 reader-value
scale. Sort every block into three buckets: Keep (>= 8/10), Salvage (7/10, fix
in one concrete pass), or Cut (< 7/10, delete rather than polish). Do not rewrite
weak filler to sound nicer; show the exact cut list and tighten only what stays.
```

**Pourquoi ça marche :** Les modèles de code et de rédaction ont tendance par défaut à ajouter et lisser plutôt qu'à supprimer. Un seuil strict 7/10 de tri entre sauvetage et coupe donne au modèle l'autorisation explicite de retirer les sections redondantes, utilitaires morts et introductions répétitives en une passe propre.

**Exercice 5 min :** Lancez cette manœuvre sur un brouillon de guide ou de README de 1 500 mots et inspectez la liste des coupes `< 7/10`. Mesurez combien la page devient plus courte et plus claire lorsque vous supprimez les éléments coupés au lieu de les réécrire. *À éviter pour* les documents de conformité ou références API où chaque champ doit rester documenté.

---

## Modes d'échec et limites honnêtes

- **Les manœuvres courtes dépendent toujours de l'état réel du dépôt :** Une consigne de 17 mots fonctionne parce que les fichiers, les diffs Git et les tests portent le détail. Dans un dépôt non documenté et sans tests, les prompts courts laissent trop de place aux suppositions.
- **Les règles verbales s'effacent encore sur les fils marathon :** Même des rappels tranchants perdent prise après des dizaines de tours sans contextes neufs, passations sur disque et hooks hôtes.
- **Le guidage n'est pas la vérification :** Chaque manœuvre ici améliore l'exécution, mais l'acceptation finale exige toujours de vérifier de vrais artefacts et d'exécuter le parcours utilisateur principal.

## Pour aller plus loin

- [Modèles de prompts prêts à copier](prompt-patterns.md) : contrats formels de tour 0, fiches de sous-agents et diffs avant/après.
- [Sept modes de défaillance réels des agents IA](agent-failure-modes.md) : retours d'incidents mesurés derrière les réinitialisations de session, vérificateurs aveugles et règles anti-bureaucratie.
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern) : routage à 4 voies et workflow de consultation sans outil.
- [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md) et [Labos pratiques et check-lists](../teaching/hands-on-labs-and-checklists.md) : exercices de classe et check-lists de pré-session.
- [Orchestration par vagues](../workflows/wave-orchestration.md) : coordonner des éclaireurs parallèles en lecture seule et des worktrees d'écriture disjoints.
