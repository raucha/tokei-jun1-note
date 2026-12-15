// Additional inline interactive figures for Chapters 12 to 22 (22 figures)
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 12-a: 2x2 Independence test (Observed vs Expected, Pearson chi2 vs G-stat)
  S.mountFigure(
    "fig-ch12-a",
    "図 12.2 2×2 分割表の独立性検定（観測度数 vs 期待度数・ピアソン χ² と尤度比 G）",
    "左上セル a（行計50・列計50・総計100を固定）を動かすと、独立時の期待度数 25 との差が広がり、ピアソン χ²・イェーツ補正・尤度比統計量 G が連動して増大する。",
    ({ controls, stage, metrics }) => {
      let a = 33;
      const draw = () => {
        const b = 50 - a, c = 50 - a, d = a;
        const cells = [a, b, c, d], E = 25;
        const chi2 = cells.reduce((s, o) => s + ((o - E) ** 2) / E, 0);
        const yates = cells.reduce((s, o) => s + (Math.max(0, Math.abs(o - E) - 0.5) ** 2) / E, 0);
        const gStat = 2 * cells.reduce((s, o) => s + (o > 0 ? o * Math.log(o / E) : 0), 0);
        const pVal = Math.max(0, 1 - S.chi2Cdf(chi2, 1));

        const W = 640, H = 195;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.3, 4.7], [0, 52]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "度数", yTicks: 5 });
        S.el("line", { x1: plot.p.l, y1: plot.sy(E), x2: plot.p.l + plot.pw, y2: plot.sy(E), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, root);
        const labels = ["セル (1,1) a", "セル (1,2) b", "セル (2,1) c", "セル (2,2) d"];
        cells.forEach((o, i) => {
          const cx = plot.sx(i + 1), py = plot.sy(o);
          S.el("rect", { x: cx - 28, y: py, width: 56, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.5 }, root);
          S.text(root, cx, py - 5, String(o), { "font-weight": 600, fill: C.navy });
          S.text(root, cx, plot.p.t + plot.ph + 16, labels[i], { "font-size": 10.5 });
        });
        S.text(root, W - 20, 14, "棒: 観測度数 / 赤破線: 独立時の期待度数 25", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["ピアソン χ² (df=1)", chi2.toFixed(3)],
          ["イェーツ補正 χ²", yates.toFixed(3)],
          ["尤度比統計量 G", gStat.toFixed(3)],
          ["p 値 (χ²)", pVal < 0.0001 ? "< 0.0001" : pVal.toFixed(4)],
        ]);
      };
      S.addSlider(controls, "左上セル a (期待値 25)", 5, 45, 1, a, (v) => String(v), (v) => { a = v; draw(); });
      draw();
    }
  );

  // Ch 12-b: Normal Q-Q plot diagnostic explorer
  S.mountFigure(
    "fig-ch12-b",
    "図 12.3 正規 Q-Q プロットによる分布形状の診断",
    "標本分布を切り替えると、正規分布では点が45度線上に並ぶのに対し、右歪み（指数）では下に凸の曲線、重い裾（t(3)）では両端が離れるS字型、一様分布では逆S字型が現れる。",
    ({ controls, stage, metrics }) => {
      let dist = "norm";
      const rng = S.makeRng(1203);
      const n = 40;
      const rawU = Array.from({ length: n }, () => rng());
      const rawZ = Array.from({ length: n }, () => S.randNorm(rng));
      const draw = () => {
        let vals;
        if (dist === "norm") vals = rawZ.slice();
        else if (dist === "exp") vals = rawU.map((u) => -Math.log(Math.max(1e-6, 1 - u)));
        else if (dist === "heavy") vals = rawZ.map((z, i) => z / Math.sqrt(((rawZ[(i + 1) % n] ** 2 + rawZ[(i + 2) % n] ** 2 + rawZ[(i + 3) % n] ** 2) / 3) + 0.08));
        else vals = rawU.map((u) => (u - 0.5) * 3.46);

        const m = vals.reduce((a, b) => a + b, 0) / n;
        const sd = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
        const std = vals.map((v) => (v - m) / sd).sort((a, b) => a - b);
        const thQ = std.map((_, i) => S.normInv((i + 0.5) / n));

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [-2.6, 2.6], [-3.2, 3.6]);
        S.drawAxes(root, plot, { xLabel: "理論正規分位点", yLabel: "標準化標本分位点" });
        S.el("line", { x1: plot.sx(-2.5), y1: plot.sy(-2.5), x2: plot.sx(2.5), y2: plot.sy(2.5), stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        std.forEach((yv, i) => {
          const yCl = Math.max(-3.1, Math.min(3.5, yv));
          S.el("circle", { cx: plot.sx(thQ[i]), cy: plot.sy(yCl), r: 3.6, fill: C.navy, opacity: 0.85 }, root);
        });

        const skew = std.reduce((a, v) => a + v ** 3, 0) / n;
        const kurt = std.reduce((a, v) => a + v ** 4, 0) / n - 3;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["標本歪度", skew.toFixed(2)],
          ["標本超過尖度", kurt.toFixed(2)],
          ["Q-Qパターンの特徴", dist === "norm" ? "直線に沿う" : dist === "exp" ? "下に凸（右に長い裾）" : dist === "heavy" ? "両端が外れるS字（重い裾）" : "両端が寝る逆S字（軽い裾）"],
        ]);
      };
      S.addSelect(controls, "母集団の分布", [["norm", "正規分布 N(0,1)"], ["exp", "指数分布（右歪み）"], ["heavy", "重い裾（t分布型）"], ["unif", "一様分布（軽い裾）"]], dist, (v) => { dist = v; draw(); });
      draw();
    }
  );

  // Ch 13-a: Sign test vs Wilcoxon signed-rank test (magnitude sensitivity)
  S.mountFigure(
    "fig-ch13-a",
    "図 13.2 符号検定とウィルコクソン符号付順位検定の違い（差の大きさの反映）",
    "正の差が 6 個・負の差が 2 個のペアデータで、負の差の絶対値を小さくすると、符号の個数しか見ない符号検定は変わらないが、順位を使う符号付順位統計量 T+ は大きくなり有意に近づく。",
    ({ controls, stage, metrics }) => {
      let negMag = 1.0;
      const posDiffs = [4.2, 5.1, 6.0, 7.3, 8.5, 9.2];
      const draw = () => {
        const diffs = [-negMag, -(negMag * 1.4), ...posDiffs];
        const ranked = diffs.map((d) => ({ d, abs: Math.abs(d) })).sort((a, b) => a.abs - b.abs);
        ranked.forEach((item, idx) => { item.rank = idx + 1; });
        const tPlus = ranked.filter((x) => x.d > 0).reduce((s, x) => s + x.rank, 0);
        const tMinus = ranked.filter((x) => x.d < 0).reduce((s, x) => s + x.rank, 0);
        const n = diffs.length;
        const eT = (n * (n + 1)) / 4;
        const sdT = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24);
        const zW = (tPlus - eT) / sdT;
        const pWil = 2 * (1 - S.normCdf(Math.abs(zW)));
        // Exact two-sided sign test p for 6/8 successes: 2*(C(8,6)+C(8,7)+C(8,8))/256 = 2*37/256
        const pSign = (2 * (28 + 8 + 1)) / 256;

        const W = 640, H = 190;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-11, 11], [0.4, n + 0.6]);
        S.drawAxes(root, plot, { xLabel: "ペア差 d_i = x_i - y_i", yLabel: "順位 (|d_i|の昇順)", yTicks: 4 });
        S.el("line", { x1: plot.sx(0), y1: plot.p.t, x2: plot.sx(0), y2: plot.p.t + plot.ph, stroke: C.axis, "stroke-width": 1.3 }, root);
        ranked.forEach((it) => {
          const y = plot.sy(it.rank);
          const col = it.d > 0 ? C.navy : C.red;
          S.el("line", { x1: plot.sx(0), y1: y, x2: plot.sx(it.d), y2: y, stroke: col, "stroke-width": 5, opacity: 0.8 }, root);
          S.text(root, plot.sx(it.d) + (it.d > 0 ? 18 : -18), y + 3.5, `順位${it.rank}`, { "font-size": 9.5, fill: col });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["符号検定 (正6/8) 両側p値", pSign.toFixed(3)],
          ["符号付順位和 T+ / T-", `${tPlus} / ${tMinus}`],
          ["ウィルコクソン近似両側p値", pWil.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "負の差の大きさ |d-|", 0.5, 8.0, 0.5, negMag, (v) => v.toFixed(1), (v) => { negMag = v; draw(); });
      draw();
    }
  );

  // Ch 13-b: Pearson vs Spearman vs Kendall correlation under monotone nonlinearity
  S.mountFigure(
    "fig-ch13-b",
    "図 13.3 ピアソン r・スピアマン ρ_s・ケンドール τ の比較（単調非線形性）",
    "曲率パワー p を上げて Y = X^p の非線形性を強めると、直線性を測るピアソン相関 r は低下していくが、順序関係を測るスピアマン ρ_s とケンドール τ は厳密に 1.000 を保つ。",
    ({ controls, stage, metrics }) => {
      let pow = 3.0;
      const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const draw = () => {
        const ys = xs.map((x) => Math.pow(x / 10, pow) * 10);
        const n = xs.length;
        const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
        const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
        const syy = ys.reduce((a, y) => a + (y - my) ** 2, 0);
        const sxy = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0);
        const pearson = sxy / Math.sqrt(sxx * syy);
        // Strictly monotone increasing -> Spearman = 1, Kendall = 1
        const W = 640, H = 205;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, 11], [-0.5, 10.8]);
        S.drawAxes(root, plot, { xLabel: "X", yLabel: `Y = 10·(X/10)^${pow.toFixed(1)}` });
        const b1 = sxy / sxx, b0 = my - b1 * mx;
        S.el("line", { x1: plot.sx(1), y1: plot.sy(b0 + b1), x2: plot.sx(10), y2: plot.sy(b0 + 10 * b1), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        xs.forEach((x, i) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(ys[i]), r: 4.5, fill: C.navy }, root));

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["ピアソン相関係数 r", pearson.toFixed(3)],
          ["スピアマン順位相関 ρ_s", "1.000"],
          ["ケンドール順位相関 τ", "1.000"],
        ]);
      };
      S.addSlider(controls, "非線形指数 p (Y ∝ X^p)", 1.0, 8.0, 0.5, pow, (v) => v.toFixed(1), (v) => { pow = v; draw(); });
      draw();
    }
  );

  // Ch 14-a: State classification viewer (Irreducible vs Periodic vs Absorbing)
  S.mountFigure(
    "fig-ch14-a",
    "図 14.2 マルコフ連鎖の状態分類（既約・周期的・吸収マルコフ連鎖）",
    "3種類の代表的な推移グラフを切り替えると、各状態の連通類・周期・再帰/一時状態の区別と、極限分布が一意に存在する条件を比較できる。",
    ({ controls, stage, metrics }) => {
      let kind = "irred";
      const presets = {
        irred: {
          nodes: [{ id: "1", x: 160, y: 105 }, { id: "2", x: 320, y: 105 }, { id: "3", x: 480, y: 105 }],
          edges: [[0, 1, "0.5"], [1, 2, "0.5"], [2, 0, "0.6"], [0, 0, "0.5"], [1, 0, "0.5"], [2, 1, "0.4"]],
          info: [["既約性", "既約（全状態が連通）"], ["周期", "非周期 (d=1)"], ["極限分布", "一意に収束"]],
        },
        periodic: {
          nodes: [{ id: "1", x: 190, y: 105 }, { id: "2", x: 450, y: 105 }],
          edges: [[0, 1, "1.0"], [1, 0, "1.0"]],
          info: [["既約性", "既約"], ["周期", "周期 d = 2"], ["極限分布", "振動し収束しない（定常分布は (0.5, 0.5)）"]],
        },
        absorb: {
          nodes: [{ id: "0 (吸収)", x: 140, y: 105 }, { id: "1 (一時)", x: 320, y: 105 }, { id: "2 (吸収)", x: 500, y: 105 }],
          edges: [[0, 0, "1.0"], [1, 0, "0.4"], [1, 2, "0.6"], [2, 2, "1.0"]],
          info: [["既約性", "可約（連通類3つ）"], ["状態分類", "0,2:吸収(再帰) / 1:一時"], ["極限分布", "初期状態に依存"]],
        },
      };
      const draw = () => {
        const pr = presets[kind];
        const W = 640, H = 190;
        const root = S.svg(W, H);
        const defs = S.el("defs", {}, root);
        const mk = S.el("marker", { id: "mk-mc", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, defs);
        S.el("path", { d: "M0 1 L10 5 L0 9 z", fill: C.navy }, mk);

        pr.edges.forEach(([u, v, lb]) => {
          const a = pr.nodes[u], b = pr.nodes[v];
          if (u === v) {
            S.el("path", { d: `M ${a.x - 14} ${a.y - 24} C ${a.x - 36} ${a.y - 68}, ${a.x + 36} ${a.y - 68}, ${a.x + 14} ${a.y - 24}`, fill: "none", stroke: C.navy, "stroke-width": 1.6, "marker-end": "url(#mk-mc)" }, root);
            S.text(root, a.x, a.y - 60, lb, { "font-size": 10.5, fill: C.navy });
          } else {
            const bend = u < v ? -34 : 34;
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + bend;
            const dx = b.x - a.x, sgn = dx > 0 ? 1 : -1;
            S.el("path", { d: `M ${a.x + sgn * 24} ${a.y + (bend < 0 ? -12 : 12)} Q ${mx} ${my} ${b.x - sgn * 26} ${b.y + (bend < 0 ? -12 : 12)}`, fill: "none", stroke: C.navy, "stroke-width": 1.7, "marker-end": "url(#mk-mc)" }, root);
            S.text(root, mx, my + (bend < 0 ? -4 : 12), lb, { "font-size": 10.5, fill: C.navy, "font-weight": 600 });
          }
        });
        pr.nodes.forEach((nd) => {
          const isAbs = nd.id.includes("吸収");
          S.el("circle", { cx: nd.x, cy: nd.y, r: 26, fill: isAbs ? C.redFill : C.navyFill, stroke: isAbs ? C.red : C.navy, "stroke-width": 2 }, root);
          S.text(root, nd.x, nd.y + 4, nd.id, { "font-size": 11, "font-weight": 600 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, pr.info);
      };
      S.addSelect(controls, "マルコフ連鎖の型", [["irred", "既約・非周期（正則）"], ["periodic", "周期的（周期2）"], ["absorb", "吸収状態を含む可約鎖"]], kind, (v) => { kind = v; draw(); });
      draw();
    }
  );

  // Ch 14-b: Gambler's Ruin absorption probability curve
  S.mountFigure(
    "fig-ch14-b",
    "図 14.3 吸収マルコフ連鎖と破産問題（初期資金 i からの目標到達確率）",
    "1回で勝つ確率 p = 0.5（公正な賭け）では到達確率は直線 i/N になるが、わずかに p < 0.5 に傾くだけで目標到達確率は急激に下へ沈み、破産（状態 0 への吸収）が支配的になる。",
    ({ controls, stage, metrics }) => {
      let p = 0.45;
      const N = 10;
      const draw = () => {
        const reach = (i) => {
          if (Math.abs(p - 0.5) < 1e-6) return i / N;
          const r = (1 - p) / p;
          return (1 - Math.pow(r, i)) / (1 - Math.pow(r, N));
        };
        const pts = [], fairPts = [];
        for (let i = 0; i <= N; i++) {
          pts.push([i, reach(i)]);
          fairPts.push([i, i / N]);
        }
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, N], [0, 1.05]);
        S.drawAxes(root, plot, { xLabel: "初期資金 i (目標 N = 10)", yLabel: "目標到達確率 h_i" });
        S.el("path", { d: S.curvePath(plot, fairPts), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        pts.forEach(([i, h]) => S.el("circle", { cx: plot.sx(i), cy: plot.sy(h), r: 3.8, fill: C.navy }, root));

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["勝率 p", p.toFixed(2)],
          ["i=5 からの目標到達確率", `${(reach(5) * 100).toFixed(1)}%`],
          ["i=5 からの破産確率", `${((1 - reach(5)) * 100).toFixed(1)}%`],
        ]);
      };
      S.addSlider(controls, "1回の勝率 p", 0.30, 0.70, 0.01, p, (v) => v.toFixed(2), (v) => { p = v; draw(); });
      draw();
    }
  );

  // Ch 15-a: Poisson process sample path N(t)
  S.mountFigure(
    "fig-ch15-a",
    "図 15.2 ポアソン過程 N(t) の標本経路と到着間隔",
    "指数分布 Exp(λ) に従う到着間隔を積み上げると、時刻 t で期待値 λt（破線）の周りを階段状に上昇するポアソン過程 N(t) が生成される。",
    ({ controls, stage, metrics }) => {
      let lam = 1.5, seed = 1502;
      const draw = () => {
        const rng = S.makeRng(seed);
        const T = 10;
        let t = 0, cnt = 0;
        const steps = [[0, 0]];
        const gaps = [];
        while (true) {
          const dt = -Math.log(Math.max(1e-12, rng())) / lam;
          if (t + dt > T) break;
          gaps.push(dt);
          t += dt;
          steps.push([t, cnt]);
          cnt++;
          steps.push([t, cnt]);
        }
        steps.push([T, cnt]);
        const yMax = Math.max(cnt + 2, Math.ceil(lam * T * 1.4));
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, T], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "時刻 t", yLabel: "累積到着数 N(t)" });
        S.el("line", { x1: plot.sx(0), y1: plot.sy(0), x2: plot.sx(T), y2: plot.sy(Math.min(yMax, lam * T)), stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, steps), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);

        const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["理論平均 N(10) = 10λ", (10 * lam).toFixed(1)],
          ["観測到着数 N(10)", String(cnt)],
          ["平均到着間隔 (理論 1/λ)", `${avgGap.toFixed(2)} (${(1 / lam).toFixed(2)})`],
        ]);
      };
      S.addSlider(controls, "到着率 λ", 0.5, 4.0, 0.5, lam, (v) => v.toFixed(1), (v) => { lam = v; draw(); });
      S.addButton(controls, "経路を再生成", () => { seed += 17; draw(); });
      draw();
    }
  );

  // Ch 15-b: Brownian Motion sample paths with +-1.96*sqrt(t) envelope
  S.mountFigure(
    "fig-ch15-b",
    "図 15.3 標準ブラウン運動 B(t) の標本経路と ±1.96√t 包絡線",
    "独立な増分 B(t+Δt) - B(t) ~ N(0, Δt) を積み上げると、分散が時刻 t に比例して広がるため、複数の経路は ±1.96√t の放物線状の帯（赤破線）の中に約95%収まる。",
    ({ controls, stage, metrics }) => {
      let paths = 6, seed = 1503;
      const draw = () => {
        const rng = S.makeRng(seed);
        const steps = 100, T = 4.0, dt = T / steps, sDt = Math.sqrt(dt);
        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, T], [-5.5, 5.5]);
        S.drawAxes(root, plot, { xLabel: "時刻 t", yLabel: "B(t)" });
        // Envelope +-1.96 sqrt(t)
        const up = [], lo = [];
        for (let i = 0; i <= 80; i++) {
          const tv = (i / 80) * T;
          up.push([tv, 1.96 * Math.sqrt(tv)]);
          lo.push([tv, -1.96 * Math.sqrt(tv)]);
        }
        S.el("path", { d: S.curvePath(plot, up), fill: "none", stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, lo), fill: "none", stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        const cols = [C.navy, C.green, C.amber, "#6b4c9a", "#2a7b88", "#8c564b"];
        let finals = [];
        for (let p = 0; p < paths; p++) {
          let b = 0;
          const pts = [[0, 0]];
          for (let i = 1; i <= steps; i++) {
            b += sDt * S.randNorm(rng);
            pts.push([i * dt, Math.max(-5.4, Math.min(5.4, b))]);
          }
          finals.push(b);
          S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: cols[p % cols.length], "stroke-width": 1.4, opacity: 0.85 }, root);
        }
        const empVar = finals.reduce((a, v) => a + v * v, 0) / finals.length;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["時刻 t=4 の理論分散 V[B(4)]", "4.00"],
          ["95%包絡幅 ±1.96√4", "±3.92"],
          ["描画経路の終点二乗平均", empVar.toFixed(2)],
        ]);
      };
      S.addSlider(controls, "経路の本数", 1, 12, 1, paths, (v) => String(v), (v) => { paths = v; draw(); });
      S.addButton(controls, "再シミュレーション", () => { seed += 23; draw(); });
      draw();
    }
  );

  // Ch 16-a: Geometry of OLS — Orthogonal projection yHat = Hy & residual e
  S.mountFigure(
    "fig-ch16-a",
    "図 16.2 最小二乗法の幾何学（列空間への正射影 ŷ = Hy と残差の直交性）",
    "応答ベクトル y の角度 θ を動かすと、列空間 Col(X) への正射影 ŷ が残差ベクトル e = y - ŷ と常に直角（eᵀŷ = 0）を成し、三平方の定理 ||y||² = ||ŷ||² + ||e||² と R² = cos²θ が成り立つ。",
    ({ controls, stage, metrics }) => {
      let deg = 32;
      const draw = () => {
        const rad = (deg * Math.PI) / 180;
        const len = 10;
        const yx = len * Math.cos(rad), yy = len * Math.sin(rad);
        const r2 = Math.cos(rad) ** 2;

        const W = 392, H = 376;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 24, t: 20, b: 36 }, [-1, 11], [-1, 11]);
        S.drawAxes(root, plot, { xLabel: "計画行列の列空間 Col(X) 方向", yLabel: "直交補空間方向", xTicks: 6, yTicks: 6 });

        // Base subspace line
        S.el("line", { x1: plot.sx(0), y1: plot.sy(0), x2: plot.sx(11), y2: plot.sy(0), stroke: C.gray, "stroke-width": 2 }, root);
        // Vectors: yHat (navy), e (red), y (ink)
        S.el("line", { x1: plot.sx(0), y1: plot.sy(0), x2: plot.sx(yx), y2: plot.sy(0), stroke: C.navy, "stroke-width": 3.5 }, root);
        S.el("line", { x1: plot.sx(yx), y1: plot.sy(0), x2: plot.sx(yx), y2: plot.sy(yy), stroke: C.red, "stroke-width": 2.6, "stroke-dasharray": "5 3" }, root);
        S.el("line", { x1: plot.sx(0), y1: plot.sy(0), x2: plot.sx(yx), y2: plot.sy(yy), stroke: C.ink, "stroke-width": 2.5 }, root);
        // Right angle square
        if (yx > 0.6 && yy > 0.6) {
          S.el("rect", { x: plot.sx(yx) - 10, y: plot.sy(0) - 10, width: 10, height: 10, fill: "none", stroke: C.red, "stroke-width": 1.3 }, root);
        }
        S.text(root, plot.sx(yx * 0.5), plot.sy(yy * 0.5) - 10, "y (||y||=10)", { "font-weight": 600 });
        S.text(root, plot.sx(yx * 0.5), plot.sy(0) + 14, `ŷ = Hy (${yx.toFixed(2)})`, { fill: C.navy, "font-weight": 600 });
        S.text(root, plot.sx(yx) + 28, plot.sy(yy * 0.5), `e (${yy.toFixed(2)})`, { fill: C.red, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["角度 θ", `${deg}°`],
          ["||y||² = ||ŷ||² + ||e||²", `100.0 = ${(yx * yx).toFixed(1)} + ${(yy * yy).toFixed(1)}`],
          ["決定係数 R² = cos²θ", r2.toFixed(3)],
          ["内積 eᵀŷ", "0.000（常に直交）"],
        ]);
      };
      S.addSlider(controls, "ベクトル y と Col(X) のなす角 θ", 5, 85, 1, deg, (v) => `${v}°`, (v) => { deg = v; draw(); });
      draw();
    }
  );

  // Ch 16-b: Confidence band for mean response vs Prediction band for new observation
  S.mountFigure(
    "fig-ch16-b",
    "図 16.3 平均応答の信頼区間帯（内側）と新規観測値の予測区間帯（外側）",
    "標本サイズ n を増やすと平均応答の信頼帯（青塗り）は限りなく細くなるが、新規観測値には固有の誤差分散 σ² が残るため、予測区間帯（赤破線）は ±t·σ より狭くならない。",
    ({ controls, stage, metrics }) => {
      let n = 20, sigma = 1.2;
      const draw = () => {
        const xBar = 5.0, sxxPerN = 6.0;
        const sxx = n * sxxPerN;
        const tCrit = S.findQuantile((x) => S.tCdf(x, n - 2), 0.975, 0, 12, 30);
        const ciLo = [], ciHi = [], piLo = [], piHi = [], line = [];
        for (let i = 0; i <= 100; i++) {
          const x = (i / 100) * 10;
          const yh = 2.0 + 0.8 * x;
          const lev = 1 / n + ((x - xBar) ** 2) / sxx;
          const hCI = tCrit * sigma * Math.sqrt(lev);
          const hPI = tCrit * sigma * Math.sqrt(1 + lev);
          line.push([x, yh]);
          ciLo.push([x, yh - hCI]); ciHi.push([x, yh + hCI]);
          piLo.push([x, yh - hPI]); piHi.push([x, yh + hPI]);
        }
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 10], [-2, 14]);
        S.drawAxes(root, plot, { xLabel: "x (x̄ = 5.0)", yLabel: "y" });
        // Shaded CI polygon
        const polyPts = ciHi.concat(ciLo.slice().reverse()).map((p) => `${plot.sx(p[0]).toFixed(1)},${plot.sy(p[1]).toFixed(1)}`).join(" ");
        S.el("polygon", { points: polyPts, fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, piHi), fill: "none", stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, piLo), fill: "none", stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, line), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.text(root, W - 20, 14, "青帯: 95%信頼区間 / 赤破線: 95%予測区間", { "text-anchor": "end", "font-size": 10.5 });

        const hCI0 = tCrit * sigma * Math.sqrt(1 / n);
        const hPI0 = tCrit * sigma * Math.sqrt(1 + 1 / n);
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["x = x̄ での信頼区間半幅", `±${hCI0.toFixed(3)}`],
          ["x = x̄ での予測区間半幅", `±${hPI0.toFixed(3)}`],
          ["予測区間 / 信頼区間 の幅比", `${(hPI0 / hCI0).toFixed(2)}倍`],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 6, 120, 2, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addSlider(controls, "誤差標準偏差 σ", 0.5, 2.5, 0.1, sigma, (v) => v.toFixed(1), (v) => { sigma = v; draw(); });
      draw();
    }
  );

  // Ch 17-a: 4-pattern residual plot diagnostic explorer
  S.mountFigure(
    "fig-ch17-a",
    "図 17.2 残差プロットの4類型（理想・非線形・不均一分散・正の自己相関）",
    "パターンを切り替えると、決定係数だけでは見逃す仮定違反が残差プロット上でどのように視覚化されるか（U字型・ラッパ型・波型）を確認できる。",
    ({ controls, stage, metrics }) => {
      let pat = "ideal";
      const rng = S.makeRng(1702);
      const n = 40;
      const xs = Array.from({ length: n }, (_, i) => (i / (n - 1)) * 10);
      const eps = Array.from({ length: n }, () => S.randNorm(rng));

      const draw = () => {
        let res, diag, remedy;
        if (pat === "ideal") {
          res = eps.map((e) => e * 0.8);
          diag = "0を中心に一定幅でランダムに散らばる";
          remedy = "線形・等分散・無相関の仮定と整合";
        } else if (pat === "nonlin") {
          res = xs.map((x, i) => 0.18 * (x - 5) ** 2 - 1.5 + eps[i] * 0.45);
          diag = "明確な U 字型の弧を描いている";
          remedy = "二乗項 x² の追加や変数変換を検討";
        } else if (pat === "hetero") {
          res = xs.map((x, i) => (0.15 + 0.25 * x) * eps[i]);
          diag = "右へ行くほど縦幅が広がるラッパ型";
          remedy = "対数変換・重み付き最小二乗法(WLS)・頑健SE";
        } else {
          res = [];
          let prev = 0;
          for (let i = 0; i < n; i++) { prev = 0.82 * prev + 0.55 * eps[i]; res.push(prev); }
          diag = "正負の符号が長く連続する波型";
          remedy = "ダービン・ワトソン比で確認し GLS / AR誤差モデルへ";
        }
        // Compute DW ratio
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) {
          den += res[i] * res[i];
          if (i > 0) num += (res[i] - res[i - 1]) ** 2;
        }
        const dw = num / den;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, 10], [-3.8, 3.8]);
        S.drawAxes(root, plot, { xLabel: pat === "autocorr" ? "時点 t" : "予測値 ŷ", yLabel: "残差 e_i" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(0), x2: plot.p.l + plot.pw, y2: plot.sy(0), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        if (pat === "autocorr") {
          S.el("path", { d: S.curvePath(plot, xs.map((x, i) => [x, Math.max(-3.6, Math.min(3.6, res[i]))])), fill: "none", stroke: C.navy, "stroke-width": 1.4, opacity: 0.6 }, root);
        }
        xs.forEach((x, i) => {
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(Math.max(-3.6, Math.min(3.6, res[i]))), r: 3.8, fill: C.navy, opacity: 0.85 }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["DW 比", dw.toFixed(2)],
          ["診断所見", diag],
          ["主な対処", remedy],
        ]);
      };
      S.addSelect(controls, "残差パターン", [["ideal", "理想（仮定充足）"], ["nonlin", "非線形性の見落とし"], ["hetero", "不均一分散（ラッパ型）"], ["autocorr", "正の自己相関"]], pat, (v) => { pat = v; draw(); });
      draw();
    }
  );

  // Ch 17-b: Multicollinearity & VIF explosion
  S.mountFigure(
    "fig-ch17-b",
    "図 17.3 説明変数間の相関 r12 に伴う VIF と標準誤差の急膨張",
    "2つの説明変数の相関係数 r12 が 0.90 を超えると VIF = 1/(1 - r12²) が急激に跳ね上がり、個別の回帰係数の標準誤差が √VIF 倍に膨らんで t 値が潰れる。",
    ({ controls, stage, metrics }) => {
      let r12 = 0.90;
      const draw = () => {
        const vif = 1 / (1 - r12 * r12);
        const seMult = Math.sqrt(vif);
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 0.98], [0, 30]);
        S.drawAxes(root, plot, { xLabel: "説明変数間の相関 r12", yLabel: "VIF = 1 / (1 - r12²)" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(10), x2: plot.p.l + plot.pw, y2: plot.sy(10), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.text(root, plot.p.l + 8, plot.sy(10) - 5, "警戒ライン VIF = 10", { "text-anchor": "start", "font-size": 10, fill: C.red });
        const pts = [];
        for (let i = 0; i <= 140; i++) {
          const r = (i / 140) * 0.98;
          const v = 1 / (1 - r * r);
          if (v <= 30) pts.push([r, v]);
        }
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("circle", { cx: plot.sx(r12), cy: plot.sy(Math.min(30, vif)), r: 5.5, fill: C.red }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["決定係数 R² = r12²", (r12 * r12).toFixed(4)],
          ["VIF", vif.toFixed(2)],
          ["標準誤差の膨張倍率 √VIF", `${seMult.toFixed(2)}倍`],
          ["t 値の縮小率 1/√VIF", `${((1 / seMult) * 100).toFixed(1)}%`],
        ]);
      };
      S.addSlider(controls, "変数間の相関 r12", 0.0, 0.98, 0.02, r12, (v) => v.toFixed(2), (v) => { r12 = v; draw(); });
      draw();
    }
  );

  // Ch 18-a: Linear probability model breakdown vs Logistic S-curve
  S.mountFigure(
    "fig-ch18-a",
    "図 18.2 二値応答に対する線形回帰の破綻とロジット変換による解決",
    "二値データ (0/1) に通常の線形回帰（赤破線）を当てはめると予測確率が 0 未満や 1 超へはみ出す。ロジットリンクを用いるロジスティック回帰（青実線）は確率を常に (0, 1) 内に収める。",
    ({ controls, stage, metrics }) => {
      let xEval = 2.6;
      const pts = [[-2.5, 0], [-2.0, 0], [-1.5, 0], [-1.0, 0], [-0.5, 0], [-0.2, 1], [0.2, 0], [0.6, 1], [1.1, 1], [1.6, 1], [2.1, 1], [2.6, 1]];
      const draw = () => {
        const lin = (x) => 0.50 + 0.25 * x;
        const logi = (x) => 1 / (1 + Math.exp(-1.8 * x));
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [-3, 3], [-0.35, 1.35]);
        S.drawAxes(root, plot, { xLabel: "説明変数 x", yLabel: "予測確率" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(0), x2: plot.p.l + plot.pw, y2: plot.sy(0), stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        S.el("line", { x1: plot.p.l, y1: plot.sy(1), x2: plot.p.l + plot.pw, y2: plot.sy(1), stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        // Linear line
        S.el("line", { x1: plot.sx(-3), y1: plot.sy(lin(-3)), x2: plot.sx(3), y2: plot.sy(lin(3)), stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.8 }, root);
        // Logistic curve
        const cPts = [];
        for (let i = 0; i <= 120; i++) { const x = -3 + (i / 120) * 6; cPts.push([x, logi(x)]); }
        S.el("path", { d: S.curvePath(plot, cPts), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);
        pts.forEach(([x, y]) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 4, fill: C.ink, opacity: 0.7 }, root));
        S.el("line", { x1: plot.sx(xEval), y1: plot.p.t, x2: plot.sx(xEval), y2: plot.p.t + plot.ph, stroke: C.amber, "stroke-width": 1.4 }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        const lv = lin(xEval), gv = logi(xEval);
        S.setMetrics(metrics, [
          ["評価点 x", xEval.toFixed(1)],
          ["線形回帰の予測値", `${lv.toFixed(3)}${lv < 0 || lv > 1 ? " (範囲外!)" : ""}`],
          ["ロジスティック予測確率", gv.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "評価点 x", -2.8, 2.8, 0.2, xEval, (v) => v.toFixed(1), (v) => { xEval = v; draw(); });
      draw();
    }
  );

  // Ch 18-b: Poisson regression log-link & mean-equals-variance fan
  S.mountFigure(
    "fig-ch18-b",
    "図 18.3 ポアソン回帰の対数リンク λ(x) = exp(β0 + β1 x) と平均=分散構造",
    "係数 β1 を増やすと期待度数 λ(x)（青線）は指数関数的に増え、同時にポアソン分布の性質 V[Y|x] = λ(x) に従って ±2√λ(x) の変動帯（薄青）も右へ行くほど自然に広がる。",
    ({ controls, stage, metrics }) => {
      let b1 = 0.45;
      const b0 = 0.5;
      const draw = () => {
        const lam = (x) => Math.exp(b0 + b1 * x);
        const yMax = Math.max(15, lam(4.0) + 2.2 * Math.sqrt(lam(4.0)));
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 4], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "説明変数 x", yLabel: "計数応答 Y / λ(x)" });
        const hi = [], lo = [], mid = [];
        for (let i = 0; i <= 100; i++) {
          const x = (i / 100) * 4;
          const m = lam(x), sd = Math.sqrt(m);
          mid.push([x, m]);
          hi.push([x, Math.min(yMax, m + 2 * sd)]);
          lo.push([x, Math.max(0, m - 2 * sd)]);
        }
        const poly = hi.concat(lo.slice().reverse()).map((p) => `${plot.sx(p[0]).toFixed(1)},${plot.sy(p[1]).toFixed(1)}`).join(" ");
        S.el("polygon", { points: poly, fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, mid), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["xが1増えたときの期待回数倍率 exp(β1)", `${Math.exp(b1).toFixed(2)}倍`],
          ["x=0 の平均(=分散)", lam(0).toFixed(2)],
          ["x=4 の平均(=分散)", lam(4).toFixed(2)],
        ]);
      };
      S.addSlider(controls, "傾き β1", 0.0, 0.70, 0.05, b1, (v) => v.toFixed(2), (v) => { b1 = v; draw(); });
      draw();
    }
  );

  // Ch 19-a: Heteroscedastic data — OLS vs WLS slope stability
  S.mountFigure(
    "fig-ch19-a",
    "図 19.2 不均一分散データにおける通常最小二乗法（OLS）と重み付き最小二乗法（WLS）",
    "x が大きいほど誤差分散が x² 倍に増えるデータでは、等重みの OLS（赤破線）は右側のノイズが大きい点に振り回される。誤差分散の逆数 1/x² を重みとする WLS（青実線）は真の直線（灰）に安定して近づく。",
    ({ controls, stage, metrics }) => {
      let seed = 1901, noiseScale = 0.6;
      const draw = () => {
        const rng = S.makeRng(seed);
        const xs = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10];
        const ys = xs.map((x) => 1.0 + 0.8 * x + S.randNorm(rng) * noiseScale * x);
        const fitWeighted = (ws) => {
          const sw = ws.reduce((a, b) => a + b, 0);
          const mx = xs.reduce((a, x, i) => a + ws[i] * x, 0) / sw;
          const my = ys.reduce((a, y, i) => a + ws[i] * y, 0) / sw;
          const num = xs.reduce((a, x, i) => a + ws[i] * (x - mx) * (ys[i] - my), 0);
          const den = xs.reduce((a, x, i) => a + ws[i] * (x - mx) ** 2, 0);
          const b1 = num / den, b0 = my - b1 * mx;
          return { b0, b1 };
        };
        const ols = fitWeighted(xs.map(() => 1));
        const wls = fitWeighted(xs.map((x) => 1 / (x * x)));

        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 11], [-4, 18]);
        S.drawAxes(root, plot, { xLabel: "x（右ほど分散大）", yLabel: "y" });
        // True line
        S.el("line", { x1: plot.sx(0), y1: plot.sy(1), x2: plot.sx(11), y2: plot.sy(1 + 0.8 * 11), stroke: C.gray, "stroke-width": 1.6 }, root);
        // OLS & WLS
        S.el("line", { x1: plot.sx(0), y1: plot.sy(ols.b0), x2: plot.sx(11), y2: plot.sy(ols.b0 + 11 * ols.b1), stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 2 }, root);
        S.el("line", { x1: plot.sx(0), y1: plot.sy(wls.b0), x2: plot.sx(11), y2: plot.sy(wls.b0 + 11 * wls.b1), stroke: C.navy, "stroke-width": 2.3 }, root);
        xs.forEach((x, i) => {
          const y = Math.max(-3.8, Math.min(17.8, ys[i]));
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.8, fill: C.ink, opacity: 0.78 }, root);
        });
        S.text(root, W - 20, 14, "灰: 真(傾き0.80) / 青: WLS / 赤破線: OLS", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["真の傾き", "0.80"],
          ["OLS 傾き推定値", ols.b1.toFixed(3)],
          ["WLS 傾き推定値", wls.b1.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "ノイズ係数", 0.2, 1.0, 0.1, noiseScale, (v) => v.toFixed(1), (v) => { noiseScale = v; draw(); });
      S.addButton(controls, "別の標本を引く", () => { seed += 13; draw(); });
      draw();
    }
  );

  // Ch 19-b: Smoothing spline / kernel smoother bandwidth lambda
  S.mountFigure(
    "fig-ch19-b",
    "図 19.3 平滑化パラメータ λ による滑らかさと当てはまりのトレードオフ",
    "平滑化パラメータ（バンド幅 h）が小さいと点ごとのノイズを拾って過学習し、大きすぎると曲線の山谷を潰して直線に近づく。中間の値で真の正弦曲線（破線）を最もよく捉える。",
    ({ controls, stage, metrics }) => {
      let bw = 0.55;
      const rng = S.makeRng(1903);
      const n = 28;
      const xs = Array.from({ length: n }, (_, i) => (i / (n - 1)) * 6.28);
      const ys = xs.map((x) => Math.sin(x) + S.randNorm(rng) * 0.28);
      const draw = () => {
        // Nadaraya-Watson Gaussian kernel smoother
        const pred = (x) => {
          let num = 0, den = 0;
          for (let i = 0; i < n; i++) {
            const w = Math.exp(-0.5 * ((x - xs[i]) / bw) ** 2);
            num += w * ys[i];
            den += w;
          }
          return num / den;
        };
        const curve = [], trueCurve = [];
        for (let i = 0; i <= 120; i++) {
          const x = (i / 120) * 6.28;
          curve.push([x, pred(x)]);
          trueCurve.push([x, Math.sin(x)]);
        }
        // Effective df = trace(S) & train MSE & true MSE
        let dfEff = 0, trainMse = 0, trueMse = 0;
        for (let i = 0; i < n; i++) {
          let den = 0;
          for (let j = 0; j < n; j++) den += Math.exp(-0.5 * ((xs[i] - xs[j]) / bw) ** 2);
          dfEff += 1 / den;
          const yh = pred(xs[i]);
          trainMse += (ys[i] - yh) ** 2 / n;
          trueMse += (Math.sin(xs[i]) - yh) ** 2 / n;
        }
        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 6.3], [-1.8, 1.8]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "y" });
        S.el("path", { d: S.curvePath(plot, trueCurve), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, root);
        S.el("path", { d: S.curvePath(plot, curve), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);
        xs.forEach((x, i) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(ys[i]), r: 3.4, fill: C.red, opacity: 0.8 }, root));
        S.text(root, W - 20, 14, "青実線: 平滑化曲線 / 灰破線: 真の曲線 sin(x)", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["有効自由度 tr(S)", dfEff.toFixed(1)],
          ["訓練誤差 MSE", trainMse.toFixed(3)],
          ["真の曲線との誤差", trueMse.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "平滑化幅 h（大きいほど滑らか）", 0.12, 2.50, 0.06, bw, (v) => v.toFixed(2), (v) => { bw = v; draw(); });
      draw();
    }
  );

  // Ch 20-a: Two-way ANOVA interaction plot (parallel vs crossing lines)
  S.mountFigure(
    "fig-ch20-a",
    "図 20.2 二元配置分散分析の交互作用プロット（平行線 vs 交差線）",
    "交互作用の強さ γ = 0 のとき因子Bの水準ごとの折れ線は完全に平行（加法モデル）になる。γ を動かすと傾きが食い違って交差し、因子Aの効果が因子Bの水準によって逆転する。",
    ({ controls, stage, metrics }) => {
      let gamma = 3.0;
      const draw = () => {
        // Means: mu=10, A effects (-2, +2), B effects (-1.5, +1.5), interaction (+gamma, -gamma; -gamma, +gamma)
        const mB1 = [10 - 2 - 1.5 + gamma, 10 + 2 - 1.5 - gamma];
        const mB2 = [10 - 2 + 1.5 - gamma, 10 + 2 + 1.5 + gamma];
        const ssAB = 4 * 5 * (gamma * gamma); // r=5 reps per cell -> 4 cells * 5 * gamma^2
        const fAB = ssAB / 4.0; // assume MSE = 4.0

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.5, 2.5], [2, 20]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "セル平均", yTicks: 5 });
        S.text(root, plot.sx(1), plot.p.t + plot.ph + 18, "因子 A: 水準1", { "font-size": 11 });
        S.text(root, plot.sx(2), plot.p.t + plot.ph + 18, "因子 A: 水準2", { "font-size": 11 });

        S.el("line", { x1: plot.sx(1), y1: plot.sy(mB1[0]), x2: plot.sx(2), y2: plot.sy(mB1[1]), stroke: C.navy, "stroke-width": 2.4 }, root);
        S.el("line", { x1: plot.sx(1), y1: plot.sy(mB2[0]), x2: plot.sx(2), y2: plot.sy(mB2[1]), stroke: C.red, "stroke-width": 2.4 }, root);
        mB1.forEach((v, i) => S.el("circle", { cx: plot.sx(i + 1), cy: plot.sy(v), r: 5, fill: C.navy }, root));
        mB2.forEach((v, i) => S.el("circle", { cx: plot.sx(i + 1), cy: plot.sy(v), r: 5, fill: C.red }, root));
        S.text(root, W - 20, 14, "青: 因子B水準1 / 赤: 因子B水準2", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["交互作用 γ", gamma.toFixed(1)],
          ["B1でのA効果 (A2-A1)", (mB1[1] - mB1[0]).toFixed(1)],
          ["B2でのA効果 (A2-A1)", (mB2[1] - mB2[0]).toFixed(1)],
          ["交互作用 F 値 (r=5, MSE=4)", fAB.toFixed(2)],
        ]);
      };
      S.addSlider(controls, "交互作用の強さ γ", -4.0, 4.0, 0.5, gamma, (v) => v.toFixed(1), (v) => { gamma = v; draw(); });
      draw();
    }
  );

  // Ch 20-b: Multiple comparison interval width (Unadjusted vs Tukey HSD vs Bonferroni)
  S.mountFigure(
    "fig-ch20-b",
    "図 20.3 多重比較における臨界倍率の比較（無補正 t・テューキー HSD・ボンフェローニ）",
    "比較する群数 k が増えるほど全ペア数 k(k-1)/2 が急増する。テューキーの HSD 法（青）は全ペア同時信頼水準を保ちつつ、保守的なボンフェローニ法（赤）より狭い区間を与える。",
    ({ controls, stage, metrics }) => {
      let k = 5;
      // q_{0.05}(k, inf)/sqrt(2) approximate table for k = 2..10
      const tukeyMult = { 2: 1.96, 3: 2.34, 4: 2.57, 5: 2.73, 6: 2.85, 7: 2.95, 8: 3.03, 9: 3.10, 10: 3.16 };
      const draw = () => {
        const pairs = (k * (k - 1)) / 2;
        const mRaw = 1.96;
        const mTukey = tukeyMult[k];
        const mBonf = S.normInv(1 - 0.05 / (2 * pairs));

        const W = 640, H = 185;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 120, r: 24, t: 20, b: 36 }, [0, 3.8], [0.4, 3.6]);
        S.drawAxes(root, plot, { xLabel: "標準誤差に対する臨界倍率（95%信頼区間）", yTicks: 0 });
        const rows = [
          { y: 3, v: mRaw, col: C.gray, lb: "無補正 (t / z)" },
          { y: 2, v: mTukey, col: C.navy, lb: "テューキー HSD" },
          { y: 1, v: mBonf, col: C.red, lb: "ボンフェローニ法" },
        ];
        rows.forEach((r) => {
          const cy = plot.sy(r.y);
          S.text(root, 112, cy + 4, r.lb, { "text-anchor": "end", fill: r.col, "font-weight": 600 });
          S.el("rect", { x: plot.sx(0), y: cy - 12, width: plot.sx(r.v) - plot.sx(0), height: 24, fill: r.col, opacity: 0.78 }, root);
          S.text(root, plot.sx(r.v) + 22, cy + 4, r.v.toFixed(2), { fill: r.col, "font-weight": 600 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["群数 k / 全ペア数", `${k} 群 / ${pairs} ペア`],
          ["テューキー倍率", mTukey.toFixed(2)],
          ["ボンフェローニ倍率", mBonf.toFixed(2)],
        ]);
      };
      S.addSlider(controls, "群数 k", 2, 10, 1, k, (v) => String(v), (v) => { k = v; draw(); });
      draw();
    }
  );

  // Ch 21-a: Finite population correction factor vs sampling fraction n/N
  S.mountFigure(
    "fig-ch21-a",
    "図 21.2 標本サイズ n と有限母集団修正係数 (N - n)/(N - 1) の効き方",
    "抽出率 f = n/N が 5% 未満なら有限母集団修正はほぼ 1 であり、母集団が 10 万人でも 1 億人でも標本平均の標準誤差は標本サイズ n だけで決まる。",
    ({ controls, stage, metrics }) => {
      let N = 200, n = 40;
      let slN;
      const draw = () => {
        if (n > N) { n = N; if (slN) slN.setValue(n); }
        const f = n / N;
        const fpc = N > 1 ? (N - n) / (N - 1) : 0;
        const seInf = 10 / Math.sqrt(n);
        const seFin = seInf * Math.sqrt(fpc);

        const W = 640, H = 205;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, 1], [0, 1.05]);
        S.drawAxes(root, plot, { xLabel: "抽出率 f = n / N", yLabel: "標準誤差の縮小係数 √(1-f)" });
        const pts = [];
        for (let i = 0; i <= 100; i++) {
          const fv = i / 100;
          pts.push([fv, Math.sqrt(1 - fv)]);
        }
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("circle", { cx: plot.sx(f), cy: plot.sy(Math.sqrt(fpc)), r: 5.5, fill: C.red }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["抽出率 n/N", `${(f * 100).toFixed(1)}%`],
          ["有限母集団修正 √FPC", Math.sqrt(fpc).toFixed(3)],
          ["標準誤差 (無限 / 有限, σ=10)", `${seInf.toFixed(2)} / ${seFin.toFixed(2)}`],
        ]);
      };
      S.addSlider(controls, "母集団サイズ N", 50, 2000, 50, N, (v) => String(v), (v) => { N = v; draw(); });
      slN = S.addSlider(controls, "標本サイズ n", 10, 500, 10, n, (v) => String(v), (v) => { n = Math.min(v, N); draw(); });
      draw();
    }
  );

  // Ch 21-b: Cluster sampling Design Effect Deff = 1 + (M - 1) * rho
  S.mountFigure(
    "fig-ch21-b",
    "図 21.3 集落抽出の設計効果 Deff = 1 + (M - 1)ρ と有効標本サイズの目減り",
    "同じ集落内の個体どうしが似ている（級内相関 ρ > 0）と重複情報が増え、設計効果 Deff 倍だけ分散が膨らむ。名目 400 人を調べても有効標本サイズ n / Deff は大きく目減りする。",
    ({ controls, stage, metrics }) => {
      let M = 20, rho = 0.10;
      const nNom = 400;
      const draw = () => {
        const deff = 1 + (M - 1) * rho;
        const nEff = nNom / deff;
        const W = 640, H = 180;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 118, r: 24, t: 20, b: 36 }, [0, 420], [0.4, 2.6]);
        S.drawAxes(root, plot, { xLabel: "標本サイズ（人）", yTicks: 0 });
        S.text(root, 110, plot.sy(2) + 4, "名目標本サイズ n", { "text-anchor": "end", fill: C.gray, "font-weight": 600 });
        S.el("rect", { x: plot.sx(0), y: plot.sy(2) - 14, width: plot.sx(nNom) - plot.sx(0), height: 28, fill: C.gray, opacity: 0.4 }, root);
        S.text(root, plot.sx(nNom) + 8, plot.sy(2) + 4, `${nNom}人`, { "text-anchor": "start" });

        S.text(root, 110, plot.sy(1) + 4, "有効標本サイズ", { "text-anchor": "end", fill: C.navy, "font-weight": 600 });
        S.el("rect", { x: plot.sx(0), y: plot.sy(1) - 14, width: plot.sx(nEff) - plot.sx(0), height: 28, fill: C.navy, opacity: 0.85 }, root);
        S.text(root, plot.sx(nEff) + 8, plot.sy(1) + 4, `${nEff.toFixed(0)}人`, { "text-anchor": "start", fill: C.navy, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["設計効果 Deff = 1+(M-1)ρ", deff.toFixed(2)],
          ["有効標本サイズ n / Deff", `${nEff.toFixed(1)} 人 (元の ${((1 / deff) * 100).toFixed(1)}%)`],
        ]);
      };
      S.addSlider(controls, "1集落のサイズ M", 5, 50, 5, M, (v) => String(v), (v) => { M = v; draw(); });
      S.addSlider(controls, "級内相関 ρ", 0.0, 0.40, 0.02, rho, (v) => v.toFixed(2), (v) => { rho = v; draw(); });
      draw();
    }
  );

  // Ch 22-a: Covariance matrix PCA vs Correlation matrix PCA under unit scaling
  S.mountFigure(
    "fig-ch22-a",
    "図 22.2 単位スケール変更の影響（分散共分散行列 PCA vs 相関行列 PCA）",
    "変数 x1 の単位倍率 k（例：m → cm なら 100倍）を上げると、共分散行列 PCA では第1主成分の重みが x1 に 100% 支配されてしまう。相関行列 PCA は標準化するため単位を変えても不変に保たれる。",
    ({ controls, stage, metrics }) => {
      let scale = 3.0;
      const draw = () => {
        // Base standardized correlation matrix [[1, 0.6], [0.6, 1]] -> scaled x1 by k -> S = [[k^2, 0.6k], [0.6k, 1]]
        const s11 = scale * scale, s22 = 1.0, s12 = 0.6 * scale;
        const tr = s11 + s22, det = s11 * s22 - s12 * s12;
        const l1 = 0.5 * (tr + Math.sqrt(Math.max(0, tr * tr - 4 * det)));
        const v1x = s12, v1y = l1 - s11;
        const norm = Math.hypot(v1x, v1y) || 1;
        const w1 = Math.abs(v1x / norm), w2 = Math.abs(v1y / norm);
        const contribCov = l1 / tr;
        // Correlation matrix PCA always gives w1 = w2 = 1/sqrt(2) = 0.707, contrib = 1.6/2 = 0.80

        const W = 640, H = 195;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 54, r: 20, t: 22, b: 36 }, [0, 4.4], [0, 1.08]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "第1主成分の係数 |w|", yTicks: 5 });
        const bars = [
          { x: 0.8, v: w1, col: C.red, lb: "共分散PCA: x1重み" },
          { x: 1.7, v: w2, col: C.amber, lb: "共分散PCA: x2重み" },
          { x: 2.8, v: Math.SQRT1_2, col: C.navy, lb: "相関PCA: x1重み" },
          { x: 3.7, v: Math.SQRT1_2, col: C.green, lb: "相関PCA: x2重み" },
        ];
        bars.forEach((b) => {
          const cx = plot.sx(b.x), py = plot.sy(b.v);
          S.el("rect", { x: cx - 26, y: py, width: 52, height: plot.sy(0) - py, fill: b.col, opacity: 0.82 }, root);
          S.text(root, cx, py - 5, b.v.toFixed(3), { "font-weight": 600, fill: b.col });
          S.text(root, cx, plot.p.t + plot.ph + 16, b.lb, { "font-size": 9.8 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["x1 の単位倍率 k", `${scale.toFixed(1)}倍`],
          ["共分散PCA 第1寄与率", `${(contribCov * 100).toFixed(1)}%`],
          ["相関PCA 第1寄与率（不変）", "80.0%"],
        ]);
      };
      S.addSlider(controls, "変数 x1 の単位倍率 k", 1.0, 10.0, 0.5, scale, (v) => `${v.toFixed(1)}倍`, (v) => { scale = v; draw(); });
      draw();
    }
  );

  // Ch 22-b: Scree plot & Cumulative explained variance
  S.mountFigure(
    "fig-ch22-b",
    "図 22.3 スクリープロットと累積寄与率（残す主成分数の判断）",
    "棒グラフが各主成分の固有値 λ_k、折れ線が累積寄与率を示す。カイザー基準（固有値 1 以上、赤破線）や累積寄与率 80%（緑破線）、肘（エルボー）の位置を合わせて主成分数を決める。",
    ({ controls, stage, metrics }) => {
      let pat = "elbow";
      const sets = {
        elbow: [3.2, 1.8, 0.45, 0.25, 0.18, 0.12],
        gradual: [2.1, 1.4, 1.05, 0.70, 0.45, 0.30],
      };
      const draw = () => {
        const eigs = sets[pat];
        const tot = eigs.reduce((a, b) => a + b, 0);
        const cum = [];
        let acc = 0;
        eigs.forEach((v) => { acc += v / tot; cum.push(acc); });

        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 46, t: 22, b: 36 }, [0.4, 6.6], [0, 3.6]);
        S.drawAxes(root, plot, { xLabel: "主成分番号 k", yLabel: "固有値 λ_k", xTicks: 6, yTicks: 4 });
        // Kaiser line lambda = 1
        S.el("line", { x1: plot.p.l, y1: plot.sy(1.0), x2: plot.p.l + plot.pw, y2: plot.sy(1.0), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        // 80% cumulative mapped to y = 0.8 * 3.6
        S.el("line", { x1: plot.p.l, y1: plot.sy(0.8 * 3.6), x2: plot.p.l + plot.pw, y2: plot.sy(0.8 * 3.6), stroke: C.green, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);

        eigs.forEach((v, i) => {
          const cx = plot.sx(i + 1), py = plot.sy(v);
          S.el("rect", { x: cx - 22, y: py, width: 44, height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.4 }, root);
          S.text(root, cx, py - 5, v.toFixed(2), { "font-size": 10, fill: C.navy });
        });
        const cumPts = cum.map((c, i) => [i + 1, c * 3.6]);
        S.el("path", { d: S.curvePath(plot, cumPts), fill: "none", stroke: C.green, "stroke-width": 2.2 }, root);
        cumPts.forEach(([k, yv], i) => {
          S.el("circle", { cx: plot.sx(k), cy: plot.sy(yv), r: 4, fill: C.green }, root);
          S.text(root, plot.sx(k), plot.sy(yv) - 8, `${(cum[i] * 100).toFixed(0)}%`, { "font-size": 9.5, fill: C.green, "font-weight": 600 });
        });

        const kKaiser = eigs.filter((v) => v >= 1).length;
        const k80 = cum.findIndex((c) => c >= 0.80) + 1;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["カイザー基準 (λ≥1)", `${kKaiser} 個`],
          ["累積寄与率80%到達", `${k80} 個 (${(cum[k80 - 1] * 100).toFixed(1)}%)`],
        ]);
      };
      S.addSelect(controls, "固有値パターン (6変数相関行列)", [["elbow", "明確なエルボー型（2因子構造）"], ["gradual", "緩やかな減衰型"]], pat, (v) => { pat = v; draw(); });
      draw();
    }
  );
})();
