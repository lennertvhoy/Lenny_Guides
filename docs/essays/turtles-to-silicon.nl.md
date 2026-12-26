---
title: "Van onder tot boven: van ChatGPT naar logische poorten"
description: Een helder mentaal model dat één prompt volgt van het chatvenster en tokens tot attention, GPU-geheugenbandbreedte en transistoren in silicium, en weer terug omhoog.
lang: nl
---

# Van onder tot boven: van ChatGPT naar logische poorten

Stel dat de chatbot je deze zin geeft.

> De bibliotheek zal maandag de hele dag gesloten zijn.

Je typt **“Maak het korter.”** Een mogelijk antwoord is **“Bibliotheek maandag gesloten.”**

Met “het” bedoel je de zin hierboven. De app kan die zin meegeven wanneer ze het model om een antwoord vraagt. Begin je een nieuwe chat zonder eerdere berichten of opgeslagen informatie, dan ontbreekt de tekst die je wilt inkorten.

We volgen dit voorbeeld van het chatvenster tot bij de chip en terug. Je hoeft geen wiskunde te kennen of te kunnen programmeren.

**Bij de opname.** Je hoort één manier om een gesprek aan een model door te geven. Sommige diensten bewaren eerdere berichten of hergebruiken berekeningen. Een token, een stukje invoer voor het model, kan ook één teken zijn.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3"
  data-key="lg-turtles-to-silicon"
  data-title="From Stateless Chat Loop Down to GPU Memory Bandwidth"
  data-duration="358.7"
  data-chapters='[{"title":"Stateless APIs and Goldfish With PhDs","start":0.0,"end":72.93},{"title":"Tokens, Embeddings, and Attention Without Magic","start":72.93,"end":196.59},{"title":"Why GPU Inference Hits Memory Bandwidth First","start":196.59,"end":277.1},{"title":"Down to Silicon and Back Up to Human Judgment","start":277.1,"end":358.7}]'>
  <p class="lvh-audio-fallback">Audiogids [EN]: <a href="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3">Download MP3</a> (schakel JavaScript in voor hoofdstukbediening).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Volledig audiotranscript lezen (vertaald uit het Engels)</summary>
  <h4>Stateless API's en goudvissen met een doctoraat</h4>
  <p>Wanneer een chatassistent nog weet wat je tien minuten geleden typte, waar zit dat geheugen dan? Niet in het neurale netwerk.</p>
  <p>Een LLM API-endpoint is stateless. Tussen je tweede en derde bericht zijn de modelgewichten alweer vergeten dat je bestond. Alle schijnbare continuïteit komt uit de omkadering errond: je browsertabblad of terminal-CLI bundelt de systeemprompt, tooldefinities, opgevraagde bestanden en het volledige gesprek tot nu toe, en stuurt dat alles in één vers HTTP-verzoek door. Omdat contextvensters eindig zijn, vallen oudere beurten uiteindelijk weg of vat een andere prompt ze samen.</p>
  <p>Op zichzelf gedragen modelgewichten zich als goudvissen met een doctoraat: enorme statische kennis die tijdens de training werd bevroren, maar nul live geheugen tenzij platte bestanden, databanken of harnezen die toestand telkens weer in het volgende verzoek meenemen.</p>
  <p>Kernles: een chat geeft een model geen blijvend geheugen. Continuïteit leeft in bestanden en omkadering buiten de gewichten, en daarom wint toestand in platte bestanden het van vertrouwen op chatgeschiedenis.</p>
  <h4>Tokens, embeddings en attention zonder magie</h4>
  <p>Wat gebeurt er met je prompt zodra die op de server aankomt? Tekst verandert in gehele getallen, coördinaten en gewogen contextroutering.</p>
  <p>Eerst snijdt een tokenizer tekst in stukjes woord (subwords) uit een vaste woordenschat van ongeveer tweeëndertigduizend tot honderdachtentwintigduizend items en vervangt elk stukje door een geheel getal. Gewone Engelse woorden krijgen één ID; zeldzame woorden, inspringing en niet-Engelse woorden worden opgesplitst in fragmenten. Omdat het model nooit losse tekens ziet, loopt letters tellen in een woord makkelijk mis, en bespaart het strippen van rommelige HTML meteen tokens.</p>
  <p>Daarna zoekt een embedding-tabel bij elk ID een dichte vector van zwevendekommagetallen op, zodat verwante tokens dicht bij elkaar liggen en richtingen in die ruimte patronen coderen zoals enkelvoud tegenover meervoud of code tegenover proza. Vervolgens draaien tientallen gestapelde transformer-lagen self-attention zodat woorden als bank of run betekenis krijgen uit hun omgeving. Elk token projecteert naar een Query die vraagt wat het nodig heeft, een Key die aankondigt wat het aanbiedt, en een Value die signaal doorgeeft. Queries matchen tegen eerdere Keys bepaalt hoe sterk een voornaamwoord op positie veertig betekenis ophaalt bij een zelfstandig naamwoord op positie vier. Een feed-forward laag verwerkt elke positie en telt het resultaat op bij een doorlopende residual stream.</p>
  <p>Na tweeëndertig, vierenzestig of ruim tachtig lagen scoort de eindvector elk token in de woordenschat, kiest een sampler één volgend token, plakt dat achteraan en draait de volledige berekening opnieuw. Merk op wat ontbreekt: er is geen interne feitencontrole, geen simulator en geen alarm wanneer het model gokt.</p>
  <p>Kernles: hallucinaties zijn geen liegende persoonlijkheden, maar waarschijnlijke vervolgtokens zonder vaste grond in de context.</p>
  <h4>Waarom GPU-inferentie eerst tegen geheugenbandbreedte aanloopt</h4>
  <p>Wanneer je lokaal een model draait op je eigen GPU, wat bepaalt dan je tokens per seconde? De meeste ontwikkelaars gokken op ruwe rekenkracht. In werkelijkheid wordt het uitsturen van één tekststroom meestal begrensd door geheugenbandbreedte.</p>
  <p>Het inlezen van een prompt verwerkt alle invoertokens tegelijk via matrix-op-matrix-berekeningen die de rekenkernen goed bezighouden. Generatie van één token per keer werkt anders: voor elk afzonderlijk token moet de GPU tientallen gigabytes aan gewichten uit het VRAM langs zijn rekeneenheden streamen, per gewicht relatief weinig rekenwerk doen en één nieuw schijfje toevoegen aan de KV-cache met eerdere Keys en Values zodat die niet opnieuw berekend hoeven te worden.</p>
  <p>Daarom versnelt het kwantiseren van een model van zestienbits zwevendekommagetallen naar vierbits gewichten lokale generatie zo sterk. Dat komt niet door exotische vierbits wiskunde, maar omdat je het VRAM-verkeer met de helft tot drie kwart terugbrengt. En daarom smelten inferentieruntimes bewerkingen samen in strakke GPU-kernels zodat threads aan het werk blijven in plaats van te wachten op geheugenlezingen.</p>
  <p>Kernles: voor lokale generatiesnelheid tellen VRAM-bandbreedte en gewichtsgrootte veel zwaarder dan theoretische piekrekenkracht.</p>
  <h4>Tot op het silicium en weer terug naar menselijk oordeel</h4>
  <p>Pel je de GPU-kernel weg, dan kom je uit bij instructieplanning, hardware multiply-accumulate-eenheden, statische RAM-caches en miljoenen NAND-, NOR- en flip-flop-poorten die in silicium geëtst zijn.</p>
  <p>Elke zwevendekomma-optelling in een attention head schakelt fysieke CMOS-transistoren om op gigahertzsnelheden, verplaatst elektrische lading, botst op weerstand en zet vermogen om in warmte. Dat zie je rechtstreeks terug in diagnostiek: wanneer uitgedroogde koelpasta een GPU thermisch laat afknijpen, of wanneer systeem-RAM op een traag terugvalprofiel draait, zakt je lokale inferentiesnelheid om puur fysische redenen.</p>
  <p>Volg de terugweg omhoog: schakelende transistoren draaien matrixkernels, kernels werken residual-vectoren bij, vectoren kiezen één subword-token, een stateless API streamt stukjes antwoord, een programma past bestanden aan of draait tests en een mens kijkt de diff na. Als je de lagen eronder kent, verwacht je geen magie meer van prompts en worden VRAM, temperatuur en quota gewoon concrete engineeringvariabelen.</p>
  <p>Kernles: abstracties laten je snel vooruitgaan, en weten wat eronder ligt laat je meteen zien wanneer een abstractie begint te lekken.</p>
</details>

## De volledige stapel (heen en terug)

```mermaid
flowchart TD
    L1["1. De app geeft de zin en je vraag door"]
    L2["2. De tekst wordt in stukjes verdeeld"]
    L3["3. Elk stukje krijgt een reeks getallen"]
    L4["4. Het model legt het verband met de vorige zin"]
    L5["5. Een processor rekent met die getallen"]
    L6["6. Transistoren schakelen om de berekeningen uit te voeren"]
    L7["7. De app toont de kortere zin"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Volgend bericht"| L1
```

---

## Laag 1 · Waar komt de zin vandaan? { #laag-1-het-chatvenster-en-goudvissen-met-een-doctoraat }

De **gewichten** van een model zijn getallen die het tijdens de training heeft geleerd. Bij een gewoon antwoord veranderen die getallen niet om de zin over de bibliotheek op te slaan. Het model gebruikt de informatie die voor dat antwoord beschikbaar is. Dat noemen we de **context**.

De app kan de eerdere zin opnieuw meesturen. De dienst kan ook zelf het gesprek bewaren en het relevante stukje ophalen. Via een **API** (application programming interface) vraagt de app een antwoord aan de dienst. Bij sommige diensten moet de app de voorgeschiedenis meegeven. Bij andere volstaat een verwijzing naar het opgeslagen gesprek.

Het **contextvenster** bepaalt hoeveel informatie het model tegelijk kan gebruiken. Valt de zin weg of ontbreekt hij in een samenvatting, dan is het weer onduidelijk waar “het” naar verwijst.

## Laag 2 · Van tekst naar tokens { #laag-2-tokens-geen-woorden }

Een **tokenizer** verdeelt tekst in stukjes die we **tokens** noemen. Elk stukje krijgt een nummer. Een token kan een heel woord zijn, een deel van een woord, één teken of zelfs een deel van de code waarmee de computer dat teken opslaat.

Zo kan “gesloten” één token zijn of bijvoorbeeld uiteenvallen in “ge” en “sloten”. Dat hangt af van de tokenizer. Tokens tellen is dus iets anders dan letters tellen. Ook spaties en leestekens kunnen de verdeling veranderen.

Tijdens het schrijven van een antwoord bewaren veel modellen tussenresultaten voor eerdere tokens in een tijdelijk geheugen, de **key-valuecache (KV-cache)**. Dat bespaart rekenwerk maar kost geheugen.

## Laag 3: Embeddings: woorden omzetten naar coördinaten

Computers kunnen niets zinnigs uitrekenen op willekeurige woordenboeknummers zoals woord `#15496`. De eerste tabel in het model is daarom een **embedding-opzoekmatrix**.

Elk geheel ID haalt een lange lijst zwevendekommagetallen op (een vector met duizenden dimensies). Zie het als elk tokenfragment een coördinaat geven in een meetkundige ruimte waarin tokens uit gelijkaardige contexten dicht bij elkaar liggen en richtingen relaties vastleggen zoals enkelvoud tegenover meervoud, codesyntax tegenover proza of formele tegenover losse toon.

Zodra tekst een stapel vectoren is geworden, is alles daaronder pure rekenkunde.

## Laag 4: Transformer-attention: context routeren

Een woord als `"bank"` of `"run"` krijgt een andere betekenis naargelang de omliggende tokens. **Self-attention** lost dat op over tientallen gestapelde lagen:

1. Elke tokenvector projecteert naar drie rollen: een **Query** (*waar ben ik naar op zoek?*), een **Key** (*wat bied ik aan?*) en een **Value** (*welk signaal geef ik door als er een match is?*).
2. Door elke Query te vergelijken met eerdere Keys ontstaan attention-gewichten die bepalen hoe sterk `"het"` op positie 40 zijn betekenis ophaalt bij `"server"` op positie 4.
3. Nadat attention context over posities heen mengt, bewerkt een feed-forward netwerk (een multi-layer perceptron, of **MLP**) elke positie afzonderlijk en telt het resultaat weer op bij een doorlopende **residual stream**.

Herhaal dat blok 32, 64 of meer dan 80 keer. In de laatste laag wordt de vector van het laatste token vermenigvuldigd met de woordenschatmatrix om elk mogelijk volgend token een score te geven. Een sampler kiest één token (strikt de hoogste score of met wat willekeur via temperature/top-p), plakt dat achteraan de reeks, **en draait de volledige doorrekening opnieuw** voor het volgende token.

Merk op wat er *niet* in die lus zit: er is geen aparte waarheidscontrole, geen live simulator en geen intern alarm wanneer het model gokt. Het spuwt simpelweg het statistisch meest aannemelijke volgende token uit, of dat nu klopt of een verzonnen bron, API-flag of logtijdstip is.

## Laag 5: Matrixvermenigvuldiging en GPU-kernels

Voor een GPU is inferentie bijna uitsluitend grote matrixvermenigvuldigingen (algemene matrix-matrixvermenigvuldiging, of `GEMM`, tijdens het inlezen van de prompt, en matrix-vectorvermenigvuldiging, of `GEMV`, tijdens het genereren van één token per keer) over miljarden 16-bits, 8-bits of 4-bits zwevendekommagetallen.

Hier zit de hardware-beperking die veel softwareontwikkelaars verrast: **tekst genereren wordt meestal begrensd door geheugenbandbreedte, niet door rekenkracht.**

Elke keer dat het model *één enkel token* uitstuurt, moet de GPU tientallen gigabytes aan gewichten vanuit het **VRAM** (GPU-videogeheugen) door zijn rekeneenheden pompen, relatief weinig rekenstappen per gewicht uitvoeren en één nieuw schijfje toevoegen aan de **KV-cache** (de opgeslagen Keys en Values van eerdere tokens zodat die niet steeds opnieuw berekend moeten worden).

Dat verklaart waarom:

- Een model kwantiseren van 16-bits zwevendekommavaarden (`FP16`) naar 4-bits gewichten (`Q4`) je lokale tokens per seconde zo sterk opkrikt: niet door exotische 4-bits wiskunde, maar omdat je het VRAM-verkeer met de helft tot drie kwart verkleint.
- Frameworks (`PyTorch`, `llama.cpp`, AMD's `ROCm`/`HIP`-GPU-stack, NVIDIA `CUDA`) bewerkingen samensmelten tot strakke **GPU-kernels** zodat duizenden threads bezig blijven in plaats van te wachten op geheugenlezingen.

## Laag 6: Logische poorten, silicium en warmte

Pel de GPU-kernel weg en je komt terecht bij instructieplanning, hardware multiply-accumulate-eenheden (MAC) en **SRAM** (snel statisch RAM rechtstreeks op de chip): miljoenen piepkleine schakelaars opgebouwd uit NAND-, NOR- en flip-flop-poorten die in silicium geëtst zijn.

Elke zwevendekomma-optelling in een attention head schakelt fysieke **CMOS**-transistoren (complementary metal-oxide-semiconductor) tussen spanningsniveaus op gigahertzsnelheden. Elke schakeling verplaatst elektrische lading, overwint weerstand en zet elektrisch vermogen om in warmte.

Dat merk je meteen bij lokale foutopsporing. Wanneer een GPU thermisch afknijpt omdat koelpasta is uitgedroogd, of wanneer systeem-RAM op een traag terugvalprofiel draait in plaats van zijn opgegeven bandbreedte, zakt je lokale inferentiesnelheid om puur fysische redenen. Op de onderste laag gehoorzamen software-abstracties nog altijd aan thermodynamica en koperbanen.

## Laag 7: Terug naar de oppervlakte

Het model kiest telkens een volgend token. De app zet de gekozen tokens om in tekst. Nu kun je nagaan of “Bibliotheek maandag gesloten” de belangrijkste informatie uit de oorspronkelijke zin behoudt.

De zes lagen onder het chatvenster volgen (vóór de terugkeer naar menselijk oordeel) loont op drie concrete manieren:

1. **Controleer de context.** Ontbreekt de oorspronkelijke zin? Geef hem dan opnieuw mee voor je om een kortere versie vraagt.
2. **Je mystificeert fouten niet meer.** Hallucinaties zijn geen "liegende persoonlijkheden", maar waarschijnlijke vervolgstappen wanneer feitelijk bewijs ontbreekt in de context.
3. **Je behandelt hardware en quota als concrete variabelen.** Lokale inferentiesnelheid, VRAM-budgetten, thermische marge en verschuivende quotavensters worden meetbare engineeringgrenzen in plaats van vage cloudmysteries.

Abstracties laten je snel werken zonder poortschema's uit het hoofd te kennen. Begrijpen wat eronder ligt laat je meteen merken wanneer een abstractie begint te lekken.

## Verder lezen

Een taalmodel kan een zin aanvullen zonder te weten wie op je netwerk mag. [Controleer een routerregel voor je die gebruikt](conscious-delegation.md).

- [Lokale TTS op AMD ROCm & VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Lokale AI versus frontier-cloudroutering](../local-ai/local-vs-cloud-routing.md)
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)
