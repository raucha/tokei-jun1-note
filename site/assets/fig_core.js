// Shared mathematical functions and lightweight SVG plotting helpers for interactive textbook figures.
window.StatBook = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const COLORS = {
    navy: "#224b7a",
    navyFill: "rgba(34, 75, 122, 0.16)",
    red: "#b53d2d",
    redFill: "rgba(181, 61, 45, 0.22)",
    green: "#2a6b48",
    greenFill: "rgba(42, 107, 72, 0.18)",
    amber: "#9e6b18",
    amberFill: "rgba(158, 107, 24, 0.18)",
    gray: "#7b828a",
    grid: "#e5e1d8",
    axis: "#3a3f45",
    ink: "#1e2226",
  };

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function svg(w, h, viewBox) {
    return el("svg", {
      viewBox: viewBox || `0 0 ${w} ${h}`,
      width: w,
      height: h,
      style: "font-family: inherit; user-select: none;",
    });
  }

  function text(parent, x, y, content, opts) {
    const t = el(
      "text",
      Object.assign(
        { x, y, fill: COLORS.ink, "font-size": 11, "text-anchor": "middle" },
        opts || {}
      ),
      parent
    );
    t.textContent = content;
    return t;
  }

  // Coordinate mapper for 2D plots
  function makePlot(w, h, pad, xDomain, yDomain) {
    const p = Object.assign({ l: 48, r: 18, t: 18, b: 36 }, pad || {});
    const pw = w - p.l - p.r;
    const ph = h - p.t - p.b;
    const sx = (x) => p.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * pw;
    const sy = (y) => p.t + ph - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * ph;
    const ix = (px) => xDomain[0] + ((px - p.l) / pw) * (xDomain[1] - xDomain[0]);
    const iy = (py) => yDomain[0] + ((p.t + ph - py) / ph) * (yDomain[1] - yDomain[0]);
    return { w, h, p, pw, ph, sx, sy, ix, iy, xDomain, yDomain };
  }

  function drawAxes(parent, plot, opts) {
    const o = Object.assign({ xTicks: 5, yTicks: 4, xLabel: "", yLabel: "", xFmt: null, yFmt: null }, opts || {});
    const { p, pw, ph, sx, sy, xDomain, yDomain } = plot;
    // Grid & ticks
    if (o.xTicks > 0) {
      for (let i = 0; i <= o.xTicks; i++) {
        const val = xDomain[0] + (i / o.xTicks) * (xDomain[1] - xDomain[0]);
        const gx = sx(val);
        el("line", { x1: gx, y1: p.t, x2: gx, y2: p.t + ph, stroke: COLORS.grid, "stroke-width": 1 }, parent);
        const label = o.xFmt ? o.xFmt(val) : Number(val.toFixed(2)).toString();
        text(parent, gx, p.t + ph + 15, label, { fill: COLORS.gray, "font-size": 10 });
      }
    }
    if (o.yTicks > 0) {
      for (let i = 0; i <= o.yTicks; i++) {
        const val = yDomain[0] + (i / o.yTicks) * (yDomain[1] - yDomain[0]);
        const gy = sy(val);
        el("line", { x1: p.l, y1: gy, x2: p.l + pw, y2: gy, stroke: COLORS.grid, "stroke-width": 1 }, parent);
        const label = o.yFmt ? o.yFmt(val) : Number(val.toFixed(2)).toString();
        text(parent, p.l - 7, gy + 3.5, label, { fill: COLORS.gray, "font-size": 10, "text-anchor": "end" });
      }
    }
    // Axes lines
    el("line", { x1: p.l, y1: p.t + ph, x2: p.l + pw, y2: p.t + ph, stroke: COLORS.axis, "stroke-width": 1.2 }, parent);
    el("line", { x1: p.l, y1: p.t, x2: p.l, y2: p.t + ph, stroke: COLORS.axis, "stroke-width": 1.2 }, parent);
    if (o.xLabel) text(parent, p.l + pw / 2, plot.h - 4, o.xLabel, { "font-size": 11, fill: COLORS.ink });
    if (o.yLabel) {
      text(parent, 13, p.t + ph / 2, o.yLabel, {
        "font-size": 11,
        fill: COLORS.ink,
        transform: `rotate(-90 13 ${p.t + ph / 2})`,
      });
    }
  }

  function curvePath(plot, pts) {
    if (!pts.length) return "";
    return pts.map((pt, i) => `${i === 0 ? "M" : "L"}${plot.sx(pt[0]).toFixed(2)},${plot.sy(pt[1]).toFixed(2)}`).join(" ");
  }

  function areaPath(plot, pts, baselineY) {
    if (!pts.length) return "";
    const by = plot.sy(baselineY === undefined ? 0 : baselineY).toFixed(2);
    const firstX = plot.sx(pts[0][0]).toFixed(2);
    const lastX = plot.sx(pts[pts.length - 1][0]).toFixed(2);
    return `M${firstX},${by} ` + pts.map((pt) => `L${plot.sx(pt[0]).toFixed(2)},${plot.sy(pt[1]).toFixed(2)}`).join(" ") + ` L${lastX},${by} Z`;
  }

  // Math utilities
  function logGamma(z) {
    const g = 7;
    const c = [
      0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = c[0];
    for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function logChoose(n, k) {
    if (k < 0 || k > n) return -Infinity;
    return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
  }

  function erf(x) {
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
    return sign * y;
  }

  function normPdf(x, mu = 0, sd = 1) {
    const z = (x - mu) / sd;
    return Math.exp(-0.5 * z * z) / (Math.sqrt(2 * Math.PI) * sd);
  }

  function normCdf(x, mu = 0, sd = 1) {
    return 0.5 * (1 + erf((x - mu) / (sd * Math.SQRT2)));
  }

  // Acklam's rational approximation for inverse normal CDF
  function normInv(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pLow = 0.02425, pHigh = 1 - pLow;
    let q, r;
    if (p < pLow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else if (p <= pHigh) {
      q = p - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
  }

  function gammaPdf(x, alpha, beta) {
    if (x <= 0) return 0;
    return Math.exp(alpha * Math.log(beta) - logGamma(alpha) + (alpha - 1) * Math.log(x) - beta * x);
  }

  function chi2Pdf(x, df) {
    return gammaPdf(x, df / 2, 0.5);
  }

  function tPdf(x, df) {
    return Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (x * x) / df));
  }

  function fPdf(x, d1, d2) {
    if (x <= 0) return 0;
    const lg = logGamma((d1 + d2) / 2) - logGamma(d1 / 2) - logGamma(d2 / 2);
    return Math.exp(lg + (d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(x) - ((d1 + d2) / 2) * Math.log(1 + (d1 / d2) * x));
  }

  function betaPdf(x, a, b) {
    if (x <= 0 || x >= 1) return 0;
    return Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x));
  }

  function binomPmf(k, n, p) {
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }

  function poisPmf(k, lam) {
    if (k < 0) return 0;
    if (lam === 0) return k === 0 ? 1 : 0;
    return Math.exp(k * Math.log(lam) - lam - logGamma(k + 1));
  }

  // Numerical integration via Simpson's rule
  function integrate(fn, a, b, steps = 200) {
    if (b <= a) return 0;
    const n = steps % 2 === 0 ? steps : steps + 1;
    const h = (b - a) / n;
    let s = fn(a) + fn(b);
    for (let i = 1; i < n; i++) {
      s += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return (s * h) / 3;
  }

  // Bisection quantile finder for continuous CDF
  function findQuantile(cdfFn, target, lo, hi, iters = 45) {
    let a = lo, b = hi;
    for (let i = 0; i < iters; i++) {
      const m = 0.5 * (a + b);
      if (cdfFn(m) < target) a = m;
      else b = m;
    }
    return 0.5 * (a + b);
  }

  function chi2Cdf(x, df) {
    if (x <= 0) return 0;
    return Math.min(1, integrate((u) => chi2Pdf(u, df), 1e-6, x, 240));
  }

  function tCdf(x, df) {
    if (x === 0) return 0.5;
    const area = integrate((u) => tPdf(u, df), 0, Math.abs(x), 200);
    return x > 0 ? Math.min(1, 0.5 + area) : Math.max(0, 0.5 - area);
  }

  function fCdf(x, d1, d2) {
    if (x <= 0) return 0;
    return Math.min(1, integrate((u) => fPdf(u, d1, d2), 1e-6, x, 240));
  }

  // Deterministic PRNG (Mulberry32) so figures are reproducible & resettable
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randNorm(rng) {
    const u1 = Math.max(1e-12, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  // DOM helpers for widget controls
  function mountFigure(containerId, title, caption, builder) {
    const root = document.getElementById(containerId);
    if (!root) return;
    root.innerHTML = "";
    root.className = "interactive-fig";

    const header = document.createElement("div");
    header.className = "fig-header";
    header.innerHTML = `<span class="fig-title">${title}</span><span class="fig-tag">インタラクティブ図</span>`;
    root.appendChild(header);

    const controls = document.createElement("div");
    controls.className = "fig-controls";
    root.appendChild(controls);

    const stage = document.createElement("div");
    stage.className = "fig-stage";
    root.appendChild(stage);

    const metrics = document.createElement("div");
    metrics.className = "fig-metrics";
    root.appendChild(metrics);

    if (caption) {
      const cap = document.createElement("div");
      cap.className = "fig-caption";
      cap.textContent = caption;
      root.appendChild(cap);
    }

    builder({ root, controls, stage, metrics });
  }

  function addSlider(controls, label, min, max, step, value, fmt, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "fig-control";
    const id = "sl-" + Math.random().toString(36).slice(2, 8);
    const lb = document.createElement("label");
    lb.htmlFor = id;
    lb.textContent = label;
    const inp = document.createElement("input");
    inp.type = "range";
    inp.id = id;
    inp.min = min;
    inp.max = max;
    inp.step = step;
    inp.value = value;
    const val = document.createElement("span");
    val.className = "fig-val";
    const show = (v) => (val.textContent = fmt ? fmt(v) : String(v));
    show(Number(value));
    inp.addEventListener("input", () => {
      const v = Number(inp.value);
      show(v);
      onChange(v);
    });
    wrap.appendChild(lb);
    wrap.appendChild(inp);
    wrap.appendChild(val);
    controls.appendChild(wrap);
    return {
      input: inp,
      setValue(v) {
        inp.value = v;
        show(Number(v));
      },
    };
  }

  function addSelect(controls, label, options, value, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "fig-control";
    const lb = document.createElement("label");
    lb.textContent = label;
    const sel = document.createElement("select");
    options.forEach(([v, textLabel]) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = textLabel;
      if (String(v) === String(value)) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => onChange(sel.value));
    wrap.appendChild(lb);
    wrap.appendChild(sel);
    controls.appendChild(wrap);
    return sel;
  }

  function addButton(controls, label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fig-btn";
    b.textContent = label;
    b.addEventListener("click", onClick);
    controls.appendChild(b);
    return b;
  }

  function setMetrics(metricsEl, pairs) {
    metricsEl.innerHTML = pairs.map(([k, v]) => `<span>${k}: <strong>${v}</strong></span>`).join("");
  }

  return {
    COLORS, el, svg, text, makePlot, drawAxes, curvePath, areaPath,
    logGamma, logChoose, erf, normPdf, normCdf, normInv,
    gammaPdf, chi2Pdf, chi2Cdf, tPdf, tCdf, fPdf, fCdf, betaPdf,
    binomPmf, poisPmf, integrate, findQuantile, makeRng, randNorm,
    mountFigure, addSlider, addSelect, addButton, setMetrics,
  };
})();
