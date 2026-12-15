// Interactive figures for Chapters 12 to 22
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 12: Chi-squared goodness-of-fit test (6-sided die)
  S.mountFigure(
    "fig-ch12",
    "図 12.1 サイコロの適合度検定（観測度数と χ²(5) 分布上の棄却域）",
    "6の目の出現回数（総試行 120 回、残りの目は均等配分）を動かすと、期待度数 20 との乖離がピアソン χ² 統計量と p 値へどう跳ね返るかを確認できる。",
    ({ controls, stage, metrics }) => {
      let o6 = 28, o1 = 16;
      const draw = () => {
        const N = 120, E = 20;
        const rem = Math.max(4, N - o6 - o1);
        const mid = rem / 4;
        const obs = [o1, mid, mid, mid, mid, o6];
        const chi2 = obs.reduce((acc, o) => acc + ((o - E) ** 2) / E, 0);
        const df = 5;
        const pVal = Math.max(0, 1 - S.chi2Cdf(chi2, df));
        const crit = 11.07;

        const W = 660, H = 225;
        const root = S.svg(W, H);
        // Left: observed vs expected bars
        const p1 = S.makePlot(300, H, { l: 42, r: 12, t: 24, b: 34 }, [0.3, 6.7], [0, 48]);
        S.drawAxes(root, p1, { xLabel: "出目", yLabel: "回数", xTicks: 6, yTicks: 4 });
        S.el("line", { x1: p1.p.l, y1: p1.sy(E), x2: p1.p.l + p1.pw, y2: p1.sy(E), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        obs.forEach((o, i) => {
          const cx = p1.sx(i + 1);
          const py = p1.sy(Math.min(48, o));
          S.el("rect", { x: cx - 14, y: py, width: 28, height: p1.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.3 }, root);
          S.text(root, cx, py - 4, o.toFixed(0), { "font-size": 10, fill: C.navy });
        });
        S.text(root, 160, 14, "観測度数（棒）と期待度数 20（破線）", { "font-size": 10.5 });

        // Right: chi2(5) density
        const xMax = Math.max(20, chi2 + 4);
        const g2 = S.el("g", { transform: "translate(320,0)" }, root);
        const p2 = S.makePlot(330, H, { l: 42, r: 16, t: 24, b: 34 }, [0, xMax], [0, 0.18]);
        S.drawAxes(g2, p2, { xLabel: "χ² (df=5)", yLabel: "密度", xTicks: 5, yTicks: 4 });
        const pts = [];
        for (let i = 1; i <= 180; i++) {
          const x = (i / 180) * xMax;
          pts.push([x, S.chi2Pdf(x, df)]);
        }
        S.el("path", { d: S.areaPath(p2, pts.filter((pt) => pt[0] >= crit), 0), fill: C.redFill }, g2);
        S.el("path", { d: S.curvePath(p2, pts), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.el("line", { x1: p2.sx(chi2), y1: p2.p.t, x2: p2.sx(chi2), y2: p2.p.t + p2.ph, stroke: C.navy, "stroke-width": 2.2 }, g2);
        S.text(g2, 180, 14, "χ²(5) 分布と 5% 棄却域 (11.07以上)", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["χ² 統計量", chi2.toFixed(3)],
          ["5% 臨界値 (df=5)", crit.toFixed(2)],
          ["p 値", pVal < 0.0001 ? "< 0.0001" : pVal.toFixed(4)],
          ["判定", pVal < 0.05 ? "一様仮説を棄却" : "棄却できない"],
        ]);
      };
      S.addSlider(controls, "6の目の回数", 5, 45, 1, o6, (v) => String(v), (v) => { o6 = v; draw(); });
      S.addSlider(controls, "1の目の回数", 5, 40, 1, o1, (v) => String(v), (v) => { o1 = v; draw(); });
      draw();
    }
  );

  // Ch 13: Outlier robustness — 2-sample t-test vs Wilcoxon rank-sum test
  S.mountFigure(
    "fig-ch13",
    "図 13.1 外れ値に対する 2標本 t 検定とウィルコクソン順位和検定の比較",
    "A群の1つの観測値（赤丸）をスライダーで右へ大きく外すと、標本平均と標準偏差を使う t 検定の t 値は急激に崩れる一方、順位だけを用いるウィルコクソン統計量 W と U はまったく変わらない。",
    ({ controls, stage, metrics }) => {
      const baseA = [12, 14, 15, 16, 18];
      const grpB = [20, 22, 23, 25, 27];
      let outVal = 19;
      const draw = () => {
        const grpA = [...baseA, outVal];
        const n1 = grpA.length, n2 = grpB.length;
        const mA = grpA.reduce((a, b) => a + b, 0) / n1;
        const mB = grpB.reduce((a, b) => a + b, 0) / n2;
        const sA2 = grpA.reduce((a, b) => a + (b - mA) ** 2, 0) / (n1 - 1);
        const sB2 = grpB.reduce((a, b) => a + (b - mB) ** 2, 0) / (n2 - 1);
        const sp2 = ((n1 - 1) * sA2 + (n2 - 1) * sB2) / (n1 + n2 - 2);
        const tStat = (mA - mB) / Math.sqrt(sp2 * (1 / n1 + 1 / n2));
        const pT = 2 * (1 - S.tCdf(Math.abs(tStat), n1 + n2 - 2));

        // Ranks (average ties)
        const all = grpA.map((v) => ({ v, g: "A" })).concat(grpB.map((v) => ({ v, g: "B" })));
        all.sort((a, b) => a.v - b.v);
        let i = 0;
        while (i < all.length) {
          let j = i;
          while (j + 1 < all.length && all[j + 1].v === all[i].v) j++;
          const avgRank = (i + j + 2) / 2;
          for (let k = i; k <= j; k++) all[k].r = avgRank;
          i = j + 1;
        }
        const W_A = all.filter((d) => d.g === "A").reduce((a, d) => a + d.r, 0);
        const U_A = W_A - (n1 * (n1 + 1)) / 2;
        const eW = (n1 * (n1 + n2 + 1)) / 2;
        const vW = (n1 * n2 * (n1 + n2 + 1)) / 12;
        const zW = (W_A - eW) / Math.sqrt(vW);
        const pW = 2 * (1 - S.normCdf(Math.abs(zW), 0, 1));

        const W = 640, H = 175;
        const root = S.svg(W, H);
        const xMax = Math.max(35, outVal + 5);
        const plot = S.makePlot(W, H, { l: 58, r: 20, t: 20, b: 36 }, [8, xMax], [0, 3]);
        S.drawAxes(root, plot, { xLabel: "観測値", yTicks: 0 });
        S.text(root, 48, plot.sy(2) + 4, "A群", { "text-anchor": "end", "font-weight": 600, fill: C.navy });
        S.text(root, 48, plot.sy(1) + 4, "B群", { "text-anchor": "end", "font-weight": 600, fill: C.green });

        // Group means
        S.el("line", { x1: plot.sx(mA), y1: plot.sy(2.35), x2: plot.sx(mA), y2: plot.sy(1.65), stroke: C.navy, "stroke-width": 2 }, root);
        S.el("line", { x1: plot.sx(mB), y1: plot.sy(1.35), x2: plot.sx(mB), y2: plot.sy(0.65), stroke: C.green, "stroke-width": 2 }, root);

        baseA.forEach((v) => S.el("circle", { cx: plot.sx(v), cy: plot.sy(2), r: 5, fill: C.navy }, root));
        S.el("circle", { cx: plot.sx(outVal), cy: plot.sy(2), r: 6.5, fill: C.red, stroke: "#fff", "stroke-width": 1.5 }, root);
        grpB.forEach((v) => S.el("circle", { cx: plot.sx(v), cy: plot.sy(1), r: 5, fill: C.green }, root));

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["A群平均 / B群平均", `${mA.toFixed(1)} / ${mB.toFixed(1)}`],
          ["t 統計量 (p値)", `${tStat.toFixed(2)} (${pT.toFixed(3)})`],
          ["順位和 W_A / U_A", `${W_A.toFixed(1)} / ${U_A.toFixed(1)}`],
          ["順位和 近似p値", pW.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "A群6番目の値（赤丸）", 10, 90, 1, outVal, (v) => String(v), (v) => { outVal = v; draw(); });
      draw();
    }
  );

  // Ch 14: 2-state Markov chain convergence to stationary distribution
  S.mountFigure(
    "fig-ch14",
    "図 14.1 2状態マルコフ連鎖の定常分布への収束",
    "推移確率 p12（状態1→2）と p21（状態2→1）、初期確率 π1(0) を動かすと、状態1にいる確率 π1(t) がステップ t に従って定常分布 π1* = p21 / (p12 + p21)（破線）へ収束する。",
    ({ controls, stage, metrics }) => {
      let p12 = 0.30, p21 = 0.20, init1 = 0.90;
      const draw = () => {
        const pi1Star = p21 / (p12 + p21);
        const lam2 = 1 - p12 - p21; // second eigenvalue
        const T = 20;
        const pts1 = [], pts2 = [];
        let cur = init1;
        for (let t = 0; t <= T; t++) {
          pts1.push([t, cur]);
          pts2.push([t, 1 - cur]);
          cur = cur * (1 - p12) + (1 - cur) * p21;
        }
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, T], [0, 1]);
        S.drawAxes(root, plot, { xLabel: "ステップ t", yLabel: "状態確率 π(t)", xTicks: 5, yTicks: 5 });
        S.el("line", { x1: plot.p.l, y1: plot.sy(pi1Star), x2: plot.p.l + plot.pw, y2: plot.sy(pi1Star), stroke: C.navy, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        S.el("line", { x1: plot.p.l, y1: plot.sy(1 - pi1Star), x2: plot.p.l + plot.pw, y2: plot.sy(1 - pi1Star), stroke: C.green, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        S.el("path", { d: S.curvePath(plot, pts1), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("path", { d: S.curvePath(plot, pts2), fill: "none", stroke: C.green, "stroke-width": 2 }, root);
        pts1.forEach((pt) => S.el("circle", { cx: plot.sx(pt[0]), cy: plot.sy(pt[1]), r: 2.8, fill: C.navy }, root));
        S.text(root, W - 20, 14, "青: π1(t) / 緑: π2(t) / 破線: 定常分布", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["定常分布 (π1*, π2*)", `(${pi1Star.toFixed(3)}, ${(1 - pi1Star).toFixed(3)})`],
          ["第2固有値 1 - p12 - p21", lam2.toFixed(2)],
          ["収束の様相", lam2 < 0 ? "振動しながら収束" : "単調に収束"],
        ]);
      };
      S.addSlider(controls, "p12 (1→2)", 0.05, 0.95, 0.05, p12, (v) => v.toFixed(2), (v) => { p12 = v; draw(); });
      S.addSlider(controls, "p21 (2→1)", 0.05, 0.95, 0.05, p21, (v) => v.toFixed(2), (v) => { p21 = v; draw(); });
      S.addSlider(controls, "初期分布 π1(0)", 0.0, 1.0, 0.05, init1, (v) => v.toFixed(2), (v) => { init1 = v; draw(); });
      draw();
    }
  );

  // Ch 15: M/M/1 Queue stationary distribution & waiting time explosion
  S.mountFigure(
    "fig-ch15",
    "図 15.1 M/M/1 待ち行列の系内人数定常分布とリトルの公式",
    "トラフィック密度 ρ = λ/μ が 1 に近づくと、定常分布 π_n = (1-ρ)ρ^n の裾が急激に伸び、平均系内人数 L = ρ/(1-ρ) と平均待ち時間 W_q が非線形に増大する。",
    ({ controls, stage, metrics }) => {
      let lam = 3.0, mu = 5.0;
      const draw = () => {
        const rho = lam / mu;
        const stable = rho < 0.999;
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const K = 15;
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-0.5, K + 0.5], [0, 0.85]);
        S.drawAxes(root, plot, { xLabel: "系内人数 n", yLabel: "定常確率 π_n", xTicks: 5, yTicks: 4 });
        if (stable) {
          for (let n = 0; n <= K; n++) {
            const p = (1 - rho) * Math.pow(rho, n);
            const cx = plot.sx(n), py = plot.sy(Math.min(0.85, p));
            S.el("rect", { x: cx - 12, y: py, width: 24, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.3 }, root);
          }
        } else {
          S.text(root, W / 2, H / 2, "ρ ≥ 1 のため定常分布が存在せず、待ち行列は発散する", { fill: C.red, "font-size": 13, "font-weight": 600 });
        }
        stage.innerHTML = "";
        stage.appendChild(root);
        if (stable) {
          const L = rho / (1 - rho);
          const Lq = (rho * rho) / (1 - rho);
          const Wtime = 1 / (mu - lam);
          const Wq = rho / (mu - lam);
          S.setMetrics(metrics, [
            ["稼働率 ρ = λ/μ", rho.toFixed(3)],
            ["平均系内人数 L", L.toFixed(2)],
            ["平均待ち人数 Lq", Lq.toFixed(2)],
            ["平均滞在時間 W", Wtime.toFixed(3)],
            ["平均待ち時間 Wq", Wq.toFixed(3)],
          ]);
        } else {
          S.setMetrics(metrics, [
            ["稼働率 ρ = λ/μ", `${rho.toFixed(2)} (不安定)`],
            ["平均系内人数 L", "∞"],
            ["平均待ち時間 Wq", "∞"],
          ]);
        }
      };
      S.addSlider(controls, "到着率 λ (人/時)", 0.5, 6.0, 0.1, lam, (v) => v.toFixed(1), (v) => { lam = v; draw(); });
      S.addSlider(controls, "サービス率 μ (人/時)", 1.0, 7.0, 0.1, mu, (v) => v.toFixed(1), (v) => { mu = v; draw(); });
      draw();
    }
  );

  // Ch 16: Interactive OLS regression & Sum of Squares decomposition
  S.mountFigure(
    "fig-ch16",
    "図 16.1 最小二乗直線と平方和の分解（S_T = S_R + S_E）",
    "グラフ内をクリックすると観測点を追加できる。点が直線の近くに集まるほど残差平方和 S_E（赤い縦線の二乗和）が小さく、決定係数 R² と F 値が大きくなる。",
    ({ controls, stage, metrics }) => {
      const initPts = [[1, 2.2], [2, 3.1], [3, 4.5], [4, 4.2], [5, 5.8], [6, 6.7], [7, 7.1], [8, 8.6]];
      let pts = initPts.map((p) => p.slice());
      const draw = () => {
        const n = pts.length;
        const mx = pts.reduce((a, p) => a + p[0], 0) / n;
        const my = pts.reduce((a, p) => a + p[1], 0) / n;
        const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
        const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
        const b1 = sxx > 1e-9 ? sxy / sxx : 0;
        const b0 = my - b1 * mx;
        const st = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0);
        const se = pts.reduce((a, p) => a + (p[1] - (b0 + b1 * p[0])) ** 2, 0);
        const sr = Math.max(0, st - se);
        const r2 = st > 1e-9 ? sr / st : 0;
        const adjR2 = n > 2 ? 1 - (1 - r2) * ((n - 1) / (n - 2)) : 0;
        const fVal = n > 2 && se > 1e-9 ? (sr / 1) / (se / (n - 2)) : Infinity;

        const W = 640, H = 245;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 18, b: 36 }, [0, 10], [0, 11]);
        S.drawAxes(root, plot, { xLabel: "説明変数 x（クリックで点を追加）", yLabel: "応答変数 y" });

        // Mean line y = my
        S.el("line", { x1: plot.sx(0), y1: plot.sy(my), x2: plot.sx(10), y2: plot.sy(my), stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.2 }, root);
        // OLS line
        S.el("line", { x1: plot.sx(0), y1: plot.sy(b0), x2: plot.sx(10), y2: plot.sy(b0 + 10 * b1), stroke: C.navy, "stroke-width": 2.2 }, root);

        // Residual segments & points
        pts.forEach(([x, y]) => {
          const yh = b0 + b1 * x;
          S.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(x), y2: plot.sy(yh), stroke: C.red, "stroke-width": 1.4, opacity: 0.8 }, root);
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 4.5, fill: C.navy }, root);
        });

        root.style.cursor = "crosshair";
        root.addEventListener("click", (ev) => {
          const rect = root.getBoundingClientRect();
          const px = ((ev.clientX - rect.left) / rect.width) * W;
          const py = ((ev.clientY - rect.top) / rect.height) * H;
          const x = plot.ix(px), y = plot.iy(py);
          if (x >= 0.2 && x <= 9.8 && y >= 0.2 && y <= 10.8 && pts.length < 30) {
            pts.push([x, y]);
            draw();
          }
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["回帰式", `ŷ = ${b0.toFixed(2)} + ${b1.toFixed(2)}x`],
          ["S_T = S_R + S_E", `${st.toFixed(2)} = ${sr.toFixed(2)} + ${se.toFixed(2)}`],
          ["R² / 自由度調整済", `${r2.toFixed(3)} / ${adjR2.toFixed(3)}`],
          ["F 統計量", isFinite(fVal) ? fVal.toFixed(2) : "∞"],
        ]);
      };
      S.addButton(controls, "初期データに戻す", () => { pts = initPts.map((p) => p.slice()); draw(); });
      draw();
    }
  );

  // Ch 17: Draggable point for Leverage h_ii and Cook's distance D_i
  S.mountFigure(
    "fig-ch17",
    "図 17.1 てこ比とクックの距離（赤い観測点をドラッグして回帰直線の変化を観察）",
    "赤い点を回帰直線の延長線上に動かすと、てこ比 h_ii は大きいが残差が小さいためクックの距離 D_i は小さい。そこから上下にずらすと直線全体が大きく引きずられ、D_i が急増する。",
    ({ controls, stage, metrics }) => {
      const fixed = [[1, 2.1], [2, 2.9], [3, 4.2], [4, 4.8], [5, 6.1], [6, 6.9]];
      let dragPt = [9.5, 4.0];
      let dragging = false;

      const draw = () => {
        const all = [...fixed, dragPt];
        const n = all.length;
        const fit = (arr) => {
          const m = arr.length;
          const mx = arr.reduce((a, p) => a + p[0], 0) / m;
          const my = arr.reduce((a, p) => a + p[1], 0) / m;
          const sxx = arr.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
          const sxy = arr.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
          const b1 = sxy / sxx, b0 = my - b1 * mx;
          const rss = arr.reduce((a, p) => a + (p[1] - (b0 + b1 * p[0])) ** 2, 0);
          return { mx, my, sxx, b0, b1, rss };
        };
        const fAll = fit(all);
        const fSub = fit(fixed);
        const h = 1 / n + ((dragPt[0] - fAll.mx) ** 2) / fAll.sxx;
        const e = dragPt[1] - (fAll.b0 + fAll.b1 * dragPt[0]);
        const s = Math.sqrt(fAll.rss / (n - 2));
        const r = s > 1e-9 ? e / (s * Math.sqrt(Math.max(1e-6, 1 - h))) : 0;
        const cook = ((r * r) / 2) * (h / Math.max(1e-6, 1 - h));

        const W = 640, H = 250;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 12], [0, 13]);
        S.drawAxes(root, plot, { xLabel: "x（赤点をドラッグ）", yLabel: "y" });

        // Regression without red point (dashed gray)
        S.el("line", { x1: plot.sx(0), y1: plot.sy(fSub.b0), x2: plot.sx(12), y2: plot.sy(fSub.b0 + 12 * fSub.b1), stroke: C.gray, "stroke-dasharray": "5 4", "stroke-width": 1.6 }, root);
        // Regression with red point (solid navy)
        S.el("line", { x1: plot.sx(0), y1: plot.sy(fAll.b0), x2: plot.sx(12), y2: plot.sy(fAll.b0 + 12 * fAll.b1), stroke: C.navy, "stroke-width": 2.3 }, root);

        fixed.forEach(([x, y]) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 4.5, fill: C.navy }, root));
        const handle = S.el("circle", { cx: plot.sx(dragPt[0]), cy: plot.sy(dragPt[1]), r: 8, fill: C.red, stroke: "#fff", "stroke-width": 2, style: "cursor: grab;" }, root);
        S.text(root, W - 20, 14, "実線: 全点回帰 / 破線: 赤点を除いた回帰", { "text-anchor": "end", "font-size": 10.5 });

        const updateFromPointer = (ev) => {
          const rect = root.getBoundingClientRect();
          const px = ((ev.clientX - rect.left) / rect.width) * W;
          const py = ((ev.clientY - rect.top) / rect.height) * H;
          dragPt[0] = Math.max(0.5, Math.min(11.5, plot.ix(px)));
          dragPt[1] = Math.max(0.5, Math.min(12.5, plot.iy(py)));
          draw();
        };
        handle.addEventListener("pointerdown", (ev) => { dragging = true; ev.preventDefault(); });
        root.addEventListener("pointermove", (ev) => { if (dragging) updateFromPointer(ev); });
        window.addEventListener("pointerup", () => { dragging = false; }, { once: true });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["赤点の座標", `(${dragPt[0].toFixed(1)}, ${dragPt[1].toFixed(1)})`],
          ["てこ比 h_ii", h.toFixed(3)],
          ["標準化残差 r_i", r.toFixed(2)],
          ["クックの距離 D_i", cook.toFixed(3)],
        ]);
      };
      S.addButton(controls, "高てこ・大残差 (9.5, 4.0)", () => { dragPt = [9.5, 4.0]; draw(); });
      S.addButton(controls, "高てこ・小残差 (9.5, 10.5)", () => { dragPt = [9.5, 10.5]; draw(); });
      S.addButton(controls, "低てこ・大残差 (3.5, 10.5)", () => { dragPt = [3.5, 10.5]; draw(); });
      draw();
    }
  );

  // Ch 18: Logistic curve & ROC curve linked with threshold c
  S.mountFigure(
    "fig-ch18",
    "図 18.1 ロジスティック曲線と分類閾値 c・ROC曲線の連動",
    "回帰係数 β1 が大きいほど確率曲線が急に立ち上がり AUC が 1 に近づく。分類閾値 c を動かすと、左図の境界線と右図の ROC 曲線上の点（偽陽性率・感度）が連動して移動する。",
    ({ controls, stage, metrics }) => {
      let b1 = 1.5, thr = 0.50;
      const sample = [
        [-2.4, 0], [-1.9, 0], [-1.5, 0], [-1.1, 0], [-0.8, 0], [-0.5, 1], [-0.3, 0], [0.0, 0],
        [0.1, 1], [0.4, 0], [0.6, 1], [0.9, 1], [1.2, 0], [1.4, 1], [1.8, 1], [2.2, 1], [2.6, 1],
      ];
      const draw = () => {
        const sig = (x) => 1 / (1 + Math.exp(-b1 * x));
        const W = 660, H = 230;
        const root = S.svg(W, H);
        // Left: Logistic curve
        const p1 = S.makePlot(330, H, { l: 44, r: 14, t: 22, b: 36 }, [-3, 3], [-0.05, 1.05]);
        S.drawAxes(root, p1, { xLabel: "説明変数 x", yLabel: "確率 p(x)", xTicks: 6, yTicks: 5 });
        const curve = [];
        for (let i = 0; i <= 120; i++) {
          const x = -3 + (i / 120) * 6;
          curve.push([x, sig(x)]);
        }
        S.el("line", { x1: p1.p.l, y1: p1.sy(thr), x2: p1.p.l + p1.pw, y2: p1.sy(thr), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.el("path", { d: S.curvePath(p1, curve), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        sample.forEach(([x, y]) => {
          S.el("circle", { cx: p1.sx(x), cy: p1.sy(y), r: 3.6, fill: y === 1 ? C.navy : C.amber, opacity: 0.85 }, root);
        });
        S.text(root, 175, 14, "ロジスティック曲線と閾値 c", { "font-size": 10.5 });

        // Right: ROC curve (theoretical normal score separation driven by b1)
        const g2 = S.el("g", { transform: "translate(350,0)" }, root);
        const p2 = S.makePlot(300, H, { l: 46, r: 16, t: 22, b: 36 }, [0, 1], [0, 1]);
        S.drawAxes(g2, p2, { xLabel: "偽陽性率 (FPR)", yLabel: "真陽性率 (感度)", xTicks: 5, yTicks: 5 });
        S.el("line", { x1: p2.sx(0), y1: p2.sy(0), x2: p2.sx(1), y2: p2.sy(1), stroke: C.gray, "stroke-dasharray": "4 3" }, g2);
        const dPrime = Math.max(0.1, b1 * 1.15);
        const rocPts = [];
        for (let i = 0; i <= 120; i++) {
          const t = -4.5 + (i / 120) * 9.0;
          const fpr = 1 - S.normCdf(t, -dPrime / 2, 1);
          const tpr = 1 - S.normCdf(t, dPrime / 2, 1);
          rocPts.push([fpr, tpr]);
        }
        rocPts.sort((a, b) => a[0] - b[0]);
        S.el("path", { d: S.areaPath(p2, rocPts, 0), fill: C.navyFill }, g2);
        S.el("path", { d: S.curvePath(p2, rocPts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, g2);

        // Operating point for current threshold thr
        const xCut = Math.log(thr / (1 - thr)) / b1;
        const fprCur = 1 - S.normCdf(xCut, -dPrime / 2, 1);
        const tprCur = 1 - S.normCdf(xCut, dPrime / 2, 1);
        const auc = S.normCdf(dPrime / Math.SQRT2, 0, 1);
        S.el("circle", { cx: p2.sx(fprCur), cy: p2.sy(tprCur), r: 5.5, fill: C.red, stroke: "#fff", "stroke-width": 1.5 }, g2);
        S.text(g2, 165, 14, "ROC 曲線と動作点", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["オッズ比 exp(β1)", Math.exp(b1).toFixed(2)],
          ["感度 (TPR)", `${(tprCur * 100).toFixed(1)}%`],
          ["偽陽性率 (FPR)", `${(fprCur * 100).toFixed(1)}%`],
          ["AUC", auc.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "傾き β1", 0.3, 3.0, 0.1, b1, (v) => v.toFixed(1), (v) => { b1 = v; draw(); });
      S.addSlider(controls, "分類閾値 c", 0.05, 0.95, 0.05, thr, (v) => v.toFixed(2), (v) => { thr = v; draw(); });
      draw();
    }
  );

  // Ch 19: Ridge (L2 circle) vs Lasso (L1 diamond) geometry
  S.mountFigure(
    "fig-ch19",
    "図 19.1 リッジ回帰（L2円）とラッソ回帰（L1菱形）の制約領域と接点",
    "制約半径 s を縮める（正則化 λ を強める）と、RSS等高線の楕円と制約領域の接点が原点へ近づく。ラッソの菱形では軸上の角に接するため β1 = 0 のスパース解が生じる。",
    ({ controls, stage, metrics }) => {
      let radius = 1.6;
      const bHat = [1.0, 2.6];
      const draw = () => {
        const W = 636, H = 300;
        const root = S.svg(W, H);
        // Solve 2D constrained RSS numerically on boundary for crisp accuracy
        // Q(b) = (b1 - b1h)^2 + 0.5*(b2 - b2h)^2 + 0.6*(b1-b1h)*(b2-b2h)
        const rss = (b1, b2) => {
          const d1 = b1 - bHat[0], d2 = b2 - bHat[1];
          return 1.2 * d1 * d1 + 0.6 * d2 * d2 + 0.7 * d1 * d2;
        };
        // Find minimum on L2 disk and L1 diamond
        let bestL2 = bHat.slice(), minL2 = Infinity;
        let bestL1 = bHat.slice(), minL1 = Infinity;
        if (Math.hypot(bHat[0], bHat[1]) <= radius) {
          bestL2 = bHat.slice(); minL2 = 0;
        } else {
          for (let k = 0; k < 720; k++) {
            const ang = (k / 720) * 2 * Math.PI;
            const x = radius * Math.cos(ang), y = radius * Math.sin(ang);
            const v = rss(x, y);
            if (v < minL2) { minL2 = v; bestL2 = [x, y]; }
          }
        }
        if (Math.abs(bHat[0]) + Math.abs(bHat[1]) <= radius) {
          bestL1 = bHat.slice(); minL1 = 0;
        } else {
          const segs = [[radius, 0, 0, radius], [0, radius, -radius, 0], [-radius, 0, 0, -radius], [0, -radius, radius, 0]];
          segs.forEach(([x1, y1, x2, y2]) => {
            for (let k = 0; k <= 200; k++) {
              const t = k / 200;
              const x = x1 + t * (x2 - x1), y = y1 + t * (y2 - y1);
              const v = rss(x, y);
              if (v < minL1) { minL1 = v; bestL1 = [x, y]; }
            }
          });
        }

        const drawPanel = (tx, title, mode, best, bestVal) => {
          const g = S.el("g", { transform: `translate(${tx},0)` }, root);
          const plot = S.makePlot(298, H, { l: 42, r: 16, t: 24, b: 36 }, [-2.5, 3.5], [-2.5, 3.5]);
          S.drawAxes(g, plot, { xLabel: "β1", yLabel: "β2", xTicks: 6, yTicks: 6 });
          // Zero axes
          S.el("line", { x1: plot.sx(0), y1: plot.p.t, x2: plot.sx(0), y2: plot.p.t + plot.ph, stroke: C.axis, "stroke-width": 1 }, g);
          S.el("line", { x1: plot.p.l, y1: plot.sy(0), x2: plot.p.l + plot.pw, y2: plot.sy(0), stroke: C.axis, "stroke-width": 1 }, g);

          // Constraint region
          if (mode === "l2") {
            const rx = plot.sx(radius) - plot.sx(0);
            const ry = plot.sy(0) - plot.sy(radius);
            S.el("ellipse", { cx: plot.sx(0), cy: plot.sy(0), rx, ry, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.8 }, g);
          } else {
            const pts = [[radius, 0], [0, radius], [-radius, 0], [0, -radius]].map((p) => `${plot.sx(p[0]).toFixed(1)},${plot.sy(p[1]).toFixed(1)}`).join(" ");
            S.el("polygon", { points: pts, fill: C.greenFill, stroke: C.green, "stroke-width": 1.8 }, g);
          }

          // RSS contour ellipses (using eigen-decomposition of quadratic matrix [[1.2, 0.35], [0.35, 0.6]])
          const levels = [0.25, 0.8, Math.max(0.1, bestVal)];
          levels.forEach((lev, idx) => {
            const ePts = [];
            for (let k = 0; k <= 120; k++) {
              const ang = (k / 120) * 2 * Math.PI;
              const u = Math.cos(ang), v = Math.sin(ang);
              const q = 1.2 * u * u + 0.6 * v * v + 0.7 * u * v;
              const sc = Math.sqrt(lev / q);
              ePts.push([bHat[0] + sc * u, bHat[1] + sc * v]);
            }
            S.el("path", { d: S.curvePath(plot, ePts), fill: "none", stroke: idx === 2 ? C.red : C.amber, "stroke-width": idx === 2 ? 1.8 : 1, "stroke-dasharray": idx === 2 ? "" : "3 3" }, g);
          });

          // OLS & constrained solutions
          S.el("circle", { cx: plot.sx(bHat[0]), cy: plot.sy(bHat[1]), r: 4, fill: C.ink }, g);
          S.text(g, plot.sx(bHat[0]) + 18, plot.sy(bHat[1]) - 6, "β̂_OLS", { "font-size": 10 });
          S.el("circle", { cx: plot.sx(best[0]), cy: plot.sy(best[1]), r: 5.5, fill: C.red, stroke: "#fff", "stroke-width": 1.5 }, g);
          S.text(g, 165, 14, title, { "font-size": 11, "font-weight": 600 });
        };

        drawPanel(0, "リッジ回帰（L2: β1² + β2² ≤ s²）", "l2", bestL2, minL2);
        drawPanel(328, "ラッソ回帰（L1: |β1| + |β2| ≤ s）", "l1", bestL1, minL1);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["OLS解 (β1, β2)", `(${bHat[0].toFixed(2)}, ${bHat[1].toFixed(2)})`],
          ["リッジ解", `(${bestL2[0].toFixed(2)}, ${bestL2[1].toFixed(2)})`],
          ["ラッソ解", `(${Math.abs(bestL1[0]) < 0.02 ? "0.00" : bestL1[0].toFixed(2)}, ${bestL1[1].toFixed(2)})`],
        ]);
      };
      S.addSlider(controls, "制約サイズ s（小さいほど正則化強）", 0.5, 3.6, 0.1, radius, (v) => v.toFixed(1), (v) => { radius = v; draw(); });
      draw();
    }
  );

  // Ch 20: One-way ANOVA between-group vs within-group variance
  S.mountFigure(
    "fig-ch20",
    "図 20.1 一元配置分散分析における群間変動と群内変動のバランス",
    "群平均の開き Δ を広げると群間平均平方 MS_A が増えて F 値が上昇し、群内のばらつき σ を増やすと群内平均平方 MS_E が膨らんで同じ平均差でも有意差が消えていく。",
    ({ controls, stage, metrics }) => {
      let delta = 2.0, sigma = 2.0;
      const rng = S.makeRng(2025);
      const zNoise = [0, 1, 2].map(() => Array.from({ length: 10 }, () => S.randNorm(rng)));
      const draw = () => {
        const means0 = [10 - delta, 10, 10 + delta];
        const groups = means0.map((m, g) => zNoise[g].map((z) => m + sigma * z));
        const gMeans = groups.map((arr) => arr.reduce((a, b) => a + b, 0) / arr.length);
        const grand = gMeans.reduce((a, b) => a + b, 0) / 3;
        const sa = groups.reduce((acc, arr, g) => acc + arr.length * (gMeans[g] - grand) ** 2, 0);
        const se = groups.reduce((acc, arr, g) => acc + arr.reduce((s, v) => s + (v - gMeans[g]) ** 2, 0), 0);
        const msa = sa / 2, mse = se / 27;
        const fVal = msa / mse;
        const pVal = Math.max(0, 1 - S.fCdf(fVal, 2, 27));

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0.3, 3.7], [0, 20]);
        S.drawAxes(root, plot, { xLabel: "処理群 (1, 2, 3)", yLabel: "観測値", xTicks: 3, yTicks: 4 });
        S.el("line", { x1: plot.p.l, y1: plot.sy(grand), x2: plot.p.l + plot.pw, y2: plot.sy(grand), stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        const cols = [C.navy, C.green, C.amber];
        groups.forEach((arr, g) => {
          const cx = plot.sx(g + 1);
          arr.forEach((v, i) => {
            const jx = ((i - 4.5) / 10) * 32;
            const y = Math.max(0.3, Math.min(19.7, v));
            S.el("circle", { cx: cx + jx, cy: plot.sy(y), r: 3.6, fill: cols[g], opacity: 0.78 }, root);
          });
          S.el("line", { x1: cx - 28, y1: plot.sy(gMeans[g]), x2: cx + 28, y2: plot.sy(gMeans[g]), stroke: C.red, "stroke-width": 2.4 }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["群間平均平方 MS_A", msa.toFixed(2)],
          ["群内平均平方 MS_E", mse.toFixed(2)],
          ["F(2, 27)", fVal.toFixed(2)],
          ["p 値", pVal < 0.0001 ? "< 0.0001" : pVal.toFixed(4)],
        ]);
      };
      S.addSlider(controls, "群平均の差 Δ", 0.0, 5.0, 0.2, delta, (v) => v.toFixed(1), (v) => { delta = v; draw(); });
      S.addSlider(controls, "群内標準偏差 σ", 0.5, 5.0, 0.2, sigma, (v) => v.toFixed(1), (v) => { sigma = v; draw(); });
      draw();
    }
  );

  // Ch 21: SRS vs Stratified (Proportional & Neyman) variance comparison
  S.mountFigure(
    "fig-ch21",
    "図 21.1 単純無作為抽出と層化抽出（比例配分・ネイマン最適配分）の分散比較",
    "層間の平均差が大きいほど層化抽出（比例配分）が単純無作為抽出の分散を大きく削減する。さらに層ごとの標準偏差 S1, S2 に差があると、ネイマン最適配分がいっそう分散を縮める。",
    ({ controls, stage, metrics }) => {
      let meanDiff = 20, s1 = 4, s2 = 16;
      const draw = () => {
        const w1 = 0.5, w2 = 0.5, n = 100;
        const varWithin = w1 * s1 * s1 + w2 * s2 * s2;
        const varBetween = w1 * w2 * meanDiff * meanDiff;
        const vSRS = (varWithin + varBetween) / n;
        const vProp = varWithin / n;
        const vNeyman = ((w1 * s1 + w2 * s2) ** 2) / n;
        const n1Opt = Math.round(n * (w1 * s1) / (w1 * s1 + w2 * s2));
        const n2Opt = n - n1Opt;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const yMax = Math.max(vSRS * 1.2, 0.5);
        const plot = S.makePlot(W, H, { l: 54, r: 24, t: 22, b: 40 }, [0, 3.6], [0, yMax]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "標本平均の分散 V(ȳ)" });

        const items = [
          { x: 0.7, v: vSRS, col: C.gray, label: "単純無作為抽出" },
          { x: 1.8, v: vProp, col: C.navy, label: "層化（比例配分）" },
          { x: 2.9, v: vNeyman, col: C.green, label: "層化（ネイマン配分）" },
        ];
        items.forEach((it) => {
          const cx = plot.sx(it.x), py = plot.sy(it.v);
          S.el("rect", { x: cx - 38, y: py, width: 76, height: plot.sy(0) - py, fill: it.col, opacity: 0.82 }, root);
          S.text(root, cx, py - 6, it.v.toFixed(3), { "font-weight": 600, fill: it.col });
          S.text(root, cx, plot.p.t + plot.ph + 18, it.label, { "font-size": 11 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["単純無作為に対する分散比(比例)", `${((vProp / vSRS) * 100).toFixed(1)}%`],
          ["単純無作為に対する分散比(ネイマン)", `${((vNeyman / vSRS) * 100).toFixed(1)}%`],
          ["ネイマン最適配分 (n1, n2)", `(${n1Opt}, ${n2Opt})`],
        ]);
      };
      S.addSlider(controls, "層間の平均差 |μ1-μ2|", 0, 40, 2, meanDiff, (v) => String(v), (v) => { meanDiff = v; draw(); });
      S.addSlider(controls, "第1層の標準偏差 S1", 2, 20, 1, s1, (v) => String(v), (v) => { s1 = v; draw(); });
      S.addSlider(controls, "第2層の標準偏差 S2", 2, 20, 1, s2, (v) => String(v), (v) => { s2 = v; draw(); });
      draw();
    }
  );

  // Ch 22: PCA projection angle slider (variance maximization = residual minimization)
  S.mountFigure(
    "fig-ch22",
    "図 22.1 主成分分析における射影軸の回転と分散最大化",
    "射影軸の角度 θ を回すと、各点から軸へ下ろした垂線の長さの二乗和（残差分散）が減るのと同時に、軸上の射影点の分散が最大化する。固有ベクトル方向で寄与率が最大になる。",
    ({ controls, stage, metrics }) => {
      const rng = S.makeRng(2201);
      const raw = Array.from({ length: 36 }, () => {
        const u = S.randNorm(rng) * 2.1;
        const v = S.randNorm(rng) * 0.7;
        const ang = (35 * Math.PI) / 180;
        return [u * Math.cos(ang) - v * Math.sin(ang), u * Math.sin(ang) + v * Math.cos(ang)];
      });
      // Center data
      const mx = raw.reduce((a, p) => a + p[0], 0) / raw.length;
      const my = raw.reduce((a, p) => a + p[1], 0) / raw.length;
      const pts = raw.map((p) => [p[0] - mx, p[1] - my]);
      const n = pts.length;
      const sxx = pts.reduce((a, p) => a + p[0] * p[0], 0) / n;
      const syy = pts.reduce((a, p) => a + p[1] * p[1], 0) / n;
      const sxy = pts.reduce((a, p) => a + p[0] * p[1], 0) / n;
      const totalVar = sxx + syy;
      const tr = sxx + syy, det = sxx * syy - sxy * sxy;
      const lam1 = 0.5 * (tr + Math.sqrt(Math.max(0, tr * tr - 4 * det)));
      const optDeg = ((0.5 * Math.atan2(2 * sxy, sxx - syy)) * 180) / Math.PI;
      const optAngle = optDeg < 0 ? optDeg + 180 : optDeg;

      let deg = 0;
      let sl;
      const draw = () => {
        const rad = (deg * Math.PI) / 180;
        const wx = Math.cos(rad), wy = Math.sin(rad);
        const projVar = wx * wx * sxx + 2 * wx * wy * sxy + wy * wy * syy;
        const residVar = Math.max(0, totalVar - projVar);

        const W = 430, H = 414;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 22, t: 18, b: 36 }, [-6, 6], [-6, 6]);
        S.drawAxes(root, plot, { xLabel: "x1（中心化済）", yLabel: "x2（中心化済）", xTicks: 6, yTicks: 6 });
        // Origin reference lines
        S.el("line", { x1: plot.sx(0), y1: plot.p.t, x2: plot.sx(0), y2: plot.p.t + plot.ph, stroke: C.axis, "stroke-width": 0.9, opacity: 0.4 }, root);
        S.el("line", { x1: plot.p.l, y1: plot.sy(0), x2: plot.p.l + plot.pw, y2: plot.sy(0), stroke: C.axis, "stroke-width": 0.9, opacity: 0.4 }, root);

        // Projection line clipped neatly to [-5.8, 5.8]^2
        const tLim = 5.8 / Math.max(Math.abs(wx), Math.abs(wy), 1e-6);
        S.el("line", { x1: plot.sx(-tLim * wx), y1: plot.sy(-tLim * wy), x2: plot.sx(tLim * wx), y2: plot.sy(tLim * wy), stroke: C.navy, "stroke-width": 2.2 }, root);
        let maxResid = -1, markPt = null;
        pts.forEach(([x, y]) => {
          const z = x * wx + y * wy;
          const px = z * wx, py = z * wy;
          const d = Math.hypot(x - px, y - py);
          if (d > maxResid) { maxResid = d; markPt = { x, y, px, py, d }; }
          S.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(px), y2: plot.sy(py), stroke: C.red, "stroke-width": 1.0, opacity: 0.55 }, root);
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.4, fill: C.navy, opacity: 0.82 }, root);
          S.el("circle", { cx: plot.sx(px), cy: plot.sy(py), r: 2.4, fill: C.red }, root);
        });
        // Draw right-angle symbol at the foot of the longest residual segment
        if (markPt && markPt.d > 0.45) {
          const { x, y, px, py, d } = markPt;
          const nx = (x - px) / d, ny = (y - py) / d;
          const sz = 0.30;
          const a = [px + sz * wx, py + sz * wy];
          const b = [px + sz * wx + sz * nx, py + sz * wy + sz * ny];
          const c = [px + sz * nx, py + sz * ny];
          S.el("path", { d: S.curvePath(plot, [a, b, c]), fill: "none", stroke: C.red, "stroke-width": 1.3 }, root);
        }

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["射影分散 wᵀSw", projVar.toFixed(3)],
          ["残差分散（赤線二乗平均）", residVar.toFixed(3)],
          ["寄与率", `${((projVar / totalVar) * 100).toFixed(1)}%`],
          ["最大固有値 λ1 (最適角)", `${lam1.toFixed(3)} (${optAngle.toFixed(1)}°)`],
        ]);
      };
      sl = S.addSlider(controls, "射影軸の角度 θ", 0, 180, 1, deg, (v) => `${v}°`, (v) => { deg = v; draw(); });
      S.addButton(controls, "第1主成分方向へ合わせる", () => { deg = Math.round(optAngle); sl.setValue(deg); draw(); });
      draw();
    }
  );
})();
