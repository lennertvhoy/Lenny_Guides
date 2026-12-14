---
title: Bewust delegeren
description: Praktische regels om te beslissen wat je aan AI overlaat, hoe je configuraties controleert die er juist uitzien, hoe je cognitieve schuld herkent en hoe je schijnveiligheid schrapt.
lang: nl
translation_key: conscious-delegation
---

# Bewust delegeren

> *Ik vertrouw mijn AI-agents niet. Net daarom kunnen ze doorwerken terwijl ik slaap.*

*(Liever luisteren? Op de [Engelstalige versie van dit essay](https://lennertvhoy.github.io/Lenny_Guides/essays/conscious-delegation/) `[EN]` staat een gesproken samenvatting van 5 minuten.)*

De meeste discussies over AI vallen uiteen in twee onbruikbare kampen. Het ene kamp behandelt taalmodellen als autonome collega's aan wie je een doel geeft en wegloopt. Het andere doet ze uit principe af als speelgoed. Allebei missen ze de echte praktijkvraag.

Na vier jaar werken met codingagents, lokale modellen en praktijklabo's is de kernregel nuchter: **delegeren houdt alleen stand wanneer jij zelf een werkend mentaal model van de taak behoudt, controles buiten de tekst van het model afdwingt en je eigen werk één niveau hoger tilt.**

---

## Waarom "het ziet er juist uit" geen controle is: de Cisco VLAN 50-case

Een chatbot die gokt, levert een zwakke alinea af. Een agent of configuratiegenerator die gokt, levert een keurig becommentarieerde configuratie af die pas in productie geruisloos stukloopt.

Neem een concreet netwerkvoorbeeld. *(Werk je niet met routers, lees gerust over de Cisco-syntax heen; exact hetzelfde foutpatroon duikt op bij SQL-migraties, CI-scripts en deployment-configuraties.)* De prompt leek scherp genoeg: *"Configureer een Cisco-router met VLAN 50 voor HR op 10.50.0.0, een DHCP-pool en een ACL die toegang tot management-VLAN 10 beperkt tot twee goedgekeurde IP's."* Het model gaf een propere configuratie terug met subinterfaces, DHCP-relay, expliciete ACL-regels en NAT-uitzonderingen. Bij snel nalezen leek elke regel recht uit het handboek te komen.

Regel voor regel nakijken legde **vier afzonderlijke fouten** bloot:

1. **Verkeerde trunkpoort (`GigabitEthernet0/1.50`):** Het model koos `Gi0/1` omdat dat de klassieke standaard in voorbeelden is. De echte trunk zat op `Gi0/2`. De subinterface bestond alleen in software en nergens op de kabel.
2. **Niet-gecontroleerd subnetmasker (`10.50.0.1 255.255.255.0`):** Omdat de prompt geen prefixlengte vermeldde, gokte het model op `/24` (de klassieke standaard uit handboeken), terwijl de campus `/23`-subnetten draaide. Elke DHCP-client zou de bovenste helft van het eigen broadcastdomein missen, met onverklaarbare ARP-time-outs als gevolg.
3. **Omgekeerd beveiligingsbeleid (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`):** Het model las "toegang tot VLAN 10 beperken" als een toelating voor het volledige HR-subnet in plaats van enkel de twee opgegeven hosts. Geldige uitgebreide Cisco-ACL-syntax, maar volledig omgekeerde beveiliging: elke HR-pc kreeg zo volle toegang tot alle managementdiensten.
4. **Onbestaande WAN-interface (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`):** De echte router gebruikte interfacenamen met drie cijfers (`GigabitEthernet0/0/0`). NAT-pakketten zouden stilzwijgend wegvallen.

Alleen de vierde fout (de interfacenaam) had een waarschuwing op de router zelf gegeven. De andere drie hadden een snelle controle overleefd en pas later schade aangericht. Lezen is scannen op herkenbare syntax; verifiëren is aannames, pakketpaden, randgevallen en echte bedoeling nakijken tegenover je eigen omgeving.

---

## De vijf-vragen-kaarttest

Voordat je een niet-triviale taak aan AI overlaat, controleer je of je zelf nog een werkende **Kaart** hebt: je eigen mentale model van hoe goed werk eruitziet, waar het stukloopt en hoe je het zonder ander AI-model nakijkt.

Beantwoord deze vijf vragen eerlijk:

| # | Vraag uit de kaarttest | Is het antwoord NEE |
|---|------------------------|---------------------|
| 1 | Kan je in twee gewone zinnen uitleggen wanneer het resultaat goed is? | Doe het eerst zelf. |
| 2 | Kan je drie typische fouten opnoemen bij deze taak? | Doe het eerst zelf. |
| 3 | Heb je een gelijkaardige taak zelf al minstens vijf keer uitgevoerd? | Doe het eerst zelf. |
| 4 | Herken je een fout van AI zonder een tweede model om raad te vragen? | Doe het eerst zelf. |
| 5 | Durf je je eigen naam te zetten onder je controle van het resultaat? | Doe het eerst zelf. |

Delegeren zonder werkende Kaart is geen delegeren maar gokken. Antwoord je ergens "nee", gebruik AI dan enkel als tutor of sparringpartner terwijl je de taak zelf uitvoert tot je fouten zelfstandig ziet.

---

## Vier vragen voordat een agent een bestand aanraakt

```mermaid
flowchart TD
    T["Taak komt binnen"] --> Q1{"Juridische, ethische of veiligheidskritische<br/>menselijke verantwoordelijkheid?"}
    Q1 -->|Ja| R["Niet uitbesteden<br/>(blijft mensenwerk)"]
    Q1 -->|Nee| Q2{"Geslaagd voor de vijf-vragen-kaarttest?"}
    Q2 -->|Nee| D["Doe het eerst zelf<br/>(AI enkel als tutor)"]
    Q2 -->|Ja| Q3{"Kernvaardigheid om te bewaren,<br/>of afgebakend / herhaalbaar werk?"}
    Q3 -->|Kernvaardigheid die je scherp wil houden| C["Samen doen of zelf doen<br/>(jij stuurt en controleert)"]
    Q3 -->|Afgebakend / herhaalbaar| Q4{"Sneller te controleren dan zelf doen?"}
    Q4 -->|Ja| V["Delegeer met vaste checks<br/>en een onafhankelijke controle"]
    Q4 -->|Nee| C
```

1. **Geef menselijke eindverantwoordelijkheid nooit weg.** Medische, juridische en veiligheidskritische beslissingen, definitieve punten en onomkeerbare externe acties blijven altijd bij een mens.
2. **Delegeer nooit zonder werkende Kaart.** Bouw eerst zelf vakkennis op voordat je uitvoering aan een model overlaat.
3. **Bescherm kernvaardigheden door samen te werken.** Laat AI alternatieven en randgevallen aandragen terwijl jij het ontwerp stuurt en elke stap zelf kan navertellen.
4. **Delegeer afgebakend, controleerbaar werk en check blind.** Mechanische refactors, inventarissen, eerste testvoorstellen en logtriage horen thuis op goedkopere modellen met een strakke bestandsscope en een onafhankelijke controle die alleen bestanden, diffs en echte commando-uitvoer ziet.

In nachtelijke runs en gecontroleerde tests meldden agents dode processen alsnog als "nog actief" en vergaten ze regels uit pure tekstprompts zodra host-hooks en onafhankelijke checks ontbraken (zie [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) `[EN]` en [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md) `[EN]`). **Een regel die nergens afgedwongen wordt, is hoogstens een suggestie.**

---

## Check op cognitieve schuld { #cognitive-debt-check }

**Cognitieve schuld** is de kloof tussen wat je met AI kan opleveren en wat je zelf nog echt begrijpt. Een klein beetje hoort erbij, maar ongemerkt groeit die kloof wanneer je code accepteert die je niet meer kan volgen of wanneer controleren verwatert tot snel doorscrollen.

Loop deze korte check eens per maand na. Herken je twee of meer punten, zet het delegeren voor dat onderdeel dan even op pauze:

- [ ] Je hebt deze week werk opgeleverd dat je niet regel voor regel kon uitleggen zonder de chat te herlezen.
- [ ] Je hebt een bug opgelost door alles opnieuw te laten genereren in plaats van de oorzaak te zoeken.
- [ ] Je nakijktijd zakte bijna naar nul omdat de vorige resultaten er proper uitzagen.
- [ ] Je voelt lichte onrust bij het idee om een kerntaak zonder AI te moeten uitvoeren.
- [ ] Je zou het onderwerp niet op een blanco blad aan een collega kunnen uitleggen.

**Vijf manieren om die kloof weer dicht te rijden:**

| Signaal | Aanpak |
|---------|--------|
| Opgeleverd werk niet kunnen uitleggen | **Uitleggen:** Schrijf op een blanco blad uit hoe het werkt; elke plek waar je stokt, traceer je zelf lijn per lijn. |
| Geen AI-fouten meer opmerken | **Breken:** Test het resultaat met ongeldige invoer en randgevallen tot het breekt en schrijf daar een echte test voor. |
| Kennis voelt geleend in plaats van eigen | **Lesgeven:** Leg het principe aan een collega uit aan de hand van een nieuw voorbeeld, zonder notities of chat. |
| Werkt in één opstelling maar breekt elders | **Aanpassen:** Verander één grote randvoorwaarde (schaal, platform, schema) en pas de oplossing zelf aan zonder opnieuw te genereren. |
| Vroegere kernvaardigheid kwijtgeraakt | **Heropbouwen:** Voer de taak één keer volledig zelf uit zonder AI en schakel pas daarna terug naar samenwerken. |

---

## De andere valkuil: schijnveiligheid

Agents niet blind vertrouwen betekent niet dat je ze moet verstoppen achter bureaucratie waar niemand om vroeg.

Wanneer agents zelf "veiligheidsmaatregelen" mogen verzinnen, verwarren ze *niets doen* al snel met *veilig zijn*: standaard dry-run-modi, verzonnen daglimieten of ongevraagde `"eerst jouw akkoord"`-remmen die echt werk stilleggen (zie [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater) `[EN]`).

Houd die scheiding scherp:

- **Schrap ongevraagde remmen.** Geen standaard dry-run, geen willekeurige dagtellers en geen `"Zal ik het aanzetten?"` nadat je vroeg om iets werkend op te leveren. Veilig stilstaan is mislukt werk.
- **Houd zes echte grenzen strak.** Geheimen beschermen, GUI-agents van je fysieke bureaublad houden ([Headless Hyprland Desktop](../safety/headless-agent-desktop.md) `[EN]`), expliciet akkoord voor onomkeerbare externe acties, werk- en persoonsgegevens gescheiden houden, wijzigingen van andere sessies respecteren en zware achtergrondjobs pauzeren bij latentiegevoelig werk ([Veiligheidsgrenzen](../safety/boundaries.md)).
- **Stuur op echte quotalimieten, niet op gokwerk.** Laat routinewerk op goedkopere modellen draaien en pauzeer nieuwe parallelle sessies zodra een echt quotavenster 90% raakt.

---

## Til je eigen waarde één niveau hoger

*"Laat AI mijn job niet overnemen"* verdedigt typwerk in plaats van oordeelsvermogen. Stel liever twee scherpere vragen:

1. *Welke laag van dit werk kan nu geautomatiseerd worden zonder kwaliteit in te leveren, risico te verhogen of menselijke verantwoordelijkheid weg te nemen?*
2. *Zodra die laag geautomatiseerd is, waar verschijnt het nieuwe knelpunt?*

Wanneer standaardcode goedkoop wordt, schuift het echte werk omhoog: taken scherp afbakenen, checks bouwen die niet te omzeilen zijn, stille fouten zien aankomen en beslissen wat überhaupt gebouwd moet worden.

## Verder lezen

- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) `[EN]`
- [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md) `[EN]`
- [Veiligheidsgrenzen](../safety/boundaries.md)
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md) `[EN]`
- [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]` (handboek in 9 hoofdstukken en PDF)
