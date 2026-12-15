# 公式と分布の早見表

本文では導出の流れを重視しているため、後から式だけを引き直せるように主要な確率分布・推測公式・検定統計量・多変量および時系列の基本式をまとめた。各式の背景や適用条件の細部は、対応する本文の章を参照されたい。

## 1. 離散型確率分布（第5章）

| 分布 | 記法 | 確率質量関数 $p(x)$ | 期待値 $E[X]$ | 分散 $V[X]$ | 積率母関数 $M_X(t)$ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ベルヌーイ | $\text{Bern}(p)$ | $p^x(1-p)^{1-x}\ (x\in\{0,1\})$ | $p$ | $p(1-p)$ | $1-p+pe^t$ |
| 二項 | $\text{Bin}(n,p)$ | $\binom{n}{x}p^x(1-p)^{n-x}$ | $np$ | $np(1-p)$ | $(1-p+pe^t)^n$ |
| 超幾何 | $\text{HG}(N,M,n)$ | $\dfrac{\binom{M}{x}\binom{N-M}{n-x}}{\binom{N}{n}}$ | $n\dfrac{M}{N}$ | $n\dfrac{M}{N}\left(1-\dfrac{M}{N}\right)\dfrac{N-n}{N-1}$ | 閉形式なし |
| ポアソン | $\text{Po}(\lambda)$ | $\dfrac{\lambda^x e^{-\lambda}}{x!}$ | $\lambda$ | $\lambda$ | $\exp\{\lambda(e^t-1)\}$ |
| 幾何（失敗回数） | $\text{Geo}(p)$ | $(1-p)^x p\ (x=0,1,\dots)$ | $\dfrac{1-p}{p}$ | $\dfrac{1-p}{p^2}$ | $\dfrac{p}{1-(1-p)e^t}$ |
| 幾何（試行回数） | $\text{Geo}_1(p)$ | $(1-p)^{x-1} p\ (x=1,2,\dots)$ | $\dfrac{1}{p}$ | $\dfrac{1-p}{p^2}$ | $\dfrac{pe^t}{1-(1-p)e^t}$ |
| 負の二項（失敗回数） | $\text{NB}(r,p)$ | $\binom{x+r-1}{x}p^r(1-p)^x$ | $\dfrac{r(1-p)}{p}$ | $\dfrac{r(1-p)}{p^2}$ | $\left(\dfrac{p}{1-(1-p)e^t}\right)^r$ |

幾何分布と負の二項分布は「失敗回数 $x\ge 0$」と「総試行回数 $y\ge r$」の2流儀があるため、問題文の定義域を必ず確認する。

## 2. 連続型確率分布と標本分布（第6章）

| 分布 | 記法 | 確率密度関数 $f(x)$ | 期待値 $E[X]$ | 分散 $V[X]$ | 積率母関数 $M_X(t)$ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 連続一様 | $U(a,b)$ | $\dfrac{1}{b-a}\ (a\le x\le b)$ | $\dfrac{a+b}{2}$ | $\dfrac{(b-a)^2}{12}$ | $\dfrac{e^{tb}-e^{ta}}{t(b-a)}$ |
| 正規 | $N(\mu,\sigma^2)$ | $\dfrac{1}{\sqrt{2\pi}\sigma}\exp\!\left(-\dfrac{(x-\mu)^2}{2\sigma^2}\right)$ | $\mu$ | $\sigma^2$ | $\exp\!\left(\mu t+\dfrac{1}{2}\sigma^2 t^2\right)$ |
| 指数 | $\text{Exp}(\lambda)$ | $\lambda e^{-\lambda x}\ (x\ge 0)$ | $\dfrac{1}{\lambda}$ | $\dfrac{1}{\lambda^2}$ | $\dfrac{\lambda}{\lambda-t}\ (t<\lambda)$ |
| ガンマ | $\text{Ga}(\alpha,\beta)$ | $\dfrac{\beta^\alpha}{\Gamma(\alpha)}x^{\alpha-1}e^{-\beta x}\ (x>0)$ | $\dfrac{\alpha}{\beta}$ | $\dfrac{\alpha}{\beta^2}$ | $\left(\dfrac{\beta}{\beta-t}\right)^\alpha\ (t<\beta)$ |
| ベータ | $\text{Beta}(\alpha,\beta)$ | $\dfrac{1}{B(\alpha,\beta)}x^{\alpha-1}(1-x)^{\beta-1}$ | $\dfrac{\alpha}{\alpha+\beta}$ | $\dfrac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}$ | 級数表現 |
| 対数正規 | $\text{LN}(\mu,\sigma^2)$ | $\dfrac{1}{\sqrt{2\pi}\sigma x}\exp\!\left(-\dfrac{(\log x-\mu)^2}{2\sigma^2}\right)$ | $e^{\mu+\sigma^2/2}$ | $(e^{\sigma^2}-1)e^{2\mu+\sigma^2}$ | 存在しない |
| カイ二乗 | $\chi^2(m)$ | $\text{Ga}(m/2, 1/2)$ | $m$ | $2m$ | $(1-2t)^{-m/2}\ (t<1/2)$ |
| $t$ 分布 | $t(m)$ | $Z/\sqrt{W/m}$ の分布 | $0\ (m>1)$ | $\dfrac{m}{m-2}\ (m>2)$ | 存在しない |
| $F$ 分布 | $F(m_1,m_2)$ | $\dfrac{W_1/m_1}{W_2/m_2}$ の分布 | $\dfrac{m_2}{m_2-2}\ (m_2>2)$ | $\dfrac{2m_2^2(m_1+m_2-2)}{m_1(m_2-2)^2(m_2-4)}\ (m_2>4)$ | 存在しない |

ガンマ分布の尺度母数は率 $\beta$ と尺度 $\theta = 1/\beta$ の両流儀がある。ここでは率母数 $\beta$ を用いた。$\theta=1/\beta$ 流儀では期待値が $\alpha\theta$、分散が $\alpha\theta^2$ となる。

## 3. 確率・特性値・変数変換・漸近理論の基本式（第1〜4, 7章）

- ベイズの定理：$P(A_i\mid B) = \dfrac{P(B\mid A_i)P(A_i)}{\sum_j P(B\mid A_j)P(A_j)}$
- 繰り返し期待値の法則：$E[Y] = E[E[Y\mid X]]$
- 全分散の公式：$V[Y] = E[V[Y\mid X]] + V[E[Y\mid X]]$
- 2次元変数変換：$f_{U,V}(u,v) = f_{X,Y}(x(u,v), y(u,v))\left|\det\dfrac{\partial(x,y)}{\partial(u,v)}\right|$
- $k$ 番目順序統計量の密度（標本サイズ $n$）：
  $$f_{(k)}(x) = \frac{n!}{(k-1)!(n-k)!}\{F(x)\}^{k-1}\{1-F(x)\}^{n-k}f(x)$$
- チェビシェフの不等式：$P(|X-\mu|\ge k\sigma) \le \dfrac{1}{k^2}$
- 1変数デルタ法：$\sqrt{n}(T_n-\theta)\xrightarrow{d} N(0,\sigma^2)$ のとき $\sqrt{n}\{g(T_n)-g(\theta)\}\xrightarrow{d} N(0, \{g'(\theta)\}^2\sigma^2)$

## 4. 推定と検定の基本式（第8〜13章）

- 平均二乗誤差の分解：$\text{MSE}(\hat{\theta}) = V[\hat{\theta}] + (E[\hat{\theta}]-\theta)^2$
- フィッシャー情報量（1観測あたり）：
  $$I_1(\theta) = E\!\left[\left(\frac{\partial}{\partial\theta}\log f(X;\theta)\right)^2\right] = -E\!\left[\frac{\partial^2}{\partial\theta^2}\log f(X;\theta)\right]$$
- クラメール・ラオの下限（不偏推定量）：$V[\hat{\theta}] \ge \dfrac{1}{n I_1(\theta)}$
- 最尤推定量の漸近分布：$\sqrt{n}(\hat{\theta}_{\text{MLE}}-\theta) \xrightarrow{d} N(0, I_1(\theta)^{-1})$
- 一般化尤度比検定（ウィルクスの定理）：$-2\log\Lambda = 2\{\ell(\hat{\theta}) - \ell(\hat{\theta}_0)\} \xrightarrow{d} \chi^2(r)$（$r$ は帰無仮説の制約数）
- 2標本ウェルチ $t$ 検定の近似自由度：
  $$\nu = \frac{(s_1^2/n_1 + s_2^2/n_2)^2}{\dfrac{(s_1^2/n_1)^2}{n_1-1} + \dfrac{(s_2^2/n_2)^2}{n_2-1}}$$
- 相関係数のフィッシャー $z$ 変換：$Z = \dfrac{1}{2}\log\dfrac{1+r}{1-r} \approx N\!\left(\dfrac{1}{2}\log\dfrac{1+\rho}{1-\rho},\ \dfrac{1}{n-3}\right)$
- ウィルコクソン順位和統計量 $W$ とマン・ホイットニー $U$（2群サイズ $n_1, n_2$）：
  $$U = W - \frac{n_1(n_1+1)}{2},\quad E[W] = \frac{n_1(n_1+n_2+1)}{2},\quad V[W] = \frac{n_1 n_2(n_1+n_2+1)}{12}$$

## 5. 確率過程・回帰・実験計画・標本調査（第14〜21章）

- 離散マルコフ連鎖の定常分布：$\pi P = \pi,\ \sum_i \pi_i = 1$、詳細釣り合い条件 $\pi_i p_{ij} = \pi_j p_{ji}$
- $M/M/1$ 待ち行列（$\rho = \lambda/\mu < 1$）：
  $$\pi_n = (1-\rho)\rho^n,\quad L = \frac{\rho}{1-\rho},\quad L_q = \frac{\rho^2}{1-\rho},\quad W = \frac{L}{\lambda} = \frac{1}{\mu-\lambda},\quad W_q = \frac{\rho}{\mu-\lambda}$$
- 重回帰の最小二乗推定量と分散分析：
  $$\hat{\beta} = (X^TX)^{-1}X^Ty,\quad H = X(X^TX)^{-1}X^T,\quad s^2 = \frac{\text{RSS}}{n-p-1},\quad R^{*2} = 1 - \frac{\text{RSS}/(n-p-1)}{\text{TSS}/(n-1)}$$
- 回帰診断：$\text{VIF}_j = \dfrac{1}{1-R_j^2}$、クックの距離 $D_i = \dfrac{e_i^2}{(p+1)s^2}\dfrac{h_{ii}}{(1-h_{ii})^2}$、ダービン・ワトソン比 $DW \approx 2(1-\hat{\rho})$
- ロジスティック回帰：$\log\dfrac{p(x)}{1-p(x)} = \beta_0 + \beta^T x$（$x_j$ が1増えるとオッズは $e^{\beta_j}$ 倍）
- リッジ回帰の解：$\hat{\beta}_{\text{ridge}} = (X^TX + \lambda I)^{-1}X^Ty$
- 単純無作為非復元抽出の標本平均分散：$V[\bar{y}] = \dfrac{N-n}{N-1}\dfrac{\sigma^2}{n} = \left(1-\dfrac{n}{N}\right)\dfrac{S^2}{n}$（$S^2$ は $N-1$ で割る母集団分散）
- 層化抽出のネイマン配分：$n_h = n\dfrac{N_h S_h}{\sum_k N_k S_k}$

## 6. 多変量・時系列・分割表・モデル選択・ベイズ・因果推論（第22〜33章）

- 主成分分析：$Sw_k = \lambda_k w_k$、第 $k$ 主成分の寄与率 $\dfrac{\lambda_k}{\sum_{j=1}^p \lambda_j}$、相関行列での負荷量 $r(z_k, x_j) = \sqrt{\lambda_k}w_{kj}$
- 2群線形判別（等共分散 $\Sigma$）：判別係数 $a = \Sigma^{-1}(\mu_1 - \mu_2)$、マハラノビス平方距離 $D^2 = (\mu_1-\mu_2)^T\Sigma^{-1}(\mu_1-\mu_2)$
- 因子分析モデル：$\Sigma = \Lambda\Lambda^T + \Psi$（共通性 $h_j^2 = \sum_k \lambda_{jk}^2$、独自性 $\psi_j$）
- AR(1) モデル $y_t = c + \phi y_{t-1} + \varepsilon_t\ (|\phi|<1)$：
  $$E[y_t] = \frac{c}{1-\phi},\quad V[y_t] = \frac{\sigma_\varepsilon^2}{1-\phi^2},\quad \rho_k = \phi^k$$
- MA(1) モデル $y_t = \mu + \varepsilon_t + \theta\varepsilon_{t-1}$：
  $$V[y_t] = (1+\theta^2)\sigma_\varepsilon^2,\quad \rho_1 = \frac{\theta}{1+\theta^2},\quad \rho_k = 0\ (k\ge 2)$$
- $2\times 2$ 分割表のオッズ比と対数オッズ比の漸近標準誤差：
  $$\widehat{\text{OR}} = \frac{ad}{bc},\quad \text{SE}(\log\widehat{\text{OR}}) = \sqrt{\frac{1}{a}+\frac{1}{b}+\frac{1}{c}+\frac{1}{d}}$$
- 生存関数とハザード関数：$S(t) = \exp\!\left(-\int_0^t h(u)\,du\right)$、カプラン・マイヤー推定量 $\hat{S}(t) = \prod_{t_j\le t}\left(1-\dfrac{d_j}{n_j}\right)$
- 情報量規準：$\text{AIC} = -2\ell(\hat{\theta}) + 2k$、$\text{BIC} = -2\ell(\hat{\theta}) + k\log n$
- ベイズの共役更新（正規母平均、母分散 $\sigma^2$ 既知、事前 $N(\mu_0,\tau_0^2)$）：
  $$\mu_n = \frac{\mu_0/\tau_0^2 + n\bar{x}/\sigma^2}{1/\tau_0^2 + n/\sigma^2},\quad \tau_n^2 = \left(\frac{1}{\tau_0^2} + \frac{n}{\sigma^2}\right)^{-1}$$
- 因果推論の単純比較の分解とIPW推定量：
  $$E[Y\mid Z=1] - E[Y\mid Z=0] = \text{ATT} + \{E[Y(0)\mid Z=1] - E[Y(0)\mid Z=0]\}$$
  $$\widehat{\text{ATE}}_{\text{IPW}} = \frac{1}{n}\sum_{i=1}^n \left(\frac{Z_i Y_i}{e(X_i)} - \frac{(1-Z_i)Y_i}{1-e(X_i)}\right)$$

---

[目次へ](../README.md) | [全体系統図と学習ルートへ](overview_map.md)
