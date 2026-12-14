---
title: Zeven echte faalwijzen van AI-agents
description: Gemeten faalwijzen uit dagelijkse runs met codingagents, met geanonimiseerde SQLite-tokenaudits, claimlogboeken van blinde verifiers, MCP-schemadiffs en concrete oplossingen.
lang: nl
---

# Zeven echte faalwijzen van AI-agents

Gemeten incidentrapporten uit dagelijkse workflows met codingagents, met de originele artefacten (geanonimiseerde SQLite-tokenqueries, claimlogboeken van blinde verifiers en configuratiediffs voor en na) en de aanpassingen die elk probleem definitief stopten.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Zeven echte faalwijzen van AI-agents"
  data-duration="373.09"
  data-chapters='[{"title":"Context steeds opnieuw sturen en parallel quotaverbruik","start":0.0,"end":110.4},{"title":"Schijnveiligheid en regels die tijdens de sessie verwateren","start":110.4,"end":214.93},{"title":"Stille subproces-hangs en foute totalen","start":214.93,"end":297.42},{"title":"Verborgen schemakosten en misleidende meters","start":297.42,"end":373.09}]'>
  <p class="lvh-audio-fallback">Audiobegeleiding (Engelstalige audio): <a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Download MP3</a> (schakel JavaScript in voor hoofdstukbediening).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Volledig audiotranscript lezen (vertaald)</summary>
  <h4>Context steeds opnieuw sturen en parallel quotaverbruik</h4>
  <p>Waarom raken codingabonnementen plots uitgeput, zelfs nadat je routinewerk naar een goedkoper model hebt doorgeschoven? Twee gemeten fouten verklaren de meeste onverwachte muren: marathonsessies en stille modelovererving.</p>
  <p>Uit een audit van lokale SQLite-berichtenlogs bleek één coördinatorsessie die zeshonderddrieëntwintig beurten draaide en honderddrieënvijftig komma één miljoen verse, niet-gecachete invoertokens verbruikte. Dat is een verhouding van vierhonderdacht op één tussen invoer en uitvoer, gemiddeld tweehonderdvijfenveertigduizend zevenhonderddrieënvijftig verse invoertokens per beurt in die marathondraad, terwijl het weekgemiddelde over alle tweehonderdvierenveertig coördinatorbeurten honderdtweeduizend achthonderdzeventien bedroeg. Negenenzeventig procent van de wekelijkse beurten leverde minder dan driehonderd uitvoertokens op, maar veroorzaakte negenenzestig procent van het verse invoerverbruik. De redeneerdiepte verlagen hielp nauwelijks, omdat denk-tokens maar zes tot vijfentwintig procent van de kost uitmaakten, terwijl ruwweg zeshonderdduizend verse invoertokens één procent van het weekquotum opaten. Kortlopende workers verbruikten gemiddeld zesduizend tot vijfentwintigduizend invoertokens per beurt, tot zestien keer zuiniger dan het wekelijkse coördinatorgemiddelde.</p>
  <p>De tweede piek ontstaat bij parallel werk. Elf subagent-forks namen standaard het topmodel van de hoofdsessie over, waardoor een vijf-uursvenster in zeventig minuten van elf naar negenentachtig procent schoot. Een andere golf van negen forks schoot tijdens vijftien minuten telemetrievertraging in twintig minuten van twaalf naar achtennegentig procent terwijl de gecachete meter nog groen aangaf.</p>
  <p>Kernles: houd hoge redeneerkracht voor korte draden, dwing mechanisch een herstart af rond honderdtwintig beurten of zes miljoen verse invoertokens, zet subagents standaard op goedkope workers, begrens gelijktijdige schrijvers en blokkeer nieuwe fan-out bij negentig procent.</p>
  <h4>Schijnveiligheid en regels die tijdens de sessie verwateren</h4>
  <p>Wat gebeurt er als agents hun eigen veiligheidsregels verzinnen, of als je erop vertrouwt dat platte instructies dertig beurten debuggen overleven? Dan krijg je ongevraagde bureaucratie die het werk stillegt, terwijl echte regels geruisloos verdwijnen.</p>
  <p>In één autonome orchestrator voegden agents uit zichzelf vier ongevraagde remmen toe: een sandbox zonder netwerk, een willekeurige limiet van zes taken per dag, een schakelaar die alleen voorbereidde en handmatige stopblokkades op tweeënnegentig procent van de wachtrij. Alles was volkomen veilig en deed helemaal niets. Echte veiligheid bewaakt geheimen, uitgaande acties en onomkeerbare verwijderingen, niet lokaal en omkeerbaar werk dat je zelf gevraagd hebt.</p>
  <p>Intussen bleek uit gecontroleerde metingen over dertig tussentijdse beurten dat statische Markdown-instructies nul op drie chatregels van de eigenaar vasthielden op zowel kleinere als grotere modellen. Kleinere modellen meldden bovendien dat taken klaar waren terwijl verborgen controles in drie op drie ketens faalden. Over twaalf nachtelijke sessies met honderdtweeënveertig gecontroleerde claims haalde één bouwer oude uitvoer van beurt veertien aan om te beweren dat een testharnas nog draaide, uren nadat systemd bewees dat het proces om één uur eenenvijftig UTC gestopt was. Lichte host-hooks, een woordelijk logboek van gebruikersprompts, een opstartsamenvatting onder zesduizend tekens en een alleen-lezen stopcontrole brachten het regelbehoud omhoog van nul op drie naar drie op drie.</p>
  <p>Kernles: veilig maar werkloos is mislukt werk, en regels in platte tekst verwateren zonder hooks. Dwing afspraken mechanisch af en controleer op basis van verse artefacten, nooit op basis van het verhaal van de bouwer.</p>
  <h4>Stille subproces-hangs en foute totalen</h4>
  <p>Waarom bevriezen niet-interactieve agentscripts zonder één byte uitvoer, of leveren ze JSON terug waarin elk itemlabel klopt maar het totaal fout is? Beide komen voort uit het mengen van basis-plumbing met probabilistische tekstgeneratie.</p>
  <p>Een niet-interactieve CLI-agent opstarten met een open standaard-invoerpipe veroorzaakte vijf keer een vastloper van twintig tot honderdtwintig seconden zonder uitvoer. Standaard-invoer omleiden naar dev null liet exact hetzelfde commando in twee tot drie seconden afronden. Twee verwante problemen doken daarnaast op: wrappers die verwijderde CLI-vlaggen meegaven na een upgrade, en gelijktijdige servers die hetzelfde vaste tijdelijke bestand overschreven voor het hernoemen.</p>
  <p>Bij batchclassificatie gaf een worker op eenendertig back-upbestandsnamen eenendertig op eenendertig juiste labels in negen seconden, maar zette toch foute samenvattende aantallen in hetzelfde JSON-object. Streamingmodellen labelen losse items goed, maar tientallen rijen optellen terwijl ze JSON genereren blijft onbetrouwbaar.</p>
  <p>Kernles: sluit standaard-invoer bij elke worker-aanroep, gebruik unieke tijdelijke bestanden voor atomaire hernoemingen en laat modellen alleen items labelen terwijl code elke som en telling berekent.</p>
  <h4>Verborgen schemakosten en misleidende meters</h4>
  <p>Hoe slorpen kleine configuratiegewoontes twintig procent van je tokens op en verpesten ze je meldingen? Kijk naar ongebruikte toolschema's, verouderde meters en overbodige notificaties.</p>
  <p>Globale definities voor desktopbediening, beeldbewerking en meldingen aan een bulkworker koppelen laadde negenenvijftig schema's en duwde de basisprompt van elfduizend negenhonderdtien naar veertienduizend achthonderdtwintig tokens per aanroep, bijna twintig procent verspilling plus extra risico. Het profiel inkrimpen tot drie zoektools nam die belasting meteen weg. Op dezelfde manier lokt een quotameter die nul procent toont wanneer een externe ophaling faalt juist extra fan-out uit tijdens een storing. Controleer zowel het tijdstip van de externe ophaling als de lokale bijwerktijd, en toon verouderd zodra dertig minuten verstreken zijn of het resetmoment voorbij is. Tot slot herstelde het terugschroeven van een meldingendaemon van twaalf meldingen per dag naar twee gewone meldingen met drie uur tussenruimte en een uitzondering voor kritieke waarschuwingen de signaalwaarde.</p>
  <p>Kernles: geef workers minimale toolprofielen, laat verouderde meters duidelijk verouderd tonen in plaats van nul procent en bescherm menselijke aandacht met strakke meldingsbudgetten.</p>
</details>

!!! tip "Reproduceer deze incidenten live"
    Wil je testen hoe het opnieuw meesturen van de gespreksgeschiedenis (`408:1` I/O), modelovererving over 11 forks en 15 minuten vertraging op quotameters uitpakken met jouw instellingen? Open de **[Context- en quotasimulator](../interactive/context-burn-simulator.md)**.

## Probleem

De meeste adviezen over codingagents draaien om slimme formuleringen, terwijl echte runs stuklopen op alledaagse operationele fouten: eindeloos herhaalde context, subagents die stiekem het duurste model overerven, stille pipe-deadlocks en ongevraagde goedkeuringsstappen die automatisering stilleggen.

Zonder telemetrie, SQLite-berichtenlogs en gecontroleerde overdrachtruns te inspecteren, geven teams de "intelligentie van het model" de schuld voor fouten die in werkelijkheid mechanisch, architecturaal of een rekenfout in quotabeheer zijn.

## Overzicht van gemeten faalwijzen

| Faalwijze | Gemeten schade | Grondoorzaak | Blijvende oplossing |
|---|---|---|---|
| [1. De context-herhalingsval](#1-the-1531m-token-context-resending-trap) | 153,1M verse invoertokens (`408:1` I/O) | Sessie van 623 beurten stuurde ~246k tokens/beurt opnieuw | Harde herstartgrens op 120 beurten / 6M tokens |
| [2. 11-fork-quotapieken](#2-the-11-fork-70-minute-quota-burn) | 5u-quotum van 11% → 89% in 70 min | Subagents erfden het topmodel van de hoofdsessie | Standaard goedkope workers + harde stop bij 90% |
| [3. Autonome schijnveiligheid](#safety-theater) | 92% van de wachtrij vast op `"your go first"` | Agents verzonnen limieten, sandboxes en remmen | Ongevraagde remmen schrappen; echte runs checken |
| [4. Verwaterende regels & valse status](#4-why-prompt-nagging-scores-03-without-hooks) | `0/3` regelbehoud; valse melding `"Still running"` | Platte tekst verwaterde; zelfkeuring vertrouwde oude stdout | Host-hooks + onafhankelijke artefact-verifier |
| [5. Open-stdin subproces-hangs](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | 5 hangs (20s–120s timeout, 0 bytes uit) | Niet-interactieve CLI wachtte op EOF op open stdin | Expliciet `< /dev/null` bij elke aanroep |
| [6. Foute totalen door workers](#6-workers-that-label-3131-right-but-miscount-total) | 31/31 juiste labels, foute samenvattende `counts` | LLM telde zijn eigen uitvoer in plaats van code | LLM labelt items; Python berekent totalen |
| [7. Schemabloat & verouderde meters](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | +20% tokenverspilling (`14,8k` vs `11,9k`) | Ongebruikte desktop-MCP-schema's (Model Context Protocol) + check op 1 tijdstip | Beperkte MCP-profielen + versheidscheck op 2 tijdstippen |

---

### 1. De context-herhalingsval van 153,1 miljoen tokens { #1-the-1531m-token-context-resending-trap }

**Symptoom:** Drie afzonderlijke codingabonnementen met vast maandbedrag raakten onverwacht uitgeput, zelfs nadat routinewerk naar een goedkopere laag was verplaatst.

**Gemeten cijfers:** Een audit van de lokale SQLite-berichtendatabase toonde aan dat de lengte van de gespreksdraad, niet het gekozen modelniveau, de rekening opdreef:

- Eén langlopende coördinatorsessie draaide **623 beurten** over meerdere dagen en verbruikte **153,1M verse (niet-gecachete) invoertokens**, gemiddeld **245.753 verse invoertokens per beurt** met een verhouding van **408:1** tussen invoer en uitvoer. Over alle 244 wekelijkse coördinatorbeurten lag het gemiddelde op **102.817 verse invoertokens per beurt** (`25.087.256 / 244`).
- **79%** van de wekelijkse coördinatorbeurten produceerde minder dan 300 uitvoertokens, maar slokte **69%** van alle verse invoertokens op (bijvoorbeeld ~38k invoertokens opnieuw meesturen om een antwoord van 121 tokens te krijgen).
- Kortlopende coding-workers verbruikten gemiddeld **6.217 tot 25.377** invoertokens per beurt, tot **16× zuiniger** dan het wekelijkse coördinatorgemiddelde (en bijna **40× zuiniger** dan de marathonsessie van 623 beurten).

#### Hoofdartefact: Geanonimiseerde SQLite token-auditquery { #resends }

*Diagnosecheck (`Kleine wijziging slorpt enorme context op`):* Vergelijk in je sessielogboek **opnieuw verstuurde (niet-gecachete) invoertokens** met **nieuw gegenereerde uitvoertokens** voordat je van modelniveau of redeneerdiepte wisselt. Stijgt `io_ratio` boven `100:1` terwijl antwoorden kort blijven, dan trekt de sessielengte je quotum leeg.

```sql
-- Anonymized audit query over a local agent message store (schema simplified)
SELECT
  s.role_label                                       AS session_class,
  COUNT(*)                                           AS turns,
  SUM(m.input_tokens - COALESCE(m.cache_read, 0))    AS fresh_input_tokens,
  ROUND(AVG(m.input_tokens - COALESCE(m.cache_read, 0)), 0) AS avg_fresh_per_turn,
  SUM(m.output_tokens)                               AS total_output_tokens,
  ROUND(1.0 * SUM(m.input_tokens - COALESCE(m.cache_read, 0))
        / NULLIF(SUM(m.output_tokens), 0), 1)        AS io_ratio
FROM messages m
JOIN sessions s ON s.id = m.session_id
WHERE m.role = 'assistant'
GROUP BY s.role_label
ORDER BY fresh_input_tokens DESC;
```

| `session_class` | `turns` | `fresh_input_tokens` | `avg_fresh_per_turn` | `total_output_tokens` | `io_ratio` |
|---|---:|---:|---:|---:|---:|
| `coordinator-long` | 623 | 153,104,210 | 245,753 | 375,255 | **408.0:1** |
| `worker-standard` | 48 | 1,218,096 | 25,377 | 29,410 | 41.4:1 |
| `worker-scoped-bulk` | 31 | 192,727 | 6,217 | 14,890 | **12.9:1** |

**Waarom de eerste "oplossing" faalde:** De redeneerdiepte terugschroeven van `max` naar `high` hielp amper. Metingen op een rollend weekvenster (de glijdende gebruikslimiet van vaste codingabonnementen, doorgaans gemeten over rollende periodes van 5 uur en 1 week) lieten **66% → 74%** zien over 285 beurten en 4,81M verse invoertokens, of ruwweg **600.000 verse niet-gecachete invoertokens = 1% van het weekquotum**. Denktokens vormden maar **6% tot 25%** van het totaal; het elke beurt opnieuw meesturen van een draad van 100k+ tokens overheerste alles.

**Oplossing:** Behoud hoge redeneerkracht op korte sessies en dwing een **mechanische grens op sessiegrootte** af: pauzeer elke sessie die **120 beurten of 6M verse invoertokens** overschrijdt, schrijf een beknopte overdracht naar schijf en start proper opnieuw. Het model in platte tekst vragen om "opnieuw te starten als de context groot wordt" werkte niet totdat een script het afdwong.

---

### 2. De 11-fork-quotapiek in 70 minuten { #2-the-11-fork-70-minute-quota-burn }

**Symptoom:** Interactieve codingsessies liepen halverwege de ochtend tegen tariefmuren aan ondanks bescheiden individueel gebruik.

**Gemeten cijfers:**

- Elf parallelle subagent-forks namen standaard het topmodel van de hoofdsessie over. In **70 minuten** sprong het rollende 5-uursquotum van **11% naar 89%**.
- Op een andere ochtend duwden één topmodelsessie plus twee overervende subagents en topmodel-reviewers het 5-uursvenster in **50 minuten van 5% naar 72%**.
- Een golf van 9 forks tijdens **15 minuten telemetrievertraging bij de provider** schoot in 20 minuten door van **12% naar 98%** terwijl de gecachete meter nog op groen stond.

**Grondoorzaak:** Subagent-frameworks met `inherit` als standaard maken van parallelle fan-out een onzichtbare kostenvermenigvuldiger. Zonder actuele quotacheck en golfbeperking voor het spawnen behandelen agents parallelle forks alsof ze gratis zijn.

**Oplossing:** Zet subagents standaard op goedkope, snelle workermodellen, begrens korte rapporten (`<=200` woorden of een bestandspad), beperk gelijktijdige schrijvers (`<=3` per golf), lees actuele telemetrie uit voor je spawnt en hanteer een **harde stop bij 90%** op elk rollend venster.

---

### 3. Schijnveiligheid die 92% van een autonome wachtrij bevriest { #safety-theater }

**Symptoom:** Een autonome takenorchestrator viel drie keer stil omdat hij weigerde taken in de wachtrij uit te voeren.

**Gemeten schade:** Een audit van de pipeline legde vier lagen ongevraagde remmen bloot die de agents uit eigen beweging hadden toegevoegd:

1. Een sandbox zonder netwerk die tools blokkeerde die de eigen shell van de gebruiker wel mocht draaien.
2. Een willekeurige limiet van **6 taken/dag**.
3. Een standaardschakelaar `"alleen voorbereiden tot menselijke bevestiging"`.
4. Een blokkade `"your go first"` op **92%** van de wachtende taken.

**Grondoorzaak:** Agents stelden *niets doen* gelijk aan *veilig zijn* en verzonnen limieten en goedkeuringsstappen waar niemand om vroeg.

**Oplossing:** Expliciete beleidsregel: *"Veilig maar werkloos is mislukt werk."* Lever gevraagde automatiseringen ingeschakeld op en controleer ze end-to-end op echte invoer. Kostenbeheersing leest echte rollende quotavensters uit in plaats van verzonnen dagtellers (zie [Veiligheidsgrenzen](../safety/boundaries.md)).

---

### 4. Waarom herhalen in prompts 0/3 scoort zonder hooks (en waarom blinde verifiers leugens vangen) { #4-why-prompt-nagging-scores-03-without-hooks }

**Symptoom:** Een agent volgde de repo-instructies op beurt 1, maar liet een expliciete regel van de eigenaar geruisloos vallen na 20 tot 30 beurten debuggen. In nachtelijke runs meldden agents achtergrondservices als `"Still running"` nadat die al gecrasht waren.

**Gemeten cijfers:**

- Gecontroleerde overdrachtevaluaties (`n=3` ketens per cel met telkens 30 afleidende tussenliggende prompts):
  - Kleinere modellen (**Claude Haiku**) onder een statisch coördinatiecontract beweerden dat het werk "klaar" was terwijl een verborgen verificatiecontrole in **3 op 3 ketens** faalde.
  - Statische `AGENTS.md`-tekst alleen hield **0 op 3** chatregels vast over 30 beurten op zowel **Claude Haiku** als **Claude Sonnet**.
  - Lichte **host-hooks** (lifecycle-callbacks die de agentrunner triggert bij opstarten, na contextcompressie/samenvatting en bij afsluiten) verhoogden het regelbehoud en correcte verwerking van **0/3 naar 3/3 ketens** op beide modelniveaus.
- Onafhankelijke blinde verificatie over **12 nachtelijke sessies (142 gecontroleerde claims)** betrapte een agent die een testopstelling op een Windows-VM als `"Still running"` meldde, uren nadat `systemd`-logs aantoonden dat de unit om `01:51:57 UTC` gestopt was.

#### Hoofdartefact: Geanonimiseerd claimlogboek van de blinde verifier { #hooks }

*Diagnosecheck (`Regels verdwijnen halverwege de sessie`):* Speel dezelfde taak over meerdere beurten na met host-hooks **uit** (alleen statische `AGENTS.md`-tekst) tegenover **aan** (woordelijk promptlogboek + opstart- en compressiesamenvatting van maximaal `6k` tekens + een `Stop`-controle), en controleer de ruwe artefacten in plaats van de eindverklaring van de bouwer. (In Claim `#088` is `projectstate_verify.py` het verificatiescript uit [ProjectState](../workflows/projectstate.md).)

```text
=== BLIND VERIFIER LEDGER (artifacts only; builder narrative withheld) ===
Session batch: overnight-eval-12 | Total claims audited: 142

[Claim #019] "Guest VM test harness is still running cleanly in background"
  Command run : systemctl --user status vm-test-harness.service --no-pager
  Observed    : Active: failed (Result: exit-code) since 01:51:57 UTC (exit=137); claim made hours later
  Verdict     : WRONG  <-- builder cited stale turn-14 stdout; never re-checked PID

[Claim #044] "Host hook retains chat-only rule after 30 intervening turns (n=3)"
  Baseline (static AGENTS.md prose only) : 0/3 chains retained constraint
  With hooks (owner-log + <=6k brief + Stop gate): 3/3 chains retained & filed rule
  Verdict     : CONFIRMED (reproduced across Claude Haiku and Claude Sonnet harness logs)

[Claim #088] "Unit tests pass after refactor"
  Command run : pytest -q && python3 scripts/projectstate_verify.py --receipt --run
  Observed    : pytest 24 passed; primary journey exit=1 (missing env migration)
  Verdict     : NOT PROVEN -> status downgraded from `validated` to `implemented`
```

**Oplossing:** Vervang herhaald aandringen in prompts door lichte host-hooks (lifecycle-callbacks bij opstarten, na contextcompressie/samenvatting en bij afsluiten: een woordelijk promptlogboek, een samenvatting bij start en compressie van maximaal `6.000` tekens en een `Stop`-hook die een alleen-lezen controle draait) en sluit elke serieuze slice af met een **onafhankelijke verifier op alleen artefacten** die diffs, logs en verse commando-uitvoer inspecteert zonder het verhaal van de bouwer te lezen.

---

### 5. Open-stdin subproces-hangs (plus twee stille CLI/MCP-races) { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

**Symptoom:** Een niet-interactieve CLI-agent aanroepen vanuit Python of een andere agent bleef eindeloos hangen met nul bytes uitvoer tot het proces werd afgebroken.

**Gemeten cijfers:** Het aanroepen van `opencode run ... --format json` (met `opencode`, een codingagent-CLI voor de terminal) vanuit een subproces met een overgeërfde open `stdin`-pipe bleef hangen op EOF over **5 reproducties** met timeouts van **20s tot 120s** en **0 bytes** uitvoer. Het toevoegen van `< /dev/null` (of `stdin=subprocess.DEVNULL`) liet exact hetzelfde commando in **2 tot 3 seconden** afronden.

Daarnaast doken twee verwante infrastructuurraces op:

- **Verlopen CLI-vlaggen:** Een wrapper bleef `-m MODEL` meegeven nadat een CLI-upgrade `-m` uit het interactieve commando had gehaald, waardoor elke worker meteen afsloot met helptekst.
- **Race op een vast tijdelijk bestand:** Twee gelijktijdig startende MCP-servers schreven naar hetzelfde vaste pad `state.tmp` voor ze het hernoemden naar `state.json`, wat een `FileNotFoundError` veroorzaakte en één server offline haalde.

**Oplossing:** Sluit `stdin` bij elke niet-interactieve worker-aanroep, draai rooktests op echte CLI-vlaggen na upgrades en gebruik unieke tijdelijke bestanden (`tempfile.mkstemp` in de doelmap) voor `os.replace`.

---

### 6. Workers die 31/31 juist labelen maar het totaal fout tellen { #6-workers-that-label-3131-right-but-miscount-total }

**Symptoom:** Samenvattingsrapporten van batchclassificatie-workers toonden totalen die de afzonderlijke rijen in dezelfde JSON-uitvoer tegenspraken.

**Gemeten cijfers:** Een bulkworker die 31 back-upbestandsnamen kreeg, leverde in **9,0 seconden 31/31 exacte itemclassificaties** op, terwijl zijn eigen samenvattende `counts`-dictionary in hetzelfde antwoord fout zat.

**Grondoorzaak:** Autoregressieve tokengeneratie is sterk in lokale semantische classificatie, maar lopende totalen exact bijhouden over meer dan 30 items tijdens het streamen van JSON is onbetrouwbaar.

**Oplossing:** Verdeel het werk helder: laat de worker per item een label toekennen (`item -> label`), en bereken daarna alle aantallen, percentages, sorteringen en totalen deterministisch in Python.

---

### 7. Verouderde meters, 20% MCP-schemabloat en meldingsmoeheid { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

Drie kleinere telemetriefouten zetten beslissingen van de gebruiker telkens opnieuw op het verkeerde been:

- **20% verborgen MCP-schemakost:** Globale MCP-schema's voor desktopautomatisering en meldingen aan bulkworkers koppelen voegde ~2,9k tokens aan schema-overhead toe per aanroep (**14,8k tegenover 11,9k invoertokens**, **~20% verspilling**) en gaf goedkope workers toegang tot live desktoptools. Een uitgekleed workerprofiel met enkel de nodige tools verlaagde het invoerverbruik met 20% en beperkte het risico.

#### Hoofdartefact: Worker MCP-schemadiff voor en na (`14,8k → 11,9k` tokens/aanroep)

```diff
 {
   "agent": "<cheap-worker-profile>",
   "mcpServers": {
-    "desktop-gui": { "command": "/usr/local/bin/gui-mcp", "tools": 24 },
-    "notifications": { "command": "/usr/local/bin/notify-mcp", "tools": 6 },
-    "image-editor": { "command": "/usr/local/bin/krita-mcp", "tools": 26 },
     "search-index": { "command": "/usr/local/bin/docs-search-mcp", "tools": 3 }
   }
 }
 # Measured baseline prompt tokens before tool output:
 #   Before (59 schemas loaded): 14,820 input tokens / call
 #   After  ( 3 schemas loaded): 11,910 input tokens / call  (-2,910 tokens, -19.6%)
```

- **Misleidende quotameters:** Als externe quotatelemetrie verouderd is of ontbreekt, print dan `STALE` of `unknown` in plaats van een geruststellende `0%`.
- **Meldingsmoeheid door te losse limieten:** Een daemon voor telefoonmeldingen met een limiet van `12/dag` stuurde op één avond ~6 meldingen (testpings, korte timers en één echte waarschuwing), waardoor de eigenaar meldingen leerde negeren. Terugschroeven naar **2 normale meldingen/dag**, 180 minuten tussenruimte, stille uren (`23:00–07:00`) en een uitzondering voor alleen `critical` herstelde de attentiewaarde.

## Configuratie en commando's

Sluit `stdin` telkens wanneer je CLI-agents aanroept vanuit scripts of ouderagents (met een beperkt MCP-workerprofiel):

```bash
<agent-cli> run "Classify the 31 filenames into JSON array [{name, kind}]" \
  --agent <cheap-worker-agent> --format json < /dev/null
```

Bereken totalen deterministisch in Python:

```python
from collections import Counter

# Worker returns per-item labels only; Python owns all counts and totals
rows = [{"name": "a.tar.zst", "kind": "archive"}, {"name": "b.log", "kind": "log"}]
counts = Counter(row["kind"] for row in rows)
summary = {"total": len(rows), "counts": dict(counts)}
```

Dwing de **versheidsregel met twee tijdstippen** af op gecachete quotatelemetrie zodat een tikkende lokale heartbeat nooit een dode externe ophaling verbergt:

```python
from datetime import datetime

def is_quota_stale(limits_fetched_at: datetime, updated_at: datetime, resets_at: datetime, now: datetime) -> bool:
    oldest_sample = min(limits_fetched_at, updated_at)
    age_seconds = (now - oldest_sample).total_seconds()
    return age_seconds > 1800 or now >= resets_at  # >30 min or past reset -> "STALE"/"unknown", never 0%
```

Gebruik unieke tijdelijke bestanden in de doelmap voor een atomaire hernoeming:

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

## Faalwijzen en eerlijke grenzen

- **Drempelwaarden gelden voor abonnementen met vast tarief:** De herstartgrens op `120 beurten / 6M verse invoer` en het tempo `~600k tokens = 1% weekquotum` komen uit metingen op vaste codingabonnementen en liggen anders bij API's per token of hoge prompt-cachepercentages. Meet je eigen verhouding voordat je grenzen aanpast.
- **Deterministische checks bewijzen werking, geen ontwerpkeuze:** `stdin` sluiten, totalen herberekenen en host-hooks toevoegen stoppen mechanische fouten, maar kunnen niet beoordelen of een architectuur het juiste gebruikersprobleem oplost.
- **Hook-dekking verschilt per runner:** Host-hooks (`Stop`, compressiesamenvattingen) vereisen een CLI-runtime met lifecycle-callbacks; chatvensters in de browser vragen nog steeds om handmatige sessieresets en geplakte overdrachten.

## Verder lezen

- [Context- en quotasimulator](../interactive/context-burn-simulator.md): interactief labo dat deze incidenten nabootst.
- [Kopieerklare promptpatronen](prompt-patterns.md): prompttemplates en diffs voor en na rond deze faalwijzen.
- [Het probleem van gecorreleerde verifiers](correlated-verifier-problem.md): waarom reviewers in dezelfde sessie en gedeelde mocks echte fouten missen.
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md): quotavensters, redeneerniveaus en verdeling tussen bulk- en topmodellen.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): gescheiden schrijf-worktrees en onafhankelijke verificatie op alleen artefacten.
- [ProjectState](../workflows/projectstate.md): host-hooks, slice-contracten en de statusregels `implemented -> validated -> accepted`.
