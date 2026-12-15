# 第4章 変数変換

区間 $(0, 1)$ 上の一様乱数 $U \sim U(0, 1)$ を2倍して $Y = 2U$ を作ると、$Y$ は区間 $(0, 2)$ 上の一様分布に従う。このとき $U$ の確率密度は $f_U(u) = 1$ だが、$Y$ の密度にそのまま $u = y/2$ を代入して $f_Y(y) = 1$ とすると、区間 $[0, 2]$ 上の面積が $2$ になってしまい確率の公理に反する。横軸が2倍に引き伸ばされた分だけ密度の高さは $1/2$ 倍に縮み、$f_Y(y) = 1/2$ でなければならない。

確率変数に何らかの変換を施したとき、新しい確率変数の密度関数を求めるには、元の密度へ逆変換を代入するだけでなく「軸の伸縮率」を必ず掛け合わせる必要がある。1次元の単調変換・非単調変換から、2次元のヤコビアン、和の畳み込み、さらに順序統計量まで、この原理が一貫して貫いている。

## 1次元の単調変換と逆関数法

計算機で一様乱数 $U \sim U(0, 1)$ しか作れない状況で、指数分布 $\text{Exp}(\lambda)$ に従う乱数を生成したいとする。変換 $Y = -\frac{1}{\lambda}\ln(1 - U)$（$\lambda > 0$）を施したとき、$Y$ の確率密度関数はどうなるか。

最も間違いが少なく汎用性の高い手順は、まず**累積分布関数（CDF）経由の方法**で $F_Y(y) = P(Y \le y)$ を書き下し、その後で $y$ で微分することである。$0 < U < 1$ なので $Y > 0$ であり、任意の $y > 0$ に対して不等式を $U$ について解き直す。

$$
\begin{aligned}
F_Y(y) &= P\left(-\frac{1}{\lambda}\ln(1 - U) \le y\right) \\
&= P\bigl(\ln(1 - U) \ge -\lambda y\bigr) \\
&= P\bigl(1 - U \ge e^{-\lambda y}\bigr) \\
&= P\bigl(U \le 1 - e^{-\lambda y}\bigr) = 1 - e^{-\lambda y}
\end{aligned}
$$

両辺を $y$ で微分すれば $f_Y(y) = \lambda e^{-\lambda y}$（$y > 0$）となり、確かに $\text{Exp}(\lambda)$ の密度関数に一致する。これは任意の連続分布のCDF $F$ の逆関数を用いて $Y = F^{-1}(U)$ と乱数を生成する逆関数法の具体例になっている。

この操作を一般の連続型確率変数 $X$（密度 $f_X$）と、狭義単調で微分可能な関数 $y = g(x)$（逆関数 $x = g^{-1}(y)$）へ一般化しよう。

$g(x)$ が狭義単調増加のとき、$g(X) \le y$ は $X \le g^{-1}(y)$ と同値なので $F_Y(y) = F_X(g^{-1}(y))$ となる。合成関数の微分則から、

$$
f_Y(y) = f_X\bigl(g^{-1}(y)\bigr)\frac{d}{dy}g^{-1}(y)
$$

を得る（単調増加なので $\frac{dx}{dy} > 0$）。一方、$g(x)$ が狭義単調減少のときは不等号が反転して $g(X) \le y \iff X \ge g^{-1}(y)$ となるため、$F_Y(y) = 1 - F_X(g^{-1}(y))$ である。微分するとマイナスが付き、

$$
f_Y(y) = -f_X\bigl(g^{-1}(y)\bigr)\frac{d}{dy}g^{-1}(y)
$$

となる（単調減少なので $\frac{dx}{dy} < 0$ であり、マイナスが付いて正になる）。絶対値を用いて1つの式に表すと、1次元単調変換の公式が得られる。

$$
f_Y(y) = f_X\bigl(g^{-1}(y)\bigr)\left|\frac{dx}{dy}\right|
$$

たとえば $X \sim N(\mu, \sigma^2)$ に狭義単調増加な変換 $Y = e^X$ を施すと、$Y$ の値域は $y > 0$、逆関数は $x = \ln y$、微分は $\left|\frac{dx}{dy}\right| = \frac{1}{y}$ である。公式に当てはめると、対数正規分布の確率密度関数

$$
f_Y(y) = \frac{1}{\sqrt{2\pi}\sigma y}\exp\left(-\frac{(\ln y - \mu)^2}{2\sigma^2}\right) \qquad (y > 0)
$$

が直ちに導かれる。変換後の変数 $y$ が取り得る範囲（台）を明記し忘れないことが、変数変換の計算では常に要になる。

## 非単調な変換で区間の重なりを処理する

変換 $y = g(x)$ が単調でない場合、1つの $y$ に対応する $x$ が複数個現れるため、上の単調変換の公式はそのままでは使えない。代表的な例が、標準正規分布 $Z \sim N(0, 1)$ の2乗 $Y = Z^2$ である。$y > 0$ に対して $z = +\sqrt{y}$ と $z = -\sqrt{y}$ の2点が同じ $y$ へ写る。

ここでもCDF経由の方法に戻れば迷わず処理できる。$Y \ge 0$ であり、$y > 0$ に対して

$$
F_Y(y) = P(Z^2 \le y) = P(-\sqrt{y} \le Z \le \sqrt{y}) = F_Z(\sqrt{y}) - F_Z(-\sqrt{y})
$$

となる。両辺を $y$ で微分すると、右辺第2項は合成関数の微分により $-\frac{1}{2\sqrt{y}}$ が出て符号がプラスに転じる。

$$
f_Y(y) = f_Z(\sqrt{y})\frac{1}{2\sqrt{y}} - f_Z(-\sqrt{y})\left(-\frac{1}{2\sqrt{y}}\right) = \frac{1}{2\sqrt{y}}\bigl\{f_Z(\sqrt{y}) + f_Z(-\sqrt{y})\bigr\}
$$

標準正規密度 $f_Z(z) = \frac{1}{\sqrt{2\pi}} e^{-z^2/2}$ は偶関数なので $f_Z(\sqrt{y}) = f_Z(-\sqrt{y}) = \frac{1}{\sqrt{2\pi}} e^{-y/2}$ であり、

$$
f_Y(y) = \frac{1}{\sqrt{2\pi}} y^{-1/2} e^{-y/2} \qquad (y > 0)
$$

を得る。ガンマ関数の性質 $\Gamma(1/2) = \sqrt{\pi}$ を使って書き直すと、

$$
f_Y(y) = \frac{1}{2^{1/2}\Gamma(1/2)} y^{1/2 - 1} e^{-y/2} \qquad (y > 0)
$$

となり、これは**自由度1のカイ二乗分布** $\chi^2(1)$（ガンマ分布 $\text{Gamma}(1/2, 1/2)$ とも同じ）の確率密度関数と一致する。一般に非単調変換では、CDFを $X$ の区間の和として書き下してから微分する手順を徹底すれば、2対1や非対称な定義域でも符号や係数のミスを防げる。

## 2次元変数変換とヤコビアン

2つの連続型確率変数 $(X, Y)$（同時密度 $f_{X,Y}(x, y)$）から、1対1かつ滑らかな変換 $U = g_1(X, Y)$、$V = g_2(X, Y)$ によって $(U, V)$ を作るとき、1次元の伸縮率 $\left|\frac{dx}{dy}\right|$ に相当するのが面積の拡大率を表す**ヤコビアン**（ヤコビ行列式）である。逆変換 $x = h_1(u, v)$、$y = h_2(u, v)$ を用いて

$$
J = \frac{\partial(x, y)}{\partial(u, v)} = \det \begin{pmatrix} \dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v} \\[8pt] \dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v} \end{pmatrix} = \frac{\partial x}{\partial u}\frac{\partial y}{\partial v} - \frac{\partial x}{\partial v}\frac{\partial y}{\partial u}
$$

と定義すると、$(U, V)$ の同時確率密度関数は

$$
f_{U,V}(u, v) = f_{X,Y}\bigl(h_1(u, v), h_2(u, v)\bigr)\,|J|
$$

で与えられる。逆変換の偏微分より元の変換 $(u, v)$ の偏微分のほうが計算しやすい場合は、逆行列の行列式の性質 $J = \left\{\det\frac{\partial(u, v)}{\partial(x, y)}\right\}^{-1}$ を使うと手間が減る。

統計学で繰り返し登場する2つの変換を実際に手計算してみよう。

第1の例は、独立なガンマ分布の和と比である。$X \sim \text{Gamma}(\alpha, \lambda)$ と $Y \sim \text{Gamma}(\beta, \lambda)$ が互いに独立だとする（$\alpha = \beta = 1$ の特別な場合が独立な指数分布 $\text{Exp}(\lambda)$ である）。同時密度関数は $x > 0, y > 0$ で

$$
f_{X,Y}(x, y) = \frac{\lambda^{\alpha}}{\Gamma(\alpha)} x^{\alpha - 1} e^{-\lambda x} \cdot \frac{\lambda^{\beta}}{\Gamma(\beta)} y^{\beta - 1} e^{-\lambda y} = \frac{\lambda^{\alpha + \beta}}{\Gamma(\alpha)\Gamma(\beta)} x^{\alpha - 1} y^{\beta - 1} e^{-\lambda(x + y)}
$$

となる。ここで和と割合 $U = X + Y$、$V = \frac{X}{X + Y}$ へ変換する。$x, y > 0$ より新しい変数の領域は $u > 0$、$0 < v < 1$ であり、逆変換は $x = uv$、$y = u(1 - v)$ である。ヤコビアンを計算すると、

$$
J = \det \begin{pmatrix} v & u \\ 1 - v & -u \end{pmatrix} = -uv - u(1 - v) = -u
$$

なので $|J| = u$ となる。同時密度に代入して $u$ の部分と $v$ の部分をまとめ、分子・分母に $\Gamma(\alpha + \beta)$ を補うと、

$$
\begin{aligned}
f_{U,V}(u, v) &= \frac{\lambda^{\alpha + \beta}}{\Gamma(\alpha)\Gamma(\beta)} (uv)^{\alpha - 1} \{u(1 - v)\}^{\beta - 1} e^{-\lambda u} \cdot u \\
&= \left[\frac{\lambda^{\alpha + \beta}}{\Gamma(\alpha + \beta)} u^{\alpha + \beta - 1} e^{-\lambda u}\right] \cdot \left[\frac{\Gamma(\alpha + \beta)}{\Gamma(\alpha)\Gamma(\beta)} v^{\alpha - 1} (1 - v)^{\beta - 1}\right]
\end{aligned}
$$

と2つの関数の積へきれいに分離する（$u > 0, 0 < v < 1$ の長方形領域上）。ここから3つの事実が同時に導かれる。すなわち、和 $U = X + Y$ は $\text{Gamma}(\alpha + \beta, \lambda)$ に従い、比 $V = \frac{X}{X + Y}$ は**ベータ分布** $\text{Beta}(\alpha, \beta)$ に従い、しかも $U$ と $V$ は互いに独立である。特に独立な指数分布 $\text{Exp}(\lambda)$（$\alpha = \beta = 1$）では、$X + Y \sim \text{Gamma}(2, \lambda)$ かつ $\frac{X}{X + Y} \sim \text{Beta}(1, 1) = U(0, 1)$ となる。

第2の例は、標準正規乱数を一様乱数から生成する**Box-Muller変換**の原理である。互いに独立な $X, Y \sim N(0, 1)$ の同時密度は

$$
f_{X,Y}(x, y) = \frac{1}{2\pi} \exp\left(-\frac{x^2 + y^2}{2}\right)
$$

である。これを極座標 $X = R\cos\Theta$、$Y = R\sin\Theta$（$r > 0, 0 \le \theta < 2\pi$）へ写す。ヤコビアンは

$$
J = \det \begin{pmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{pmatrix} = r(\cos^2\theta + \sin^2\theta) = r
$$

となるため、$(R, \Theta)$ の同時密度は

$$
f_{R,\Theta}(r, \theta) = \frac{1}{2\pi} \cdot r e^{-r^2/2} \qquad (r > 0,\; 0 \le \theta < 2\pi)
$$

と積に分解される。よって $\Theta \sim U(0, 2\pi)$ であり、$R$ と $\Theta$ は独立である。さらに $W = R^2$（$r = \sqrt{w}$、$\frac{dr}{dw} = \frac{1}{2\sqrt{w}}$）へ1次元単調変換すると、

$$
f_W(w) = \sqrt{w}\, e^{-w/2} \cdot \frac{1}{2\sqrt{w}} = \frac{1}{2} e^{-w/2} \qquad (w > 0)
$$

すなわち $R^2 \sim \text{Exp}(1/2)$（これは $\chi^2(2)$ とも一致する）がわかる。この関係を逆向きに辿ろう。互いに独立な一様乱数 $U_1, U_2 \sim U(0, 1)$ を用意すると、$1 - U_1$ も $U(0, 1)$ に従うから第1節の逆関数法により $W = -2\ln U_1 \sim \text{Exp}(1/2)$、また $\Theta = 2\pi U_2 \sim U(0, 2\pi)$ となる。したがって $R = \sqrt{W} = \sqrt{-2\ln U_1}$ とおいて

$$
X = \sqrt{-2\ln U_1}\cos(2\pi U_2), \qquad Y = \sqrt{-2\ln U_1}\sin(2\pi U_2)
$$

と計算すれば、互いに独立な2個の標準正規乱数が得られる。正規分布のCDFには初等的な逆関数が存在しないが、2次元へ広げて極座標変換を挟むことで初等関数だけの変換が実現する。

## 和の分布を直接求める畳み込み公式

互いに独立な連続型確率変数 $X, Y$ の和 $U = X + Y$ の確率密度関数を求めるには、補助変数として $V = X$ を添えて2次元変換を行う。逆変換は $x = v$、$y = u - v$ であり、ヤコビアンは

$$
J = \det \begin{pmatrix} 0 & 1 \\ 1 & -1 \end{pmatrix} = -1
$$

で $|J| = 1$ となる。よって $(U, V)$ の同時密度は $f_{U,V}(u, v) = f_X(v) f_Y(u - v)$ であり、補助変数 $v$ について周辺化すると**畳み込み公式**を得る。

$$
f_{X + Y}(u) = \int_{-\infty}^{\infty} f_X(v) f_Y(u - v)\,dv
$$

積率母関数で和の分布を同定できる場合はそちらが速いが、一様分布の和のように既知の標準分布に落ちない場面では畳み込み公式が直接効く。互いに独立な $X, Y \sim U(0, 1)$ の和 $U = X + Y$ を計算してみよう。

被積分関数 $f_X(v) f_Y(u - v)$ が $1$（非ゼロ）となるのは、$0 \le v \le 1$ かつ $0 \le u - v \le 1$ が同時に成り立つときである。後ろの不等式を $v$ について解くと $u - 1 \le v \le u$ となるから、積分範囲は $[0, 1] \cap [u - 1, u]$ である。$u$ の値によって重なり方が2通りに分かれる。

- $0 \le u \le 1$ のとき: $u - 1 \le 0$ かつ $u \le 1$ なので、積分範囲は $0 \le v \le u$ となり、
  $$f_{X + Y}(u) = \int_0^u 1\,dv = u$$
- $1 < u \le 2$ のとき: $0 < u - 1$ かつ $1 < u$ なので、積分範囲は $u - 1 \le v \le 1$ となり、
  $$f_{X + Y}(u) = \int_{u - 1}^1 1\,dv = 1 - (u - 1) = 2 - u$$

それ以外の $u$ では重なりが空なので $0$ である。グラフを描くと底辺 $[0, 2]$、頂点 $(1, 1)$ の二等辺三角形（三角分布）になり、面積は $\frac{1}{2} \times 2 \times 1 = 1$ と整合する。

## 順序統計量の分布と信頼性への応用

同じ規格の部品を $n$ 個組み込んだシステムを考える。各部品の寿命 $X_1, X_2, \dots, X_n$ が互いに独立に同一の連続分布（密度 $f$、累積分布関数 $F$）に従うとき、これらを小さい順に並べ替えた確率変数

$$
X_{(1)} \le X_{(2)} \le \dots \le X_{(n)}
$$

を**順序統計量**と呼ぶ。1個でも故障すると全体が止まる直列システムの寿命は最小値 $X_{(1)}$、全部品が故障するまで動き続ける並列システムの寿命は最大値 $X_{(n)}$ に一致する。

最大値 $X_{(n)}$ の分布は「すべての $X_i$ が $x$ 以下である」という事象の独立性から直ちに求まる。

$$
F_{(n)}(x) = P(X_{(n)} \le x) = P(X_1 \le x, \dots, X_n \le x) = \{F(x)\}^n
$$

両辺を $x$ で微分すれば、最大値の密度関数を得る。

$$
f_{(n)}(x) = n \{F(x)\}^{n - 1} f(x)
$$

最小値 $X_{(1)}$ は余事象「すべてが $x$ より大きい」から辿るのが早い。

$$
1 - F_{(1)}(x) = P(X_{(1)} > x) = P(X_1 > x, \dots, X_n > x) = \{1 - F(x)\}^n
$$

よって $F_{(1)}(x) = 1 - \{1 - F(x)\}^n$ であり、微分すると最小値の密度関数

$$
f_{(1)}(x) = n \{1 - F(x)\}^{n - 1} f(x)
$$

が得られる。

一般に小さい方から $k$ 番目の順序統計量 $X_{(k)}$（$1 \le k \le n$）が微小幅 $[x, x + dx]$ に入るのは、$n$ 個の変数のうち $k - 1$ 個が $x$ 以下、$1$ 個が $[x, x + dx]$ 内、残り $n - k$ 個が $x$ より大きい場合である。どの変数がどの役割を担うかの組み合わせ数は多項係数 $\frac{n!}{(k - 1)! 1! (n - k)!}$ 通りあるので、$X_{(k)}$ の確率密度関数は

$$
f_{(k)}(x) = \frac{n!}{(k - 1)!(n - k)!} \{F(x)\}^{k - 1} \{1 - F(x)\}^{n - k} f(x)
$$

となる（厳密には $F_{(k)}(x) = \sum_{j=k}^n \binom{n}{j} \{F(x)\}^j \{1 - F(x)\}^{n-j}$ を $x$ で微分すると隣接項が打ち消し合って同じ式が得られる）。$k = 1$ と $k = n$ を入れれば上の2式に戻る。

2つの代表的な分布で具体的に計算する。

まず $X_1, \dots, X_n \stackrel{\text{i.i.d.}}{\sim} U(0, 1)$ のとき、$0 \le x \le 1$ で $F(x) = x$、$f(x) = 1$ だから、

$$
f_{(k)}(x) = \frac{n!}{(k - 1)!(n - k)!} x^{k - 1} (1 - x)^{n - k} = \frac{\Gamma(n + 1)}{\Gamma(k)\Gamma(n - k + 1)} x^{k - 1} (1 - x)^{(n - k + 1) - 1}
$$

となり、$X_{(k)} \sim \text{Beta}(k, n - k + 1)$ である。期待値をベータ積分で計算すると、

$$
E[X_{(k)}] = \frac{n!}{(k - 1)!(n - k)!} \int_0^1 x^k (1 - x)^{n - k}\,dx = \frac{n!}{(k - 1)!(n - k)!} \cdot \frac{k!(n - k)!}{(n + 1)!} = \frac{k}{n + 1}
$$

と簡潔な値になる。$n = 3$ なら平均して区間 $[0, 1]$ を4等分する点 $1/4, 2/4, 3/4$ に並ぶ。

次に $X_1, \dots, X_n \stackrel{\text{i.i.d.}}{\sim} \text{Exp}(\lambda)$ のとき、$1 - F(x) = e^{-\lambda x}$（$x \ge 0$）なので、最小値の生存確率は

$$
1 - F_{(1)}(x) = (e^{-\lambda x})^n = e^{-n\lambda x}
$$

となる。すなわち $X_{(1)} \sim \text{Exp}(n\lambda)$ であり、$n$ 個の部品を直列につなぐと故障率は $n$ 倍に増え、平均寿命は $\frac{1}{n\lambda}$ へ縮む。また $n = 3, \lambda = 1$ のときの中央値 $X_{(2)}$ の密度は、

$$
f_{(2)}(x) = \frac{3!}{1!1!} (1 - e^{-x}) e^{-x} \cdot e^{-x} = 6(e^{-2x} - e^{-3x}) \qquad (x \ge 0)
$$

となり、期待値は $\int_0^{\infty} x e^{-ax}\,dx = 1/a^2$ を用いて

$$
E[X_{(2)}] = 6 \left(\frac{1}{2^2} - \frac{1}{3^2}\right) = 6 \left(\frac{1}{4} - \frac{1}{9}\right) = 6 \cdot \frac{5}{36} = \frac{5}{6}
$$

と求まる。なお最初の1個が壊れるまでの期待時間 $1/3$ と、残り2個から次の1個が壊れるまでの期待時間 $1/2$ の和 $1/3 + 1/2 = 5/6$ とも一致している。

## 確認問題

### 問題1
確率変数 $X$ が区間 $[-1, 2]$ 上の一様分布 $U(-1, 2)$ に従うとき、$Y = X^2$ の確率密度関数 $f_Y(y)$ を求めよ。また得られた $f_Y(y)$ から $E[Y]$ を計算し、$E[X^2]$ の直接計算と一致することを確かめよ。

### 問題2
確率変数 $X, Y$ が互いに独立に標準指数分布 $\text{Exp}(1)$ に従うとする。変数変換 $U = X + Y$、$W = X / Y$ を行うとき、
(1) $(U, W)$ の同時確率密度関数 $f_{U,W}(u, w)$ を求めよ。
(2) $W$ の周辺確率密度関数 $f_W(w)$ を求め、さらに $U$ と $W$ が独立であることを示せ。

### 問題3
$X_1, X_2, X_3, X_4$ が互いに独立に区間 $[0, \theta]$（$\theta > 0$）上の一様分布 $U(0, \theta)$ に従うとする。
(1) 最大値 $X_{(4)}$ の確率密度関数、期待値、分散を求めよ。
(2) 最小値 $X_{(1)}$ が $\theta / 5$ より大きくなる確率 $P(X_{(1)} > \theta / 5)$ を求めよ。

## 解答と解説

### 問題1の解答
$X$ の密度は $-1 \le x \le 2$ で $f_X(x) = 1/3$（範囲外で $0$）であり、$Y = X^2$ の取り得る範囲は $0 \le y \le 4$ である。$X$ の定義域が原点について非対称なため、$y$ が $1$ 以下か $1$ より大きいかで場合分けが生じる。

- $0 \le y \le 1$ のとき: $X^2 \le y \iff -\sqrt{y} \le X \le \sqrt{y}$ はすべて $[-1, 2]$ に収まるから、
  $$F_Y(y) = P(-\sqrt{y} \le X \le \sqrt{y}) = \frac{\sqrt{y} - (-\sqrt{y})}{3} = \frac{2\sqrt{y}}{3}$$
  微分して $f_Y(y) = \frac{1}{3\sqrt{y}}$ を得る。
- $1 < y \le 4$ のとき: $-\sqrt{y} < -1$ となるため、$X$ の範囲との共通部分は $-1 \le X \le \sqrt{y}$ に限られる。よって
  $$F_Y(y) = P(-1 \le X \le \sqrt{y}) = \frac{\sqrt{y} - (-1)}{3} = \frac{\sqrt{y} + 1}{3}$$
  微分して $f_Y(y) = \frac{1}{6\sqrt{y}}$ を得る。

以上より、$f_Y(y)$ は $0 < y \le 1$ で $\frac{1}{3\sqrt{y}}$、$1 < y \le 4$ で $\frac{1}{6\sqrt{y}}$、それ以外で $0$ である。

$f_Y(y)$ から $E[Y]$ を計算すると、

$$
E[Y] = \int_0^1 y \cdot \frac{1}{3\sqrt{y}}\,dy + \int_1^4 y \cdot \frac{1}{6\sqrt{y}}\,dy = \frac{1}{3}\left[\frac{2}{3}y^{3/2}\right]_0^1 + \frac{1}{6}\left[\frac{2}{3}y^{3/2}\right]_1^4 = \frac{2}{9} + \frac{1}{9}(8 - 1) = \frac{9}{9} = 1
$$

となる。一方、$X$ から直接 $E[X^2]$ を計算しても $\int_{-1}^2 \frac{x^2}{3}\,dx = \left[\frac{x^3}{9}\right]_{-1}^2 = \frac{8 - (-1)}{9} = 1$ となり一致する。

### 問題2の解答
(1) $X, Y$ の同時密度は $x > 0, y > 0$ で $f_{X,Y}(x, y) = e^{-(x + y)}$ である。$u = x + y, w = x / y$ を $(x, y)$ について解くと、$x = wy$ を代入して $(1 + w)y = u$ より、

$$
x = \frac{uw}{1 + w}, \qquad y = \frac{u}{1 + w} \qquad (u > 0,\; w > 0)
$$

となる。ヤコビアンを計算する。

$$
\frac{\partial x}{\partial u} = \frac{w}{1 + w}, \quad \frac{\partial x}{\partial w} = \frac{u(1 + w) - uw}{(1 + w)^2} = \frac{u}{(1 + w)^2}, \quad \frac{\partial y}{\partial u} = \frac{1}{1 + w}, \quad \frac{\partial y}{\partial w} = -\frac{u}{(1 + w)^2}
$$

$$
J = \frac{w}{1 + w}\left(-\frac{u}{(1 + w)^2}\right) - \frac{u}{(1 + w)^2}\cdot\frac{1}{1 + w} = -\frac{u(w + 1)}{(1 + w)^3} = -\frac{u}{(1 + w)^2}
$$

したがって $|J| = \frac{u}{(1 + w)^2}$ であり、$x + y = u$ を代入すると、

$$
f_{U,W}(u, w) = e^{-u} \cdot \frac{u}{(1 + w)^2} = \left(u e^{-u}\right) \cdot \frac{1}{(1 + w)^2} \qquad (u > 0,\; w > 0)
$$

を得る。

(2) $u$ について積分して周辺密度を求める。$\int_0^{\infty} u e^{-u}\,du = \Gamma(2) = 1$ だから、

$$
f_W(w) = \int_0^{\infty} u e^{-u}\,du \cdot \frac{1}{(1 + w)^2} = \frac{1}{(1 + w)^2} \qquad (w > 0)
$$

である（$\int_0^{\infty} \frac{1}{(1 + w)^2}\,dw = \left[-\frac{1}{1 + w}\right]_0^{\infty} = 1$）。また $U$ の周辺密度は $f_U(u) = u e^{-u}$（$u > 0$）となり、すべての $u > 0, w > 0$ で $f_{U,W}(u, w) = f_U(u) f_W(w)$ が成り立つため、$U$ と $W$ は互いに独立である。

### 問題3の解答
(1) $0 \le x \le \theta$ で $F(x) = x / \theta$、$f(x) = 1 / \theta$ である。最大値 $X_{(4)}$ の密度関数は

$$
f_{(4)}(x) = 4 \left(\frac{x}{\theta}\right)^3 \cdot \frac{1}{\theta} = \frac{4x^3}{\theta^4} \qquad (0 \le x \le \theta)
$$

となる。期待値と2次モーメントを順に積分すると、

$$
E[X_{(4)}] = \int_0^{\theta} x \cdot \frac{4x^3}{\theta^4}\,dx = \frac{4}{\theta^4}\left[\frac{x^5}{5}\right]_0^{\theta} = \frac{4}{5}\theta
$$

$$
E[X_{(4)}^2] = \int_0^{\theta} x^2 \cdot \frac{4x^3}{\theta^4}\,dx = \frac{4}{\theta^4}\left[\frac{x^6}{6}\right]_0^{\theta} = \frac{2}{3}\theta^2
$$

となる。よって分散は

$$
V[X_{(4)}] = \frac{2}{3}\theta^2 - \left(\frac{4}{5}\theta\right)^2 = \left(\frac{2}{3} - \frac{16}{25}\right)\theta^2 = \frac{50 - 48}{75}\theta^2 = \frac{2}{75}\theta^2
$$

を得る。

(2) 最小値が $\theta / 5$ より大きいことは4個すべてが $\theta / 5$ より大きいことと同値だから、

$$
P\left(X_{(1)} > \frac{\theta}{5}\right) = \left\{1 - F\left(\frac{\theta}{5}\right)\right\}^4 = \left(1 - \frac{1}{5}\right)^4 = \left(\frac{4}{5}\right)^4 = \frac{256}{625} = 0.4096
$$

と求まる。

[前の章へ](03_distribution_characteristics.md) | [目次へ](../README.md) | [次の章へ](05_discrete_distributions.md) | [公式早見表](../appendix/formula_reference.md)
