# Deep Learning From Scratch — math, intuition and code

A self-study course in plain HTML. Open `index.html` in a browser to start.

| File | Module |
|---|---|
| `index.html` | Roadmap, study plan, progress cards |
| `01-linear-algebra.html` | Vectors → dot products → matrices as transformations → determinant → inverse/rank/least squares → **eigenvalues & eigenvectors** → **SVD** → **PCA** → tensors, broadcasting, einsum |
| `02-calculus.html` | Derivatives, chain rule, gradients, gradient descent, Jacobians, matrix calculus, backprop by hand, build-your-own autograd, Hessian |
| `03-probability.html` | Distributions, expectation/variance, Bayes, MLE → MSE/cross-entropy, softmax, entropy/KL, MAP |
| `04-neural-nets-from-scratch.html` | Linear/logistic regression, MLP, full backprop derivation, NumPy MLP, live training playground |
| `05-training.html` | SGD → AdamW, LR schedules, init, BatchNorm/LayerNorm, dropout, residuals, debugging recipe |
| `06-pytorch.html` | Tensors, autograd, nn.Module, DataLoader, reusable training template, custom gradients, AMP |
| `07-architectures.html` | CNNs (+ im2col), RNN/LSTM, attention from scratch, mini-GPT, model zoo, fine-tuning |
| `08-research.html` | Reading papers, notation decoder, equation → tested code, metrics, experiment design, capstones |

Each section has: intuition → math (derived) → code → exercise (hidden answer + answer checker).

* **▶ Run** buttons run Python + NumPy in the browser (Pyodide, ~10 MB on first use). Ctrl+Enter runs an edited cell.
* PyTorch code (modules 06–07) runs in Google Colab or a local `pip install torch torchvision`.
* Internet is needed for KaTeX (math), highlight.js and Pyodide (all loaded from CDNs).
* Progress ("Mark section complete") is stored in your browser's localStorage.

If a browser blocks scripts on `file://` pages, serve the folder instead:
`python3 -m http.server 8000` and open http://localhost:8000.
