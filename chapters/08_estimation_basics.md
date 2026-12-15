# 第8章 統計的推定の基礎

正規母集団 $N(\mu, \sigma^2)$ から得られた $n = 5$ 個のデータを使って母分散 $\sigma^2$ を1つの数値で当てたいとする。偏差平方和を $S = \sum_{i=1}^{5}(X_i - \bar{X})^2$ と書いたとき、教科書でよく見るのは自由度 $n - 1 = 4$ で割る不偏分散 $s^2 = S/4$ であり、最尤法からは標本サイズ $n = 5$ で割る標本分散 $S/5$ が現れる。ところが「真の $\sigma^2$ からの二乗誤差の期待値を最小にする」という基準で比べると、実はどちらよりも $n + 1 = 6$ で割る $S/6$ の方が成績が良い。母集団の未知のパラメータをデータから1つの値で推定する点推定では、「良い推定量」の基準が1つではない。その基準と代表的な構成法を順に解き明かしていく。

## 推定量の良さを測る基準と平均二乗誤差

未知の母数 $\theta$ を含む分布から得られた標本 $\mathbf{X} = (X_1, \dots, X_n)$ の関数として構成された統計量 $\hat{\theta} = T(\mathbf{X})$ を**点推定量**（具体的なデータ値を代入した結果を点推定値）という。推定量の性能を評価するための基本指標には、有限標本での性質と大標本での性質がある。

有限の標本サイズ $n$ でまず問われるのが**不偏性**である。任意の $\theta$ に対して

$$
E[\hat{\theta}] = \theta
$$

が成り立つとき、$\hat{\theta}$ は不偏推定量であるという。差 $\mathrm{Bias}(\hat{\theta}) = E[\hat{\theta}] - \theta$ をバイアス（偏り）と呼ぶ。平均的に真の値と一致していても、個々の推定値が大きくぶれるなら使いにくい。そこで推定値と真の母数との距離の二乗平均をとった**平均二乗誤差**（MSE）

$$
\mathrm{MSE}(\hat{\theta}) = E\left[(\hat{\theta} - \theta)^2\right]
$$

が総合的な精度指標として用いられる。$\hat{\theta} - \theta = (\hat{\theta} - E[\hat{\theta}]) + (E[\hat{\theta}] - \theta)$ と分割して二乗を展開すると、交差項の期待値は $2(E[\hat{\theta}] - \theta) E[\hat{\theta} - E[\hat{\theta}]] = 0$ で消える。その結果、次の分解公式が得られる。

$$
\begin{aligned}
\mathrm{MSE}(\hat{\theta}) &= E\left[(\hat{\theta} - E[\hat{\theta}])^2\right] + \left(E[\hat{\theta}] - \theta\right)^2 \\
&= V[\hat{\theta}] + \left\{\mathrm{Bias}(\hat{\theta})\right\}^2
\end{aligned}
$$

冒頭に挙げた母分散 $\sigma^2$ の推定量 $\hat{\sigma}_c^2 = c S$（$c > 0$ は定数）のMSEを具体的に比べてみよう。正規標本では $S/\sigma^2 \sim \chi^2(n - 1)$ なので、$E[S] = (n - 1)\sigma^2$、$V[S] = 2(n - 1)\sigma^4$ である。よって

$$
\mathrm{Bias}(\hat{\sigma}_c^2) = \{c(n - 1) - 1\}\sigma^2, \qquad V[\hat{\sigma}_c^2] = 2c^2(n - 1)\sigma^4
$$

となり、MSEは

$$
\mathrm{MSE}(\hat{\sigma}_c^2) = \left[2c^2(n - 1) + \{c(n - 1) - 1\}^2\right]\sigma^4
$$

と書ける。中括弧の中を $c$ で微分して $0$ とおくと

$$
4c(n - 1) + 2(n - 1)\{c(n - 1) - 1\} = 0 \implies c(n + 1) = 1 \implies c = \frac{1}{n + 1}
$$

が得られる。$n = 5$ で3つの推定量を並べて計算すると違いがはっきりする。

| 推定量 | 係数 $c$ | $\mathrm{Bias}^2 / \sigma^4$ | $\mathrm{分散} / \sigma^4$ | $\mathrm{MSE} / \sigma^4$ |
| :--- | :--- | :--- | :--- | :--- |
| 不偏分散 $S/4$ | $1/4$ | $0$ | $8/16 = 0.500$ | $0.500$ |
| 標本分散 $S/5$ | $1/5$ | $(-1/5)^2 = 0.040$ | $8/25 = 0.320$ | $0.360$ |
| MSE最小 $S/6$ | $1/6$ | $(-1/3)^2 = 0.111$ | $8/36 = 0.222$ | $0.333$ |

分母を $4$ から $6$ へ大きくすると負のバイアスが生じるものの、分散の減少幅がバイアス二乗の増加幅を上回るため、トータルのMSEは $0.500\sigma^4$ から $0.333\sigma^4$ まで下がる。この現象がバイアスと分散のトレードオフであり、のちの正則化回帰（第19章）でも同じ構造が再登場する。

標本サイズ $n$ を大きくしたときの基準としては、**一致性**と**漸近正規性**が用いられる。任意の $\theta$ で $n \to \infty$ のとき $\hat{\theta}_n \xrightarrow{p} \theta$ となれば一致推定量である。MSEの分解から、$\mathrm{Bias}(\hat{\theta}_n) \to 0$ かつ $V[\hat{\theta}_n] \to 0$ ならば二乗平均収束が成り立つので、一致性も保証される（上の3つの分散推定量はいずれも一致推定量である）。さらに定数 $v(\theta) > 0$ が存在して $\sqrt{n}(\hat{\theta}_n - \theta) \xrightarrow{d} N(0, v(\theta))$ となるとき漸近正規性をもつといい、$v(\theta)$ を漸近分散と呼ぶ。

## データを要約しても情報が失われない十分統計量

標本が100個あるとき、母数 $\theta$ を推定するために100個すべての数値を持ち歩く必要があるのか、それとも合計や最大値といった少数の要約量だけで足りるのかを考えたい。

成功確率 $p$ のベルヌーイ試行を3回行い、合計成功回数 $T = X_1 + X_2 + X_3$ が $2$ だったとする。この条件のもとで、個々の結果が $(1, 0, 1)$ であった条件付き確率を計算すると、

$$
P(X_1 = 1, X_2 = 0, X_3 = 1 \mid T = 2) = \frac{p^2(1 - p)}{\binom{3}{2}p^2(1 - p)} = \frac{1}{3}
$$

となり、未知母数 $p$ がきれいに約分されて消える。他の並び $(1, 1, 0)$ や $(0, 1, 1)$ でも同じ $1/3$ である。つまり合計 $T$ さえわかれば、どの順番で成功したかという追加情報は $p$ について何も教えてくれない。

一般に、統計量 $T(\mathbf{X})$ を与えたときの標本 $\mathbf{X}$ の条件付き分布が未知母数 $\theta$ に依存しないとき、$T(\mathbf{X})$ を $\theta$ に対する**十分統計量**という。毎回条件付き分布を定義から計算するのは手間だが、次の**ネイマン・フィッシャーの分解定理**を使えば同時確率（密度）関数の形を見るだけで判定できる。

標本 $\mathbf{X}$ の同時確率（密度）関数 $f(\mathbf{x}; \theta)$ が、$T(\mathbf{x})$ と $\theta$ に依存する非負関数 $g(T(\mathbf{x}); \theta)$ と、$\theta$ を含まない非負関数 $h(\mathbf{x})$ の積

$$
f(\mathbf{x}; \theta) = g(T(\mathbf{x}); \theta) \, h(\mathbf{x})
$$

と分解できることが、$T(\mathbf{X})$ が $\theta$ の十分統計量であるための必要十分条件である。

いくつか代表的な分布に分解定理を適用してみよう。ポアソン分布 $\mathrm{Po}(\lambda)$ の独立標本 $X_1, \dots, X_n$ の同時確率関数は

$$
f(\mathbf{x}; \lambda) = \prod_{i=1}^{n} \frac{\lambda^{x_i} e^{-\lambda}}{x_i!} = \underbrace{\left(\lambda^{\sum_{i=1}^{n} x_i} e^{-n\lambda}\right)}_{g(T(\mathbf{x});\, \lambda)} \cdot \underbrace{\left(\frac{1}{\prod_{i=1}^{n} x_i!}\right)}_{h(\mathbf{x})}
$$

と書けるから、合計 $T = \sum_{i=1}^n X_i$ が $\lambda$ の十分統計量である。正規分布 $N(\mu, \sigma^2)$（両母数未知）では指数部の平方和を $\sum x_i^2 - 2\mu \sum x_i + n\mu^2$ と展開できるため、ペア $(\sum X_i, \sum X_i^2)$（または同値な $(\bar{X}, s^2)$）が $(\mu, \sigma^2)$ の結合十分統計量になる。一様分布 $U(0, \theta)$ では台の範囲を表す指示関数 $I(\cdot)$ を忘れずに書くと、

$$
f(\mathbf{x}; \theta) = \prod_{i=1}^{n} \frac{1}{\theta} I(0 < x_i < \theta) = \underbrace{\frac{1}{\theta^n} I(x_{(n)} < \theta)}_{g(x_{(n)};\, \theta)} \cdot \underbrace{I(x_{(1)} > 0)}_{h(\mathbf{x})}
$$

となり、標本最大値 $X_{(n)}$ が $\theta$ の十分統計量であるとわかる。

十分統計量が推定量の精度向上に直結することを示すのが**ラオ・ブラックウェルの定理**である。$\hat{\theta}$ を $\theta$ の任意の不偏推定量、$T$ を十分統計量とするとき、条件付き期待値 $\hat{\theta}^* = E[\hat{\theta} \mid T]$ は $T$ だけの関数として計算可能な統計量（条件付き分布が $\theta$ によらないため）であり、繰り返し期待値の法則より $E[\hat{\theta}^*] = E[\hat{\theta}] = \theta$ と不偏性を保つ。さらに全分散の公式

$$
V[\hat{\theta}] = V\left[E[\hat{\theta} \mid T]\right] + E\left[V[\hat{\theta} \mid T]\right] = V[\hat{\theta}^*] + E\left[V[\hat{\theta} \mid T]\right] \ge V[\hat{\theta}^*]
$$

より、$\hat{\theta}$ がもともと $T$ だけの関数でない限り分散は厳密に小さくなる。

具体例を1つ追ってみよう。ポアソン分布 $\mathrm{Po}(\lambda)$ の標本 $X_1, \dots, X_n$ から $\tau(\lambda) = P(X_1 = 0) = e^{-\lambda}$ を不偏推定したい。素朴な不偏推定量として1番目のデータだけを見る $\delta = I(X_1 = 0)$ を選ぶと、$E[\delta] = e^{-\lambda}$ だが他の $n - 1$ 個のデータを捨てており分散が大きい。そこで十分統計量 $T = \sum_{i=1}^n X_i$ で条件付けを行う。独立なポアソン変数の和を与えたときの条件付き分布は二項分布 $\mathrm{Bin}(t, 1/n)$ になる（第5章確認問題2と同じ構造）から、

$$
\delta^*(T) = E[I(X_1 = 0) \mid T] = P(X_1 = 0 \mid T) = \left(1 - \frac{1}{n}\right)^T
$$

という改良された不偏推定量が自動的に導かれる。

## 推定精度の限界を定めるフィッシャー情報量とクラメール・ラオの不等式

不偏推定量の中で分散をどこまで小さくできるのか。その理論的な下限を与えるのがフィッシャー情報量とクラメール・ラオの不等式である。

確率（密度）関数 $f(x; \theta)$ について、対数密度を母数 $\theta$ で偏微分した関数

$$
S(x; \theta) = \frac{\partial}{\partial \theta} \ln f(x; \theta) = \frac{f'(x; \theta)}{f(x; \theta)}
$$

をスコア関数と呼ぶ。以下では、台の領域が $\theta$ に依存せず積分記号と $\theta$ の微分を交換できるなどの正則条件を仮定する。全確率の和が1である恒等式 $\int f(x; \theta)\,dx = 1$ の両辺を $\theta$ で微分すると、

$$
0 = \int \frac{\partial f(x; \theta)}{\partial \theta}\,dx = \int \frac{\partial \ln f(x; \theta)}{\partial \theta} f(x; \theta)\,dx = E[S(X; \theta)]
$$

となり、スコア関数の期待値は常に $0$ である。スコア関数の分散を**フィッシャー情報量** $I(\theta)$ と定義する。

$$
I(\theta) = V[S(X; \theta)] = E\left[\left(\frac{\partial \ln f(X; \theta)}{\partial \theta}\right)^2\right]
$$

さらに $E[S(X; \theta)] = 0$ の両辺をもう一度 $\theta$ で微分してみよう。積の微分公式を使うと

$$
0 = \int \left\{\frac{\partial^2 \ln f}{\partial \theta^2} f + \frac{\partial \ln f}{\partial \theta} \frac{\partial f}{\partial \theta}\right\}dx = E\left[\frac{\partial^2 \ln f(X; \theta)}{\partial \theta^2}\right] + E\left[\left(\frac{\partial \ln f(X; \theta)}{\partial \theta}\right)^2\right]
$$

となる。これより計算しやすい別表現

$$
I(\theta) = -E\left[\frac{\partial^2 \ln f(X; \theta)}{\partial \theta^2}\right]
$$

が導かれる。対数尤度の曲率（下に凸の鋭さ）が大きいほど情報量が大きく、母数 $\theta$ を精度よく特定できるという幾何学的な意味をもつ。大きさ $n$ の独立同分布標本 $\mathbf{X} = (X_1, \dots, X_n)$ では対数同時密度が和になるため、全体のフィッシャー情報量は加法性をもち $I_n(\theta) = n I(\theta)$ となる。

ここで $\hat{\theta} = T(\mathbf{X})$ を任意の不偏推定量とする。$E[\hat{\theta}] = \int T(\mathbf{x}) f(\mathbf{x}; \theta)\,d\mathbf{x} = \theta$ の両辺を $\theta$ で微分すると、

$$
1 = \int T(\mathbf{x}) \frac{\partial \ln f(\mathbf{x}; \theta)}{\partial \theta} f(\mathbf{x}; \theta)\,d\mathbf{x} = E\left[\hat{\theta} S_n(\mathbf{X}; \theta)\right]
$$

$E[S_n(\mathbf{X}; \theta)] = 0$ なので右辺は共分散 $\mathrm{Cov}(\hat{\theta}, S_n(\mathbf{X}; \theta))$ に等しい。相関係数の二乗が $1$ 以下であること（コーシー・シュワルツの不等式）を適用すると、

$$
1 = \left\{\mathrm{Cov}(\hat{\theta}, S_n(\mathbf{X}; \theta))\right\}^2 \le V[\hat{\theta}] \, V[S_n(\mathbf{X}; \theta)] = V[\hat{\theta}] \, n I(\theta)
$$

となり、**クラメール・ラオの不等式**が得られる。

$$
V[\hat{\theta}] \ge \frac{1}{n I(\theta)}
$$

右辺をクラメール・ラオの下限という。すべての $\theta$ でこの下限を達成する不偏推定量を**有効推定量**と呼び、有効推定量が存在すればそれは必然的にすべての不偏推定量の中で最小の分散をもつ一様最小分散不偏推定量（UMVUE）になる。

ポアソン分布 $\mathrm{Po}(\lambda)$ で具体的に計算してみよう。$\ln f(x; \lambda) = x\ln\lambda - \lambda - \ln(x!)$ を $\lambda$ で2回微分すると

$$
\frac{\partial \ln f}{\partial \lambda} = \frac{x}{\lambda} - 1, \qquad \frac{\partial^2 \ln f}{\partial \lambda^2} = -\frac{x}{\lambda^2}
$$

したがって $I(\lambda) = -E[-X/\lambda^2] = \lambda/\lambda^2 = 1/\lambda$ となり、クラメール・ラオの下限は $\frac{1}{n(1/\lambda)} = \frac{\lambda}{n}$ である。標本平均 $\bar{X}$ は不偏かつ $V[\bar{X}] = \lambda/n$ なので下限をぴったり達成する。よって $\bar{X}$ は $\lambda$ の有効推定量であり UMVUE である。

なお、クラメール・ラオの下限を達成する推定量が存在しない場合でも UMVUE は存在しうる。また一様分布 $U(0, \theta)$ のように台が $\theta$ に依存する分布では積分と微分の交換ができず正則条件が破れるため、この不等式は適用できない（実際に $U(0, \theta)$ の不偏推定量 $\frac{n+1}{n}X_{(n)}$ の分散は $\frac{\theta^2}{n(n+2)}$ となり、$1/n$ より速い $1/n^2$ のオーダーで減少する）。

## 標本モーメントから解くモーメント法

推定量を具体的に作り出す古典的かつ手軽な方法が**モーメント法**である。未知母数が $k$ 個あるとき、分布の1次から $k$ 次までの母モーメント $\mu_r'(\theta_1, \dots, \theta_k) = E[X^r]$ を、データから計算した標本モーメント $m_r' = \frac{1}{n}\sum_{i=1}^n X_i^r$ に等置して連立方程式を解く。

ガンマ分布 $\mathrm{Ga}(\alpha, \beta)$（レート表記）を例にとる。1次母モーメントは $E[X] = \alpha/\beta$、母分散は $E[X^2] - (E[X])^2 = \alpha/\beta^2$ である。これらを標本平均 $\bar{x}$ と標本分散 $m_2 = \frac{1}{n}\sum_{i=1}^n (x_i - \bar{x})^2$ に等置すると、

$$
\frac{\hat{\alpha}}{\hat{\beta}} = \bar{x}, \qquad \frac{\hat{\alpha}}{\hat{\beta}^2} = m_2
$$

1つ目の式を2つ目の式で割ると $\hat{\beta} = \bar{x} / m_2$ となり、これを戻して $\hat{\alpha} = \bar{x}^2 / m_2$ が求まる。たとえば観測データから $\bar{x} = 6$、$m_2 = 12$ が得られたなら、$\hat{\beta} = 6/12 = 0.5$、$\hat{\alpha} = 36/12 = 3$ と四則演算だけで推定できる。ガンマ分布の最尤方程式はディガンマ関数を含み手計算では解けないが、モーメント法なら即座に一致推定量が得られる。

## 尤度を最大化する最尤法と最小二乗法とのつながり

現代の推測統計で最も標準的に用いられる構成法が**最尤法**である。観測データ $\mathbf{x} = (x_1, \dots, x_n)$ を固定した上で、同時確率（密度）関数を未知母数 $\theta$ の関数とみなしたものを尤度関数 $L(\theta) = \prod_{i=1}^n f(x_i; \theta)$ と呼ぶ。今手元にあるデータが最も起こりやすくなるような $\theta$、すなわち $L(\theta)$ を最大にする $\hat{\theta}_{\mathrm{MLE}}$ を**最尤推定量**（MLE）とする。

積のままでは微分しにくいため、単調増加関数である自然対数をとった対数尤度関数

$$
\ell(\theta) = \ln L(\theta) = \sum_{i=1}^{n} \ln f(x_i; \theta)
$$

を最大化するのが定石である。内点で最大値をとるなら、スコア方程式 $\ell'(\theta) = 0$ を解けばよい。代表的な分布で確認しよう。

まず指数分布 $\mathrm{Exp}(\lambda)$（密度 $f(x; \lambda) = \lambda e^{-\lambda x}$）の対数尤度は

$$
\ell(\lambda) = n \ln \lambda - \lambda \sum_{i=1}^{n} x_i
$$

微分して $0$ とおくと $\ell'(\lambda) = \frac{n}{\lambda} - \sum_{i=1}^n x_i = 0$ より $\hat{\lambda}_{\mathrm{MLE}} = \frac{n}{\sum x_i} = \frac{1}{\bar{x}}$ を得る。2階微分 $\ell''(\lambda) = -n/\lambda^2 < 0$ より確かに最大値である。同様にポアソン分布 $\mathrm{Po}(\lambda)$ では $\hat{\lambda}_{\mathrm{MLE}} = \bar{x}$、正規分布 $N(\mu, \sigma^2)$ では $\mu$ と $\sigma^2$ の偏微分を連立させて

$$
\hat{\mu}_{\mathrm{MLE}} = \bar{x}, \qquad \hat{\sigma}_{\mathrm{MLE}}^2 = \frac{1}{n}\sum_{i=1}^{n} (x_i - \bar{x})^2
$$

が導かれる。母分散の最尤推定量は $n - 1$ ではなく $n$ で割るため有限標本ではわずかにバイアスをもつが、$n$ が大きくなればバイアスは消える。

ただし、すべての問題で $\ell'(\theta) = 0$ が解を与えるわけではない。一様分布 $U(0, \theta)$ の尤度関数は $L(\theta) = \theta^{-n} I(x_{(n)} \le \theta)$ である。$\theta < x_{(n)}$ では尤度は $0$、$\theta \ge x_{(n)}$ では $\theta^{-n}$ が単調減少するため、微分が $0$ になる点は存在しない。グラフを描けば一目瞭然で、尤度は定義域の左端である境界点 $\hat{\theta}_{\mathrm{MLE}} = x_{(n)}$ で最大となる。母数が分布の端点を決める問題では必ず定義域の境界を点検する習慣が欠かせない。

最尤推定量には実務上大きな利点となる性質が2つある。1つ目は不変性である。$\hat{\theta}_{\mathrm{MLE}}$ が $\theta$ の最尤推定量ならば、任意の関数 $g(\theta)$ の最尤推定量はそのまま $g(\hat{\theta}_{\mathrm{MLE}})$ で与えられる。たとえば指数分布で時刻 $2$ までの生存確率 $P(X > 2) = e^{-2\lambda}$ を最尤推定したければ、改めて尤度を立て直す必要はなく、$e^{-2\hat{\lambda}_{\mathrm{MLE}}} = e^{-2/\bar{x}}$ と代入すればよい。

2つ目は大標本での漸近有効性である。正則条件のもとで最尤推定量は一致性をもち、さらに

$$
\sqrt{n}\left(\hat{\theta}_{\mathrm{MLE}} - \theta\right) \xrightarrow{d} N\left(0,\; \frac{1}{I(\theta)}\right)
$$

という漸近正規性を満たす。漸近分散がクラメール・ラオの下限 $1/I(\theta)$ に一致するため、標本サイズが大きい領域では最尤推定量以上の精度をもつ推定量は（漸近不偏の範囲で）作れない。

最後に、回帰分析で使われる最小二乗法との対応を確認しておく。観測値 $Y_i$ が平均 $\mu_i(\boldsymbol{\beta})$ に独立な正規誤差 $\varepsilon_i \sim N(0, \sigma^2)$ が加わったモデル $Y_i = \mu_i(\boldsymbol{\beta}) + \varepsilon_i$ に従うとき、対数尤度関数は

$$
\ell(\boldsymbol{\beta}, \sigma^2) = -\frac{n}{2}\ln(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^{n}\left\{y_i - \mu_i(\boldsymbol{\beta})\right\}^2
$$

となる。$\sigma^2 > 0$ を固定して $\boldsymbol{\beta}$ について $\ell(\boldsymbol{\beta}, \sigma^2)$ を最大化することは、第2項の残差平方和 $\sum_{i=1}^n \{y_i - \mu_i(\boldsymbol{\beta})\}^2$ を最小化することと完全に同値である。正規誤差のもとでは最小二乗推定量と最尤推定量は一致する。

## 確認問題

### 問題1
成功確率 $p$ の独立なベルヌーイ試行を $n$ 回行ったときの成功回数を $X \sim \mathrm{Bin}(n, p)$ とし、標本比率 $\hat{p} = X/n$ に代えて、縮小推定量 $\tilde{p} = \frac{X + 1}{n + 2}$ を考える。
1. $\tilde{p}$ のバイアスと分散を求め、$\mathrm{MSE}(\tilde{p})$ を $n$ と $p$ で表せ。
2. $n = 4$、$p = 0.5$ のとき、$\mathrm{MSE}(\hat{p})$ と $\mathrm{MSE}(\tilde{p})$ を計算して比較せよ。

### 問題2
平均 $\mu > 0$ の指数分布（確率密度関数 $f(x; \mu) = \frac{1}{\mu} e^{-x/\mu}$、$x > 0$）からの大きさ $n$ の独立標本 $X_1, \dots, X_n$ を考える。
1. ネイマン・フィッシャーの分解定理を用いて、$\mu$ の十分統計量を1つ求めよ。
2. 1標本あたりのフィッシャー情報量 $I(\mu)$ を求め、不偏推定量の分散に対するクラメール・ラオの下限を示せ。
3. 標本平均 $\bar{X}$ が $\mu$ の有効推定量であることを確認せよ。

### 問題3
ある連続確率変数 $X$ の確率密度関数が未知母数 $\theta > 0$ を用いて $f(x; \theta) = \theta x^{\theta - 1}$（$0 < x < 1$）で与えられるとする。大きさ $n$ の独立標本 $x_1, \dots, x_n$ が観測された。
1. モーメント法による $\theta$ の推定量 $\hat{\theta}_{\mathrm{MM}}$ を求めよ。
2. 最尤法による $\theta$ の推定量 $\hat{\theta}_{\mathrm{MLE}}$ を求めよ。また $n = 3$ でデータが $x_1 = 0.5$、$x_2 = 0.8$、$x_3 = 0.9$ のとき、$\hat{\theta}_{\mathrm{MM}}$ の値を求めよ。

## 確認問題の解答

### 解答1
1. $E[X] = np$、$V[X] = np(1 - p)$ より、
   $$
   E[\tilde{p}] = \frac{np + 1}{n + 2}, \qquad \mathrm{Bias}(\tilde{p}) = \frac{np + 1}{n + 2} - p = \frac{1 - 2p}{n + 2}
   $$
   分散は
   $$
   V[\tilde{p}] = \frac{V[X]}{(n + 2)^2} = \frac{np(1 - p)}{(n + 2)^2}
   $$
   したがって MSE は
   $$
   \mathrm{MSE}(\tilde{p}) = \frac{np(1 - p) + (1 - 2p)^2}{(n + 2)^2}
   $$
2. $n = 4$、$p = 0.5$ のとき、不偏推定量 $\hat{p}$ の MSE は分散そのもので $\frac{0.5 \times 0.5}{4} = 0.0625$ である。一方 $\tilde{p}$ は $p = 0.5$ でバイアスが $0$ になり、
   $$
   \mathrm{MSE}(\tilde{p}) = \frac{4 \times 0.25 + 0}{(4 + 2)^2} = \frac{1}{36} \approx 0.0278
   $$
   となる。$p$ が $0.5$ に近い領域では、$\tilde{p}$ の方がはるかに小さい MSE を実現する（逆に $p$ が $0$ や $1$ に極端に近い領域ではバイアスが大きくなり $\hat{p}$ に逆転される）。

### 解答2
1. 同時確率密度関数は
   $$
   f(\mathbf{x}; \mu) = \prod_{i=1}^{n} \frac{1}{\mu} e^{-x_i/\mu} = \underbrace{\frac{1}{\mu^n} \exp\left(-\frac{1}{\mu}\sum_{i=1}^{n} x_i\right)}_{g(T(\mathbf{x});\, \mu)} \cdot \underbrace{1}_{h(\mathbf{x})} \qquad (x_i > 0)
   $$
   と分解できるため、合計 $T = \sum_{i=1}^n X_i$（あるいは標本平均 $\bar{X}$）が $\mu$ の十分統計量である。
2. 対数密度は $\ln f(x; \mu) = -\ln \mu - x/\mu$ である。$\mu$ で2回微分すると
   $$
   \frac{\partial \ln f}{\partial \mu} = -\frac{1}{\mu} + \frac{x}{\mu^2}, \qquad \frac{\partial^2 \ln f}{\partial \mu^2} = \frac{1}{\mu^2} - \frac{2x}{\mu^3}
   $$
   $E[X] = \mu$ を代入してフィッシャー情報量を求めると
   $$
   I(\mu) = -E\left[\frac{1}{\mu^2} - \frac{2X}{\mu^3}\right] = -\frac{1}{\mu^2} + \frac{2\mu}{\mu^3} = \frac{1}{\mu^2}
   $$
   よって標本サイズ $n$ に対するクラメール・ラオの下限は $\frac{1}{n I(\mu)} = \frac{\mu^2}{n}$ となる。
3. $E[\bar{X}] = \mu$（不偏）かつ $V[\bar{X}] = \frac{V[X_1]}{n} = \frac{\mu^2}{n}$ であり、クラメール・ラオの下限に一致するため、$\bar{X}$ は $\mu$ の有効推定量である。

### 解答3
1. 1次母モーメントを計算すると
   $$
   E[X] = \int_{0}^{1} x \cdot \theta x^{\theta - 1}\,dx = \theta \int_{0}^{1} x^{\theta}\,dx = \frac{\theta}{\theta + 1}
   $$
   これを標本平均 $\bar{x}$ に等置して $\theta$ について解くと、$\theta = \bar{x}(\theta + 1) \implies \theta(1 - \bar{x}) = \bar{x}$ より
   $$
   \hat{\theta}_{\mathrm{MM}} = \frac{\bar{x}}{1 - \bar{x}}
   $$
2. 対数尤度関数は
   $$
   \ell(\theta) = \sum_{i=1}^{n} \left\{\ln \theta + (\theta - 1)\ln x_i\right\} = n \ln \theta + (\theta - 1)\sum_{i=1}^{n} \ln x_i
   $$
   スコア方程式 $\ell'(\theta) = \frac{n}{\theta} + \sum_{i=1}^n \ln x_i = 0$ を解くと（$0 < x_i < 1$ より $\ln x_i < 0$ なので分母の符号に注意）、
   $$
   \hat{\theta}_{\mathrm{MLE}} = -\frac{n}{\sum_{i=1}^{n} \ln x_i}
   $$
   （$\ell''(\theta) = -n/\theta^2 < 0$ より最大値を与える。）また $x_1 = 0.5, x_2 = 0.8, x_3 = 0.9$ のとき $\bar{x} = (0.5 + 0.8 + 0.9)/3 = 2.2/3$ なので、
   $$
   \hat{\theta}_{\mathrm{MM}} = \frac{2.2/3}{1 - 2.2/3} = \frac{2.2}{0.8} = 2.75
   $$

[前の章へ](07_limit_theorems_and_asymptotics.md) | [目次へ](../README.md) | [次の章へ](09_interval_estimation.md) | [公式早見表](../appendix/formula_reference.md)
