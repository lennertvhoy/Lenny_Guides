---
title: "Des tortues jusqu'au silicium : de ChatGPT aux portes logiques"
description: Un modèle mental en langage simple suivant un seul prompt depuis l'interface de chat et les tokens jusqu'à l'attention, la bande passante mémoire du GPU et les transistors sur silicium, puis le trajet retour.
---

# Des tortues jusqu'au silicium : de ChatGPT aux portes logiques

La plupart des explications sur l'IA moderne commettent l'une de ces deux erreurs. Soit elles présentent la fenêtre de chat comme une personne qui réfléchit dans une boîte, soit elles attaquent avec du calcul matriciel et perdent quiconque voulait simplement un modèle mental opérationnel.

La règle ici est **l'intuition avant les formules**. Vous n'avez pas besoin de mémoriser les équations de rétropropagation pour cesser de traiter les modèles de langage comme de la magie, pas plus que vous n'avez besoin de concevoir un compilateur pour comprendre ce que fait un shell quand vous appuyez sur Entrée. Il suffit de soulever chaque couche juste assez pour voir ce qu'elle déplace, stocke et arbitre réellement.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3"
  data-key="lg-turtles-to-silicon"
  data-title="From Stateless Chat Loop Down to GPU Memory Bandwidth"
  data-duration="358.7"
  data-chapters='[{"title":"Stateless APIs and Goldfish With PhDs","start":0.0,"end":72.93},{"title":"Tokens, Embeddings, and Attention Without Magic","start":72.93,"end":196.59},{"title":"Why GPU Inference Hits Memory Bandwidth First","start":196.59,"end":277.1},{"title":"Down to Silicon and Back Up to Human Judgment","start":277.1,"end":358.7}]'>
  <p class="lvh-audio-fallback">Compagnon audio (en anglais) : <a href="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3">Télécharger le MP3</a> (activez JavaScript pour les contrôles par chapitre).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription complète de l'audio</summary>
  <h4>API sans état et poissons rouges docteurs</h4>
  <p>Quand un assistant de chat se souvient de ce que vous avez tapé dix minutes plus tôt, où cette mémoire est-elle stockée ? Pas dans le réseau de neurones.</p>
  <p>Un point de terminaison d'API LLM est sans état. Entre votre deuxième et votre troisième message, les poids du modèle ont oublié votre existence. Toute continuité apparente vient de l'échafaudage autour : votre onglet de navigateur ou CLI terminal regroupe le prompt système, les définitions d'outils, les fichiers récupérés et la transcription de la conversation jusque-là, puis envoie le tout dans une nouvelle requête HTTP. Comme les fenêtres de contexte sont finies, les tours anciens finissent par être écartés ou résumés par un autre prompt.</p>
  <p>Livrés à eux-mêmes, les poids du modèle se comportent comme des poissons rouges titulaires d'un doctorat : un savoir statique immense figé à l'entraînement, aucune mémoire vive à moins que des fichiers simples, des bases de données ou un harnais ne réinjectent l'état dans la requête suivante.</p>
  <p>À retenir : les chats ne donnent pas de mémoire durable aux modèles. La continuité vit dans des fichiers et des harnais hors des poids, ce qui explique pourquoi un état en fichiers simples bat la confiance dans l'historique de discussion.</p>
  <h4>Tokens, plongements et attention sans magie</h4>
  <p>Que devient votre prompt dès qu'il atteint le serveur ? Il passe du texte à des identifiants entiers, des coordonnées et un routage pondéré du contexte.</p>
  <p>D'abord, un tokenizeur découpe le texte en segments de sous-mots issus d'un vocabulaire fixe d'environ trente-deux mille à cent vingt-huit mille entrées et remplace chaque segment par un entier. Les mots anglais courants reçoivent un seul identifiant ; les mots rares, l'indentation et les mots non anglais se fragmentent. Comme le modèle ne voit jamais les caractères individuels, compter les lettres d'un mot échoue facilement, et nettoyer le HTML superflu économise aussitôt des tokens.</p>
  <p>Ensuite, une table de correspondance des plongements associe chaque identifiant à un vecteur dense de nombres à virgule flottante, plaçant les tokens proches par leur contexte dans des zones voisines où des directions géométriques encodent des motifs comme singulier contre pluriel ou code contre prose. Puis des dizaines de couches Transformer empilées exécutent l'auto-attention pour lever l'ambiguïté de mots comme « banque » ou « courir » selon le contexte. Chaque token se projette en une Requête demandant ce dont il a besoin, une Clé annonçant ce qu'il propose et une Valeur transmettant le signal. Comparer les requêtes aux clés précédentes pondère la force avec laquelle un pronom en position quarante tire son sens d'un nom en position quatre. Une couche feed-forward transforme chaque position et l'ajoute à un flux résiduel continu.</p>
  <p>Après trente-deux, soixante-quatre ou plus de quatre-vingts couches, le vecteur final attribue un score à chaque token du vocabulaire ; un échantillonneur choisit un token suivant, l'ajoute et relance toute la passe avant. Remarquez ce qui manque : aucun vérificateur de faits interne, aucun simulateur et aucune alarme quand le modèle devine.</p>
  <p>À retenir : les hallucinations ne sont pas des personnalités menteuses ; ce sont des suites statistiquement plausibles produites sans vérité de terrain dans le contexte.</p>
  <h4>Pourquoi l'inférence GPU bute d'abord sur la bande passante mémoire</h4>
  <p>Quand vous exécutez un modèle localement sur votre GPU, qu'est-ce qui fixe vos tokens par seconde ? La plupart des développeurs répondent la puissance de calcul brute en virgule flottante. En réalité, la génération en flux unique est généralement limitée par la bande passante mémoire.</p>
  <p>L'ingestion du prompt traite tous les tokens d'entrée ensemble avec des multiplications matrice par matrice qui occupent les cœurs de calcul. La génération token par token est différente : pour chaque token émis, le GPU doit faire défiler des dizaines de gigaoctets de poids depuis la VRAM à travers ses unités de calcul, effectuer relativement peu d'opérations par poids et ajouter une nouvelle tranche au cache KV contenant les clés et valeurs précédentes afin d'éviter de les recalculer.</p>
  <p>C'est pourquoi quantifier un modèle de flottants 16 bits vers des poids 4 bits accélère nettement la génération locale. Ce n'est pas de l'arithmétique 4 bits exotique ; c'est la division par deux à quatre du trafic VRAM. Et c'est aussi pourquoi les moteurs d'inférence fusionnent les opérations dans des noyaux GPU compacts pour garder les fils d'exécution alimentés au lieu d'attendre les lectures mémoire.</p>
  <p>À retenir : pour la vitesse de génération locale, la bande passante VRAM et la taille des poids comptent bien plus que le calcul théorique de crête.</p>
  <h4>Jusqu'au silicium et retour vers le jugement humain</h4>
  <p>Enlevez le noyau GPU et vous tombez sur l'ordonnancement d'instructions, les unités multiplication-accumulation, les caches RAM statique et des millions de portes NAND, NOR et bascules gravées sur silicium.</p>
  <p>Chaque addition flottante dans une tête d'attention fait basculer des transistors CMOS physiques à plusieurs gigahertz, déplaçant des charges électriques, rencontrant une résistance et transformant l'énergie en chaleur. Cela se voit directement en diagnostic : quand une pâte thermique sèche provoque un bridage thermique du GPU, ou que la RAM système tourne à une fréquence de repli lente, l'inférence locale chute pour des raisons purement physiques.</p>
  <p>Remontez la boucle : les transistors exécutent des noyaux matriciels, les noyaux mettent à jour les vecteurs résiduels, les vecteurs échantillonnent un sous-mot, une API sans état diffuse des morceaux JSON, un harnais édite des fichiers ou lance des tests, et un humain inspecte le diff. Connaître les couches inférieures vous évite d'attendre de la magie des prompts et transforme la VRAM, la thermique et les quotas en variables d'ingénierie concrètes.</p>
  <p>À retenir : les abstractions vous permettent d'avancer vite, et savoir ce qui se trouve dessous vous permet de repérer l'instant où une abstraction commence à fuir.</p>
</details>

## La pile complète (aller-retour)

```mermaid
flowchart TD
    L1["1. Interface de chat & moteur d'agent<br/>(boucle HTTP, prompt système, outils, relecture d'historique)"]
    L2["2. Tokenizeur<br/>(texte découpé en identifiants entiers de sous-mots)"]
    L3["3. Plongements & géométrie<br/>(identifiants convertis en vecteurs denses de flottants)"]
    L4["4. Couches Transformer & attention<br/>(pondération Q/K/V + couches feed-forward -> probas du token suivant)"]
    L5["5. Calcul matriciel & noyaux GPU<br/>(multiplications matricielles lisant les poids depuis la mémoire GPU)"]
    L6["6. Portes logiques & silicium<br/>(instructions matérielles, unités MAC, transistors, watts et chaleur)"]
    L7["7. Le trajet retour<br/>(token échantillonné -> texte décodé -> jugement humain)"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Token suivant / tour suivant"| L1
```

---

## Couche 1 : La boîte de dialogue et les « poissons rouges docteurs »

Partez de l'onglet du navigateur ou du CLI dans votre terminal. Quand vous envoyez un message et que l'assistant semble se rappeler ce que vous avez dit dix minutes plus tôt, rien dans les poids du modèle ne garde une conversation en mémoire de travail.

Un point de terminaison d'API LLM est **sans état**. Entre votre deuxième et votre troisième message, le modèle oublie votre existence. Toute mémoire apparente est construite par l'**échafaudage** qui l'entoure :

- Votre client rassemble le prompt système, les définitions d'outils, les fichiers récupérés et la transcription du chat jusque-là, puis envoie le tout dans une nouvelle requête HTTP.
- Comme les fenêtres de contexte sont finies, les tours anciens finissent par être écartés ou résumés par un autre prompt.
- Pris seuls, les poids du modèle se comportent comme des **poissons rouges titulaires d'un doctorat** : un immense savoir statique figé à l'entraînement, aucune continuité à moins que des fichiers simples, des bases de données ou des harnais ne réinjectent l'état dans la requête suivante.

## Couche 2 : Des tokens, pas des mots

Avant que le réseau de neurones ne touche un seul octet de votre prompt, un **tokenizeur** (généralement par encodage par paires d'octets, BPE) découpe le texte en segments de sous-mots et remplace chaque segment par un identifiant entier issu d'un vocabulaire fixe (généralement de 32 000 à 128 000 entrées).

Les mots anglais courants reçoivent un identifiant ; les mots rares, symboles de code, indentations et mots non anglais se fragmentent. Le modèle **ne voit jamais les caractères individuels**. Cela explique plusieurs bizarreries souvent prises pour des lacunes d'intelligence :

- Compter les lettres d'un mot échoue parce que le modèle a reçu un seul entier opaque, pas cinq caractères.
- Des espaces en fin de ligne, des guillemets typographiques Unicode ou du JSON minifié déplacent complètement les frontières de tokens et changent la façon dont le modèle associe les motifs.
- Chaque token coûte du calcul et de la mémoire du cache KV, c'est pourquoi retirer le bruit de navigation HTML avant d'envoyer des pages web à un modèle rapporte immédiatement.

## Couche 3 : Plongements : transformer des mots en coordonnées

Les ordinateurs ne savent pas faire de calcul utile sur des numéros de dictionnaire arbitraires comme le mot `#15496`. La première table à l'intérieur du modèle est donc une **matrice de correspondance de plongements** (*embeddings*).

Chaque identifiant entier extrait une longue liste de nombres à virgule flottante (un vecteur de plusieurs milliers de dimensions). Voyez-le comme l'attribution à chaque fragment de token d'une coordonnée dans un espace géométrique où les tokens employés dans des contextes proches se regroupent, et où certaines directions encodent des relations comme singulier contre pluriel, syntaxe de code contre prose, ou registre soutenu contre familier.

Une fois le texte converti en pile de vecteurs, tout ce qui se trouve dessous n'est plus qu'arithmétique.

## Couche 4 : L'attention Transformer : router le contexte

Un mot comme `"bank"` ou `"run"` change de sens selon les tokens voisins. L'**auto-attention** résout cette ambiguïté sur des dizaines de couches empilées :

1. Chaque vecteur de token se projette en trois rôles : une **Requête** (*Query*, *ce que je cherche*), une **Clé** (*Key*, *ce que je propose*) et une **Valeur** (*Value*, *quel signal je transmets en cas de correspondance*).
2. La comparaison de chaque Requête aux Clés précédentes produit des poids d'attention, qui décident avec quelle force `"it"` en position 40 doit puiser son contexte auprès de `"server"` en position 4.
3. Une fois que l'attention a mélangé le contexte entre positions, un réseau feed-forward (un perceptron multicouche, ou **MLP**) transforme chaque position indépendamment et ajoute le résultat à un **flux résiduel** continu.

Répétez ce bloc 32, 64 ou plus de 80 fois. À la dernière couche, le vecteur du dernier token est multiplié par la matrice du vocabulaire pour attribuer un score à chaque token suivant possible. Un échantillonneur choisit un token (de manière gloutonne ou avec température / top-p), l'ajoute à la séquence, **et relance toute la passe avant** pour le token suivant.

Remarquez ce qui est *absent* de cette boucle : il n'existe aucun vérificateur de vérité séparé, aucun simulateur temps réel et aucune alarme interne quand le modèle devine. Il émet le token suivant statistiquement plausible, qu'il soit exact ou qu'il invente une citation, un drapeau d'API ou un horodatage de journal.

## Couche 5 : Multiplications matricielles et noyaux GPU

Pour un GPU, l'inférence consiste presque entièrement en grandes multiplications matricielles (multiplication matrice-matrice générale, ou `GEMM`, pendant l'ingestion du prompt, et multiplication matrice-vecteur, ou `GEMV`, pendant la génération token par token) sur des milliards de flottants 16 bits, 8 bits ou 4 bits.

Voici le goulet matériel qui surprend beaucoup de développeurs logiciels : **générer du texte est généralement limité par la bande passante mémoire, pas par la puissance de calcul.**

À chaque fois que le modèle émet *un seul token*, le GPU doit faire défiler des dizaines de gigaoctets de poids depuis la **VRAM** (mémoire vidéo du GPU) à travers ses unités de calcul, effectuer relativement peu d'opérations mathématiques par poids et ajouter une nouvelle tranche au **cache KV** (les Clés et Valeurs stockées des tokens précédents pour ne pas avoir à les recalculer).

C'est pour cela que :

- Quantifier un modèle du flottant 16 bits (`FP16`) vers des poids 4 bits (`Q4`) accélère fortement les tokens/seconde en local, non pas parce que le calcul 4 bits serait magique, mais parce que vous réduisez le trafic VRAM de moitié aux trois quarts.
- Les frameworks (`PyTorch`, `llama.cpp`, la pile de calcul GPU `ROCm`/`HIP` d'AMD, NVIDIA `CUDA`) fusionnent les opérations en **noyaux GPU** compacts afin que des milliers de fils d'exécution restent actifs au lieu d'attendre des lectures mémoire.

## Couche 6 : Portes logiques, silicium et chaleur

Enlevez le noyau GPU et vous atteignez l'ordonnancement d'instructions, les unités matérielles multiplication-accumulation (MAC) et les caches **SRAM** (mémoire statique rapide sur puce) : des millions d'interrupteurs minuscules bâtis en portes logiques NAND, NOR et bascules gravées sur silicium.

Chaque addition en virgule flottante dans une tête d'attention fait basculer des transistors **CMOS** (*complementary metal-oxide-semiconductor*) physiques entre états de tension à plusieurs gigahertz. Chaque changement d'état déplace une charge électrique, franchit une résistance et transforme de l'énergie électrique en chaleur.

Cela apparaît directement lors des diagnostics locaux. Quand un GPU subit un bridage thermique à cause d'une pâte desséchée, ou que la RAM système fonctionne à une fréquence de repli lente au lieu de sa bande passante nominale, la vitesse d'inférence locale chute pour des raisons purement physiques. À la couche la plus basse, les abstractions logicielles répondent toujours à la thermodynamique et aux pistes de cuivre.

## Couche 7 : Retour à la surface

Remontez la pile : des transistors basculent pour exécuter des noyaux matriciels, les noyaux mettent à jour des vecteurs résiduels, les vecteurs échantillonnent un sous-mot, une API sans état diffuse des fragments JSON, un exécutant modifie un fichier ou lance un test, et un humain inspecte le diff.

Suivre les six couches sous la boîte de chat (avant le trajet retour vers le jugement humain) rapporte trois bénéfices pratiques :

1. **Vous cessez d'attendre de la magie des prompts.** Savoir que le modèle est un échantillonneur sans état à fenêtre de contexte finie explique pourquoi les règles purement textuelles s'érodent et pourquoi les vérificateurs externes, les fichiers d'état bruts et les contrôles stricts comptent ([Délégation consciente](conscious-delegation.md)).
2. **Vous cessez de mystifier les pannes.** Les hallucinations ne sont pas des « personnalités menteuses » ; ce sont des suites à forte probabilité lorsqu'aucune preuve factuelle ne figure dans le contexte.
3. **Vous traitez le matériel et le quota comme des variables concrètes.** La vitesse d'inférence locale, les budgets VRAM, la marge thermique et les fenêtres de quota glissantes deviennent des limites d'ingénierie mesurables plutôt que de vagues mystères du cloud.

L'abstraction vous laisse aller vite sans mémoriser les schémas de portes logiques. Comprendre ce qui repose en dessous vous permet de repérer l'instant précis où une abstraction commence à fuir.

## Pour aller plus loin

- [Délégation consciente](conscious-delegation.md)
- [TTS local sous ROCm et VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md)
- [Simulateur de consommation de contexte et de quotas](../interactive/context-burn-simulator.md)
