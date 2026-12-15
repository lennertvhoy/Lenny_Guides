---
title: Lenny Guides
description: Guides pratiques, listes de vérification pour le dépannage et laboratoires dans le navigateur pour le codage avec agents IA, les systèmes Linux, l'IA locale et l'enseignement informatique.
lang: fr
translation_key: home-index
---

# Lenny Guides

Ni enthousiasme aveugle ni refus en bloc : des workflows pratiques en fichiers simples, des exercices de classe, des configurations Linux, des laboratoires dans le navigateur et des contrôles de panne qui gardent le jugement humain aux commandes pendant que l'IA accomplit un vrai travail. Tout ici repose sur de simples fichiers Markdown et YAML que vous pouvez lire, tester et adapter sur votre propre machine.

<div class="almanac-hub-strip">
  <span>Fait partie de <a href="https://lennertvhoy.github.io/">lennertvhoy.github.io</a> · <a href="https://github.com/lennertvhoy/Lenny_Guides">Code source sur GitHub</a> <code>[EN]</code></span>
  <span><a href="https://lennertvhoy.github.io/Lenny_Guides/feed.xml">Flux Atom</a> <code>[EN]</code> · <a href="https://lennertvhoy.github.io/Lenny_Guides/llms.txt">llms.txt</a> <code>[EN]</code></span>
</div>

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

## Guides autonomes à la une

- **[Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]` :** Manuel pratique en 10 chapitres avec 38 modèles de prompts sélectionnés (avec PDF imprimable et visite guidée audio) sur le pilotage des agents de codage par fichiers simples, vérificateurs indépendants et limites de quota réelles.
- **[Délégation consciente](essays/conscious-delegation.md) et [Boîte à outils IA pour la classe](teaching/classroom-ai-toolkit.md) :** Le pilier consacré au jugement humain et à l'enseignement, avec le test de la carte en 5 questions, le contrôle de la dette cognitive (livrer du travail fluide que vous ne savez plus expliquer ni déboguer vous-même), les vraies limites face à la bureaucratie factice, 7 exercices en classe, 4 contrôles oraux et 3 modèles de politique IA.
- **[Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]` :** Retour d'expérience étape par étape sur l'exécution d'un agent autonome local sur un GPU grand public avec tout le trafic sortant routé strictement via Tor.

---

## Commencer par votre problème

Choisissez la section correspondant à ce qui a cassé ou à ce que vous souhaitez mettre en place :

- **Quelque chose vient de casser et vous voulez la première vérification :** Ouvrez **[Diagnostiquer un problème](diagnostics/index.md)** pour relier directement 19 pannes courantes à leur première vérification déterministe.
- **Un agent consomme trop de quota, ignore des règles ou valide des tests faibles :** Lisez [Sept modes de défaillance réels des agents IA](prompts/agent-failure-modes.md) et [Le problème du vérificateur corrélé](prompts/correlated-verifier-problem.md), puis utilisez [Modèles de prompts prêts à copier](prompts/prompt-patterns.md) et [Techniques de prompting sur le terrain](prompts/field-prompting-techniques.md).
- **Vous voulez que les agents conservent l'état d'un projet ou d'une étude dans des fichiers simples :** Choisissez [ProjectState](workflows/projectstate.md) pour les projets logiciels, [StudyState](workflows/studystate.md) pour **FSRS-5** (Free Spaced Repetition Scheduler, un modèle open source de répétition espacée), [Orchestration par vagues](workflows/wave-orchestration.md) pour les lots de travailleurs en parallèle, [Fusions parallèles sûres et quarantaine](workflows/parallel-git-merges-and-quarantine.md) pour les fusions Git en magasin d'objets et les quarantaines de nettoyage de 14 jours, [Planification de file d'attente et santé anti-blocage](workflows/queue-scheduling-and-anti-stall.md) pour des métriques de file honnêtes et le routage par tranche de quota, [Compétences réutilisables](workflows/reusable-skills.md) pour les workflows CLI partagés, [Notation pondérée par dimension](workflows/weighted-dimension-grading.md) pour prioriser les écarts de qualité entre plusieurs dépôts, ou [Modèles de départ et listes de vérification](workflows/templates-and-checklists.md).
- **Vous avez besoin de règles claires sur quoi déléguer, comment fonctionnent les modèles et quoi verrouiller :** Lisez [Délégation consciente](essays/conscious-delegation.md), [Des tortues jusqu'au silicium](essays/turtles-to-silicon.md) (suivre un prompt jusqu'à la bande passante mémoire du GPU et aux portes logiques), [Limites de sécurité](safety/boundaries.md), [Hygiène des secrets et exports](safety/secret-hygiene-and-exports.md), [Isolation des données et boîtes d'envoi tolérantes aux pannes](safety/data-isolation-and-crash-safe-outbox.md) (domaines de confiance séparés, triage entrant sans outil et files sortantes sans doublon), et [Bureau Hyprland sans affichage pour agents GUI](safety/headless-agent-desktop.md) (utilisant Hyprland, un gestionnaire de fenêtres Wayland).
- **Vous réglez Linux, des VPN, la synthèse vocale locale (TTS) sur GPU ou des serveurs MCP (Model Context Protocol) :** Commencez par [Routage local contre cloud](local-ai/local-vs-cloud-routing.md), [TTS local sous ROCm et VRAM](local-ai/rocm-local-tts-and-vram.md) (pile de calcul GPU open source d'AMD et limites de mémoire vidéo), [Serveurs MCP sans dépendance](local-ai/building-zero-dep-mcp-servers.md), [Mémoire SQLite partagée et MCP de brief de session](local-ai/shared-sqlite-memory-mcp.md) (un serveur mémoire local SQLite plein texte partagé entre CLI de codage), [Mullvad VPN et Tailscale](linux/mullvad-and-tailscale.md), [Sauvegardes et survie du disque](linux/backups-and-disk-survival.md), ou [Cohabitation jeu et isolation par cgroups](linux/gaming-coexistence-and-x3d.md) (groupes de contrôle Linux pour limiter les ressources).
- **Vous enseignez l'informatique ou cherchez une configuration propre pour les étudiants :** Commencez par [Boîte à outils IA pour la classe](teaching/classroom-ai-toolkit.md), [Travaux pratiques et listes de vérification](teaching/hands-on-labs-and-checklists.md), [Configuration étudiant](getting-started/student-setup.md), [Tailscale](guides/tailscale.md) et [Termux](guides/termux.md).

---

## Laboratoires interactifs

Quatre outils exécutables directement dans votre navigateur, sans serveur ni pistage (voir [Tous les laboratoires interactifs](interactive/index.md)) :

<div class="almanac-lab-grid">
  <a class="almanac-lab-card" href="interactive/mutation-testing-lab/">
    <span class="almanac-lab-kicker">Labo 01 · Tests par mutation</span>
    <span class="almanac-lab-title">Vos tests attraperaient-ils ceci ?</span>
    <span class="almanac-lab-desc">Injectez 8 bogues réels dans un exportateur CSV, observez comment des tests faibles restent verts et repérez les assertions fragiles qui échouent sur une sortie valide.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/fsrs-readiness-visualizer/">
    <span class="almanac-lab-kicker">Labo 02 · Répétition espacée</span>
    <span class="almanac-lab-title">Visualiseur de préparation FSRS-5</span>
    <span class="almanac-lab-desc">Comparez le bachotage à la révision espacée le jour de l'examen, examinez les courbes d'oubli FSRS-5 et avancez jusqu'à 365 jours.</span>
  </a>
  <a class="almanac-lab-card" href="interactive/context-burn-simulator/">
    <span class="almanac-lab-kicker">Labo 03 · Tokens et quotas</span>
    <span class="almanac-lab-title">Simulateur de consommation de contexte et de quotas</span>
    <span class="almanac-lab-desc">Modélisez pourquoi les longs chats brûlent des tokens de façon quadratique, comparez le coût API aux quotas glissants et testez les réinitialisations à 120 tours.</span>
  </a>
  <a class="almanac-lab-card" href="https://lennertvhoy.github.io/wayland-raw-accel/">
    <span class="almanac-lab-kicker">Labo 04 · Banc de mesure 3D</span>
    <span class="almanac-lab-title">Banc de courbes de visée 3D [EN]</span>
    <span class="almanac-lab-desc">Testez des courbes personnalisées d'accélération de souris directement sur un stand de tir WebGL 3D conçu avec wayland-raw-accel (utilitaire d'accélération souris sous Linux Wayland).</span>
  </a>
</div>

---

## Comment ces guides sont rédigés

1. **Des mesures concrètes plutôt que des affirmations vagues :** Les durées, nombres de tokens, consommations de mémoire vidéo GPU (VRAM) et taux d'échec proviennent d'exécutions réelles.
2. **Des exemples publiables sans risque :** Aucun identifiant, nom d'hôte personnel ou route privée n'apparaît dans les configurations ou les scripts.
3. **Des explications par l'échec d'abord :** Chaque drapeau ou contrainte non évidente explique précisément ce qui casse lorsqu'on l'omet.

*Tous les 36 guides de ce site (ainsi que les 19 diagnostics) sont disponibles en anglais, en néerlandais et en français via le sélecteur de langue. Les compagnons audio des pages qui en proposent restent enregistrés en anglais, avec leur transcription complète traduite en français juste en dessous.*
