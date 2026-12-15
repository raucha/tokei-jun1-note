// Additional inline interactive figures for Chapters 1 to 11 (22 figures)
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 1-a: Venn diagram — Addition rule & Conditional probability P(A|B)
  S.mountFigure(
    "fig-ch01-a",
    "図 1.2 ベン図で見る加法定理 P(A∪B) と条件付き確率 P(A|B)",
    "P(A), P(B), 重なり P(A∩B) を動かすと、重複分を差し引く加法定理と、標本空間を B へ絞り込む条件付き確率 P(A|B) = P(A∩B)/P(B) が連動する。",
    ({ controls, stage, metrics }) => {
      let pA = 0.45, pB = 0.40, pAB = 0.18;
      let slAB;
      const draw = () => {
        const minAB = Math.max(0, pA + pB - 1);
        const maxAB = Math.min(pA, pB);
        if (pAB < minAB) pAB = minAB;
        if (pAB > maxAB) pAB = maxAB;
        if (slAB) {
          slAB.input.min = minAB.toFixed(2);
          slAB.input.max = maxAB.toFixed(2);
          slAB.setValue(pAB);
        }
        const pUnion = pA + pB - pAB;
        const pAgB = pB > 0 ? pAB / pB : 0;
        const pInd = pA * pB;

        const W = 640, H = 205;
        const root = S.svg(W, H);
        S.el("rect", { x: 40, y: 16, width: 560, height: 170, rx: 6, fill: "#fdfcf9", stroke: C.axis, "stroke-width": 1.2 }, root);
        S.text(root, 58, 34, "Ω (確率 1.00)", { "text-anchor": "start", "font-size": 11, fill: C.gray });

        const rA = 28 + Math.sqrt(pA) * 72;
        const rB = 28 + Math.sqrt(pB) * 72;
        const overlapFrac = maxAB > 0 ? pAB / maxAB : 0;
        const maxDist = rA + rB + 12;
        const minDist = Math.abs(rA - rB) + 8;
        const dist = maxDist - overlapFrac * (maxDist - minDist);
        const cxA = 320 - dist * 0.5, cxB = 320 + dist * 0.5, cy = 104;

        S.el("circle", { cx: cxA, cy, r: rA, fill: C.navyFill, stroke: C.navy, "stroke-width": 2 }, root);
        S.el("circle", { cx: cxB, cy, r: rB, fill: C.amberFill, stroke: C.amber, "stroke-width": 2 }, root);
        S.text(root, cxA - rA * 0.35, cy + 4, `A (${pA.toFixed(2)})`, { fill: C.navy, "font-weight": 600, "font-size": 12 });
        S.text(root, cxB + rB * 0.35, cy + 4, `B (${pB.toFixed(2)})`, { fill: C.amber, "font-weight": 600, "font-size": 12 });
        if (pAB > 0.005) {
          S.text(root, (cxA + cxB) / 2, cy + 4, `A∩B=${pAB.toFixed(2)}`, { fill: C.red, "font-weight": 700, "font-size": 11 });
        }

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["P(A∪B) = P(A)+P(B)-P(A∩B)", pUnion.toFixed(2)],
          ["P(A|B) = P(A∩B)/P(B)", pAgB.toFixed(3)],
          ["独立時の積 P(A)P(B)", pInd.toFixed(3)],
          ["関係", Math.abs(pAB - pInd) < 0.015 ? "ほぼ独立" : pAB === 0 ? "排反（従属）" : "従属"],
        ]);
      };
      S.addSlider(controls, "P(A)", 0.10, 0.75, 0.05, pA, (v) => v.toFixed(2), (v) => { pA = v; draw(); });
      S.addSlider(controls, "P(B)", 0.10, 0.75, 0.05, pB, (v) => v.toFixed(2), (v) => { pB = v; draw(); });
      slAB = S.addSlider(controls, "P(A∩B)", 0.00, 0.40, 0.01, pAB, (v) => v.toFixed(2), (v) => { pAB = v; draw(); });
      draw();
    }
  );

  // Ch 1-b: Independence vs Mutual Exclusivity (2x2 probability grid)
  S.mountFigure(
    "fig-ch01-b",
    "図 1.3 独立と排反の決定的な違い（単位正方形の面積比較）",
    "独立な2事象では B が起きた後の A の割合 P(A|B) が元の P(A) と一致する。一方、排反（重なりゼロ）では B が起きた瞬間に A の確率が 0 へ落ちるため強く従属する。",
    ({ controls, stage, metrics }) => {
      let mode = "indep";
      const draw = () => {
        const pA = 0.40, pB = 0.50;
        const pAB = mode === "indep" ? pA * pB : mode === "disjoint" ? 0.0 : 0.35;
        const pAgB = pAB / pB;
        const pAgBc = (pA - pAB) / (1 - pB);

        const W = 640, H = 190;
        const root = S.svg(W, H);
        const x0 = 70, y0 = 30, bw = 240, bh = 128;
        // Left: unit square split by B / Bc vertically, A inside each
        const wB = bw * pB, wBc = bw - wB;
        S.el("rect", { x: x0, y: y0, width: wB, height: bh * pAgB, fill: C.navy, opacity: 0.82, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0, y: y0 + bh * pAgB, width: wB, height: bh * (1 - pAgB), fill: C.grid, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0 + wB, y: y0, width: wBc, height: bh * pAgBc, fill: C.navy, opacity: 0.45, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0 + wB, y: y0 + bh * pAgBc, width: wBc, height: bh * (1 - pAgBc), fill: C.grid, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.text(root, x0 + wB / 2, y0 - 8, "B (0.50)", { "font-weight": 600 });
        S.text(root, x0 + wB + wBc / 2, y0 - 8, "Bc (0.50)", { "font-weight": 600 });
        S.text(root, x0 + wB / 2, y0 + bh + 18, `P(A|B) = ${pAgB.toFixed(2)}`, { fill: C.navy, "font-weight": 600 });
        S.text(root, x0 + wB + wBc / 2, y0 + bh + 18, `P(A|Bc) = ${pAgBc.toFixed(2)}`, { fill: C.ink });

        // Right: bar comparison of P(A) vs P(A|B) vs P(A|Bc)
        const g2 = S.el("g", { transform: "translate(350,0)" }, root);
        const p2 = S.makePlot(270, H, { l: 42, r: 14, t: 24, b: 36 }, [0, 3.2], [0, 1]);
        S.drawAxes(g2, p2, { xTicks: 0, yLabel: "確率", yTicks: 4 });
        [[0.6, pA, C.gray, "P(A)"], [1.6, pAgB, C.navy, "P(A|B)"], [2.6, pAgBc, C.red, "P(A|Bc)"]].forEach(([bx, val, col, lb]) => {
          const cx = p2.sx(bx), py = p2.sy(val);
          S.el("rect", { x: cx - 22, y: py, width: 44, height: p2.sy(0) - py, fill: col, opacity: 0.8 }, g2);
          S.text(g2, cx, py - 5, val.toFixed(2), { "font-size": 10.5, fill: col, "font-weight": 600 });
          S.text(g2, cx, p2.p.t + p2.ph + 16, lb, { "font-size": 10.5 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["P(A∩B)", pAB.toFixed(2)],
          ["P(A)P(B)", (pA * pB).toFixed(2)],
          ["P(A|B) と P(A) の一致", Math.abs(pAgB - pA) < 1e-6 ? "一致（独立）" : "不一致（従属）"],
        ]);
      };
      S.addSelect(controls, "ケース選択", [["indep", "独立 (P(A∩B)=0.20)"], ["disjoint", "排反 (P(A∩B)=0.00)"], ["pos", "正の従属 (P(A∩B)=0.35)"]], mode, (v) => { mode = v; draw(); });
      draw();
    }
  );

  // Ch 2-a: Joint, Marginal, and Conditional discrete distribution slicer
  S.mountFigure(
    "fig-ch02-a",
    "図 2.2 2次元離散分布の同時確率・周辺分布・条件付き分布の切り出し",
    "行 X=0, X=1 を切り替えて条件付き分布 P(Y|X=x)（赤棒）と周辺分布 P(Y)（青棒）を比べると、X の値によって Y の分布が変わる（従属）様子が直感的に分かる。",
    ({ controls, stage, metrics }) => {
      const joint = [[0.24, 0.12, 0.04], [0.06, 0.24, 0.30]]; // rows: X=0,1; cols: Y=1,2,3
      const margY = [0, 1, 2].map((j) => joint[0][j] + joint[1][j]);
      const margX = joint.map((r) => r.reduce((a, b) => a + b, 0));
      let selX = 0;

      const draw = () => {
        const condY = joint[selX].map((p) => p / margX[selX]);
        const eY = margY.reduce((a, p, j) => a + (j + 1) * p, 0);
        const eYgX = condY.reduce((a, p, j) => a + (j + 1) * p, 0);

        const W = 640, H = 215;
        const root = S.svg(W, H);
        // Left: 2x3 probability table heatmap
        S.text(root, 145, 22, "同時確率表 P(X=x, Y=y)", { "font-weight": 600, "font-size": 11 });
        const x0 = 56, y0 = 42, cw = 62, ch = 52;
        [1, 2, 3].forEach((yv, j) => S.text(root, x0 + j * cw + cw / 2, y0 - 6, `Y=${yv}`, { "font-size": 10.5 }));
        [0, 1].forEach((xv, i) => {
          S.text(root, x0 - 16, y0 + i * ch + ch / 2 + 4, `X=${xv}`, { "font-weight": i === selX ? 700 : 400, fill: i === selX ? C.red : C.ink });
          [0, 1, 2].forEach((j) => {
            const p = joint[i][j];
            S.el("rect", {
              x: x0 + j * cw, y: y0 + i * ch, width: cw - 2, height: ch - 2,
              fill: i === selX ? C.red : C.navy, opacity: 0.12 + p * 1.4,
              stroke: i === selX ? C.red : C.borderStrong || "#bfb8a8", "stroke-width": i === selX ? 2 : 1,
            }, root);
            S.text(root, x0 + j * cw + cw / 2, y0 + i * ch + ch / 2 + 4, p.toFixed(2), { "font-weight": 600, "font-size": 11.5 });
          });
          S.text(root, x0 + 3 * cw + 22, y0 + i * ch + ch / 2 + 4, `計${margX[i].toFixed(2)}`, { "font-size": 10, fill: C.gray });
        });

        // Right: Marginal P(Y) vs Conditional P(Y|X=selX)
        const g2 = S.el("g", { transform: "translate(320,0)" }, root);
        const plot = S.makePlot(305, H, { l: 44, r: 14, t: 26, b: 36 }, [0.4, 3.6], [0, 0.72]);
        S.drawAxes(g2, plot, { xLabel: "Y", yLabel: "確率", xTicks: 3, yTicks: 4 });
        [1, 2, 3].forEach((yv, j) => {
          const cx = plot.sx(yv);
          const pm = plot.sy(margY[j]), pc = plot.sy(condY[j]);
          S.el("rect", { x: cx - 22, y: pm, width: 20, height: plot.sy(0) - pm, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.3 }, g2);
          S.el("rect", { x: cx + 2, y: pc, width: 20, height: plot.sy(0) - pc, fill: C.redFill, stroke: C.red, "stroke-width": 1.4 }, g2);
        });
        S.text(g2, 170, 14, `青: 周辺 P(Y) / 赤: 条件付き P(Y|X=${selX})`, { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["選択した行", `X = ${selX} (周辺確率 ${margX[selX].toFixed(2)})`],
          ["条件付き分布 P(Y|X)", condY.map((v) => v.toFixed(2)).join(", ")],
          ["周辺期待値 E[Y]", eY.toFixed(3)],
          [`条件付き期待値 E[Y|X=${selX}]`, eYgX.toFixed(3)],
        ]);
      };
      S.addSelect(controls, "条件付ける行 X", [["0", "X = 0 を選択"], ["1", "X = 1 を選択"]], "0", (v) => { selX = Number(v); draw(); });
      draw();
    }
  );

  // Ch 2-b: Probability Generating Function G(s) & Independent sum of dice
  S.mountFigure(
    "fig-ch02-b",
    "図 2.3 確率母関数 G(s)^m による独立和（サイコロ m 個の合計）の分布",
    "サイコロ1個の確率母関数 G(s) = (s+s²+…+s⁶)/6 を m 乗して展開した係数が、m 個の和の確率分布に厳密に一致する。m を増やすと一様→三角→鐘型へ変わる。",
    ({ controls, stage, metrics }) => {
      let m = 2;
      const draw = () => {
        // Exact polynomial power via convolution
        let pmf = [1];
        const die = [0, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6];
        for (let r = 0; r < m; r++) {
          const next = new Array(pmf.length + 6).fill(0);
          for (let i = 0; i < pmf.length; i++) {
            for (let j = 1; j <= 6; j++) next[i + j] += pmf[i] * die[j];
          }
          pmf = next;
        }
        const xMin = m, xMax = 6 * m;
        const yMax = Math.max(...pmf) * 1.18;
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [xMin - 0.6, xMax + 0.6], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: `和 S_${m} = X_1 + … + X_${m}`, yLabel: "確率 P(S_m = k)" });
        const bw = Math.max(6, Math.min(28, (plot.pw / (xMax - xMin + 1.4)) * 0.72));
        for (let k = xMin; k <= xMax; k++) {
          const py = plot.sy(pmf[k]);
          S.el("rect", { x: plot.sx(k) - bw / 2, y: py, width: bw, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.3 }, root);
        }
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["サイコロ個数 m", String(m)],
          ["期待値 G'_m(1) = 3.5m", (3.5 * m).toFixed(2)],
          ["分散 (35/12)m", ((35 / 12) * m).toFixed(2)],
          ["最頻値の確率", Math.max(...pmf).toFixed(4)],
        ]);
      };
      S.addSlider(controls, "サイコロ個数 m", 1, 5, 1, m, (v) => String(v), (v) => { m = v; draw(); });
      draw();
    }
  );

  // Ch 3-a: Uncorrelated != Independent (Y = X^2 vs Linear correlation)
  S.mountFigure(
    "fig-ch03-a",
    "図 3.2 相関係数 r の限界（線形関係と無相関・非独立の反例 Y = X²）",
    "モードを「放物線 Y = X²」に切り替えると、X から Y が完全に決まる強い従属関係があるにもかかわらず、左右対称性のせいで共分散と相関係数がほぼ 0 になる。",
    ({ controls, stage, metrics }) => {
      let mode = "quad", rho = 0.7;
      let slRho;
      const rng = S.makeRng(302);
      const z1 = Array.from({ length: 50 }, () => S.randNorm(rng));
      const z2 = Array.from({ length: 50 }, () => S.randNorm(rng));

      const draw = () => {
        if (slRho) slRho.input.parentElement.style.display = mode === "linear" ? "flex" : "none";
        const pts = [];
        if (mode === "quad") {
          for (let i = 0; i < 41; i++) {
            const x = -2.0 + (i / 40) * 4.0;
            pts.push([x, x * x - 1.5]);
          }
        } else {
          for (let i = 0; i < z1.length; i++) {
            const x = z1[i];
            const y = rho * x + Math.sqrt(Math.max(0, 1 - rho * rho)) * z2[i];
            pts.push([x, y]);
          }
        }
        const n = pts.length;
        const mx = pts.reduce((a, p) => a + p[0], 0) / n;
        const my = pts.reduce((a, p) => a + p[1], 0) / n;
        const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
        const syy = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0);
        const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
        const r = sxy / Math.sqrt(sxx * syy);

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [-3.0, 3.0], [-2.8, 3.2]);
        S.drawAxes(root, plot, { xLabel: "X", yLabel: "Y" });
        const b1 = sxy / sxx, b0 = my - b1 * mx;
        S.el("line", { x1: plot.sx(-2.8), y1: plot.sy(b0 - 2.8 * b1), x2: plot.sx(2.8), y2: plot.sy(b0 + 2.8 * b1), stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "5 3" }, root);
        pts.forEach(([x, y]) => {
          if (x >= -3 && x <= 3 && y >= -2.8 && y <= 3.2) {
            S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.8, fill: C.navy, opacity: 0.82 }, root);
          }
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["標本相関係数 r", r.toFixed(3)],
          ["独立性", mode === "quad" ? "完全従属 (Y = X² - 1.5)" : Math.abs(rho) < 0.05 ? "独立" : "線形従属"],
        ]);
      };
      S.addSelect(controls, "データ構造", [["quad", "放物線 Y = X²（無相関だが従属）"], ["linear", "2変量正規分布（線形相関）"]], mode, (v) => { mode = v; draw(); });
      slRho = S.addSlider(controls, "母相関 ρ", -0.95, 0.95, 0.05, rho, (v) => v.toFixed(2), (v) => { rho = v; draw(); });
      draw();
    }
  );

  // Ch 3-b: Jensen's Inequality E[g(X)] >= g(E[X]) for convex functions
  S.mountFigure(
    "fig-ch03-b",
    "図 3.3 イェンセンの不等式（凸関数 g(x) = x² における弦と曲線の差）",
    "2点 x1 = 0.5, x2 = 2.5 を取る確率変数の重み p = P(X=x2) を動かすと、期待値 E[X] での関数の値 g(E[X])（青点）は常に弦上の点 E[g(X)]（赤点）の下側に来る。",
    ({ controls, stage, metrics }) => {
      let p = 0.50;
      const x1 = 0.5, x2 = 2.5;
      const g = (x) => x * x;
      const draw = () => {
        const ex = (1 - p) * x1 + p * x2;
        const egx = (1 - p) * g(x1) + p * g(x2);
        const gex = g(ex);

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, 3.0], [0, 7.2]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "g(x) = x²" });
        const curve = [];
        for (let i = 0; i <= 100; i++) {
          const x = (i / 100) * 2.68;
          curve.push([x, g(x)]);
        }
        S.el("path", { d: S.curvePath(plot, curve), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        // Chord between (x1, g(x1)) and (x2, g(x2))
        S.el("line", { x1: plot.sx(x1), y1: plot.sy(g(x1)), x2: plot.sx(x2), y2: plot.sy(g(x2)), stroke: C.red, "stroke-width": 1.8, "stroke-dasharray": "5 3" }, root);
        // Vertical gap = Var(X)
        S.el("line", { x1: plot.sx(ex), y1: plot.sy(gex), x2: plot.sx(ex), y2: plot.sy(egx), stroke: C.green, "stroke-width": 2.4 }, root);
        S.el("circle", { cx: plot.sx(x1), cy: plot.sy(g(x1)), r: 4, fill: C.ink }, root);
        S.el("circle", { cx: plot.sx(x2), cy: plot.sy(g(x2)), r: 4, fill: C.ink }, root);
        S.el("circle", { cx: plot.sx(ex), cy: plot.sy(egx), r: 5.5, fill: C.red }, root);
        S.el("circle", { cx: plot.sx(ex), cy: plot.sy(gex), r: 5.5, fill: C.navy }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["E[X]", ex.toFixed(2)],
          ["E[X²]（赤点）", egx.toFixed(3)],
          ["(E[X])²（青点）", gex.toFixed(3)],
          ["差 E[X²] - (E[X])² = V[X]", (egx - gex).toFixed(3)],
        ]);
      };
      S.addSlider(controls, "右側の点の確率 p = P(X=2.5)", 0.05, 0.95, 0.05, p, (v) => v.toFixed(2), (v) => { p = v; draw(); });
      draw();
    }
  );

  // Ch 4-a: 1D monotonic transformation & Jacobian stretching (U(0,1) -> Exp(λ))
  S.mountFigure(
    "fig-ch04-a",
    "図 4.2 逆関数変換 Y = -ln(1-U)/λ における区間幅の伸びと密度の低下",
    "U の等幅区間 [u, u+0.1]（面積 0.1）が変換後の Y 軸上でどれだけ引き伸ばされるかを観察できる。幅が広く伸ばされる右裾ほど、面積 0.1 を保つために密度 f_Y(y)（高さ）は低く薄くなる。",
    ({ controls, stage, metrics }) => {
      let u0 = 0.50, lam = 1.0;
      const draw = () => {
        const du = 0.10;
        const u1 = Math.min(0.95, u0 + du);
        const y0 = -Math.log(1 - u0) / lam;
        const y1 = -Math.log(1 - u1) / lam;
        const dy = y1 - y0;
        const yMid = 0.5 * (y0 + y1);
        const jac = Math.abs(lam * Math.exp(-lam * yMid)); // |du/dy|

        const W = 660, H = 220;
        const root = S.svg(W, H);
        // Left: U(0,1) density
        const p1 = S.makePlot(300, H, { l: 42, r: 12, t: 24, b: 34 }, [0, 1], [0, 1.4]);
        S.drawAxes(root, p1, { xLabel: "U ~ U(0,1)", yLabel: "f_U(u)", xTicks: 5, yTicks: 3 });
        S.el("rect", { x: p1.sx(0), y: p1.sy(1), width: p1.sx(1) - p1.sx(0), height: p1.sy(0) - p1.sy(1), fill: C.navyFill, stroke: C.navy }, root);
        S.el("rect", { x: p1.sx(u0), y: p1.sy(1), width: p1.sx(u1) - p1.sx(u0), height: p1.sy(0) - p1.sy(1), fill: C.redFill, stroke: C.red, "stroke-width": 1.6 }, root);
        S.text(root, 160, 14, "変換前：面積 0.10 の帯", { "font-size": 10.5 });

        // Right: Y ~ Exp(λ)
        const g2 = S.el("g", { transform: "translate(320,0)" }, root);
        const yMaxX = 5.0;
        const p2 = S.makePlot(330, H, { l: 42, r: 14, t: 24, b: 34 }, [0, yMaxX], [0, 2.2]);
        S.drawAxes(g2, p2, { xLabel: "Y = -ln(1-U)/λ", yLabel: "f_Y(y)", xTicks: 5, yTicks: 4 });
        const pts = [], band = [];
        for (let i = 0; i <= 160; i++) {
          const y = (i / 160) * yMaxX;
          const fy = lam * Math.exp(-lam * y);
          pts.push([y, Math.min(2.2, fy)]);
          if (y >= y0 && y <= Math.min(y1, yMaxX)) band.push([y, Math.min(2.2, fy)]);
        }
        if (band.length > 1) S.el("path", { d: S.areaPath(p2, band, 0), fill: C.redFill, stroke: C.red, "stroke-width": 1.2 }, g2);
        S.el("path", { d: S.curvePath(p2, pts), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.text(g2, 175, 14, "変換後：同じ面積 0.10 が横へ伸びる", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["元の区間幅 Δu", du.toFixed(2)],
          ["変換後の区間幅 Δy", dy.toFixed(3)],
          ["ヤコビアン |du/dy| ≈ Δu/Δy", jac.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "区間の左端 u0", 0.05, 0.85, 0.05, u0, (v) => v.toFixed(2), (v) => { u0 = v; draw(); });
      S.addSlider(controls, "率母数 λ", 0.5, 2.0, 0.1, lam, (v) => v.toFixed(1), (v) => { lam = v; draw(); });
      draw();
    }
  );

  // Ch 4-b: Non-monotonic transform Y = Z^2 -> chi2(1)
  S.mountFigure(
    "fig-ch04-b",
    "図 4.3 非単調変換 Y = Z²（2つの枝が合算されて χ²(1) 密度を作る）",
    "標準正規分布 Z の正負2つの区間（赤塗り）がどちらも同じ Y = Z² の区間へ写像されるため、ヤコビアン 1/(2√y) に2枝分の密度を足し合わせて χ²(1) 分布が得られる。",
    ({ controls, stage, metrics }) => {
      let yCut = 1.0;
      const draw = () => {
        const zCut = Math.sqrt(yCut);
        const prob = 2 * (S.normCdf(zCut) - 0.5);
        const W = 660, H = 215;
        const root = S.svg(W, H);
        // Left: Z ~ N(0,1)
        const p1 = S.makePlot(315, H, { l: 42, r: 12, t: 24, b: 34 }, [-3.5, 3.5], [0, 0.45]);
        S.drawAxes(root, p1, { xLabel: "Z ~ N(0, 1)", yLabel: "φ(z)", xTicks: 6, yTicks: 4 });
        const zPts = [];
        for (let i = 0; i <= 140; i++) {
          const z = -3.5 + (i / 140) * 7;
          zPts.push([z, S.normPdf(z)]);
        }
        S.el("path", { d: S.areaPath(p1, zPts.filter((p) => Math.abs(p[0]) <= zCut), 0), fill: C.redFill }, root);
        S.el("path", { d: S.curvePath(p1, zPts), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.text(root, 165, 14, `[-√y, +√y] = [${(-zCut).toFixed(2)}, ${zCut.toFixed(2)}]`, { "font-size": 10.5 });

        // Right: Y = Z^2 ~ chi2(1)
        const g2 = S.el("g", { transform: "translate(335,0)" }, root);
        const p2 = S.makePlot(315, H, { l: 42, r: 12, t: 24, b: 34 }, [0, 6], [0, 1.2]);
        S.drawAxes(g2, p2, { xLabel: "Y = Z² ~ χ²(1)", yLabel: "f_Y(y)", xTicks: 6, yTicks: 4 });
        const yPts = [];
        for (let i = 1; i <= 150; i++) {
          const y = (i / 150) * 6;
          yPts.push([y, Math.min(1.2, S.chi2Pdf(y, 1))]);
        }
        S.el("path", { d: S.areaPath(p2, yPts.filter((p) => p[0] <= yCut), 0), fill: C.redFill }, g2);
        S.el("path", { d: S.curvePath(p2, yPts), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.text(g2, 165, 14, `P(Y ≤ ${yCut.toFixed(2)}) = ${prob.toFixed(3)}`, { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["y", yCut.toFixed(2)],
          ["対応する ±√y", `±${zCut.toFixed(3)}`],
          ["累積確率 P(Y ≤ y)", prob.toFixed(4)],
          ["密度 f_Y(y) = φ(√y)/√y", S.chi2Pdf(yCut, 1).toFixed(4)],
        ]);
      };
      S.addSlider(controls, "しきい値 y", 0.1, 5.0, 0.1, yCut, (v) => v.toFixed(1), (v) => { yCut = v; draw(); });
      draw();
    }
  );

  // Ch 5-a: Hypergeometric vs Binomial as N grows
  S.mountFigure(
    "fig-ch05-a",
    "図 5.2 超幾何分布（非復元抽出）と二項分布（復元抽出）の接近",
    "母集団サイズ N が標本サイズ n=10 に近いほど非復元抽出の超幾何分布（青棒）は二項分布（赤点）より中央に集中し、分散が (N-n)/(N-1) 倍に縮む。",
    ({ controls, stage, metrics }) => {
      let N = 25;
      const n = 10, p = 0.40;
      const draw = () => {
        const M = Math.round(N * p);
        const hgPmf = (k) => {
          if (k < Math.max(0, n - (N - M)) || k > Math.min(n, M)) return 0;
          return Math.exp(S.logChoose(M, k) + S.logChoose(N - M, n - k) - S.logChoose(N, n));
        };
        const bars = [];
        let yMax = 0.1;
        for (let k = 0; k <= n; k++) {
          const h = hgPmf(k), b = S.binomPmf(k, n, M / N);
          yMax = Math.max(yMax, h, b);
          bars.push({ k, h, b });
        }
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-0.6, n + 0.6], [0, yMax * 1.18]);
        S.drawAxes(root, plot, { xLabel: "当たり個数 k", yLabel: "確率" });
        bars.forEach(({ k, h, b }) => {
          const cx = plot.sx(k), py = plot.sy(h);
          S.el("rect", { x: cx - 14, y: py, width: 28, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.3 }, root);
          S.el("circle", { cx, cy: plot.sy(b), r: 4, fill: C.red }, root);
        });
        S.text(root, W - 20, 14, "棒: 超幾何分布 / 赤点: 二項分布", { "text-anchor": "end", "font-size": 10.5 });

        const fpc = (N - n) / (N - 1);
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["母集団 N (当たり M)", `${N} (${M})`],
          ["抽出率 n/N", `${((n / N) * 100).toFixed(1)}%`],
          ["有限母集団修正 (N-n)/(N-1)", fpc.toFixed(3)],
          ["分散比 V_HG / V_Bin", fpc.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "母集団サイズ N", 15, 200, 5, N, (v) => String(v), (v) => { N = v; draw(); });
      draw();
    }
  );

  // Ch 5-b: Geometric (r=1) & Negative Binomial waiting failures
  S.mountFigure(
    "fig-ch05-b",
    "図 5.3 幾何分布（r=1）から負の二項分布 NB(r, p) への変化と過分散",
    "目標成功回数 r = 1 の幾何分布は常に単調減少だが、r を増やすと山型の待ち回数分布になる。いずれの r でも分散は期待値の 1/p 倍となり、ポアソン分布より広い過分散を示す。",
    ({ controls, stage, metrics }) => {
      let r = 3, p = 0.40;
      const draw = () => {
        const mean = (r * (1 - p)) / p;
        const vari = (r * (1 - p)) / (p * p);
        const kMax = Math.max(12, Math.min(45, Math.ceil(mean + 4 * Math.sqrt(vari))));
        const bars = [];
        let yMax = 0.05;
        for (let k = 0; k <= kMax; k++) {
          const pr = Math.exp(S.logChoose(k + r - 1, k) + r * Math.log(p) + k * Math.log(1 - p));
          yMax = Math.max(yMax, pr);
          bars.push({ k, pr });
        }
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [-0.6, kMax + 0.6], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: "r回目の成功までの失敗回数 y", yLabel: "確率 P(Y=y)" });
        const bw = Math.max(4, Math.min(20, (plot.pw / (kMax + 1.5)) * 0.7));
        bars.forEach(({ k, pr }) => {
          const py = plot.sy(pr);
          S.el("rect", { x: plot.sx(k) - bw / 2, y: py, width: bw, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.2 }, root);
        });
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["期待値 r(1-p)/p", mean.toFixed(2)],
          ["分散 r(1-p)/p²", vari.toFixed(2)],
          ["分散/期待値 = 1/p", (1 / p).toFixed(2)],
        ]);
      };
      S.addSlider(controls, "成功回数 r", 1, 8, 1, r, (v) => String(v), (v) => { r = v; draw(); });
      S.addSlider(controls, "成功確率 p", 0.15, 0.80, 0.05, p, (v) => v.toFixed(2), (v) => { p = v; draw(); });
      draw();
    }
  );

  // Ch 6-a: Gamma distribution as sum of k exponential inter-arrival times
  S.mountFigure(
    "fig-ch06-a",
    "図 6.2 指数分布の独立和としてのガンマ分布 Ga(k, λ)",
    "ポアソン過程の1回目の到着時刻は指数分布（k=1）、k回目の到着時刻はガンマ分布 Ga(k, λ) に従う。k を増やすほど分布は右へ移動して対称な鐘型へ近づく。",
    ({ controls, stage, metrics }) => {
      let k = 3, lam = 1.0;
      const draw = () => {
        const xMax = 14;
        const pts = [], expPts = [];
        let yMax = 0.25;
        for (let i = 1; i <= 180; i++) {
          const x = (i / 180) * xMax;
          const g = S.gammaPdf(x, k, lam);
          const e = S.gammaPdf(x, 1, lam);
          yMax = Math.max(yMax, g, Math.min(1.5, e));
          pts.push([x, g]);
          expPts.push([x, Math.min(1.5, e)]);
        }
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, xMax], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: "時刻 t", yLabel: "密度 f(t)" });
        S.el("path", { d: S.curvePath(plot, expPts), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.text(root, W - 20, 14, "実線: Ga(k, λ) / 破線: Exp(λ) (k=1)", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["期待値 k/λ", (k / lam).toFixed(2)],
          ["分散 k/λ²", (k / (lam * lam)).toFixed(2)],
          ["変動係数 1/√k", (1 / Math.sqrt(k)).toFixed(3)],
        ]);
      };
      S.addSlider(controls, "到着回数 k", 1, 10, 1, k, (v) => String(v), (v) => { k = v; draw(); });
      S.addSlider(controls, "到着率 λ", 0.5, 2.0, 0.1, lam, (v) => v.toFixed(1), (v) => { lam = v; draw(); });
      draw();
    }
  );

  // Ch 6-b: Bivariate Normal contours & Conditional Normal slice X2 | X1 = x1
  S.mountFigure(
    "fig-ch06-b",
    "図 6.3 2変量正規分布の等高線と条件付き分布 X2 | X1 = x1",
    "X1 = x1（赤線）で楕円等高線を縦に切ると、断面は平均 ρx1、分散 1 - ρ² の正規分布になる。相関 |ρ| が大きいほど条件付き分散が縮み、X1 から X2 を精度よく予測できる。",
    ({ controls, stage, metrics }) => {
      let rho = 0.70, x1 = 1.2;
      const draw = () => {
        const condMean = rho * x1;
        const condVar = Math.max(0.02, 1 - rho * rho);
        const condSd = Math.sqrt(condVar);

        const W = 640, H = 290;
        const root = S.svg(W, H);
        // Left: 2D bivariate normal contours (exact 1:1 scale)
        const p1 = S.makePlot(286, H, { l: 42, r: 12, t: 22, b: 36 }, [-3.2, 3.2], [-3.2, 3.2]);
        S.drawAxes(root, p1, { xLabel: "X1", yLabel: "X2", xTicks: 4, yTicks: 4 });
        // Regression line E[X2|X1] = rho * X1
        S.el("line", { x1: p1.sx(-3), y1: p1.sy(-3 * rho), x2: p1.sx(3), y2: p1.sy(3 * rho), stroke: C.green, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, root);
        // Contours at Mahalanobis r = 1, 2
        [1.0, 2.0].forEach((rad) => {
          const ePts = [];
          for (let i = 0; i <= 120; i++) {
            const ang = (i / 120) * 2 * Math.PI;
            const u = rad * Math.cos(ang), v = rad * Math.sin(ang);
            const ex = u, ey = rho * u + Math.sqrt(1 - rho * rho) * v;
            ePts.push([ex, ey]);
          }
          S.el("path", { d: S.curvePath(p1, ePts), fill: "none", stroke: C.navy, "stroke-width": rad === 1 ? 1.8 : 1.1 }, root);
        });
        S.el("line", { x1: p1.sx(x1), y1: p1.p.t, x2: p1.sx(x1), y2: p1.p.t + p1.ph, stroke: C.red, "stroke-width": 2 }, root);
        S.el("circle", { cx: p1.sx(x1), cy: p1.sy(condMean), r: 4.5, fill: C.red }, root);
        S.text(root, 170, 14, "標準2変量正規の等高線と切断線", { "font-size": 10.5 });

        // Right: Conditional density X2 | X1=x1 vs Marginal N(0,1)
        const g2 = S.el("g", { transform: "translate(304,0)" }, root);
        const p2 = S.makePlot(326, H, { l: 42, r: 14, t: 22, b: 36 }, [-3.5, 3.5], [0, 1.05]);
        S.drawAxes(g2, p2, { xLabel: "X2", yLabel: "密度", xTicks: 6, yTicks: 4 });
        const mPts = [], cPts = [];
        for (let i = 0; i <= 140; i++) {
          const y = -3.5 + (i / 140) * 7;
          mPts.push([y, S.normPdf(y, 0, 1)]);
          cPts.push([y, Math.min(1.05, S.normPdf(y, condMean, condSd))]);
        }
        S.el("path", { d: S.curvePath(g2 ? p2 : p2, mPts), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, g2);
        S.el("path", { d: S.areaPath(p2, cPts, 0), fill: C.redFill }, g2);
        S.el("path", { d: S.curvePath(p2, cPts), fill: "none", stroke: C.red, "stroke-width": 2.2 }, g2);
        S.text(g2, 165, 14, "赤: 条件付き密度 / 灰破線: 周辺 N(0,1)", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["条件付き平均 ρx1", condMean.toFixed(3)],
          ["条件付き分散 1 - ρ²", condVar.toFixed(3)],
          ["条件付き標準偏差", condSd.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "相関係数 ρ", -0.90, 0.90, 0.05, rho, (v) => v.toFixed(2), (v) => { rho = v; draw(); });
      S.addSlider(controls, "条件値 x1", -2.5, 2.5, 0.1, x1, (v) => v.toFixed(1), (v) => { x1 = v; draw(); });
      draw();
    }
  );

  // Ch 7-a: Chebyshev upper bound 1/k^2 vs actual normal tail probability
  S.mountFigure(
    "fig-ch07-a",
    "図 7.2 チェビシェフの不等式の上界 1/k² と実際の正規裾確率の比較",
    "チェビシェフの不等式は分布の形を一切仮定しないため非常に保守的な上界（赤線）を与える。正規分布の実際の両側裾確率（青線）と比べると余裕の大きさがよく分かる。",
    ({ controls, stage, metrics }) => {
      let k = 2.0;
      const draw = () => {
        const cheb = Math.min(1, 1 / (k * k));
        const normTail = 2 * (1 - S.normCdf(k));
        const expTail = Math.exp(-(k + 1)); // for Exp(1): |X-1|>=k => X>=k+1

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [1.0, 4.5], [0, 1.05]);
        S.drawAxes(root, plot, { xLabel: "標準偏差の倍数 k", yLabel: "裾確率 P(|X-μ| ≥ kσ)", xTicks: 7, yTicks: 5 });
        const cPts = [], nPts = [];
        for (let i = 0; i <= 140; i++) {
          const kv = 1.0 + (i / 140) * 3.5;
          cPts.push([kv, 1 / (kv * kv)]);
          nPts.push([kv, 2 * (1 - S.normCdf(kv))]);
        }
        S.el("path", { d: S.curvePath(plot, cPts), fill: "none", stroke: C.red, "stroke-width": 2.2 }, root);
        S.el("path", { d: S.curvePath(plot, nPts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("line", { x1: plot.sx(k), y1: plot.p.t, x2: plot.sx(k), y2: plot.p.t + plot.ph, stroke: C.gray, "stroke-dasharray": "4 3" }, root);
        S.el("circle", { cx: plot.sx(k), cy: plot.sy(cheb), r: 4.5, fill: C.red }, root);
        S.el("circle", { cx: plot.sx(k), cy: plot.sy(normTail), r: 4.5, fill: C.navy }, root);
        S.text(root, W - 20, 14, "赤: チェビシェフ上界 1/k² / 青: 正規分布の実確率", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["倍率 k", k.toFixed(2)],
          ["チェビシェフ上界 1/k²", `${(cheb * 100).toFixed(2)}%`],
          ["正規分布の実裾確率", `${(normTail * 100).toFixed(3)}%`],
          ["指数分布の実上側確率", `${(expTail * 100).toFixed(2)}%`],
        ]);
      };
      S.addSlider(controls, "倍率 k", 1.1, 4.0, 0.1, k, (v) => v.toFixed(1), (v) => { k = v; draw(); });
      draw();
    }
  );

  // Ch 7-b: Delta method linear tangent approximation g(Xbar)
  S.mountFigure(
    "fig-ch07-b",
    "図 7.3 デルタ法の幾何学（接線の傾き g'(μ) による漸近分散の伸縮）",
    "入力 X̄ の分布幅 σ/√n は、点 μ における接線（赤破線）の傾き |g'(μ)| 倍されて出力 g(X̄) の標準偏差へ伝わる。μ の位置を動かすと傾きと出力分布の広がりが連動する。",
    ({ controls, stage, metrics }) => {
      let fnName = "log", mu = 1.5;
      const se = 0.20;
      const fns = {
        log: { f: (x) => Math.log(x), df: (x) => 1 / x, label: "g(x) = ln(x)" },
        sq: { f: (x) => x * x, df: (x) => 2 * x, label: "g(x) = x²" },
        inv: { f: (x) => 1 / x, df: (x) => -1 / (x * x), label: "g(x) = 1/x" },
      };
      const draw = () => {
        const { f, df, label } = fns[fnName];
        const y0 = f(mu), slope = df(mu);
        const outSe = Math.abs(slope) * se;

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const yDom = fnName === "sq" ? [0, 9] : fnName === "inv" ? [0, 2.5] : [-1.2, 1.5];
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.4, 3.0], yDom);
        S.drawAxes(root, plot, { xLabel: "入力 x (X̄ の周辺)", yLabel: label });

        const curve = [];
        for (let i = 0; i <= 140; i++) {
          const x = 0.45 + (i / 140) * 2.5;
          const y = f(x);
          if (y >= yDom[0] && y <= yDom[1]) curve.push([x, y]);
        }
        // Input +-1SE band (vertical light blue) & Output +-1SE band (horizontal light red)
        S.el("rect", { x: plot.sx(mu - se), y: plot.p.t, width: plot.sx(mu + se) - plot.sx(mu - se), height: plot.ph, fill: C.navyFill }, root);
        const yLo = Math.max(yDom[0], y0 - outSe), yHi = Math.min(yDom[1], y0 + outSe);
        S.el("rect", { x: plot.p.l, y: plot.sy(yHi), width: plot.pw, height: plot.sy(yLo) - plot.sy(yHi), fill: C.redFill }, root);

        S.el("path", { d: S.curvePath(plot, curve), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        // Tangent line
        const tPts = [[mu - 0.6, y0 - 0.6 * slope], [mu + 0.6, y0 + 0.6 * slope]].filter((p) => p[0] >= 0.4 && p[0] <= 3.0);
        S.el("path", { d: S.curvePath(plot, tPts), fill: "none", stroke: C.red, "stroke-width": 1.8, "stroke-dasharray": "5 3" }, root);
        S.el("circle", { cx: plot.sx(mu), cy: plot.sy(y0), r: 5, fill: C.red }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["入力標準誤差 σ/√n", se.toFixed(3)],
          ["接線の傾き g'(μ)", slope.toFixed(3)],
          ["出力の漸近標準誤差 |g'(μ)|·SE", outSe.toFixed(3)],
        ]);
      };
      S.addSelect(controls, "変換関数 g(x)", [["log", "対数 ln(x)"], ["sq", "二乗 x²"], ["inv", "逆数 1/x"]], fnName, (v) => { fnName = v; draw(); });
      S.addSlider(controls, "中心 μ", 0.7, 2.5, 0.1, mu, (v) => v.toFixed(1), (v) => { mu = v; draw(); });
      draw();
    }
  );

  // Ch 8-a: Bias-Variance tradeoff & MSE decomposition (shrinkage estimator c * Xbar)
  S.mountFigure(
    "fig-ch08-a",
    "図 8.2 平均二乗誤差の分解（MSE = 分散 + バイアス²）と縮小推定",
    "標本平均に定数 c を掛けた推定量 c·X̄（真値 μ=2, σ²/n=1）では、不偏推定量 c=1 より少し縮小した c* = μ²/(μ²+σ²/n) = 0.80 でバイアス²を許す代わりに分散を減らし MSE が最小になる。",
    ({ controls, stage, metrics }) => {
      let c = 0.80;
      const mu = 2.0, v0 = 1.0;
      const draw = () => {
        const vari = c * c * v0;
        const bias2 = (c - 1) * (c - 1) * mu * mu;
        const mse = vari + bias2;
        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.4, 1.2], [0, 2.2]);
        S.drawAxes(root, plot, { xLabel: "縮小係数 c (c=1 が不偏推定量)", yLabel: "誤差の大きさ" });
        const vPts = [], bPts = [], mPts = [];
        for (let i = 0; i <= 120; i++) {
          const cv = 0.4 + (i / 120) * 0.8;
          const vv = cv * cv * v0, bb = (cv - 1) ** 2 * mu * mu;
          vPts.push([cv, vv]);
          bPts.push([cv, bb]);
          mPts.push([cv, Math.min(2.2, vv + bb)]);
        }
        S.el("path", { d: S.curvePath(plot, vPts), fill: "none", stroke: C.navy, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, bPts), fill: "none", stroke: C.amber, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, mPts), fill: "none", stroke: C.red, "stroke-width": 2.4 }, root);
        S.el("line", { x1: plot.sx(1), y1: plot.p.t, x2: plot.sx(1), y2: plot.p.t + plot.ph, stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        S.el("circle", { cx: plot.sx(c), cy: plot.sy(Math.min(2.2, mse)), r: 5, fill: C.red }, root);
        S.text(root, W - 20, 14, "赤実線: MSE / 青破線: 分散 / 黄破線: バイアス²", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["係数 c", c.toFixed(2)],
          ["分散 c²σ²/n", vari.toFixed(3)],
          ["バイアス²", bias2.toFixed(3)],
          ["MSE (c=1のとき 1.000)", mse.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "縮小係数 c", 0.45, 1.15, 0.05, c, (v) => v.toFixed(2), (v) => { c = v; draw(); });
      draw();
    }
  );

  // Ch 8-b: Cramer-Rao lower bound — Sample Mean vs Sample Median efficiency
  S.mountFigure(
    "fig-ch08-b",
    "図 8.3 クラメール・ラオ下限の達成（正規母集団での標本平均 vs 標本中央値）",
    "正規母集団では標本平均 X̄ がクラメール・ラオ下限 σ²/n を達成する（青）。標本中央値も不偏だが漸近分散は (π/2)σ²/n ≈ 1.57 倍と広く、同じ精度を得るには約 1.57 倍の標本が必要になる。",
    ({ controls, stage, metrics }) => {
      let n = 16;
      const draw = () => {
        const sdMean = 1 / Math.sqrt(n);
        const sdMed = Math.sqrt(Math.PI / (2 * n));
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const yMax = S.normPdf(0, 0, sdMean) * 1.15;
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-1.5, 1.5], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "推定誤差 θ̂ - μ", yLabel: "密度" });
        const pM = [], pD = [];
        for (let i = 0; i <= 160; i++) {
          const x = -1.5 + (i / 160) * 3;
          pM.push([x, S.normPdf(x, 0, sdMean)]);
          pD.push([x, S.normPdf(x, 0, sdMed)]);
        }
        S.el("path", { d: S.areaPath(plot, pM, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pM), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("path", { d: S.curvePath(plot, pD), fill: "none", stroke: C.amber, "stroke-width": 2, "stroke-dasharray": "5 3" }, root);
        S.text(root, W - 20, 14, "青実線: 標本平均（下限達成）/ 黄破線: 標本中央値", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["CR下限 = V(X̄)", (1 / n).toFixed(4)],
          ["中央値の漸近分散", (Math.PI / (2 * n)).toFixed(4)],
          ["相対効率", `${((2 / Math.PI) * 100).toFixed(1)}%`],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 4, 64, 4, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );

  // Ch 9-a: Asymmetric Chi-squared Confidence Interval for variance sigma^2
  S.mountFigure(
    "fig-ch09-a",
    "図 9.2 母分散 σ² の信頼区間における非対称性（χ²(n-1) 分布の左右裾）",
    "自由度 n-1 が小さいとき χ² 分布は右に強く歪むため、下側分位点（左裾の赤）で割った上限が点推定値 s² よりずっと大きく上側へ伸びる。",
    ({ controls, stage, metrics }) => {
      let n = 10;
      const s2 = 1.0;
      const draw = () => {
        const df = n - 1;
        const xMax = Math.max(22, df + 4 * Math.sqrt(2 * df));
        const qLo = S.findQuantile((x) => S.chi2Cdf(x, df), 0.025, 0.01, xMax, 35);
        const qHi = S.findQuantile((x) => S.chi2Cdf(x, df), 0.975, 0.01, xMax * 1.5, 35);
        const ciLo = (df * s2) / qHi;
        const ciHi = (df * s2) / qLo;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const pts = [];
        let yMax = 0.05;
        for (let i = 1; i <= 180; i++) {
          const x = (i / 180) * xMax;
          const y = S.chi2Pdf(x, df);
          if (isFinite(y) && y < 1) { yMax = Math.max(yMax, y); pts.push([x, y]); }
        }
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, xMax], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: `W = (n-1)s²/σ² ~ χ²(${df})`, yLabel: "密度" });
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] <= qLo), 0), fill: C.redFill }, root);
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] >= qHi), 0), fill: C.redFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.1 }, root);
        S.text(root, W - 20, 14, `95%CI for σ² (s²=1): [${ciLo.toFixed(2)}, ${ciHi.toFixed(2)}]`, { "text-anchor": "end", "font-size": 10.5, fill: C.navy, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["下側2.5%点 / 上側2.5%点", `${qLo.toFixed(2)} / ${qHi.toFixed(2)}`],
          ["σ² の95%信頼区間 (s²=1)", `[${ciLo.toFixed(3)}, ${ciHi.toFixed(3)}]`],
          ["s² からの距離 (下側 / 上側)", `${(s2 - ciLo).toFixed(2)} / ${(ciHi - s2).toFixed(2)}`],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 4, 40, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );

  // Ch 9-b: Wald vs Wilson proportion confidence intervals (edge behavior)
  S.mountFigure(
    "fig-ch09-b",
    "図 9.3 母比率のワルド型信頼区間とウィルソン区間の比較",
    "標本サイズ n が小さいときや成功数 x = 0（あるいは x = n）の端では、ワルド区間（赤）は幅 0 に潰れたり [0, 1] をはみ出したりするが、ウィルソン区間（青）は常に妥当な幅を保つ。",
    ({ controls, stage, metrics }) => {
      let n = 12, x = 1;
      let slX;
      const draw = () => {
        if (x > n) { x = n; if (slX) slX.setValue(x); }
        if (slX) slX.input.max = n;
        const ph = x / n, z = 1.96, z2 = z * z;
        const wHalf = z * Math.sqrt((ph * (1 - ph)) / n);
        const wald = [ph - wHalf, ph + wHalf];
        const denom = 1 + z2 / n;
        const center = (ph + z2 / (2 * n)) / denom;
        const halfWil = (z * Math.sqrt((ph * (1 - ph)) / n + z2 / (4 * n * n))) / denom;
        const wilson = [center - halfWil, center + halfWil];

        const W = 640, H = 165;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 96, r: 24, t: 20, b: 36 }, [-0.15, 1.15], [0, 3]);
        S.drawAxes(root, plot, { xLabel: "母比率 p", yTicks: 0 });
        S.el("line", { x1: plot.sx(0), y1: plot.p.t, x2: plot.sx(0), y2: plot.p.t + plot.ph, stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        S.el("line", { x1: plot.sx(1), y1: plot.p.t, x2: plot.sx(1), y2: plot.p.t + plot.ph, stroke: C.gray, "stroke-dasharray": "3 3" }, root);

        // Wald bar
        S.text(root, 86, plot.sy(2) + 4, "ワルド区間", { "text-anchor": "end", fill: C.red, "font-weight": 600 });
        S.el("line", { x1: plot.sx(wald[0]), y1: plot.sy(2), x2: plot.sx(wald[1]), y2: plot.sy(2), stroke: C.red, "stroke-width": 4 }, root);
        S.el("circle", { cx: plot.sx(ph), cy: plot.sy(2), r: 5, fill: C.red }, root);

        // Wilson bar
        S.text(root, 86, plot.sy(1) + 4, "ウィルソン区間", { "text-anchor": "end", fill: C.navy, "font-weight": 600 });
        S.el("line", { x1: plot.sx(wilson[0]), y1: plot.sy(1), x2: plot.sx(wilson[1]), y2: plot.sy(1), stroke: C.navy, "stroke-width": 4 }, root);
        S.el("circle", { cx: plot.sx(center), cy: plot.sy(1), r: 5, fill: C.navy }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["標本比率 p̂ = x/n", ph.toFixed(3)],
          ["ワルド95%CI", `[${wald[0].toFixed(3)}, ${wald[1].toFixed(3)}]`],
          ["ウィルソン95%CI", `[${wilson[0].toFixed(3)}, ${wilson[1].toFixed(3)}]`],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 5, 50, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      slX = S.addSlider(controls, "成功数 x", 0, 50, 1, x, (v) => String(v), (v) => { x = Math.min(v, n); draw(); });
      draw();
    }
  );

  // Ch 10-a: Power curve vs true effect size & sample size design
  S.mountFigure(
    "fig-ch10-a",
    "図 10.2 検出力曲線 1 - β(Δ) と必要標本サイズ",
    "横軸に真の効果量 Δ/σ をとった検出力曲線である。標本サイズ n を増やすほど曲線が急峻に立ち上がり、小さな効果量でも 80%（緑破線）の検出力を確保できる。",
    ({ controls, stage, metrics }) => {
      let n = 25, alpha = 0.05;
      const draw = () => {
        const za = S.normInv(1 - alpha);
        const powerAt = (d) => 1 - S.normCdf(za - d * Math.sqrt(n));
        const d80 = (za + S.normInv(0.80)) / Math.sqrt(n);
        const nFor05 = Math.ceil(((za + S.normInv(0.80)) / 0.5) ** 2);

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 1.2], [0, 1.05]);
        S.drawAxes(root, plot, { xLabel: "真の効果量 Δ/σ", yLabel: "検出力 1 - β" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(0.80), x2: plot.p.l + plot.pw, y2: plot.sy(0.80), stroke: C.green, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        const pts = [];
        for (let i = 0; i <= 140; i++) {
          const d = (i / 140) * 1.2;
          pts.push([d, powerAt(d)]);
        }
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        if (d80 <= 1.2) {
          S.el("circle", { cx: plot.sx(d80), cy: plot.sy(0.80), r: 5, fill: C.green }, root);
        }
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["Δ=0.5 での検出力", `${(powerAt(0.5) * 100).toFixed(1)}%`],
          ["検出力80%となる効果量", d80.toFixed(3)],
          ["Δ=0.5 で検出力80%の必要 n", `${nFor05}`],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 5, 100, 5, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addSelect(controls, "片側有意水準 α", [["0.05", "5%"], ["0.025", "2.5%"], ["0.01", "1%"]], "0.05", (v) => { alpha = Number(v); draw(); });
      draw();
    }
  );

  // Ch 10-b: Multiple testing FWER explosion vs Bonferroni correction
  S.mountFigure(
    "fig-ch10-b",
    "図 10.3 多重検定による偽陽性率（FWER）の膨張とボンフェローニ補正",
    "すべて帰無仮説が真でも独立な検定を m 回繰り返すと、少なくとも1つ誤って棄却する確率 1 - (1-α)^m（赤線）は急速に上昇する。有意水準を α/m に抑えるボンフェローニ補正（青線）で FWER ≤ α を保てる。",
    ({ controls, stage, metrics }) => {
      let m = 20, alpha = 0.05;
      const draw = () => {
        const fwerRaw = 1 - Math.pow(1 - alpha, m);
        const fwerBonf = 1 - Math.pow(1 - alpha / m, m);
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [1, 50], [0, 1.0]);
        S.drawAxes(root, plot, { xLabel: "検定回数 m", yLabel: "FWER（少なくとも1つ偽陽性の確率）" });
        const rawPts = [], bonfPts = [];
        for (let k = 1; k <= 50; k++) {
          rawPts.push([k, 1 - Math.pow(1 - alpha, k)]);
          bonfPts.push([k, 1 - Math.pow(1 - alpha / k, k)]);
        }
        S.el("path", { d: S.curvePath(plot, rawPts), fill: "none", stroke: C.red, "stroke-width": 2.2 }, root);
        S.el("path", { d: S.curvePath(plot, bonfPts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("circle", { cx: plot.sx(m), cy: plot.sy(fwerRaw), r: 5, fill: C.red }, root);
        S.el("circle", { cx: plot.sx(m), cy: plot.sy(fwerBonf), r: 5, fill: C.navy }, root);
        S.text(root, W - 20, 14, "赤: 補正なし / 青: ボンフェローニ補正 (α/m)", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["検定回数 m", String(m)],
          ["補正なし FWER", `${(fwerRaw * 100).toFixed(1)}%`],
          ["ボンフェローニ閾値 α/m", (alpha / m).toFixed(4)],
          ["補正後 FWER", `${(fwerBonf * 100).toFixed(2)}%`],
        ]);
      };
      S.addSlider(controls, "検定回数 m", 1, 50, 1, m, (v) => String(v), (v) => { m = v; draw(); });
      draw();
    }
  );

  // Ch 11-a: Student t vs Welch t degrees of freedom under unequal variances
  S.mountFigure(
    "fig-ch11-a",
    "図 11.2 2標本検定におけるスチューデント自由度とウェルチ近似自由度の違い",
    "2群の標準偏差比 s2/s1 が大きいほど、ウェルチの近似自由度 ν はプール自由度 n1+n2-2 より小さく抑えられ、特に小標本側（n2小）の分散が大きいと自由度が劇的に下がる。",
    ({ controls, stage, metrics }) => {
      let s2 = 3.0, n2 = 8;
      const n1 = 20, s1 = 1.0;
      const draw = () => {
        const dfStu = n1 + n2 - 2;
        const a = (s1 * s1) / n1, b = (s2 * s2) / n2;
        const dfWel = ((a + b) ** 2) / ((a * a) / (n1 - 1) + (b * b) / (n2 - 1));
        const cStu = S.findQuantile((x) => S.tCdf(x, dfStu), 0.975, 0, 12, 35);
        const cWel = S.findQuantile((x) => S.tCdf(x, Math.max(2, dfWel)), 0.975, 0, 12, 35);

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-4.5, 4.5], [0, 0.44]);
        S.drawAxes(root, plot, { xLabel: "t", yLabel: "密度" });
        const pStu = [], pWel = [];
        for (let i = 0; i <= 160; i++) {
          const x = -4.5 + (i / 160) * 9;
          pStu.push([x, S.tPdf(x, dfStu)]);
          pWel.push([x, S.tPdf(x, Math.max(2, dfWel))]);
        }
        S.el("path", { d: S.curvePath(plot, pStu), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.el("path", { d: S.curvePath(plot, pWel), fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 3" }, root);
        S.text(root, W - 20, 14, `青: t(${dfStu}) / 赤破線: ウェルチ t(${dfWel.toFixed(1)})`, { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["プール自由度 n1+n2-2", String(dfStu)],
          ["ウェルチ近似自由度 ν", dfWel.toFixed(2)],
          ["両側5%臨界値 (Stu / Welch)", `${cStu.toFixed(3)} / ${cWel.toFixed(3)}`],
        ]);
      };
      S.addSlider(controls, "群2の標準偏差 s2 (s1=1)", 0.5, 5.0, 0.1, s2, (v) => v.toFixed(1), (v) => { s2 = v; draw(); });
      S.addSlider(controls, "群2の標本サイズ n2 (n1=20)", 4, 25, 1, n2, (v) => String(v), (v) => { n2 = v; draw(); });
      draw();
    }
  );

  // Ch 11-b: Fisher's z-transformation normalizing skewed sample correlation r
  S.mountFigure(
    "fig-ch11-b",
    "図 11.3 標本相関係数 r の歪んだ分布とフィッシャー z 変換による正規化",
    "母相関係数 ρ が 1 に近づくと標本相関係数 r（左）は +1 の壁に押し付けられて強く左に歪む。z = (1/2)ln((1+r)/(1-r))（右）へ変換すると対称な正規分布 N(ζ, 1/(n-3)) になる。",
    ({ controls, stage, metrics }) => {
      let rho = 0.80, n = 20;
      const draw = () => {
        const zeta = 0.5 * Math.log((1 + rho) / (1 - rho));
        const sdZ = 1 / Math.sqrt(n - 3);
        const W = 660, H = 215;
        const root = S.svg(W, H);
        // Left: distribution of r via inverse transform of z ~ N(zeta, 1/(n-3))
        const p1 = S.makePlot(315, H, { l: 42, r: 12, t: 24, b: 34 }, [-0.4, 1.0], [0, 5.0]);
        const rPts = [];
        let maxR = 1;
        for (let i = 1; i < 140; i++) {
          const r = -0.35 + (i / 140) * 1.33;
          if (Math.abs(r) < 0.995) {
            const z = 0.5 * Math.log((1 + r) / (1 - r));
            const fr = S.normPdf(z, zeta, sdZ) / (1 - r * r);
            if (fr < 8) { maxR = Math.max(maxR, fr); rPts.push([r, fr]); }
          }
        }
        const p1s = S.makePlot(315, H, { l: 42, r: 12, t: 24, b: 34 }, [-0.4, 1.0], [0, maxR * 1.15]);
        S.drawAxes(root, p1s, { xLabel: "標本相関係数 r", yLabel: "近似密度", xTicks: 5, yTicks: 4 });
        S.el("path", { d: S.areaPath(p1s, rPts, 0), fill: C.redFill }, root);
        S.el("path", { d: S.curvePath(p1s, rPts), fill: "none", stroke: C.red, "stroke-width": 2 }, root);
        S.text(root, 165, 14, "変換前 r の分布（壁 +1 で歪む）", { "font-size": 10.5 });

        // Right: z distribution
        const g2 = S.el("g", { transform: "translate(335,0)" }, root);
        const zMin = zeta - 4 * sdZ, zMax = zeta + 4 * sdZ;
        const zMaxY = S.normPdf(zeta, zeta, sdZ) * 1.15;
        const p2 = S.makePlot(315, H, { l: 42, r: 14, t: 24, b: 34 }, [zMin, zMax], [0, zMaxY]);
        S.drawAxes(g2, p2, { xLabel: "z = atanh(r)", yLabel: "密度", xTicks: 5, yTicks: 4 });
        const zPts = [];
        for (let i = 0; i <= 140; i++) {
          const zv = zMin + (i / 140) * (zMax - zMin);
          zPts.push([zv, S.normPdf(zv, zeta, sdZ)]);
        }
        S.el("path", { d: S.areaPath(p2, zPts, 0), fill: C.navyFill }, g2);
        S.el("path", { d: S.curvePath(p2, zPts), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.text(g2, 165, 14, "変換後 z ~ N(ζ, 1/(n-3))（対称）", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["母相関 ρ", rho.toFixed(2)],
          ["中心 ζ = atanh(ρ)", zeta.toFixed(3)],
          ["標準誤差 1/√(n-3)", sdZ.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "母相関係数 ρ", 0.0, 0.90, 0.05, rho, (v) => v.toFixed(2), (v) => { rho = v; draw(); });
      S.addSlider(controls, "標本サイズ n", 8, 60, 2, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );
})();
