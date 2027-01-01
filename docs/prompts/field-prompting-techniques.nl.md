---
title: Je AI-assistent bijsturen met 16 voorbeelden
description: Bij elk voorbeeld krijg je een opdracht en een oefening van vijf minuten. De voorbeelden komen uit 129 sessies (566 berichten, mediaan 17 woorden) en een vervolgonderzoek met 966 prompts in vier terminalprogramma’s (mediaan 16 woorden).
lang: nl
---

# Je AI-assistent bijsturen met 16 voorbeelden { #bijsturen-vanuit-de-praktijk-16-directe-stuurbewegingen }

Eén test duurt te lang. Je AI-assistent stelt voor om alle tests meer tijd te geven. Dan merk je het misschien niet als een andere test trager wordt. [Beperk de ingreep tot die test](#9-blast-radius-snapback) en vraag hoelang hij voor en na de aanpassing duurt.

Mislukt de test nog altijd? [Geef je waarnemingen door](#15-unbiased-raw-observations-dump). Zo kan iemand anders de oorzaak zoeken zonder al van jouw verklaring uit te gaan. Je kunt op papier oefenen of met een AI-assistent die de betrokken bestanden kan lezen.

Beluister je de Engelse opname `[EN]`? Pauzeer dan bij elk probleem en formuleer zelf een opdracht. De medianen van 17 en 16 woorden komen uit twee steekproeven. Geen van beide onderzoeken ging na of kortere opdrachten beter werken.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/field-prompting.mp3"
  data-key="lg-field-prompting"
  data-title="Welke vervolgvraag stel je?"
  data-duration="133.042"
  data-chapters='[{"title":"Wat de steekproeven vertellen","start":0.0,"end":30.16},{"title":"Beperk de wijziging","start":30.16,"end":57.566},{"title":"Vraag om bewijs","start":57.566,"end":87.372},{"title":"Begin opnieuw zonder de diagnose","start":87.372,"end":133.042}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/field-prompting.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Wat de steekproeven vertellen</h4>
  <p>Hoe lang moet je volgende opdracht zijn? Bij 566 berichten van één ontwikkelaar bedroeg de mediaan 17 woorden. In een aparte verzameling van 966 verschillende opdrachten was de mediaan 16 woorden.</p>
  <p>Die cijfers beschrijven gewoontes. Geen van beide steekproeven onderzocht of een kortere opdracht een beter resultaat opleverde. Probeer drie situaties uit de gids. Kies na elk voorbeeld wat je nu zou vragen.</p>
  <h4>Beperk de wijziging</h4>
  <p>Eén knop is te breed op een smartphone. De assistent wil de gemeenschappelijke stijl voor alle knoppen op de site wijzigen. Wat zou je zeggen?</p>
  <p><em>4 seconden bedenktijd.</em></p>
  <p>“Probeer eerst alleen deze knop aan te passen. Toon me welke andere pagina’s zouden veranderen als je de gemeenschappelijke stijl aanpast.”</p>
  <p>Zo baken je de opdracht af en laat je ruimte om aan te tonen dat het probleem wel degelijk bij de gemeenschappelijke stijl ligt.</p>
  <h4>Vraag om bewijs</h4>
  <p>De assistent zegt dat alle tests slagen. Als je op je smartphone op Opslaan tikt, blijft het formulier openstaan. Hoe kun je uitsluitsel krijgen?</p>
  <p><em>4 seconden bedenktijd.</em></p>
  <p>“Vul op een smartphone een voorbeeldwaarde in, tik op Opslaan, open dezelfde fiche opnieuw en toon me welke waarde erin staat.”</p>
  <p>Aan een open formulier alleen zie je niet of de waarde bewaard is. Door de fiche opnieuw te openen controleer je wat je wilt weten.</p>
  <h4>Begin opnieuw zonder de diagnose</h4>
  <p>Na twee pogingen om de fout te herstellen verdwijnt de waarde nog altijd. In de overdracht staat “Het ligt zeker aan de cache. Los dat op.” Wat geef je een nieuwe beoordelaar mee?</p>
  <p><em>4 seconden bedenktijd.</em></p>
  <p>“Vul 7 in op het testformulier, tik op Opslaan en open dezelfde fiche opnieuw. Ik verwachtte een 7. Het veld was leeg. Hier zijn de stappen, de versie en de opname. Kun je dat herhalen?”</p>
  <p>Voeg relevante foutmeldingen toe nadat je privégegevens hebt verwijderd. Laat je vermoeden over de cache uit die eerste vraag. De volgende persoon kan de waarneming nu controleren en zelf een verklaring zoeken.</p>
</details>

Ik bekeek 1.600 gespreksverslagen van één ontwikkelaar die met drie programma’s in de terminal werkte. Ik liet automatische opdrachten en de uitvoer van die programma’s weg. Er bleven 129 gesprekken over waarin de ontwikkelaar zelf 566 berichten schreef.

- De **mediaan was 17 woorden** per bericht. Meegekopieerde opdrachten en foutmeldingen trokken het gemiddelde op tot 135,3 woorden.
- **48,1%** van de berichten telde hoogstens **15 woorden** en **77,4%** hoogstens **60**.
- In **36 gesprekken** schreef de ontwikkelaar minstens drie berichten, in **19 gesprekken** minstens tien. Het maximum was 41.

Kies voor een nieuwe taak een [startopdracht](prompt-patterns.md). Wil je bijsturen? Kopieer de opdracht in het kader en vul ontbrekende paden of voorwaarden aan. Met de oefening eronder controleer je het resultaat in vijf minuten.

---

## Hoe wil je bijsturen? { #sneloverzicht-voor-in-de-terminal }

Kies de situatie die je herkent. De link brengt je bij een korte opdracht en een manier om het resultaat te controleren.

| Situatie | Opdracht |
|---|---|
| Een lang gesprek loopt af | [1. Bereid de volgende taak voor](#1-one-big-prompt) |
| Controles overlappen | [2. Verdeel het nazicht](#2-recon-then-synthesis) |
| De tests slagen, maar werkt de pagina? | [3. Toon de toepassing](#3-forced-demo-trap) |
| Eén voorbeeld is fout | [4. Zoek gelijkaardige fouten](#4-error-class-escalation) |
| Je krijgt een takenlijst terug | [5. Voer de afgesproken taak uit](#5-authority-flip) |
| Twee pogingen zijn mislukt | [6. Laat iemand opnieuw kijken](#6-fresh-eyes-escalation) |
| Een tekst stapelt cijfers op | [7. Leg de keuze uit](#7-editorial-snapback) |
| Het script valt soms stil | [8. Test wat er bij fouten gebeurt](#8-anti-brittleness-pass) |
| Eén test is traag | [9. Beperk de wijziging](#9-blast-radius-snapback) |
| Dezelfde fout duikt weer op | [10. Voorkom herhaling](#10-upstream-immunity-capture) |
| Een nieuwe sessie mist context | [11. Noteer wat vaststaat](#11-consolidate-and-switch-mode) |
| Parallel werk verbruikt veel quotum | [12. Kies per taak een hulpmiddel](#12-live-budget-steering) |
| Je wilt een tweede advies | [13. Vraag advies zonder hulpmiddelen](#13-zero-tool-consultant) |
| Je nadert de gebruikslimiet | [14. Maak hervatten mogelijk](#14-graceful-hold-line-wrap-up) |
| Een vermoeden stuurt de beoordeling | [15. Geef waarnemingen door](#15-unbiased-raw-observations-dump) |
| De tekst valt in herhaling | [16. Kies wat je behoudt](#16-salvage-or-cut-editorial-prune) |

### Hoe vaak kwam elke aanpak voor? { #waargenomen-frequentie-in-het-corpus-van-129-sessies }

Zo lees je de eerste rij. In 87 van de 566 berichten ging het over de keuze van een hulpmiddel of een gebruikslimiet. Die berichten kwamen uit 46 gesprekken. De cijfers tonen hoe één ontwikkelaar werkte. Welke aanpak het best werkt, kun je er niet uit afleiden.

| Wat vroeg de ontwikkelaar? | Voorbeelden | Berichten | Aandeel van de 566 | Gesprekken |
|---|---|---:|---:|---:|
| Een model kiezen dat past bij de taak en het resterende budget | [12. Kies per taak een hulpmiddel](#12-live-budget-steering){ .technique-link } | 87 | 15,4% | 46 |
| Tonen dat het resultaat werkt | [3. Toon de toepassing](#3-forced-demo-trap){ .technique-link } | 79 | 14,0% | 61 |
| Werk afmaken waarvoor al toestemming was gegeven | [5. Voer de afgesproken taak uit](#5-authority-flip){ .technique-link } | 44 | 7,8% | 27 |
| Iemand anders het resultaat laten controleren | [4. Zoek gelijkaardige fouten](#4-error-class-escalation){ .technique-link }<br>[6. Laat iemand opnieuw kijken](#6-fresh-eyes-escalation){ .technique-link } | 44 | 7,8% | 31 |
| Het werk verdelen en de resultaten doorgeven | [1. Bereid de volgende taak voor](#1-one-big-prompt){ .technique-link }<br>[2. Verdeel het nazicht](#2-recon-then-synthesis){ .technique-link }<br>[11. Noteer wat vaststaat](#11-consolidate-and-switch-mode){ .technique-link } | 41 | 7,2% | 22 |
| Een verkeerde veronderstelling rechtzetten | [4. Zoek gelijkaardige fouten](#4-error-class-escalation){ .technique-link }<br>[9. Beperk de wijziging](#9-blast-radius-snapback){ .technique-link } | 38 | 6,7% | 27 |
| Voorkomen dat dezelfde fout terugkomt | [10. Voorkom herhaling](#10-upstream-immunity-capture){ .technique-link } | 36 | 6,4% | 29 |
| De formulering en bedoeling van de auteur behouden | [7. Leg de keuze uit](#7-editorial-snapback){ .technique-link } | 33 | 5,8% | 19 |
| De wijziging beperken en de gevolgen controleren | [8. Test wat er bij fouten gebeurt](#8-anti-brittleness-pass){ .technique-link }<br>[9. Beperk de wijziging](#9-blast-radius-snapback){ .technique-link } | 29 | 5,1% | 20 |
| Een eerdere beslissing opzoeken | [11. Noteer wat vaststaat](#11-consolidate-and-switch-mode){ .technique-link } | 17 | 3,0% | 12 |

*Ik voegde [advies vragen zonder toegang tot hulpmiddelen](#13-zero-tool-consultant) en de technieken 14 tot en met 16 pas na de telling toe. Hoe vaak ze voorkwamen, weten we dus niet.*

!!! info "Wat leerde ik uit een tweede reeks van 966 berichten?"
    De tweede steekproef telde 966 verschillende berichten zonder privégegevens (474 Antigravity, 246 OpenCode, 222 Claude Code, 24 Codex). De mediaan bedroeg 16 woorden, het gemiddelde 23. Van de opdrachten telde 48,9% hoogstens 15 woorden en 72,4% hoogstens 30. Voorbeelden 14 tot 16 komen uit die steekproef.

---

## De 16 praktijktechnieken

### 1. Bereid de volgende taak voor { #1-one-big-prompt }

```text
Schrijf een startopdracht voor de volgende sessie. Noem één
verbetering, de toegelaten bestanden, wat buiten de opdracht valt
en hoe je het resultaat test.
```

**Oefening van 5 minuten:** Zet een agent 2 minuten op een repo om zwakke plekken te zoeken en vuur deze beweging af. Tel hoeveel exacte bestandspaden, niet-doelen en verificatiecommando's ze ophaalt vergeleken met een oneliner die je zelf had getypt. *Sla over* als je de diagnose van de uitgaande sessie nog niet tegenover echte code hebt getoetst.

---

### 2. Verdeel het nazicht { #2-recon-then-synthesis }

```text
Laat per onderdeel één persoon lezen zonder iets te wijzigen.
Groepeer dubbele bevindingen en wijs elke schrijver aparte
bestanden toe.
```

**Oefening van 5 minuten:** Start 3 alleen-lezen verkenners (`links/docs`, `toegankelijkheid/UX`, `build/scripts`) begrensd op elk 150 woorden in een middelgrote repo en geef enkel hun samenvattingen aan één synthesizer om de top 3 fixes te kiezen. *Sla over* bij fouten binnen één enkel bestand.

---

### 3. Toon de toepassing { #3-forced-demo-trap }

```text
Neem de belangrijkste handelingen op met oefengegevens op
telefoon en computer. Bekijk de opname en meld waar je vastloopt.
```

**Oefening van 5 minuten:** Laat een agent een klein responsief kaartenraster bouwen, wacht tot hij "klaar" meldt en vuur deze beweging af met verplichte desktop- en mobiele screenshots die de agent zelf moet bekijken. *Sla over* bij headless bibliotheken waar het opnieuw afspelen van een CLI-commando de echte kernflow is.

---

### 4. Zoek gelijkaardige fouten { #4-error-class-escalation }

```text
Som de soorten fouten op. Zoek in alle documenten naar
gelijkaardige gevallen. Toon wat je zou verbeteren en wat je
ongemoeid zou laten.
```

**Vijf minuten, vijf documenten.** Het commando gebruikt nu `--output`. Er is één kop met de link `#install` en op de knop staat `Export`. De fout in A is al gemeld. Wat moet er nog veranderen?

- A · Installatie — voer `tool --out` uit.
- B · Snelstart — gebruik `--out` en zie `#setup`.
- C · Historiek — “Versie 1 gebruikte `--out`.”
- D · Hulp — klik op `Download` en zie `#install`.
- E · Voorbeeld — gebruik `--output` en klik op `Export`.

??? note "Verbetersleutel"
    Verbeter de opties in A en B, de link in B en de knopnaam in D. Naast A zijn er dus drie fouten. Tel apart hoe vaak je iets ten onrechte afkeurt. Het citaat in C, de link in D en beide instructies in E kloppen. De beste score is 3 op 3 gevonden en 0 op 4 onterecht afgekeurd.

---

### 5. Voer de afgesproken taak uit { #5-authority-flip }

```text
Voer de afgesproken omkeerbare lokale wijzigingen en controles
zelf uit. Meld het resultaat. Respecteer de afspraken over
publiceren, versturen en verwijderen.
```

Zie ook [Veiligheidsgrenzen](../safety/boundaries.md).

**Oefening van 5 minuten:** Vraag een agent een lokale Git pre-commitcheck in te stellen; als hij commando's afdrukt om zelf te draaien, vuur deze beweging af en vergelijk de tijd tot een geverifieerd werkende opstelling. *Sla over* bij productie-deploys, publieke pushes of uitgaande berichten.

---

### 6. Laat iemand opnieuw kijken { #6-fresh-eyes-escalation }

```text
Stop met wijzigen. Geef een nieuwe beoordelaar enkel het
commando, de deelbare foutmelding en de betrokken bestanden.
Welke test onderscheidt de mogelijke oorzaken?
```

**Oefening van 5 minuten:** Voed een chat met een aannemelijke maar foute hypothese, kijk hoe hij in een lus blijft hangen, en geef alleen de fouttrace en het bronpad aan een verse sessie om de nauwkeurigheid te vergelijken. *Sla over* op beurt 1 of bij overduidelijke tikfouten.

---

### 7. Leg de keuze uit { #7-editorial-snapback }

```text
Schrap slogans. Toon bij elk cijfer welke beslissing de lezer
ermee kan nemen. Behoud de onderbouwing en markeer waar uitleg
ontbreekt.
```

**Oefening van 5 minuten:** Omcirkel elk contrastcliché en elk ongemotiveerd getal in een concept-README van 200 woorden, pas deze beweging toe en lees beide versies hardop voor. *Sla over* voor juridische kennisgevingen of strikte API-referentietabellen.

---

### 8. Test wat er bij fouten gebeurt { #8-anti-brittleness-pass }

```text
Zoek vaste wachttijden en genegeerde fouten. Wacht op een
concrete gebeurtenis met een tijdslimiet. Test ook wat er gebeurt
als die uitblijft.
```

**Oefening van 5 minuten:** Geef een agent een kwetsbaar script van 40 regels met `sleep 2` en ongecontroleerde exitcodes, vuur deze beweging af en bekijk de diff voor foutafhandeling. *Sla over* bij microseconde-kritische lussen.

---

### 9. Beperk de wijziging { #9-blast-radius-snapback }

```text
Wijzig alleen tests/test_export.py. Laat pytest.ini en
tests/conftest.py ongemoeid. Voer de exporttest uit en toon welke
bestanden gewijzigd zijn.
```

**Controle.** Voer `python -m pytest tests/test_export.py` voor en na de wijziging uit. Vergelijk `git diff --name-only` met de beginsituatie. De fout moet verdwijnen zonder de test af te zwakken of een gedeeld bestand te wijzigen.

---

### 10. Voorkom herhaling { #10-upstream-immunity-capture }

```text
Herstel dit geval. Maak een herbruikbare controle die dezelfde
fout opspoort. Toon dat ze een fout voorbeeld afkeurt en een
juist voorbeeld aanvaardt.
```

**Oefening van 5 minuten:** Kies één fout die een AI deze week twee keer maakte (open stdin, verzonnen vlaggen, kapotte relatieve links) en laat hem een controlescript van 15 regels plus rooktest schrijven. *Sla over* bij wegwerpprototypes.

---

### 11. Noteer wat vaststaat { #11-consolidate-and-switch-mode }

```text
Bewaar gecontroleerde resultaten, open vragen, bestandspaden en
het volgende commando in HANDOFF.md. Laat de volgende lezer dit
aan de bestanden toetsen.
```

Zie ook [Faalwijze #1](agent-failure-modes.md#1-the-1531m-token-context-resending-trap).

**Oefening van vijf minuten.** Begin na drie beurten een nieuwe sessie met alleen `HANDOFF.md`. Vindt de agent het volgende commando en één punt dat nog niet getest is?

---

### 12. Kies per taak een hulpmiddel { #12-live-budget-steering }

```text
Controleer het resterende quotum. Gebruik scripts voor
inventarissen, een klein model voor ontwerpen en een krachtiger
model om moeilijke beslissingen na te kijken.
```

Zie ook [Faalwijze #2](agent-failure-modes.md#2-the-11-fork-70-minute-quota-burn).

**Oefening van 5 minuten:** Splits een klus van 3 stappen (linkscan, conceptfixes, toonreview van de startpagina) over een Python-script, een goedkope worker en een topmodel, en schat de tokenbesparing in. *Sla over* bij vragen van één beurt.

---

### 13. Vraag advies zonder hulpmiddelen { #13-zero-tool-consultant }

```text
Vergelijk de drie opties uitsluitend op basis van de bijgevoegde
samenvatting. Benoem je aannames, één risico per optie en een
lokale test.
```

**Vooraf.** Vat de voorwaarden, metingen en drie opties samen in hoogstens 400 woorden die je mag delen. Laat privénamen, paden en geheimen weg. Schakel hulpmiddelen uit. Een lege map alleen volstaat niet. De 15 tot 30 aanroepen en 15 tot 30% verbruik kwamen uit een andere opstelling. Drie adviezen op basis van de samenvatting kostten samen ongeveer 1% van zowel het vijfuurquotum als het weekquotum (8.500 tot 9.000 tokens per advies).

Zie ook [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern).

**Oefening van vijf minuten.** Schrijf 250 woorden over een fictief project. Toets drie aanbevelingen aan de bestanden en de tests. Welke zijn onderbouwd, weerlegd of nog niet getest?

---

### 14. Maak hervatten mogelijk { #14-graceful-hold-line-wrap-up }

```text
Begin geen nieuwe taak. Controleer de huidige wijziging, bewaar
onafgewerkt werk en noteer het volgende commando en de resterende
bestanden.
```

**Controle.** Doe tijdens een wijziging in drie bestanden alsof de voorbeeldgrens van 90% bereikt is. Kan een nieuwe sessie het werk hervatten en zien wat al getest is?

---

### 15. Geef waarnemingen door { #15-unbiased-raw-observations-dump }

```text
Bewaar het commando, de bestandspaden, het verwachte resultaat,
de letterlijke foutmelding en de duur. Laat vermoedens,
oplossingen en eerdere conclusies weg.
```

**Herschrijf “De cache is stuk.”** Geef door wat je zag. “`python -m pytest tests/test_export.py` mislukte twee keer in 30 seconden. Ik verwachtte 3 rijen en kreeg er 2.” De volgende lezer kan de cache of een andere oorzaak onderzoeken.

---

### 16. Kies wat je behoudt { #16-salvage-or-cut-editorial-prune }

```text
Geef elk stuk een score op tien voor nut voor de lezer. Behoud
vanaf acht, stel bij zeven één verbetering voor en bespreek
lagere scores. Wijzig nog niets.
```

**Oefening van 5 minuten:** Draai deze beweging op een conceptgids of README van 1.500 woorden en bekijk de lijst met `< 7/10`-schrappingen. Meet hoeveel korter en helderder de pagina wordt als je de geschrapte stukken wist in plaats van ze te herschrijven. *Sla over* bij compliancedocumenten of API-referenties waar elk veld gedocumenteerd moet blijven.

---

## Faalwijzen en eerlijke grenzen

Een korte opdracht veronderstelt dat de context bekend is. Vul ontbrekende paden, afspraken en criteria aan. Bewaar ze bij lange taken in een bestand. Controleer zelf het resultaat, ook als het antwoord overtuigend klinkt.

## Verder lezen

- [Kopieerklare promptpatronen](prompt-patterns.md): formele Turn-0-contracten, subagent-briefings en diffs voor en na.
- [Zeven echte faalwijzen van AI-agents](agent-failure-modes.md): gemeten incidentanalyses achter sessieresets, blinde verifiers en anti-schijnveiligheidsregels.
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md#the-zero-tool-frontier-consultant-pattern): 4-banenrouting en consultaties zonder tools.
- [AI-toolkit voor de klas](../teaching/classroom-ai-toolkit.md) en [Praktische labo's en checklists](../teaching/hands-on-labs-and-checklists.md): klasoefeningen en checklists vooraf.
- [Parallelle agentbatches](../workflows/wave-orchestration.md): parallelle alleen-lezen verkenners en gescheiden schrijf-worktrees coördineren.
