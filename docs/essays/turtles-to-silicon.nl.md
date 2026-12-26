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

**Bij de opname.** Je hoort twee manieren om de eerdere zin aan het model mee te geven. Sommige diensten bewaren eerdere berichten of hergebruiken berekeningen. Een token, een stukje invoer voor het model, kan ook één teken zijn.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3"
  data-key="lg-turtles-to-silicon"
  data-title="Van een chatbericht naar een chip en terug"
  data-duration="135.994"
  data-chapters='[{"title":"Wat het model te zien krijgt","start":0.0,"end":40.576},{"title":"Een zin in stukjes","start":40.576,"end":72.822},{"title":"Wachten op gegevens","start":72.822,"end":106.796},{"title":"Terug naar maandag","start":106.796,"end":135.994}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Wat het model te zien krijgt</h4>
  <p>“De bibliotheek zal maandag de hele dag gesloten zijn.” Je typt “Maak het korter.” Hoe weet het model wat het moet inkorten?</p>
  <p>De toepassing kan de vorige zin meesturen. Ze kan ook je nieuwe woorden doorgeven met een nummer dat naar het gesprek verwijst. Daarmee kan de dienst het bewaarde bericht opzoeken en als context meegeven. Soms kan hij eerdere berekeningen hergebruiken.</p>
  <p>De gewichten zijn getallen die het model tijdens de training heeft geleerd. Ze kunnen tijdens het hele gesprek precies dezelfde blijven. Probeer “Maak het korter” eens in een lege chat zonder bewaarde context. De zin ontbreekt.</p>
  <h4>Een zin in stukjes</h4>
  <p>Een programma, de tokenizer, verdeelt tekst in stukjes die we tokens noemen. Een token kan een heel woord zijn, een deel ervan of één teken. De precieze verdeling hangt af van de tokenizer.</p>
  <p>Elk token krijgt een nummer. Het model zoekt de bijbehorende lijst met waarden op. Via een berekening die we aandacht noemen, kunnen eerdere stukjes tekst laag na laag beïnvloeden hoe het model “het” interpreteert. Het model geeft mogelijke volgende tokens een score, kiest er één en gaat verder.</p>
  <h4>Wachten op gegevens</h4>
  <p>Waarom verschijnen de eerste woorden soms meteen en volgt de rest maar mondjesmaat? Een grafische processor kan veel invoertokens tegelijk verwerken. Bij het schrijven van één antwoord kiest het model doorgaans telkens één nieuw token.</p>
  <p>Zelfs als de processor berekeningen voor eerdere tokens hergebruikt, moet hij soms bij elke stap veel gewichten inlezen. Hoe snel het geheugen die getallen aanlevert, kan bepalen hoe snel je nieuwe woorden ziet. Gewichten met minder bits opslaan kan helpen als de hardware en de software daar efficiënt mee omgaan.</p>
  <h4>Terug naar maandag</h4>
  <p>In de chip schakelen transistoren. Samen vormen ze de logische poorten die het rekenwerk uitvoeren. De gekozen tokens worden opnieuw tekst. “Bibliotheek maandag gesloten.”</p>
  <p>Zegt de korte versie nog hetzelfde? De dag staat er nog in. Als lezers moeten weten dat de bibliotheek de hele dag dicht is, voeg dat dan weer toe. De formulering kun je vergelijken met het origineel. Of de bibliotheek echt dicht is, controleer je aan de hand van de openingsuren.</p>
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

Bij “Maak het korter” kan het model via **zelfaandacht** informatie over “het” combineren met de aankondiging van de bibliotheek. Dit is een vereenvoudigd voorbeeld. We hebben niet gemeten op welke woorden een bepaald model steunde.

1. Voor elk token berekent het model uit de getallenreeks een **vraag**, een **sleutel** en een **waarde**.
2. Bij “het” vergelijkt het model de vraag met de sleutels op die plek en op eerdere plaatsen, onder meer bij “bibliotheek”, “maandag” en “gesloten”. De scores bepalen hoe zwaar elke waarde meetelt.
3. Een klein netwerk bewerkt het resultaat per positie. Het model telt de wijzigingen op bij de informatie die van laag naar laag gaat. Die heet de **residual stream**.

Na veel lagen geeft het model mogelijke volgende tokens een score en kiest er één. Het herhaalt die stap en hergebruikt waar mogelijk de bewaarde sleutels en waarden. Ook “Bibliotheek maandag open” klinkt vlot. Vergelijk de betekenis met de aankondiging.

**Hier kun je stoppen.** Je vraagt in een nieuwe chat om de aankondiging te vertalen “in dezelfde toon als daarnet”. Geef de tekst, de doeltaal en een voorbeeld van die toon mee. Een gespreksnummer helpt alleen als de dienst daarmee de vorige tekst kan ophalen. Zo verandert de context zonder dat het model opnieuw leert.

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
