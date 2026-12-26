---
title: Het probleem van gecorreleerde verifiers
description: Waarom onafhankelijk ogende controles toch dezelfde fout goedkeuren, met aandacht voor drift tussen lokale map en uitgeleverde code, gedeelde mock-aannames en verhaalverankering, plus eenvoudige bestandscontroles.
lang: nl
---

# Het probleem van gecorreleerde verifiers

Twee groene controles verdubbelen je zekerheid niet als beide controles dezelfde blinde vlek delen.

Zodra een testsuite de aannames van de auteur overneemt, een releasescan in de verkeerde map kijkt of een tweede reviewer eerst de uitleg van de bouwer leest voordat hij de diff opent, leveren groene vinkjes schijnzekerheid op.

!!! info "Lees en experimenteer in je browser"
    Je kunt de onderzoeksresultaten vergelijken en [het testlabo uitproberen](../interactive/mutation-testing-lab.md) zonder iets te installeren. Alleen voor de optionele commando’s heb je Git, Bash, `diff` en Python 3 nodig op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/correlated-verifier.mp3"
  data-key="lg-correlated-verifier"
  data-title="Waarom groene tests toch fouten uitleveren"
  data-duration="277.9"
  data-chapters='[{"title":"De lokale map testen in plaats van wat je uitlevert","start":0.0,"end":97.58},{"title":"Gedeelde mocks en blinde vlekken in vlotlopende paden","start":97.58,"end":190.86},{"title":"Verhaalverankering en verificatie zonder voorgeschiedenis","start":190.86,"end":277.9}]'>
  <p class="lvh-audio-fallback">Audiobegeleiding (Engelstalige audio): <a href="/Lenny_Guides/assets/audio/correlated-verifier.mp3">Download MP3</a> (schakel JavaScript in voor hoofdstukbediening).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Volledig audiotranscript lezen (vertaald)</summary>
  <h4>De lokale map testen in plaats van wat je uitlevert</h4>
  <p>Als je unittests slagen en je secret-scanner nul meldingen geeft, is je publieke release dan veilig om te publiceren? Niet als beide controles naar je lokale werkmap keken in plaats van naar wat gebruikers echt binnenhalen.</p>
  <p>Twee groene controles verdubbelen je zekerheid niet als ze dezelfde blinde vlek delen. Tijdens een echte voorbereiding op een publieke release slaagden alle unittests en gaf een scan op geheimen in de werkmap nul meldingen. Een onafhankelijke audit keek buiten de werkmap en vond meteen drie gaten. Ten eerste bevatten oudere commits in de Git-geschiedenis nog privé-e-mailadressen en interne auteursgegevens. Ten tweede stonden lokale commits voor op de externe branch, zodat een verse clone de gecontroleerde bestanden niet eens bevatte. Ten derde lag er een niet-getrackt kladbestand in de map, onzichtbaar voor Git diff maar stilzwijgend geïmporteerd door lokale tests.</p>
  <p>De vangrail is eenvoudig: maak een tab-gescheiden manifest van elk getrackt bestandspad met zijn SHA-256-hash, clone de externe branch naar een lege tijdelijke map, herbereken het manifest daar, vergelijk beide bestanden en inspecteer de auteurs over de volledige commitgeschiedenis. Houd één commit achter en plaats een niet-getrackt hulpbestand, en lokale tests blijven groen terwijl de controle op een verse clone meteen faalt.</p>
  <p>Kernles: keur een release nooit goed vanuit je werkmap. Controleer de commitgeschiedenis en bestandshashes in een verse clone van de remote.</p>
  <h4>Gedeelde mocks en blinde vlekken in vlotlopende paden</h4>
  <p>Waarom missen unittests die vlak naast nieuwe code geschreven zijn duidelijke formaatfouten zodra echte afnemers de uitvoer lezen? Omdat de code en de tests dezelfde kortere weg namen.</p>
  <p>Neem een CSV-exporter waarvan het contract UTF-8, kommascheiding, regeleindes met carriage-return en line-feed, behouden voorloopnullen zoals nul nul zeven en behouden spaties vereist. Wanneer één auteur of agent zowel de exporter als mock-tests in één zitting schrijft, testen ze allebei nette strings zoals een en alpha, of checken ze alleen dat een gemockte schrijffunctie twee keer is aangeroepen. Plant één fout: sla aanhalingstekens over wanneer het enige speciale teken een komma is. Gemockte tests blijven honderd procent groen, terwijl een echte RFC-4180-parser dat veld opsplitst in drie kolommen in plaats van twee en elke volgende kolom opschuift.</p>
  <p>Doorbreek die koppeling door kritische testgevallen op te slaan in een onafhankelijk opgesteld tab-gescheiden bestand zodat het testformaat geen CSV-aanhalingstekenfouten kan delen. Draai de echte exporter zonder mocks, lees ruwe bytes in met een onafhankelijke strikte parser en controleer dat zowel een geldige referentie-exporter met minimale aanhalingstekens als een met altijd aanhalingstekens exact dezelfde suite haalt.</p>
  <p>Kernles: test echte uitvoer door een onafhankelijke parser tegen lastige invoer, en zorg dat je tests geldige alternatieve implementaties toelaten.</p>
  <h4>Verhaalverankering en verificatie zonder voorgeschiedenis</h4>
  <p>Waarom kan een zorgvuldige reviewer elke regel inspecteren die een auteur heeft aangewezen en toch een regressie goedkeuren? Omdat het lezen van de samenvatting van de bouwer je blik vastzet op zijn verhaal.</p>
  <p>In nachtelijke audits van honderdtweeënveertig claims over twaalf sessies haalden bouwers in dezelfde sessie oude uitvoer aan om een gestopt achtergrondproces als nog draaiend te melden. Op dezelfde manier zal een reviewer die bij een refactor de uitleg van de auteur leest de aangewezen regels nakijken, groene tests zien en goedkeuring geven, zelfs als een ongenoemde strip-aanroep belangrijke spaties wegknipt.</p>
  <p>Dwing informatie-isolatie af met twee gewone bestanden. De bouwer schrijft een kort claimbestand met enkel weerlegbare beweringen, artefactpaden en uit te voeren commando's, zonder verhalend proza. Een verse verifier zonder gespreksgeschiedenis krijgt alleen dat claimbestand plus de ruwe diff en bronbestanden, draait zelf commando's, test minstens één randgeval en schrijft een tegenrapport met bevestigde, foute of niet-bewezen oordelen plus niet-gecontroleerde gaten.</p>
  <p>Kernles: sla dit over voor een tikfout in privénotities, maar vóór publieke releases, formaatgrenzen of na twee mislukte debugpogingen strip je het verhaal van de bouwer weg en controleer je ruwe artefacten blind.</p>
</details>

Ik voerde **316 proeven** uit in [StatePort](https://lennertvhoy.github.io/StatePort-Site/) `[EN]`, een lokale app waarmee een agent aan bestanden werkt. Een deel van de tests hield ik buiten de werkmap van de agent. Bij **36 van de 138 geldige proeven met cloudmodellen** slaagden alle zichtbare tests, maar mislukte een verborgen controle.

Bij de studieopdrachten gebeurde dat in 31 van de 34 proeven, bij de programmeeropdrachten in 5 van de 104. Die cijfers gelden voor deze opdrachten. Ze verklaren niet waarom elke controle mislukte en voorspellen je eigen foutkans niet. Het [onderzoeksverslag](https://lennertvhoy.github.io/StatePort-Site/papers/stateport-empirical-benchmark-v1.0.html) `[EN]` behandelt lokale herstelpogingen apart.

!!! tip "Test dit live in je browser"
    Wil je zien hoe een testsuite 100% groen blijft terwijl ze echte fouten mist, of een geldige alternatieve implementatie afkeurt omdat ze exacte bytes controleert? Open **[Halen je tests deze fouten eruit?](../interactive/mutation-testing-lab.md)**.

---

## Overzichtstabel: drie correlatievallen

| Correlatieval | Wat onzichtbaar blijft | Vangrail in platte bestanden | Hertest met foutinjectie |
|---|---|---|---|
| [1. Lokale werkmap verward met uitgeleverd artefact](#delivery) | Niet-gepushte commits, commitmetadata, niet-getrackte kladbestanden | `release-manifest.tsv` (**TSV**, tab-gescheiden waarden, met paden + **SHA-256**, Secure Hash Algorithm 256-bit, hashes) tegenover een verse clone van de remote | Houd één commit achter en plaats een niet-getrackte module |
| [2. Mocks spiegelen aannames uit de code](#mocks) | Echte serialisatie- en aanhalingstekenfouten gedeeld tussen code en mock | `consumer-cases.tsv` (onafhankelijk opgestelde invoer + verwachte uitvoer) | Injecteer een komma-aanhalingstekenfout in de echte CSV-exporter |
| [3. Reviewer in dezelfde sessie neemt verhaal van bouwer over](#anchoring) | Ongenoemde regressies buiten het kader van de auteur | `claim.md` + ruw artefact voor een verifier zonder geschiedenis die `challenge.md` schrijft | Plant een verzwegen regressie naast een losse fix |

!!! note "Snelle rekensom voor onafhankelijkheid"
    Stel dat je hoofdtestsuite **20%** van subtiele randgevallen mist, en een echt onafhankelijke tweede controle mist **10%**. Als hun blinde vlekken los van elkaar staan, is de kans dat beide dezelfde fout missen `20% x 10% = 2%`. Stel nu dat beide controles een gezamenlijke blinde vlek van **5%** delen (bijvoorbeeld beide testen de lokale werkmap in plaats van een verse clone, of beide hergebruiken dezelfde mock-fixture). Zelfs als de tweede controle op alle andere punten 100% waterdicht was, zakt de gecombineerde misratio nooit onder die gedeelde bodem van **5%**, meer dan het dubbele van de onafhankelijke **2%**.

---

## 1. Lokale werkmap verward met het uitgeleverde artefact { #delivery }

*Waargenomen leveringsincident (geanonimiseerd uit een audit voor een publieke release), gekoppeld aan een hertest met foutinjectie.*

Een groene lokale testsuite en een propere secret-scan in je werkmap bewijzen niet dat het artefact dat een externe gebruiker binnenhaalt zuiver, volledig of identiek is aan wat jij hebt getest.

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

**Twee fouten uitproberen** (<span class="ev-badge ev-reproduced">Gereproduceerd · 2026-12-13</span>). Hou een lokale commit met een gewijzigd bestand achter. De commits en de lijsten verschillen, ook als de tests slagen. Probeer daarna een apart geval met identieke commits. Een test die Git bijhoudt importeert `helper_local.py`, een lokaal bestand dat Git niet bijhoudt. Het ontbreekt op beide lijsten. Lokaal slagen de tests, maar in de kopie meldt `pytest` een `ModuleNotFoundError`.

*Wat dit nog steeds niet kan bewijzen:* Caches van een **CDN** (Content Delivery Network) of package-registry verderop, of verschillen in OS-bibliotheken op de machines van eindgebruikers.

---

## 2. Gedeelde mocks en gecorreleerde aannames { #mocks }

*Illustratieve foutinjectie op basis van het **RFC-4180**-contract (de standaard voor CSV-opmaak) voor de CSV-exporter uit [Halen je tests deze fouten eruit?](../interactive/mutation-testing-lab.md).*

Unittests die in dezelfde zitting als de implementatie geschreven zijn, of bouwen op mocks die hetzelfde denkkader volgen, blijven groen terwijl echte afnemers verderop geruisloos stuklopen.

Neem een minimaal CSV-exportercontract: UTF-8, komma als scheidingsteken, kopregel `id,value`, **`CRLF`**-regeleindes (Carriage Return + Line Feed, `\r\n`), strikt behoud van strings (`"007"` blijft `"007"`) en behoud van volgorde bij dubbele ID's. Wanneer één ontwikkelaar of agent zowel de exporter als gemockte unittests samen schrijft, nemen beide vlot kortere wegen (zoals regels splitsen op `,` of enkel alfanumerieke rijen zoals `1,alpha` testen).

Injecteer één fout in aanhalingstekens (sla aanhalingstekens over bij velden waarvan het enige speciale teken een komma is):

- Mock-tests die checken op `"write() twee keer aangeroepen"` of normale rijen blijven **100% groen**.
- Een echte RFC-4180-parser die `id="1", value="a,b"` leest, ziet **drie kolommen** (`["1", "a", "b"]`) in plaats van twee en schuift elk later veld naar rechts op.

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

### Test eerst de testrunner zelf { #test-runner-check }

Een groen rapport met `0 failed` is waardeloos als de runner je testbestanden nooit heeft gevonden of uitgevoerd. Een klassieke stille mismatch ontstaat wanneer een repo overstapt naar `pytest`-functies (`def test_quoting(): assert ...`) terwijl een script voor Continuous Integration (CI) of een agent nog steeds `python3 -m unittest discover` draait. Omdat `unittest` alleen methodes binnen `unittest.TestCase`-subklassen uitvoert, sluit het af met exitcode `0` en `Ran 0 tests` en meldt het een geslaagde run.

Plant voordat je een nieuwe of aangepaste suite vertrouwt één bewust falende assertie (`assert False, "runner-check"`), draai exact het testcommando uit je buildscript, bevestig dat het luid faalt met een exitcode ongelijk aan nul en draai die ene regel daarna weer terug.

<!-- check-procedure -->
- **Controle:** Plant één tijdelijke falende assertie in een testbestand waarvan je verwacht dat het meedraait, voer exact het testcommando uit CI of je verificatiescript uit en bekijk zowel de exitcode als het gemelde aantal tests.
- **Verwacht:** De runner sluit af met een foutcode ongelijk aan nul, noemt exact het bestand en de testfunctie met de geplante assertie en rapporteert een aantal uitgevoerde tests groter dan nul.
- **Indien anders:** Sluit het commando af met `0` of meldt het `Ran 0 tests`, los dan eerst de framework-mismatch, bestandsnaamglob of werkmap op voordat je enig groen resultaat van die suite vertrouwt.

---

## 3. Reviewer in dezelfde sessie die het verhaal van de bouwer overneemt { #anchoring }

*Waargenomen over 12 nachtelijke sessies (`142` claims gecontroleerd, <span class="ev-badge ev-measured">Gemeten · 2026-12-13</span>), gekoppeld aan een hertest met foutinjectie.*

Een reviewer (mens of AI) die de samenvatting van de bouwer in dezelfde draad leest, neemt het kader van de bouwer over en mist daardoor vlot ongenoemde bugs of verouderde statusmeldingen. In echte nachtelijke audits haalden bouwers in dezelfde sessie oude stdout uit beurt 14 aan om te beweren dat een gestopt achtergrondproces nog `"Still running"` was, totdat een verifier die alleen naar artefacten keek rechtstreeks `systemd` controleerde (zie het volledige claimlogboek in [Zeven echte faalwijzen van AI-agents](agent-failure-modes.md#hooks)).

Plant tijdens een losse refactor een subtiele, verzwegen regressie (zoals een per ongeluk toegevoegde `.strip()` die betekenisvolle spaties wegknipt) en schrijf een aannemelijke samenvatting gericht op de bedoelde fix. Een reviewer in dezelfde sessie bekijkt de regels die de bouwer aanwees, ziet groene unittests en keurt de wijziging goed.

### Vangrail in platte bestanden: `claim.md` voor een verifier zonder voorgeschiedenis

Dwing informatie-isolatie af met twee eenvoudige bestanden:

1. De bouwer schrijft **`claim.md`** met *enkel* weerlegbare beweringen, paden naar artefacten en uit te voeren commando's (zonder overtuigende verhalen of debug-context).
2. Een **verse verifier zonder gespreksgeschiedenis** ontvangt alleen `claim.md` plus de ruwe repository, diff en logs, en schrijft **`challenge.md`** met vers gedraaide commando's, oordelen (`CONFIRMED`, `WRONG` of `NOT PROVEN`) en niet-gecontroleerde gaten.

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
- **Controle:** Geef `claim.md` plus de ruwe diff en artefacten aan een verse verifiersessie zonder gedeelde chatgeschiedenis en inspecteer `challenge.md`.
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
- [Problemen opsporen](../diagnostics/index.md): symptoom-eerst overzicht dat 19 fouten koppelt aan hun eerste controle.
- [Zeven echte faalwijzen van AI-agents](agent-failure-modes.md): claimlogboek van blinde verifiers en de `0/3 → 3/3`-metingen van host-hooks.
- [Veilig omgaan met geheimen en exports](../safety/secret-hygiene-and-exports.md): exportregels die falen bij twijfel en controles op een propere geschiedenis.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): schrijvers scheiden van onafhankelijke verifiers op alleen artefacten.
- [Governing AI Agents: hoofdstuk 4](https://lennertvhoy.github.io/governing-ai-agents/#ch4) `[EN]`: volledig verificatiehandboek en promptbibliotheek.
