---
title: "Wat kun je aan AI overlaten?"
description: Praktische regels om te beslissen wat je aan AI overlaat, hoe je configuraties controleert die er juist uitzien, hoe je cognitieve schuld herkent en hoe je schijnveiligheid schrapt.
lang: nl
translation_key: conscious-delegation
---

# Wat kun je aan AI overlaten? { #bewust-delegeren }

Wil je een taak aan AI overlaten? Kies eerst één geval dat je zou goedkeuren en één dat je zou afkeuren. **Kun je beide zelf controleren?** Twijfel je? Vraag een uitgewerkt voorbeeld en probeer het volgende zelf.

**Probeer het met facturen.** Alleen betaalde facturen horen in het overzicht. A en B zijn betaald, C staat nog open. Vergelijk de nummers in het resultaat met A en B. Een lijst met A en C telt evenveel rijen en is toch fout.

> *Ik vertrouw mijn AI-agents niet. Net daarom kunnen ze doorwerken terwijl ik slaap.*

Ik vroeg om twee computers toegang te geven tot het beheernetwerk. De regel van de agent liet 256 bronadressen toe. Het commando zag er juist uit. Pas toen ik naging wat er met een pakket van een derde computer zou gebeuren, zag ik de fout.

**Test een derde adres.** Stel dat alleen `10.50.0.5` en `10.50.0.6` erdoor mogen. De regel houdt geen rekening met het laatste getal en geldt dus ook voor `10.50.0.7`. Zo valt de helft van het campusnetwerk (`/23`) onder de regel. Of het pakket aankomt of de verbinding vastloopt, hangt ook af van de route en de andere regels.

[Engelstalige versie van dit essay](https://lennertvhoy.github.io/Lenny_Guides/essays/conscious-delegation/) `[EN]`

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/conscious-delegation.mp3"
  data-key="lg-conscious-delegation"
  data-title="Hoeveel van het werk kun je zelf controleren?"
  data-duration="115.364"
  data-chapters='[{"title":"Een derde computer","start":0.0,"end":44.056},{"title":"Volg de route","start":44.056,"end":72.942},{"title":"Beslis wat je uit handen geeft","start":72.942,"end":115.364}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/conscious-delegation.mp3">Download de mp3 [EN]</a>. Schakel JavaScript in om een hoofdstuk te kiezen.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Lees de Nederlandse vertaling van de Engelse opname</summary>
  <h4>Een derde computer</h4>
  <p>Slechts twee computers van de personeelsdienst mogen het beheernetwerk bereiken. Een assistent schrijft een regel voor de router. Kies vóór je die leest een derde computer waarvan de router het verkeer moet tegenhouden.</p>
  <p>Stel dat de computer met adres 10.50.0.42 geen toestemming heeft. De voorgestelde regel houdt geen rekening met het laatste getal van het bronadres. Die regel zou verkeer van deze computer naar het beheernetwerk toelaten. Een adres dat begint met 10.50.1 valt buiten de regel.</p>
  <p>De regel geldt voor 256 bronadressen, de helft van het subnet van de campus. Zo weet je wat deze ene regel toelaat. Of de verbinding lukt, hangt ook af van andere regels en van de route die de pakketten volgen.</p>
  <h4>Volg de route</h4>
  <p>Er is nog een fout. De campus gebruikt een netwerkmasker van /23. In het voorstel staat /24. Met dat kleinere bereik kan een computer verkeer voor de andere helft naar een router sturen, ook al kan hij de andere computer rechtstreeks bereiken. Of er een time-out volgt, hangt van het netwerk af.</p>
  <p>Controleer ook de aansluitingen op het toestel. Zelfs een geldig commando kan op de verkeerde poort het bedoelde verkeer ongemoeid laten.</p>
  <h4>Beslis wat je uit handen geeft</h4>
  <p>Probeer beide fouten uit te leggen zonder naar het voorstel te kijken. Kun je een pakket bedenken dat erdoor moet, een dat de router moet tegenhouden en een dat net buiten de regel valt? Kun je elke beslissing zelf volgen?</p>
  <p>Lukt dat nog niet, laat de assistent dan uitleggen hoe het masker werkt. Neem de voorbeelden samen door. Zodra je de uitkomst kunt voorspellen, kun je een wijziging laten voorstellen en die aan je eigen voorbeelden toetsen. Beslis zelf wie uiteindelijk toegang krijgt.</p>
  <p>Probeer het volgende maand opnieuw op een blanco blad. Kun je nog een configuratie maken maar niet meer uitleggen wat ze doet? Volg dan eerst zelf weer de weg van een pakket voor je meer werk uit handen geeft.</p>
</details>

---

## Welke computers laat de router door? { #waarom-het-ziet-er-juist-uit-geen-controle-is-de-cisco-vlan-50-case }

Een virtueel lokaal netwerk (VLAN) houdt groepen toestellen op hetzelfde netwerk van elkaar gescheiden. De personeelsdienst (HR) gebruikt VLAN 50. Slechts twee computers van die dienst mogen naar het beheernetwerk op VLAN 10. De toegangsregels van de router (ACL) bepalen wie erdoor mag. DHCP kent automatisch netwerkadressen toe en NAT vertaalt adressen tussen netwerken.

Neem een concreet netwerkvoorbeeld. *(Werk je niet met routers, lees gerust over de Cisco-syntax heen; exact hetzelfde foutpatroon duikt op bij SQL-migraties, CI-scripts en deployment-configuraties.)* De prompt leek scherp genoeg: *"Configureer een Cisco-router met VLAN 50 voor HR op 10.50.0.0, een DHCP-pool en een ACL die toegang tot management-VLAN 10 beperkt tot twee goedgekeurde IP's."* Het model gaf een propere configuratie terug met subinterfaces, DHCP-relay, expliciete ACL-regels en NAT-uitzonderingen. Bij snel nalezen leek elke regel recht uit het handboek te komen.

Regel voor regel nakijken legde **vier afzonderlijke fouten** bloot:

1. **Verkeerde trunkpoort (`GigabitEthernet0/1.50`):** Het model koos `Gi0/1` omdat dat de klassieke standaard in voorbeelden is. De echte trunk zat op `Gi0/2`. De subinterface bestond alleen in software en nergens op de kabel.
2. **Niet-gecontroleerd subnetmasker (`10.50.0.1 255.255.255.0`):** Op de campus geldt `/23`. Dat stond niet in de opdracht. Gebruikt de computer op `10.50.0.5` ook de veronderstelde `/24`, dan stuurt hij verkeer naar `10.50.1.5` normaal via de router. Met `/23` probeert hij rechtstreeks te leveren. Controleer dus ook het masker op de computer.
3. **Omgekeerd beveiligingsbeleid (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`):** Door het jokertekenmasker `0.0.0.255` telt het laatste getal in het bronadres niet mee. De regel laat verkeer toe van `10.50.0.0` tot en met `10.50.0.255`, ook van computers die geen toegang mogen krijgen.
4. **Onbestaande WAN-interface (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`):** De echte router gebruikte interfacenamen met drie cijfers (`GigabitEthernet0/0/0`). Ga eerst na of de router de opdracht aanvaardt.

Een router kan melden dat een poort ontbreekt. Hij weet niet welke twee computers je bedoelt. Doorloop de regels in volgorde voor een toegelaten en een verboden adres.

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
4. **Delegeer afgebakend, controleerbaar werk en check blind.** Mechanische refactors, inventarissen, eerste testvoorstellen en logtriage horen thuis op goedkopere modellen met strak afgebakende bestanden en een onafhankelijke controle die alleen bestanden, diffs en echte commando-uitvoer ziet.

In nachtelijke runs en gecontroleerde tests meldden agents dode processen alsnog als "nog actief" en vergaten ze regels uit pure tekstprompts zodra host-hooks en onafhankelijke checks ontbraken (zie [Zeven echte foutpatronen bij AI-agents](../prompts/agent-failure-modes.md) en [Het probleem van gekoppelde controles](../prompts/correlated-verifier-problem.md)). **Een regel die nergens afgedwongen wordt, is hoogstens een suggestie.**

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

Wanneer agents zelf "veiligheidsmaatregelen" mogen verzinnen, verwarren ze *niets doen* al snel met *veilig zijn*: standaard dry-run-modi, verzonnen daglimieten of ongevraagde `"eerst jouw akkoord"`-remmen die echt werk stilleggen (zie [Foutpatroon #3](../prompts/agent-failure-modes.md#safety-theater)).

Houd die scheiding scherp:

- **Schrap ongevraagde remmen.** Geen standaard dry-run, geen willekeurige dagtellers en geen `"Zal ik het aanzetten?"` nadat je vroeg om iets werkend op te leveren. Veilig stilstaan is mislukt werk.
- **Houd zes echte grenzen strak.** Handhaaf alle zes vaste grenzen uit [Veiligheidsgrenzen](../safety/boundaries.md): (1) geheimen beschermen, (2) GUI-agents van je fysieke bureaublad houden ([Headless Hyprland-bureaublad](../safety/headless-agent-desktop.md), waarbij Hyprland een Wayland-vensterbeheerder is), (3) expliciet akkoord voor onomkeerbare externe acties, (4) werk-, student- en persoonsgegevens (GDPR) strikt gescheiden houden, (5) nooit SSO- of MFA-inlogschermen automatiseren, en (6) eerst een back-up nemen voor onomkeerbare verwijderacties terwijl je wijzigingen van andere sessies respecteert. Als extra praktische regel op een gedeeld werkstation pauzeer je zware achtergrondjobs tijdens latentiegevoelig werk.
- **Stuur op echte quotalimieten, niet op gokwerk.** Laat routinewerk op goedkopere modellen draaien en pauzeer nieuwe parallelle sessies zodra een echt quotavenster 90% raakt.

---

## Welke beslissingen neem je nog zelf? { #til-je-eigen-waarde-een-niveau-hoger }

Als een assistent het routinewerk doet, bepaal jij nog altijd wat je automatiseert en waar je controleert. Ik stel me twee vragen.

1. *Welke laag van dit werk kan nu geautomatiseerd worden zonder kwaliteit in te leveren, risico te verhogen of menselijke verantwoordelijkheid weg te nemen?*
2. *Zodra die laag geautomatiseerd is, waar verschijnt het nieuwe knelpunt?*

Als ik minder tijd nodig heb om standaardcode te schrijven, kan ik de opdracht beter afbakenen, controles bedenken die kleine fouten aan het licht brengen en afwegen of de wijziging de moeite waard is.

## Twee prompts om dezelfde fout te voorkomen { #twee-startprompts-voor-laag-9 }

Keert dezelfde fout terug telkens als je een bestand aanmaakt? Voeg een controle toe die de fout opspoort en pas het bronbestand aan. Het handboek noemt die vorm van toezicht **laag 9**. Vul tussen `[rechte haken]` je eigen fout of bestandspad in. De voorbeelden komen uit de [Governing AI Agents Prompt Library](https://lennertvhoy.github.io/governing-ai-agents/#prompt-library) `[EN]`. Zie ook [Kopieerbare promptpatronen #17](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule).

### 1. Maak van een fout een vaste regel

```text
We hebben in deze sessie een terugkerende fout ontdekt: [beschrijf de exacte fout en bestand:regel].
1. Benoem het onderliggende foutpatroon, niet enkel dit ene geval.
2. Voeg de kleinste automatische controle toe (een unittest, linterregel of pre-push-check) die bij deze fout luid had gefaald.
3. Voeg één heldere regel toe aan AGENTS.md of de juiste checklist die naar die controle verwijst.
4. Bewijs dat de nieuwe check faalt op het kapotte gedrag en slaagt na de fix.
```

### 2. Pas het bronbestand aan en draai de generator opnieuw

```text
Bewerk het gegenereerde uitvoerbestand ([pad naar uitvoerbestand]) niet rechtstreeks met de hand.
1. Zoek het bronbestand, sjabloon of generatorscript dat dit bestand opbouwt.
2. Voer de aanpassing door in dat bronbestand zodat toekomstige runs gelijk blijven lopen.
3. Draai de generator opnieuw en controleer met `git diff` dat de opnieuw gegenereerde uitvoer exact de bedoelde wijziging bevat zonder ongewenste neveneffecten.
```

## Verder lezen

Probeer het nu met een exportbestand. [Open het labo](../interactive/mutation-testing-lab.md) en voorspel welke controle een ontbrekende rij zal opmerken.

- [Zeven echte foutpatronen bij AI-agents](../prompts/agent-failure-modes.md)
- [Het probleem van gekoppelde controles](../prompts/correlated-verifier-problem.md)
- [Veiligheidsgrenzen](../safety/boundaries.md)
- [AI-toolkit voor de klas](../teaching/classroom-ai-toolkit.md)
- In [Laag 8.5](https://lennertvhoy.github.io/layer-8-5/) `[EN]` lees je hoe je een beperking afdwingt buiten de prompt.
- [Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) `[EN]` (praktijkverslag over waarom sterke lokale modellen op gewone consumentenhardware defensieve automatisering met echte verificatie en menselijke controle onvermijdelijk maken)
- [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) `[EN]` (handboek in 10 hoofdstukken met 38 geselecteerde prompttemplates en PDF)
