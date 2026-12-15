---
title: Praktijklabo's & leschecklists
description: Ontwerp offline-first IT-klaslabo's, VM-snapshots als vangnet, studielussen met gespreid herhalen en inzichtbestendige opdrachten die echt begrip toetsen.
lang: nl
---

# Praktijklabo's & leschecklists

Ontwerp offline-first technische labo's, VM-herstelpunten als vangnet, **FSRS-5**-studielussen (Free Spaced Repetition Scheduler, een open-source algoritme voor gespreid herhalen) en klasopdrachten die echte mentale modellen toetsen in plaats van gekopieerde commando's of AI-uitvoer.

## Probleem

Klassieke technische werkbladen lopen op twee voorspelbare manieren vast zodra codingassistenten de klas binnenkomen:

1. **Blind kopiëren verbergt ontbrekend inzicht.** Leerlingen kunnen een werkende reeks commando's plakken of een door AI gepolijste uitleg inleveren zonder te weten welke subnetgrens, rechtenflag of aanname het deed werken. Zodra één parameter verandert, valt alles stil.
2. **Kwetsbare labo-opstellingen begeven het in de les.** Labo's die afhangen van live externe API's, niet-gecachete pakketbronnen of breekbare VM-toestand leggen de hele klas plat wanneer wifi wegvalt of één leerling halverwege een configuratie sloopt.

AI gewoon verbieden verandert lesgeven in een politieronde die nog steeds alleen oppervlakkig resultaat meet. De duurzame oplossing is labo's bouwen rond **snappen *waarom***, offline betrouwbaarheid en aantoonbare transfer.

## Wat in de praktijk werkt

### 1. Bouw eerst het mentale model, daarna pas de formule

Begin met intuïtie voordat je notaties of snelrekentabellen geeft: volg wat een shell, pakketheader of subnetgrens fysiek scheidt voordat je bitmaskers uitrekent. Zodra een leerling kan schetsen waarom een host binnen of buiten een broadcastdomein valt, wordt binair rekenen een controle-instrument in plaats van stampwerk.

### 2. Draai labo's offline-first met veilig herstel

- **Lokale deterministische oefentools:** Subnetting- en **VLSM**-oefeningen (Variable Length Subnet Masking, netwerken opdelen in subnetten van verschillende grootte) werken het best wanneer leerlingen randgevallen lokaal uittesten zonder cloudafhankelijkheid. Combineer **CIDR**-splitsingen op papier (Classless Inter-Domain Routing, IP-subnetnotatie zoals `/24`) met een lokale CLI-tool zoals [`LenniesAmazingCIDRConverter`](https://github.com/lennertvhoy/LenniesAmazingCIDRConverter) `[EN]` (een PowerShell 7-CLI met een Nederlandse interface), zodat leerlingen netwerk-, broadcast- en hostbereiken offline uitrekenen en hun eigen rekenwerk meteen controleren.
- **Lokale AI-demo's als terugval:** Houd bij het demonstreren van AI-werkwijzen in de les altijd een lokaal model of een vooraf opgenomen deterministische trace klaar, zodat de les gewoon doorgaat als externe API's afknijpen of de schoolwifi uitvalt.
- **VM-snapshots als vangnet:** Maak een propere snapshot vóór elk labo met firewallregels, partities of daemonaanpassingen. Moedig leerlingen aan om configuraties kapot te maken, logs uit te lezen en binnen enkele seconden schoon terug te rollen in plaats van een lesuur te verliezen aan herinstallatie.

### 3. Koppel labo's aan `StudyState` en FSRS-5 gespreid herhalen

Bewaar lesdoelen, bewijslogs en herhalingswachtrijen in gewone, door Git gevolgde Markdown en YAML met [StudyState](../workflows/studystate.md). StudyState koppelt FSRS-5 gespreid herhalen aan een strenge drempelcontrole zodat één juist antwoord een onderwerp alleen naar `practiced` tilt, nooit meteen naar `confirmed`, en achterstallige herhalingen altijd vóór nieuwe leerstof komen (verken het schema-duel live in de [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md)).

### 4. Maak opdrachten inzichtbestendig

Ontwerp opdrachten waarbij AI tijdens de voorstudie mag helpen, terwijl eindpunten afhangen van oordeel, aanpassing en live verdediging die een model niet kan nabootsen. Voor de volledige kant-en-klare set van 7 oefeningen, 4 mondelinge checks, de rubric met 6 criteria en 3 sjablonen voor AI-beleid, zie de **[AI-toolkit voor de klas](classroom-ai-toolkit.md)**.

| Werkvorm | Tijd | Hoe dit blind kopiëren voorkomt | AI-regel |
|---|---|---|---|
| **Variabelenwissel** | 20–30 min | Leerling past een werkende oplossing aan wanneer één randvoorwaarde verandert (aantal hosts, subnetmasker, foutmodus) zonder opnieuw te beginnen. | Toegelaten voor basis; **uit** tijdens wissel |
| **Kritiek & correctie** | 20–30 min | Leerling controleert een door AI gegenereerde configuratie of uitleg met verstopte feitelijke, logische en structurele fouten en verklaart elke oorzaak. | Toegelaten ter vergelijking na eerste ronde |
| **Leg het op drie manieren uit** | 15–25 min | Leerling legt één mechanisme uit aan een 12-jarige (geen jargon), een deskundige klasgenoot (randgevallen) en een scepticus (bezwaren). | Tutor voor opzoekwerk; **uit** bij schrijven |
| **Geef les aan de achterste rij** | 25–35 min | Duo's wisselen van rol; de leerling die verwarring speelt prikt randgevallen door terwijl de uitlegger zonder notities antwoordt. | Alleen voorbereiding; **uit** tijdens uitleg |
| **Drie-keer-waarom-oefening** | 3–5 min | Leerkracht vraagt tot drie keer *"Waarom?"* bij een ingeleverde keuze tot de redenering de basisprincipes raakt. | Mondeling; **uit** |
| **Blanco-blad-protocol** | 45–75 min | Periodieke uitvoering zonder boek of toestellen op kernmechanieken om **cognitieve schuld** (de kloof tussen wat je met AI kan inleveren en wat je zelf kan uitleggen of debuggen) vroeg op te merken. | **Uit** |

Voor dertien kant-en-klare **5-minuten-oefeningen rond het aansturen van AI**, zie [Praktijktechnieken voor prompts](../prompts/field-prompting-techniques.md).

## Checklists en sjablonen

### Checklist vóór de start van een praktijklabo { #preflight }

Loop deze controle na voordat je een praktijkles geeft en speel de volledige demo één keer opnieuw vanuit een **lege werkruimte of verse offline VM-snapshot**, zodat verborgen instellingen op je eigen leerkrachtentoestel geen ontbrekende pakketten verbergen:

<!-- check-procedure -->
- **Controle:** Start de propere leerlingen-VM-snapshot (of lege tijdelijke werkruimte) met wifi uitgeschakeld en voer exact de werkbladcommando's uit van stap 1 tot het einde.
- **Verwacht:** Elk commando, elke lokale rekentool, elk testbestand en elke rollback rondt binnen de geplande lestijd af zonder niet-gecachete pakketten op te halen of persoonlijke dotfiles te lezen.
- **Indien anders:** Bundel de ontbrekende binary of het testbestand mee in de basissnapshot of lokale labobundel, maak opnieuw een snapshot en draai de schone test nog een keer vóór de les start.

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
- [Praktijktechnieken voor prompts](../prompts/field-prompting-techniques.md): dertien klasoefeningen van 5 minuten en live stuurtechnieken voor agents.
- [StudyState](../workflows/studystate.md) en [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md)
- [Studentenopstelling](../getting-started/student-setup.md): hosttools, Tailscale (privé WireGuard mesh-VPN), `tmux` en Termux opzetten.
- [Bewust delegeren](../essays/conscious-delegation.md): de Kaarttest, de Cisco VLAN 50-controle en checks op cognitieve schuld.
