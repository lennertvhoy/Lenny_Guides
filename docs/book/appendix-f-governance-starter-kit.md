# Appendix F — Governance and AI Literacy Starter Kit

**Cross-references:** [Chapter 17 (Governance and Access)](part-4-civilizational-horizon.md#chapter-17-governance-and-access), [Chapter 9 (Conscious Delegation)](part-3-practical-core.md#chapter-9-conscious-delegation), [Appendix A (Decision Tree)](appendix-a-decision-tree.md), [Appendix B (Maturity Ladder)](appendix-b-maturity-ladder.md)

**Purpose:** A complete governance starter kit for organizations implementing AI-use policies, risk frameworks, training programs, and EU AI Act compliance. Designed for immediate deployment by compliance officers, HR leaders, team managers, and executive sponsors.

---

## F.1 AI-Use Policy Template

> **Status:** Requires legal review before adoption.
> **Alignment:** EU AI Act Article 4 (AI literacy), Article 13 (transparency), Article 14 (human oversight), Recital 20.

Copy this template. Replace bracketed text. Customize to your sector.

---

### Section 1: Scope

| Category | Coverage |
|----------|----------|
| **Persons** | All employees, contractors, interns, and third-party providers who use AI tools for [Organization Name] work |
| **Tools** | All generative AI, ML-based decision support, automated analysis, and AI-assisted productivity software |
| **Activities** | Work on organization devices, accounts, or time; work for internal or external stakeholders |
| **Exclusions** | Personal AI use unrelated to work; consumer spell-check/grammar tools with no generative capability |

**Anchor:** This policy follows the Core/Supervisory/Disposable classification from Chapter 9 — it governs *how* AI is delegated to, not whether.

---

### Section 2: Permitted Uses

| Use Category | Conditions | Delegation Mode (per Appendix A) |
|-------------|------------|-------------------------------|
| Draft generation (documents, emails, code) | Human reviews, edits, approves final output | Co-Do or Supervised Delegation |
| Research and summarization | Sources verified; summaries checked against originals | Supervised Delegation |
| Data analysis and visualization | Methodology reviewed; outputs spot-checked | Supervised Delegation |
| Brainstorming and ideation | Human selects and develops ideas | Co-Do |
| Translation (internal drafts) | Fluency verified by human reader | Supervised Delegation |
| Code suggestions and debugging | All code reviewed before commit; security scan passed | Co-Do or Supervised Delegation |
| Administrative scheduling and sorting | Exception handling by human | Delegate (Supervise) |
| Learning and skill development | AI as tutor; verification through human execution | Do It Yourself + AI tutor |

---

### Section 3: Prohibited Uses

| Prohibited Use | Rationale | EU AI Act Reference |
|---------------|-----------|-------------------|
| Final hiring, firing, or promotion decisions without structured human review | Rights-affected; bias risk | Art. 6 (high-risk), Art. 14 |
| Medical diagnosis or treatment recommendations | Safety-critical; regulated | Art. 5, Art. 6 |
| Legal advice to clients or final legal filings | Liability; unauthorized practice | Art. 6, Recital 20 |
| Financial advice to individuals without human review | Consumer protection | Art. 6 (high-risk) |
| Code deployment without security review | Security vulnerability | Art. 14 |
| Employee surveillance or monitoring without disclosure | Privacy; proportionality | Art. 5 |
| Deceptive content (deepfakes, synthetic media) without disclosure | Consumer deception | Art. 52, Art. 5 |
| Automated decisions with legal/significant effects without human override | Rights protection | Art. 6, Art. 14 |
| Inputting confidential/proprietary/personal data into unapproved public AI | Data protection | Art. 13, org policy |
| Submitting AI-generated work as human-created when disclosure required | Integrity; accountability | Art. 4 |

---

### Section 4: Disclosure Requirements

All staff must disclose AI use per the Four-Level Disclosure Spectrum (Section F.3):

| Context | Disclosure Level | Method |
|---------|-----------------|--------|
| Internal work products | Contextual or Minimal | Footer tag or metadata |
| External client deliverables | Full Transparency | Explicit statement in deliverable |
| Published or public-facing content | Full Transparency | Labeled AI-assisted or AI-generated |
| Legal, financial, or safety-related outputs | Full Transparency + Reviewer name | Signed attestation |
| Code commits | Minimal (repo-level) | Repository README + commit context |

**Non-disclosure is a policy violation** unless pre-approved as "internal only."

---

### Section 5: Verification Rules

| Task Risk Tier | Verification Requirement | Verifier |
|---------------|------------------------|----------|
| Green (low risk) | Spot-check 10%; monthly audit | Task owner |
| Yellow (medium risk) | Human review of every output; structured check | Task owner + peer |
| Red (high risk) | Mandatory review by qualified reviewer; sign-off; exception: REFUSE AI | Qualified reviewer |

See F.4 for mandatory-review triggers.

---

### Section 6: Data Protection

| Rule | Requirement |
|------|-------------|
| Approved tools only | Use only AI tools on the [Organization Name] approved-tools list |
| No confidential input | Do not input trade secrets, patient data, customer PII, or unreleased financials into unapproved public AI |
| Output review | Treat AI output as untrusted until verified |
| Retention | Do not retain AI conversations with sensitive data beyond task completion unless approved |
| Data residency | AI tool processing aligns with [Organization Name] data residency requirements |
| GDPR alignment | AI processing of personal data requires DPO notification |

---

### Section 7: Training Requirements

| Role | Training Required | Timeline | EU AI Act Basis |
|------|------------------|----------|-----------------|
| All staff | Phase 1: Foundation (AI literacy) | 90 days of hire/policy adoption | Art. 4, Art. 3(56) |
| Team leads / managers | Phases 1-2: Foundation + Role-Specific | 90 days | Art. 4 |
| Governance committee | Phases 1-3: Foundation + Role-Specific + Advanced | 60 days | Art. 14 |
| Executive sponsors | Phase 1 + Executive briefing | 30 days | Recital 20 |
| Contractors using AI tools | Phase 1 (minimum) | Before AI tool access | Art. 4 |

See F.5 for the 4-Phase Training Plan.

---

### Section 8: Review Process

| Review Type | Frequency | Owner | Output |
|------------|-----------|-------|--------|
| Policy effectiveness | Quarterly | AI Governance Lead | Assessment report |
| Risk classification audit | Bi-annually | Risk/Compliance Officer | Updated risk register |
| Training effectiveness | After each Phase 1 cohort | HR/L&D | Completion + comprehension |
| Incident review | Within 48 hours | Governance committee | Root cause + corrective action |
| Full policy revision | Annually | Legal + Governance Lead | Updated policy |

---

### Section 9: Enforcement

| Violation Level | Examples | Consequence |
|----------------|----------|-------------|
| **Level 1: Unintentional** | Failed to tag AI-assisted internal email | Coaching + reminder |
| **Level 2: Negligent bypass** | Used unapproved AI tool | Written warning + retraining |
| **Level 3: Serious breach** | Input confidential data into public AI; shipped unverified output to client | Disciplinary action up to termination |
| **Level 4: Malicious/repeated** | Repeated Level 3; deliberate circumvention | Termination + potential legal action |

**Safe harbor:** Self-reported violations within 48 hours receive Level 1 treatment (first instance only).

---

## F.2 Three-Tier Risk Framework

**Purpose:** Classify every AI use case by risk level. Assign governance controls proportionally.
**EU AI Act alignment:** Green = minimal risk; Yellow = limited/transparency risk; Red = high-risk or prohibited (Arts. 5, 6, 52).

---

### F.2.1 Risk Tier Definitions

| Dimension | Green (Low Risk) | Yellow (Medium Risk) | Red (High Risk) |
|-----------|-----------------|---------------------|-----------------|
| **Impact of error** | Minor inconvenience; easily corrected | Reputational harm, moderate financial loss | Legal liability, safety impact, rights violation |
| **Reversibility** | Fully reversible | Reversible with effort | Irreversible or very costly |
| **Stakeholder exposure** | Internal only | External but non-binding | External, binding, or regulated |
| **Regulatory scope** | Unregulated | Disclosure/transparency obligations | High-risk (Art. 6) or prohibited (Art. 5) |
| **Delegation mode** | Supervised (Stage 3) | Co-Do (Stage 2) or heightened review | Co-Do minimum; often Refuse (Stage 6) |

---

### F.2.2 Risk Classification Decision Tool

```
START: Classify this AI use case
|
+-- [Q1] Is this a prohibited use (Policy Section 3)?
|   |-- YES --> RED TIER. STOP.
|   +-- NO  --> [Q2]
|
+-- [Q2] Would an error harm rights, safety, legal standing, or finances?
|   |-- YES --> [Q2a] Is meaningful human review built in?
|   |   |-- YES --> YELLOW TIER
|   |   +-- NO  --> RED TIER
|   +-- NO  --> [Q3]
|
+-- [Q3] Will external parties rely on this or does it represent the org publicly?
|   |-- YES --> YELLOW TIER
|   +-- NO  --> [Q4]
|
+-- [Q4] Is this internal, reversible, and low-stakes?
|   |-- YES --> GREEN TIER
|   +-- NO  --> YELLOW TIER (default to caution)
```

---

### F.2.3 Risk Classification Worksheet

| Use Case | Q1 Prohibited? | Q2 Harm? | Q3 External? | Q4 Internal? | **Tier** | Controls Applied | Approved By |
|----------|---------------|----------|-------------|-------------|----------|-----------------|-------------|
| (Ex.) Marketing emails | No | No | Yes | No | **Yellow** | Disclosure + human review | Mktg Lead |
| (Ex.) Meeting summaries | No | No | No | Yes | **Green** | Spot-check 10% | Team Lead |
| | | | | | | | |

---

### F.2.4 Tier-Specific Control Checklist

**Green Tier**
- [ ] Task owner can verify output without AI
- [ ] Spot-check protocol in place (min. 10%)
- [ ] Monthly quality audit scheduled
- [ ] Phase 1 training complete
- [ ] Disclosure tag applied

**Yellow Tier** — All of Green, plus:
- [ ] Human review of every output before release
- [ ] Structured review checklist used (see F.4)
- [ ] Reviewer documented by name
- [ ] Peer review for first 5 instances

**Red Tier** — All of Yellow, plus:
- [ ] Pre-approval from governance committee
- [ ] Qualified reviewer designated (has the Map — Chapter 11)
- [ ] Human review mandatory; AI assistive only
- [ ] Sign-off by accountable executive
- [ ] Quarterly re-evaluation

---

## F.3 Four-Level Disclosure Spectrum

**Purpose:** Proportionate transparency about AI use.
**EU AI Act alignment:** Art. 52 (transparency for AI interacting with persons); Art. 13 (high-risk AI transparency).

---

### Level 1: Full Transparency

**When:** External deliverables; public-facing content; legal/financial/safety-adjacent outputs.

**Template A — Deliverable Disclosure**
> This [document] was produced with assistance from [AI tool]. A human reviewer ([Name], [Role]) verified accuracy and appropriateness. AI was used for: [tasks]. Human review covered: [verification actions].

**Template B — Public-Facing**
> AI-assisted. Created with AI tools and reviewed by a human editor.

**Template C — Legal/Financial Attestation**
> I, [Name], [Role], have reviewed this [document]. AI assisted in [tasks]. I attest the content is accurate and appropriate. Date: [Date] Signature: [Signature]

---

### Level 2: Contextual Disclosure

**When:** Internal cross-team products; collaborative documents; client communications.

**Template D — Internal Tag**
> AI-assisted | Reviewed by [Name] | [Date] | Tools: [List] | Verified: [Yes/Partial/Spot-check]

**Template E — Footer**
> [AI-assisted — reviewed by [Name]]

---

### Level 3: Minimal Disclosure

**When:** Low-risk internal communications; routine admin AI use; team-level disclosure contexts.

**Template F — Minimal Tag**
> AI-assisted

**Template G — Department Notice**
> [Department] uses AI tools for [categories]. All output reviewed per [Organization] AI Policy.

---

### Level 4: Internal Only

**When:** Rare. Disclosure compromises security, or AI use is incidental (spell-check). Requires pre-approval.

**Template H — Justification**
> Use Case: [Description] | Justification: [Reason] | Approved by: [Name, Role, Date] | Review: [Date]

**Note:** Temporary. Review every 6 months. Default: disclose.

---

### Disclosure Selection Guide

| Context | Level | Can Reduce? | Must Increase? |
|---------|-------|-------------|----------------|
| Public website content | 1 (Full) | No | — |
| Client deliverable — strategic | 1 (Full) | No | — |
| Client deliverable — operational | 2 (Contextual) | With client agreement | If requested |
| Internal cross-team report | 2 (Contextual) | If dept notice covers | If Yellow/Red tier |
| Internal team notes | 3 (Minimal) | If Green + low sensitivity | If shared externally |
| Code repository | 3 (Repo-level) | No | For critical code |
| Incidental AI use | 4 (Internal Only) | Requires approval | N/A |

---

## F.4 Six Human Review Rules

**Purpose:** When AI output MUST be reviewed by a human. Non-negotiable.
**Cross-reference:** Ch. 9 (Conscious Delegation), Ch. 13 (Verification), Appendix A (Red-Zone Tasks).

---

### The Six Rules

| # | Rule | Trigger | Reviewer Required |
|---|------|---------|-------------------|
| **R1** | **Rights-Affected Decisions** | Affects legal rights, employment, finances, access to services, or safety | Qualified human with override authority |
| **R2** | **External Commitment** | Sent to external party, client, regulator, or public | Named reviewer with professional accountability |
| **R3** | **High-Stakes Domain** | Regulated, safety-critical, or high-financial-impact | Domain-qualified reviewer |
| **R4** | **Novel Use Case** | Org has used AI for this task < 10 times | Peer + designated reviewer for first 10 |
| **R5** | **Anomaly Detected** | Output is unusual, inconsistent, or unexplainable | Full review by task owner; hold until resolved |
| **R6** | **Chain of Delegation** | Output feeds into another AI system or automated process | Human review at each handoff |

---

### Human Review Checklist

**Pre-Review**
- [ ] I understand what the AI was asked to do
- [ ] I know which AI tool and version produced this output
- [ ] I have identified which Six Rules apply

**Content Review**
- [ ] I have read the full output, not just the summary
- [ ] I can explain the output in my own words
- [ ] Facts checked against reliable sources (min. 2 for critical claims)
- [ ] Data, calculations, or code verified
- [ ] Checked for bias, stereotypes, or inappropriate content
- [ ] Identified what the AI might have missed

**Sign-Off**
- [ ] I can defend this output if challenged
- [ ] I understand the limits of this output
- [ ] Review documented (name, date, findings)

**If any checkbox cannot be completed:** STOP. Do not approve. Escalate.

---

## F.5 Four-Phase Training Plan

**Purpose:** Build AI literacy in stages. Aligned with EU AI Act Art. 4.
**Basis:** Art. 4 requires "measures to ensure... a sufficient level of AI literacy" considering "technical knowledge, experience, education, training, and context." Art. 3(56) defines AI literacy.

---

### Phase 1: Foundation

**Audience:** All staff, contractors, third-party AI users.
**Duration:** 2-3 hours.
**Timeline:** Within 90 days.

| Module | Content | Outcome |
|--------|---------|---------|
| **1.1 What AI Is (and Isn't)** | How LLMs work; prediction vs. understanding; cutoffs; hallucination; bias | Explain why AI output requires verification |
| **1.2 What AI Can Do** | Drafting, summarizing, coding, analysis, brainstorming, tutoring | Identify 3 appropriate uses for their role |
| **1.3 Basic Risks** | Hallucination, bias, privacy, cognitive debt, skill atrophy, automation bias | Name 3 risks and mitigations |
| **1.4 Organizational Policy** | Permitted/prohibited uses, disclosure, verification, escalation | Know what they can and cannot do |
| **1.5 Conscious Delegation Intro** | Core/Supervisory/Disposable; the Map; Five Delegation Modes (Appendix A) | Classify one task as Core, Supervisory, or Disposable |

**Assessment:** 10-question quiz (80% pass).

---

### Phase 2: Role-Specific Application

**Audience:** Team leads, managers, job-function AI users.
**Duration:** 3-4 hours + exercises.
**Timeline:** Within 90 days of Phase 1.

| Module | Content | Outcome |
|--------|---------|---------|
| **2.1 Core/Supervisory/Disposable for Your Role** | Role-specific task classification; skills to preserve | Classified top 10 tasks; protection plan for Core |
| **2.2 Delegation Mode Selection** | Appendix A decision tree; Co-Do vs. Supervise vs. Refuse | Articulate mode for 5 common tasks |
| **2.3 Verification for Your Work** | Building protocols; spot-check vs. full review | Personal verification checklist for top 3 tasks |
| **2.4 Disclosure in Practice** | Four-Level Disclosure Spectrum (F.3) | Select correct level for 3 scenarios |
| **2.5 Red Flags** | Supervision decay signals; when to pause; escalation | Name 3 red flags and responses |

**Assessment:** Role-specific scenario + peer discussion.

---

### Phase 3: Advanced — Verification and Governance

**Audience:** Governance committee, risk/compliance, senior reviewers, auditors.
**Duration:** 6-8 hours + cases.
**Timeline:** Within 60 days of role assignment.

| Module | Content | Outcome |
|--------|---------|---------|
| **3.1 Advanced Verification** | Statistical sampling, drift detection, exception review | Design team verification protocol |
| **3.2 Risk Classification** | 3-Tier Framework; risk assessments | Classify new use case and assign controls |
| **3.3 Incident Response** | Detecting AI incidents; root cause analysis | Lead incident review |
| **3.4 Governance Mechanics** | Policy interpretation; enforcement; oversight | Explain and justify governance decisions |
| **3.5 EU AI Act Compliance** | Mapping activities to provisions; readiness | Identify applicable provisions |

**Assessment:** Case study presentation + governance simulation.

---

### Phase 4: Ongoing

**Audience:** All staff (updates) + governance community.
**Duration:** 1-2 hours/quarter minimum.

| Activity | Frequency | Audience |
|----------|-----------|----------|
| Policy update briefing | Quarterly | All staff |
| New tool onboarding | As needed | Affected users |
| Governance community | Monthly | Committee + Phase 3 graduates |
| Knowledge share | Quarterly | All staff |
| Regulation review | Bi-annually | Governance lead |
| Delegation refresher | Annually | All staff |

**Community of Practice:** Open membership; core = Phase 3 graduates. Activities: answer questions, surface issues, recommend policy updates, mentor new hires. Monthly report to governance lead.

---

### Training Readiness Tracker

| Cohort | Count | P1 Target | P1 Done | P2 Target | P2 Done | P3 Target | P3 Done |
|--------|-------|-----------|---------|-----------|---------|-----------|---------|
| Executive | | | [ ] | | [ ] | | N/A |
| Governance | | | [ ] | | [ ] | | [ ] |
| Team Leads | | | [ ] | | [ ] | | N/A |
| Staff Wave 1 | | | [ ] | | N/A | | N/A |
| Staff Wave 2 | | | [ ] | | N/A | | N/A |
| Contractors | | | [ ] | | N/A | | N/A |

---

## F.6 EU AI Act Alignment Guide

**Purpose:** Map AI activities to EU AI Act provisions. Track readiness.
**Scope:** Regulation (EU) 2024/1689. Key provisions from 2 Feb 2025.
**Note:** Guidance, not legal advice.

---

### F.6.1 Provision-to-Role Mapping

| Provision | Requirement | Role Responsible | Deadline |
|-----------|-------------|-----------------|----------|
| **Art. 3(56)** — AI literacy definition | "Skills, knowledge, understanding for informed deployment of AI systems" | HR / L&D Lead | Ongoing |
| **Art. 4** — AI literacy measures | "Ensure sufficient AI literacy of staff" considering knowledge, experience, context | HR / L&D + Governance | 2 Feb 2025 |
| **Art. 5** — Prohibited practices | Ban: subliminal techniques, exploitation of vulnerabilities, social scoring, real-time biometric ID in public, emotion recognition in workplace/education, untargeted facial scraping | Legal + Compliance | 2 Feb 2025 |
| **Art. 6 + Annex III** — High-risk AI | Classify and comply (critical infrastructure, education, employment, law enforcement, migration, justice) | Risk/Compliance | 2 Aug 2026 |
| **Art. 13** — Transparency (high-risk) | Interpretability; instructions for use with capabilities, limitations, performance | IT/Procurement + Legal | 2 Aug 2026 |
| **Art. 14** — Human oversight (high-risk) | Human oversight by natural persons; enable override of AI output | Operations + Compliance | 2 Aug 2026 |
| **Art. 52** — Transparency (certain AI) | Inform users they interact with AI; mark synthetic content; disclose emotion/biometric recognition | All staff + Compliance | 2 Aug 2026 |
| **Art. 113** — Penalties | Up to EUR 35M or 7% turnover (prohibited); EUR 15M or 3% (other) | Executive + Legal | 2 Aug 2025 (national laws) |
| **Recital 20** — AI literacy purpose | "Equip providers, deployers, affected persons with notions to make informed decisions" | Executive sponsor | Ongoing |

---

### F.6.2 Readiness Checklist

| # | Readiness Item | Status |
|---|---------------|--------|
| **AI Literacy (Art. 4) — Applicable Now** |
| 1 | AI literacy policy adopted | [ ] |
| 2 | Staff training operational (at least Phase 1) | [ ] |
| 3 | Training considers technical knowledge, experience, context | [ ] |
| 4 | Training covers "opportunities and risks of AI and possible harm" (Art. 3(56)) | [ ] |
| 5 | Training completion records maintained | [ ] |
| 6 | Affected persons considered in literacy approach | [ ] |
| **Prohibited Practices (Art. 5) — Applicable Now** |
| 7 | Inventory of all AI systems completed | [ ] |
| 8 | Each system assessed against Art. 5 prohibitions | [ ] |
| 9 | No prohibited practices; or remediation plan active | [ ] |
| 10 | Staff can recognize and report prohibited AI use | [ ] |
| **High-Risk Systems (Art. 6) — Applicable Aug 2026** |
| 11 | High-risk systems identified (Annex III mapping) | [ ] |
| 12 | Risk management system in place | [ ] |
| 13 | Data governance for high-risk systems documented | [ ] |
| 14 | Technical documentation available | [ ] |
| 15 | Human oversight measures defined and staffed | [ ] |
| 16 | Accuracy, robustness, cybersecurity measures in place | [ ] |
| 17 | Record-keeping operational | [ ] |
| **Transparency (Arts. 13, 52) — Applicable Aug 2026** |
| 18 | AI-generated content marking implemented | [ ] |
| 19 | Chatbot disclosure process defined | [ ] |
| 20 | Staff trained on transparency obligations | [ ] |

---

### F.6.3 Role Action Reference

| Role | Responsible For |
|------|----------------|
| **Executive sponsor** | Accountability; resources; board reporting; Art. 4 funded and staffed |
| **Legal / Compliance** | Art. 5 assessment; Art. 6 classification; penalty risk; national law tracking |
| **HR / L&D** | Art. 4 training; completion tracking; ongoing literacy |
| **IT / Procurement** | AI tool inventory; vendor assessment; transparency requirements |
| **Risk Officer** | Risk classification; controls; incident response; Art. 14 oversight |
| **Team leads** | Policy enforcement; verifying Red/Yellow outputs; escalating incidents |
| **All staff** | Training; following permitted/prohibited lists; disclosing AI use; verification rules |

---

## F.7 Governance Self-Assessment

**Purpose:** Measure AI governance maturity (1-5 scale). Re-take quarterly.
**Cross-reference:** Appendix B (organizational levels 0-6).

---

### Scoring Guide

| Score | Level | Description |
|-------|-------|-------------|
| **1** | **Absent** | No evidence. Not discussed. |
| **2** | **Emerging** | Informal. No process. Ad hoc. |
| **3** | **Developing** | Formal process exists but incomplete or uneven. |
| **4** | **Operational** | Documented, consistent, measured, reviewed. |
| **5** | **Optimized** | Mature, continuously improved, integrated. |

---

### Dimension 1: Policy and Governance (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 1.1 | Documented AI-use policy covering permitted, prohibited, disclosure, verification. | 1 / 2 / 3 / 4 / 5 |
| 1.2 | Policy reviewed annually. | 1 / 2 / 3 / 4 / 5 |
| 1.3 | Named owner for AI governance. | 1 / 2 / 3 / 4 / 5 |
| 1.4 | Governance decisions documented and accessible. | 1 / 2 / 3 / 4 / 5 |
| 1.5 | Escalation path for AI concerns exists. | 1 / 2 / 3 / 4 / 5 |

**Dimension 1 Total:** ___ / 25

---

### Dimension 2: Risk Management (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 2.1 | All AI use cases classified by risk tier (Green/Yellow/Red). | 1 / 2 / 3 / 4 / 5 |
| 2.2 | Risk classification reviewed when tools/tasks change. | 1 / 2 / 3 / 4 / 5 |
| 2.3 | Tier-specific controls defined and applied. | 1 / 2 / 3 / 4 / 5 |
| 2.4 | AI-related incidents tracked and reviewed. | 1 / 2 / 3 / 4 / 5 |
| 2.5 | High-risk use cases pre-approved by governance. | 1 / 2 / 3 / 4 / 5 |

**Dimension 2 Total:** ___ / 25

---

### Dimension 3: AI Literacy and Training (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 3.1 | All staff completed AI literacy training (Art. 4). | 1 / 2 / 3 / 4 / 5 |
| 3.2 | Training is role-specific. | 1 / 2 / 3 / 4 / 5 |
| 3.3 | Training completion tracked and reported. | 1 / 2 / 3 / 4 / 5 |
| 3.4 | Staff can articulate Core/Supervisory/Disposable for their role. | 1 / 2 / 3 / 4 / 5 |
| 3.5 | Ongoing learning provided quarterly or better. | 1 / 2 / 3 / 4 / 5 |

**Dimension 3 Total:** ___ / 25

---

### Dimension 4: Human Oversight and Verification (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 4.1 | Mandatory human review defined (Six Rules or equivalent). | 1 / 2 / 3 / 4 / 5 |
| 4.2 | Reviewers trained and qualified. | 1 / 2 / 3 / 4 / 5 |
| 4.3 | Human review documented (who, when, findings). | 1 / 2 / 3 / 4 / 5 |
| 4.4 | Reviewers can override AI output without penalty. | 1 / 2 / 3 / 4 / 5 |
| 4.5 | Review quality audited periodically. | 1 / 2 / 3 / 4 / 5 |

**Dimension 4 Total:** ___ / 25

---

### Dimension 5: Transparency and Disclosure (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 5.1 | Disclosure policy with levels and templates. | 1 / 2 / 3 / 4 / 5 |
| 5.2 | Staff apply disclosure consistently. | 1 / 2 / 3 / 4 / 5 |
| 5.3 | External stakeholders can identify AI-assisted output. | 1 / 2 / 3 / 4 / 5 |
| 5.4 | Disclosure compliance audited. | 1 / 2 / 3 / 4 / 5 |
| 5.5 | Disclosure aligned with Art. 52 where applicable. | 1 / 2 / 3 / 4 / 5 |

**Dimension 5 Total:** ___ / 25

---

### Dimension 6: Data Protection and Tool Governance (1-5)

| # | Statement | Score |
|---|-----------|-------|
| 6.1 | Inventory of all AI tools (approved and shadow). | 1 / 2 / 3 / 4 / 5 |
| 6.2 | Only approved AI tools for org work. | 1 / 2 / 3 / 4 / 5 |
| 6.3 | Rules for confidential/personal data in AI tools are clear and enforced. | 1 / 2 / 3 / 4 / 5 |
| 6.4 | AI vendors assessed for security and compliance. | 1 / 2 / 3 / 4 / 5 |
| 6.5 | Process for revoking AI tool access when staff leave. | 1 / 2 / 3 / 4 / 5 |

**Dimension 6 Total:** ___ / 25

---

### Scoring Summary

| Dimension | Score / 25 |
|-----------|-----------|
| 1. Policy and Governance | |
| 2. Risk Management | |
| 3. AI Literacy and Training | |
| 4. Human Oversight and Verification | |
| 5. Transparency and Disclosure | |
| 6. Data Protection and Tool Governance | |
| **TOTAL** | **/ 150** |

---

### Maturity Interpretation

| Total Score | Level | Action |
|-------------|-------|--------|
| **6-30** | **Nascent** | Establish owner. Adopt policy. Launch Phase 1 training. |
| **31-60** | **Emerging** | Classify risks. Implement Six Rules. Deploy disclosure templates. |
| **61-90** | **Developing** | Standardize controls. Expand to Phase 2. Audit disclosure. |
| **91-120** | **Operational** | Optimize quality. Launch community. Prepare for EU AI Act deadlines. |
| **121-150** | **Advanced** | Continuous improvement. Benchmark. Mentor others. |

---

### Priority Action Planner

| Lowest Dimension | Score | One Action (14 days) | Owner | Date |
|-----------------|-------|---------------------|-------|------|
| | | | | |

---

*This appendix is designed for immediate deployment. Customize to your sector and jurisdiction. For EU AI Act compliance, consult qualified legal counsel. For training design, see [Appendix B](appendix-b-maturity-ladder.md) and [Chapter 15](part-3-practical-core.md#chapter-15-course-design-and-professional-integration).*

!!! tip "Put this into practice" {: .book-practice }
    - **Hard limits vs. approval theater:** Read [Boundaries](../safety/boundaries.md) and [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md).
    - **Full governance architecture:** [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/) covers DIFC boundaries, crash-proof outboxes, and the six real hard limits.
    - **Reference implementation:** Inspect [SupportPlane](https://github.com/lennertvhoy/SupportPlane) for a governed service-desk cockpit with policy gates and audit logs.
