---
title: Lenny Guides
description: Guides pratiques, listes de vérification pour le dépannage et laboratoires dans le navigateur pour le codage avec agents IA, les systèmes Linux, l'IA locale et l'enseignement informatique.
lang: fr
hide: [toc]
translation_key: home-index
---

# Guides { #lenny-guides }

Quand se fier à une IA ? Découvrez comment fonctionne un modèle de langage, puis trouvez une erreur passée inaperçue. Un navigateur suffit.

[Thèmes](#choisissez-votre-question) · [Dépannage](diagnostics/index.md) · [Écouter](#listen) `[EN]`

## Votre première expérience

<div class="learning-path" markdown="1">

1. [Comment un modèle traite vos mots](essays/turtles-to-silicon.md)
   Pourquoi « fais plus court » fonctionne-t-il dans une conversation et pas dans une autre ?
2. [Que vérifier avant de déléguer ?](essays/conscious-delegation.md)
   Examinez une règle de routeur qui autorise des centaines d’ordinateurs au lieu de deux.
3. [Essayer le labo de tests](interactive/mutation-testing-lab.md)
   Activez un contrôle pour détecter la ligne manquante dans un fichier exporté.
4. [Pourquoi deux contrôles ratent la même erreur](prompts/correlated-verifier-problem.md)
   Comparez tests visibles et tests cachés dans une étude sur les agents IA.

</div>

## Choisissez votre question

<div class="guide-row" markdown="1">

### Pourquoi mes tests ont-ils raté une erreur ?

- [Ce que les tests cachés ont révélé](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]`
- [Sept incidents mesurés](prompts/agent-failure-modes.md)
- [Guide de supervision des agents de programmation](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]`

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

## Écouter l’introduction { #listen }

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/guides-overview.mp3"
  data-key="lg-guides-overview"
  data-title="Comment utiliser ces guides, diagnostics et workflows [EN]"
  data-duration="180.75"
  data-chapters='[{"title":"Partir de ce qui a cassé","start":0.0,"end":57.15},{"title":"Des fichiers simples plutôt que la mémoire du chat","start":57.15,"end":119.17},{"title":"Tester les hypothèses avec des preuves concrètes","start":119.17,"end":180.75}]'>
  <p class="lvh-audio-fallback">Compagnon audio (en anglais) : <a href="/Lenny_Guides/assets/audio/guides-overview.mp3">Télécharger le MP3</a> (activez JavaScript pour les contrôles par chapitre).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription complète de l'audio</summary>
  <h4>Partir de ce qui a cassé</h4>
  <p>Comment utiliser un manuel technique sans lire trente pages dont vous n'avez pas besoin aujourd'hui ? Partez de la panne devant vous, pas d'une table des matières.</p>
  <p>Imaginez que votre agent de codage vient de brûler la moitié de votre quota glissant en vingt minutes, qu'il a ignoré une règle donnée dix tours plus tôt, ou qu'il a fait passer tous les tests unitaires tout en cassant l'application réelle. Vous n'avez pas besoin de conseils généraux sur l'art du prompt. Il vous faut une première vérification déterministe qui distingue une erreur du modèle d'un problème de plomberie logicielle. C'est pourquoi ces guides s'ouvrent sur une carte de diagnostic par symptôme couvrant dix-neuf pannes courantes entre agents, vérification de tests, systèmes Linux et configurations de cours.</p>
  <p>À retenir : traitez ce site comme un banc de dépannage, pas comme un manuel scolaire. Nommez d'abord la panne exacte, lancez une vérification concrète, puis ne lisez que le guide lié à la cause que vous venez de prouver.</p>
  <h4>Des fichiers simples plutôt que la mémoire du chat</h4>
  <p>Pourquoi ces méthodes insistent-elles autant sur de simples fichiers Markdown et YAML au lieu de faire confiance aux longs historiques de discussion ? Parce que les modèles de langage sont sans état, et que les longues conversations se dégradent en silence.</p>
  <p>Lorsque vous laissez des règles, l'avancement d'un projet ou une progression d'étude coincés dans une fenêtre de chat, trois problèmes surviennent. Les contraintes anciennes sortent du champ d'attention, le renvoi complet de l'historique à chaque tour épuise votre quota, et une nouvelle session repart à l'aveugle. Déplacer l'état du projet, le calendrier de répétition espacée et les notes de relais dans de petits fichiers bruts au sein de votre dépôt résout ces trois problèmes. Vous pouvez les inspecter avec des outils standards, comparer leurs différences dans Git et les confier à un agent neuf sans aucun bagage de conversation.</p>
  <p>À retenir : si une règle, une mise à jour de statut ou un point d'étape compte encore demain, sortez-le du chat et écrivez-le sur disque dans un fichier simple.</p>
  <h4>Tester les hypothèses avec des preuves concrètes</h4>
  <p>Qu'est-ce qui distingue un guide d'ingénierie utile d'un billet d'opinion ? Des chiffres reproductibles et des expériences que vous pouvez casser vous-même.</p>
  <p>Chaque configuration présentée ici, de la mémoire SQLite partagée, des fusions Git parallèles sûres et des files d'envoi résistantes aux plantages jusqu'à la synthèse vocale locale sur GPU, aux tunnels VPN sélectifs et aux grilles d'évaluation IA en classe, documente ce qui casse réellement quand on omet un drapeau ou qu'on suit un raccourci. Les trente-six guides sont tous disponibles en anglais, en néerlandais et en français, et quatre laboratoires locaux dans le navigateur permettent d'injecter des bogues dans une suite de tests verte, de comparer le bachotage à la répétition espacée, de modéliser la consommation quadratique de tokens ou de tester des courbes d'accélération souris sans aucun pistage.</p>
  <p>À retenir : ne croyez aucune règle sur parole. Choisissez une habitude sur laquelle vous comptez aujourd'hui, mettez-la à l'épreuve d'un vrai cas de panne ou d'un laboratoire du navigateur, et ne gardez que ce qui résiste.</p>
</details>

## Comment ces guides sont rédigés

1. **Des mesures concrètes plutôt que des affirmations vagues :** Les durées, nombres de tokens, consommations de mémoire vidéo GPU (VRAM) et taux d'échec proviennent d'exécutions réelles.
2. **Des exemples publiables sans risque :** Aucun identifiant, nom d'hôte personnel ou route privée n'apparaît dans les configurations ou les scripts.
3. **Des explications par l'échec d'abord :** Chaque drapeau ou contrainte non évidente explique précisément ce qui casse lorsqu'on l'omet.

*Tous les 36 guides de ce site (ainsi que les 19 diagnostics) sont disponibles en anglais, en néerlandais et en français via le sélecteur de langue. Les compagnons audio des pages qui en proposent restent enregistrés en anglais, avec leur transcription complète traduite en français juste en dessous.*
