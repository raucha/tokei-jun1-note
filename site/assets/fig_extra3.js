// Additional inline interactive figures for Chapters 23 to 33 (22 figures)
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 23-a: Fisher LDA projection axis & between/within variance ratio J(w)
  S.mountFigure(
    "fig-ch23-a",
    "図 23.2 フィッシャーの線形判別（射影軸の回転と群間/群内分散比 J(w)）",
    "射影軸の角度 θ を回すと、2群の射影中心の距離（群間分散）と各群内の広がり（群内分散）の比 J(w) が変化する。2群が相関する楕円状のため、単純な平均差ベクトル方向ではなく共分散の逆行列を掛けた方向で比が最大化する。",
    ({ controls, stage, metrics }) => {
      const rng = S.makeRng(2302);
      const genGrp = (mx, my) => Array.from({ length: 18 }, () => {
        const u = S.randNorm(rng) * 1.4, v = S.randNorm(rng) * 0.45;
        const a = (50 * Math.PI) / 180;
        return [mx + u * Math.cos(a) - v * Math.sin(a), my + u * Math.sin(a) + v * Math.cos(a)];
      });
      const g1 = genGrp(-1.2, 0.7), g2 = genGrp(1.2, -0.7);
      const mean2 = (arr) => [arr.reduce((a, p) => a + p[0], 0) / arr.length, arr.reduce((a, p) => a + p[1], 0) / arr.length];
      const m1 = mean2(g1), m2 = mean2(g2);

      const scoreJ = (rad) => {
        const wx = Math.cos(rad), wy = Math.sin(rad);
        const z1 = g1.map((p) => p[0] * wx + p[1] * wy);
        const z2 = g2.map((p) => p[0] * wx + p[1] * wy);
        const mz1 = z1.reduce((a, b) => a + b, 0) / z1.length;
        const mz2 = z2.reduce((a, b) => a + b, 0) / z2.length;
        const sw = z1.reduce((a, v) => a + (v - mz1) ** 2, 0) + z2.reduce((a, v) => a + (v - mz2) ** 2, 0);
        return ((mz1 - mz2) ** 2) / (sw / (z1.length + z2.length));
      };
      let bestDeg = 0, bestJ = -1;
      for (let d = 0; d < 180; d++) {
        const jv = scoreJ((d * Math.PI) / 180);
        if (jv > bestJ) { bestJ = jv; bestDeg = d; }
      }

      let deg = 0, sl;
      const draw = () => {
        const rad = (deg * Math.PI) / 180;
        const wx = Math.cos(rad), wy = Math.sin(rad);
        const jCur = scoreJ(rad);

        const W = 430, H = 414;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 22, t: 18, b: 36 }, [-5, 5], [-5, 5]);
        S.drawAxes(root, plot, { xLabel: "x1", yLabel: "x2", xTicks: 5, yTicks: 5 });
        const tLim = 4.8 / Math.max(Math.abs(wx), Math.abs(wy), 1e-6);
        S.el("line", { x1: plot.sx(-tLim * wx), y1: plot.sy(-tLim * wy), x2: plot.sx(tLim * wx), y2: plot.sy(tLim * wy), stroke: C.ink, "stroke-width": 1.8 }, root);
        g1.forEach(([x, y]) => {
          const z = x * wx + y * wy;
          S.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(z * wx), y2: plot.sy(z * wy), stroke: C.navy, "stroke-width": 0.8, opacity: 0.35 }, root);
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.6, fill: C.navy, opacity: 0.82 }, root);
          S.el("circle", { cx: plot.sx(z * wx), cy: plot.sy(z * wy), r: 2.5, fill: C.navy }, root);
        });
        g2.forEach(([x, y]) => {
          const z = x * wx + y * wy;
          S.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(z * wx), y2: plot.sy(z * wy), stroke: C.red, "stroke-width": 0.8, opacity: 0.35 }, root);
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.6, fill: C.red, opacity: 0.82 }, root);
          S.el("circle", { cx: plot.sx(z * wx), cy: plot.sy(z * wy), r: 2.5, fill: C.red }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["射影角 θ", `${deg}°`],
          ["フィッシャー基準 J(w)", jCur.toFixed(2)],
          ["最適角 (最大 J)", `${bestDeg}° (${bestJ.toFixed(2)})`],
        ]);
      };
      sl = S.addSlider(controls, "射影角 θ", 0, 179, 1, deg, (v) => `${v}°`, (v) => { deg = v; draw(); });
      S.addButton(controls, `最適フィッシャー軸 (${bestDeg}°)`, () => { deg = bestDeg; sl.setValue(bestDeg); draw(); });
      draw();
    }
  );

  // Ch 23-b: Confusion matrix metrics (Precision, Recall, F1) under class imbalance
  S.mountFigure(
    "fig-ch23-b",
    "図 23.3 不均衡データ（希少疾患）における正解率・感度・適合率・F1値の乖離",
    "感度 90%・特異度 95% の高性能な検査であっても、陽性率（有病率）が下がると偽陽性が増えて適合率（陽性的中率）と F1 値が急落する。一方、正解率は 95% 近くの高値のまま変わらない。",
    ({ controls, stage, metrics }) => {
      let prev = 0.05, sens = 0.90, spec = 0.95;
      const draw = () => {
        const N = 1000;
        const pos = N * prev, neg = N - pos;
        const tp = pos * sens, fn = pos - tp;
        const tn = neg * spec, fp = neg - tn;
        const acc = (tp + tn) / N;
        const prec = tp / Math.max(1e-9, tp + fp);
        const rec = sens;
        const f1 = (2 * prec * rec) / Math.max(1e-9, prec + rec);

        const W = 640, H = 190;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 4.5], [0, 1.08]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "スコア", yTicks: 5 });
        const bars = [
          { x: 0.7, v: acc, col: C.gray, lb: "正解率" },
          { x: 1.7, v: rec, col: C.navy, lb: "感度(再現率)" },
          { x: 2.7, v: prec, col: C.red, lb: "適合率" },
          { x: 3.7, v: f1, col: C.green, lb: "F1値" },
        ];
        bars.forEach((b) => {
          const cx = plot.sx(b.x), py = plot.sy(b.v);
          S.el("rect", { x: cx - 32, y: py, width: 64, height: plot.sy(0) - py, fill: b.col, opacity: 0.82 }, root);
          S.text(root, cx, py - 5, `${(b.v * 100).toFixed(1)}%`, { "font-weight": 600, fill: b.col });
          S.text(root, cx, plot.p.t + plot.ph + 16, b.lb, { "font-size": 10.5 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["TP / FN / FP / TN (1000人中)", `${tp.toFixed(0)} / ${fn.toFixed(0)} / ${fp.toFixed(0)} / ${tn.toFixed(0)}`],
          ["適合率", `${(prec * 100).toFixed(1)}%`],
          ["F1値", f1.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "陽性率（有病率）", 0.01, 0.50, 0.01, prev, (v) => `${(v * 100).toFixed(0)}%`, (v) => { prev = v; draw(); });
      S.addSlider(controls, "特異度", 0.80, 0.99, 0.01, spec, (v) => `${(v * 100).toFixed(0)}%`, (v) => { spec = v; draw(); });
      draw();
    }
  );

  // Ch 24-a: Hierarchical clustering linkage comparison (Single vs Complete vs Ward)
  S.mountFigure(
    "fig-ch24-a",
    "図 24.2 階層的クラスター分析のデンドログラム比較（最短距離法 vs 最長距離法 vs ウォード法）",
    "同じ6点（A,B,C,D,E,F）を結合しても、最短距離法は近い点を数珠つなぎにする鎖効果で高さが低く抑えられ、ウォード法は群内平方和の増分に基づくためまとまりのよい2群が明瞭に分かれる。",
    ({ controls, stage, metrics }) => {
      let method = "ward";
      const pts = [
        { id: "A", x: 1.0, y: 2.0 }, { id: "B", x: 1.6, y: 2.2 }, { id: "C", x: 2.6, y: 2.1 },
        { id: "D", x: 3.6, y: 2.0 }, { id: "E", x: 4.5, y: 2.2 }, { id: "F", x: 5.0, y: 2.0 },
      ];
      // Exact agglomerative clustering
      const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const runLinkage = (m) => {
        let clusters = pts.map((p, i) => ({ items: [p], xPos: i + 1, height: 0, label: p.id }));
        const merges = [];
        while (clusters.length > 1) {
          let bi = 0, bj = 1, best = Infinity;
          for (let i = 0; i < clusters.length; i++) {
            for (let j = i + 1; j < clusters.length; j++) {
              const A = clusters[i].items, B = clusters[j].items;
              let d;
              if (m === "single") {
                d = Infinity;
                A.forEach((a) => B.forEach((b) => { d = Math.min(d, dist(a, b)); }));
              } else if (m === "complete") {
                d = 0;
                A.forEach((a) => B.forEach((b) => { d = Math.max(d, dist(a, b)); }));
              } else {
                const cA = [A.reduce((s, p) => s + p.x, 0) / A.length, A.reduce((s, p) => s + p.y, 0) / A.length];
                const cB = [B.reduce((s, p) => s + p.x, 0) / B.length, B.reduce((s, p) => s + p.y, 0) / B.length];
                d = Math.sqrt(((A.length * B.length) / (A.length + B.length)) * ((cA[0] - cB[0]) ** 2 + (cA[1] - cB[1]) ** 2));
              }
              if (d < best) { best = d; bi = i; bj = j; }
            }
          }
          const c1 = clusters[bi], c2 = clusters[bj];
          const nx = 0.5 * (c1.xPos + c2.xPos);
          merges.push({ x1: c1.xPos, y1: c1.height, x2: c2.xPos, y2: c2.height, h: best });
          clusters.splice(bj, 1);
          clusters.splice(bi, 1);
          clusters.push({ items: c1.items.concat(c2.items), xPos: nx, height: best });
        }
        return merges;
      };

      const draw = () => {
        const merges = runLinkage(method);
        const hMax = Math.max(2.0, ...merges.map((m) => m.h)) * 1.18;
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [0.4, 6.6], [0, hMax]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "結合距離（高さ）", yTicks: 4 });
        pts.forEach((p, i) => S.text(root, plot.sx(i + 1), plot.p.t + plot.ph + 16, `${p.id} (${p.x})`, { "font-size": 10.5, "font-weight": 600 }));
        merges.forEach((m) => {
          S.el("line", { x1: plot.sx(m.x1), y1: plot.sy(m.y1), x2: plot.sx(m.x1), y2: plot.sy(m.h), stroke: C.navy, "stroke-width": 2 }, root);
          S.el("line", { x1: plot.sx(m.x2), y1: plot.sy(m.y2), x2: plot.sx(m.x2), y2: plot.sy(m.h), stroke: C.navy, "stroke-width": 2 }, root);
          S.el("line", { x1: plot.sx(m.x1), y1: plot.sy(m.h), x2: plot.sx(m.x2), y2: plot.sy(m.h), stroke: C.navy, "stroke-width": 2 }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["結合法", method === "single" ? "最短距離法（鎖効果が起きやすい）" : method === "complete" ? "最長距離法（球状になりやすい）" : "ウォード法（平方和増分を最小化）"],
          ["最終結合の高さ", merges[merges.length - 1].h.toFixed(2)],
        ]);
      };
      S.addSelect(controls, "結合法", [["ward", "ウォード法"], ["single", "最短距離法（鎖効果）"], ["complete", "最長距離法"]], method, (v) => { method = v; draw(); });
      draw();
    }
  );

  // Ch 24-b: Elbow method (WSS) & Silhouette coefficient for choosing k
  S.mountFigure(
    "fig-ch24-b",
    "図 24.3 クラスタ数 k の選定（エルボー法の WSS とシルエット係数）",
    "k を増やすと群内平方和 WSS（青折れ線）は単調に減り k=3 で折れ曲がる（肘）。シルエット係数（緑棒）はクラスタ分離が最も明瞭な k=3 で最大値を取る。",
    ({ controls, stage, metrics }) => {
      let selK = 3;
      const ks = [2, 3, 4, 5, 6];
      const wss = [265, 82, 68, 57, 49];
      const sil = [0.54, 0.72, 0.58, 0.46, 0.41];

      const draw = () => {
        const W = 660, H = 215;
        const root = S.svg(W, H);
        // Left: Elbow WSS
        const p1 = S.makePlot(315, H, { l: 48, r: 14, t: 24, b: 36 }, [1.5, 6.5], [0, 300]);
        S.drawAxes(root, p1, { xLabel: "クラスタ数 k", yLabel: "群内平方和 WSS", xTicks: 5, yTicks: 4 });
        S.el("path", { d: S.curvePath(p1, ks.map((k, i) => [k, wss[i]])), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        ks.forEach((k, i) => {
          const isSel = k === selK;
          S.el("circle", { cx: p1.sx(k), cy: p1.sy(wss[i]), r: isSel ? 6 : 4, fill: isSel ? C.red : C.navy }, root);
        });
        S.text(root, 165, 14, "エルボー法（k=3 に明確な肘）", { "font-size": 10.5 });

        // Right: Silhouette score
        const g2 = S.el("g", { transform: "translate(335,0)" }, root);
        const p2 = S.makePlot(315, H, { l: 46, r: 14, t: 24, b: 36 }, [1.5, 6.5], [0, 0.90]);
        S.drawAxes(g2, p2, { xLabel: "クラスタ数 k", yLabel: "平均シルエット係数", xTicks: 5, yTicks: 4 });
        ks.forEach((k, i) => {
          const cx = p2.sx(k), py = p2.sy(sil[i]);
          const isSel = k === selK;
          S.el("rect", { x: cx - 18, y: py, width: 36, height: p2.sy(0) - py, fill: isSel ? C.green : C.greenFill, stroke: C.green, "stroke-width": 1.4 }, g2);
          S.text(g2, cx, py - 5, sil[i].toFixed(2), { "font-size": 10, fill: C.green, "font-weight": 600 });
        });
        S.text(g2, 165, 14, "シルエット係数（高いほど良好）", { "font-size": 10.5 });

        const idx = selK - 2;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["選択した k", String(selK)],
          ["群内平方和 WSS", String(wss[idx])],
          ["平均シルエット係数", sil[idx].toFixed(2)],
        ]);
      };
      S.addSlider(controls, "クラスタ数 k", 2, 6, 1, selK, (v) => String(v), (v) => { selK = v; draw(); });
      draw();
    }
  );

  // Ch 25-a: Factor Analysis communality h^2 + uniqueness psi = 1 stacked bar
  S.mountFigure(
    "fig-ch25-a",
    "図 25.2 因子分析における分散の分解（1 = 共通性 h² + 独自性 ψ）",
    "数学の因子負荷量 λ1, λ2 を動かすと、共通因子で説明される共通性 h² = λ1² + λ2²（青）と独自分散 ψ = 1 - h²（灰）が切り替わる。λ1² + λ2² > 1 になると独自分散が負になる不適解（ヘイウッドケース）が生じる。",
    ({ controls, stage, metrics }) => {
      let l1 = 0.80, l2 = 0.20;
      const draw = () => {
        const h2 = l1 * l1 + l2 * l2;
        const psi = 1 - h2;
        const heywood = psi <= 0;
        const W = 640, H = 170;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 80, r: 24, t: 24, b: 36 }, [0, 1.35], [0.4, 2.2]);
        S.drawAxes(root, plot, { xLabel: "標準化分散の内訳 (1.0 が全分散)", yTicks: 0 });
        S.el("line", { x1: plot.sx(1), y1: plot.p.t, x2: plot.sx(1), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);

        const cy = plot.sy(1.3);
        const w1 = plot.sx(l1 * l1) - plot.sx(0);
        const w2 = plot.sx(l1 * l1 + l2 * l2) - plot.sx(l1 * l1);
        S.el("rect", { x: plot.sx(0), y: cy - 18, width: w1, height: 36, fill: C.navy, opacity: 0.85 }, root);
        S.el("rect", { x: plot.sx(l1 * l1), y: cy - 18, width: w2, height: 36, fill: C.green, opacity: 0.82 }, root);
        if (!heywood) {
          S.el("rect", { x: plot.sx(h2), y: cy - 18, width: plot.sx(1) - plot.sx(h2), height: 36, fill: C.grid, stroke: C.gray }, root);
        }
        S.text(root, 72, cy + 4, "分散 1.0", { "text-anchor": "end", "font-weight": 600 });
        S.text(root, W - 20, 14, "青: λ1² / 緑: λ2² / 灰: 独自性 ψ = 1 - h²", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["共通性 h² = λ1²+λ2²", h2.toFixed(3)],
          ["独自性 ψ = 1 - h²", heywood ? `${psi.toFixed(3)} (ヘイウッドケース!)` : psi.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "第1因子負荷量 λ1", 0.0, 1.0, 0.05, l1, (v) => v.toFixed(2), (v) => { l1 = v; draw(); });
      S.addSlider(controls, "第2因子負荷量 λ2", 0.0, 0.9, 0.05, l2, (v) => v.toFixed(2), (v) => { l2 = v; draw(); });
      draw();
    }
  );

  // Ch 25-b: 3-variable Gaussian Graphical Model (Sigma vs Precision Matrix Omega)
  S.mountFigure(
    "fig-ch25-b",
    "図 25.3 ガウシアン・グラフィカルモデル（相関行列 Σ と精度行列 Ω = Σ⁻¹）",
    "連鎖構造 X1 - X2 - X3 において相関 r12 と r23 を動かすと、X1 と X3 の単純相関 r13 = r12·r23 は非ゼロでも、精度行列の (1,3) 成分 ω13 と偏相関 ρ13·2 は厳密に 0 となり辺が存在しない。",
    ({ controls, stage, metrics }) => {
      let r12 = 0.80, r23 = 0.50;
      const draw = () => {
        const r13 = r12 * r23; // exact conditional independence X1 _|_ X3 | X2
        const det = (1 - r12 * r12) * (1 - r23 * r23);
        const w11 = (1 - r23 * r23) / det;
        const w12 = -r12 * (1 - r23 * r23) / det;
        const w22 = (1 - r13 * r13) / det;
        const w23 = -r23 * (1 - r12 * r12) / det;
        const w33 = (1 - r12 * r12) / det;
        const p12 = -w12 / Math.sqrt(w11 * w22);
        const p23 = -w23 / Math.sqrt(w22 * w33);

        const W = 640, H = 195;
        const root = S.svg(W, H);
        // Left: Correlation graph (triangle, all nonzero)
        S.text(root, 160, 22, "単純相関（共分散行列 Σ）", { "font-weight": 600, "font-size": 11 });
        const posL = [{ x: 80, y: 145, l: "X1" }, { x: 160, y: 60, l: "X2" }, { x: 240, y: 145, l: "X3" }];
        S.el("line", { x1: 80, y1: 145, x2: 160, y2: 60, stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("line", { x1: 160, y1: 60, x2: 240, y2: 145, stroke: C.navy, "stroke-width": 2.2 }, root);
        S.el("line", { x1: 80, y1: 145, x2: 240, y2: 145, stroke: C.amber, "stroke-dasharray": "4 3", "stroke-width": 1.8 }, root);
        S.text(root, 102, 95, r12.toFixed(2), { fill: C.navy, "font-weight": 600 });
        S.text(root, 218, 95, r23.toFixed(2), { fill: C.navy, "font-weight": 600 });
        S.text(root, 160, 164, `見かけの相関 r13=${r13.toFixed(2)}`, { fill: C.amber, "font-size": 10.5, "font-weight": 600 });
        posL.forEach((p) => {
          S.el("circle", { cx: p.x, cy: p.y, r: 20, fill: "#fff", stroke: C.navy, "stroke-width": 2 }, root);
          S.text(root, p.x, p.y + 4, p.l, { "font-weight": 700 });
        });

        // Right: Precision graph (no edge between X1 and X3!)
        S.text(root, 480, 22, "無向グラフ（精度行列 Ω = Σ⁻¹）", { "font-weight": 600, "font-size": 11 });
        const posR = [{ x: 400, y: 145, l: "X1" }, { x: 480, y: 60, l: "X2" }, { x: 560, y: 145, l: "X3" }];
        S.el("line", { x1: 400, y1: 145, x2: 480, y2: 60, stroke: C.green, "stroke-width": 2.5 }, root);
        S.el("line", { x1: 480, y1: 60, x2: 560, y2: 145, stroke: C.green, "stroke-width": 2.5 }, root);
        S.text(root, 418, 95, `偏${p12.toFixed(2)}`, { fill: C.green, "font-weight": 600, "font-size": 10.5 });
        S.text(root, 542, 95, `偏${p23.toFixed(2)}`, { fill: C.green, "font-weight": 600, "font-size": 10.5 });
        S.text(root, 480, 155, "ω13 = 0（条件付き独立・辺なし）", { fill: C.red, "font-size": 10.5, "font-weight": 600 });
        posR.forEach((p) => {
          S.el("circle", { cx: p.x, cy: p.y, r: 20, fill: "#fff", stroke: C.green, "stroke-width": 2 }, root);
          S.text(root, p.x, p.y + 4, p.l, { "font-weight": 700 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["単純相関 r13", r13.toFixed(3)],
          ["精度行列 ω13", "0.000"],
          ["偏相関 ρ13·2", "0.000"],
          ["偏相関 ρ12·3 / ρ23·1", `${p12.toFixed(3)} / ${p23.toFixed(3)}`],
        ]);
      };
      S.addSlider(controls, "相関 r12", 0.1, 0.9, 0.05, r12, (v) => v.toFixed(2), (v) => { r12 = v; draw(); });
      S.addSlider(controls, "相関 r23", 0.1, 0.9, 0.05, r23, (v) => v.toFixed(2), (v) => { r23 = v; draw(); });
      draw();
    }
  );

  // Ch 26-a: Multidimensional Scaling (MDS) — Distance restoration & rotation invariance
  S.mountFigure(
    "fig-ch26-a",
    "図 26.2 多次元尺度構成法（MDS）の配置復元と回転・反転の不変性",
    "距離行列だけから座標を復元する MDS では、相対距離が完全に保たれるため配置全体が回転してもストレス値（距離の誤差）は 0 のままである。距離ノイズを加えるとストレス値が上昇する。",
    ({ controls, stage, metrics }) => {
      let rotDeg = 20, noise = 0.0;
      const cities = [
        { name: "札幌", x: 1.4, y: 3.1 },
        { name: "仙台", x: 1.0, y: 1.1 },
        { name: "東京", x: 0.4, y: -0.4 },
        { name: "大阪", x: -1.4, y: -0.8 },
        { name: "福岡", x: -3.0, y: -1.6 },
      ];
      const rng = S.makeRng(2602);
      const jitter = cities.map(() => [S.randNorm(rng), S.randNorm(rng)]);
      const draw = () => {
        const rad = (rotDeg * Math.PI) / 180;
        const pts = cities.map((c, i) => {
          const rx = c.x * Math.cos(rad) - c.y * Math.sin(rad) + noise * jitter[i][0];
          const ry = c.x * Math.sin(rad) + c.y * Math.cos(rad) + noise * jitter[i][1];
          return { name: c.name, x: rx, y: ry };
        });
        // Stress calculation comparing true distances vs reconstructed distances
        let num = 0, den = 0;
        for (let i = 0; i < cities.length; i++) {
          for (let j = i + 1; j < cities.length; j++) {
            const d0 = Math.hypot(cities[i].x - cities[j].x, cities[i].y - cities[j].y);
            const d1 = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
            num += (d1 - d0) ** 2;
            den += d0 ** 2;
          }
        }
        const stress = Math.sqrt(num / den);

        const W = 410, H = 394;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 22, t: 18, b: 36 }, [-4.2, 4.2], [-4.2, 4.2]);
        S.drawAxes(root, plot, { xLabel: "MDS 第1軸", yLabel: "MDS 第2軸", xTicks: 4, yTicks: 4 });
        for (let i = 0; i < pts.length - 1; i++) {
          S.el("line", { x1: plot.sx(pts[i].x), y1: plot.sy(pts[i].y), x2: plot.sx(pts[i + 1].x), y2: plot.sy(pts[i + 1].y), stroke: C.grid, "stroke-width": 1.5 }, root);
        }
        pts.forEach((p) => {
          S.el("circle", { cx: plot.sx(p.x), cy: plot.sy(p.y), r: 5, fill: C.navy }, root);
          S.text(root, plot.sx(p.x), plot.sy(p.y) - 9, p.name, { "font-weight": 600, fill: C.navy, "font-size": 11 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["配置の回転角", `${rotDeg}° (距離不変)`],
          ["ストレス値 (Kruskal Stress)", stress.toFixed(4)],
          ["当てはまり評価", stress < 0.05 ? "きわめて良好" : stress < 0.15 ? "許容範囲" : "歪みが大きい"],
        ]);
      };
      S.addSlider(controls, "配置の回転角", 0, 360, 15, rotDeg, (v) => `${v}°`, (v) => { rotDeg = v; draw(); });
      S.addSlider(controls, "距離の測定誤差", 0.0, 0.8, 0.1, noise, (v) => v.toFixed(1), (v) => { noise = v; draw(); });
      draw();
    }
  );

  // Ch 26-b: Bagging / Random Forest variance reduction as B trees increase
  S.mountFigure(
    "fig-ch26-b",
    "図 26.3 バギングによる予測分散の削減（決定木の本数 B の効果）",
    "1本の浅い回帰木（階段関数）は訓練データの揺らぎで段差が暴れるが、ブートストラップ標本で育てた B 本の木の平均を取ると、段差が滑らかになり真の曲線（破線）への誤差が縮小する。",
    ({ controls, stage, metrics }) => {
      let B = 15;
      const rng = S.makeRng(2603);
      const grid = Array.from({ length: 81 }, (_, i) => (i / 80) * 6.28);
      // Pre-generate 50 noisy 3-step trees approximating sin(x)
      const trees = Array.from({ length: 50 }, () => {
        const s1 = 1.6 + S.randNorm(rng) * 0.45;
        const s2 = 3.2 + S.randNorm(rng) * 0.45;
        const s3 = 4.7 + S.randNorm(rng) * 0.45;
        const v1 = 0.75 + S.randNorm(rng) * 0.35;
        const v2 = 0.55 + S.randNorm(rng) * 0.35;
        const v3 = -0.65 + S.randNorm(rng) * 0.35;
        const v4 = -0.55 + S.randNorm(rng) * 0.35;
        return grid.map((x) => (x < s1 ? v1 : x < s2 ? v2 : x < s3 ? v3 : v4));
      });
      const draw = () => {
        const avg = grid.map((_, idx) => {
          let s = 0;
          for (let b = 0; b < B; b++) s += trees[b][idx];
          return s / B;
        });
        const mse = grid.reduce((acc, x, idx) => acc + (avg[idx] - Math.sin(x)) ** 2, 0) / grid.length;
        const mse1 = grid.reduce((acc, x, idx) => acc + (trees[0][idx] - Math.sin(x)) ** 2, 0) / grid.length;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 6.3], [-1.7, 1.7]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "予測値 ŷ" });
        // Show first few individual trees faintly
        for (let b = 0; b < Math.min(B, 5); b++) {
          S.el("path", { d: S.curvePath(plot, grid.map((x, i) => [x, trees[b][i]])), fill: "none", stroke: C.gray, opacity: 0.25, "stroke-width": 1 }, root);
        }
        S.el("path", { d: S.curvePath(plot, grid.map((x) => [x, Math.sin(x)])), fill: "none", stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, grid.map((x, i) => [x, avg[i]])), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);
        S.text(root, W - 20, 14, `青実線: ${B}本の平均 / 灰細線: 個別の木 / 赤破線: 真の関数`, { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["木の本数 B", String(B)],
          ["1本の木の MSE", mse1.toFixed(3)],
          [`${B}本平均の MSE`, mse.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "木の本数 B", 1, 50, 1, B, (v) => String(v), (v) => { B = v; draw(); });
      draw();
    }
  );

  // Ch 27-a: AR(2) Stationarity Triangle & sample path
  S.mountFigure(
    "fig-ch27-a",
    "図 27.2 AR(2) モデルの定常三角形（φ1, φ2 の位置と周期振動・発散）",
    "三角形の内側（φ2 + φ1 < 1, φ2 - φ1 < 1, -1 < φ2 < 1）が定常領域である。放物線 φ1² + 4φ2 < 0（橙曲線の下）では特性根が複素共役となり、疑似周期的な振動パターンが現れる。",
    ({ controls, stage, metrics }) => {
      let phi1 = 0.8, phi2 = -0.5;
      const rng = S.makeRng(2702);
      const eps = Array.from({ length: 70 }, () => S.randNorm(rng));
      const draw = () => {
        const stationary = phi2 + phi1 < 1 && phi2 - phi1 < 1 && phi2 > -1 && phi2 < 1;
        const complex = phi1 * phi1 + 4 * phi2 < 0;
        const y = [0, 0];
        for (let t = 2; t < eps.length; t++) {
          const val = phi1 * y[t - 1] + phi2 * y[t - 2] + eps[t];
          y.push(Math.max(-25, Math.min(25, val)));
        }
        const pathPts = y.slice(10).map((v, i) => [i, v]);

        const W = 660, H = 230;
        const root = S.svg(W, H);
        // Left: Stationarity triangle
        const p1 = S.makePlot(300, H, { l: 42, r: 12, t: 24, b: 36 }, [-2.2, 2.2], [-1.2, 1.2]);
        S.drawAxes(root, p1, { xLabel: "φ1", yLabel: "φ2", xTicks: 4, yTicks: 4 });
        const tri = [[-2, -1], [2, -1], [0, 1]].map((p) => `${p1.sx(p[0]).toFixed(1)},${p1.sy(p[1]).toFixed(1)}`).join(" ");
        S.el("polygon", { points: tri, fill: C.navyFill, stroke: C.navy, "stroke-width": 1.6 }, root);
        // Complex root parabola phi2 = -phi1^2 / 4
        const para = [];
        for (let i = -20; i <= 20; i++) { const x = i / 10; para.push([x, -(x * x) / 4]); }
        S.el("path", { d: S.curvePath(p1, para), fill: "none", stroke: C.amber, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, root);
        S.el("circle", { cx: p1.sx(phi1), cy: p1.sy(phi2), r: 5.5, fill: stationary ? C.green : C.red, stroke: "#fff", "stroke-width": 1.5 }, root);
        S.text(root, 160, 14, "定常三角形（橙線の下が振動領域）", { "font-size": 10.5 });

        // Right: Sample path
        const g2 = S.el("g", { transform: "translate(320,0)" }, root);
        const yMax = Math.max(4, ...pathPts.map((p) => Math.abs(p[1]))) * 1.1;
        const p2 = S.makePlot(330, H, { l: 42, r: 14, t: 24, b: 36 }, [0, 59], [-yMax, yMax]);
        S.drawAxes(g2, p2, { xLabel: "時点 t", yLabel: "y_t", xTicks: 5, yTicks: 4 });
        S.el("path", { d: S.curvePath(p2, pathPts), fill: "none", stroke: stationary ? C.navy : C.red, "stroke-width": 1.8 }, g2);
        S.text(g2, 175, 14, stationary ? (complex ? "定常・疑似周期振動" : "定常・非振動") : "非定常（発散）", { "font-size": 10.5, fill: stationary ? C.navy : C.red, "font-weight": 600 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["(φ1, φ2)", `(${phi1.toFixed(2)}, ${phi2.toFixed(2)})`],
          ["定常条件", stationary ? "満たす" : "満たさない（発散）"],
          ["特性根", complex ? "複素共役（振動）" : "実根"],
        ]);
      };
      S.addSlider(controls, "φ1", -1.8, 1.8, 0.1, phi1, (v) => v.toFixed(1), (v) => { phi1 = v; draw(); });
      S.addSlider(controls, "φ2", -1.1, 0.9, 0.1, phi2, (v) => v.toFixed(1), (v) => { phi2 = v; draw(); });
      draw();
    }
  );

  // Ch 27-b: Spurious regression between two independent random walks
  S.mountFigure(
    "fig-ch27-b",
    "図 27.3 独立な2本のランダムウォークによる「見せかけの回帰」実験",
    "互いに無関係なランダムウォーク X_t と Y_t をそのまま回帰すると、高い決定係数 R² と大きな |t| 値（有意な偽相関）が頻繁に出現し、残差の DW 比が 0 付近へ落ちる。1階差分をとると偽相関が消える。",
    ({ controls, stage, metrics }) => {
      let seed = 2705, useDiff = false;
      const draw = () => {
        const rng = S.makeRng(seed);
        const T = 60;
        const x = [0], y = [0], dx = [], dy = [];
        for (let t = 1; t < T; t++) {
          const ex = S.randNorm(rng), ey = S.randNorm(rng);
          dx.push(ex); dy.push(ey);
          x.push(x[t - 1] + ex);
          y.push(y[t - 1] + ey);
        }
        const ux = useDiff ? dx : x, uy = useDiff ? dy : y;
        const n = ux.length;
        const mx = ux.reduce((a, b) => a + b, 0) / n, my = uy.reduce((a, b) => a + b, 0) / n;
        const sxx = ux.reduce((a, v) => a + (v - mx) ** 2, 0);
        const syy = uy.reduce((a, v) => a + (v - my) ** 2, 0);
        const sxy = ux.reduce((a, v, i) => a + (v - mx) * (uy[i] - my), 0);
        const b1 = sxy / sxx, b0 = my - b1 * mx;
        const r2 = (sxy * sxy) / (sxx * syy);
        const res = ux.map((v, i) => uy[i] - (b0 + b1 * v));
        const rss = res.reduce((a, e) => a + e * e, 0);
        const seB1 = Math.sqrt((rss / (n - 2)) / sxx);
        const tVal = b1 / seB1;
        let dwNum = 0;
        for (let i = 1; i < n; i++) dwNum += (res[i] - res[i - 1]) ** 2;
        const dw = dwNum / rss;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const yMax = Math.max(3, ...ux.map(Math.abs), ...uy.map(Math.abs)) * 1.15;
        const plot = S.makePlot(W, H, { l: 46, r: 20, t: 22, b: 36 }, [0, n - 1], [-yMax, yMax]);
        S.drawAxes(root, plot, { xLabel: "時点 t", yLabel: useDiff ? "1階差分 ΔX_t, ΔY_t" : "水準 X_t, Y_t" });
        S.el("path", { d: S.curvePath(plot, ux.map((v, i) => [i, v])), fill: "none", stroke: C.navy, "stroke-width": 1.8 }, root);
        S.el("path", { d: S.curvePath(plot, uy.map((v, i) => [i, v])), fill: "none", stroke: C.red, "stroke-width": 1.8 }, root);
        S.text(root, W - 20, 14, "青: 独立系列 X / 赤: 独立系列 Y", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["決定係数 R²", r2.toFixed(3)],
          ["傾きの t 値", `${tVal.toFixed(2)} (${Math.abs(tVal) > 2 ? "見かけ上 有意!" : "非有意"})`],
          ["ダービン・ワトソン比", dw.toFixed(2)],
        ]);
      };
      S.addSelect(controls, "回帰する系列", [["level", "水準のまま回帰 (Y_t ~ X_t)"], ["diff", "1階差分で回帰 (ΔY_t ~ ΔX_t)"]], "level", (v) => { useDiff = v === "diff"; draw(); });
      S.addButton(controls, "別の独立ウォークを生成", () => { seed += 37; draw(); });
      draw();
    }
  );

  // Ch 28-a: Relative Risk (RR) vs Odds Ratio (OR) divergence under non-rare disease
  S.mountFigure(
    "fig-ch28-a",
    "図 28.2 ベースライン発症率 p0 に応じた相対リスク（RR）とオッズ比（OR）の乖離",
    "非曝露群の発症率 p0 が小さい（希少疾患、例：5%未満）うちはオッズ比 OR と相対リスク RR はほぼ等しいが、発症率が高い疾患では OR が RR を大きく上回って乖離する。",
    ({ controls, stage, metrics }) => {
      let rr = 2.0, p0 = 0.25;
      const draw = () => {
        const p1 = Math.min(0.98, p0 * rr);
        const orVal = (p1 / (1 - p1)) / (p0 / (1 - p0));
        const maxP0 = Math.min(0.90, 0.96 / rr);
        const pts = [];
        for (let i = 1; i <= 100; i++) {
          const x = (i / 100) * maxP0;
          const y = (x * rr / (1 - x * rr)) / (x / (1 - x));
          if (y <= 15) pts.push([x, y]);
        }
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 0.50], [0, 12]);
        S.drawAxes(root, plot, { xLabel: "非曝露群の発症率 p0", yLabel: "オッズ比 OR" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(rr), x2: plot.p.l + plot.pw, y2: plot.sy(rr), stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.5 }, root);
        S.el("path", { d: S.curvePath(plot, pts.filter((p) => p[0] <= 0.50 && p[1] <= 12)), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);
        if (p0 <= 0.50 && orVal <= 12) {
          S.el("circle", { cx: plot.sx(p0), cy: plot.sy(orVal), r: 5.5, fill: C.red }, root);
        }
        S.text(root, W - 20, 14, `青曲線: OR / 灰破線: RR = ${rr.toFixed(1)}`, { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["非曝露群 p0 / 曝露群 p1", `${(p0 * 100).toFixed(0)}% / ${(p1 * 100).toFixed(0)}%`],
          ["相対リスク RR", (p1 / p0).toFixed(2)],
          ["オッズ比 OR", orVal.toFixed(2)],
        ]);
      };
      S.addSlider(controls, "相対リスク RR", 1.2, 3.0, 0.2, rr, (v) => v.toFixed(1), (v) => { rr = v; if (p0 * rr > 0.95) p0 = 0.20; draw(); });
      S.addSlider(controls, "非曝露群の発症率 p0", 0.02, 0.45, 0.01, p0, (v) => `${(v * 100).toFixed(0)}%`, (v) => { p0 = Math.min(v, 0.95 / rr); draw(); });
      draw();
    }
  );

  // Ch 28-b: Fisher's Exact Test hypergeometric distribution
  S.mountFigure(
    "fig-ch28-b",
    "図 28.3 フィッシャーの正確確率検定（周辺度数固定の超幾何分布と片側 p 値）",
    "総数 N=16（行計 8, 8・列計 8, 8）の 2×2 表で左上セルの観測値 a を変えると、a 以上に極端な表が生じる確率（赤棒）の合計がそのまま正確な片側 p 値になる。",
    ({ controls, stage, metrics }) => {
      let aObs = 6;
      const N = 16, R1 = 8, C1 = 8;
      const draw = () => {
        const pmf = [];
        for (let a = 0; a <= 8; a++) {
          pmf.push(Math.exp(S.logChoose(C1, a) + S.logChoose(N - C1, R1 - a) - S.logChoose(N, R1)));
        }
        const pOne = pmf.slice(aObs).reduce((s, v) => s + v, 0);
        const pObs = pmf[aObs];
        const pTwo = pmf.filter((v) => v <= pObs + 1e-12).reduce((s, v) => s + v, 0);

        const W = 640, H = 205;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-0.6, 8.6], [0, 0.44]);
        S.drawAxes(root, plot, { xLabel: "左上セルの度数 a (期待値 4)", yLabel: "超幾何確率 P(A = a)" });
        pmf.forEach((p, a) => {
          const cx = plot.sx(a), py = plot.sy(p);
          const isTail = a >= aObs;
          S.el("rect", { x: cx - 18, y: py, width: 36, height: plot.sy(0) - py, fill: isTail ? C.redFill : C.navyFill, stroke: isTail ? C.red : C.navy, "stroke-width": 1.4 }, root);
          S.text(root, cx, py - 5, p.toFixed(3), { "font-size": 9.5, fill: isTail ? C.red : C.navy });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["観測表 (a,b; c,d)", `(${aObs}, ${8 - aObs}; ${8 - aObs}, ${aObs})`],
          ["片側正確 p 値 (A ≥ a)", pOne.toFixed(4)],
          ["両側正確 p 値", pTwo.toFixed(4)],
        ]);
      };
      S.addSlider(controls, "観測セル a", 4, 8, 1, aObs, (v) => String(v), (v) => { aObs = v; draw(); });
      draw();
    }
  );

  // Ch 29-a: Missing data mechanisms (MCAR, MAR, MNAR) & complete-case bias
  S.mountFigure(
    "fig-ch29-a",
    "図 29.2 欠測メカニズム（MCAR・MAR・MNAR）と完全ケース平均のバイアス",
    "MCAR では欠測（白抜き丸）がランダムなので完全ケース平均は真の平均に一致する。MAR（X に依存）や MNAR（Y 自身に依存）では高い Y が欠測しやすく、完全ケース解析は真の平均を過小評価する。",
    ({ controls, stage, metrics }) => {
      let mech = "mcar";
      const rng = S.makeRng(2901);
      const pts = Array.from({ length: 36 }, () => {
        const x = 1 + rng() * 8;
        const y = 2 + 0.85 * x + S.randNorm(rng) * 1.1;
        return { x, y, u: rng() };
      });
      const trueMeanY = pts.reduce((a, p) => a + p.y, 0) / pts.length;

      const draw = () => {
        const obs = [], miss = [];
        pts.forEach((p) => {
          let isMiss = false;
          if (mech === "mcar") isMiss = p.u < 0.35;
          else if (mech === "mar") isMiss = p.x > 6.0 && p.u < 0.85;
          else isMiss = p.y > 7.2 && p.u < 0.90;
          (isMiss ? miss : obs).push(p);
        });
        const ccMean = obs.reduce((a, p) => a + p.y, 0) / obs.length;

        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.5, 9.5], [1, 12]);
        S.drawAxes(root, plot, { xLabel: "完全に観測された補助変数 X", yLabel: "欠測が生じる変数 Y" });
        S.el("line", { x1: plot.p.l, y1: plot.sy(trueMeanY), x2: plot.p.l + plot.pw, y2: plot.sy(trueMeanY), stroke: C.green, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("line", { x1: plot.p.l, y1: plot.sy(ccMean), x2: plot.p.l + plot.pw, y2: plot.sy(ccMean), stroke: C.red, "stroke-width": 1.8 }, root);
        obs.forEach((p) => S.el("circle", { cx: plot.sx(p.x), cy: plot.sy(p.y), r: 4.2, fill: C.navy, opacity: 0.85 }, root));
        miss.forEach((p) => S.el("circle", { cx: plot.sx(p.x), cy: plot.sy(p.y), r: 4.5, fill: "#fff", stroke: C.red, "stroke-width": 1.6 }, root));
        S.text(root, W - 20, 14, "青丸: 観測 / 白抜き赤丸: 欠測 / 緑破線: 真の平均 / 赤実線: 完全ケース平均", { "text-anchor": "end", "font-size": 10 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["真の全体平均", trueMeanY.toFixed(2)],
          ["完全ケース平均", ccMean.toFixed(2)],
          ["バイアス (完全ケース - 真)", (ccMean - trueMeanY).toFixed(2)],
          ["欠測率", `${((miss.length / pts.length) * 100).toFixed(0)}%`],
        ]);
      };
      S.addSelect(controls, "欠測メカニズム", [["mcar", "MCAR（完全無作為欠測）"], ["mar", "MAR（X > 6 で欠測しやすい）"], ["mnar", "MNAR（Y > 7.2 自身で欠測）"]], mech, (v) => { mech = v; draw(); });
      draw();
    }
  );

  // Ch 29-b: EM algorithm step-by-step on 1D 2-component Gaussian mixture
  S.mountFigure(
    "fig-ch29-b",
    "図 29.3 EM アルゴリズムの反復ステップ（2成分正規混合モデル）",
    "「1反復（E→M）進める」を押すたびに、各観測点の所属確率（Eステップ）を計算し、2つの正規分布の平均 μ1, μ2（Mステップ）を更新する。対数尤度が毎回単調に増加して収束する。",
    ({ controls, stage, metrics }) => {
      const data = [-2.6, -2.1, -1.9, -1.4, -1.1, -0.7, 1.3, 1.7, 2.0, 2.3, 2.6, 3.1];
      let mu1 = -0.3, mu2 = 0.5, iter = 0;
      const sd = 0.9, pi = 0.5;

      const logLik = (m1, m2) => data.reduce((s, x) => s + Math.log(pi * S.normPdf(x, m1, sd) + (1 - pi) * S.normPdf(x, m2, sd)), 0);

      const stepEM = () => {
        const resp = data.map((x) => {
          const p1 = pi * S.normPdf(x, mu1, sd);
          const p2 = (1 - pi) * S.normPdf(x, mu2, sd);
          return p1 / (p1 + p2);
        });
        const w1 = resp.reduce((a, b) => a + b, 0);
        const w2 = data.length - w1;
        mu1 = data.reduce((s, x, i) => s + resp[i] * x, 0) / w1;
        mu2 = data.reduce((s, x, i) => s + (1 - resp[i]) * x, 0) / w2;
        iter++;
        draw();
      };

      const draw = () => {
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [-4.5, 5.0], [0, 0.42]);
        S.drawAxes(root, plot, { xLabel: "観測値 x", yLabel: "混合密度" });
        const p1 = [], p2 = [], pm = [];
        for (let i = 0; i <= 150; i++) {
          const x = -4.5 + (i / 150) * 9.5;
          const d1 = pi * S.normPdf(x, mu1, sd), d2 = (1 - pi) * S.normPdf(x, mu2, sd);
          p1.push([x, d1]); p2.push([x, d2]); pm.push([x, d1 + d2]);
        }
        S.el("path", { d: S.curvePath(plot, p1), fill: "none", stroke: C.navy, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, p2), fill: "none", stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, pm), fill: "none", stroke: C.ink, "stroke-width": 2.2 }, root);
        data.forEach((x) => {
          const r1 = (pi * S.normPdf(x, mu1, sd)) / (pi * S.normPdf(x, mu1, sd) + (1 - pi) * S.normPdf(x, mu2, sd));
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(0.015), r: 4.5, fill: r1 >= 0.5 ? C.navy : C.red }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["反復回数", String(iter)],
          ["推定平均 (μ1, μ2)", `(${mu1.toFixed(3)}, ${mu2.toFixed(3)})`],
          ["対数尤度 ℓ(θ)", logLik(mu1, mu2).toFixed(3)],
        ]);
      };
      S.addButton(controls, "1反復（E→M）進める", stepEM);
      S.addButton(controls, "初期値へ戻す", () => { mu1 = -0.3; mu2 = 0.5; iter = 0; draw(); });
      draw();
    }
  );

  // Ch 30-a: Bias^2 + Variance + Irreducible Noise = U-shaped test error
  S.mountFigure(
    "fig-ch30-a",
    "図 30.2 モデルの複雑さに対するバイアス²・分散・テスト誤差の U 字分解",
    "モデルを複雑にするとバイアス²（黄）は減るが分散（青）が急増するため、両者と不可避誤差 σ² の和であるテスト誤差（赤実線）は中間の複雑さで最小となる。",
    ({ controls, stage, metrics }) => {
      let comp = 4.5;
      const sigma2 = 0.4;
      const bias2Fn = (c) => 3.2 * Math.exp(-0.55 * c);
      const varFn = (c) => 0.08 * Math.exp(0.36 * c);
      const draw = () => {
        const b2 = bias2Fn(comp), vr = varFn(comp), tot = b2 + vr + sigma2;
        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0.5, 9.5], [0, 4.5]);
        S.drawAxes(root, plot, { xLabel: "モデルの複雑さ（パラメータ数）", yLabel: "期待二乗誤差" });
        const pb = [], pv = [], pt = [];
        for (let i = 0; i <= 120; i++) {
          const c = 0.5 + (i / 120) * 9.0;
          const b = bias2Fn(c), v = varFn(c);
          pb.push([c, b]); pv.push([c, v]); pt.push([c, Math.min(4.5, b + v + sigma2)]);
        }
        S.el("line", { x1: plot.p.l, y1: plot.sy(sigma2), x2: plot.p.l + plot.pw, y2: plot.sy(sigma2), stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        S.el("path", { d: S.curvePath(plot, pb), fill: "none", stroke: C.amber, "stroke-dasharray": "5 3", "stroke-width": 1.8 }, root);
        S.el("path", { d: S.curvePath(plot, pv), fill: "none", stroke: C.navy, "stroke-dasharray": "5 3", "stroke-width": 1.8 }, root);
        S.el("path", { d: S.curvePath(plot, pt), fill: "none", stroke: C.red, "stroke-width": 2.4 }, root);
        S.el("circle", { cx: plot.sx(comp), cy: plot.sy(Math.min(4.5, tot)), r: 5.5, fill: C.red }, root);
        S.text(root, W - 20, 14, "赤: テスト誤差 / 黄: バイアス² / 青: 分散 / 灰: 不可避誤差 σ²", { "text-anchor": "end", "font-size": 10 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["バイアス²", b2.toFixed(3)],
          ["分散", vr.toFixed(3)],
          ["不可避誤差 σ²", sigma2.toFixed(2)],
          ["総テスト誤差", tot.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "モデルの複雑さ", 1.0, 9.0, 0.5, comp, (v) => v.toFixed(1), (v) => { comp = v; draw(); });
      draw();
    }
  );

  // Ch 30-b: K-Fold Cross-Validation fold partition diagram
  S.mountFigure(
    "fig-ch30-b",
    "図 30.3 K-分割交差検証のフォールド分割構造（訓練データと検証データの配分）",
    "分割数 K を変えると、各反復で検証に回すブロック（赤）と学習に使うブロック（青）の比率が変わる。K が大きいほど学習サイズが増えてバイアスは減るが、反復間の相関と計算負荷が増す。",
    ({ controls, stage, metrics }) => {
      let K = 5;
      const draw = () => {
        const W = 640, H = 200;
        const root = S.svg(W, H);
        const rows = Math.min(K, 10);
        const x0 = 96, y0 = 24, bw = 510, rh = Math.min(26, 150 / rows);
        for (let r = 0; r < rows; r++) {
          const y = y0 + r * (rh + 4);
          S.text(root, 86, y + rh * 0.68, `反復 ${r + 1}`, { "text-anchor": "end", "font-size": 10.5, fill: C.ink });
          const cw = bw / K;
          for (let c = 0; c < K; c++) {
            const isVal = c === r;
            S.el("rect", { x: x0 + c * cw, y, width: cw - 2, height: rh, rx: 2, fill: isVal ? C.red : C.navy, opacity: isVal ? 0.85 : 0.28 }, root);
          }
        }
        S.text(root, x0 + bw, y0 - 8, "青: 訓練フォールド / 赤: 検証フォールド", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["分割数 K", String(K)],
          ["1回あたりの訓練データ比率", `${(((K - 1) / K) * 100).toFixed(1)}%`],
          ["学習の実行回数", `${K} 回`],
        ]);
      };
      S.addSelect(controls, "分割数 K", [["2", "2-分割 CV"], ["5", "5-分割 CV（標準）"], ["10", "10-分割 CV（標準）"]], "5", (v) => { K = Number(v); draw(); });
      draw();
    }
  );

  // Ch 31-a: Normal-Normal conjugate updating (precision-weighted average)
  S.mountFigure(
    "fig-ch31-a",
    "図 31.2 正規・正規モデルにおける精度加重平均と事後分散の縮小",
    "事前分布 N(50, τ0²)（灰破線）に、標本平均 x̄ = 60（既知母標準偏差 σ = 10、標本サイズ n）のデータを統合すると、事後平均は事前とデータの精度（分散の逆数）で加重平均される。",
    ({ controls, stage, metrics }) => {
      let tau0 = 5.0, n = 10;
      const mu0 = 50, xbar = 60, sigma = 10;
      const draw = () => {
        const w0 = 1 / (tau0 * tau0), wD = n / (sigma * sigma);
        const tau1 = Math.sqrt(1 / (w0 + wD));
        const mu1 = (w0 * mu0 + wD * xbar) / (w0 + wD);
        const sdData = sigma / Math.sqrt(n);

        const W = 640, H = 220;
        const root = S.svg(W, H);
        const yMax = Math.max(S.normPdf(mu1, mu1, tau1), S.normPdf(mu0, mu0, tau0)) * 1.15;
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [34, 76], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: "母平均 θ", yLabel: "密度" });
        const pPr = [], pLk = [], pPo = [];
        for (let i = 0; i <= 160; i++) {
          const x = 34 + (i / 160) * 42;
          pPr.push([x, S.normPdf(x, mu0, tau0)]);
          pLk.push([x, S.normPdf(x, xbar, sdData)]);
          pPo.push([x, S.normPdf(x, mu1, tau1)]);
        }
        S.el("path", { d: S.areaPath(plot, pPo, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pPr), fill: "none", stroke: C.gray, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, pLk), fill: "none", stroke: C.green, "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, pPo), fill: "none", stroke: C.navy, "stroke-width": 2.4 }, root);
        S.text(root, W - 20, 14, "灰破線: 事前(50) / 緑線: 標本平均(60) / 青実線: 事後", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["事前精度 / データ精度", `${w0.toFixed(3)} / ${wD.toFixed(3)}`],
          ["事後平均 μ1", mu1.toFixed(2)],
          ["事後標準偏差 τ1", tau1.toFixed(2)],
          ["データの重み wD/(w0+wD)", `${((wD / (w0 + wD)) * 100).toFixed(1)}%`],
        ]);
      };
      S.addSlider(controls, "事前標準偏差 τ0", 1.5, 15.0, 0.5, tau0, (v) => v.toFixed(1), (v) => { tau0 = v; draw(); });
      S.addSlider(controls, "標本サイズ n", 1, 50, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      draw();
    }
  );

  // Ch 31-b: Equal-tailed vs HPD credible interval on skewed Gamma posterior
  S.mountFigure(
    "fig-ch31-b",
    "図 31.3 非対称な事後分布における等裾95%信用区間と HPD 95%区間の比較",
    "右に歪んだ事後分布 Ga(α, 1) では、左右から 2.5% ずつ切る等裾区間（赤線）よりも、密度の高い領域を切り出す HPD 区間（青塗り）のほうが常に区間幅が短くなる。",
    ({ controls, stage, metrics }) => {
      let alpha = 2.5;
      const draw = () => {
        const xMax = Math.max(11, alpha + 4.5 * Math.sqrt(alpha));
        const cdf = (x) => S.integrate((u) => S.gammaPdf(u, alpha, 1), 1e-6, x, 140);
        const eqLo = S.findQuantile(cdf, 0.025, 0.005, xMax, 30);
        const eqHi = S.findQuantile(cdf, 0.975, 0.01, xMax, 30);
        // Find shortest 95% interval (HPD) by scanning left tail probability pL in [0, 0.05]
        let hpdLo = eqLo, hpdHi = eqHi, bestW = eqHi - eqLo;
        for (let i = 0; i <= 25; i++) {
          const pL = (i / 25) * 0.05;
          const lo = pL === 0 ? 0 : S.findQuantile(cdf, pL, 0.001, xMax, 24);
          const hi = S.findQuantile(cdf, pL + 0.95, 0.01, xMax, 24);
          if (hi - lo < bestW) { bestW = hi - lo; hpdLo = lo; hpdHi = hi; }
        }

        const pts = [];
        let yMax = 0.1;
        for (let i = 1; i <= 160; i++) {
          const x = (i / 160) * xMax;
          const y = S.gammaPdf(x, alpha, 1);
          yMax = Math.max(yMax, y);
          pts.push([x, y]);
        }
        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, xMax], [0, yMax * 1.15]);
        S.drawAxes(root, plot, { xLabel: "母数 θ", yLabel: "事後密度" });
        S.el("path", { d: S.areaPath(plot, pts.filter((p) => p[0] >= hpdLo && p[0] <= hpdHi), 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        // Equal-tailed endpoints (red dashed)
        S.el("line", { x1: plot.sx(eqLo), y1: plot.p.t, x2: plot.sx(eqLo), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.el("line", { x1: plot.sx(eqHi), y1: plot.p.t, x2: plot.sx(eqHi), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-dasharray": "4 3", "stroke-width": 1.6 }, root);
        S.text(root, W - 20, 14, "青塗り: HPD 95%区間 / 赤破線: 等裾 95%区間", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["等裾 95%CI (幅)", `[${eqLo.toFixed(2)}, ${eqHi.toFixed(2)}] (${(eqHi - eqLo).toFixed(2)})`],
          ["HPD 95%CI (幅)", `[${hpdLo.toFixed(2)}, ${hpdHi.toFixed(2)}] (${(hpdHi - hpdLo).toFixed(2)})`],
          ["MAP / 事後平均", `${Math.max(0, alpha - 1).toFixed(2)} / ${alpha.toFixed(2)}`],
        ]);
      };
      S.addSlider(controls, "形状 α (小さいほど非対称)", 1.5, 10.0, 0.5, alpha, (v) => v.toFixed(1), (v) => { alpha = v; draw(); });
      draw();
    }
  );

  // Ch 32-a: Rejection Sampling envelope M*g(x) & acceptance rate 1/M
  S.mountFigure(
    "fig-ch32-a",
    "図 32.2 棄却サンプリングの包絡線 M·g(x) と受理・棄却の幾何学",
    "目標分布 Beta(2, 5)（青曲線）を一様提案分布の M 倍（赤破線）で覆い、一様乱数点を落とす。曲線の下に入った点（青丸）だけを採用すれば厳密な目標分布の標本が得られ、理論受理率は 1/M に一致する。",
    ({ controls, stage, metrics }) => {
      let M = 2.8, seed = 3202;
      const minM = 2.46; // max of Beta(2,5) density at x=1/5 is 30*(1/5)*(4/5)^4 = 2.4576
      const draw = () => {
        const rng = S.makeRng(seed);
        const N = 160;
        const acc = [], rej = [];
        for (let i = 0; i < N; i++) {
          const x = rng(), y = rng() * M;
          if (y <= S.betaPdf(x, 2, 5)) acc.push([x, y]);
          else rej.push([x, y]);
        }
        const pts = [];
        for (let i = 0; i <= 140; i++) { const x = i / 140; pts.push([x, S.betaPdf(x, 2, 5)]); }
        const W = 640, H = 225;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 1], [0, 6.2]);
        S.drawAxes(root, plot, { xLabel: "x", yLabel: "密度 / M·g(x)" });
        S.el("line", { x1: plot.sx(0), y1: plot.sy(M), x2: plot.sx(1), y2: plot.sy(M), stroke: C.red, "stroke-dasharray": "5 3", "stroke-width": 1.8 }, root);
        S.el("path", { d: S.areaPath(plot, pts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, pts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        rej.forEach(([x, y]) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 2.6, fill: C.red, opacity: 0.45 }, root));
        acc.forEach(([x, y]) => S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.1, fill: C.navy, opacity: 0.88 }, root));

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["包絡定数 M (下限 2.46)", M.toFixed(2)],
          ["理論受理率 1/M", `${((1 / M) * 100).toFixed(1)}%`],
          ["標本受理率 (160回)", `${((acc.length / N) * 100).toFixed(1)}% (${acc.length}点)`],
        ]);
      };
      S.addSlider(controls, "包絡定数 M", 2.5, 6.0, 0.1, M, (v) => v.toFixed(1), (v) => { M = v; draw(); });
      S.addButton(controls, "乱数を再生成", () => { seed += 19; draw(); });
      draw();
    }
  );

  // Ch 32-b: Bootstrap resampling distribution & percentile CI
  S.mountFigure(
    "fig-ch32-b",
    "図 32.3 ノンパラメトリック・ブートストラップによる標本分布と95%信頼区間",
    "手元の12個の観測値から重複を許して復元抽出を 500 回繰り返すと、母集団の分布形を仮定せずに標本平均や標本中央値の標準誤差とパーセンタイル 95% 信頼区間を推定できる。",
    ({ controls, stage, metrics }) => {
      const sample = [12, 14, 15, 16, 18, 19, 21, 22, 25, 28, 34, 48];
      let statType = "mean", seed = 3205;
      const calcStat = (arr) => {
        if (statType === "mean") return arr.reduce((a, b) => a + b, 0) / arr.length;
        const s = arr.slice().sort((a, b) => a - b);
        const m = s.length / 2;
        return 0.5 * (s[m - 1] + s[m]);
      };
      const draw = () => {
        const rng = S.makeRng(seed);
        const B = 500, n = sample.length;
        const boots = [];
        for (let b = 0; b < B; b++) {
          const res = [];
          for (let i = 0; i < n; i++) res.push(sample[Math.floor(rng() * n)]);
          boots.push(calcStat(res));
        }
        boots.sort((a, b) => a - b);
        const orig = calcStat(sample);
        const bMean = boots.reduce((a, v) => a + v, 0) / B;
        const bSe = Math.sqrt(boots.reduce((a, v) => a + (v - bMean) ** 2, 0) / (B - 1));
        const ciLo = boots[Math.floor(0.025 * B)], ciHi = boots[Math.floor(0.975 * B)];

        const xMin = Math.min(12, boots[0] - 1), xMax = Math.max(32, boots[B - 1] + 1);
        const bins = 22, bw = (xMax - xMin) / bins;
        const cnt = new Array(bins).fill(0);
        boots.forEach((v) => { const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - xMin) / bw))); cnt[idx]++; });
        const yMax = Math.max(...cnt) * 1.18;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [xMin, xMax], [0, yMax]);
        S.drawAxes(root, plot, { xLabel: statType === "mean" ? "ブートストラップ平均" : "ブートストラップ中央値", yLabel: "度数 (B=500)" });
        cnt.forEach((c, b) => {
          const x0 = xMin + b * bw, py = plot.sy(c);
          const inCi = x0 + bw / 2 >= ciLo && x0 + bw / 2 <= ciHi;
          S.el("rect", { x: plot.sx(x0), y: py, width: Math.max(1, plot.sx(x0 + bw) - plot.sx(x0) - 1), height: plot.sy(0) - py, fill: inCi ? C.navyFill : C.redFill, stroke: inCi ? C.navy : C.red, "stroke-width": 1 }, root);
        });
        S.el("line", { x1: plot.sx(orig), y1: plot.p.t, x2: plot.sx(orig), y2: plot.p.t + plot.ph, stroke: C.green, "stroke-width": 2 }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["元標本の値", orig.toFixed(2)],
          ["ブートストラップ SE", bSe.toFixed(2)],
          ["95%パーセンタイル区間", `[${ciLo.toFixed(2)}, ${ciHi.toFixed(2)}]`],
        ]);
      };
      S.addSelect(controls, "推定する統計量", [["mean", "標本平均"], ["median", "標本中央値"]], statType, (v) => { statType = v; draw(); });
      S.addButton(controls, "500回再抽出", () => { seed += 23; draw(); });
      draw();
    }
  );

  // Ch 33-a: Selection bias decomposition (Naive = ATT + Selection Bias)
  S.mountFigure(
    "fig-ch33-a",
    "図 33.2 単純比較の分解（E[Y|Z=1] - E[Y|Z=0] = ATT + 選択バイアス）",
    "処置群がもともと対照群より高い（あるいは低い）潜在結果 Y(0) を持つとき、単純比較には真の処置効果 ATT に加えて選択バイアスが混入する。RCT（ランダム割り付け）では選択バイアスが 0 になる。",
    ({ controls, stage, metrics }) => {
      let att = 10, bias = -14;
      const y0_ctrl = 65;
      const draw = () => {
        const y0_trt = y0_ctrl + bias;
        const y1_trt = y0_trt + att;
        const naive = y1_trt - y0_ctrl;

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 3.6], [0, 100]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "平均スコア", yTicks: 5 });
        const bars = [
          { x: 0.7, v: y0_ctrl, col: C.gray, lb: "対照群 観測 E[Y(0)|Z=0]" },
          { x: 1.8, v: y0_trt, col: C.amber, lb: "処置群 反事実 E[Y(0)|Z=1]" },
          { x: 2.9, v: y1_trt, col: C.navy, lb: "処置群 観測 E[Y(1)|Z=1]" },
        ];
        bars.forEach((b) => {
          const cx = plot.sx(b.x), py = plot.sy(Math.max(0, Math.min(100, b.v)));
          S.el("rect", { x: cx - 34, y: py, width: 68, height: plot.sy(0) - py, fill: b.col, opacity: 0.82 }, root);
          S.text(root, cx, py - 6, b.v.toFixed(0), { "font-weight": 600, fill: b.col });
          S.text(root, cx, plot.p.t + plot.ph + 16, b.lb, { "font-size": 10 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["真の処置効果 ATT", `${att >= 0 ? "+" : ""}${att}`],
          ["選択バイアス", `${bias >= 0 ? "+" : ""}${bias}`],
          ["観測される単純比較差", `${naive >= 0 ? "+" : ""}${naive}`],
        ]);
      };
      S.addSlider(controls, "真の処置効果 ATT", 0, 25, 1, att, (v) => `+${v}`, (v) => { att = v; draw(); });
      S.addSlider(controls, "選択バイアス (0がRCT)", -25, 25, 1, bias, (v) => `${v >= 0 ? "+" : ""}${v}`, (v) => { bias = v; draw(); });
      S.addButton(controls, "RCT (バイアス=0)", () => { bias = 0; draw(); });
      draw();
    }
  );

  // Ch 33-b: Difference-in-Differences (DID) & Parallel Trends violation
  S.mountFigure(
    "fig-ch33-b",
    "図 33.3 差分の差分法（DID）と平行トレンド仮定の逸脱によるバイアス",
    "処置がなかった場合の処置群の反事実推移（灰破線）が対照群（緑線）と平行であれば、DID 推定量は真の処置効果 +8 に一致する。トレンド差 δ ≠ 0 が混入するとそのまま DID のバイアスになる。",
    ({ controls, stage, metrics }) => {
      let trendGap = 0.0;
      const trueAtt = 8.0;
      const draw = () => {
        const ctrlPre = 40, ctrlPost = 46; // common time trend = +6
        const trtPre = 52;
        const cfParallel = trtPre + (ctrlPost - ctrlPre); // 58
        const cfActual = cfParallel + trendGap; // 58 + trendGap
        const trtPost = cfActual + trueAtt;
        const didEst = (trtPost - trtPre) - (ctrlPost - ctrlPre);

        const W = 640, H = 220;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 24, t: 22, b: 36 }, [0.5, 2.5], [30, 82]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "結果 Y", yTicks: 5 });
        S.text(root, plot.sx(1), plot.p.t + plot.ph + 16, "処置前 (t=0)", { "font-size": 11 });
        S.text(root, plot.sx(2), plot.p.t + plot.ph + 16, "処置後 (t=1)", { "font-size": 11 });

        // Control group (green)
        S.el("line", { x1: plot.sx(1), y1: plot.sy(ctrlPre), x2: plot.sx(2), y2: plot.sy(ctrlPost), stroke: C.green, "stroke-width": 2.4 }, root);
        // Parallel counterfactual (dashed gray)
        S.el("line", { x1: plot.sx(1), y1: plot.sy(trtPre), x2: plot.sx(2), y2: plot.sy(cfParallel), stroke: C.gray, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        // Observed treatment group (navy)
        S.el("line", { x1: plot.sx(1), y1: plot.sy(trtPre), x2: plot.sx(2), y2: plot.sy(trtPost), stroke: C.navy, "stroke-width": 2.5 }, root);
        // DID vertical bracket at t=1
        S.el("line", { x1: plot.sx(2) + 8, y1: plot.sy(cfParallel), x2: plot.sx(2) + 8, y2: plot.sy(trtPost), stroke: C.red, "stroke-width": 3 }, root);
        [ [1, ctrlPre, C.green], [2, ctrlPost, C.green], [1, trtPre, C.navy], [2, trtPost, C.navy] ].forEach(([x, y, col]) => {
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 5, fill: col }, root);
        });
        S.text(root, W - 20, 14, "青: 処置群 / 緑: 対照群 / 灰破線: 平行反事実", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["真の処置効果 ATT", `+${trueAtt.toFixed(1)}`],
          ["平行トレンド逸脱 δ", `${trendGap >= 0 ? "+" : ""}${trendGap.toFixed(1)}`],
          ["DID 推定量", `${didEst >= 0 ? "+" : ""}${didEst.toFixed(1)}`],
        ]);
      };
      S.addSlider(controls, "平行トレンドからの逸脱 δ", -8.0, 8.0, 1.0, trendGap, (v) => `${v >= 0 ? "+" : ""}${v.toFixed(0)}`, (v) => { trendGap = v; draw(); });
      draw();
    }
  );
})();
