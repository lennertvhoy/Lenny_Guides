---
title: "Hoe een taalmodel context gebruikt"
description: Volg een vraag van ChatGPT tot bij de logische poorten op een chip en terug. Ontdek hoe eerdere woorden het antwoord beïnvloeden en waarom de snelheid van het geheugen telt.
lang: nl
---

# Hoe een taalmodel context gebruikt { #van-onder-tot-boven-van-chatgpt-naar-logische-poorten }

Een taalmodel gebruikt de informatie die het bij elke vraag meekrijgt. Dat is de **context**. Stel dat je in de chat dit bericht ziet.

> De bibliotheek zal maandag de hele dag gesloten zijn.

Je typt **“Maak het korter.”** Een mogelijk antwoord is **“Bibliotheek maandag gesloten.”**

Als de app de vorige zin meestuurt, is duidelijk waar “het” op slaat. Probeer dezelfde drie woorden in een nieuwe chat zonder opgeslagen context. Welke zin moet het model dan inkorten?

We volgen dit voorbeeld van het chatvenster tot bij de chip en terug. Je hoeft geen wiskunde te kennen of te kunnen programmeren.

**Ook te beluisteren in het Engels `[EN]`.** Je hoort hoe je de vorige zin op twee manieren kunt meegeven. Sommige diensten bewaren berichten of hergebruiken berekeningen. Een token, een stukje tekst dat het model verwerkt, kan één teken zijn.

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

## Van de chat naar de chip en terug { #de-volledige-stapel-heen-en-terug }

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

## Laag 3 · Waarom één nummer per token niet volstaat { #laag-3-embeddings-woorden-omzetten-naar-coordinaten }

Een nummer zoals `#15496` wijst een rij in een tabel aan. Uit dat nummer kun je niet afleiden wat “gesloten” met “open” te maken heeft. Het model zoekt in die tabel (de **embeddingmatrix**) een reeks getallen op. Zo’n reeks heet een **embedding**.

Zo’n reeks kan duizenden kommagetallen bevatten. Samen vormen ze een vector. Stel je die getallen voor als coördinaten. Tokens die in een gelijkaardige context voorkomen, kunnen dicht bij elkaar liggen. Een bepaalde richting kan bijvoorbeeld het verschil weergeven tussen enkelvoud en meervoud, code en gewone tekst of formeel en informeel taalgebruik.

Zodra tekst een stapel vectoren is geworden, is alles daaronder pure rekenkunde.

## Laag 4 · Hoe het model “het” aan het bericht koppelt { #laag-4-transformer-attention-context-routeren }

Bij “Maak het korter” kan een taalmodel van het type transformer via **zelfaandacht** informatie over “het” combineren met de aankondiging van de bibliotheek. Dit is een vereenvoudigd voorbeeld. We hebben niet gemeten op welke woorden een bepaald model steunde.

1. Voor elk token berekent het model uit de getallenreeks een **vraag**, een **sleutel** en een **waarde**.
2. Bij “het” vergelijkt het model de vraag met de sleutels op die plek en op eerdere plaatsen, onder meer bij “bibliotheek”, “maandag” en “gesloten”. De scores bepalen hoe zwaar elke waarde meetelt.
3. Een klein netwerk bewerkt het resultaat per positie. Het model telt de wijzigingen op bij de informatie die van laag naar laag gaat. Die heet de **residual stream**.

Na veel lagen geeft het model mogelijke volgende tokens een score en kiest er één. Het herhaalt die stap en hergebruikt waar mogelijk de bewaarde sleutels en waarden. Ook “Bibliotheek maandag open” klinkt vlot. Vergelijk de betekenis met de aankondiging.

**Hier kun je stoppen.** Je vraagt in een nieuwe chat om de aankondiging te vertalen “in dezelfde toon als daarnet”. Geef de tekst, de doeltaal en een voorbeeld van die toon mee. Een gespreksnummer helpt alleen als de dienst daarmee de vorige tekst kan ophalen. Zo verandert de context zonder dat het model opnieuw leert.

## Laag 5 · Waarom je het antwoord stukje bij beetje ziet { #laag-5-matrixvermenigvuldiging-en-gpu-kernels }

Een grafische processor (GPU) kan veel tokens van het bericht tegelijk verwerken. Om “Bibliotheek maandag gesloten” te schrijven, kiest het model meestal één token per keer. Elke keuze hangt af van wat eraan voorafgaat.

Bij een groot model moet de GPU voor elke stap soms tientallen gigabytes aan gewichten uit het videogeheugen (**VRAM**) lezen. Per gewicht rekent hij relatief weinig. De nieuwe sleutels en waarden komen in de **KV-cache**. Hoe snel het geheugen de gewichten kan aanleveren (de **geheugenbandbreedte**) bepaalt vaak hoe snel het antwoord verschijnt.

Een model gebruiken om een antwoord te berekenen heet **inferentie**. Veel rekenwerk bestaat uit het vermenigvuldigen van tabellen met getallen (matrices). De GPU kan voor de vraag twee matrices vermenigvuldigen (`GEMM`) en voor één token een matrix met één getallenreeks (`GEMV`). Een model kan miljarden gewichten bevatten van elk 16, 8 of 4 bits.

Twee technieken kunnen de wachttijd verkorten.

- **Kwantisatie** betekent dat je gewichten met minder bits opslaat. Stap je over van 16-bits kommagetallen (`FP16`) naar gewichten van 4 bits (`Q4`), dan kan het geheugenverkeer met de helft tot drie kwart dalen. Het model kan lokaal sneller antwoorden als de hardware en software dat formaat vlot verwerken.
- **GPU-kernels** zijn kleine programma’s die op de grafische processor draaien. Programma’s zoals `PyTorch` en `llama.cpp` kunnen bewerkingen combineren zodat duizenden rekentaken tegelijk doorgaan en minder lang op gegevens wachten. Voorbeelden van GPU-software zijn `ROCm` en `HIP` van AMD en `CUDA` van NVIDIA.

## Laag 6 · Waarom de chip warm wordt { #laag-6-logische-poorten-silicium-en-warmte }

Transistoren zijn kleine schakelaars op een chip van silicium. Samen vormen ze logische poorten zoals NAND en NOR en schakelingen die één bit onthouden (flipflops). De GPU plant de instructies, vermenigvuldigt en telt op in rekeneenheden (**MAC**, multiply-accumulate) en bewaart veelgebruikte gegevens in snel geheugen op de chip (**SRAM**, statisch werkgeheugen).

Elke zwevendekomma-optelling in een attention head schakelt fysieke **CMOS**-transistoren (complementary metal-oxide-semiconductor) tussen spanningsniveaus op gigahertzsnelheden. Elke schakeling verplaatst elektrische lading, overwint weerstand en zet elektrisch vermogen om in warmte.

Dat merk je meteen bij lokale foutopsporing. Wanneer een GPU thermisch afknijpt omdat koelpasta is uitgedroogd, of wanneer systeem-RAM op een traag terugvalprofiel draait in plaats van zijn opgegeven bandbreedte, zakt je lokale inferentiesnelheid om puur fysische redenen. Op de onderste laag gehoorzamen software-abstracties nog altijd aan thermodynamica en koperbanen.

## Laag 7 · Wat ontbreekt er in het korte bericht? { #laag-7-terug-naar-de-oppervlakte }

De app zet de gekozen tokens weer om in tekst. In “Bibliotheek maandag gesloten” staat de dag nog. Staat er ook dat de bibliotheek **de hele dag** dicht is? Zet dat erbij als het voor de lezer van belang is.

Probeer deze drie controles in je volgende gesprek.

1. **Controleer de context.** Ontbreekt de oorspronkelijke zin? Geef hem dan opnieuw mee voor je om een kortere versie vraagt.
2. **Controleer de feiten.** Zeker als er informatie ontbreekt, kan het model iets verzinnen dat aannemelijk klinkt (een hallucinatie). Vergelijk de tekst met het bericht en ga bij de bibliotheek na wanneer ze open is.
3. **Ga na waar de grens ligt.** Meet bij een lokaal model de snelheid, het vrije videogeheugen en de temperatuur. Kijk bij een onlinedienst hoeveel van je quotum je in de voorbije periode hebt verbruikt.

Je hoeft geen schakelschema uit het hoofd te kennen. Begin bij de laag die kan verklaren wat je ziet.

## Verder lezen

Een taalmodel kan een zin aanvullen zonder te weten wie op je netwerk mag. [Controleer een routerregel voor je die gebruikt](conscious-delegation.md).

- [Lokale TTS op AMD ROCm & VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Lokale AI versus frontier-cloudroutering](../local-ai/local-vs-cloud-routing.md)
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)
