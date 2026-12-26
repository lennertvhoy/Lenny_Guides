---
title: Évaluation par dimensions pondérées et optimisation de l'alignement
description: Définir des dimensions qualité mesurables, dériver des poids d'importance de 0,00 à 1,00 depuis le contexte réel du projet, mesurer l'alignement poids-note et n'optimiser que les écarts à fort levier.
---

# Évaluation par dimensions pondérées et optimisation de l'alignement

Vous avez une heure. Faut-il alléger de dix kilo-octets une page déjà rapide ou corriger un exemple qui échoue dès qu’un lecteur le copie ? Je devais faire ce choix pour cinquante critères.

Fixez le poids de chaque critère avant de noter le site. Le script Python ci-dessous classe les écarts pour repérer les corrections les plus utiles à vos lecteurs.

!!! info "Prérequis et périmètre"
    Requiert Python 3.10+ (bibliothèque standard uniquement, zéro paquet externe) sous Linux, macOS ou Windows. Conçu pour les développeurs solos, équipes et rédacteurs techniques qui priorisent des améliorations sur des sites multi-pages, jeux de diapositives ou dépôts.

## Problème

Les audits habituels de sites et de dépôts échouent de trois manières prévisibles :

- **Les check-lists plates traitent chaque défaut comme équivalent.** Une règle `prefers-reduced-motion` manquante (une requête média CSS qui respecte le réglage système d'un visiteur pour couper les animations) reçoit la même urgence visuelle qu'un traceur de police tiers accidentel sur un site qui promet zéro traçage.
- **Les grilles génériques ignorent les vrais objectifs de l'auteur.** Une grille d'agence web standard pénalise les polices embarquées pour leurs 300 Kio ajoutés même lorsque la portabilité hors ligne en fichier unique est un choix délibéré.
- **Les moyennes non pondérées masquent un effort mal alloué.** Un projet peut afficher 81/100 au global tout en surinvestissant dans des finitions de faible importance et en négligeant les parcours utilisateurs essentiels.

## Le workflow en 5 étapes

```mermaid
flowchart LR
    s1["1. Cartographier la surface<br/>(dépôts, builds, URL actives)"] --> s2["2. Définir N dimensions<br/>mesurables"]
    s2 --> s3["3. Analyser le contexte local sûr<br/>-> poids 0.00..1.00"]
    s3 --> s4["4. Exécuter des sondes objectives<br/>-> notes 0.0..10.0"]
    s4 --> s5["5. Calculer alignement r<br/>& déficit = w * (1 - g/10)"]
    s5 --> q1["Optimiser maintenant<br/>(w élevé, g faible)"]
    s5 --> q3["Geler le polissage<br/>(w faible, g élevé)"]
```

### Étape 1 : Cartographier tout le projet avant de le juger

Recensez chaque dépôt, script générateur et point de terminaison publié qui compose la surface publique. Sur un site statique multi-dépôts (comme une origine GitHub Pages servie depuis sept dépôts distincts), n'auditer que la page d'accueil rate les dérives dans les sous-sites, scripts de compilation et ressources inter-origines.

### Étape 2 : Nommer des dimensions concrètes et quantifiables

Listez chaque dimension importante pour le projet (pour un site technique public, 50 dimensions réparties en 5 groupes : qualité éditoriale, navigation et découvrabilité, **UX** [expérience utilisateur] et accessibilité, performance/confidentialité/sécurité, et utilité pédagogique/technique). Chaque dimension exige un contrôle ou une métrique concrète. Si vous ne savez pas expliquer comment un script ou un testeur humain la noterait de 0 à 10, reformulez la dimension jusqu'à pouvoir le faire.

### Étape 3 : Dériver des poids indépendants (`0,00` à `1,00`) depuis le contexte réel

Attribuez à chaque dimension un poids d'importance brut `w_i` de `0,00` à `1,00` (à deux décimales) en lisant vos propres docs projet, règles, notes de conception et contraintes d'audience, jamais à partir de listes génériques de bonnes pratiques.

**Pourquoi des poids indépendants battent une somme forcée à 1,00 :**

- Avec 50 dimensions, forcer `sum(w_i) = 1.00` réduit chaque poids à de minuscules nombres (`0,005` à `0,032`) difficiles à juger pour un humain.
- Modifier un poids vous oblige à recalculer tous les 49 autres.
- Garder des poids bruts sur une échelle d'importance intuitive de `0,00` à `1,00` (`0,90+` priorité critique, `0,70–0,89` savoir-faire à fort levier, `0,50–0,69` bonne hygiène de soutien, `< 0,50` volontairement borné) permet d'éditer une ligne proprement tout en normalisant automatiquement par `W = sum(w_i)` lors du calcul.

**Règle de sécurité pour les analyses de contexte local :** Lorsque vous parcourez un dossier personnel ou espace de travail pour ancrer les poids sur vos priorités réelles, excluez secrets, identifiants, `.ssh`, `.gnupg`, fichiers `.env`, profils de navigateur, caches et tout dossier confidentiel d'employeur ou de client avant de lire la moindre ligne. Ne lisez que vos propres docs projet sûres pour le public, règles rédactionnelles et cartes structurelles.

### Étape 4 : Noter à partir de vraies sondes, pas d'impressions

Mesurez un maximum de dimensions directement sur le site en ligne et les artefacts du dépôt avant d'attribuer la moindre note de `0,0` à `10,0` :

- Statut HTTP, latence et taille utile en octets par point de terminaison
- Requêtes réseau tierces (`fonts.googleapis.com`, balises d'analyse, CDN externes)
- Cohérence de navigation partagée, intégrité des liens et détection de pages orphelines sans liens entrants
- Contrôles Content Security Policy (`CSP`), `skip-to-content`, `prefers-reduced-motion` et `@media print`
- Persistance de thème sur la même origine entre sous-sites (couverture de clé `localStorage`)
- Contrôles automatisés d'hygiène rédactionnelle (fuites de jargon, densité de tirets cadratins et calques de traduction, c'est-à-dire des traductions mot à mot qui sonnent artificiellement dans la langue cible)

### Étape 5 : Calculer l'alignement et travailler la matrice à 4 quadrants

Étant donné des poids `w_i` dans `[0,00, 1,00]` et des notes `g_i` dans `[0,0, 10,0]` :

- **Part normalisée :** `p_i = w_i / sum(w)`
- **Score composite pondéré (0 à 100) :** `S = 10 * sum(p_i * g_i)`
- Le coefficient `r` de Pearson mesure la relation linéaire entre notes et poids. Le coefficient `rho` de Spearman compare leurs rangs. Aucun des deux ne mesure le temps consacré. Les notes restent des appréciations éditoriales fondées sur les contrôles.
- **Levier d'optimisation (déficit pondéré) :**

```text
deficit_i = w_i * (1 - g_i / 10)
gain_to_9.5_i = p_i * max(0, 9.5 - g_i) * 10   # points gained on 0-100 composite (9.5/10 = realistic high-craft ceiling)
```

Utiliser `9,5/10` comme plafond cible évite de poursuivre des rendements décroissants de 9,5 à 10,0 sur des dimensions déjà solides. Triez par `deficit_i` décroissant et classez chaque dimension dans quatre quadrants d'action (avec les seuils `w >= 0,70` et `g >= 8,0`) :

| Quadrant | Règle | Action |
| :--- | :--- | :--- |
| **Q1 : Optimiser maintenant** | `w >= 0.70` et `g < 8.0` | Examiner en priorité. Estimer séparément le temps nécessaire. |
| **Q2 : Protéger** | `w >= 0.70` et `g >= 8.0` | Points forts majeurs. Verrouiller par des contrôles CI pour éviter toute régression. |
| **Q3 : Geler** | `w < 0.70` et `g >= 8.0` | Déjà au-dessus de la cible. Cesser de dépenser des cycles à polir ces points. |
| **Q4 : Différer** | `w < 0.70` et `g < 8.0` | Différer volontairement jusqu'à ce que Q1 (et les principaux déficits limites) soient résorbés. |

## Étude de cas : notation de `lennertvhoy.github.io` (instantané du 2026-12-13)

*Remarque : cette section consigne une base de référence ponctuelle et une première passe d'optimisation du 2026-12-13. Plus tard le même jour, le déficit audio restant a été comblé lorsque huit compléments audio en anglais avec chapitres ont été publiés sur `Lenny_Guides` (ce site de guides).*

L'application de ce workflow en cinq étapes sur les sept dépôts servant `https://lennertvhoy.github.io/` a produit la base de référence initiale suivante :

- **Dimensions notées :** `50` (somme brute des poids `33,86`, poids moyen `0,677`)
- **Moyenne non pondérée :** `80,7 / 100` (`80,68` non arrondi)
- **Score composite pondéré :** `82,1 / 100` (`+1,4` point au-dessus du non pondéré, montrant que le travail passé favorisait déjà les priorités majeures)
- **Alignement poids-note :** Pearson `r = +0,348`, Spearman `rho = +0,489` (alignement positif modéré, freiné par six écarts précis)
- **Répartition par quadrant :** `1` en Q1 (Optimiser maintenant), `24` en Q2 (Protéger), `13` en Q3 (Geler), `12` en Q4 (Différer)

### Les 6 premières cibles d'optimisation révélées par le calcul initial

| Rang | Dimension | Poids | Note | Déficit | Gain vers 9,5 | Constat concret à l'état initial |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **Fiabilité audio** | `0.67` | `2.0` | `0.536` | `+1.48 pts` | `0/10` pages en ligne servaient de l'audio pendant que les nouveaux MP3 multi-sites étaient encore en rendu local. |
| 2 | **Persistance du thème** | `0.68` | `4.5` | `0.374` | `+1.00 pts` | Seuls `3/7` sous-sites synchronisaient une clé `localStorage` partagée ; changer de thème à l'accueil se réinitialisait en entrant sur `Lenny_Guides` ou le répertoire d'outils. |
| 3 | **Pureté zéro traçage** | `0.80` | `6.2` | `0.304` | `+0.78 pts` | **Goulot #1 de Q1.** `6/7` sous-sites faisaient 0 appel tiers, mais `Lenny_Guides` chargeait Google Fonts sur les 41 pages. |
| 4 | **Posture de sécurité** | `0.52` | `4.8` | `0.270` | `+0.72 pts` | Seul `1/7` sous-site livrait une balise méta `Content-Security-Policy`. |
| 5 | **Portée de recherche** | `0.60` | `5.8` | `0.252` | `+0.66 pts` | La recherche était éclatée entre trois index distincts (JSON d'accueil, recherche MkDocs et un filtre d'outils séparé). |
| 6 | **Taux d'orphelins** | `0.55` | `6.0` | `0.220` | `+0.57 pts` | Un sous-site interactif autonome n'avait zéro lien entrant depuis la page d'accueil ou la navigation. |

**Projection.** Portez uniquement ces six notes à 9,5 sans changer les 50 poids. Le gain calculé vaut 5,21 points et le coefficient `r` de Pearson atteint +0,526. La prévision initiale supérieure à +0,60 était trop élevée. Le tableau suivant porte sur les modifications effectivement publiées.

### Écart mesuré après la première passe d'optimisation (2026-12-13)

Après avoir exécuté une première passe d'optimisation parallèle sur six dépôts (guidée par une revue d'architecture isolée et vérifiée dans Chromium sans tête sur les sept sous-sites en ligne), cinq des six principaux écarts plus quatre gains rapides ont été mis en production (la publication de ce guide de notation faisant elle-même passer `Lenny_Guides` de 41 à 42 pages) :

| Métrique | État initial | Après 1re passe | Écart |
| :--- | :---: | :---: | :--- |
| **Composite pondéré** | `82.1 / 100` | **`86.4 / 100`** | **`+4.3 pts`** |
| **Moyenne non pondérée** | `80.7 / 100` | **`85.7 / 100`** | +5,0 points avec les moyennes affichées |
| **Q1 (Optimiser maintenant : `w >= 0.70, g < 8.0`)** | `1` | **`0`** | **Vidé (`25/25` dimensions à poids élevé >= 8.2)** |
| **Pureté zéro traçage (`w = 0.80`)** | `6.2` | **`9.6`** | `7/7` sous-sites à 0 requête tierce (Google Fonts retirées, Mermaid embarqué localement) |
| **Persistance du thème (`w = 0.68`)** | `4.5` | **`8.8`** | `5/5` sous-sites thématisés synchronisent une clé `localStorage` partagée avant affichage et entre onglets |
| **Posture de sécurité (`w = 0.52`)** | `4.8` | **`9.2`** | `7/7` sous-sites servent `<meta>` CSP avec empreintes de scripts **SHA-256** (Secure Hash Algorithm 256 bits) (0 script `unsafe-inline`) |
| **Portée de recherche (`w = 0.60`)** | `5.8` | **`8.6`** | La recherche `⌘K` d'accueil fédère à la demande les 42 pages de `Lenny_Guides` (197 entrées indexées, une requête en cache par session navigateur) |
| **Taux d'orphelins (`w = 0.55`)** | `6.0` | **`9.0`** | `0/7` sous-sites orphelins (le sous-site autonome a été relié depuis le pied de page d'accueil, la recherche `⌘K`, **`llms.txt`** [un index du site en texte brut conçu pour les lecteurs IA] et les métadonnées structurées **`JSON-LD`** [JavaScript Object Notation for Linked Data, métadonnées lisibles par machine]) |
| **Utilisabilité au clavier (`w = 0.54`)** | `7.0` | **`8.8`** | `7/7` sous-sites livrent des liens accessibles d'accès direct au contenu en premier focus |

Après la première série de corrections, la note pondérée est passée de 82,1 à 86,4 et le coefficient `r` de Pearson de +0,348 à +0,205. Plusieurs critères de moindre poids ont rattrapé les mieux notés. Avec 49 notes entre 7,2 et 9,6, la note audio de 2,0 influençait davantage la dispersion. Surveillez aussi le plus grand déficit restant. Cette page donne toutes les notes initiales et une sélection des notes suivantes.

### Ce que les chiffres ont conseillé d'arrêter de polir (Gel Q3)

Plusieurs dimensions obtenaient déjà `8,5` à `9,6` malgré des poids modérés (`0,42` à `0,66`) : **Discipline de ponctuation** (`w=0,57, g=9,6`), **Lisibilité machine** (`w=0,58, g=9,2`), **Hygiène d'exécution** (`w=0,66, g=9,1`), **Profondeur de clic** (`w=0,56, g=9,0`), **Hiérarchie typographique** (`w=0,65, g=8,8`), **Métadonnées SEO** (référencement naturel) (`w=0,62, g=8,8`) et **Stabilité de mise en page** (`w=0,42, g=8,6`). Les nommer explicitement comme gelées évite le perfectionnisme stérile.

<details markdown="1">
<summary>Tableau complet initial des 50 dimensions (poids, notes en direct, déficits et quadrants ; IA = architecture de l'information, A11y = accessibilité)</summary>

| # | Catégorie | Dimension | Poids | Part | Note | Déficit | Quadrant |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | Éditorial | Compréhensibilité | 0.98 | 2.89% | 8.6 | 0.137 | Q2 Protéger |
| 2 | Éditorial | Lisibilité | 0.75 | 2.22% | 8.4 | 0.120 | Q2 Protéger |
| 3 | Éditorial | Hygiène du jargon | 0.90 | 2.66% | 9.2 | 0.072 | Q2 Protéger |
| 4 | Éditorial | Sobriété de la prose | 0.92 | 2.72% | 9.3 | 0.064 | Q2 Protéger |
| 5 | Éditorial | Discipline de ponctuation | 0.57 | 1.68% | 9.6 | 0.023 | Q3 Geler |
| 6 | Éditorial | Naturel du néerlandais | 0.70 | 2.07% | 8.8 | 0.084 | Q2 Protéger |
| 7 | Éditorial | Survol rapide | 0.82 | 2.42% | 8.5 | 0.123 | Q2 Protéger |
| 8 | Éditorial | Densité de signal | 0.91 | 2.69% | 8.8 | 0.109 | Q2 Protéger |
| 9 | Éditorial | Cohérence terminologique | 0.74 | 2.19% | 8.7 | 0.096 | Q2 Protéger |
| 10 | Éditorial | Fraîcheur factuelle | 0.83 | 2.45% | 8.2 | 0.149 | Q2 Protéger |
| 11 | IA & Nav | Clarté du premier clic | 0.94 | 2.78% | 8.9 | 0.103 | Q2 Protéger |
| 12 | IA & Nav | Cohérence de navigation | 0.84 | 2.48% | 8.8 | 0.101 | Q2 Protéger |
| 13 | IA & Nav | Profondeur de clic | 0.56 | 1.65% | 9.0 | 0.056 | Q3 Geler |
| 14 | IA & Nav | Taux d'orphelins | 0.55 | 1.62% | 6.0 | 0.220 | Q4 Différer |
| 15 | IA & Nav | Intégrité des liens | 0.81 | 2.39% | 9.4 | 0.049 | Q2 Protéger |
| 16 | IA & Nav | Rappel de recherche | 0.71 | 2.10% | 8.3 | 0.121 | Q2 Protéger |
| 17 | IA & Nav | Portée de recherche | 0.60 | 1.77% | 5.8 | 0.252 | Q4 Différer |
| 18 | IA & Nav | Parité bilingue | 0.45 | 1.33% | 7.2 | 0.126 | Q4 Différer |
| 19 | IA & Nav | Cohésion des liens croisés | 0.78 | 2.30% | 8.6 | 0.109 | Q2 Protéger |
| 20 | IA & Nav | Ergonomie des URL | 0.28 | 0.83% | 7.4 | 0.073 | Q4 Différer |
| 21 | UX & A11y | Conformité des contrastes | 0.76 | 2.24% | 9.1 | 0.068 | Q2 Protéger |
| 22 | UX & A11y | Cohésion de palette | 0.73 | 2.16% | 9.2 | 0.058 | Q2 Protéger |
| 23 | UX & A11y | Persistance du thème | 0.68 | 2.01% | 4.5 | 0.374 | Q4 Différer |
| 24 | UX & A11y | Utilisabilité clavier | 0.54 | 1.59% | 7.0 | 0.162 | Q4 Différer |
| 25 | UX & A11y | Sémantique lecteur d'écran | 0.50 | 1.48% | 7.6 | 0.120 | Q4 Différer |
| 26 | UX & A11y | Ergonomie mobile | 0.69 | 2.04% | 8.4 | 0.110 | Q3 Geler |
| 27 | UX & A11y | Hiérarchie typographique | 0.65 | 1.92% | 8.8 | 0.078 | Q3 Geler |
| 28 | UX & A11y | Finition visuelle | 0.72 | 2.13% | 8.7 | 0.094 | Q2 Protéger |
| 29 | UX & A11y | Prêt à imprimer | 0.38 | 1.12% | 8.0 | 0.076 | Q3 Geler |
| 30 | UX & A11y | Respect des animations réduites | 0.24 | 0.71% | 6.0 | 0.096 | Q4 Différer |
| 31 | Tech & Séc | Vitesse de chargement | 0.48 | 1.42% | 8.2 | 0.086 | Q3 Geler |
| 32 | Tech & Séc | Efficacité de charge utile | 0.35 | 1.03% | 7.8 | 0.077 | Q4 Différer |
| 33 | Tech & Séc | Stabilité de mise en page | 0.42 | 1.24% | 8.6 | 0.059 | Q3 Geler |
| 34 | Tech & Séc | Pureté zéro traçage | 0.80 | 2.36% | 6.2 | 0.304 | Q1 Optimiser |
| 35 | Tech & Séc | Posture de sécurité | 0.52 | 1.54% | 4.8 | 0.270 | Q4 Différer |
| 36 | Tech & Séc | Amélioration progressive | 0.46 | 1.36% | 8.5 | 0.069 | Q3 Geler |
| 37 | Tech & Séc | Hygiène d'exécution | 0.66 | 1.95% | 9.1 | 0.059 | Q3 Geler |
| 38 | Tech & Séc | Portabilité hors ligne | 0.32 | 0.95% | 7.4 | 0.083 | Q4 Différer |
| 39 | Tech & Séc | Fiabilité audio | 0.67 | 1.98% | 2.0 | 0.536 | Q4 Différer |
| 40 | Tech & Séc | Disponibilité et santé déploiement | 0.64 | 1.89% | 8.3 | 0.109 | Q3 Geler |
| 41 | Pédagogie | Fidélité des labos | 0.86 | 2.54% | 9.0 | 0.086 | Q2 Protéger |
| 42 | Pédagogie | Réactivité interactive | 0.63 | 1.86% | 8.7 | 0.082 | Q3 Geler |
| 43 | Pédagogie | Reproductibilité | 0.89 | 2.63% | 8.5 | 0.134 | Q2 Protéger |
| 44 | Pédagogie | Rigueur des preuves | 0.96 | 2.84% | 9.1 | 0.086 | Q2 Protéger |
| 45 | Pédagogie | Prêt pour la classe | 0.79 | 2.33% | 8.5 | 0.118 | Q2 Protéger |
| 46 | Pédagogie | Caractère actionnable | 0.95 | 2.81% | 8.8 | 0.114 | Q2 Protéger |
| 47 | Pédagogie | Adéquation au public | 0.85 | 2.51% | 8.7 | 0.111 | Q2 Protéger |
| 48 | Pédagogie | Métadonnées SEO et sociales | 0.62 | 1.83% | 8.8 | 0.074 | Q3 Geler |
| 49 | Pédagogie | Lisibilité machine | 0.58 | 1.71% | 9.2 | 0.046 | Q3 Geler |
| 50 | Pédagogie | Confiance et transparence | 0.88 | 2.60% | 8.4 | 0.141 | Q2 Protéger |

</details>

### Choisir une correction pour un cours hors ligne

Comparez les lignes 28 et 38. La présentation obtient 8,7 et l’utilisation hors ligne 7,4. Avec leurs poids initiaux (0,72 et 0,32), les déficits valent 0,0936 et 0,0832. Que traiter en premier sans connexion fiable ? Enregistrez ces lignes dans `dimensions.json` puis lancez le script ci-dessous.

```json
[
  {"name": "Visual polish", "weight": 0.30, "grade": 8.7},
  {"name": "Offline portability", "weight": 0.95, "grade": 7.4}
]
```

L’utilisation hors ligne passe en tête avec 0,247 contre 0,039. Seul le public a changé. Avant de modifier les notes, coupez le réseau et demandez à un élève d’ouvrir les documents et de terminer [l’exercice d’importation](templates-and-checklists.md#first-repair).

## Calculateur prêt à copier (bibliothèque standard Python uniquement)

Enregistrez vos dimensions dans `dimensions.json` sous forme d'une liste d'entrées `{"name": "...", "weight": 0.80, "grade": 6.2}`. Enregistrez ce script sous `score_dimensions.py` et lancez `python3 score_dimensions.py dimensions.json` pour calculer le score pondéré, l'alignement `r` de Pearson et `rho` de Spearman, ainsi que le haut de la file de levier :

```python
#!/usr/bin/env python3
import json, math, sys
from pathlib import Path

def rank_avg(values: list[float]) -> list[float]:
    order = sorted(range(len(values)), key=lambda i: values[i])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        avg_rank = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[order[k]] = avg_rank
        i = j + 1
    return ranks

def pearson(xs: list[float], ys: list[float]) -> float:
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    cov = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    denom = math.sqrt(sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys))
    return cov / denom if denom else math.nan

rows = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
w_sum = sum(r["weight"] for r in rows)
if not rows or any(not 0 <= r["weight"] <= 1 or not 0 <= r["grade"] <= 10 for r in rows):
    raise SystemExit("Check weights (0..1) and grades (0..10)")
if not any(r["weight"] for r in rows):
    raise SystemExit("At least one weight must be positive")
weights = [r["weight"] for r in rows]
grades = [r["grade"] for r in rows]

weighted_100 = 10.0 * sum(r["weight"] * r["grade"] for r in rows) / w_sum
unweighted_100 = 10.0 * sum(grades) / len(grades)
pearson_r = pearson(weights, grades)
spearman_rho = pearson(rank_avg(weights), rank_avg(grades))

print(
    f"Unweighted: {unweighted_100:.1f}/100 | Weighted: {weighted_100:.1f}/100 | "
    f"Pearson r: {pearson_r:+.3f} | Spearman rho: {spearman_rho:+.3f}"
)
print("\nTop optimization targets (deficit = weight * (1 - grade/10)):")
ranked = sorted(rows, key=lambda r: -(r["weight"] * (1.0 - r["grade"] / 10.0)))
for r in ranked[:10]:
    deficit = r["weight"] * (1.0 - r["grade"] / 10.0)
    gain = (r["weight"] / w_sum) * max(0.0, 9.5 - r["grade"]) * 10.0
    print(f"  {r['name']:<28} w={r['weight']:.2f}  g={r['grade']:4.1f}  deficit={deficit:.3f}  projected_pts={gain:+.2f}")
```

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| Le `r` de Pearson baisse même après correction des principaux écarts Q1 | Restriction de plage : dès que presque toutes les dimensions se regroupent entre 8,5 et 9,5, un seul score bas restant domine la variance | Une fois Q1 tombé à zéro, suivez `max(deficit_i)` et le composite pondéré en parallèle de `r`. |
| `nan` | Poids ou notes identiques | La corrélation est indéfinie. Conservez les notes réelles et comparez les déficits. |
| Les scores paraissent élevés sur le papier alors que les vrais utilisateurs rencontrent des flux cassés | Trop de contrôles lint faciles à automatiser pondérés plus haut que les parcours utilisateurs de bout en bout | Gardez la compréhensibilité de base et les parcours utilisateurs pondérés `>= 0,85` et notez-les avec des sondes de lecteur froid. |

## Modes d'échec et limites honnêtes

- **Optimiser des indicateurs faciles :** Une dimension comme la discipline de ponctuation est triviale à automatiser jusqu'à 10/10, alors que la compréhensibilité exige un lecteur humain à froid. Ne laissez jamais un bon score de linter remplacer une lecture à voix haute de la page.
- **Biais d'auto-notation :** Si le même agent ou auteur qui a construit une fonctionnalité la note aussi de mémoire, les notes s'agglutinent autour de 8,5 à 9,5. Couplez les sondes automatisées à un relecteur indépendant qui ne voit que le site en ligne et les diffs (voir [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md)).
- **Dérive des poids dans le temps :** Les poids reflètent les objectifs du jour. Repondérez chaque fois qu'un projet change de phase (par exemple, passage de la construction initiale à la distribution en classe ou à la maintenance open-source).
- **Seuils de frontière :** Découper les quadrants à `w = 0,70` est un repère visuel, pas un mur rigide. Triez toujours le travail selon `deficit = w * (1 - g/10)` en continu afin qu'un écart `w = 0,68, g = 4,5` ne disparaisse pas derrière une coupure arbitraire.

## Modèles de prompts prêts à copier

Remplacez le texte entre `[crochets]` par votre propre surface, votre nombre de dimensions et vos fichiers de contexte sûrs. Ces prompts fonctionnent dans n'importe quelle CLI de code ou session de chat sans outillage sur mesure, et s'associent naturellement avec le modèle **Forge à plans &rarr; Rendu coûteux** (évaluer une spécification ou un plan en texte brut à bas coût avant de payer pour un build ou un rendu de présentation coûteux).

### 1. Lancer un audit qualité à dimensions pondérées

*(Correspond à [Modèles de prompts prêts à copier #28](../prompts/prompt-patterns.md#28-run-a-weighted-dimension-quality-audit).)*

```text
Audit [project surface or blueprint] using a five-step weighted-dimension pass. (1) Map every file, page, or artifact in scope. (2) Define [number of dimensions, e.g., 20 or 50] concrete, measurable quality dimensions grouped by theme, each scorable from 0.0 to 10.0 by a probe or cold-reader check. (3) Read ONLY safe project context from [safe local docs to read] (exclude secrets, credentials, and private/employer folders) to assign independent 0.00-1.00 importance weights per dimension without forcing them to sum to 1.00. (4) Grade each dimension from real checks and probes, not impressions. (5) Compute weighted deficit = weight * (1 - grade/10) with a realistic 9.5/10 ceiling, and sort every dimension into four quadrants: Q1 Optimize Now (weight >= 0.70, grade < 8.0), Q2 Protect (weight >= 0.70, grade >= 8.0), Q3 Freeze Polishing (weight < 0.70, grade >= 8.0), and Q4 Defer. Print the top 10 deficits to fix first and the explicit Q3 Freeze list to stop touching.
```

### 2. Corriger uniquement les principaux déficits Q1 et geler le polissage Q3

```text
Using [dimensions.json or audit table], plan one focused optimization pass that targets ONLY the top [3 to 5] dimensions ranked by weighted deficit = weight * (1 - grade/10), starting with Q1 (weight >= 0.70, grade < 8.0). Do NOT touch any dimension in Q3 Freeze Polishing (weight < 0.70, grade >= 8.0). For each targeted fix: state the objective probe that currently fails or scores low, apply the smallest change, re-run the probe, and verify zero regressions on Q2 Protect dimensions. Report the before/after scores, weighted composite delta, and remaining maximum deficit.
```

## Pour aller plus loin

- [Governing AI Agents, chapitre 3 : Everyday Steering & Multi-Agent Patterns](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]` : comment l'évaluation par dimensions pondérées s'articule avec l'entretien en 20 questions 0–10 et le modèle Forge à plans.
- [ProjectState v6](projectstate.md) : conserver l'état du projet et les reçus de vérification dans des fichiers plats.
- [Orchestration par vagues et routage de calcul](wave-orchestration.md) : associer scripts déterministes et vérification indépendante.
- [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md) : pourquoi les notes auto-attribuées ratent de vrais bogues.
- [Hygiène des secrets et exports de dépôts propres](../safety/secret-hygiene-and-exports.md) : exclure les données privées avant d'analyser ou de publier.
