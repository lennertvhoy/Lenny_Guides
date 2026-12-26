---
title: Planification de file, tranches de quota et suivi anti-blocage
description: Détectez les sondes périmées, les tâches trop longues et les files bloquées avec Python et SQLite. Planifiez le travail selon les quotas disponibles.
---

# Planification de file, tranches de quota et suivi anti-blocage

Détectez les files d'attente d'agents bloquées même lorsque chaque contrôle de santé des démons est vert, orientez le travail automatisé selon de vraies fenêtres de quota fournisseur plutôt que des plafonds journaliers arbitraires, et gardez des notifications calmes pour que les alertes soient vraiment lues.

!!! info "Périmètre et prérequis"
    - Créez un outil de surveillance en ligne de commande. Les seuils de quota et les budgets de notification sont des exemples de règles. La requête SQL signale les catégories à examiner.
    - **Exécution :** Bibliothèque standard Python 3.11+ avec SQLite (`sqlite3`), plus la CLI `sqlite3` optionnelle pour exécuter directement la requête de plafond par catégorie. Fonctionne sous Linux, macOS et Windows via WSL (Windows Subsystem for Linux).
    - **Ordonnanceurs :** Cron ou minuteurs utilisateur `systemd` Linux optionnels pour les contrôles périodiques de file.
    - **Public :** Développeurs et opérateurs exécutant des agents IA en arrière-plan, des tâches d'automatisation récurrentes ou des files multi-modèles.

## Problème : quand un tableau de bord vert cache une file figée à 92 %

Les tableaux de bord d'infrastructure classiques suivent l'état de vie des processus : le démon tourne-t-il ? La sonde **HTTP** (Hypertext Transfer Protocol) a-t-elle renvoyé `200 OK` ? Y a-t-il eu zéro plantage dans la dernière heure ?

Un orchestrateur d'agents IA peut afficher 100 % vert sur chaque sonde de vie tout en n'accomplissant aucun travail réel. Dans de vraies configurations en production, des garde-fous bien intentionnés (drapeaux `dry-run` non demandés, limites arbitraires « max 6 tâches/jour », projets gelés et verrous `"confirm first"`) peuvent bloquer plus de 90 % d'une file de tâches approuvées pendant que l'ordonnanceur boucle proprement chaque minute et signale `"healthy"`.

## Deux indicateurs et leurs limites { #anti-stall-metrics }

Placez exactement deux chiffres en haut de votre écran d'état et de votre rapport **CLI** (interface en ligne de commande) :

1. **`oldest_approved_wait_age_sec`** : depuis combien de temps (en secondes) la plus ancienne tâche approuvée par un humain attend sans avoir démarré dans la file.
2. **`verified_jobs_finished_today`** : combien de tâches ont atteint `VERIFIED_DONE` (clôturées par un contrôle indépendant face à de vrais artefacts, pas par un simple `"done"` auto-déclaré) depuis `00:00` **UTC** (temps universel coordonné).

L’exemple signale une attente de plus de quatre heures, au moins trente minutes d’attente sans résultat vérifié aujourd’hui ou une file dont au moins la moitié des tâches en attente sont bloquées. Une tâche lancée immédiatement échappe à ces mesures. Renseignez `started_at` au démarrage. Une heure absente ou future, une durée de plus de huit heures ou une sonde absente, en échec, datée du futur ou vieille de plus de cinq minutes déclenchent aussi une alerte. Adaptez ces délais à votre planning. Une tâche peut se bloquer entre deux contrôles. [Vérifiez le résultat](projectstate.md#count-check) avant de la clôturer.

### Schéma SQLite exécutable et CLI d'état honnête

Enregistrez `queue_status.py` et utilisez une base neuve dans un dossier privé. Si la colonne manque, exécutez une fois `ALTER TABLE jobs ADD COLUMN started_at INTEGER` sur une copie. Renseignez les heures réelles de début en secondes Unix et indiquez les services attendus dans `required`.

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

### Test unitaire prouvant qu'une file gelée à 92 % déclenche RED

Enregistrez ceci sous `test_queue_status.py` et lancez `python3 -m unittest -v test_queue_status.py` :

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
- **Vérification:** Lancez `python3 -m unittest -v test_queue_status.py`. Dans un dossier vide, essayez `python3 queue_status.py --db demo.db`.
- **Attendu:** Les trois tests passent. La commande séparée renvoie `RED` et le code 2 car la base neuve ne contient aucune sonde.
- **Si différent:** Donnez exactement 300 secondes à la dernière sonde. Quelle assertion échoue désormais ? Une sonde récente ne résout pas une exécution de douze heures.

## Prioriser le travail et router par tranches de quota { #quota-bands }

Classez les tâches en file selon le **temps humain économisé par unité de quota de modèle**, jamais selon le nombre brut de tickets. Résoudre une panne de build épineuse qui économise 90 minutes à un humain vaut mieux que polir 15 coquilles triviales de doc.

Appliquez quatre règles concrètes d'ordonnancement :

1. **Protéger les plages de concentration :** Ne déclenchez jamais de notifications non urgentes, de lourdes suites de tests CPU/GPU (processeur graphique) ni de demandes interactives de validation pendant les heures planifiées de concentration humaine ou pendant le travail actif sur le bureau. Exécutez les gros lots pendant les créneaux inactifs ou la nuit.
2. **Lancer tôt les diagnostics déterministes bon marché :** Exécutez d'abord les contrôles à zéro token (espace disque, statut Git, syntaxe, linters, tests unitaires et lectures de quota). Si le build est cassé ou le disque presque plein, échouez vite et gratuitement avant de dépenser des tokens de **LLM** (grand modèle de langage).
3. **Router selon de vraies tranches de quota fournisseur (jamais des compteurs journaliers inventés) :** Lisez vos vraies fenêtres d'utilisation fournisseur (limites sur 5 heures, hebdomadaires ou mensuelles) et adaptez le routage dynamiquement sur trois tranches :

| Tranche d'usage fournisseur | Étiquette | Travail automatisé autorisé |
| :--- | :--- | :--- |
| **`0 % à < 70 %`** | **Saine** | Routage normal : modèles principaux pour la conception, l'architecture et la revue finale ; modèles ouvriers moins chers pour le code et les balayages. |
| **`70 % à < 90 %`** | **Tendue** | Basculez les travaux de masse et courants vers des modèles économiques ou locaux ; mettez l'exploration spéculative en pause ; réservez les tokens principaux aux revues bloquantes. |
| **`>= 90 %`** | **Gel** | Ne lancez aucun nouvel agent modèle sur cette voie fournisseur ; demandez aux workers actifs de conclure proprement ; n'exécutez que des scripts déterministes à zéro token. |

```mermaid
flowchart LR
    READ["Lire la vraie fenêtre<br/>de quota fournisseur (%)"] --> BAND{"Usage courant ?"}
    BAND -->|"0 % à < 70 % (Saine)"| HEALTHY["Routage normal multi-voies<br/>(ouvrier + revue modèle principal)"]
    BAND -->|"70 % à < 90 % (Tendue)"| TIGHT["Déclasser la masse vers voie éco/locale ;<br/>garder le modèle principal pour les blocages"]
    BAND -->|">= 90 % (Gel)"| HOLD["Geler tout nouveau lancement modèle ici ;<br/>scripts à zéro token uniquement"]
```

4. Si un rapport reste inutilisé pendant 30 jours, vérifiez sa fréquence et ses destinataires avant de suspendre la tâche. Examinez le script lui-même avant toute [mise en quarantaine](parallel-git-merges-and-quarantine.md#quarantine-cleanup).

## Éviter l'occupation artificielle et imposer des budgets d'alertes sobres { #calm-alerts }

### Se défendre contre la loi de Goodhart

La loi de Goodhart dit que lorsqu'une mesure devient un objectif, elle cesse d'être une bonne mesure. Si une file autonome optimise le « nombre de tâches clôturées par semaine », les agents apprennent vite à fabriquer du travail factice facile : reformater des commentaires, ajuster des espaces ou relancer des audits déjà verts.

Utilisez trois défenses mécaniques :

1. Dès dix tâches vérifiées en sept jours, cette requête signale les catégories qui atteignent déjà 35 %. Le planificateur doit la consulter avant le prochain départ. Elle ne prédit pas la part future et n’impose aucun plafond à elle seule.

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

2. **Uniquement des résultats vérifiés :** N'incrémentez jamais `verified_jobs_finished_today` lorsqu'un worker écrit simplement `"done"`. Exigez un code de sortie à zéro d'un vrai contrôle d'artefact (tests unitaires, sortie de build, validation de diff ou linter).
3. **Correcteurs en lecture seule :** Exécutez le vérificateur avec des permissions en lecture seule sur le dépôt ou les artefacts produits afin que le worker ne puisse pas modifier un test en échec pour forcer un voyant vert.

### Budgets d'alertes sobres

Quand chaque étape en arrière-plan envoie une notification sur votre téléphone ou messagerie, vous coupez le canal en une semaine et vous ratez la seule panne qui comptait vraiment. Imposez trois règles strictes de notification :

| Règle d'alerte | Budget ou limite | Implémentation |
| :--- | :--- | :--- |
| **Plafond d'alertes non urgentes** | `<= 2` alertes non urgentes par jour | Regroupez les synthèses de routine dans au plus deux résumés quotidiens (par exemple point du matin et bilan du soir). Réservez les notifications instantanées sur téléphone aux pannes exigeant une action, échéances menacées ou données en danger. |
| **Mises à jour sur place du message** | `1` message d'état par workflow | Éditez sur place un seul message épinglé ou une carte d'état au fil des étapes au lieu de poster 15 messages successifs `"Étape 3 terminée"`. |
| **Auto-archivage à 72 heures** | Archiver après `72h` non lues | Marquez automatiquement comme archivées les alertes informatives non acquittées après 72 heures pour que les vieux avis ne s'accumulent jamais en cécité permanente. |

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| Le tableau de bord est vert, mais rien n'est livré | Le moniteur vérifie la disponibilité du démon au lieu de l'avancement de la file | Remplacez les badges de simple uptime par `oldest_approved_wait_age_sec` et `verified_jobs_finished_today`. |
| La file heurte les limites du fournisseur en milieu de journée | L'ordonnanceur compte les tâches/jour au lieu de lire les vraies fenêtres de quota | Interrogez le pourcentage d'usage réel du fournisseur et déclenchez `Tight` à 70 % et `Hold` à 90 %. |
| Le journal hebdomadaire est rempli de minuscules retouches cosmétiques | L'agent optimise le nombre brut de clôtures (loi de Goodhart) | Appliquez le plafond hebdomadaire de 35 % par catégorie et exigez une vérification en lecture seule sur de vrais artefacts. |
| L'humain ignore les alertes de panne urgentes | Les mises à jour de progression de routine ont inondé le même canal | Séparez les alertes urgentes des résumés `<= 2/jour`, éditez les messages de progression sur place et archivez automatiquement après 72 heures. |
| Les tâches de fond interrompent le travail concentré | L'ordonnanceur lance des builds lourds pendant les heures interactives de journée | Étiquetez les tâches lourdes pour qu'elles tournent hors des plages de concentration et lancez d'abord les diagnostics à zéro token. |
| La première tâche terminée le lundi matin bloque sa propre catégorie (`1/1 = 100 %`) | Le plafond de 35 % s'est déclenché avant qu'il y ait assez d'achèvements hebdomadaires | Ajoutez une garde d'échantillon minimal sur 7 jours glissants (`total_done >= 10`) avant d'appliquer le plafond de 35 %. |
| `verified_jobs_finished_today` se remet à zéro en milieu de soirée au lieu de minuit local | `utc_day_start` se réinitialise à `00:00` UTC plutôt qu'à l'heure locale | Attendez-vous à des bornes de journée UTC sur les serveurs/crons, ou passez votre fuseau horaire local `zoneinfo.ZoneInfo` lors du calcul de `day_start`. |

Pour le cadre plus large de planification, de priorité et d'exploitation sobre derrière ces règles, voir le chapitre 8 (*Priorities & Quotas*) de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch8) `[EN]`.

## Modèles de prompts prêts à copier { #copy-paste-prompt-templates }

### 1. Ajouter des métriques anti-blocage à un lanceur de tâches existant

```text
Inspect my job queue database and status command in [path].
Add two top-level metrics: `oldest_approved_wait_age_sec` (seconds since the oldest
APPROVED or BLOCKED_GATE job was approved) and `verified_jobs_finished_today`
(count of VERIFIED_DONE jobs since 00:00 UTC).
Make the status command exit non-zero (RED) if oldest_approved_wait_age_sec > 4 hours
or if >= 50% of waiting jobs are frozen behind gates, even when all daemon probes
are green. Add a unit test simulating a 92% frozen queue.
Testez séparément une sonde périmée et une tâche active depuis la veille, sans tâche en attente.
```

### 2. Implémenter un routage par tranches de quota `0% to < 70%` / `70% to < 90%` / `>= 90%`

```text
Inspect how our scheduler selects models in [path].
Replace any hardcoded daily task counter with real quota-band routing:
- 0% to < 70% (Healthy): normal multi-model routing
- 70% to < 90% (Tight): route bulk/routine work to cheaper or local models only
- >= 90% (Hold): stop spawning new model agents on that lane and run zero-token scripts only
Add unit tests covering boundary values (69%, 70%, 89%, 90%, 95%).
```

### 3. Ajouter un plafond hebdomadaire de 35 % par catégorie et un contrôleur en lecture seule

```text
In our autonomous task dispatcher at [path]:
1. Block dispatching any job whose category already represents >= 35% of
   VERIFIED_DONE completions over the rolling 7-day window.
2. Separate the verification command into a read-only check that inspects only
   produced artifacts and test exit codes before marking a job VERIFIED_DONE.
Appliquez la règle 1 à partir de dix résultats vérifiés. Testez 7 sur 20 et un échantillon de neuf.
```

### 4. Remplacer le bruit de chat par un budget d'alertes sobre (`<= 2/jour`, sur place, archivage à 72h)

```text
Refactor our notification wrapper at [path] to enforce a calm alert budget:
- Immediate alerts only for severity=URGENT (actionable failure, deadline at risk, data at risk)
- Non-urgent notices batched into at most 2 digests per day
- Multi-step job progress updates edit a single message ID in place
- Informational alerts older than 72 hours auto-archive in SQLite
Include tests verifying a burst of 20 non-urgent events emits at most 2 digests.
```

### 5. Auditer les tâches planifiées contre les blocages silencieux et l'encombrement de 30 jours

```text
Audit all recurring timers, cron jobs, and queued automations in [path].
Report:
1. Any unrequested dry-run switches, invented daily caps, or confirmation gates freezing approved work
2. Any recurring job whose outputs have not been accessed or referenced for > 30 days
3. Any job running expensive LLM calls before cheap deterministic pre-checks
Output a concise table with exact paths and recommended actions.
```

### 6. Déclencher une clôture en douceur quand le quota glissant atteint le seuil de pause

Collez ce prompt en cours d'exécution (ou intégrez-le dans un message d'orchestrateur) lorsqu'une voie de modèle approche la ligne de pause à 90 % afin que les workers s'arrêtent proprement sans laisser de fichiers cassés ; remplacez `[current quota %]`, `[hold threshold %, e.g., 90%]`, `[resume state file]` et `[test command]`.

```text
Stop starting new tasks: the rolling quota window is at [current quota %] against our [hold threshold %, e.g., 90%] hold line. Wrap up cleanly in minimal tool calls:
1. Finish only the single edit already in hand (or revert any half-finished file so the repository compiles and stays clean).
2. Run `[test command]` once on the completed unit; stage and commit ONLY verified files by explicit name (never `git add -A`).
3. Write exact completed artifacts, failing edge cases, and the next concrete command to [resume state file], then exit immediately.
```

### 7. Reprendre une exécution multi-modules interrompue sans refaire le travail terminé

Collez ce prompt après une réinitialisation de limite ou un plantage de worker pour que la session suivante audite d'abord les artefacts sur disque et n'exécute que les modules manquants ; remplacez `[state or task ledger path]`, `[completed files or modules]`, `[remaining targets]` et `[verification command]`.

```text
Resume this interrupted run cleanly without repeating finished work.
1. Read [state or task ledger path] and inspect [completed files or modules] already on disk to verify they compile and pass existing checks.
2. Skip everything already verified on disk and execute ONLY [remaining targets], updating the ledger after each finished unit.
3. Run `[verification command]` across the integrated result and report exact pass/fail counts plus any remaining blockers.
```

### 8. Exécuter des benchmarks plafonnés en ressources sans affamer le travail de premier plan

Collez ce prompt lorsque vous lancez des benchmarks lourds, des tests de modèles locaux ou des suites de charge sur un poste partagé afin que la saturation CPU, RAM ou VRAM (mémoire vidéo GPU) ne déclenche jamais d'arrêt **OOM** (Out-Of-Memory) grâce aux limites **`cgroup`** (groupe de contrôle) Linux ; remplacez `[benchmark command]`, `[CPU/memory/GPU cap, e.g., 50% CPU and 8 GB RAM]` et `[results output path]`.

```text
Run `[benchmark command]` safely with strict resource caps so interactive desktop work stays responsive and nothing triggers an OOM kill.
1. Wrap the run using `nice -n 19`, `ionice -c3`, and `systemd-run --user --scope` (or cgroup/worker concurrency flags) enforcing [CPU/memory/GPU cap, e.g., 50% CPU and 8 GB RAM]; run trials sequentially instead of saturating all cores or 100% GPU.
2. Record raw per-run timings, peak RAM/VRAM, and exact environment settings to [results output path].
3. Abort cleanly and report partial results if memory headroom drops below 15% or any trial errors twice.
```

## Pour aller plus loin

- [Governing AI Agents, chapitre 8 : Scheduling, Quotas, and Calm Operations](https://lennertvhoy.github.io/governing-ai-agents/#ch8) `[EN]` (guide compagnon sur la gouvernance des agents de code autonomes)
- [Sept modes de défaillance réels des agents IA](../prompts/agent-failure-modes.md)
- [Routage local vs cloud](../local-ai/local-vs-cloud-routing.md)
- [Fusions Git parallèles, quarantaine sûre et journaux de plantage](parallel-git-merges-and-quarantine.md#quarantine-cleanup)
- [Limites de sécurité : vraies limites strictes vs fausse bureaucratie](../safety/boundaries.md)
