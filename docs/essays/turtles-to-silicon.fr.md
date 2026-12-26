---
title: "Comment un modèle utilise le contexte"
description: Suivez une demande de ChatGPT jusqu’aux portes logiques de la puce et retour. Découvrez le rôle des mots précédents et de la vitesse de la mémoire.
---

# Comment un modèle utilise le contexte { #des-tortues-jusquau-silicium-de-chatgpt-aux-portes-logiques }

Un modèle de langage utilise les informations dont il dispose pour répondre. C’est son **contexte**. Imaginez que la discussion affiche cet avis.

> La bibliothèque sera fermée pendant toute la journée de lundi.

Vous tapez **« Raccourcis-la. »** Il pourrait répondre **« Bibliothèque fermée lundi. »**

Si l’application joint la phrase précédente à votre demande, « la » renvoie à cette phrase. Essayez la même consigne dans une nouvelle discussion sans contexte enregistré. Quelle phrase faut-il raccourcir ?

Suivons cet exemple de la fenêtre de discussion jusqu’à la puce, puis en sens inverse. Aucune connaissance en programmation ou en mathématiques n’est nécessaire.

**Audio facultatif en anglais `[EN]`.** Repérez les deux façons de fournir la phrase précédente. Certains services conservent les messages ou réutilisent des calculs. Un jeton, un fragment de texte traité par le modèle, peut être un seul caractère.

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

## De la discussion à la puce et retour { #la-pile-complete-aller-retour }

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

## Couche 3 · Pourquoi un numéro par jeton ne suffit pas { #couche-3-plongements-transformer-des-mots-en-coordonnees }

Le numéro d’un jeton, par exemple `#15496`, indique une ligne dans un tableau. Il ne dit rien du rapport entre « fermée » et « ouverte ». Le modèle y lit une série de nombres appelée **plongement** (*embedding*). Ce tableau est la **matrice de plongements**.

Cette série peut contenir des milliers de nombres à virgule flottante. Ensemble, ils forment un vecteur. Imaginez ces nombres comme des coordonnées. Les jetons employés dans des contextes semblables peuvent se retrouver proches les uns des autres. Certaines directions peuvent représenter le passage du singulier au pluriel, du code à la prose ou du registre soutenu au registre familier.

Une fois le texte converti en pile de vecteurs, tout ce qui se trouve dessous n'est plus qu'arithmétique.

## Couche 4 · Comment l’attention relie « la » à l’annonce { #couche-4-lattention-transformer-router-le-contexte }

Dans un modèle de type transformer, l’**auto-attention** permet de relier le « la » de « Raccourcis-la » à l’annonce de la bibliothèque. Cet exemple est simplifié. Nous n’avons pas mesuré quels mots un modèle précis a utilisés.

1. Pour chaque token, le modèle calcule une **requête**, une **clé** et une **valeur** à partir de sa liste de nombres.
2. À la position de « la », il compare la requête aux clés de cette position et des précédentes, notamment celles de « bibliothèque », « fermée » et « lundi ». Les scores déterminent le poids de chaque valeur dans le mélange.
3. Un petit réseau transforme le résultat à chaque position. Le modèle ajoute ces mises à jour à l’information transmise de couche en couche, appelée **flux résiduel**.

Après de nombreuses couches, le modèle attribue un score aux tokens suivants possibles et en choisit un. Il répète ce calcul en réutilisant les clés et valeurs en cache si possible. « Bibliothèque ouverte lundi » semblerait tout aussi naturel. Comparez le sens à l’annonce.

**Vous pouvez vous arrêter ici.** Dans une nouvelle discussion, vous demandez de traduire l’annonce « en gardant le ton de tout à l’heure ». Fournissez le texte, la langue cible et un exemple de ce ton. Un identifiant de conversation ne sert que si le service peut retrouver le texte précédent. Le contexte change sans modifier les poids du modèle.

## Couche 5 · Pourquoi la réponse arrive par petits bouts { #couche-5-multiplications-matricielles-et-noyaux-gpu }

Un processeur graphique (GPU) peut traiter de nombreux jetons de l’annonce en parallèle. Pour écrire « Bibliothèque fermée lundi », le modèle choisit généralement un jeton à la fois. Chaque choix dépend des précédents.

Pour un grand modèle, chaque étape peut nécessiter la lecture de dizaines de gigaoctets de poids dans la mémoire vidéo (**VRAM**). Le GPU effectue peu de calculs par poids et ajoute les nouvelles clés et valeurs au **cache KV**. Le débit de la mémoire, appelé **bande passante**, limite souvent la vitesse de la réponse.

On appelle **inférence** le calcul d’une réponse par le modèle. Une grande partie du travail consiste à multiplier des tableaux de nombres (matrices). Le GPU peut multiplier deux matrices (`GEMM`) pour traiter la demande, puis une matrice par une seule liste de nombres (`GEMV`) pour un jeton. Un modèle peut contenir des milliards de poids codés sur 16, 8 ou 4 bits chacun.

Deux techniques peuvent réduire le temps d’attente.

- La **quantification** réduit le nombre de bits par poids. Passer de nombres à virgule flottante sur 16 bits (`FP16`) à des poids sur 4 bits (`Q4`) peut réduire les transferts de moitié à trois quarts et accélérer la génération en local si le matériel et le logiciel gèrent bien ce format.
- Les **noyaux GPU** sont de petits programmes exécutés par le processeur graphique. Des outils comme `PyTorch` et `llama.cpp` peuvent regrouper des opérations pour occuper des milliers de fils d’exécution et réduire l’attente des données. Parmi les logiciels pour GPU figurent `ROCm` et `HIP` d’AMD ainsi que `CUDA` de NVIDIA.

## Couche 6 · Pourquoi la puce chauffe { #couche-6-portes-logiques-silicium-et-chaleur }

Les transistors sont de minuscules interrupteurs sur une puce de silicium. Ensemble, ils forment des portes logiques comme NAND et NOR et des circuits qui retiennent un bit, les bascules. Le GPU organise les instructions, multiplie et additionne dans des unités de multiplication-accumulation (**MAC**) et garde les données fréquentes dans une mémoire rapide sur la puce (**SRAM**, mémoire vive statique).

Chaque addition en virgule flottante dans une tête d'attention fait basculer des transistors **CMOS** (*complementary metal-oxide-semiconductor*) physiques entre états de tension à plusieurs gigahertz. Chaque changement d'état déplace une charge électrique, franchit une résistance et transforme de l'énergie électrique en chaleur.

Cela apparaît directement lors des diagnostics locaux. Quand un GPU subit un bridage thermique à cause d'une pâte desséchée, ou que la RAM système fonctionne à une fréquence de repli lente au lieu de sa bande passante nominale, la vitesse d'inférence locale chute pour des raisons purement physiques. À la couche la plus basse, les abstractions logicielles répondent toujours à la thermodynamique et aux pistes de cuivre.

## Couche 7 · Que manque-t-il dans la version courte ? { #couche-7-retour-a-la-surface }

L’application reconvertit les jetons en texte. « Bibliothèque fermée lundi » précise le jour. L’annonce dit-elle encore que la fermeture dure **toute la journée** ? Rétablissez cette précision si elle compte pour vos lecteurs.

Essayez ces trois vérifications lors de votre prochaine discussion.

1. **Vérifiez le contexte.** Si la phrase d’origine manque, joignez-la de nouveau avant de demander une version plus courte.
2. **Vérifiez les faits.** Le modèle peut inventer une réponse plausible (une hallucination), surtout si des informations manquent. Comparez le texte à l’annonce, puis vérifiez les horaires auprès de la bibliothèque.
3. **Vérifiez les limites.** En local, mesurez la vitesse de génération, la mémoire vidéo disponible et la température. En ligne, vérifiez la part du quota consommée sur la période glissante en cours.

Inutile de mémoriser le schéma des circuits. Commencez par la couche qui pourrait expliquer ce que vous observez.

## Pour aller plus loin

Un modèle peut compléter une phrase sans savoir qui doit accéder à votre réseau. [Vérifiez une règle de routeur avant de l’utiliser](conscious-delegation.md).

- [TTS local sous ROCm et VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Routage local contre cloud](../local-ai/local-vs-cloud-routing.md)
- [Simulateur de consommation de contexte et de quotas](../interactive/context-burn-simulator.md)
