---
title: Lokale AI versus frontier-cloudroutering
description: Een praktische rekenroutering in vier lagen die deterministische scripts, lokale GPU-inferentie, goedkope bulkwerkers en frontiermodellen combineert met echte quotabewaking.
lang: nl
---

# Lokale AI versus frontier-cloud: praktische routering

Een rekenroutering in vier lagen opgebouwd uit echte verschuivende quotatelemetrie, gemeten token-verbruiksverhoudingen en heldere grenzen tussen deterministische scripts, lokale GPU-inferentie, goedkope bulkwerkers en frontiermodellen.

!!! info "Vaste abonnementen versus API's per token"
    De verschuivende 5-uurs- en weekpercentages hieronder gelden voor vaste coding-abonnementen. Betaal je per API-token, dan vertalen exact dezelfde invoer-uitvoer-verhoudingen en beurtvermenigvuldigers rechtstreeks naar je dollaruitgaven.

## Probleem

Elke taak naar een frontier-chatmodel sturen, of subagents standaard het topmodel van het oudersysteem laten overerven, leidt tot drie voorspelbare storingen (uitgebreid gedocumenteerd in [Zeven echte faalpatronen bij AI-agents](../prompts/agent-failure-modes.md)):

1. **Quotacrash door subagents:** Elf parallelle subagent-forks die een topmodel overerfden joegen een verschuivend 5-uursquotum in **70 minuten van 11% naar 89%**. In een tweede run verbrandden negen werkers in **20 minuten van 12% naar 98%** omdat de quotatelemetrie van de aanbieder ~15 minuten achterliep en de starter maar één keer controleerde.
2. **Opgeblazen context door herhaald doorsturen:** Een audit van een langlopende coördinatorsessie van 623 beurten toonde **153,1M verse (niet-gecachete) invoertokens** (`408:1` invoer-uitvoer-verhouding; **~246k verse invoertokens per beurt** tijdens die marathonsessie, naast een weekgemiddelde van **102.817 per beurt**). Telkens een gesprek van 100k+ tokens opnieuw meesturen kostte ~1% weekquotum per **~600.000 verse invoertokens**, terwijl redeneertokens slechts **6% tot 25%** van het totaal uitmaakten.
3. **Betrouwbaarheidsfouten op de verkeerde laag:** Goedkope bulkmodellen bestanden laten tellen of hun eigen afronding laten aftekenen loopt stilzwijgend mis. Een bulkwerker die 31 backuppatronen kreeg, gaf **31/31 exacte semantische indelingen terug in 9,0 s**, maar telde zijn eigen overzichtstabel fout op, en statische promptregels faalden verborgen checks in **3/3** reeksen op kleinere modellen.

## Snelle routeringstabel (Delegeren + 4 rekenlagen)

Kies de eerste rij waarvan de voorwaarde past bij je taak:

| Prioriteit | Voorwaarde | Delegeerbesluit | Rekenlaag |
| ---: | :--- | :--- | :--- |
| 1 | Onomkeerbare externe actie (mail sturen, publiceren, betalen, unieke data wissen) | **Weiger autonome uitvoering** | Alleen mens (hoogstens een opgeschoond lokaal concept) |
| 2 | Beschermde data (geheimen, tokens, **PII** [persoonlijk identificeerbare informatie], werkdossiers onder geheimhouding) | **Weiger clouddistributie** | **Laag 1** (Deterministische scripts) of **Laag 2** (Lokale GPU-inferentie) |
| 3 | Zuiver deterministische regel (hernoemen, tellen, syntaxomzetting) zonder hoog risico | **Delegeer (geen LLM [Large Language Model])** | **Laag 1: Deterministische scripts** (Python / Bash / Makefile) |
| 4 | Je kan de uitvoer zelf nog niet controleren (geen werkende **Kaart**, d.w.z. eigen mentaal model van hoe het systeem werkt en breekt; zie [Bewust delegeren](../essays/conscious-delegation.md)) | **Doe het eerst zelf (bouw eerst je Kaart)** | Alleen mens (AI hoogstens als begrippentutor) |
| 5 | Hoge inzet, dure rollback, nieuw oorzaakonderzoek of trage verificatie | **Werk samen (mens stuurt)** | **Laag 4: Frontiermodel** + onafhankelijke controleur |
| 6 | Omkeerbaar, herhaalbaar, snel te controleren via tests of `git diff` | **Delegeer en controleer** | **Laag 3: Goedkope bulkwerker** + onafhankelijke controleur |

### De 4 rekenlagen (plus onafhankelijke verificatie)

| Laag | Gebruik voor | Beschermingsregels |
| :--- | :--- | :--- |
| **1. Deterministische scripts** | Inventarissen, bestandsrondes, tellen, sorteren, regex, YAML/JSON-controles, lokaal zoeken | Nul LLM-tokens. Bereken alle tellingen en totalen in code nadat een werker labels toekende. |
| **2. Lokale GPU-inferentie** | Snelle **TTS** (tekst-naar-spraak), offline/privé opstellen via **Ollama** of **`llama.cpp`** (lokale open-weight LLM-runners), lokale **OCR** (tekstherkenning) | Nul API-kosten en geen cloudtelemetrie; dwing **VRAM**-controles (GPU-videogeheugen) af op gedeelde GPU's. |
| **3. Goedkope bulkwerker** | Classificatie, logtriage, mechanische refactors, standaardcode-opzet | Sluit stdin (`< /dev/null`), schrap overbodige **MCP**-schema's (Model Context Protocol, standaard voor koppeling tussen AI-tools en lokale data/functies; `-20%` invoer), geef enkel namen en paden mee, nooit geheimen of PII. |
| **4. Frontiermodel** | Architectuur, oorzaakgericht debuggen, UI-afwerking, didactisch ontwerp | Houd hoog redeneren aan; begrens sessielengte mechanisch in plaats van de redeneerdiepte te verlagen. |
| **Controlefase: Onafhankelijke controleur** | Deelopleveringen afsluiten en uitvoer van werkers of frontiermodellen aftoetsen | Gescheiden context van de maker; bekijkt uitsluitend diffs, artefacten en echte commando-uitvoer. |

```mermaid
flowchart TD
    TASK["Binnenkomende taak"] --> Q{"Verschuivend quotum >= 90%?"}
    Q -->|"Ja"| HOLD["STOP nieuwe cloud-forks; rond lopend werk af; gebruik Laag 1 & 2"]
    Q -->|"Nee"| L1{"Zuiver structureel / zoeken / tellen?"}
    L1 -->|"Ja"| DET["Laag 1: Deterministische scripts (0 tokens, ~60 ms FTS5)"]
    L1 -->|"Nee"| L2{"Lokale GPU / privacy / offline?"}
    L2 -->|"Ja"| LOC["Laag 2: Lokale GPU-inferentie (Lokale TTS, Ollama/llama.cpp, OCR)"]
    L2 -->|"Nee"| L3{"Afgebakend mechanisch werk / triage?"}
    L3 -->|"Ja"| BULK["Laag 3: Goedkope bulkwerker (gesloten stdin, slanke schema's)"]
    L3 -->|"Nee"| FRON["Laag 4: Frontiermodel (architectuur, diagnose, vakwerk)"]
    BULK --> VER["Onafhankelijke controleur (alleen artefacten + diffs)"]
    FRON --> VER
```

## Wanneer lokale GPU-inferentie cloud-API's verslaat

- **Lokale spraak en audio met lage vertraging:** Een 2B neuraal TTS-model (`VoxCPM2`, met `kv_cache=1024`, wat de KV-cachebuffer inkort van 8192 naar 1024 tokens) op een AMD-GPU van 16 GB haalt **0,1–0,35 s** tot het eerste geluid, tegen nul API-kosten, nul cloudtelemetrie en volledige offline beschikbaarheid in het klaslokaal (zie [Lokale TTS op AMD ROCm & VRAM](rocm-local-tts-and-vram.md), over **ROCm**, AMD's open-source GPU-rekenplatform).
- **Privacygevoelig en offline schetswerk:** Actuele gekwantiseerde lokale modellen draaien via Ollama of `llama.cpp` (zoals Qwen2.5-Coder- of Llama 3.x-modellen, afgestemd op je VRAM) plus lokale OCR houdt gevoelige bestanden weg van externe API's en laat kladwerk doorlopen zodra cloudquota op een 90%-stopgrens stuiten.
- **Zoeken en schermcontroles zonder tokens:** Lokale SQLite **FTS5** (de ingebouwde full-text-zoekmachine van SQLite) doorzoekt duizenden documentatieblokken in **~60 ms**, en perceptuele of MD5-beeldhashes slaan overbodige vision-aanroepen over zolang een scherm niet veranderd is.

## Wanneer frontier-cloudmodellen onvervangbaar zijn

- **Oorzaakgericht debuggen en architectuur:** Race conditions tussen meerdere processen, **`cgroup`**-deadlocks (Linux control group) of ontwerpafwegingen over modules heen uitzoeken, waar goedkope modellen aannemelijke pleisters gokken in plaats van de echte oorzaak te vinden.
- **Verzorgde UI, presentaties en didactiek:** Werk dat sterke visuele hiërarchie, heldere opbouw of doordachte leerstappen vraagt.
- **Onafhankelijke artefactcontrole:** Een aparte controleur met hoog redeneerniveau draaien die **uitsluitend** diffs, bestanden en commando-uitvoer leest in plaats van de samenvatting van de maker te geloven.

## Het patroon van de toolloze frontier-consultant { #the-zero-tool-frontier-consultant-pattern }

Wanneer je architectuuradvies op topniveau nodig hebt zonder de meerkost van meerbeurtige tool-lussen en MCP-schema's te betalen, splits je de beoordeling op in drie stappen (**Voorverteren -> Isoleren -> Controleren**):

1. **Lokaal voorverteren:** Gebruik een deterministisch script of een goedkope werker om structuur, gemeten cijfers, randvoorwaarden en open keuzes samen te vatten in één opgeschoonde samenvatting (nul geheimen, PII, interne paden of privé-reponamen).
2. **Isoleren in een lege map:** Roep je **CLI** (command-line interface, bijvoorbeeld `codex exec`) op maximale redeneerkracht aan als één tijdelijke alleen-lezen aanroep vanuit een verse `mktemp -d`-map met gebruikersconfiguraties en repocontroles uitgeschakeld (`codex exec --ignore-user-config --ephemeral --skip-git-repo-check -s read-only -C "$EMPTY_DIR"`).
3. **Lokaal tegen echte code verifiëren:** Geef het ontvangen advies terug aan je lokale codingagent om elke aanname, elk symbool en elke randvoorwaarde in de echte repository na te kijken voordat er iets aangepast wordt.

In gemeten runs kostten **3 volledige architectuuradviezen samen ~1% van een 5-uursvenster en ~1% van een weekvenster (~8,5k tot 9k tokens per aanroep)** zonder enige repo- of MCP-blootstelling, vergeleken met **15% tot 30%** van een verschuivend venster wanneer een model op maximale redeneerkracht live tool-lussen in een repository draait. Zie [Praktijktechnieken voor prompts (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) voor de kant-en-klare aanpak.

### Controle op het voorverteren: wanneer een consultant om repotoegang vraagt { #zero-tool }

<!-- check-procedure -->
- **Controle:** Kijk de opgeschoonde samenvatting na die je aan de toolloze consultant meegaf. Bevat ze de exacte interfacecontracten, bestandsindeling, gemeten cijfers en harde randvoorwaarden om de vraag te beantwoorden?
- **Verwacht:** De geïsoleerde consultant levert in één ronde concrete, toetsbare ontwerpafwegingen op zonder te vragen om door je bestandssysteem te bladeren of tools aan te roepen.
- **Indien anders:** Geef geen live repotoegang of MCP-tools. Maak de voorverteerde samenvatting lokaal scherper door het ontbrekende schema, de diff of de meting met een script op te halen, en draai de geïsoleerde aanroep opnieuw.

## Controles die de router eerlijk houden

| Controle | Gemeten storing voorkomen |
| :--- | :--- |
| **Sluit stdin (`< /dev/null`) bij CLI-werkers** | Niet-interactieve JSON-CLI-runs met een open pipe hingen 5/5 keer tot time-out (`20–120 s`); `< /dev/null` rondt af in `2–3 s`. |
| **Schrap overbodige MCP-tools per werker** | Desktopautomatiseringsschema's meesturen voegde ~3k tokens/beurt toe (**14,8k vs. 11,9k**, **20% verspilling**) en vergrootte het risicogebied. |
| **Sessielimiet (`120` beurten of `6M` verse invoer)** | Snoeit het herverzendingsverlies van `408:1` weg zonder redeneerdiepte terug te schroeven. |
| **Eén centraal modelmanifest (`models.yaml`)** | Voorkomt verspreide hardgecodeerde model-ID's over scripts heen (verhinderde `110` model-niet-beschikbaar-fouten per dag na een naamswijziging bij de aanbieder). |
| **Twee-tijdstempel-quotaversheid + grenzen op 60% / 70% / 90%** | Berekent veroudering op het oudste tijdstip van ophalen bij de aanbieder en lokale cache-update; metingen ouder dan `>30 min` melden `STALE`/`unknown`, nooit een valse `0%`. Speculatieve brede opsplitsingen pauzeren bij 60%, algemene backlog schakelt naar Tight bij 70% en alle nieuwe starts stoppen hard bij 90%. |
| **Deterministisch tellen in code** | Werkers kennen semantische labels toe; Python of Bash berekent elke som, sortering en telling. |
| **Toolloos geïsoleerd frontieradvies** | Brengt architectuurbeoordelingen terug van **15–30%** van een verschuivend venster naar **~8,5–9k tokens per aanroep**. |

## Configuratie en commando's

Patroon voor een centraal modelmanifest (`models.yaml`):

```yaml
# Read by wrapper scripts so model renames touch one file, not 20 scripts
workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: high
```

Veilig aanroeppatroon zonder interactie voor een bulkwerker (gesloten `stdin`, slanke prompt met enkel paden en namen, deterministische telling achteraf):

```bash
# Always close stdin (< /dev/null) so non-interactive subprocesses never block on EOF
<agent-cli> run "Classify the 31 filenames in ./tmp/patterns.txt into categories; output JSON only." \
  --profile <cheap-worker-profile> --format json < /dev/null > ./tmp/labels.json

# Compute all totals deterministically in code instead of trusting model arithmetic
python3 -c '
import json, collections
rows = json.load(open("./tmp/labels.json"))
print(collections.Counter(r["category"] for r in rows))
'
```

Toolloos, geïsoleerd adviespatroon op maximale redeneerkracht:

```bash
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT

codex exec \
  --ignore-user-config \
  --ephemeral \
  --skip-git-repo-check \
  -s read-only \
  -C "$EMPTY_DIR" \
  -c model_reasoning_effort=max \
  "$(cat ./tmp/sanitized-architecture-brief.md)" < /dev/null > ./tmp/consult-advice.md
```

## Faalwijzen en eerlijke grenzen

- **Telemetrievertraging:** Quotatellers bij aanbieders kunnen **~15 minuten** achterlopen op het echte verbruik. Eén keer quotum checken vóór een grote reeks kan nog altijd doorschieten van 12% naar 98%. Beperk parallelle golven tot `<= 3` werkers en check opnieuw tussen elke golf.
- **Herstartregels in pure tekst falen:** Een lange sessie in proza vragen om "opnieuw te starten zodra de context groot wordt" faalt betrouwbaar; enkel een mechanische bewaker op beurtaantal (`120`) en verse invoertokens (`6M`) dwingt de reset echt af.
- **Slijtage van statische regels:** Over `n=3` gecontroleerde meerbeurtige reeksen (30 afleidende prompts) behielden statische `AGENTS.md`-instructies **0/3** pure chatregels op kleinere modellen, terwijl lichte host-hooks het behoud opvoerden naar **3/3**.
- **Lokaal VRAM-plafond:** Op een GPU van 16 GB kunnen een 2B neuraal TTS-model (`~8,2–10 GiB` VRAM) en een groot gekwantiseerd lokaal taalmodel niet samen geladen blijven zonder uitladen; dwing onderlinge uitsluiting af met een VRAM-toelatingsbewaker.

## Kopieerbare prompt-sjablonen

Vervang de tekst tussen `[vierkante haken]` door je eigen repositorypad, manifestpad of ontwerpvraag voordat je plakt (zie ook [Wachtrijplanning & anti-vastloopbewaking](../workflows/queue-scheduling-and-anti-stall.md) om werkgolven netjes in te plannen).

### Modelconfiguratie en quota centraliseren

```text
Inspecteer [repositorypad] op hardgecodeerde LLM-model-ID's en onbegrensde opsplitslussen.
1. Lijst elk script of configuratiebestand op dat een modelnaam hardcodeert, en breng ze samen in één [manifestpad, bv. models.yaml]-manifest dat goedkope bulkwerkers (`workers.model`, `workers.effort`) scheidt van frontier-controleurs (`verifier.model`, `verifier.effort`).
2. Voeg vóór het starten een quotacheck toe die echte gebruiksmetingen van de aanbieder leest, metingen ouder dan 30 minuten als `STALE` markeert (nooit `0%`), brede speculatieve opsplitsingen pauzeert bij 60%, algemene achterstand op Tight zet bij 70% en nieuwe werkerstarts tegenhoudt bij 90% van elk verschuivend venster.
3. Zorg dat elke niet-interactieve CLI-werkeroproep stdin sluit (`< /dev/null`) en tellingen of totalen berekent in Python of Bash in plaats van in modelproza.
Toon de diff en draai een syntax- en rooktest op de bijgewerkte scripts.
```

### Een toolloze tweede mening voorbereiden

```text
Vat onze huidige architectuurvraag ([architectuurvraag of beslissing]) samen in één opgeschoond overzicht onder 400 woorden zodat we een toolloze, alleen-lezen consultatie op maximale redeneerkracht kunnen draaien in een lege tijdelijke map:
1. Geef het exacte probleem, interfacecontracten, gemeten cijfers en harde randvoorwaarden weer.
2. Som de twee of drie kandidaat-ontwerpen op en de concrete afwegingen waarover we oordeel zoeken.
3. Verwijder alle geheimen, PII (persoonlijk identificeerbare informatie), interne hostnamen, lokale thuismappaden en privé-reponamen.
4. Koppel geen MCP-toolservers (Model Context Protocol) of live repotoegang; ik controleer de aanbevelingen achteraf zelf lokaal tegen de echte code.
```

## Verder lezen

- [Lokale TTS op AMD ROCm & VRAM](rocm-local-tts-and-vram.md): socket-activatie en `/sys/class/drm` VRAM-bewaking.
- [Python MCP-bridge zonder externe pakketten](building-zero-dep-mcp-servers.md): de meerkost van 20% aan MCP-schema's vermijden.
- [Werkgolven aansturen](../workflows/wave-orchestration.md): begrensde parallelle werkgolven en onafhankelijke controleurs.
- [Wachtrijplanning & anti-vastloopbewaking](../workflows/queue-scheduling-and-anti-stall.md): geautomatiseerde wachtrijen begrensd en vlot houden.
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md): herhaalde gespreksverbranding interactief doorrekenen.
- [Praktijktechnieken voor prompts (#13)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant): oefening rond toolloos advies.
