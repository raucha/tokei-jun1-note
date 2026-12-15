// Interactive figures for Chapters 23 to 33 and the Overview Dependency Map
(function () {
  const S = window.StatBook;
  if (!S) return;
  const C = S.COLORS;

  // Ch 23: LDA vs QDA decision boundary in 2D
  S.mountFigure(
    "fig-ch23",
    "図 23.1 線形判別分析（LDA）と二次判別分析（QDA）の判別境界",
    "2群の共分散が等しいとき（分散比 s2/s1 = 1.0）は QDA の境界も直線になり LDA と一致する。群2のばらつきを変えると QDA の境界は二次曲線へ曲がり、事前確率 π1 を変えると境界が移動する。",
    ({ controls, stage, metrics }) => {
      let ratio = 2.0, pi1 = 0.50;
      const draw = () => {
        const mu1 = [-1.4, -0.4], mu2 = [1.5, 0.5];
        const s1 = 1.0, s2 = ratio;
        const v1 = s1 * s1, v2 = s2 * s2;
        const vp = 0.5 * (v1 + v2); // pooled variance
        const qdaScore = (x, y) => {
          const ll1 = -Math.log(v1) - ((x - mu1[0]) ** 2 + (y - mu1[1]) ** 2) / (2 * v1) + Math.log(pi1);
          const ll2 = -Math.log(v2) - ((x - mu2[0]) ** 2 + (y - mu2[1]) ** 2) / (2 * v2) + Math.log(1 - pi1);
          return ll1 - ll2;
        };
        const ldaScore = (x, y) => {
          const ll1 = -((x - mu1[0]) ** 2 + (y - mu1[1]) ** 2) / (2 * vp) + Math.log(pi1);
          const ll2 = -((x - mu2[0]) ** 2 + (y - mu2[1]) ** 2) / (2 * vp) + Math.log(1 - pi1);
          return ll1 - ll2;
        };

        const W = 468, H = 376;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 20, b: 36 }, [-5, 5], [-4, 4]);
        S.drawAxes(root, plot, { xLabel: "x1", yLabel: "x2", xTicks: 5, yTicks: 4 });

        // Shade QDA decision regions on a crisp grid
        const gx = 56, gy = 38;
        const cw = plot.pw / gx, ch = plot.ph / gy;
        for (let i = 0; i < gx; i++) {
          for (let j = 0; j < gy; j++) {
            const x = -5 + ((i + 0.5) / gx) * 10;
            const y = 4 - ((j + 0.5) / gy) * 8;
            const cls1 = qdaScore(x, y) >= 0;
            S.el("rect", {
              x: plot.p.l + i * cw,
              y: plot.p.t + j * ch,
              width: cw + 0.4,
              height: ch + 0.4,
              fill: cls1 ? C.navy : C.amber,
              opacity: 0.11,
            }, root);
          }
        }

        // Draw 1.5-sigma ellipses for group 1 and group 2
        const drawCircle = (mu, sd, col) => {
          const rx = plot.sx(mu[0] + 1.5 * sd) - plot.sx(mu[0]);
          const ry = plot.sy(mu[1]) - plot.sy(mu[1] + 1.5 * sd);
          S.el("ellipse", { cx: plot.sx(mu[0]), cy: plot.sy(mu[1]), rx, ry, fill: "none", stroke: col, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, root);
          S.el("circle", { cx: plot.sx(mu[0]), cy: plot.sy(mu[1]), r: 4.5, fill: col }, root);
        };
        drawCircle(mu1, s1, C.navy);
        drawCircle(mu2, s2, C.amber);

        // Draw LDA straight boundary: (mu1-mu2)^T x / vp + ... = 0
        const dx = mu1[0] - mu2[0], dy = mu1[1] - mu2[1];
        const rhs = (mu1[0] ** 2 + mu1[1] ** 2 - mu2[0] ** 2 - mu2[1] ** 2) / (2 * vp) - Math.log(pi1 / (1 - pi1));
        const ldaPts = [];
        for (let y = -4; y <= 4; y += 0.2) {
          const x = (rhs * vp - dy * y) / dx;
          if (x >= -5 && x <= 5) ldaPts.push([x, y]);
        }
        if (ldaPts.length > 1) {
          S.el("path", { d: S.curvePath(plot, ldaPts), fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 3" }, root);
        }

        S.text(root, W - 20, 14, "塗分け: QDA領域 / 赤破線: LDA直線境界", { "text-anchor": "end", "font-size": 10.5 });
        const d2 = ((mu1[0] - mu2[0]) ** 2 + (mu1[1] - mu2[1]) ** 2) / vp;

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["分散比 s2/s1", ratio.toFixed(1)],
          ["事前確率 π1", pi1.toFixed(2)],
          ["マハラノビス平方距離 D²", d2.toFixed(2)],
          ["境界の形状", Math.abs(ratio - 1) < 0.05 ? "線形（LDAと一致）" : "二次曲線（QDA）"],
        ]);
      };
      S.addSlider(controls, "群2の標準偏差比 s2/s1", 0.5, 2.5, 0.1, ratio, (v) => v.toFixed(1), (v) => { ratio = v; draw(); });
      S.addSlider(controls, "群1の事前確率 π1", 0.15, 0.85, 0.05, pi1, (v) => v.toFixed(2), (v) => { pi1 = v; draw(); });
      draw();
    }
  );

  // Ch 24: k-means clustering step-by-step animation
  S.mountFigure(
    "fig-ch24",
    "図 24.1 k-means 法の反復ステップと群内平方和（WSS）の単調減少",
    "「1ステップ進める」を押すたびに、各点を最も近い重心へ割り当て直し、重心を各クラスタの平均へ更新する。目的関数（群内平方和）が単調に減少して収束する流れを追える。",
    ({ controls, stage, metrics }) => {
      const rng = S.makeRng(2401);
      const trueCenters = [[2.2, 2.4], [7.5, 2.5], [5.0, 7.2]];
      const data = [];
      trueCenters.forEach(([cx, cy]) => {
        for (let i = 0; i < 16; i++) {
          data.push([
            Math.max(0.4, Math.min(9.6, cx + S.randNorm(rng) * 0.95)),
            Math.max(0.4, Math.min(9.6, cy + S.randNorm(rng) * 0.95)),
          ]);
        }
      });
      let k = 3, step = 0, initSeed = 7;
      let centroids = [], assign = [];

      const reset = () => {
        const r = S.makeRng(initSeed + k * 31);
        centroids = [];
        for (let c = 0; c < k; c++) {
          centroids.push([1.5 + r() * 7.0, 1.5 + r() * 7.0]);
        }
        assign = data.map(() => 0);
        step = 0;
        assignPoints();
        draw();
      };

      const assignPoints = () => {
        assign = data.map(([x, y]) => {
          let best = 0, bestD = Infinity;
          centroids.forEach(([cx, cy], idx) => {
            const d = (x - cx) ** 2 + (y - cy) ** 2;
            if (d < bestD) { bestD = d; best = idx; }
          });
          return best;
        });
      };

      const iterate = () => {
        for (let c = 0; c < k; c++) {
          const members = data.filter((_, i) => assign[i] === c);
          if (members.length) {
            centroids[c] = [
              members.reduce((a, p) => a + p[0], 0) / members.length,
              members.reduce((a, p) => a + p[1], 0) / members.length,
            ];
          }
        }
        assignPoints();
        step++;
        draw();
      };

      const draw = () => {
        const cols = [C.navy, C.red, C.green, C.amber];
        const wss = data.reduce((acc, [x, y], i) => {
          const c = centroids[assign[i]];
          return acc + (x - c[0]) ** 2 + (y - c[1]) ** 2;
        }, 0);

        const W = 406, H = 394;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 46, r: 20, t: 18, b: 36 }, [0, 10], [0, 10]);
        S.drawAxes(root, plot, { xLabel: "x1", yLabel: "x2", xTicks: 5, yTicks: 5 });

        data.forEach(([x, y], i) => {
          const c = assign[i];
          const cent = centroids[c];
          S.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(cent[0]), y2: plot.sy(cent[1]), stroke: cols[c], opacity: 0.22, "stroke-width": 1 }, root);
          S.el("circle", { cx: plot.sx(x), cy: plot.sy(y), r: 3.8, fill: cols[c], opacity: 0.85 }, root);
        });
        centroids.forEach(([cx, cy], c) => {
          S.el("rect", { x: plot.sx(cx) - 6, y: plot.sy(cy) - 6, width: 12, height: 12, fill: cols[c], stroke: "#fff", "stroke-width": 2 }, root);
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["クラスタ数 k", String(k)],
          ["反復ステップ", String(step)],
          ["群内平方和 (WSS)", wss.toFixed(2)],
        ]);
      };

      S.addSelect(controls, "クラスタ数 k", [["2", "k = 2"], ["3", "k = 3"], ["4", "k = 4"]], "3", (v) => { k = Number(v); reset(); });
      S.addButton(controls, "1ステップ進める", iterate);
      S.addButton(controls, "初期値を変えてリセット", () => { initSeed += 11; reset(); });
      reset();
    }
  );

  // Ch 25: Factor rotation angle slider & Varimax criterion
  S.mountFigure(
    "fig-ch25",
    "図 25.1 因子負荷量の直交回転とバリマックス基準値",
    "直交回転角 θ を回しても各変数の共通性（原点からの距離の2乗）は一切変わらない。負荷量が座標軸付近に揃う角度で単純構造が得られ、バリマックス基準値が最大化する。",
    ({ controls, stage, metrics }) => {
      // Initial unrotated loadings (4 subjects rotated by 35 deg)
      const base = [
        { name: "数学", x: 0.80, y: 0.10 },
        { name: "物理", x: 0.72, y: 0.18 },
        { name: "国語", x: 0.10, y: 0.82 },
        { name: "英語", x: 0.18, y: 0.70 },
      ];
      const initRot = (-35 * Math.PI) / 180;
      const unrot = base.map((d) => ({
        name: d.name,
        x: d.x * Math.cos(initRot) - d.y * Math.sin(initRot),
        y: d.x * Math.sin(initRot) + d.y * Math.cos(initRot),
      }));
      let deg = 0, sl;

      const varimax = (arr) => {
        const p = arr.length;
        const colVar = (vals) => {
          const sq = vals.map((v) => v * v);
          const m = sq.reduce((a, b) => a + b, 0) / p;
          return sq.reduce((a, b) => a + (b - m) ** 2, 0) / p;
        };
        return colVar(arr.map((d) => d.x)) + colVar(arr.map((d) => d.y));
      };

      const draw = () => {
        const rad = (deg * Math.PI) / 180;
        const rot = unrot.map((d) => ({
          name: d.name,
          x: d.x * Math.cos(rad) - d.y * Math.sin(rad),
          y: d.x * Math.sin(rad) + d.y * Math.cos(rad),
        }));
        const vm = varimax(rot);

        const W = 410, H = 394;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 50, r: 20, t: 18, b: 36 }, [-1.1, 1.1], [-1.1, 1.1]);
        S.drawAxes(root, plot, { xLabel: "第1因子負荷量 λ1", yLabel: "第2因子負荷量 λ2", xTicks: 4, yTicks: 4 });
        S.el("circle", { cx: plot.sx(0), cy: plot.sy(0), r: plot.sx(1) - plot.sx(0), fill: "none", stroke: C.grid, "stroke-dasharray": "4 3", "stroke-width": 1.3 }, root);
        S.el("line", { x1: plot.sx(0), y1: plot.p.t, x2: plot.sx(0), y2: plot.p.t + plot.ph, stroke: C.axis, "stroke-width": 1.2 }, root);
        S.el("line", { x1: plot.p.l, y1: plot.sy(0), x2: plot.p.l + plot.pw, y2: plot.sy(0), stroke: C.axis, "stroke-width": 1.2 }, root);

        rot.forEach((d, idx) => {
          const col = idx < 2 ? C.navy : C.green;
          S.el("line", { x1: plot.sx(0), y1: plot.sy(0), x2: plot.sx(d.x), y2: plot.sy(d.y), stroke: col, "stroke-width": 1.8 }, root);
          S.el("circle", { cx: plot.sx(d.x), cy: plot.sy(d.y), r: 5, fill: col }, root);
          S.text(root, plot.sx(d.x) + (d.x >= 0 ? 18 : -18), plot.sy(d.y) - 6, `${d.name} (${d.x.toFixed(2)}, ${d.y.toFixed(2)})`, { "font-size": 10.5, fill: col, "font-weight": 600 });
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["回転角 θ", `${deg}°`],
          ["バリマックス基準値", vm.toFixed(4)],
          ["数学の共通性 h1²（不変）", (rot[0].x ** 2 + rot[0].y ** 2).toFixed(3)],
        ]);
      };
      sl = S.addSlider(controls, "直交回転角 θ", -45, 90, 1, deg, (v) => `${v}°`, (v) => { deg = v; draw(); });
      S.addButton(controls, "バリマックス最適角 (35°)", () => { deg = 35; sl.setValue(35); draw(); });
      draw();
    }
  );

  // Ch 26: CART split threshold & Gini / Entropy impurity gain
  S.mountFigure(
    "fig-ch26",
    "図 26.1 決定木（CART）の分割閾値とジニ不純度の減少量",
    "分割点 s を左右に動かすと、左右のノードに分かれる陽性（青）・陰性（赤）の比率が変わり、不純度の減少量 ΔGini が最大になる位置（緑線）で最適分割が選ばれる。",
    ({ controls, stage, metrics }) => {
      const obs = [
        [1.0, 0], [1.6, 0], [2.1, 0], [2.7, 0], [3.3, 1], [3.8, 0],
        [4.5, 0], [5.1, 1], [5.6, 1], [6.2, 1], [6.8, 1], [7.4, 0],
        [8.0, 1], [8.6, 1], [9.2, 1],
      ];
      let cut = 4.8;
      const gini = (arr) => {
        if (!arr.length) return 0;
        const p = arr.filter((d) => d[1] === 1).length / arr.length;
        return 2 * p * (1 - p);
      };
      const parentGini = gini(obs);
      const gainAt = (s) => {
        const L = obs.filter((d) => d[0] <= s), R = obs.filter((d) => d[0] > s);
        if (!L.length || !R.length) return 0;
        return parentGini - (L.length / obs.length) * gini(L) - (R.length / obs.length) * gini(R);
      };

      const draw = () => {
        const L = obs.filter((d) => d[0] <= cut), R = obs.filter((d) => d[0] > cut);
        const gL = gini(L), gR = gini(R), gGain = gainAt(cut);
        const curve = [];
        let bestS = 5.0, bestG = -1;
        for (let i = 0; i <= 160; i++) {
          const s = 1.2 + (i / 160) * 7.8;
          const g = gainAt(s);
          if (g > bestG) { bestG = g; bestS = s; }
          curve.push([s, g]);
        }

        const W = 640, H = 235;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 36, b: 36 }, [0.5, 9.7], [0, 0.36]);
        S.drawAxes(root, plot, { xLabel: "特徴量 x / 分割閾値 s", yLabel: "ジニ不純度減少量 ΔGini" });
        // Points strip along top
        obs.forEach(([x, y]) => {
          S.el("circle", { cx: plot.sx(x), cy: 16, r: 5, fill: y === 1 ? C.navy : C.red, opacity: 0.88 }, root);
        });
        S.el("path", { d: S.areaPath(plot, curve, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, curve), fill: "none", stroke: C.navy, "stroke-width": 2 }, root);
        S.el("line", { x1: plot.sx(bestS), y1: plot.p.t, x2: plot.sx(bestS), y2: plot.p.t + plot.ph, stroke: C.green, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.el("line", { x1: plot.sx(cut), y1: 6, x2: plot.sx(cut), y2: plot.p.t + plot.ph, stroke: C.red, "stroke-width": 2 }, root);

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["分割点 s", cut.toFixed(1)],
          ["左ノード (件数 / Gini)", `${L.length}件 / ${gL.toFixed(3)}`],
          ["右ノード (件数 / Gini)", `${R.length}件 / ${gR.toFixed(3)}`],
          ["不純度減少量 ΔGini", `${gGain.toFixed(3)} (最大 ${bestG.toFixed(3)})`],
        ]);
      };
      S.addSlider(controls, "分割閾値 s", 1.5, 8.8, 0.1, cut, (v) => v.toFixed(1), (v) => { cut = v; draw(); });
      draw();
    }
  );

  // Ch 27: AR(1) & MA(1) sample path + theoretical ACF & PACF
  S.mountFigure(
    "fig-ch27",
    "図 27.1 AR(1)・MA(1) モデルの標本経路と理論 ACF・PACF",
    "AR(1) では自己相関 ACF が φ^k で指数減衰し偏自己相関 PACF がラグ 1 で切断される。MA(1) では逆に ACF がラグ 1 で切断され、PACF が減衰する対称性を確認できる。",
    ({ controls, stage, metrics }) => {
      let model = "ar1", param = 0.70, seed = 2701;
      const draw = () => {
        const rng = S.makeRng(seed);
        const T = 60;
        const eps = Array.from({ length: T + 20 }, () => S.randNorm(rng));
        const y = [];
        let prev = 0;
        for (let t = 1; t < eps.length; t++) {
          const val = model === "ar1" ? param * prev + eps[t] : eps[t] + param * eps[t - 1];
          prev = val;
          if (t >= 20) y.push([t - 20, val]);
        }

        // Theoretical ACF and PACF for lags 1..10
        const L = 10;
        const acf = [], pacf = [];
        for (let k = 1; k <= L; k++) {
          if (model === "ar1") {
            acf.push(Math.pow(param, k));
            pacf.push(k === 1 ? param : 0);
          } else {
            const rho1 = param / (1 + param * param);
            acf.push(k === 1 ? rho1 : 0);
            // Theoretical PACF of MA(1): -(-theta)^k (1 - theta^2) / (1 - theta^(2k+2))
            const t2 = param * param;
            pacf.push((-Math.pow(-param, k) * (1 - t2)) / (1 - Math.pow(t2, k + 1)));
          }
        }

        const W = 660, H = 235;
        const root = S.svg(W, H);
        // Left: Sample path
        const yMax = Math.max(3, ...y.map((p) => Math.abs(p[1]))) * 1.15;
        const p1 = S.makePlot(310, H, { l: 40, r: 12, t: 24, b: 36 }, [0, T - 1], [-yMax, yMax]);
        S.drawAxes(root, p1, { xLabel: "時点 t", yLabel: "y_t", xTicks: 4, yTicks: 4 });
        S.el("line", { x1: p1.p.l, y1: p1.sy(0), x2: p1.p.l + p1.pw, y2: p1.sy(0), stroke: C.gray, "stroke-dasharray": "3 3" }, root);
        S.el("path", { d: S.curvePath(p1, y), fill: "none", stroke: C.navy, "stroke-width": 1.6 }, root);
        S.text(root, 165, 14, `${model.toUpperCase()} 標本経路`, { "font-size": 10.5, "font-weight": 600 });

        // Right: ACF (top) & PACF (bottom)
        const drawCorr = (ty, title, vals, col) => {
          const g = S.el("g", { transform: `translate(330,${ty})` }, root);
          const p = S.makePlot(320, 115, { l: 38, r: 12, t: 20, b: 22 }, [0.3, L + 0.7], [-1.05, 1.05]);
          S.drawAxes(g, p, { xTicks: 5, yTicks: 2 });
          S.el("line", { x1: p.p.l, y1: p.sy(0), x2: p.p.l + p.pw, y2: p.sy(0), stroke: C.axis }, g);
          vals.forEach((v, idx) => {
            const x = p.sx(idx + 1);
            S.el("line", { x1: x, y1: p.sy(0), x2: x, y2: p.sy(v), stroke: col, "stroke-width": 4 }, g);
          });
          S.text(g, 170, 12, title, { "font-size": 10.5, fill: col, "font-weight": 600 });
        };
        drawCorr(0, "理論 ACF（自己相関）", acf, C.navy);
        drawCorr(118, "理論 PACF（偏自己相関）", pacf, C.red);

        const thVar = model === "ar1" ? 1 / (1 - param * param) : 1 + param * param;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["モデル", model === "ar1" ? `AR(1): φ = ${param.toFixed(2)}` : `MA(1): θ = ${param.toFixed(2)}`],
          ["理論分散 (σ²=1)", thVar.toFixed(2)],
          ["ラグ1自己相関 ρ1", acf[0].toFixed(3)],
          ["ラグ2自己相関 ρ2", acf[1].toFixed(3)],
        ]);
      };
      S.addSelect(controls, "モデル", [["ar1", "AR(1) モデル"], ["ma1", "MA(1) モデル"]], model, (v) => { model = v; draw(); });
      S.addSlider(controls, "係数 φ / θ", -0.90, 0.90, 0.05, param, (v) => v.toFixed(2), (v) => { param = v; draw(); });
      S.addButton(controls, "パス再生成", () => { seed += 19; draw(); });
      draw();
    }
  );

  // Ch 28: Simpson's Paradox & Mantel-Haenszel common odds ratio
  S.mountFigure(
    "fig-ch28",
    "図 28.1 シンプソンのパラドックスと層別オッズ比・マンテル＝ヘンツェル推定量",
    "軽症層（回復率 A:90% vs B:85%）でも重症層（A:60% vs B:50%）でも新薬Aが有利なのに、重症患者へAを優先処方する偏り（割合スライダー）を強めると全体合算の回復率が逆転する。",
    ({ controls, stage, metrics }) => {
      let severeShareA = 0.80; // fraction of A patients who are severe
      const draw = () => {
        const nA = 100, nB = 100;
        const nA_sev = Math.round(nA * severeShareA), nA_mild = nA - nA_sev;
        const nB_sev = Math.round(nB * (1 - severeShareA)), nB_mild = nB - nB_sev;
        // Mild: A 90%, B 85%; Severe: A 60%, B 50%
        const a1 = Math.round(nA_mild * 0.90), b1 = nA_mild - a1;
        const c1 = Math.round(nB_mild * 0.85), d1 = nB_mild - c1;
        const a2 = Math.round(nA_sev * 0.60), b2 = nA_sev - a2;
        const c2 = Math.round(nB_sev * 0.50), d2 = nB_sev - c2;

        const rA_tot = (a1 + a2) / nA, rB_tot = (c1 + c2) / nB;
        const orCrude = ((a1 + a2) * (d1 + d2)) / Math.max(1, (b1 + b2) * (c1 + c2));
        const n1 = nA_mild + nB_mild, n2 = nA_sev + nB_sev;
        const orMH = ((a1 * d1) / n1 + (a2 * d2) / n2) / Math.max(1e-6, (b1 * c1) / n1 + (b2 * c2) / n2);

        const W = 640, H = 215;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 40 }, [0, 3.6], [0, 1.05]);
        S.drawAxes(root, plot, { xTicks: 0, yLabel: "回復率", yTicks: 5 });

        const groups = [
          { x: 0.7, a: 0.90, b: 0.85, label: `軽症層 (A:${nA_mild}人 / B:${nB_mild}人)` },
          { x: 1.8, a: 0.60, b: 0.50, label: `重症層 (A:${nA_sev}人 / B:${nB_sev}人)` },
          { x: 2.9, a: rA_tot, b: rB_tot, label: "全体合算（粗比較）" },
        ];
        groups.forEach((g, idx) => {
          const cx = plot.sx(g.x);
          const pyA = plot.sy(g.a), pyB = plot.sy(g.b);
          S.el("rect", { x: cx - 34, y: pyA, width: 30, height: plot.sy(0) - pyA, fill: C.navy, opacity: 0.86 }, root);
          S.el("rect", { x: cx + 4, y: pyB, width: 30, height: plot.sy(0) - pyB, fill: C.amber, opacity: 0.82 }, root);
          S.text(root, cx - 19, pyA - 5, `${(g.a * 100).toFixed(0)}%`, { "font-size": 10, fill: C.navy, "font-weight": 600 });
          S.text(root, cx + 19, pyB - 5, `${(g.b * 100).toFixed(0)}%`, { "font-size": 10, fill: C.amber, "font-weight": 600 });
          S.text(root, cx, plot.p.t + plot.ph + 18, g.label, { "font-size": 10.5, fill: idx === 2 && g.a < g.b ? C.red : C.ink, "font-weight": idx === 2 ? 600 : 400 });
        });
        S.text(root, W - 20, 14, "青: 新薬A / 黄: 従来薬B", { "text-anchor": "end", "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["合算回復率 (A vs B)", `${(rA_tot * 100).toFixed(1)}% vs ${(rB_tot * 100).toFixed(1)}%`],
          ["粗オッズ比 (合算)", orCrude.toFixed(2)],
          ["MH共通オッズ比", orMH.toFixed(2)],
          ["逆転（パラドックス）", rA_tot < rB_tot ? "発生中" : "なし"],
        ]);
      };
      S.addSlider(controls, "新薬A群の重症割合（交絡の強さ）", 0.20, 0.85, 0.05, severeShareA, (v) => `${(v * 100).toFixed(0)}%`, (v) => { severeShareA = v; draw(); });
      draw();
    }
  );

  // Ch 29: Kaplan-Meier survival curve with toggleable censoring
  S.mountFigure(
    "fig-ch29",
    "図 29.1 カプラン・マイヤー生存曲線と右側打ち切りの扱い",
    "打ち切りデータ（＋印）を正しくリスク集合から除外する本来の KM 推定量（実線）と、打ち切りを誤ってイベント扱いした場合（赤破線）の過小評価を比較できる。",
    ({ controls, stage, metrics }) => {
      // [time, event(1=death, 0=censored)]
      let censorMode = "proper";
      const records = [
        [2, 1], [3, 0], [4, 1], [5, 0], [6, 1], [7, 0], [8, 1], [10, 0], [11, 1], [13, 1], [15, 0], [16, 1],
      ];
      const computeKM = (treatCensorAsEvent) => {
        const sorted = records.slice().sort((a, b) => a[0] - b[0]);
        let nRisk = sorted.length, s = 1.0, gwSum = 0;
        const steps = [[0, 1.0, 0]];
        const cens = [];
        sorted.forEach(([t, ev]) => {
          const isEv = treatCensorAsEvent ? true : ev === 1;
          if (isEv) {
            const d = 1;
            const prevS = s;
            s = s * (1 - d / nRisk);
            if (nRisk > d) gwSum += d / (nRisk * (nRisk - d));
            const se = s * Math.sqrt(gwSum);
            steps.push([t, prevS, se]);
            steps.push([t, s, se]);
          } else {
            cens.push([t, s]);
          }
          nRisk--;
        });
        steps.push([18, s, s * Math.sqrt(gwSum)]);
        return { steps, cens, finalS: s };
      };

      const draw = () => {
        const proper = computeKM(false);
        const naive = computeKM(true);
        const W = 640, H = 230;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 18], [0, 1.05]);
        S.drawAxes(root, plot, { xLabel: "経過時間 t（月）", yLabel: "生存確率 Ŝ(t)", xTicks: 6, yTicks: 5 });

        // 0.5 median survival line
        S.el("line", { x1: plot.p.l, y1: plot.sy(0.5), x2: plot.p.l + plot.pw, y2: plot.sy(0.5), stroke: C.gray, "stroke-dasharray": "4 3" }, root);

        if (censorMode === "compare") {
          S.el("path", { d: S.curvePath(plot, naive.steps.map((p) => [p[0], p[1]])), fill: "none", stroke: C.red, "stroke-width": 1.8, "stroke-dasharray": "5 3" }, root);
        }
        S.el("path", { d: S.curvePath(plot, proper.steps.map((p) => [p[0], p[1]])), fill: "none", stroke: C.navy, "stroke-width": 2.3 }, root);
        proper.cens.forEach(([t, s]) => {
          const cx = plot.sx(t), cy = plot.sy(s);
          S.el("line", { x1: cx - 4, y1: cy, x2: cx + 4, y2: cy, stroke: C.green, "stroke-width": 2 }, root);
          S.el("line", { x1: cx, y1: cy - 4, x2: cx, y2: cy + 4, stroke: C.green, "stroke-width": 2 }, root);
        });
        S.text(root, W - 20, 14, "青実線: KM推定量 / 緑＋: 右側打ち切り", { "text-anchor": "end", "font-size": 10.5 });

        // Median time (first t where S <= 0.5)
        const med = proper.steps.find((p) => p[1] <= 0.5);
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["イベント数 / 打ち切り数", "7件 / 5件"],
          ["推定中央生存時間", med ? `${med[0]} ヶ月` : "> 16 ヶ月"],
          ["t=16 生存確率 (KM)", proper.finalS.toFixed(3)],
          ["誤って全件イベント扱い時", naive.finalS.toFixed(3)],
        ]);
      };
      S.addSelect(controls, "表示モード", [["proper", "KM推定量のみ"], ["compare", "誤った打ち切り処理と比較"]], censorMode, (v) => { censorMode = v; draw(); });
      draw();
    }
  );

  // Ch 30: Polynomial degree, Overfitting, AIC & BIC
  S.mountFigure(
    "fig-ch30",
    "図 30.1 多項式回帰の次数 d と過学習・AIC・BIC の推移",
    "次数 d を上げるほど訓練データの残差平方和 RSS は単調に減るが、d が真の曲線の複雑さ（3次付近）を超えると過学習して曲線が暴れ始め、AIC・BIC のペナルティ項が増大して悪化する。",
    ({ controls, stage, metrics }) => {
      const rng = S.makeRng(3001);
      const n = 18;
      const xs = Array.from({ length: n }, (_, i) => -1 + (2 * i) / (n - 1));
      const trueFn = (x) => 0.4 + 1.2 * x - 1.1 * x * x + 0.9 * x * x * x;
      const ys = xs.map((x) => trueFn(x) + S.randNorm(rng) * 0.28);
      let deg = 3;

      // Solve normal equations via Gaussian elimination with partial pivoting
      const solvePoly = (d) => {
        const m = d + 1;
        const A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
        for (let i = 0; i < m; i++) {
          for (let j = 0; j < m; j++) {
            let s = 0;
            for (let t = 0; t < n; t++) s += Math.pow(xs[t], i + j);
            A[i][j] = s + (i === j ? 1e-8 : 0);
          }
          let rhs = 0;
          for (let t = 0; t < n; t++) rhs += Math.pow(xs[t], i) * ys[t];
          A[i][m] = rhs;
        }
        for (let i = 0; i < m; i++) {
          let piv = i;
          for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
          [A[i], A[piv]] = [A[piv], A[i]];
          const div = A[i][i];
          for (let c = i; c <= m; c++) A[i][c] /= div;
          for (let r = 0; r < m; r++) {
            if (r === i) continue;
            const f = A[r][i];
            for (let c = i; c <= m; c++) A[r][c] -= f * A[i][c];
          }
        }
        return A.map((row) => row[m]);
      };

      const evalPoly = (coef, x) => coef.reduce((acc, c, p) => acc + c * Math.pow(x, p), 0);

      // Precompute AIC & BIC for d = 1..8
      const stats = [];
      for (let d = 1; d <= 8; d++) {
        const coef = solvePoly(d);
        const rss = xs.reduce((acc, x, i) => acc + (ys[i] - evalPoly(coef, x)) ** 2, 0);
        const k = d + 2; // intercept + d slopes + sigma^2
        const aic = n * Math.log(rss / n) + 2 * k;
        const bic = n * Math.log(rss / n) + k * Math.log(n);
        stats.push({ d, coef, rss, aic, bic });
      }

      const draw = () => {
        const cur = stats[deg - 1];
        const W = 660, H = 235;
        const root = S.svg(W, H);
        // Left: fitted curve
        const p1 = S.makePlot(330, H, { l: 42, r: 12, t: 24, b: 36 }, [-1.05, 1.05], [-2.4, 2.4]);
        S.drawAxes(root, p1, { xLabel: "x", yLabel: "y", xTicks: 4, yTicks: 4 });
        const truePts = [], fitPts = [];
        for (let i = 0; i <= 100; i++) {
          const x = -1 + (2 * i) / 100;
          truePts.push([x, trueFn(x)]);
          fitPts.push([x, Math.max(-2.4, Math.min(2.4, evalPoly(cur.coef, x)))]);
        }
        S.el("path", { d: S.curvePath(p1, truePts), fill: "none", stroke: C.gray, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, root);
        S.el("path", { d: S.curvePath(p1, fitPts), fill: "none", stroke: C.navy, "stroke-width": 2.2 }, root);
        xs.forEach((x, i) => S.el("circle", { cx: p1.sx(x), cy: p1.sy(ys[i]), r: 3.4, fill: C.red }, root));
        S.text(root, 175, 14, `次数 d = ${deg} の当てはめ（破線: 真の曲線）`, { "font-size": 10.5 });

        // Right: AIC & BIC across d=1..8
        const g2 = S.el("g", { transform: "translate(345,0)" }, root);
        const allVals = stats.flatMap((s) => [s.aic, s.bic]);
        const minV = Math.min(...allVals) - 2, maxV = Math.max(...allVals) + 2;
        const p2 = S.makePlot(305, H, { l: 44, r: 14, t: 24, b: 36 }, [0.6, 8.4], [minV, maxV]);
        S.drawAxes(g2, p2, { xLabel: "多項式次数 d", yLabel: "情報量規準", xTicks: 7, yTicks: 4 });
        S.el("path", { d: S.curvePath(p2, stats.map((s) => [s.d, s.aic])), fill: "none", stroke: C.navy, "stroke-width": 2 }, g2);
        S.el("path", { d: S.curvePath(p2, stats.map((s) => [s.d, s.bic])), fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "5 3" }, g2);
        S.el("circle", { cx: p2.sx(deg), cy: p2.sy(cur.aic), r: 4.5, fill: C.navy }, g2);
        S.el("circle", { cx: p2.sx(deg), cy: p2.sy(cur.bic), r: 4.5, fill: C.green }, g2);
        S.text(g2, 165, 14, "AIC（青実線）と BIC（緑破線）", { "font-size": 10.5 });

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["次数 d (母数 k)", `${deg} (${deg + 2})`],
          ["残差平方和 RSS", cur.rss.toFixed(3)],
          ["AIC'", cur.aic.toFixed(2)],
          ["BIC'", cur.bic.toFixed(2)],
        ]);
      };
      S.addSlider(controls, "多項式の次数 d", 1, 8, 1, deg, (v) => String(Math.round(v)), (v) => { deg = Math.max(1, Math.min(8, Math.round(v))); draw(); });
      draw();
    }
  );

  // Ch 31: Beta-Binomial conjugate Bayesian updating
  S.mountFigure(
    "fig-ch31",
    "図 31.1 ベータ・二項モデルにおける事前分布から事後分布への更新",
    "事前分布 Beta(α, β)（破線）に、試行回数 n・成功数 x のデータ尤度（緑）を掛け合わせると、事後分布 Beta(α+x, β+n-x)（青実線）へ更新される。n が増えるほど事後分布は標本比率 x/n へ集中する。",
    ({ controls, stage, metrics }) => {
      let a0 = 2, b0 = 2, n = 10, x = 7;
      let xSl;
      const draw = () => {
        if (x > n) { x = n; if (xSl) xSl.setValue(x); }
        if (xSl) xSl.input.max = n;
        const a1 = a0 + x, b1 = b0 + n - x;
        const priorPts = [], likePts = [], postPts = [];
        let yMax = 1.5;
        for (let i = 1; i < 200; i++) {
          const p = i / 200;
          const pr = S.betaPdf(p, a0, b0);
          const lk = S.betaPdf(p, x + 1, n - x + 1); // normalized likelihood shape
          const po = S.betaPdf(p, a1, b1);
          yMax = Math.max(yMax, pr, lk, po);
          priorPts.push([p, pr]);
          likePts.push([p, lk]);
          postPts.push([p, po]);
        }
        const W = 640, H = 230;
        const root = S.svg(W, H);
        const plot = S.makePlot(W, H, { l: 48, r: 20, t: 22, b: 36 }, [0, 1], [0, yMax * 1.12]);
        S.drawAxes(root, plot, { xLabel: "成功確率 θ", yLabel: "確率密度" });

        S.el("path", { d: S.areaPath(plot, postPts, 0), fill: C.navyFill }, root);
        S.el("path", { d: S.curvePath(plot, priorPts), fill: "none", stroke: C.gray, "stroke-dasharray": "5 3", "stroke-width": 1.6 }, root);
        S.el("path", { d: S.curvePath(plot, likePts), fill: "none", stroke: C.green, "stroke-width": 1.6, opacity: 0.85 }, root);
        S.el("path", { d: S.curvePath(plot, postPts), fill: "none", stroke: C.navy, "stroke-width": 2.4 }, root);
        S.text(root, W - 20, 14, "灰破線: 事前 / 緑線: 尤度 / 青実線: 事後", { "text-anchor": "end", "font-size": 10.5 });

        const postMean = a1 / (a1 + b1);
        const map = a1 > 1 && b1 > 1 ? (a1 - 1) / (a1 + b1 - 2) : x / n;
        const postSd = Math.sqrt((a1 * b1) / ((a1 + b1) ** 2 * (a1 + b1 + 1)));

        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["事後分布", `Beta(${a1}, ${b1})`],
          ["事前平均", (a0 / (a0 + b0)).toFixed(3)],
          ["事後平均 (EAP)", postMean.toFixed(3)],
          ["MAP推定値", map.toFixed(3)],
          ["事後標準偏差", postSd.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "事前 α", 1, 10, 1, a0, (v) => String(v), (v) => { a0 = v; draw(); });
      S.addSlider(controls, "事前 β", 1, 10, 1, b0, (v) => String(v), (v) => { b0 = v; draw(); });
      S.addSlider(controls, "試行回数 n", 2, 50, 1, n, (v) => String(v), (v) => { n = v; draw(); });
      xSl = S.addSlider(controls, "成功数 x", 0, 50, 1, x, (v) => String(v), (v) => { x = Math.min(v, n); draw(); });
      draw();
    }
  );

  // Ch 32: Metropolis-Hastings MCMC simulator (trace plot + histogram vs target)
  S.mountFigure(
    "fig-ch32",
    "図 32.1 メトロポリス・ヘイスティングス法（MCMC）の提案幅と混合の良さ",
    "二峰性の目標分布（赤線）に対し、提案標準偏差 σ_q が小さすぎると採択率は高いが片方の山から動けず、大きすぎると棄却が増えて停滞する。適切な幅で両方の山をバランスよく探索できる。",
    ({ controls, stage, metrics }) => {
      let propSd = 1.4, seed = 3201;
      const targetUnnorm = (x) => 0.45 * S.normPdf(x, -2.0, 0.8) + 0.55 * S.normPdf(x, 2.0, 0.9);
      const draw = () => {
        const rng = S.makeRng(seed);
        const N = 800, burn = 100;
        let cur = 0.0, accepted = 0;
        const chain = [];
        for (let t = 0; t < N + burn; t++) {
          const prop = cur + propSd * S.randNorm(rng);
          const ratio = targetUnnorm(prop) / Math.max(1e-15, targetUnnorm(cur));
          if (rng() < Math.min(1, ratio)) {
            cur = prop;
            accepted++;
          }
          if (t >= burn) chain.push(cur);
        }
        const accRate = accepted / (N + burn);

        const W = 660, H = 235;
        const root = S.svg(W, H);
        // Left: Trace plot (first 250 post-burn-in steps)
        const p1 = S.makePlot(315, H, { l: 40, r: 12, t: 24, b: 36 }, [0, 250], [-5.5, 5.5]);
        S.drawAxes(root, p1, { xLabel: "ステップ t", yLabel: "x^(t)", xTicks: 5, yTicks: 4 });
        const tracePts = chain.slice(0, 250).map((v, i) => [i, Math.max(-5.5, Math.min(5.5, v))]);
        S.el("path", { d: S.curvePath(p1, tracePts), fill: "none", stroke: C.navy, "stroke-width": 1.1 }, root);
        S.text(root, 165, 14, "トレースプロット（最初の250歩）", { "font-size": 10.5 });

        // Right: Histogram vs target density
        const g2 = S.el("g", { transform: "translate(335,0)" }, root);
        const p2 = S.makePlot(315, H, { l: 42, r: 14, t: 24, b: 36 }, [-5.5, 5.5], [0, 0.36]);
        S.drawAxes(g2, p2, { xLabel: "x", yLabel: "密度", xTicks: 5, yTicks: 4 });
        const bins = 28, bw = 11 / bins;
        const cnt = new Array(bins).fill(0);
        chain.forEach((v) => {
          const b = Math.floor((v + 5.5) / bw);
          if (b >= 0 && b < bins) cnt[b]++;
        });
        cnt.forEach((c, b) => {
          const d = c / (chain.length * bw);
          const x0 = -5.5 + b * bw;
          const py = p2.sy(Math.min(0.36, d));
          S.el("rect", { x: p2.sx(x0), y: py, width: Math.max(1, p2.sx(x0 + bw) - p2.sx(x0) - 1), height: p2.sy(0) - py, fill: C.navyFill, stroke: C.navy, "stroke-width": 0.9 }, g2);
        });
        const tPts = [];
        for (let i = 0; i <= 160; i++) {
          const x = -5.5 + (i / 160) * 11;
          tPts.push([x, targetUnnorm(x)]);
        }
        S.el("path", { d: S.curvePath(p2, tPts), fill: "none", stroke: C.red, "stroke-width": 2 }, g2);
        S.text(g2, 165, 14, "標本ヒストグラムと真の目標分布（赤）", { "font-size": 10.5 });

        const empMean = chain.reduce((a, b) => a + b, 0) / chain.length;
        stage.innerHTML = "";
        stage.appendChild(root);
        S.setMetrics(metrics, [
          ["提案幅 σ_q", propSd.toFixed(1)],
          ["採択率", `${(accRate * 100).toFixed(1)}%`],
          ["標本平均（真値 0.20）", empMean.toFixed(3)],
        ]);
      };
      S.addSlider(controls, "提案標準偏差 σ_q", 0.2, 8.0, 0.2, propSd, (v) => v.toFixed(1), (v) => { propSd = v; draw(); });
      S.addButton(controls, "再サンプリング", () => { seed += 29; draw(); });
      draw();
    }
  );

  // Ch 33: Interactive Causal DAG (click nodes to condition/adjust -> backdoor & collider bias)
  S.mountFigure(
    "fig-ch33",
    "図 33.1 因果グラフ（DAG）のノード条件付けとバックドア・合流点バイアス",
    "ノード X（交絡因子）・M（中間変数）・C（合流点）をクリックして「調整（条件付け）」のON/OFFを切り替えられる。Z → Y の純粋な因果効果だけを取り出すには、交絡パスを閉じつつ中間変数と合流点を開かない設定（Xのみ調整）が必要になる。",
    ({ controls, stage, metrics }) => {
      const cond = { X: false, M: false, C: false };
      const nodes = {
        X: { x: 320, y: 46, label: "X (交絡)", clickable: true },
        Z: { x: 110, y: 135, label: "Z (処置)", clickable: false },
        M: { x: 320, y: 135, label: "M (中間)", clickable: true },
        Y: { x: 530, y: 135, label: "Y (結果)", clickable: false },
        C: { x: 320, y: 222, label: "C (合流点)", clickable: true },
      };
      const edges = [
        ["X", "Z", "backdoor"],
        ["X", "Y", "backdoor"],
        ["Z", "M", "causal"],
        ["M", "Y", "causal"],
        ["Z", "Y", "direct"],
        ["Z", "C", "collider"],
        ["Y", "C", "collider"],
      ];

      const draw = () => {
        const backdoorOpen = !cond.X;
        const causalBlocked = cond.M;
        const colliderOpen = cond.C;
        const valid = !backdoorOpen && !causalBlocked && !colliderOpen;

        const W = 640, H = 265;
        const root = S.svg(W, H);
        const defs = S.el("defs", {}, root);
        const addMarker = (id, col) => {
          const mk = S.el("marker", { id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
          S.el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: col }, mk);
        };
        addMarker("arr-navy", C.navy);
        addMarker("arr-red", C.red);
        addMarker("arr-gray", "#b8b4aa");

        edges.forEach(([u, v, kind]) => {
          const a = nodes[u], b = nodes[v];
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
          const pad = 28;
          const x1 = a.x + (dx / dist) * pad, y1 = a.y + (dy / dist) * pad;
          const x2 = b.x - (dx / dist) * pad, y2 = b.y - (dy / dist) * pad;
          let col = C.navy, mk = "url(#arr-navy)", dash = "";
          if (kind === "backdoor") {
            col = backdoorOpen ? C.red : "#b8b4aa";
            mk = backdoorOpen ? "url(#arr-red)" : "url(#arr-gray)";
            if (!backdoorOpen) dash = "4 4";
          } else if (kind === "collider") {
            col = colliderOpen ? C.red : "#b8b4aa";
            mk = colliderOpen ? "url(#arr-red)" : "url(#arr-gray)";
            if (!colliderOpen) dash = "4 4";
          } else if (kind === "causal" && causalBlocked) {
            col = C.amber;
            dash = "4 3";
          }
          // Slightly bend Z -> Y direct edge upward so it doesn't collide with M
          if (kind === "direct") {
            const pathD = `M ${a.x + 24} ${a.y - 12} Q 320 82 ${b.x - 24} ${b.y - 12}`;
            S.el("path", { d: pathD, fill: "none", stroke: C.navy, "stroke-width": 2, "marker-end": "url(#arr-navy)" }, root);
          } else {
            S.el("line", { x1, y1, x2, y2, stroke: col, "stroke-width": 2, "stroke-dasharray": dash, "marker-end": mk }, root);
          }
        });

        Object.entries(nodes).forEach(([key, nd]) => {
          const isCond = !!cond[key];
          const g = S.el("g", { style: nd.clickable ? "cursor: pointer;" : "" }, root);
          if (isCond) {
            S.el("rect", { x: nd.x - 36, y: nd.y - 20, width: 72, height: 40, rx: 5, fill: C.accentSoft || "#e9f0f7", stroke: C.navy, "stroke-width": 2.2 }, g);
          } else {
            S.el("ellipse", { cx: nd.x, cy: nd.y, rx: 38, ry: 20, fill: "#fff", stroke: nd.clickable ? C.navy : C.ink, "stroke-width": nd.clickable ? 1.8 : 2.2 }, g);
          }
          S.text(g, nd.x, nd.y + 4, nd.label, { "font-size": 11, "font-weight": 600, fill: C.ink });
          if (nd.clickable) {
            S.text(g, nd.x, nd.y + 32, isCond ? "[調整中]" : "(クリックで調整)", { "font-size": 9.5, fill: isCond ? C.navy : C.gray });
            g.addEventListener("click", () => {
              cond[key] = !cond[key];
              draw();
            });
          }
        });

        stage.innerHTML = "";
        stage.appendChild(root);
        const adjList = Object.keys(cond).filter((k) => cond[k]);
        S.setMetrics(metrics, [
          ["調整集合", adjList.length ? `{${adjList.join(", ")}}` : "∅（未調整）"],
          ["バックドア (X)", backdoorOpen ? "開通（交絡バイアス）" : "遮断済"],
          ["中間経路 (M)", causalBlocked ? "遮断（過調整バイアス）" : "維持"],
          ["合流点 (C)", colliderOpen ? "開通（選択バイアス）" : "遮断済"],
          ["ATE識別", valid ? "識別可能（適切）" : "バイアスあり"],
        ]);
      };
      S.addButton(controls, "最適調整 {X} にする", () => { cond.X = true; cond.M = false; cond.C = false; draw(); });
      S.addButton(controls, "すべて未調整に戻す", () => { cond.X = false; cond.M = false; cond.C = false; draw(); });
      draw();
    }
  );

  // Appendix: Interactive Chapter Dependency Map (overview_map.html)
  S.mountFigure(
    "fig-overview",
    "全33章 インタラクティブ理論系統図",
    "各ブロックをクリックまたはホバーすると、前提となる単元（青）と発展先の単元（緑）がハイライトされる。ブロック下部のリンクから該当章へ直接移動できる。",
    ({ controls, stage, metrics }) => {
      const nodes = [
        { id: "p1", x: 110, y: 40, label: "1-4章 確率・母関数・変換", href: "../chapters/01_events_and_probability.html" },
        { id: "p2", x: 330, y: 40, label: "5-6章 離散・連続・標本分布", href: "../chapters/05_discrete_distributions.html" },
        { id: "p3", x: 550, y: 40, label: "7章 極限定理・漸近理論", href: "../chapters/07_limit_theorems_and_asymptotics.html" },
        { id: "p4", x: 110, y: 120, label: "8-9章 点推定・区間推定", href: "../chapters/08_estimation_basics.html" },
        { id: "p5", x: 330, y: 120, label: "10-13章 検定・ノンパラ", href: "../chapters/10_hypothesis_testing_basics.html" },
        { id: "p6", x: 550, y: 120, label: "14-15章 マルコフ・確率過程", href: "../chapters/14_markov_chains.html" },
        { id: "p7", x: 110, y: 205, label: "16-19章 重回帰・診断・GLM", href: "../chapters/16_multiple_regression.html" },
        { id: "p8", x: 330, y: 205, label: "20-21章 分散分析・標本調査", href: "../chapters/20_anova_and_experimental_design.html" },
        { id: "p9", x: 550, y: 205, label: "22-26章 多変量・グラフモデル", href: "../chapters/22_principal_component_analysis.html" },
        { id: "p10", x: 95, y: 290, label: "27章 時系列解析", href: "../chapters/27_time_series_analysis.html" },
        { id: "p11", x: 255, y: 290, label: "28-29章 分割表・欠測・生存", href: "../chapters/28_contingency_tables.html" },
        { id: "p12", x: 425, y: 290, label: "30-32章 選択・ベイズ・MCMC", href: "../chapters/30_model_selection.html" },
        { id: "p13", x: 580, y: 290, label: "33章 統計的因果推論", href: "../chapters/33_causal_inference.html" },
      ];
      const edges = [
        ["p1", "p2"], ["p2", "p3"], ["p3", "p4"], ["p4", "p5"],
        ["p2", "p6"], ["p4", "p7"], ["p5", "p7"], ["p5", "p8"], ["p7", "p8"],
        ["p2", "p9"], ["p7", "p9"], ["p6", "p10"], ["p7", "p10"],
        ["p5", "p11"], ["p7", "p11"], ["p4", "p12"], ["p6", "p12"], ["p7", "p12"],
        ["p7", "p13"], ["p9", "p13"], ["p11", "p13"],
      ];
      let selected = "p7";
      const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

      const draw = () => {
        const pre = new Set(edges.filter((e) => e[1] === selected).map((e) => e[0]));
        const next = new Set(edges.filter((e) => e[0] === selected).map((e) => e[1]));

        const W = 670, H = 335;
        const root = S.svg(W, H);
        edges.forEach(([u, v]) => {
          const a = byId[u], b = byId[v];
          const isPre = v === selected, isNext = u === selected;
          const col = isPre ? C.navy : isNext ? C.green : "#d8d3c6";
          S.el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: col, "stroke-width": isPre || isNext ? 2.2 : 1.1 }, root);
        });

        nodes.forEach((n) => {
          const isSel = n.id === selected, isPre = pre.has(n.id), isNext = next.has(n.id);
          const fill = isSel ? C.navy : isPre ? "#e6eff8" : isNext ? "#e6f3ec" : "#fff";
          const stroke = isSel ? C.navy : isPre ? C.navy : isNext ? C.green : C.borderStrong || "#bfb8a8";
          const txtCol = isSel ? "#fff" : C.ink;
          const bw = n.id.startsWith("p1") && n.id.length === 3 ? 142 : 178;
          const g = S.el("g", { style: "cursor: pointer;" }, root);
          S.el("rect", { x: n.x - bw / 2, y: n.y - 18, width: bw, height: 36, rx: 5, fill, stroke, "stroke-width": isSel || isPre || isNext ? 2 : 1.1 }, g);
          S.text(g, n.x, n.y + 4, n.label, { "font-size": 10.5, fill: txtCol, "font-weight": isSel ? 700 : 500 });
          g.addEventListener("click", () => { selected = n.id; draw(); });
        });

        const cur = byId[selected];
        stage.innerHTML = "";
        stage.appendChild(root);
        metrics.innerHTML =
          `<span>選択中: <strong>${cur.label}</strong></span>` +
          `<span>前提（青）: <strong>${[...pre].map((id) => byId[id].label.split(" ")[0]).join(", ") || "なし"}</strong></span>` +
          `<span>発展先（緑）: <strong>${[...next].map((id) => byId[id].label.split(" ")[0]).join(", ") || "最終単元"}</strong></span>` +
          `<span><a href="${cur.href}">この単元を開く →</a></span>`;
      };
      controls.style.display = "none";
      draw();
    }
  );
})();
