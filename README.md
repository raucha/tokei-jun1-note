# 統計検定準1級 学習テキスト

- Web版（インタラクティブ図版100点付き）：https://raucha.github.io/tokei-jun1-note/

『日本統計学会公式認定 統計検定準1級対応 統計学実践ワークブック 増補版』の全33章の学習範囲に対応した自習用テキストである（統計検定センターおよび日本統計学会とは無関係の非公式な学習教材として独自に執筆したものである）。

各章は定義や公式の羅列から入らず、具体的な数値例や前章までの手法が行き詰まる場面を起点に置いている。手を動かして計算を追いながら一般式を導き、手法どうしの関係が散文のなかでつながるように組んだ。公式だけを後から引き直したいときや全体の見取り図を確認したいときは、巻末の [全体系統図と学習ルート](appendix/overview_map.md) および [公式と分布の早見表](appendix/formula_reference.md) を参照されたい。

文章や見出しの設計にあたっては、生成AI特有の定型表現を避けるための調査を別途行い、その結果を [編集規範](docs/anti_ai_writing_research.md) にまとめた上で全章に適用している。

## 読み進め方

統計検定2級程度の知識（確率の基本、正規分布、基本的な区間推定と検定、単回帰）を前提としている。初めて通読する場合は、第1章から第12章までの確率と推測の土台を先に固めると、第16章以降の回帰分析・多変量解析・モデル選択・ベイズ法・因果推論の見通しがよくなる。

CBT方式の本試験では、四則演算と平方根のみを備えた電卓が持ち込める。各章の例題と末尾の確認問題は、この制約のもとで手計算できる数値に揃えてある。読むだけで済ませず、紙と電卓で途中の変形を追ってから解答を確かめると計算手順が定着しやすい。

## 目次

### 第I部 確率と分布
- [第1章 事象と確率](chapters/01_events_and_probability.md)
- [第2章 確率分布と母関数](chapters/02_distributions_and_generating_functions.md)
- [第3章 分布の特性値](chapters/03_distribution_characteristics.md)
- [第4章 変数変換](chapters/04_transformation_of_variables.md)
- [第5章 離散型分布](chapters/05_discrete_distributions.md)
- [第6章 連続型分布と標本分布](chapters/06_continuous_and_sampling_distributions.md)
- [第7章 極限定理と漸近理論](chapters/07_limit_theorems_and_asymptotics.md)

### 第II部 統計的推測
- [第8章 統計的推定の基礎](chapters/08_estimation_basics.md)
- [第9章 区間推定](chapters/09_interval_estimation.md)
- [第10章 検定の基礎と検定法の導出](chapters/10_hypothesis_testing_basics.md)
- [第11章 正規分布に関する検定](chapters/11_normal_distribution_tests.md)
- [第12章 一般の分布に関する検定法](chapters/12_general_distribution_tests.md)
- [第13章 ノンパラメトリック法](chapters/13_nonparametric_methods.md)

### 第III部 確率過程
- [第14章 マルコフ連鎖](chapters/14_markov_chains.md)
- [第15章 確率過程の基礎](chapters/15_stochastic_processes.md)

### 第IV部 回帰分析と実験計画
- [第16章 重回帰分析](chapters/16_multiple_regression.md)
- [第17章 回帰診断法](chapters/17_regression_diagnostics.md)
- [第18章 質的回帰](chapters/18_qualitative_regression.md)
- [第19章 回帰分析その他](chapters/19_other_regression_methods.md)
- [第20章 分散分析と実験計画法](chapters/20_anova_and_experimental_design.md)
- [第21章 標本調査法](chapters/21_sampling_methods.md)

### 第V部 多変量解析
- [第22章 主成分分析](chapters/22_principal_component_analysis.md)
- [第23章 判別分析](chapters/23_discriminant_analysis.md)
- [第24章 クラスター分析](chapters/24_cluster_analysis.md)
- [第25章 因子分析とグラフィカルモデル](chapters/25_factor_analysis_and_graphical_models.md)
- [第26章 その他の多変量解析手法](chapters/26_other_multivariate_methods.md)

### 第VI部 発展的モデリングと計算統計
- [第27章 時系列解析](chapters/27_time_series_analysis.md)
- [第28章 分割表](chapters/28_contingency_tables.md)
- [第29章 不完全データの統計処理](chapters/29_incomplete_data.md)
- [第30章 モデル選択](chapters/30_model_selection.md)
- [第31章 ベイズ法](chapters/31_bayesian_methods.md)
- [第32章 シミュレーション](chapters/32_simulation.md)
- [第33章 統計的因果推論](chapters/33_causal_inference.md)

### 付録と編集資料
- [全体系統図と学習ルート](appendix/overview_map.md)
- [公式と分布の早見表](appendix/formula_reference.md)
- [AI臭さの調査と編集規範](docs/anti_ai_writing_research.md)
