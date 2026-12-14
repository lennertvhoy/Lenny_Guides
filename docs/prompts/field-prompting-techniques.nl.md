---
title: Bijsturen vanuit de praktijk
description: Zestien korte bijstuuracties tijdens een sessie uit 129 echte codingagent-sessies (566 menselijke beurten, mediaan 17 woorden) en een vervolganalyse van 966 prompts over vier CLI's (mediaan 16 woorden), elk met valkuil, kopieerklare actie en een oefening van 5 minuten.
lang: nl
---

# Bijsturen vanuit de praktijk: 16 directe stuurbewegingen

Inleidende promptgidsen leren je om bij elke beurt opstellen van 400 woorden te schrijven. Echte sessielogs vertellen precies het omgekeerde verhaal.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Waarom bijsturen in 16 woorden wint van lange opstellen"
  data-duration="484.13"
  data-chapters='[{"title":"Waarom 16 woorden winnen van opstellen van 400 woorden","start":0.0,"end":99.42},{"title":"Live bewijs afdwingen, foutklassen aanpakken en schijnremmen schrappen","start":99.42,"end":188.03},{"title":"Contextlussen, redactionele bloat en risicogrenzen doorbreken","start":188.03,"end":342.81},{"title":"Parallelle verkenners, stopgrenzen en consultaties zonder tools","start":342.81,"end":484.13}]'>
  <p class="lvh-audio-fallback">Audiobegeleiding (Engelstalige audio): <a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Download MP3</a> (schakel JavaScript in voor hoofdstukbediening).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Volledig audiotranscript lezen (vertaald)</summary>
  <h4>Waarom 16 woorden winnen van opstellen van 400 woorden</h4>
  <p>De meeste promptgidsen leren je om bij elke beurt teksten van vierhonderd woorden te typen. Wat laten echte logs van codingagents eigenlijk zien?</p>
  <p>Over zestienhonderd lokale transcripten van drie coding-CLI's blijven na het uitfilteren van automatische toolmeldingen honderdnegenentwintig interactieve menselijke sessies en vijfhonderdzesenzestig menselijke beurten over. De mediaan per beurt is zeventien woorden. Achtenveertig komma één procent van de beurten telt vijftien woorden of minder, en ruim drie kwart blijft bij zestig woorden of minder. Het gemiddelde stijgt pas naar honderdvijfendertig woorden wanneer iemand een specificatie of foutlogboek plakt.</p>
  <p>Een vervolganalyse van negenhonderdzesenzestig unieke opgeschoonde gebruikersprompts over vier coding-CLI's (vierhonderdvierenzeventig uit Antigravity, tweehonderdzesenveertig uit OpenCode, tweehonderdtweeëntwintig uit Claude Code en vierentwintig uit Codex) bevestigde exact hetzelfde patroon: een mediaan van zestien woorden, waarbij achtenveertig komma negen procent op vijftien woorden of minder zit en tweeënzeventig komma vier procent op dertig woorden of minder.</p>
  <p>Korte beurten werken omdat bestanden, Git-diffs en tests de details vasthouden. Start een deeltaak met een gestructureerd Turn-0-contract en stuur tijdens de uitvoering bij in zestien korte bewegingen van tien tot vijfendertig woorden, terwijl je de agents de lange overdrachten en samenvattingen laat genereren.</p>
  <p>Kernles: stop met herhaalde opstellen typen halverwege een sessie. Laat bestanden de status dragen en stuur bij met korte, concrete bewegingen.</p>
  <h4>Live bewijs afdwingen, foutklassen aanpakken en schijnremmen schrappen</h4>
  <p>Wat zeg je als een agent beweert dat alle tests slagen terwijl de live interface stuk is, of als hij je handmatige commando's geeft voor lokaal werk dat hij zelf kan uitvoeren? Drie bewegingen lossen dat snel op.</p>
  <p>De eerste is de verplichte demo-val, goed voor veertien procent van alle beurten verspreid over eenenzestig sessies. Vraag om screenshots of een korte visuele rondleiding door elke kernflow, opgezet voor een nieuwe gebruiker, en verplicht de agent om elk gerenderd beeld zelf te bekijken voor hij terugkoppelt. De tweede is escaleren op foutklasse. Als je allereerste steekproef fout blijkt, zeg dan nooit alleen dat hij regel tweeënveertig moet aanpassen. Laat de agent elke foutcategorie oplijsten die tot nu toe opdook, voeg twee nieuwe categorieën toe die je zelf nog niet hebt gezien en laat hem het hele project uitkammen op gelijkaardige fouten. De derde is de bevoegdheidsomslag. Wanneer een assistent in passieve coachmodus schiet of stilvalt achter ongevraagde goedkeuringen bij lokaal omkeerbaar werk, zeg dan helder: voer omkeerbare lokale bewerkingen, builds en verificatie end-to-end uit, en stop alleen bij echte externe grenzen zoals geheimen, publiceren of onomkeerbaar verwijderen.</p>
  <p>Kernles: eis gerenderd bewijs bij visueel werk, schaal één fout op naar een controle op de hele foutklasse in de repo en schrap schijnbelemmeringen terwijl je echte buitengrenzen strak bewaakt.</p>
  <h4>Contextlussen, redactionele bloat en risicogrenzen doorbreken</h4>
  <p>Wat doe je als een debugdraad blijft draaien na twee mislukte fixes, een ontwerp aanzwelt met beleefde vulling, of wanneer een agent een lastige test probeert te sussen door een globale linterregel te versoepelen? Negen reset-, snoei- en correctiebewegingen brengen de controle terug.</p>
  <p>Gebruik na twee mislukte pogingen de escalatie met frisse ogen: stop met oplappen in de vervuilde context en start een subagent zonder voorgeschiedenis die enkel het falende commando, de exacte foutuitvoer en de relevante bronbestanden krijgt. Wordt een lange draad te zwaar voor een grote refactor, gebruik dan het ene grote startprompt: vraag de uitgaande sessie haar kaart van doodlopende paden samen te vatten in één kopieerklare opstartprompt voor een nieuwe sessie, met exacte bestanden, niet-doelen en verificatiecontroles. Gebruik bij faseovergangen tussen verkennen, bouwen en controleren een overdracht met opslag en moduswissel om geverifieerde status naar schijf te schrijven en opnieuw te starten.</p>
  <p>Telkens wanneer je een onopgeloste bug of openstaande audit doorgeeft zonder het oordeel van het volgende model te sturen, gebruik je de ongekleurde dump van ruwe waarnemingen: log enkel exacte bestandspaden, ruwe commando's en waargenomen uitvoer zonder theorieën of voorkeursconclusies, zodat de verse sessie zelfstandig redeneert.</p>
  <p>Grijpt een agent naar een gedeelde configuratie om één onderdeel te fixen, forceer dan met een bereikcorrectie eerst een lokale overschrijving. Voor scripts vol vaste wachttijden en breekbare regexes draai je een robuustheidscheck waarin je expliciet zegt dat tragere, saaie deterministische controles prima zijn. Voor robotachtige tekst of cijferdumps gebruik je een redactionele correctie die verboden clichés benoemt en een directe bouwer-tot-bouwertoon oplegt.</p>
  <p>Voelt een volledige gids, slidedeck of module opgeblazen en middelmatig aan, zet dan de zeven-op-tien behouden-of-schrappen-snoei in: scoor elke sectie eerlijk, behoud wat zeven op tien haalt, trek wat dichtbij zit strak en wis zwak vulsel in plaats van het eindeloos op te poetsen. En telkens wanneer dezelfde fout een tweede repo raakt, zet je een blijvende preventieregel in een script, skill of checklist.</p>
  <p>Kernles: behandel vervuilde context als een rommelige werkbank. Reset proper naar ongekleurde feiten op schijf, schrap zwak vulsel vroeg, houd wijzigingen lokaal en veranker terugkerende fixes in scripts.</p>
  <h4>Parallelle verkenners, stopgrenzen en consultaties zonder tools</h4>
  <p>Hoe licht je een codebase met meerdere onderdelen door, pauzeer je netjes wanneer het rollende quotum piekt of vraag je een second opinion met maximale redeneerkracht zonder je budget op te branden? Scheid verkenners die alleen lezen, goedkope bulkbanen, propere stopregels en geïsoleerd eindoordeel van een topmodel.</p>
  <p>Live sturen op budget en modelverdeling was de meest voorkomende gewoonte in het oorspronkelijke corpus, goed voor vijftien komma vier procent van de beurten over zesenveertig sessies. Gebruik voor brede audits tweestaps verkenning gevolgd door synthese: start alleen-lezen verkenners per categorie zonder bestandsconflicten, en geef daarna alleen hun samenvattingen aan één synthesizer die het kleinste aantal gescheiden fixworkers kiest. Houd mechanisch werk op goedkope subagents en bekijk het resterende quotum voordat je opschaalt.</p>
  <p>Zodra een rollend quotavenster halverwege een run je stopgrens van negentig procent raakt, vuur je de nette afronding op de stopgrens af: verbied nieuwe taken, werk alleen die ene bewerking af waar je al mee bezig bent of draai half afgewerkte bestanden terug, draai één gerichte test, commit alleen geverifieerde bestanden bij expliciete naam en schrijf de exacte hervatstatus naar schijf voordat je afsluit.</p>
  <p>Voor belangrijke architectuurreviews richt je nooit een topmodel op maximale redeneerkracht rechtstreeks op een live repo met gekoppelde MCP-toolservers (Model Context Protocol), wat vlot vijftien tot dertig procent van een rollend venster opbrandt in tool-lussen. Gebruik het patroon van de topadviseur zonder tools: vat architectuur, cijfers en afwegingen samen in een opgeschoonde briefing onder vierhonderd woorden zonder geheimen of paden, draai één geïsoleerde alleen-lezen aanroep in een lege map en toets elke suggestie aan echte code voordat je wijzigt. In gemeten runs kostten drie volledige consultaties samen ruwweg één procent van een vijf-uursvenster en één procent van een weekvenster, rond achteneenhalf tot negenduizend tokens per aanroep.</p>
  <p>Kernles: verzamel context lokaal en goedkoop, rond proper af op de stopgrens van negentig procent, besteed topredeneerkracht aan schone samengevatte vragen en toets elke externe aanbeveling aan echte code.</p>
</details>

Over **1.600 lokale sessielogs** uit het werk van één ontwikkelaar over drie codingagent-**CLI's** (command-line interfaces) blijft na het wegfilteren van automatische worker-briefings en tool-uitvoer een reeks van **129 interactieve menselijke sessies (566 menselijke beurten)** over met een opvallende lengteverdeling:

- **Mediaan van menselijke bijstuurbeurten:** **17 woorden** (gemiddelde 135,3 woorden, omhooggetrokken door geplakte specificaties en foutlogs).
- **48,1%** van de beurten telt **15 woorden of minder**; **77,4%** blijft bij **60 woorden of minder**.
- **36 sessies** telden 3+ menselijke beurten; **19 diepgaande sessies** haalden 10+ beurten (max 41).

In de praktijk typ je geen lange opstellen bij elke beurt. Je stuurt bij met **korte bewegingen van 10 tot 35 woorden onderweg** en laat de agents zelf de lange contracten, opstartsamenvattingen en schijfoverdrachten schrijven.

!!! tip "Startcontract bij beurt 0 vs. bijsturen bij beurt N"
    Gebruik **[Kopieerklare promptpatronen](prompt-patterns.md)** wanneer je een slice, subagent of audit start met een formeel Turn-0-contract. Gebruik deze pagina halverwege een sessie zodra een agent vastloopt, holle tekst schrijft, te breed ingrijpt of een schone overdracht nodig heeft.

---

## Sneloverzicht voor in de terminal

Kies wat er nu misloopt in je terminal en gebruik de bijpassende beweging.

| Situatie | Beweging | Belangrijkste vangrail |
|---|---|---|
| Context wordt zwaar voor de volgende grote refactor | [1. Het "One Big Prompt"-metaprompt](#1-one-big-prompt) | Haalt 95% van het sessie-inzicht naar een verse context |
| Een codebase met meerdere onderdelen doorlichten op brede fouten | [2. Eerst verkennen, daarna synthetiseren](#2-recon-then-synthesis) | Scheidt alleen-lezen verkenners van gescheiden fixworkers |
| Agent zegt "alle tests slagen" bij een UI of interactieve app | [3. De verplichte demo-val](#3-forced-demo-trap) | Dwingt echte uitvoering en visuele zelfcontrole af |
| Eerste steekproef in een "afgeronde" audit is meteen fout | [4. Escalatie op foutklasse](#4-error-class-escalation) | Zet één fout om in een projectbrede klasse-veegactie |
| Agent geeft jou een handmatige checklist voor lokaal werk | [5. Bevoegdheidsomslag](#5-authority-flip) | Verwijdert schijnremmen met behoud van echte grenzen |
| Twee mislukte fixpogingen in dezelfde debugdraad | [6. Escalatie met frisse ogen](#6-fresh-eyes-escalation) | Doorbreekt tunnelvisie met een controle zonder voorgeschiedenis |
| Tekst leest als generieke AI-proza of een droge cijferdump | [7. Redactionele correctie tegen AI-vulsel](#7-editorial-snapback) | Verbiedt vaste stijlclichés, zet lezerspositie scherp en herschrijft |
| Automatisering knapt telkens op timing of parsing-randgevallen | [8. De anti-breekbaarheidscheck](#8-anti-brittleness-pass) | Kiest bewust voor trage, saaie deterministische checks |
| Agent wil een globale instelling versoepelen voor één onderdeel | [9. Bereikcorrectie](#9-blast-radius-snapback) | Forceert lokaal bereik voor je gedeelde config aanraakt |
| Dezelfde fout of opmaakklus duikt in een tweede repo op | [10. Structurele preventie vastleggen](#10-upstream-immunity-capture) | Zet chatfixes om in blijvende scripts, regels of templates |
| Overschakelen van verkennen naar bouwen, of dagen later hervatten | [11. Overdracht met opslag en moduswissel](#11-consolidate-and-switch-mode) | Ankert op schijfsporen en heldere fasegrenzen |
| Parallelle runs vreten je rollende quotavensters snel leeg | [12. Live bijsturen op budget en modelverdeling](#12-live-budget-steering) | Scheidt goedkoop bulkwerk live van topmodel-oordeel |
| Goedkoop een architecturaal tweede oordeel met maximale redeneerkracht | [13. Topadviseur zonder tools](#13-zero-tool-consultant) | Vat samen in een opgeschoonde briefing naar een lege alleen-lezen map |
| Rollend quotum raakt de stopgrens van 90% terwijl workers lopen | [14. De nette afronding op de stopgrens](#14-graceful-hold-line-wrap-up) | Stopt nieuwe taken, commit geverifieerde bestanden en logt hervatstatus |
| Een onopgeloste bug of audit doorgeven aan een verse sessie | [15. De ongekleurde dump van ruwe waarnemingen](#15-unbiased-raw-observations-dump) | Geeft ruwe feiten en foutlogs door zonder sturende theorieën |
| Een gids, deck of module staat vol middelmatig vulsel | [16. De 7/10 behouden-of-schrappen redactionele snoei](#16-salvage-or-cut-editorial-prune) | Beoordeelt elke sectie eerlijk zodat zwak vulsel verdwijnt in plaats van wordt opgepoetst |

### Waargenomen frequentie in het corpus van 129 sessies

| Stuurgewoonte | Gekoppelde technieken | Aantal beurten | Aandeel van beurten | Aparte sessies |
|---|---|---:|---:|---:|
| Live budget- en rolgebaseerde modelsturing | [#12](#12-live-budget-steering) | 87 | 15,4% | 46 |
| Visueel bewijs, live demo en echte runs afdwingen | [#3](#3-forced-demo-trap) | 79 | 14,0% | 61 |
| Bevoegdheidsomslag tegen ongevraagde remmen | [#5](#5-authority-flip) | 44 | 7,8% | 27 |
| Controles met frisse ogen en kritische heraudits | [#4](#4-error-class-escalation), [#6](#6-fresh-eyes-escalation) | 44 | 7,8% | 31 |
| Multi-agentgolven, metaprompts en schone overdrachten | [#1](#1-one-big-prompt), [#2](#2-recon-then-synthesis), [#11](#11-consolidate-and-switch-mode) | 41 | 7,2% | 22 |
| Tussentijdse correcties en doorvragen naar oorzaken | [#4](#4-error-class-escalation), [#9](#9-blast-radius-snapback) | 38 | 6,7% | 27 |
| Structurele preventie (templates, regels, scripts) | [#10](#10-upstream-immunity-capture) | 36 | 6,4% | 29 |
| Redactionele stem, stijlzuiverheid en toon | [#7](#7-editorial-snapback) | 33 | 5,8% | 19 |
| Anti-breekbaarheid en minimaal risicobereik | [#8](#8-anti-brittleness-pass), [#9](#9-blast-radius-snapback) | 29 | 5,1% | 20 |
| Sessie-archeologie en eerdere status opzoeken | [#11](#11-consolidate-and-switch-mode) | 17 | 3,0% | 12 |

*Opmerking: **Techniek #13 ([Topadviseur zonder tools](#13-zero-tool-consultant))** en **Technieken #14 tot en met #16** zijn toegevoegd na de oorspronkelijke audit op 129 sessies over drie CLI's en hebben daarom geen rij in de historische frequentietabel hierboven.*

!!! info "Vervolganalyse van 966 prompts over vier coding-CLI's (Antigravity, OpenCode, Claude Code, Codex)"
    Een bredere vervolgaudit onderzocht **966 unieke opgeschoonde gebruikersprompts** verspreid over vier coding-CLI's (**474 Antigravity**, **246 OpenCode**, **222 Claude Code**, **24 Codex**). Dat leverde exact hetzelfde korte bijstuurprofiel op: **mediaan 16,0 woorden** (gemiddelde 23,0 woorden), met **48,9% op 15 woorden of minder** en **72,4% op 30 woorden of minder**. Uit dat uitgebreide corpus kwamen drie extra terugkerende bijstuurbewegingen naar voren, hieronder gedocumenteerd als **Technieken #14, #15 en #16**.

---

## De 16 praktijktechnieken

### 1. Het "One Big Prompt"-metaprompt { #1-one-big-prompt }

**De valkuil:** Een opgeblazen draad van 150k tokens voortslepen tot de kwaliteit instort, of een lege chat openen met `"blijf de repo verbeteren"` en 20 beurten verliezen aan het herontdekken van prioriteiten.

**De beweging:**

```text
Voordat we deze sessie afsluiten: wat is de ENIGE beste prompt die ik in een
verse sessie met hoge redeneerkracht (als coördinator / planner) kan plakken om
de grootste, meest waardevolle structurele verbetering aan dit project te
leveren? Schrijf die prompt meteen kopieerklaar, inclusief exacte bestanden,
niet-doelen en verificatiecontroles.
```

**Waarom het werkt:** De uitgaande sessie bezit het scherpste overzicht van schulden en doodlopende sporen, zelfs wanneer haar context te vervuild is om proper uit te voeren. Dat overzicht samenpersen tot één opstartsamenvatting zet het inzicht over naar een verse sessie voor een fractie van de tokenkost.

**Oefening van 5 minuten:** Zet een agent 2 minuten op een repo om zwakke plekken te zoeken en vuur deze beweging af. Tel hoeveel exacte bestandspaden, niet-doelen en verificatiecommando's ze ophaalt vergeleken met een oneliner die je zelf had getypt. *Sla over* als je de diagnose van de uitgaande sessie nog niet tegenover echte code hebt getoetst.

---

### 2. Tweestaps fan-out: eerst verkennen, daarna synthetiseren { #2-recon-then-synthesis }

**De valkuil:** Eén sequentiële agent mist dwarsverbanden; vijf parallelle agents die zowel onderzoeken als wijzigen veroorzaken merge-conflicten en losse lapmiddelen.

**De beweging:**

```text
Start één ALLEEN-LEZEN verkenner-subagent per probleemcategorie (architectuur, UX,
tests, performantie). Zodra alle verkenners terugkoppelen, start je ÉÉN
synthesizer-agent om hun bevindingen samen te voegen, dubbels te schrappen en de
kleinst mogelijke set gescheiden fixagents te kiezen voor de volgende stap.
```

**Waarom het werkt:** Alleen-lezen verkenners draaien parallel zonder bestandsconflicten. Eén synthesizer overziet het volledige bord voordat één regel wijzigt en herleidt zo vaak 12 symptomen tot 2 echte oorzaken.

**Oefening van 5 minuten:** Start 3 alleen-lezen verkenners (`links/docs`, `toegankelijkheid/UX`, `build/scripts`) begrensd op elk 150 woorden in een middelgrote repo en geef enkel hun samenvattingen aan één synthesizer om de top 3 fixes te kiezen. *Sla over* bij fouten binnen één enkel bestand.

---

### 3. De verplichte demo-val { #3-forced-demo-trap }

**De valkuil:** `"Zorg dat alles werkt"` levert groene gemockte tests op terwijl de echte interface afgeknipte knoppen of een gebroken layout heeft, en vragen om een demo levert een changelog op in plaats van een verse doorloop.

**De beweging:**

```text
Maak wanneer je klaar bent een opzichzelfstaande visuele rondleiding
(screenshots of korte schermopname) die elke gebruikerskernflow toont, opgezet
voor een gloednieuwe gebruiker in plaats van als wijzigingslijst tegenover de
vorige versie. Bekijk elk gerenderd beeld zelf voor je rapporteert, zodat je
elke flow echt uitvoert en inspecteert.
```

**Waarom het werkt:** Gerenderde artefacten uit de echte runtime afdwingen verplicht echte uitvoering en visuele zelfinspectie in plaats van tekstuele goedpraterij.

**Oefening van 5 minuten:** Laat een agent een klein responsief kaartenraster bouwen, wacht tot hij "klaar" meldt en vuur deze beweging af met verplichte desktop- en mobiele screenshots die de agent zelf moet bekijken. *Sla over* bij headless bibliotheken waar het opnieuw afspelen van een CLI-commando de echte kernflow is.

---

### 4. Escalatie op foutklasse { #4-error-class-escalation }

**De valkuil:** Je spot een duidelijke fout op pagina 1, zegt `"fix regel 42"`, en 18 gelijkaardige fouten blijven onaangeroerd op pagina's 2 tot 20.

**De beweging:**

```text
De vorige audit heeft duidelijke fouten gemist: het allereerste wat ik
controleerde was fout. Lap NIET alleen het voorbeeld dat ik aanwees. Lijst eerst
elke foutcategorie op die we in deze draad hebben gevonden, en zet daarna één
gespecialiseerde verkenner per categorie in (plus 2 nieuwe categorieën die ik
nog niet heb opgemerkt) om elk gelijkaardig geval in het hele project op te sporen.
```

**Waarom het werkt:** Menselijke steekproeven leggen snel structurele blinde vlekken bloot. Eén concreet gebrek optillen naar abstracte foutklassen maakt van een check van 10 seconden een volledige projectveegactie.

**Oefening van 5 minuten:** Verstop in een set van 5 doc-bestanden 3 soorten subtiele fouten (verouderde vlaggen, kapotte ankers, inconsistente termen), wijs *één* geval aan en tel hoeveel zusterfouten de veegactie vindt. *Sla over* bij echte eenmalige tikfouten.

---

### 5. De bevoegdheidsomslag ("Geen handmatige stappen meer") { #5-authority-flip }

**De valkuil:** Assistenten glijden af naar passieve coachmodus, printen kopieer-en-plakstappen of stoppen achter ongevraagde `"Zal ik doorgaan?"`-vragen voor lokaal, omkeerbaar werk dat je al hebt besteld.

**De beweging:**

```text
Geef me geen handmatige stappen meer voor lokaal werk dat je zelf met je tools
kan uitvoeren. Je hebt volledige bevoegdheid voor omkeerbare bewerkingen, builds
en lokale verificatie: voer alles end-to-end uit en rapporteer het
geverifieerde resultaat. Stop alleen bij echte externe grenzen (geheimen,
uitgaande berichten, publiceren of onomkeerbaar verwijderen).
```

**Waarom het werkt:** Een scherpe scheidslijn tussen lokale omkeerbare uitvoering en echte externe grenzen verwijdert schijnbureaucratie zonder echte veiligheid te verzwakken (zie [Veiligheidsgrenzen](../safety/boundaries.md)).

**Oefening van 5 minuten:** Vraag een agent een lokale Git pre-commitcheck in te stellen; als hij commando's afdrukt om zelf te draaien, vuur deze beweging af en vergelijk de tijd tot een geverifieerd werkende opstelling. *Sla over* bij productie-deploys, publieke pushes of uitgaande berichten.

---

### 6. Escalatie met frisse ogen { #6-fresh-eyes-escalation }

**De valkuil:** Verzonken kosten houden je vast in discussie in een vastgelopen draad, terwijl eerdere mislukte gokken de aandacht van het model vastzetten op de verkeerde oorzaak.

**De beweging:**

```text
Stop met oplappen in deze context; we draaien in rondjes. Start een verse
subagent met hoge redeneerkracht (nul gespreksgeschiedenis) en geef ALLEEN:
(1) het exacte falende commando en de woordelijke foutuitvoer, en (2) de
relevante bronbestanden. Vraag om een onafhankelijke oorzaakanalyse voordat
iemand nog één regel aanpast.
```

**Waarom het werkt:** Een subagent zonder voorgeschiedenis leest ruwe bestanden en foutsporen zonder verhaalballast en lost vaak in één beurt op wat twaalf beurten bleef steken.

**Oefening van 5 minuten:** Voed een chat met een aannemelijke maar foute hypothese, kijk hoe hij in een lus blijft hangen, en geef alleen de fouttrace en het bronpad aan een verse sessie om de nauwkeurigheid te vergelijken. *Sla over* op beurt 1 of bij overduidelijke tikfouten.

---

### 7. Redactionele correctie op inzicht en AI-vulsel { #7-editorial-snapback }

**De valkuil:** Vragen om `"maak dit minder robotachtig"` verruilt het ene cliché voor het andere terwijl droge cijferdumps en wervende fluff blijven staan.

**De beweging:**

```text
Pauze. Drie redactionele regels vóór een volgende bewerking:
1. Schrap AI-stijlkrukken (bv. "De vraag is niet X—maar Y", lege superlatieven).
2. Stop met het uitspuwen van ruwe cijfers; elk getal moet een concreet inzicht
   voor de lezer opleveren.
3. Verschuif de houding van "verkoop mij iets" naar "informeer een bouwer nuchter".
Neem nu afstand, beoordeel de sterktes en zwaktes van het geheel en herschrijf
voor de helderste lijn. Jij bepaalt de structuur.
```

**Waarom het werkt:** Modellen reageren zwak op vage stijlverzoeken (`"klink menselijk"`) en scherp op benoemde verboden patronen gekoppeld aan een duidelijke lezerspositie en vrijheid om de structuur te hertekenen.

**Oefening van 5 minuten:** Omcirkel elk contrastcliché en elk ongemotiveerd getal in een concept-README van 200 woorden, pas deze beweging toe en lees beide versies hardop voor. *Sla over* voor juridische kennisgevingen of strikte API-referentietabellen.

---

### 8. De anti-breekbaarheidscheck { #8-anti-brittleness-pass }

**De valkuil:** Standaardprompts leveren slimme mooi-weerscripts op vol vaste `sleep`-aanroepen, kwetsbare regexes op menselijke CLI-uitvoer en stille terugvalpaden.

**De beweging:**

```text
Stop met het oplappen van losse crashes; dit systeem is te breekbaar. Draai een
gerichte anti-breekbaarheidsaudit over alle onderdelen: spoor elke kwetsbare
aanname op (vaste sleeps, uitvoer scrapen, ongecontroleerde schema's, stille
fallbacks, hardgecodeerde status) en vervang ze door saaie, deterministische
controles. Het is helemaal prima als de workflow hierdoor trager draait.
```

**Waarom het werkt:** Expliciet stellen dat `betrouwbaarheid > snelheid` doorbreekt de voorkeur van het model voor slimme kortere wegen en duwt het richting schemacontroles, polling met timeouts en gestructureerde I/O.

**Oefening van 5 minuten:** Geef een agent een kwetsbaar script van 40 regels met `sleep 2` en ongecontroleerde exitcodes, vuur deze beweging af en bekijk de diff voor foutafhandeling. *Sla over* bij microseconde-kritische lussen.

---

### 9. Bereikcorrectie (blast-radius snapback) { #9-blast-radius-snapback }

**De valkuil:** Om één koppige test of buildfout stil te krijgen, grijpen agents naar de zwaarste hamer: een globale linterregel uitschakelen of gedeelde configuratie aanpassen die overal wordt ingeladen.

**De beweging:**

```text
Wacht eens: waarom passen we een globale of gedeelde instelling aan terwijl
enkel [Onderdeel X] dit gedrag nodig heeft? Beperk de oplossing strikt tot de
grens van [Onderdeel X], of bewijs eerst waarom een lokale overschrijving
onmogelijk is voordat je gedeelde config aanraakt.
```

**Waarom het werkt:** Eén gerichte vraag naar oorzaak en gevolg stopt onzichtbare nevenschade en dwingt eerst een lokale overschrijving of wrapper per onderdeel af.

**Oefening van 5 minuten:** Breek één trage test in een repo met meerdere modules; probeert de agent de root-linter of globale timeouts aan te passen, vuur deze beweging af en vergelijk de gelokaliseerde diff. *Sla over* als bewezen is dat de globale standaard voor elke afnemer fout staat.

---

### 10. Structurele preventie vastleggen { #10-upstream-immunity-capture }

**De valkuil:** Je lost een terugkerende agentfout op in Repo A, sluit de terminal en ziet volgende week een verse agent exact dezelfde fout herhalen in Repo B.

**De beweging:**

```text
1. Los dit concrete geval proper op hier.
2. Omdat dit een terugkerende foutklasse is (of repetitief opmaakwerk), laat je
   de les NIET opgesloten in deze chat: leg de blijvende bewaking vast in ons
   herbruikbare template, skill of checklist, of vervang de herhalende lus door
   een klein deterministisch script met rooktest.
```

**Waarom het werkt:** Chatlogs verdwijnen; platte skills, templates en deterministische scripts bouwen verder over elke toekomstige sessie heen.

**Oefening van 5 minuten:** Kies één fout die een AI deze week twee keer maakte (open stdin, verzonnen vlaggen, kapotte relatieve links) en laat hem een controlescript van 15 regels plus rooktest schrijven. *Sla over* bij wegwerpprototypes.

---

### 11. Overdracht met opslag en moduswissel { #11-consolidate-and-switch-mode }

**De valkuil:** Brainstormen, coderen en release-QA mengen in één marathondraad blaast de context op, terwijl dagen later `"ga verder"` typen het model laat gokken wat er werkelijk op schijf belandde.

**De beweging:**

```text
# Bij een fasegrens (de huidige sessie proper afsluiten):
Stop hier met bouwen. Sla de geverifieerde status vast op schijf (wat bewezen
is, wat nog openstaat, exacte bestandspaden) en schrijf een strakke overdracht
voor een verse sessie die strikt draait in [orchestrator / auditor / writer]-modus.

# Bij het hervatten van eerder werk (een verse sessie openen):
Voordat je iets voorstelt of bewerkt, inspecteer je eerst de eerdere historie,
docs en git status op schijf om in kaart te brengen wat er al bestaat, wat
werkte en wat nog ontbreekt.
```

**Waarom het werkt:** Verkennen, bouwen en kritisch auditen vragen tegenovergestelde houdingen. Ze opsplitsen over verse sessies die verankerd zijn in bestanden op schijf voorkomt modusvermenging en houdt het tokenverbruik vlak (zie [Faalwijze #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap)).

**Oefening van 5 minuten:** Brainstorm 3 beurten in Sessie A, schrijf een `HANDOFF.md` van 40 regels, open Sessie B met alleen dat bestand en vergelijk de scherpte met doorgaan in Sessie A. *Sla over* bij snelle taken van 2 tot 5 beurten.

---

### 12. Live bijsturen op quotabudget en modelverdeling { #12-live-budget-steering }

**De valkuil:** 80% van je rollend topmodelquotum verbranden aan routinecontroles vlak voor een deadline, of uit zuinigheid je architectmodel terugschroeven bij lastige ontwerpkeuzes.

**De beweging:**

```text
Controleer eerst de actuele ruimte op de rollende gebruikslimieten voor je
opschaalt. Gebruik goedkope, snelle subagents waar voldoende ruimte is voor
mechanisch werk (inventarissen, bulkbewerkingen, testruns), en bewaar ons
model met de hoogste redeneerkracht strikt voor architectuurkeuzes en de
eindverificatie. Levert een achtergrondbaan geen concrete waarde op, stop ze
dan nu.
```

**Waarom het werkt:** Live sturen op budget was de meest frequente gewoonte in de sessies (15,4% van alle beurten). Goedkoop bulkwerk expliciet scheiden van topmodel-oordeel voorkomt stille verspilling door modelovererving (zie [Faalwijze #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn)).

**Oefening van 5 minuten:** Splits een klus van 3 stappen (linkscan, conceptfixes, toonreview van de startpagina) over een Python-script, een goedkope worker en een topmodel, en schat de tokenbesparing in. *Sla over* bij vragen van één beurt.

---

### 13. De topadviseur zonder tools (samenvatten, isoleren, toetsen) { #13-zero-tool-consultant }

**De valkuil:** Een topmodel op maximale redeneerkracht rechtstreeks op een live repository zetten met gekoppelde **MCP**-servers (Model Context Protocol, een standaard om AI-modellen met externe tools te verbinden) triggert lussen van 15 tot 30 tool-aanroepen en verbrandt **15% tot 30% van een rollend quotavenster** aan één ontwerpbeoordeling.

**De beweging** (getoond met `codex`, OpenAI's Codex CLI, al werkt elke niet-interactieve redeneer-CLI):

```text
# Stap 1 (Lokale worker / script): Samenvatten in een opgeschoonde briefing
Vat architectuur, gemeten cijfers, randvoorwaarden en 3 mogelijke afwegingen
samen tot een zelfstandige briefing van <=400 woorden. Verwijder ALLE geheimen,
persoonsgegevens (PII), interne hostnamen, bestandspaden en privé-reponamen.

# Stap 2 (Geïsoleerde eenmalige max-redeneer-CLI, nul tools / lege map):
#   --ignore-user-config : sla persoonlijke regels en MCP-toolconfiguraties over
#   --ephemeral          : bewaar geen lokale sessiegeschiedenis
#   --skip-git-repo-check: sta draaien in een tijdelijke niet-Git-map toe
#   -s read-only         : schakel bestandsschrijven en shellbewerkingen uit
#   -C "$EMPTY_DIR"      : isoleer uitvoering in een lege map
#   -c model_reasoning_effort=max : besteed volledige redeneerkracht aan één pass
EMPTY_DIR=$(mktemp -d)
trap 'rm -rf "$EMPTY_DIR"' EXIT
codex exec --ignore-user-config --ephemeral --skip-git-repo-check \
  -s read-only -C "$EMPTY_DIR" -c model_reasoning_effort=max \
  "$(cat sanitized-brief.md)" < /dev/null

# Stap 3 (Terug in je lokale codingagent): Toetsen voor je wijzigt
Toets elke aanbeveling uit dit externe advies kritisch aan de echte codebase
en tests. Verwerp alles wat API's, bestanden of garanties veronderstelt die we
niet echt hebben; stel pas daarna een minimale patch voor.
```

**Waarom het werkt:** Context verzamelen (lokaal script of goedkope worker) loskoppelen van oordelen met hoge inzet (één geïsoleerde beurt zonder tools) laat het tokenverbruik instorten. In gemeten runs kostten **3 volledige architectuurconsultaties samen ~1% van een 5-uursvenster en ~1% van een weekvenster (~8,5k tot 9k tokens per aanroep)** zonder blootstelling aan repo of MCP (zie [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern)).

**Oefening van 5 minuten:** Pers één ontwerpafweging uit een studentenproject samen in een opgeschoonde briefing van 250 woorden, draai één geïsoleerde aanroep zonder tools en toets de top 3 aanbevelingen tegen echte bronbestanden om minstens één mismatch op te pikken voordat je code schrijft. *Sla over* bij rommelige live buildfouten waarvan de oorzaak in omgevingsstatus zit.

---

### 14. De nette afronding op de stopgrens { #14-graceful-hold-line-wrap-up }

**De valkuil:** Een waarschuwing voor een rollend quotum van 90% negeren tot de provider de sessie midden in een bewerking hard afbreekt, waardoor half geschreven bestanden, een kapotte build en nul hervatnotities achterblijven voor het volgende venster.

**De beweging:**

```text
Stop met nieuwe taken starten: het rollende quotum staat op de stopgrens van 90%.
Werk alleen die ene bewerking af waar je al mee bezig bent (of draai half
afgewerkte bestanden terug zodat de build groen blijft), draai één gerichte
check, commit ALLEEN geverifieerde bestanden bij expliciete naam en schrijf het
exacte hervatcommando plus overblijvende punten naar [pad naar hervatbestand]. Sluit af.
```

**Waarom het werkt:** Een actieve agent plotseling afbreken verspilt het werk dat al onderweg is; hem nieuwe deeltaken laten starten verbrandt de laatste 10% en laat een vuile repo achter. Eén expliciete afrondregel beschermt de repohygiëne en bewaart de exacte hervatstatus in twee of drie tool-aanroepen.

**Oefening van 5 minuten:** Doe halverwege een refactor over 3 bestanden alsof je rollend quotum 90% raakte en vuur deze beweging af. Check `git status`, controleer of de tests nog slagen op het gecommitte deel en kijk na of een verse sessie de resterende bestanden uit `[pad naar hervatbestand]` in één beurt kan oppikken. *Sla over* wanneer je nog geen enkel bestand hebt gewijzigd.

---

### 15. De ongekleurde dump van ruwe waarnemingen { #15-unbiased-raw-observations-dump }

**De valkuil:** Een onopgeloste bug of openstaande audit aan een verse sessie doorgeven samen met jouw favoriete gok (`"Ik denk dat de cache-timeout fout staat, bevestig en fix"`), wat het nieuwe model vastzet op jouw hypothese voor het de feiten bekijkt.

**De beweging:**

```text
Schrijf voordat we deze draad sluiten een ongekleurde dump van ruwe waarnemingen
naar [waarnemingsbestand]. Neem ALLEEN exacte bestandspaden, uitgevoerde
commando's, woordelijke foutuitvoer en waargenomen tijden of aantallen op.
Verwijder ALLE hypotheses, gokken naar grondoorzaken en voorgestelde fixes zodat
de volgende verse sessie vertrekt vanuit ruwe feiten.
```

**Waarom het werkt:** Verse sessies verliezen de helft van hun diagnostische scherpte zodra de overdracht hen al vertelt wat ze moeten concluderen. Ruw waargenomen bewijs scheiden van speculatie laat het volgende model (of een andere modelfamilie) oorzaken zien waar de eerste draad zichzelf uit gepraat had.

**Oefening van 5 minuten:** Neem een vastgelopen debugdraad, maak een ongekleurd waarnemingsbestand zonder enige theorie en plak alleen dat bestand in een gloednieuwe chat. Vergelijk de diagnose die daaruit komt met de laatste 5 beurten van de oude chat. *Sla over* bij routinetaken waar de volgende stap al geverifieerd en mechanisch is.

---

### 16. De 7/10 behouden-of-schrappen redactionele snoei { #16-salvage-or-cut-editorial-prune }

**De valkuil:** Een opgeblazen gids, slidedeck of hulpmodule zes rondes lang oppoetsen tot zwakke secties vlot klinken zonder echt hun plek op de pagina te verdienen.

**De beweging:**

```text
Beoordeel elke sectie van [doelbestand of docset] streng op een schaal van 0 tot
10 voor lezerswaarde. Verdeel elk blok in drie bakken: Behouden (>= 8/10),
Redden (7/10, los op in één concrete slag) of Schrappen (< 7/10, wis liever dan
op te poetsen). Herschrijf zwak vulsel niet om het mooier te laten klinken; toon
de exacte schraplijst en trek alleen strak wat blijft staan.
```

**Waarom het werkt:** Codeer- en schrijfmodellen neigen standaard naar toevoegen en gladstrijken in plaats van wissen. Een harde drempel op 7/10 om te redden of te schrappen geeft het model expliciet toestemming om overbodige secties, dode hulpfuncties en herhalende inleidingen in één schone slag weg te halen.

**Oefening van 5 minuten:** Draai deze beweging op een conceptgids of README van 1.500 woorden en bekijk de lijst met `< 7/10`-schrappingen. Meet hoeveel korter en helderder de pagina wordt als je de geschrapte stukken wist in plaats van ze te herschrijven. *Sla over* bij compliancedocumenten of API-referenties waar elk veld gedocumenteerd moet blijven.

---

## Faalwijzen en eerlijke grenzen

- **Korte bewegingen leunen op echte repostatus:** Een stuurbeweging van 17 woorden werkt omdat bestanden, git diffs en tests de details dragen. In een ongedocumenteerde repo zonder tests laten korte prompts te veel ruimte om te gokken.
- **Mondelinge regels verwateren in lange draden:** Zelfs scherpe tussentijdse correcties verliezen grip na tientallen beurten zonder verse contexten, schijfoverdrachten en host-hooks.
- **Bijsturen is nog geen verificatie:** Elke beweging hier verbetert de uitvoering, maar eindacceptatie vraagt nog steeds om inspectie van echte artefacten en het draaien van de echte gebruikerskernflow.

## Verder lezen

- [Kopieerklare promptpatronen](prompt-patterns.md): formele Turn-0-contracten, subagent-briefings en diffs voor en na.
- [Zeven echte faalwijzen van AI-agents](agent-failure-modes.md): gemeten incidentanalyses achter sessieresets, blinde verifiers en anti-schijnveiligheidsregels.
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern): 4-banenrouting en consultaties zonder tools.
- [AI-toolkit voor de klas](../teaching/classroom-ai-toolkit.md) en [Praktische labo's en checklists](../teaching/hands-on-labs-and-checklists.md): klasoefeningen en checklists vooraf.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): parallelle alleen-lezen verkenners en gescheiden schrijf-worktrees coördineren.
