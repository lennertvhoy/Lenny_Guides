---
title: "Veiligheidsgrenzen: echte limieten vs. schijnveiligheid"
description: Onderscheid de zes echte veiligheidsgrenzen voor elke AI-codingagent van ongevraagde dry-run-schakelaars, verzonnen daglimieten en ongevraagde toestemmingsvragen.
lang: nl
translation_key: safety-boundaries
---

# Veiligheidsgrenzen: echte limieten vs. schijnveiligheid

Heldere veiligheidsgrenzen houden een AI-codingagent snel en nuttig, zonder dat je terminal verzandt in bureaucratie of dat roekeloze commando's geheimen of echte data raken.

## Probleem

Workflows met AI-agents gaan op twee tegengestelde manieren mis:

- **Geen grenzen:** Een agent commit `.env` naar Git, kaapt je muiscursor terwijl je typt, plakt interne gegevens in een externe prompt of draait een onbegrensde `rm` buiten de projectmap.
- **Schijnveiligheid:** Een agent die een automatisering moet bouwen verzint zelf een daglimiet ("max 6 taken per dag"), zet een ongevraagde netwerkblokkade aan, levert alles standaard in dry-run-modus op of vraagt voor elke lokale aanpassing eerst toestemming.

Veilig stilstaan is mislukt werk. Goede grenzen vergrendelen de zes acties die echt schade aanrichten en schrappen elke verzonnen rem die normaal lokaal werk blokkeert.

## Wat in de praktijk werkt

Scheid vaste veiligheidsgrenzen scherp van verzonnen frictie:

| Echte harde limieten (altijd handhaven) | Schijnveiligheid (direct schrappen) |
| :--- | :--- |
| **1. Geheimen:** Print, commit, plak of deel nooit API-sleutels, tokens of privésleutels. | **Ongevraagde dry-run-standaarden:** Modi die enkel voorbereiden zonder iets uit te voeren wanneer je expliciet vroeg om iets werkend op te leveren. |
| **2. Live desktop:** Automatiseer of kaap nooit je fysieke scherm; isoleer GUI-agents in een headless desktop. | **Verzonnen daglimieten:** Willekeurige tellers ("max 6 runs/dag") in plaats van echte quotavensters uit te lezen. |
| **3. Uitgaande of onomkeerbare externe acties:** Verstuur geen mails, publiceer niets, betaal niets en push niet zonder expliciet akkoord. | **Ongevraagde toestemmingsvragen:** Vragen `"Zal ik het aanzetten?"` of een bevestigingsstap zetten op lokale, omkeerbare aanpassingen. |
| **4. Werk-, student- en persoonsgegevens (GDPR):** Zet nooit werkaccounts, leerlinggegevens of klantdata in commits, logs of externe modellen. | **Ongevraagde netwerk-sandboxes:** Tools blokkeren die je eigen shellsessie normaal gewoon mag draaien. |
| **5. MFA- en inlogpagina's:** Automatiseer of typ nooit in SSO- of MFA-schermen; stop en laat de gebruiker zelf inloggen. | **Onnodige terughoudendheid:** Weigeren om bestanden in de actieve projectrepo te bewerken terwijl de opdracht dat al toestaat. |
| **6. Back-ups en gelijktijdige sessies:** Maak eerst een back-up (of voorvertoning) voor destructieve deletes, en wis nooit ongecommitte wijzigingen van andere agents. | **Zelfverklaarde "groene" testen:** `"Klaar"` melden nadat een kapotte stap met een mock is omzeild in plaats van de echte check te draaien. |

```mermaid
flowchart TD
    A["Agent stelt actie voor"] --> B{"Raakt dit geheimen, GDPR/werkdata,<br/>MFA-login, live scherm of externe publicatie?"}
    B -- "Ja" --> C["HARDE STOP: Blokkeer of vraag<br/>expliciete actie/back-up van mens"]
    B -- "Nee" --> D{"Lokaal en omkeerbaar binnen<br/>de actieve projectrepo?"}
    D -- "Ja" --> E["Direct uitvoeren en verifiëren<br/>met echte bestanden/tests"]
    D -- "Nee (systeembreed / onbekend pakket)" --> F["Eerst voorvertoning (--dry-run / -print),<br/>bereik controleren, dan draaien"]
```

### Hoe de zes limieten in de praktijk werken

1. **Geheimen blijven buiten Git en prompts.** Echte sleutels staan in `.env` of een wachtwoordkluis; Git bewaart enkel `.env.example` met duidelijke nepwaarden.
2. **Je fysieke bureaublad blijft verboden terrein.** GUI-agents draaien in een [headless geneste Hyprland-compositor](headless-agent-desktop.md) `[EN]` zodat ze je cursor of open vensters niet raken.
3. **Niets verlaat je machine ongevraagd onder jouw naam.** Agents mogen lokaal berichten opstellen, exports opschonen en commits voorbereiden. Mailen, pushen naar publieke remotes, betalen of publiceren gebeurt pas na jouw akkoord.
4. **Werk- en persoonsgegevens lekken niet over grenzen heen.** Houd werkaccounts, leerlingresultaten, klantnamen en GDPR-data buiten gedeelde logs, publieke repo's en niet-goedgekeurde modellen.
5. **Authenticatie blijft mensenwerk.** Verloopt een sessie en verschijnt er een SSO- of MFA-scherm, dan stopt de tool netjes zodat jij zelf kan aanmelden.
6. **Onomkeerbare acties krijgen eerst een vangnet.** Bekijk te verwijderen bestanden vooraf, maak een back-up voordat je Git-geschiedenis herschrijft of een database migreert, en check `git status` zodat je werk van een andere sessie niet overschrijft.

## Praktische vangnet-commando's

Haal een per ongeluk gestaged `.env`-bestand terug zonder je lokale kopie te wissen:

```bash
git restore --staged .env
grep -E '^\.env' .gitignore
git status
```

Bekijk onbekende pakketten en opruimacties vooraf:

```bash
python3 -m pip install --dry-run <pakketnaam>

find ~/Projects/<repo> -name "*.log" -print
# Controleer de uitvoer, draai daarna pas:
find ~/Projects/<repo> -name "*.log" -delete
```

Vervang blinde `--force`-pushes op eigen branches door lease-controles zodat je niemands commits overschrijft:

```bash
git push --force-with-lease
```

## Valkuilen en eerlijke grenzen

- **`.gitignore` wist geen oude geheimen uit Git-geschiedenis.** Zit een sleutel al in een oudere commit, roteer het token dan meteen en schoon de geschiedenis op (zie [Secret Hygiene & Exports](secret-hygiene-and-exports.md) `[EN]`).
- **Pure tekstregels slijten in lange chats.** Handhaaf kritieke grenzen mechanisch met Git-hooks, pre-push scanners en statuscontroles (zie [ProjectState](../workflows/projectstate.md)).
- **Overijverige agents lopen stil vast.** Merk je dat een automatisering telkens ongevraagde bevestigingen of nep-daglimieten toevoegt, haal die rem dan uit het script in plaats van eromheen te werken (zie [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater) `[EN]`).

## Verder lezen

- [Secret Hygiene & Exports](secret-hygiene-and-exports.md) `[EN]`: schone exports met één startcommit zonder oude geschiedenis, `gitleaks`-controles en metadata opschonen.
- [Headless Hyprland Desktop for GUI Agents](headless-agent-desktop.md) `[EN]`: GUI-agents isoleren buiten je fysieke schermen.
- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) `[EN]`: praktijkvoorbeelden van schijnveiligheid, vastlopers en valse "klaar"-claims.
- [Bewust delegeren](../essays/conscious-delegation.md): beslissen wat je wel of niet uitbesteedt.
- [ProjectState](../workflows/projectstate.md): plannen, bewijs en grenzen rechtstreeks in de repo vastleggen.
