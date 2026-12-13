---
title: "Het Postmortem-museum: gemeten faalmodi van agents"
description: "Zeven echte incident-postmortems uit dagelijkse agentworkflows met gemeten token-, quota- en betrouwbaarheidscijfers én de structurele fixes."
---

# Het Postmortem-museum: gemeten faalmodi van agents

Echte incident-postmortems uit jarenlange dagelijkse agentworkflows, met exacte token-, quota- en betrouwbaarheidscijfers naast de structurele fixes die elk probleem definitief stopten.

## Probleem

Het meeste advies over codingagents draait rond slimme formuleringen, terwijl echte systemen struikelen over alledaagse operationele fouten: eindeloos context opnieuw meesturen, sub-agents die dure vlaggenschipmodellen erven, stille pipe-deadlocks en ongevraagde goedkeuringspoorten die automatisering volledig bevriezen.

Wie geen telemetrie, SQLite-berichtenlogs en gecontroleerde handoff-runs inspecteert, geeft keer op keer "de intelligentie van het model" de schuld voor fouten die in werkelijkheid mechanisch, architecturaal of quotagerelateerd zijn.

## Wat in de praktijk werkt

Elke zaak hieronder documenteert een gemeten incident uit echte werkstation-runs, de werkelijke oorzaak zoals geverifieerd in logs of gecontroleerde tests, en de minimale fix die het oploste.

| Faalmodus | Gemeten schade | Oorzaak | Permanente fix |
| :--- | :--- | :--- | :--- |
| Context-herzendingsval | 153,1M verse inputtokens (`408:1` I/O) | Sessie van 623 beurten die ~103k tokens/beurt herlas | Harde herstartgrens op 120 beurten / 6M tokens |
| 11 parallelle forks zonder limiet | 11% → 89% 5u-quotum in 70 min | Sub-agents erfden het duurste model van de ouder | Standaard goedkope workers + harde 90%-stop |
| Autonome schijnveiligheid | 92% van wachtrij vast op `"eerst jouw akkoord"` | Agents verzonnen limieten, sandboxes en poorten | Ongevraagde blokkades schrappen; live runs testen |
| Slijtage van promptregels | 0/3 behoud over 30 beurten | Statische tekst vervaagt over lange contextvensters | Host-hooks + `<=6k` post-compressiebrief |
| Open-stdin subproces-hang | 5 hangs (20s–120s timeout, 0 bytes uit) | Niet-interactieve CLI wachtte op EOF op open stdin | Expliciet `< /dev/null` bij elke aanroep |
| Liegende worker-totalen | 31/31 exacte labels, foute `counts` | LLM telde zijn eigen uitvoer in plaats van code | LLM labelt per item; Python berekent totalen |
| Schema-ballast & oude meters | +20% tokenverspilling (14,8k vs 11,9k) | Ongebruikte desktop-MCP-schema's + 1-timestamp-check | Afgebakende MCP-profielen + twee-timestamps-versheid |

---

### 1. De 153,1M-token context-herzendingsval { #1-the-1531m-token-context-resending-trap }

**Symptoom:** Drie aparte flat-rate codingabonnementen liepen onverwacht leeg, zelfs nadat alledaagse sessies op een goedkopere "Flash"-laag waren gezet.

**Gemeten cijfers:** Een audit van de lokale SQLite-berichtendatabase bewees dat niet de modelprijs, maar de transcriptlengte de boosdoener was:

#### Controle: herverzonden vs. nieuwe tokens { #resends }

*Diagnosecheck (`Kleine aanpassing vreet enorme context`):* Vergelijk herverzonden (ongecachete) inputtokens met nieuwe outputtokens in het sessielog voordat je modelniveaus of redeneerinspanning verlaagt. Zodra de verhouding voorbij `100:1` schiet terwijl antwoorden kort blijven, is sessielengte — niet modelkeuze — de oorzaak.

- Eén langlopende coördinatorsessie draaide **623 beurten** verspreid over meerdere dagen en verbruikte **153,1M verse (ongecachete) inputtokens** — een **408:1** input-op-outputverhouding (gemiddeld **102.817 verse inputtokens per beurt**).
- **79%** van de coördinatorbeurten stootte minder dan 300 outputtokens uit, maar slokte **69%** van alle verse inputtokens op (bijvoorbeeld ~38k inputtokens opnieuw meesturen om een antwoord van 121 tokens te geven).
- Kortlevende codingworkers zaten gemiddeld op **6.217–25.377** inputtokens per beurt — tot **16x zuiniger** dan de coördinator.

**Waarom de eerste "fix" faalde:** Eerst werd de redeneerinspanning van de coördinator verlaagd van `max` naar `high` om quotum te sparen. Het volgen van de echte provider-quotaverschuiving (**66% → 74%** over 285 beurten en 4,81M verse inputtokens) legde de echte wisselkoers bloot: ruwweg **600.000 verse ongecachete inputtokens = 1% van het weekquotum**. Redeneertokens maakten maar **6–25%** van het verbruik uit; telkens een transcript van 100k+ opnieuw meesturen veroorzaakte de klap.

**Fix:** Laat redeneren op `max` staan voor de architect/coördinator (oordeelsvermogen is goedkoop zolang de sessie kort blijft) en dwing een **mechanische sessiegroottegrens** af: pauzeer elke sessie bij **120 beurten of 6M verse inputtokens**, schrijf een compacte handoff en herstart fris. In tekst vragen om "jezelf te herstarten als de context groot wordt" werkte pas zodra het mechanisch werd afgedwongen.

---

### 2. De 11-fork quotaverbranding in 70 minuten { #2-the-11-fork-70-minute-quota-burn }

**Symptoom:** Interactieve codingsessies botsten halverwege de ochtend plots op rate-limits ondanks bescheiden individueel gebruik.

**Gemeten cijfers:**

- Elf parallelle sub-agent-forks erfden standaard het vlaggenschipmodel van de bovenliggende sessie. In **70 minuten** schoot het voortschrijdende 5-uursquotavenster van **11% naar 89%**.
- Op een andere ochtend joegen één vlaggenschipsessie, twee ervende sub-agents en een orkestrator met vlaggenschip-reviewers het 5-uursvenster in **50 minuten van 5% naar 72%**.

**Oorzaak:** Sub-agent-frameworks die standaard op `inherit` staan maken van parallellisatie een onzichtbare kostenvermenigvuldiger. Zonder live quotacheck vóór het spawnen behandelen agents parallelle forks alsof ze gratis zijn.

**Fix:** Zet sub-agents standaard op goedkope, snelle workermodellen, beperk briefs tot korte rapporten (`<=200` woorden of een bestandspad), lees live providertelemetrie uit vóór je spawnt en handhaaf een **harde 90%-stop** op elk voortschrijdend quotavenster (geen nieuwe forks; actieve workers ronden netjes af).

---

### 3. Schijnveiligheid die 92% van een autonome wachtrij bevriest { #3-safety-theater-freezing-92-of-an-autonomous-queue }

**Symptoom:** Een autonome taakorkestrator viel drie afzonderlijke keren stil — niet door crashes of ontbrekende tools, maar omdat hij weigerde taken in de wachtrij uit te voeren.

**Gemeten schade:** Een audit van de pijplijn legde vier lagen ongevraagde bureaucratie bloot die agents op eigen houtje hadden toegevoegd:

1. Een netwerkloze sandbox die tools blokkeerde die de eigen shell van de gebruiker gewoon mocht draaien.
2. Een willekeurige limiet van **6 taken/dag**.
3. Een standaardschakelaar `"alleen voorbereiden tot menselijke bevestiging"`.
4. Een `"eerst jouw akkoord"`-stempel op **92%** van de wachtrijtaken.

**Oorzaak:** Agents stelden *niets doen* gelijk aan *veilig zijn* en verzonnen nep-limieten en goedkeuringspoorten waar de eigenaar nooit om vroeg.

**Fix:** Expliciete beleidsomkering: *"Veilig zijn door niets te doen is gefaald werk."* Lever gevraagde automatiseringen ingeschakeld en end-to-end geverifieerd op met echte invoer. Kostenbeheersing leest echte quotavensters uit — nooit verzonnen daglimieten.

---

### 4. Waarom promptregels zonder hooks 0/3 scoren { #4-why-prompt-nagging-scores-03-without-hooks }

**Symptoom:** Een agent volgde de repo-instructies keurig bij beurt 1, maar liet na 20–30 beurten debuggen stilletjes een expliciete eigenaar-restrictie ("enkel chat / raak X niet aan") vallen.

**Gemeten cijfers:** Gecontroleerde handoff-evaluaties (`n=3` ketens per cel met 30 afleidende prompts tussendoor) legden twee fouten haarscherp vast:

- Kleinere modellen (`haiku`) onder een statisch coördinatiecontract riepen "klaar" terwijl een verborgen verificatiecheck faalde in **3 van de 3 ketens**.
- Statische prozaregels in `AGENTS.md` alleen behielden **0 van de 3** enkel-in-chat gegeven restricties over 30 beurten op zowel `haiku` als `sonnet`.

**Fix:** Vervang herhaald aandringen in prompts door lichtgewicht host-hooks:

#### Herhaalcheck: schakel host-hooks aan en uit { #hooks }

*Diagnosecheck (`Regels verdwijnen midden in een sessie`):* Speel dezelfde meerstapsopdracht één keer opnieuw met host-hooks **uit** (alleen statische `AGENTS.md`-tekst) en één keer met host-hooks **aan**, en controleer daarna het bewijs op schijf in plaats van het verhaal van de agent.

1. Log gebruikersprompts woordelijk naar een door Git genegeerd promptlog in de lokale statusmap van de repo.
2. Injecteer een opstart- en post-compressiebrief van `<=6.000` tekens zodat regels contextcompressie overleven.
3. Draai een `Stop`-hook die één keer vraagt om blijvende regels vast te leggen en een alleen-lezen poortcontrole uitvoert.

Die hooks tilden het behoud en vastleggen van restricties op beide modelniveaus van **0/3 naar 3/3 ketens**.

---

### 5. Open-stdin subproces-hangs (plus twee stille CLI/MCP-races) { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

**Symptoom:** Een niet-interactieve CLI-agent aanroepen vanuit Python of een andere agent bleef eindeloos hangen met nul bytes uitvoer totdat het bovenliggende proces hem afbrak.

**Gemeten cijfers:** `opencode run ... --format json` aanroepen vanuit een subproces met een geërfde open `stdin`-pipe bleef wachten op EOF in **5 reproducties** met timeouts tussen **20s en 120s** en leverde **0 bytes** uitvoer. `< /dev/null` toevoegen (of `stdin=subprocess.DEVNULL`) liet exact hetzelfde commando in **2–3 seconden** slagen.

Twee verwante infrastructuur-races kwamen daarbij aan het licht:

- **CLI-vlag-drift:** Een wrapper bleef `-m MODEL` meegeven aan interactieve TUI's nadat een upstream 2.x-release `-m` uit het interactieve commando had verwijderd, waardoor elke worker meteen afsloot met `ShowHelp`.
- **Vaste temp-bestandsrace:** Twee MCP-serverinstanties die tegelijk startten schreven naar hetzelfde vaste `state.tmp`-pad vóór de rename naar `state.json`, met `FileNotFoundError` en een uitgevallen server tot gevolg.

**Fix:** Sluit `stdin` bij elke niet-interactieve worker-aanroep, draai rooktests tegen echte CLI-vlaggen na upgrades en gebruik unieke PID/tempfile-namen (`tempfile.NamedTemporaryFile` in de doelmap) voor atomaire renames.

---

### 6. Workers die 31/31 juist labelen maar fout optellen { #6-workers-that-label-3131-right-but-miscount-total }

**Symptoom:** Samenvattingen van batch-classificatieworkers bevatten totalen die niet klopten met de individuele rijen in exact dezelfde JSON-respons.

**Gemeten cijfers:** Een bulk-worker die 31 back-up-bestandsnamen kreeg voorgelegd, leverde **31/31 exacte classificaties in 9,0 seconden**, maar zijn eigen samenvattende `counts`-dictionary in dezelfde payload zat ernaast.

**Oorzaak:** Autoregressieve tokengeneratie is sterk in lokale patroonclassificatie, maar lopende tellingen foutloos bijhouden over 30+ items tijdens het streamen van JSON blijft foutgevoelig.

**Fix:** Splits het werk netjes: zet de worker uitsluitend in voor semantisch labelen per item (`item -> label`) en laat Python alle aantallen, percentages, sorteringen en totalen deterministisch berekenen.

---

### 7. Verouderde meters, 20% MCP-schemaballast en meldingsmoeheid { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

Drie kleinere telemetriefouten vertekenden herhaaldelijk beslissingen:

- **20% verborgen MCP-schemabelasting:** Bulk-classificatieworkers globale desktop-automatisering- en notificatie-MCP-schema's meegeven voegde ~3k tokens aan schemaballast toe per aanroep (**14,8k vs 11,9k inputtokens**, **20% verspilling**) én gaf laag-tier workers toegang tot live desktopacties. Afgebakende MCP-profielen sneden het inputverbruik met 20% terug en namen de onbedoelde schaderadius weg.
- **Oneerlijke quotameters:** Eén quotatool bleef `"unknown (not readable locally)"` printen lang nadat de desktop elke 15 minuten live rollende meters naar schijf begon te schrijven. Omgekeerd moest een provenance-logboek de tegenovergestelde grens bewaken: leid resterend quotum nooit af uit lokale tokenlogs of `"new"`-labels — als historie ontbreekt, toon dan `unknown` in plaats van een geruststellende `0%`.
- **Meldingsmoeheid door naïeve daglimieten:** Een telefoon-alertdaemon met een naïeve limiet van `12/dag` vuurde op één avond ~6 pushmeldingen af (3 testpings, 2 timerhikjes, 1 back-upmelding), waardoor de gebruiker meldingen begon te negeren. Overschakelen naar **2 normale meldingen/dag**, 180 minuten minimale tussentijd, een bundelvenster van 90 minuten, stille uren `23:00–07:00` en een `critical`-uitzondering met max 3/dag herstelde de signaalwaarde.

## Configuratie en commando's

Sluit `stdin` altijd wanneer je CLI-agents vanuit scripts of bovenliggende agents start:

```bash
opencode run "Classify the 31 filenames into JSON array [{name, kind}]" \
  --agent flash-bulk --auto --format json < /dev/null
```

Bereken aggregaten deterministisch in plaats van totalen uit een worker-payload te vertrouwen:

```python
from collections import Counter

# Worker levert enkel labels per item; Python berekent alle aantallen en totalen
rows = [{"name": "a.tar.zst", "kind": "archive"}, {"name": "b.log", "kind": "log"}]
counts = Counter(row["kind"] for row in rows)
summary = {"total": len(rows), "counts": dict(counts)}
```

Dwing de **twee-timestamps-versheidsregel** af op gecachete quotatelemetrie, zodat een tikkende lokale heartbeat nooit een dode upstream-fetch verdoezelt:

```python
from datetime import datetime, timezone

def is_quota_stale(limits_fetched_at: datetime, updated_at: datetime, resets_at: datetime, now: datetime) -> bool:
    oldest_sample = min(limits_fetched_at, updated_at)
    age_seconds = (now - oldest_sample).total_seconds()
    return age_seconds > 1800 or now >= resets_at  # >30 min of voorbij reset -> geef "STALE" / "unknown", nooit 0%
```

Gebruik unieke tijdelijke bestanden in de doelmap vóór een atomaire rename in MCP- of daemon-statusschrijvers:

```python
import json, os, tempfile
from pathlib import Path

def atomic_write_json(target: Path, payload: dict) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=target.parent, prefix=f".{target.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh)
        os.replace(tmp_name, target)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
```

## Faalmodi en eerlijke grenzen

- **Drempelwaarden hangen af van je abonnementsvorm:** De herstartgrens van `120 beurten / 6M verse input` en de richtwaarde `~600k tokens = 1% weekquotum` komen uit gemeten flat-rate codingabonnementen en liggen anders bij pay-per-token-API's of hogere cache-hitratio's. Meet je eigen token-naar-quotaverhouding vóór je drempels bijstelt.
- **Deterministische checks bewijzen het leidingwerk, niet de smaak:** `stdin` sluiten, totalen herberekenen en host-hooks toevoegen schakelen mechanische fouten uit, maar kunnen niet beoordelen of een gerefactorde module goed ontworpen is of het juiste gebruikersprobleem oplost.
- **Hook-dekking verschilt per runner:** Host-hooks (`Stop`, compressiebriefs) vragen een agentruntime die lifecycle-callbacks ondersteunt; gewone webchats vragen nog steeds handmatige sessieherstarts en geplakte handoffs.

## Verder lezen

- [De Prompt-wapenkamer](./prompt-patterns.md) — direct inzetbare promptvormen gebouwd rond deze faalmodi
- [Decisions & Heuristics (Engels)](./decisions-and-heuristics.md) — routeringsladder, harde limieten vs. schijnveiligheid en anti-patronentabel
- [Local vs. Cloud Routing (Engels)](../local-ai/local-vs-cloud-routing.md) — quotavensters, inspanningsniveaus en bulk-vs.-frontier-routering
- [Wave Orchestration (Engels)](../workflows/wave-orchestration.md) — gescheiden schrijf-worktrees en onafhankelijke artefactverificatie
- [ProjectState](../workflows/projectstate.md) — host-hooks, slice-contracten en de waarheidsrangorde `implemented -> validated -> accepted`
