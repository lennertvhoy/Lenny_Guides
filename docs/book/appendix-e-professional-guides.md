# Appendix E — Professional Integration Guides

**Cross-references:** [Chapter 9 (Conscious Delegation)](part-3-practical-core.md#chapter-9-conscious-delegation), [Chapter 15 (Course Design and Professional Integration)](part-3-practical-core.md#chapter-15-course-design-and-professional-integration), [Appendix A (Decision Tree)](appendix-a-decision-tree.md), [Appendix B (Maturity Ladder)](appendix-b-maturity-ladder.md)

**Purpose:** One-page integration guides for 16 professional roles. Each guide identifies Core, Supervisory, and Disposable tasks; provides a 5-day quick-start plan; and flags role-specific cognitive-debt risks and skill-migration opportunities.
**Use case:** Personal career planning, team workshops, professional training, onboarding, job redesign.

---

## How to Use These Guides

Each guide contains: **Core Tasks** (never fully delegate — these define your value); **Supervisory Tasks** (delegate with verification); **Disposable Friction** (automate); **Week 1 Quick Start** (5-day plan); **Verification Methods** (prevent supervision decay); **Common Failure Modes** (over-delegation traps); **Cognitive-Debt Risks** (capacities at risk); **Skill-Migration Opportunities** (what to move UP to); and one **Insight-Proof Checkpoint** (test for over-delegation).

**Before using any guide:** Run the task through Appendix A (Conscious Delegation Decision Tree).

---

## E.1 Software Developer

### Core Tasks (Never Fully Delegate)
- Architecture decisions: module boundaries, data flow, coupling, trade-off analysis
- Debugging complex, novel failures — the ones not in Stack Overflow
- Code review for critical-path systems (security, payment, safety)
- Refactoring decisions that require understanding business context and technical debt
- Ethical judgment in feature design: dark patterns, user privacy, accessibility
- Mentoring junior developers through judgment-building conversations

### Supervisory Tasks (Delegate with Verification)
- Generating boilerplate code, CRUD operations, test scaffolding
- Documentation drafting (verify for accuracy and completeness)
- Unit test generation (verify coverage, not just count)
- API integration code (spot-check error handling)
- Migration scripts (run through test data first; never production-first)
- Log analysis summaries (verify against raw logs for critical issues)

### Disposable Friction
- Syntax formatting and linting
- Generating regex patterns (verify with test cases)
- Commit message suggestions
- Routine dependency updates (after automated tests pass)
- Boilerplate configuration files
- Generating sample/test data sets

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | List your last 20 tasks. Classify each as Core/Supervisory/Disposable. Identify one Disposable task to automate fully. |
| **Tue** | Use AI to generate test scaffolding for one feature. Review every generated test. Add two edge cases AI missed. |
| **Wed** | Debug one complex issue manually before asking AI for help. Build the Map first. |
| **Thu** | Pair-review AI-generated code with a colleague. Compare what each of you caught. |
| **Fri** | Write down one architecture decision you made this week that AI could not have made. Articulate why. |

### Verification Methods
- [ ] Run AI-generated code through full test suite before review
- [ ] Require two custom edge cases per AI-generated function
- [ ] Security review AI-generated input handling (injection risks)
- [ ] Spot-review 20% of AI-generated documentation
- [ ] Periodically write a function manually, compare with AI's version

### Common Failure Modes
1. **Copy-paste without reading** — Accepting AI code that compiles but contains subtle logic errors
2. **Architecture abdication** — Letting AI decide module boundaries or framework choices
3. **Test illusion** — Assuming generated tests prove correctness (they prove the AI's logic, not yours)
4. **Dependency blindness** — Accepting AI-recommended libraries without reviewing licenses, maintenance status, or security record

### Cognitive-Debt Risks
- Algorithmic reasoning atrophies when AI generates implementations
- Codebase comprehension degrades when AI summarizes instead of you reading
- Debugging intuition weakens when AI suggests fixes before you investigate
- System design judgment erodes when AI proposes architectures

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Writing routine code | System architecture and technical strategy |
| Debugging common errors | Designing for observability and resilience |
| Writing documentation | Teaching and knowledge architecture |
| Code review (syntax) | Code review (design judgment, security, ethics) |
| Implementation | Problem definition and requirements engineering |

### Insight-Proof Checkpoint
**"If I had to explain why this code works to a security auditor, could I do it without looking at the AI's explanation?"**

---

## E.2 Network Administrator

### Core Tasks (Never Fully Delegate)
- Security policy decisions: firewall rules, access controls, segmentation strategy
- Incident response during active breaches or outages
- Network architecture design for new deployments
- Risk assessment for configuration changes
- Vendor and technology selection based on organizational needs
- Post-incident root cause analysis and policy updates

### Supervisory Tasks (Delegate with Verification)
- Configuration script generation for switches, routers, firewalls
- Log parsing and pattern summaries (verify against known threat signatures)
- Documentation of network topology and changes
- Routine ACL updates (verify against security policy before applying)
- Backup configuration verification reports
- Compliance report drafting (verify against actual configurations, not documentation)

### Disposable Friction
- IP address planning and subnet calculations
- Formatting configuration files for consistency
- Generating network diagrams from discovery data
- Routine monitoring alert summaries
- Standardized change-request form completion
- MAC address table cleanups and formatting

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Audit your last 10 change requests. Which steps were Disposable? Create a template for those. |
| **Tue** | Manually trace one network path end-to-end before using AI to document it. Build the Map. |
| **Wed** | Have AI generate a firewall rule set. Verify every rule against your security policy. Find one AI error. |
| **Thu** | Respond to one alert manually. Only after diagnosis, compare your process with AI's suggestion. |
| **Fri** | Write your personal "never delegate" list for security decisions. Share it with your team lead. |

### Verification Methods
- [ ] Run all AI-generated configurations in a lab environment before production
- [ ] Require two-human review for any AI-generated firewall rule change
- [ ] Verify log summaries against raw logs for any critical or security-related event
- [ ] Test rollback procedures for every AI-assisted configuration change
- [ ] Monthly manual audit: verify one AI-generated report against ground truth

### Common Failure Modes
1. **Configuration drift** — AI-generated configs that don't match organizational standards or undocumented exceptions
2. **False confidence in summaries** — Accepting AI log summaries that miss low-and-slow attack patterns
3. **Over-automation of response** — Auto-remediating alerts without understanding root cause, masking systemic issues
4. **Documentation fiction** — AI-generated network docs that describe the intended state, not the actual state

### Cognitive-Debt Risks
- Troubleshooting intuition weakens when AI diagnoses
- Packet analysis skills atrophy when AI summarizes traffic
- Network behavior understanding degrades with simulation replacing testing
- Failure-design erodes when AI proposes standard architectures

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Configuration generation | Security architecture and threat modeling |
| Log analysis (routine) | Incident response leadership and forensics |
| Monitoring and alerting | Observability design and SRE strategy |
| Routine change management | Business continuity and disaster recovery planning |
| Documentation | Knowledge management and team capability building |

### Insight-Proof Checkpoint
**"If the AI-generated configuration caused an outage, could I explain exactly what each line does and why it was included?"**

---

## E.3 Data Analyst

### Core Tasks (Never Fully Delegate)
- Defining the analytical question: what to measure, why it matters, what actions it drives
- Interpreting results in business context: separating signal from noise
- Deciding what NOT to analyze (scope judgment, avoiding data dredging)
- Choosing analytical methodology: causal vs. correlational, appropriate controls
- Communicating uncertainty and limitations to stakeholders
- Ethical judgment: data privacy, representativeness, responsible use

### Supervisory Tasks (Delegate with Verification)
- Data cleaning and transformation scripts (verify against source data samples)
- Exploratory data analysis summaries (spot-check key distributions and correlations)
- Visualization generation (verify that the chart type matches the message)
- Statistical test implementation (verify assumptions and interpretation)
- Dashboard prototyping (verify metrics definitions and data sources)
- Report drafting (verify all numbers against original analysis)

### Disposable Friction
- Formatting and standardizing data (date formats, column names, null handling)
- Generating descriptive statistics tables
- Routine data type conversions and validation checks
- SQL query formatting and syntax standardization
- Repeating similar analyses across multiple segments or time periods
- Generating data dictionaries and metadata documentation

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Define one analytical question entirely without AI. Write down why it matters, what you'll measure, and what decision it informs. |
| **Tue** | Manually profile one dataset (distributions, missing values, outliers) before using AI. Build the Map. |
| **Wed** | Use AI to clean and transform data. Verify by manually checking 20 random records against the source. |
| **Thu** | Have AI generate three visualization options. Choose one yourself and justify why. Do not let AI choose. |
| **Fri** | Write the interpretation section of your report manually. Only then, compare with AI's draft of the same section. |

### Verification Methods
- [ ] Manually verify all summary statistics on a random sample (N=30+)
- [ ] Reproduce one AI-generated chart from raw data independently
- [ ] Check all AI-generated statistical assumptions (normality, independence, sample size)
- [ ] Verify that reported effect sizes match raw data (spot-check calculations)
- [ ] Review every AI-generated interpretation against domain knowledge

### Common Failure Modes
1. **P-hacking by proxy** — Running AI analyses until one shows significance, without pre-registration
2. **Causation confusion** — Accepting AI "insights" that mistake correlation for causation
3. **Visualization deception** — AI chooses chart types that distort perception
4. **Scope creep automation** — AI "finds" spurious analyses that look compelling

### Cognitive-Debt Risks
- Statistical intuition degrades when AI selects and runs tests
- Data skepticism weakens when AI-cleaned data appears cleaner than it is
- Domain-context judgment erodes when AI generates interpretations
- Data quality issue detection atrophies when AI handles all cleaning

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Data cleaning and prep | Experimental design and causal inference |
| Routine analysis | Strategic analytics and decision architecture |
| Visualization creation | Data storytelling and stakeholder communication |
| Report generation | Analytical strategy and metrics framework design |
| Statistical testing | Research design and methodological innovation |

### Insight-Proof Checkpoint
**"If a stakeholder challenged this conclusion with alternative data, could I defend the methodology and explain why this analysis is trustworthy?"**

---

## E.4 Teacher / Trainer

### Core Tasks (Never Fully Delegate)
- Designing the arc of learning: what to teach when, in what sequence, to what depth
- Diagnosing individual student confusion in real time and adapting instruction
- Building relationships that create psychological safety for learning
- Modeling the process of thinking through a problem (not just the answer)
- Assessing understanding through authentic, context-dependent evaluation
- Ethical and values-oriented conversations that shape character and judgment

### Supervisory Tasks (Delegate with Verification)
- Lesson plan drafting and resource compilation (verify pedagogical soundness)
- Quiz and practice question generation (verify answer keys; check for ambiguity)
- Differentiated materials for varied skill levels (spot-check for appropriateness)
- Administrative communications to parents/students (verify tone and accuracy)
- Grading rubric design (ensure alignment with learning objectives)
- Literature summaries and background briefs (verify accuracy and completeness)

### Disposable Friction
- Formatting handouts, slides, and worksheets
- Generating answer keys for routine computational problems
- Creating multiple versions of similar practice problems
- Scheduling and calendar management communications
- Transcription of spoken feedback into written comments
- Routine record-keeping and attendance documentation

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Design one lesson's learning arc manually: objective, sequence, assessment, adaptation plan. |
| **Tue** | Use AI to generate 10 practice problems. Review each for ambiguity, difficulty calibration, and pedagogical value. Discard any that don't serve the learning objective. |
| **Wed** | Teach one concept without AI support. Pay attention to student confusion signals. Adapt in real time. |
| **Thu** | Have AI draft differentiated materials for three skill levels. Verify that the "advanced" version actually challenges and the "support" version doesn't condescend. |
| **Fri** | Write one piece of feedback entirely in your own voice. Compare warmth, specificity, and actionability with AI-generated feedback. |

### Verification Methods
- [ ] Verify every AI-generated quiz question with a student pilot (one student reads; teacher watches for confusion)
- [ ] Check all answer keys manually; AI often gets edge-case answers wrong
- [ ] Read AI-generated communications aloud before sending; verify tone matches relationship
- [ ] Spot-check differentiated materials for cultural sensitivity and accessibility
- [ ] Periodically teach a lesson without AI-generated materials to preserve design skill

### Common Failure Modes
1. **Pedagogical outsourcing** — Letting AI design the lesson sequence without understanding the learning theory behind it
2. **Assessment illusion** — Using AI-generated quizzes that test recall but not understanding
3. **Relationship automation** — Sending AI-drafted communications that feel impersonal to students and families
4. **Feedback homogenization** — AI feedback that is grammatically correct but pedagogically empty (lacks specificity and next steps)

### Cognitive-Debt Risks
- Curriculum design judgment weakens when AI plans lessons
- Ability to read student confusion in real time atrophies when AI handles assessment
- Pedagogical content knowledge (how to teach X to Y) degrades when AI generates explanations
- Individual student relationship memory fades when AI tracks and communicates

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Material creation | Learning experience design and curriculum architecture |
| Routine assessment | Authentic assessment and competency-based evaluation |
| Administrative communication | Student mentoring and advisor relationships |
| Content delivery | Facilitation of collaborative and inquiry-based learning |
| Grading (routine) | Learning analytics and intervention design |

### Insight-Proof Checkpoint
**"If a student asked 'Why does this matter?' about something I taught today, could I answer in a way that connects to their life, not just the curriculum guide?"**

---

## E.5 Writer / Content Creator

### Core Tasks (Never Fully Delegate)
- Finding the angle: what makes this story worth telling, to this audience, now
- Developing voice: the distinctive perspective and tone that creates reader trust
- Structural decisions: what to include, what to omit, what order creates meaning
- Ethical judgment: fairness to sources, accuracy of representation, avoidance of harm
- Revising for impact: knowing when a piece is finished and what "finished" means
- Building audience relationship through consistent, authentic presence

### Supervisory Tasks (Delegate with Verification)
- First-draft generation for informational content (verify all facts independently)
- Research compilation and source gathering (verify source quality and relevance)
- Headline and title options (select based on audience and editorial judgment)
- SEO optimization and keyword integration (verify natural readability)
- Social media adaptation of long-form content (verify tone consistency)
- Transcription of interviews and recorded content (verify accuracy against audio)

### Disposable Friction
- Grammar and spell-checking (beyond what tools already do)
- Formatting for multiple platforms and channels
- Generating alt text for images
- Creating consistent metadata and tagging
- Routine summarization of long documents for reference
- Scheduling and publishing automation

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Write one piece entirely without AI: 500 words on a topic you care about. Notice where you struggle and where you flow. |
| **Tue** | Use AI to research a topic. Evaluate each source it finds. Discard any that lack credibility, relevance, or recency. |
| **Wed** | Have AI generate three angles for a story. Choose one and explain why the others are weaker. Write the lede yourself. |
| **Thu** | Edit an AI-generated draft for voice. Mark every phrase that sounds like "AI voice." Rewrite those sections in your own style. |
| **Fri** | Fact-check every claim in an AI-generated draft. Record how many errors you found and what type. |

### Verification Methods
- [ ] Independently verify every fact in AI-generated content (names, dates, quotes, statistics)
- [ ] Read drafts aloud; AI voice is detectable when spoken
- [ ] Have a trusted reader identify which paragraphs sound like you vs. AI (blind test)
- [ ] Check all quotes against original sources; AI fabricates or misattributes
- [ ] Verify that the angle and framing serve the reader, not just the algorithm

### Common Failure Modes
1. **Voice loss** — Over time, writing becomes indistinguishable from AI output; audience trust erodes
2. **Fabrication acceptance** — Publishing AI-invented quotes, statistics, or sources without verification
3. **Angle abdication** — Letting AI choose the framing, resulting in generic, interchangeable content
4. **Revision laziness** — Accepting "good enough" AI drafts instead of pushing for excellence

### Cognitive-Debt Risks
- Original idea generation weakens when AI provides first drafts
- Research depth atrophies when AI summarizes sources
- Voice distinctiveness fades when AI drafts are lightly edited
- Structural judgment degrades when AI handles organization

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| First-draft writing | Investigative reporting and original research |
| Routine content production | Editorial curation and publication strategy |
| SEO-focused writing | Community building and audience development |
| Informational articles | Narrative non-fiction and long-form storytelling |
| Editing (mechanical) | Editorial direction and voice coaching |

### Insight-Proof Checkpoint
**"If a reader said 'This sounds like AI wrote it,' which specific paragraph would they point to, and could I defend it as genuinely mine?"**

---

## E.6 Designer (Graphic / UX)

### Core Tasks (Never Fully Delegate)
- Problem definition: what user need or business goal this design serves
- Conceptual direction: the creative vision that differentiates the solution
- Strategic design decisions: information architecture, interaction model, user flow
- Design critique and iteration: knowing what's working, what's not, and why
- Ethical judgment: accessibility, inclusivity, dark patterns, user manipulation
- Presenting and defending design decisions to stakeholders

### Supervisory Tasks (Delegate with Verification)
- Generating design variations and explorations (curate based on strategy)
- Asset resizing and adaptation for multiple platforms (verify brand consistency)
- Wireframe drafting from requirements (verify against user needs, not just aesthetics)
- Design system documentation (verify accuracy and completeness)
- Accessibility compliance checking (automated checks + manual spot review)
- Color palette and typography suggestions (verify against brand guidelines and accessibility standards)

### Disposable Friction
- Image background removal and basic retouching
- Format conversion and export optimization
- Generating placeholder content and lorem ipsum
- Asset organization and file naming
- Generating design tokens from a visual system
- Routine social media asset resizing and formatting

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Define one design problem without AI: user need, business goal, success metric, constraints. |
| **Tue** | Sketch three conceptual directions on paper before using AI for variations. Own the vision. |
| **Wed** | Have AI generate 10 design explorations. Select 2 that align with your strategy. Discard the rest with written rationale. |
| **Thu** | Evaluate one AI-generated design against accessibility standards (WCAG) manually. Find one issue AI missed. |
| **Fri** | Present a design decision to a colleague. Defend it without referencing AI involvement. Own the judgment. |

### Verification Methods
- [ ] Test all AI-generated designs with at least 3 real users before finalizing
- [ ] Manually verify color contrast ratios (automated tools miss context)
- [ ] Check every AI-resized asset at actual display size for quality degradation
- [ ] Verify brand guideline compliance for any AI-generated variation
- [ ] Conduct "without AI" design sessions monthly to preserve conceptual skill

### Common Failure Modes
1. **Aesthetic over strategy** — Choosing AI-generated designs that look good but don't solve the problem
2. **Accessibility blindness** — AI generates visually appealing designs that fail WCAG; designer doesn't check
3. **Homogenization** — AI-trained on common patterns produces designs that look like everything else
4. **Iteration inflation** — Generating 100 variations instead of thinking deeply about 5

### Cognitive-Debt Risks
- Conceptual thinking weakens when AI generates starting points
- User empathy degrades when AI simulates perspectives
- Design critique skills atrophy when AI provides feedback
- Design systems understanding erodes when AI manages tokens

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Asset production | Design strategy and service design |
| Visual design execution | User research and behavioral insights |
| Design system maintenance | DesignOps and team capability building |
| Routine prototyping | Design leadership and organizational influence |
| Accessibility checking | Inclusive design advocacy and policy |

### Insight-Proof Checkpoint
**"If a stakeholder asked why I chose this design over the AI's alternatives, could I defend the decision in terms of user need and business goal, not just 'I liked it'?"**

---

## E.7 Legal Professional

### Core Tasks (Never Fully Delegate)
- Legal judgment: applying law to novel facts, assessing risk, predicting outcomes
- Client counseling: understanding client goals and constraints, advising on trade-offs
- Advocacy strategy: deciding what arguments to make, how, and in what sequence
- Negotiation: reading the other side, adjusting tactics in real time, creative problem-solving
- Ethical compliance: ensuring all advice and actions meet professional responsibility standards
- Client relationship and trust: the privileged, personal nature of legal representation

### Supervisory Tasks (Delegate with Verification)
- Legal research (verify all citations; check that cases are still good law)
- Document drafting: contracts, briefs, memos (verify legal accuracy and client-specific adaptation)
- Discovery document review (statistical sampling + manual review of privilege and hot documents)
- Due diligence checklist execution (verify material findings; don't rely on surface-level summaries)
- Regulatory compliance checklists (verify against current law; AI training data is not current)
- Client intake form processing and initial conflict checking

### Disposable Friction
- Document formatting to court or firm standards
- Citation formatting and table of authorities generation
- Routine template population (engagement letters, standard NDAs, basic forms)
- Scheduling, deadline tracking, and calendar management
- Document comparison and redline generation
- Time entry summarization and billing narrative drafting

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Research one legal question manually using primary sources. Build the Map before using AI. |
| **Tue** | Have AI research the same question. Verify every citation. Check that cases are still good law. |
| **Wed** | Draft one contract clause manually. Then have AI draft alternatives. Evaluate which best serves the client's risk profile. |
| **Thu** | Review one AI-generated legal memo. Mark every place where client-specific context is missing or wrong. |
| **Fri** | Reflect: which legal judgments did I make this week that AI could not have made? Write them down. |

### Verification Methods
- [ ] Verify every AI-cited case: still good law, correctly quoted
- [ ] Check AI-generated provisions against client risk profile
- [ ] Manual review of all privilege-flagged documents
- [ ] Verify AI advice against current law (training data has cutoff dates)
- [ ] Colleague spot-checks one AI-assisted work product weekly

### Common Failure Modes
1. **Citation hallucination** — AI invents cases, misquotes holdings, or cites overruled precedent
2. **Generic advice** — AI-generated legal analysis that ignores client-specific facts and constraints
3. **Privilege erosion** — Inputting privileged or confidential information into non-secure AI tools
4. **Over-reliance on synthesis** — Accepting AI summaries of complex legal doctrines without independent analysis

### Cognitive-Debt Risks
- Legal research skills atrophy when AI summarizes cases
- Primary source interpretation weakens with over-reliance on synthesis
- Client counseling judgment degrades when AI drafts advice
- Understanding of evolving standards erodes with outdated training data

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Legal research (routine) | Complex legal strategy and novel issue analysis |
| Document drafting (standard) | Client counseling and relationship management |
| Discovery review (bulk) | Trial strategy and advocacy |
| Due diligence execution | Transactional strategy and deal architecture |
| Compliance checking | Regulatory strategy and policy engagement |

### Insight-Proof Checkpoint
**"If I had to defend this legal advice in a malpractice proceeding, could I explain the reasoning, the research basis, and the client-specific judgment that informed it?"**

---

## E.8 Accountant / Financial Professional

### Core Tasks (Never Fully Delegate)
- Professional judgment in accounting estimates, reserves, and materiality assessments
- Client advisory: understanding financial situation holistically and recommending actions
- Tax strategy: planning across multiple years, jurisdictions, and life events
- Risk assessment: identifying fraud indicators, going concern issues, control weaknesses
- Regulatory interpretation: applying evolving standards to novel situations
- Ethical decisions: independence, conflicts, confidentiality, client best interest

### Supervisory Tasks (Delegate with Verification)
- Bookkeeping data entry and categorization (verify against source documents)
- Financial statement preparation from trial balance (verify all material balances)
- Tax return preparation (verify all inputs against source documents; review all elections)
- Variance analysis and flux explanations (verify against actual business events)
- Audit workpaper preparation (verify completeness and accuracy of procedures)
- Regulatory research summaries (verify against current standards; check effective dates)

### Disposable Friction
- Data extraction from receipts, invoices, and statements
- Recurring journal entries and standard adjustments
- Report formatting and presentation standardization
- Calendar management for filing deadlines and client meetings
- Routine reconciliation formatting and template population
- Standard disclosure checklist completion

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Manually review one client's complete financial picture before using AI. Build the holistic Map. |
| **Tue** | Have AI categorize one month of transactions. Verify 20 random items against source documents. |
| **Wed** | Prepare one complex estimate (allowance, reserve, valuation) manually. Then compare with AI's approach. |
| **Thu** | Draft one client advisory memo yourself. Then have AI draft it. Which better addresses the client's emotional and financial concerns? |
| **Fri** | Verify every number in one AI-generated financial report against source data. Record discrepancies. |

### Verification Methods
- [ ] Verify all AI-extracted data against source documents (spot-check 20+)
- [ ] Manually recalculate one complex estimate per AI-assisted report
- [ ] Check AI-generated tax positions against current law
- [ ] Review AI-prepared journal entries for classification accuracy
- [ ] Verify AI variance explanations match actual business events

### Common Failure Modes
1. **Data hallucination** — AI invents transactions, misclassifies items, or extrapolates incorrectly
2. **Context blindness** — AI applies standard treatment without recognizing client-specific exceptions
3. **Recency failure** — AI uses outdated tax rates, accounting standards, or regulatory thresholds
4. **Verification theater** — Ticking and tying AI output without understanding what the numbers mean

### Cognitive-Debt Risks
- Transaction-level understanding degrades when AI categorizes
- Anomaly detection weakens when AI normalizes data
- Professional skepticism atrophies when AI provides plausible explanations
- Client relationship skills erode with AI-handled communication

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Data entry and categorization | Strategic financial advisory and wealth planning |
| Standard report preparation | Complex accounting judgment and estimates |
| Tax return preparation | Tax strategy and multi-jurisdictional planning |
| Routine reconciliation | Forensic accounting and fraud investigation |
| Compliance checking | Regulatory strategy and standard-setting engagement |

### Insight-Proof Checkpoint
**"If a regulator asked me to explain why this accounting treatment is appropriate for this client's specific situation, could I do it without referencing AI-generated analysis?"**

---

## E.9 Healthcare Worker

### Core Tasks (Never Fully Delegate)
- Clinical judgment: integrating patient history, physical findings, test results into a diagnosis
- Treatment decisions: selecting and adjusting therapy based on individual patient response
- Patient communication: delivering difficult news, shared decision-making, building trust
- Recognizing patterns that don't fit: the zebras, atypical presentations, gut feelings
- Ethical decisions: end-of-life care, resource allocation, patient autonomy conflicts
- Interprofessional collaboration: coordinating care across teams and specialties

### Supervisory Tasks (Delegate with Verification)
- Documentation drafting: chart notes, discharge summaries (verify clinical accuracy and completeness)
- Literature review for evidence-based practice (verify relevance and quality of sources)
- Patient education material drafting (verify clinical accuracy and reading level appropriateness)
- Scheduling and care coordination logistics (verify against clinical priorities)
- Billing and coding support (verify against actual services provided)
- Drug interaction checking and allergy cross-referencing (always verify; never trust alone)

### Disposable Friction
- Appointment scheduling and reminder communication
- Routine form completion and administrative data entry
- Standardized patient instruction distribution
- Inventory and supply documentation
- Basic vital sign logging and trend formatting
- Transcription of clinical notes from voice to structured format

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Document one patient encounter manually. Pay attention to the clinical reasoning you encode. |
| **Tue** | Use AI to draft a discharge summary. Verify every clinical fact against the chart. Mark one omission. |
| **Wed** | Research one clinical question using primary literature before using AI synthesis. Build the Map. |
| **Thu** | Have AI draft patient education materials. Evaluate for accuracy, reading level, and cultural appropriateness. |
| **Fri** | Reflect on one clinical decision this week: what did you observe or integrate that AI could not have known? |

### Verification Methods
- [ ] Verify every AI-drafted clinical document against the primary chart data
- [ ] Never accept AI-generated differential diagnosis without independent clinical reasoning
- [ ] Verify all AI-suggested drug interactions against a primary drug reference
- [ ] Check AI-generated patient education for accuracy and appropriateness with a clinical peer
- [ ] Monthly: document one full encounter manually to preserve clinical reasoning skill

### Common Failure Modes
1. **Diagnostic outsourcing** — Accepting AI-generated differentials without clinical judgment overlay
2. **Documentation fiction** — AI-generated chart notes that are clinically plausible but factually inaccurate
3. **Empathy automation** — Using AI to draft patient communications that require human warmth
4. **Privacy violation** — Inputting PHI into non-HIPAA-compliant AI tools

### Cognitive-Debt Risks
- Clinical pattern recognition weakens when AI suggests diagnoses
- Documentation as clinical thinking degrades when AI drafts notes
- Patient relationship skills atrophy when AI mediates communication
- Holistic information integration weakens when AI summarizes

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Documentation drafting | Complex clinical decision-making and care coordination |
| Literature search | Evidence-based practice leadership and protocol design |
| Patient education material creation | Health coaching and behavioral change counseling |
| Administrative coordination | Team leadership and care model innovation |
| Routine information retrieval | Population health management and preventive care strategy |

### Insight-Proof Checkpoint
**"If this patient's presentation was atypical and the AI's suggested diagnosis was wrong, would my clinical intuition still be sharp enough to recognize it?"**

---

## E.10 Project Manager

### Core Tasks (Never Fully Delegate)
- Stakeholder management: understanding competing interests and building alignment
- Risk judgment: identifying risks that don't appear in templates, assessing probability and impact
- Trade-off decisions: scope, time, cost, quality — knowing which to flex and when
- Team dynamics: reading morale, addressing conflict, maintaining motivation
- Project charter and scope definition: what this project is and isn't, and why
- Go/no-go decisions: knowing when to proceed, pivot, or stop

### Supervisory Tasks (Delegate with Verification)
- Schedule and timeline generation from work breakdown structure (verify critical path logic)
- Status report compilation (verify against reality; interview team members)
- Risk register maintenance and formatting (verify that identified risks are real and mitigations feasible)
- Meeting minutes and action item tracking (verify accuracy and assignment clarity)
- Budget tracking and variance reports (verify against actual expenditures)
- Communication plan execution (verify timing, audience, and message accuracy)

### Disposable Friction
- Gantt chart formatting and visual updates
- Routine status dashboard updates
- Meeting scheduling across time zones
- Template-based document formatting (status reports, RAID logs)
- Action item reminder distribution
- Standard meeting agenda generation from project templates

### Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Define one project's scope and success criteria manually. Write what is OUT of scope and why. |
| **Tue** | Have AI generate a schedule. Verify critical path logic. Identify one dependency AI missed. |
| **Wed** | Interview two team members about status before reading AI-generated reports. Compare. |
| **Thu** | Identify three risks not in standard templates. These are your value-add. |
| **Fri** | Facilitate one stakeholder conversation manually. No AI. Notice what negotiation requires. |

### Verification Methods
- [ ] Verify AI-generated schedules by tracing the critical path manually
- [ ] Check status reports against direct conversations with 2+ team members
- [ ] Verify budget reports against actual accounting data (spot-check 10% of line items)
- [ ] Review AI-generated risk registers for missing context-specific risks
- [ ] Monthly: manage one project workstream manually for a day to preserve operational judgment

### Common Failure Modes
1. **Schedule fantasy** — AI timelines that don't account for organizational friction or dependencies
2. **Status theater** — AI reports that look comprehensive but miss real problems
3. **Risk template dependency** — AI populates standard risks while missing project-specific ones
4. **Communication automation** — AI-drafted updates that lack situational awareness

### Cognitive-Debt Risks
- Team capacity understanding degrades when AI tracks metrics
- Stakeholder dynamics reading weakens with automated communication
- Risk intuition atrophies when AI populates risk registers
- Trade-off judgment erodes when AI optimizes against constraints

### Skill-Migration Opportunities
| From (Being Automated) | To (Higher-Value Skill) |
|------------------------|------------------------|
| Schedule and timeline management | Strategic program management and portfolio alignment |
| Status tracking and reporting | Organizational change management |
| Risk register maintenance | Enterprise risk strategy and governance |
| Communication execution | Executive coaching and team facilitation |
| Documentation and reporting | Value management and benefits realization |

### Insight-Proof Checkpoint
**"If this project was going off the rails in ways that don't show up in the schedule or budget, would I still sense it, or have I delegated my situational awareness to dashboards?"**

---

## E.11 Additional Roles: At a Glance

For roles not covered in the full guides above: Core/Supervisory/Disposable breakdowns, key failure modes, and insight-proof checkpoints.

| Role | Core (Never Delegate) | Supervisory (Verify) | Disposable (Automate) | Key Cognitive-Debt Risk | Insight-Proof Checkpoint |
|------|----------------------|---------------------|----------------------|------------------------|------------------------|
| **Marketing / Communications Manager** | Strategy, positioning, creative direction, crisis judgment, brand protection | Copy drafting (verify voice/facts), research summaries, social calendars, competitive analysis | Platform formatting, A/B test setup, routine scheduling, contact list segmentation | Creative concept generation weakens; strategic thinking erodes | *"If our competitor ran the same AI tools, would our output still be distinguishable?"* |
| **Sales / Business Development Rep** | Relationship building, needs discovery, objection handling, account planning, deal structuring | Prospect research (verify), email drafting (verify personalization), proposals (verify claims) | Follow-up scheduling, CRM hygiene, template population, calendar mgmt | Active listening atrophies; negotiation intuition degrades | *"If a prospect said 'Your competitor sent the same AI email,' could I recover?"* |
| **HR / Recruiter** | Hiring judgment (fit, potential, values), employee relations, comp/promo decisions, org design, culture stewardship | Job descriptions (verify), resume screening (audit bias), offer letters (verify legal), policy drafting | Interview scheduling, onboarding docs, benefits forms, reference check templates | People-reading weakens; culture sensing atrophies | *"Would I recognize a high-potential unconventional candidate AI would filter out?"* |
| **Researcher / Academic** | Research question formulation, study design, theoretical framing, original data generation, interpretation, mentoring | Literature reviews (verify citations), manuscripts (verify claims), grants (verify budget/compliance) | Reference formatting, grammar/style checking, manuscript formatting, IRB forms | Deep reading atrophies; original idea generation degrades | *"Could I defend the intellectual contribution against 'AI could produce this'?"* |
| **Customer Service Representative** | Empathetic listening, complex diagnosis, de-escalation, exception judgment, relationship preservation | Response drafting (verify tone/accuracy), knowledge base articles, case routing, survey analysis | Password resets, order lookups, FAQ responses, contact updates, transcript formatting | Empathy atrophies; problem diagnosis weakens | *"If a customer was crying on the phone, would I have the emotional skill to handle it?"* |
| **Operations / General Manager** | Setting direction, building trust, difficult conversations, team development, ethical decisions, sensing org dynamics | Meeting agendas, status reports (verify reality), feedback drafting, operational models, data analysis | Scheduling, meeting transcription, template reporting, travel logistics, distribution lists | People judgment degrades; ethical intuition erodes | *"If my best performer had a personal crisis, would I have the relationship capital to help?"* |

---

## E.12 Build Your Own Integration Guide

For any role not covered above. Complete all six steps.

### Step 1: Task Inventory

List 20 tasks from the last month. Be specific — "ran regression on Q3 sales data" not "analyzed data."

| # | Task | Frequency | Cognitive Load | Enjoyment |
|---|------|-----------|----------------|-----------|
| 1 | | | Low/Med/High | 1-5 |
| 2 | | | | |

### Step 2: Classify Each Task

Apply the Delegation Decision Tree (Appendix A) to each task:

| Task | Core | Supervisory | Disposable | Rationale |
|------|------|-------------|------------|-----------|
| | [ ] | [ ] | [ ] | |

**Rules:** Delegating damages professional value → **Core**. Must verify output → **Supervisory**. Low-judgment, repetitive → **Disposable**.

### Step 3: Cognitive-Debt Risk Scan

| Task | What would I lose in 6 months if I fully delegated this? | Risk |
|------|----------------------------------------------------------|------|
| | | Low/Med/High/Critical |

### Step 4: Your Week 1 Quick Start

| Day | Action |
|-----|--------|
| **Mon** | Inventory and classify (build the Map) |
| **Tue** | Delegate one Supervisory task with full verification |
| **Wed** | Automate one Disposable task |
| **Thu** | Verify AI output against independent judgment |
| **Fri** | Reflect: What did I learn about my own value? |

### Step 5: Your Insight-Proof Checkpoint

Complete: *"If [high-stakes situation in my role], would I still have [human capacity], or have I delegated it away?"*

**Example:** *"If a parent asked why their child's IEP recommendation was made, could I explain the clinical reasoning, or did I sign off on AI-generated documentation?"* (School Psychologist)

### Step 6: Schedule Your First Review

- [ ] Calendar block: 30 minutes, one week from today
- [ ] Review: What worked? What felt risky? What will I change?
- [ ] Adjust: Move one task up or down the delegation ladder

---

## E.13 Cross-Role Comparison Matrix

### E.13.1 Core Task Comparison

| Role | Primary Core Task (Never Delegate) | Highest-Risk Delegation |
|------|-----------------------------------|------------------------|
| Software Developer | Architecture decisions | Letting AI design system architecture |
| Network Administrator | Security policy decisions | Auto-remediating alerts without diagnosis |
| Data Analyst | Defining the analytical question | Accepting AI causal claims from correlational data |
| Teacher / Trainer | Designing the learning arc | Outsourcing lesson sequencing to AI |
| Writer / Content Creator | Finding the angle and voice | Publishing AI drafts without voice editing |
| Designer (Graphic/UX) | Problem definition and creative direction | Choosing AI designs based on aesthetics over strategy |
| Legal Professional | Legal judgment and client counseling | Accepting AI citations without verification |
| Accountant / Financial | Professional judgment in estimates | Trusting AI-generated numbers without reconciliation |
| Healthcare Worker | Clinical judgment and patient communication | Accepting AI diagnoses without clinical overlay |
| Project Manager | Stakeholder management and risk judgment | Relying on AI schedules without critical path review |
| Marketing / Communications | Strategy and creative direction | Optimizing for engagement over brand |
| Sales / Business Development | Relationship building and needs discovery | Automating relationship-building with AI outreach |
| HR / Recruiter | Hiring judgment and employee relations | Delegating screening to biased AI tools |
| Researcher / Academic | Research question formulation | Using AI-generated citations without verification |
| Customer Service Representative | Empathetic listening and de-escalation | Sending AI responses without empathy review |
| Operations / General Manager | Setting direction and building trust | Automating relationship-building communication |

### E.13.2 Supervision Intensity by Role

| Supervision Level | Roles | Rationale |
|-------------------|-------|-----------|
| **Highest** (Verify every output) | Healthcare, Legal, Accounting, Network Administration | High consequence of error; regulated professions; safety-critical |
| **High** (Spot-check deeply, sample frequently) | Software Development, Teaching, Research, HR | Complex judgment; human impact; ethical dimensions |
| **Moderate** (Sample-based verification, exception review) | Data Analysis, Project Management, Marketing, Design, Sales | Significant judgment required but lower immediate risk |
| **Standard** (Periodic audit, drift monitoring) | Writing, Customer Service, Operations | High volume; lower individual risk; relationship-dependent |

### E.13.3 Cognitive-Debt Risk Heat Map

| Role | Pattern Recognition At Risk | Relationship Skills At Risk | Judgment/Reasoning At Risk |
|------|---------------------------|----------------------------|---------------------------|
| Software Developer | High | Low | High |
| Network Administrator | High | Low | High |
| Data Analyst | Medium | Low | High |
| Teacher / Trainer | Medium | High | Medium |
| Writer / Content Creator | Low | Low | High |
| Designer (Graphic/UX) | Medium | Low | High |
| Legal Professional | Medium | Medium | High |
| Accountant / Financial | High | Medium | High |
| Healthcare Worker | High | High | High |
| Project Manager | Medium | Medium | High |
| Marketing / Communications | Low | Medium | High |
| Sales / Business Development | Low | High | Medium |
| HR / Recruiter | Medium | High | High |
| Researcher / Academic | High | Low | High |
| Customer Service Representative | Medium | High | Medium |
| Operations / General Manager | Low | High | High |

### E.13.4 Universal "Never Delegate" Rules

| Rule | Rationale |
|------|-----------|
| Never delegate ethical decisions | Ethics require human values and accountability |
| Never delegate relationship-building | Trust requires presence and authenticity |
| Never delegate irreversible decisions | If you can't undo it, you must own it |
| Never delegate what you cannot verify | If you can't check it, you can't trust it |
| Never delegate your own formation | Long-term value requires practice |

### E.13.5 Common Skill-Migration Patterns

| From | To |
|------|-----|
| Execution | Strategy |
| Information retrieval | Judgment |
| Production | Curation |
| Individual work | Enabling others |
| Technical skill | Human skill |
| Answer-finding | Question-defining |

---

## E.14 Workshop Facilitation Guide

### E.14.1 90-Minute Workshop: "What's Core for Me?"

**Materials:** This appendix, sticky notes, markers.

| Time | Activity | Instructions |
|------|----------|--------------|
| 0:00–0:10 | Introduction | Present the Core/Supervisory/Disposable framework. |
| 0:10–0:30 | Personal task inventory | Each participant lists 20 tasks from the last month on sticky notes. |
| 0:30–0:50 | Classification | Sort stickies into Core / Supervisory / Disposable columns. |
| 0:50–1:05 | Risk identification | Flag any Core tasks being delegated. Rate verification quality (1-5). |
| 1:05–1:20 | Week 1 plan | Each participant writes a 5-day quick-start plan. |
| 1:20–1:30 | Commitment | Share one action with the group. Write it with a start date. |

### E.14.2 Team Exercise: Cross-Role Audit (60 minutes)

Groups of 4–6 with diverse roles.

1. Each person shares their highest-volume AI-delegated task (25 min).
2. Group classifies it: Core, Supervisory, or Disposable (10 min).
3. If Core is being delegated: commit to one week of manual execution (10 min).
4. Group identifies one Disposable task per person to automate (10 min).
5. Each person writes one insight-proof checkpoint (5 min).

### E.14.3 Monthly Check-In

| Question | This Month | Trend |
|----------|-----------|-------|
| What Core task did I protect? | | |
| What Supervisory task am I verifying? | | |
| What Disposable task did I automate? | | |
| What cognitive debt did I repay? | | |
| What skill am I migrating upward? | | |
| Next month's focus? | | |

---

**End of Appendix E**

*See also: [Appendix A (Delegation Decision Tree)](appendix-a-decision-tree.md), [Appendix B (Maturity Ladder)](appendix-b-maturity-ladder.md), [Appendix C (Cognitive Debt Repayment)](appendix-c-cognitive-debt.md), [Appendix D (Classroom Toolkit)](appendix-d-classroom-toolkit.md), and [Appendix F (Governance Starter Kit)](appendix-f-governance-starter-kit.md).*

!!! tip "Put this into practice" {: .book-practice }
    - **See 12 real workstation setups:** Chapter 9 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch9) documents concrete AI-native patterns across engineering, ops, and teaching.
    - **Map your own workflow:** [Delegation & Compute Router](../interactive/delegation-router.md) · [ProjectState v6](../workflows/projectstate.md).
