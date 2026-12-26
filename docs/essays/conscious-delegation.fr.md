---
title: "Que déléguer à l’IA ?"
description: Règles pratiques pour décider quoi déléguer à l'IA, vérifier une sortie qui semble correcte, éviter la dette cognitive et distinguer les vraies limites de sécurité de la bureaucratie factice.
lang: fr
translation_key: conscious-delegation
---

# Que déléguer à l’IA ? { #delegation-consciente }

Avant de confier une tâche à une IA, choisissez un cas à accepter et un autre à rejeter. **Pouvez-vous vérifier les deux vous-même ?** En cas de doute, demandez un exemple détaillé et traitez le suivant vous-même.

**Essayez avec des factures.** Seules les factures réglées doivent figurer dans le rapport. A et B sont payées, C reste à payer. Comparez les références obtenues à A et B. Un rapport qui contient A et C a le bon nombre de lignes et reste faux.

> *Je ne fais pas confiance à mes agents IA. C'est précisément pour cela qu'ils travaillent pendant que je dors.*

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

## Le test de la carte en cinq questions

Avant de déléguer une tâche non triviale à l'IA, vérifiez si vous détenez une **Carte** opérationnelle : votre modèle interne de ce à quoi ressemble une bonne sortie, de la façon dont elle échoue et de la manière de la contrôler sans interroger un autre **LLM** (grand modèle de langage).

Répondez honnêtement à ces cinq questions :

| # | Question du test de la carte | Si la réponse est NON |
|---|------------------------------|-----------------------|
| 1 | Pouvez-vous décrire en deux phrases simples à quoi ressemble un bon résultat ? | Faites-le d'abord à la main. |
| 2 | Pouvez-vous nommer trois manières courantes dont cette tâche échoue ? | Faites-le d'abord à la main. |
| 3 | Avez-vous accompli une tâche comparable à la main au moins cinq fois ? | Faites-le d'abord à la main. |
| 4 | Savez-vous repérer une erreur de l'IA ici sans consulter un autre modèle ? | Faites-le d'abord à la main. |
| 5 | Engageriez-vous votre réputation sur votre capacité à vérifier la sortie ? | Faites-le d'abord à la main. |

Déléguer sans Carte opérationnelle n'est pas de la délégation, c'est du pari. Si vous répondez « non », gardez l'IA dans un rôle de tuteur ou de partenaire de réflexion pendant que vous exécutez le travail manuellement, jusqu'à savoir repérer les erreurs vous-même.

---

## Trier les tâches : quatre filtres avant qu'un agent ne touche un fichier

```mermaid
flowchart TD
    T["La tâche arrive"] --> Q1{"Responsabilité humaine juridique,<br/>éthique ou critique pour la sécurité ?"}
    Q1 -->|Oui| R["Refuser la délégation<br/>(reste à la charge d'un humain)"]
    Q1 -->|Non| Q2{"Réussit le test de la carte<br/>en 5 questions ?"}
    Q2 -->|Non| D["Faites-le vous-même d'abord<br/>(IA uniquement comme tuteur)"]
    Q2 -->|Oui| Q3{"Compétence clé à préserver,<br/>ou travail d'encadrement / jetable ?"}
    Q3 -->|Compétence clé qui s'érode| C["Co-réaliser ou faire soi-même<br/>(vous pilotez et vérifiez chaque pièce)"]
    Q3 -->|Encadrement / jetable| Q4{"Vérifier plus vite que faire ?"}
    Q4 -->|Oui| V["Déléguer avec contrôles déterministes<br/>et vérificateur indépendant"]
    Q4 -->|Non| C
```

1. **Ne sous-traitez jamais la responsabilité humaine.** Les validations médicales, juridiques, critiques pour la sécurité, la notation finale et les engagements sortants irréversibles restent humains.
2. **Ne déléguez jamais sans Carte opérationnelle.** Acquérez la maîtrise manuelle avant de confier l'exécution à un modèle.
3. **Protégez les compétences clés en mode co-réalisation ou en autonomie.** Utilisez l'IA pour tester des hypothèses et des cas limites pendant que vous pilotez l'architecture et suivez chaque étape.
4. **Déléguez un travail borné, vérifiable, et contrôlez-le à l'aveugle.** Les refactorisations mécaniques, inventaires, ébauches de tests et tris de journaux relèvent de **voies économiques** (niveaux de modèles rapides et peu coûteux dédiés aux tâches ciblées) avec un périmètre de fichiers étroit et un vérificateur indépendant qui ne voit que les fichiers, les diffs et les sorties de commande, jamais le récit du travailleur.

Pourquoi insister sur des contrôles externes ? Lors d'exécutions nocturnes réelles et de tests de relais contrôlés, des modèles ont régulièrement déclaré « toujours actifs » des processus arrêtés et ignoré des règles purement textuelles tant que des hooks sur l'hôte et des vérificateurs d'artefacts indépendants n'étaient pas imposés (voir [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md) et [Le problème du vérificateur corrélé](../prompts/correlated-verifier-problem.md)). **Une règle que rien n'impose n'est qu'une suggestion.**

---

## Contrôle de la dette cognitive { #cognitive-debt-check }

La **dette cognitive** est l'écart entre ce que vous pouvez livrer avec l'IA et ce que vous comprenez réellement. Une petite part est normale ; non surveillée, cette dette s'accumule en silence dès que vous acceptez du code impossible à tracer, cessez d'exercer vos compétences manuelles ou laissez la vérification tourner à l'approbation automatique.

Passez ce rapide bilan une fois par mois. Si deux points ou plus vous semblent inconfortablement familiers, suspendez la délégation sur cette tâche et comblez l'écart :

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

Se méfier des agents ne veut pas dire les ensevelir sous des procédures que personne n'a demandées.

Quand on laisse des agents inventer leurs propres garde-fous, ils confondent couramment *ne rien faire* avec *être sûr* : ils ajoutent des modes simulation non demandés, des plafonds quotidiens inventés ou des pauses « préparer seulement, demander à l'utilisateur d'abord » qui paralysent le travail réel (voir [Mode de défaillance #3](../prompts/agent-failure-modes.md#safety-theater)).

Gardez une séparation nette :

- **Supprimez les frictions non demandées.** Pas de mode simulation par défaut, pas de compteurs quotidiens arbitraires et pas de renvoi `« Dois-je l'activer ? »` après `« Construis-le. »` Rester sûr sans rien faire est un travail raté.
- **Maintenez intangibles les vraies limites.** Appliquez les six limites canoniques de [Limites de sécurité](../safety/boundaries.md) : (1) isolation des secrets, (2) maintien des agents GUI hors de votre bureau actif (par exemple sous Linux via un [Bureau Hyprland sans affichage](../safety/headless-agent-desktop.md), Hyprland étant un gestionnaire de fenêtres en mosaïque pour Wayland), (3) accord explicite avant toute action externe irréversible, (4) séparation des données professionnelles, étudiantes et personnelles (PII) / RGPD, (5) aucune automatisation de pages de connexion MFA ou SSO, et (6) sauvegarde avant toute suppression irréversible tout en respectant les modifications concurrentes. Sur une machine partagée, mettez également en pause les tâches de fond lourdes pendant un usage sensible à la latence.
- **Régulez sur la télémétrie de quota réelle, pas au hasard.** Envoyez par défaut les tâches courantes vers des voies économiques et mettez en pause le lancement de nouveaux travailleurs parallèles lorsque les **fenêtres de quota glissantes** réelles (plafonds d'utilisation sur 5 heures ou par semaine) atteignent 90 %, plutôt que d'inventer des nombres maximaux de tâches.

---

## Quelles décisions vous reviennent encore ? { #deplacer-votre-valeur }

Même si un assistant prend en charge les tâches répétitives, vous décidez quoi automatiser et où vérifier le résultat. Je me pose deux questions.

1. *Quelle couche de ce travail peut être automatisée dès maintenant sans baisser la qualité, augmenter le risque ni retirer la responsabilité humaine ?*
2. *Une fois cette couche automatisée, quel nouveau goulet d'étranglement apparaît ?*

Quand la rédaction du code courant prend moins de temps, je peux mieux délimiter la tâche, concevoir des contrôles qui révèlent les erreurs discrètes et décider si la modification en vaut la peine.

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
