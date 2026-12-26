---
title: Laboratoires interactifs
description: Quatre simulateurs et bancs d'essai natifs dans le navigateur pour les tests par mutation, la courbe d'oubli en répétition espacée, la consommation de tokens et les courbes de souris en 3D.
lang: fr
translation_key: labs-and-demos
---

# Laboratoires interactifs

Quatre outils interactifs dans le navigateur conçus pour tester des compromis d'ingénierie concrets. Tous quatre s'exécutent localement dans votre navigateur, sans serveur et sans pistage.

**Précision sur l’audio.** Le laboratoire compare des calendriers à nombre de révisions égal. Il ne mesure pas les heures d’étude. La courbe estime la probabilité de retrouver une réponse un jour donné. Le niveau de préparation dépend d’une évaluation distincte du travail réalisé.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/labs-overview.mp3"
  data-key="lg-labs-overview"
  data-title="What each of the 4 interactive browser labs proves"
  data-duration="176.89"
  data-chapters='[{"title":"Mutation Testing and False Green Suites","start":0.0,"end":46.35},{"title":"Cramming Against Spaced Repetition","start":46.35,"end":95.48},{"title":"Quadratic Token Burn and Quota Traps","start":95.48,"end":138.8},{"title":"Measuring Input Curves Instead of Guessing","start":138.8,"end":176.89}]'>
  <p class="lvh-audio-fallback">Compagnon audio (en anglais) : <a href="/Lenny_Guides/assets/audio/labs-overview.mp3">Télécharger le MP3</a> (activez JavaScript pour les contrôles par chapitre).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription complète de l'audio</summary>
  <h4>Tests par mutation et suites faussement vertes</h4>
  <p>Une suite de tests peut-elle afficher cent pour cent vert tout en livrant du code cassé ? Le premier laboratoire du navigateur, Vos tests attraperaient-ils ceci, prouve avec quelle facilité cela arrive.</p>
  <p>Vous confrontez dix assertions sélectionnables à huit bogues limites pré-injectés dans un exportateur CSV, comme oublier les guillemets autour d'un champ contenant une virgule, rogner des espaces significatifs ou supprimer les zéros en tête de zéro zéro sept. Les tests du cas nominal restent entièrement verts. À l'inverse, un test fragile qui compare exactement les octets bruts rejette un autre exportateur valide qui entoure chaque champ de guillemets.</p>
  <p>À retenir : testez le comportement attendu par le consommateur via un analyseur indépendant, jamais avec des cas nominaux seuls ni avec des octets de formatage exacts.</p>
  <h4>Le bachotage face à la répétition espacée</h4>
  <p>Pourquoi le bachotage semble-t-il productif la veille d'un examen tout en s'effondrant deux semaines plus tard ? Le deuxième laboratoire, le Visualiseur de préparation FSRS-5, place la dégradation de la mémoire sur une vraie chronologie.</p>
  <p>À l'aide du modèle Free Spaced Repetition Scheduler à dix-neuf paramètres, vous opposez un bachotage de dernière minute à de courtes révisions espacées et faites défiler jusqu'à trois cent soixante-cinq jours à l'avance. Le rappel chute vite après le bachotage alors que les révisions espacées aplatissent la courbe, et des filtres de préparation prudents retiennent les sujets tant que la stabilité mémorielle ne reste pas réellement élevée.</p>
  <p>À retenir : le moment de la révision compte plus que le total d'heures étudiées, et être prêt signifie le rappel prévu le jour de l'examen.</p>
  <h4>Consommation quadratique de tokens et pièges de quota</h4>
  <p>Pourquoi une longue conversation peut-elle coûter plus cher qu'une douzaine de sessions ciblées ? Le troisième laboratoire, le Simulateur de consommation de contexte et de quotas, rend le calcul indiscutable.</p>
  <p>Chaque tour renvoie tout l'historique de conversation, de sorte que les tokens d'entrée croissent de façon quadratique même pour des réponses de deux phrases. Vous pouvez aussi tester des sous-agents parallèles qui héritent d'un modèle phare, ou un retard de télémétrie de quinze minutes pendant que la jauge paraît encore verte, puis voir ce qu'économise une réinitialisation tous les cent vingt tours.</p>
  <p>À retenir : la longueur de session et les niveaux de modèles hérités vident les budgets bien plus vite que l'effort de raisonnement.</p>
  <h4>Mesurer les courbes d'entrée au lieu de deviner</h4>
  <p>Comment savoir si une courbe d'accélération souris personnalisée améliore la visée au lieu de simplement donner une sensation plus fluide ? Le quatrième laboratoire, le Banc de courbes de visée 3D, remplace l'intuition par des essais A/B avec graine reproductible.</p>
  <p>Conçu avec le démon d'accélération brute pour Wayland, il exécute un stand de tir WebGL 3D local avec verrouillage du pointeur pour comparer les courbes sur des trajectoires identiques et exporter des scores réels.</p>
  <p>À retenir : testez tout réglage de workflow ou de matériel face à une référence contrôlée avant de l'adopter.</p>
</details>

---

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="mutation-testing-lab/">
    <span class="almanac-lab-kicker">Labo 01 · Tests par mutation</span>
    <span class="almanac-lab-title">Vos tests attraperaient-ils ceci ?</span>
    <span class="almanac-lab-desc">Vos tests repèrent-ils une ligne manquante sans rejeter un fichier valide ? Essayez dix contrôles sur deux versions correctes et huit versions défectueuses.</span>
  </a>
  <a class="almanac-lab-card" href="fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Labo 02 · Répétition espacée</span>
    <span class="almanac-lab-title">Visualiseur de préparation FSRS-5</span>
    <span class="almanac-lab-desc">Modifiez la date de l’examen et comparez deux programmes de révision avec le modèle de mémoire Free Spaced Repetition Scheduler (FSRS-5).</span>
  </a>
  <a class="almanac-lab-card" href="context-burn-simulator/">
    <span class="almanac-lab-kicker">Labo 03 · Tokens et quotas</span>
    <span class="almanac-lab-title">Simulateur de consommation de contexte et de quotas</span>
    <span class="almanac-lab-desc">Comparez le coût d’un renvoi de tout l’historique avec celui d’une nouvelle discussion qui commence par un résumé.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="almanac-lab-kicker">Labo 04 · WebGL 3D · Verrouillage du pointeur (capture le curseur ; Échap pour libérer) [EN]</span>
    <span class="almanac-lab-title">Banc de courbes de visée 3D ↗</span>
    <span class="almanac-lab-desc">Banc de suivi 3D jouable avec export d'essais A/B reproductibles pour comparer la sensibilité souris et les courbes d'accélération personnalisées, conçu avec wayland-raw-accel (un outil open source de courbes souris sous Linux Wayland).</span>
  </a>
</div>

---

## Guides compagnons

- **Vérification et modes de défaillance :** [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md) · [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) · [Diagnostiquer un problème](../diagnostics/index.md)
- **Étude et routage de calcul :** [StudyState](../workflows/studystate.md) · [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md) · [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md)
- **Manuel autonome :** [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`
