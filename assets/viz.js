/* ==========================================================
   Tiny 2-D plotting helper used by the interactive figures.
   Plane: world-coordinate canvas with grid, arrows, dragging.
   ========================================================== */
(function () {
  "use strict";
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  class Plane {
    /* opts: xmin,xmax,ymin,ymax (world), height (css px), equal (keep aspect) */
    constructor(canvas, opts) {
      this.c = canvas; this.ctx = canvas.getContext("2d");
      this.o = Object.assign({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, height: 360, equal: true, gridStep: 1 }, opts);
      this.handles = []; this.drag = null; this.draw = () => {};
      this.colors();
      new ResizeObserver(() => this.resize()).observe(canvas);
      window.addEventListener("dlfs-theme", () => { this.colors(); this.render(); });
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { this.colors(); this.render(); });
      this.bindPointer();
      this.resize();
    }
    colors() {
      this.col = { grid: css("--viz-grid"), axis: css("--viz-axis"), text: css("--text"), muted: css("--muted"),
        a: css("--viz-a"), b: css("--viz-b"), c: css("--viz-c"), d: css("--viz-d"), surface: css("--surface") };
    }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.c.clientWidth || 400;
      let h = this.o.height;
      if (this.o.equal) h = Math.min(this.o.height, w * (this.o.ymax - this.o.ymin) / (this.o.xmax - this.o.xmin));
      this.c.style.height = h + "px";
      this.c.width = w * dpr; this.c.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
      // when equal, widen x-range to keep square units
      if (this.o.equal) {
        const cy = (this.o.ymin + this.o.ymax) / 2, cx = (this.o.xmin + this.o.xmax) / 2;
        const ppu = Math.min(w / (this.o.xmax - this.o.xmin), h / (this.o.ymax - this.o.ymin));
        this.view = { xmin: cx - w / 2 / ppu, xmax: cx + w / 2 / ppu, ymin: cy - h / 2 / ppu, ymax: cy + h / 2 / ppu };
      } else this.view = { xmin: this.o.xmin, xmax: this.o.xmax, ymin: this.o.ymin, ymax: this.o.ymax };
      this.render();
    }
    X(x) { const v = this.view; return (x - v.xmin) / (v.xmax - v.xmin) * this.W; }
    Y(y) { const v = this.view; return this.H - (y - v.ymin) / (v.ymax - v.ymin) * this.H; }
    inv(px, py) { const v = this.view; return [v.xmin + px / this.W * (v.xmax - v.xmin), v.ymin + (this.H - py) / this.H * (v.ymax - v.ymin)]; }
    render() { if (!this.W) return; this.ctx.clearRect(0, 0, this.W, this.H); this.draw(this); }

    grid(step) {
      step = step || this.o.gridStep;
      const { ctx } = this, v = this.view;
      ctx.lineWidth = 1; ctx.strokeStyle = this.col.grid; ctx.beginPath();
      for (let x = Math.ceil(v.xmin / step) * step; x <= v.xmax; x += step) { ctx.moveTo(this.X(x), 0); ctx.lineTo(this.X(x), this.H); }
      for (let y = Math.ceil(v.ymin / step) * step; y <= v.ymax; y += step) { ctx.moveTo(0, this.Y(y)); ctx.lineTo(this.W, this.Y(y)); }
      ctx.stroke();
      ctx.strokeStyle = this.col.axis; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(this.X(0), 0); ctx.lineTo(this.X(0), this.H); ctx.moveTo(0, this.Y(0)); ctx.lineTo(this.W, this.Y(0)); ctx.stroke();
    }
    ticks(stepX, stepY, fmt) {
      const { ctx } = this, v = this.view; fmt = fmt || ((n) => +n.toFixed(2));
      ctx.fillStyle = this.col.muted; ctx.font = "11px 'Source Sans 3', system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let x = Math.ceil(v.xmin / stepX) * stepX; x <= v.xmax; x += stepX) if (Math.abs(x) > 1e-9) ctx.fillText(fmt(x), this.X(x), Math.min(this.H - 12, Math.max(2, this.Y(0) + 3)));
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      for (let y = Math.ceil(v.ymin / stepY) * stepY; y <= v.ymax; y += stepY) if (Math.abs(y) > 1e-9) ctx.fillText(fmt(y), Math.max(2, Math.min(this.W - 28, this.X(0) + 4)), this.Y(y));
    }
    line(x0, y0, x1, y1, color, w, dash) {
      const { ctx } = this; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(this.X(x0), this.Y(y0)); ctx.lineTo(this.X(x1), this.Y(y1)); ctx.stroke(); ctx.restore();
    }
    // infinite line through origin along direction (dx,dy)
    span(dx, dy, color, w, dash) { const L = 1000; this.line(-dx * L, -dy * L, dx * L, dy * L, color, w, dash); }
    arrow(x0, y0, x1, y1, color, label, w) {
      const { ctx } = this; w = w || 2.5;
      const X0 = this.X(x0), Y0 = this.Y(y0), X1 = this.X(x1), Y1 = this.Y(y1);
      const ang = Math.atan2(Y1 - Y0, X1 - X0), len = Math.hypot(X1 - X0, Y1 - Y0), hl = Math.min(12, len * 0.4);
      ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1 - Math.cos(ang) * hl * 0.6, Y1 - Math.sin(ang) * hl * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X1, Y1);
      ctx.lineTo(X1 - hl * Math.cos(ang - 0.4), Y1 - hl * Math.sin(ang - 0.4));
      ctx.lineTo(X1 - hl * Math.cos(ang + 0.4), Y1 - hl * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
      if (label) { ctx.font = "600 13px 'Source Sans 3', system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.fillText(label, X1 + 6, Y1 - 4); }
      ctx.restore();
    }
    dot(x, y, color, r, label) {
      const { ctx } = this; ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(this.X(x), this.Y(y), r || 4, 0, 7); ctx.fill();
      if (label) { ctx.font = "12px 'Source Sans 3', system-ui"; ctx.fillText(label, this.X(x) + 6, this.Y(y) - 6); } ctx.restore();
    }
    poly(pts, fill, stroke, w) {
      const { ctx } = this; ctx.save(); ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y))));
      ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.5; ctx.stroke(); } ctx.restore();
    }
    path(pts, color, w, dash) {
      const { ctx } = this; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 2; if (dash) ctx.setLineDash(dash); ctx.beginPath();
      let pen = false;
      pts.forEach(([x, y]) => { if (!isFinite(y)) { pen = false; return; } pen ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y)); pen = true; });
      ctx.stroke(); ctx.restore();
    }
    fn(f, color, w, n) { const v = this.view; n = n || 300; const pts = []; for (let i = 0; i <= n; i++) { const x = v.xmin + (v.xmax - v.xmin) * i / n; pts.push([x, f(x)]); } this.path(pts, color, w); }
    text(s, x, y, color, align) { const { ctx } = this; ctx.save(); ctx.fillStyle = color || this.col.text; ctx.font = "13px 'Source Sans 3', system-ui"; ctx.textAlign = align || "left"; ctx.fillText(s, this.X(x), this.Y(y)); ctx.restore(); }
    /* banded contour heat-map of f(x,y); bands spaced in log scale when log=true */
    heat(f, opts) {
      opts = Object.assign({ cell: 4, bands: 14, log: true }, opts);
      const { ctx } = this, cs = opts.cell, vals = [];
      let lo = Infinity, hi = -Infinity;
      for (let py = 0; py < this.H; py += cs) for (let px = 0; px < this.W; px += cs) {
        const [x, y] = this.inv(px + cs / 2, py + cs / 2); let v = f(x, y);
        if (opts.log) v = Math.log(1e-3 + v - (opts.min || 0)); vals.push(v); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      }
      const base = this.col.a; let i = 0;
      for (let py = 0; py < this.H; py += cs) for (let px = 0; px < this.W; px += cs) {
        const t = (vals[i++] - lo) / (hi - lo + 1e-12), band = Math.floor(t * opts.bands) / opts.bands;
        ctx.fillStyle = this.alpha(base, 0.06 + 0.5 * (1 - band) * (Math.floor(t * opts.bands) % 2 ? 0.75 : 1));
        ctx.fillRect(px, py, cs, cs);
      }
    }
    alpha(color, a) { // hex -> rgba
      if (color.startsWith("#") && color.length === 7) { const n = parseInt(color.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
      return color;
    }

    /* draggable handles: {get:()=>[x,y], set:(x,y)=>void, snap?:number} */
    addHandle(h) { this.handles.push(h); }
    bindPointer() {
      const pos = (e) => { const r = this.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      this.c.addEventListener("pointerdown", (e) => {
        const [px, py] = pos(e); let best = null, bd = 18;
        this.handles.forEach((h) => { const [x, y] = h.get(); const d = Math.hypot(this.X(x) - px, this.Y(y) - py); if (d < bd) { bd = d; best = h; } });
        if (best) { this.drag = best; this.c.setPointerCapture(e.pointerId); e.preventDefault(); }
      });
      this.c.addEventListener("pointermove", (e) => {
        const [px, py] = pos(e);
        if (!this.drag) {
          const near = this.handles.some((h) => { const [x, y] = h.get(); return Math.hypot(this.X(x) - px, this.Y(y) - py) < 18; });
          this.c.style.cursor = near ? "grab" : "default"; return;
        }
        let [x, y] = this.inv(px, py); const s = this.drag.snap;
        if (s) { x = Math.round(x / s) * s; y = Math.round(y / s) * s; }
        this.drag.set(x, y); this.render();
      });
      const up = () => (this.drag = null);
      this.c.addEventListener("pointerup", up); this.c.addEventListener("pointercancel", up);
    }
  }
  window.Plane = Plane;
  window.cssVar = css;

  /* small linear algebra for 2x2 figures */
  window.LA2 = {
    mul(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]; },
    det(M) { return M[0][0] * M[1][1] - M[0][1] * M[1][0]; },
    // real eigenpairs of 2x2 (null if complex)
    eig(M) {
      const a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
      const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
      if (disc < -1e-12) return null;
      if (Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) { // already diagonal
        const r = [{ value: a, vec: [1, 0] }, { value: d, vec: [0, 1] }];
        return r.sort((p, q) => q.value - p.value);
      }
      const s = Math.sqrt(Math.max(0, disc)), ls = [tr / 2 + s, tr / 2 - s];
      return ls.map((l) => {
        let v;
        if (Math.abs(b) > 1e-9) v = [b, l - a];
        else if (Math.abs(c) > 1e-9) v = [l - d, c];
        else v = Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1];
        const n = Math.hypot(v[0], v[1]); return { value: l, vec: [v[0] / n, v[1] / n] };
      });
    },
    // SVD of 2x2 via eigen of A^T A
    svd(M) {
      const AtA = [[M[0][0] ** 2 + M[1][0] ** 2, M[0][0] * M[0][1] + M[1][0] * M[1][1]],
                   [M[0][0] * M[0][1] + M[1][0] * M[1][1], M[0][1] ** 2 + M[1][1] ** 2]];
      const e = this.eig(AtA) || [];
      const out = e.map(({ value, vec }) => { const s = Math.sqrt(Math.max(0, value)); const Av = this.mul(M, vec); const u = s > 1e-6 ? [Av[0] / s, Av[1] / s] : null; return { s, v: vec, u }; });
      if (out[0] && !out[0].u) out[0].u = [1, 0];
      if (out[1] && !out[1].u) out[1].u = [-out[0].u[1], out[0].u[0]]; // any unit vector orthogonal to u1
      return out;
    },
  };
})();
