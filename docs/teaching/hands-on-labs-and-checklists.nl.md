---
title: Praktijklessen informatica en checklists
description: Bereid een les voor die ook zonder internet lukt. Leer hoe je een virtuele machine terugzet, herhaling inplant en nagaat of leerlingen hun oplossing begrijpen.
lang: nl
---

# Praktijklessen informatica en checklists { #praktijklabos-leschecklists }

Bereid je een praktijkles informatica voor? [Test eerst alles zonder netwerk](#preflight). Gebruik een kopie van de leerlingomgeving of een virtuele machine (VM) die je kunt terugzetten. Vermeld op het werkblad alle programma’s en bestanden die de leerlingen nodig hebben.

Wil je de leerstof later opnieuw inoefenen? FSRS-5 (Free Spaced Repetition Scheduler) berekent wanneer je die het best herhaalt.

## Probleem

Klassieke technische werkbladen lopen op twee voorspelbare manieren vast zodra codingassistenten de klas binnenkomen:

1. **Blind kopiëren verbergt ontbrekend inzicht.** Leerlingen kunnen een werkende reeks commando's plakken of een door AI gepolijste uitleg inleveren zonder te weten welke subnetgrens, rechtenflag of aanname het deed werken. Zodra één parameter verandert, valt alles stil.
2. **Kwetsbare labo-opstellingen begeven het in de les.** Labo's die afhangen van live externe API's, niet-gecachete pakketbronnen of breekbare VM-toestand leggen de hele klas plat wanneer wifi wegvalt of één leerling halverwege een configuratie sloopt.

AI gewoon verbieden verandert lesgeven in een politieronde die nog steeds alleen oppervlakkig resultaat meet. De duurzame oplossing is labo's bouwen rond **snappen *waarom***, offline betrouwbaarheid en aantoonbare transfer.

## Wat in de praktijk werkt

### 1. Bouw eerst het mentale model, daarna pas de formule

Begin met intuïtie voordat je notaties of snelrekentabellen geeft: volg wat een shell, pakketheader of subnetgrens fysiek scheidt voordat je bitmaskers uitrekent. Zodra een leerling kan schetsen waarom een host binnen of buiten een broadcastdomein valt, wordt binair rekenen een controle-instrument in plaats van stampwerk.

### 2. Laat leerlingen offline werken en hun oefenomgeving herstellen { #2-draai-labos-offline-first-met-veilig-herstel }

- **Lokale deterministische oefentools:** Subnetting- en **VLSM**-oefeningen (Variable Length Subnet Masking, netwerken opdelen in subnetten van verschillende grootte) werken het best wanneer leerlingen randgevallen lokaal uittesten zonder cloudafhankelijkheid. Combineer **CIDR**-splitsingen op papier (Classless Inter-Domain Routing, IP-subnetnotatie zoals `/24`) met een lokale CLI-tool zoals [`LenniesAmazingCIDRConverter`](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) `[EN]` (een PowerShell 7-CLI met een Nederlandse interface), zodat leerlingen netwerk-, broadcast- en hostbereiken offline uitrekenen en hun eigen rekenwerk meteen controleren.
- **Lokale AI-demo's als terugval:** Houd bij het demonstreren van AI-werkwijzen in de les altijd een lokaal model of een vooraf opgenomen deterministische trace klaar, zodat de les gewoon doorgaat als externe API's afknijpen of de schoolwifi uitvalt.
- **VM-snapshots als vangnet:** Maak een propere snapshot vóór elk labo met firewallregels, partities of daemonaanpassingen. Moedig leerlingen aan om configuraties kapot te maken, logs uit te lezen en binnen enkele seconden schoon terug te rollen in plaats van een lesuur te verliezen aan herinstallatie.

### 3. Plan herhalingen met `StudyState` en FSRS-5 { #3-koppel-labos-aan-studystate-en-fsrs-5-gespreid-herhalen }

Bewaar lesdoelen, bewijslogs en herhalingswachtrijen in gewone, door Git gevolgde Markdown en YAML met [StudyState](../workflows/studystate.md). StudyState koppelt FSRS-5 gespreid herhalen aan een strenge drempelcontrole zodat één juist antwoord een onderwerp alleen naar `practiced` tilt, nooit meteen naar `confirmed`, en achterstallige herhalingen altijd vóór nieuwe leerstof komen (verken het schema-duel live in de [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md)).

### 4. Verander één voorwaarde { #4-maak-opdrachten-inzichtbestendig }

Kies in de [keuzetabel](classroom-ai-toolkit.md#snelle-keuzetabel) een oefening die past bij de beschikbare tijd en de toegelaten hulp. Wijzig in een netwerklabo het aantal toestellen en laat de leerling aantonen welk subnet nog volstaat. Vijf minuten over? [Zoek gelijkaardige fouten](../prompts/field-prompting-techniques.md#4-error-class-escalation) op papier.

## Checklists en sjablonen

### Checklist vóór de start van een praktijklabo { #preflight }

Loop deze controle na voordat je een praktijkles geeft en speel de volledige demo één keer opnieuw vanuit een **lege werkruimte of verse offline VM-snapshot**, zodat verborgen instellingen op je eigen leerkrachtentoestel geen ontbrekende pakketten verbergen:

<!-- check-procedure -->
- **Controle:** Start de propere leerlingen-VM-snapshot (of lege tijdelijke werkruimte) met wifi uitgeschakeld en voer exact de werkbladcommando's uit van stap 1 tot het einde.
- **Verwacht:** Elk commando, elke lokale rekentool, elk testbestand en elke rollback rondt binnen de geplande lestijd af zonder niet-gecachete pakketten op te halen of persoonlijke dotfiles te lezen.
- **Indien anders:** Bundel de ontbrekende binary of het testbestand mee in de basissnapshot of lokale labobundel, maak opnieuw een snapshot en draai de schone test nog een keer vóór de les start.

**Test het herstel.** Laat in een oefenkopie één vereist pakket weg uit de lokale map. Schakel alle netwerkadapters uit. Noteer het eerste commando dat mislukt en de naam van het ontbrekende pakket. Zet dezelfde versie terug, herstel de VM en herhaal alles vanaf stap één tot en met het terugzetten. Als je enkel het mislukte commando herhaalt, blijven de volgende stappen ongetest.

```text
[ ] Basis-VM-snapshot gemaakt en rollback getest (< 30 s herstel)
[ ] Lokale labotools offline geverifieerd (bv. CIDR/VLSM-rekentool, testbestanden, lokale docs)
[ ] Lokale AI-terugval of gecachete demotrace getest met wifi uit
[ ] Bestanden met verstopte fouten klaargezet voor Kritiek & correctie
[ ] Kaartjes met gewijzigde randvoorwaarden geprint of offline klaargezet voor Variabelenwissel
[ ] Beleid rond AI-melding opgehangen (Groen / Geel / Rood-regels)
```

### Sjabloon voor AI-melding in de klas (Groen / Geel / Rood)

Neem een kort meldvak op bij ingeleverde laboverslagen (volledige beleidsjablonen in [AI-toolkit voor de klas](classroom-ai-toolkit.md#three-ai-use-policy-templates)):

```markdown
## Melding AI-gebruik
- **Groen (Toegelaten voor voorbereiding/debuggen):** Foutmeldingen uitleggen, oefenvragen drillen, syntax nakijken.
- **Geel (Toegelaten met melding):** Eerste verkenning; noteer wat je liet genereren en wat je zelf herschreef.
- **Rood (Geen AI):** Variabelenwissel-aanpassing, Blanco-blad-checks, peer teaching en mondelinge drie-keer-waarom-verdediging.

Ik gebruikte AI voor: [niets / oefenen / debuggen]
Ik werkte zonder AI uit: [subnetberekening / config-aanpassing / mondelinge verdediging]
```

### Verificatielus met StudyState

Voordat je een labomodule als afgerond markeert in een `StudyState`-repository:

1. Noteer de echt uitgevoerde commando's en waargenomen controle-uitvoer in `evidence/` (niet enkel *"labo geslaagd"*).
2. Werk eerst openstaande FSRS-5-herhalingen af voordat je de volgende module vrijgeeft.
3. Rond één korte mondelinge check of Variabelenwissel af; kan je zonder het werkblad erbij niet uitleggen *waarom* een route, masker of systemd-flag werkt, log het hiaat dan als herhalingspunt in plaats van de vaardigheid door te schuiven.

## Faalwijzen en eerlijke grenzen

- **Mondelinge checks en Variabelenwissels kosten begeleidingstijd.** Oefeningen van drie tot vijf minuten passen in kleinere groepen en labo's; grotere klassen hebben gestructureerde peer-teaching-duo's (`Geef les aan de achterste rij`) nodig om opstoppingen te voorkomen.
- **Geautomatiseerde labotesters checken uitvoer, geen begrip.** Slagen voor een lokale CIDR-controle bewijst dat de getallen kloppen, niet dat de leerling de grens onder een nieuwe randvoorwaarde kan afleiden.
- **Oneerlijke zelfbeoordeling ondermijnt FSRS-5.** Een antwoord met hints als moeiteloos herinnerd aanduiden rekt de herhalingsintervallen te ver op en verbergt cognitieve schuld tot op de examendag.
- **De snapshot overslaan kost lestijd.** Zonder geteste snapshot vooraf verandert één kapotte netwerkconfiguratie een debugoefening van 20 minuten in een uur VM's heropbouwen.

## Verder lezen

- [AI-toolkit voor de klas](classroom-ai-toolkit.md): volledige bibliotheek met oefeningen, mondelinge checks, rubric met 6 criteria en 3 beleidsjablonen.
- [Geef een foutmelding door zonder de oorzaak te verklappen](../prompts/field-prompting-techniques.md#15-unbiased-raw-observations-dump)
- [StudyState](../workflows/studystate.md) en [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md)
- [Studentenopstelling](../getting-started/student-setup.md): hosttools, Tailscale (privé WireGuard mesh-VPN), `tmux` en Termux opzetten.
- [Bewust delegeren](../essays/conscious-delegation.md): de Kaarttest, de Cisco VLAN 50-controle en checks op cognitieve schuld.
