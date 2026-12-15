# Deep Learning from Scratch

**Math, intuition and code — from vectors to Transformers to your first research project.**

## What it is

A complete, self-paced course that teaches deep learning from first principles. It starts with the linear algebra behind every neural network, builds up the calculus and probability that explain *why* training works, and then turns that foundation into working models, first in NumPy and then in PyTorch.

Every topic follows the same four steps:

1. **Intuition**: the picture to keep in your head, often as an interactive figure you can drag and explore.
2. **Math**: defined precisely and derived step by step, never just stated.
3. **Code**: a short program that makes the idea concrete and that you can run and modify.
4. **Check**: a math, code or reflection exercise with a worked answer, so you can verify what you have learned before moving on.

### The path

| Module | Topic | You come away able to… |
|---|---|---|
| 01 | Linear algebra | see matrices as transformations; compute and *explain* eigenvectors, SVD and PCA; reason fluently about tensor shapes |
| 02 | Calculus & gradients | backpropagate by hand and build a small automatic-differentiation engine |
| 03 | Probability & information | derive MSE and cross-entropy from maximum likelihood; understand softmax, entropy and KL divergence |
| 04 | Neural networks from scratch | implement, gradient-check and train a multi-layer network without a framework |
| 05 | Training deep networks | choose and explain optimisers, initialisation, normalisation and regularisation; debug models that fail silently |
| 06 | PyTorch | write a complete, reusable training and evaluation pipeline |
| 07 | Architectures | implement convolutions, LSTMs, attention and a small GPT, and know when to reach for each |
| 08 | From paper to code | read papers efficiently, translate equations into tested code, and design experiments that hold up |

## Why it exists

Deep learning research is hard to approach from two directions at once. Mathematical texts often skip the code, and coding tutorials often skip the math, so learners end up able to *run* models without understanding them, or able to follow derivations without being able to build anything.

This course connects the two throughout. Each equation is tied to the lines of code that implement it, and each piece of code is tied to the math that justifies it. The aim is confidence rather than just familiarity: when you meet notation like $\sigma(W\mathbf{x}+\mathbf{b})$, a new loss function or an unfamiliar architecture in a paper, you should know how to take it apart, check it, and build it.

## Who it is for

- **Complete beginners** to deep learning who are comfortable with basic programming (Python) and high-school algebra.
- **Returning learners** who studied machine learning years ago and need to rebuild the foundations properly.
- **Researchers and graduate students** in adjacent fields (medicine, biology, physics, engineering, social science) whose work increasingly involves deep learning models and who want to understand them rather than treat them as black boxes.
- **Practitioners** who can train models with high-level libraries but want the mathematical grounding to read papers, debug training and adapt methods to new problems.

No prior knowledge of linear algebra, calculus or probability beyond school level is assumed. Everything needed is built up from the start.

## Future work

### Ask AI: in-context help while you study

When you get stuck on a concept, you should be able to ask about it right where you are, without switching to a separate chatbot and re-explaining the context.

**Planned experience**
- Select any text (an equation, a paragraph or an exercise) and an **Ask** button appears beside it.
- A side panel opens that already knows the module, the section and the selected passage, so questions arrive with their context.
- One-click prompts: *Explain more simply*, *Show the math step by step*, *Give another example*, *Connect this to deep learning*, *Check my answer*.
- Answers render math and code in the same style as the course, with a per-section history to revisit later.
- A model picker, to switch models when one is slow or rate-limited.

**Planned approach**
- **Models:** the free trial tier of the [NVIDIA API catalog](https://build.nvidia.com/models), which offers large open models (e.g. Llama, Qwen, DeepSeek families) through an OpenAI-compatible API. The trial is rate-limited per model (users commonly report about 40 requests/minute) and is intended for study and prototyping.
- **Small local relay:** NVIDIA's API does not allow direct calls from a browser page (it sends no cross-origin permission header), so a tiny standard-library Python script will serve the course locally and forward questions to the API.
- **Key safety:** the API key stays in an environment variable on the learner's machine and never appears in the pages.
- **Optional offline mode:** a local model through Ollama, for fully private use without an internet connection.

## Built on

The explanations are original, but their structure is informed by widely recommended resources, each cited in the relevant module: 3Blue1Brown's *Essence of Linear Algebra* and *Essence of Calculus*; Deisenroth, Faisal & Ong, *Mathematics for Machine Learning*; Goodfellow, Bengio & Courville, *Deep Learning*; *Dive into Deep Learning*; Gilbert Strang's MIT 18.06; Stanford CS231n; Simon Prince, *Understanding Deep Learning*; and Andrej Karpathy's *Neural Networks: Zero to Hero*.
