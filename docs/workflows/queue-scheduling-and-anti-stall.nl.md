---
title: Wachtrijplanning, quotabanden en anti-stilstandbewaking
description: Vervang misleidende groene servicedashboards door twee eerlijke anti-stilstandmetrieken, routeer werk over echte 0-70% / 70-90% / 90%+ quotabanden en dwing rustige meldingen af die bestand zijn tegen de wet van Goodhart.
description: Spoor verouderde controles, te lang lopende taken en vastgelopen wachtrijen op met Python en SQLite. Plan werk op basis van het beschikbare quotum.
---

# Wachtrijplanning, quotabanden en anti-stilstandbewaking

Spoor vastgelopen agentwachtrijen op zelfs wanneer elke daemon-healthcheck op groen staat, routeer geautomatiseerd werk op basis van echte quotavensters van de provider in plaats van verzonnen daglimieten en houd meldingen rustig zodat waarschuwingen echt gelezen worden.

!!! info "Bereik en vereisten"
    - Bouw een controleprogramma voor de terminal. De quotagrenzen en meldingslimieten zijn voorbeelden van beleid. De SQL-query toont welke categorieën je best nakijkt.
    - **Runtime:** Python 3.11+ standaardbibliotheek met SQLite (`sqlite3`), plus optionele `sqlite3`-CLI om de categoriequery rechtstreeks te draaien. Werkt op Linux, macOS en Windows via WSL (Windows Subsystem for Linux).
    - **Planners:** Optioneel cron of Linux `systemd`-usertimers voor periodieke wachtrijcontroles.
    - **Doelgroep:** Ontwikkelaars en beheerders die AI-agents op de achtergrond, terugkerende automatiseringen of multi-model takenwachtrijen draaien.

## Probleem: wanneer een groen dashboard een voor 92% bevroren wachtrij verbergt

Klassieke infrastructuurdashboards meten of processen nog leven: draait de daemon? Gaf de HTTP-healthcheck (Hypertext Transfer Protocol) `200 OK` terug? Waren er het voorbije uur nul crashes?

Een AI-agentorchestrator kan 100% groen scoren op elke beschikbaarheidsprobe en toch nul echt werk verzetten. In echte productieopstellingen kunnen goedbedoelde veiligheidsschillen (ongevraagde dry-run-vlaggen, willekeurige limieten van `"max 6 taken/dag"`, gepauzeerde projecten en `"bevestig eerst"`-blokkades) meer dan 90% van een goedgekeurde wachtrij bevriezen terwijl de planner elke minuut braaf ronddraait en `"healthy"` meldt.

## Twee cijfers over de wachtrij en wat ze missen { #anti-stall-metrics }

Zet precies twee getallen bovenaan je statusscherm en CLI-samenvatting (Command-Line Interface):

1. **`oldest_approved_wait_age_sec`**: hoe lang (in seconden) de oudste door een mens goedgekeurde taak onaangeroerd in de wachtrij ligt te wachten.
2. **`verified_jobs_finished_today`**: hoeveel taken de status `VERIFIED_DONE` haalden (afgesloten door een onafhankelijke controle op echte artefacten, niet zelfgemeld `"klaar"`) sinds `00:00` UTC (Coordinated Universal Time).

Het voorbeeld slaat alarm als een taak langer dan vier uur wacht, als er na minstens een halfuur wachten vandaag nog niets gecontroleerd en afgerond is of als minstens de helft van de wachtende taken geblokkeerd is. Een taak die meteen start, telt niet meer mee. Vul bij de start `started_at` in. Een ontbrekende starttijd, een start in de toekomst of een looptijd van meer dan acht uur geeft ook alarm. Hetzelfde geldt voor ontbrekende, mislukte of meer dan vijf minuten oude controles en tijdstippen in de toekomst. Pas de grenzen aan je planning aan. Een taak kan tussen controles vastlopen. [Controleer het resultaat](projectstate.md#count-check) voor je ze afvinkt.

### Uitvoerbaar SQLite-schema en eerlijke status-CLI

Bewaar `queue_status.py` en gebruik een nieuwe databank in een privémap. Ontbreekt de kolom in een oude databank, voer dan één keer `ALTER TABLE jobs ADD COLUMN started_at INTEGER` uit op een kopie. Vul de echte starttijden in als Unix-tijd in seconden. Zet de verwachte diensten in `required`.

```python
#!/usr/bin/env python3
"""Honest anti-stall queue monitor: flags frozen queues even when daemons are green."""
from __future__ import annotations

import argparse
import datetime
import json
import os
import sqlite3
import time
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('APPROVED', 'RUNNING', 'BLOCKED_GATE', 'VERIFIED_DONE', 'FAILED')),
    approved_at INTEGER NOT NULL,
    finished_at INTEGER,
    started_at INTEGER
);

CREATE TABLE IF NOT EXISTS service_probes (
    name TEXT PRIMARY KEY,
    ok INTEGER NOT NULL,
    checked_at INTEGER NOT NULL
);
"""


def init_queue_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(db_path, os.O_CREAT | os.O_RDWR, 0o600)
    os.close(fd)
    os.chmod(db_path, 0o600)
    conn = sqlite3.connect(db_path, timeout=5.0)
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA busy_timeout = 5000;")
    conn.executescript(SCHEMA)
    conn.commit()
    return conn


def evaluate_queue(
    conn: sqlite3.Connection,
    *,
    now: int | None = None,
    max_wait_sec: int = 4 * 3600,
    max_run_sec: int = 8 * 3600,
    max_probe_sec: int = 300,
) -> dict:
    now_ts = int(time.time()) if now is None else now
    utc_day_start = int(
        datetime.datetime.fromtimestamp(now_ts, tz=datetime.timezone.utc)
        .replace(hour=0, minute=0, second=0, microsecond=0)
        .timestamp()
    )

    oldest_row = conn.execute(
        "SELECT MIN(approved_at) FROM jobs WHERE status IN ('APPROVED', 'BLOCKED_GATE')"
    ).fetchone()
    oldest_approved_at = oldest_row[0]
    oldest_wait_sec = max(0, now_ts - oldest_approved_at) if oldest_approved_at is not None else 0

    verified_today = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status = 'VERIFIED_DONE' AND finished_at BETWEEN ? AND ?",
        (utc_day_start, now_ts),
    ).fetchone()[0]

    waiting_total = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status IN ('APPROVED', 'BLOCKED_GATE')"
    ).fetchone()[0]

    blocked_gates = conn.execute(
        "SELECT COUNT(*) FROM jobs WHERE status = 'BLOCKED_GATE'"
    ).fetchone()[0]

    required = {"scheduler", "worker-pool"}
    probes = conn.execute("SELECT name, ok, checked_at FROM service_probes").fetchall()
    reasons = [f"missing probe: {name}" for name in sorted(required - {p[0] for p in probes})]
    for name, ok, checked in probes:
        if ok != 1:
            reasons.append(f"failed probe: {name}")
        if not 0 <= now_ts - checked <= max_probe_sec:
            reasons.append(f"stale or future probe: {name}")
    all_probes_green = not reasons

    running = conn.execute("SELECT id, started_at FROM jobs WHERE status = 'RUNNING'").fetchall()
    for job, start in running:
        if start is None or start > now_ts:
            reasons.append(f"unknown or future start: {job}")
        elif now_ts - start > max_run_sec:
            reasons.append(f"run too long: {job} ({now_ts - start}s)")
    if oldest_wait_sec > max_wait_sec:
        reasons.append(f"oldest_approved_wait_age_sec={oldest_wait_sec / 3600:.1f}h exceeds {max_wait_sec / 3600:.1f}h")
    if waiting_total > 0 and verified_today == 0 and oldest_wait_sec >= 1800:
        reasons.append("approved jobs waiting with 0 verified_jobs_finished_today")
    if waiting_total > 0 and (blocked_gates / waiting_total) >= 0.5:
        pct = round(100 * blocked_gates / waiting_total)
        reasons.append(f"{pct}% of waiting queue frozen behind gates")

    health = "RED" if reasons else "GREEN"
    return {
        "health": health,
        "all_probes_green": all_probes_green,
        "oldest_approved_wait_age_sec": oldest_wait_sec,
        "verified_jobs_finished_today": verified_today,
        "waiting_total": waiting_total,
        "running_total": len(running),
        "blocked_gates": blocked_gates,
        "reasons": reasons,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Check anti-stall queue metrics.")
    ap.add_argument("--db", required=True, help="Path to queue SQLite database")
    ap.add_argument("--max-wait-hours", type=int, default=4)
    args = ap.parse_args()

    conn = init_queue_db(Path(args.db).expanduser())
    try:
        conn.execute("BEGIN")
        report = evaluate_queue(conn, max_wait_sec=args.max_wait_hours * 3600)
    finally:
        conn.close()

    print(json.dumps(report, indent=2))
    return 0 if report["health"] == "GREEN" else 2


if __name__ == "__main__":
    raise SystemExit(main())
```

### Unittest die bewijst dat een 92% bevroren wachtrij RED triggert

Bewaar dit als `test_queue_status.py` en draai `python3 -m unittest -v test_queue_status.py`:

```python
#!/usr/bin/env python3
"""Prove that a 92% frozen queue turns RED even when every daemon probe is green."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from queue_status import evaluate_queue, init_queue_db


class TestAntiStallMetrics(unittest.TestCase):
    def test_frozen_queue_is_red_despite_green_probes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            try:
                now = 1_700_050_000
                # All daemon liveness probes are green
                conn.execute("INSERT INTO service_probes VALUES ('scheduler', 1, ?)", (now,))
                conn.execute("INSERT INTO service_probes VALUES ('worker-pool', 1, ?)", (now,))

                # 23 of 25 jobs (92%) frozen behind gates for 6 hours; 0 verified finished today
                for i in range(23):
                    conn.execute(
                        "INSERT INTO jobs(title, category, status, approved_at) VALUES (?, 'ops', 'BLOCKED_GATE', ?)",
                        (f"gated-job-{i}", now - 6 * 3600),
                    )
                for i in range(2):
                    conn.execute(
                        "INSERT INTO jobs(title, category, status, approved_at) VALUES (?, 'ops', 'APPROVED', ?)",
                        (f"queued-job-{i}", now - 6 * 3600),
                    )
                conn.commit()

                report = evaluate_queue(conn, now=now, max_wait_sec=4 * 3600)
                self.assertTrue(report["all_probes_green"])
                self.assertEqual(report["verified_jobs_finished_today"], 0)
                self.assertEqual(report["health"], "RED")
                self.assertTrue(any("92%" in r for r in report["reasons"]))
            finally:
                conn.close()

    def test_running_without_waiters(self):
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            now = 1_700_050_000
            conn.executemany("INSERT INTO service_probes VALUES (?, 1, ?)",
                             [("scheduler", now), ("worker-pool", now)])
            conn.execute("""INSERT INTO jobs(title,category,status,approved_at,started_at)
                            VALUES ('night','ops','RUNNING',?,?)""", (now-43200, now-43200))
            report = evaluate_queue(conn, now=now)
            self.assertEqual(report["waiting_total"], 0)
            self.assertTrue(report["all_probes_green"])
            self.assertEqual(report["health"], "RED")
            self.assertIn("run too long", report["reasons"][0])
            conn.execute("UPDATE jobs SET started_at=?", (now,))
            self.assertEqual(evaluate_queue(conn, now=now)["health"], "GREEN")
            conn.close()

    def test_stale_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            conn = init_queue_db(Path(tmp) / "queue.db")
            now = 1_700_050_000
            conn.executemany("INSERT INTO service_probes VALUES (?, 1, ?)",
                             [("scheduler", now), ("worker-pool", now-301)])
            report = evaluate_queue(conn, now=now)
            self.assertFalse(report["all_probes_green"])
            self.assertIn("stale or future probe: worker-pool", report["reasons"])
            self.assertEqual(report["health"], "RED")
            conn.close()


if __name__ == "__main__":
    unittest.main()
```

<!-- check-procedure -->
- **Controle:** Voer `python3 -m unittest -v test_queue_status.py` uit. Probeer in een lege oefenmap `python3 queue_status.py --db demo.db`.
- **Verwacht:** Drie tests slagen. Het aparte commando geeft `RED` en afsluitcode 2 omdat de nieuwe databank nog geen controles bevat.
- **Indien anders:** Maak de laatste controle precies 300 seconden oud. Welke test zal nu mislukken? Een recente controle verhelpt een looptijd van twaalf uur niet.

## Werk prioriteren en routeren per quotaband { #quota-bands }

Rangschik wachtende taken op **bespaarde menstijd per eenheid modelquotum**, niet op los ticketaantal. Eén lastige buildfout oplossen die een mens 90 minuten bespaart, wint het van 15 kleine tikfouten in docs oppoetsen.

Pas vier concrete planningsregels toe:

1. **Bescherm diepe focusblokken:** Vuur nooit niet-urgente meldingen, zware CPU-/GPU-testsuites (Graphics Processing Unit) of interactieve goedkeuringsvragen af tijdens ingeplande menselijke focusuren of actief werk op de desktop. Draai zware batchtaken tijdens rustige uren of 's nachts.
2. **Draai eerst goedkope deterministische controles:** Voer controles zonder tokens als eerste uit (schijfruimte, Git-status, syntaxchecks, linters, unittests en quotalezingen). Is de build stuk of raakt de schijf vol, faal dan snel en gratis voordat je LLM-tokens (Large Language Model) uitgeeft.
3. **Routeer op echte quotabanden van de provider (nooit verzonnen dagtellers):** Lees je werkelijke gebruiksvensters bij de provider uit (limieten per 5 uur, per week of per maand) en stuur de routing dynamisch bij over drie banden:

| Gebruiksband bij provider | Bandlabel | Toegestane automatisering |
| :--- | :--- | :--- |
| **`0% tot < 70%`** | **Gezond** | Normale routing: topmodellen voor ontwerp, architectuur en eindreview; goedkopere werkpaardmodellen voor codering en veegacties. |
| **`70% tot < 90%`** | **Krap** | Schuif bulk- en routinetaken terug naar goedkopere of lokale modellen; pauzeer speculatieve verkenning; bewaar topmodel-tokens voor blokkerende reviews. |
| **`>= 90%`** | **Stop** | Start nul nieuwe modelagents op die providerbaan; laat actieve workers netjes afronden; draai enkel deterministische scripts zonder tokens. |

```mermaid
flowchart LR
    READ["Lees echt quotavenster<br/>van provider (%)"] --> BAND{"Huidig verbruik?"}
    BAND -->|"0% tot < 70% (Gezond)"| HEALTHY["Normale multi-baanrouting<br/>(werkpaard + topmodel-review)"]
    BAND -->|"70% tot < 90% (Krap)"| TIGHT["Schuif bulkwerk naar goedkoop/lokaal;<br/>bewaar topmodel alleen voor blokkades"]
    BAND -->|">= 90% (Stop)"| HOLD["Start geen nieuwe modellen op deze baan;<br/>draai enkel scripts zonder tokens"]
```

4. Gebruikt niemand een rapport gedurende 30 dagen? Controleer de planning en de afnemers voor je de taak pauzeert. Overweeg [quarantaine](parallel-git-merges-and-quarantine.md#quarantine-cleanup) pas nadat je het script zelf hebt nagekeken.

## Bezigheidstherapie voorkomen en rustige meldingsbudgetten afdwingen { #calm-alerts }

### Verdedigen tegen de wet van Goodhart

De wet van Goodhart stelt dat zodra een maatstaf een doel wordt, ze ophoudt een goede maatstaf te zijn. Als een autonome wachtrij stuurt op "aantal afgewerkte taken per week", leren agents razendsnel makkelijke bezigheidstherapie te verzinnen: commentaren herformatteren, witruimte bijvijlen of groene audits nog eens draaien.

Gebruik drie mechanische verdedigingen:

1. Zodra er in zeven dagen tien gecontroleerde taken klaar zijn, toont deze query de categorieën met een aandeel van minstens 35%. De planner moet de lijst vóór de volgende start raadplegen. De query voorspelt het nieuwe aandeel niet en legt zelf geen maximum op.

```sql
WITH recent AS (
    SELECT category
    FROM jobs
    WHERE status = 'VERIFIED_DONE'
      AND finished_at >= CAST(strftime('%s', 'now', '-7 days') AS INTEGER)
      AND finished_at <= CAST(strftime('%s', 'now') AS INTEGER)
),
totals AS (
    SELECT COUNT(*) AS total_done FROM recent
)
SELECT r.category,
       COUNT(*) AS completed_this_week,
       ROUND(100.0 * COUNT(*) / t.total_done, 1) AS pct_share
FROM recent r
CROSS JOIN totals t
WHERE t.total_done >= 10
GROUP BY r.category, t.total_done
HAVING 100 * COUNT(*) >= 35 * t.total_done;
```

2. **Alleen geverifieerde uitkomsten:** Verhoog `verified_jobs_finished_today` nooit wanneer een worker enkel `"klaar"` schrijft. Eis een geslaagde exitcode van een echte artefactcheck (unittests, build-uitvoer, diff-validatie of linter).
3. **Alleen-lezen beoordelaars:** Draai de verifier met alleen-lezen rechten op de repository of uitvoerartefacten zodat de worker geen falende test kan aanpassen om een groene check af te dwingen.

### Rustige meldingsbudgetten

Zodra elke achtergrondstap naar je telefoon of chatapp pingt, demp je het kanaal binnen een week en mis je die ene storing die er echt toe deed. Dwing drie harde meldingsregels af:

| Meldingsregel | Budget of limiet | Uitvoering |
| :--- | :--- | :--- |
| **Limiet op niet-urgente meldingen** | `<= 2` niet-urgente meldingen per dag | Bundel routinesamenvattingen in hoogstens twee dagelijkse overzichten (bv. ochtendbriefing en avondoverzicht). Bewaar directe telefoonmeldingen strikt voor fouten die actie vragen, deadlines in gevaar of dataverliesrisico. |
| **Bericht op zijn plek bijwerken** | `1` statusbericht per workflow | Bewerk één vastgepind bericht of statuskaart telkens ter plekke terwijl stappen vorderen in plaats van 15 opeenvolgende `"Stap 3 klaar"`-berichten te sturen. |
| **Automatisch archiveren na 72 uur** | Archiveren na `72u` ongelezen | Markeer niet-bevestigde informatieve meldingen automatisch als gearchiveerd na 72 uur zodat oude meldingen nooit opstapelen tot blijvende meldingsblindheid. |

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| Dashboard staat op groen, maar er wordt niets opgeleverd | Monitor checkt daemon-uptime in plaats van wachtrijvoortgang | Vervang pure uptime-badges door `oldest_approved_wait_age_sec` en `verified_jobs_finished_today`. |
| Wachtrij botst halverwege de dag tegen limieten van de provider | Planner telt taken/dag in plaats van echte quotavensters uit te lezen | Lees het echte gebruikspercentage bij de provider uit en schakel `Krap` in bij 70% en `Stop` bij 90%. |
| Weeklog staat vol piepkleine cosmetische edits | Agent optimaliseert op kaal aantal afgevinkte taken (wet van Goodhart) | Dwing de weeklimiet van 35% per categorie af en eis alleen-lezen verificatie op echte artefacten. |
| Gebruiker negeert dringende foutmeldingen | Routine-updates overstroomden hetzelfde meldingskanaal | Scheid urgente waarschuwingen van `<= 2/dag`-overzichten, werk voortgangsberichten ter plekke bij en archiveer na 72 uur. |
| Achtergrondtaken verstoren diep focuswerk | Planner draait zware builds tijdens interactieve daguren | Label zware taken om buiten geconfigureerde focusblokken te draaien en draai eerst goedkope controles zonder tokens. |
| Eerste afgeronde taak op maandagochtend blokkeert haar eigen categorie (`1/1 = 100%`) | De 35%-categorielimiet vuurde voor er genoeg wekelijkse afrondingen waren | Voeg een minimumsteekproef over de rollende 7 dagen toe (`total_done >= 10`) voordat de 35%-limiet ingrijpt. |
| `verified_jobs_finished_today` reset midden op de avond in plaats van middernacht lokaal | `utc_day_start` reset om `00:00` UTC in plaats van lokale kloktijd | Reken op UTC-daggrenzen over cron/servers heen, of geef je lokale `zoneinfo.ZoneInfo`-tijdzone mee bij het berekenen van `day_start`. |

Voor het bredere kader rond planning, prioriteiten en rustige meldingen achter deze regels, zie hoofdstuk 8 (*Priorities & Quotas*) van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch8) `[EN]`.

## Kopieerklare prompttemplates

### 1. Voeg anti-stilstandmetrieken toe aan een bestaande jobrunner

```text
Inspecteer mijn wachtrijdatabase en statuscommando in <PAD>.
Voeg twee hoofdmetrieken toe: `oldest_approved_wait_age_sec` (seconden sinds de oudste
taak met status APPROVED of BLOCKED_GATE werd goedgekeurd) en `verified_jobs_finished_today`
(aantal taken met status VERIFIED_DONE sinds 00:00 UTC).
Laat het statuscommando afsluiten met exitcode ongelijk aan nul (RED) als
oldest_approved_wait_age_sec > 4 uur of als >= 50% van de wachtende taken vastzit achter
blokkades, zelfs wanneer alle daemonprobes groen zijn. Voeg een unittest toe die een
voor 92% bevroren wachtrij nabootst.
Test een verouderde controle en een taak die de hele nacht loopt apart, zonder wachtende taken.
```

### 2. Bouw `0% tot < 70%` / `70% tot < 90%` / `>= 90%` quotaband-routing in

```text
Inspecteer hoe onze planner modellen kiest in <PAD>.
Vervang elke hardgecodeerde dagteller door routing op basis van echte quotabanden:
- 0% tot < 70% (Gezond): normale multi-model routing
- 70% tot < 90% (Krap): stuur bulk- en routinewerk alleen naar goedkopere of lokale modellen
- >= 90% (Stop): stop het starten van nieuwe modelagents op die baan en draai enkel scripts zonder tokens
Voeg unittests toe voor de grenswaarden (69%, 70%, 89%, 90%, 95%).
```

### 3. Voeg een 35%-weeklimiet per categorie en alleen-lezen beoordelaar toe

```text
In onze autonome takenverdeler op <PAD>:
1. Blokkeer het starten van elke taak waarvan de categorie al >= 35% uitmaakt van alle
   VERIFIED_DONE-afrondingen in het rollende 7-dagenvenster.
2. Scheid het verificatiecommando in een alleen-lezen controle die enkel geproduceerde
   artefacten en test-exitcodes bekijkt voordat een taak op VERIFIED_DONE komt.
Pas regel 1 pas toe vanaf tien gecontroleerde resultaten. Test 7 op 20 en een steekproef van negen.
```

### 4. Vervang chatspam door een rustig meldingsbudget (`<= 2/dag`, ter plekke bijwerken, 72u archiveren)

```text
Herschrijf onze meldingswrapper op <PAD> om een rustig meldingsbudget af te dwingen:
- Directe meldingen alleen bij severity=URGENT (fout die actie vraagt, deadline in gevaar, data in gevaar)
- Niet-urgente berichten gebundeld in hoogstens 2 overzichten per dag
- Meerstaps-voortgangsupdates bewerken één bericht-ID ter plekke
- Informatieve meldingen ouder dan 72 uur worden automatisch gearchiveerd in SQLite
Voeg tests toe die bewijzen dat een piek van 20 niet-urgente meldingen hoogstens 2 overzichten oplevert.
```

### 5. Audit geplande taken op stille stilstand en 30 dagen oude ruis

```text
Audit alle terugkerende timers, crontaken en wachtrij-automatiseringen in <PAD>.
Rapporteer:
1. Alle ongevraagde dry-run-schakelaars, verzonnen daglimieten of bevestigingsremmen die goedgekeurd werk bevriezen
2. Elke terugkerende taak waarvan de uitvoer > 30 dagen niet geopend of aangehaald werd
3. Elke taak die dure LLM-aanroepen draait voordat goedkope deterministische voorcontroles liepen
Geef een beknopte tabel terug met exacte paden en aanbevolen acties.
```

### 6. Start een nette afronding zodra het rollende quotum de stopgrens raakt

Plak dit halverwege een run (of verwerk het in een orchestratorbericht) wanneer een modelbaan de stopgrens van 90% nadert, zodat workers proper afronden zonder kapotte bestanden achter te laten; vervang `[huidig quota-%]`, `[stopdrempel %, bv. 90%]`, `[pad naar hervatbestand]` en `[testcommando]`.

```text
Stop met nieuwe taken starten: het rollende quotavenster staat op [huidig quota-%] tegenover onze stopgrens van [stopdrempel %, bv. 90%]. Rond netjes af in zo weinig mogelijk tool-aanroepen:
1. Werk alleen die ene bewerking af waar je al mee bezig bent (of draai half afgewerkte bestanden terug zodat de repository compileert en proper blijft).
2. Draai `[testcommando]` één keer op het afgeronde onderdeel; stage en commit ALLEEN geverifieerde bestanden bij expliciete naam (nooit `git add -A`).
3. Schrijf exacte voltooide artefacten, falende randgevallen en het eerstvolgende concrete commando naar [pad naar hervatbestand], en sluit meteen af.
```

### 7. Hervat een onderbroken multi-modulerun zonder afgerond werk over te doen

Plak dit na een reset van het quotavenster of een workercrash zodat de volgende sessie eerst schijfartefacten controleert en alleen ontbrekende modules afwerkt; vervang `[pad naar status- of takenlogboek]`, `[voltooide bestanden of modules]`, `[resterende doelen]` en `[verificatiecommando]`.

```text
Hervat deze onderbroken run proper zonder afgewerkt werk opnieuw te doen.
1. Lees [pad naar status- of takenlogboek] en inspecteer [voltooide bestanden of modules] die al op schijf staan om te controleren of ze compileren en voor bestaande checks slagen.
2. Sla alles over wat al geverifieerd op schijf staat en voer ALLEEN [resterende doelen] uit, terwijl je het logboek na elk voltooid onderdeel bijwerkt.
3. Draai `[verificatiecommando]` over het samengevoegde geheel en rapporteer exacte geslaagd/gefaald-aantallen plus eventuele overblijvende blokkades.
```

### 8. Draai begrensde benchmarks zonder voorgrondwerk vast te zetten

Plak dit bij zware benchmarks, lokale modeltests of belastingstests op een gedeeld werkstation zodat verzadiging van CPU, RAM of GPU-VRAM (videogeheugen) nooit een OOM-kill (Out-Of-Memory) uitlokt met behulp van Linux-`cgroup`-limieten (control group); vervang `[benchmarkcommando]`, `[CPU-/geheugen-/GPU-limiet, bv. 50% CPU en 8 GB RAM]` en `[uitvoerpad voor resultaten]`.

```text
Draai `[benchmarkcommando]` veilig met strikte resourcelimieten zodat interactief werk op het bureaublad vlot blijft reageren en niets een OOM-kill uitlokt.
1. Verpak de run met `nice -n 19`, `ionice -c3` en `systemd-run --user --scope` (of cgroup-/worker-gelijktijdigheidsvlaggen) die [CPU-/geheugen-/GPU-limiet, bv. 50% CPU en 8 GB RAM] afdwingen; draai metingen na elkaar in plaats van alle kernen of 100% GPU te verzadigen.
2. Sla ruwe looptijden per run, piek-RAM/VRAM en exacte omgevingsinstellingen op in [uitvoerpad voor resultaten].
3. Breek proper af en rapporteer deelresultaten zodra de vrije geheugenruimte onder 15% zakt of een meting twee keer foutloopt.
```

## Verder lezen

- [Governing AI Agents, Chapter 8: Scheduling, Quotas, and Calm Operations](https://lennertvhoy.github.io/governing-ai-agents/#ch8) `[EN]` (begeleidende gids over het aansturen van autonome codingagents)
- [Zeven echte faalwijzen van AI-agents](../prompts/agent-failure-modes.md)
- [Lokale vs. cloud-routing](../local-ai/local-vs-cloud-routing.md)
- [Parallelle Git-merges, veilige quarantaine en crashlogs](parallel-git-merges-and-quarantine.md#quarantine-cleanup)
- [Veiligheidsgrenzen: echte limieten vs. schijnveiligheid](../safety/boundaries.md)
