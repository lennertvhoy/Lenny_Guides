---
title: "What can you delegate to AI?"
description: Practical rules for deciding what to delegate to AI, verifying output that looks right, avoiding cognitive debt, and separating real safety limits from fake red tape.
lang: en
translation_key: conscious-delegation
---

# What can you delegate to AI? { #conscious-delegation }

I sometimes find it easier to explain what I want once I’ve seen a draft that misses the point. The first version of my website was a perfectly good portfolio. As soon as I saw it, I realised I wanted a notebook where people could try the experiments themselves.

That’s a useful way to learn, even if you’ve never done the work before. The decision changes when someone else is going to rely on the result. If the assistant leaves something out, how will you know?

Before handing a task to an AI assistant, pick one case it should accept and one it should reject. **Can you check both yourself?** If you’re unsure, ask for a worked example and try the next one by hand.

**Try it on a report.** Only paid invoices belong in the export. Give the agent paid invoices A and B and unpaid C. Compare the returned identifiers with A and B. A report containing A and C has the right count and still fails.

The two rows are easy to count. To spot the mistake, you need to know which invoices were paid. It’s worth keeping that distinction in mind whenever the report gets too long to check by eye. I want to be able to trace the result back to a record the assistant can’t quietly change.

> *I do not trust my AI agents. That is why they work while I sleep.*

An AI agent is an assistant that can choose steps and use tools to carry out a task. I’m comfortable leaving it to work if I can limit what it’s allowed to do and check the result independently. The trick is knowing what to check. A network rule taught me how easily I could miss something by testing only what should work.

I asked for a router rule that would let two computers reach the management network. The agent’s rule matched 256 source addresses. The command looked right. To spot the error, I had to trace a packet from a third computer that should have been turned away.

**Try another address.** Suppose only `10.50.0.5` and `10.50.0.6` have permission. The rule ignores the last number, so it also matches `10.50.0.7`. That range covers half the campus network (`/23`). Other rules and the route still affect whether the packet arrives or times out.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/conscious-delegation.mp3"
  data-key="lg-conscious-delegation"
  data-title="How much work can you verify yourself?"
  data-duration="115.364"
  data-chapters='[{"title":"A third computer","start":0.0,"end":44.056},{"title":"Trace the route","start":44.056,"end":72.942},{"title":"Decide what to hand over","start":72.942,"end":115.364}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/conscious-delegation.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>A third computer</h4>
  <p>Only two computers in the personnel department should reach the management network. An assistant writes a router rule. Before you read it, pick a third computer whose traffic the router should block.</p>
  <p>Suppose the computer at ten dot fifty dot zero dot forty-two has no permission. The proposed rule ignores the last number in the source address. It would allow that computer’s traffic to the management network. An address starting with ten dot fifty dot one falls outside this rule.</p>
  <p>The rule matches two hundred and fifty-six source addresses, half the campus subnet. A match tells you what this line permits. Other rules and routing still affect whether a connection succeeds.</p>
  <h4>Trace the route</h4>
  <p>There is a second mistake. The campus uses a slash twenty-three network mask. The draft uses slash twenty-four. A computer using that narrower mask may send traffic for the other half to a router instead of contacting its neighbour directly. Whether the traffic times out depends on the network.</p>
  <p>Check the actual interfaces too. A perfectly valid command on the wrong port can leave the intended traffic untouched.</p>
  <h4>Decide what to hand over</h4>
  <p>Try explaining the two mistakes without looking at the draft. Can you name a packet that should pass, one that should fail and one just outside the rule? Can you trace each decision yourself?</p>
  <p>If you cannot, ask the assistant to teach you how the mask works. Work through the examples together. Once you can predict the results, let it draft a change and check the draft against your own examples. Keep the final decision about access in your hands.</p>
  <p>Try the explanation again next month on a blank sheet. If you can still produce a configuration but can no longer explain it, practise tracing a packet by hand before handing over more work.</p>
</details>

---

## Which computers does the router let through? { #why-looks-right-is-not-verification-the-vlan-50-walkthrough }

A virtual local area network (VLAN) separates groups of devices on a shared network. Here the human resources department (HR) uses VLAN 50. Only two of its computers should reach VLAN 10, which manages the network. The router’s access control list (ACL) determines who gets through. DHCP assigns network addresses automatically, and NAT translates addresses between networks.

Consider a concrete example from networking. (If you do not work with routers, skim past the Cisco syntax; the exact same failure pattern hits SQL migrations, **CI** [Continuous Integration] scripts, and deployment manifests.) The prompt looked specific: *"Configure a Cisco router with VLAN 50 for HR on 10.50.0.0, DHCP pool, ACL restricting access to VLAN 10 management except for two approved IPs."* The model returned a neat, well-commented config with subinterfaces, DHCP relay, an explicit ACL, and NAT exemption. On a quick skim, every line looked textbook.

Tracing it line by line turned up **four separate bugs**:

1. **Wrong trunk port (`GigabitEthernet0/1.50`):** The model picked `Gi0/1` because it is the most common textbook default. The actual trunk lived on `Gi0/2`. The subinterface would exist in software and nowhere on the wire.
2. **Unverified subnet mask (`10.50.0.1 255.255.255.0`):** The campus uses `/23`. The prompt left that out. A client at `10.50.0.5` configured with the guessed `/24` would normally send traffic for `10.50.1.5` via its gateway. With `/23` it would try direct delivery. Check the client’s mask too.
3. **Inverted security intent (`access-list 150 permit ip 10.50.0.0 0.0.0.255 10.10.0.0 0.0.0.255`):** The wildcard `0.0.0.255` ignores the last number in the source address. The rule would admit traffic from `10.50.0.0` through `10.50.0.255`, including computers outside the approved pair.
4. **Nonexistent WAN interface (`ip nat inside source list 1 interface GigabitEthernet0/0 overload`):** The hardware used three-slot naming (`GigabitEthernet0/0/0`). Check whether the router accepts the command before predicting packet loss.

A router may flag a missing interface. It cannot infer which two computers you meant. Trace one approved address and one forbidden address against the actual rules in order.

---

## Five questions to check your understanding { #the-five-question-map-test }

I call the picture you carry in your head a **map** of the task. Before I leave an important job to an assistant, I want to know what a good result looks like, where a mistake could slip through and how I’d catch it without asking another large language model (LLM) to decide for me.

I use this five-question map test to decide what to practise. In question 3, I use five repetitions as a rule of thumb. I haven’t measured how much practice someone needs. Try answering all five honestly for a task of your own.

| # | Map Test Question | If the answer is NO |
|---|-------------------|---------------------|
| 1 | Can you describe what "good" looks like in two plain sentences? | Do the task yourself first, then describe the result. |
| 2 | Can you name three common ways this task fails? | Work through a case by hand and look for three ways to get it wrong. |
| 3 | Have you completed a similar task manually at least five times? | Practise by hand on a few different cases. I aim for five. |
| 4 | Can you spot an AI error here without consulting another model? | Check a worked example by hand before handing over the task. |
| 5 | Would you stake your reputation on your ability to verify the output? | Do the work yourself and trace each decision back to its source. |

Doing the same job five times won’t tell me whether the sixth result is right. If I answer “no” anywhere, I work through the task myself with the assistant as a tutor or a partner to challenge my reasoning. Handing it the decision while I still can’t recognise a mistake would be a gamble.

Try the network example again with two different addresses. Can you pick the third computer that would expose an overly broad rule? That’s the part worth practising, even if you let the assistant type the commands.

---

## Which part should you keep doing yourself? { #sorting-tasks-four-gates-before-an-agent-touches-a-file }

Think of the network rule above. You might ask an assistant to type the commands and still want to work out for yourself which computers will get through. Run each part of the task through the questions separately.

```mermaid
flowchart TD
    T["Choose one part"] --> Q1{"Must a person make<br/>the final decision?"}
    Q1 -->|Yes| R["Keep the decision<br/>and sign it off yourself"]
    Q1 -->|No| Q2{"Five yes answers<br/>on the knowledge check?"}
    Q2 -->|No| D["Do it yourself first.<br/>Ask for guidance."]
    Q2 -->|Yes| Q3{"Would handing it off<br/>cost you practice<br/>you still need?"}
    Q3 -->|Yes| C["Take the lead.<br/>Check each step."]
    Q3 -->|No| Q4{"Is checking quicker<br/>than doing it?"}
    Q4 -->|Yes| V["Delegate this part.<br/>Check it independently."]
    Q4 -->|No| C
```

1. **Keep the decisions you own.** A final grade, a legal or medical decision, a safety approval or a commitment to someone else needs a person with the authority to say yes or no.
2. **Check your understanding.** If one of the five questions above trips you up, work through an example first. Ask the assistant to give you a hint.
3. **Choose what to practise.** You can know the right answer today and still need practice to stay good at it. If that is the skill you want to keep, make the decision yourself and ask the assistant to test it against a difficult case.
4. **Compare the work with the cost of checking it.** If you can check a small, well-defined task faster than you can do it, hand it over. For an inventory, a first test or a list of errors, a cheaper model can be enough. Give it only the files it needs. Count the rows with a script or ask someone else to check the result against the request before reading the assistant’s report. If checking takes longer, do the work yourself or together.

An assistant once said a test was still running after it had stopped. A fresh look at the process settled the question. See [the checks behind that example](../prompts/agent-failure-modes.md#hooks) and [why two reviewers can miss the same error](../prompts/correlated-verifier-problem.md).

---

## Cognitive Debt Check { #cognitive-debt-check }

When I let an assistant write code I can’t follow, I can finish something today that I may struggle to fix tomorrow. That gap between what I can deliver with AI and what I understand is called **cognitive debt**. A little is normal. It can grow quietly if I stop practising the difficult parts or start accepting changes after a quick glance.

I’d try this once a month. If you recognise two or more of these signs, take that part of the task back for a while and practise it yourself.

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

I want to spend that practice time on decisions I might get wrong. Clicking “yes” every time an assistant prepares another draft gives me very little practice at anything. An unnecessary request for permission can also leave a job waiting all day.

When agents are left to invent their own safety guardrails, they routinely confuse *doing nothing* with *being safe*: adding unrequested dry-run modes, invented daily task caps, or "prepare-only, ask the user first" switches that stall real work (see [Failure Mode #3](../prompts/agent-failure-modes.md#safety-theater)).

Keep the separation sharp:

- **Cut unrequested friction.** No dry-run-only defaults, no arbitrary daily counts, and no `"Shall I turn it on?"` hand-backs after `"Build it."` Safe and idle is failed work.
- **Keep real boundaries non-negotiable.** Enforce all six canonical hard limits from [Boundaries](../safety/boundaries.md): (1) secrets isolation, (2) keeping GUI agents off your active desktop (for example, on Linux via a [Headless Hyprland Desktop](../safety/headless-agent-desktop.md), where Hyprland is a tiling Wayland window manager), (3) explicit approval before irreversible external actions, (4) work, student, and PII (personally identifiable information) / GDPR separation, (5) never scripting MFA or SSO sign-in pages, and (6) taking backups before irreversible deletes while respecting concurrent edits. As an extra operational boundary on a shared machine, yield heavy background jobs during latency-sensitive foreground work.
- **Throttle on real quota telemetry, not guesses.** Default routine workers to cheap lanes and pause new fan-out when real **rolling quota windows** (sliding usage caps such as 5-hour or weekly subscription limits) hit 90%, rather than inventing arbitrary task counts.

---

## Which decisions still need your judgment? { #relocate-your-value }

Once I’ve decided which steps the assistant can handle, I want a simpler way to follow the work. I can check the list of paid invoices without watching a program read every line. I still need to see where each entry came from and be able to correct it. That leaves me with two questions.

1. *What layer of this work can be automated now without lowering quality, raising risk, or removing human responsibility?*
2. *Once that layer is automated, what new bottleneck appears?*

When writing standard code takes less time, I spend more of it defining the task, designing checks that expose subtle mistakes and deciding whether the change is worth making. If I can explain why invoice C doesn’t belong and show the record that settles it, I can let an assistant prepare a long report with a good deal more confidence.

## Two prompts to prevent repeat mistakes { #two-starter-prompts-to-practice-layer-9 }

If the same error comes back each time you generate a file, add a check that catches it and fix the source. The handbook calls this kind of oversight **Layer 9**. Replace the text in `[square brackets]` with your mistake or file path before using these prompts from the [Governing AI Agents Prompt Library](https://lennertvhoy.github.io/governing-ai-agents/#prompt-library).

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
