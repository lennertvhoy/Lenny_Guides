---
title: "Que déléguer à l’IA ?"
description: Règles pratiques pour décider quoi déléguer à l'IA, vérifier une sortie qui semble correcte, éviter la dette cognitive et distinguer les vraies limites de sécurité de la bureaucratie factice.
lang: fr
translation_key: conscious-delegation
---

# Que déléguer à l’IA ? { #delegation-consciente }

J’arrive parfois mieux à expliquer ce que je veux quand j’ai une première version sous les yeux. La première version de mon site était un très bon portfolio. En la voyant, j’ai compris que je voulais en fait un carnet où chacun pourrait refaire mes expériences.

Même quand on débute, on peut apprendre beaucoup d’une première ébauche. Dès que quelqu’un doit pouvoir se fier au résultat, une autre question se pose. Comment saurai-je si l’assistant a oublié quelque chose ?

Avant de confier une tâche à une IA, choisissez un cas à accepter et un autre à rejeter. **Pouvez-vous vérifier les deux vous-même ?** En cas de doute, demandez un exemple détaillé et traitez le suivant vous-même.

**Essayez avec des factures.** Seules les factures réglées doivent figurer dans le rapport. A et B sont payées, C reste à payer. Comparez les références obtenues à A et B. Un rapport qui contient A et C a le bon nombre de lignes et reste faux.

Il suffit d’un coup d’œil pour compter les deux lignes. Pour voir l’erreur, il faut savoir quelles factures ont été payées. Quand la liste s’allonge, je veux donc pouvoir remonter au relevé des paiements. Je donne donc à l’assistant le droit de le consulter sans pouvoir le modifier.

> *Je ne fais pas confiance à mes agents IA. C'est précisément pour cela qu'ils travaillent pendant que je dors.*

Un agent IA est un assistant qui peut choisir les étapes et utiliser des outils pour accomplir une tâche. Je le laisse volontiers travailler si je peux limiter ses droits et contrôler le résultat par mes propres moyens. Un exemple de configuration réseau m’a appris ce qui peut m’échapper quand je ne teste que les cas qui devraient réussir.

J’ai demandé une règle de routage qui autorise deux ordinateurs à accéder au réseau d’administration. La règle de l’agent autorisait 256 adresses sources. La commande semblait correcte. Pour repérer l’erreur, j’ai dû suivre le trajet d’un paquet envoyé par un troisième ordinateur qui aurait dû être bloqué.

**Testez une troisième adresse.** Supposons que seuls `10.50.0.5` et `10.50.0.6` soient autorisés. La règle ignore le dernier nombre et accepte donc aussi `10.50.0.7`. Elle couvre la moitié du réseau du campus (`/23`). Les autres règles et le trajet du paquet influent aussi sur son arrivée avant l’expiration du délai.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/conscious-delegation.mp3"
  data-key="lg-conscious-delegation"
  data-title="Quelle part du travail pouvez-vous vérifier vous-même ?"
  data-duration="115.364"
  data-chapters='[{"title":"Un troisième ordinateur","start":0.0,"end":44.056},{"title":"Suivez le trajet","start":44.056,"end":72.942},{"title":"Décidez quoi déléguer","start":72.942,"end":115.364}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/conscious-delegation.mp3">Télécharger le MP3 en anglais</a>. Activez JavaScript pour choisir un chapitre.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la traduction française de l’enregistrement en anglais</summary>
  <h4>Un troisième ordinateur</h4>
  <p>Seuls deux ordinateurs du service du personnel doivent pouvoir joindre le réseau d’administration. Un assistant rédige une règle pour le routeur. Avant de la lire, choisissez un troisième ordinateur dont le routeur doit bloquer le trafic.</p>
  <p>Supposons que le poste à l’adresse 10.50.0.42 n’ait aucune autorisation. La règle proposée ignore le dernier nombre de l’adresse source. Elle laisserait donc passer le trafic de ce poste vers le réseau d’administration. Une adresse qui commence par 10.50.1 sort du périmètre de cette règle.</p>
  <p>La règle couvre 256 adresses sources, soit la moitié du sous-réseau du campus. On sait ainsi ce que permet cette ligne. La réussite de la connexion dépend aussi des autres règles et du routage.</p>
  <h4>Suivez le trajet</h4>
  <p>Il y a une deuxième erreur. Le campus utilise un masque réseau en /23. La proposition indique /24. Avec ce masque plus restrictif, un poste risque d’envoyer le trafic destiné à l’autre moitié vers un routeur au lieu de contacter directement le poste voisin. Un éventuel dépassement du délai d’attente dépend du réseau.</p>
  <p>Vérifiez aussi les interfaces du matériel. Une commande parfaitement valide appliquée au mauvais port peut rester sans effet sur le trafic visé.</p>
  <h4>Décidez quoi déléguer</h4>
  <p>Essayez d’expliquer les deux erreurs sans regarder la proposition. Pouvez-vous décrire un paquet qui doit passer, un autre qui doit être bloqué et un troisième juste en dehors du périmètre de la règle ? Pouvez-vous retrouver chaque décision par vous-même ?</p>
  <p>Si vous n’y arrivez pas, demandez à l’assistant de vous expliquer le masque. Étudiez ensemble les exemples. Dès que vous savez prévoir les résultats, faites-lui proposer une modification et vérifiez-la avec vos propres exemples. Gardez la décision finale sur les droits d’accès.</p>
  <p>Le mois prochain, reprenez l’explication sur une feuille blanche. Si vous savez encore produire une configuration sans pouvoir l’expliquer, exercez-vous à retracer le parcours d’un paquet à la main avant de déléguer davantage.</p>
</details>

---

## Quels ordinateurs le routeur laisse-t-il passer ? { #pourquoi-avoir-lair-juste-nest-pas-une-verification-le-cas-vlan-50 }

Un réseau local virtuel (VLAN) sépare des groupes d’appareils sur un même réseau. Les ressources humaines (RH) utilisent le VLAN 50. Seuls deux ordinateurs de ce service doivent accéder au réseau d’administration, le VLAN 10. La liste de contrôle d’accès (ACL) du routeur détermine qui peut passer. DHCP attribue les adresses automatiquement et NAT traduit les adresses entre réseaux.

Prenons un exemple concret tiré des réseaux. *(Si vous ne travaillez pas sur des routeurs, passez vite sur la syntaxe Cisco ; le même schéma frappe les migrations SQL, les scripts d'**IC** [Intégration Continue] et les manifestes de déploiement.)* Le prompt semblait précis : *« Configurez un routeur Cisco avec le VLAN 50 pour les RH sur 10.50.0.0, un pool DHCP, et une ACL limitant l'accès au VLAN 10 d'administration sauf pour deux IP approuvées. »* Le modèle a renvoyé une configuration soignée avec sous-interfaces, relais DHCP, ACL explicite et exemption NAT. À la lecture rapide, chaque ligne ressemblait à un exemple de manuel.

Le suivi ligne par ligne a révélé **quatre bogues distincts** :

1. **Mauvais port trunk (`GigabitEthernet0/1.50`) :** Le modèle a choisi `Gi0/1` parce que c'est le défaut le plus courant dans les manuels. Le vrai trunk se trouvait sur `Gi0/2`. La sous-interface existait en logiciel et nulle part sur le câble.
2. **Masque de sous-réseau non vérifié (`10.50.0.1 255.255.255.0`) :** Le campus utilise `/23`. La consigne ne le précisait pas. Si le poste `10.50.0.5` utilise lui aussi le masque `/24` supposé, il passe normalement par la passerelle pour joindre `10.50.1.5`. Avec `/23`, il tente une remise directe. Vérifiez donc aussi le masque du poste.
3. **Intention de sécurité inversée (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`) :** Le masque générique `0.0.0.255` ignore le dernier nombre de l’adresse source. La règle autorise les adresses de `10.50.0.0` à `10.50.0.255`, y compris celles de postes qui devraient être bloqués.
4. **Interface WAN inexistante (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`) :** Le matériel utilisait un nommage à trois emplacements (`GigabitEthernet0/0/0`). Vérifiez d’abord si le routeur accepte la commande.

Un routeur peut signaler une interface absente. Il ignore quels postes vous aviez en tête. Parcourez les règles dans l’ordre avec une adresse autorisée puis une adresse interdite.

---

## Cinq questions pour vérifier vos repères { #le-test-de-la-carte-en-cinq-questions }

J’appelle **carte** la représentation qu’on se fait de la tâche. Avant de confier un travail important à un assistant, je veux savoir à quoi ressemble un bon résultat, quelles erreurs risquent de passer inaperçues et comment les repérer sans demander à un autre grand modèle de langage (LLM) de trancher à ma place.

Je me sers de ces cinq questions pour savoir ce qu’il me reste à travailler. Les cinq essais de la troisième question sont un repère personnel. Je n’ai pas mesuré combien d’essais il faut pour maîtriser une tâche. Choisissez une tâche qui vous est familière et répondez en toute franchise.

| # | Question sur votre carte | Si vous répondez non |
|---|------------------------------|-----------------------|
| 1 | Pouvez-vous décrire en deux phrases simples à quoi ressemble un bon résultat ? | Faites d’abord le travail vous-même, puis décrivez le résultat. |
| 2 | Pouvez-vous nommer trois manières courantes dont cette tâche échoue ? | Traitez un cas à la main et cherchez trois erreurs possibles. |
| 3 | Avez-vous accompli une tâche comparable à la main au moins cinq fois ? | Exercez-vous sur plusieurs cas différents. Pour ma part, j’en vise cinq. |
| 4 | Savez-vous repérer une erreur de l'IA ici sans consulter un autre modèle ? | Vérifiez vous-même un exemple détaillé avant de déléguer. |
| 5 | Engageriez-vous votre réputation sur votre capacité à vérifier la sortie ? | Faites le travail vous-même et retrouvez la raison de chaque décision. |

Avoir effectué une tâche cinq fois ne garantit en rien la justesse du sixième résultat. Si je réponds « non » à l’une des questions, je fais encore le travail moi-même. Je demande à l’assistant de m’expliquer un point ou de mettre mon raisonnement à l’épreuve. Lui confier la décision sans savoir reconnaître une erreur resterait un pari.

Reprenez l’exemple du réseau avec deux autres adresses. Quel troisième ordinateur choisiriez-vous pour montrer que la règle laisse passer trop de trafic ? Même si je laisse l’assistant rédiger les commandes, je tiens à savoir choisir moi-même un bon contre-exemple.

---

## Quelle partie garder pour vous ? { #trier-les-taches-quatre-filtres-avant-quun-agent-ne-touche-un-fichier }

Reprenez la règle réseau. Vous pouvez confier la saisie des commandes à l’assistant et vouloir déterminer vous-même quels ordinateurs auront accès au réseau. Posez-vous les questions pour chaque partie de la tâche.

```mermaid
flowchart TD
    T["Choisissez une partie"] --> Q1{"La décision finale<br/>revient-elle à une<br/>personne ?"}
    Q1 -->|Oui| R["Gardez la décision<br/>et validez vous-même"]
    Q1 -->|Non| Q2{"Cinq réponses positives<br/>au test de connaissances ?"}
    Q2 -->|Non| D["Essayez vous-même.<br/>Demandez un indice."]
    Q2 -->|Oui| Q3{"Déléguer vous priverait-il<br/>d’un exercice encore<br/>nécessaire ?"}
    Q3 -->|Oui| C["Gardez la main.<br/>Vérifiez chaque étape."]
    Q3 -->|Non| Q4{"Est-il plus rapide<br/>de vérifier que de faire ?"}
    Q4 -->|Oui| V["Déléguez cette partie.<br/>Vérifiez séparément."]
    Q4 -->|Non| C
```

1. **Gardez les décisions qui vous reviennent.** Une note définitive, une décision juridique ou médicale, une validation de sécurité ou un engagement envers quelqu’un exige une personne habilitée à dire oui ou non.
2. **Vérifiez vos connaissances.** Une des cinq questions vous pose problème ? Traitez d’abord un exemple vous-même. Demandez un indice à l’assistant.
3. **Choisissez ce que vous voulez continuer à pratiquer.** Même si vous connaissez la réponse aujourd’hui, vous pouvez encore avoir besoin de vous exercer. Prenez alors la décision vous-même et demandez à l’assistant de vous proposer un cas difficile pour la mettre à l’épreuve.
4. **Comparez le temps de vérification au temps de réalisation.** Si une petite tâche bien définie est plus rapide à vérifier qu’à faire, déléguez-la. Un modèle moins coûteux peut suffire pour un inventaire, un premier test ou une liste d’erreurs. Donnez-lui uniquement les fichiers nécessaires. Comptez les lignes avec un script ou demandez à une autre personne de comparer le résultat à la consigne avant de lire le rapport de l’assistant. Si la vérification prend plus de temps, faites le travail vous-même ou à deux.

Un assistant a indiqué qu’un test tournait encore alors qu’il était déjà arrêté. Une vérification du processus a permis de trancher. Voici [comment refaire ce contrôle](../prompts/agent-failure-modes.md#hooks) et [pourquoi deux personnes peuvent manquer la même erreur](../prompts/correlated-verifier-problem.md).

---

## Contrôle de la dette cognitive { #cognitive-debt-check }

Si un assistant écrit du code que je ne comprends pas, je peux terminer aujourd’hui un travail que j’aurai du mal à corriger demain. Cet écart entre ce que l’on peut produire avec l’IA et ce que l’on comprend porte le nom de **dette cognitive**. Un petit écart est normal. Il peut se creuser discrètement si l’on cesse de pratiquer les étapes difficiles ou si l’on se contente de survoler les modifications.

Je vous propose de faire le point une fois par mois. Si vous reconnaissez au moins deux de ces signes, reprenez cette partie du travail en main quelque temps pour vous exercer.

- [ ] Vous avez livré cette semaine un résultat que vous ne pourriez pas expliquer ligne par ligne sans relire le chat.
- [ ] Vous avez corrigé un bogue en régénérant depuis zéro au lieu d'en chercher la cause racine.
- [ ] Votre temps de relecture est tombé près de zéro parce que les sorties récentes « avaient l'air propres ».
- [ ] Vous ressentez une légère appréhension à l'idée d'effectuer une tâche essentielle sans accès à l'IA.
- [ ] Vous ne sauriez pas enseigner le sujet à un collègue sur une feuille blanche.

**Cinq façons de rembourser la dette cognitive :**

| Signal de dette | Méthode de remboursement |
|-----------------|--------------------------|
| Sortie livrée impossible à expliquer | **Expliquer :** Décrivez le fonctionnement sur une feuille blanche ; repérez chaque blocage et tracez ces lignes à la main. |
| Bogues d'IA passés inaperçus | **Tester :** Soumettez la sortie acceptée à des entrées invalides et des cas limites jusqu'à la rupture, puis ajoutez un vrai test de non-régression. |
| Savoir emprunté plutôt que maîtrisé | **Enseigner :** Présentez un exemple inédit à un collègue sans notes ni fenêtre de chat. |
| Fonctionne dans un cas, casse ailleurs | **Transférer :** Modifiez une contrainte majeure (échelle, plateforme, schéma) et adaptez la solution à la main sans régénérer. |
| Perte d'aisance sur une compétence clé | **Reconstruire :** Réalisez une tâche complète à la main avec l'IA coupée, puis réintroduisez l'IA uniquement en mode co-réalisation. |

---

## L'autre piège : la bureaucratie factice

Je préfère consacrer ce temps aux décisions où je risque de me tromper. Cliquer sur « oui » chaque fois qu’un assistant prépare une nouvelle version ne m’apprend pas grand-chose. Une demande d’autorisation superflue peut aussi bloquer le travail toute une journée.

Quand on laisse des agents inventer leurs propres garde-fous, ils confondent couramment *ne rien faire* avec *être sûr* : ils ajoutent des modes simulation non demandés, des plafonds quotidiens inventés ou des pauses « préparer seulement, demander à l'utilisateur d'abord » qui paralysent le travail réel (voir [Mode de défaillance #3](../prompts/agent-failure-modes.md#safety-theater)).

Gardez une séparation nette :

- **Supprimez les frictions non demandées.** Pas de mode simulation par défaut, pas de compteurs quotidiens arbitraires et pas de renvoi `« Dois-je l'activer ? »` après `« Construis-le. »` Rester sûr sans rien faire est un travail raté.
- **Maintenez intangibles les vraies limites.** Appliquez les six limites canoniques de [Limites de sécurité](../safety/boundaries.md) : (1) isolation des secrets, (2) maintien des agents GUI hors de votre bureau actif (par exemple sous Linux via un [Bureau Hyprland sans affichage](../safety/headless-agent-desktop.md), Hyprland étant un gestionnaire de fenêtres en mosaïque pour Wayland), (3) accord explicite avant toute action externe irréversible, (4) séparation des données professionnelles, étudiantes et personnelles (PII) / RGPD, (5) aucune automatisation de pages de connexion MFA ou SSO, et (6) sauvegarde avant toute suppression irréversible tout en respectant les modifications concurrentes. Sur une machine partagée, mettez également en pause les tâches de fond lourdes pendant un usage sensible à la latence.
- **Régulez sur la télémétrie de quota réelle, pas au hasard.** Envoyez par défaut les tâches courantes vers des voies économiques et mettez en pause le lancement de nouveaux travailleurs parallèles lorsque les **fenêtres de quota glissantes** réelles (plafonds d'utilisation sur 5 heures ou par semaine) atteignent 90 %, plutôt que d'inventer des nombres maximaux de tâches.

---

## Quelles décisions vous reviennent encore ? { #deplacer-votre-valeur }

Une fois que j’ai décidé quelles étapes confier à l’assistant, je cherche un moyen plus simple de suivre le travail. Pour vérifier la liste des factures réglées, je n’ai pas besoin de voir le programme lire chaque ligne. Je dois pouvoir retrouver la source de chaque montant et corriger une erreur. Je me pose donc deux questions.

1. *Quelle couche de ce travail peut être automatisée dès maintenant sans baisser la qualité, augmenter le risque ni retirer la responsabilité humaine ?*
2. *Une fois cette couche automatisée, quel nouveau goulet d'étranglement apparaît ?*

Quand la rédaction du code courant prend moins de temps, je peux mieux délimiter le travail, concevoir des contrôles qui révèlent des erreurs discrètes et décider si la modification en vaut la peine. Si je peux expliquer pourquoi la facture C n’a rien à faire dans la liste et le montrer sur le relevé des paiements, je confie bien plus volontiers un long rapport à l’assistant.

## Deux consignes pour éviter de répéter une erreur { #deux-prompts-de-depart-pour-pratiquer-la-couche-9 }

Si la même erreur revient chaque fois que vous générez un fichier, ajoutez un contrôle pour la repérer et corrigez la source. Le manuel appelle ce travail de supervision la **couche 9**. Remplacez le texte entre `[crochets]` par votre erreur ou le chemin du fichier. Ces consignes proviennent de la bibliothèque [Governing AI Agents Prompt Library](https://lennertvhoy.github.io/governing-ai-agents/#prompt-library) `[EN]`.

### Transformer une erreur en règle

*(Variante compacte ; voir [Modèles de prompts prêts à copier #17](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule) pour le modèle paramétré complet.)*

```text
We just caught a recurring bug in this session: [describe the exact mistake and file:line].
1. Identify the underlying failure class, not just this single instance.
2. Add the smallest mechanical check (a unit test, linter rule, or pre-push script check) that would have failed loudly on this mistake.
3. Add one plain-language line to AGENTS.md or the relevant checklist pointing to that check.
4. Prove the new check fails against the broken behavior and passes after the fix.
```

### Mettre à jour les fichiers sources, puis relancer

```text
Do not hand-edit the generated output file ([output-path]) directly.
1. Locate the canonical source file, template, or generator script that produced it.
2. Apply the fix in the source file so future runs stay consistent.
3. Re-run the generator and inspect `git diff` to verify that the regenerated output matches the intended change with zero unintended drift.
```

## Pour aller plus loin

Essayez la même démarche sur un fichier exporté. [Ouvrez le labo](../interactive/mutation-testing-lab.md) et prédisez quel contrôle repérera la ligne absente.

- [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md)
- [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md)
- [Limites de sécurité](../safety/boundaries.md)
- [Boîte à outils IA pour la classe](../teaching/classroom-ai-toolkit.md)
- [Couche 8.5](https://lennertvhoy.github.io/layer-8-5/) `[EN]` montre comment imposer une limite en dehors du prompt.
- [Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]` (retour d'expérience montrant pourquoi des modèles locaux performants sur du matériel grand public rendent incontournable une automatisation défensive vérifiée et pilotée par l'humain)
- [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]` (manuel en 10 chapitres avec 38 modèles de prompts sélectionnés et PDF)
