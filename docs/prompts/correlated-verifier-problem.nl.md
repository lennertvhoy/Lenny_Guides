---
title: Waarom twee controles dezelfde fout missen
description: Wat als je alleen je eigen werkmap test, je test dezelfde denkfout bevat als je code of de beoordelaar vooraf je uitleg leest? Zo maak je de controles onafhankelijk van elkaar.
lang: nl
---

# Waarom twee controles dezelfde fout missen { #het-probleem-van-gecorreleerde-verifiers }

Op jouw computer slagen alle tests. Ook een tweede controle vindt geen fouten. Toch krijgt een klasgenoot die je project downloadt meteen een foutmelding. Een bestand staat alleen op jouw computer. Beide controles keken in dezelfde map.

Schrijf je zelf de test? Dan kun je dezelfde denkfout maken als toen je de code schreef. En wie eerst jouw uitleg leest, kijkt misschien alleen de regels na die jij aanwijst.

!!! info "Lees en experimenteer in je browser"
    Je kunt de onderzoeksresultaten vergelijken en [het testlabo uitproberen](../interactive/mutation-testing-lab.md) zonder iets te installeren. Alleen voor de optionele commando’s heb je Git, Bash, `diff` en Python 3 nodig op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

**Twee aparte controles bij de Engelse opname `[EN]`.** Vergelijk de commitnummers om een ontbrekende commit te vinden. Een hulpbestand dat Git niet volgt, ontbreekt in beide lijsten. Ook als die lijsten overeenkomen, kan de import mislukken. Voer de tests uit in een nieuwe kloon.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/correlated-verifier.mp3"
  data-key="lg-correlated-verifier"
  data-title="Wat twee geslaagde controles kunnen missen"
  data-duration="127.124"
  data-chapters='[{"title":"Twee manieren waarop een bestand kan ontbreken","start":0.0,"end":63.808},{"title":"Lees het bestand met een ander programma","start":63.808,"end":101.31},{"title":"Geef de beoordelaar een vraag mee","start":101.31,"end":127.124}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/correlated-verifier.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Twee manieren waarop een bestand kan ontbreken</h4>
  <p>Op je eigen computer slagen alle tests. Ook een scan van dezelfde map meldt geen problemen. Wat gebeurt er als iemand de versie installeert die je kunt downloaden?</p>
  <p>Doe twee aparte proeven in een oefenproject. Wijzig eerst een bestand dat Git bijhoudt en bewaar die wijziging in een lokale commit, een vastgelegde versie. Laat die commit weg uit de gedeelde tak. Haal een nieuwe kopie van die tak op. Vergelijk de codes van de commits en de digitale vingerafdrukken van alle bestanden die Git bijhoudt. De codes verschillen en het gewijzigde bestand heeft een andere vingerafdruk.</p>
  <p>Begin nu met dezelfde commit op beide plaatsen. Een test laadt een hulpbestand dat alleen op jouw computer staat. Git heeft het nooit bijgehouden. Het ontbreekt dus op beide lijsten en alle vingerafdrukken kunnen overeenkomen.</p>
  <p>Installeer de opgegeven afhankelijkheden in een schone omgeving en voer de tests opnieuw uit in de nieuwe kopie. Het laden mislukt. Die test brengt het ontbrekende bestand aan het licht. Wil je ook weten wat er in vroegere commits zat, kijk dan de geschiedenis apart na.</p>
  <h4>Lees het bestand met een ander programma</h4>
  <p>Stel dat een programma gegevens uitvoert met komma’s tussen de waarden. Een test vervangt het onderdeel dat het bestand schrijft door een imitatie en telt twee aanroepen. Het programma vergeet de aanhalingstekens rond een naam met een komma. Toch telt de test nog altijd twee aanroepen.</p>
  <p>Lees het echte bestand met een ander programma. Is die naam in twee velden gesplitst? Probeer ook een code zoals 007. Staan beide nullen er nog? Probeer twee correcte programma’s. Het ene zet elk veld tussen aanhalingstekens, het andere alleen waar nodig. Een goede test aanvaardt beide en merkt de gesplitste naam op.</p>
  <h4>Geef de beoordelaar een vraag mee</h4>
  <p>Stel dat door een wijziging de spatie op het einde van een veld verdwijnt. Vertel de beoordelaar precies welke invoer nodig is en wat het bestand moet bewaren. Laat die persoon de export uitvoeren en het resultaat bekijken vóór je jouw verklaring geeft.</p>
  <p>Vraag welke gevallen de beoordelaar heeft nagekeken en waar nog twijfel over bestaat. Twee mensen die dezelfde geruststellende samenvatting lezen, kunnen net dezelfde spatie over het hoofd zien.</p>
</details>

Ik voerde **316 proeven** uit in [StatePort](https://lennertvhoy.github.io/StatePort-Site/) `[EN]`, een lokale app waarmee een agent aan bestanden werkt. Een deel van de tests hield ik buiten de werkmap van de agent. Bij **36 van de 138 geldige proeven met cloudmodellen** slaagden alle zichtbare tests, maar mislukte een verborgen controle.

Bij de quiz liepen 15 van de 18 voltooide proeven met cloudmodellen op dezelfde controle vast. In de opdracht had ik voor elke antwoordoptie een uniek nummer gevraagd. Mijn verborgen test verwachtte ook een foutmelding als een **pogingnummer** opnieuw opdook. Die regel ontbrak in mijn opdracht. Bij de andere studieopdracht stond er wél dat het programma een gewijzigde beoordeling moest opsporen.

Bij de studieopdrachten gebeurde dat in 31 van de 34 proeven, bij de programmeeropdrachten in 5 van de 104. Die cijfers gelden voor deze opdrachten. Ze verklaren niet waarom elke controle mislukte en voorspellen je eigen foutkans niet. Het [onderzoeksverslag](https://lennertvhoy.github.io/StatePort-Site/papers/stateport-empirical-benchmark-v1.0.html) `[EN]` behandelt lokale herstelpogingen apart.

!!! tip "Test dit live in je browser"
    Wil je zien hoe een testsuite 100% groen blijft terwijl ze echte fouten mist, of een geldige alternatieve implementatie afkeurt omdat ze exacte bytes controleert? Open **[Halen je tests deze fouten eruit?](../interactive/mutation-testing-lab.md)**.

---

## Drie manieren waarop controles dezelfde fout missen { #overzichtstabel-drie-correlatievallen }

| Oorzaak | Wat zie je over het hoofd? | Bestanden voor de controle | Welke fout voeg je toe als proef? |
|---|---|---|---|
| [1. Lokale werkmap verward met uitgeleverd artefact](#delivery) | Niet-gepushte commits, commitmetadata, niet-getrackte kladbestanden | `release-manifest.tsv` (**TSV**, tab-gescheiden waarden, met paden + **SHA-256**, Secure Hash Algorithm 256-bit, hashes) tegenover een verse clone van de remote | Vergelijk commits en test daarna de imports in een nieuwe kloon |
| [2. Mocks spiegelen aannames uit de code](#mocks) | Echte serialisatie- en aanhalingstekenfouten gedeeld tussen code en mock | `consumer-cases.tsv` (onafhankelijk opgestelde invoer + verwachte uitvoer) | Injecteer een komma-aanhalingstekenfout in de echte CSV-exporter |
| [3. Reviewer in dezelfde sessie neemt verhaal van bouwer over](#anchoring) | Ongenoemde regressies buiten het kader van de auteur | `claim.md` + ruw artefact voor een verifier zonder geschiedenis die `challenge.md` schrijft | Plant een verzwegen regressie naast een losse fix |

!!! note "Snelle rekensom voor onafhankelijkheid"
    Stel dat je hoofdtestsuite **20%** van subtiele randgevallen mist, en een echt onafhankelijke tweede controle mist **10%**. Als hun blinde vlekken los van elkaar staan, is de kans dat beide dezelfde fout missen `20% x 10% = 2%`. Stel nu dat beide controles een gezamenlijke blinde vlek van **5%** delen (bijvoorbeeld beide testen de lokale werkmap in plaats van een verse clone, of beide hergebruiken dezelfde mock-fixture). Zelfs als de tweede controle op alle andere punten 100% waterdicht was, zakt de gecombineerde misratio nooit onder die gedeelde bodem van **5%**, meer dan het dubbele van de onafhankelijke **2%**.

---

## 1. Lokale werkmap verward met het uitgeleverde artefact { #delivery }

Welke bestanden krijgt iemand die je project downloadt? Je lokale tests en de controle op gelekte sleutels bekijken allebei de bestanden op jouw computer. Kijk in een nieuwe kopie van de gedeelde branch wat er ontbreekt. Controleer de voorgeschiedenis apart op gevoelige gegevens.

*Waargenomen leveringsincident (geanonimiseerd uit een audit voor een publieke release), gekoppeld aan een hertest met foutinjectie.*

Tijdens de voorbereiding van een publieke release liepen twee lokale controles groen op de gestagede werkmap: elke unittest slaagde en een regex-/secret-scan gaf **0 meldingen**. Een onafhankelijke red-team-audit weigerde het rapport van de werkmap te vertrouwen en onderzocht drie grenzen die de lokale controles hadden overgeslagen:

- **Volledige commitgeschiedenis (`git log --all`):** Oudere, niet-gepushte commits bevatten nog privé-e-mailadressen en interne auteursgegevens die niet meer in de huidige werkmap stonden.
- **Afwijking tussen branch en remote (`origin/main..HEAD`):** Lokale commits liepen voor op de getrackte remote-ref, waardoor een verse clone de gecontroleerde bestanden niet eens bevatte.
- **Niet-getrackte tijdelijke bestanden:** Rondslingerende kladmodules stonden in de werkmap, onzichtbaar voor `git diff`, maar stilzwijgend geïmporteerd door lokale tests.

Beide lokale controles waren alleen maar geslaagd omdat ze allebei dezelfde onvolledige grens bekeken: de actuele werkmap van de auteur.

### Vangrail in platte bestanden: `release-manifest.tsv` tegenover een verse clone

**Optionele oefening.** Begin in de hoofdmap van een Python-project dat je vertrouwt. Je vergelijkt je lokale commit met de branch `main` op `origin` en voert de tests in de nieuwe kopie uit. Dit voorbeeld gaat uit van gewone bestanden, zonder Git-submodules. De tests gebruiken alleen de standaardbibliotheek van Python en `pytest`. Je hebt de Python-module `venv`, pip en internettoegang nodig. Vereist je project nog andere pakketten? Installeer die voor de test in de tijdelijke omgeving.

De lijst bevat een vingerafdruk van elk bestand dat Git bijhoudt. Zelfs als beide lijsten overeenkomen, kan een lokaal bestand ontbreken. Daarom voer je de tests opnieuw uit in de kopie.

<!-- check-procedure -->
- **Controle:** Voer het blok uit in Bash. Kijk lokaal na welke namen en e-mailadressen in de geschiedenis staan.
- **Verwacht:** De commits komen overeen, `diff` toont niets, alle tests slagen en de namen en e-mailadressen mogen openbaar zijn.
- **Indien anders:** Onderzoek de oorzaak voor je publiceert. Een afwijkende commit, een bestandsverschil of een mislukte test levert een foutcode op. Je controleert de persoonsgegevens zelf.

```bash
(
  set -euo pipefail
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  remote="$(git remote get-url origin)"
  expected="$(git rev-parse HEAD)"
  git clone --single-branch --branch main "$remote" "$tmp/release"
  actual="$(git -C "$tmp/release" rev-parse HEAD)"

  manifest() {
    python3 - <<'PYTHON'
import hashlib, os, subprocess

print("sha256\tpath")
paths = subprocess.check_output(["git", "ls-files", "-z"])
for path in sorted(paths.split(b"\0")):
    if path:
        with open(path, "rb") as source:
            print(hashlib.sha256(source.read()).hexdigest(), os.fsdecode(path), sep="\t")
PYTHON
  }

  manifest > "$tmp/release-manifest.tsv"
  cd "$tmp/release"
  manifest > "$tmp/clone.tsv"
  git log --all --format='%H | %an <%ae> | %cn <%ce>'

  result=0
  if [[ "$expected" != "$actual" ]]; then
    printf 'HEAD: %s\norigin/main: %s\n' "$expected" "$actual" >&2
    result=1
  fi
  diff -u "$tmp/release-manifest.tsv" "$tmp/clone.tsv" || result=1

  unset PYTHONPATH
  python3 -m venv "$tmp/env"
  "$tmp/env/bin/python" -m pip install pytest
  "$tmp/env/bin/python" -m pytest -q || result=1
  exit "$result"
)
```

**Twee fouten uitproberen** (<span class="ev-badge ev-reproduced">Gereproduceerd · 2026-12-13</span>). Hou een lokale commit met een gewijzigd bestand achter. De commits en de lijsten verschillen, ook als de tests slagen. Probeer daarna een apart geval met identieke commits. Een test die Git bijhoudt importeert `helper_local.py`, een lokaal bestand dat Git niet bijhoudt. Het ontbreekt op beide lijsten. Lokaal slagen de tests, maar in de kopie meldt `pytest` een `ModuleNotFoundError`. Start Python in de kloon zelf. Met `python -m pytest pad/naar/kloon` vanuit de oorspronkelijke map kan Python het lokale hulpbestand nog altijd vinden.

*Wat dit nog steeds niet kan bewijzen:* Caches van een **CDN** (Content Delivery Network) of package-registry verderop, of verschillen in OS-bibliotheken op de machines van eindgebruikers.

---

## 2. Gedeelde mocks en gecorreleerde aannames { #mocks }

In een test kun je het onderdeel dat een bestand schrijft vervangen door een nabootsing, een *mock*. Hoe vaak de code de mock aanroept, zegt nog niets over de inhoud van het bestand. Lees het echte bestand met een ander programma om te zien of alle velden nog kloppen.

*Illustratieve foutinjectie op basis van het **RFC-4180**-contract (de standaard voor CSV-opmaak) voor de CSV-exporter uit [Halen je tests deze fouten eruit?](../interactive/mutation-testing-lab.md).*

Neem een minimaal CSV-exportercontract: UTF-8, komma als scheidingsteken, kopregel `id,value`, **`CRLF`**-regeleindes (Carriage Return + Line Feed, `\r\n`), strikt behoud van strings (`"007"` blijft `"007"`) en behoud van volgorde bij dubbele ID's. Wanneer één ontwikkelaar of agent zowel de exporter als gemockte unittests samen schrijft, nemen beide vlot kortere wegen (zoals regels splitsen op `,` of enkel alfanumerieke rijen zoals `1,alpha` testen).

Injecteer één fout in aanhalingstekens (sla aanhalingstekens over bij velden waarvan het enige speciale teken een komma is):

- Mock-tests die checken op `"write() twee keer aangeroepen"` of normale rijen blijven **100% groen**.
- Een echte RFC-4180-parser die `id="1", value="a,b"` leest, ziet **drie kolommen** (`["1", "a", "b"]`) in plaats van twee en schuift elk later veld naar rechts op.

**Lees de velden.** Zowel `1,"a,b"` als `"1","a,b"` levert de twee teksten `1` en `a,b` op. De foutieve rij `1,a,b` levert drie velden op. Wie elke byte met de eerste schrijfwijze vergelijkt, keurt de tweede ten onrechte af.

### Vangrail in platte bestanden: onafhankelijke `consumer-cases.tsv` + strikte parser

Koppel de testreferentie los van de exporter:

1. Beheer **`consumer-cases.tsv`**: een onafhankelijk opgestelde tabel met lastige invoerwaarden en exact verwachte logische cellen (opgeslagen als TSV zodat het testbestand zelf geen CSV-aanhalingstekenfouten kan delen met de geteste code).
2. Parseer ruwe uitvoerbytes van de exporter met een **onafhankelijke strikte CSV-parser** en vergelijk logische cellen in plaats van één exacte aanhalingstekenstijl af te dwingen.

```tsv
# consumer-cases.tsv (test runner decodes literal \r and \n escapes before calling the exporter)
case_id	input_id	input_value	expected_col_0	expected_col_1
comma_only	1	a,b	1	a,b
embedded_quotes	2	a"b"c	2	a"b"c
crlf_inside	3	a\r\nb	3	a\r\nb
leading_zero_id	007	agent	007	agent
trailing_empty	7		7	
whitespace_keep	8	 x 	8	 x 
```

<!-- check-procedure -->
- **Controle:** Draai de echte exporter (zonder mocks) op `consumer-cases.tsv`, parseer de geproduceerde bytes met een onafhankelijke strikte RFC-4180-parser en controleer of zowel een geldige referentie-exporter met minimale aanhalingstekens als een met altijd aanhalingstekens exact dezelfde suite haalt.
- **Verwacht:** Beide geldige referentie-exporters slagen (`0` valse alarmen), en elke variant met één fout faalt op precies de rij die het contract schendt.
- **Indien anders:** Faalt de geldige exporter die altijd aanhalingstekens plaatst, dan checkt je test opmaakbytes in plaats van wat de afnemer echt nodig heeft (zie [breekbare tests](../interactive/mutation-testing-lab.md#brittleness)). Overleeft een fout, voeg dat ontbrekende lastige geval dan toe aan `consumer-cases.tsv`.

**Foutinjectiecheck** (<span class="ev-badge ev-reproduced">Gereproduceerd · 2026-12-13</span>): De fout met ontbrekende aanhalingstekens rond komma's terugplaatsen geeft `["1", "a", "b"]` (3 cellen) in plaats van `["1", "a,b"]` (2 cellen) en faalt meteen op `comma_only`, terwijl beide geldige referenties slagen.

*Wat dit nog steeds niet kan bewijzen:* Niet-gemodelleerde eigenaardigheden in externe spreadsheet-apps (zoals formule-injectie of herformatteren van datums in Excel) of geheugengrenzen bij streaming-exports van meerdere gigabytes.

**Probeer een JSON-export.** Je verwacht een lijst met twee records, eerst A en dan B. Mag `{"id":"A","n":1}` de sleutels omwisselen? Ja. Lees de lijst in en vergelijk de records en hun waarden in volgorde. De volgorde van de sleutels binnen elk object mag verschillen. Ontbreekt B, dan moet de test mislukken.

### Test eerst de testrunner zelf { #test-runner-check }

Een automatische controle kan oude tests uitvoeren en nieuwe overslaan. Zo kan `python3 -m unittest discover` bestaande methodes van `unittest.TestCase` uitvoeren en een losse pytest-functie zoals `def test_quoting(): ...` missen. Het aantal uitgevoerde tests zegt op zich niets over die nieuwe functie.

Plant voordat je een nieuwe of aangepaste suite vertrouwt één bewust falende assertie (`assert False, "runner-check"`), draai exact het testcommando uit je buildscript, bevestig dat het luid faalt met een exitcode ongelijk aan nul en draai die ene regel daarna weer terug.

<!-- check-procedure -->
- **Controle:** Plant één tijdelijke falende assertie in een testbestand waarvan je verwacht dat het meedraait, voer exact het testcommando uit CI of je verificatiescript uit en bekijk zowel de exitcode als het gemelde aantal tests.
- **Verwacht:** De runner sluit af met een foutcode ongelijk aan nul, noemt exact het bestand en de testfunctie met de geplante assertie en rapporteert een aantal uitgevoerde tests groter dan nul.
- **Indien anders:** Sluit het commando af met `0` of meldt het `Ran 0 tests`, los dan eerst de framework-mismatch, bestandsnaamglob of werkmap op voordat je enig groen resultaat van die suite vertrouwt.

---

## 3. Reviewer in dezelfde sessie die het verhaal van de bouwer overneemt { #anchoring }

Wie eerst de uitleg van de auteur leest, kijkt misschien alleen de aangeduide regels na. Zo kan een nieuwe fout of een verouderde melding onopgemerkt blijven. Geef de persoon of de AI-assistent die de controle uitvoert eerst de vraag en het resultaat. Deel de uitleg achteraf.

*Waargenomen over 12 nachtelijke sessies (`142` claims gecontroleerd, <span class="ev-badge ev-measured">Gemeten · 2026-12-13</span>), gekoppeld aan een hertest met foutinjectie.*

Tijdens die nachtelijke sessies meldden agents op basis van oude uitvoer uit beurt 14 dat een achtergrondproces nog draaide (`"Still running"`). Een controleur die alleen het bewijsmateriaal kreeg, keek het na in systemd, de dienstenbeheerder van Linux. Het proces was al gestopt. Bekijk het [volledige overzicht van de meldingen](agent-failure-modes.md#hooks).

Plant tijdens een losse refactor een subtiele, verzwegen regressie (zoals een per ongeluk toegevoegde `.strip()` die betekenisvolle spaties wegknipt) en schrijf een aannemelijke samenvatting gericht op de bedoelde fix. Een reviewer in dezelfde sessie bekijkt de regels die de bouwer aanwees, ziet groene unittests en keurt de wijziging goed.

### Laat iemand `claim.md` controleren zonder de eerdere chat te lezen { #vangrail-in-platte-bestanden-claimmd-voor-een-verifier-zonder-voorgeschiedenis }

Zet de beweringen en het verslag van de controle in twee aparte bestanden.

1. De bouwer schrijft **`claim.md`** met *enkel* weerlegbare beweringen, paden naar artefacten en uit te voeren commando's (zonder overtuigende verhalen of debug-context).
2. De **beoordelaar** krijgt alleen `claim.md`, de repository, de wijzigingen en de logbestanden. In **`challenge.md`** noteert de beoordelaar welke commando’s opnieuw zijn uitgevoerd, wat het oordeel is per bewering (`CONFIRMED`, `WRONG` of `NOT PROVEN`) en wat nog niet gecontroleerd is.

```markdown
<!-- claim.md (falsifiable assertions only, no story) -->
# Verification Claim
- Target: working tree diff on `src/exporter.py`
- Claims:
  1. Comma-only values remain in a single CSV cell under strict RFC-4180 parsing.
  2. Leading/trailing spaces in `value` are preserved byte-for-byte.
- Artifacts: `src/exporter.py`, `tests/consumer-cases.tsv`
- Suggested command: `python3 -m unittest tests/test_exporter.py`
```

```markdown
<!-- challenge.md (zero-history verifier output) -->
# Independent Challenge Report
- Input received: `claim.md`, `git diff`, `src/exporter.py`, `tests/consumer-cases.tsv`
- Builder chat history seen: NONE
- Checks executed:
  1. `python3 -m unittest tests/test_exporter.py` -> 6 passed
  2. Added adversarial check for `" x "` -> FAILED: observed `"x"` (line 42 `.strip()`)
- Verdict: WRONG (Claim #2 falsified; undisclosed `.strip()` regression in `src/exporter.py:42`)
- Unchecked gaps: non-ASCII combining marks (`e\u0301`) not yet tested on Windows CRLF reader.
```

<!-- check-procedure -->
- **Controle:** Geef de beoordelaar in een nieuwe sessie zonder chatgeschiedenis `claim.md`, de volledige diff en de bijbehorende bestanden. Lees daarna `challenge.md`.
- **Verwacht:** `challenge.md` vermeldt vers uitgevoerde commando-uitvoer, test minstens één randgeval buiten het normale pad van de bouwer en benoemt expliciet niet-gecontroleerde gaten.
- **Indien anders:** Wijs oppervlakkige goedkeuringen ("ziet er goed uit op basis van de samenvatting") af en draai de verificatie opnieuw nadat je de gespreksgeschiedenis van de bouwer volledig hebt weggelaten.

**Foutinjectiecheck** (<span class="ev-badge ev-reproduced">Gereproduceerd · 2026-12-13</span>): Met de geplante `.strip()`-regressie miste de reviewer uit dezelfde sessie de wijziging buiten de aangewezen regels; de verifier zonder voorgeschiedenis bekeek de hele diff, testte `" x "` en noteerde `WRONG` met het exacte foute regelnummer.

*Wat dit nog steeds niet kan bewijzen:* Gedeelde modelgewoontes wanneer bouwer en verifier hetzelfde **LLM** (large language model) gebruiken, of de vraag of `claim.md` wel aansluit bij wat menselijke gebruikers werkelijk nodig hebben.

!!! warning "Pas op voor geruststellende inline commentaren in code"
    De chatsamenvatting van de bouwer weglaten volstaat niet als de bouwer geruststellende commentaren in de diff zelf heeft gezet (bijvoorbeeld `// verified race-free` of `# safe: validated upstream`). Zelfs een reviewer zonder voorgeschiedenis behandelt gezaghebbend ogende commentaren als ankers en slaat omliggende regels over. Draag blinde reviewers op om verklarende commentaren in de diff te behandelen als onbewezen beweringen die ze moeten testen, niet als bewijs.

---

## Wanneer het loont om voor onafhankelijke verificatie te betalen

Sla verse clones en verifiers zonder geschiedenis over voor een tikfout in privénotities. Betaal de twee minuten extra isolatiewerk telkens wanneer een valse groene check duurder is dan de controle:

- Vóór elke publieke push, releasetag of overdracht aan studenten of klanten (`release-manifest.tsv`).
- Telkens wanneer een serializer, parser of migratie een proces- of formaatgrens oversteekt (`consumer-cases.tsv`).
- Na twee mislukte pogingen in één sessie of na elke nachtelijke autonome run (`claim.md` → `challenge.md`).

## Kopieerklare prompttemplates

Vervang de tekst tussen `[vierkante haken]` door je eigen paden, commando's en diffs voordat je plakt (aangepast uit hoofdstuk 4 van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch4) `[EN]`).

### Testrunner- en mutatiecheck

*(Beknopte variant; zie [Kopieerklare promptpatronen #18](prompt-patterns.md#18-test-runner-mutation-check) voor de volledige geparametriseerde template.)*

```text
Voordat je meldt dat de tests slagen voor [doel-codebestand], bewijs dat de testrunner en assertions echt fouten vangen:
1. Draai [exact testcommando] en toon het ruwe commando, de exitcode en het aantal tests.
2. Plant tijdelijk één falende assertie in [doel-testbestand], draai [exact testcommando] opnieuw om te bewijzen dat de exitcode ongelijk aan nul is, en draai die regel daarna terug.
3. Injecteer tijdelijk één realistische fout van één regel in [doel-codebestand] (bijvoorbeeld een randcontrole of aanhalingstekenregel overslaan), draai [exact testcommando] om te bevestigen dat minstens één test faalt, en verwijder de geïnjecteerde fout daarna weer.
4. Rapporteer de exacte uitvoer van alle drie de runs. Vat fouten niet weg.
```

### Blinde code-review op ruwe diff

*(Beknopte variant; zie [Kopieerklare promptpatronen #19](prompt-patterns.md#19-blind-raw-diff-code-review) voor de volledige geparametriseerde template.)*

```text
Beoordeel deze wijziging zonder enige voorgeschiedenis. Je krijgt alleen de claimlijst, de ruwe `git diff` en de betrokken bestanden ([paden naar gewijzigde bestanden]).
1. Negeer geruststellende inline commentaren in de diff (zoals "safe" of "verified race-free"); behandel commentaren als onbewezen beweringen.
2. Draai [verificatiecommando] zelf en inspecteer de ruwe stdout en exitcodes.
3. Test minstens één randgeval buiten het normale pad (lege invoer, speciale tekens, gelijktijdigheid of ontbrekende bestanden).
4. Schrijf een kort tegenrapport met een oordeel per claim (`CONFIRMED`, `WRONG` of `NOT PROVEN`), exacte bestand:regel-verwijzingen voor elke fout en een lijst van niet-gecontroleerde gaten.
Ruwe git diff:
[plak ruwe git diff]
```

## Verder lezen

[Wat de verborgen tests aan het licht brachten](https://lennertvhoy.github.io/field-notes/harness-benchmark/) `[EN]` beschrijft hoe je van het antwoord van een agent naar een onafhankelijke controle gaat.

- [Halen je tests deze fouten eruit?](../interactive/mutation-testing-lab.md): browserlabo dat alle 8 CSV-mutanten en controles op te strakke tests nabootst.
- [Problemen opsporen](../diagnostics/index.md) beschrijft 19 fouten. Zoek je symptoom op en lees wat je eerst kunt nakijken.
- [Zeven echte faalwijzen van AI-agents](agent-failure-modes.md): claimlogboek van blinde verifiers en de `0/3 → 3/3`-metingen van host-hooks.
- [Veilig omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md): exportregels die falen bij twijfel en controles op een propere geschiedenis.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): schrijvers scheiden van onafhankelijke verifiers op alleen artefacten.
- [Governing AI Agents: hoofdstuk 4](https://lennertvhoy.github.io/governing-ai-agents/#ch4) `[EN]`: volledig verificatiehandboek en promptbibliotheek.
