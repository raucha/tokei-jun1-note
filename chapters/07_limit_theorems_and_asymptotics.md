# 第7章 極限定理と漸近理論

表の出る確率が $p = 0.4$ の硬貨を繰り返し投げ、表が出た割合 $\hat{p}_n$ を記録していく。10回投げたときの $\hat{p}_{10}$ の標準偏差は $\sqrt{0.4 \times 0.6 / 10} \approx 0.155$ とかなり大きく、表が2回しか出なかったり6回出たりすることは珍しくない。しかし100回投げると標準偏差は $0.049$ に縮み、10000回投げると $0.0049$ まで小さくなって、$\hat{p}_n$ の分布は真の値 $0.4$ の一点に鋭く潰れていく。

ところが、同じ $\hat{p}_n$ から $0.4$ を引いて $\sqrt{n}$ を掛けた量 $\sqrt{n}(\hat{p}_n - 0.4)$ を観察すると、まったく別の現象が見える。こちらの標準偏差は $n$ をいくら大きくしても $\sqrt{0.24} \approx 0.490$ で一定のまま保たれ、ヒストグラムの輪郭は次第に正規分布の鐘型へ近づく。標本サイズ $n$ を大きくしたときに現れるこの2つの振る舞い、すなわち「一点への集中」と「拡大した誤差の分布の安定化」を厳密に定式化したのが大数の法則と中心極限定理であり、それらを支える道具立てが漸近理論である。

## 分布の詳細を知らずに確率を抑える不等式

母集団の分布の形が一切わからなくても、期待値や分散さえわかっていれば確率の上界を見積もることができる。その出発点が**マルコフの不等式**である。

非負の確率変数 $X \ge 0$ と任意の正の定数 $a > 0$ に対し、次が成り立つ。

$$
P(X \ge a) \le \frac{E[X]}{a}
$$

証明は数行で終わる。連続型（離散型でも積分を和に替えるだけで同じ）として、積分領域を $x \ge a$ に制限すると、その領域上では $x \ge a$ なので

$$
E[X] = \int_{0}^{\infty} x f(x)\,dx \ge \int_{a}^{\infty} x f(x)\,dx \ge \int_{a}^{\infty} a f(x)\,dx = a P(X \ge a)
$$

となり、両辺を $a > 0$ で割れば不等式を得る。たとえば、ある地域の世帯年収（非負）の平均が $500$ 万円だとすれば、年収の分布がどれほど歪んでいようとも、年収 $2000$ 万円以上の世帯の割合は最大でも $500 / 2000 = 0.25$（25%）を超えられない。

マルコフの不等式を、平均 $\mu$、分散 $\sigma^2$ をもつ確率変数 $Y$ の二乗偏差 $(Y - \mu)^2 \ge 0$ と定数 $a = \varepsilon^2$（$\varepsilon > 0$）に適用してみよう。事象 $|Y - \mu| \ge \varepsilon$ は $(Y - \mu)^2 \ge \varepsilon^2$ と同値であり、$E[(Y - \mu)^2] = \sigma^2$ なので、ただちに**チェビシェフの不等式**が得られる。

$$
P(|Y - \mu| \ge \varepsilon) \le \frac{\sigma^2}{\varepsilon^2}
$$

$\varepsilon = k\sigma$（$k > 0$）とおけば $P(|Y - \mu| \ge k\sigma) \le 1/k^2$ となり、どんな分布であっても平均から標準偏差の $2$ 倍以上離れる確率は $1/4$ 以下、$3$ 倍以上離れる確率は $1/9$ 以下に抑えられる。

この不等式を母平均 $\mu$、母分散 $\sigma^2$ の母集団からの独立標本 $X_1, \dots, X_n$ の標本平均 $\bar{X}_n$ に当てはめてみよう。$E[\bar{X}_n] = \mu$、$V[\bar{X}_n] = \sigma^2 / n$ であるから、

$$
P(|\bar{X}_n - \mu| \ge \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2}
$$

となる。具体的な数値を置いてみる。母標準偏差 $\sigma = 10$ の母集団から標本をとるとき、$|\bar{X}_n - \mu| \ge 2$ となる確率を $0.05$ 以下にしたい。チェビシェフの不等式から

$$
\frac{10^2}{n \cdot 2^2} = \frac{25}{n} \le 0.05 \iff n \ge 500
$$

と求められる。もし母集団が正規分布だとわかっていれば $1.96 \times 10/\sqrt{n} \le 2$ より $n \ge 97$ で足りるため、チェビシェフの不等式はかなり保守的な見積もりになる。その代わり、分布の正規性などを一切仮定せずに使える強みがある。

## 確率変数の収束を測る4つの基準

確率変数の列 $X_1, X_2, \dots$ が極限の確率変数 $X$ に近づくといっても、通常の数列と違って試行ごとに値が変動するため、「近づく」の意味を厳密に区別する必要がある。漸近理論では主に4つの収束モードを使い分ける。

1つ目は**確率収束**（$X_n \xrightarrow{p} X$）である。任意の $\varepsilon > 0$ に対して

$$
\lim_{n \to \infty} P(|X_n - X| \ge \varepsilon) = 0
$$

となるとき、$X_n$ は $X$ に確率収束するという。先ほどの $\bar{X}_n$ に対するチェビシェフの不等式で $n \to \infty$ とすれば右辺 $\sigma^2/(n\varepsilon^2) \to 0$ となるから、$\bar{X}_n \xrightarrow{p} \mu$ がそのまま示される。

2つ目は**分布収束**（$X_n \xrightarrow{d} X$ または法則収束）である。$X_n$ の累積分布関数 $F_n(x)$ が、$X$ の累積分布関数 $F(x)$ のすべての連続点 $x$ において

$$
\lim_{n \to \infty} F_n(x) = F(x)
$$

を満たすとき、$X_n$ は $X$ に分布収束するという。これは値そのものが近づくのではなく、確率分布の形が近づくことを表す。

3つ目は**二乗平均収束**（$X_n \xrightarrow{L^2} X$）であり、$\lim_{n \to \infty} E[(X_n - X)^2] = 0$ で定義される。4つ目は**概収束**（$X_n \xrightarrow{\text{a.s.}} X$、確率1での収束）であり、

$$
P\left(\lim_{n \to \infty} X_n = X\right) = 1
$$

を満たすことである。確率収束は各 $n$ で「ずれる確率」が $0$ に近づくことを要求するのに対し、概収束は一つの実現列 $X_1(\omega), X_2(\omega), \dots$ 全体を追ったときに普通の数列として $X(\omega)$ に収束する事象の確率が $1$ であることを要求する。

これら4つの収束には明確な強弱関係がある。二乗平均収束と概収束はいずれも確率収束を含意し、確率収束は分布収束を含意する。

$$
\text{二乗平均収束}\;(\xrightarrow{L^2}) \implies \text{確率収束}\;(\xrightarrow{p}) \implies \text{分布収束}\;(\xrightarrow{d})
$$

$$
\text{概収束}\;(\xrightarrow{\text{a.s.}}) \implies \text{確率収束}\;(\xrightarrow{p}) \implies \text{分布収束}\;(\xrightarrow{d})
$$

二乗平均収束から確率収束が従うことは、$(X_n - X)^2$ にマルコフの不等式を適用して $P(|X_n - X| \ge \varepsilon) \le E[(X_n - X)^2]/\varepsilon^2 \to 0$ とすれば一目でわかる。一方で二乗平均収束と概収束の間には一般に含意関係はない。

逆向きの矢印が成り立たないことも簡単な例で確認しておこう。まず $X \sim N(0, 1)$ に対して $X_n = -X$ とおくと、対称性から $X_n$ は常に $N(0, 1)$ に従うため $X_n \xrightarrow{d} X$ である。しかし $|X_n - X| = 2|X|$ は $0$ に近づかないので確率収束はしない。ただし、極限が定数 $c$ のときに限り、$X_n \xrightarrow{d} c$ と $X_n \xrightarrow{p} c$ は同値になる。次に $P(X_n = n) = 1/n^2$、$P(X_n = 0) = 1 - 1/n^2$ と定めると、任意の $\varepsilon > 0$ に対して $P(|X_n - 0| \ge \varepsilon) = 1/n^2 \to 0$ なので $X_n \xrightarrow{p} 0$ である。それでも $E[X_n^2] = n^2 \cdot (1/n^2) = 1 \not\to 0$ となり二乗平均収束しない。ごく小さな確率で極端に大きな値をとる場合、確率収束はしても二乗平均は収束しないのである。

## 標本平均が母平均に近づく大数の法則

$X_1, X_2, \dots$ が平均 $\mu$ をもつ独立同分布（i.i.d.）な確率変数列のとき、標本平均 $\bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i$ が $\mu$ に確率収束する（$\bar{X}_n \xrightarrow{p} \mu$）という定理を**大数の弱法則**、概収束する（$\bar{X}_n \xrightarrow{\text{a.s.}} \mu$）という定理を**大数の強法則**と呼ぶ。

分散 $\sigma^2 < \infty$ が存在する場合の大数の弱法則は、先ほどチェビシェフの不等式で証明したとおり $P(|\bar{X}_n - \mu| \ge \varepsilon) \le \sigma^2/(n\varepsilon^2) \to 0$ でただちに示される。実際はさらに強い条件のもとで分散の存在は不要であり、$E[|X_1|] < \infty$（期待値が有限に存在すること）だけで大数の強法則、したがって弱法則も成り立つことが知られている（コルモゴロフの定理）。

逆に期待値が存在しない場合には大数の法則は成立しない。前章で扱った標準コーシー分布から $n$ 個の独立標本をとって標本平均 $\bar{X}_n$ を作ると、特性関数の計算から $\bar{X}_n$ は元の $X_1$ とまったく同じ標準コーシー分布に従うことがわかる。標本を100万個に増やしても標本平均のばらつきは少しも縮まらない。大数の法則を使う背後には、母集団の期待値が有限であるという条件が静かに効いている。

## 標準化した和が正規分布に近づく中心極限定理

大数の法則によって $\bar{X}_n$ は $\mu$ に収束することがわかったが、有限の $n$ における誤差 $\bar{X}_n - \mu$ の大きさと分布の形までは教えてくれない。誤差に $\sqrt{n}$ を掛けて尺度を一定に保った統計量

$$
Z_n = \frac{\sqrt{n}(\bar{X}_n - \mu)}{\sigma} = \frac{\sum_{i=1}^{n} (X_i - \mu)}{\sqrt{n}\sigma}
$$

の極限分布を与えるのが**中心極限定理**である。$X_1, X_2, \dots$ が期待値 $\mu$、有限かつ正の分散 $\sigma^2$ をもつ独立同分布な確率変数列ならば、元の分布が離散型でも非対称な連続型でも、$n \to \infty$ のとき

$$
Z_n = \frac{\sqrt{n}(\bar{X}_n - \mu)}{\sigma} \xrightarrow{d} N(0, 1)
$$

が成り立つ。

積率母関数（MGF）が存在する場合について、この定理がなぜ成り立つのかを導出してみよう。標準化した確率変数 $U_i = (X_i - \mu)/\sigma$ を定義すると、$E[U_i] = 0$、$E[U_i^2] = V[U_i] = 1$ であり、$Z_n = \frac{1}{\sqrt{n}}\sum_{i=1}^n U_i$ と書ける。$U_i$ の積率母関数を $M_U(s) = E[e^{sU_1}]$ とすると、独立同分布性より $Z_n$ の積率母関数は

$$
M_{Z_n}(t) = E\left[\exp\left(\frac{t}{\sqrt{n}}\sum_{i=1}^{n} U_i\right)\right] = \prod_{i=1}^{n} E\left[\exp\left(\frac{t}{\sqrt{n}} U_i\right)\right] = \left\{M_U\left(\frac{t}{\sqrt{n}}\right)\right\}^n
$$

となる。ここで $M_U(s)$ を $s = 0$ の周りで2次までテイラー展開すると、$M_U(0) = 1$、$M_U'(0) = E[U_1] = 0$、$M_U''(0) = E[U_1^2] = 1$ より

$$
M_U(s) = 1 + 0 \cdot s + \frac{1}{2} \cdot 1 \cdot s^2 + o(s^2) = 1 + \frac{s^2}{2} + o(s^2)
$$

が得られる（$o(s^2)$ は $s \to 0$ のとき $s^2$ より速く $0$ に近づく剰余項）。これに $s = t/\sqrt{n}$ を代入して $n$ 乗すると、

$$
M_{Z_n}(t) = \left(1 + \frac{t^2}{2n} + o\left(\frac{1}{n}\right)\right)^n
$$

となる。$n \to \infty$ で極限 $(1 + c/n)^n \to e^c$ を用いれば、

$$
\lim_{n \to \infty} M_{Z_n}(t) = \exp\left(\frac{t^2}{2}\right)
$$

を得る。右辺は標準正規分布 $N(0, 1)$ の積率母関数にほかならない。積率母関数の収束は分布収束を含意する（より一般的にはMGFの代わりに特性関数 $\varphi(t) = E[e^{itU_1}]$ を用いれば、分散が有限であるだけでまったく同じ2次展開で証明できる）。展開の途中で元の分布の歪度や尖度に相当する3次以降の項はすべて $n^{-3/2}$ 以上の高次項に押し込められ、$n$ 乗したあとも極限で消えてしまう。だからこそ、元の分布の細かい形によらず必ず正規分布が現れるのである。

## 離散分布の正規近似と連続修正

中心極限定理の最も身近な応用が、二項分布とポアソン分布の正規近似である。二項確率変数 $X \sim \mathrm{Bin}(n, p)$ は独立なベルヌーイ確率変数 $n$ 個の和だから、$n$ が大きいとき（目安として $np \ge 5$ かつ $n(1 - p) \ge 5$）、平均 $np$、分散 $np(1 - p)$ の正規分布で近似できる。

$X \sim \mathrm{Bin}(100, 0.3)$ のときに $P(X \le 35)$ を計算してみよう。期待値は $\mu = 30$、分散は $\sigma^2 = 100 \times 0.3 \times 0.7 = 21$、標準偏差は $\sigma = \sqrt{21} \approx 4.5826$ である。そのまま $x = 35$ を標準化すると

$$
z = \frac{35 - 30}{4.5826} \approx 1.0911
$$

となり、標準正規分布表から $P(Z \le 1.0911) \approx 0.8624$ を得る。ところが正確な二項確率を計算すると $0.8839$ であり、約 $0.0215$ もの誤差が出ている。

このずれの原因は、離散分布の棒グラフを連続な密度曲線で置き換える際の端点の扱いにある。整数値 $k$ の確率 $P(X = k)$ は、ヒストグラムでは幅 $1$ の長方形 $[k - 0.5, k + 0.5]$ の面積として表される。したがって $X \le 35$ という事象の面積を連続曲線の下の面積で近似するには、長方形の右端である $35.5$ まで積分しなければならない。この調整を**連続修正**という。$35.5$ で標準化し直すと

$$
z = \frac{35.5 - 30}{4.5826} \approx 1.2002
$$

となり、$P(Z \le 1.2002) \approx 0.8850$ を得る。正確値 $0.8839$ との差は $0.0011$ まで大きく縮まる。離散変数の確率 $P(a \le X \le b)$ を近似する際は $P(a - 0.5 \le Y \le b + 0.5)$、$P(X \ge a)$ なら $P(Y \ge a - 0.5)$ と端を $0.5$ 広げるのが原則である。

ポアソン分布 $Y \sim \mathrm{Po}(\lambda)$ も、$\lambda$ が正の整数なら独立な $\mathrm{Po}(1)$ の $\lambda$ 個の和とみなせるため、$\lambda$ が大きいとき（目安として $\lambda \ge 20$）に正規分布 $N(\lambda, \lambda)$ で近似できる。$Y \sim \mathrm{Po}(25)$ で $P(Y \ge 30)$ を求めるなら、平均 $25$、標準偏差 $\sqrt{25} = 5$ に連続修正を施して $Y \ge 29.5$ とし、

$$
z = \frac{29.5 - 25}{5} = 0.90, \qquad P(Z \ge 0.90) = 1 - 0.8159 = 0.1841
$$

を得る（正確なポアソン確率は $0.1821$、連続修正なしの $z = 1.00$ では $0.1587$）。

## 極限の中で演算をつなぐスラツキーの定理

中心極限定理によって $\frac{\sqrt{n}(\bar{X}_n - \mu)}{\sigma} \xrightarrow{d} N(0, 1)$ が得られたとしても、実際のデータ分析では母標準偏差 $\sigma$ は未知である。そこで $\sigma$ を標本不偏標準偏差 $s_n = \sqrt{\frac{1}{n - 1}\sum_{i=1}^n (X_i - \bar{X}_n)^2}$ で置き換えた統計量 $\frac{\sqrt{n}(\bar{X}_n - \mu)}{s_n}$ がやはり $N(0, 1)$ に分布収束するかどうかを確かめたい。

一般には $X_n \xrightarrow{d} X$ と $Y_n \xrightarrow{d} Y$ から $X_n + Y_n \xrightarrow{d} X + Y$ や $X_n / Y_n \xrightarrow{d} X / Y$ は言えない（同時分布の情報がないため）。しかし片方が定数 $c$ に確率収束するならば、極限と四則演算を安全に組み合わせられる。これが**スラツキーの定理**である。

$X_n \xrightarrow{d} X$ かつ $Y_n \xrightarrow{p} c$（$c$ は定数）が成り立つとき、次がすべて成り立つ。

$$
X_n + Y_n \xrightarrow{d} X + c, \qquad X_n Y_n \xrightarrow{d} c X, \qquad \frac{X_n}{Y_n} \xrightarrow{d} \frac{X}{c} \quad (c \neq 0)
$$

もう一つよく使う補助定理が連続写像定理であり、連続関数 $g$ に対して $X_n \xrightarrow{p} X$ ならば $g(X_n) \xrightarrow{p} g(X)$（分布収束についても同様）が成り立つ。

これらを組み合わせて、母集団が正規分布でないときの標準化統計量を確認しよう。$s_n^2$ は大数の法則から $\sigma^2$ に確率収束する。平方根は正の実数上で連続なので、連続写像定理より $s_n \xrightarrow{p} \sigma$、すなわち $Y_n = s_n / \sigma \xrightarrow{p} 1$ である。一方、中心極限定理より $X_n = \frac{\sqrt{n}(\bar{X}_n - \mu)}{\sigma} \xrightarrow{d} N(0, 1)$ である。したがってスラツキーの定理を商 $X_n / Y_n$ に適用すると

$$
\frac{\sqrt{n}(\bar{X}_n - \mu)}{s_n} = \frac{\sqrt{n}(\bar{X}_n - \mu) / \sigma}{s_n / \sigma} \xrightarrow{d} \frac{N(0, 1)}{1} = N(0, 1)
$$

が保証される。標本サイズが大きければ、母集団の正規性を仮定できなくても、未知の $\sigma$ を $s_n$ で置き換えたまま正規近似で区間推定や検定を行える理論的根拠がここにある。

## 非線形変換の漸近分布を求めるデルタ法

標本平均 $\bar{X}_n$ そのものではなく、その逆数 $1/\bar{X}_n$ や対数 $\ln \bar{X}_n$、あるいはオッズ $\hat{p}_n / (1 - \hat{p}_n)$ のような非線形変換の漸近分布を知りたい場面が統計推測では頻出する。これを系統的に計算する手法が**デルタ法**である。

確率変数列 $T_n$ が定数 $\theta$ の周りで漸近正規性

$$
\sqrt{n}(T_n - \theta) \xrightarrow{d} N(0, \sigma^2)
$$

を満たすとする。このとき $T_n \xrightarrow{p} \theta$ が従う。関数 $g$ が $\theta$ で微分可能かつ $g'(\theta) \neq 0$ であるとき、$g(T_n)$ を $\theta$ の周りで1次テイラー展開すると

$$
g(T_n) \approx g(\theta) + g'(\theta)(T_n - \theta)
$$

となる。より厳密には平均値の定理より $T_n$ と $\theta$ の間のある点 $\tilde{\theta}_n$ を用いて $g(T_n) - g(\theta) = g'(\tilde{\theta}_n)(T_n - \theta)$ と書ける。両辺に $\sqrt{n}$ を掛けると

$$
\sqrt{n}\{g(T_n) - g(\theta)\} = g'(\tilde{\theta}_n) \cdot \sqrt{n}(T_n - \theta)
$$

ここで $T_n \xrightarrow{p} \theta$ より $\tilde{\theta}_n \xrightarrow{p} \theta$、$g'$ が $\theta$ で連続なら $g'(\tilde{\theta}_n) \xrightarrow{p} g'(\theta)$ となる。よってスラツキーの定理により、1変数のデルタ法

$$
\sqrt{n}\{g(T_n) - g(\theta)\} \xrightarrow{d} N\left(0,\; \sigma^2 \{g'(\theta)\}^2\right)
$$

が導かれる。なお $g'(\theta) = 0$ となる特異点では1次の項が消えてしまうため、2次微分まで展開してカイ二乗分布に結びつける2次デルタ法が必要になる。

具体例で計算してみよう。指数分布 $\mathrm{Exp}(\lambda)$ からの独立標本 $X_1, \dots, X_n$ について、$E[X_i] = 1/\lambda = \mu$、$V[X_i] = 1/\lambda^2 = \mu^2$ である。中心極限定理より $\sqrt{n}(\bar{X}_n - \mu) \xrightarrow{d} N(0, \mu^2)$ となる。ここでレートパラメータ $\lambda = 1/\mu$ を $\hat{\lambda}_n = 1/\bar{X}_n$ で推定するときの漸近分布を求めたい。変換関数を $g(x) = 1/x$ とおくと $g'(x) = -1/x^2$ なので、$g'(\mu) = -1/\mu^2 = -\lambda^2$ である。デルタ法に代入すると、漸近分散は

$$
\mu^2 \{g'(\mu)\}^2 = \frac{1}{\lambda^2} \cdot (-\lambda^2)^2 = \lambda^2
$$

となり、$\sqrt{n}(\hat{\lambda}_n - \lambda) \xrightarrow{d} N(0, \lambda^2)$ が得られる。

複数の推定量 $\mathbf{T}_n = (T_{n1}, \dots, T_{nk})^\top$ が $\sqrt{n}(\mathbf{T}_n - \boldsymbol{\theta}) \xrightarrow{d} N_k(\mathbf{0}, \Sigma)$ に従う場合にも、同じ1次テイラー展開から多変数デルタ法が導かれる。スカラー値関数 $g(\mathbf{t})$ の勾配ベクトルを $\nabla g(\boldsymbol{\theta}) = \left(\frac{\partial g}{\partial t_1}, \dots, \frac{\partial g}{\partial t_k}\right)^\top\Big|_{\mathbf{t}=\boldsymbol{\theta}}$ とおくと、

$$
\sqrt{n}\{g(\mathbf{T}_n) - g(\boldsymbol{\theta})\} \xrightarrow{d} N\left(0,\; \nabla g(\boldsymbol{\theta})^\top \Sigma \nabla g(\boldsymbol{\theta})\right)
$$

が成り立つ。たとえば互いに独立な2つの標本平均 $\bar{X}_n$（母平均 $\mu_X$、母分散 $\sigma_X^2$）と $\bar{Y}_n$（母平均 $\mu_Y \neq 0$、母分散 $\sigma_Y^2$）の比 $R_n = \bar{X}_n / \bar{Y}_n$ を考える。$g(x, y) = x / y$ の勾配ベクトルは $\nabla g(\mu_X, \mu_Y) = (1/\mu_Y,\; -\mu_X / \mu_Y^2)^\top$ であり、独立性より $\Sigma = \mathrm{diag}(\sigma_X^2, \sigma_Y^2)$ であるから、漸近分散は

$$
\nabla g^\top \Sigma \nabla g = \left(\frac{1}{\mu_Y}\right)^2 \sigma_X^2 + \left(-\frac{\mu_X}{\mu_Y^2}\right)^2 \sigma_Y^2 = \frac{\sigma_X^2}{\mu_Y^2} + \frac{\mu_X^2 \sigma_Y^2}{\mu_Y^4}
$$

と求まる。

デルタ法の応用として知られるのが**分散安定化変換**である。ポアソン分布 $\mathrm{Po}(\lambda)$ の標本平均 $\bar{X}_n$ は $\sqrt{n}(\bar{X}_n - \lambda) \xrightarrow{d} N(0, \lambda)$ に従い、漸近分散が未知の母数 $\lambda$ に依存する。ここで関数 $g$ をうまく選んで漸近分散 $\lambda \{g'(\lambda)\}^2$ が $\lambda$ によらない定数 $c^2$ になるようにしたい。微分方程式 $g'(\lambda) = c / \sqrt{\lambda}$ を積分すると $g(\lambda) = 2c\sqrt{\lambda}$ を得る。$c = 1/2$ と選べば平方根変換 $g(x) = \sqrt{x}$ が導かれ、$g'(\lambda) = \frac{1}{2\sqrt{\lambda}}$ より

$$
\sqrt{n}\left(\sqrt{\bar{X}_n} - \sqrt{\lambda}\right) \xrightarrow{d} N\left(0,\; \lambda \cdot \frac{1}{4\lambda}\right) = N\left(0,\; \frac{1}{4}\right)
$$

となる。$\lambda = 4$ であっても $\lambda = 100$ であっても、$\sqrt{\bar{X}_n}$ の漸近分散は常に $1/(4n)$ で一定になる。同様に二項比率 $\hat{p}_n$ では漸近分散が $p(1 - p)$ なので、$g'(p) = \frac{1}{2\sqrt{p(1 - p)}}$ を積分して得られる逆正弦変換 $g(p) = \arcsin\sqrt{p}$ を施せば、

$$
\sqrt{n}\left(\arcsin\sqrt{\hat{p}_n} - \arcsin\sqrt{p}\right) \xrightarrow{d} N\left(0,\; \frac{1}{4}\right)
$$

と母数 $p$ に依存しない一定の漸近分散が得られる。

## 確認問題

### 問題1
ある工場で製造される部品の不良率は $p = 0.2$ である。独立に $n = 400$ 個を検査したときの不良個数を $X$ とする。
1. チェビシェフの不等式を用いて、$P(|X - 80| \ge 16)$ の上界を求めよ。
2. 連続修正を用いた正規近似により、$P(X \ge 90)$ を求めよ（標準正規分布の上側確率として $P(Z \ge 1.19) \approx 0.1170$、$P(Z \ge 1.25) \approx 0.1056$ を用いてよい）。

### 問題2
確率変数列 $X_n$ と定数 $c$ に関する次の記述の正誤を判定し、理由を簡潔に述べよ。
1. $X_n \xrightarrow{d} 3$ ならば、$X_n \xrightarrow{p} 3$ が成り立つ。
2. $X_n \xrightarrow{p} 0$ ならば、必ず $\lim_{n \to \infty} E[X_n^2] = 0$ が成り立つ。
3. $U_n \xrightarrow{d} N(0, 1)$ かつ $V_n \xrightarrow{p} 2$ のとき、$U_n / V_n + 1$ は $N(1, 1/4)$ に分布収束する。

### 問題3
独立同分布なベルヌーイ確率変数 $X_1, \dots, X_n \sim \mathrm{Bern}(p)$（$0 < p < 1$）から標本比率 $\hat{p}_n = \bar{X}_n$ を計算する。
1. デルタ法を用いて、オッズの推定量 $\hat{\omega}_n = \frac{\hat{p}_n}{1 - \hat{p}_n}$ について $\sqrt{n}\left(\hat{\omega}_n - \frac{p}{1 - p}\right)$ の漸近分布を求めよ。
2. さらに対数オッズ $\ln\left(\frac{\hat{p}_n}{1 - \hat{p}_n}\right)$ について、$\sqrt{n}\left\{\ln\left(\frac{\hat{p}_n}{1 - \hat{p}_n}\right) - \ln\left(\frac{p}{1 - p}\right)\right\}$ の漸近分散を求めよ。

## 確認問題の解答

### 解答1
1. $X \sim \mathrm{Bin}(400, 0.2)$ より、期待値は $\mu = 400 \times 0.2 = 80$、分散は $\sigma^2 = 400 \times 0.2 \times 0.8 = 64$（標準偏差 $\sigma = 8$）である。チェビシェフの不等式に $\varepsilon = 16$ を代入すると
   $$
   P(|X - 80| \ge 16) \le \frac{64}{16^2} = \frac{64}{256} = 0.25
   $$
2. 連続修正を施すと $P(X \ge 90) \approx P(Y \ge 89.5)$（$Y \sim N(80, 64)$）となる。標準化すると
   $$
   z = \frac{89.5 - 80}{8} = \frac{9.5}{8} = 1.1875 \approx 1.19
   $$
   よって $P(X \ge 90) \approx P(Z \ge 1.19) \approx 0.1170$ を得る（連続修正を行わない場合は $z = 10/8 = 1.25$ となり $0.1056$ と過小評価される）。

### 解答2
1. 正しい。一般に分布収束は確率収束より弱いが、極限が定数 $c$ のときに限って $X_n \xrightarrow{d} c$ と $X_n \xrightarrow{p} c$ は同値になる。
2. 誤り。確率収束は二乗平均収束を含意しない。たとえば $P(X_n = n) = 1/n^2$、$P(X_n = 0) = 1 - 1/n^2$ とすると $X_n \xrightarrow{p} 0$ だが $E[X_n^2] = 1 \not\to 0$ となる。
3. 正しい。スラツキーの定理より $U_n / V_n \xrightarrow{d} Z / 2 \sim N(0, 1/4)$（$Z \sim N(0, 1)$）であり、さらに定数 $1$ を加えて $U_n / V_n + 1 \xrightarrow{d} N(1, 1/4)$ となる。

### 解答3
1. 中心極限定理より $\sqrt{n}(\hat{p}_n - p) \xrightarrow{d} N(0, p(1 - p))$ である。$g(p) = \frac{p}{1 - p}$ を微分すると、商の微分公式から
   $$
   g'(p) = \frac{1 \cdot (1 - p) - p \cdot (-1)}{(1 - p)^2} = \frac{1}{(1 - p)^2}
   $$
   デルタ法より漸近分散は $p(1 - p)\{g'(p)\}^2 = \frac{p}{(1 - p)^3}$ となり、
   $$
   \sqrt{n}\left(\hat{\omega}_n - \frac{p}{1 - p}\right) \xrightarrow{d} N\left(0,\; \frac{p}{(1 - p)^3}\right)
   $$
2. $h(p) = \ln\left(\frac{p}{1 - p}\right) = \ln p - \ln(1 - p)$ を微分すると
   $$
   h'(p) = \frac{1}{p} + \frac{1}{1 - p} = \frac{1}{p(1 - p)}
   $$
   したがって漸近分散は
   $$
   p(1 - p)\{h'(p)\}^2 = p(1 - p) \cdot \frac{1}{p^2(1 - p)^2} = \frac{1}{p(1 - p)}
   $$
   となる。この結果は第9章でオッズ比の信頼区間を構成する際にそのまま活用する。

[前の章へ](06_continuous_and_sampling_distributions.md) | [目次へ](../README.md) | [次の章へ](08_estimation_basics.md) | [公式早見表](../appendix/formula_reference.md)
