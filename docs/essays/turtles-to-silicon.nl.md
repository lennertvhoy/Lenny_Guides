---
title: "Van onder tot boven: van ChatGPT naar logische poorten"
description: Een helder mentaal model dat één prompt volgt van het chatvenster en tokens tot attention, GPU-geheugenbandbreedte en transistoren in silicium, en weer terug omhoog.
lang: nl
---

# Van onder tot boven: van ChatGPT naar logische poorten

De meeste uitleg over moderne AI maakt een van twee fouten. Ofwel doet ze alsof er een denkend persoon in het chatvenster zit, ofwel begint ze meteen met matrixrekening en haakt iedereen af die gewoon een werkend mentaal model zocht.

De regel hier is **intuïtie vóór formules**. Je hoeft geen backpropagation-vergelijkingen uit het hoofd te leren om taalmodellen niet langer als magie te zien, net zoals je geen compiler hoeft te bouwen om te snappen wat een shell doet zodra je op Enter drukt. Je hoeft elke laag maar ver genoeg open te trekken om te zien wat ze verplaatst, opslaat en afweegt.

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
    L1["1. Chatvenster & Agent-runtime<br/>(HTTP-lus, systeemprompt, tools, herhaalde geschiedenis)"]
    L2["2. Tokenizer<br/>(Tekst opgesplitst in gehele subword-ID's)"]
    L3["3. Embeddings & Geometrie<br/>(ID's opgezocht als dichte float-vectoren)"]
    L4["4. Transformer-lagen & Attention<br/>(Q/K/V-contextweging + feed-forward lagen -> kansverdeling volgend token)"]
    L5["5. Matrixwiskunde & GPU-kernels<br/>(Matrixvermenigvuldiging die gewichten uit GPU-geheugen streamt)"]
    L6["6. Logische poorten & Silicium<br/>(Hardware-instructies, MAC-eenheden, transistoren, watt & warmte)"]
    L7["7. De terugweg omhoog<br/>(Gekozen token -> gedecodeerde tekst -> menselijk oordeel)"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Volgend token / volgende beurt"| L1
```

---

## Laag 1: Het chatvenster en "goudvissen met een doctoraat"

Begin bij het browsertabblad of je terminal-CLI. Wanneer je een bericht stuurt en de assistent lijkt te onthouden wat je tien minuten geleden zei, zit er niets in de modelgewichten zelf dat een gesprek vasthoudt in een werkgeheugen.

Een LLM API-endpoint is **stateless** (toestandsloos). Tussen je tweede en derde bericht is het model alweer vergeten dat je bestond. Elk schijnbaar geheugen wordt gebouwd door de **omkadering** errond:

- Je client bundelt de systeemprompt, tooldefinities, opgevraagde bestanden en de chatgeschiedenis tot nu toe, en verstuurt dat alles samen in één nieuw HTTP-verzoek.
- Omdat contextvensters eindig zijn, vallen oudere beurten na verloop van tijd weg of vat een aparte prompt ze samen.
- Op zichzelf gedragen modelgewichten zich als **goudvissen met een doctoraat**: enorme statische kennis die tijdens de training werd bevroren, en nul continuïteit tenzij platte bestanden, databanken of agent-omkadering de toestand telkens weer in het volgende verzoek injecteren.

## Laag 2: Tokens, geen woorden

Voordat het neurale netwerk ook maar één byte van je prompt aanraakt, snijdt een **tokenizer** (meestal Byte-Pair Encoding) de tekst in woordstukjes (*subword chunks*) en vervangt elk stukje door een geheel getal uit een vaste woordenschat (typisch 32.000 tot 128.000 items).

Gewone Engelse woorden krijgen meestal één ID; zeldzame woorden, codesymbolen, inspringing en Nederlandse of andere niet-Engelse woorden worden opgesplitst in fragmenten. Het model **ziet nooit afzonderlijke tekens**. Dat verklaart meteen een paar eigenaardigheden die mensen ten onrechte aanzien voor domheid:

- Letters tellen in een woord loopt makkelijk mis omdat het model één ondoorzichtig geheel getal binnenkrijgt, geen vijf losse letters.
- Spaties op het einde van een regel, gekrulde Unicode-aanhalingstekens of gecomprimeerde JSON verschuiven de tokengrenzen volledig en veranderen hoe het model patronen herkent.
- Elk token kost rekentijd en KV-cachegeheugen, waardoor navigatieruis uit HTML strippen voordat je een webpagina aan een model voert meteen rendeert.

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

Volg de stapel weer omhoog: schakelende transistoren draaien matrixkernels, kernels werken residual-vectoren bij, vectoren kiezen één subword-token, een stateless API streamt JSON-blokjes, een runner past een bestand aan of draait een test en een mens kijkt de diff na.

De zes lagen onder het chatvenster volgen (vóór de terugkeer naar menselijk oordeel) loont op drie concrete manieren:

1. **Je verwacht geen magie meer van prompts.** Weten dat het model een toestandsloze next-token-sampler is met een eindig contextvenster verklaart waarom pure promptregels wegslijten en waarom externe controles, platte tekstbestanden voor toestand en harde checks zo belangrijk zijn ([Bewust delegeren](conscious-delegation.md)).
2. **Je mystificeert fouten niet meer.** Hallucinaties zijn geen "liegende persoonlijkheden", maar waarschijnlijke vervolgstappen wanneer feitelijk bewijs ontbreekt in de context.
3. **Je behandelt hardware en quota als concrete variabelen.** Lokale inferentiesnelheid, VRAM-budgetten, thermische marge en verschuivende quotavensters worden meetbare engineeringgrenzen in plaats van vage cloudmysteries.

Abstracties laten je snel werken zonder poortschema's uit het hoofd te kennen. Begrijpen wat eronder ligt laat je meteen merken wanneer een abstractie begint te lekken.

## Verder lezen

- [Bewust delegeren](conscious-delegation.md)
- [Lokale TTS op AMD ROCm & VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Lokale AI versus frontier-cloudroutering](../local-ai/local-vs-cloud-routing.md)
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)
