---
title: Travaux pratiques et listes de vérification pédagogiques
description: Concevoir des TP informatiques hors ligne d'abord, des filets de sécurité par instantanés de VM, des boucles d'étude en répétition espacée et des évaluations à l'épreuve de la copie.
---

# Travaux pratiques et listes de vérification pédagogiques

Concevez des travaux pratiques techniques fonctionnant d'abord hors ligne, des filets de sécurité par retour arrière sur VM, des boucles d'étude avec **FSRS-5** (Free Spaced Repetition Scheduler, un algorithme open source de répétition espacée) et des évaluations en classe qui vérifient de véritables modèles mentaux plutôt que des commandes copiées-collées ou des sorties d'IA.

## Problème

Les fiches de TP techniques classiques cassent de deux manières prévisibles dès que les assistants de codage arrivent en classe :

1. **Le copier-coller aveugle masque l'absence de modèle mental.** Les apprenants peuvent coller une suite de commandes fonctionnelle ou remettre une explication polie par IA sans savoir quelle limite de sous-réseau, quel drapeau de permissions ou quelle hypothèse la faisait fonctionner. Dès qu'un paramètre change, tout s'arrête.
2. **Les montages de TP fragiles s'effondrent en conditions de classe.** Les TP qui dépendent d'API externes en direct, de dépôts de paquets non mis en cache ou d'états de VM fragiles bloquent toute la salle dès que le Wi-Fi coupe ou qu'un étudiant casse une configuration à mi-parcours.

Interdire totalement l'IA transforme l'enseignement en jeu de police qui continue à ne mesurer que la surface des rendus. La solution durable consiste à structurer les TP autour de la **compréhension du *pourquoi***, de la fiabilité hors ligne et du transfert vérifiable.

## Ce qui fonctionne réellement

### 1. Construire le modèle mental avant la formule

Commencez par l'intuition avant d'introduire la notation ou les tables de raccourcis : suivez ce qu'un shell, un en-tête de paquet ou une frontière de sous-réseau sépare physiquement avant de calculer des masques binaires. Une fois qu'un apprenant sait esquisser pourquoi un hôte tombe à l'intérieur ou à l'extérieur d'un domaine de diffusion, le calcul binaire devient une étape de vérification plutôt que du par-cœur.

### 2. Mener les TP hors ligne d'abord avec restauration sûre

- **Outils d'entraînement locaux déterministes :** Les exercices de découpage en sous-réseaux et de **VLSM** (Variable Length Subnet Masking, découpage en sous-réseaux de tailles variables) fonctionnent au mieux lorsque les apprenants testent les cas limites localement sans dépendance cloud. Associez les découpages papier en **CIDR** (Classless Inter-Domain Routing, notation de sous-réseau IP telle que `/24`) à un outil CLI local comme [`LenniesAmazingCIDRConverter`](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) `[EN]` (un CLI PowerShell 7 avec interface en néerlandais) afin que les apprenants calculent adresses réseau, diffusion et plages d'hôtes hors ligne et vérifient aussitôt leur propre arithmétique.
- **Démos IA en mode local :** Lorsque vous montrez des workflows IA en classe, gardez un modèle local ou une trace déterministe pré-enregistrée sous la main pour que le cours continue si les API externes limitent le débit ou si le Wi-Fi de l'école tombe.
- **Instantanés de VM comme filets de sécurité :** Prenez un instantané propre avant tout TP touchant aux règles de pare-feu, au partitionnement ou aux démons système. Encouragez les apprenants à casser la configuration, lire les journaux et revenir proprement en arrière en quelques secondes au lieu de perdre une séance en réparation.

### 3. Associer les TP à `StudyState` et aux révisions espacées FSRS-5

Conservez les objectifs du programme, les journaux de preuves et les files de révision dans de simples fichiers Markdown et YAML suivis par Git avec [StudyState](../workflows/studystate.md). StudyState associe la répétition espacée FSRS-5 à un filtre de préparation prudent afin qu'une seule bonne réponse ne promeuve un sujet qu'à `practiced`, jamais `confirmed`, et que les révisions échues passent toujours avant la nouvelle matière (explorez le duel de planification en direct dans le [Visualiseur de préparation FSRS-5](../interactive/fsrs-readiness-visualizer.md)).

### 4. Rendre les évaluations impossibles à simuler

Concevez des devoirs où l'IA peut aider pendant l'étude, tandis que la note finale dépend du jugement, de l'adaptation et d'une défense en direct qu'un modèle ne peut pas simuler. Pour l'ensemble complet et prêt à l'emploi de 7 exercices, 4 formats de contrôle oral, 1 grille à 6 critères et 3 modèles de politique d'usage de l'IA, consultez la **[Boîte à outils IA pour la classe](classroom-ai-toolkit.md)**.

| Format | Durée | Comment il empêche le copier-coller aveugle | Règle IA |
|---|---|---|---|
| **Échange de variable** | 20–30 min | L'apprenant adapte une solution fonctionnelle lorsqu'une contrainte change (nombre d'hôtes, masque de sous-réseau, mode de panne) sans régénérer depuis zéro. | Autorisée pour la base ; **interdite** pendant l'échange |
| **Critiquer et corriger** | 20–30 min | L'apprenant audite une configuration ou réponse générée par IA contenant des bogues factuels, logiques et structurels implantés et explique chaque cause racine. | Autorisée pour comparer après le premier passage |
| **Expliquer de trois façons** | 15–25 min | L'apprenant explique un mécanisme à un jeune de 12 ans (sans jargon), à un pair expert (cas limites) et à un sceptique (objections). | Tuteur pour la recherche ; **interdite** pour rédiger |
| **Enseigner au dernier rang** | 25–35 min | Des binômes inversent les rôles ; celui qui joue l'incompréhension sonde les cas limites pendant que l'autre explique sans notes. | Préparation uniquement ; **interdite** pendant l'explication |
| **Exercice des Trois Pourquoi** | 3–5 min | L'enseignant demande *« Pourquoi ? »* jusqu'à trois fois sur un choix remis jusqu'à toucher les premiers principes. | Oral ; **interdite** |
| **Protocole feuille blanche** | 45–75 min | Exécution périodique à livre fermé sur les mécanismes clés pour détecter tôt la **dette cognitive** (l'écart entre ce que l'IA vous aide à rendre et ce que vous savez réellement expliquer ou déboguer vous-même). | **Interdite** |

Pour treize **exercices de 5 minutes en classe sur le pilotage d'IA** prêts à lancer, voir [Techniques de prompting sur le terrain](../prompts/field-prompting-techniques.md).

## Listes de vérification et modèles

### Liste de vérification préalable avant la séance de TP { #preflight }

Exécutez cette vérification avant de donner une séance pratique et rejouez la démonstration complète une fois depuis un **espace de travail vide ou un instantané de VM vierge hors ligne**, afin que des réglages cachés sur le poste de l'enseignant ne masquent pas de dépendances manquantes :

<!-- check-procedure -->
- **Vérification:** Démarrez l'instantané propre de la VM étudiante (ou un dossier temporaire vide) avec le Wi-Fi coupé et exécutez exactement les commandes de la fiche de TP de l'étape 1 jusqu'à la fin.
- **Attendu:** Chaque commande, convertisseur local, jeu de test et restauration d'instantané se termine dans le créneau prévu du cours sans télécharger de paquets non mis en cache ni lire de fichiers de configuration personnels.
- **Si différent:** Intégrez le binaire ou le jeu de test manquant dans l'instantané de base ou le paquet local du TP, reprenez l'instantané et relancez la répétition à blanc avant le début du cours.

```text
[ ] Base VM snapshot created and rollback tested (< 30 s restore)
[ ] Local lab tools verified offline (e.g., CIDR/VLSM converter, test fixtures, local docs)
[ ] Local AI fallback or cached demo trace tested with Wi-Fi disabled
[ ] Planted-bug files prepared for Critique & Correct
[ ] Variable Swap constraint cards printed or staged offline
[ ] AI disclosure policy posted (Green / Yellow / Red rules)
```

### Modèle de déclaration d'usage de l'IA en classe (Vert / Jaune / Rouge)

Ajoutez un court bloc de déclaration dans les rendus de TP (modèles complets de politique dans [Boîte à outils IA pour la classe](classroom-ai-toolkit.md#three-ai-use-policy-templates)) :

```markdown
## AI Use Disclosure
- **Green (Allowed for prep/debugging):** Explaining error messages, drilling practice questions, reviewing syntax.
- **Yellow (Allowed with disclosure):** Initial exploration; list what you generated and what you rewrote yourself.
- **Red (No AI):** Variable Swap adaptation, Blank Paper checks, peer teaching, and oral Three-Why defense.

I used AI for: [none / practice / debugging]
I completed without AI: [subnet math / config adaptation / oral defense]
```

### Boucle de vérification StudyState

Avant de marquer un module de TP comme terminé dans un dépôt `StudyState` :

1. Consignez les commandes réelles et la sortie de vérification observée dans `evidence/` (pas simplement *« TP réussi »*).
2. Traitez d'abord tous les éléments arrivés à échéance dans la file de révision FSRS-5 avant de débloquer le module suivant.
3. Effectuez un court contrôle oral ou un Échange de variable ; si vous ne pouvez pas expliquer *pourquoi* une route, un masque ou un drapeau systemd fonctionne sans relire la fiche, notez la lacune comme élément à réviser au lieu de promouvoir la compétence.

## Modes de défaillance et limites honnêtes

- **Les contrôles oraux et les Échanges de variable prennent du temps d'encadrement.** Les exercices de trois à cinq minutes conviennent aux petits groupes et aux TP ; les grands amphithéâtres nécessitent des binômes structurés (`Enseigner au dernier rang`) pour éviter les files d'attente.
- **Les correcteurs automatiques de TP testent la sortie, pas la compréhension.** Réussir un vérificateur CIDR local prouve que les chiffres correspondent, pas que l'apprenant sait dériver la frontière sous une nouvelle contrainte.
- **L'auto-évaluation malhonnête fausse FSRS-5.** Marquer une réponse soufflée comme pleinement rappelée étire trop les intervalles de révision et dissimule la dette cognitive jusqu'au jour de l'examen.
- **Omettre l'instantané coûte du temps de cours.** Sans instantané préalable testé, une seule configuration réseau cassée transforme un exercice de dépannage de 20 minutes en une heure de reconstruction de VM.

## Pour aller plus loin

- [Boîte à outils IA pour la classe](classroom-ai-toolkit.md) : bibliothèque complète d'exercices, contrôles oraux, grille à 6 critères et 3 modèles de politique.
- [Techniques de prompting sur le terrain](../prompts/field-prompting-techniques.md) : treize exercices de 5 minutes en classe et gestes de pilotage d'agent en direct.
- [StudyState](../workflows/studystate.md) et [Visualiseur de préparation FSRS-5](../interactive/fsrs-readiness-visualizer.md)
- [Configuration étudiant](../getting-started/student-setup.md) : mise en place des outils hôtes, Tailscale (VPN maillé WireGuard privé), `tmux` et Termux.
- [Délégation consciente](../essays/conscious-delegation.md) : le test de la carte, l'exemple de vérification Cisco VLAN 50 et les contrôles de dette cognitive.
