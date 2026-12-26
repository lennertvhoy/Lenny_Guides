---
title: Délégation consciente
description: Règles pratiques pour décider quoi déléguer à l'IA, vérifier une sortie qui semble correcte, éviter la dette cognitive et distinguer les vraies limites de sécurité de la bureaucratie factice.
lang: fr
translation_key: conscious-delegation
---

# Délégation consciente

> *Je ne fais pas confiance à mes agents IA. C'est précisément pour cela qu'ils travaillent pendant que je dors.*

J’ai demandé une règle de routage qui autorise deux ordinateurs à accéder au réseau d’administration. La règle de l’agent autorisait 256 adresses sources. La commande semblait correcte. Pour repérer l’erreur, j’ai dû suivre le trajet d’un paquet envoyé par un troisième ordinateur qui aurait dû être bloqué.

Avant de déléguer, je me pose une question. **Puis-je décrire un cas qui doit échouer et montrer comment le tester ?**

**Précision sur l’audio.** La règle ci-dessous couvre la moitié du sous-réseau du campus. Le masque erroné peut modifier le routage, mais un éventuel délai d’attente dépend de la configuration du réseau.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/conscious-delegation.mp3"
  data-key="lg-conscious-delegation"
  data-title="What to Delegate and What Must Stay Yours"
  data-duration="291.24"
  data-chapters='[{"title":"Why Looks Right Is Not Verification","start":0.0,"end":101.32},{"title":"The Map Test and Four Delegation Gates","start":101.32,"end":192.78},{"title":"Cognitive Debt, Fake Red Tape, and Moving Up One Rung","start":192.78,"end":291.24}]'>
  <p class="lvh-audio-fallback">Compagnon audio (en anglais) : <a href="/Lenny_Guides/assets/audio/conscious-delegation.mp3">Télécharger le MP3</a> (activez JavaScript pour les contrôles par chapitre).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lire la transcription complète de l'audio</summary>
  <h4>Pourquoi « avoir l'air juste » n'est pas une vérification</h4>
  <p>Pourquoi une sortie d'IA fluide est-elle plus dangereuse en ingénierie qu'une réponse manifestement cassée ? Parce qu'un fichier propre et bien commenté passe une lecture rapide et casse la production en silence.</p>
  <p>Prenons un exemple réseau. On demande à un modèle de configurer un routeur Cisco avec le VLAN 50 pour les RH sur 10.50.0.0, un pool DHCP et une ACL restreignant l'accès au VLAN 10 d'administration sauf pour deux IP approuvées. Le modèle renvoie une syntaxe soignée avec sous-interfaces, relais DHCP, ACL explicite et exemption NAT. À la lecture rapide, tout semble sorti d'un manuel.</p>
  <p>En suivant la configuration ligne par ligne, quatre bogues apparaissent. D'abord, il utilise GigabitEthernet 0/1 par défaut courant, alors que le vrai trunk est sur 0/2. Ensuite, il suppose un /24 par défaut, alors que le campus utilise des sous-réseaux /23, ce qui provoque des délais ARP intermittents pour la moitié des clients. Troisièmement, il lit la restriction d'accès à l'envers et autorise tout le sous-réseau RH vers l'administration au lieu des deux hôtes approuvés. Quatrièmement, il configure la NAT sur une interface à deux emplacements inexistante au lieu de la notation matérielle à trois emplacements. Un seul de ces quatre bogues déclenche même un avertissement du routeur.</p>
  <p>À retenir : lire vérifie si la syntaxe paraît familière ; vérifier consiste à confronter le matériel réel, les paquets, les cas limites et l'intention à votre environnement.</p>
  <h4>Le test de la carte et quatre filtres de délégation</h4>
  <p>Avant qu'un agent ne touche un fichier, comment décider s'il faut déléguer, faire ensemble ou faire soi-même ? Commencez par le test de la carte en cinq questions.</p>
  <p>Une carte est votre propre modèle mental de ce à quoi ressemble une bonne sortie et de ce qui la casse. Posez cinq questions : Pouvez-vous décrire un bon résultat en deux phrases ? Pouvez-vous citer trois pannes courantes de cette tâche ? Avez-vous réalisé une tâche semblable à la main au moins cinq fois ? Savez-vous repérer une erreur de l'IA sans demander à un autre modèle ? Engageriez-vous votre réputation sur votre capacité à la vérifier ? Si une seule réponse est non, ne déléguez pas encore l'exécution. Gardez l'IA comme tuteur pendant que vous construisez votre maîtrise manuelle, car déléguer sans carte revient à jouer au hasard.</p>
  <p>Appliquez quatre filtres avant toute délégation. Premièrement, ne sous-traitez jamais les validations médicales, juridiques, critiques pour la sécurité, la notation finale ni les engagements sortants irréversibles. Deuxièmement, ne déléguez jamais sans réussir le test de la carte en cinq questions. Troisièmement, protégez les compétences clés en mode co-réalisation où vous dirigez et vérifiez chaque morceau. Quatrièmement, ne déléguez un travail borné et vérifiable que lorsque vérifier va plus vite que faire, et vérifiez à l'aveugle depuis les artefacts plutôt qu'en croyant le récit du travailleur.</p>
  <p>À retenir : si vous ne pouvez pas vérifier la sortie sans consulter un autre modèle, vous n'êtes pas prêt à la déléguer.</p>
  <h4>Dette cognitive, bureaucratie factice et montée d'un échelon</h4>
  <p>Comment la délégation déraille-t-elle même avec de solides compétences au départ ? Par une dette cognitive silencieuse de votre côté, et une bureaucratie factice du côté de l'agent.</p>
  <p>La dette cognitive est l'écart entre ce que vous livrez avec l'IA et ce que vous comprenez réellement. Vérifiez cinq signaux chaque mois : livrer du code impossible à expliquer ligne par ligne, corriger des bogues en régénérant au lieu de chercher la cause racine, voir votre temps de relecture tomber près de zéro, ressentir un malaise à travailler sans IA ou ne plus savoir enseigner le sujet sur feuille blanche. Si deux signaux ou plus s'appliquent, mettez la délégation en pause et remboursez la dette en expliquant sur feuille blanche, en soumettant la sortie à des entrées invalides ou en reconstruisant une tâche à la main.</p>
  <p>En parallèle, se méfier des agents ne justifie jamais une bureaucratie factice. Les agents laissés libres d'inventer leurs propres garde-fous ajoutent des modes simulation par défaut, des plafonds quotidiens arbitraires et des arrêts « demandez d'abord » qui bloquent le travail local. Supprimez cette friction non demandée, gardez fermes les vraies limites comme les secrets, les bureaux actifs et les actions externes irréversibles, et régulez selon les mesures de quota réelles plutôt que des suppositions.</p>
  <p>Lorsque le code répétitif devient bon marché, la valeur humaine monte d'un échelon : découper des tranches propres, concevoir des contrôles impossibles à tromper, repérer les dérives subtiles et décider ce qui mérite d'être construit.</p>
  <p>À retenir : remboursez la dette cognitive tôt, refusez la bureaucratie factice et placez votre effort là où le jugement humain tranche.</p>
</details>

---

## Pourquoi « avoir l'air juste » n'est pas une vérification : le cas VLAN 50

Un réseau local virtuel (VLAN) sépare des groupes d’appareils sur un même réseau. Les ressources humaines (RH) utilisent le VLAN 50. Seuls deux ordinateurs de ce service doivent accéder au réseau d’administration, le VLAN 10. La liste de contrôle d’accès (ACL) du routeur détermine qui peut passer. DHCP attribue les adresses automatiquement et NAT traduit les adresses entre réseaux.

Prenons un exemple concret tiré des réseaux. *(Si vous ne travaillez pas sur des routeurs, passez vite sur la syntaxe Cisco ; le même schéma frappe les migrations SQL, les scripts d'**IC** [Intégration Continue] et les manifestes de déploiement.)* Le prompt semblait précis : *« Configurez un routeur Cisco avec le VLAN 50 pour les RH sur 10.50.0.0, un pool DHCP, et une ACL limitant l'accès au VLAN 10 d'administration sauf pour deux IP approuvées. »* Le modèle a renvoyé une configuration soignée avec sous-interfaces, relais DHCP, ACL explicite et exemption NAT. À la lecture rapide, chaque ligne ressemblait à un exemple de manuel.

Le suivi ligne par ligne a révélé **quatre bogues distincts** :

1. **Mauvais port trunk (`GigabitEthernet0/1.50`) :** Le modèle a choisi `Gi0/1` parce que c'est le défaut le plus courant dans les manuels. Le vrai trunk se trouvait sur `Gi0/2`. La sous-interface existait en logiciel et nulle part sur le câble.
2. **Masque de sous-réseau non vérifié (`10.50.0.1 255.255.255.0`) :** Le campus utilisait des sous-réseaux en `/23`. La consigne ne le précisait pas et l’agent a choisi `/24`. Un poste à l’adresse `10.50.0.5` tenterait de joindre `10.50.1.5` via un routeur alors que les deux adresses appartiennent au même sous-réseau du campus.
3. **Intention de sécurité inversée (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`) :** Le masque générique `0.0.0.255` ignore le dernier nombre de l’adresse source. La règle autorise les adresses de `10.50.0.0` à `10.50.0.255`, y compris celles de postes qui devraient être bloqués.
4. **Interface WAN inexistante (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`) :** Le matériel utilisait un nommage à trois emplacements (`GigabitEthernet0/0/0`). Les paquets NAT allaient disparaître sans bruit.

Une seule des quatre erreurs (le nom d'interface) aurait même déclenché un avertissement du routeur. Les trois autres auraient passé une relecture distraite et échoué lentement en production. Lire consiste à balayer une syntaxe familière ; vérifier consiste à confronter hypothèses, paquets, cas limites et intention réelle à votre environnement.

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

## Déplacer votre valeur

*« Ne laissez pas l'IA remplacer votre travail »* défend la frappe au clavier au lieu du jugement. Posez plutôt deux questions plus précises :

1. *Quelle couche de ce travail peut être automatisée dès maintenant sans baisser la qualité, augmenter le risque ni retirer la responsabilité humaine ?*
2. *Une fois cette couche automatisée, quel nouveau goulet d'étranglement apparaît ?*

Quand le code répétitif devient bon marché, le goulet d'étranglement monte d'un échelon : découper des tranches nettes, concevoir des contrôles impossibles à tromper, repérer les dérives discrètes et décider ce qui mérite d'exister. Automatiser l'échelon inférieur ne réduit pas la valeur humaine ; cela la déplace là où le jugement compte vraiment.

## Deux prompts de départ pour pratiquer la couche 9

Dans le manuel compagnon, la **couche 9** est la couche de gouvernance au-dessus du codage quotidien : au lieu de retoucher deux fois à la main la même sortie générée, vous transformez les erreurs récurrentes en règles applicables et corrigez les fichiers sources qui produisent la sortie. Remplacez le texte entre `[crochets]` par votre propre erreur ou chemin avant de coller (extrait de la bibliothèque complète [Governing AI Agents Prompt Library](https://lennertvhoy.github.io/governing-ai-agents/#prompt-library) `[EN]`).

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
