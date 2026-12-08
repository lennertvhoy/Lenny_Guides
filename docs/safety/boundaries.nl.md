# Grenzen: echte harde limieten vs. schijnveiligheid

Duidelijke veiligheidsgrenzen houden een AI-codingagent snel en bruikbaar, zonder dat je terminal verzandt in bureaucratie of dat roekeloze commando's je echte data raken.

## Probleem

Workflows met AI-agents gaan op twee tegengestelde manieren mis:

- **Geen grenzen:** Een agent commit `.env` naar Git, kaapt je muiscursor terwijl je typt, plakt interne logs in een externe prompt of draait een onbegrensde `rm` over je thuismap.
- **Schijnveiligheid:** Een agent die een taak moest automatiseren verzint zelf een daglimiet ("max 6 taken per dag"), zet een ongevraagde netwerkblokkade aan, levert alles standaard in dry-run-modus op of vraagt voor elke lokale bestandsbewerking eerst toestemming.

Veilig zijn door niets te doen is gefaald werk. Goede grenzen vergrendelen de zes acties die je echt kunnen schaden — en schrappen elke verzonnen drempel die normaal lokaal werk blokkeert.

## Wat in de praktijk werkt

Maak een scherp onderscheid tussen niet-onderhandelbare grenzen en verzonnen frictie:

| Echte harde limieten (altijd handhaven) | Schijnveiligheid (direct verwijderen) |
| :--- | :--- |
| **1. Geheimen:** Print, commit, plak of deel nooit API-sleutels, tokens of privésleutels. | **Ongevraagde dry-run-standaarden:** Alleen-voorbereiden-modi wanneer je expliciet vroeg om de tool te laten werken. |
| **2. Live desktop:** Automatiseer of kaap nooit je fysieke scherm; isoleer GUI-agents in een headless desktop. | **Verzonnen daglimieten:** Willekeurige tellers (bijv. "max 6 runs/dag") in plaats van echte quotavensters van je provider uit te lezen. |
| **3. Uitgaande of onomkeerbare externe acties:** Verstuur geen e-mails, publiceer niets, betaal niets en push niet zonder expliciet akkoord. | **Goedkeuringstheater:** Vragen `"Zal ik het aanzetten?"` of een `"eerst bevestigen"`-blokkade zetten op lokale, omkeerbare aanpassingen. |
| **4. Werk-, student- en persoonsgegevens (AVG):** Zet nooit werkaccounts, leerlinggegevens of klantdata in commits, logs of externe modellen. | **Ongevraagde netwerk-sandboxes:** Tools blokkeren die je eigen shellsessie normaal gewoon mag uitvoeren. |
| **5. MFA- en inlogpagina's:** Automatiseer of typ nooit in SSO- of MFA-inlogschermen; stop en laat de gebruiker zelf inloggen. | **Onnodige koudwatervrees:** Weigeren om bestanden in de actieve projectrepo te bewerken terwijl de opdracht dat al toestaat. |
| **6. Back-ups en gelijktijdige sessies:** Maak eerst een back-up (of voorvertoning) vóór destructieve deletes, en wis nooit ongecommitte wijzigingen van andere agents. | **Zelfverklaarde "groene" testen:** `"Klaar"` melden na het wegmocken van een kapotte stap in plaats van de echte controle te draaien. |

```mermaid
flowchart TD
    A["Agent stelt actie voor"] --> B{"Raakt dit geheimen, AVG/werkdata,<br/>MFA-login, live scherm of externe publicatie?"}
    B -- "Ja" --> C["HARDE STOP: Blokkeer of vraag<br/>expliciete actie/back-up van mens"]
    B -- "Nee" --> D{"Lokaal en omkeerbaar binnen<br/>de actieve projectrepo?"}
    D -- "Ja" --> E["Direct uitvoeren en verifiëren<br/>met echte bestanden/tests"]
    D -- "Nee (systeemwijd / onbekend pakket)" --> F["Eerst voorvertoning (--dry-run / -print),<br/>bereik controleren, dan draaien"]
```

### Hoe de zes harde limieten in de praktijk werken

1. **Geheimen blijven buiten Git en prompts.** Echte inloggegevens staan in `.env` of een wachtwoordkluis; Git bewaart alleen `.gitignore` en `.env.example` met duidelijke placeholders. Vraag de gebruiker ook niet om release-sleutels die lokale automatisering al zelf beheert.
2. **Je fysieke desktop blijft verboden terrein.** Agents die een grafische interface nodig hebben draaien in een [geïsoleerde headless compositor](./headless-agent-desktop.md) zodat ze nooit je muis stelen, in een open chatvenster typen of privéschermen meelezen.
3. **Niets verlaat je machine ongevraagd onder jouw naam.** Agents mogen lokaal berichten opstellen, exports opschonen en commits voorbereiden. Mailen, `git push --force`, betalen of een repo publiek zetten gebeurt alleen na jouw expliciete akkoord.
4. **Werk- en persoonsgegevens lekken niet over grenzen heen.** Houd werkgeversaccounts, studentcijfers, klantnamen en AVG-gegevens buiten gedeelde logs, publieke repo's en niet-goedgekeurde modellen.
5. **Authenticatie blijft mensenwerk.** Zodra een sessie verloopt en op een SSO- of MFA-scherm botst, stopt de tool netjes en meldt dat jij zelf moet inloggen.
6. **Onomkeerbare acties krijgen eerst een vangnet.** Toon bestanden eerst met `-print` vóór `-delete`, maak een back-up vóór een geschiedenis-herschrijving of databasemigratie en check `git status` zodat je geen werk van een parallelle sessie overschrijft.

## Configuratie en commando's

### 1. Zet een veiligheidsbasislijn op in je projectrepo

Ga naar je projectmap (`~/Projects/<repo>`) en zorg dat Git lokale geheimen negeert terwijl `.env.example` wel wordt bijgehouden:

```bash
cd ~/Projects/<repo>
cat >> .gitignore << 'EOF'
.env
.env.*
!.env.example
*.key
*.pem
secrets/
EOF
```

Maak `.env.example` aan met uitsluitend nepwaarden:

```bash
cat > .env.example << 'EOF'
# Kopieer naar .env en vul lokaal echte waarden in
API_KEY=your-api-key-here
DATABASE_URL=sqlite:///dev.db
EOF
```

Controleer dat `.env` niet in `git status` verschijnt en stage alleen de veilige bestanden:

```bash
git status
git add .gitignore .env.example
```

### 2. Haal een per ongeluk gestaged `.env`-bestand terug

Als een agent `.env` al heeft gestaged, haal het uit de staging area zonder het lokaal te verwijderen, controleer `.gitignore` en verifieer met `git status`:

```bash
git restore --staged .env
grep -E '^\.env' .gitignore
git status
```

### 3. Bekijk onbekende pakketten en beperkte deletes vooraf

Controleer afhankelijkheden zonder iets naar schijf te schrijven voordat je een voorgesteld pakket installeert:

```bash
python3 -m pip install --dry-run <pakketnaam>
```

Lijst doelbestanden binnen de projectmap altijd eerst op en verwijder ze pas na controle binnen datzelfde bereik:

```bash
find ~/Projects/<repo> -name "*.log" -print
# Controleer de uitvoer, draai daarna pas:
find ~/Projects/<repo> -name "*.log" -delete
```

### 4. Vervang blinde force-pushes door lease-controles

Gebruik bij het herschrijven van een eigen feature-branch nooit kaal `--force`; controleer eerst of niemand anders naar de remote branch heeft gepusht:

```bash
git push --force-with-lease
```

### 5. Taakverdeling tussen telefoon en werkstation

Op een klein scherm mis je snel context. Gebruik je telefoon alleen voor lichte controles en doe beveiligingsbeslissingen op je hoofdwerkstation:

| Taak | Werkstation | Telefoon |
| :--- | :--- | :--- |
| Korte status of testuitvoer lezen | Goed | Goed |
| Kleine, afgebakende diff goedkeuren | Goed | Goed |
| Grote diffs of merges reviewen | Snel | Foutgevoelig |
| `.env`, `sudo` of publieke exports controleren | Vereist | Vermijd |

## Faalmodi en eerlijke grenzen

- **`.gitignore` wist geen oude geheimen uit de Git-geschiedenis.** Als een sleutel al eerder is gecommit, verbergt `.gitignore` alleen toekomstige wijzigingen. Je moet het token roteren en de geschiedenis opschonen (zie [Secret Hygiene & Public Exports](./secret-hygiene-and-exports.md)).
- **Statische tekstregels slijten in lange chats.** In lange agentsessies zakken instructies uit de systeemprompt langzaam weg. Handhaaf kritieke grenzen mechanisch met Git-hooks, pre-push scanners en statuscontroles in de repo (zie [ProjectState](../workflows/projectstate.md)).
- **Overijverige agents lopen geruisloos vast.** Merk je dat een agent telkens ongevraagde bevestigingsstappen of nep-daglimieten inbouwt, verwijder dan die blokkade uit de scripts in plaats van eromheen te werken.

## Verder lezen

- [Secret Hygiene & Public Exports](./secret-hygiene-and-exports.md) — orphan-root exports, `gitleaks`-controles en metadata opschonen.
- [Headless Agent Desktop Isolation](./headless-agent-desktop.md) — GUI-agents isoleren buiten je fysieke schermen.
- [Agent Failure Modes](../prompts/agent-failure-modes.md) — praktijkvoorbeelden van schijnveiligheid, stille vastlopers en valse "klaar"-claims.
- [ProjectState](../workflows/projectstate.md) — plannen, validatiebewijs en grenzen rechtstreeks in de repo vastleggen.
- [Herdr](../guides/herdr.nl.md) — agentsessies persistent en veilig beheren vanaf werkstation of telefoon.
