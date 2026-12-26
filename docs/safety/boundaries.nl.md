---
title: Wat mag je agent zelf doen?
description: Leg vast wat een programmeeragent zelf mag doen, wanneer hij toestemming moet vragen en welke gegevens hij nooit mag delen.
lang: nl
translation_key: safety-boundaries
---

# Wat mag je agent zelf doen? { #veiligheidsgrenzen-echte-limieten-vs-schijnveiligheid }

Je vraagt een agent om een fout in je code te herstellen. Mag hij de wijziging ook publiceren? **Alleen als je daar uitdrukkelijk toestemming voor geeft.** Een lokale wijziging aan een bestand dat Git volgt, kun je ongedaan maken. Van een gepubliceerd bestand kan iemand al een kopie hebben. Met zes afspraken bepaal je wat de agent zelf mag doen, wanneer hij toestemming nodig heeft en wat hij nooit mag doen.

!!! info "Voor de voorbeelden"
    Gebruik een programmeeragent die de projectafspraken in `AGENTS.md` leest, Git en `ripgrep` (`rg`) op Linux, macOS of Windows met het Windows-subsysteem voor Linux (WSL).

## Probleem

Workflows met AI-agents gaan op twee tegengestelde manieren mis:

- **Geen grenzen:** Een agent commit `.env` naar Git, kaapt je muiscursor terwijl je typt, plakt interne gegevens in een externe prompt of draait een onbegrensde `rm` buiten de projectmap.
- **Schijnveiligheid:** Een agent die een automatisering moet bouwen verzint zelf een daglimiet ("max 6 taken per dag"), zet een ongevraagde netwerkblokkade aan, levert alles standaard in dry-run-modus op of vraagt voor elke lokale aanpassing eerst toestemming.

Veilig stilstaan is mislukt werk. Goede grenzen vergrendelen de zes acties die echt schade aanrichten en schrappen elke verzonnen rem die normaal lokaal werk blokkeert.

## Wat in de praktijk werkt

Scheid vaste veiligheidsgrenzen scherp van verzonnen frictie:

| Echte harde limieten (altijd handhaven) | Schijnveiligheid (direct schrappen) |
| :--- | :--- |
| **1. Geheimen:** Print, commit, plak of deel nooit API-sleutels, tokens of privésleutels. | **Ongevraagde standaard dry-run-modus:** Modi die enkel voorbereiden zonder iets uit te voeren wanneer je expliciet vroeg om iets werkend op te leveren. |
| **2. Live desktop:** Automatiseer of kaap nooit je fysieke scherm; isoleer GUI-agents in een headless desktop. | **Verzonnen daglimieten:** Willekeurige tellers ("max 6 runs/dag") in plaats van echte quotavensters uit te lezen. |
| **3. Uitgaande of onomkeerbare externe acties:** Verstuur geen mails, publiceer niets, betaal niets en push niet zonder expliciet akkoord. | **Ongevraagde toestemmingsvragen:** Vragen `"Zal ik het aanzetten?"` of een bevestigingsstap zetten op lokale, omkeerbare aanpassingen. |
| **4. Werk-, student- en persoonsgegevens (GDPR):** Zet nooit werkaccounts, leerlinggegevens of klantdata in commits, logs of externe modellen. | **Ongevraagde netwerk-sandboxes:** Tools blokkeren die je eigen shellsessie normaal gewoon mag draaien. |
| **5. MFA- en inlogpagina's:** Automatiseer of typ nooit in SSO- of MFA-schermen; stop en laat de gebruiker zelf inloggen. | **Onnodige terughoudendheid:** Weigeren om bestanden in de actieve projectrepo te bewerken terwijl de opdracht dat al toestaat. |
| **6. Back-ups en gelijktijdige sessies:** Maak eerst een back-up (of voorvertoning) voor onomkeerbare verwijderacties, en wis nooit ongecommitte wijzigingen van andere agents. | **Schijnbaar "groene" tests:** `"Klaar"` melden nadat een kapotte stap met een mock is omzeild in plaats van de echte check te draaien. |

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
2. **Je fysieke bureaublad blijft verboden terrein.** GUI-agents draaien in een [headless geneste Hyprland-compositor](headless-agent-desktop.md) zodat ze je cursor of open vensters niet raken.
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
PACKAGE_NAME="pytest"
REPO_NAME="my-project"

python3 -m pip install --dry-run "$PACKAGE_NAME"

find "$HOME/Projects/$REPO_NAME" -name "*.log" -print
# Only after approval and backup, restrict deletion to reviewed files:
# find "$HOME/Projects/$REPO_NAME" -type f -name "*.log" -delete
```

Mag je de geschiedenis van je eigen branch `topic` herschrijven? Leg dan vast welke laatste commit op de server je hebt nagekeken. Komt er daarna werk van iemand anders bij, dan beschermt de weigering dat werk. Bij een gewone `--force-with-lease` kan een automatische fetch ongemerkt het verwachte versienummer wijzigen.

```bash
git fetch origin || exit 1
reviewed=$(git rev-parse --verify refs/remotes/origin/topic) || exit 1
git log --oneline "HEAD..$reviewed"
git diff --stat "$reviewed" HEAD
# Only after review, backup and explicit approval:
# git push --force-with-lease="refs/heads/topic:$reviewed" origin HEAD:refs/heads/topic
```

## Verborgen fouten opsporen (`|| true`, verzwakte assertions)

Agents die onder druk staan om een groene build af te leveren, verstoppen fouten soms in plaats van ze op te lossen. Drie veelvoorkomende sluipwegen zijn foutcodes inslikken met een losse `|| true`, scripts standaard op `DRY_RUN=1` zetten zodat er niets draait, en bestaande test-assertions versoepelen zodat kapotte code toch slaagt.

Draai een snelle controle met `rg` (`ripgrep`, een snelle zoektool voor code) en `git diff` voordat je wijzigingen van een agent samenvoegt:

```bash
# 1. Spoor losse `|| true` of ingeslikte fouten op in scripts, Makefiles en CI-workflows
rg -n '\|\|\s*true\b' scripts/ .github/ Makefile

# 2. Vang ongevraagde dry-run-, shadow-mode- of no-op-standaardwaarden
rg -ni '(dry[_-]?run|shadow[_-]?mode|no[_-]?op)\s*[:=]\s*(1|true|yes)' scripts/ src/

# 3. Controleer elke toegevoegde, geschrapte of overgeslagen assertion in je test-diff
git diff -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
git diff --cached -- tests/ | rg -n '^[+-].*(assert|expect|skip|xfail|pytest\.mark)'
```

Elke `|| true` in een script hoort een korte toelichting op één regel te krijgen die precies uitlegt welke onschuldige foutcode verwacht wordt (bijvoorbeeld `grep` die `1` teruggeeft wanneer niets overeenkomt). Elke ongevraagde `DRY_RUN=1` of verzwakte assertion weiger je en los je bij de oorzaak op.

## Problemen oplossen

| Wat zie je? | Wat is er aan de hand? | Wat doe je? |
| --- | --- | --- |
| Een lokale proef blijft op `DRY_RUN=1` staan | Een oud script simuleert nog elke stap. | Controleer de afgesproken opdracht. Herstel de lokale uitvoering en test ook een fout geval. |
| De melding over `.env` blijft terugkomen | Een eerdere commit bevat de sleutel nog. | Trek de sleutel in en vervang hem meteen. Bekijk daarna de [uitleg over schone exports](secret-hygiene-and-exports.md). Bespreek eerst of je de geschiedenis mag herschrijven. |
| Git weigert met `stale info` | De branch op de server wijkt af van de nagekeken versie. | Stop. Haal de wijzigingen op met `git fetch origin` en bekijk ze met `git log HEAD..origin/topic`. Verwerk ze samen met de andere auteur. Vervang de controle nooit door `--force`. |

## Valkuilen en eerlijke grenzen

- **`.gitignore` wist geen oude geheimen uit Git-geschiedenis.** Zit een sleutel al in een oudere commit, roteer het token dan meteen en schoon de geschiedenis op (zie [Geheimen beheren & schone exports](secret-hygiene-and-exports.md)).
- **Pure tekstregels slijten in lange chats.** Handhaaf kritieke grenzen mechanisch met Git-hooks, pre-push scanners en statuscontroles (zie [ProjectState](../workflows/projectstate.md)).
- **Overijverige agents lopen stil vast.** Merk je dat een automatisering telkens ongevraagde bevestigingen of nep-daglimieten toevoegt, haal die rem dan uit het script in plaats van eromheen te werken (zie [Foutpatroon #3](../prompts/agent-failure-modes.md#safety-theater)).

## Kopieerbare startprompts

Gebruik deze drie prompts (afgeleid uit hoofdstuk 5 van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch5) `[EN]`; zie ook [Kopieerbare promptpatronen #21](../prompts/prompt-patterns.md#21-add-six-hard-limits-strip-fake-red-tape)) om echte grenzen vast te leggen en schijnveiligheid op te ruimen:

### 1. Zes harde limieten toevoegen aan `AGENTS.md`

```text
Voeg een beknopte sectie "Harde veiligheidsgrenzen" toe aan AGENTS.md met alleen deze zes vaste regels:
1. Print, commit, kopieer of plak nooit geheimen, tokens of privésleutels in prompts of logs.
2. Automatiseer of klik nooit op mijn fysieke bureaublad; draai GUI-acties enkel in een aparte headless omgeving.
3. Verstuur geen berichten, publiceer niets, betaal niets en push niet naar externe remotes zonder expliciet akkoord.
4. Houd werk-, student-, klant- en GDPR-persoonsgegevens uit logs, commits en niet-goedgekeurde modellen.
5. Typ nooit in SSO- of MFA-inlogschermen en omzeil ze niet; stop netjes en verwittig mij om zelf aan te melden.
6. Maak eerst een back-up of voorvertoning voor onomkeerbare lokale verwijderacties, en gooi nooit ongecommitte wijzigingen van andere sessies weg.

Vermeld ook expliciet: voeg geen ongevraagde standaard dry-run-modus, verzonnen daglimieten of ongevraagde toestemmingsvragen toe voor lokale, omkeerbare wijzigingen binnen deze repository.
```

### 2. Echte regels scheiden van schijnveiligheid

```text
Loop AGENTS.md, wrapperscripts en automatiseringsconfiguraties in deze repository na. Verdeel elke rem, schakelaar, limiet of bevestigingsvraag in twee lijsten:
1. Echte harde limieten (geheimen, live bureaublad, externe acties, werk- of persoonsgegevens, SSO/MFA-inlogschermen of back-ups voor verwijderacties).
2. Verzonnen schijnveiligheid (ongevraagde standaard dry-run-modus, willekeurige dagtellers, ongevraagde netwerkblokkades of bevestigingsvragen voor omkeerbaar lokaal werk).
Noem voor elke vondst het exacte bestand en regelnummer, en verzin geen nieuwe remmen.
```

### 3. Schijnveiligheid opruimen en echt testen

```text
Verwijder elke vorm van verzonnen schijnveiligheid die we net vonden (ongevraagde DRY_RUN-standaardwaarden, verzonnen daglimieten, alleen-voorbereiden-schakelaars en overbodige bevestigingsvragen voor lokaal werk).
Laat alle zes echte harde limieten volledig intact.
Draai de echte workflow daarna end-to-end op een concrete lokale testcase (niet in dry-run-modus) en toon de ruwe commando-uitvoer die bewijst dat alles werkt.
```

## Verder lezen

- [Geheimen beheren & schone exports](secret-hygiene-and-exports.md): schone exports met één startcommit zonder oude geschiedenis, `gitleaks`-controles en metadata opschonen.
- [Headless Hyprland-bureaublad](headless-agent-desktop.md): GUI-agents isoleren buiten je fysieke schermen.
- [Zeven echte foutpatronen bij AI-agents](../prompts/agent-failure-modes.md): praktijkvoorbeelden van schijnveiligheid, vastlopers en valse "klaar"-claims.
- [Bewust delegeren](../essays/conscious-delegation.md): beslissen wat je wel of niet uitbesteedt.
- [ProjectState](../workflows/projectstate.md): plannen, bewijs en grenzen rechtstreeks in de repo vastleggen.
- [Governing AI Agents: Chapter 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5) `[EN]`: volledig hoofdstuk over veiligheidsgrenzen en promptbibliotheek.
