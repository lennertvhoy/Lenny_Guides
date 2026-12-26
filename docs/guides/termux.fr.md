---
title: Se connecter à distance avec Termux
description: Créez une clé pour votre téléphone et utilisez SSH pour consulter un projet Git ou reprendre une session de terminal.
lang: fr
translation_key: guide-termux
---

# Se connecter à distance avec Termux { #termux }

La compilation est-elle terminée ? Termux est une application de terminal pour Android. Elle permet de vous connecter à votre ordinateur par SSH (Secure Shell) pour consulter un projet Git. L’ordinateur doit accepter les connexions SSH et être accessible sur le réseau local ou via Tailscale, un réseau privé qui relie vos appareils.

## Reprendre une session après une coupure { #resume-en-une-phrase }

Une fois la connexion établie, vos commandes s’exécutent sur l’ordinateur. Si vous y avez lancé une tâche dans `tmux`, la session reste ouverte même si le téléphone se déconnecte. Reconnectez-vous et reprenez la session pour voir le résultat.

## Les outils sur le téléphone { #ce-que-cela-fait }

Termux offre une ligne de commande semblable à celle de Linux.

- `ssh` vous connecte à votre ordinateur.
- `git` permet de consulter des dépôts, de récupérer des modifications et de vérifier le travail d’un collègue.
- `nano` permet de faire de petites retouches.
- Les commandes Unix habituelles comme `ls`, `cd`, `cat` et `grep` fonctionnent aussi.

Pour programmer plus longtemps, privilégiez un ordinateur portable avec un environnement de développement complet.

## Quand l'utiliser

Utilisez Termux pour des tâches courtes et à faible risque loin de votre bureau :

- Exécuter `git status` ou `git log` dans `~/Projects/my-project`.
- Vous rattacher à une session `tmux` pour voir si une longue compilation est terminée.
- Lire de courts journaux ou fichiers d'état en déplacement.
- Valider une seule étape suivante bien bornée.

Réservez les gros diffs, les fusions, les décisions de sécurité et les installations à un vrai clavier et un grand écran.

## Ce qu'il vous faut

- Un téléphone ou une tablette Android (désigné par `student-phone` dans les exemples ci-dessous).
- Termux installé depuis **F-Droid**.
- Votre ordinateur hôte (désigné par `studybox` dans les exemples ci-dessous) joignable sur le réseau local ou via [Tailscale](tailscale.md) (un VPN maillé WireGuard privé), avec SSH activé.
- Environ 15 minutes pour la configuration initiale.

## Installer et vérifier

1. Installez Termux depuis [F-Droid](https://f-droid.org/packages/com.termux/) `[EN]`.
2. Mettez à jour les paquets et installez OpenSSH, Git et Nano :

   ```bash
   pkg update && pkg upgrade -y
   pkg install -y openssh git nano
   ```

3. Vérifiez que chaque outil affiche son numéro de version :

   ```bash
   ssh -V
   git --version
   nano --version
   ```

## Votre premier workflow réel

### 1. Créer une clé pour ce téléphone { #1-creer-ou-copier-une-cle-ssh }

Créez une nouvelle paire de clés Secure Shell (SSH) sur chaque téléphone. Choisissez un libellé unique et une phrase secrète. Gardez la clé privée sur ce téléphone. Si le fichier existe, arrêtez-vous et utilisez un autre nom partout. Remplacez `alex` et `100.x.y.z` par le compte et l’adresse du serveur SSH.

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
ssh-keygen -t ed25519 -f ~/.ssh/study_phone -C study-phone-01
ssh-keygen -lf ~/.ssh/study_phone.pub
```

Sur l’hôte, affichez l’empreinte du serveur avec `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Comparez-la à l’empreinte Ed25519 du téléphone avant de confirmer. Si le serveur accepte un mot de passe, lancez cette commande dans Termux.

```bash
ssh-copy-id -i ~/.ssh/study_phone.pub alex@100.x.y.z
```

Sinon, affichez `cat ~/.ssh/study_phone.pub` sur le téléphone. Sur l’hôte, lancez `mkdir -p ~/.ssh && chmod 700 ~/.ssh`, ajoutez cette seule ligne publique à la fin avec `nano ~/.ssh/authorized_keys`, puis exécutez `chmod 600 ~/.ssh/authorized_keys`. Comparez l’empreinte de la clé du téléphone avec la sortie de `ssh-keygen -lf ~/.ssh/authorized_keys`. Notez le libellé et l’empreinte.

### 2. Ajouter des keepalives SSH mobiles (`~/.ssh/config`)

Les opérateurs mobiles et les basculements Wi-Fi coupent silencieusement les connexions TCP inactives. Ajoutez `ServerAliveInterval` et `ServerAliveCountMax` dans `~/.ssh/config` pour que les connexions coupées soient détectées proprement au lieu de figer le terminal :

```sshconfig
Host studybox
  HostName 100.x.y.z
  User alex
  IdentityFile ~/.ssh/study_phone
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

Verrouillez les permissions de votre dossier SSH et de sa configuration :

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/config ~/.ssh/study_phone
```

### 3. Se connecter et vérifier votre projet

```bash
ssh studybox
cd ~/Projects/my-project
git status
```

Si vous lancez des tâches en arrière-plan ou des agents de codage dans `tmux` sur `studybox`, rattachez-vous directement avec `tmux attach`, puis détachez-vous avec `Ctrl+B` suivi de `d` avant de taper `exit`.

## Problèmes courants et solutions

| Symptôme | Cause | Solution |
| --- | --- | --- |
| `ssh: command not found` | OpenSSH n'est pas installé. | Exécutez `pkg install -y openssh`. |
| `Connection refused` | Le serveur SSH est arrêté sur `studybox` ou le pare-feu bloque le port 22. | Vérifiez `sudo systemctl status sshd` (`ssh` sous Debian/Ubuntu) sur `studybox` et confirmez que Tailscale est actif. |
| `Permission denied (publickey)` | Clé publique absente sur `studybox` ou permissions trop larges sur la clé. | Ajoutez la ligne `.pub` dans `~/.ssh/authorized_keys` ; exécutez `chmod 600 ~/.ssh/study_phone` dans Termux. |
| Termux fige ou se ferme en changeant d'application | Optimisation de batterie Android ou vieille version du Play Store. | Réinstallez depuis F-Droid et excluez Termux de l'optimisation de batterie dans les paramètres Android. |
| SSH se bloque après un passage du Wi-Fi à la 4G/5G | Table NAT inactive expirée sans paquets keepalive. | Ajoutez `ServerAliveInterval 30` et `ServerAliveCountMax 3` à `~/.ssh/config`. |
| Les touches spéciales (`Ctrl`, `Esc`, `|`) sont pénibles à taper | Le clavier mobile par défaut masque les touches de terminal. | Utilisez la barre de touches supplémentaires intégrée à Termux au-dessus du clavier ou installez un clavier pour développeur. |

## Notes de sécurité

!!! warning "Le téléphone sert aux vérifications courtes"
    Les gros diffs, les changements d'identifiants et les commandes destructrices se font sur ordinateur portable.

- Gardez un verrouillage d'écran et le chiffrement complet de l'appareil activés si vous stockez des clés privées SSH sur votre téléphone.
- Ne stockez jamais de mots de passe ou de clés API dans des notes en clair sur le téléphone.
- Téléphone perdu ? Révoquez son accès réseau et retirez sur chaque hôte la seule clé publique correspondant au libellé et à l’empreinte enregistrés. Fermez les sessions ouvertes et testez un autre appareil.
- Connectez-vous via [Tailscale](tailscale.md) plutôt que d'exposer directement le port 22 sur un Wi-Fi public.

## À lire ensuite

- [Tailscale](tailscale.md) : joindre `studybox` de n'importe où et exposer des interfaces web locales en loopback via `tailscale serve`.
- [Configuration étudiant](../getting-started/student-setup.md) : installer SSH, Git et `tmux` sur votre machine principale.
- [Limites de sécurité](../safety/boundaries.md) : règles pour séparer les vérifications rapides sur téléphone du travail sur station.
