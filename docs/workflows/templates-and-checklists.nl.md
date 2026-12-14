---
title: Starttemplates en checklists
description: Kopieerklare startbestanden en checklists vooraf voor AGENTS.md, SKILL.md, incidentanalyses, nieuwe publieke repository's en privacycontroles voor een push.
lang: nl
---

# Starttemplates en checklists

Kopieerklare startbestanden en checklists vooraf voor `AGENTS.md`, `SKILL.md`, incidentanalyses, nieuwe publieke repository's en privacycontroles voor je pusht.

!!! info "Vereisten en bereik"
    Werkt op Linux, macOS en Windows via WSL (Windows Subsystem for Linux) met Git en Bash (`scripts/session_brief.sh` vereist Bash en Git). Gebruik deze platte-tekst-skeletten, checklists en startstappen van 30 minuten in elke repository zonder extra tools te installeren.

## Probleem

Elk project of elke incidentanalyse starten vanuit een leeg bestand leidt voorspelbaar tot vergeten zaken: ontbrekende leesvolgordes, YAML-beschrijvingen zonder aanhalingstekens die strikte skill-laders stil laten falen, incidentanalyses die symptomen opsommen zonder een mechanische vangrail te noemen en publieke pushes die per ongeluk lokale paden, persoonlijke e-mailadressen of interne kladlogs meesturen.

## Wat in de praktijk werkt

Gebruik minimale skeletten in platte tekst met duidelijk eigenaarschap, deterministische verificatiestappen en privacycontroles die falen bij twijfel voordat er iets naar een remote gaat. Elke template laat ongevraagde bureaucratie weg (geen willekeurige daglimieten voor taken, geen standaard dry-run-modus) en houdt echte grenzen overeind.

## Configuratie en commando's

### 1. Minimale `AGENTS.md`

Gebruik dit minimale projectcontract bij een lichte repository zonder volledige **vendoring** (beheerde templatebestanden rechtstreeks naar je repository kopiëren) van [ProjectState v6](projectstate.md) (een workflow voor projectbeheer in platte bestanden), of zet projectgebonden regels onder `<!-- projectstate:managed:end -->` als je de template wel gebruikt. Overal in deze template betekent **kernflow** (`primary journey` of `primary user journey`) het echte end-to-end commando of gebruikerstraject dat bewijst dat de actieve slice werkt:

```markdown
# AGENTS.md

## Leesvolgorde bij sessiestart
1. Lees `PROJECT.md` (doelgebruiker, gewenst resultaat, niet-doelen, `## Vaste randvoorwaarden`).
2. Lees `STATE.yaml` (actieve slice, kernflow, blokkades, exacte volgende stap).
3. Inspecteer de nieuwste `evidence/<slice-id>/summary.md` voor je code aanpast.

## Bevoegdheid en resultaatregels
- De menselijke eigenaar bepaalt doel, scope en acceptatie. Agents stellen wijzigingen voor en leggen waargenomen bewijs vast.
- Rangorde van waarheid: `implemented` -> `validated` (de benoemde kernflow heeft echt gedraaid en is geslaagd) -> `accepted` (menselijke beslissing vastgelegd).
- Unittests en linters zetten een gefaalde of niet-gedraaide kernflow nooit op groen.
- Stop na twee aangetoonde fouten op dezelfde grens met oplappen: heroverweeg één aanname, haal één bewegend onderdeel weg of omzeil het, en draai de kleinste echte flow opnieuw.

## Lokale regels
- Primair testcommando: `pytest`
- Kernflow-commando: `<exact-commando-hier>`
- Runtimecode blijft volledig onafhankelijk van coördinatiebestanden (`PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/`).
- Commit nooit geheimen, `.env`-bestanden, persoonlijke paden of interne kladlogs.

## Opdrachten van de eigenaar
<!-- Leg projectbrede vaste randvoorwaarden vast in PROJECT.md onder ## Vaste randvoorwaarden; bewaar lokale agentopdrachten hier. -->
- YYYY-MM-DD: <blijvende instructie woordelijk overgenomen van de eigenaar>
```

### 2. Minimaal `SKILL.md`-skelet

Zet dit in `~/.agents/skills/<skill-naam>/SKILL.md` en houd `description` tussen aanhalingstekens en strikt onder **1024 tekens**, zodat strikte YAML-laders (waaronder GitHub Copilot CLI) de skill nooit geruisloos overslaan:

```markdown
---
name: <skill-naam>
description: "Wat deze workflow oplevert en exacte triggerzinnen. Gebruik bij vraag naar <taak>. Gebruik NIET voor <aangrenzende taak; link naar andere skill>."
---

# <Skilltitel>

## Waarom dit bestaat
- Voorkomt: <exacte faalwijze of drift die deze skill wegneemt>.
- Bewezen op: <datum of release waarop een echte run slaagde>.

## Stappen
1. Controleer vereisten (`<controlecommando>`).
2. Draai deterministische helper: `python3 scripts/<helper>.py --input "$1" --output "$2"`.
3. Inspecteer het uitvoerartefact rechtstreeks voordat je afronding meldt.

## Valkuilen
- <Valkuil 1, bv. sluit stdin (`< /dev/null`) bij niet-interactieve sub-CLI's.>
- <Valkuil 2, bv. geef nooit absolute persoonlijke homepaden door aan gegenereerde uitvoer.>

## Verificatie
Draai `bash tests/test.sh` (moet afsluiten met `0` zonder productiestatus of geheimen te raken).
```

### 3. Template voor incidentanalyse (postmortem)

Schrijf incidentanalyses rond de gemeten schade en de mechanische vangrail die herhaling stopt, in plaats van vage beloftes om "voorzichtiger te zijn":

```markdown
# Incidentanalyse: <Korte titel>

- **Datum:** YYYY-MM-DD
- **Ernst / Bereik:** <Wat stopte met werken, hoe lang en welke workflows geraakt waren>
- **Gemeten schade:** <Exact waargenomen cijfers: verbrande tokens, stijging quotum-%, stilgevallen taken, gefaalde runs>

## Symptoom
<Wat zichtbaar fout liep en hoe het opgemerkt werd.>

## Grondoorzaak
<Exact codepad, ontbrekende bewaking, verouderde vlag of structurele feedbacklus.>

## Directe indamming
<Commando's of configuratiewijzigingen die het bloeden stopten.>

## Structurele fix (mechanische vangrail)
- Toegevoegde bewaking: <bv. harde stop bij 90% quotum, gesloten stdin `< /dev/null`, geïsoleerde `git worktree`, 120-beurtengrens>
- Waarom regels in platte tekst alleen tekortschoten: <korte toelichting>

## Verificatiebewijs
- Uitgevoerd commando na fix: `<exact commando>`
- Waargenomen resultaat: `<exitcode, timing of aantal tests>`
```

### 4. Checklist bij lancering van een nieuwe publieke repo

Loop deze lijst na voordat je een repository publiek zet of een release uitbrengt:

- [ ] **Licentie klopt met bedoeling:** Expliciet `LICENSE`-bestand aanwezig in de root van de repo.
- [ ] **Propere `README.md`:** Legt in 2 regels uit wat het project doet, geeft een werkende snelstart (`install` + `verify`), benoemt echte grenzen eerlijk en linkt naar live docs/demo indien gehost.
- [ ] **Geen interne steigers gelekt:** Verwijder niet-verwezen kladdumps van agents (`WORKLOG.md`, `BACKLOG.md`, `session-*-report.md` of standaardbestanden met `Not yet defined`), tenzij de repo bewust een template oplevert.
- [ ] **Veilige omgevingsconfig:** `.gitignore` sluit `.env`, `.env.*`, sleutels (`*.pem`, `*.key`), lokale statusmappen (`.projectstate/`, `runtime/current/`) en buildcaches uit; `.env.example` bevat alleen neppe plaatsaanduiders.
- [ ] **Verificatie op een verse clone:** Draai de testsuite, linter en gebruikerskernflow vanuit een verse clone of tijdelijke worktree.
- [ ] **GitHub-metadata gelijkgetrokken:** Stel repobeschrijving, homepage-URL en topic-tags in en maak een getagde release aan die klopt met `VERSION`.

### 5. Checklist vóór elke push

Draai dit vóór elke `git push` naar een publieke of gedeelde remote:

- [ ] **Auteursidentiteit van commits:** Bevestig dat `git log -1 --format="%an <%ae>"` jouw bedoelde publieke of noreply-adres gebruikt.
- [ ] **Blokkerende privacy- en secret-scan op de gestagede diff:** Controleer `git diff --cached` en getrackte bestanden op lokale homedirectory's (`/home/<user>`), privéhostnamen, Tailscale/**VPN**- (Virtual Private Network) of **LAN**-IP's (local area network), **API**-tokens (application programming interface), werkgeversnamen of ongekuiste logs.
- [ ] **Isolatie van een vuile werkmap:** Check dat `git status` enkel bestanden bevat die jij wilde aanpassen; gooi nooit wijzigingen van een andere sessie weg zonder ze te inspecteren.
- [ ] **Strikte build en tests na de laatste bewerking:** Draai de echte verificatiecommando's van de repo (`pytest`, `ruff check`, `mkdocs build --strict` of `agent_privacy_check.py` als je [StudyState](studystate.md), een studieworkflow in platte bestanden, gebruikt) **na** je laatste wijziging en bekijk de echte exitcode.
- [ ] **Geen `force-push` naar gedeelde branches:** Gebruik normale voorwaartse commits tenzij je bewust een geïsoleerde eigen verzamelbranch herschrijft.

### 6. Vier compacte starttemplates van 5 regels

Wil je geheugen in platte bestanden per sessie in een kleine repository zonder heel [ProjectState v6](projectstate.md) te installeren, zet dan deze vier compacte templates in de root van je repo (naast `AGENTS.md` hierboven). `HANDOFF.md` expliciet houden over externe toestemmingen en afgeschreven hypotheses voorkomt dat verse sessies op oude aannames doorwerken.

**`PROJECT.md`**

```markdown
# Project: [Naam]
Goal: [Eén zin over wat dit doet]
Non-goals: [Waar we vanaf blijven]
Done means: [Exacte waarneembare uitvoer]
Verify command: pytest -q
```

**`STATE.yaml`**

```yaml
task: "Fix ontbrekende kopregel bij CSV-export"
scope: ["src/export.py", "tests/test_export.py"]
status: in_progress
verify: "pytest tests/test_export.py"
next: "Draai blinde diff-review in een verse sessie"
```

**`LOG.md`** (alleen toevoegen; zoek met `rg` of lees de staart in plaats van het hele bestand te laden; vervang `[vierkante haken]` door je eigen waarden)

```markdown
## [YYYY-MM-DD]: Status in platte bestanden aangemaakt
- Scope: kopregelfix in src/export.py.
- Verify: pytest tests/test_export.py (exit 0).
- Traps: laat bestaand scheidingsteken onaangeroerd.
- Commit: [geverifieerde-korte-sha].
```

**`HANDOFF.md`** (schrijf rond beurt 100 of voor je een verse sessie opent; houd onder 6 KB)

```markdown
# Handoff ([YYYY-MM-DD])
Verified HEAD: [branch] @ [korte-sha] (tests: [commando + exitcode])
Authorized external actions: none
Dead guesses dropped: [weerlegde theorie 1]; [weerlegde theorie 2]
Exact next step: [één concrete actie + doelbestandspaden]
```

### 7. Zelfstandige doe-het-zelf-hook voor een samenvatting van `<=6 KB` na contextcompressie

Lange chats verliezen regels die 50 beurten eerder zijn geschreven zodra de **CLI** (command-line interface) eerdere geschiedenis samenvat. Lezers die geen volledige `ProjectState_Template` (een beheerstructuur in platte bestanden) installeren, krijgen dezelfde bescherming met één klein alleen-lezen shellscript (`scripts/session_brief.sh`) gekoppeld aan de start- en compressiehooks van hun codingagent.

Bewaar `scripts/session_brief.sh` (`chmod +x scripts/session_brief.sh`):

```bash
#!/usr/bin/env bash
set -euo pipefail

# Emit a concise, verified <=6 KB project brief for session start or post-compaction
MAX_BYTES=6144
out=$(
  {
    echo "=== SESSION BRIEF (disk truth) ==="
    echo "Branch: $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'no-git') @ $(git rev-parse --short HEAD 2>/dev/null || echo 'none')"
    echo "Dirty files: $(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
    for f in PROJECT.md STATE.yaml AGENTS.md HANDOFF.md; do
      if [[ -f "$f" ]]; then
        echo ""
        echo "--- $f ---"
        head -n 30 "$f"
      fi
    done
  } | head -c "$MAX_BYTES"
)
printf '%s\n' "$out"
```

Controleer het bytebudget vanuit je terminal:

```bash
bytes=$(bash scripts/session_brief.sh | wc -c)
test "$bytes" -le 6144 && echo "OK: brief is ${bytes} bytes (<= 6144)"
```

Koppel het script in de hookconfig van je coding-CLI (voorbeeld voor Claude Code in `.claude/settings.json`; pas de eventnamen aan als jouw CLI `onSessionStart` / `onCompact` gebruikt):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|compact",
        "hooks": [
          {
            "type": "command",
            "command": "bash scripts/session_brief.sh"
          }
        ]
      }
    ]
  }
}
```

## Vierpunts publieke-tekstcontrole voor lezers zonder voorkennis { #cold-reader-gate }

Codingagents delen jouw sessiecontext, waardoor ze vaak README's, docs, diagrammen en gidsen schrijven die alleen logisch klinken voor wie je machine en eerdere versies al kent. Haal elke pagina voor menselijke lezers door deze vierpunts controle voordat je publiceert:

- [ ] **1. Uitleg bij eerste gebruik en nul privélekken:** Leg elke projectnaam, merknaam en elk specialistisch acroniem in gewone woorden uit waar het voor het eerst op die pagina verschijnt. Strip alle lokale homepaden, interne ticket-ID's en namen van privétools.
- [ ] **2. Scope en vereisten vooraan:** Vermeld binnen het eerste scherm wat de tool of pagina doet, voor wie het bedoeld is, exacte OS-, hardware- en accountvereisten, de UI-taal en of iets gearchiveerd, alleen-lezen of ongemeten is.
- [ ] **3. Kopieerklare commando's en gelijkheid met UI/diagrammen:** Controleer dat elke kopieerklare snelstart op volgorde draait (`git clone`, `cd`, pakketten installeren) zonder ongedefinieerde variabelen, en check dat elke grafiek, elk diagram of elke interactieve widget zijn metrieken definieert en overeenkomt met echte UI-labels en kleuren.
- [ ] **4. Consistentie tussen alle oppervlakken in een verse sessie:** Verifieer dat tekst, diagrammen, afdrukbare pdf's, metadatadatums en releasenotes met elkaar kloppen, en check dat nul links verwijzen naar gewiste pagina's of issuetrackers van gearchiveerde repo's.

Plak deze auditprompt in een **verse alleen-lezen sessie** (nul voorgeschiedenis) voor je publieke tekst pusht, en vervang `[bestand of URL]` en `[begeleidende bestanden]`:

```text
Lees [bestand of URL] als een volslagen onbekende met nul voorkennis van mijn machine, andere repo's of eerdere versies. Controleer het strikt op deze vier punten en citeer elke falende regel: (1) Uitleg bij eerste gebruik: signaleer elke projectnaam, merknaam of specialistisch acroniem dat niet in gewone taal wordt uitgelegd waar het op deze pagina voor het eerst opduikt, plus gelekte lokale paden, ticket-ID's of namen van privétools. (2) Scope en vereisten vooraan: check of het eerste scherm vermeldt wat dit doet, voor wie het bedoeld is, exacte OS-, hardware- en accountvereisten, de UI-taal en of iets gearchiveerd, alleen-lezen of ongemeten is. (3) Kopieerklare commando's en gelijkheid met UI/grafieken: check dat elke snelstart op volgorde draait (git clone, cd, pakketten installeren) zonder ongedefinieerde variabelen, en dat elke grafiek, elk diagram of elke interactieve widget zijn metrieken benoemt en klopt met de echte UI-kleuren en layout. (4) Consistentie tussen oppervlakken: vergelijk deze pagina met [begeleidende bestanden, bv. pdf's, svg's, metadatadatums, releasenotes] en lijst elke tegenstrijdigheid of dode link op. Geef een genummerde lijst van concrete aanpassingen met exacte citaten.
```

## Herbruikbare maandagochtend-checklist en je eerste AI-ondersteunde project van 30 minuten

Gebruik deze wekelijkse checklist naast de praktische startoefening van 30 minuten uit [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

### Herbruikbare maandagochtend-checklist

- [ ] **Voor je begint:** Staan doel, niet-doelen en het exacte testcommando vastgelegd in `PROJECT.md` en `AGENTS.md`?
- [ ] **Tijdens het werk:** Blijven chats onder ~100 beurten en staan live gebruiksquotums onder 90% voordat je parallelle workers start?
- [ ] **Voor je groene tests vertrouwt:** Draaide de echte app end-to-end en liet een bewust geplante fout de testsuite ook echt falen?
- [ ] **Voor je pusht of verstuurt:** Bekijkt een verse sessie de ruwe diff, haalt publieke tekst de [controle voor lezers zonder voorkennis](#cold-reader-gate) en slaagde de secret-scan zonder werk- of privédatalek?
- [ ] **Voor je afsluit:** Zijn geverifieerde feiten, expliciete toestemmingen voor externe acties en de exacte volgende stap bewaard in platte bestanden zodat de sessie van morgen proper start?

### Eerste AI-ondersteunde project van 30 minuten (oefening in 5 stappen)

Gooi op dag één geen vijftig repository's omver. Kies één echte bugfix of klein hulpprogramma van 30 minuten in een Git-repository die je al beheert en doorloop deze vijf stappen op volgorde:

1. **Scope en acceptatietest (~5 min):** Schrijf drie gewone zinnen over exacte invoer, verwachte uitvoer en één terminalcommando dat de fix bewijst en faalt voordat de fix er is. Benoem expliciet wat buiten scope valt.
2. **Status in platte bestanden (~5 min):** Voeg de vier compacte rootbestanden toe (`PROJECT.md`, `AGENTS.md`, `STATE.yaml` en `LOG.md` uit sectie 6 hierboven) en vraag de codingagent die eerst te lezen in plaats van lange paragrafen in de chat te plakken.
3. **Diff-review (~5 min):** Zodra de agent klaar is, draai je `git diff` en lees je elke gewijzigde regel zelf. Wijs wijzigingen buiten de `STATE.yaml`-scope, ongevraagde `DRY_RUN`-schakelaars, losse `|| true`-terugvalpaden of verzwakte test-asserties af. Loopt de agent twee keer vast op dezelfde bug, sluit de chat dan en begin opnieuw met alleen de ruwe fout en bestandspaden.
4. **Onafhankelijk bewijs (~10 min):** Draai de echte build of CLI end-to-end. Plant één kleine bewuste randfout in de gewijzigde logica, draai je testcommando om te bevestigen dat hij echt faalt, haal de fout weer weg en geef **alleen** de ruwe `git diff` (nul chatgeschiedenis) aan een verse modelsessie met de vraag hoe de wijziging stuk kan gaan.
5. **Blijvend geheugen (~5 min):** Voeg een gedateerde vermelding van 5 regels toe aan `LOG.md` (commithash, exact verificatiecommando, te vermijden valkuil), werk `STATE.yaml` bij met de volgende concrete stap, schrap dode gokken en sluit de chat zodat je morgen proper start.

Voor kopieerklare prompts die bij elk van deze vijf stappen passen, zie [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`.

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `scripts/session_brief.sh` print `no-git` of start niet bij sessiestart | Hook draaide vanuit een bovenliggende map in plaats van de repo-root, of het script mist `+x` | Draai `chmod +x scripts/session_brief.sh` en roep het in je hookconfig aan via een expliciet repo-relatief of absoluut pad. |
| Een coding-CLI negeert je nieuwe `SKILL.md` zonder foutmelding | Dubbele punt zonder aanhalingstekens in `description:` of `description` is langer dan 1024 tekens | Zet dubbele aanhalingstekens rond `description`, kort in onder 1024 tekens en valideer met PyYAML voor je symlinks legt. |
| Pre-push checklist slaagde lokaal, maar toch verscheen er een geheim op GitHub | Geheim zat in een oudere Git-commit buiten `git diff --cached` | Scan de volledige Git-geschiedenis met `gitleaks git`, roteer de gelekte sleutel meteen en exporteer indien nodig via een wees-rootcommit. |

## Faalwijzen en eerlijke grenzen

- **Checklists falen wanneer ze als afvinktheater behandeld worden:** Alleen een regex-scan draaien zonder `git diff --stat` te lezen mist nieuw toegevoegde binaire screenshots of te grote logmappen.
- **Template-drift:** `AGENTS.md` of `SKILL.md` kopiëren naar tien repo's zonder bijwerkpad creëert opnieuw afwijkingen; gebruik `projectstate_update.py` (het beheerde synchronisatiescript van ProjectState) of symlinked `~/.agents/skills/` voor actieve repo's.

## Verder lezen

- [Governing AI Agents, Chapter 9](https://lennertvhoy.github.io/governing-ai-agents/#ch9) `[EN]`: volledige oefening van 30 minuten, stapsgewijze prompts en maandagochtend-checklist.
- [ProjectState v6](projectstate.md): volledige beheerworkflow.
- [StudyState](studystate.md): leerworkflow in platte bestanden.
- [Gedeeld SQLite-geheugen via MCP](../local-ai/shared-sqlite-memory-mcp.md): geheugen in platte bestanden delen over meerdere coding-CLI's via **MCP** (Model Context Protocol, een standaard om AI-modellen aan externe tools te koppelen).
- [Herbruikbare skills](reusable-skills.md): skilldistributie en rooktests.
- [Parallelle agentbatches en modelverdeling](wave-orchestration.md): regels voor multi-agentgolven.
- [Veilig omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md): gedetailleerde geheimenschoonmaak.
