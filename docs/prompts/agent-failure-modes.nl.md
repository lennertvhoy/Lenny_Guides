---
title: Zeven fouten die AI-agents maken
description: Hoe herken en herstel je fouten van een AI-assistent die programmeert? Zeven voorbeelden met geanonimiseerde gegevens over tokengebruik, onafhankelijke controles en wijzigingen in de beschrijving van hulpmiddelen.
lang: nl
---

# Zeven fouten die AI-agents maken { #zeven-echte-faalwijzen-van-ai-agents }

Hoe kan het totaal kloppen als geen enkel subtotaal klopt? Een AI-assistent kan elk item juist indelen en zich toch vergissen bij het tellen. Controleer de labels aan de hand van de originele gegevens en tel daarna zelf per groep.

**Tel de facturen van één week na.** Maandag zijn er twee betaalde facturen en één openstaande. Vrijdag komt er een betaalde bij. Een overzicht met twee betaalde en twee openstaande komt ook aan vier. Groepeer de gecontroleerde rijen per status en je krijgt **drie betaalde en één openstaande**. Behoud de labels, controleer op ontbrekende of dubbele nummers en laat een script de rijen per groep tellen.

Een AI-agent gaf alle 31 bestanden het juiste label en maakte daarna een telfout. Ik behield de labels en liet Python de aantallen berekenen. Deze zeven fouten kon ik reconstrueren aan de hand van zoekopdrachten, logboeken en configuratiewijzigingen.

**Let bij de Engelse opname `[EN]` op het stille proces.** Een geplande taak toont niets. Voer hetzelfde commando twee keer uit en wijzig alleen de standaardinvoer. Lukt het met gesloten invoer, maar blijft het hangen bij een open kanaal zonder gegevens? Dan wacht het proces mogelijk op het einde van de invoer. [Vergelijk de vijf proeven](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races).

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/agent-failure-modes.mp3"
  data-key="lg-agent-failure-modes"
  data-title="Zeven controles als een assistent de mist ingaat"
  data-duration="152.29"
  data-chapters='[{"title":"Een programma dat niets laat horen","start":0.0,"end":55.288},{"title":"Juiste labels, verkeerde totalen","start":55.288,"end":76.182},{"title":"Waar ging het quotum naartoe?","start":76.182,"end":105.644},{"title":"Controleer de regels en de metingen","start":105.644,"end":152.29}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/agent-failure-modes.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Een programma dat niets laat horen</h4>
  <p>Een commando werkt in je terminal. Start je het vanuit een ander programma, dan verschijnt er niets. Wat is er veranderd?</p>
  <p>Vergelijk de standaardinvoer, het kanaal waarlangs het commando gegevens leest. Bij de automatische uitvoering bleef een invoerkanaal open. Ook als er niets binnenkomt, kan het programma nog op tekst wachten.</p>
  <p>Probeer hetzelfde commando met dezelfde bestanden en instellingen. Heeft het geen invoer nodig, geef het dan een leeg kanaal dat meteen sluit. In vijf proeven met het open kanaal verstreek de tijdslimiet zonder één byte uitvoer. Met gesloten invoer was het commando na twee tot drie seconden klaar. Dat wijst erop dat het programma op invoer wachtte. Heeft een taak wel gegevens nodig, stuur ze dan eerst allemaal door en sluit daarna het kanaal.</p>
  <p>Stopt het programma meteen, kijk dan of de geïnstalleerde versie de opgegeven opties nog aanvaardt. Mislukken twee taken alleen als ze tegelijk lopen, ga dan na of ze hetzelfde tijdelijke bestand proberen te schrijven.</p>
  <h4>Juiste labels, verkeerde totalen</h4>
  <p>Een assistent gaf 31 bestandsnamen het juiste label. De aantallen in het overzicht klopten niet. Geef elk item een uniek nummer en controleer of elk nummer precies één keer voorkomt. Laat een programma daarna de labels tellen. Of de labels zelf kloppen, moet je nog altijd nagaan.</p>
  <h4>Waar ging het quotum naartoe?</h4>
  <p>Twee andere problemen kunnen op een verbruiksmeter hetzelfde lijken. Bij een lang gesprek kan er veel meer invoer zijn dan het korte antwoord doet vermoeden. Het kan ook dat verschillende assistenten tegelijk hetzelfde dure model gebruiken.</p>
  <p>Vergelijk voor één aanvraag de nieuwe invoer met de uitvoer. Ga daarna na welke assistenten tegelijk werkten en welk model ze elk gebruikten. De cijfers van deze voorvallen staan in het artikel. Je eigen abonnement kan het verbruik anders berekenen.</p>
  <h4>Controleer de regels en de metingen</h4>
  <p>Er blijven drie controles over. Zoek eerst uit welke regel een goedgekeurde taak tegenhoudt als het werk stilligt. Heeft iemand om die beperking gevraagd? Behoud de afgesproken grenzen voor toegang en publicatie.</p>
  <p>Ga ten tweede zelf het resultaat na als een assistent zegt dat hij een regel gevolgd heeft. Om te weten of een taak nog loopt, moet je het proces nu controleren. Het logboek van gisteren vertelt alleen wat er gisteren gebeurde.</p>
  <p>Controleer tot slot de meter. Wanneer leverde de aanbieder voor het laatst een meting? Wanneer is de weergave voor het laatst vernieuwd? Mislukt de update, dan is het verbruik onbekend. Toon dat duidelijk. Kijk ook welke beschrijvingen van hulpmiddelen telkens meegaan. Zelfs ongebruikte hulpmiddelen kunnen de invoer groter maken.</p>
</details>

!!! tip "Probeer een simulatie"
    De [simulator](../interactive/context-burn-simulator.md) toont het effect van herhaalde invoer, parallelle taken en vertraagde metingen. Wijzig je een instelling, dan krijg je een schatting. De cijfers hieronder komen uit de oorspronkelijke sessies.

## Probleem

Een stil proces vraagt een andere controle dan een foute telling. Bedenk eerst welke waarneming je vermoeden kan weerleggen. De drempels hieronder horen bij de toenmalige abonnementen en hulpmiddelen.

## Overzicht van gemeten faalwijzen

| Wat liep er fout? | Wat zag ik? | Wat kijk je na? | Eerste stap |
|---|---|---|---|
| [1. Steeds hetzelfde gesprek](#1-the-1531m-token-context-resending-trap) | 408 ingevoerde teksteenheden per eenheid antwoord | Hoeveel oude tekst stuur je telkens mee? | Herhaal de taak met een korte notitie |
| [2. Elf assistenten tegelijk](#2-the-11-fork-70-minute-quota-burn) | Verbruik van 11% naar minstens 89% in ongeveer 70 minuten | Gebruiken ze allemaal hetzelfde model? | Kijk eerst na hoeveel tegoed er nog is |
| [3. Wachten op toestemming](#safety-theater) | Bij 70 van de 76 taken die klaarstonden, stond ook ‘eerst vragen’ | Welke taken waren goedgekeurd? | Volg één goedgekeurde taak in het logboek |
| [4. Vergeten afspraken](#4-why-prompt-nagging-scores-03-without-hooks) | De nieuwe regel verdween in alle drie de proeven | Staat de afspraak nog in het resultaat? | Herhaal een korte taak met een geschreven herinnering |
| [5. Een opdracht blijft hangen](#5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races) | Vijf keer geen antwoord | Wacht het programma op invoer? | Sluit de invoer als die overbodig is |
| [6. Foute totalen](#6-workers-that-label-3131-right-but-miscount-total) | 31 juiste labels, verkeerde aantallen | Is elke rij één keer geteld? | Tel per label met een script |
| [7. Ongebruikte hulpmiddelen](#7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue) | 19,6% minder invoer na het weglaten van overbodige beschrijvingen | Wat stuur je telkens mee? | Geef elke assistent de hulpmiddelen die hij nodig heeft |

---

### 1. Waarom een kort antwoord zoveel tegoed kostte { #1-the-1531m-token-context-resending-trap }

Ook een kort antwoord kan veel van je tegoed kosten als de agent telkens het hele gesprek meestuurt. Kijk hoeveel tekst hij opnieuw naar het model stuurt. Het logboek drukt die hoeveelheid uit in kleine stukjes tekst, de tokens.

Ook nadat ik eenvoudige taken aan een goedkoper model had gegeven, raakte het tegoed van drie abonnementen op. In september 2026 bekeek ik de bewaarde gesprekken opnieuw. Hoeveel tekst stuurde ik mee voor elk kort antwoord? Tekst die de dienst uit zijn tijdelijke geheugen haalde, telde ik niet mee.

- Eén gesprek liep over verschillende dagen. Voor **623 antwoorden** stuurde ik **153,1 miljoen** nieuwe tokens mee, gemiddeld **245.753 per antwoord**. Voor elke token in het antwoord had ik er 408 verstuurd.
- In een aparte telling in de loop van de week kwam de assistent die het werk verdeelde aan 244 antwoorden. Per antwoord ontving hij gemiddeld **102.817** nieuwe tokens (25.087.256 gedeeld door 244). Antwoorden van minder dan 300 tokens maakten 79% van de antwoorden uit en vergden 69% van de invoer. Eén antwoord van 121 tokens vergde ongeveer 38.000 tokens invoer.
- In korte gesprekken over één taak lag het gemiddelde tussen **6.217 en 25.377** nieuwe tokens per antwoord. Het laagste gemiddelde was ongeveer een zestiende van het weekgemiddelde en een veertigste van dat van het langste gesprek.

#### Vergelijk de invoer voor twee korte antwoorden { #resends }

Vraag in een nieuw gesprek om dezelfde wijziging. Geef een korte beschrijving van de taak. Vergelijk de hoeveelheid invoer als je programma die toont. Voer op beide versies dezelfde controle uit. De kortere uitleg helpt als het resultaat nog altijd klopt.

Heb je een logboek? Deel het aantal nieuwe tokens in de invoer door het aantal tokens in het antwoord. Boven `100:1` keek ik na hoeveel oude tekst ik opnieuw meestuurde. Een groot nieuw bestand kan de verhouding ook opdrijven. In deze lokale databank (SQLite) telt `input_tokens` ook hergebruikte tekst mee. Laat de aftrekking weg als je logboek die tekst al buiten beschouwing laat.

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

Minder rekenwerk vragen (`high` in plaats van `max`) veranderde weinig. Na 285 antwoorden en 4,81 miljoen nieuwe tokens invoer stond de weekmeter op 74% in plaats van 66%. Dat komt voor die periode neer op ongeveer **600.000 tokens per procentpunt**. De berekeningen van het model namen 6% tot 25% van het verbruik in beslag. Soms ging er telkens voor meer dan 100.000 tokens aan gespreksgeschiedenis mee.

Voor korte taken behield ik de hogere instelling. Bij lange gesprekken liet ik het programma pauzeren na 120 antwoorden of 6 miljoen nieuwe tokens invoer, zodra een van beide grenzen bereikt was. Ik noteerde kort waar ik stond en begon een nieuw gesprek. Een geschreven herinnering werd al eens overgeslagen. Die grenzen koos ik voor het werk en de abonnementen die ik toen had.

---

### 2. Hoe elf assistenten hetzelfde tegoed gebruikten { #2-the-11-fork-70-minute-quota-burn }

Op een ochtend had ik zelf nog maar weinig gevraagd en toch kon ik al geen nieuwe vraag meer stellen. Ik keek ook na hoeveel assistenten tegelijk van hetzelfde tegoed gebruikmaakten. De metingen hieronder komen uit verschillende sessies.

- In november 2026 gebruikten elf assistenten automatisch hetzelfde dure model als de assistent die het werk verdeelde. In ongeveer 70 minuten steeg het verbruik van **11% naar minstens 89%** van het tegoed voor vijf uur.
- Op een andere ochtend gebruikten de hoofdassistent, twee helpers en de beoordelaars dat model. Het verbruik steeg van 5% naar 72% in 50 minuten.
- Met negen helpers steeg het verbruik van 12% naar 98% in 20 minuten. De meter liep een kwartier achter.

Voor ik werk verdeelde, keek ik voortaan wanneer het verbruik voor het laatst gemeten was. Voor korte taken koos ik een goedkoper model. Ik vroeg om hoogstens 200 woorden of de naam van het bestand en liet maximaal drie assistenten tegelijk wijzigingen aanbrengen. Zodra een van mijn tegoeden voor 90% opgebruikt was, deelde ik geen nieuwe taken meer uit. Als de meter achterloopt, kan je een forse stijging nog altijd missen.

---

### 3. Waarom blijft een taak in de wachtrij staan? { #safety-theater }

In november 2026 viel het programma dat mijn taken verdeelde drie keer stil. Vier instellingen konden een taak tegenhouden. Eén blokkeerde de netwerktoegang. Een tweede liet zes taken per dag toe. Een derde liet het programma alleen voorbereidend werk doen. Een vierde vroeg eerst toestemming.

Bij **70 van de 76 taken met het label ‘klaar’ stond ook ‘eerst vragen’.** Voor hoeveel van die 70 had ik al toestemming gegeven? Dat kan je uit die ene momentopname niet afleiden. Sommige taken hadden echt toestemming nodig. Om te achterhalen wat ik goedkeurde en wat er uiteindelijk gebeurde, heb je de goedkeuringen en de geschiedenis van elke taak nodig.

Kies een taak waarvan je zeker weet dat ze goedgekeurd was. Zoek de goedkeuring op en volg het taaknummer in het logboek. Stopt het spoor vóór de start? Ga na welke regel de taak tegenhield en wie die regel heeft gevraagd. Behoud de [afspraken over toegang en publicatie](../safety/boundaries.md). Kijk na hoeveel tegoed er nog is voor je een daglimiet als oorzaak aanwijst.

---

### 4. Heeft de assistent de afspraak gevolgd? { #4-why-prompt-nagging-scores-03-without-hooks }

Na twintig tot dertig vragen over een fout vergat een assistent een afspraak die hij in het begin wel volgde. Een andere keer meldde hij dat een test nog liep. Volgens het logboek was die al uren geleden gestopt. Hoe controleer je dat?

#### Blijft de afspraak gelden in een lang gesprek? { #hooks }

Vraag de assistent om **elke taak met TODO te beginnen**. Geef twee taken op, ‘Krijt meebrengen’ en ‘Kaartjes afdrukken’. Bespreek even iets anders. Vraag dan ‘Voeg de taak toe om een bordenwisser mee te brengen.’ Herhaal de afspraak niet.

Je verwacht iets als `TODO Bordenwisser meebrengen`. De formulering mag verschillen. Ontbreekt `TODO`, dan is de afspraak niet gevolgd, ook al zegt de assistent van wel. Kijk ook na of de eerste twee taken er nog staan.

Verdwijnt de afspraak? Schrijf ze samen met de taken in een korte notitie. Begin een nieuw gesprek met die notitie en probeer het opnieuw. Zo kan je in elk chatprogramma de draad weer opnemen.

**Wat ik gemeten heb.** Ik liet er dertig andere vragen tussen komen. Een bestand in het project (`AGENTS.md`) bevatte algemene instructies. De nieuwe afspraak stond alleen in het gesprek. Zowel Claude Haiku als Claude Sonnet hield zich in **0 van de 3** proeven aan die afspraak. Haiku meldde drie keer dat het werk klaar was, terwijl een aparte controle een fout aantoonde.

Sommige programmeerhulpmiddelen kunnen op vaste momenten zelf iets doen. Zo’n automatische actie heet een *hook*. Bij mij bewaarde het programma de afspraak, las het bij de start en na elke samenvatting een notitie van maximaal 6.000 tekens en controleerde het op het einde het resultaat zonder iets te wijzigen. Beide modellen volgden de afspraak en legden ze vast in **3 van de 3** proeven. Probeer het ook met je eigen taak. Drie proeven zeggen weinig over andere situaties.

**Loopt de test nog?** Controleer het proces op dit moment. Ik keek 142 uitspraken uit 12 nachtelijke sessies na. De dienst voor een Windows-test was om 01:51:57 UTC (wereldtijd) gestopt. Uren later haalde de assistent nog een oud bericht aan als bewijs dat de dienst draaide.

??? note "Bekijk drie controles uit het geanonimiseerde logboek [EN]"

    De nummers verwijzen naar de controles. Bij 019 zie je wat de dienst zelf meldt. Nummer 044 toont de proef met dertig vragen. Bij 088 slaagden 24 kleine tests, maar de hoofdtaak mislukte. Het laatste commando hoort bij [ProjectState, een verzameling projectbestanden en controles](../workflows/projectstate.md).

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

Laat je het werk door iemand anders nakijken? Geef die persoon de opdracht, het resultaat en wat nodig is om de controle te herhalen. Laat de beoordelaar zelf een besluit trekken voor die het verslag van de assistent leest.

---

### 5. Waarom een opdracht kan blijven hangen { #5-open-stdin-subprocess-hangs-plus-two-silent-climcp-races }

Toen een ander programma het commando `opencode run ... --format json` startte, verscheen er niets. Het wachtte op het signaal dat er geen invoer meer zou komen. In vijf proeven met een tijdslimiet van 20 tot 120 seconden kreeg ik telkens nul bytes uitvoer. Zodra ik de ongebruikte invoer afsloot met `< /dev/null` in de terminal of `stdin=subprocess.DEVNULL` in Python, was het commando na twee tot drie seconden klaar.

Kijk hoe het programma stopt. Twee andere fouten kon ik zo van elkaar onderscheiden.

- **De helptekst verschijnt en het programma sluit af.** Na een update aanvaardde het interactieve commando de optie `-m MODEL` niet meer. Het script gaf ze nog altijd mee. Kijk in de helptekst van de geïnstalleerde versie.
- **Twee programma’s lopen elkaar in de weg.** Twee diensten probeerden tegelijk `state.tmp` te hernoemen naar `state.json`. Eén kreeg de foutmelding `FileNotFoundError`. Geef elk proces een apart tijdelijk bestand in de doelmap (`tempfile.mkstemp` in Python). Vervang daarna het doelbestand met `os.replace`. Zo verdwijnt het tijdelijke bestand niet voortijdig. Moeten beide wijzigingen bewaard blijven, spreek dan ook af wie wanneer schrijft.

Verwacht het commando gegevens van een ander programma? Stuur die eerst door en sluit daarna de invoer af.

---

### 6. Juiste labels, verkeerde aantallen { #6-workers-that-label-3131-right-but-miscount-total }

Een assistent deelde 31 bestandsnamen van reservekopieën in 9 seconden in. Elk bestand kreeg het juiste label. Toch klopten de aantallen in het veld `counts` van hetzelfde antwoord niet.

Geef elk bestand een eigen nummer. Kijk na of elk nummer precies één keer voorkomt. Laat dan een programma de rijen per label tellen. Of de labels kloppen, moet je nog altijd zelf beoordelen. Uit één proef met 31 bestanden kan je geen grens afleiden voor het aantal bestanden dat je tegelijk kan verwerken.

---

### 7. Welke hulpmiddelen stuur je telkens mee? { #7-stale-gauges-20-mcp-schema-bloat-and-alert-fatigue }

Een assistent moest alleen documenten opzoeken. Toch ontving hij ook uitleg over hulpmiddelen om de computer te bedienen, meldingen te versturen en afbeeldingen te bewerken. Via het Model Context Protocol (MCP) krijgt een assistent te horen welke hulpmiddelen hij kan gebruiken en welke invoer ze verwachten. Zelfs als hij ze nooit gebruikt, nemen de beschrijvingen plaats in.

Ik behield de drie zoekfuncties en liet de overige 56 hulpmiddelen weg. De invoer daalde van 14.820 naar 11.910 tokens per vraag. De besparing was 2.910 gedeeld door 14.820, of **19,6%**. De assistent had ook geen toegang meer tot functies die hij voor de taak niet nodig had.

Een minteken duidt hier een dienst aan die ik weggelaten heb.

#### De hulpmiddelen voor en na de wijziging { #hoofdartefact-worker-mcp-schemadiff-voor-en-na-148k-119k-tokensaanroep }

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

**Hoe oud is de meting?** Vergelijk het tijdstip waarop de leverancier voor het laatst een waarde doorgaf met het tijdstip waarop je scherm vernieuwd werd. Je kan op een pas vernieuwd scherm een oude meting zien. Ontbreekt een recente meting, zet er dan ‘onbekend’. Nul betekent dat je nul gemeten hebt.

**Welke melding verdient je aandacht?** Op één avond kreeg ik een zestal meldingen. Daarvan was er één nuttig. Met een grens van twaalf per dag ging die nog altijd verloren tussen testberichten en herinneringen. Ik probeerde het met twee gewone meldingen per dag en minstens drie uur ertussen. Van 23 tot 7 uur liet ik alleen dringende meldingen door.

## Configuratie en commando's

Test de invoer lokaal in Bash met Python 3. Het eerste commando toont `0`. Het tweede toont `3` omdat er drie bytes binnenkomen.

```bash
python3 -c 'import sys; print(len(sys.stdin.buffer.read()))' < /dev/null
printf abc | python3 -c 'import sys; print(len(sys.stdin.buffer.read()))'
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

- [Wijzig de instellingen van de quotasimulator](../interactive/context-burn-simulator.md).
- [Kopieerklare promptpatronen](prompt-patterns.md): prompttemplates en diffs voor en na rond deze faalwijzen.
- [Het probleem van gecorreleerde verifiers](correlated-verifier-problem.md): waarom reviewers in dezelfde sessie en gedeelde mocks echte fouten missen.
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md): quotavensters, redeneerniveaus en verdeling tussen bulk- en topmodellen.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): gescheiden schrijf-worktrees en onafhankelijke verificatie op alleen artefacten.
- [ProjectState](../workflows/projectstate.md): host-hooks, slice-contracten en de statusregels `implemented -> validated -> accepted`.
