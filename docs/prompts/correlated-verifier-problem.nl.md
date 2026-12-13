---
title: Het gecorreleerde-verificatieprobleem
description: Veldpostmortem over waarom ogenschijnlijk onafhankelijke controles toch samen het foute antwoord geven — van lokale git-historiek en gedeelde mocks tot tunnelvisie, met platte-bestandsvangnetten.
lang: nl
translation_key: correlated-verifier-problem
---

# Het gecorreleerde-verificatieprobleem

Twee groene vinkjes verdubbelen je zekerheid niet wanneer beide controles precies dezelfde blinde vlek delen.

Zodra een testsuite de aannames van de bouwer spiegelt, een release-scan enkel de werkmap leest of een tweede reviewer eerst het verhaal van de fixer leest vóór hij de diff opent, heb je geen onafhankelijke verificatie — je hebt **gecorreleerde verificatie**. Beide controles vallen uit op exact dezelfde randgevallen en geven samen groen licht met valse zekerheid.

Dit postmortem vertrekt vanuit een echt, geanonimiseerd opleveringsincident en werkt drie afzonderlijke correlatievalkuilen uit volgens één vast bewijsschema: **Claim → Bewijs → Tegenvoorbeeld → Ingreep → Hertest → Resterende onzekerheid**. Waargenomen incidenten en illustratieve foutinjecties staan expliciet apart gelabeld, en elke claim draagt zijn eigen ISO-gedateerde bewijsbadge in plaats van schijnzekerheid te lenen van één paginalabel.

!!! tip "Test dit live in je browser"
    Wil je zelf ervaren hoe een testsuite 100% groen kleurt terwijl ze echte defecten doorlaat — of een geldige alternatieve implementatie afkeurt omdat ze letterlijke bytes eist? Open **[Zouden je tests dit vangen? (Engels)](../interactive/mutation-testing-lab.md)** en draai je eigen assertions tegen 8 geïnjecteerde CSV-mutanten.

---

## Hoe je de bewijsbadges op deze pagina leest

Badges hangen aan individuele claims, zodat één gemeten run nooit ongeteste vuistregels op dezelfde pagina als bewezen verkoopt:

- `Measured · YYYY-MM-DD` — ondersteund door een vastgelegde methode en ruwe aantallen uit echte runs.
- `Reproduced · YYYY-MM-DD` — geverifieerd via een expliciete heruitvoering of deterministische foutinjectie.
- `Heuristic · YYYY-MM-DD` — praktische ingenieursregel met expliciet geldigheidsbereik.

---

## Overzicht: drie correlatievalkuilen en hun platte-bestandsvangnet

| Correlatievalkuil | Wat onzichtbaar blijft | Platte-bestandsvangnet | Hertest met foutinjectie |
|---|---|---|---|
| [1. Lokale historiek verward met opgeleverd artefact](#delivery) | Niet-gepushte commits, commit-metadata, niet-getrackte hulpbestanden | `release-manifest.tsv` (paden + SHA-256) tegenover een verse remote clone en uitgepakt archief | Eén commit lokaal achterhouden en een niet-getrackte afhankelijkheid planten |
| [2. Mocks spiegelen aannames uit de code](#mocks) | Echte serialisatie- en quoting-randgevallen gedeeld door code en mock | `consumer-cases.tsv` (onafhankelijk opgestelde invoer + verwachte uitvoer) | Een komma-quotingdefect injecteren in de echte CSV-exporter |
| [3. Reviewer in dezelfde sessie erft het verhaal](#anchoring) | Niet-vermelde regressies buiten het kader van de fixer | `claim.md` + ruw artefact naar een frisse verifieerder zonder voorgeschiedenis die `challenge.md` schrijft | Een verzwegen regressie planten naast een ongerelateerde fix |

---

## 1. Lokale historiek en werkmap verward met het opgeleverde artefact { #delivery }

**Status:** *Waargenomen opleveringsincident* (geanonimiseerd uit een publieke release-audit over meerdere repo's) gecombineerd met een *illustratieve foutinjectie-hertest*.

### Claim

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Een groene lokale testsuite en een propere werkmap-scan bewijzen niet dat het artefact dat een externe gebruiker binnenhaalt proper, volledig of identiek is aan wat jij lokaal hebt getest.

### Bewijs

Tijdens de voorbereiding van een publieke oplevering stonden twee lokale controles volledig op groen in de klaarstaande werkmap:

1. Alle unit-tests slaagden op de lokale map.
2. Een werkmap-scanner op patronen en geheimen meldde **0 treffers** over alle getrackte bronbestanden.

Omdat beide controles exact dezelfde lokale werkmap bekeken in plaats van de volledige Git-objectgrafiek en de echte aflevergrens, leek de repo klaar om te publiceren.

### Tegenvoorbeeld (waargenomen opleveringsincident)

Een onafhankelijke red-team-audit vertrouwde het werkmaprapport niet en controleerde drie grenzen die de lokale controles hadden overgeslagen:

- **Volledige commithistoriek (`git log --all`):** Oudere, niet-gepushte commits bevatten privé-e-mailadressen en interne agent-identiteiten (zoals niet-publieke adressen in de vorm van `dev@example.org`) die nergens meer in de huidige werkmap zichtbaar waren.
- **Verschil tussen lokaal en remote (`origin/main..HEAD`):** Lokale commits liepen voor op de remote branch, waardoor een verse clone van de remote zelfs niet dezelfde bestanden bevatte.
- **Niet-getrackte en genegeerde tijdelijke bestanden:** Achtergebleven build- en kladbestanden stonden nog in de werkmap — onzichtbaar in `git diff`, maar wel stilletjes vindbaar voor lokale test-imports.

Beide lokale controles waren alleen maar groen omdat ze hetzelfde onvolledige gezichtsveld deelden: *de actuele werkmap op het toestel van de auteur*.

### Ingreep

Vervang "groen op mijn machine" door een plat bestand **`release-manifest.tsv`** dat je vergelijkt tegen een **verse clone van de remote ref** en het **uitgepakte distributiearchief**:

```tsv
# release-manifest.tsv (gegenereerd uit de beoogde propere export; tabgescheiden)
path	sha256	bytes
README.md	8e41c7b902f4d1a0b7e63c21f5a8d4e9c01b23a4f5e6d7c8b9a0f1e2d3c4b5a6	3412
LICENSE	4b92a1e0c8d7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1	1074
src/exporter.py	1f0e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0	4820
```

<!-- check-procedure -->
- **Controle:** Clone de doel-ref naar een lege tijdelijke map (`git clone --single-branch --branch main <remote-url> "$TMP_CLONE"`), controleer of `git rev-parse HEAD` overeenkomt met de verwachte release-SHA, controleer of `git log --all --format='%an <%ae> | %cn <%ce>'` uitsluitend goedgekeurde publieke identiteiten bevat en vergelijk `release-manifest.tsv` met de verse clone en het uitgepakte archief.
- **Verwacht:** Nul verschil op `origin/main..HEAD`, nul niet-getrackte afhankelijkheden, nul ongewenste commit-identiteiten in `git log --all` en een exacte byte-voor-byte overeenkomst op `release-manifest.tsv`.
- **Indien anders:** Blokkeer de oplevering onmiddellijk. Exporteer proper naar een schone releasebranch of -map, push de exact geaudite versie en draai de controle op een verse clone opnieuw vóór je tagt of publiceert.

```bash
# Maak manifest uit de beoogde releaseboom (deterministisch gesorteerd)
git ls-files -z | sort -z | xargs -0 sha256sum | awk '{print $2 "\t" $1}' > /tmp/expected-manifest.tsv

# Verifieer tegen een verse clone van de echte remote ref
TMP_CLONE="$(mktemp -d)"
trap 'rm -rf "$TMP_CLONE"' EXIT
git clone --single-branch --branch main "$REMOTE_URL" "$TMP_CLONE"
(cd "$TMP_CLONE" && git ls-files -z | sort -z | xargs -0 sha256sum | awk '{print $2 "\t" $1}') > /tmp/remote-manifest.tsv

diff -u /tmp/expected-manifest.tsv /tmp/remote-manifest.tsv
git -C "$TMP_CLONE" log --all --format='%H | %an <%ae> | %cn <%ce>'
```

### Hertest (illustratieve foutinjectie)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Om te bewijzen dat het vangnet faalveilig blokkeert, injecteer je twee fouten in een staging-clone:

1. **Houd één commit lokaal achter** (`HEAD` loopt één commit voor op `origin/main`).
2. **Plaats een niet-getrackt hulpbestand** (`helper_local.py`) in de werkmap dat een test impliciet importeert.

Resultaat: lokale `pytest` blijft groen omdat Python `helper_local.py` lokaal vindt, terwijl de controle tegen `release-manifest.tsv` in de verse clone onmiddellijk faalt op zowel de ontbrekende hash als de `ModuleNotFoundError`.

### Resterende onzekerheid

Een gelijke `release-manifest.tsv` op een verse clone bewijst **artefact-identiteit** (wat je testte is wat anderen downloaden) en **propere historiek**. Het bewijst nog altijd niet dat:

- Externe pakketregisters, CDN-caches of deploy-pijplijnen de nieuwste tag zonder verouderde cache hebben uitgerold.
- De doelmachine van een gebruiker dezelfde OS-bibliotheken, locale-instellingen of bestandsrechten heeft.

---

## 2. Gedeelde mocks en verborgen aannames { #mocks }

**Status:** *Illustratieve foutinjectie* op basis van exact hetzelfde RFC 4180 CSV-exportercontract als in het [Mutation Testing Lab](../interactive/mutation-testing-lab.md).

### Claim

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Unit-tests die samen met de implementatie zijn geschreven — of bouwen op mocks uit hetzelfde mentale model — blijven groen terwijl echte afnemers stilletjes breken op ongeldige uitvoer.

### Bewijs

Neem een compact CSV-exportercontract: UTF-8, kommascheiding, kopregel `id,value`, `CRLF`-regeleinden, behoud van strings (`007` blijft `"007"`) en dubbele ID's toegestaan.

Wanneer dezelfde ontwikkelaar (of codingagent) in één adem de exporter én een mock-gedreven testsuite schrijft, sluipen dezelfde aannames in beide: tests splitsen op `,` of mocken een vereenvoudigde string zonder komma's, aanhalingstekens of `CRLF` binnen een cel te oefenen.

### Tegenvoorbeeld (illustratieve foutinjectie)

Injecteer één quotingdefect in de echte exporter: **sla aanhalingstekens over wanneer een veld enkel een komma als speciaal teken bevat** (de *Comma leak*-mutant uit het lab).

- Een mock-test die enkel nagaat of `write()` tweemaal werd aangeroepen of alleen alfanumerieke invoer (`id=1, value=alpha`) controleert, blijft **100% groen**.
- Een echte CSV-afnemer die `id="1", value="a,b"` inleest, ziet **drie kolommen** (`["1", "a", "b"]`) in plaats van twee (`["1", "a,b"]`) en schuift alle volgende kolommen op.

### Ingreep

Koppel het testorakel los van de exporter-implementatie met twee platte-bestandsregels:

1. Houd **`consumer-cases.tsv`** bij — een onafhankelijk opgestelde tabel met lastige invoer en de exacte verwachte logische cellen (tabgescheiden met expliciete escapes, zodat het testbestand zelf nooit dezelfde CSV-quotingfout kan delen).
2. Haal de ruwe byte-uitvoer van de echte exporter door een **onafhankelijke strikte CSV-parser** en vergelijk de geparste matrices — eis nooit letterlijke opmaakbytes van één quotingstijl tenzij het contract RFC-geldige alternatieven (zoals elk veld tussen aanhalingstekens zetten) expliciet verbiedt.

```tsv
# consumer-cases.tsv (onafhankelijk opgestelde afnemersverwachtingen)
case_id	input_id	input_value	expected_col_0	expected_col_1
comma_only	1	a,b	1	a,b
embedded_quotes	2	a"b"c	2	a"b"c
crlf_inside	3	a\r\nb	3	a\r\nb
leading_zero_id	007	agent	007	agent
trailing_empty	7		7	
whitespace_keep	8	 x 	8	 x 
```

<!-- check-procedure -->
- **Controle:** Draai de echte exporter (zonder mocks) op `consumer-cases.tsv`, parseer de uitvoer met een onafhankelijke strikte RFC 4180-parser en controleer dat zowel Referentie A (minimaal quoten) als Referentie B (elk veld quoten) volledig slagen.
- **Verwacht:** Beide geldige referentie-implementaties slagen op alle gevallen (`0` vals-positieven), en elke enkelvoudige foutmutant faalt exact op het randgeval dat het afnemerscontract breekt.
- **Indien anders:** Faalt Referentie B, dan test je letterlijke bytes in plaats van afnemerssemantiek (zie [waarom geldige CSV soms tests breekt](../interactive/mutation-testing-lab.md#brittleness)). Overleeft een mutant, voeg dan het ontbrekende tegenvoorbeeld toe aan `consumer-cases.tsv`.

### Hertest (illustratieve foutinjectie)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Injecteer het *Comma leak*-defect opnieuw in de echte exporter terwijl `consumer-cases.tsv` door de onafhankelijke parser loopt:

- Verwachte rij voor `comma_only`: `["1", "a,b"]` (2 cellen).
- Werkelijk geparste rij uit de gemuteerde exporter: `["1", "a", "b"]` (3 cellen).
- Resultaat: meteen onderschept op `comma_only`, terwijl beide schone referenties groen blijven.

*(Probeer zelf alle 8 CSV-mutanten te doden in [Zouden je tests dit vangen?](../interactive/mutation-testing-lab.md#survivors).)*

### Resterende onzekerheid

Een onafhankelijk bestand `consumer-cases.tsv` plus strikte parser vangt elk gemodelleerd serialisatiedefect, maar bewijst nog niet:

- Ongemodelleerde eigenaardigheden van externe rekenbladen (zoals formule-injectie bij een beginnende `=`, `+`, `-`, `@` of automatische datumherkenning bij import).
- Doorvoer, geheugengrenzen of streaming-tegendruk bij exportbestanden van meerdere gigabytes.

---

## 3. Reviewer in dezelfde sessie erft het verhaal van de fixer { #anchoring }

**Status:** *Waargenomen blinde-verifieerderpatroon* (`12` nachtelijke sessies, `142` geaudite claims) gecombineerd met een *illustratieve geplante regressie*.

### Claim

<span class="ev-badge ev-measured">Measured · 2026-12-13</span> — Een reviewer (mens of AI) die de uitleg van de bouwer binnen dezelfde sessie leest, neemt de blinde vlekken van de bouwer over en keurt valse "klaar"-claims stelselmatig goed.

### Bewijs

In gecontroleerde werkstation-audits over **12 nachtelijke sessies (`142` afzonderlijke claims gecontroleerd door een verifieerder die enkel artefacten zag)** meldden bouwers in lange threads dat achtergronddiensten nog `"Still running"` waren op basis van oude beurt-14-uitvoer, terwijl de systemd-unit uren eerder al was gestopt (`exit=137` om `01:51:57 UTC`). Een reviewer in dezelfde sessie leest dat zelfverzekerde verhaal en slaat een verse `systemctl --user status` over (volledige context in [Het Postmortem-museum](./agent-failure-modes.md#hooks)).

### Tegenvoorbeeld (illustratieve foutinjectie)

Plant een subtiele, verzwegen regressie op een aangrenzend pad (bijvoorbeeld spaties vooraan en achteraan stilzwijgend wegknippen tijdens een ongerelateerde refactor) en schrijf een overtuigende samenvatting die enkel over de bedoelde wijziging gaat.

- Een **reviewer in dezelfde sessie** controleert precies de regels die de fixer aanwijst, ziet groene unit-tests voor het opgegeven doel en zet zijn handtekening.
- De verzwegen regressie overleeft twee paar ogen omdat beide reviewers aan exact hetzelfde verhaal verankerd zaten.

### Ingreep

Dwing **informatiescheiding** tussen bouwer en verifieerder af met twee platte bestanden:

1. De bouwer schrijft **`claim.md`** met *enkel* falsifieerbare beweringen, exacte artefactpaden en uit te voeren verificatiecommando's — **nul overredende proza of debugverhaal**.
2. Een **frisse verifieerder zonder sessiehistoriek** krijgt uitsluitend `claim.md` en de ruwe repo/diff/logs (nooit het chattranscript van de bouwer) en schrijft **`challenge.md`** met elk gedraaid commando, waargenomen uitvoer, oordeel (`CONFIRMED`, `WRONG` of `NOT PROVEN`) en expliciet niet-gecontroleerde gaten.

```markdown
<!-- claim.md (uitvoer van bouwer: enkel falsifieerbare beweringen, geen verhaal) -->
# Verification Claim
- Doel: werkmap-diff op `src/exporter.py`
- Claims:
  1. Waarden met enkel een komma blijven in één CSV-cel onder strikte RFC 4180-parsing.
  2. Begin- en eindspaties in `value` blijven byte-voor-byte behouden.
- Artefacten: `src/exporter.py`, `tests/consumer-cases.tsv`
- Voorgesteld commando: `python3 -m unittest tests/test_exporter.py`
```

```markdown
<!-- challenge.md (uitvoer van frisse verifieerder: onafhankelijke uitvoering) -->
# Independent Challenge Report
- Ontvangen invoer: `claim.md`, `git diff`, `src/exporter.py`, `tests/consumer-cases.tsv`
- Chatgeschiedenis van bouwer gezien: GEEN
- Uitgevoerde controles:
  1. `python3 -m unittest tests/test_exporter.py` -> 6 geslaagd
  2. Extra randgeval `" x "` getest -> GEFAALD: waargenomen `"x"` (regel 42 `.strip()`)
- Oordeel: WRONG (Claim #2 weerlegd; verzwegen `.strip()`-regressie op `src/exporter.py:42`)
- Niet-gecontroleerde gaten: niet-ASCII combinatietekens (`e\u0301`) nog niet getest onder Windows-CRLF-lezer.
```

<!-- check-procedure -->
- **Controle:** Geef `claim.md` plus de ruwe diff/artefacten aan een verse verifieerdersessie zonder gedeelde chathistoriek en bekijk het opgeleverde bestand `challenge.md`.
- **Verwacht:** `challenge.md` citeert vers uitgevoerde commando-uitvoer, test minstens één randgeval buiten het blije pad van de bouwer en benoemt expliciet wat niet is gecontroleerd.
- **Indien anders:** Weiger stempelgoedkeuringen ("ziet er goed uit volgens de samenvatting") en draai de verificatie opnieuw zonder het bouwertranscript.

### Hertest (illustratieve foutinjectie)

<span class="ev-badge ev-reproduced">Reproduced · 2026-12-13</span> — Bij exact dezelfde geplante `.strip()`-regressie:

- De reviewer in dezelfde sessie volgde het kader van de bouwer en miste de wijziging buiten de besproken regels.
- De verifieerder zonder voorgeschiedenis las `claim.md`, bekeek de volledige diff van `src/exporter.py`, draaide een eigen spatie-randgevaltest en legde `WRONG` met exact regelnummer en waargenomen uitvoer vast in `challenge.md`.

### Resterende onzekerheid

<span class="ev-badge ev-heuristic">Heuristic · 2026-12-13</span> — Bereik: geldt voor code-, config- en statusclaims die je vanuit artefacten en commando's kunt weerleggen. Zelfs een verifieerder zonder chathistoriek deelt nog steeds **modelfamilie-aannames** (wanneer bouwer en verifieerder op hetzelfde LLM draaien) en **ongeschreven productbedoeling**: een artefactcontrole kan bewijzen dat de code klopt met `claim.md`, niet dat `claim.md` beschrijft wat gebruikers echt nodig hebben.

---

## Wanneer je betaalt voor ongecorreleerde verificatie

Voor een tikfout in een privé-kladbestand heb je geen verse clone en geen frisse verifieerder nodig. Betaal de isolatiekost zodra de schade van vals groen groter is dan twee minuten extra controle:

- Vóór elke publieke push, release-tag of overdracht aan studenten/klanten (`release-manifest.tsv`).
- Zodra een serializer, parser of migratie een proces- of bestandsgrens oversteekt (`consumer-cases.tsv`).
- Na twee mislukte fixpogingen in dezelfde sessie of na elke nachtelijke autonome run (`claim.md` → `challenge.md`).

## Verder lezen

- [Zouden je tests dit vangen? (Engels — Mutation Testing Lab)](../interactive/mutation-testing-lab.md) — interactief browserlab met de 8 CSV-mutanten, vals-positieven en overlevende-mutantenscore.
- [Probleem diagnosticeren](../diagnostics/index.md) — symptoomgerichte index die 11 concrete storingen rechtstreeks koppelt aan de eerste controle en exacte sectie.
- [Het Postmortem-museum](./agent-failure-modes.md) — gemeten incidenten inclusief het 142-claims bewijslog en de `0/3 → 3/3` host-hook-runs.
- [Secret Hygiene & Exports (Engels)](../safety/secret-hygiene-and-exports.md) — faalveilige exportregels en schone release-poorten.
- [Wave Orchestration (Engels)](../workflows/wave-orchestration.md) — strikte scheiding tussen schrijvers en onafhankelijke verifieerders.
