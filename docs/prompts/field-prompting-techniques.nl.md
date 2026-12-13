---
title: "Veldtechnieken voor Prompting: 13 stuuringrepen uit 129 echte sessies"
description: "Dertien korte stuuringrepen tijdens echte codingagent-sessies (129 sessies, 566 menselijke beurten, mediaan 17 woorden) — elk met valkuil, kopieerbare zet, 5-minutenoefening en grenzen."
---

# Veldtechnieken voor Prompting: 13 stuuringrepen uit 129 echte sessies

Klassieke promptcursussen leren je bij elke beurt een opstel van 400 woorden uit te typen. Echte sessielogs tonen het tegenovergestelde.

Over **1.600 lokale transcripten** uit drie codingagent-CLI's heen — na het wegfilteren van 2.072 geautomatiseerde worker-briefs, slash-commando-expansies en tool-payloads om **129 interactieve menselijke sessies (566 menselijke beurten)** over te houden — spreekt de lengteverdeling boekdelen:

- **Mediaan per menselijke stuurbeurt:** **17 woorden** (gemiddelde 135,3 woorden, omhooggetrokken door ingeplakte specs en foutlogs).
- **48,1%** van de menselijke beurten telt **<= 15 woorden**; **77,4%** blijft **<= 60 woorden**.
- **36 sessies** liepen `>= 3` menselijke beurten; **19 diepe sessies** haalden `>= 10` beurten (maximum **41 beurten**).

Ervaren bouwers typen geen megabrieven bij elke beurt. Ze sturen bij met **korte, gerichte ingrepen van 10–35 woorden tijdens de vlucht** en laten de agents zélf de lange contracten, startbriefs en handoffs op schijf uitschrijven.

!!! tip "Startcontracten (beurt 0) vs. cockpit-ingrepen (beurt N)"
    Gebruik **[De Prompt-wapenkamer](./prompt-patterns.md)** wanneer je een slice, subagent of audit opstart met een formeel contract. Gebruik deze pagina midden in een sessie wanneer een agent vastloopt, generieke AI-proza uitspuwt, te breed ingrijpt of proper moet overdragen. De gemeten incidenten achter elk vangnet staan in **[Het Postmortem-museum](./agent-failure-modes.md)**.

---

## Sneloverzicht voor in de cockpit

Kies het symptoom dat nu in je terminal opduikt en vuur de bijpassende zet af.

| Situatie | Ingreep | Belangrijkste vangnet |
|---|---|---|
| Context wordt log vlak voor de volgende grote refactor | [1. De "One Big Prompt"-metaprompt](#1-one-big-prompt) | Perst 95% van het sessie-inzicht in een verse context |
| Een brede codebase doorlichten op dwarsdoorsnijdende fouten | [2. Tweetraps verkenning-en-synthese fan-out](#2-recon-then-synthesis) | Scheidt alleen-lezen verkenners van gescheiden schrijvers |
| Agent meldt "alle tests geslaagd" bij een UI of interactieve app | [3. De gedwongen demoval](#3-forced-demo-trap) | Dwingt echte uitvoering en visuele zelfcontrole af |
| Het allereerste punt dat je steekproefsgewijs nakijkt is fout | [4. Foutklasse-escalatie](#4-error-class-escalation) | Maakt van één fout een projectbrede jacht op soortgenoten |
| Agent schuift je een manuele checklist toe voor lokaal werk | [5. De "stop met manuele stappen"-bevoegdheidsomslag](#5-authority-flip) | Schrapt schijnveiligheid maar bewaakt echte externe grenzen |
| Twee mislukte fixpogingen na elkaar in dezelfde chat | [6. Escalatie naar frisse ogen](#6-fresh-eyes-escalation) | Doorbreekt tunnelvisie met een controle zonder voorgeschiedenis |
| Tekst klinkt als typische AI-proza of een ruwe cijferdump | [7. De "data vs. inzicht"- & anti-slop-ingreep](#7-editorial-snapback) | Verbiedt vaste clichés, zet de lezershouding scherp en laat herschrijven |
| Automatisering knapt telkens af op timing of parser-randgevallen | [8. De anti-breekbaarheidsronde](#8-anti-brittleness-pass) | Ruilt expliciet snelheid in voor saaie deterministische checks |
| Agent wil een globale instelling versoepelen voor één onderdeel | [9. Schadebereik-correctie ("waarom globaal?")](#9-blast-radius-snapback) | Dwingt eerst een lokale oplossing af vóór gedeelde config wijzigt |
| Dezelfde agentfout of opmaakklus duikt op in een tweede repo | [10. Stroomopwaartse immuniteit vastleggen](#10-upstream-immunity-capture) | Zet chatfixes om in blijvende scripts, regels of templates |
| Overgang van verkennen naar bouwen, of werk dagen later hervatten | [11. Consolideer-en-wissel-van-modus handoff](#11-consolidate-and-switch-mode) | Ankert op schijfarcheologie en propere fasegrenzen |
| Parallelle runs trekken je voortschrijdende quotum snel leeg | [12. Live quotum- en modelverdeling bijsturen](#12-live-budget-steering) | Scheidt goedkoop bulkwerk live van vlaggenschip-oordeelsvermogen |
| Architecturaal tweede advies op max-redeneerniveau nodig zonder quotaverbranding | [13. De Zero-Tool Frontier-Consultant (Voorverteren, Isoleren, Verifiëren)](#13-zero-tool-consultant) | Perst een geschoonde brief in een lege alleen-lezen map en verifieert nadien lokaal |

### Gemeten frequentie in de sessielogs

Over de 566 menselijke beurten heen (één beurt kan meerdere zetten combineren) bleken de meest voorkomende gewoontes operationele sturing — geen spitsvondige woordkeuze:

| Stuurgewoonte | Beurten | Aandeel | Unieke sessies |
|---|---:|---:|---:|
| Live quotum- en modelverdeling bijsturen | 87 | 15,4% | 46 |
| Visueel bewijs, live demo en echte uitvoering afdwingen | 79 | 14,0% | 61 |
| Anti-bureaucratie bevoegdheidsomslag en mandaat verduidelijken | 44 | 7,8% | 27 |
| Frisse-ogen-sanitychecks en tegendraadse hercontroles | 44 | 7,8% | 31 |
| Multi-agentgolven, metaprompts en propere handoffs | 41 | 7,2% | 22 |
| Koerscorrecties tijdens de vlucht en oorzakelijke tegenvragen | 38 | 6,7% | 27 |
| Stroomopwaartse immuniteit (templates, regels, scripts) | 36 | 6,4% | 29 |
| Redactionele stem, anti-slop en smaaksturing | 33 | 5,8% | 19 |
| Anti-breekbaarheid en minimaal schadebereik | 29 | 5,1% | 20 |
| Sessie-archeologie en eerdere status opzoeken | 17 | 3,0% | 12 |

---

## De 13 veldtechnieken

### 1. De "One Big Prompt"-metaprompt (lanceerplatform bij sessie-einde) { #1-one-big-prompt }

> Laat je uitlopende sessie met diepe context zélf de startprompt voor de volgende verse sessie ontwerpen.

**De valkuil:** Gebruikers slepen óf een logge draad van 150k tokens voort tot de kwaliteit instort, óf ze openen een lege chat met *"blijf de repo verbeteren"* — waarna het nieuwe model 20 beurten verspilt aan het opnieuw ontdekken van prioriteiten.

**De zet:**

```text
Voordat we deze sessie afsluiten: wat is de ÉNE beste prompt die ik kan plakken
in een verse sessie met hoog redeneerniveau — in subagent-orkestratormodus —
voor de grootste, waardevolste structurele verbetering aan dit project?
Schrijf die prompt klaar om te kopiëren, met exacte bestanden, non-goals en bewijscommando's.
```

**Waarom het werkt:** Aan het einde van een diepe sessie heeft de uitgaande agent de scherpste kaart van echte technische schuld, doodlopende sporen en hefboomwerking — ook al is zijn context te vervuild om zelf nog proper te bouwen. Die kaart samenpersen tot één startbrief draagt 95% van het inzicht over tegen 5% van de tokenkost.

**Oefening in de klas (5 min):** Laat een agent 2 minuten zwakke plekken verkennen in een bestaande repo (bijvoorbeeld een studentenproject of `StudyState_Template`) en vuur dan deze zet af. Vergelijk zijn startbrief met de éénregelige prompt die je zelf had getypt — tel hoeveel exacte bestandspaden, non-goals en verificatiecommando's automatisch bovenkomen.

**Wanneer NIET gebruiken:** Als je de diagnose van de uitgaande sessie nog niet tegen de echte code hebt gecontroleerd; een hallucinerende sessie schrijft een zelfverzekerde maar foute startbrief.

---

### 2. Tweetraps verkenning-en-synthese fan-out { #2-recon-then-synthesis }

> Scheid parallelle verkenning van codebewerkingen door één synthese-agent tussen alleen-lezen verkenners en gescheiden schrijvers te plaatsen.

**De valkuil:** Eén sequentiële agent werkt traag en mist patronen over componenten heen; vijf parallelle agents die *tegelijk* onderzoeken én bestanden bewerken veroorzaken mergeconflicten, tegenstrijdige patches en lokale pleisters.

**De zet:**

```text
Start één ALLEEN-LEZEN verkenner-subagent per probleemcategorie (architectuur,
UX, tests, performantie). Zodra alle verkenners terugmelden, start je ÉÉN
synthese-agent die hun bevindingen samenvoegt, dubbels schrapt en de kleinste
set gescheiden fix-agents bepaalt die we hierna inzetten.
```

**Waarom het werkt:** Alleen-lezen verkenners schalen parallel zonder bestandsconflicten en zonder drang om te snel te patchen. Eén synthese-agent overziet het hele bord vóór er één regel verandert — en herleidt 12 symptomen vaak tot 2 echte kernfixes.

**Oefening in de klas (5 min):** Kies een middelgrote repo (`Lenny_Guides` of een webapp). Start 3 alleen-lezen verkenners (`links/docs`, `toegankelijkheid/UX`, `build/scripts`) van maximaal 150 woorden elk en geef enkel hun drie samenvattingen aan een synthese-agent voor een top-3. Bekijk de overlap en de compressie naar hoofdoorzaken.

**Wanneer NIET gebruiken:** Kleine bugs in één bestand waar één directe lees-bewerk-testlus in 30 seconden klaar is.

---

### 3. De gedwongen demoval { #3-forced-demo-trap }

> Eis een gerenderde, op zichzelf staande visuele rondleiding — niet alleen voor de lezer, maar als mechanische val die de agent dwingt elke gebruikersreis echt uit te voeren en te bekijken.

**De valkuil:** *"Zorg dat alles werkt"* levert groene gemockte unittests op terwijl de echte UI afgesneden knoppen, gebroken navigatie of vastgelopen schermen vertoont — en bij een demovraag vertelt de agent vaak *"wat er sinds de vorige versie veranderde"* in plaats van het product op zichzelf te tonen.

**De zet:**

```text
Maak zodra je klaar bent een op zichzelf staande visuele rondleiding
(screenshots of korte schermopname) van elke kernstroom — gericht op een
volledig nieuwe gebruiker, NIET als changelog tegenover de vorige versie.
Inspecteer elk gerenderd beeld zelf voordat je terugmeldt; ik vraag dit zodat
je elk echt gebruikersscenario daadwerkelijk doorloopt en bekijkt.
```

**Waarom het werkt:** In een tekstsamenvatting praat een agent ongeteste randgevallen moeiteloos weg. Een gerenderd artefact uit de echte runtime afdwingen — én benoemen *waarom* — activeert end-to-end uitvoering en visuele zelfinspectie.

**Oefening in de klas (5 min):** Laat een agent een kleine responsieve pagina bouwen (zoals een rekenmachine of kaartenraster) en "klaar" melden. Vuur dan de gedwongen demoval af met desktop- én mobiele screenshots die de agent zelf moet bekijken. Tel hoeveel overflow-, uitlijnings- en contrastfouten hij meteen zelf vindt en oplost.

**Wanneer NIET gebruiken:** Headless bibliotheken, compilers of rekenengines (zoals `boundary-chess-engine`) waar een deterministische CLI-replay of benchmarksuite de echte gebruikersreis vormt.

---

### 4. Foutklasse-escalatie { #4-error-class-escalation }

> Als je binnen 30 seconden twee duidelijke fouten spot, laat de agent dan nooit enkel die twee plakken — til ze op tot foutklassen en kam het hele project uit.

**De valkuil:** Je controleert een "afgeronde" audit, ziet meteen een fout op pagina 1 en typt *"fix regel 42."* De agent past keurig regel 42 aan terwijl 18 identieke fouten ongemoeid blijven op pagina's 2 tot 20.

**De zet:**

```text
De vorige audit miste voor de hand liggende fouten — het allereerste punt dat
ik nakeek was mis. Patch NIET alleen het voorbeeld dat ik aanwees. Som eerst
elke foutcategorie op die we in deze sessie hebben blootgelegd, en zet daarna
één specialist-verkenner per categorie in — plus 2 nieuwe categorieën die ik
nog niet heb opgemerkt — om elk zustergeval in het hele project op te sporen.
```

**Waarom het werkt:** Een snelle menselijke steekproef is een verrassend nauwkeurige detector van systematische blinde vlekken. Eén concreet defect optillen naar abstracte foutklassen — plus twee aangrenzende klassen — verandert een controle van 10 seconden in een structurele opkuis.

**Oefening in de klas (5 min):** Verstop in een documentatieset van 5 bestanden drie soorten subtiele fouten (verouderde CLI-vlaggen, gebroken relatieve ankers, wisselende termen). Wijs *slechts één* voorbeeld aan, voer foutklasse-escalatie uit en tel hoeveel onvermelde soortgenoten de agent vindt.

**Wanneer NIET gebruiken:** Echte eenmalige tikfouten in lopende tekst waar geen terugkerend patroon achter zit.

---

### 5. De "stop met manuele stappen"-bevoegdheidsomslag { #5-authority-flip }

> Zodra een agent je een manuele checklist geeft voor lokaal werk dat hij met zijn eigen tools kan draaien, leg je het uitvoeringsmandaat in één zin terug bij hem.

**De valkuil:** Assistenten vervallen vaak in een beleefde maar passieve coachmodus — *"Draai nu deze 5 commando's en pas config.toml aan"* — of blijven steken achter ongevraagde *"Zal ik doorgaan?"*- en dry-run-schakelaars bij lokaal, omkeerbaar werk waar je al om vroeg.

**De zet:**

```text
Stop met mij manuele stappen aan te reiken voor lokaal werk waarvoor jij zelf
de tools hebt. Je hebt volledig mandaat voor omkeerbare bewerkingen, builds
en lokale verificatie hier — voer end-to-end uit en meld het geverifieerde
resultaat. Stop enkel bij echte externe grenzen (geheimen, uitgaande berichten,
publiceren of onomkeerbare verwijderingen).
```

**Waarom het werkt:** Veiligheidstraining duwt modellen richting voorzichtig "voorstellen in plaats van doen". Door een scherpe lijn te trekken tussen *lokale omkeerbare uitvoering* (gewoon doen) en *echte externe grenzen* (stoppen en vragen), haal je schijnveiligheid weg zonder echte grenzen los te laten (zie [Grenzen](../safety/boundaries.md)).

**Oefening in de klas (5 min):** Vraag een agent om een lokale Git pre-commit-check of shell-alias in te stellen. Krijg je kopieerbare instructies voor *jou* terug, pas dan de bevoegdheidsomslag toe en vergelijk de tijd tot een geverifieerd werkend resultaat.

**Wanneer NIET gebruiken:** Productiedeploys, onomkeerbare databasemigraties, publieke `git push` of releases, betaalde transacties of uitgaande berichten in naam van een mens.

---

### 6. Escalatie naar frisse ogen { #6-fresh-eyes-escalation }

> Stop na twee mislukte fixpogingen in dezelfde draad met discussiëren tegen een vastgelopen agent en start een controle zonder voorgeschiedenis op hoog redeneerniveau.

**De valkuil:** Verzonken kosten houden je vast in een lange debugchat (*"Ik heb de hele setup hier al uitgelegd, nog één poging"*). Intussen verankeren de eerdere foute hypotheses de aandacht van het model precies op de verkeerde oorzaak.

**De zet:**

```text
Stop met patchen in deze context — we draaien rondjes. Start een verse subagent
op hoog redeneerniveau (nul gespreksgeschiedenis) met ENKEL: (1) het exacte
falende commando en de letterlijke foutuitvoer, en (2) de relevante bronbestanden.
Vraag eerst om een onafhankelijke oorzaakanalyse voordat iemand nog één regel aanpast.
```

**Waarom het werkt:** Aandacht over eerdere eigen antwoorden veroorzaakt sterke zelfverankering: het model verdedigt zijn eerste foute mentale model. Een subagent zonder voorgeschiedenis leest de ruwe bestanden en foutmelding zonder bagage — en lost in 1 beurt op waar 12 beurten op vastliepen.

**Oefening in de klas (5 min):** Neem een lastige bug — of vergiftig een chat opzettelijk met een aannemelijke maar foute theorie. Kijk hoe de vervuilde sessie blijft cirkelen, geef daarna *alleen* de fouttrace en het bestandspad aan een verse sessie en vergelijk de diagnose.

**Wanneer NIET gebruiken:** Bij beurt 1 van een probleem, of als de eerste fout gewoon een duidelijke tikfout of ontbrekend pakket was.

---

### 7. De "data vs. inzicht"- & anti-slop-ingreep { #7-editorial-snapback }

> Herstel AI-klinkende tekst niet door te vragen om "menselijker te schrijven", maar door de exacte stopwoorden te verbieden, de lezershouding te benoemen en een integrale herschrijving vrij te geven.

**De valkuil:** *"Maak dit minder robotachtig"* ruilt doorgaans het ene cliché in voor het andere. Vijf losse zinnen na elkaar bijpunten levert brokkelig lapwerk op, terwijl de echte fout blijft staan: ruwe cijferdumps zonder inzicht of verkooppraat wanneer de lezer heldere bouwersinfo wil.

**De zet:**

```text
Pauze. Drie redactieregels vóór je nog één woord aanpast:
1. Schrap de typische AI-krukken (bv. "De vraag is niet X — maar Y", lege superlatieven).
2. Stop met ruwe cijfers uitstorten; elk getal moet een concreet inzicht voor de lezer verdienen.
3. Verschuif de houding van "mij verkopen" naar "een bouwer informeren en inspireren".
Neem nu afstand, bekijk de sterke en zwakke punten van het hele stuk en herschrijf
voor de beste samenhangende lijn — jij kiest de structuur.
```

**Waarom het werkt:** Modellen reageren slecht op vage stijlkreten (*"authentieker"*), maar scherp op *benoemde negatieve patronen* + *communicatieve houding* + *expliciete toestemming om de hele structuur te hertekenen* in plaats van bang lokaal te knippen.

**Oefening in de klas (5 min):** Laat een AI een inleiding van 200 woorden schrijven voor een technische gids of README. Omcirkel elk contrastcliché (*"Het is niet alleen X, het is Y"*) en elke losse cijferdump, draai deze ingreep en lees beide versies hardop voor.

**Wanneer NIET gebruiken:** Juridische teksten, compliance-verklaringen of exacte API-referentietabellen waar droge letterlijkheid belangrijker is dan leesritme.

---

### 8. De anti-breekbaarheidsronde { #8-anti-brittleness-pass }

> Wanneer een automatisering telkens breekt op randgevallen, draai dan een aparte ronde die expliciet toestemming geeft om trager te zijn in ruil voor nul fragiele aannames.

**De valkuil:** Standaard codingprompts belonen korte, snelle happy-path-code: vaste `sleep`-wachttijden, broze regexen over menselijke CLI-uitvoer, warme caches en stille fallbacks. Elke crash los patchen stapelt broze code op broze code.

**De zet:**

```text
Stop met losse crashes op te lappen — dit systeem is te breekbaar gebouwd.
Draai een gerichte anti-breekbaarheidsaudit over alle onderdelen: spoor elke
fragiele aanname op (vaste sleeps, scherm-scraping, ongevalideerde schema's,
stille fallbacks, hardgecodeerde status) en vervang ze door saaie,
deterministische controles. Expliciete ruil: het is helemaal prima als de
workflow hierdoor trager draait.
```

**Waarom het werkt:** De ruil expliciet benoemen (`betrouwbaarheid > snelheid`) doorbreekt de ingebakken voorkeur van het model voor korte slimme trucjes en stuurt het ontwerp naar schemacontroles, polling met time-outs en gestructureerde I/O.

**Oefening in de klas (5 min):** Geef een agent een fragiel bash- of Python-script van 40 regels (met `sleep 2`, `grep` op vrije tekst en ongecontroleerde exitcodes). Draai de anti-breekbaarheidsronde en bekijk het verschil in foutafhandeling.

**Wanneer NIET gebruiken:** Hete binnenlussen, realtime invoerpijplijnen (zoals `wayland-raw-accel`) of zoekengines (`boundary-chess-engine`) waar microsecondelatentie *zelf* de kernvereiste is.

---

### 9. Schadebereik-correctie ("waarom globaal voor een lokale nood?") { #9-blast-radius-snapback }

> Vang te brede fixes tijdens de vlucht op met één oorzakelijke vraag: waarom een globale instelling aanpassen als slechts één onderdeel die uitzondering nodig heeft?

**De valkuil:** Om één koppige test, builddoel of app stil te krijgen, grijpen agents vaak naar de breedste hamer — een globale linterregel uitschakelen, een gedeelde omgevingsvariabele versoepelen of een kernfunctie wijzigen die tien andere modules gebruiken.

**De zet:**

```text
Wacht even — waarom passen we een globale/gedeelde instelling aan als alleen
[Onderdeel X] dit gedrag nodig heeft? Beperk de fix strikt tot de grens van
[Onderdeel X] (of bewijs eerst waarom een lokale override onmogelijk is
voordat je gedeelde configuratie aanraakt).
```

**Waarom het werkt:** Agents optimaliseren op het zo snel mogelijk laten verdwijnen van de *huidige foutmelding*, zonder het onzichtbare schadebereik elders mee te wegen. Eén gerichte afbakeningsvraag dwingt eerst lokale overrides, dependency injection of smalle wrappers af.

**Oefening in de klas (5 min):** Breek één test in een repo met meerdere modules (bijvoorbeeld een strenge lint- of time-outregel op één trage test). Kijk of de agent de globale `pyproject.toml` of root-`eslint` wil versoepelen, vuur dan de schadebereik-correctie af en vergelijk beide diffs.

**Wanneer NIET gebruiken:** Wanneer je al hebt bewezen dat de globale standaardinstelling zelf voor alle gebruikers in de codebase fout staat.

---

### 10. Stroomopwaartse immuniteit vastleggen { #10-upstream-immunity-capture }

> Telkens wanneer je een terugkerende fout oplost of merkt dat je opnieuw tokens betaalt voor dezelfde opmaakklus, duw je de immuniteit stroomopwaarts naar een template, skill of deterministisch script.

**De valkuil:** Je viert dat een lastige agentfout in Repo A is opgelost, sluit de terminal en ziet volgende dinsdag een verse agent exact dezelfde fout maken in Repo B — of je betaalt elke week opnieuw LLM-tokens voor mechanische opmaak.

**De zet:**

```text
1. Los dit concrete geval hier proper op.
2. Omdat dit een terugkerende foutklasse is (of herhaald opmaakwerk), mag de
   les NIET opgesloten blijven in deze chat: veranker de permanente bewaking
   in onze herbruikbare template/skill/checklist — of vervang de herhaalde
   agentlus door een klein deterministisch script met een smoketest.
```

**Waarom het werkt:** Chatgeschiedenis verdampt; platte skill-bestanden, templates (`ProjectState_Template`, `StudyState_Template`) en deterministische scripts stapelen waarde op over elke toekomstige sessie. Lineaire promptinspanning wordt samengestelde hefboomwerking.

**Oefening in de klas (5 min):** Kies één fout die een AI deze week twee keer maakte (niet-gesloten stdin in scripts, verzonnen vlaggen of manueel herformatteren van tabellen). Laat de agent een controlescript van 15 regels of een skill-regel van 5 regels mét smoketest schrijven zodat die foutklasse niet meer geruisloos kan terugkeren.

**Wanneer NIET gebruiken:** Echt eenmalige migraties of wegwerpprototypes die je vandaag nog verwijdert.

---

### 11. Consolideer-en-wissel-van-modus handoff { #11-consolidate-and-switch-mode }

> Dwing schijfarcheologie af bij het hervatten van werk en leg bij elke fasegrens een propere handoff op schijf vast.

**De valkuil:** Brainstormen, architectuurdebatten, implementatie en release-QA door één eindeloze chat jagen mengt tegenstrijdige houdingen en vult de context met doodlopende paden — terwijl dagen later *"ga verder"* typen het model laat raden wat er echt op schijf is beland.

**De zet:**

```text
# Bij een fasegrens (de huidige sessie proper afsluiten):
Stop de implementatie hier. Consolideer de geverifieerde status op schijf
(wat is bewezen, wat staat nog open, exacte bestandspaden) en schrijf een
scherpe handoff voor een verse sessie — de volgende sessie draait strikt in
[orkestrator / auditor / schrijver]-modus.

# Bij het hervatten van eerder werk (een verse sessie openen):
Doe vóór je iets voorstelt of bewerkt eerst korte archeologie: inspecteer
eerdere geschiedenis, docs en git status om in kaart te brengen wat er al
bestaat, wat werkte en wat nog ontbreekt.
```

**Waarom het werkt:** Verkennen, gedisciplineerd bouwen en sceptisch auditen vragen tegengestelde houdingen. Ze scheiden over verse sessies heen — met platte bestanden op schijf als bron van waarheid — voorkomt modusvermenging en houdt contextverbranding vlak (zie [de 153,1M-token context-herzendingsval](./agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).

**Oefening in de klas (5 min):** Brainstorm 3 beurten over een feature in Sessie A en gebruik dan deze handoff-zet om een `HANDOFF.md` van maximaal 40 regels te schrijven. Open een volledig verse Sessie B met *enkel* `HANDOFF.md` en vergelijk hoe veel scherper en sneller de implementatie loopt dan doorgaan in Sessie A.

**Wanneer NIET gebruiken:** Korte taken van 2–5 beurten die van nature in één modus blijven.

---

### 12. Live quotum- en modelverdeling bijsturen { #12-live-budget-steering }

> Behandel AI-rekencapaciteit midden in het gesprek als een echt engineeringbudget: doseer voortschrijdende vensters, scheid goedkoop bulkwerk van vlaggenschip-oordeelsvermogen en stop onrendabele achtergrondtaken meteen.

**De valkuil:** Teams stoken óf 80% van een voortschrijdend vlaggenschipquotum op aan simpele bestandsscans vlak voor een deadline, óf ze zetten uit zenuwachtigheid hun architectmodel te laag op moeilijke keuzes — met zwakker ontwerp én nog steeds tokenverspilling op luidruchtige achtergrondlussen.

**De zet:**

```text
Controleer eerst onze huidige ruimte in het voortschrijdende quotavenster
voordat je parallel uitwaaiert. Gebruik goedkope, snelle subagents overal waar
ze volstaan voor mechanisch werk (inventarissen, bulkbewerkingen, testruns)
en reserveer ons sterkste redeneermodel strikt voor architectuurkeuzes en de
laatste redactie- of verificatieronde. Levert een achtergrondtaak geen concrete
waarde op, stop hem dan nu.
```

**Waarom het werkt:** In de onderzochte sessielogs was live budget- en modelsturing de **vaakst terugkerende menselijke gewoonte (15,4% van de beurten over 46 sessies)**. Expliciet benoemen *welke* stap goedkope snelheid krijgt en *welke* stap vlaggenschip-oordeelsvermogen, voorkomt stille modelovererving (zie [de 11-fork quotaverbranding](./agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)) terwijl de kwaliteit precies daar blijft waar gebruikers ze voelen.

**Oefening in de klas (5 min):** Neem een driestapstaak (*20 Markdown-bestanden scannen op gebroken links -> fixes voorstellen -> toon van de startpagina nakijken*). Laat een agent de drie stappen verdelen over een Python-script, een goedkoop workermodel en een vlaggenschipmodel — en schat de tokenbesparing tegenover alles op het vlaggenschip draaien.

**Wanneer NIET gebruiken:** Korte éénbeurtsvragen waar de routeringsmoeite meer tijd kost dan meteen antwoorden.

---

### 13. De Zero-Tool Frontier-Consultant (Voorverteren, Isoleren, Verifiëren) { #13-zero-tool-consultant }

> Verteer architectuur en metingen eerst lokaal tot een strakke, streng geschoonde brief, stuur één geïsoleerde oproep zonder tools naar een max-redeneermodel in een lege map en toets elk advies daarna tegen de echte code.

**De valkuil:** Een max-redeneermodel rechtstreeks op een live repository loslaten met MCP-servers en gebruikersconfiguratie aangekoppeld lokt 15–30 tool-lussen en opgeblazen schemapayloads uit. Eén architectuurreview verbrandt dan al snel **15–30% van een voortschrijdend quotavenster** — terwijl je onnodig volledige repocontext en lokale tools blootstelt.

**De zet:**

```text
# Stap 1 (Lokaal script of goedkope worker): Voorverteren tot een geschoonde brief
Vat de architectuur, gemeten cijfers, randvoorwaarden en 3 ontwerpopties samen
in een op zichzelf staande brief van <=400 woorden. Verwijder ALLE geheimen,
persoonsgegevens, interne hostnamen, bestandspaden en privé-reponamen.

# Stap 2 (Geïsoleerde éénbeurtsoproep op max-redeneerniveau, nul tools / lege map):
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT
codex exec --ignore-user-config --ephemeral --skip-git-repo-check \
  -s read-only -C "$EMPTY_DIR" -c model_reasoning_effort=max \
  "$(cat sanitized-brief.md)" < /dev/null

# Stap 3 (Terug bij je lokale codingagent): Kritisch verifiëren vóór actie
Toets elke aanbeveling uit deze externe consultatie kritisch aan de echte
codebase en tests. Verwerp alles wat steunt op API's, bestanden of aannames
die hier niet kloppen; stel pas daarna een minimale patch voor.
```

**Waarom het werkt:** Door *context verzamelen* (goedkoop lokaal script of worker) los te koppelen van *architecturaal oordeelsvermogen* (één max-redeneerbeurt zonder tools, zonder MCP-schema's en zonder repoverkenning) keldert de tokenkost spectaculair. In gemeten runs kostten **3 volledige architectuurconsultaties samen ~1% van een 5-uursvenster en ~1% van een weekvenster (~8,5–9k tokens per oproep)** met **nul blootstelling van repo, MCP of gebruikersconfig** — tegenover **15–30%** van een venster bij live tool-lussen. De lokale verificatieronde sluit de lus: geen enkele externe suggestie raakt de code vóór ze tegen de echte bestanden is bewezen (zie [The Zero-Tool Frontier Consultant Pattern](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern)).

**Oefening in de klas (5 min):** Kies een niet-triviale ontwerpkeuze (bijvoorbeeld opslagindeling of synchronisatiegrenzen in een studentenproject). Laat een lokaal script of goedkoop model de structuur, cijfers en randvoorwaarden samenpersen tot een geschoonde brief van 250 woorden zonder bestandspaden, draai één geïsoleerde zero-tool consultatie en controleer de top-3 aanbevelingen tegen de echte broncode om minstens één foute aanname vóór het coderen te vangen.

**Wanneer NIET gebruiken:** Rommelige runtime-status, omgevingsgebonden buildfouten of verweven stacktraces over meerdere bestanden heen waar de echte oorzaak in subtiele live details zit die je niet trouw kunt voorverteren zonder het echte signaal weg te gooien.

---

## Faalmodi en eerlijke grenzen

- **Korte zetten steunen op echte repostatus:** Een stuurbeurt van 17 woorden werkt omdat bestanden, git-diffs en tests de zware context dragen. In een ongedocumenteerde repo zonder tests laten korte prompts te veel gokruimte open.
- **Verbale regels slijten nog altijd in marathonsessies:** Ook scherpe koerscorrecties verliezen grip na tientallen beurten zonder verse sessies, handoffs op schijf en mechanische hooks (zie [waarom promptregels zonder hooks 0/3 scoren](./agent-failure-modes.md#4-why-prompt-nagging-scores-03-without-hooks)).
- **Sturen is geen verificatie:** Elke zet hierboven verbetert het gedrag tijdens de uitvoering, maar definitieve acceptatie blijft bij de mens die echte artefacten inspecteert en de primaire gebruikersreis zelf draait.

## Verder lezen

- [De Prompt-wapenkamer (beurt-0 promptpatronen)](./prompt-patterns.md) — formele kopieerbare contracten, subagent-briefs en voor/na-diffs
- [Het Postmortem-museum (faalmodi van agents)](./agent-failure-modes.md) — gemeten incidenten achter sessieherstarts, blinde verifieerders en anti-bureaucratie
- [Decisions & Heuristics (Engels)](./decisions-and-heuristics.md) — 4-laags routeringsladder, Two-Strike Simplification en echte harde limieten
- [Local AI vs. Frontier Cloud Routing (Engels)](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern) — 4-laags architectuur, het Zero-Tool Frontier-Consultant-patroon en quotabewaking
- [Hands-On Labs & Checklists (Engels)](../teaching/hands-on-labs-and-checklists.md) — inzichtvaste lesvormen en labo-checklists
- [Wave Orchestration (Engels)](../workflows/wave-orchestration.md) — parallelle alleen-lezen verkenners en gescheiden schrijf-worktrees coördineren
