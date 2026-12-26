---
title: Laboratoires interactifs
description: Quatre expériences dans votre navigateur sur une ligne manquante, les révisions, le coût des discussions et les réglages de la souris.
lang: fr
hide: [toc]
translation_key: labs-and-demos
---

# Laboratoires interactifs

**Les tests passent. Une commande peut-elle disparaître ?** L’export doit garder chaque ligne, même si deux commandes ont le même numéro de client. Un test avec une seule ligne peut manquer cette erreur.

Un navigateur avec JavaScript suffit, sans compte ni installation. Certains résultats sont en anglais. Sur un écran tactile, vous pouvez explorer la courbe de sensibilité de la souris. Les manches chronométrées nécessitent un navigateur sur ordinateur compatible avec Pointer Lock, une souris et un clavier.

[Guides compagnons](#guides-compagnons) · [Guide audio facultatif](#listen) `[EN]`

<div class="lab-directory">
  <a class="lab-entry" href="mutation-testing-lab/">
    <span class="lab-kicker">Labo 01 · Tests par mutation</span>
    <span class="lab-title">Vos tests repèrent-ils une commande manquante ?</span>
    <span class="lab-desc">Pouvez-vous repérer la ligne manquante et accepter les deux fichiers valides ? Choisissez « Test de base seul », qui détecte 0 erreur sur 8, puis ajoutez le contrôle n° 7.</span>
  </a>
  <a class="lab-entry" href="fsrs-readiness-visualizer/">
    <span class="lab-kicker">Labo 02 · Répétition espacée</span>
    <span class="lab-title">Quand réviser ?</span>
    <span class="lab-desc">Quelle est la probabilité de retrouver la réponse ? Choisissez « Comparer trois calendriers ». Gardez cinq révisions, déplacez l’examen et comparez les probabilités. Quand a eu lieu la dernière révision dans chaque cas ?</span>
  </a>
  <a class="lab-entry" href="context-burn-simulator/">
    <span class="lab-kicker">Labo 03 · Coût des échanges</span>
    <span class="lab-title">Combien coûte une longue discussion ?</span>
    <span class="lab-desc">Renvoyer tout l’historique peut rendre coûteuse même une réponse brève. Comparez une discussion continue avec une reprise tous les 120 tours. Quelles décisions le résumé doit-il conserver ?</span>
  </a>
  <a class="lab-entry" href="https://lennertvhoy.github.io/wayland-raw-accel/" target="_blank" rel="noopener">
    <span class="lab-kicker">Labo 04 · Protocole expérimental [EN]</span>
    <span class="lab-title">Suivez une cible mobile ↗</span>
    <span class="lab-desc">Comparez une sensibilité fixe et une sensibilité variable sur la même trajectoire. Utilisez une souris et un navigateur sur ordinateur capable de capturer le pointeur (Pointer Lock). Appuyez sur Échap pour le libérer.</span>
  </a>
</div>

## Guides compagnons

- **Vérification et modes de défaillance** · [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md) · [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) · [Diagnostiquer un problème](../diagnostics/index.md)
- **Étude et routage de calcul** · [StudyState, un outil de planification des révisions](../workflows/studystate.md) · [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md) · [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md)
- **Manuel autonome** · [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

## Guide audio { #listen }

Dans cette visite audio en anglais, deux fichiers se présentent différemment. Lequel accepteriez-vous ?

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/labs-overview.mp3"
  data-key="lg-labs-overview"
  data-title="Quatre expériences à faire dans votre navigateur"
  data-duration="147.586"
  data-chapters='[{"title":"La ligne manquante","start":0.0,"end":56.248},{"title":"Cinq révisions selon deux calendriers","start":56.248,"end":91.278},{"title":"Le coût d’une réponse courte","start":91.278,"end":119.012},{"title":"Comment comparer deux réglages de souris","start":119.012,"end":147.586}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/labs-overview.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>La ligne manquante</h4>
  <p>Tous les tests passent, mais une ligne de données a disparu. Comment l’expliquer ? Dans le premier labo, deux lignes portent le numéro 7. L’une contient la lettre a, l’autre la lettre b. Le programme d’export ne garde qu’une ligne par numéro. Avec une seule ligne en entrée, le test ne peut jamais repérer cette erreur.</p>
  <p>Commencez par le test de base qui ne détecte aucune erreur. Ajoutez le contrôle numéro 7. Il relit le fichier et vérifie que les deux valeurs figurent toujours dans l’ordre initial.</p>
  <p>Comparez maintenant deux fichiers de valeurs séparées par des virgules. Un programme met tous les champs entre guillemets. L’autre ne le fait que si nécessaire, par exemple pour un nom contenant une virgule. Quel fichier est correct ?</p>
  <p><em>Pause de 2 secondes.</em></p>
  <p>Les deux peuvent l’être. Relisez les lignes avec un autre programme et comparez les valeurs obtenues. Si les deux écritures sont permises, exiger des fichiers identiques au moindre octet près ferait rejeter un fichier valide.</p>
  <h4>Cinq révisions selon deux calendriers</h4>
  <p>Dans le labo sur la mémoire, essayez cinq révisions avec les mêmes évaluations pour les deux calendriers. L’un rapproche les révisions, l’autre les espace. Déplacez la date de l’examen et comparez les probabilités estimées de retrouver la réponse ce jour-là.</p>
  <p>Vérifiez quand chaque calendrier a présenté la question pour la dernière fois. Une révision plus récente peut influencer la comparaison. Le labo compte les révisions sans mesurer les heures d’étude. Le planificateur évalue séparément votre préparation à partir de travaux corrigés. Aucun des deux scores ne vous donne votre note d’examen.</p>
  <h4>Le coût d’une réponse courte</h4>
  <p>Le simulateur de discussion compte les jetons, les fragments de texte que traite le modèle. Imaginez que chaque demande contienne tous les messages précédents. Même une réponse d’un mot peut alors nécessiter un long texte en entrée.</p>
  <p>Modifiez le nombre d’échanges. Comparez cette estimation avec celle d’une nouvelle discussion qui commence par un résumé. Vérifiez ce que le service transmet, réutilise et facture avant de prendre l’écart pour une économie possible.</p>
  <h4>Comment comparer deux réglages de souris</h4>
  <p>Pour la dernière expérience, utilisez une souris et un navigateur sur ordinateur capable de capturer le pointeur. Appuyez sur Échap pour le libérer.</p>
  <p>Suivez une cible mobile avec une sensibilité fixe, puis avec une sensibilité qui augmente quand vous accélérez le mouvement. Gardez la même valeur de départ, le nombre qui permet de reproduire la trajectoire. Alternez les réglages sur plusieurs essais et comparez le temps moyen passé sur la cible. Choisiriez-vous encore le réglage qui vous semblait le plus agréable au premier essai ?</p>
</details>
