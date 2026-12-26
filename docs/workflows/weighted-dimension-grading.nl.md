---
title: Gewogen kwaliteitsbeoordeling en prioriteitsafstemming
description: Definieer meetbare kwaliteitsdimensies, leid onafhankelijke belangrijkheidsgewichten van 0,00-1,00 af uit echte projectcontext, meet de afstemming tussen gewicht en score en verbeter enkel de grootste hefbomen.
lang: nl
---

# Gewogen kwaliteitsbeoordeling en prioriteitsafstemming

Je hebt een uur. Maak je een snelle pagina tien kilobyte lichter of verbeter je een voorbeeld dat vastloopt zodra iemand het uitprobeert? Ik moest die keuze maken voor vijftig criteria.

Bepaal eerst hoe zwaar elk criterium meetelt. Geef de site daarna punten. Het Python-script hieronder rangschikt de tekortkomingen zodat je ziet waar je lezers het meest bij winnen.

!!! info "Vereisten en bereik"
    Vereist Python 3.10+ (enkel standaardbibliotheek, nul externe pakketten) op Linux, macOS of Windows. Gemaakt voor solo-ontwikkelaars, teams en technisch schrijvers die verbeteringen prioriteren over websites met meerdere pagina's, slidedecks of repository's.

## Probleem

Gewone site- en repo-audits falen op drie voorspelbare manieren:

- **Vlakke checklists behandelen elke fout gelijk.** Een ontbrekende `prefers-reduced-motion`-regel (een CSS-mediaquery die respecteert dat een bezoeker animaties in zijn OS uitschakelde) krijgt dezelfde visuele urgentie als een toevallige externe fonttracker op een site die nul tracking belooft.
- **Algemene rubrieken negeren de echte doelen van de auteur.** Een standaard webapp-checklist bestraft inline fonts omdat ze 300 KiB toevoegen, zelfs wanneer draagbaarheid als één enkel offline bestand net een bewuste eis is.
- **Ongewogen gemiddelden verbergen verkeerd bestede moeite.** Een project kan 81/100 scoren in het totaal terwijl het te veel tijd steekt in laaggewaardeerde afwerking en tekortschiet op de kernflows van de gebruiker.

## De workflow in 5 stappen

```mermaid
flowchart LR
    s1["1. Breng volledig oppervlak in kaart<br/>(repo's, buildpaden, live URL's)"] --> s2["2. Definieer N meetbare<br/>dimensies"]
    s2 --> s3["3. Scan veilige lokale context<br/>-> gewichten 0,00..1,00"]
    s3 --> s4["4. Draai objectieve probes<br/>-> scores 0,0..10,0"]
    s4 --> s5["5. Bereken afstemming r<br/>& tekort = w * (1 - g/10)"]
    s5 --> q1["Nu optimaliseren<br/>(hoge w, lage g)"]
    s5 --> q3["Stop met oppoetsen<br/>(lage w, hoge g)"]
```

### Stap 1: Breng het hele project in kaart voor je oordeelt

Vind elke repository, elk generatorsubscript en elk gepubliceerd eindpunt dat samen het publieke oppervlak vormt. Op een statische site uit meerdere repo's (zoals een GitHub Pages-domein opgebouwd uit zeven aparte repository's) mist een audit van enkel de startpagina afwijkingen in subsites, buildscripts en gedeelde assets.

### Stap 2: Benoem concrete, kwantificeerbare dimensies

Lijst elke dimensie op die voor het project telt (voor een publieke technische site bijvoorbeeld 50 dimensies over 5 groepen: redactionele kwaliteit, navigatie en vindbaarheid, **UX** [gebruikerservaring] en toegankelijkheid, performantie/privacy/beveiliging, en didactische/technische bruikbaarheid). Elke dimensie heeft een concrete check of metriek nodig. Kan je niet uitleggen hoe een script of menselijke tester haar van 0 tot 10 zou scoren, herschrijf de dimensie dan totdat dat wel kan.

### Stap 3: Leid onafhankelijke gewichten (`0,00` tot `1,00`) af uit echte context

Ken elke dimensie een ruw belangrijkheidsgewicht `w_i` toe van `0,00` tot `1,00` (op twee decimalen nauwkeurig) door je eigen projectdocs, regels, ontwerpnotities en doelgroepeisen te lezen, niet generieke checklists.

**Waarom onafhankelijke gewichten beter werken dan een gedwongen som van 1,00:**

- Met 50 dimensies krimpt `sum(w_i) = 1,00` afdwingen elk gewicht tot piepkleine getallen (`0,005` tot `0,032`) die mensen moeilijk kunnen inschatten.
- Eén gewicht aanpassen dwingt je dan om alle 49 andere te herschalen.
- Ruwe gewichten op een intuïtieve schaal van `0,00` tot `1,00` houden (`0,90+` kritieke prioriteit, `0,70-0,89` vakwerk met hoge hefboom, `0,50-0,69` degelijke basiszorg, `< 0,50` bewust begrensd) laat je één rij proper bewerken terwijl de berekening automatisch normaliseert via `W = sum(w_i)`.

**Veiligheidsregel voor lokale contextscans:** Wanneer je een homemap of werkruimte scant om gewichten te verankeren in je echte prioriteiten, sluit je eerst geheimen, sleutels, `.ssh`, `.gnupg`, `.env`-bestanden, browserprofielen, caches en alle vertrouwelijke werkgevers- of klantmappen uit voordat je één regel leest. Lees enkel je eigen publieksveilige projectdocs, schrijfregels en structuurkaarten.

### Stap 4: Scoor vanuit echte probes, niet op buikgevoel

Meet zoveel mogelijk dimensies rechtstreeks op de live site en repo-artefacten voordat je ook maar één score van `0,0` tot `10,0` toekent:

- HTTP-status, latentie en payloadbytes per eindpunt
- Externe netwerkaanvragen (`fonts.googleapis.com`, analysetrackers, externe CDN's)
- Consistentie van gedeelde navigatie, geldigheid van links en controles op weespagina's zonder inkomende links
- Controles op Content Security Policy (`CSP`), `skip-to-content`, `prefers-reduced-motion` en `@media print`
- Themabehoud over subsites op dezelfde origin (`localStorage`-sleuteldekking)
- Geautomatiseerde proza-controles (jargonlekken, dichtheid van gedachtestreepjes en letterlijke Engelse vertaalconstructies die onnatuurlijk klinken in de doeltaal)

### Stap 5: Bereken afstemming en werk de 4-kwadrantenmatrix af

Gegeven gewichten `w_i` in `[0,00, 1,00]` en scores `g_i` in `[0,0, 10,0]`:

- **Genormaliseerd aandeel:** `p_i = w_i / sum(w)`
- **Gewogen totaalscore (0 tot 100):** `S = 10 * sum(p_i * g_i)`
- Pearson `r` meet het lineaire verband tussen scores en gewichten. Spearman `rho` vergelijkt hun rangorde. Geen van beide meet de bestede tijd. De scores blijven een redactionele beoordeling op basis van controles.
- **Optimalisatiehefboom (gewogen tekort):**

```text
deficit_i = w_i * (1 - g_i / 10)
gain_to_9.5_i = p_i * max(0, 9.5 - g_i) * 10   # points gained on 0-100 composite (9.5/10 = realistic high-craft ceiling)
```

`9,5/10` als streefplafond gebruiken voorkomt dat je afnemende meeropbrengsten van 9,5 naar 10,0 najaagt op dimensies die al sterk scoren. Sorteer aflopend op `deficit_i` en deel elke dimensie in vier actiekwadranten in (met drempels `w >= 0,70` en `g >= 8,0`):

| Kwadrant | Regel | Actie |
| :--- | :--- | :--- |
| **Q1: Nu optimaliseren** | `w >= 0,70` en `g < 8,0` | Onderzoek eerst. Schat de nodige tijd apart in. |
| **Q2: Beschermen** | `w >= 0,70` en `g >= 8,0` | Kernsterktes. Borg ze met CI-controles zodat ze nooit achteruitgaan. |
| **Q3: Bevriezen** | `w < 0,70` en `g >= 8,0` | Al boven doel. Stop met uren steken in oppoetsen hiervan. |
| **Q4: Uitstellen** | `w < 0,70` en `g < 8,0` | Bewust uitstellen tot Q1 (en de grootste grensgevallen) opgelost zijn. |

## Casestudie: `lennertvhoy.github.io` beoordelen (momentopname 2026-12-13)

*Opmerking: Deze sectie legt een momentopname van de nulmeting en eerste optimalisatieronde van 2026-12-13 vast. Later diezelfde dag werd het resterende audiogat gedicht toen acht Engelstalige audiobegeleidingen met hoofdstukken live gingen over `Lenny_Guides` (deze gidssite).*

Deze vijf-staps workflow toepassen over alle zeven repository's die `https://lennertvhoy.github.io/` bedienen leverde deze beginmeting op:

- **Beoordeelde dimensies:** `50` (ruwe gewichtensom `33,86`, gemiddeld gewicht `0,677`)
- **Ongewogen gemiddelde:** `80,7 / 100` (`80,68` niet afgerond)
- **Gewogen totaalscore:** `82,1 / 100` (`+1,4` punten boven ongewogen, wat toont dat eerder werk al richting kernprioriteiten ging)
- **Afstemming gewicht-score:** Pearson `r = +0,348`, Spearman `rho = +0,489` (matig positieve afstemming, afgeremd door zes concrete gaten)
- **Verdeling over kwadranten:** `1` in Q1 (Nu optimaliseren), `24` in Q2 (Beschermen), `13` in Q3 (Bevriezen), `12` in Q4 (Uitstellen)

### Top 6 optimalisatiedoelen uit de nulmeting

| Rang | Dimensie | Gewicht | Score | Tekort | Winst naar 9,5 | Concrete bevinding bij nulmeting |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **Audiobetrouwbaarheid** | `0,67` | `2,0` | `0,536` | `+1,48 ptn` | `0/10` live pagina's serveerden audio terwijl nieuwe MP3-begeleidingen lokaal nog aan het renderen waren. |
| 2 | **Themabehoud** | `0,68` | `4,5` | `0,374` | `+1,00 ptn` | Enkel `3/7` subsites synchroniseerden een gedeelde `localStorage`-themasleutel; van thema wisselen op de startpagina resette bij overstap naar `Lenny_Guides` of de toolindex. |
| 3 | **Nul-tracking zuiverheid** | `0,80` | `6,2` | `0,304` | `+0,78 ptn` | **#1 Q1-knelpunt.** `6/7` subsites deden 0 externe aanroepen, maar `Lenny_Guides` haalde Google Fonts op over alle 41 pagina's. |
| 4 | **Beveiligingshouding** | `0,52` | `4,8` | `0,270` | `+0,72 ptn` | Slechts `1/7` subsites leverde een `Content-Security-Policy` meta-header mee. |
| 5 | **Zoekbereik** | `0,60` | `5,8` | `0,252` | `+0,66 ptn` | Zoeken zat verspreid over drie losse indexen (homepage-JSON, MkDocs-zoeken en een apart toolfilter). |
| 6 | **Weespagina-graad** | `0,55` | `6,0` | `0,220` | `+0,57 ptn` | Eén losse interactieve subsite had nul inkomende links vanuit startpagina of navigatie. |

**Raming.** Geef alleen deze zes rijen een score van 9,5 en behoud alle 50 gewichten. De berekende winst bedraagt 5,21 punten en Pearson `r` wordt +0,526. De eerdere voorspelling van meer dan +0,60 was te hoog. De volgende tabel toont de resultaten van de wijzigingen die werkelijk zijn doorgevoerd.

### Gemeten verschil na de eerste optimalisatieronde (2026-12-13)

Na een parallelle eerste optimalisatieronde over zes repository's (gestuurd door een geïsoleerde architectuurreview en geverifieerd in headless Chromium over alle zeven live subsites) gingen vijf van de top zes gaten plus vier snelle winsten live (het publiceren van deze beoordelingsgids bracht `Lenny_Guides` van 41 naar 42 pagina's):

| Metriek | Nulmeting | Na eerste ronde | Verschil |
| :--- | :---: | :---: | :--- |
| **Gewogen totaalscore** | `82,1 / 100` | **`86,4 / 100`** | **`+4,3 ptn`** |
| **Ongewogen gemiddelde** | `80,7 / 100` | **`85,7 / 100`** | +5,0 punten op basis van de getoonde gemiddelden |
| **Q1 (Nu optimaliseren: `w >= 0,70, g < 8,0`)** | `1` | **`0`** | **Weggewerkt (`25/25` zware dimensies >= 8,2)** |
| **Nul-tracking zuiverheid (`w = 0,80`)** | `6,2` | **`9,6`** | `7/7` subsites deden 0 externe aanvragen (Google Fonts verwijderd, Mermaid lokaal meegeleverd) |
| **Themabehoud (`w = 0,68`)** | `4,5` | **`8,8`** | `5/5` subsites met thema synchroniseerden een gedeelde `localStorage`-sleutel voor het tekenen en over tabbladen heen |
| **Beveiligingshouding (`w = 0,52`)** | `4,8` | **`9,2`** | `7/7` subsites leverden `<meta>` CSP met **SHA-256** script-hashes (Secure Hash Algorithm 256-bit; 0 `unsafe-inline`-scripts) |
| **Zoekbereik (`w = 0,60`)** | `5,8` | **`8,6`** | Startpagina-zoeken (`⌘K`) laadde lui alle 42 pagina's van `Lenny_Guides` mee (197 geïndexeerde items, één gecachete fetch per browsersessie) |
| **Weespagina-graad (`w = 0,55`)** | `6,0` | **`9,0`** | `0/7` verweesde subsites (de losse subsite werd gelinkt vanuit de voettekst, `⌘K`-zoeken, **`llms.txt`** [een platte-tekst site-index voor AI-lezers] en gestructureerde **`JSON-LD`** [JavaScript Object Notation for Linked Data, machineleesbare metadata]) |
| **Toetsenbordbruikbaarheid (`w = 0,54`)** | `7,0` | **`8,8`** | `7/7` subsites boden toegankelijke skip-to-content links als eerste focusdoel |

Na de eerste ronde steeg de gewogen score van 82,1 naar 86,4 en daalde Pearson `r` van +0,348 naar +0,205. Meerdere minder zwaar gewogen onderdelen haalden de sterkste in. Met 49 scores tussen 7,2 en 9,6 woog de resterende audioscore van 2,0 zwaarder door in de spreiding. Volg ook het grootste resterende tekort. Deze pagina toont de volledige nulmeting en een selectie uit de tweede meting.

### Waar de wiskunde zei om te stoppen met oppoetsen (Q3 Bevriezen)

Meerdere dimensies scoorden al `8,5` tot `9,6` ondanks gematigde gewichten (`0,42` tot `0,66`): **Interpunctiediscipline** (`w=0,57, g=9,6`), **Machineleesbaarheid** (`w=0,58, g=9,2`), **Runtime-zuiverheid** (`w=0,66, g=9,1`), **Klikdiepte** (`w=0,56, g=9,0`), **Typografische hiërarchie** (`w=0,65, g=8,8`), **SEO**-metadata (Search Engine Optimization; `w=0,62, g=8,8`) en **Layoutstabiliteit** (`w=0,42, g=8,6`). Ze expliciet benoemen als bevroren voorkomt verspild perfectionisme.

<details markdown="1">
<summary>Volledige tabel van 50 dimensies bij de nulmeting (gewichten, live scores, tekorten en kwadranten; IA = Informatiearchitectuur, A11y = Toegankelijkheid)</summary>

| # | Categorie | Dimensie | Gewicht | Aandeel | Score | Tekort | Kwadrant |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | Redactie | Begrijpelijkheid | 0,98 | 2,89% | 8,6 | 0,137 | Q2 Beschermen |
| 2 | Redactie | Leesbaarheid | 0,75 | 2,22% | 8,4 | 0,120 | Q2 Beschermen |
| 3 | Redactie | Jargonhygiëne | 0,90 | 2,66% | 9,2 | 0,072 | Q2 Beschermen |
| 4 | Redactie | Soberheid in proza | 0,92 | 2,72% | 9,3 | 0,064 | Q2 Beschermen |
| 5 | Redactie | Interpunctiediscipline | 0,57 | 1,68% | 9,6 | 0,023 | Q3 Bevriezen |
| 6 | Redactie | Natuurlijk Nederlands | 0,70 | 2,07% | 8,8 | 0,084 | Q2 Beschermen |
| 7 | Redactie | Scanbaarheid | 0,82 | 2,42% | 8,5 | 0,123 | Q2 Beschermen |
| 8 | Redactie | Signaaldichtheid | 0,91 | 2,69% | 8,8 | 0,109 | Q2 Beschermen |
| 9 | Redactie | Consistente terminologie | 0,74 | 2,19% | 8,7 | 0,096 | Q2 Beschermen |
| 10 | Redactie | Feitelijke versheid | 0,83 | 2,45% | 8,2 | 0,149 | Q2 Beschermen |
| 11 | IA & Nav | Duidelijkheid bij eerste klik | 0,94 | 2,78% | 8,9 | 0,103 | Q2 Beschermen |
| 12 | IA & Nav | Navigatieconsistentie | 0,84 | 2,48% | 8,8 | 0,101 | Q2 Beschermen |
| 13 | IA & Nav | Klikdiepte | 0,56 | 1,65% | 9,0 | 0,056 | Q3 Bevriezen |
| 14 | IA & Nav | Weespagina-graad | 0,55 | 1,62% | 6,0 | 0,220 | Q4 Uitstellen |
| 15 | IA & Nav | Linkgeldigheid | 0,81 | 2,39% | 9,4 | 0,049 | Q2 Beschermen |
| 16 | IA & Nav | Zoekprecisie (recall) | 0,71 | 2,10% | 8,3 | 0,121 | Q2 Beschermen |
| 17 | IA & Nav | Zoekbereik | 0,60 | 1,77% | 5,8 | 0,252 | Q4 Uitstellen |
| 18 | IA & Nav | Tweetalige gelijkheid | 0,45 | 1,33% | 7,2 | 0,126 | Q4 Uitstellen |
| 19 | IA & Nav | Samenhang kruislinks | 0,78 | 2,30% | 8,6 | 0,109 | Q2 Beschermen |
| 20 | IA & Nav | URL-ergonomie | 0,28 | 0,83% | 7,4 | 0,073 | Q4 Uitstellen |
| 21 | UX & A11y | Contrastnaleving | 0,76 | 2,24% | 9,1 | 0,068 | Q2 Beschermen |
| 22 | UX & A11y | Paletsamenhang | 0,73 | 2,16% | 9,2 | 0,058 | Q2 Beschermen |
| 23 | UX & A11y | Themabehoud | 0,68 | 2,01% | 4,5 | 0,374 | Q4 Uitstellen |
| 24 | UX & A11y | Toetsenbordbruikbaarheid | 0,54 | 1,59% | 7,0 | 0,162 | Q4 Uitstellen |
| 25 | UX & A11y | Schermlezer-semantiek | 0,50 | 1,48% | 7,6 | 0,120 | Q4 Uitstellen |
| 26 | UX & A11y | Mobiele ergonomie | 0,69 | 2,04% | 8,4 | 0,110 | Q3 Bevriezen |
| 27 | UX & A11y | Typografische hiërarchie | 0,65 | 1,92% | 8,8 | 0,078 | Q3 Bevriezen |
| 28 | UX & A11y | Visuele afwerking | 0,72 | 2,13% | 8,7 | 0,094 | Q2 Beschermen |
| 29 | UX & A11y | Printgereedheid | 0,38 | 1,12% | 8,0 | 0,076 | Q3 Bevriezen |
| 30 | UX & A11y | Bewegingsrespect | 0,24 | 0,71% | 6,0 | 0,096 | Q4 Uitstellen |
| 31 | Tech & Bev | Laadsnelheid | 0,48 | 1,42% | 8,2 | 0,086 | Q3 Bevriezen |
| 32 | Tech & Bev | Payloadefficiëntie | 0,35 | 1,03% | 7,8 | 0,077 | Q4 Uitstellen |
| 33 | Tech & Bev | Layoutstabiliteit | 0,42 | 1,24% | 8,6 | 0,059 | Q3 Bevriezen |
| 34 | Tech & Bev | Nul-tracking zuiverheid | 0,80 | 2,36% | 6,2 | 0,304 | Q1 Optimaliseren |
| 35 | Tech & Bev | Beveiligingshouding | 0,52 | 1,54% | 4,8 | 0,270 | Q4 Uitstellen |
| 36 | Tech & Bev | Geleidelijke verrijking | 0,46 | 1,36% | 8,5 | 0,069 | Q3 Bevriezen |
| 37 | Tech & Bev | Runtime-zuiverheid | 0,66 | 1,95% | 9,1 | 0,059 | Q3 Bevriezen |
| 38 | Tech & Bev | Offline draagbaarheid | 0,32 | 0,95% | 7,4 | 0,083 | Q4 Uitstellen |
| 39 | Tech & Bev | Audiobetrouwbaarheid | 0,67 | 1,98% | 2,0 | 0,536 | Q4 Uitstellen |
| 40 | Tech & Bev | Uptime & deploygezondheid | 0,64 | 1,89% | 8,3 | 0,109 | Q3 Bevriezen |
| 41 | Didactiek | Labo-getrouwheid | 0,86 | 2,54% | 9,0 | 0,086 | Q2 Beschermen |
| 42 | Didactiek | Interactieve responsiviteit | 0,63 | 1,86% | 8,7 | 0,082 | Q3 Bevriezen |
| 43 | Didactiek | Reproduceerbaarheid | 0,89 | 2,63% | 8,5 | 0,134 | Q2 Beschermen |
| 44 | Didactiek | Bewijskracht | 0,96 | 2,84% | 9,1 | 0,086 | Q2 Beschermen |
| 45 | Didactiek | Klasklaarheid | 0,79 | 2,33% | 8,5 | 0,118 | Q2 Beschermen |
| 46 | Didactiek | Bruikbaarheid in praktijk | 0,95 | 2,81% | 8,8 | 0,114 | Q2 Beschermen |
| 47 | Didactiek | Doelgroepgerichtheid | 0,85 | 2,51% | 8,7 | 0,111 | Q2 Beschermen |
| 48 | Didactiek | SEO & sociale metadata | 0,62 | 1,83% | 8,8 | 0,074 | Q3 Bevriezen |
| 49 | Didactiek | Machineleesbaarheid | 0,58 | 1,71% | 9,2 | 0,046 | Q3 Bevriezen |
| 50 | Didactiek | Vertrouwen & transparantie | 0,88 | 2,60% | 8,4 | 0,141 | Q2 Beschermen |

</details>

### Kies een verbetering voor een les zonder internet

Vergelijk rij 28 en rij 38. De vormgeving scoort 8,7 en het gebruik zonder internet 7,4. Met de oorspronkelijke gewichten (0,72 en 0,32) zijn de tekorten 0,0936 en 0,0832. Wat pak je eerst aan als de verbinding wegvalt? Bewaar deze rijen als `dimensions.json` en voer het script hieronder uit.

```json
[
  {"name": "Visual polish", "weight": 0.30, "grade": 8.7},
  {"name": "Offline portability", "weight": 0.95, "grade": 7.4}
]
```

Gebruik zonder internet komt nu eerst met 0,247 tegenover 0,039. Alleen de doelgroep veranderde. Test voor een nieuwe score of een leerling zonder netwerk het lesmateriaal kan openen en [de importoefening](templates-and-checklists.md#first-repair) kan afwerken.

## Kopieerklare scorer (alleen Python-standaardbibliotheek)

Bewaar je dimensies in `dimensions.json` als een lijst van `{"name": "...", "weight": 0.80, "grade": 6.2}`-items. Bewaar dit script als `score_dimensions.py` en draai `python3 score_dimensions.py dimensions.json` om de gewogen score, Pearson `r`, Spearman `rho` en de bovenste hefboomwachtrij te berekenen:

```python
#!/usr/bin/env python3
import json, math, sys
from pathlib import Path

def rank_avg(values: list[float]) -> list[float]:
    order = sorted(range(len(values)), key=lambda i: values[i])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        avg_rank = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[order[k]] = avg_rank
        i = j + 1
    return ranks

def pearson(xs: list[float], ys: list[float]) -> float:
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    cov = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    denom = math.sqrt(sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys))
    return cov / denom if denom else math.nan

rows = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
w_sum = sum(r["weight"] for r in rows)
if not rows or any(not 0 <= r["weight"] <= 1 or not 0 <= r["grade"] <= 10 for r in rows):
    raise SystemExit("Check weights (0..1) and grades (0..10)")
if not any(r["weight"] for r in rows):
    raise SystemExit("At least one weight must be positive")
weights = [r["weight"] for r in rows]
grades = [r["grade"] for r in rows]

weighted_100 = 10.0 * sum(r["weight"] * r["grade"] for r in rows) / w_sum
unweighted_100 = 10.0 * sum(grades) / len(grades)
pearson_r = pearson(weights, grades)
spearman_rho = pearson(rank_avg(weights), rank_avg(grades))

print(
    f"Unweighted: {unweighted_100:.1f}/100 | Weighted: {weighted_100:.1f}/100 | "
    f"Pearson r: {pearson_r:+.3f} | Spearman rho: {spearman_rho:+.3f}"
)
print("\nTop optimization targets (deficit = weight * (1 - grade/10)):")
ranked = sorted(rows, key=lambda r: -(r["weight"] * (1.0 - r["grade"] / 10.0)))
for r in ranked[:10]:
    deficit = r["weight"] * (1.0 - r["grade"] / 10.0)
    gain = (r["weight"] / w_sum) * max(0.0, 9.5 - r["grade"]) * 10.0
    print(f"  {r['name']:<28} w={r['weight']:.2f}  g={r['grade']:4.1f}  deficit={deficit:.3f}  projected_pts={gain:+.2f}")
```

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `Pearson r` daalt zelfs nadat je de grootste Q1-gaten hebt gedicht | Bereikbeperking: zodra bijna alle dimensies rond 8,5 tot 9,5 klitten, domineert één achterblijvende lage score de variantie | Zodra Q1 nul bereikt, volg je `max(deficit_i)` en de gewogen totaalscore naast `r`. |
| `nan` | Identieke gewichten of scores | De correlatie is onbepaald. Behoud de echte scores en vergelijk de tekorten. |
| Cijfers ogen hoog op papier terwijl echte gebruikers tegen kapotte flows botsen | Te veel makkelijk te automatiseren lintchecks wegen zwaarder dan echte gebruikersflows | Houd kernbegrijpelijkheid en gebruikersflows op gewicht `>= 0,85` en beoordeel ze met tests door lezers zonder voorkennis. |

## Faalwijzen en eerlijke grenzen

- **Makkelijke maatstaven uitbuiten:** Een dimensie als interpunctiediscipline valt triviaal te automatiseren naar 10/10, terwijl begrijpelijkheid een echte menselijke lezer zonder voorkennis vraagt. Laat een schone linterscore nooit de plaats innemen van het hardop voorlezen van een pagina.
- **Zelfbeoordelingsvertekening:** Als dezelfde agent of auteur die een feature bouwde haar ook uit het geheugen beoordeelt, klitten scores samen rond 8,5 tot 9,5. Koppel geautomatiseerde probes aan een onafhankelijke reviewer die enkel de live site en diffs ziet (zie [Het probleem van gecorreleerde verifiers](../prompts/correlated-verifier-problem.md)).
- **Gewichten verschuiven over de tijd:** Gewichten weerspiegelen de doelen van vandaag. Herweeg telkens wanneer een project van fase verandert (bijvoorbeeld van eerste bouw naar klasgebruik of open-source onderhoud).
- **Grensgevallen rond drempels:** Kwadranten splitsen op `w = 0,70` is een visueel hulpmiddel, geen harde muur. Rangschik werk altijd op het doorlopende `deficit = w * (1 - g/10)` zodat een gat met `w = 0,68, g = 4,5` niet verborgen raakt achter een willekeurige grens.

## Kopieerklare prompttemplates

Vervang de tekst tussen `[vierkante haken]` door je eigen projectoppervlak, aantal dimensies en veilige contextbestanden. Deze prompts werken in elke coding-CLI of chatsessie zonder eigen tooling en sluiten natuurlijk aan op het patroon **Blueprint Forge &rarr; Dure render** (beoordeel eerst goedkoop een platte-tekstspec of blauwdruk voor je betaalt voor een dure build of presentatierender).

### 1. Draai een gewogen kwaliteitsaudit over dimensies

*(Komt overeen met [Kopieerklare promptpatronen #28](../prompts/prompt-patterns.md#28-run-a-weighted-dimension-quality-audit).)*

```text
Audit [projectoppervlak of blauwdruk] met een gewogen dimensie-audit in vijf stappen. (1) Breng elk bestand, elke pagina of elk artefact binnen bereik in kaart. (2) Definieer [aantal dimensies, bv. 20 of 50] concrete, meetbare kwaliteitsdimensies gegroepeerd per thema, elk scoorbaar van 0,0 tot 10,0 via een probe of een leestest zonder voorkennis. (3) Lees ALLEEN veilige projectcontext uit [veilige lokale docs om te lezen] (sluit geheimen, sleutels en privé-/werkgeversmappen uit) om onafhankelijke belangrijkheidsgewichten van 0,00-1,00 per dimensie toe te kennen zonder ze te dwingen op 1,00 uit te komen. (4) Scoor elke dimensie op basis van echte checks en probes, niet op indrukken. (5) Bereken gewogen tekort = gewicht * (1 - score/10) met een realistisch plafond van 9,5/10, en sorteer elke dimensie in vier kwadranten: Q1 Nu optimaliseren (gewicht >= 0,70, score < 8,0), Q2 Beschermen (gewicht >= 0,70, score >= 8,0), Q3 Stop met oppoetsen (gewicht < 0,70, score >= 8,0) en Q4 Uitstellen. Print de top 10 tekorten om eerst op te lossen en de expliciete Q3-bevrieslijst om vanaf te blijven.
```

### 2. Los alleen de grootste Q1-tekorten op en bevries Q3-afwerking

```text
Plan op basis van [dimensions.json of audittabel] één gerichte optimalisatieronde die ALLEEN de top [3 tot 5] dimensies aanpakt op basis van gewogen tekort = gewicht * (1 - score/10), te beginnen met Q1 (gewicht >= 0,70, score < 8,0). Raak GEEN enkele dimensie uit Q3 Stop met oppoetsen (gewicht < 0,70, score >= 8,0) aan. Voor elke gerichte fix: benoem de objectieve probe die nu faalt of laag scoort, pas de kleinste wijziging toe, draai de probe opnieuw en verifieer dat er nul regressies zijn op Q2 Beschermen-dimensies. Rapporteer de scores voor en na, het verschil op de gewogen totaalscore en het resterende maximale tekort.
```

## Verder lezen

- [Governing AI Agents, Chapter 3: Everyday Steering & Multi-Agent Patterns](https://lennertvhoy.github.io/governing-ai-agents/#ch3) `[EN]`: hoe gewogen dimensiebeoordeling aansluit bij het interview van 20 vragen op 0–10 en de Blueprint Forge.
- [ProjectState v6](projectstate.md): projectstatus en verificatiebewijzen in platte bestanden bewaren.
- [Parallelle agentbatches en modelverdeling](wave-orchestration.md): deterministische scripts koppelen aan onafhankelijke verificatie.
- [Het probleem van gecorreleerde verifiers](../prompts/correlated-verifier-problem.md): waarom zelfbeoordeelde scores echte fouten missen.
- [Veilig omgaan met geheimen en schone repo-exports](../safety/secret-hygiene-and-exports.md): privédata uitsluiten voor je scant of publiceert.
