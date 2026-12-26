---
title: "How a language model uses context"
description: Follow a request from ChatGPT to the logic gates on a chip and back. See how earlier words affect a reply and why the speed of memory matters.
---

# How a language model uses context { #turtles-all-the-way-down-from-chatgpt-to-logic-gates }

A language model uses the information available for each reply. That’s its **context**. Suppose a chat shows this notice.

> The library will be closed for the entire day on Monday.

You type **“Make it shorter.”** The reply might be **“Library closed Monday.”**

The app can send the earlier sentence along with your request. That gives “it” a meaning. Try those same three words in a fresh chat with no saved context. Which sentence should the model shorten?

Follow that example from the chat window to a chip and back. No coding or maths background needed.

**Optional audio.** Listen for two ways to supply the earlier sentence. Some services store messages or reuse earlier calculations. A token, a piece of text the model processes, can be a single character.

<section class="lvh-audio-guide"
  data-src="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3"
  data-key="lg-turtles-to-silicon"
  data-title="From a chat message to a chip and back"
  data-duration="135.994"
  data-chapters='[{"title":"What the model sees","start":0.0,"end":40.576},{"title":"Pieces of a sentence","start":40.576,"end":72.822},{"title":"Waiting for data","start":72.822,"end":106.796},{"title":"Back to Monday","start":106.796,"end":135.994}]'>
  <p class="lvh-audio-fallback"><a href="/Lenny_Guides/assets/audio/turtles-to-silicon.mp3">Download MP3</a>. Enable JavaScript for chapter controls.</p>
</section>
<details class="lvh-audio-transcript">
  <summary>Read the full transcript</summary>
  <h4>What the model sees</h4>
  <p>“The library will be closed for the entire day on Monday.” Now you type, “Make it shorter.” How does the model know what to shorten?</p>
  <p>The app might send the earlier sentence with your request. Or it might send your new words and a conversation identifier. The service can use that identifier to find the stored message and supply it as context. It may even reuse earlier calculations.</p>
  <p>The weights are numbers the model learned during training. They can stay exactly the same throughout this exchange. Try “Make it shorter” in an empty chat with no saved context. The sentence is missing.</p>
  <h4>Pieces of a sentence</h4>
  <p>A tokenizer divides text into pieces called tokens. A token can be a whole word, part of a word or a single character. The exact split depends on the tokenizer.</p>
  <p>Each token gets a number. The model looks up a list of values for that number. Layer by layer, a calculation called attention lets information from earlier pieces influence how the model interprets “it.” The model scores possible next tokens, chooses one and continues.</p>
  <h4>Waiting for data</h4>
  <p>Why might the first few words appear quickly and the rest trickle out? A graphics processor can work on many input tokens together. Generating one reply usually means choosing one new token at a time.</p>
  <p>Even when the processor reuses calculations for earlier tokens, it may need to read a large set of weights for each step. The speed at which memory can supply those numbers can limit how fast you see new words. Storing weights in fewer bits can help if the hardware and software handle that format efficiently.</p>
  <h4>Back to Monday</h4>
  <p>Inside the chip, transistors switch to form the logic gates that perform the arithmetic. The chosen tokens turn back into text. “Library closed Monday.”</p>
  <p>Did the shorter version keep the meaning? It kept the day. If readers need to know the closure lasts all day, put that detail back. You can check the wording against the original. To check whether the library really closes, consult its opening hours.</p>
</details>

## From the chat to the chip and back { #the-complete-stack-round-trip }

```mermaid
flowchart TD
    L1["1. The app supplies the sentence and your request"]
    L2["2. The tokenizer divides the text into pieces"]
    L3["3. Each piece becomes a list of numbers"]
    L4["4. The model relates it to the earlier sentence"]
    L5["5. A processor combines the numbers"]
    L6["6. Transistors switch to perform the calculations"]
    L7["7. The app displays the shorter sentence"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Next message"| L1
```

---

## Layer 1 · Where the sentence comes from { #layer-1-the-chat-box-and-goldfish-with-phds }

The model’s **weights** are numbers learned during training. An ordinary reply does not rewrite those numbers to store your library sentence. Instead, the model works with the information available for that reply, called its **context**.

A chat app can send the earlier sentence again. A service can also keep conversation history on its own servers and retrieve the relevant part. An **application programming interface (API)** is how the app asks the service for a reply. Some APIs require the app to supply the history. Others accept a reference to a saved conversation.

The **context window** limits how much information the model can use at once. If the original sentence drops out or a summary omits it, “it” may become ambiguous again.

## Layer 2 · How text becomes tokens { #layer-2-tokens-not-words }

A **tokenizer** splits text into pieces called **tokens** and assigns each piece a number. A token can represent a whole word, part of a word, a single character or even part of an encoded character.

For example, “closed” might be one token or split into “clos” and “ed”, depending on the tokenizer. That makes counting tokens different from counting letters. Spaces and punctuation can change the split too.

While generating a reply, many models save intermediate results for earlier tokens. This temporary store is the **key–value (KV) cache**. Reusing the calculations saves work but takes memory.

## Layer 3 · Why each token needs more than a number { #layer-3-embeddings-turning-words-into-coordinates }

A token number such as `#15496` tells you where to look in a table. It says nothing about how “closed” relates to “open”. The model looks up a row of numbers called an **embedding**. The table is the **embedding matrix**.

The list can contain thousands of floating-point numbers. Together they form a vector. Think of it as assigning every token fragment a coordinate in a geometric space where tokens used in similar contexts sit close together, and directions encode relationships such as singular vs. plural, code syntax vs. prose, or formal vs. casual tone.

Once text becomes a stack of vectors, everything underneath is arithmetic.

## Layer 4 · How attention connects “it” to the notice { #layer-4-transformer-attention-routing-context }

In “Make it shorter”, a model called a transformer can use **self-attention** to combine information from “it” and the library notice. Here is a simplified example. We have not measured which words a particular model used.

1. For each token, the model computes a **query**, a **key** and a **value** from its list of numbers.
2. At “it”, the query is compared with keys at that position and earlier positions, including “library”, “closed” and “Monday”. The scores determine how much of each value to mix in.
3. A small network transforms the result at each position. The model adds the updates to the information carried forward between layers, called the **residual stream**.

After many layers, the model scores possible next tokens and picks one. It repeats this process, reusing cached keys and values when available. “Library open Monday” would also sound natural. Check the meaning against the notice.

**You can stop here.** A new chat asks you to translate the notice and “keep the earlier tone”. Supply the notice, the target language and a sample of that tone. A conversation identifier helps only if the service can retrieve the earlier text. That changes the context without retraining the model.

## Layer 5 · Why a reply appears a few words at a time { #layer-5-matrix-multiplication-and-gpu-kernels }

A graphics processor (GPU) can process many tokens of the notice together. To write “Library closed Monday”, the model usually chooses one token at a time. Each choice depends on what came before.

For a large model, each step can require reading tens of gigabytes of weights from video memory (**VRAM**). The GPU does relatively little arithmetic per weight and adds the new keys and values to the **KV cache**. How fast the memory supplies those weights (**memory bandwidth**) often limits how fast the reply appears.

Running the model is called **inference**. Much of the work involves multiplying tables of numbers (matrices). A GPU can multiply two matrices (`GEMM`) to process the prompt, then a matrix and a single list of numbers (`GEMV`) for one token. A model can have billions of weights stored in 16, 8 or 4 bits each.

Two techniques can reduce the wait.

- **Quantization** stores weights in fewer bits. Going from 16-bit floating point (`FP16`) to 4-bit weights (`Q4`) can cut memory traffic by half to three-quarters and speed up local generation if the hardware and software handle the format efficiently.
- **GPU kernels** are small programs that run on the graphics processor. Tools such as `PyTorch` and `llama.cpp` can combine operations to keep thousands of threads busy and reduce waits for memory. Examples of GPU software include AMD’s `ROCm` and `HIP` and NVIDIA’s `CUDA`.

## Layer 6 · Why the chip heats up { #layer-6-logic-gates-silicon-and-heat }

Transistors are tiny switches on a silicon chip. Together they form logic gates such as NAND and NOR, and circuits called flip-flops that store a bit. The GPU schedules instructions, multiplies and adds numbers in **multiply-accumulate (MAC)** units and keeps frequently used data in fast on-chip memory (**SRAM**, static random-access memory).

Every floating-point addition inside an attention head flips physical **CMOS** (complementary metal-oxide-semiconductor) transistors between voltage states at gigahertz speeds. Every state change moves charge, overcomes resistance, and turns electrical power into heat.

This shows up directly in local diagnostics. When a GPU hits thermal throttling because paste dried out, or when system RAM runs at a slow fallback profile instead of its rated bandwidth, local inference speed drops for purely physical reasons. At the bottom layer, software abstractions still answer to thermodynamics and copper traces.

## Layer 7 · What did the shorter notice lose? { #layer-7-back-to-the-surface }

The app turns the selected tokens back into text. “Library closed Monday” keeps the day. Does it say the closure lasts **all day**? If readers need that detail, put it back.

Try these three checks in your next chat.

1. **Check the context.** If the original sentence is missing, provide it again before asking for a shorter version.
2. **Check the facts.** A model can produce a plausible but false claim (a hallucination), especially when evidence is missing. Compare the wording with the notice and verify the actual closure against the library’s opening hours.
3. **Check the limits.** For a local model, measure generation speed, available video memory and temperature. For an online service, check how much of your quota you’ve used in the current rolling period.

You can do these checks without memorising a circuit diagram. Start at the layer that could explain what you observed.

## Further Reading

A model can complete a sentence without knowing who should have access to your network. [Check a router rule before you use it](conscious-delegation.md).

- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md)
- [Context-Burn & Quota Simulator](../interactive/context-burn-simulator.md)
