---
title: Tekst voorlezen met een AMD-kaart
description: Laat Linux tekst voorlezen en maak het geheugen van je grafische kaart na 20 minuten weer vrij voor andere taken.
lang: nl
---

# Tekst voorlezen met een AMD-kaart { #lokale-neurale-tts-op-amd-rocm-nul-idle-vram }

Deze voorleesdienst voor Linux (text-to-speech of TTS) houdt het stemmodel klaar voor de volgende zin. Na **20 minuten** zonder opdrachten stopt de dienst en komt al het gebruikte videogeheugen (VRAM) weer vrij.

**Geef je een demo?** Reken op **36 tot 62 seconden** om het model opnieuw te laden. Was het model al geladen? Dan duurde het na het onderbreken van een lopende taak **0,12 tot 0,17 seconde** tot het eerste geluid. Het programma dat de opdracht verstuurt, start in ongeveer 20 milliseconden.

**Wat heb je nodig?** Gebruik Linux met systemd om de dienst te beheren. Je grafische kaart (GPU) moet werken met ROCm, de rekensoftware van AMD. Het voorbeeld controleert of er nog 10 GiB videogeheugen en 3 GiB werkgeheugen vrij zijn.

!!! note "Benodigdheden en testopstelling"
    Gebruik Bash, Git, Python 3.11 of hoger, `ffmpeg`, `paplay` en een korte opname die je mag gebruiken. Voor de installatie heb je internet nodig. Standaard kan de dienst uitwijken naar Edge en je tekst online versturen. Test lokaal met `--engine gpu`.

    Alle metingen met [de voorleesdienst](https://github.com/lennertvhoy/rocm-gpu-tts) [EN] gebeurden op Arch Linux met een AMD Radeon RX 7800 XT (`gfx1101`, 16 GiB VRAM), ROCm 7.2, PyTorch 2.14.1+rocm7.2 en het stemmodel OpenBMB VoxCPM2 (2 miljard parameters in `bf16`, een formaat van 16 bits).

## Waarom het stemmodel uit het geheugen halen? { #probleem }

1. **Telkens opnieuw laden kost tijd.** Als je bij elke opdracht met `say` PyTorch en twee miljard parameters laadt, wacht je tientallen seconden op het eerste woord.
2. **Het model klaarhouden kost geheugen.** Het neemt ongeveer 8,2 tot 10 GiB videogeheugen en 3,6 GiB werkgeheugen (RAM) in. Daardoor kunnen games, lokale taalmodellen of andere taken de kaart soms niet meer gebruiken.

Met de standaardinstellingen van ROCm heeft VoxCPM2 ongeveer een seconde nodig voor één seconde spraak. Deel de rekentijd door de duur van het geluid en je krijgt de **RTF** (Real-Time Factor), hier `0.96–1.03`. Onder `1.0` gaat de aanmaak sneller dan het afspelen.

Het model bewaart eerdere resultaten als sleutels en waarden in een buffer (KV-cache). Bij elke stap voert het een reeks matrixberekeningen met 32 bits (`fp32`) uit over alle 8192 plaatsen. Tijdelijke compilatiebestanden kunnen `/tmp` vullen als het bestandssysteem in het werkgeheugen (`tmpfs`) klein is. Een te lage geheugenlimiet (`MemoryHigh`) voor de groep Linux-processen (cgroup) kan de laadtijd verdubbelen.

## De dienst starten bij de eerste opdracht { #wat-in-de-praktijk-werkt }

Het programma dat de tekst doorstuurt (`say`, `gpu-tts` of `tts-render`) gebruikt de standaardbibliotheek van Python en start in ongeveer 20 ms zonder het model te laden. Bij de eerste opdracht start `systemd` via de lokale verbinding `rocm-gpu-tts.socket` de dienst `rocm-gpu-tts.service`. Die laadt het model en stopt na 20 minuten zonder opdrachten.

```mermaid
flowchart LR
    CLI["say / gpu-tts / tts-render (~20 ms stdlib)"] -->|"Unix-socket ($XDG_RUNTIME_DIR/rocm-gpu-tts.sock)"| GUARD["Toelatingsbewaking (/proc/meminfo, /sys/class/drm VRAM, busy-hook)"]
    GUARD -->|"Toegestaan"| DAEMON["VoxCPM2-daemon (bf16, kv_cache=1024)"]
    DAEMON -->|"Live s16le PCM (16-bits audiostream; krijgt voorrang op batch ~0,15 s)"| PLAY["paplay / pw-cat / ffplay"]
    DAEMON -->|"Batch 48 kHz WAV"| FFMPEG["ffmpeg loudnorm (EBU R128-luidheid) + hoofdstukmetadata"]
    CLI -.->|"Terugval 1 (optioneel, online)"| EDGE["Edge Neural TTS"]
    CLI -.->|"Terugval 2 (optioneel, offline CPU)"| PIPER["Piper CPU TTS"]
```

Vier ontwerpkeuzes houden dit betrouwbaar op een gedeelde desktop-GPU:

1. **Nul-idle socketactivatie + `/sys/class/drm` VRAM-bewaking:** In rust luistert alleen het lichte `systemd`-socket (`0.0 GiB` VRAM, `0 MB` RAM). Vóór elke GPU-synthese controleert de toelatingsbewaker op een handmatig pauzebestand (`gpu-tts hold`), draait een optionele `busy_command`-hook (om te wijken voor games of lokale LLM's), leest `/proc/meminfo` (`MemAvailable >= 3.0 GiB`) en controleert `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (`>= 10.0 GiB` vrij VRAM). Bij blokkering schakelt de client geruisloos terug langs `gpu -> edge -> piper`.
2. **Verklein VoxCPM2's statische KV-cache van `8192` naar `1024`:** `kv_cache = 1024` zetten samen met `MIOPEN_FIND_MODE=FAST` en `TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1` brengt de RTF omlaag van `~1.0` naar **`0.38–0.42`** (~2,6× sneller), terwijl fragmenten tot ~60 seconden probleemloos blijven passen.
3. **Interactieve voorrang:** Terwijl `tts-render` een lang batchdocument omzet (met live `s16le PCM`, 16-bits ongecomprimeerde audio met little-endian bytevolgorde, naast batchgewijze `ffmpeg loudnorm` volgens EBU R128-luidheidsnormalisatie), onderbreken live `say`-aanvragen op fragmentgrenzen met een **TTFA** (tijd tot eerste geluid) van **`0.12–0.17 s`**, waarna de batchtaak netjes hervat.
4. **Tekstnormalisatie in zuivere Python:** Markdown-opschoning, Nederlandse en Engelse getal- en valuta-uitbreiding, een **SSML**-subset (Speech Synthesis Markup Language: `<speak>`, `<break>`, `<sub>`, `<say-as>`, `<lang>`, `<prosody>`), platte afkortingen (`[pause 800ms]`, `[chapter Title]`) en een live herladen `lexicon.tsv` (tabgescheiden uitspraakwoordenboek) draaien voordat tekst naar het model gaat.

### Geheugengebruik op een kaart van 16 GiB { #vram-budgetstatussen-16-gib-test-gpu }

| Daemonstatus | Gebruikt VRAM (`mem_info_vram_used`) | Systeem-RAM (RSS) | Opmerkingen |
|---|---:|---:|---|
| In rust (`rocm-gpu-tts.socket` luistert alleen) | **0,0 GiB** | **0 MB** | Sluit netjes af na 20 min inactiviteit; nul concurrentie |
| Ondergrens toelatingsbewaker (`min_free_vram_gib`) | vereist `>= 10.0 GiB` vrij | vereist `>= 3.0 GiB` vrij | Gecontroleerd via `/sys/class/drm` en `/proc/meminfo` |
| Geladen VoxCPM2 (`bf16`, `kv_cache=1024`) | **~8,2 GiB** | **~3,6 GiB** | `MemoryHigh=infinity`, harde `MemoryMax=12G` |
| Piek actieve synthese (`6` stappen, 48 kHz WAV) | **~9,4–10,0 GiB** | **~4,1 GiB** | Live `say` onderbreekt batchtaken met `0.12–0.17 s` TTFA |

### Hoe vaak verstond Whisper een woord verkeerd? { #samenvatting-whisper-wer-benchmark }

Verstaanbaarheid werd reproduceerbaar getoetst door vaste Nederlandse en Engelse tekstsets te genereren, te transcriberen met Whisper `large-v3-turbo`, getallen en vaktermen gelijk te trekken en het percentage fout herkende woorden (WER, Word Error Rate) te berekenen:

| Tekstset en engine | Nederlandse WER | Engelse WER | RTF |
|---|---|---|---|
| Set van 16 zinnen (10 NL, 6 EN): Edge Neural (`Arnaud` / `Andrew`) | 7,6% | 1,2% | 0,39 (incl. netwerk) |
| Set van 16 zinnen: Chatterbox meertalig (0.5B) | 12,8% | 0,9% | 1,11 |
| Set van 16 zinnen: VoxCPM2 (standaard `8192` KV-cache) | 10,4% | 0,0% | 0,96 |
| Set van 64 zinnen (40 NL, 24 EN): Edge Neural (`Arnaud` / `Andrew`) | 9,0% | 1,7% | n.v.t. |
| Set van 64 zinnen: **VoxCPM2 (`kv_cache=1024`, ref + continuation)** | **8,6%** | **1,2%** | **0,38–0,42** |

(*`ref + continuation`* geeft een kort referentiestemfragment plus bijbehorend transcriptvoorvoegsel mee zodat lange reeksen één constante stem en hetzelfde tempo houden.)

Lokale VoxCPM2 evenaart neurale Edge-cloudstemmen op Nederlandse en Engelse verstaanbaarheid met nul API-aanroepen.

## De voorleesdienst installeren en testen { #configuratie-en-commandos }

Gebruik voor de geteste opstelling met ROCm 7.2 Python 3.11 of hoger, `ffmpeg` en `paplay`. Voor de installatie heb je internet nodig. Zet een korte opname die je mag gebruiken als `english-clip.wav` in de projectmap. Hou de virtuele omgeving actief. Zie de [installatiegids](https://github.com/lennertvhoy/rocm-gpu-tts) [EN] voor andere stuurprogramma’s.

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

Installeer of controleer daarna de `systemd`-user-units zodat het socket meteen luistert terwijl Python uit blijft tot het eerste verzoek:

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

Configuratie voor daemon, bewaking en terugvalketen (`~/.config/rocm-gpu-tts/config.toml`):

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

Standaard probeert de client eerst de onlinedienst Edge en pas daarna Piper. Tijdens het laden kan tekst dus naar buiten gaan. Vervang voor offline gebruik de bestaande regel `order` onder `[client]` door de regel hieronder. Installeer vooraf `piper-say` en een lokale stem. Kies Edge ook niet via de opdrachtregel. Test met `--engine gpu` als je alleen de grafische kaart wil gebruiken. Bij uitval krijg je `none`.

```toml
order = ["gpu", "piper"]
```

Activeer het socket en beheer de levenscyclus:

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

### Herkent Linux de kaart en is er genoeg geheugen vrij? { #discovery }

Wanneer spraaksynthese terugvalt op CPU/cloud of de GPU op `0%` gebruik blijft staan, controleer dan eerst ROCm-apparaatzichtbaarheid en `/sys/class/drm` VRAM-marge voordat je PyTorch gaat debuggen:

<!-- check-procedure -->
- **Controle:** Draai `rocminfo | grep -E 'Name:|Marketing Name:|Device Type:'` en inspecteer `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (of `gpu-tts status`) om te zien of je gebruiker de GPU ziet (groepen `render`/`video`) en aan de vrije-VRAM-ondergrens voldoet.
- **Verwacht:** `rocminfo` toont je losse GPU naast CPU-agents, en het vrije VRAM ligt boven `min_free_vram_gib` zonder actief pauzebestand.
- **Indien anders:** Toont `rocminfo` alleen CPU-agents of rechtenfouten, controleer dan groepslidmaatschap op `/dev/kfd` en `/dev/dri/renderD*` (`id -nG`). Ziet `rocminfo` de GPU wel maar blijft synthese van de GPU af, controleer dan of er een actieve `gpu-tts hold` staat, of `busy_command` faalt, of een ander proces VRAM inneemt.

## Problemen en beperkingen { #faalwijzen-en-eerlijke-grenzen }

- **Vertraging bij koude start:** De eerste activatie na het automatisch uitladen duurt `36–62 s` terwijl gewichten laden en MIOpen initialiseert. Laat de client tijdens het opwarmen terugvallen op `edge`/`piper` of draai `gpu-tts warm` vóór een live demo.
- **Afknijpen door cgroup `MemoryHigh`:** `MemoryHigh` onder de piek-RSS bij het laden zetten remt page-cache-lezingen af en verdubbelt de laadtijd. Houd `MemoryHigh=infinity` aan en begrens alleen met harde `MemoryMax=12G`.
- **Volle `tmpfs` op `/tmp`:** Compileercaches van Triton en TorchInductor laten kleine `/tmp`-aankoppelingen overlopen tenzij `TMPDIR`, `TORCHINDUCTOR_CACHE_DIR` en `TRITON_CACHE_DIR` naar blijvende schijfopslag wijzen.
- **WER is geen natuurlijkheid:** Whisper WER meet alleen woordnauwkeurigheid; beluister voorbeelden altijd zelf voor tempo en klankkleur.

## Verder lezen

- [lennertvhoy/rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) `[EN]` (broncode, documentatie voor lichte SpeechML-opmaak en unittests)
- [Achtergrondtaken beperken tijdens het gamen](../linux/gaming-coexistence-and-x3d.md)
- [Kiezen tussen een script, lokale AI en de cloud](local-vs-cloud-routing.md)
