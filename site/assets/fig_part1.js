// Interactive figures for Chapters 1 to 11
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 1: Bayes update & PPV mosaic diagram
  S.mountFigure(
    "fig-ch01",
    "図 1.1 有病率・感度・特異度と陽性的中率の面積図",
    "有病率が低いとき、感度・特異度が高くても偽陽性（赤枠）の絶対数が真陽性（青）を上回り、陽性的中率 P(D|+) が低く留まる様子を10,000人の面積比で確認できる。",
    ({ controls, stage, metrics }) => {
      let prev = 0.01, sens = 0.95, spec = 0.90;
      const draw = () => {
        const N = 10000;
        const tp = N * prev * sens;
        const fn = N * prev * (1 - sens);
        const fp = N * (1 - prev) * (1 - spec);
        const tn = N * (1 - prev) * spec;
        const ppv = tp / (tp + fp);
        const ppv2 = (prev * sens * sens) / (prev * sens * sens + (1 - prev) * (1 - spec) * (1 - spec));

        const W = 640, H = 220;
        const root = S.svg(W, H);
        const x0 = 54, y0 = 28, bw = 540, bh = 148;
        // Scale diseased column width gently with sqrt so 1% is still visible, with explicit width note
        const dRatio = Math.max(0.10, Math.min(0.85, Math.pow(prev, 0.45)));
        const wD = bw * dRatio, wH = bw - wD;
        const hTP = bh * sens, hFN = bh - hTP;
        const hFP = bh * (1 - spec), hTN = bh - hFP;

        // 4 cells
        S.el("rect", { x: x0, y: y0, width: wD, height: hTP, fill: C.navy, opacity: 0.85, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0, y: y0 + hTP, width: wD, height: hFN, fill: C.navy, opacity: 0.25, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0 + wD, y: y0, width: wH, height: hFP, fill: C.red, opacity: 0.78, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.el("rect", { x: x0 + wD, y: y0 + hFP, width: wH, height: hTN, fill: C.gray, opacity: 0.2, stroke: "#fff", "stroke-width": 1.5 }, root);

        // Labels
        S.text(root, x0 + wD / 2, y0 - 10, `罹患 D (${(prev * 100).toFixed(1)}%)`, { "font-weight": 600, fill: C.navy });
        S.text(root, x0 + wD + wH / 2, y0 - 10, `非罹患 Dc (${((1 - prev) * 100).toFixed(1)}%)`, { "font-weight": 600, fill: C.ink });
        if (hTP > 24) S.text(root, x0 + wD / 2, y0 + hTP / 2 + 4, `真陽性 ${tp.toFixed(0)}人`, { fill: "#fff", "font-size": 11, "font-weight": 600 });
        if (hFP > 22) S.text(root, x0 + wD + wH / 2, y0 + hFP / 2 + 4, `偽陽性 ${fp.toFixed(0)}人`, { fill: "#fff", "font-size": 11, "font-weight": 600 });
        if (hTN > 24) S.text(root, x0 + wD + wH / 2, y0 + hFP + hTN / 2 + 4, `真陰性 ${tn.toFixed(0)}人`, { fill: C.ink, "font-size": 11 });

        // PPV bar below
        const barY = y0 + bh + 18;
        const posTotal = tp + fp;
        const tpBar = bw * (tp / posTotal);
        S.el("rect", { x: x0, y: barY, width: tpBar, height: 16, fill: C.navy }, root);
        S.el("rect", { x: x0 + tpBar, y: barY, width: bw - tpBar, height: 16, fill: C.red, opacity: 0.78 }, root);
        S.text(root, x0 - 6, barY + 12, "陽性内訳", { "text-anchor": "end", "font-size": 10, fill: C.ink });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["真陽性 (1万人中)", `${tp.toFixed(1)}人`],
          ["偽陽性 (1万人中)", `${fp.toFixed(1)}人`],
          ["陽性的中率 P(D|+)", `${(ppv * 100).toFixed(2)}%`],
          ["2回連続陽性時 P(D|+,+)", `${(ppv2 * 100).toFixed(2)}%`],
        ]);
      };
      S.addSlider(controls, "有病率 P(D)", 0.005, 0.30, 0.005, prev, (v) => `${(v * 100).toFixed(1)}%`, (v) => { prev = v; draw(); });
      S.addSlider(controls, "感度 P(+|D)", 0.50, 0.99, 0.01, sens, (v) => `${(v * 100).toFixed(0)}%`, (v) => { sens = v; draw(); });
      S.addSlider(controls, "特異度 P(-|Dc)", 0.50, 0.99, 0.01, spec, (v) => `${(v * 100).toFixed(0)}%`, (v) => { spec = v; draw(); });
      draw();
    }
  );

  // Ch 2: PDF, CDF, and MGF tangent at t=0
  S.mountFigure(
    "fig-ch02",
    "図 2.1 指数分布 Exp(λ) の密度関数・分布関数・積率母関数",
    "積率母関数 M(t) = λ/(λ-t) の t=0 における接線の傾き（破線）がそのまま期待値 E[X] = 1/λ に一致する。λ を動かすと左の密度の広がりと右の接線の傾きが連動して変わる。",
    ({ controls, stage, metrics }) => {
      let lam = 1.0;
      const draw = () => {
        const W = 660, H = 220;
        const root = S.svg(W, H);
        // Left: PDF & CDF
        const p1 = S.makePlot(320, H, { l: 42, r: 16, t: 24, b: 34 }, [0, 5], [0, 2.2]);
        S.drawAxes(root, p1, { xLabel: "x", yLabel: "f(x), F(x)", xTicks: 5, yTicks: 4 });
        const pdfPts = [], cdfPts = [];
        for (let i = 0; i <= 120; i++) {
          const x = (i / 120) * 5;
          pdfPts.push([x, Math.min(2.2, lam * Math.exp(-lam * x))]);
          cdfPts.push([x, 1 - Math.exp(-lam * x)]);
        }
        S.el("path", { d: S.areaPath(p1, pdfPts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(p1, pdfPts), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.el("path", { d: S.curvePath(p1, cdfPts), fill: "none", stroke: C.green, "stroke-width": 1.8, "stroke-dasharray": "5 3" }, root);
        S.text(root, 180, 14, "密度 f(x)（実線）と CDF F(x)（破線）", { "font-size": 11, fill: C.ink });

        // Right: MGF & tangent at t=0
        const p2 = S.makePlot(320, H, { l: 42, r: 16, t: 24, b: 34 }, [-1.2, 0.9], [0, 4.0]);
        const g2 = S.el("g", { transform: "translate(340,0)" }, root);
        S.drawAxes(g2, p2, { xLabel: "t", yLabel: "M(t)", xTicks: 4, yTicks: 4 });
        const mgfPts = [], tanPts = [];
        const mean = 1 / lam;
        for (let i = 0; i <= 120; i++) {
          const t = -1.2 + (i / 120) * 2.1;
          if (t < lam - 0.04) {
            const val = lam / (lam - t);
            if (val <= 4.0) mgfPts.push([t, val]);
          }
          const tanY = 1 + mean * t;
          if (tanY >= 0 && tanY <= 4.0) tanPts.push([t, tanY]);
        }
        if (lam <= 0.9) {
          S.el("line", { x1: p2.sx(lam), y1: p2.p.t, x2: p2.sx(lam), y2: p2.p.t + p2.ph, stroke: C.red, "stroke-dasharray": "3 3", "stroke-width": 1 }, g2);
        }
        S.el("path", { d: S.curvePath(p2, mgfPts), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.el("path", { d: S.curvePath(p2, tanPts), fill: "none", stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "5 3" }, g2);
        S.el("circle", { cx: p2.sx(0), cy: p2.sy(1), r: 4, fill: C.red }, g2);
        S.text(g2, 175, 14, "積率母関数 M(t) と t=0 の接線", { "font-size": 11, fill: C.ink });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["率母数 λ", lam.toFixed(2)],
          ["期待値 M'(0) = 1/λ", mean.toFixed(3)],
          ["2次モーメント M''(0)", (2 / (lam * lam)).toFixed(3)],
          ["分散 V[X] = 1/λ²", (1 / (lam * lam)).toFixed(3)],
        ]);
      };
      S.addSlider(controls, "率母数 λ", 0.4, 2.0, 0.1, lam, (v) => v.toFixed(1), (v) => { lam = v; draw(); });
      draw();
    }
  );

  // Ch 3: Skewness, Kurtosis, Mean vs Median (Gamma distribution)
  S.mountFigure(
    "fig-ch03",
    "図 3.1 ガンマ分布 Ga(α, 1) における平均・中央値・最頻値と歪度・尖度",
    "形状母数 α が小さいほど右に長い裾を引き、最頻値 < 中央値 < 平均のずれと歪度・超過尖度が大きくなる。α を増やすと正規分布（歪度 0・超過尖度 0）へ近づく。",
    ({ controls, stage, metrics }) => {
      let alpha = 2.0;
      const draw = () => {
        const mean = alpha;
        const mode = Math.max(0, alpha - 1);
        const sd = Math.sqrt(alpha);
        const skew = 2 / Math.sqrt(alpha);
        const exKurt = 6 / alpha;
        const xMax = Math.max(12, alpha + 4.5 * sd);
        const median = S.findQuantile((x) => S.integrate((u) => S.gammaPdf(u, alpha, 1), 1e-6, x, 160), 0.5, 0.01, xMax, 35);

        const pts = [];
        let yMax = 0.01;
        for (let i = 1; i <= 180; i++) {
          const x = (i / 180) * xMax;
          const y = S.gammaPdf(x, alpha, 1);
          if (y > yMax) yMax = y;
          pts.push([x, y]);
        }
        const W = 640, H = 230;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 24, b: 36 }, [0, xMax], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "密度 f(x)" });
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);

        const drawMarker = (xVal, col, label, yOff) => {
          const px = plot.sx(xVal);
          S.el("line", { x1: px, y1: plot.p.t, x2: px, y2: plot.p.t + plot.ph, stroke: col, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, root);
          S.text(root, px, plot.p.t + yOff, label, { fill: col, "font-size": 10.5, "font-weight": 600 });
        };
        drawMarker(mode, C.amber, "最頻値", 12);
        drawMarker(median, C.green, "中央値", 26);
        drawMarker(mean, C.red, "平均", 40);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["最頻値", mode.toFixed(2)],
          ["中央値", median.toFixed(2)],
          ["平均", mean.toFixed(2)],
          ["歪度 2/√α", skew.toFixed(3)],
          ["超過尖度 6/α", exKurt.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "形状母数 α", 1.2, 16.0, 0.2, alpha, (v) => v.toFixed(1), (v) => { alpha = v; draw(); });
      draw();
    }
  );

  // Ch 4: Order statistics of U(0,1) ~ Beta(k, n-k+1)
  S.mountFigure(
    "fig-ch04",
    "図 4.1 一様分布 U(0, 1) の標本順序統計量 X_(k) の密度関数",
    "標本サイズ n と順位 k を変えると、k番目の順序統計量の密度 f_(k)(x)（ベータ分布 Beta(k, n-k+1)）の位置と尖り方が変化する。n が増えるほど期待値 k/(n+1) の周りに集中する。",
    ({ controls, stage, metrics }) => {
      let n = 7, k = 4;
      let kSlider;
      const draw = () => {
        if (k > n) { k = n; if (kSlider) kSlider.setValue(k); }
        if (kSlider) kSlider.input.max = n;
        const a = k, b = n - k + 1;
        const pts = [];
        let yMax = 1.2;
        for (let i = 1; i < 200; i++) {
          const x = i / 200;
          const y = S.betaPdf(x, a, b);
          if (y > yMax) yMax = y;
          pts.push([x, y]);
        }
        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0, 1], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "f_(k)(x)" });
        // Reference U(0,1) line
        S.el("line", { x1: plot.sx(0), y1: plot.sy(1), x2: plot.sx(1), y2: plot.sy(1), stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.2 }, root);
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        const mean = k / (n + 1);
        const v = (k * (n - k + 1)) / ((n + 1) * (n + 1) * (n + 2));
        S.el("line", { x1: plot.sx(mean), y1: plot.p.t, x2: plot.sx(mean), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["分布", `Beta(${a}, ${b})`],
          ["期待値 k/(n+1)", mean.toFixed(3)],
          ["標準偏差", Math.sqrt(v).toFixed(3)],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 2, 20, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      kSlider = S.addSlider(controls, "順位 k", 1, 20, 1, k, (v) => String(v), (v) => { k = Math.min(v, n); draw(); });
      draw();
    }
  );

  // Ch 5: Binomial vs Poisson vs Normal approximation
  S.mountFigure(
    "fig-ch05",
    "図 5.1 二項分布 Bin(n, p) とポアソン近似・正規近似の比較",
    "n が大きく p が小さい領域ではポアソン分布 Po(np)（赤点）が二項分布（棒）に密着し、np と n(1-p) がともに大きい領域では正規分布 N(np, np(1-p))（緑線）がよく重なる。",
    ({ controls, stage, metrics }) => {
      let n = 30, p = 0.10;
      const draw = () => {
        const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
        const kMin = Math.max(0, Math.floor(mu - 4 * Math.max(1, sd)));
        const kMax = Math.min(n, Math.ceil(mu + 4 * Math.max(1, sd)));
        let yMax = 0.05;
        const bars = [];
        let maxPoisErr = 0, maxNormErr = 0;
        for (let k = kMin; k <= kMax; k++) {
          const b = S.binomPmf(k, n, p);
          const po = S.poisPmf(k, mu);
          const nm = sd > 0.05 ? S.normCdf(k + 0.5, mu, sd) - S.normCdf(k - 0.5, mu, sd) : 0;
          maxPoisErr = Math.max(maxPoisErr, Math.abs(b - po));
          maxNormErr = Math.max(maxNormErr, Math.abs(b - nm));
          yMax = Math.max(yMax, b, po);
          bars.push({ k, b, po });
        }
        const W = 640, H = 230;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 24, b: 36 }, [kMin - 0.6, kMax + 0.6], [0, yMax * 1.18]);
        S.drawAxes(root, plot, { xLabel: "k", yLabel: "確率 P(X = k)" });
        const bw = Math.max(3, Math.min(22, (plot.pw / (kMax - kMin + 1.2)) * 0.65));
        bars.forEach(({ k, b, po }) => {
          const cx = plot.sx(k);
          const by = plot.sy(b);
          S.el("rect", { x: cx - bw / 2, y: by, width: bw, height: plot.sy(0) - by, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.2 }, root);
          S.el("circle", { cx, cy: plot.sy(po), r: 3.5, fill: C.red }, root);
        });
        if (sd > 0.2) {
          const pts = [];
          for (let i = 0; i <= 160; i++) {
            const x = kMin - 0.5 + (i / 160) * (kMax - kMin + 1);
            pts.push([x, S.normPdf(x, mu, sd)]);
          }
          S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.green, "stroke-width": 2 }, root);
        }
        S.text(root, W - 20, 14, "棒: 二項 / 赤点: ポアソン / 緑線: 正規", { "text-anchor": "end", "font-size": 10.5, fill: C.ink });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["平均 np", mu.toFixed(2)],
          ["標準偏差 √np(1-p)", sd.toFixed(2)],
          ["ポアソン最大誤差", maxPoisErr.toFixed(4)],
          ["正規(連続修正)最大誤差", maxNormErr.toFixed(4)],
        ]);
      };
      S.addSlider(controls, "試行回数 n", 5, 100, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addSlider(controls, "成功確率 p", 0.02, 0.50, 0.02, p, (v) => v.toFixed(2), (v) => { p = v; draw(); });
      draw();
    }
  );

  // Ch 6: Sampling distributions (chi2, t, F) with degrees of freedom
  S.mountFigure(
    "fig-ch06",
    "図 6.1 標本分布（χ²・t・F分布）の形状と上側 α 点",
    "分布を切り替えて自由度を動かすと、t分布が標準正規分布（破線）へ近づく様子や、χ²分布・F分布の右裾と上側棄却域（赤塗り）の臨界値の変化を確かめられる。",
    ({ controls, stage, metrics }) => {
      let dist = "t", df1 = 5, df2 = 10, alpha = 0.05;
      let sl2;
      const draw = () => {
        if (sl2) sl2.input.parentElement.style.display = dist === "f" ? "flex" : "none";
        const W = 640, H = 230;
        const root = S.svg(W, H);
        let xMin = 0, xMax = 20, crit = 0, pts = [], tailPts = [], refPts = [];
        if (dist === "t") {
          xMin = -5; xMax = 5;
          crit = S.findQuantile((x) => S.tCdf(x, df1), 1 - alpha / 2, 0, 20, 35);
          for (let i = 0; i <= 200; i++) {
            const x = xMin + (i / 200) * (xMax - xMin);
            pts.push([x, S.tPdf(x, df1)]);
            refPts.push([x, S.normPdf(x, 0, 1)]);
          }
          const yMax = 0.44;
          const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [xMin, xMax], [0, yMax]);
          S.drawAxes(root, plot, { xLabel: "t", yLabel: "密度" });
          const leftTail = pts.filter((p) => p[0] <= -crit);
          const rightTail = pts.filter((p) => p[0] >= crit);
          S.el("path", { d: S.areaPath(plot, leftTail, 0), fill: C.redFill }, root);
          S.el("path", { d: S.areaPath(plot, rightTail, 0), fill: C.redFill }, root);
          S.el("path", { d: S.curvePath(plot, refPts), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
          S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
          S.text(root, W - 20, 14, "実線: t(m) / 破線: N(0,1) / 赤: 両側 α", { "text-anchor": "end", "font-size": 10.5 });
          S.setMetrics(metrics, [
            ["自由度 m", String(df1)],
            [`両側 ${(alpha * 100).toFixed(0)}% 臨界値 t(α/2)`, `±${crit.toFixed(3)}`],
            ["標準正規 z(α/2)", `±${S.normInv(1 - alpha / 2).toFixed(3)}`],
          ]);
        } else if (dist === "chi2") {
          xMin = 0; xMax = Math.max(18, df1 + 4 * Math.sqrt(2 * df1));
          crit = S.findQuantile((x) => S.chi2Cdf(x, df1), 1 - alpha, 0.01, xMax * 1.5, 35);
          let yMax = 0.05;
          for (let i = 1; i <= 200; i++) {
            const x = (i / 200) * xMax;
            const y = S.chi2Pdf(x, df1);
            if (isFinite(y) && y < 1.0) { yMax = Math.max(yMax, y); pts.push([x, y]); }
          }
          const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, xMax], [0, yMax * 1.15]);
          S.drawAxes(root, plot, { xLabel: "x", yLabel: "密度" });
          tailPts = pts.filter((p) => p[0] >= crit);
          S.el("path", { d: S.areaPath(plot, tailPts, 0), fill: C.redFill }, root);
          S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
          S.setMetrics(metrics, [
            ["自由度 m", String(df1)],
            ["期待値 m / 分散 2m", `${df1} / ${2 * df1}`],
            [`上側 ${(alpha * 100).toFixed(0)}% 点`, crit.toFixed(3)],
          ]);
        } else {
          xMin = 0; xMax = 6;
          crit = S.findQuantile((x) => S.fCdf(x, df1, df2), 1 - alpha, 0.01, 25, 35);
          let yMax = 0.1;
          for (let i = 1; i <= 200; i++) {
            const x = (i / 200) * xMax;
            const y = S.fPdf(x, df1, df2);
            if (isFinite(y) && y < 2.5) { yMax = Math.max(yMax, y); pts.push([x, y]); }
          }
          const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, xMax], [0, yMax * 1.15]);
          S.drawAxes(root, plot, { xLabel: "F", yLabel: "密度" });
          tailPts = pts.filter((p) => p[0] >= crit);
          S.el("path", { d: S.areaPath(plot, tailPts, 0), fill: C.redFill }, root);
          S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
          S.setMetrics(metrics, [
            ["自由度 (m1, m2)", `(${df1}, ${df2})`],
            [`上側 ${(alpha * 100).toFixed(0)}% 点`, crit.toFixed(3)],
            ["期待値 (m2>2)", df2 > 2 ? (df2 / (df2 - 2)).toFixed(3) : "発散"],
          ]);
        }
        stage.innerHTML = "";
        stage.appendChild(root);
      };
      S.addSelect(controls, "分布", [["t", "t分布"], ["chi2", "χ²分布"], ["f", "F分布"]], dist, (v) => { dist = v; draw(); });
      S.addSlider(controls, "自由度 m1", 2, 30, 1, df1, (v) => String(v), (v) => { df1 = v; draw(); });
      sl2 = S.addSlider(controls, "自由度 m2", 3, 30, 1, df2, (v) => String(v), (v) => { df2 = v; draw(); });
      S.addSelect(controls, "有意水準 α", [["0.10", "10%"], ["0.05", "5%"], ["0.01", "1%"]], "0.05", (v) => { alpha = Number(v); draw(); });
      draw();
    }
  );

  // Ch 7: Central Limit Theorem simulator
  S.mountFigure(
    "fig-ch07",
    "図 7.1 中心極限定理シミュレーション（標本平均のヒストグラムと正規近似）",
    "元の母集団が強く歪んだ指数分布や一様分布であっても、標本サイズ n を大きくすると標本平均の分布（1,000回反復のヒストグラム）は理論正規分布（赤線）に重なっていく。",
    ({ controls, stage, metrics }) => {
      let pop = "exp", n = 5, seed = 42;
      const sampleOne = (rng) => {
        if (pop === "exp") return -Math.log(Math.max(1e-12, rng()));
        if (pop === "unif") return rng();
        return rng() < 0.25 ? 1 : 0;
      };
      const popParams = () => {
        if (pop === "exp") return { mu: 1, sd: 1 };
        if (pop === "unif") return { mu: 0.5, sd: 1 / Math.sqrt(12) };
        return { mu: 0.25, sd: Math.sqrt(0.25 * 0.75) };
      };
      const draw = () => {
        const rng = S.makeRng(seed);
        const R = 1000;
        const means = [];
        for (let r = 0; r < R; r++) {
          let sum = 0;
          for (let i = 0; i < n; i++) sum += sampleOne(rng);
          means.push(sum / n);
        }
        const { mu, sd } = popParams();
        const se = sd / Math.sqrt(n);
        const xMin = Math.max(pop === "exp" ? 0 : -0.1, mu - 4 * se);
        const xMax = mu + 4.2 * se;
        const bins = 26;
        const bw = (xMax - xMin) / bins;
        const counts = new Array(bins).fill(0);
        means.forEach((m) => {
          const b = Math.floor((m - xMin) / bw);
          if (b >= 0 && b < bins) counts[b]++;
        });
        const dens = counts.map((c) => c / (R * bw));
        const yMax = Math.max(...dens, S.normPdf(mu, mu, se)) * 1.15;

        const W = 640, H = 230;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [xMin, xMax], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "標本平均 X̄", yLabel: "密度" });
        for (let b = 0; b < bins; b++) {
          const x0 = xMin + b * bw;
          const px0 = plot.sx(x0), px1 = plot.sx(x0 + bw), py = plot.sy(dens[b]);
          S.el("rect", { x: px0, y: py, width: Math.max(1, px1 - px0 - 1), height: plot.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 1 }, root);
        }
        const normPts = [];
        for (let i = 0; i <= 160; i++) {
          const x = xMin + (i / 160) * (xMax - xMin);
          normPts.push([x, S.normPdf(x, mu, se)]);
        }
        S.el("path", { d: S.curvePath(plot, normPts), fill: "none", stroke: C.red, "stroke-width": 2.2 }, root);

        const empMean = means.reduce((a, b) => a + b, 0) / R;
        const empSd = Math.sqrt(means.reduce((a, b) => a + (b - empMean) ** 2, 0) / R);
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["理論平均 μ", mu.toFixed(3)],
          ["標本平均の平均", empMean.toFixed(3)],
          ["理論標準誤差 σ/√n", se.toFixed(3)],
          ["標本平均の標準偏差", empSd.toFixed(3)],
        ]);
      };
      S.addSelect(controls, "母集団", [["exp", "指数分布 Exp(1)"], ["unif", "一様分布 U(0,1)"], ["bern", "ベルヌーイ Bern(0.25)"]], pop, (v) => { pop = v; draw(); });
      S.addSlider(controls, "標本サイズ n", 1, 50, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addButton(controls, "乱数を再抽出", () => { seed += 7; draw(); });
      draw();
    }
  );

  // Ch 8: Log-likelihood curve & Fisher information curvature (Bernoulli / Binomial)
  S.mountFigure(
    "fig-ch08",
    "図 8.1 対数尤度関数の頂点（最尤推定量）と曲率（フィッシャー情報量）",
    "標本サイズ n を増やすと対数尤度の山が鋭くなり、頂点における負の2階微分（観測フィッシャー情報量）が増大して漸近分散 1/I(p) が縮む様子が確認できる。",
    ({ controls, stage, metrics }) => {
      let n = 20, pHat = 0.60;
      const draw = () => {
        const x = Math.round(n * pHat);
        const ph = x / n;
        const ll = (p) => x * Math.log(p) + (n - x) * Math.log(1 - p);
        const llMax = ph > 0 && ph < 1 ? ll(ph) : 0;
        const pts = [];
        for (let i = 1; i <= 199; i++) {
          const p = i / 200;
          const rel = ll(p) - llMax;
          if (rel >= -12) pts.push([p, rel]);
        }
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 52, r: 20, t: 20, b: 36 }, [0, 1], [-12, 0.8]);
        S.drawAxes(root, plot, { xLabel: "母数 p", yLabel: "相対対数尤度 ℓ(p) - ℓ(p̂)" });
        // -1.92 threshold (95% likelihood ratio CI)
        const thr = -1.92;
        S.el("line", { x1: plot.p.l, y1: plot.sy(thr), x2: plot.p.l + plot.pw, y2: plot.sy(thr), stroke: C.amber, "stroke-dasharray": "4 3", "stroke-width": 1.2 }, root);
        S.text(root, plot.p.l + plot.pw - 4, plot.sy(thr) - 5, "ℓ(p) - ℓ(p̂) = -1.92 (95%尤度比区間)", { "text-anchor": "end", "font-size": 10, fill: C.amber });
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("line", { x1: plot.sx(ph), y1: plot.sy(-12), x2: plot.sx(ph), y2: plot.sy(0), stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.el("circle", { cx: plot.sx(ph), cy: plot.sy(0), r: 4.5, fill: C.red }, root);

        const info = ph > 0 && ph < 1 ? n / (ph * (1 - ph)) : Infinity;
        const se = Math.sqrt(1 / info);
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["観測成功数 x / n", `${x} / ${n}`],
          ["最尤推定量 p̂", ph.toFixed(3)],
          ["観測情報量 I_n(p̂)", info.toFixed(1)],
          ["漸近標準誤差 1/√I_n", se.toFixed(4)],
        ]);
      };
      S.addSlider(controls, "標本サイズ n", 10, 200, 10, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addSlider(controls, "標本比率 p̂", 0.10, 0.90, 0.05, pHat, (v) => v.toFixed(2), (v) => { pHat = v; draw(); });
      draw();
    }
  );

  // Ch 9: Confidence interval repeated sampling (frequentist interpretation)
  S.mountFigure(
    "fig-ch09",
    "図 9.1 信頼区間の反復抽出実験（50回の標本から作られる信頼区間）",
    "真の母平均 μ = 10（中央の縦線）は固定されており、標本を引き直すたびに区間の両端が動く。95%信頼区間なら平均して約5%（赤線）が真の μ を外す。",
    ({ controls, stage, metrics }) => {
      let conf = 0.95, n = 16, seed = 101;
      const draw = () => {
        const rng = S.makeRng(seed);
        const mu = 10, sigma = 1.0, K = 50;
        const z = S.normInv(0.5 + conf / 2);
        const half = z * (sigma / Math.sqrt(n));
        let hits = 0;
        const intervals = [];
        for (let k = 0; k < K; k++) {
          let sum = 0;
          for (let i = 0; i < n; i++) sum += mu + sigma * S.randNorm(rng);
          const xbar = sum / n;
          const lo = xbar - half, hi = xbar + half;
          const ok = lo <= mu && mu <= hi;
          if (ok) hits++;
          intervals.push({ xbar, lo, hi, ok });
        }
        const W = 640, H = 260;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 42, r: 20, t: 18, b: 34 }, [8.6, 11.4], [0, K + 1]);
        S.drawAxes(root, plot, { xLabel: "母平均の推定値と区間", yLabel: "試行番号", yTicks: 5 });
        S.el("line", { x1: plot.sx(mu), y1: plot.p.t, x2: plot.sx(mu), y2: plot.p.t + plot.ph, stroke: C.ink, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, root);
        intervals.forEach((iv, i) => {
          const y = plot.sy(i + 1);
          const col = iv.ok ? C.navy : C.red;
          S.el("line", { x1: plot.sx(iv.lo), y1: y, x2: plot.sx(iv.hi), y2: y, stroke: col, "stroke-width": iv.ok ? 1.6 : 2.3 }, root);
          S.el("circle", { cx: plot.sx(iv.xbar), cy: y, r: 2.1, fill: col }, root);
        });
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["名目信頼水準", `${(conf * 100).toFixed(0)}%`],
          ["区間半幅", `±${half.toFixed(3)}`],
          ["真の μ を含んだ割合", `${hits}/${K} (${((hits / K) * 100).toFixed(0)}%)`],
        ]);
      };
      S.addSelect(controls, "信頼水準", [["0.90", "90%"], ["0.95", "95%"], ["0.99", "99%"]], "0.95", (v) => { conf = Number(v); draw(); });
      S.addSlider(controls, "標本サイズ n", 4, 64, 4, n, (v) => String(v), (v) => { n = v; draw(); });
      S.addButton(controls, "50回再抽出", () => { seed += 13; draw(); });
      draw();
    }
  );

  // Ch 10: Type I error alpha, Type II error beta, and Power (1 - beta)
  S.mountFigure(
    "fig-ch10",
    "図 10.1 帰無分布・対立分布の重なりと α・β・検出力（片側 z 検定）",
    "有意水準 α を小さくすると第1種の過誤（赤）は減るが、棄却限界が右へ移って第2種の過誤 β（橙）が増える。標本サイズ n を増やすと両分布が分離し検出力 1-β が高まる。",
    ({ controls, stage, metrics }) => {
      let alpha = 0.05, delta = 0.5, n = 25;
      const draw = () => {
        const se = 1 / Math.sqrt(n);
        const crit = S.normInv(1 - alpha) * se;
        const beta = S.normCdf(crit, delta, se);
        const power = 1 - beta;
        const xMin = -3.2 * se, xMax = delta + 3.5 * se;
        const yMax = S.normPdf(0, 0, se) * 1.18;
        const pts0 = [], pts1 = [];
        for (let i = 0; i <= 200; i++) {
          const x = xMin + (i / 200) * (xMax - xMin);
          pts0.push([x, S.normPdf(x, 0, se)]);
          pts1.push([x, S.normPdf(x, delta, se)]);
        }
        const W = 640, H = 235;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 24, b: 36 }, [xMin, xMax], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "標本平均 X̄", yLabel: "密度" });

        // Shade alpha (H0 >= crit), beta (H1 <= crit), power (H1 >= crit)
        S.el("path", { d: S.areaPath(plot, pts1.filter((p) => p[0] >= crit), 0), fill: C.greenFill }, root);
        S.el("path", { d: S.areaPath(plot, pts1.filter((p) => p[0] <= crit), 0), fill: C.amberFill }, root);
        S.el("path", { d: S.areaPath(plot, pts0.filter((p) => p[0] >= crit), 0), fill: C.redFill }, root);

        S.el("path", { d: S.curvePath(plot, pts0), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.el("path", { d: S.curvePath(plot, pts1), fill: "none", stroke: C.green, "stroke-width": 2 }, root);
        S.el("line", { x1: plot.sx(crit), y1: plot.p.t, x2: plot.sx(crit), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, root);
        S.text(root, plot.sx(0), plot.p.t + 12, "H0: μ=0", { fill: C.navy, "font-weight": 600 });
        S.text(root, plot.sx(delta), plot.p.t + 12, `H1: μ=${delta.toFixed(2)}`, { fill: C.green, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["棄却限界値", crit.toFixed(3)],
          ["第1種の過誤 α", `${(alpha * 100).toFixed(1)}%`],
          ["第2種の過誤 β", `${(beta * 100).toFixed(1)}%`],
          ["検出力 1 - β", `${(power * 100).toFixed(1)}%`],
        ]);
      };
      S.addSlider(controls, "有意水準 α", 0.01, 0.20, 0.01, alpha, (v) => `${(v * 100).toFixed(0)}%`, (v) => { alpha = v; draw(); });
      S.addSlider(controls, "効果量 Δ/σ", 0.1, 1.2, 0.05, delta, (v) => v.toFixed(2), (v) => { delta = v; draw(); });
      S.addSlider(controls, "標本サイズ n", 5, 100, 5, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );

  // Ch 11: 1-sample t-test rejection region and p-value visualizer
  S.mountFigure(
    "fig-ch11",
    "図 11.1 1標本 t 検定の検定統計量・棄却域・両側 p 値",
    "標本平均のずれ (x̄ - μ0)、不偏標準偏差 s、標本サイズ n を変えると、t 統計量（縦線）と自由度 n-1 の t 分布における両側 p 値（青塗り）が連動して判定される。",
    ({ controls, stage, metrics }) => {
      let diff = 1.2, sd = 2.5, n = 16;
      const draw = () => {
        const df = n - 1;
        const tStat = diff / (sd / Math.sqrt(n));
        const pVal = 2 * (1 - S.tCdf(Math.abs(tStat), df));
        const crit = S.findQuantile((x) => S.tCdf(x, df), 0.975, 0, 15, 35);
        const xMax = Math.max(4.5, Math.abs(tStat) + 1.0);
        const pts = [];
        for (let i = 0; i <= 200; i++) {
          const x = -xMax + (i / 200) * (2 * xMax);
          pts.push([x, S.tPdf(x, df)]);
        }
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-xMax, xMax], [0, 0.44]);
        S.drawAxes(root, plot, { xLabel: `t (自由度 ${df})`, yLabel: "密度" });

        // 5% rejection regions (light red)
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] <= -crit), 0), fill: C.redFill }, root);
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] >= crit), 0), fill: C.redFill }, root);
        // p-value tails (navy tint)
        const absT = Math.abs(tStat);
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] <= -absT), 0), fill: C.navyFill }, root);
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] >= absT), 0), fill: C.navyFill }, root);

        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.el("line", { x1: plot.sx(tStat), y1: plot.p.t, x2: plot.sx(tStat), y2: plot.p.t + plot.ph, stroke: C.navy, "stroke-width": 2.2 }, root);
        S.text(root, plot.sx(tStat), plot.p.t + 12, `t = ${tStat.toFixed(2)}`, { fill: C.navy, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["t 統計量", tStat.toFixed(3)],
          ["5% 臨界値", `±${crit.toFixed(3)}`],
          ["両側 p 値", pVal < 0.0001 ? "< 0.0001" : pVal.toFixed(4)],
          ["5%水準での判定", pVal < 0.05 ? "帰無仮説を棄却" : "棄却できない"],
        ]);
      };
      S.addSlider(controls, "平均差 x̄ - μ0", -3.0, 3.0, 0.1, diff, (v) => v.toFixed(1), (v) => { diff = v; draw(); });
      S.addSlider(controls, "不偏標準偏差 s", 0.5, 5.0, 0.1, sd, (v) => v.toFixed(1), (v) => { sd = v; draw(); });
      S.addSlider(controls, "標本サイズ n", 4, 40, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );
})();
