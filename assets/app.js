/* ==========================================================
   Deep Learning From Scratch — shared page behaviour
   - course navigation + per-page table of contents
   - KaTeX math, highlight.js code
   - runnable Python (NumPy) cells via Pyodide, loaded on demand
   - exercises: reveal answers, numeric checks, multiple choice
   - "mark section complete" progress saved in this browser
   ========================================================== */
(function () {
  "use strict";

  const COURSE = [
    { file: "index.html", num: "00", title: "Start here: roadmap" },
    { file: "01-linear-algebra.html", num: "01", title: "Linear algebra" },
    { file: "02-calculus.html", num: "02", title: "Calculus & gradients" },
    { file: "03-probability.html", num: "03", title: "Probability & information" },
    { file: "04-neural-nets-from-scratch.html", num: "04", title: "Neural nets from scratch" },
    { file: "05-training.html", num: "05", title: "Training deep networks" },
    { file: "06-pytorch.html", num: "06", title: "PyTorch for real work" },
    { file: "07-architectures.html", num: "07", title: "CNNs, RNNs, Transformers" },
    { file: "08-research.html", num: "08", title: "From paper to code" },
  ];
  window.DLFS_COURSE = COURSE;

  const page = (location.pathname.split("/").pop() || "index.html");
  const store = {
    get(k, d) { try { const v = localStorage.getItem("dlfs:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("dlfs:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  window.DLFS_STORE = store;

  /* ---------- theme ---------- */
  const savedTheme = store.get("theme", null);
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);
  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store.set("theme", next);
    window.dispatchEvent(new Event("dlfs-theme"));
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildChrome();
    buildCodeBlocks();
    buildExercises();
    buildCompletion();
    buildToc();
    buildPager();
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false },
        ],
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
        throwOnError: false,
      });
    }
    if (window.hljs) document.querySelectorAll(".code pre code").forEach((el) => hljs.highlightElement(el));
  });

  /* ---------- top bar + sidebar ---------- */
  function buildChrome() {
    const cur = COURSE.find((c) => c.file === page) || COURSE[0];
    const top = document.createElement("header");
    top.className = "topbar";
    top.innerHTML = `
      <button id="menuBtn" aria-label="Open menu">☰</button>
      <a class="brand" href="index.html">DL from Scratch</a>
      <span class="crumb">/ ${cur.num} · ${cur.title}</span>
      <span class="spacer"></span>
      <button id="themeBtn" title="Toggle light/dark">◐</button>`;
    document.body.prepend(top);
    top.querySelector("#themeBtn").onclick = toggleTheme;
    top.querySelector("#menuBtn").onclick = () => document.body.classList.toggle("nav-open");

    const side = document.querySelector(".sidebar");
    if (!side) return;
    const course = COURSE.map((c) =>
      `<li><a href="${c.file}" class="${c.file === page ? "current" : ""}">${c.num} · ${c.title}</a></li>`).join("");
    side.innerHTML = `<h4>Course</h4><ol class="course">${course}</ol><h4>On this page</h4><ol id="toc"></ol>`;
    side.addEventListener("click", (e) => { if (e.target.tagName === "A") document.body.classList.remove("nav-open"); });
  }

  function buildToc() {
    const toc = document.getElementById("toc");
    if (!toc) return;
    const heads = document.querySelectorAll(".content h2, .content h3");
    heads.forEach((h, i) => {
      if (!h.id) h.id = "s-" + i + "-" + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
      const li = document.createElement("li");
      li.className = h.tagName.toLowerCase();
      const sec = h.closest("section[id]");
      li.innerHTML = `<a href="#${h.id}" data-sec="${h.tagName === "H2" && sec ? sec.id : ""}">${h.textContent}</a>`;
      toc.appendChild(li);
    });
    refreshTocDone();
    const links = [...toc.querySelectorAll("a")];
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-60px 0px -75% 0px" });
    heads.forEach((h) => obs.observe(h));
  }
  function refreshTocDone() {
    const done = store.get("done:" + page, {});
    document.querySelectorAll("#toc a[data-sec]").forEach((a) => {
      a.classList.toggle("done", !!done[a.dataset.sec]);
    });
  }

  function buildPager() {
    const idx = COURSE.findIndex((c) => c.file === page);
    const content = document.querySelector(".content");
    if (idx < 0 || !content) return;
    const prev = COURSE[idx - 1], next = COURSE[idx + 1];
    const nav = document.createElement("nav");
    nav.className = "pager";
    nav.innerHTML =
      (prev ? `<a href="${prev.file}"><small>← Previous</small>${prev.num} · ${prev.title}</a>` : "<span></span>") +
      (next ? `<a class="next" href="${next.file}"><small>Next →</small>${next.num} · ${next.title}</a>` : "<span></span>");
    content.appendChild(nav);
  }

  /* ---------- code blocks ----------
     Author with:  <script type="text/code" data-lang="python" data-label="title" data-run></script>
     data-run => adds a Run button (NumPy works; PyTorch does not run in the browser). */
  function dedent(s) {
    s = s.replace(/^\n+|\s+$/g, "");
    const lines = s.split("\n");
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function buildCodeBlocks() {
    document.querySelectorAll('script[type="text/code"]').forEach((sc) => {
      const lang = sc.dataset.lang || "python";
      const src = dedent(sc.textContent);
      const runnable = sc.hasAttribute("data-run");
      const wrap = document.createElement("div");
      wrap.className = "code";
      wrap.innerHTML = `
        <div class="bar"><span class="label">${esc(sc.dataset.label || lang)}${runnable ? " · editable" : ""}</span>
          ${runnable ? '<button class="reset" title="Restore original code">reset</button><button class="run">▶ Run</button>' : ""}
          <button class="copy">copy</button></div>
        <pre><code class="language-${lang}" ${runnable ? 'contenteditable="true" spellcheck="false"' : ""}>${esc(src)}</code></pre>
        <div class="output"></div>`;
      sc.replaceWith(wrap);
      const codeEl = wrap.querySelector("code");
      wrap.querySelector(".copy").onclick = (e) => {
        navigator.clipboard && navigator.clipboard.writeText(codeEl.innerText);
        e.target.textContent = "copied"; setTimeout(() => (e.target.textContent = "copy"), 1200);
      };
      if (runnable) {
        wrap.querySelector(".run").onclick = () => runPython(codeEl.innerText, wrap.querySelector(".output"), wrap.querySelector(".run"));
        wrap.querySelector(".reset").onclick = () => {
          codeEl.textContent = src; if (window.hljs) { delete codeEl.dataset.highlighted; hljs.highlightElement(codeEl); }
          wrap.querySelector(".output").textContent = "";
        };
        codeEl.addEventListener("keydown", (e) => {
          if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "    "); }
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); wrap.querySelector(".run").click(); }
        });
      }
    });
  }

  let pyodidePromise = null;
  function loadPyodideOnce(out) {
    if (pyodidePromise) return pyodidePromise;
    out.textContent = "Loading Python + NumPy in your browser (first run only, ~10–20 s)…";
    pyodidePromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
      s.onload = async () => {
        try {
          const py = await loadPyodide();
          await py.loadPackage("numpy");
          resolve(py);
        } catch (e) { reject(e); }
      };
      s.onerror = () => reject(new Error("Could not load Pyodide (are you offline?). Copy the code into Python/Colab instead."));
      document.head.appendChild(s);
    });
    return pyodidePromise;
  }
  async function runPython(code, out, btn) {
    btn.disabled = true; btn.textContent = "running…";
    let buf = "";
    try {
      const py = await loadPyodideOnce(out);
      out.classList.remove("err");
      py.setStdout({ batched: (s) => (buf += s + "\n") });
      py.setStderr({ batched: (s) => (buf += s + "\n") });
      await py.loadPackagesFromImports(code);
      const r = await py.runPythonAsync(code);
      if (r !== undefined && r !== null) buf += String(r);
      out.textContent = buf || "(ran — no output. Add print(...) to see values.)";
    } catch (e) {
      out.classList.add("err");
      out.textContent = buf + String(e.message || e).split("\n").slice(-6).join("\n");
    }
    btn.disabled = false; btn.textContent = "▶ Run";
  }

  /* ---------- exercises ---------- */
  function buildExercises() {
    const labels = { math: "Math check", code: "Code check", reflect: "Reflect", mixed: "Math + code" };
    document.querySelectorAll(".exercise").forEach((ex) => {
      const kind = ex.dataset.kind || "math";
      const tag = document.createElement("span");
      tag.className = "tag " + kind;
      tag.textContent = "✎ " + (labels[kind] || "Exercise");
      ex.prepend(tag);
      ex.querySelectorAll("details > summary:empty").forEach((s) => (s.textContent = "Show answer & explanation"));
    });
    // numeric answer boxes: <span class="quiz" data-answer="2.5" data-tol="0.01" data-label="det(A) ="></span>
    document.querySelectorAll(".quiz").forEach((q) => {
      const answers = q.dataset.answer.split("|").map(Number);
      const tol = Number(q.dataset.tol || 1e-3);
      q.innerHTML = `<span>${q.dataset.label || "Your answer:"}</span><input type="text" inputmode="decimal" placeholder="number"><button class="btn">Check</button><span class="fb"></span>`;
      const inp = q.querySelector("input"), fb = q.querySelector(".fb");
      const check = () => {
        let v = inp.value.trim();
        if (/^-?\d+(\.\d+)?\/\d+(\.\d+)?$/.test(v)) { const [a, b] = v.split("/").map(Number); v = a / b; }
        v = Number(v);
        const ok = !isNaN(v) && answers.some((a) => Math.abs(v - a) <= tol * Math.max(1, Math.abs(a)));
        fb.textContent = ok ? "✓ Correct" : "✗ Not quite — try again or open the answer";
        fb.className = "fb " + (ok ? "ok" : "no");
      };
      q.querySelector("button").onclick = check;
      inp.addEventListener("keydown", (e) => e.key === "Enter" && check());
    });
    // multiple choice: <div class="mcq" data-answer="1"><label><input type="radio">…</label>…</div>
    document.querySelectorAll(".mcq").forEach((m, mi) => {
      const ans = Number(m.dataset.answer);
      m.querySelectorAll("label").forEach((lab, i) => {
        const r = lab.querySelector("input");
        r.name = "mcq" + mi;
        r.onchange = () => {
          m.querySelectorAll("label").forEach((l) => l.classList.remove("ok", "no"));
          lab.classList.add(i === ans ? "ok" : "no");
        };
      });
    });
  }

  /* ---------- completion ---------- */
  function buildCompletion() {
    const secs = document.querySelectorAll(".content section[id]");
    store.set("count:" + page, secs.length);
    const done = store.get("done:" + page, {});
    secs.forEach((sec) => {
      const row = document.createElement("div");
      row.className = "complete-row";
      const b = document.createElement("button");
      b.className = "complete-btn";
      const paint = () => { b.classList.toggle("done", !!done[sec.id]); b.textContent = done[sec.id] ? "✓ Section complete" : "Mark section complete"; };
      b.onclick = () => { done[sec.id] = !done[sec.id]; store.set("done:" + page, done); paint(); refreshTocDone(); };
      paint();
      row.appendChild(b);
      sec.appendChild(row);
    });
  }
})();
