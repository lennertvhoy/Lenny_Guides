---
title: "Wat kun je aan AI overlaten?"
description: Praktische regels om te beslissen wat je aan AI overlaat, hoe je configuraties controleert die er juist uitzien, hoe je cognitieve schuld herkent en hoe je schijnveiligheid schrapt.
lang: nl
translation_key: conscious-delegation
---

# Wat kun je aan AI overlaten? { #bewust-delegeren }

Soms kan ik pas goed uitleggen wat ik wil als ik een eerste versie voor me zie. De eerste versie van mijn website was een prima portfolio. Toen ik ze zag, besefte ik dat ik liever een notitieboek had waarin bezoekers mijn experimenten zelf konden herhalen.

Ook als je iets voor het eerst doet, kun je veel leren uit zo’n voorstel. Zodra iemand op het resultaat moet kunnen rekenen, komt er iets bij. Hoe merk je dat de assistent iets vergeten is?

Wil je een taak aan AI overlaten? Kies eerst één geval dat je zou goedkeuren en één dat je zou afkeuren. **Kun je beide zelf controleren?** Twijfel je? Vraag een uitgewerkt voorbeeld en probeer het volgende zelf.

**Probeer het met facturen.** Alleen betaalde facturen horen in het overzicht. A en B zijn betaald, C staat nog open. Vergelijk de nummers in het resultaat met A en B. Een lijst met A en C telt evenveel rijen en is toch fout.

Je telt die twee rijen zo. Om de fout te zien, moet je weten welke facturen betaald zijn. Bij een lange lijst wil ik dus nog altijd kunnen teruggrijpen naar de oorspronkelijke betalingen. Daarom geef ik de assistent alleen leesrechten op die gegevens.

> *Ik vertrouw mijn AI-agents niet. Net daarom kunnen ze doorwerken terwijl ik slaap.*

Een AI-agent is een assistent die zelf stappen kan kiezen en hulpmiddelen kan gebruiken om een opdracht uit te voeren. Ik laat hem gerust doorwerken als ik kan bepalen wat hij mag doen en zelf het resultaat kan controleren. Bij een netwerk zag ik hoe makkelijk ik een fout mis als ik alleen test wat zou moeten werken.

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

## Vijf vragen om je eigen kennis te toetsen { #de-vijf-vragen-kaarttest }

Wat je zelf over de taak weet, vormt een soort **landkaart**. Voor ik een belangrijke opdracht uit handen geef, wil ik weten hoe een goed resultaat eruitziet, waar het kan mislopen en hoe ik dat merk zonder een tweede taalmodel te moeten raadplegen.

Ik gebruik deze vijf vragen om te bepalen wat ik nog moet oefenen. Vijf keer oefenen is mijn vuistregel, geen wetenschappelijk bepaalde grens. Neem een taak uit je eigen werk en beantwoord de vragen eerlijk.

| # | Vraag over je landkaart | Als je nee antwoordt |
|---|------------------------|---------------------|
| 1 | Kun je in twee gewone zinnen uitleggen wanneer het resultaat goed is? | Voer de taak eerst zelf uit en beschrijf daarna het resultaat. |
| 2 | Kun je drie typische fouten opnoemen bij deze taak? | Werk zelf een voorbeeld uit en zoek drie manieren waarop het kan mislopen. |
| 3 | Heb je een gelijkaardige taak zelf al minstens vijf keer uitgevoerd? | Oefen zelf met verschillende voorbeelden. Ik mik op vijf. |
| 4 | Herken je een fout van AI zonder een tweede model om raad te vragen? | Controleer eerst zelf een uitgewerkt voorbeeld. |
| 5 | Durf je je eigen naam te zetten onder je controle van het resultaat? | Doe het werk zelf en ga na waarop je elke beslissing baseert. |

Dat ik iets vijf keer zelf gedaan heb, zegt weinig over de juistheid van het zesde resultaat. Antwoord ik ergens ‘nee’, dan voer ik de taak voorlopig zelf uit. Ik vraag de assistent om uitleg of laat hem mijn redenering in vraag stellen. Zolang ik zelf geen fout herken, blijft het een gok om de beslissing uit handen te geven.

Neem voor het netwerkvoorbeeld eens twee andere adressen. Met welke derde computer kun je aantonen dat de regel te veel verkeer doorlaat? Dat wil ik zelf blijven oefenen, ook als ik de assistent de commando’s laat schrijven.

---

## Welk deel blijf je zelf doen? { #vier-vragen-voordat-een-agent-een-bestand-aanraakt }

Denk terug aan de netwerkregel. Je kan de assistent de opdrachten laten intikken en toch zelf willen uitzoeken welke computers toegang krijgen. Doorloop de vragen voor elk deel van de taak apart.

```mermaid
flowchart TD
    T["Kies één deel"] --> Q1{"Moet een mens de<br/>eindbeslissing nemen?"}
    Q1 -->|Ja| R["Beslis zelf en geef<br/>zelf je akkoord"]
    Q1 -->|Nee| Q2{"Vijf keer ja op<br/>de kennisvragen?"}
    Q2 -->|Nee| D["Probeer het eerst zelf.<br/>Vraag een tip."]
    Q2 -->|Ja| Q3{"Mis je dan oefening<br/>die je nog nodig hebt?"}
    Q3 -->|Ja| C["Neem zelf de leiding.<br/>Controleer elke stap."]
    Q3 -->|Nee| Q4{"Gaat nakijken sneller<br/>dan zelf doen?"}
    Q4 -->|Ja| V["Geef dit deel uit handen.<br/>Controleer het apart."]
    Q4 -->|Nee| C
```

1. **Hou de eindbeslissing in eigen handen.** Bij een definitief cijfer, een juridische of medische beslissing, een veiligheidscontrole of een belofte aan iemand anders moet een bevoegd persoon ja of nee kunnen zeggen.
2. **Toets je kennis.** Blijf je bij een van de vijf vragen hierboven steken? Werk dan eerst zelf een voorbeeld uit. Vraag de assistent om een tip.
3. **Kies wat je wil blijven oefenen.** Je kan vandaag het juiste antwoord kennen en toch oefening nodig hebben om het te blijven kunnen. Neem die beslissing zelf. Laat de assistent een lastig geval bedenken om je antwoord te toetsen.
4. **Vergelijk de tijd om iets te maken met de tijd om het na te kijken.** Kan je een kleine, duidelijk omschreven taak sneller nakijken dan uitvoeren? Geef ze dan uit handen. Voor een inventaris, een eerste test of een lijst met fouten volstaat soms een goedkoper model. Geef het alleen de nodige bestanden. Tel de rijen met een script of laat iemand het resultaat met de opdracht vergelijken voor die het verslag van de assistent leest. Duurt de controle langer, doe het werk dan zelf of samen.

Een assistent meldde ooit dat een test nog liep terwijl die al gestopt was. Even het proces nakijken gaf uitsluitsel. Lees [hoe je dat zelf kan controleren](../prompts/agent-failure-modes.md#hooks) en [waarom twee beoordelaars dezelfde fout kunnen missen](../prompts/correlated-verifier-problem.md).

---

## Check op cognitieve schuld { #cognitive-debt-check }

Als een assistent code schrijft die ik niet kan volgen, krijg ik vandaag iets af dat ik morgen misschien niet meer kan herstellen. Het verschil tussen wat je met AI kunt opleveren en wat je zelf begrijpt, heet **cognitieve schuld**. Een beetje is normaal. Het verschil kan ongemerkt groeien als je de moeilijke stukken niet meer oefent of wijzigingen alleen nog vluchtig bekijkt.

Overloop deze lijst eens per maand. Herken je twee of meer signalen? Neem dat deel van het werk dan een tijdje zelf over en oefen het opnieuw.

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

Ik besteed die oefentijd liever aan beslissingen waarbij ik me kan vergissen. Ik leer weinig van telkens op ‘ja’ klikken zodra een assistent een nieuwe versie klaar heeft. Eén overbodige vraag om toestemming kan het werk ook een hele dag ophouden.

Wanneer agents zelf "veiligheidsmaatregelen" mogen verzinnen, verwarren ze *niets doen* al snel met *veilig zijn*: standaard dry-run-modi, verzonnen daglimieten of ongevraagde `"eerst jouw akkoord"`-remmen die echt werk stilleggen (zie [Foutpatroon #3](../prompts/agent-failure-modes.md#safety-theater)).

Houd die scheiding scherp:

- **Schrap ongevraagde remmen.** Geen standaard dry-run, geen willekeurige dagtellers en geen `"Zal ik het aanzetten?"` nadat je vroeg om iets werkend op te leveren. Veilig stilstaan is mislukt werk.
- **Houd zes echte grenzen strak.** Handhaaf alle zes vaste grenzen uit [Veiligheidsgrenzen](../safety/boundaries.md): (1) geheimen beschermen, (2) GUI-agents van je fysieke bureaublad houden ([Headless Hyprland-bureaublad](../safety/headless-agent-desktop.md), waarbij Hyprland een Wayland-vensterbeheerder is), (3) expliciet akkoord voor onomkeerbare externe acties, (4) werk-, student- en persoonsgegevens (GDPR) strikt gescheiden houden, (5) nooit SSO- of MFA-inlogschermen automatiseren, en (6) eerst een back-up nemen voor onomkeerbare verwijderacties terwijl je wijzigingen van andere sessies respecteert. Als extra praktische regel op een gedeeld werkstation pauzeer je zware achtergrondjobs tijdens latentiegevoelig werk.
- **Stuur op echte quotalimieten, niet op gokwerk.** Laat routinewerk op goedkopere modellen draaien en pauzeer nieuwe parallelle sessies zodra een echt quotavenster 90% raakt.

---

## Welke beslissingen neem je nog zelf? { #til-je-eigen-waarde-een-niveau-hoger }

Als ik weet wat ik kan overlaten aan de assistent, wil ik het werk ook eenvoudiger kunnen opvolgen. Ik hoef niet te zien hoe een programma elke regel inleest om de lijst met betaalde facturen te controleren. Ik wil wel kunnen nagaan waar elk bedrag vandaan komt en fouten kunnen rechtzetten. Daarom stel ik mezelf twee vragen.

1. *Welke laag van dit werk kan nu geautomatiseerd worden zonder kwaliteit in te leveren, risico te verhogen of menselijke verantwoordelijkheid weg te nemen?*
2. *Zodra die laag geautomatiseerd is, waar verschijnt het nieuwe knelpunt?*

Als ik minder tijd nodig heb om standaardcode te schrijven, kan ik de opdracht beter afbakenen, controles bedenken die kleine fouten aan het licht brengen en afwegen of de wijziging de moeite waard is. Als ik kan uitleggen waarom factuur C niet op de lijst hoort en dat kan aantonen aan de hand van de betalingen, laat ik de assistent met een geruster hart een langere lijst opstellen.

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
