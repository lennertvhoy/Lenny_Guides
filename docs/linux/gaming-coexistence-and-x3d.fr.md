---
title: Cohabitation avec le jeu et isolation par cgroups Linux
description: Éviter les interblocages par inversion de priorité Btrfs io.max, les arrêts forcés de systemd-oomd et la contention CPU en arrière-plan sur un poste Linux qui exécute builds, conteneurs et jeux sensibles à la latence.
---

# Cohabitation avec le jeu et isolation par cgroups Linux

Garder des temps de trame stables sur un poste de travail Linux qui exécute aussi des conteneurs, bases de données, builds et services d'IA locaux, grâce au placement dans les cgroups `systemd` et au gel par `cgroup.freeze`, sans provoquer d'interblocages Btrfs `io.max` ni d'arrêts forcés par `systemd-oomd`.

!!! note "Environnement de test"
    Les mesures ci-dessous ont été relevées sur Arch Linux avec une racine Btrfs sur NVMe, un processeur **dual-CCD** (deux Core Complex Dies sur un même boîtier CPU) AMD Ryzen 7900X3D (CCD0 cœurs 3D V-Cache `0-5,12-17` ; CCD1 cœurs fréquence `6-11,18-23`), une AMD Radeon RX 7800 XT et Hyprland (un gestionnaire de fenêtres Wayland en mosaïque). Les mécanismes de cgroup, `io.max` et `systemd-oomd` s'appliquent à n'importe quel bureau Linux moderne sous systemd.

## Problème

Un poste Linux exécutant des builds, conteneurs et scripts de collecte en arrière-plan entre en conflit avec les applications plein écran sensibles à la latence par quatre voies distinctes :

1. **Interblocages Btrfs par inversion de priorité causés par `io.max` :** Limiter des unités en arrière-plan avec `IOReadBandwidthMax` / `IOWriteBandwidthMax` (`io.max`) déclenche des gels complets du système de plusieurs secondes sur Btrfs. Un écrivain bridé conserve malgré tout des verrous partagés de transaction/commit Btrfs et des pages verrouillées, forçant les programmes de premier plan non bridés (y compris les jeux et `systemd-journald`) à attendre derrière lui alors que `iostat` montre le SSD NVMe presque inactif.
2. **Arrêts forcés inattendus par `systemd-oomd` :** Sur les bureaux utilisant **zram** (swap compressé en RAM), le seuil par défaut `SwapUsedLimit=80%` de `systemd-oomd` se déclenche pendant les longues sessions et ignore `oom_score_adj` (le score de priorité du noyau pour les arrêts OOM) ainsi que `ManagedOOMPreference` dans les cgroups appartenant à l'utilisateur sous `app.slice`.
3. **Scripts de barre non bridés dans `session.slice` :** Placer des quotas CPU sur `app.slice` et `background.slice` rate les widgets lancés par votre gestionnaire de fenêtres dans `session.slice/wayland-wm@*.service`. Un seul script de barre lourd qui parcourt de grosses bases locales peut saturer des threads et des lectures NVMe en pleine partie.
4. **Migration de threads entre CCD sur les CPU multi-CCD asymétriques :** Sur les puces X3D asymétriques où un seul CCD dispose du 3D V-Cache, les threads de jeu non épinglés dérivent vers le CCD sans cache à côté des builds d'arrière-plan.

## Ce qui fonctionne vraiment

Séparez la latence interactive du débit d'arrière-plan via le placement dans les slices `systemd`, l'affinité CPU et la mise en pause par gel (`cgroup.freeze`), jamais avec des limites de bande passante disque (`io.max`).

```mermaid
flowchart TB
    subgraph Cgroups["Isolation par slices systemd"]
        GameSlice["game.slice (MemoryLow=4G)<br/>Exclue de la surveillance oomd de app.slice"] --> FG["Cœurs avant-plan / V-Cache"]
        SessionWM["session.slice -> Compositeur et Xwayland<br/>(Sans quota, sans bridage)"] --> FG
        SessionKids["session.slice -> Widgets de barre et scripts<br/>(Épinglés hors des cœurs avant-plan)"] --> BG["Cœurs arrière-plan"]
        BgSlices["system.slice / app.slice / background.slice<br/>(AllowedCPUs + CPUQuota + cgroup.freeze)"] --> BG
    end
```

### Pourquoi `io.max` échoue sur Btrfs (et ce qui le remplace)

Mesuré sur une racine Btrfs sur NVMe lors d'écritures identiques de conteneurs en arrière-plan parallèles à une sonde d'écriture synchrone de 4 Kio non bridée :

| Politique disque d'arrière-plan | Sauvegarde 4 Kio non bridée (médiane) | Pire blocage observé | `%util` disque observé |
|---|---|---|---|
| Sans charge d'arrière-plan | 9 ms | 11–41 ms | 5% |
| Bridé via `io.max` (`40M`) | 5 900–10 200 ms | 9 400–10 200 ms | 5–39% (bloqué sur les verrous Btrfs) |
| I/O d'arrière-plan non bridées | 110–136 ms | 9,9–17,7 s (une fois par commit) | 93–99% |

Ne configurez jamais `IOReadBandwidthMax` ni `IOWriteBandwidthMax` sur Btrfs pour « protéger » les applications de premier plan. Limitez plutôt le CPU (`CPUQuota` + `AllowedCPUs`) et **gelez** les tâches lourdes d'arrière-plan (builds, suites de tests, scrubs, indexation locale) avec `systemctl --user freeze` (`cgroup.freeze`) pendant qu'un jeu plein écran est actif, puis dégelez-les proprement ensuite.

### Protection structurelle contre `systemd-oomd` via `game.slice`

`systemd-oomd` ne tue que les cgroups situés sous une slice portant `ManagedOOMSwap=kill` ou `ManagedOOMMemoryPressure=kill` (sur les bureaux systemd, `app.slice`). Lancer les jeux dans une slice sœur `game.slice` les retire complètement de l'arbre des candidats de `oomd` tout en gardant `SwapUsedLimit=95%` comme filet de sécurité contre les vrais processus fous dans `app.slice`.

### Isoler `session.slice` sans brider le compositeur

Ne mettez jamais de `CPUQuota` sur `wayland-wm@*.service`. Épinglez plutôt les scripts enfants à l'intérieur du cgroup du compositeur (tout sauf le compositeur et `Xwayland`) sur les cœurs d'arrière-plan pour que les processus fils héritent automatiquement de cette affinité.

### Épinglage CPU X3D asymétrique (note spécifique au matériel)

Sur les CPU X3D dual-CCD (comme le Ryzen 7900X3D de l'environnement de test), passer le pilote AMD 3D V-Cache en mode `cache` (`echo cache | sudo tee /sys/bus/platform/drivers/amd_x3d_vcache/AMDI0101:00/amd_x3d_mode`, vérifiez le chemin exact du périphérique sur votre carte mère) et épingler les jeux sur le CCD0 (`0-5,12-17`) plus éventuellement trois cœurs haute fréquence (`7-9,19-21`) pour les moteurs très multithreadés (via `AllowedCPUs=` dans un drop-in de slice ou `taskset -c 0-5,12-17,7-9,19-21`) a réduit le temps d'attente en file sur une charge de jeu à 40 threads de ~10% à ~1–2% tout en laissant `system.slice`, `app.slice` et `background.slice` sur les cœurs restants (`6,10,11,18,22,23`).

## Configuration et commandes

### 1. Déléguer `cpuset`, `io` et `memory` au gestionnaire utilisateur

Créez `/etc/systemd/system/user@<uid>.service.d/60-delegation.conf` :

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Appliquez proprement sans tuer votre session graphique (n'exécutez jamais `systemctl restart user@<uid>.service` depuis Wayland) :

```bash
sudo systemctl daemon-reload
systemctl --user daemon-reexec
```

### 2. Configurer `systemd-oomd` et `game.slice`

Relevez le seuil de sécurité zram dans `/etc/systemd/oomd.conf.d/30-swap-backstop.conf` :

```ini
[OOM]
SwapUsedLimit=95%
```

Créez `~/.config/systemd/user/game.slice.d/50-game-protect.conf` (ne définissez pas `ManagedOOMSwap=continue` ; l'exemption vient du placement hors de `app.slice`) :

```ini
[Slice]
MemoryLow=4G
```

Définissez `MemoryLow=8G` sur les unités parentes afin que la protection mémoire du noyau se propage vers `game.slice` (par exemple via `sudo systemctl edit user.slice`, `user-<uid>.slice` et `user@<uid>.service`, en ajoutant `[Slice]` ou `[Service]` avec `MemoryLow=8G`).

Collez ensuite cette ligne dans **Steam -> Propriétés du jeu -> Général -> Options de lancement** (où Steam remplace `%command%` par l'exécutable du jeu ; ne collez pas `%command%` directement dans bash) :

```text
systemd-run --user --scope --slice=game.slice -p KillMode=none %command%
```

Pour épingler les slices utilisateur d'arrière-plan hors de vos cœurs de premier plan, ajoutez `AllowedCPUs=<background-cores>` sous `[Slice]` dans `~/.config/systemd/user/background.slice.d/50-cpus.conf` (et de même pour `app.slice` si nécessaire).

Confirmez les réglages actifs de `oomd` et vérifiez qu'aucune limite `io.max` ne subsiste :

```bash
oomctl
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'
cat /proc/pressure/io
```

Si `/proc/pressure/io` (Linux PSI, Pressure Stall Information) affiche `full avg10 > 5` (pourcentage moyen sur 10 secondes pendant lequel toutes les tâches exécutables ont été bloquées sur les I/O) alors que `iostat -x 1 3` montre un faible `%util`, cherchez immédiatement une limite `io.max` résiduelle.

### 3. Geler les tâches lourdes d'arrière-plan pendant qu'un jeu tourne (`cgroup.freeze`)

Encapsulez les builds, suites de tests et scrubs dans un petit script `systemd-run` qui gèle l'unité transitoire tant que votre processus de premier plan cible tourne, puis la dégèle automatiquement à la sortie :

```bash
#!/usr/bin/env bash
# Usage: yield-on-play <unit-name> <foreground-proc-name> -- <command...>
set -u
unit="$1"; fg_proc="$2"; shift 2
[ "${1:-}" = "--" ] && shift

systemd-run --user --quiet --collect --unit="$unit" \
  -p Nice=19 -p CPUSchedulingPolicy=idle -p IOSchedulingClass=idle \
  --working-directory="$PWD" "$@" || exit 1

frozen=0
while systemctl --user is-active -q "$unit"; do
  if pgrep -x "$fg_proc" >/dev/null; then
    [ "$frozen" -eq 0 ] && systemctl --user freeze "$unit" && frozen=1
  elif [ "$frozen" -eq 1 ]; then
    systemctl --user thaw "$unit" && frozen=0
  fi
  sleep 2
done
```

### 4. Sécurité du sous-voltage GPU AMD par AppID (optionnel)

Un sous-voltage stable pendant des dizaines d'heures dans un titre (`-60 mV`) peut déclencher un `ring gfx_0.0.0 timeout` et des réinitialisations avec perte de VRAM (mémoire vidéo GPU) irrécupérable dans les jeux **`vkd3d-proton`** plus exigeants (la couche de traduction Direct3D 12 vers Vulkan de Proton). N'appliquez des décalages de tension que pour des **Steam AppIDs** vérifiés (les identifiants numériques de jeu Steam) et réinitialisez à la valeur d'origine (`0 mV`) au démarrage et à la sortie :

```bash
# Check across all boots for GPU resets (journalctl -k only checks the current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Modes d'échec et limites réelles

- **Les commits Btrfs non bridés peuvent encore provoquer un pic ponctuel :** Retirer `io.max` supprime les interblocages sur verrous de plusieurs secondes, mais la création d'instantanés lourds ou l'extraction de conteneurs provoque tout de même une brève pause de commit à moins d'être gelée avec `cgroup.freeze`.
- **OOM du noyau contre `systemd-oomd` :** `game.slice` protège contre `systemd-oomd`, pas contre l'OOM killer du noyau. Associez-la à `oom_score_adj = -300` sur l'arborescence de processus du jeu si vous exécutez en parallèle des charges mémoire lourdes.
- **Pagination du tas en zram dans les JVM et applications d'arrière-plan :** Les tas paresseux (`-Xms512m -Xmx8196m`) paginent dans zram et déclenchent des défauts de page majeurs dès qu'ils sont sollicités ; vérifiez le champ 12 de `/proc/<pid>/stat` (`majflt`, défauts de page majeurs nécessitant du swap ou des lectures disque) et fixez `-Xms` égal à `-Xmx` lorsque la RAM le permet.
- **Blocages par vol de focus sous Hyprland :** La valeur par défaut `misc.focus_on_activate = true` peut laisser des fenêtres d'arrière-plan disputer le focus aux jeux Proton en plein écran ; définissez `focus_on_activate = false` dans votre configuration Hyprland.

## Pour aller plus loin

- [Synthèse vocale locale ROCm et VRAM](../local-ai/rocm-local-tts-and-vram.md) : gardes d'admission VRAM et mise en pause des services d'IA locaux.
- [Sauvegardes et survie disque](backups-and-disk-survival.md) : organisation des sous-volumes Btrfs pour garder les installations de jeux et caches de shaders hors des instantanés Snapper.
- [Bureau Hyprland sans tête pour agents GUI](../safety/headless-agent-desktop.md) : garder les agents graphiques hors de votre bureau physique.
