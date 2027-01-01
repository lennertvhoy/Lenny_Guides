---
title: Lenny Guides
description: Guides pratiques, listes de vérification pour le dépannage et laboratoires dans le navigateur pour le codage avec agents IA, les systèmes Linux, l'IA locale et l'enseignement informatique.
lang: fr
hide: [toc]
translation_key: home-index
---

<div class="guide-opening" markdown="1">
<div class="guide-intro" markdown="1">

# Guides { #lenny-guides }

Quand peut-on se fier à une réponse de l’IA ? Avant de la lire, demandez-vous ce qu’elle devrait contenir. Essayez les quatre exemples et cherchez ce que l’assistant a oublié. Un navigateur suffit.

[Thèmes](#choisissez-votre-question) · [Dépannage](diagnostics/index.md) · [Écouter](#listen) `[EN]`

</div>
<div class="guide-lessons" markdown="1">

## Votre première expérience

<div class="learning-path" markdown="1">

1. [De quel contexte le modèle a-t-il besoin ?](essays/turtles-to-silicon.md)
   Pourquoi la consigne « Raccourcis-la » fonctionne-t-elle dans une seule des deux discussions ?
2. [Que vérifier avant de déléguer ?](essays/conscious-delegation.md)
   Vous voulez autoriser deux ordinateurs. La règle couvre 256 adresses. Que se passe-t-il si vous essayez avec un troisième ordinateur ?
3. [Essayer le labo de tests](interactive/mutation-testing-lab.md)
   Il manque une ligne dans le fichier exporté. Quel contrôle le détectera ? Faites le test.
4. [Pourquoi deux contrôles ratent la même erreur](prompts/correlated-verifier-problem.md)
   Comparez tests visibles et tests cachés dans une étude sur les agents IA.

</div>
</div>
</div>

**Un navigateur suffit pour la séance.** Lisez ensemble les deux premiers exemples. Que désigne « la » ? Quel troisième poste correspond aussi à la règle ? Arrêtez-vous dès que vous pouvez expliquer une erreur passée inaperçue et proposer un contrôle qui la révèle.

## Choisissez votre question

<div class="guide-row" markdown="1">

### Pourquoi mes tests ont-ils raté une erreur ?

- [Ce que les tests cachés ont révélé](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]`
- [Sept incidents mesurés](prompts/agent-failure-modes.md)
- [Quand l’IA écrit le code, que reste-t-il à décider ? (chapitre 9)](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`
- [Confier une première tâche à un assistant (chapitre 10)](https://lennertvhoy.github.io/governing-ai-agents/#ch10) `[EN]`
- [Le guide complet pour superviser les agents IA](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

</div>

<div class="guide-row" markdown="1">

### Que puis-je déléguer à l’IA ?

- [Définir les autorisations](safety/boundaries.md)
- [Protéger les secrets lors d’un export](safety/secret-hygiene-and-exports.md)
- [Éviter les doubles envois](safety/data-isolation-and-crash-safe-outbox.md)

</div>

<div class="guide-row" markdown="1">

### Comment lancer une séance de programmation ?

- [Fichiers de départ](workflows/templates-and-checklists.md)
- [Consignes initiales](prompts/prompt-patterns.md)
- [Rectifier en cours de route](prompts/field-prompting-techniques.md)
- [Réutiliser une procédure](workflows/reusable-skills.md)

</div>

<div class="guide-row" markdown="1">

### Que faut-il conserver entre deux sessions ?

- [Suivre les modifications du logiciel avec ProjectState](workflows/projectstate.md)
- [Planifier les révisions avec StudyState](workflows/studystate.md)
- [Que faire si une demande payante est interrompue ?](https://lennertvhoy.github.io/stateport-recovery/) `[EN]`

</div>

<div class="guide-row" markdown="1">

### Comment coordonner plusieurs agents ?

- [Classer les priorités](workflows/weighted-dimension-grading.md)
- [Répartir le travail](workflows/wave-orchestration.md)
- [Repérer une file bloquée](workflows/queue-scheduling-and-anti-stall.md)
- [Fusionner les modifications](workflows/parallel-git-merges-and-quarantine.md)

</div>

<div class="guide-row" markdown="1">

### Puis-je utiliser un modèle sur mon ordinateur ?

- [Choisir entre calcul local et cloud](local-ai/local-vs-cloud-routing.md)
- [Synthèse vocale sur carte graphique AMD](local-ai/rocm-local-tts-and-vram.md)

</div>

<div class="guide-row" markdown="1">

### Comment relier un agent à des outils ?

- [Créer un serveur d’outils en Python](local-ai/building-zero-dep-mcp-servers.md)
- [Partager une base de données consultable](local-ai/shared-sqlite-memory-mcp.md)
- [Isoler un bureau Linux](safety/headless-agent-desktop.md)

</div>

<div class="guide-row" markdown="1">

### Comment faire cohabiter des services Linux ?

- [Acheminer le trafic avec Mullvad et Tailscale](linux/mullvad-and-tailscale.md)
- [Tester un agent sur le réseau anonyme Tor](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]`
- [Restaurer une sauvegarde](linux/backups-and-disk-survival.md)
- [Limiter les tâches de fond](linux/gaming-coexistence-and-x3d.md)

</div>

<div class="guide-row" markdown="1">

### Comment préparer un cours ?

- [Évaluer un travail réalisé avec l’IA](teaching/classroom-ai-toolkit.md)
- [Préparer des travaux pratiques](teaching/hands-on-labs-and-checklists.md)
- [Préparer un poste de travail](getting-started/student-setup.md)
- [Réseau privé avec Tailscale](guides/tailscale.md)
- [Terminal Android avec Termux](guides/termux.md)

</div>

## Laboratoires interactifs

Comparez deux calendriers de révision, testez un export, estimez le coût d’une conversation ou essayez une courbe d’accélération de souris. [Ouvrez les quatre labos](interactive/index.md) dans votre navigateur avec JavaScript, sans compte.

[Parcours de lecture et sources](https://lennertvhoy.github.io/Lenny_Guides/reference/) `[EN]`

## Écouter l’introduction { #listen }

**Pourquoi une réponse brève peut-elle consommer autant de quota ?** L’application peut renvoyer tout l’historique. Comparez [l’entrée hors cache à la sortie générée](prompts/agent-failure-modes.md#resends). Dans un cas, une réponse de 121 jetons (fragments de texte) a demandé environ 38 000 jetons en entrée. Réessayez dans une nouvelle discussion avec un bref résumé. Si l’entrée diminue et que la réponse reste valable, raccourcissez l’historique avant de changer de modèle.

L’introduction est enregistrée en anglais. Le texte sous le lecteur en est la traduction. Le total des pages inclut les travaux pratiques.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="Pourquoi une réponse courte entame-t-elle autant votre quota ?"
  data-duration="111.836"
  data-chapters='[{"title":"Partez du symptôme","start":0.0,"end":38.248},{"title":"Vérifiez une hypothèse","start":38.248,"end":82.518},{"title":"Laissez un contrôle reproductible","start":82.518,"end":111.836}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Partez du symptôme</h4>
  <p>Votre assistant de programmation répond « Terminé ». Un seul mot. Pourtant, la jauge de consommation vient de bondir. Faut-il changer de modèle ?</p>
  <p>Dans le guide de dépannage, cherchez le cas d’une petite modification qui a mobilisé beaucoup de contexte. Consultez le relevé de cette demande. Comparez le nombre de nouveaux jetons en entrée au nombre de jetons en sortie. Un jeton est un fragment de texte traité par le modèle. Les nouveaux jetons en entrée sont ceux que le service indique comme absents du cache.</p>
  <p>Imaginez vingt mille nouveaux jetons en entrée et seulement dix en sortie. La réponse est courte. Que contenait donc la demande ?</p>
  <h4>Vérifiez une hypothèse</h4>
  <p>L’application a peut-être inclus une longue discussion ou le résultat volumineux d’un outil. Les chiffres seuls ne permettent pas de trancher. Consultez le détail de la demande si possible. Posez ensuite la même question dans une nouvelle discussion avec un bref résumé. Gardez le même modèle, les mêmes outils et la même tâche.</p>
  <p>Comparez les chiffres. Le nombre de nouveaux jetons en entrée a-t-il diminué ? La réponse a-t-elle passé le même contrôle ? Si oui, essayez une courte note de relais la prochaine fois. Si le volume reste élevé, regardez quels fichiers et quelles descriptions d’outils accompagnent chaque demande.</p>
  <p>Si vous disposez seulement d’une jauge, vérifiez l’heure de sa mise à jour et si d’autres tâches partagent le quota. Un bond de la jauge ne suffit pas à déterminer le coût d’une réponse.</p>
  <h4>Laissez un contrôle reproductible</h4>
  <p>Préparez un court fichier texte pour la prochaine session. Notez la tâche, le modèle, les outils, la question exacte, les deux paires de chiffres et le contrôle effectué. Écartez les données privées.</p>
  <p>Par exemple, pour corriger un export, précisez que deux lignes portant le même numéro doivent rester dans leur ordre initial. La prochaine session pourra refaire ce contrôle avant de retenir la consigne plus courte. Vous pourrez ainsi vérifier si une demande plus légère suffit pour accomplir la tâche.</p>
</details>

## Comment ces guides sont rédigés

1. **Des mesures concrètes plutôt que des affirmations vagues :** Les durées, nombres de tokens, consommations de mémoire vidéo GPU (VRAM) et taux d'échec proviennent d'exécutions réelles.
2. **Des exemples publiables sans risque :** Aucun identifiant, nom d'hôte personnel ou route privée n'apparaît dans les configurations ou les scripts.
3. **Des explications par l'échec d'abord :** Chaque drapeau ou contrainte non évidente explique précisément ce qui casse lorsqu'on l'omet.

*Le sélecteur de langue permet de lire les guides en français, en anglais ou en néerlandais.*
