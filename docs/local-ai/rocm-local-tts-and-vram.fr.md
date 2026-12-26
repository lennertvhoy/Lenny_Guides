---
title: Synthèse vocale neuronale locale sur AMD ROCm (zéro VRAM au repos)
description: Synthèse vocale neuronale locale activée par socket sous Linux avec activation de socket systemd, gardes d'admission VRAM /sys/class/drm et réglage du cache KV de VoxCPM2.
---

# Synthèse vocale neuronale locale sur AMD ROCm (zéro VRAM au repos)

Pour une démonstration de synthèse vocale sous Linux, prévoyez **36 à 62 secondes** pour recharger le modèle. Les **0,12 à 0,17 seconde** mesurées concernent une interruption de traitement avec le modèle déjà chargé. Le lancement du client seul prend environ 20 ms. Le service libère la mémoire graphique au déchargement du modèle.

!!! note "Environnement de test"
    Tous les temps et benchmarks ci-dessous ont été mesurés avec [`lennertvhoy/rocm-gpu-tts`](https://github.com/lennertvhoy/rocm-gpu-tts) [EN] sur Arch Linux avec une AMD Radeon RX 7800 XT (`gfx1101`, 16 Gio de VRAM), ROCm 7.2 (la pile de calcul GPU d'AMD), PyTorch 2.14.1+rocm7.2 et OpenBMB VoxCPM2 (2 milliards de paramètres, `bf16`).

## Problème

Exécuter une synthèse vocale (TTS) neuronale localement sur un poste de travail quotidien échoue généralement de l'une de ces deux manières :

1. **Imports CLI à froid à chaque appel :** Importer PyTorch et charger un modèle de 2 milliards de paramètres à chaque appel `say` prend des dizaines de secondes avant de prononcer un seul mot.
2. **Occupation permanente de la VRAM :** Laisser le serveur TTS chargé en continu bloque ~8,2 à 10 Gio de VRAM GPU et ~3,6 Gio de RAM au repos, empêchant les jeux, les LLM locaux ou d'autres tâches GPU de démarrer.

Avec les réglages par défaut sous ROCm, VoxCPM2 tourne également près du temps réel (**RTF**, Real-Time Factor = temps de synthèse divisé par la durée audio, autour de `0,96–1,03`, où `< 1,0` signifie plus rapide que le temps réel) parce que son cache KV statique de 8192 positions force une multiplication matricielle par lots en fp32 sur tout le tampon à chaque pas. Sans déplacement des caches et réglage des cgroups, les démarrages à froid saturent aussi `/tmp` sur les petits montages `tmpfs` et voient leur temps de chargement doubler sous des limites `MemoryHigh` trop basses.

## Ce qui fonctionne vraiment

Séparez la pile en un client en bibliothèque standard sans import lourd de ~20 ms (`say`, `gpu-tts`, `tts-render`) et un démon activé par socket `systemd` (`rocm-gpu-tts.socket` -> `rocm-gpu-tts.service`) qui charge le modèle à la première requête et s'arrête après 20 minutes d'inactivité.

```mermaid
flowchart LR
    CLI["say / gpu-tts / tts-render (~20 ms stdlib)"] -->|"Socket Unix ($XDG_RUNTIME_DIR/rocm-gpu-tts.sock)"| GUARD["Garde d'admission (/proc/meminfo, VRAM /sys/class/drm, hook d'occupation)"]
    GUARD -->|"Autorisé"| DAEMON["Démon VoxCPM2 (bf16, kv_cache=1024)"]
    DAEMON -->|"PCM s16le en direct (flux audio 16 bits ; préempte le batch en ~0,15 s)"| PLAY["paplay / pw-cat / ffplay"]
    DAEMON -->|"WAV 48 kHz en lot"| FFMPEG["ffmpeg loudnorm (sonie EBU R128) + métadonnées de chapitres"]
    CLI -.->|"Repli 1 (optionnel, en ligne)"| EDGE["Edge Neural TTS"]
    CLI -.->|"Repli 2 (optionnel, CPU hors ligne)"| PIPER["Piper CPU TTS"]
```

Quatre choix d'architecture garantissent la fiabilité sur un GPU de bureau partagé :

1. **Activation par socket sans consommation au repos + garde VRAM `/sys/class/drm` :** Au repos, seul le socket léger `systemd` écoute (`0,0 Gio` de VRAM, `0 Mo` de RAM). Avant de démarrer ou de servir la synthèse GPU, la garde d'admission vérifie l'absence de fichier de blocage manuel (`gpu-tts hold`), exécute un hook optionnel `busy_command` (pour céder la place aux jeux ou aux LLM locaux), lit `/proc/meminfo` (`MemAvailable >= 3.0 GiB`) et contrôle `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (`>= 10.0 GiB` de VRAM libre). En cas de blocage, le client bascule proprement selon `gpu -> edge -> piper`.
2. **Réduire le cache KV statique de VoxCPM2 de `8192` à `1024` :** Définir `kv_cache = 1024` avec `MIOPEN_FIND_MODE=FAST` et `TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1` fait chuter le RTF de `~1,0` à **`0,38–0,42`** (~2,6× plus rapide) tout en prenant encore en charge des segments d'environ 60 secondes.
3. **Préemption interactive :** Pendant que `tts-render` génère un long document par lots (en combinant du `s16le PCM` en direct, flux audio non compressé 16 bits signé little-endian, avec du traitement par lots `ffmpeg loudnorm`, normalisation de sonie EBU R128), les requêtes interactives `say` préemptent aux frontières de segments avec un **TTFA** (temps jusqu'au premier son, time-to-first-audio) de **`0,12–0,17 s`**, et le traitement par lots reprend proprement ensuite.
4. **Normalisation de texte en pur Python :** Nettoyage Markdown, développement des nombres et devises en néerlandais/anglais, un sous-ensemble **SSML** (Speech Synthesis Markup Language : `<speak>`, `<break>`, `<sub>`, `<say-as>`, `<lang>`, `<prosody>`), des raccourcis texte (`[pause 800ms]`, `[chapter Title]`) et un `lexicon.tsv` rechargé à chaud (dictionnaire de prononciation séparé par tabulations) s'exécutent avant que le texte n'atteigne le modèle.

### États du budget VRAM (GPU de test 16 Gio)

| État du démon | VRAM utilisée (`mem_info_vram_used`) | RAM système (RSS) | Notes |
|---|---:|---:|---|
| Repos (`rocm-gpu-tts.socket` en écoute seule) | **0,0 Gio** | **0 Mo** | Quitte proprement après 20 min d'inactivité ; zéro contention |
| Plancher de la garde d'admission (`min_free_vram_gib`) | requiert `>= 10,0 Gio` libre | requiert `>= 3,0 Gio` dispo | Vérifié via `/sys/class/drm` et `/proc/meminfo` |
| VoxCPM2 chargé (`bf16`, `kv_cache=1024`) | **~8,2 Gio** | **~3,6 Gio** | `MemoryHigh=infinity`, plafond dur `MemoryMax=12G` |
| Pic de synthèse active (`6` pas, WAV 48 kHz) | **~9,4–10,0 Gio** | **~4,1 Gio** | `say` en direct préempte les lots en `0,12–0,17 s` TTFA |

### Résumé du benchmark WER Whisper

L'intelligibilité a été vérifiée de manière reproductible en synthétisant des corpus fixes néerlandais/anglais, en les transcrivant avec Whisper `large-v3-turbo`, en normalisant les nombres et réécritures phonétiques du domaine et en calculant le taux d'erreur sur les mots (WER, Word Error Rate) :

| Corpus et moteur | WER néerlandais | WER anglais | RTF |
|---|---|---|---|
| Jeu de 16 phrases (10 NL, 6 EN) : Edge Neural (`Arnaud` / `Andrew`) | 7,6% | 1,2% | 0,39 (réseau inclus) |
| Jeu de 16 phrases : Chatterbox multilingue (0.5B) | 12,8% | 0,9% | 1,11 |
| Jeu de 16 phrases : VoxCPM2 (cache KV par défaut `8192`) | 10,4% | 0,0% | 0,96 |
| Jeu de 64 phrases (40 NL, 24 EN) : Edge Neural (`Arnaud` / `Andrew`) | 9,0% | 1,7% | n/d |
| Jeu de 64 phrases : **VoxCPM2 (`kv_cache=1024`, ref + continuation)** | **8,6%** | **1,2%** | **0,38–0,42** |

(*`ref + continuation`* fournit un court extrait audio de référence accompagné du début exact de sa transcription pour que les longs lots conservent une voix et un rythme réguliers.)

VoxCPM2 en local égale les voix neuronales cloud Edge en intelligibilité néerlandaise et anglaise sans aucun appel API.

## Configuration et commandes

Pour la configuration testée avec ROCm 7.2, utilisez Python 3.11 ou supérieur, `ffmpeg` et `paplay`. Installez en ligne. Placez un court enregistrement autorisé dans le dépôt sous le nom `english-clip.wav`. Gardez l’environnement virtuel actif. Consultez le [guide du projet](https://github.com/lennertvhoy/rocm-gpu-tts) [EN] pour les autres pilotes.

```bash
git clone https://github.com/lennertvhoy/rocm-gpu-tts.git
cd rocm-gpu-tts
base="$HOME/.local/share/rocm-gpu-tts"
mkdir -p "$base" ~/.config/systemd/user ~/.config/rocm-gpu-tts
python3 -m venv "$base/venv"
source "$base/venv/bin/activate"
python -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/rocm7.2
python -m pip install -e ".[daemon]"
HF_HOME="$base/hf" HF_HUB_OFFLINE=0 python -c \
  "from voxcpm import VoxCPM; VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False)"
# Place english-clip.wav here before continuing.
gpu-tts voice-add en-male english-clip.wav --lang en
cp systemd/rocm-gpu-tts.{socket,service} ~/.config/systemd/user/
```

Installez ou inspectez ensuite les unités utilisateur `systemd` afin que le socket écoute immédiatement tout en laissant Python déchargé jusqu'à la première utilisation :

```ini
# ~/.config/systemd/user/rocm-gpu-tts.socket
[Unit]
Description=rocm-gpu-tts socket (local GPU text-to-speech, starts on first use)

[Socket]
ListenStream=%t/rocm-gpu-tts.sock
SocketMode=0600
TriggerLimitIntervalSec=10
TriggerLimitBurst=100

[Install]
WantedBy=sockets.target
```

```ini
# ~/.config/systemd/user/rocm-gpu-tts.service
[Unit]
Description=rocm-gpu-tts daemon (VoxCPM2 on GPU; exits when idle)
Requires=rocm-gpu-tts.socket
After=rocm-gpu-tts.socket
StartLimitIntervalSec=60
StartLimitBurst=30

[Service]
Type=simple
ExecStartPre=/usr/bin/mkdir -p %h/.local/share/rocm-gpu-tts/cache/tmp %h/.local/share/rocm-gpu-tts/cache/torchinductor %h/.local/share/rocm-gpu-tts/cache/triton
ExecStart=%h/.local/share/rocm-gpu-tts/venv/bin/python -m gpu_tts.daemon
Environment=ROCM_GPU_TTS_HOME=%h/.local/share/rocm-gpu-tts
Environment=HF_HOME=%h/.local/share/rocm-gpu-tts/hf
Environment=TMPDIR=%h/.local/share/rocm-gpu-tts/cache/tmp
Environment=TORCHINDUCTOR_CACHE_DIR=%h/.local/share/rocm-gpu-tts/cache/torchinductor
Environment=TRITON_CACHE_DIR=%h/.local/share/rocm-gpu-tts/cache/triton
Environment=HF_HUB_OFFLINE=1
Environment=TRANSFORMERS_OFFLINE=1
Environment=HF_HUB_DISABLE_TELEMETRY=1
Environment=MIOPEN_FIND_MODE=FAST
Environment=TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1
Environment=PYTHONUNBUFFERED=1
Environment=TORCHINDUCTOR_COMPILE_THREADS=1
Nice=5
# Avoid low MemoryHigh throttling during model load; enforce a hard ceiling instead
MemoryHigh=infinity
MemoryMax=12G
OOMPolicy=stop
TimeoutStartSec=600
Restart=no
```

Configuration du démon, de la garde d'admission et des replis (`~/.config/rocm-gpu-tts/config.toml`) :

```toml
[daemon]
idle_minutes = 20
steps = 6
kv_cache = 1024

[client]
order = ["gpu", "edge", "piper"]
player = "paplay"

[guard]
busy_command = ""
min_available_gib = 3.0
min_free_vram_gib = 10.0
yield_vram_gib = 1.0
```

Par défaut, le client essaie Edge en ligne avant Piper. Le texte peut quitter la machine pendant le chargement. Pour rester hors ligne, remplacez la ligne `order` de `[client]` par celle qui suit. Installez d’abord `piper-say` et une voix locale. Évitez de forcer Edge en ligne de commande. Pour tester uniquement la carte graphique, utilisez `--engine gpu`. En cas d’indisponibilité, attendez `none`.

```toml
order = ["gpu", "piper"]
```

Activez le socket et pilotez le cycle de vie :

```bash
systemctl --user daemon-reload
systemctl --user enable --now rocm-gpu-tts.socket

gpu-tts guard
gpu-tts warm
gpu-tts speak --engine gpu --lang en --voice en-male --no-play "Local test."
./bin/say "Build finished. All checks passed."
gpu-tts status          # daemon state, DRM VRAM usage, active voices
gpu-tts stop            # immediate unload (frees ~8.2 GiB VRAM)
gpu-tts hold "gaming"   # block GPU daemon and route to fallback chain
gpu-tts release

printf "%s\n" "Workshop notes." > script.txt
tts-render script.txt -o talk.mp3 --title "Workshop Notes"
```

### Découverte du GPU et contrôle de la garde d'admission { #discovery }

Lorsque la synthèse vocale bascule sur le CPU ou le cloud ou que le GPU reste à `0%` d'utilisation, inspectez la visibilité des périphériques ROCm et la marge VRAM `/sys/class/drm` avant de déboguer PyTorch :

<!-- check-procedure -->
- **Vérification:** Exécutez `rocminfo | grep -E 'Name:|Marketing Name:|Device Type:'` et inspectez `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (ou `gpu-tts status`) pour vérifier que votre utilisateur voit le GPU (groupes `render`/`video`) et respecte le plancher de VRAM libre.
- **Attendu:** `rocminfo` liste votre GPU dédié à côté des agents CPU, et la VRAM libre se situe au-dessus de `min_free_vram_gib` sans aucun fichier de blocage actif.
- **Si différent:** Si `rocminfo` n'affiche que des agents CPU ou des erreurs de permission, vérifiez l'appartenance aux groupes de `/dev/kfd` et `/dev/dri/renderD*` (`id -nG`). Si `rocminfo` voit le GPU mais que la synthèse reste hors GPU, vérifiez la présence d'un `gpu-tts hold` actif, d'un `busy_command` en échec ou d'un autre processus occupant la VRAM.

## Modes d'échec et limites réelles

- **Latence de démarrage à froid :** La première activation après déchargement au repos prend `36–62 s` pendant le chargement des poids et l'initialisation de MIOpen. Laissez le client basculer sur `edge`/`piper` pendant la chauffe ou lancez `gpu-tts warm` avant une démonstration en direct.
- **Bridage par cgroup `MemoryHigh` :** Fixer `MemoryHigh` sous la RSS maximale de chargement ralentit les lectures du cache de pages et double le temps de chargement. Gardez `MemoryHigh=infinity` et ne bornez qu'avec un plafond dur `MemoryMax=12G`.
- **Saturation d'un `tmpfs` sur `/tmp` :** Les caches de compilation Triton et TorchInductor débordent des petits montages `/tmp` à moins de rediriger `TMPDIR`, `TORCHINDUCTOR_CACHE_DIR` et `TRITON_CACHE_DIR` vers un stockage disque persistant.
- **Le WER ne mesure pas le naturel :** Le WER Whisper contrôle uniquement l'exactitude des mots ; écoutez vous-même des extraits pour juger le rythme et le timbre.

## Pour aller plus loin

- [lennertvhoy/rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) [EN] (code source, documentation du balisage vocal léger SpeechML et tests unitaires)
- [Cohabitation avec le jeu et isolation par cgroups](../linux/gaming-coexistence-and-x3d.md)
- [Routage IA locale contre cloud](local-vs-cloud-routing.md)
