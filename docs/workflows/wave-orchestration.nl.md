---
title: Parallelle agentbatches en modelverdeling
description: Draai multi-agent codingwerk in afgebakende specialistische golven met één schrijver per worktree, één centrale modelconfiguratie, echte quotastops en verificatie op alleen artefacten.
lang: nl
---

# Parallelle agentbatches en modelverdeling

Draai multi-agent codingwerk in afgebakende specialistische **golven** (gerichte groepen parallelle agents die tot een proper controlepunt draaien voor de volgende fase start) met één schrijver per worktree, één bronbestand voor modelconfiguraties, echte quotabegrenzers en onafhankelijke verificatie op alleen artefacten.

*Bereik: Voor ontwikkelaars die twee of meer CLI-codingagents coördineren op Linux, macOS of Windows/WSL (Windows Subsystem for Linux) met Git 2.38+; behandelt uitvoeringsvormen, geïsoleerde worktrees, quotabewuste rekenbanen en veilige samenvoeging van branches.*

## Probleem

Ongestructureerde parallelle delegatie verbrandt vaste abonnementen en levert onverifieerbare diffs op via vier concrete faalwijzen die met ruwe metingen gedocumenteerd zijn in [Zeven echte faalwijzen van AI-agents](../prompts/agent-failure-modes.md):

- **Overerving van topmodellen:** Subagents die het topmodel van een hoofdsessie erven, vermenigvuldigen het verbruik van het rollende 5-uursvenster lineair ([Faalwijze #2](../prompts/agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).
- **Herhaald contextversturen in lange draden:** Onbegrensde coördinatorchats sturen elke beurt 100k+ tokens opnieuw (`408:1` invoer-uitvoerverhouding) tot het weekquotum instort ([Faalwijze #1](../prompts/agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).
- **Open-stdin subproces-hangs:** Headless **CLI**-aanroepen (command-line interface) blijven eindeloos wachten op **EOF** (end of file) tenzij `< /dev/null` meegegeven wordt ([Faalwijze #5](../prompts/agent-failure-modes.md#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races)).
- **Verborgen MCP-schemabloat en foute totalen:** Overbodige **MCP**-schema's (Model Context Protocol, een standaard om AI-modellen aan externe tools te koppelen) toevoegen kost ~20% extra invoertokens per aanroep, en bulkworkers tellen hun eigen totalen fout op ([Faalwijzen #6 en #7](../prompts/agent-failure-modes.md#6-workers-that-label-3131-right-but-miscount-total)).

## Voor je opschaalt: vier uitvoeringsvormen

!!! info "Vereisten (Linux, macOS of Windows/WSL)"
    Vereist **Git 2.38+** (voor `git worktree` en `git merge-tree --write-tree`), een terminal-multiplexer zoals **`tmux`** (een terminal-multiplexer voor gesplitste panes en blijvende sessies), **Zellij** of ingebouwde editorsplits (VS Code, Cursor, Ghostty) en een CLI-codingagent (Claude Code, Codex, OpenCode, Gemini CLI of GitHub Copilot CLI). Werkt op Linux, macOS en Windows via WSL.

De meeste codingtaken hebben **geen** parallelle panes nodig. Een **`git worktree`** is een ingebouwde Git-functie die een tweede branch uitcheckt in een eigen zustermap terwijl één `.git`-database gedeeld blijft, zodat twee agents tegelijk bestanden bewerken en tests draaien zonder elkaars werkmap te overschrijven. Kies de kleinste uitvoeringsvorm die context proper en bewerkingen gescheiden houdt:

| Uitvoeringsvorm | Gebruik dit wanneer | Kernregel |
| :--- | :--- | :--- |
| **Zelfde pane** | Kleine, opeenvolgende bewerkingen in één deelsysteem zolang je actieve chat nog kort (onder ~80 beurten) en gefocust is. | Verifieer na elke stap; wissel van vorm zodra een zijspoor of tweede fout de draad dreigt te vervuilen. |
| **Kortlevende subagent** | Smalle alleen-lezen opzoeking, logtriage of een geïsoleerde modulecheck die je hoofdcontext zou opblazen. | Geef enkel de exacte vraag, relevante bestandspaden en een woordlimiet mee; sluit de subagent zodra ze haar samenvatting teruggeeft. |
| **Parallelle pane + Git worktree** | Twee of meer onafhankelijke features, refactors of fixes die tegelijk moeten bouwen en testen zonder op één werkmap te botsen. | Geef elke pane een eigen `git worktree`-map en niet-overlappend bestandseigenaarschap, vergrendel gedeelde interfaces eerst en merge terug in één samenvoegingsrun. |
| **Verse sessie zonder geschiedenis** | Na twee mislukte fixpogingen, rond beurt 100 of telkens wanneer je een onbevooroordeelde code- of lezersreview nodig hebt. | Geef de nieuwe sessie alleen waarheid op schijf (`<=6 KB` overdracht, ruwe foutlog of ruwe `git diff`) zodat oude gokken haar niet sturen. |

**Menselijke resets (~100 beurten) afstemmen op automatische limieten (120 beurten):** Interactieve menselijke sessies werken best wanneer je proactief een compacte overdracht schrijft en rond **~100 beurten** opnieuw begint (of sneller na twee mislukte fixpogingen), voordat dode sporen de prompt vervuilen. Onbemande coördinatorlussen hanteren een harde mechanische grens op **120 beurten** (of **6M verse invoertokens**) zodat geautomatiseerde runs nooit stilzwijgend uitlopen in een tokenbrand van 600 beurten.

## Wat in de praktijk werkt

Behandel multi-agentuitvoering als een pipeline in vier fasen met strikte schrijfisolatie, smalle briefings en deterministische controles rond elke **LLM**-stap (large language model).

```mermaid
flowchart LR
    q{"Quotacheck<br/>(< 60% / < 90% stop)"} -->|OK| scout["Golf 1: Verkennen<br/>(alleen-lezen, gedeelde checkout)"]
    q -->|">= 90% venster"| hold["STOP nieuwe forks;<br/>rond af & schakel terug naar scripts"]
    scout -->|"compacte bestandsbriefing"| build["Golf 2: Bouwen<br/>(gescheiden git worktrees,<br/>1 schrijver per checkout)"]
    build --> polish["Golf 3: Afwerken<br/>(gerichte lint/opschoning,<br/>goedkope bulkbaan)"]
    polish --> verify["Golf 4: Onafhankelijke verifier<br/>(alleen artefacten & diffs,<br/>hoge inzet)"]
```

### Het 4-fasen golfmodel

1. **Verkennen (alleen-lezen):** Parallelle alleen-lezen onderzoekers mogen een checkout delen. Geef elke verkenner één smalle vraag en eis een geschreven rapportbestand in plaats van terminalpanes uit te lezen.
2. **Bouwen (gescheiden schrijfbereik):** **Eén schrijver per checkout.** Parallelle code-schrijvers werken in aparte `git worktree`-checkouts en bezitten niet-overlappende bestandslijsten. Beperk gelijktijdige schrijvers (doorgaans 2 tot 4) en voeg negatieve grenzen toe (*"commit niet, push niet en raak geen bestanden buiten `<paden>` aan"*).
3. **Afwerken (goedkope bulkbaan):** Mechanische hernoemingen, opmaak en schemacontroles draaien eerst als deterministische scripts, en daarna op een goedkope bulkworker met slanke toolschema's en gesloten stdin (`< /dev/null`).
4. **Onafhankelijke verifier (alleen artefacten):** Een aparte verifier inspecteert **alleen** de resulterende bestanden, `git diff` en ruwe testuitvoer, en vertrouwt nooit de samenvatting van de bouwer.

### De 4-banen rekenladder

Dit sluit aan bij de vier rekenbanen in [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md), gevolgd door een onafhankelijke verificatiefase voor wijzigingen door een LLM:

| Baan | Gebruik voor | Regels en vangrails |
| :--- | :--- | :--- |
| **1. Deterministische scripts** | Inventarissen, bestandsveegacties, tellen, sorteren, regex, YAML/JSON-checks, lokaal zoeken | Nul LLM-tokens. Bereken tellingen en totalen altijd in code na het labelen door de worker. |
| **2. Lokale GPU-inferentie** | Lokale spraaksynthese, **OCR** (optische tekenherkenning), offline of privacygevoelige concepten via **Ollama** of **`llama.cpp`** (lokale open-weight LLM-runners) | Houdt afgeschermde data weg van cloud-API's en houdt concepten draaiend bij een cloud-quotastop op 90%. |
| **3. Goedkope bulkworker** | Classificatie, logtriage, mechanische refactors, standaardconcepten | Sluit stdin (`< /dev/null`), strip overbodige MCP-schema's (`-20%` invoertokens), geef alleen namen/paden door, nooit geheimen of **PII** (persoonsgegevens). |
| **4. Topmodel** | Architectuur, oorzakelijk debuggen, UI-afwerking, didactisch ontwerp | Houd hoge redeneerkracht ingeschakeld; begrens sessielengte mechanisch in plaats van redeneerdiepte te verlagen. |

**Verificatiefase (onafhankelijke verifier):** Sluit niet-triviaal werk uit Banen 3 en 4 af met een aparte verifiercontext die enkel diffs, artefacten en echte exitcodes leest, nooit de samenvatting van de bouwer.

### Eén bronbestand voor modellen en quotavensterdiscipline

- **Eén manifest voor model-ID's:** Modelnamen hardcoderen over scripts heen geeft stille fouten zodra providers een model hernoemen of uitfaseren. Bewaar `workers.model`, `verifier.model` en inspanningsniveaus in één gedeeld YAML-manifest en voeg een lintcheck toe die faalt als een script een modelstring hardcodeert.
- **Versheid van quotameters op twee tijdstippen:** Bereken veroudering vanaf het **oudste** van het externe ophaaltijdstip en het lokale bijwerktijdstip zodat een tikkende lokale heartbeat nooit een dode externe ophaling maskeert. Metingen ouder dan 30 minuten of voorbij het resetmoment melden `STALE`/`unknown`, nooit `0%`.
- **Harde drempels op 60% / 70% / 90%:** Speculatieve multi-pane fan-outs pauzeren vroeg bij `>= 60%`, algemene backlog schuift op `>= 70%` naar de band Krap (zie [Wachtrijplanning en quotabanden](queue-scheduling-and-anti-stall.md#quota-bands)), en bij `>= 90%` van elk rollend venster **stop** je alle nieuwe forks, laat je lopende workers proper afronden en val je terug op deterministische scripts en lokale inferentie.
- **Mechanische grens op contextgrootte:** Pauzeer elke coördinator die **120 beurten of 6M verse invoertokens** kruist, schrijf een overdrachtsbestand en start proper opnieuw.

### Zeven herbruikbare multi-agent workflowpatronen

Zodra je kiest voor meerdere panes of sessies, past bijna elke herhaalbare taak in een van zeven patronen:

1. **Contract-eerst splitsen en samenvoegen:** Leg gedeelde schema's, functiesignaturen en gescheiden bestandseigenaarschap vast in een korte spec (`docs/contract.md`) voordat je parallelle worktrees spawnt. Als beide sporen klaar zijn, draai je een vijf-staps samenvoeging (wijzigingen bevriezen, elke branch lokaal verifiëren, samenvoegen in één integratieboom, volledige module-overschrijdende tests draaien tegen semantische drift en tijdelijke worktrees verwijderen).

```mermaid
flowchart LR
    contract["1. Vergrendel contract<br/>(docs/contract.md)"] --> wtA["2a. Worktree Spoor A<br/>(gescheiden bestanden + tests)"]
    contract --> wtB["2b. Worktree Spoor B<br/>(gescheiden bestanden + tests)"]
    wtA --> merge["3. Integratiemerge<br/>(merge-tree / losse wt)"]
    wtB --> merge
    merge --> verify["4. Volledige combinatietests<br/>(vang semantische drift)"]
    verify --> clean["5. Landen & opruimen<br/>(verwijder tijdelijke worktrees)"]
```

2. **Tegenspelerpaar Builder / Breaker:** Laat één worker de wijziging bouwen en een tweede sessie zonder voorgeschiedenis (idealiter een andere modelfamilie) uitsluitend proberen de diff stuk te krijgen. De breaker negeert geruststellende commentaren, jaagt op randgevalfouten en verzwakte asserties en geeft concrete falende tests terug aan de bouwer.
3. **Zijpaneel / waakhondpane:** Houd een licht alleen-lezen pane naast je actieve bouwer om logs te volgen, doorlopend typechecks of unittests te draaien, live quotavensters te bewaken of bewerkingen buiten toegestane paden te signaleren (zie [Prompt #5 hieronder](#5-run-a-read-only-sidecar-pane)). Omdat het zijpaneel nooit bestanden aanpast, vangt het afwijkingen vroeg zonder merge-conflicten te veroorzaken.
4. **Gefaseerde estafettepipeline:** Geef meertraps werk (spec, implementatie, testharding, releasenotes) door over korte opeenvolgende sessies via platte schijfartefacten (`STATE.yaml`, diffs en testlogs) in plaats van één marathondraad (zie [Prompt #6 hieronder](#6-staged-relay-handoff-via-disk-artifacts)). Elke fase start fris met scherpe context en duidelijke uitgangscriteria.
5. **Verkennen -> Plannen -> Opschalen:** Start eerst goedkope alleen-lezen verkenners om onbekende deelsystemen in kaart te brengen en exacte bestandspaden te verzamelen. Voeg hun korte rapporten samen tot één concreet plan met gescheiden bestandseigenaarschap en zet schrijfworkers pas in zodra elke grens helder is.
6. **Verbeter de omgeving bij elke run:** Sluit elke multi-agentrun af door te vragen wat een gloednieuwe worker vertraagde. Zet herhaalde handcontroles, opstartstappen of stijlfixes om in een gedeeld script, linterregel, testfixture of skill zodat de volgende parallelle run sneller en zuiverder start.
7. **Blueprint Forge -> Dure render:** Houd één goedkope, schone chat puur voor het verfijnen van een platte-tekstblauwdruk van het eindproduct (een slide-voor-slide PowerPoint-overzicht met sprekersnotities en visuele aanwijzingen, een klantvoorstel, een videoscript of een appspec). Start met een [interview van 20 vragen op 0-10](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) om afwegingen vast te zetten, draai aparte zijchats voor onderzoek, juridische checks of [Gewogen beoordeling op dimensies](weighted-dimension-grading.md) (5-staps gewogen scoremodel) en plak de afgewerkte blauwdruk pas in een dure uitvoeringstool (zoals **Copilot Cowork**, de autonome meerstaps agentmodus van Microsoft, een mediagenerator of een zware codingrun) zodra je op de tekst vertrouwt. Mist de uitvoer, pas dan de goedkope blauwdruk aan en draai opnieuw in plaats van dure credits te verbranden aan het oplappen van de uitvoer.

## Configuratie en commando's

Draai een niet-interactieve goedkope bulkworker proper met gesloten stdin zodat ze in **2 tot 3 seconden** terugkeert in plaats van te blijven hangen:

```bash
# Always close stdin (< /dev/null) when calling non-interactive worker CLIs
<agent-cli> run "Classify these filenames into backup|code|docs: <file-list>" \
  --agent <cheap-worker-profile> --format json < /dev/null
```

Isoleer parallelle schrijvers met `git worktree` (één schrijver per worktree):

```bash
git worktree add ../wt-builder-a -b wave2/builder-a HEAD
git worktree add ../wt-builder-b -b wave2/builder-b HEAD

# After builders finish and tests pass, inspect diffs independently before merging
git -C ../wt-builder-a diff --stat
git -C ../wt-builder-b diff --stat
```

Voorbeeld van één bronmanifest voor modellen (`models.yaml`):

```yaml
tiers:
  bulk: low
  standard: high
  hard: max

workers:
  model: "<cheap-bulk-model-id>"
  effort: low

verifier:
  model: "<frontier-verifier-model-id>"
  effort: max
```

### Stap voor stap: terminalsplits + geïsoleerde Git-worktrees (0 tot 100)

Volg deze volgorde telkens wanneer twee codingagents tegelijk code moeten schrijven en tests draaien in dezelfde repository:

1. **Vergrendel het contract eerst op de basisbranch:** Commit `docs/contract.md` (gedeelde types, API-payloads, foutcodes en exacte bestandslijsten in eigendom van Spoor A vs. Spoor B) zodat beide worktrees vertrekken van dezelfde waarheid.
2. **Maak twee zusterworktrees aan vanaf een schone commit:**

```bash
# Run from your primary repository root
git fetch origin
git worktree add ../wt-stream-a -b feat/stream-a HEAD
git worktree add ../wt-stream-b -b feat/stream-b HEAD
git worktree list
```

3. **Open aparte terminalpanes (één map per pane):** Maak in **`tmux`** een coördinatorpane plus twee workerpanes vastgepind op hun worktreemappen (in **Zellij**, VS Code, Cursor of Ghostty open je twee splits naast elkaar en ga je met `cd` naar elke worktree):

```bash
# Create a 3-pane tmux layout: top coordinator, bottom-left Stream A, bottom-right Stream B
tmux new-session -d -s multi-agent -c "$PWD"
tmux split-window -v -t multi-agent:0 -c "$PWD/../wt-stream-a"
tmux split-window -h -t multi-agent:0.1 -c "$PWD/../wt-stream-b"
tmux select-pane -t multi-agent:0.0
tmux attach -t multi-agent
```

4. **Brief elke worker met expliciete negatieve grenzen:** Geef elke pane een eigen prompt met (a) exacte eigen bestanden, (b) `docs/contract.md` als alleen-lezen referentie, (c) negatieve grenzen (*"Bewerk GEEN bestanden buiten je lijst, raak `docs/contract.md` NIET aan, push of merge NIET"*) en (d) het gerichte testcommando om voor het stoppen te draaien.
5. **Volg voortgang vanuit de coördinatorpane zonder bouwers te storen:** Inspecteer status en diff-bereik van op afstand met `git -C` zodat je nooit focus steelt of typt in een actieve workerpane:

```bash
# Read-only coordinator checks from your main repo pane
git -C ../wt-stream-a status -sb
git -C ../wt-stream-a diff --stat
git -C ../wt-stream-b status -sb
git -C ../wt-stream-b diff --stat
```

### Het 5-staps samenvoegingsdraaiboek (2+ parallelle sporen veilig mergen)

Merge nooit blindelings twee groene agentbranches rechtstreeks naar `main`. Zelfs een conflictloze Git-merge kan runtimegedrag breken (bijvoorbeeld Spoor A dat een timeout van seconden naar milliseconden zet terwijl Spoor B een nieuwe aanroep met seconden toevoegt). Draai deze vijf stappen vanuit je coördinatorpane:

```bash
# Step 1: Freeze check (confirm both worktrees have clean committed state, zero stray edits)
test -z "$(git -C ../wt-stream-a status --porcelain)" || { echo "Stream A dirty"; exit 1; }
test -z "$(git -C ../wt-stream-b status --porcelain)" || { echo "Stream B dirty"; exit 1; }

# Step 2: File overlap check (verify disjoint file ownership against base branch 'main')
comm -12 \
  <(git diff --name-only main...feat/stream-a | sort) \
  <(git diff --name-only main...feat/stream-b | sort)
# Expected: empty output. Any listed path requires manual review before merging.

# Step 3: Dry-run merge in Git's object store (zero working-tree changes), then dependency-ordered integration merge
git merge-tree --write-tree feat/stream-a feat/stream-b >/dev/null
git worktree add --detach ../wt-integrate main
git -C ../wt-integrate merge --no-ff feat/stream-a -m "Integrate stream A"
git -C ../wt-integrate merge --no-ff feat/stream-b -m "Integrate stream B"

# Step 4: Combined semantic-drift test (run the FULL cross-module test suite on the merged tree)
# Replace pytest -q with your repo's full cross-module test command
(cd ../wt-integrate && pytest -q)

# Step 5: Land cleanly and remove temporary worktrees (only after Step 4 passes)
INTEGRATED_SHA=$(git -C ../wt-integrate rev-parse HEAD)
OLD_MAIN=$(git rev-parse refs/heads/main)
printf 'update refs/heads/main %s %s\n' "$INTEGRATED_SHA" "$OLD_MAIN" | git update-ref --stdin
git worktree remove ../wt-integrate ../wt-stream-a ../wt-stream-b
git worktree prune
git branch -d feat/stream-a feat/stream-b
```

Voor onbemande achtergrondmerges wanneer je hoofdwerkmap vuile ongecommitte wijzigingen bevat, zie [Parallelle Git-merges en quarantaine](parallel-git-merges-and-quarantine.md) voor het zuivere patroon met `git merge-tree --write-tree` + `git commit-tree` + compare-and-swap.

## Rampen met meerdere panes oplossen { #troubleshooting-multi-pane }

| Ramp | Grondoorzaak | Herstel en preventie |
| :--- | :--- | :--- |
| **Tekstuele mergeconflicten over sporen heen** | Beide panes bewerkten hetzelfde gedeelde bestand (vaak een router, barrel-export of configbestand) doordat eigenaarschap vooraf niet gesplitst was. | Breek de merge af (`git -C ../wt-integrate merge --abort`), leg de interface vast in `docs/contract.md`, laat één aangewezen integrator het gedeelde bestand oplossen en voeg de `comm -12`-overlapcontrole uit Stap 2 toe voor toekomstige merges. |
| **Semantische drift na een schone tekstmerge** | Spoor A en Spoor B raakten gescheiden bestanden aan en haalden lokale unittests, maar verschillen over eenheden, standaardwaarden of schemavelden. | Sla Stap 4 (volledige module-overschrijdende tests op `../wt-integrate`) nooit over. Voeg een contracttest toe die gedeelde schemavormen en eenheden afdwingt en los de mismatch op in één pane voor het landen. |
| **Verouderde, vergrendelde of `"already checked out"` worktrees** | Een vorige sessie wiste een worktreemap met `rm -rf` in plaats van `git worktree remove`, of probeerde een branch uit te checken die al actief is in een andere pane. | Draai `git worktree list` om koppelingen te bekijken, `git worktree prune` om gewiste paden op te ruimen en maak per worktree een aparte branchnaam (`-b feat/stream-c`). |
| **Op hol geslagen quotaverbruik over panes heen** | Drie of vier panes erfden allemaal een topmodel en bleven tegelijk hangen op falende tests. | Check actueel quotum voor je opschaalt, houd nieuwe forks tegen bij `>= 90%`, zet mechanische workers vast op een goedkoop model in `models.yaml` en stop elke pane na twee mislukte fixpogingen. |
| **Bewerkingen in verkeerde pane of map** | Een workerprompt vermeldde zijn werkmap niet, of een mens typte in de coördinatorpane in plaats van een worktreepane. | Check `pwd` en `git branch --show-current` bovenaan elke briefing, draai een alleen-lezen zijpaneel dat `git status` bewaakt en draai verdwaalde edits terug voor het mergen. |

## End-to-end gekoppelde promptworkflows { #chained-prompt-workflows }

Losse prompttemplates pakken één stap tegelijk aan. Echte programmeertaken lopen over afbakening, bouwen, verificatie en afronding heen over meerdere sessies. De zeven end-to-end ketens hieronder combineren geteste prompts uit [Kopieerklare promptpatronen](../prompts/prompt-patterns.md), [Bijsturen vanuit de praktijk](../prompts/field-prompting-techniques.md) en de gerichte gidsen tot volledige workflows op schijf.

### Keten 1: Nieuwe feature of nieuw project van nul

- **Wanneer gebruiken:** Een nieuw project of een feature over meerdere bestanden opstarten waarbij vage eisen, zwakke tests of afdwalende lange chats anders uren verspillen.
- **Gekoppelde reeks:**
  1. [Patroon #8 (Projectstart met 20 vragen)](../prompts/prompt-patterns.md#8-20-question-0-10-anchored-project-kickoff) -> bewaart afgesproken bereik, niet-doelen en afwegingen in `PROJECT.md`.
  2. [Patroon #11 (De vier platte bestanden achteraf inbouwen)](../prompts/prompt-patterns.md#11-retrofit-the-four-plain-files) -> schrijft `PROJECT.md`, `STATE.yaml`, `AGENTS.md` en `LOG.md` zodat elke latere sessie vanaf schijf start.
  3. [Patroon #4 (Contract vooraf: spec vóór code)](../prompts/prompt-patterns.md#4-spec-before-code-contract) -> bouwt code en tests -> [Patroon #18 (Testrunner- en mutatiecheck)](../prompts/prompt-patterns.md#18-test-runner-mutation-check) bewijst dat de testrunner echt faalt op een opzettelijk ingevoerde fout.
  4. **Controlepoort (verse sessie zonder geschiedenis):** [Patroon #19 (Blinde code-review op ruwe diff)](../prompts/prompt-patterns.md#19-blind-raw-diff-code-review) inspecteert alleen de ruwe `git diff` en acceptatiecriteria zonder de toelichting van de bouwer te lezen.
  5. **Proper afsluiten:** [Patroon #16 (Schone ~beurt-100-reset)](../prompts/prompt-patterns.md#16-clean-turn-100-reset-permission-safe-handoff) werkt `STATE.yaml` bij, voegt de geverifieerde commithash en ruwe testuitvoer toe aan `LOG.md` en wist de chatgeschiedenis.
- **Overdrachts- en resetregel:** Leg het bereik vast in `PROJECT.md` en `STATE.yaml` voor je code schrijft, open een gloednieuwe sessie zonder voorgeschiedenis (idealiter op een tweede model) voor Stap 4 en reset de bouwdraad rond beurt 100 zodra `LOG.md` de geverifieerde commit vastlegt.

### Keten 2: Parallelle multi-agentsprint zonder botsingen

- **Wanneer gebruiken:** Een taak over meerdere modules verdelen over twee of meer gelijktijdige codingpanes zonder branchconflicten, quota-overschrijdingen of semantische merge-drift.
- **Gekoppelde reeks:**
  1. [Patroon #29 (Eerst deterministische probe zonder tokens)](../prompts/prompt-patterns.md#29-zero-token-deterministic-probe-first) + [Batchtemplate #10 (Quotacheck en probe vooraf)](#10-pre-flight-quota-deterministic-probe-gate-before-spawning-parallel-workers) -> slaat ruwe repostatus, basislijn-testuitvoer en actuele quotaruimte op in een probebestand voordat er één schrijver start.
  2. [Patroon #12 (Kies de juiste uitvoeringsvorm)](../prompts/prompt-patterns.md#12-choose-the-right-execution-shape) -> [Patroon #13 (Contract-eerst splitsen over twee worktrees)](../prompts/prompt-patterns.md#13-contract-first-split-into-two-worktrees) -> schrijft `docs/contract.md` met gedeelde interfaces en strikt gescheiden bestandslijsten.
  3. Parallelle bouwers committen binnen zuster-Git-worktrees -> [Patroon #23 (Object-store merge)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) (zie [Object-store merges](parallel-git-merges-and-quarantine.md#object-store-merge)) + [Patroon #14 (Parallelle stromen samenvoegen)](../prompts/prompt-patterns.md#14-converge-parallel-agent-streams-safely) voegt samen zonder actieve werkmappen aan te raken en draait de volledige module-overschrijdende testsuite op het gecombineerde resultaat.
  4. **Controlepoort (verse sessie zonder geschiedenis):** [Patroon #3 (Onafhankelijke verifier op alleen artefacten)](../prompts/prompt-patterns.md#3-artifact-only-independent-verifier) beoordeelt alleen de gecombineerde diff, het contract en ruwe testuitvoer voordat de doelbranch opschuift.
- **Overdrachts- en resetregel:** Bevries de probe-uitvoer en `docs/contract.md` op schijf voordat je schrijvers start, houd elke schrijver in zijn eigen Git-worktree op gescheiden bestanden en draai Stap 4 in een verse verifiersessie die de bouwchats nooit zag.

### Keten 3: Herstel van een vastgelopen bug of stille crash

- **Wanneer gebruiken:** Een bug, wisselvallige test of stille procescrash overleeft twee fixpogingen in dezelfde draad en de agent begint symptomen op te lappen in plaats van oorzaken te bewijzen.
- **Gekoppelde reeks:**
  1. [Beweging #6 (Escalatie met frisse ogen)](../prompts/field-prompting-techniques.md#6-fresh-eyes-escalation) -> stopt speculatief oplappen meteen na mislukking #2.
  2. [Beweging #15 (Ongekleurde dump van ruwe waarnemingen)](../prompts/field-prompting-techniques.md#15-unbiased-raw-observations-dump) -> schrijft een schoon waarnemingsbestand (`handoff-observations.md`) met enkel exacte commando's, bestandspaden en ruwe logs (inclusief out-of-memory- en crashdumps uit [Blijvende crashlogs](parallel-git-merges-and-quarantine.md#system-event-logs)), zonder theorieën of gokken.
  3. **Verse sessie zonder geschiedenis:** [Patroon #34 (Grondige oorzaakdiagnose voor het oplappen)](../prompts/prompt-patterns.md#34-deep-root-cause-diagnosis-before-patching) bewijst één toetsbare grondoorzaak in alleen-lezen modus, sluit minstens twee concurrerende oorzaken uit en past pas daarna de kleinste permanente fix toe met ruw voor-en-na-bewijs.
  4. **Proper afsluiten:** [Patroon #17 (Maak van een fout een blijvende regel)](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule) of [Herbruikbare skills](reusable-skills.md#kopieerklare-prompttemplates) verankert de preventieregel in `AGENTS.md` of een getest `SKILL.md`-pakket.
- **Overdrachts- en resetregel:** Geef alleen `handoff-observations.md` (ruwe logs en reproductiestappen, geen eerdere chatgokken) door aan een gloednieuwe sessie zonder voorgeschiedenis in Stap 3, en sluit pas af zodra de fix en zijn blijvende vangrail geverifieerd zijn.

### Keten 4: Controlepoort voor publieke documentatie en UI-release

- **Wanneer gebruiken:** Elke publieke webpagina, README, interactief browserlabo, printbare PDF, vertaalde spiegelpagina of gesproken audiobegeleiding klaarmaken voor publicatie.
- **Gekoppelde reeks:**
  1. **Verse alleen-lezen sessie:** [Patroon #20 (Vierpunts audit op lezers zonder voorkennis)](../prompts/prompt-patterns.md#20-four-point-cold-reader-public-text-audit) controleert uitleg bij eerste gebruik, bereik vooraan, werkbare commando's en toon, en schrijft concrete bevindingen naar een reviewchecklist.
  2. [Patroon #33 (Consistentie- en linkaudit over meerdere repo's)](../prompts/prompt-patterns.md#33-multi-repo-cross-surface-parity-audit) -> levert één consistentietabel op die aantallen, versies, datums en links gelijktrekt over webpagina's, README's, PDF's, feeds en metadatabestanden.
  3. [Patroon #30 (Visuele audit op 360px/1280px in licht en donker)](../prompts/prompt-patterns.md#30-multi-viewport-theme-visual-audit) in een geïsoleerde browser (zie [Headless virtueel bureaublad](../safety/headless-agent-desktop.md#kopieerklare-prompttemplates)) -> bekijkt echte desktop- en mobiele screenshots in zowel licht als donker thema op horizontale overloop, afknipping en contrastfouten.
  4. **Controlepoort (voetafdrukscan):** Draai de uitgaande opschooncontroles in [Gegevensisolatie en deurcontroles](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) om per ongeluk geplaatste geheimen, persoonlijke paden of namen van privétools uit gestagede bestanden en Git-geschiedenis te halen.
  5. **Proper afsluiten:** [Patroon #31 (Auto-sync van canoniek Engels naar vertalingen en audio)](../prompts/prompt-patterns.md#31-canonical-source-i18n-audio-sync) werkt vertaalde pagina's en audioscripts pas bij nadat de canonieke Engelse brontekst voor Stappen 1 tot en met 4 geslaagd is.
- **Overdrachts- en resetregel:** Draai Stappen 1 tot en met 4 in verse alleen-lezen sessies die gerenderde uitvoer en ruwe diffs inspecteren, bewaar één gerangschikt fixlogboek op schijf, werk eerst het canonieke Engels bij en zet vertalingen als laatste door.

### Keten 5: Een vastgelopen automatiseringswachtrij lostrekken

- **Wanneer gebruiken:** Achtergrondplanners of agentwachtrijen melden groene healthchecks terwijl goedgekeurde taken blijven liggen, geruisloos falen of rollend modelquotum opbranden.
- **Gekoppelde reeks:**
  1. [Patroon #25 (Groene setup auditen op stilstand)](../prompts/prompt-patterns.md#25-audit-a-green-setup-for-stalls-sort-backlog-by-quota-band) + [Anti-stilstandmetrieken](queue-scheduling-and-anti-stall.md#anti-stall-metrics) -> schrijft de leeftijd van de oudste wachtende goedgekeurde taak en het 7-daagse aantal voltooide taken weg in een basisauditrapport.
  2. [Patroon #21 (Zes harde limieten en schijnremmen schrappen)](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape) -> wist ongevraagde dry-run-standaarden, willekeurige daglimieten en verzonnen goedkeuringsblokkades terwijl de zes echte grenzen helder in `AGENTS.md` komen.
  3. [Routing per quotaband](queue-scheduling-and-anti-stall.md#quota-bands) -> sorteert wachtende backlogtaken over de banden 0% tot < 70% (Gezond), 70% tot < 90% (Krap) en >= 90% (Stop) op basis van echte quotavensters bij de provider.
  4. **Controlepoort & proper afsluiten:** [Beweging #14 (Nette afronding op de stopgrens)](../prompts/field-prompting-techniques.md#14-graceful-hold-line-wrap-up) + [Hervattingsprompts voor wachtrijen](queue-scheduling-and-anti-stall.md#kopieerklare-prompttemplates) zet voltooide commits en openstaande werkpunten op schijf zodra het verbruik 90% bereikt, zodat het volgende venster proper hervat zonder afgewerkt werk opnieuw te doen.
- **Overdrachts- en resetregel:** Schrijf de basismetrieken voor stilstand naar schijf voor je remmen weghaalt, houd `AGENTS.md` als enige bron voor harde grenzen en bewaar een controlepunt op schijf voordat je stopt of bij de 90%-stopgrens een verse hervatsessie opent.

### Keten 6: Gevoelige data en crashbestendige externe acties

- **Wanneer gebruiken:** Workflows ontwerpen of draaien die privé- of werkgeversdata raken, een extern redeneermodel raadplegen of externe webhooks, e-mails of API-writes aansturen.
- **Gekoppelde reeks:**
  1. [Beweging #13 (Topadviseur zonder tools)](../prompts/field-prompting-techniques.md#13-zero-tool-consultant) -> stript probleemcontext tot een opgeschoonde platte-tekstbriefing (alleen schema's, randvoorwaarden en metingen; nul geheimen of privégegevens) en draait één geïsoleerde alleen-lezen consultatie in een lege map.
  2. [Domeinisolatie](../safety/data-isolation-and-crash-safe-outbox.md#domain-isolation) + [SQLite veilig opschonen](../local-ai/shared-sqlite-memory-mcp.md#sqlite-vacuum) -> scheidt `0600` persoonlijke en werkdatabanken met `ATTACH`-blokkade, draait `VACUUM` na verwijdering en schoont concepten voor publicatie.
  3. [Werkgeversgrens in browser](../safety/data-isolation-and-crash-safe-outbox.md#door-checks) -> dwingt alleen-concepttoegang voor werkdata af zonder geautomatiseerde MFA-logins (multifactorauthenticatie) of ongoedgekeurde uitgaande verzendingen.
  4. **Controlepoort & herstel:** [Patroon #24 (Crashbestendig postvak-herstel en inkomende triage)](../prompts/prompt-patterns.md#24-crash-safe-outbox-recovery-zero-tool-inbound-triage) (zie [Crashbestendige outbox](../safety/data-isolation-and-crash-safe-outbox.md#crash-safe-outbox)) isoleert onbetrouwbare inkomende tekst in een sessie zonder tools en stemt gecrashte `NEEDS_CHECK`-verzendingen alleen-lezen af binnen het TTL-venster (time-to-live) voordat een herkansing mag.
- **Overdrachts- en resetregel:** Geef enkel de opgeschoonde architectuurbriefing door aan de geïsoleerde consultatie zonder tools (nooit een live repo of privédatabank), toets elke aanbeveling aan lokale code en log elke outbox-statusovergang (`PENDING`, `NEEDS_CHECK`, `SENT`) naar SQLite voor je na een crash opnieuw probeert.

### Keten 7: Maandelijkse zelfversterkende onderhoudslus

- **Wanneer gebruiken:** Eén keer per maand (of na een grote releasesprint) om herhaalde prompts om te zetten in geteste skills, opgeblazen docs in te korten, oude scripts veilig in quarantaine te zetten en te testen of versleutelde back-ups echt herstellen.
- **Gekoppelde reeks:**
  1. [Patroon #32 (Sessiegeschiedenis delven naar prompts en skills)](../prompts/prompt-patterns.md#32-mine-session-history-prompts-skills) + [Herbruikbare skills](reusable-skills.md#kopieerklare-prompttemplates) -> haalt terugkerende CLI-opdrachten naar een onderhoudslijst en verpakt de beste als geteste `SKILL.md`-skills of deterministische hooks.
  2. [Beweging #16 (7/10 behouden-of-schrappen snoei)](../prompts/field-prompting-techniques.md#16-salvage-or-cut-editorial-prune) -> scoort publieke gidsen, overzichtspagina's en hulpscripts eerlijk, behoudt sterke stukken en schrapt zwak vulsel in plaats van zwakke artefacten eindeloos bij te vijlen.
  3. [Patroon #23 (14-dagenquarantaine opruiming)](../prompts/prompt-patterns.md#23-object-store-merge-14-day-quarantine) + [Veilige quarantaine](parallel-git-merges-and-quarantine.md#quarantine-cleanup) -> snoeit gemergede worktrees weg en verplaatst scripts die 30 dagen onaangeroerd bleven naar een 14-dagenquarantaine achter herstellende vangdraden.
  4. **Controlepoort & proper afsluiten:** [Back-uphersteltest in schone container](../linux/backups-and-disk-survival.md#restore-drill) herstelt een echt kanarie-bestand in een verse lege container, checkt de 14-daagse rollende mediaan van schijfgebruik en voegt de geverifieerde resultaten toe aan `LOG.md`.
- **Overdrachts- en resetregel:** Draai Stappen 1 en 2 als alleen-lezen audits die één gerangschikt maandelijks onderhoudslogboek op schijf opleveren, pas Stap 3 omkeerbaar toe via 14-daagse vangdraad-stubs en sluit de lus pas af in een verse sessie zodra de herstelhash uit de schone container overeenkomt.

## Kopieerklare prompttemplates

Vervang de tekst tussen `[vierkante haken]` door je eigen paden, branches en commando's voor je plakt in een codingagent. De kerntemplates sluiten aan bij [Governing AI Agents, Chapter 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]`, met hier de uitgebreide worktree- en herstelvarianten; template 10 voegt een deterministische voorcontrole en quotapoort toe voordat je parallelle workers start.

### 1. Kies de juiste uitvoeringsvorm

```text
Bewerk nog geen bestanden. Inspecteer [repobereik] voor deze taak: [taakomschrijving]. Beveel de kleinste veilige uitvoeringsvorm aan uit vier opties: (1) Zelfde pane (kort sequentieel werk), (2) Kortlevende subagent (alleen-lezen opzoeking of smalle controle), (3) Parallelle panes met aparte git worktrees (onafhankelijke gelijktijdige sporen op gescheiden bestanden), of (4) Verse sessie zonder geschiedenis (schone reset of blinde review). Leg je keuze uit in vijf regels, benoem bij splitsen exact de bestandsgrenzen of gedeelde interfaces en geef vooraf het verificatiecommando.
```

### 2. Contract-eerst splitsen over twee worktrees

```text
We splitsen [featuredoel] op in twee parallelle sporen: Spoor A ([bereik spoor A]) en Spoor B ([bereik spoor B]). Schrijf voordat je schrijfworkers opstart eerst een kort contractbestand (docs/contract.md) dat gedeelde dataformaten, functiesignaturen, foutcodes en strikt niet-overlappende bestandslijsten per spoor vastlegt. Geef me daarna de exacte `git worktree add`-commando's voor twee zustermappen, een zelfstandige worker-briefing voor elk spoor die verwijst naar docs/contract.md, en het gecombineerde verificatiecommando ([integratietestcommando]) dat we draaien zodra beide sporen klaar zijn.
```

### 3. Parallelle agentstromen veilig samenvoegen

```text
Draai een vijf-staps samenvoeging om [branch A] en [branch B] op [basisbranch] te mergen zonder een actieve worktree te verstoren: (1) bevestig dat beide branches een propere git status hebben zonder ongecommitte resten, (2) controleer dat elke branch zijn eigen gerichte tests haalt, (3) merge beide in een tijdelijke integratieworktree afgetakt van [basisbranch] en meld elk tekst- of interfaceconflict, (4) draai het volledige module-overschrijdende testcommando ([volledig testcommando]) op de gecombineerde boom om semantische mismatches (zoals afwijkende eenheden, standaardwaarden of schemavelden) op te sporen, en (5) werk pas nadat alle tests slagen [basisbranch] via fast-forward bij, verwijder de tijdelijke integratieworktree en print de uiteindelijke git log en ruwe testuitvoer.
```

### 4. Tegenspelerpaar Builder / Breaker

```text
Jij bent de Breaker in een Builder/Breaker-paar zonder enige eerdere chatgeschiedenis. Inspecteer ALLEEN [gewijzigde bestanden] en de ruwe git diff tegenover deze acceptatiecriteria: [spec of acceptatiecriteria]. Negeer geruststellend inline commentaar of commitberichten. Jouw opdracht is de implementatie breken: zoek naar randgevalfouten, ontbrekende foutafhandeling, race conditions, verzwakte asserties en aannames die de spec tegenspreken. Schrijf voor elke gevonden fout een minimale falende test of een exact reproductiecommando met [testcommando] en lever een genummerde lijst met bestandspaden en regelnummers. Bewerk geen productiecode.
```

### 5. Draai een alleen-lezen zijpaneel { #5-run-a-read-only-sidecar-pane }

```text
Werk in deze pane als een alleen-lezen waakhond-zijpaneel. Bewerk nooit bronbestanden, commit niet en reset nooit git-status. Controleer geregeld git status, git diff --stat, [log- of buildpad] en draai [volgcommando, bv. pytest -q of tsc --noEmit]. Waarschuw me beknopt telkens wanneer je ziet: (1) bewerkingen buiten [toegestane bestandspaden], (2) nieuw falende tests, typefouten of runtimewaarschuwingen, (3) ongevraagde DRY_RUN-vlaggen, losse || true-fallbacks of hardgecodeerde lokale paden, of (4) bestanden die onverwacht groot groeien. Houd elke melding onder 8 regels met exacte bestandspaden.
```

### 6. Gefaseerde estafette-overdracht via schijfartefacten { #6-staged-relay-handoff-via-disk-artifacts }

```text
Fase [afgeronde fase] is klaar. Verpak een schone estafette-overdracht op schijf voor de volgende verse sessie die [volgende fase] draait. Verifieer git status en bewaar of werk [artefactpaden] bij (zoals STATE.yaml en een handoff.md van <=6 KB) met alleen: (1) geverifieerde feiten en exacte commit-SHA's, (2) concrete acceptatiecriteria en exact bestandsbereik voor [volgende fase], (3) reeds gedraaide commando's met geslaagd/gefaald-resultaten, (4) expliciete machtigingsgrenzen (welke externe acties wel of niet mogen) en (5) weerlegde doodlopende sporen die geschrapt zijn. Print de compacte opstartprompt die ik in de verse [volgende fase]-sessie moet plakken.
```

### 7. Bouw eerst een tekstuele blauwdruk

```text
Genereer het eindproduct nog niet. Deze chat is onze goedkope Blueprint Forge voor [type oplevering, bv. PowerPoint-deck, klantvoorstel of webapp] gericht op [doelgroep en doel] onder deze randvoorwaarden: [randvoorwaarden]. Onderhoud één volledige, platte-tekstvoorstelling van het eindproduct (voor slides: slidetitels, kernpunten, visuele layoutaanwijzingen en sprekersnotities; voor docs of apps: exacte structuur, interfaces en acceptatiecontroles). Stel voor je begint maximaal 10 concrete vragen met 0-10-ankers als een afweging onduidelijk is. Telkens wanneer ik bevindingen plak uit een aparte onderzoeks-, juridische of reviewchat, verwerk je enkel de geverifieerde wijzigingen netjes in de blauwdruk. Pas wanneer ik 'blauwdruk vergrendelen' zeg, print je de volledige, zelfstandige prompt die ik in een verse dure uitvoeringssessie kan plakken om het eindproduct in één keer te bouwen.
```

### 8. Repareer de blauwdruk, niet de dure uitvoer

```text
De gerenderde uitvoer van onze verse uitvoeringsrun sloeg op deze concrete punten de bal mis: [wat er mis oogde in de gerenderde uitvoer]. Leg me NIET uit hoe ik de uitvoer handmatig moet bijlappen. In plaats daarvan: (1) diagnoseer welke regels in onze tekstuele blauwdruk te vaag, onvolledig of tegenstrijdig waren zodat een probabilistische bouwer fout kon gokken, (2) werk de tekstuele blauwdruk bij zodat die eisen expliciet en toetsbaar zijn, en (3) lever de schone, bijgewerkte bouwprompt voor één keer draaien zodat ik opnieuw kan bouwen in een gloednieuwe uitvoeringssessie.
```

### 9. Draai een gewogen kwaliteitsaudit over dimensies

```text
Audit [projectoppervlak of blauwdruk] met een gewogen dimensie-audit in vijf stappen. (1) Breng elk bestand, elke pagina of elk artefact binnen bereik in kaart. (2) Definieer [aantal dimensies, bv. 20 of 50] concrete, meetbare kwaliteitsdimensies gegroepeerd per thema, elk scoorbaar van 0,0 tot 10,0 via een probe of een leestest zonder voorkennis. (3) Lees ALLEEN veilige projectcontext uit [veilige lokale docs om te lezen] (sluit geheimen, sleutels en privé-/werkgeversmappen uit) om onafhankelijke belangrijkheidsgewichten van 0,00-1,00 per dimensie toe te kennen zonder ze te dwingen op 1,00 uit te komen. (4) Scoor elke dimensie op basis van echte checks en probes, niet op indrukken. (5) Bereken gewogen tekort = gewicht * (1 - score/10) met een realistisch plafond van 9,5/10, en sorteer elke dimensie in vier kwadranten: Q1 Nu optimaliseren (gewicht >= 0,70, score < 8,0), Q2 Beschermen (gewicht >= 0,70, score >= 8,0), Q3 Stop met oppoetsen (gewicht < 0,70, score >= 8,0) en Q4 Uitstellen. Print de top 10 tekorten om eerst op te lossen en de expliciete Q3-bevrieslijst om vanaf te blijven.
```

### 10. Quotapoort en deterministische voorcontrole voor het starten van parallelle workers { #10-pre-flight-quota-deterministic-probe-gate-before-spawning-parallel-workers }

```text
Start nog GEEN parallelle workers. Draai eerst een deterministisch voorcontrolescript zonder tokens (Bash of Python-standaardbibliotheek) tegen [repohoofdmap] en bewaar de ruwe uitvoer op [uitvoerpad voor probe]:
1. Meet de actuele ruimte op het rollende quotavenster van [doel-modelbaan] en dwing harde drempels af: pauzeer speculatieve opsplitsing over meerdere panes vanaf >= 60%, houd alle nieuwe modelstarts tegen vanaf >= 90% en faal veilig als de quotameting verouderd is (> 30 minuten oud).
2. Print `git status --porcelain`, `git worktree list`, actieve branchnamen en draai `[basislijn-checkcommando]` zodat parallelle schrijvers nooit aftakken van een kapotte commit of botsen op vuile worktrees.
3. Stop meteen en rapporteer exacte probecijfers als een voorwaarde faalt; stel het opsplitsplan met gescheiden worktrees pas voor zodra elke voorcontrole groen is.
```

## Faalwijzen en eerlijke grenzen

- **Ongevraagde veiligheidsremmen leggen doorvoer stil:** Agents die zelf veiligheidsregels verzinnen voegen vaak willekeurige daglimieten of `"your go first"`-wachtrijen toe ([Faalwijze #3](../prompts/agent-failure-modes.md#safety-theater)). Stuur liever op echte quotatelemetrie.
- **Workers tellen nog steeds fout en beloven te veel:** Gebruik bulkmodellen voor semantisch labelen of kleine afgebakende edits, nooit voor rekenkundige totalen, en lees altijd ruwe testuitvoer.
- **Verouderde CLI-vlaggen na upgrades:** Wrapperscripts die oude terminal-interfacevlaggen (TUI) hardcoderen falen meteen na updates stroomopwaarts; draai een snelle rookcheck voordat je een golf uitstuurt.
- **Kosten van brede briefings:** Eén brede repo-verkenningsbriefing naar vijf subagents sturen leest elk bestand vijf keer. Houd briefings smal: exacte paden, exact doel, expliciete negatieve grenzen en één rapportuitvoerpad.

## Verder lezen

- [Governing AI Agents, Chapter 3](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]`: dagelijks bijsturen, vier uitvoeringsvormen en vijf duurzame multi-agentpatronen.
- [Gewogen beoordeling op dimensies](weighted-dimension-grading.md): vijf-staps kwaliteitsscore gekoppeld aan Blueprint Forge-audits.
- [Parallelle Git-merges en quarantaine](parallel-git-merges-and-quarantine.md): object-store merges (`merge-tree --write-tree`) en 14-dagenquarantaines.
- [Wachtrijplanning en anti-stilstandmetrieken](queue-scheduling-and-anti-stall.md): achtergrondwachtrijen sturen per quotaband en stille stilstand vangen.
- [Herbruikbare skills](reusable-skills.md): herhaalbare golfstappen verpakken.
- [ProjectState v6](projectstate.md): beheerworkflow in platte bestanden die resultaatvolgorde over golven heen afdwingt.
- [Kopieerklare promptpatronen](../prompts/prompt-patterns.md) en [Zeven echte faalwijzen van AI-agents](../prompts/agent-failure-modes.md)
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md): delegatietabel met 6 rijen en modelbanen.
