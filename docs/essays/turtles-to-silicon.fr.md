---
title: "Des tortues jusqu'au silicium : de ChatGPT aux portes logiques"
description: Un modèle mental en langage simple suivant un seul prompt depuis l'interface de chat et les tokens jusqu'à l'attention, la bande passante mémoire du GPU et les transistors sur silicium, puis le trajet retour.
---

# Des tortues jusqu'au silicium : de ChatGPT aux portes logiques

Imaginez que l’assistant vous propose cette phrase.

> La bibliothèque sera fermée pendant toute la journée de lundi.

Vous tapez **« Raccourcis-la. »** Il pourrait répondre **« Bibliothèque fermée lundi. »**

« La » désigne la phrase précédente. L’application peut joindre cette phrase à votre demande. Dans une nouvelle discussion sans historique ni contexte enregistré, il manque le texte à raccourcir.

Suivons cet exemple de la fenêtre de discussion jusqu’à la puce, puis en sens inverse. Aucune connaissance en programmation ou en mathématiques n’est nécessaire.

**Précision sur l’enregistrement.** Repérez les deux façons de fournir la phrase précédente au modèle. Certains services conservent les messages ou réutilisent des calculs. Un jeton, un fragment de texte traité par le modèle, peut être un seul caractère.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3"
  data-key="lg-turtles-to-silicon"
  data-title="Du message à la puce et retour"
  data-duration="135.994"
  data-chapters='[{"title":"Ce que reçoit le modèle","start":0.0,"end":40.576},{"title":"Les morceaux d’une phrase","start":40.576,"end":72.822},{"title":"En attendant les données","start":72.822,"end":106.796},{"title":"Revenons à lundi","start":106.796,"end":135.994}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Ce que reçoit le modèle</h4>
  <p>« La bibliothèque sera fermée pendant toute la journée de lundi. » Vous tapez « Raccourcis-la. » Comment le modèle sait-il quoi raccourcir ?</p>
  <p>L’application peut joindre la phrase précédente à votre demande. Elle peut aussi envoyer vos nouveaux mots avec un identifiant de conversation. Le service peut utiliser cet identifiant pour retrouver le message enregistré et le fournir comme contexte. Il peut même réutiliser des calculs antérieurs.</p>
  <p>Les poids sont des nombres que le modèle a appris pendant son entraînement. Ils peuvent rester identiques tout au long de l’échange. Essayez « Raccourcis-la » dans une nouvelle discussion sans contexte enregistré. Il manque la phrase.</p>
  <h4>Les morceaux d’une phrase</h4>
  <p>Un programme découpe le texte en fragments appelés jetons. Un jeton peut représenter un mot entier, une partie de mot ou un seul caractère. Le découpage exact dépend du programme.</p>
  <p>Chaque jeton reçoit un numéro. Le modèle retrouve la liste de valeurs associée à ce numéro. Couche après couche, un calcul appelé attention permet aux fragments précédents d’influencer la façon dont le modèle interprète « la ». Le modèle attribue un score aux jetons possibles, en choisit un et poursuit.</p>
  <h4>En attendant les données</h4>
  <p>Pourquoi les premiers mots apparaissent-ils parfois très vite, puis les autres au compte-gouttes ? Un processeur graphique peut traiter ensemble de nombreux jetons en entrée. Pour produire une réponse, le modèle choisit généralement un nouveau jeton à la fois.</p>
  <p>Même quand le processeur réutilise les calculs des jetons précédents, il doit parfois lire de nombreux poids à chaque étape. La vitesse à laquelle la mémoire fournit ces nombres peut limiter le débit des mots à l’écran. Stocker les poids sur moins de bits peut aider si le matériel et le logiciel gèrent efficacement ce format.</p>
  <h4>Revenons à lundi</h4>
  <p>Dans la puce, les transistors commutent et forment les portes logiques qui effectuent les calculs. Les jetons choisis redeviennent du texte. « Bibliothèque fermée lundi. »</p>
  <p>La version courte garde-t-elle le sens de départ ? Le jour y figure toujours. Si les lecteurs doivent savoir que la fermeture dure toute la journée, rétablissez cette précision. Pour vérifier la formulation, comparez-la à l’original. Pour vérifier si la bibliothèque ferme vraiment, consultez ses horaires.</p>
</details>

## La pile complète (aller-retour)

```mermaid
flowchart TD
    L1["1. L’application transmet la phrase et la demande"]
    L2["2. Le texte est découpé en fragments"]
    L3["3. Chaque fragment devient une liste de nombres"]
    L4["4. Le modèle relie la demande à la phrase précédente"]
    L5["5. Un processeur combine les nombres"]
    L6["6. Des transistors commutent pour effectuer les calculs"]
    L7["7. L’application affiche la phrase raccourcie"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Message suivant"| L1
```

---

## Couche 1 · D’où vient la phrase ? { #couche-1-la-boite-de-dialogue-et-les-poissons-rouges-docteurs }

Les **poids** du modèle sont des nombres appris pendant l’entraînement. Une réponse ordinaire ne modifie pas ces nombres pour mémoriser la phrase sur la bibliothèque. Le modèle utilise les informations disponibles au moment de répondre. C’est son **contexte**.

L’application peut renvoyer la phrase précédente. Le service peut aussi conserver la conversation sur ses serveurs et en retrouver le passage utile. Une **interface de programmation (API)** permet à l’application de demander une réponse au service. Certaines interfaces exigent l’historique, d’autres acceptent une référence à une conversation enregistrée.

La **fenêtre de contexte** limite la quantité d’informations que le modèle peut traiter à la fois. Si la phrase disparaît ou si un résumé l’omet, « la » peut redevenir ambigu.

## Couche 2 · Du texte aux jetons { #couche-2-des-tokens-pas-des-mots }

Un **segmenteur** découpe le texte en fragments appelés **jetons** (*tokens*) et attribue un numéro à chacun. Un jeton peut représenter un mot entier, une partie de mot, un seul caractère ou même une partie de son encodage.

Selon le segmenteur, « fermée » pourrait former un seul jeton ou se diviser en « ferm » et « ée ». Compter les jetons et compter les lettres sont donc deux opérations différentes. Les espaces et la ponctuation peuvent aussi modifier la découpe.

Pendant la génération, de nombreux modèles conservent des résultats intermédiaires pour les jetons précédents. Cette mémoire temporaire, le **cache clé-valeur (KV)**, évite de refaire certains calculs mais occupe de la mémoire.

## Couche 3 : Plongements : transformer des mots en coordonnées

Les ordinateurs ne savent pas faire de calcul utile sur des numéros de dictionnaire arbitraires comme le mot `#15496`. La première table à l'intérieur du modèle est donc une **matrice de correspondance de plongements** (*embeddings*).

Chaque identifiant entier extrait une longue liste de nombres à virgule flottante (un vecteur de plusieurs milliers de dimensions). Voyez-le comme l'attribution à chaque fragment de token d'une coordonnée dans un espace géométrique où les tokens employés dans des contextes proches se regroupent, et où certaines directions encodent des relations comme singulier contre pluriel, syntaxe de code contre prose, ou registre soutenu contre familier.

Une fois le texte converti en pile de vecteurs, tout ce qui se trouve dessous n'est plus qu'arithmétique.

## Couche 4 : L'attention Transformer : router le contexte

Dans « Raccourcis-la », le mécanisme d’**auto-attention** permet de rapprocher « la » de l’annonce de la bibliothèque. Cet exemple est simplifié. Nous n’avons pas mesuré quels mots un modèle précis a utilisés.

1. Pour chaque token, le modèle calcule une **requête**, une **clé** et une **valeur** à partir de sa liste de nombres.
2. À la position de « la », il compare la requête aux clés de cette position et des précédentes, notamment celles de « bibliothèque », « fermée » et « lundi ». Les scores déterminent le poids de chaque valeur dans le mélange.
3. Un petit réseau transforme le résultat à chaque position. Le modèle ajoute ces mises à jour à l’information transmise de couche en couche, appelée **flux résiduel**.

Après de nombreuses couches, le modèle attribue un score aux tokens suivants possibles et en choisit un. Il répète ce calcul en réutilisant les clés et valeurs en cache si possible. « Bibliothèque ouverte lundi » semblerait tout aussi naturel. Comparez le sens à l’annonce.

**Vous pouvez vous arrêter ici.** Dans une nouvelle discussion, vous demandez de traduire l’annonce « en gardant le ton de tout à l’heure ». Fournissez le texte, la langue cible et un exemple de ce ton. Un identifiant de conversation ne sert que si le service peut retrouver le texte précédent. Le contexte change sans modifier les poids du modèle.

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

Le modèle choisit un jeton à la fois. L’application reconvertit les jetons en texte. Vous pouvez alors vérifier si « Bibliothèque fermée lundi » conserve l’information essentielle.

Suivre les six couches sous la boîte de chat (avant le trajet retour vers le jugement humain) rapporte trois bénéfices pratiques :

1. **Vérifiez le contexte.** Si la phrase d’origine manque, joignez-la de nouveau avant de demander une version plus courte.
2. **Vous cessez de mystifier les pannes.** Les hallucinations ne sont pas des « personnalités menteuses » ; ce sont des suites à forte probabilité lorsqu'aucune preuve factuelle ne figure dans le contexte.
3. **Vous traitez le matériel et le quota comme des variables concrètes.** La vitesse d'inférence locale, les budgets VRAM, la marge thermique et les fenêtres de quota glissantes deviennent des limites d'ingénierie mesurables plutôt que de vagues mystères du cloud.

L'abstraction vous laisse aller vite sans mémoriser les schémas de portes logiques. Comprendre ce qui repose en dessous vous permet de repérer l'instant précis où une abstraction commence à fuir.

## Pour aller plus loin

Un modèle peut compléter une phrase sans savoir qui doit accéder à votre réseau. [Vérifiez une règle de routeur avant de l’utiliser](conscious-delegation.md).

- [TTS local sous ROCm et VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md)
- [Simulateur de consommation de contexte et de quotas](../interactive/context-burn-simulator.md)
