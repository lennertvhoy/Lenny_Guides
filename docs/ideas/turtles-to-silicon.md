# Turtles All the Way Down: From ChatGPT to Logic Gates

> *"I love abstraction... But I need to understand the abstraction: what are we abstracting, exactly? From ChatGPT to logic gates to vectors and back again: turtles all the way down."*
> — From the May 2024 *"WhAI, What, Where?"* draft

Most explanations of modern AI make one of two mistakes. Either they treat a chat window like a thinking person in a box, or they open with matrix calculus and lose anyone who just wanted a working mental model.

The rule in this essay is **gut feeling before formulas**. You do not need to memorize backpropagation equations to stop treating LLMs like magic, just like you do not need to design a compiler to understand what a shell does when you press Enter. You only need to peel back each layer far enough to see what it actually moves, stores, and trades off.

## The Complete Stack (Round-Trip)

```mermaid
flowchart TD
    L1["1. Chat UI & Agent Runtime<br/>(HTTP loop, system prompt, tools, history replay)"]
    L2["2. Tokenizer<br/>(Text sliced into subword integer IDs)"]
    L3["3. Embeddings & Geometry<br/>(IDs looked up as dense float vectors)"]
    L4["4. Transformer Layers & Attention<br/>(Q/K/V context weighting + MLPs -> next-token probs)"]
    L5["5. Matrix Math & GPU Kernels<br/>(GEMM/GEMV streaming weights from VRAM)"]
    L6["6. Logic Gates & Silicon<br/>(ISA micro-ops, MAC units, transistors, watts & heat)"]
    L7["7. The Return Trip<br/>(Sampled token -> decoded text -> human judgment)"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7
    L7 -.->|"Next token / next turn"| L1
```

---

## Layer 1: The Chat Box & "Goldfish With PhDs"

Start at the browser tab or terminal CLI. When you send a message and the assistant "remembers" what you said ten minutes ago, nothing inside the model is holding a conversation in working memory.

An LLM API endpoint is **stateless**. Between your second and third message, the model forgets you existed. Every apparent memory is an illusion built by the **scaffolding** around it:

- Your client takes the system prompt, tool definitions, retrieved files, and the entire chat transcript so far, and sends all of it in a single fresh HTTP payload.
- Because context windows are finite, older turns get dropped or summarized by another prompt.
- On their own, weights behave like **goldfish with PhDs**: vast static knowledge frozen at training time, zero persistent continuity unless plain files, databases, or harnesses inject state back into the next prompt.

## Layer 2: Tokens, Not Words

Before the neural network touches a single byte of your prompt, a **tokenizer** (usually Byte-Pair Encoding) slices your text into chunks and swaps each chunk for an integer ID from a fixed vocabulary (typically 32k to 128k entries).

Common English words get one ID; rare words, code symbols, indentation, and non-English words get split into fragments. The model **never sees characters**. That explains several quirks people mistake for "intelligence gaps":

- Counting the letters in a word fails because the model received one opaque integer, not five letters.
- Trailing spaces, weird Unicode quotes, or minified JSON change token boundaries completely, shifting how the model routes patterns.
- Every token costs compute and KV-cache memory, which is why stripping HTML navigation noise before feeding documents to a model matters so much ([Ideas Vault](ideas-and-open-problems.md)).

## Layer 3: Embeddings — Turning Words Into Coordinates

Computers cannot multiply word #15496 meaningfully by anything; an ID is just an arbitrary dictionary row. So the first matrix inside the model is an **embedding lookup table**.

Each integer ID pulls out a long list of floating-point numbers—a vector with thousands of dimensions. Think of it as assigning every token fragment a coordinate in a vast geometric room where tokens used in similar contexts sit closer together, and directions encode relationships (plural vs. singular, code syntax vs. prose, formal vs. casual).

Once text becomes a stack of vectors, everything from here down is arithmetic.

## Layer 4: Transformer Attention — Routing Context

A word like `"bank"` or `"run"` means different things depending on the tokens around it. That is what **self-attention** resolves across dozens of stacked layers:

1. Each token vector projects into three roles: a **Query** (*what am I looking for?*), a **Key** (*what do I offer?*), and a **Value** (*what signal do I pass forward if matched?*).
2. Comparing every Query against prior Keys produces attention weights—literally deciding how strongly `"it"` in token 40 should pull information from `"server"` in token 4.
3. After attention mixes context across positions, a feed-forward network (MLP) transforms each position independently, adding the result back onto a running **residual stream**.

Repeat that block 32, 64, or 80+ times. At the final layer, the last token's vector is multiplied against the vocabulary matrix to produce a probability score for every possible next token. A sampler picks one token (greedily or with temperature/top-p randomness), appends it to the sequence, **and runs the entire forward pass again** for the next token.

Notice what is *not* there: there is no separate truth-checker, no world simulator, and no internal alarm when the model guesses. It emits the statistically plausible next token whether it is right or fabricating a dead systemd unit's timestamp.

## Layer 5: Matrix Multiplication & GPU Kernels

To a GPU, "thinking" is almost entirely large matrix multiplications (`GEMM` during prompt ingestion, `GEMV` during one-token-at-a-time generation) running over billions of 16-bit, 8-bit, or 4-bit floats.

Here is the hardware bottleneck that surprises most software developers: **generating text is usually memory-bandwidth bound, not compute bound.**

Every time the model emits *one single token*, the GPU has to stream tens of gigabytes of model weights from VRAM (HBM or GDDR6) through its compute units, perform relatively few math operations per weight, and write one new slice to the **KV cache** (the stored Keys and Values of earlier tokens so they do not have to be recomputed).

That is why:
- Quantizing a model from FP16 to Q4 speeds up local tokens/sec dramatically—not because 4-bit math is magical, but because you cut VRAM traffic in half or a quarter.
- Frameworks in Python (`PyTorch`, `llama.cpp`, `ROCm`/`HIP`, `CUDA`) exist to fuse operations into tight **GPU kernels** so thousands of execution threads stay fed instead of stalling on memory reads.

## Layer 6: Logic Gates, Silicon, and Heat

Strip away the GPU kernel and you hit instruction scheduling, hardware multiply-accumulate (MAC) units, and SRAM caches—millions of tiny switches built out of NAND, NOR, and flip-flop logic gates etched onto silicon.

Every floating-point addition inside an attention head flips physical CMOS transistors between voltage states at gigahertz frequencies. Every state change moves charge, overcomes resistance, and turns electrical power into heat.

This is not poetry; it shows up in diagnostics. When a local GPU hits a 38 °C edge-to-hotspot delta (65 °C edge, 103 °C hotspot) because thermal paste dried out, or when system RAM runs at JEDEC 4800 MT/s instead of its rated EXPO 6000 MT/s profile, "AI performance" drops for purely physical reasons. At the bottom turtle, software abstractions are constrained by thermodynamics and copper traces.

## Layer 7: Back to the Surface — Where Syntax Meets Judgment

Follow the stack back up: flipped transistors execute matrix kernels -> kernels update residual vectors -> vectors sample one subword token -> a stateless API streams JSON chunks -> a runner writes a file or runs a test -> a human reads the diff.

Why bother tracing all six layers down?

1. **You stop expecting magic from prompts.** Knowing the model is a stateless next-token sampler with a finite context window explains immediately why prompt-only security rules fail and why external verifiers, plain-text state files, and policy gates matter ([Conscious Delegation](../essays/conscious-delegation.md)).
2. **You stop mystifying failures.** Hallucinations are not "lying personalities"—they are high-probability continuations when ground-truth evidence is missing from context.
3. **You respect the physical machine.** Local inference speed, VRAM budgets, thermal headroom, and quota windows become concrete engineering variables rather than vague cloud mysteries.

Abstraction lets us build fast without memorizing gate layouts. Understanding what lies underneath lets us notice the exact moment an abstraction starts leaking.

---

## Further Reading

- [4 Years of Field Notes (2022–2026)](field-notes-and-history.md)
- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md)
- [Local vs. Cloud Routing](../local-ai/local-vs-cloud-routing.md)
- [The Last Light](../book/index.md)
