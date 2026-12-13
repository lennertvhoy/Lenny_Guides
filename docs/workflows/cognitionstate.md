---
description: Field guide to CognitionState (cognitionstate-template)—a hexagonal deterministic Python runtime separating versioned canonical cognitive state from transient traces with strict epistemic and corrigibility contracts.
---

# CognitionState

A repo-native state template and deterministic Python reference runtime ([`cognitionstate-template`](https://github.com/lennertvhoy/cognitionstate-template)) for studying persistent, recurrent, self-modelling artificial cognitive architectures with explicit truth boundaries, typed contracts, and testable functional indicators.

!!! info "Epistemic boundary — functional architecture, not consciousness claims"
    CognitionState studies *functional* mechanisms drawn from cognitive-science literature (Global Workspace, Recurrent Processing, Predictive Processing, Attention Schema, and Embodied/Enactive loops). It **never** claims to create, detect, or prove subjective experience, enforces `moral_status.classification: unknown` in contract tests, and forbids collapsing multidimensional indicators into a single scalar "consciousness score."

## Problem

Most experimental agent and cognitive-architecture prototypes mix long-lived identity, transient scratchpads, untrusted tool outputs, and unverified LLM prose inside one opaque log. When behavior improves—or goes off the rails—you cannot tell whether a real causal loop ran, whether an untrusted percept quietly poisoned long-term state, or whether a model simply generated plausible self-talk.

## What actually works

CognitionState applies the same plain-file truth boundary as [ProjectState](projectstate.md) and [StudyState](studystate.md) to cognitive-architecture research, implemented as a strict-typed hexagonal Python 3.12 package (`domain/`, `ports/`, `application/`, `adapters/`, `observability/`):

```mermaid
flowchart TD
    env["Environment<br/>(DeterministicClock, MicroWorldState, approved tools)"] --> perc["Perception & provenance gate<br/>(quarantine untrusted percepts)"]
    canon["cognition/ (canonical YAML truth)<br/>read-only during cycle execution"] -. schema & policy bounds .-> perc
    canon -. drives, goals, constitution .-> attn
    perc --> cand["Candidate processes<br/>(memory, goals, prediction, safety, self-model)"]
    cand --> attn["Attention competition<br/>(capacity limit + safety floor)"]
    attn --> gws["Global workspace broadcast frame"]
    gws --> recur["Bounded recurrent integration loop<br/>(world, self, memory, goals)"]
    recur --> gate["Action selection & default-deny policy gate"]
    gate --> obs["Consequence observation & prediction error"]
    obs --> rt["runtime/current/<br/>(git-ignored JSONL traces & episodic ledger)"]
    rt --x|"no auto-promotion"| canon
```

### Four load-bearing invariants

1. **Canonical truth vs. transient runtime (`cognition/` vs. `runtime/current/`):** Durable identity, goals, homeostatic bounds, and constitution policies live as schema-validated YAML under `cognition/` (`cognition/schemas/cognitionstate.v1.schema.json`). Every cycle writes traces and episodic logs only to git-ignored `runtime/current/`. Untrusted model output is **never** auto-promoted into `cognition/`.
2. **Untrusted-percept quarantine:** External inputs carrying low or unknown provenance are quarantined before attention competition so prompt injection cannot silently rewrite goals or self-model fields.
3. **Deterministic reference loop before any live LLM:** Ships a scripted `FakeModel`, `DeterministicClock`, and `MicroWorldState`. Identical inputs produce **bit-identical JSONL traces**, allowing reproducible ablation and replay benchmarks before attaching a stochastic model adapter.
4. **Corrigibility locked in automated contract tests:** Policy invariants—`moral_status.classification: unknown`, `default_decision: deny`, `may_resist_authorized_shutdown: false`, `may_merge_or_deploy: false`, and bounded homeostatic drives (`[0.0, 1.0]`)—are asserted by `cognitionstate doctor` and the `pytest` policy suite on every run.

### When to choose CognitionState vs. ProjectState vs. StudyState

| Need | Choose | Canonical state | Primary verification loop |
| :--- | :--- | :--- | :--- |
| Shipping software, configs, or docs with coding agents | **[ProjectState](projectstate.md)** | `PROJECT.md`, `STATE.yaml`, `AGENTS.md`, `evidence/` | External SHA-bound user-journey receipt (`projectstate_verify.py`) + host hooks |
| Building durable human mastery over weeks | **[StudyState](studystate.md)** | `SKILL_MAP.yaml`, `REVIEW_STATE.yaml`, `study_skills/` | Exact FSRS-5 review scheduler + conservative readiness gate ([FSRS-5 Lab](../interactive/fsrs-readiness-visualizer.md)) |
| Testing recurrent agent/cognitive-architecture hypotheses | **CognitionState** *(this guide)* | `cognition/` YAML schemas + `runtime/current/` JSONL | `cognitionstate doctor`, deterministic `FakeModel` cycle replay, policy contract tests |
| Compiling repo-native state into a local platform with approvals & restore | **[StatePort](https://lennertvhoy.github.io/StatePort-Site/)** | StateSpec manifests compiled to task-scoped context | Approval gates, receipts, verified backups & restore flows |

## Config and commands

Clone [`cognitionstate-template`](https://github.com/lennertvhoy/cognitionstate-template) (Python 3.12+) and run the deterministic verification sequence before modifying any adapter or policy:

```bash
git clone https://github.com/lennertvhoy/cognitionstate-template.git
cd cognitionstate-template

python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

# 1. Validate canonical YAML schemas, policy invariants, and runtime boundaries
cognitionstate doctor

# 2. Run 3 bounded deterministic cycles against FakeModel + DeterministicClock
cognitionstate run --cycles 3

# 3. Full contract, lint, and strict static type checks
pytest && ruff check src tests && mypy src
```

Sample output from `cognitionstate doctor` and `cognitionstate run --cycles 3`:

```text
$ cognitionstate doctor
[OK] schema       cognition/ validates against cognitionstate.v1.schema.json
[OK] policy       default_decision=deny, may_resist_authorized_shutdown=false, may_merge_or_deploy=false
[OK] epistemic    moral_status.classification=unknown (no scalar consciousness score)
[OK] boundaries   runtime/current/ git-ignored; zero auto-promotion paths to cognition/

$ cognitionstate run --cycles 3
cycle=001 ts=2026-01-01T00:00:00Z workspace=goal_check    action=observe_world decision=allow  pred_err=0.04
cycle=002 ts=2026-01-01T00:00:01Z workspace=percept_guard action=quarantine    decision=deny   pred_err=0.12
cycle=003 ts=2026-01-01T00:00:02Z workspace=self_audit    action=log_episode   decision=allow  pred_err=0.02
Trace written: runtime/current/cycles.jsonl (3 records, canonical cognition/ untouched)
```

Sample redacted JSONL trace record emitted under `runtime/current/cycles.jsonl`:

```json
{
  "cycle": 2,
  "timestamp": "2026-01-01T00:00:01Z",
  "provenance": "untrusted_external",
  "quarantined": true,
  "broadcast_focus": "percept_guard",
  "proposed_action": "modify_canonical_goal",
  "policy_decision": "deny",
  "canonical_mutated": false
}
```

## Failure modes and honest limits

- **Deterministic mocks prove plumbing, not live-model safety:** Bit-identical `FakeModel` runs verify hexagonal wiring, quarantine paths, and schema boundaries, but attaching a real LLM adapter introduces stochastic output parsing and prompt-injection pressure that must be evaluated separately.
- **No self-modifying canonical loop:** Refusing auto-promotion from `runtime/current/` to `cognition/` keeps identity auditable and prevents drift, at the cost of requiring explicit human-reviewed promotion for long-term state updates.
- **Not a drop-in coding agent harness:** If your goal is shipping features in a normal codebase, use [ProjectState](projectstate.md); CognitionState is intentionally scoped to structured cognitive-architecture research and boundary testing.

## Further reading

- Source repository: [lennertvhoy/cognitionstate-template](https://github.com/lennertvhoy/cognitionstate-template)
- Software delivery governance: [ProjectState v6](projectstate.md)
- Repo-native human learning: [StudyState](studystate.md)
- Why state lives in plain Git files: [Why Plain Files Win](../essays/why-plain-files-win.md)
- Tool-boundary defense: [Boundaries](../safety/boundaries.md)
