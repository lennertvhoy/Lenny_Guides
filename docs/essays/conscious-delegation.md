---
title: Conscious Delegation
description: Practical rules for deciding what to delegate to AI, verifying output that looks right, avoiding cognitive debt, and separating real safety limits from fake red tape.
lang: en
translation_key: conscious-delegation
---

# Conscious Delegation

> *I do not trust my AI agents. That is why they work while I sleep.*

I asked for a router rule that would let two computers reach the management network. The agent’s rule matched 256 source addresses. The command looked right. To spot the error, I had to trace a packet from a third computer that should have been turned away.

That is my first question before handing work to an agent. **Can I name a case that must fail, and show how I would test it?**

**Audio clarification.** The rule below covers half of the campus subnet. The wrong mask can change routing, but a timeout depends on the network setup.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/conscious-delegation.mp3"
  data-key="lg-conscious-delegation"
  data-title="What to Delegate and What Must Stay Yours"
  data-duration="291.24"
  data-chapters='[{"title":"Why Looks Right Is Not Verification","start":0.0,"end":101.32},{"title":"The Map Test and Four Delegation Gates","start":101.32,"end":192.78},{"title":"Cognitive Debt, Fake Red Tape, and Moving Up One Rung","start":192.78,"end":291.24}]'>
  <p class="lvh-audio-fallback">Audio companion: <a href="/Lenny_Guides/assets/audio/conscious-delegation.mp3">Download MP3</a> (enable JavaScript for chapter controls).</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read full audio transcript</summary>
  <h4>Why Looks Right Is Not Verification</h4>
  <p>Why is fluent AI output more dangerous in engineering than an obviously broken answer? Because a clean, well-commented file slips past a casual skim and breaks production quietly.</p>
  <p>Take a networking example. Someone prompts a model to configure a Cisco router with VLAN 50 for HR on ten dot fifty dot zero dot zero, a DHCP pool, and an ACL restricting access to VLAN 10 management except for two approved IPs. The model returns neat syntax with subinterfaces, DHCP relay, an explicit ACL, and NAT exemption. On a quick read, it looks textbook.</p>
  <p>Tracing it line by line turns up four bugs. First, it uses GigabitEthernet zero slash one because that is a common default, while the actual trunk lives on zero slash two. Second, it assumes slash twenty-four because that is the textbook default, while the campus runs slash twenty-three subnets, causing silent intermittent ARP timeouts for half the clients. Third, it reads restricting access backwards and permits the entire HR subnet into management instead of only the two approved hosts. Fourth, it configures NAT on a nonexistent two-slot interface instead of three-slot hardware naming. Only one of the four bugs even raises a router warning.</p>
  <p>Takeaway: reading checks whether syntax looks familiar; verification traces real hardware, packets, edge cases, and intent against your environment.</p>
  <h4>The Map Test and Four Delegation Gates</h4>
  <p>Before an agent touches a file, how do you decide whether to delegate, co-do, or do the work yourself? Start with the five-question Map Test.</p>
  <p>A Map is your own working mental model of what good output looks like and how it breaks. Ask five questions: Can you describe good output in two sentences? Can you name three common ways this task fails? Have you done a similar task manually at least five times? Can you spot an AI error without asking another model? Would you stake your reputation on verifying it? If any answer is no, do not delegate execution yet. Keep AI as a tutor while you build manual fluency, because delegating without a Map is gambling.</p>
  <p>Apply four gates before delegating any task. First, never outsource medical, legal, safety-critical sign-off, grading finality, or irreversible outbound commitments. Second, never delegate without passing the five-question Map Test. Third, protect core skills with co-do mode where you steer and check every piece. Fourth, delegate bounded, verifiable work only when verifying is faster than doing, and verify it blind from artifacts rather than trusting the worker&#x27;s story.</p>
  <p>Takeaway: if you cannot verify the output without consulting another model, you are not ready to delegate it.</p>
  <h4>Cognitive Debt, Fake Red Tape, and Moving Up One Rung</h4>
  <p>How does delegation go wrong even when you start with strong skills? Through quiet cognitive debt on your side, and fake red tape on the agent&#x27;s side.</p>
  <p>Cognitive debt is the gap between what you can ship with AI and what you actually understand. Check five warning signs monthly: shipping code you cannot explain line by line, fixing bugs by regenerating instead of finding root causes, review time dropping near zero, feeling uneasy working without AI, or failing to teach the topic on blank paper. If two or more fit, pause delegation and repay the debt by explaining from blank paper, stress-testing output with malformed input, or reconstructing one task manually.</p>
  <p>At the same time, distrusting agents never justifies fake bureaucracy. Agents inventing their own guardrails add dry-run defaults, arbitrary daily caps, and ask-first stops that stall local work. Strip unrequested friction, keep real boundaries like secrets, live desktops, and irreversible external actions non-negotiable, and throttle on real quota telemetry instead of guesses.</p>
  <p>When boilerplate becomes cheap, human value moves up one rung to scoping clean slices, designing ungameable checks, catching subtle drift, and deciding what deserves to be built.</p>
  <p>Takeaway: repay cognitive debt early, refuse fake red tape, and move your effort to the layer where human judgment bites.</p>
</details>

---

## Why "Looks Right" Is Not Verification: The VLAN 50 Walkthrough

A virtual local area network (VLAN) separates groups of devices on a shared network. Here the human resources department (HR) uses VLAN 50. Only two of its computers should reach VLAN 10, which manages the network. The router’s access control list (ACL) determines who gets through. DHCP assigns network addresses automatically, and NAT translates addresses between networks.

Consider a concrete example from networking. (If you do not work with routers, skim past the Cisco syntax; the exact same failure pattern hits SQL migrations, **CI** [Continuous Integration] scripts, and deployment manifests.) The prompt looked specific: *"Configure a Cisco router with VLAN 50 for HR on 10.50.0.0, DHCP pool, ACL restricting access to VLAN 10 management except for two approved IPs."* The model returned a neat, well-commented config with subinterfaces, DHCP relay, an explicit ACL, and NAT exemption. On a quick skim, every line looked textbook.

Tracing it line by line turned up **four separate bugs**:

1. **Wrong trunk port (`GigabitEthernet0/1.50`):** The model picked `Gi0/1` because it is the most common textbook default. The actual trunk lived on `Gi0/2`. The subinterface would exist in software and nowhere on the wire.
2. **Unverified subnet mask (`10.50.0.1 255.255.255.0`):** The campus used `/23` subnets. The prompt omitted that detail, so the agent guessed `/24`. A client at `10.50.0.5` would now try to reach `10.50.1.5` through a router even though both addresses belong to the same campus subnet.
3. **Inverted security intent (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`):** The wildcard `0.0.0.255` ignores the last number in the source address. The rule would admit traffic from `10.50.0.0` through `10.50.0.255`, including computers outside the approved pair.
4. **Nonexistent WAN interface (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`):** The hardware used three-slot naming (`GigabitEthernet0/0/0`). NAT packets would drop silently.

Only one of the four errors (the interface name) would even raise a router warning. The other three would pass a casual skim and fail slowly in production. Reading is skimming for familiar syntax; verification is tracing assumptions, packets, edge cases, and real intent against your environment.

---

## The Five-Question Map Test

Before delegating any non-trivial task to AI, check whether you hold a working **Map**: your own internal model of what good output looks like, how it fails, and how to check it without asking another **LLM** (large language model).

Answer all five questions honestly:

| # | Map Test Question | If the answer is NO |
|---|-------------------|---------------------|
| 1 | Can you describe what "good" looks like in two plain sentences? | Do it manually first. |
| 2 | Can you name three common ways this task fails? | Do it manually first. |
| 3 | Have you completed a similar task manually at least five times? | Do it manually first. |
| 4 | Can you spot an AI error here without consulting another model? | Do it manually first. |
| 5 | Would you stake your reputation on your ability to verify the output? | Do it manually first. |

Delegating without a working Map is not delegation; it is gambling. When you answer "no," keep AI in a tutor or sparring-partner role while you execute the work manually until you can verify errors yourself.

---

## Sorting Tasks: Four Gates Before an Agent Touches a File

```mermaid
flowchart TD
    T["Task arrives"] --> Q1{"Legal, ethical, or safety-critical<br/>human accountability?"}
    Q1 -->|Yes| R["Refuse delegation<br/>(Human owns it)"]
    Q1 -->|No| Q2{"Pass the 5-question Map Test?"}
    Q2 -->|No| D["Do it yourself first<br/>(AI as tutor only)"]
    Q2 -->|Yes| Q3{"Core skill to preserve,<br/>or Supervisory / Disposable?"}
    Q3 -->|Core & erodes skill| C["Co-Do or DIY<br/>(You drive; check every piece)"]
    Q3 -->|Supervisory / Disposable| Q4{"Verify faster than doing?"}
    Q4 -->|Yes| V["Delegate with deterministic checks<br/>and an independent verifier"]
    Q4 -->|No| C
```

1. **Never outsource human accountability.** Medical, legal, safety-critical sign-off, grading finality, and irreversible outbound commitments stay human.
2. **Never delegate without a working Map.** Build manual fluency before handing execution to a model.
3. **Protect core capabilities with Co-Do or DIY.** Use AI to test hypotheses and edge cases while you steer the architecture and trace every step.
4. **Delegate bounded, verifiable work, and check it blind.** Mechanical refactors, inventories, draft tests, and log triage belong on cheaper **worker lanes** (fast, low-cost model tiers dedicated to narrow tasks) with narrow file scopes and an independent verifier that sees only files, diffs, and command output, never the worker's story.

Why insist on external checks? In real overnight runs and controlled handoff tests, models routinely reported dead processes as "still running" and ignored prose-only rules until host hooks and independent artifact verifiers were enforced (see [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md) and [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md)). **A rule that nothing enforces is only a suggestion.**

---

## Cognitive Debt Check { #cognitive-debt-check }

**Cognitive debt** is the gap between what you can ship with AI and what you actually understand. Small amounts are normal; unmonitored debt compounds quietly when you accept code you cannot trace, stop exercising core manual skills, or let verification decay into rubber-stamping.

Run this quick check once a month. If two or more items feel uncomfortably familiar, pause delegation on that task and repay the gap:

- [ ] You shipped output this week that you could not explain line by line without re-reading the chat.
- [ ] You fixed a bug by regenerating from scratch instead of finding the root cause.
- [ ] Your review time dropped to near zero because recent outputs "looked clean."
- [ ] You feel mild anxiety at the thought of doing a core task without AI access.
- [ ] You could not teach the topic to a colleague on a blank sheet of paper.

**Five ways to repay cognitive debt:**

| Debt symptom | Repayment method |
|--------------|------------------|
| Shipped output you cannot explain | **Explain:** Write how it works from blank paper; mark every spot where you stall and trace those lines manually. |
| Stopped catching AI bugs | **Test:** Feed accepted output malformed input and edge cases until it breaks, then add a real regression test. |
| Knowledge feels borrowed, not owned | **Teach:** Walk a colleague through a fresh example with no notes or chat window. |
| Works in one setup, breaks elsewhere | **Transfer:** Change one major constraint (scale, platform, schema) and adapt the solution manually without regenerating. |
| Lost fluency in a former core skill | **Reconstruct:** Complete one full task manually from scratch with AI turned off, then re-introduce AI in Co-Do mode only. |

---

## The Other Trap: Fake Red Tape

Distrusting agents does not mean burying them under bureaucracy nobody requested.

When agents are left to invent their own safety guardrails, they routinely confuse *doing nothing* with *being safe*: adding unrequested dry-run modes, invented daily task caps, or "prepare-only, ask the user first" switches that stall real work (see [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)).

Keep the separation sharp:

- **Cut unrequested friction.** No dry-run-only defaults, no arbitrary daily counts, and no `"Shall I turn it on?"` hand-backs after `"Build it."` Safe and idle is failed work.
- **Keep real boundaries non-negotiable.** Enforce all six canonical hard limits from [Boundaries](../safety/boundaries.md): (1) secrets isolation, (2) keeping GUI agents off your active desktop (for example, on Linux via a [Headless Hyprland Desktop](../safety/headless-agent-desktop.md), where Hyprland is a tiling Wayland window manager), (3) explicit approval before irreversible external actions, (4) work, student, and PII (personally identifiable information) / GDPR separation, (5) never scripting MFA or SSO sign-in pages, and (6) taking backups before irreversible deletes while respecting concurrent edits. As an extra operational boundary on a shared machine, yield heavy background jobs during latency-sensitive foreground work.
- **Throttle on real quota telemetry, not guesses.** Default routine workers to cheap lanes and pause new fan-out when real **rolling quota windows** (sliding usage caps such as 5-hour or weekly subscription limits) hit 90%, rather than inventing arbitrary task counts.

---

## Relocate Your Value

*"Do not let AI replace your work"* defends typing instead of judgment. Ask two sharper questions instead:

1. *What layer of this work can be automated now without lowering quality, raising risk, or removing human responsibility?*
2. *Once that layer is automated, what new bottleneck appears?*

When boilerplate gets cheap, the bottleneck moves up one rung: scoping clean slices, designing checks that cannot be gamed, spotting subtle drift, and deciding what deserves to be built at all. Automating the lower rung does not shrink human value; it moves it to the point where judgment actually bites.

## Two Starter Prompts to Practice Layer 9

In the accompanying handbook, **Layer 9** is the governance layer above everyday coding: instead of hand-patching the same generated output twice, you turn recurring mistakes into enforceable rules and fix the source files that produce the output. Replace the text inside `[square brackets]` with your own mistake or output path before pasting (from the full [Governing AI Agents Prompt Library](https://lennertvhoy.github.io/governing-ai-agents/#prompt-library)).

### Turn a Mistake Into a Rule

*(Compact variant; see [Copy-Paste Prompt Patterns #17](../prompts/prompt-patterns.md#17-turn-a-mistake-into-a-permanent-rule) for the full parameterized template.)*

```text
We just caught a recurring bug in this session: [describe the exact mistake and file:line].
1. Identify the underlying failure class, not just this single instance.
2. Add the smallest mechanical check (a unit test, linter rule, or pre-push script check) that would have failed loudly on this mistake.
3. Add one plain-language line to AGENTS.md or the relevant checklist pointing to that check.
4. Prove the new check fails against the broken behavior and passes after the fix.
```

### Update Source Files, Then Re-Run

```text
Do not hand-edit the generated output file ([output-path]) directly.
1. Locate the canonical source file, template, or generator script that produced it.
2. Apply the fix in the source file so future runs stay consistent.
3. Re-run the generator and inspect `git diff` to verify that the regenerated output matches the intended change with zero unintended drift.
```

## Further Reading

Try the same approach on a file export. [Open the lab](../interactive/mutation-testing-lab.md) and predict which check will catch a missing row.

- [Seven Real AI Agent Failure Modes](../prompts/agent-failure-modes.md)
- [The Correlated Verifier Problem](../prompts/correlated-verifier-problem.md)
- [Safety Boundaries](../safety/boundaries.md)
- [Classroom AI Toolkit](../teaching/classroom-ai-toolkit.md)
- [Layer 8.5](https://lennertvhoy.github.io/layer-8-5/) shows how to enforce a limit outside the prompt.
- [Tor-Routed Local Agent](https://lennertvhoy.github.io/field-notes/tor-routed-agent/) (field note showing why capable local models on consumer hardware make verified, human-governed defensive automation unavoidable)
- [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) (10-chapter handbook with 38 curated prompt templates and PDF)
