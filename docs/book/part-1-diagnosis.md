# Part I: What Is Happening

*The mirror, the delegate, the half-sleep, and the procedure.*

## Chapter 1 — The Mirror

*Part I — Diagnosis*

---

They sat three desks apart on the same Tuesday evening, in the same classroom, under the same fluorescent lights that hummed just slightly above the threshold of comfort. The same assignment on the board: explain subnetting, demonstrate it with a real example, show your work. Same due date. Same AI tool available to both of them — I had just finished demonstrating how to use ChatGPT as a study partner, not a replacement, and told them explicitly that AI-generated explanations were permitted as a starting point but that the understanding had to end up theirs.

I will call them L. and K. Both were adult learners. Both worked full-time. Both had survived the first month of the course, which meant they could convert decimal to binary without panicking and understood that a /24 mask meant something specific about how many hosts could live on a network. This is a composite — but every detail is from a real classroom, and anyone who has taught evening classes to tired adults will recognize both of them immediately.

L. opened ChatGPT and typed: *just write the essay for me about subnetting i need it for tomorrow.*

The tool obliged. Four paragraphs of fluent, technically plausible text about IP address classes, CIDR notation, the transition from IPv4 to IPv6. It was not wrong, exactly. It was not right either — it had that particular quality of AI-generated technical prose where every sentence is defensible in isolation but the whole thing adds up to nothing, because the person who requested it never specified what they actually needed to understand. L. read it once. He checked his phone. He copy-pasted the output into a document, added his name, and submitted it. Total time invested: eleven minutes. Understanding acquired: none. He would not have been able to explain why a /26 mask gives you 62 usable host addresses. He would not have been able to diagnose a misconfigured subnet if one appeared on his screen at work the next morning. The tool had written; he had not learned.

K. opened the same interface and typed her first prompt: *explain subnetting like I'm a network admin who has only worked with IPv6 and is confused about why IPv4 subnet masks exist.*

Then she read the answer. Then she asked a follow-up: *now explain the same concept using binary, showing the bitwise AND between an IP address and a subnet mask.* The tool produced a step-by-step walkthrough — `10.10.1.10 AND 255.255.255.0 = 10.10.1.0`, the ones and zeros lined up in rows she could trace with her finger. She copied the example into her notes and modified it: what if the mask was 255.255.255.192? She worked the AND operation by hand first, then asked the tool to verify her answer. She got it slightly wrong — she had forgotten that the subnet address itself and the broadcast address are not usable for hosts — and the correction prompted her third prompt: *why can't you assign the subnet address or broadcast address to a host? what would actually happen if you tried?*

Then she asked for three practice problems at increasing difficulty. She solved the first two by hand, asked the tool to check her reasoning, and got the third one wrong in a way that revealed a genuine gap in her understanding — she had been treating the host portion of the address space as inclusive when it should have been exclusive. She asked the tool to generate a Python script that would calculate valid host ranges given any IP and subnet mask. It produced something functional but inelegant — a nested loop that worked for /24 networks but would have choked on a /16. She modified it to use `ipaddress.IPv4Network`, added error handling for invalid masks, and rewrote the output to show not just the range but the network address, broadcast address, and number of usable hosts in a format she could actually read at 2 AM when something broke at work.

Here is what she annotated in her own comments, line by line:

```python
# The ipaddress module handles the bitwise logic I kept getting wrong by hand
# I verified this output against three manual calculations before I trusted it
# If the mask is invalid, this raises ValueError — I added the try/except
# after testing with a /31, which this script originally choked on
```

She ran the script against five different subnets. She broke it on purpose with a /31 to see where it failed. She fixed it. She could now explain not just what subnetting was but why the tool-generated version had been incomplete, what she had changed, and how the underlying module worked. The understanding was in her fingers, not just in the chat log.

Same tool. Same classroom. Same evening. L. got effortless mediocrity. K. got deeper understanding, corrected misconceptions, built a utility she could use at work, and produced a submission that showed her own thinking at every step.

What is the tool doing here? Nothing. It is a mirror.

---

The mirror does not care who looks into it. It reflects what is there. Laziness becomes effortless output — the tool makes it so easy to produce something that looks adequate that the lazy person never notices how hollow it is. Curiosity becomes deeper inquiry — the tool makes it so easy to ask the next question, to test your understanding, to find the edge of your own knowledge and push past it. The same ChatGPT that produces a hollow essay for a disengaged student also produces a breakthrough explanation for an engaged one. The difference was never in the machine.

AI does not only corrupt. More often, it reveals and amplifies what was already there. The student who used the calculator to avoid thinking in my mathematics class — I saw this last semester, a Tuesday morning session with the windows open and the sound of traffic from the street below drifting in — was not made lazy by the calculator. The calculator found the laziness that was already comfortable in him, the same laziness that made him guess at answers rather than estimate them, that made him skip the reasoning steps in his head because he had never been shown that reasoning was the whole point. When I asked him to estimate whether 47 times 62 was closer to 2,800 or 3,000, he reached for the calculator. When I asked him why he needed it — what information the device had that he did not — he looked at me with the particular blankness of someone who has never been asked that question before. The calculator had not created his dependence. It had revealed it.

The student sitting next to him, with the same calculator, a Casio fx-82 that had seen better days, used it to test conjectures about number patterns she would never have had the patience to compute by hand. She was trying to figure out whether the product of two consecutive integers always falls between the squares of those integers. She tested 5 and 6, then 11 and 12, then 47 and 48 — the calculator gave her the raw material, but the conjecture was hers, the test was hers, the insight when she realized why it had to be true — because the product is always one less than the square of the midpoint — that was hers. Same calculator. Different result. The difference was never in the machine.

I have seen this pattern with the internet, with Stack Overflow, with YouTube tutorials, with every tool that people predicted would destroy learning. The internet that lets one student copy a Wikipedia article without reading it also lets another student fall down a rabbit hole of primary sources she would never have discovered in a library. Stack Overflow that lets one programmer paste code without understanding it also lets another programmer compare three different solutions, trace the reasoning behind each, and emerge with a deeper grasp of the problem than any single answer provided. The tool is not the variable. The human-tool relationship is the variable.

This is the foundational diagnostic principle, and everything that follows in this book depends on understanding it clearly. The problem is not the tool. The problem is the absence of a framework for knowing what you bring to the tool.

---

I want to be careful here, because I have read too many accounts of AI in education that treat the L.'s of the world as the norm — as evidence that the generation is lost, that critical thinking has died, that we are raising a cohort of cognitive dependents who cannot form a sentence without a language model holding their hand. That is not what I see. In my own classrooms, across roughly eighty students I have taught since AI tools became widely available, only a few showed the hollow-output pattern that people fear. Three or four out of eighty. The rest — the vast majority — were closer to K. than to L. They were curious, hardworking, uncertain about how to begin but eager to learn when shown a path. Most of my students are not lazy. Most of my students do not submit AI-generated work they cannot explain. Most of my students want to understand what they are doing, and they become more capable with AI when I teach them how to use it as K. did — as a sparring partner, a tutor, a verifier, a tool that demands more engagement rather than less.

I say this as situated observation, not as population evidence. Eighty students in Belgium, in classrooms where the coffee machine in the hallway makes a sound like a tired sigh, where the windows fog up in winter from the body heat of adults who have already worked a full day, where the server racks in the next room hum their constant low note like breathing. I am one junior IT trainer who pays perhaps too close attention to these things. This is not a research study. It does not prove that the world is fine. But it matters that the picture of mass recklessness does not match what I see.

What I see far more often is hesitation. The network administrator in the front row, forty-two years old, fifteen years of experience, who raises his hand three weeks into the course and asks, quietly, whether using ChatGPT to draft his incident reports is "allowed" — as if he needs permission from someone. The fourteen-year-old in my Python class who shows me a script she generated with AI and asks, with a guilt she cannot name, whether she "cheated" by using it. She had modified six lines herself. She could explain what every function did. The script worked. She had done more work than many of her peers who coded everything by hand without understanding it. But no one had told her that modification and explanation could be the whole point. She thought the goal was to avoid the tool, and since she had used it, she had failed before she even started.

People who experiment in private because no one has given them permission to experiment in public. People who produce hollow output not because they are fundamentally lazy but because no one taught them that the tool could be used any other way. The problem is not the user. The problem is the absence of a framework for knowing what you bring to the tool.

---

The research on AI-assisted learning confirms this variable-outcome picture, and the nuance is important. A 2024 experimental study of sixty undergraduate students found that those using ChatGPT showed significantly higher cognitive engagement than a control group using conventional study methods — but also significantly higher procrastination. The control group, unexpectedly, demonstrated superior academic performance gains.[^7] The tool engaged the students, but it engaged some of them in the wrong thing: the production of output rather than the acquisition of understanding. The mirror reflected their confusion about what the task actually was.

A 2026 causal analysis of AI-supported tutoring using EdNet log data — over 52,000 learners — found that AI exposure increased metacognitive monitoring behaviors, time on task, activity intensity, and persistence after errors.[^8] Near-transfer gains were stronger than far-transfer gains, and the researchers noted a tension: AI support reduced friction and sustained engagement, but "more rapid progress and greater engagement may be traded off against lower abstraction when learners shift the focus of effort from producing understanding to accepting outputs."[^8] The mirror again. The same tutoring system that strengthened metacognitive regulation in engaged learners also enabled disengaged learners to accept outputs they had not fully processed.

This duality appears across the literature. A 2024 quasi-experimental study of 310 undergraduates found that AI-integrated instruction produced large effect-size improvements in metacognitive strategies and motivation compared to conventional instruction.[^9] But the same body of research warns that generative AI can diminish authentic engagement when the novelty wears off, when students focus on gaming the system rather than genuine learning, or when overreliance on AI reduces meaningful cognitive effort.[^10] Another 2026 study found that AI-assisted writing support improved intrinsic motivation and self-efficacy for students across all achievement levels — but the effect was substantially stronger for low-achieving students, suggesting that AI can function as an equalizer when it is used to bridge gaps rather than bypass effort.[^11]

The outcomes are not uniform because the inputs are not uniform. The mirror reflects what the user brings.

What should we make of this? Not that AI is neutral and therefore harmless — the book does not assume that. The risks are real: cognitive debt accumulates silently, skill decay happens underneath the fluent output, complacency grows like mold in the dark. But the risk is not equally distributed. It concentrates where engagement is already thin, where the Map is already undeveloped, where the person brings a deadline instead of a question. The mirror does not create the thinness. It reveals where the thinness already was.

---

What the human factors literature calls "automation complacency" helps explain why this matters so much. Raja Parasuraman and Victor Riley, writing in 1997, described how operators of highly reliable automated systems reduce their monitoring behavior over time — they trust the automation to handle the task and redirect their attention elsewhere.[^12] In aviation, this has led to pilots failing to detect system failures because they had stopped actively monitoring the instruments the autopilot was supposed to be managing.[^12] The automation was not malfunctioning. The pilot's relationship to the automation was malfunctioning. More recent research extends this directly to AI: a 2026 paper titled "When Humans Stop Thinking" reports across six experiments with over 1,300 participants that the primary driver of AI complacency is not overconfidence in AI and not a lack of technical skill — it is the absence of accountability for monitoring.[^13] When people know no one will check their work, they stop checking it themselves. The machine's fluent presentation creates a false sense of security, and the human slips out of the loop without noticing the departure.

This is what the mirror reveals. The student who submits AI output without reading it carefully is not demonstrating a new moral failure invented by ChatGPT. They are demonstrating a very old pattern — the pattern of the operator who trusts the automation more than they trust their own judgment, who gradually outsources not just the task but the monitoring of the task, who becomes smaller rather than migrating upward. The research on skill decay warns that consistent engagement with AI assistants designed to take over cognitive processes means fewer opportunities to keep skills honed — and that users may not recognize this degradation because the AI's fluent output masks the erosion happening underneath.[^14]

But here is the critical qualifier: automation complacency is not inevitable. Parasuraman and Riley's own work showed that complacency varies with system reliability, workload, and — crucially — individual differences. Some operators maintained vigilant monitoring even under highly reliable automation.[^12] The mirror does not make everyone complacent. It reveals who was already prone to complacency and who was not. The same tool that hollows out one person's judgment sharpens another's.

---

So the question becomes: what determines which reflection the mirror shows? If the same AI can produce either effortless mediocrity or deeper inquiry, what separates the L.'s from the K.'s?

Engagement is part of it — but engagement is too vague to be useful. K. was not simply "more engaged." She had a specific skill that L. lacked: she knew what she was trying to get from the tool. She could formulate precise prompts because she knew where her own understanding was thin. She could evaluate the output because she had some prior knowledge to evaluate it against. She could ask follow-up questions because she was not just trying to finish the assignment; she was trying to build a mental model that would survive beyond the assignment. In other words, she brought a Map to the tool. L. brought only a deadline.

Most people have no language for this distinction. They have no framework for conscious delegation — for asking, before they open the chat window, "What am I bringing to this tool? What do I want from it? How will I know if the output is good? What would it mean for the understanding to actually become mine?" They have never been taught that these are questions you can ask. They have been taught that using AI is either cheating or not cheating, either lazy or efficient, either the future or the downfall. None of those binary frames capture what actually happens when a human sits down with a language model.

What most people bring to the tool is uncertainty. They are suspended between fascination and fear, between the sense that this thing could help them enormously and the sense that they do not know how to use it without somehow becoming less than they were. They are not reckless. They are not lazy. They are uncertain about how to begin, and in the absence of guidance they default to whatever pattern they already had — the efficient completion pattern, the perfectionist avoidance pattern, the curious exploration pattern, the procrastination-then-panic pattern. The mirror reflects the pattern. It always reflects the pattern.

---

The practical takeaway, then, is not a rule about AI. It is a question:

**Before using AI, ask: What am I bringing to this tool?**

Not as a moral inventory. Not as a test of worthiness. As a diagnostic. If you are bringing only a deadline and a vague hope that the tool will solve something you have not defined, the mirror will show you exactly that — a deadline met, a problem nominally solved, nothing actually understood. If you are bringing a specific gap in your knowledge, a willingness to verify, a commitment to making the output yours through testing and modification and explanation, the mirror will show you that too — deeper understanding, corrected misconceptions, a capability that belongs to you even though the tool helped build it.

Same tool. Different result. The difference was never in the machine.

I have learned to ask myself this question before I delegate anything to AI. Sometimes the answer embarrasses me. I am tired, I want the task done, I do not want to think about it right now. When I use the tool from that place, I get exactly what I deserve: output that looks adequate and is not quite mine, a config that works but that I could not debug, a paragraph that flows but does not quite say what I meant. Other times I bring something better: a specific question, a clear sense of what good looks like, the energy to verify and modify and own the result. When I use the tool from that place, I become more capable than I would have been alone. The mirror does not judge what it brings. But the reflection is always true.

This is why the two-narrative tension I described in the Introduction is not a contradiction. Most people are hesitant, not reckless — but the civilizational stakes are real. The hesitant person who learns to ask "What am I bringing?" becomes someone who can use AI intensely without losing themselves. The hesitant person who never learns this question becomes someone who either avoids the tool entirely — surrendering the benefits — or uses it unconsciously — surrendering the judgment. The problem is not recklessness. It is the absence of a framework for knowing what you bring.

Here is what the question looks like in practice. Before I open ChatGPT to help me prepare a lesson on VLAN trunking, I ask myself: Do I understand trunking well enough to know whether the AI's explanation is accurate? Can I identify the edge cases the AI will probably miss? Do I have the energy to verify and modify, or am I just trying to get this done before bed? If the answer to the first two questions is no, my task is not to use the tool — it is to study the topic first, by hand, until I have enough of a Map to delegate selectively. If the answer to the third question is that I am exhausted, I use the tool anyway sometimes — I am human, I am tired, the lesson is tomorrow — but I know what I am doing. I know the mirror will reflect my fatigue back at me. I know I need to verify harder later, when I have the energy, because the output I accept when I am tired is never quite mine.

This is not perfectionism. It is diagnosis. The mirror does not demand that you always bring your best self. It only demands that you know what self you brought.

---

I want to return to the classroom for a moment, because the classroom is where abstraction dies or lives. Last month I gave both my student groups the same prompt: use ChatGPT to help you understand how DNS resolution works, then explain it to me as if I were a junior admin who has never seen a zone file. Most of the submissions were solid — not because the students are geniuses, but because the assignment was designed so that AI could help but could not complete the learning. One student came back with a hand-drawn flowchart showing the recursive query path from stub resolver to root server to TLD server to authoritative server, with annotations about TTL values and caching behavior that ChatGPT had not mentioned — she had gone to a second source, compared it to the AI's explanation, and integrated both. Another student submitted something that was clearly copy-pasted, fluent, empty. I asked him to trace a single query for `example.com` step by step, and he could not get past the first hop. This is the warning, not the weather. Most of my students do not do this. Most of my students reach.

The mirror does not judge what it reflects. But the reflection is always true. The question is whether we are willing to look at it.

If the mirror reveals what we bring, then the next question is: what are we actually delegating, and how?

!!! tip "Put this into practice" {: .book-practice }
    - **Short steering over prompt bloat:** See [Field Prompting Techniques (13 Mined Moves)](../prompts/field-prompting-techniques.md).
    - **Formal engineering framing:** Chapters 1–2 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch1).

---

**References**

[^7]: Amin, S. (2024). "The Impact of ChatGPT on Student Learning Outcomes: A Comparative Study of Cognitive Engagement, Procrastination, and Academic Performance." SSRN. https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4914743 — Experimental study (n=60) finding that ChatGPT increased cognitive engagement but also procrastination, with the control group showing superior academic performance gains.

[^8]: Frontiers in Psychology (2026). "The causal effects of artificial intelligence use on metacognition, engagement, and knowledge transfer in educational contexts." https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1811065/full — Causal analysis of EdNet log data (n=52,418 learners) finding AI tutoring increased metacognitive monitoring and engagement, with stronger near-transfer than far-transfer gains.

[^9]: PMC (2024). "Evaluating AI-Powered Applications for Enhancing Metacognitive and Social Learning Strategies and Self-Determined Motivation." https://pmc.ncbi.nlm.nih.gov/articles/PMC12508024/ — Quasi-experimental study (n=310) finding AI-integrated instruction produced large effect-size improvements in metacognitive strategies (η² = 0.39) and motivation (η² = 0.31).

[^10]: Euneos (2025). "What is the impact of AI on student motivation and engagement?" https://www.euneoscourses.eu/what-is-the-impact-of-ai-on-student-motivation-and-engagement/ — Review of AI's mixed effects on engagement, noting that AI can diminish authentic engagement when novelty wears off or overreliance replaces cognitive effort.

[^11]: Frontiers in Psychology (2026). "Generative AI an academic equalizer? The differential impact of AI-assisted learning on self-efficacy and intrinsic motivation among university students." https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1779741/full — Study finding AI-assisted writing support improved intrinsic motivation more strongly for low-achieving students, suggesting equalizing potential.

[^12]: Parasuraman, R., & Riley, V. (1997). "Humans and automation: Use, misuse, disuse, abuse." *Human Factors*, 39(2), 230-253. Foundational human factors review describing automation complacency, monitoring reduction, and individual differences in operator vigilance.

[^13]: Le, T., & Kunz, W. (2026). "When Humans Stop Thinking: The Silent Threat of AI Complacency." Six experiments with over 1,300 participants finding the primary driver of AI complacency is absence of accountability for monitoring, not overconfidence in AI or lack of technical skill.

[^14]: McKinley, R. A., et al. (2024). "Does using artificial intelligence assistance accelerate skill decay and hinder skill development without performers' awareness?" *Cognitive Research: Principles and Implications*. Theoretical perspective on how AI assistants may accelerate skill decay by reducing opportunities for cognitive practice, with users unaware of the degradation.

## Chapter 2 — The Delegate

---

The hand no longer grips the spear.

Imagine it. A hand, thousands of years ago, wrapped around a shaft of wood and sharpened stone. The grip is tight. The arm knows the weight, the balance, the exact torque required to bring down the animal that will feed the group. The hand that grips the spear carries the full burden: the strength, the timing, the judgment of distance and wind, the knowledge of where to strike. There is no division of labor between body and tool. The spear is an extension, but the work is entirely human.

Then the hand lets go. Not all at once — never all at once — but gradually, across generations. The spear becomes the arrow, launched from a distance. The arrow becomes the trap, set and left. The trap becomes the net. At each step, the body does less of the work that used to define it. The arm that threw now guides. The eye that aimed now plans. The memory that tracked the animal's habits now records, in pigment and story, where the good hunting grounds lie. The burden moves upward, from muscle to mind.

This is the oldest story. And it is still happening.

---

It is 2:17 AM. I will call her B. She is a network administrator for a midsize logistics firm outside Antwerp, and she is staring at a terminal screen that she no longer fully understands.

The OSPF neighbor adjacency is down. This should not be complicated. She has fixed OSPF issues a hundred times — the mismatched area IDs, the wrong hello intervals, the subnet masks that got flipped during a late-night change window. But this time is different. This config was generated by an AI assistant three days ago, fed a prompt she no longer remembers precisely, copy-pasted into production after a quick scan that seemed sufficient at the time. It worked. The routing tables converged. The network hummed. She moved on to the next ticket, grateful for the speed, the efficiency, the extra twenty minutes she got to spend on something else.

Now it is broken, and she cannot see why.

The redistribution metrics are wrong — she can see *that* much. The E2 routes are flooding where they should not be, the metric type overriding the path cost in a way she did not anticipate and cannot trace back to its origin. She stares at the `router ospf` block, at the `redistribute` statements with their attached metric values, and she realizes with a cold feeling in her stomach that she delegated not just the typing but the *understanding*. She accepted a configuration that worked without knowing why it worked. The tool took the burden of production, and she failed to migrate upward into the burden of comprehension.

She thinks about the BGP session they are supposed to bring online next week. The peering agreement is already signed. The prefix lists are drafted — also AI-assisted, also only partially reviewed. She was going to paste those configs in too, confident that they would work because the last ones had worked, at least until they didn't. Now she is not confident about anything. The screen blurs slightly. She has been awake since six yesterday morning. The coffee from the machine downstairs went cold hours ago.

The ticket system pings. Another alert. The helpdesk in the next shift is waking up to missed SLA notifications. B. opens the config file and begins comparing it line by line against the documentation she should have written but did not, searching for the parameter that shifted, knowing that even if she finds it, she will not know *why* the AI chose it in the first place.

This is not a story about a bad tool. It is not a story about a careless person. B. is careful — one of the careful ones, the kind who double-checks VLAN assignments and keeps a notebook of every change window. She is also overworked, under pressure, and human. The AI-generated config was faster than she could have produced it manually. It was probably better than what she would have written at 11 PM on a Tuesday. But she handed over the burden of understanding along with the burden of production, and now, at 2:17 AM, with the network segmented and the helpdesk escalating, she is paying the price.

The hand no longer grips the spear. The memory no longer carries every name. The mind no longer performs every calculation. But the person must migrate upward when the burden moves.

What we outsource matters less than what we become in the space it leaves behind.

---

It is not a metaphor. It is a description of what has happened to the human species since the first struck flint, and it is happening again, faster now, with consequences that are both familiar and unprecedented.

Consider the chain. Not as theory — as history you already inhabit.

Fire externalized digestion. Cooking moved some of the body's work outside the body, broke down fibers and killed parasites so the gut did not have to labor as hard. The human who cooked did not become a weaker eater. She became a planner, a gatherer, a social animal who sat around the flame and told stories while the food transformed. The burden of digestion moved, and the human became something more complex in the space it left.

Writing externalized memory. Names, laws, debts, grudges, recipes, regrets — preserved in clay, then ink, then pixels. The memory no longer carried every name. But the human did not become a creature without memory. She became the interpreter, the critic, the one who judges which texts matter and which are noise, who disputes a written contract, who corrects a flawed record. The burden of pure retention moved, and the human became the evaluator of what deserves to be retained.

Calculators externalized arithmetic. Speed, accuracy, scale — the mechanical reproduction of what human minds could do but more slowly. The human who used a calculator did not become someone who cannot add. Some did — the cashier who cannot make change when the register fails, the student who cannot estimate an order of magnitude and does not recognize this as a loss. But others became something else: the modeler, the problem-formulator, the one who frames the question because the answer has become cheap. The calculator did not destroy mathematics. It revealed that mathematics was never really about arithmetic.

Factories externalized muscle — the repetitive lifting, the constant force that human bodies could provide but not sustain. The worker on the assembly line did not become weaker. She became the operator, the maintainer, the one who oversaw the system, who watched for the jam and knew how to clear it. Some did become weaker — the deskilled laborer who repeated one motion until the machine made that motion obsolete and found he had nothing else to offer. But others became more.

Computers externalized formal procedure — the if-then, the loop, the data processing that human clerks once performed with paper and patience. The programmer did not become someone who cannot think logically. She became the designer, the architect, the one who specifies what the machine should do rather than executing each step herself. At each step, the hand released its grip. At each step, some humans migrated upward and others did not.

This is broadly accepted historical narrative, not controversial claim. The archaeological record shows the chain. The anthropological literature confirms the pattern. What matters for our purposes is not whether the chain is real — it is — but what happens to the individual human at each link.

Because not everyone migrates. And migration is not automatic.

---

Nicholas Carr, in his 2014 book *The Glass Cage*, documented what happens when automation takes a task and the human fails to grow into the space it leaves. He examined pilots whose manual flying skills eroded as autopilot systems grew more reliable, who found themselves overwhelmed in the rare moments when the automation failed and the burden snapped back to them without warning. He quoted a Federal Aviation Administration memo warning that increasing automation was leading to "an erosion of skills, a dulling of perceptions, and a slowing of reactions" among commercial pilots.[^15] The memo was not anti-technology. It was pro-human-readiness. It recognized that the glass cockpit — the highly automated flight deck — could become a glass cage if the pilot inside it lost the capacity to fly.

The research in human factors psychology supports this concern. In a widely cited 2010 review, Parasuraman and Manzey found that automation complacency — the tendency to trust automated systems too much and fail to monitor their outputs — leads to measurably reduced error detection and degraded manual skills.[^20] The more reliable the automation, the less the human practices the underlying skill, and the less prepared they are when the rare failure occurs. The automation paradox, first articulated by Lisanne Bainbridge in her seminal 1983 paper "Ironies of Automation," is stark: the more advanced the automatic control system, the more crucial the contribution of the human operator becomes during rare failure events — and simultaneously, the less practiced the operator is at making that contribution.[^17]

The crash of Air France Flight 447 in 2009 is the cautionary tale that human factors instructors still use. The Airbus A330's pitot tubes iced over. The autopilot disengaged. Three pilots who had flown thousands of hours in highly automated cockpits suddenly had to manually control an airliner at high altitude in turbulence. Their reactions — confused, contradictory, ultimately fatal — were not caused by the ice. They were caused by the gap between the skill the situation demanded and the skill that years of automation had allowed to atrophy.[^18]

This is the dark side of the arc. And it is not limited to aviation.

I see it in my own classroom. I will call him J. — one student among roughly eighty I have taught, not representative but instructive. J. used ChatGPT to generate a Python script for parsing network logs, submitted it as his own work, and when I asked him to explain what the `re.compile` pattern was doing, he could not. Not would not — could not. He had delegated the production and the comprehension together. The script worked, but the understanding did not live in him. It lived in the tool, and he had borrowed it without knowing he was borrowing.

J. is the exception. But exceptions teach. And the lesson of J. is the lesson of B. at 2:17 AM: when you delegate the burden without migrating upward, you do not become free. You become fragile.

---

This is where we need a distinction. Two kinds of delegation. One conscious, one unconscious. The difference between them is the difference between growth and erosion.

Conscious delegation is knowing what you hand over, why you hand it over, what good looks like on the other side, and how to verify it. The carpenter who uses a power saw still knows how to cut by hand. The doctor who relies on imaging still knows how to palpate. The network administrator who uses AI to generate a config still traces the logic, still knows what each parameter does, still maintains the internal map of the network that lets her say: this output is sound, or this output is wrong, or this output works but I do not understand why and therefore I cannot accept it yet.

Unconscious delegation is none of these things. It is handing over the task because the tool makes it easy, accepting the output because it looks right, and moving on before the understanding catches up. It is the cashier who cannot make change when the register fails. The driver who cannot read a map when the GPS loses signal. The administrator who pastes a config at 2:17 AM and cannot debug it when it breaks. Unconscious delegation does not feel like a choice. It feels like productivity.

I know this because I have done it. I delegate more to AI than most people I know. I have generated lesson plans at eleven on a Sunday when my imagination had gone flat. I have vibe-coded — felt my way toward a solution by describing what I wanted in plain language and letting the AI build it. The difference is I verify. I read what it produces. I trace the logic. I break it on purpose to see where it bends. But I am not immune to the seduction. There have been nights — teaching days that ended at ten, preparation for the next morning still unfinished, the cursor blinking in an empty document — when I was tired, when the output looked correct, when I accepted it without the verification step I would have demanded of a student. And every time, without exception, I paid for it later. The bug I did not catch until a student found it. The explanation that sounded right but missed the point I was actually trying to make. The PowerShell script that worked on my machine and failed on theirs because I had not traced the dependency chain. The price of unconscious delegation is always paid. The only question is when.

Conscious delegation is not about never making mistakes. It is about having the habits that catch the mistakes. It is about maintaining the thread of understanding even when the tool carries the thread of execution.

---

When we delegate or augment a human function, does the human become smaller — or does the human migrate upward?

This is the question the arc keeps asking. It is not a question about technology. It is a question about the person who uses it. And the answer is not predetermined. The answer is built, choice by choice, verification by verification, habit by habit.

I want to be honest about the unevenness of this. The red-team check demands it. Migration is effortful, partial, and unequal. Not everyone has the same resources to migrate. The single parent working two jobs does not have the same bandwidth to verify AI output as the knowledge worker with a private office and a supportive employer. The student in an underfunded school does not have the same access to someone who can teach her what conscious delegation looks like. The administrator in a company that measures productivity by ticket closure rate does not have the organizational permission to slow down and understand the config before pasting it. To pretend that migration is simply a matter of individual virtue is to ignore the structural realities that make some people more vulnerable to unconscious delegation than others.

This is not whiggish history. Technological development is not inevitable progress, and I do not mean to suggest that each step on the chain was a step upward for everyone. Fire burned settlements. Writing enabled empires of control. Factories created industrial misery on a scale previously unimaginable. The calculator-dependent student who cannot estimate is not a footnote — she is a warning. The arc is not a guarantee. It is a possibility, and possibilities require work to realize.

But the possibility is real. I will call her C. — one of my students, a retraining professional in her mid-thirties who came to my evening class exhausted from a full day of work. She struggled with subnetting for three weeks, the binary logic slipping away from her every time she thought she had it. Then something shifted. She started using a subnet calculator to check her work instead of spending all her mental energy on the arithmetic — and with that burden lifted, she began to see the *structure*, the elegant logic of network division, why a /24 is different from a /26 and what that means for how many hosts can live where. She explained it back to me one Tuesday evening, the fluorescent lights humming overhead, in words that were awkward and perfect because they were hers. The calculator did not destroy her mathematical capacity. It revealed that her difficulty had never been with understanding — it had been with the arithmetic consuming all her attention.

I see it too with administrators who used to spend hours on repetitive OSPF configurations and now, freed from them, have become the architects of network security policy, the ones who think about the whole system instead of just the next subnet. These migrations happen. I have seen them. They are not universal, but they are not rare either.

Some skills should die. But they should die into higher skills, not into helplessness.

The calculator-dependent student who cannot estimate an order of magnitude and does not recognize that this is a loss — her skill did not die into higher skill. It died into helplessness. The GPS-dependent driver who cannot read a map and does not realize that spatial reasoning was worth preserving — his skill died into helplessness. The AI-dependent professional who produces faster than they understand, who generates a routing configuration that works but could not debug it if one parameter shifted — their skill is dying into helplessness right now, and they may not know it until 2:17 AM, when the alert fires and the tool is not there to help.

But the opposite is also possible. The skill can die into judgment. The burden can move, and the person can grow.

---

This brings us to a concept I will develop fully in the next chapter, but that lives at the edge of everything we have discussed. I call it **cognitive debt**.

Cognitive debt is the gap between what you can produce and what you actually understand. It accrues silently: a config that works but you could not rebuild, an argument you cannot defend, a skill you used to have that now belongs to the tool. It is not created every time you use AI. It is created when output outruns comprehension with no repayment plan. Most of my students avoid it — when I teach them to trace the logic, to explain in their own words, to break the output and rebuild it. But the debt exists as a risk, always, hovering at the edge of every delegation decision.

B. at 2:17 AM is carrying cognitive debt. The config she accepted three days ago was a loan, and the interest is the panic she feels now, staring at redistribution metrics she does not understand. The debt always comes due. The only question is whether you pay it deliberately — through verification, through practice, through the slow work of understanding — or whether it collects itself at the worst possible moment, in the form of a broken network and a ticket that will not stop pinging.

---

I want to close this chapter with something practical. A small exercise you can do right now, wherever you are, whatever your relationship with AI.

List three tools you use daily. They do not need to be AI tools. A calculator counts. A GPS counts. Spell-check counts. Auto-save counts. The smartphone in your pocket that remembers phone numbers so you do not have to — that counts.

For each tool, ask one question: **When this tool took a burden from me, did I grow into the space it created — or did I just stop doing the work?**

Be honest. There is no score. This is not a test. It is a diagnostic.

If you use a calculator, can you still estimate an order of magnitude? Can you look at `47 × 83` and know, before pressing the button, that the answer is somewhere around four thousand? If not, a skill has died into helplessness. If yes — if you use the calculator for speed while preserving the judgment — then a skill has died into higher skill.

If you use AI to generate code or configs or text, can you explain what it produced? Can you trace the logic line by line? Can you identify what it assumed, what it got wrong, what it simplified past the point of usefulness? Can you defend it if challenged? Can you fix it when it breaks? If not, you are accumulating cognitive debt. If yes — if you verify, if you maintain the map, if you use the tool as a starting point and understanding as the destination — then you are migrating upward.

This is the work. Not grand. Not cosmic. Just the daily practice of knowing what you have handed over, and making sure that what remains in your hands is the part that matters.

---

The danger is never that the hand stops gripping. The danger is that the person fails to become something more when the burden moves — the planner, the critic, the modeler, the architect of intent, the one who judges output without producing it.

The mirror shows us our posture — what the tool amplifies in us, curiosity or carelessness. But what about the deeper problem — the slow, invisible erosion that happens even when we think we are using the tool well? The config that works. The script that runs. The answer that sounds right. The debt that accrues while we sleep.

That is the half-sleep. And that is where we go next.

!!! tip "Put this into practice" {: .book-practice }
    - **Map your current stage:** Complete the interactive [Appendix B — Delegation Maturity Ladder](appendix-b-maturity-ladder.md).
    - **Route a real task:** Try the live [Delegation & Compute Router](../interactive/delegation-router.md).

---

### Sources

[^15]: Nicholas Carr, *The Glass Cage: Automation and Us* (New York: W. W. Norton & Company, 2014). Carr documents the FAA memo and broader patterns of skill erosion under automation across aviation, medicine, and skilled trades.

[^17]: Lisanne Bainbridge, "Ironies of Automation," *Automatica* 19, no. 6 (1983): 775–779. The foundational paper articulating the automation paradox: the more reliable the automation, the less prepared the human operator becomes for rare but critical failures.

[^18]: Bureau d'Enquêtes et d'Analyses (BEA), *Final Report on the Accident on 1st June 2009 to the Airbus A330-203 Operated by Air France Flight AF 447* (Paris: BEA, 2012). The official investigation documented the pilots' loss of manual flying proficiency and situational awareness under automation failure.

## Chapter 3 — The Half-Sleep

I will call her B. She is a network administrator in her early thirties, the kind of professional who takes notes during meetings and actually reads the release notes before upgrading firmware. She is not lazy. She is not careless. She is competent in the way that comes from years of building things by hand — from knowing the difference between a /24 and a /26 not just as numbers but as territories, as boundaries that determine how many hosts can live on a network and what happens when you cross them. She is the kind of person who scares you most when she fails, because if she can fall into this trap, anyone can.

Three months ago, B.'s organization needed to restructure their internal routing. They were splitting a single /16 subnet into smaller /24 blocks across three floors, adding OSPF neighbor adjacencies between two new distribution switches, and redistributing static routes into the routing table with a carefully tuned metric — the E2 metric of 200, if you know the details, the kind of value that tells the router how much to trust one path over another. The authentication was supposed to be MD5, consistent across all neighbors. The hello-interval was supposed to be 10 seconds, dead-interval 40. It was not a trivial configuration. There were area boundaries to consider, the backbone Area 0 to maintain, hello and dead timers to align across every interface, authentication keys to match character for character. Under pressure from a Friday deadline, with her manager asking for status updates every two hours, B. used an AI tool to generate the full configuration.

She reviewed it, or thought she did. The syntax was clean. The neighbor statements looked right. The redistribution metric matched what she had planned. The area assignments seemed correct. She pasted it into the terminal, committed the changes, ran a quick `show ip ospf neighbor` and watched the adjacencies form — FULL/DR, FULL/BDR, the status codes every network admin wants to see. She moved on to other projects, secure in the knowledge that the routing was solid. She had, after all, reviewed the output.

For six weeks, it worked. The network hummed. Packets flowed. Failovers happened correctly during the scheduled maintenance windows. B. moved on to other projects, secure in the knowledge that the routing was solid. She had, after all, reviewed the output.

Then, at 12:47 AM on a Tuesday, the primary uplink failed. The automatic failover should have rerouted traffic through the secondary path within seconds. Instead, the OSPF neighbor adjacency on the backup link — the one she had not built by hand, the one whose authentication key she had not chosen, the one whose hello-interval setting she had not traced to its consequence — failed to establish. The secondary path stayed down. The network partition was total. Forty minutes of uptime gone before she could even identify the root cause. And when she finally pulled up the running configuration and stared at the neighbor statements, she realized something cold: she did not understand why the original config had worked in the first place. She could not see the pattern. She could not trace the logic. The authentication key mismatch was obvious once you knew to look for it — a Type 1 simple password authentication on one interface, Type 2 MD5 on the other, a discrepancy the AI had silently introduced without flagging the incompatibility — but B. had never really known what she was looking at. She had known enough to recognize it as plausible. Not enough to recognize it as right.

She told me later, in a training session I ran for her team: "I produced faster than I understood. And now the debt was being called in at the worst possible moment."

This is a composite — but every technical detail is from a real incident I have heard described, or debugged, or lived through myself. The OSPF Type 1 versus Type 2 authentication mismatch, the redistribution metric, the failover that should have worked and didn't. These are real failure modes. And B. is not the exception in the way you might think. She is not the lazy administrator, the corner-cutter, the person who never cared about craft. She is the pattern that should worry anyone who manages people: the competent professional, under pressure, producing faster than she understood, not because she is lazy, but because the tool made production feel so effortless that understanding felt optional.

Most of my students avoid this. They verify, they explain, they teach each other. They trace their configs line by line even when the tool generated them. But the ones who don't — the three or four out of eighty — show a pattern that should worry anyone who manages people. The debt accrues silently. You don't feel it until the system breaks at 2 AM and you can't reconstruct what you delegated.

---

### What Cognitive Debt Actually Is

Cognitive debt is the gap between what you can produce and what you actually understand. It accrues silently, the way arterial plaque accrues — present long before the heart attack, invisible until it isn't. A configuration that works but you couldn't rebuild. An argument that flows but you can't defend. A skill you used to have that now belongs to the tool.

The debt is not created every time you use AI. This distinction matters enormously, and I want to be precise about it. Using AI to draft an email you could have written yourself incurs no debt — you still know how to write emails. Using AI to generate a Python script that you then trace line by line, test against edge cases, and refactor for readability incurs no debt — you understand the script because you did the work of understanding. The debt is created only when output outruns comprehension with no repayment plan. When you produce something you could not have built yourself, and you stop there. When the tool's competence masks your own incomprehension. When you mistake having generated the right answer for having understood why it is right.

Think of it as a loan you did not know you were taking. Every time you accept output without building the internal model that produced it, you borrow against your future competence. The interest compounds. The repayment is always more expensive than the original loan — because repayment happens under pressure, in the dark, while the system is down and the client is waiting and the clock is ticking. The config that took an AI thirty seconds to generate takes you three hours to debug when you don't understand it. The argument that flowed so elegantly when the AI drafted it falls apart in the meeting when someone asks a question the AI did not anticipate.

Producing faster than understanding is not a problem — until it is.

The debt is not the tool's fault. The debt is the gap between what you can make and what you can explain. AI did not create this gap. Humans have been accruing cognitive debt since the first apprentice watched the master do the work without understanding why. The calculator-dependent student who cannot estimate an order of magnitude. The GPS-dependent driver who cannot read a map. The programmer who copies code from Stack Overflow without tracing the logic. The gap between production and understanding is ancient. What AI changes is the velocity. The gap can now widen faster than ever before, and it can widen without the friction that used to slow it down — the friction of typing speed, of research time, of the sheer effort of producing the words or the code or the configuration in the first place. When production was slow, the gap was self-limiting. Now production is instantaneous, and the only limit on the gap is your own vigilance.

I need to pause here and add a reality check, because I can hear the fear creeping in. Most of my students do not accrue dangerous levels of debt. Most of the professionals I work with are careful, thoughtful people who verify their output as a matter of habit. The three or four who don't are the exception. This chapter is about recognizing a risk, not about declaring a crisis. The tool is not the enemy. The gap is.

---

### My Own Debts

I need to tell you about my own debts, because if I only talk about B. and the network administrators I teach, you might think I am standing outside this problem. I am not. I am deep inside it.

I delegate more to AI than most people I know. I have said this already. What I have not said is how many times I have accepted output I should not have accepted — how many times I have felt the weight of the debt settling in and chose, in the moment, to ignore it.

Here is one. Early in my teaching, I used an AI to generate a full set of subnetting practice exercises for a class I was running that evening. The exercises looked good. The IP addresses were valid. The subnet masks were correctly formatted. The binary conversions checked out. I printed them, brought them to class, and watched my students work through the first problem. Within three minutes, a student — I will call him T. — raised his hand and pointed out that one of the exercises asked students to subnet a /24 into eight subnets of equal size, but the provided address block was actually a /25. The AI had generated a contradiction without noticing it. And I had not noticed it either, because I had not worked the exercises myself. I had reviewed them for plausibility, not for correctness. The difference matters. Plausibility is what you check when you trust the source. Correctness is what you check when you are the source.

I stood in that classroom, the fluorescent lights humming overhead, and felt the exact cold touch I am describing. I had produced faster than I understood. The exercises looked like teaching. They were not teaching. They were the appearance of teaching, generated at speed and accepted without the verification step that would have caught the error — the simple step of working each problem by hand before handing it to a student.

But my debts go back further than AI. In secondary school, I was the student who reached for the calculator for problems I could have solved in my head. Not because I needed the calculator. Because it was faster, and because speed felt like competence. By the time I reached university, I had a debt I did not know I carried: I could compute precisely but estimate poorly. I could produce an answer to six decimal places without knowing whether the answer was in the right order of magnitude. I remember one exam — physics, first year — where I computed a velocity as 4,372.6 meters per second and did not pause to consider that this was faster than the speed of sound and the problem was about a bicycle. The calculator had given me a number. I had forgotten that a number is only as good as the judgment that interprets it.

That is the pattern. The tool gives you output. The output looks right. The verification step — the step where you check whether it makes sense, whether you understand why it works, whether you could reproduce it — that step takes time and effort and a tolerance for slow thinking. And slow thinking is exactly what the tool makes unnecessary. That is the trap. Not that the tool is bad. That the tool is so good at production that understanding feels like a luxury.

I have been caught in that trap more times than I care to count. The difference — the only difference — is that I have learned to recognize the feeling. The feeling of output that sits on top of my understanding like oil on water, not mixed in, not absorbed, just present. When I feel that separation, I know I have debt. And I know I need to pay it before the interest comes due.

---

### What the Research Shows

The phenomenon I am calling cognitive debt has been studied under other names since the 1970s. The aviation community has been documenting it since the introduction of the first autopilot systems. The process control community has measured it in nuclear power plants and chemical refineries. The learning science community has understood its inverse — the necessity of struggle for deep learning — since the 1990s.

In 1997, Raja Parasuraman and Victor Riley published a landmark review in *Human Factors* titled "Humans and Automation: Use, Misuse, Disuse, Abuse." It remains one of the most cited frameworks in human-automation interaction.[^19] Parasuraman and Riley identified four distinct failure modes: *use* of automation when it is appropriate, *misuse* when overreliance leads to complacency, *disuse* when operators reject automation that could help them, and *abuse* when organizations implement automation in ways that degrade human performance. The second mode — misuse through overreliance — is where cognitive debt lives.

Automation complacency, as Parasuraman and his colleagues documented across multiple studies, occurs when operators develop excessive trust in automated systems and consequently reduce their monitoring of those systems.[^20] In one influential study, Parasuraman, Molloy, and Singh found that operators required to multitask showed the highest complacency levels when automated aids had high and constant reliability — precisely because the automation was so consistently correct that operators stopped checking.[^21] The system was reliable. The operator's vigilance was not. The debt accrued not during the failures but during the long stretches of success that made vigilance feel unnecessary.

The consequences show up most dramatically when operators are forced to intervene. David Kaber and Mica Endsley documented what they called "out-of-the-loop" (OOTL) performance problems in process control environments, finding that operators removed from active control and placed in passive monitoring roles lost not just situational awareness but also the manual skills required for recovery.[^22] The FAA has tracked this pattern across decades of aviation safety data: automation that was designed to reduce pilot workload instead created situations where pilots were unable to respond effectively when the automation failed, sometimes with catastrophic results.[^23] The Air France Flight 447 disaster in 2009 — in which trained pilots lost control of an airliner after its autopilot disengaged in a high-altitude stall, unable to recover because their manual flying skills had atrophied from disuse — became the case that aviation safety experts now cite when warning about the erosion of manual competence through automation dependency.

Nicholas Carr, writing in *The Glass Cage* (2014), extended this analysis to everyday technology. Carr argued that automation does not merely supplement human capability — it shapes it, often in ways that reduce the human's depth of engagement with the task. Pilots who rely on automated navigation lose spatial reasoning skills. Doctors who use diagnostic algorithms lose the pattern-recognition capacities that come from working through cases manually. Programmers who rely on code completion lose the architectural intuition that comes from building systems from scratch.[^24] The pattern is consistent across domains: when the tool carries the burden, the human must either migrate upward into higher judgment or slip downward into dependency. There is no staying in place.

This is the warning, not the weather. Most of my students do not show this pattern. Most verify their output, trace their logic, and build the understanding that the tool can generate but cannot install. But the ones who do not — the three or four out of eighty — show a trajectory that the research has been predicting for thirty years.

---

### Why Struggle Matters

If the debt is created when we skip the struggle, then we need to understand what the struggle actually does for us. This is where the learning science becomes not just relevant but essential.

In 1994, Robert Bjork published a chapter that quietly changed how researchers think about learning.[^25] Bjork's central claim was deceptively simple: certain manipulations that slow down learning in the short term actually improve it in the long term. He called these manipulations "desirable difficulties." The term does not mean making learning painful for its own sake. It means introducing the right kind of challenge — the kind that forces deeper cognitive processing, that requires the learner to construct understanding rather than simply receive it.

The core mechanisms are now well established. *Spacing* — distributing practice over time rather than massing it in a single block — works because the gap between sessions allows retrieval strength to decay, so the next retrieval attempt requires more effort and produces stronger storage.[^26] *Interleaving* — mixing different problem types rather than blocking them by category — works because it forces the learner to discriminate between solution strategies, building not just procedural knowledge but conditional knowledge: knowing not just *how* to solve a problem but *when* to apply which approach.[^27] *Retrieval practice* — testing yourself rather than re-reading — works because the act of retrieval itself is a learning event, reconstructing and strengthening the memory trace.[^28]

Elizabeth Bjork, Robert's collaborator and wife, put it with the clarity that comes from decades of careful research: "Forgetting is the friend of learning."[^29] The counterintuitive finding, replicated across hundreds of studies: conditions that produce the best performance during practice often produce the worst long-term retention. The lecture that feels clear and organized and easy to follow? It may produce less durable learning than the messy, struggle-filled session where you had to figure things out for yourself. The AI-generated explanation that arrives perfectly formatted and immediately comprehensible? It may produce the *feeling* of learning without the *fact* of it.

Soderstrom and Bjork confirmed this framework in a 2015 integrative review, cataloguing dozens of studies showing that "learning and performance can be not merely uncorrelated but inversely related."[^30] The conditions that make you perform best during practice are often the conditions that produce the least durable learning. The smooth path feels efficient. The rocky path builds the Map.

This is the connection to cognitive debt. When you let AI generate the smooth path — the perfect config, the elegant explanation, the polished draft — you get the performance without the struggle that would have built the understanding. The output is right there in front of you, perfectly formed, and your brain, confronted with something that looks complete, skips the construction process that would have made it yours. You have the product. You do not have the process. And the process is where the Map gets built.

---

### The Map You Didn't Build

I am going to introduce a concept here that I will develop fully in a later chapter: the Map. The Map is your internal model of what quality looks like, what failure looks like, what the territory actually contains. It is the answer to the question: "How do you know the AI got it right if you don't know what right looks like?"

Cognitive debt is, at its core, a Map problem. When B. stared at that OSPF configuration at 2 AM, she did not have a Map of how the neighbor adjacencies were supposed to work. She had the output. She did not have the model. The difference between having output and having a Map is the difference between owning a GPS and understanding the terrain. The GPS gets you there. But when the signal drops — when the AI is down, when the config breaks, when someone asks a question the training data didn't cover — only the Map gets you through.

Building the Map requires the struggle that desirable difficulties research describes. You cannot inherit a Map. You cannot generate it. You can only build it through the slow, effortful process of working through problems yourself, making mistakes, correcting them, and encoding the patterns into memory through the effort of retrieval. AI can help you build the Map faster — by explaining concepts, generating practice problems, offering alternative explanations when yours isn't working. But it cannot build the Map for you. The construction requires your cognitive effort because the Map is not just information. It is information integrated with judgment, structured by experience, anchored by the memory of having solved similar problems yourself.

When you have cognitive debt, what you really have is a Map that was never built — or a Map that has eroded from disuse. B. had once known how to configure OSPF by hand. She had done it, years ago, in certification labs and early jobs. But the skill had atrophied, and the AI-generated config had arrived so smoothly that it never triggered the rebuilding process. The debt was not that she had never known. The debt was that she had known, and the ease of delegation had allowed the knowing to fade.

I see this in my mathematics students too. The ones who reach for the calculator to multiply 12 by 15. The calculator gives them 180 instantly. They never feel the mild friction of working it out — 10 times 15 is 150, plus 2 times 15 is 30, total 180 — and so they never reinforce the number sense that would tell them, years later, that 4,372.6 meters per second is a ridiculous speed for a bicycle. The calculator built no Map. It built output.

---

### The Audit and the Repayment

Here is the practical question: how do you know if you have debt? And if you do, how do you pay it back?

The audit is three questions. Ask them honestly, without the self-protective reflex that wants to say yes when the real answer is no.

**Could I explain this to a colleague?** Not recite it. Explain it — the reasoning, the trade-offs, the why behind each choice. If you generated a routing config, could you walk another network admin through the area boundaries, the authentication method, the redistribution metric, and what would break if you changed any one of them? If you cannot explain it in your own words, you do not understand it. You are holding someone else's tool.

**Could I rebuild it without the tool?** This is the stricter test. Close the AI window, close the documentation tab, and try to reproduce the work from what lives in your head. Not from memory of the output — from understanding of the principles. If you cannot rebuild it, you produced it but you do not own it. The knowledge is borrowed, and borrowed knowledge compounds at the worst interest rate: total loss at the moment of failure.

**Could I fix it if it broke?** This is the test B. failed at 12:47 AM. A config that works in normal conditions proves nothing. A config that you can debug when one parameter shifts, when one neighbor goes down, when the failover path activates — that is the config you understand. If you cannot trace the failure mode, you are not the administrator. You are the passenger.

The repayment protocol follows from the audit. If you find debt — and you will, because everyone accrues some — here is how to pay it back.

**Explain it.** Find a colleague, a student, or even an empty room and talk through the work out loud. The act of verbal explanation surfaces the gaps faster than any internal review. When you stumble, you have found the debt. When you smooth out the stumble, you have begun repayment.

**Teach it.** Nothing builds the Map like teaching. The student who asks "why did you choose that metric value?" or "what happens if you change the authentication type?" is doing you the favor of forcing explicit what had remained implicit. I have learned more from students who challenged my explanations than from any certification exam. The question you cannot answer is the Map's edge — the boundary of what you know and what you only appeared to know.

**Rebuild it manually.** Take the AI-generated output and reconstruct it by hand. Not from memory of the output — from first principles. This is the slow, effortful process that desirable difficulties research recommends. It will feel inefficient. It is supposed to feel inefficient. The inefficiency is the mechanism. When B. rebuilt that OSPF config herself, typing each neighbor statement from her own understanding rather than pasting from the AI's draft, she felt the difference. The config that took thirty minutes to type felt more hers than the one that took five seconds to paste.

**Test edge cases.** If the AI generated a config for normal operation, test it against abnormal conditions. Fail one link. Change one parameter. Introduce one mismatch. Watch what breaks and trace why. The Map is built not just from knowing what works but from knowing the boundaries of what fails. A network that only works in sunshine is not a network you understand.

Most of my students avoid serious debt because they have learned to run this audit as a habit. They check their own output the way they would check a colleague's — with skepticism, with curiosity, with the assumption that the person who made it might have missed something. The ones who don't — the three or four — are not worse people. They are busier, or more pressured, or simply less aware that the audit exists. Teaching the audit is one of the most useful things I do. It is not about scaring people away from AI. It is about making them aware that production without understanding is a loan, not income.

---

Cognitive debt is the personal cost of failed migration. When you outsource the burden without growing into the space it leaves behind, the debt accrues in exactly the place where your competence used to live. It does not announce itself. It does not send warnings. It simply waits — in the config you can't debug, in the argument you can't defend, in the skill that used to be yours and now belongs to the tool — until the moment when the system breaks at 2 AM and you reach for understanding and find only output.

But there is a deeper, more insidious pattern — not a moment of crisis, but a way of living. A way of operating procedures without inhabiting them, of executing without choosing, of being present without being engaged. The half-sleep becomes the full sleep. And the person who sleeps through their own work wakes up to find that their work was never really theirs.

!!! tip "Put this into practice" {: .book-practice }
    - **Measure your own debt:** Run the 15-question live audit in [Appendix C — Cognitive Debt Repayment Plan](appendix-c-cognitive-debt.md).
    - **Prevent recall decay:** Explore the [FSRS-5 Readiness Visualizer](../interactive/fsrs-readiness-visualizer.md) and [StudyState](../workflows/studystate.md).

---

### Notes

[^19]: Parasuraman, R., & Riley, V. (1997). Humans and automation: Use, misuse, disuse, abuse. *Human Factors*, 39(2), 230-253. https://doi.org/10.1518/001872097778543886

[^20]: Parasuraman, R., & Manzey, D. H. (2010). Complacency and bias in human use of automation: An attentional integration. *Human Factors*, 52(3), 381-410. https://doi.org/10.1177/0018720810376055

[^21]: Parasuraman, R., Molloy, R., & Singh, I. L. (1993). Performance consequences of automation induced "complacency." *International Journal of Aviation Psychology*, 3(1), 1-23. https://doi.org/10.1207/s15327108ijap0301_1

[^22]: Kaber, D. B., & Endsley, M. R. (1997). Out-of-the-loop performance problems and use of intermediate levels of automation for improved control system functioning and safety. *Process Safety Progress*, 16(3), 126-131. https://doi.org/10.1002/prs.680160303

[^23]: Federal Aviation Administration. (2025). The dangers of overreliance on automation. *FAA Safety Briefing*. https://www.faa.gov/safety_briefing; Wiener, E. L. (1989). *Human factors of advanced technology ("glass cockpit") transport aircraft* (NASA CR-177528). NASA Ames Research Center.

[^24]: Carr, N. G. (2014). *The glass cage: Automation and us*. W.W. Norton & Company.

[^25]: Bjork, R. A. (1994). Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. Shimamura (Eds.), *Metacognition: Knowing about knowing* (pp. 185-205). MIT Press.

[^26]: Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354-380. https://doi.org/10.1037/0033-2909.132.3.354

[^27]: Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved practice and its moderators. *Psychological Bulletin*, 145(11), 1029-1052. https://doi.org/10.1037/bul0000201

[^28]: Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249-255. https://doi.org/10.1111/j.1467-9280.2006.01693.x

[^29]: Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher et al. (Eds.), *Psychology and the real world: Essays illustrating fundamental contributions to society* (2nd ed., pp. 56-64). Worth Publishers.

[^30]: Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance: An integrative review. *Perspectives on Psychological Science*, 10(2), 176-199. https://doi.org/10.1177/1745691615569000

## Chapter 4 — The Procedure

J. was forty-seven when he walked into my classroom, and he had the particular politeness of someone who has spent twenty years making sure things arrive on time. Two decades in logistics — coordinating shipments, tracking containers across oceans, solving problems that involved time zones and weather systems and the occasional truck driver who could not be reached by phone. He was good at it. He was not there because he had failed. He was there because the industry he had mastered was mastering automation faster than he could follow, and he had made the decision to start over rather than wait to be made redundant.

This is a composite — but every detail is from a real classroom, a real face, a real particular silence.

I will call him J. He was one of three or four out of roughly eighty students I have taught who showed me something I did not know how to name at first. Most of my students do not do this. Most arrive curious, hesitant, willing to struggle in the open. Most become more capable with AI when I teach them how to use it — not as a replacement for thinking, but as a sparring partner. J. was the exception that taught me the rule.

He was learning Python. The course moved fast — variables and data types in week one, control structures in week two, functions by week four. J. completed every assignment. His code ran. His exercises were submitted on time, every time. But when I asked him why he had chosen a `for` loop over a list comprehension, he shrugged: "It works." When I asked him to trace his program step by step, to tell me what the interpreter would do at line seven, he could not. He had copied the structure from an example he found online, or from an AI assistant he used at home — I did not ask which, and it did not matter. The code ran. But the understanding was not there.

The moment that stays with me happened in week six. J. came to class with a bug. His function was supposed to calculate shipping costs based on weight brackets — the kind of logic he understood in his bones, having priced freight for twenty years. But the function was returning the wrong total for weights above fifty kilograms. He had pasted his code and the error message into an AI assistant. The AI had suggested a fix: change the comparison operator from `>` to `>=` and adjust the bracket boundary. J. copied the fix. His code ran. The test case passed.

"What was actually broken?" I asked him.

He looked at me. Not blankly — there was something sadder than blankness in his eyes. He was trying to remember. "The AI said the boundary was wrong," he offered. "I changed it like it said."

"But why did the original fail? What was the logic doing?"

Silence. He had not asked the AI why. He had not traced the execution himself. He had not stepped through the weight values to see which branch the code was taking and why the wrong branch was winning. He had followed the procedure — see error, ask AI, apply fix, confirm output — without ever inhabiting the problem. He completed every assignment. His code ran. But he had learned the procedure without inhabiting it.

This is what I mean by *procedural humanity*: the condition of executing without authoring. J. was not lazy. He was half-present. A capable person sleepwalking through his own retraining. And I felt the sadness of it — still feel it — because J. had courage. He had walked away from a career that was disappearing and sat down in a classroom at forty-seven, surrounded by younger students who typed faster than he did. The effort was real. The presence was not.

---

### The Execution Without the Author

There is a difference between doing the work and inhabiting it. Most of us have felt it. The meeting where you said all the right things but could not, afterward, remember what you had decided. The document you wrote that was technically correct but bore no trace of your own judgment. The conversation you had while planning what to make for dinner. The body was there. The output was produced. But the self — the part that chooses, that notices, that owns the choice — had stepped out of the room.

Procedural humanity is this condition made habitual. The person follows steps, meets deadlines, produces output, but never inhabits the work. They are not failing at the task. They are failing to be present for it. And in the age of AI, this pattern accelerates dangerously because the tool can carry not just the execution but the entire procedure — the diagnosis, the fix, the verification, the delivery — leaving the human with nothing to inhabit at all.

Jean-Paul Sartre, writing in occupied Paris in 1943, gave this condition a name: *mauvaise foi*. Bad faith. The English does not capture the texture — it sounds like dishonesty, like lying to someone else. But Sartre meant something more intimate. Bad faith is lying to oneself about one's own freedom. The café waiter who "plays at being a café waiter," who performs his role with such precision that he convinces himself he *is* the role — who forgets that he is also a man, a consciousness, a being who could at any moment set down the tray and walk out the door. He is not deceiving the customers. He is deceiving himself. He pretends he has no choice but to be what he is acting.[^31]

I do not bring up Sartre to credential this argument. I bring him up because he described something you have already felt. The student who says "I have to memorize this for the test" — as if the test were a weather system she could not escape, as if her choice to be in the course, her choice to approach the material for understanding rather than reproduction, were not available to her. The worker who says "I just do what the system tells me" — as if the system were not built by people, as if he could not question it, could not propose the change, could not leave. The person who delegates their thinking to AI and says "it works" — as if "works" were the only standard, as if the choice of approach, the judgment of quality, the ownership of the error when it comes, were not still hers.

Bad faith is not laziness. It is the more comfortable belief that one has no choice.

Drawing on Sartre's framework, we can understand human consciousness as structured by a contradiction: we are always *more* than our facticity — the facts of our situation, our past, our role, our current constraints — because we are also transcendence, the capacity to step back from those facts and choose.[^32] To deny either side is bad faith. To say "I am only my circumstances" is to pretend away your freedom. To say "I am pure freedom, unconditioned" is to pretend away your situation. The café waiter's tragedy is not that he serves coffee. It is that he has convinced himself he is *only* a waiter — that the performance has swallowed the performer.

The procedural human is the café waiter of the knowledge economy. They perform their role with competence but without ownership. The config works. The code runs. The deadline is met. But the person inside the role has stopped asking whether this approach is the right one, whether the output matches their own judgment, whether they could explain their reasoning if challenged. They have learned to execute without authoring. And AI — which can generate the config, write the code, meet the deadline — threatens to complete the separation, to make the execution so effortless that the performer no longer needs to enter the café at all.

---

### The Tool That Carries Everything

In the previous chapter, I described cognitive debt: the silent accumulation of unresolved misunderstanding, the gap between what you can produce and what you actually comprehend. Cognitive debt is about knowledge. Procedural humanity is about presence. The distinction matters.

Chapter 3 asked: "Do you understand the config you just deployed?" Chapter 4 asks: "Are you present in the work you are doing, or are you merely passing through it?" A person can understand their config perfectly and still be procedural — still going through the motions, still executing without authoring. Another person can be fully present and still carry cognitive debt — still learning, still uncertain, still building the map. The two conditions overlap, but they are not the same. Cognitive debt is a failure of comprehension. Procedural humanity is a failure of consciousness.

Here is where AI changes the stakes. In every previous wave of automation, the tool took part of the procedure but left the human with something to inhabit. The lathe turned the metal, but the machinist still had to measure, judge, adjust. The spreadsheet calculated, but the analyst still had to choose the formula, interpret the result, decide what question to ask next. The procedure was divided between human and tool, and the human's portion — judgment, oversight, the ownership of the outcome — required presence.

AI threatens a different division. The tool can carry the *entire* procedure: diagnose the bug, suggest the fix, write the code, verify the output, write the documentation, schedule the deployment. When the human's only remaining task is to click "accept," there is nothing left to inhabit. The procedure has become pure execution without authoring — and the human, relieved of every burden, is also relieved of every reason to be present.

Nicholas Carr documented this pattern in aviation, where researchers have tracked it since the first autopilots. As cockpit automation advanced, pilots went from actively flying their aircraft to monitoring systems that flew for them. The result was a paradox: flying became safer overall, but a new category of accident emerged — the kind where automation failed abruptly and the pilot, thrust back into manual control after hours of passive monitoring, lacked the situational awareness and practiced reflexes to respond.[^33] The 2009 crash of Air France Flight 447, where ice-clogged airspeed sensors caused the autopilot to disengage and the pilots — disoriented after relying on automation — made a series of fatal errors, is the textbook case.[^34] Carr cites the psychologist Raja Parasuraman's finding: a heavy reliance on computer automation can erode expertise, dull reflexes, and diminish attentiveness, leading to what human-factors researchers call "a deskilling of the crew."[^35]

The aviation industry discovered a tradeoff between computer automation and human skill that applies far beyond the cockpit. The pilot who only monitors is the professional who only reviews AI output. The pilot whose manual skills have atrophied is the worker who can no longer produce without the tool. And the crash that comes when automation fails — when the AI hallucinates, when the system goes down, when the regulatory framework changes overnight — finds the human unprepared not because they lacked knowledge but because they had stopped inhabiting their own work.

Carr calls this *automation complacency*: the confidence that the machine will work flawlessly, handling any challenge, which allows human attention to drift.[^36] We become so trusting of the system that we stop watching it. The result is not laziness. It is the erosion of presence — the slow, invisible migration from active participant to passive monitor, from someone who does the work to someone who merely oversees it being done.

---

### Surface and Depth

The educational researchers Ference Marton and Roger Säljö gave us a language for this long before AI existed. In their foundational 1976 study at the University of Gothenburg, they asked students to read an academic article and then interviewed them about what they had learned. They discovered two fundamentally different approaches. Some students focused on memorizing facts and details — "skating along the surface of the text," as they put it. Others aimed to understand the meaning, to relate the content to what they already knew, to grasp the argument as a whole. Marton and Säljö called these two patterns *surface* and *deep* approaches to learning.[^37]

The surface learner treats the task as a series of steps to execute. Read the text. Extract the facts. Reproduce them on demand. The deep learner treats the task as a problem to inhabit. What is the author trying to say? How does it connect to what I already understand? Where does it challenge my assumptions? John Biggs, who built on Marton and Säljö's work, emphasized a crucial point: deep and surface approaches are not fixed traits of individuals. They are responses to the learning environment — and they can be changed by how the teaching is designed.[^38] The same student can go deep in one context and skim the surface in another.

Procedural humanity is surface learning grown into a way of being. The procedural human has learned to approach not just their schooling but their work, their retraining, their own life as a task to execute rather than a problem to inhabit. They do not ask "What does this mean?" They ask "What do I need to do to pass?" And AI — which can now generate the passing answer faster than the student can understand the question — makes it possible to stay on the surface indefinitely.

But here is the research that gives me hope, and that I think about every time I design a lesson. Biggs showed that the key variable is not the student's innate disposition but their perception of what the task demands. When students believe the task requires understanding, they go deep. When they believe it requires reproduction, they stay surface.[^39] This means the procedural condition is not a character flaw. It is a response to signals — and the signals can be changed.

When I asked J. "What was actually broken?" I was trying to change the signal. The AI had told him what to change. I was asking him to understand why. Not because the `>=` operator matters in itself — it does not — but because the habit of asking why is the difference between procedural humanity and conscious delegation. The tool can carry the procedure. But the tool cannot inhabit the choice. Only the human can do that — and only if the human decides to.

---

### Presence as Capacity

The psychologist Ruth Baer and her colleagues developed a measure called the Five Facets of Mindfulness Questionnaire, which breaks mindfulness into five distinct skills: observing, describing, acting with awareness, non-judging, and non-reacting.[^40] Of these five, the one that most directly predicts well-being and professional effectiveness is "acting with awareness" — the capacity to attend to what you are doing while you are doing it, rather than operating on autopilot.[^41] People who score high on this facet report less distress, better decision-making, and greater capacity to handle complex tasks under pressure. People who score low — who act without awareness — report the opposite: more anxiety, more errors, more sense of life happening to them rather than through them.

This is not mysticism. It is empirical psychology confirming something you already know from your own experience. The day you spend on autopilot — meetings blur, meals blur, the commute home is a blank — leaves you tired in a particular way, a tiredness that sleep does not fix. The day you spend present — even if it is harder, even if it demands more — leaves you with a different quality of fatigue, the fatigue of something built. Acting with awareness is the practical name for what Sartre called authenticity: the choice to be present in one's own actions, to own them rather than perform them.

Baer's research found that "acting with awareness" correlates strongly with self-regulation, hope, and perseverance — the character strengths that matter most when learning something difficult.[^42] This is not a coincidence. The student who is present for their own struggle can regulate their frustration. The student who is merely executing the procedure cannot. When frustration hits the procedural human, they have no ground to stand on — the procedure has failed them, and they do not know what to do except find another procedure. The present human can adapt because they are inhabiting the problem, not just following the steps.

I see this in my classroom every week. The student who stops when the code throws an error, reads the traceback, traces the logic line by line, who slows down precisely when the tool wants her to speed up — she is acting with awareness. The student who pastes the error into AI, copies the fix without reading it, submits the working code — he is not lazy, not necessarily. He is procedural. He has learned that the goal is working code, and he has found the shortest path to that goal. What he has not learned is that the goal was never the code. The goal was the understanding that writing the code was supposed to produce.

---

### The Diagnostic Question

So here is the practical question I want you to carry with you. Ask it of any task, any moment, any afternoon:

*Am I executing this task, or am I authoring it?*

Execution is following the steps someone else designed, producing the output someone else defined, staying on the surface of work that could have been yours. Authorship is slower. It asks why this approach and not another. It asks what you would do if the tool were not available. It asks whether the output matches your own judgment, your own taste, your own sense of what good looks like. Authorship does not require doing everything by hand — that way lies paralysis, not presence. It requires *inhabiting* the choice, even when the tool carries the execution.

Conscious delegation requires authorship. You cannot delegate well if you do not know what you would have done yourself. You cannot verify output if you do not hold an internal model of what right looks like. You cannot migrate upward if you were never present in the work to begin with. The person who has spent years executing without authoring has nothing to migrate *from* — no judgment cultivated, no taste developed, no internal map of quality and failure. When the burden moves, they do not grow into the space it leaves behind. They simply shrink.

Procedural humanity is not a failure of effort. It is a failure of presence. J. was working hard. He was submitting assignments on time. He was showing up to class. But he had stopped — or perhaps had never learned — to be present in his own learning. The AI did not cause this. It completed it. The tool offered to carry the entire procedure, and J., weary from twenty years of coordinating other people's freight, said yes without knowing what he was giving away.

We all drift toward procedure. The question is whether we notice.

The meeting that could have been an email. The report written to satisfy a process rather than communicate a truth. The degree pursued because it was the next step, not because it answered a question that burned. The job performed competently but without conviction. The relationship maintained by routine. We drift because presence is costly. It requires saying no to the shortcut. It requires sitting with confusion when the AI could resolve it in seconds. It requires admitting that you do not understand yet, that the answer is not in the procedure, that the procedure was only ever meant to be a ladder — something you climb, not something you live inside.

Most of my students are not procedural. Most are curious, struggling openly, making mistakes and learning from them. The ones who worry me are the exceptions — the J.s of the world, who work harder than anyone but have forgotten what the work is for. AI does not corrupt them. More often, it reveals and amplifies what was already there: the habit of execution without authorship, the belief that doing things right is more important than knowing why they matter, the quiet surrender of the freedom Sartre said we were all trying to escape.

---

We have diagnosed the problem now — three ways the transition can fail us. The mirror amplifies what we bring. The half-sleep lets us produce faster than we understand. The procedure lets us execute without ever authoring. Each is a warning, not the weather. Most people I meet are navigating this better than the exceptions suggest. But the exceptions are real, and they are teaching us something about what AI requires of us that no previous tool has required so completely.

The tool can carry the procedure. But the tool cannot inhabit the choice. Only the human can do that — and only if the human decides to. The decision is not made once. It is made in every moment of frustration, every temptation to copy without understanding, every afternoon when the work is hard and the AI offers to make it easy. Conscious delegation is not a policy you adopt. It is a presence you practice.

We have diagnosed the problem. But diagnosis is exhausting without a bridge to something better. What if the very experiences that strip us of capacity also teach us what capacity really means?

!!! tip "Put this into practice" {: .book-practice }
    - **See real procedural failures:** Browse the [Agent Failure Modes (Postmortem Museum)](../prompts/agent-failure-modes.md).
    - **Keep state inspectable:** Read [Why Plain Files Win](../essays/why-plain-files-win.md), then continue to [Part II: Inside the Mind](part-2-the-mind.md).

---

[^31]: Sartre, J.-P. (1943). *L'être et le néant: Essai d'ontologie phénoménologique* [*Being and Nothingness: An Essay on Phenomenological Ontology*]. Paris: Gallimard. The café waiter example appears in the chapter on bad faith (*mauvaise foi*), where Sartre analyzes the waiter who "plays at being a café waiter" — performing the role with such exaggerated precision that he attempts to reduce himself to the role itself, denying his freedom and transcendence as a consciousness. This is Tier 3 (canonical philosophical source), offered as interpretation.

[^32]: Stanford Encyclopedia of Philosophy (2022). "Jean-Paul Sartre." Section 4.1, "Negation and freedom." https://plato.stanford.edu/entries/sartre/ — Sartre's analysis of human reality as structured by the dialectic of facticity (the concrete givens of one's situation) and transcendence (the capacity to surpass those givens through choice and project). Bad faith arises when one exclusively affirms one dimension while denying the other.

[^33]: Carr, N. (2014). *The Glass Cage: Automation and Us* (pp. 62-89). New York: W.W. Norton. Carr documents the paradox of aviation safety: automation reduced routine accidents dramatically while creating a new category of failures linked to pilot deskilling and loss of manual proficiency.

[^34]: Bureau d'Enquêtes et d'Analyses (BEA). (2012). *Final Report on the Accident on 1st June 2009 to the Airbus A330-203 Registered F-GZCP Operated by Air France Flight AF 447 Rio de Janeiro–Paris*. The report found that the flight crew suffered from "a total loss of cognitive control of the situation" when the autopilot disengaged, demonstrating the risks of automation dependency.

[^35]: Carr, N. (2014). *The Glass Cage: Automation and Us* (p. 64). New York: W.W. Norton. Parasuraman's research on automation complacency and skill degradation is cited extensively in Carr's aviation chapter. Parasuraman, R., & Manzey, D. H. (2010). "Complacency and bias in human use of automation: An attentional integration." *Human Factors*, 52(3), 381-410.

[^36]: Carr, N. (2014). *The Glass Cage: Automation and Us* (pp. 71-76). New York: W.W. Norton. Carr defines automation complacency as the over-trust in automated systems that leads operators to reduce their monitoring effort, and automation bias as the tendency to favor automated cues over other information sources including one's own senses.

[^37]: Marton, F., & Säljö, R. (1976). "On qualitative differences in learning: I — Outcome and process." *British Journal of Educational Psychology*, 46(1), 4-11. This is the foundational study that introduced deep and surface approaches to learning through phenomenographic interviews with students about their reading strategies.

[^38]: Biggs, J. (1993). "What do inventories of students' learning processes really measure? A theoretical review and clarification." *British Journal of Educational Psychology*, 63(1), 3-19. Biggs emphasizes that approaches to learning are context-dependent responses to perceived task demands, not fixed personality traits.

[^39]: Biggs, J., & Tang, C. (2007). *Teaching for Quality Learning at University* (3rd ed., pp. 23-38). Maidenhead: Open University Press. Biggs's model of "constructive alignment" shows that students' approach to learning is heavily influenced by their perception of what the assessment rewards — deep understanding or surface reproduction.

[^40]: Baer, R. A., Smith, G. T., Hopkins, J., Krietemeyer, J., & Toney, L. (2006). "Using self-report assessment methods to explore facets of mindfulness." *Assessment*, 13(1), 27-45. This study developed the Five Facets of Mindfulness Questionnaire (FFMQ), identifying five distinct but correlated components of mindfulness.

[^41]: Roemer, L., Williston, S. K., & Rollins, L. G. (2015). "Mindfulness and emotion regulation." *Current Opinion in Psychology*, 3, 52-57. Reviews research on the FFMQ facets, noting that "acting with awareness" shows particularly strong associations with reduced psychological distress and improved emotional regulation.

[^42]: Pang, D., & Ruch, W. (2019). "The mutual relationships among character strengths, facets of mindfulness, and flourishing." *Frontiers in Psychology*, 10, 2092. Found significant correlations between the "acting with awareness" facet and character strengths including self-regulation, hope, and perseverance — capacities essential for navigating difficult learning.
