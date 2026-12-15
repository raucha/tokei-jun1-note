#!/usr/bin/env python3
"""Build static HTML textbook with 100 inline interactive figures from Markdown sources."""
import html
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

# (slug, num, title, part_name, base_js, extra_js, fig_summary)
CHAPTERS = [
    ("01_events_and_probability", "第1章", "事象と確率", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "ベン図・独立vs排反・陽性的中率"),
    ("02_distributions_and_generating_functions", "第2章", "確率分布と母関数", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "同時/条件付き分布・PGF・MGF接線"),
    ("03_distribution_characteristics", "第3章", "分布の特性値", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "歪度/尖度・無相関反例・イェンセン不等式"),
    ("04_transformation_of_variables", "第4章", "変数変換", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "1次元変換・Z²→χ²(1)・順序統計量"),
    ("05_discrete_distributions", "第5章", "離散型分布", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "超幾何vs二項・二項/ポアソン/正規・負の二項"),
    ("06_continuous_and_sampling_distributions", "第6章", "連続型分布と標本分布", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "ガンマ到着和・2変量正規断面・χ²/t/F分布"),
    ("07_limit_theorems_and_asymptotics", "第7章", "極限定理と漸近理論", "第I部 確率と分布", "fig_part1.js", "fig_extra1.js", "チェビシェフ上界・中心極限定理・デルタ法"),
    ("08_estimation_basics", "第8章", "統計的推定の基礎", "第II部 統計的推測", "fig_part1.js", "fig_extra1.js", "MSE分解・クラメール・ラオ下限・対数尤度"),
    ("09_interval_estimation", "第9章", "区間推定", "第II部 統計的推測", "fig_part1.js", "fig_extra1.js", "信頼区間反復・母分散非対称区間・ワルドvsウィルソン"),
    ("10_hypothesis_testing_basics", "第10章", "検定の基礎と検定法の導出", "第II部 統計的推測", "fig_part1.js", "fig_extra1.js", "α/β/検出力・検出力曲線・多重検定の罠"),
    ("11_normal_distribution_tests", "第11章", "正規分布に関する検定", "第II部 統計的推測", "fig_part1.js", "fig_extra1.js", "t検定p値・スチューデントvsウェルチ・フィッシャーz変換"),
    ("12_general_distribution_tests", "第12章", "一般の分布に関する検定法", "第II部 統計的推測", "fig_part2.js", "fig_extra2.js", "適合度χ²・2×2独立性検定・正規Q-Q診断"),
    ("13_nonparametric_methods", "第13章", "ノンパラメトリック法", "第II部 統計的推測", "fig_part2.js", "fig_extra2.js", "符号付順位・外れ値t vs U・順位相関3種"),
    ("14_markov_chains", "第14章", "マルコフ連鎖", "第III部 確率過程", "fig_part2.js", "fig_extra2.js", "状態分類グラフ・定常分布収束・破産確率"),
    ("15_stochastic_processes", "第15章", "確率過程の基礎", "第III部 確率過程", "fig_part2.js", "fig_extra2.js", "ポアソン過程パス・M/M/1待ち行列・ブラウン運動"),
    ("16_multiple_regression", "第16章", "重回帰分析", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "正射影と直交残差・OLS平方和・信頼帯vs予測帯"),
    ("17_regression_diagnostics", "第17章", "回帰診断法", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "てこ比/クック距離ドラッグ・残差4診断・VIF膨張"),
    ("18_qualitative_regression", "第18章", "質的回帰", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "線形vsロジスティック・ポアソン回帰・ROC曲線"),
    ("19_other_regression_methods", "第19章", "回帰分析その他", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "OLS vs WLS・リッジvsラッソ幾何・平滑化スプライン"),
    ("20_anova_and_experimental_design", "第20章", "分散分析と実験計画法", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "群間/群内F検定・多重比較幅・交互作用プロット"),
    ("21_sampling_methods", "第21章", "標本調査法", "第IV部 回帰分析と実験計画", "fig_part2.js", "fig_extra2.js", "有限母集団修正・層化配分比較・設計効果Deff"),
    ("22_principal_component_analysis", "第22章", "主成分分析", "第V部 多変量解析", "fig_part2.js", "fig_extra2.js", "射影軸回転・共分散vs相関行列・スクリープロット"),
    ("23_discriminant_analysis", "第23章", "判別分析", "第V部 多変量解析", "fig_part3.js", "fig_extra3.js", "フィッシャー射影比・LDA vs QDA境界・混同行列指標"),
    ("24_cluster_analysis", "第24章", "クラスター分析", "第V部 多変量解析", "fig_part3.js", "fig_extra3.js", "階層結合法比較・k-means反復・エルボー/シルエット"),
    ("25_factor_analysis_and_graphical_models", "第25章", "因子分析とグラフィカルモデル", "第V部 多変量解析", "fig_part3.js", "fig_extra3.js", "共通性/独自性分解・因子回転・精度行列GGM"),
    ("26_other_multivariate_methods", "第26章", "その他の多変量解析手法", "第V部 多変量解析", "fig_part3.js", "fig_extra3.js", "MDS配置復元・決定木ジニ分割・バギング分散削減"),
    ("27_time_series_analysis", "第27章", "時系列解析", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "AR(2)定常三角形・AR/MAとACF/PACF・見せかけ回帰"),
    ("28_contingency_tables", "第28章", "分割表", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "RRとORの乖離・フィッシャー正確検定・シンプソン逆転"),
    ("29_incomplete_data", "第29章", "不完全データの統計処理", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "MCAR/MAR/MNAR・EM反復ステップ・KM生存曲線"),
    ("30_model_selection", "第30章", "モデル選択", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "バイアス分散U字・多項式AIC/BIC・K分割CV"),
    ("31_bayesian_methods", "第31章", "ベイズ法", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "ベータ二項更新・正規精度加重・等裾vsHPD区間"),
    ("32_simulation", "第32章", "シミュレーション", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "棄却サンプリング・MCMC混合・ブートストラップ"),
    ("33_causal_inference", "第33章", "統計的因果推論", "第VI部 発展的モデリングと計算統計", "fig_part3.js", "fig_extra3.js", "選択バイアス分解・DAG d分離・差分の差分法DID"),
]

# Inline figure placement per chapter: list of (section_idx_1based, fig_id, short_label)
# Placed right at the end of the specified <h2> section (before the next <h2>).
CHAPTER_FIGURES = {
    "01": [(2, "fig-ch01-a", "加法定理と条件付き確率"), (4, "fig-ch01-b", "独立と排反の違い"), (5, "fig-ch01", "ベイズ更新と陽性的中率")],
    "02": [(2, "fig-ch02-a", "同時・周辺・条件付き分布"), (4, "fig-ch02-b", "確率母関数と独立和"), (5, "fig-ch02", "PDF・CDF・MGF接線")],
    "03": [(2, "fig-ch03", "歪度・尖度と平均のずれ"), (4, "fig-ch03-a", "無相関と非独立の反例"), (6, "fig-ch03-b", "イェンセンの不等式")],
    "04": [(1, "fig-ch04-a", "1次元変換とヤコビアン"), (2, "fig-ch04-b", "非単調変換 Z²→χ²(1)"), (5, "fig-ch04", "順序統計量の密度")],
    "05": [(3, "fig-ch05-a", "超幾何分布と二項近似"), (4, "fig-ch05", "二項・ポアソン・正規比較"), (6, "fig-ch05-b", "幾何・負の二項分布")],
    "06": [(2, "fig-ch06-a", "指数分布とガンマ分布"), (4, "fig-ch06-b", "2変量正規と条件付き分布"), (5, "fig-ch06", "標本分布 χ²・t・F")],
    "07": [(1, "fig-ch07-a", "チェビシェフ上界と実裾確率"), (4, "fig-ch07", "中心極限定理シミュレーション"), (7, "fig-ch07-b", "デルタ法の線形近似")],
    "08": [(1, "fig-ch08-a", "バイアス・分散トレードオフ"), (3, "fig-ch08-b", "クラメール・ラオ下限比較"), (5, "fig-ch08", "対数尤度とフィッシャー情報量")],
    "09": [(1, "fig-ch09", "信頼区間の反復抽出実験"), (3, "fig-ch09-a", "母分散の非対称信頼区間"), (5, "fig-ch09-b", "ワルド型 vs ウィルソン型")],
    "10": [(2, "fig-ch10", "過誤 α・β と検出力"), (3, "fig-ch10-a", "検出力曲線と標本サイズ"), (6, "fig-ch10-b", "多重検定とFWER爆発")],
    "11": [(1, "fig-ch11", "1標本t検定とp値"), (4, "fig-ch11-a", "スチューデント vs ウェルチ"), (6, "fig-ch11-b", "フィッシャーのz変換")],
    "12": [(2, "fig-ch12", "適合度検定のχ²分布"), (3, "fig-ch12-a", "2×2独立性検定とG統計量"), (6, "fig-ch12-b", "正規Q-Qプロット診断")],
    "13": [(1, "fig-ch13-a", "符号検定 vs 符号付順位検定"), (2, "fig-ch13", "外れ値でのt検定 vs 順位和"), (4, "fig-ch13-b", "ピアソン・スピアマン・ケンドール")],
    "14": [(3, "fig-ch14-a", "状態分類とグラフ構造"), (4, "fig-ch14", "定常分布への収束"), (6, "fig-ch14-b", "破産確率の曲線")],
    "15": [(1, "fig-ch15-a", "ポアソン過程の標本経路"), (4, "fig-ch15", "M/M/1待ち行列の定常分布"), (5, "fig-ch15-b", "ブラウン運動と√t包絡線")],
    "16": [(3, "fig-ch16-a", "正射影と残差の直交性"), (5, "fig-ch16", "最小二乗直線と平方和分解"), (6, "fig-ch16-b", "信頼区間帯 vs 予測区間帯")],
    "17": [(2, "fig-ch17", "てこ比とクックの距離ドラッグ"), (3, "fig-ch17-a", "残差プロット4類型診断"), (4, "fig-ch17-b", "多重共線性とVIF膨張")],
    "18": [(1, "fig-ch18-a", "線形回帰の破綻 vs ロジット"), (6, "fig-ch18-b", "ポアソン回帰と対数リンク"), (7, "fig-ch18", "ロジスティック曲線とROC")],
    "19": [(1, "fig-ch19-a", "OLS vs 重み付き最小二乗法"), (3, "fig-ch19", "リッジ(L2) vs ラッソ(L1)幾何"), (5, "fig-ch19-b", "平滑化スプラインのλ調整")],
    "20": [(1, "fig-ch20", "群間/群内変動とF検定"), (2, "fig-ch20-b", "多重比較の信頼区間幅"), (3, "fig-ch20-a", "交互作用プロット")],
    "21": [(1, "fig-ch21-a", "有限母集団修正と抽出率"), (2, "fig-ch21", "単純無作為 vs 層化抽出"), (3, "fig-ch21-b", "集落抽出の設計効果Deff")],
    "22": [(1, "fig-ch22", "射影角度による分散最大化"), (4, "fig-ch22-a", "共分散行列 vs 相関行列"), (7, "fig-ch22-b", "スクリープロットと寄与率")],
    "23": [(1, "fig-ch23-a", "フィッシャー射影基準の最大化"), (4, "fig-ch23", "LDA vs QDA 判別境界"), (7, "fig-ch23-b", "混同行列と適合率・F1値")],
    "24": [(3, "fig-ch24-a", "最短距離法 vs ウォード法"), (4, "fig-ch24", "k-means法の反復ステップ"), (5, "fig-ch24-b", "エルボー法とシルエット係数")],
    "25": [(1, "fig-ch25-a", "共通性と独自性の分散分解"), (2, "fig-ch25", "因子負荷量の直交回転"), (3, "fig-ch25-b", "精度行列Ωと無向グラフ")],
    "26": [(2, "fig-ch26-a", "MDSによる距離からの配置復元"), (4, "fig-ch26", "決定木の分割閾値とジニ"), (4, "fig-ch26-b", "バギングの分散削減")],
    "27": [(2, "fig-ch27-a", "AR(2)の定常三角形とパス"), (3, "fig-ch27", "AR(1)・MA(1)とACF/PACF"), (5, "fig-ch27-b", "見せかけの回帰シミュレーション")],
    "28": [(1, "fig-ch28-a", "相対リスクとオッズ比の乖離"), (3, "fig-ch28-b", "フィッシャーの正確確率検定"), (4, "fig-ch28", "シンプソンのパラドックス")],
    "29": [(1, "fig-ch29-a", "欠測メカニズムとバイアス"), (3, "fig-ch29-b", "EMアルゴリズムの反復更新"), (4, "fig-ch29", "カプラン・マイヤー生存曲線")],
    "30": [(1, "fig-ch30-a", "バイアス²・分散のU字曲線"), (4, "fig-ch30", "多項式次数とAIC・BIC"), (5, "fig-ch30-b", "K-分割交差検証の構造")],
    "31": [(2, "fig-ch31", "ベータ・二項モデルの更新"), (2, "fig-ch31-a", "正規モデルの精度加重平均"), (4, "fig-ch31-b", "等裾区間 vs HPD区間")],
    "32": [(2, "fig-ch32-a", "棄却サンプリングと受理率"), (4, "fig-ch32", "メトロポリス・ヘイスティングス"), (5, "fig-ch32-b", "ブートストラップ再標本化")],
    "33": [(1, "fig-ch33-a", "単純比較と選択バイアス分解"), (3, "fig-ch33", "DAGの条件付けとd分離"), (5, "fig-ch33-b", "差分の差分法と平行トレンド")],
}


def render_markdown_with_math(md_text: str) -> str:
    tokens = []

    def stash(m):
        idx = len(tokens)
        tokens.append(m.group(0))
        return f"@@MATHTOKEN{idx}@@"

    protected = re.sub(r"\$\$[\s\S]*?\$\$", stash, md_text)
    protected = re.sub(r"(?<!\\)\$(?!\$)([^\n$]+?)(?<!\\)\$", stash, protected)

    md = MarkdownIt("commonmark", {"html": True, "typographer": False}).enable("table")
    html_out = md.render(protected)

    for idx, tok in enumerate(tokens):
        safe_tok = tok.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        html_out = html_out.replace(f"@@MATHTOKEN{idx}@@", safe_tok)

    html_out = re.sub(r"<table>", '<div class="table-wrap"><table>', html_out)
    html_out = re.sub(r"</table>", "</table></div>", html_out)

    html_out = re.sub(r'href="([^"]+)\.md(#[^"]*)?"', r'href="\1.html\2"', html_out)
    html_out = html_out.replace('href="../README.html"', 'href="../index.html"')
    html_out = html_out.replace('href="README.html"', 'href="index.html"')
    return html_out


def build_sidebar(current_rel: str, depth: int) -> str:
    prefix = "../" * depth
    parts = [
        f'<a class="sidebar-brand" href="{prefix}index.html">'
        f"統計検定準1級 学習テキスト"
        f"<small>全33章・100点のインタラクティブ図版</small></a>",
        '<div class="sidebar-search">'
        '<div class="search-input-wrap">'
        '<input id="site-search" type="search" placeholder="キーワード検索（/）" autocomplete="off" aria-label="教材内キーワード検索">'
        '<button id="site-search-clear" class="search-clear" type="button" aria-label="検索をクリア" hidden>×</button>'
        "</div>"
        '<div id="site-search-meta" class="search-meta" hidden></div>'
        '<div id="site-search-results" class="search-results" hidden></div>'
        "</div>",
        '<div id="sidebar-toc-wrap">',
        '<div class="sidebar-group-title">付録・案内</div><ul class="sidebar-nav">',
    ]
    for rel, label in [
        ("index.html", "トップページ・目次"),
        ("appendix/overview_map.html", "全体系統図と学習ルート"),
        ("appendix/formula_reference.html", "公式と分布の早見表"),
        ("docs/anti_ai_writing_research.html", "編集規範とAI臭さ対策"),
    ]:
        cls = ' class="active"' if current_rel == rel else ""
        parts.append(f'<li><a href="{prefix}{rel}"{cls}>{label}</a></li>')
    parts.append("</ul>")

    cur_part = None
    for slug, num, title, part_name, _, _, _ in CHAPTERS:
        if part_name != cur_part:
            if cur_part is not None:
                parts.append("</ul>")
            cur_part = part_name
            parts.append(f'<div class="sidebar-group-title">{part_name}</div><ul class="sidebar-nav">')
        rel = f"chapters/{slug}.html"
        cls = ' class="active"' if current_rel == rel else ""
        parts.append(f'<li><a href="{prefix}{rel}"{cls}>{num} {title}</a></li>')
    parts.append("</ul>")
    parts.append("</div>")
    return "\n".join(parts)


def wrap_page(title: str, body_html: str, current_rel: str, depth: int, extra_scripts=None) -> str:
    prefix = "../" * depth
    sidebar_html = build_sidebar(current_rel, depth)
    scripts = [
        f'<script src="{prefix}assets/search_index.js"></script>',
        f'<script src="{prefix}assets/app.js"></script>',
    ]
    if extra_scripts:
        for sc in extra_scripts:
            scripts.append(f'<script src="{prefix}assets/{sc}"></script>')
    scripts_html = "\n  ".join(scripts)

    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(title)} — 統計検定準1級 学習テキスト</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <link rel="stylesheet" href="{prefix}assets/style.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"
    onload="renderMathInElement(document.body, {{delimiters:[{{left:'$$',right:'$$',display:true}},{{left:'$',right:'$',display:false}}], throwOnError:false}});"></script>
</head>
<body data-root="{prefix}">
  <button id="menu-toggle" class="menu-toggle" type="button" aria-label="目次を開く">目次</button>
  <div id="sidebar-backdrop" class="sidebar-backdrop"></div>
  <div class="layout">
    <aside id="sidebar" class="sidebar">
      {sidebar_html}
    </aside>
    <main class="main-wrap">
      <article class="article">
        {body_html}
      </article>
    </main>
  </div>
  {scripts_html}
</body>
</html>
"""


def inject_figures_inline(html_body: str, ch_code: str) -> str:
    """Insert 3 interactive figure containers inline at the end of their target <h2> sections, plus a quick-jump strip under <h1>."""
    specs = CHAPTER_FIGURES.get(ch_code, [])
    if not specs:
        return html_body

    # 1. Insert quick-jump strip right after </h1>
    links = " ".join(f'<a href="#{fid}">{html.escape(label)}</a>' for _, fid, label in specs)
    toc_html = f'<div class="fig-toc"><span class="fig-toc-label">この章の図版（{len(specs)}点）</span>{links}</div>'
    html_body = html_body.replace("</h1>", "</h1>\n" + toc_html, 1)

    # 2. Split HTML by <h2> headings so each figure goes right at the end of section `sec_idx`
    # parts[0] is intro (h1 + intro prose), parts[1] is <h2>#1 + body, parts[2] is <h2>#2 + body, ...
    chunks = re.split(r"(?=<h2>)", html_body)
    # Count non-exercise sections (before <h2>確認問題</h2>)
    ex_idx = None
    for i, ch in enumerate(chunks):
        if ch.startswith("<h2>確認問題</h2>"):
            ex_idx = i
            break
    max_sec = (ex_idx - 1) if ex_idx is not None else (len(chunks) - 1)

    for sec_idx, fid, _ in specs:
        target = min(sec_idx, max_sec)
        if target < 1:
            target = 1
        div = f'\n<div id="{fid}"></div>\n'
        # If chunk ends with <hr>, place figure before <hr>
        if re.search(r"<hr>\s*$", chunks[target]):
            chunks[target] = re.sub(r"(<hr>\s*)$", div + r"\1", chunks[target], count=1)
        else:
            chunks[target] = chunks[target] + div

    return "".join(chunks)


def wrap_answers_collapsible(html_body: str) -> str:
    m = re.search(r"<h[23]>解答と解説</h[23]>", html_body)
    if m:
        start = m.start()
        rest = html_body[m.end():]
        end_m = re.search(r"<hr>\s*<p><a ", rest)
        if end_m:
            ans_inner = rest[:end_m.start()]
            tail = rest[end_m.start():]
        else:
            ans_inner = rest
            tail = ""
        box = (
            '<details class="answer-box">'
            "<summary>解答と解説を表示する</summary>"
            f'<div class="answer-body">{ans_inner}</div>'
            "</details>"
        )
        return html_body[:start] + box + tail

    m2 = re.search(r"(<h3>(?:解答1|問題1の解答|問1の解答)</h3>|<p><strong>(?:問1の解答|問題1の解答|解答1)</strong></p>)", html_body)
    if m2:
        start = m2.start()
        rest = html_body[start:]
        end_m = re.search(r"<hr>\s*<p><a ", rest)
        if end_m:
            ans_inner = rest[:end_m.start()]
            tail = rest[end_m.start():]
        else:
            ans_inner = rest
            tail = ""
        box = (
            '<details class="answer-box">'
            "<summary>確認問題の解答と解説を表示する</summary>"
            f'<div class="answer-body">{ans_inner}</div>'
            "</details>"
        )
        return html_body[:start] + box + tail
    return html_body


def replace_footer_nav(html_body: str, idx: int) -> str:
    html_body = re.sub(r"<hr>\s*<p><a [^>]+>.*?</a>\s*\|.*?</p>\s*$", "", html_body, flags=re.S)
    if idx > 0:
        pslug, pnum, ptitle, _, _, _, _ = CHAPTERS[idx - 1]
        prev_link = f'<a href="{pslug}.html">← {pnum} {ptitle}</a>'
    else:
        prev_link = '<a href="../index.html">← 目次へ</a>'
    if idx < len(CHAPTERS) - 1:
        nslug, nnum, ntitle, _, _, _, _ = CHAPTERS[idx + 1]
        next_link = f'<a href="{nslug}.html">{nnum} {ntitle} →</a>'
    else:
        next_link = '<a href="../appendix/overview_map.html">全体系統図へ →</a>'
    footer = (
        '<nav class="chapter-footer">'
        f"<span>{prev_link}</span>"
        '<span><a href="../index.html">目次</a> ・ <a href="../appendix/formula_reference.html">公式早見表</a></span>'
        f"<span>{next_link}</span>"
        "</nav>"
    )
    return html_body + "\n" + footer


def build_index():
    intro = """<h1>統計検定準1級 学習テキスト</h1>
<p>『日本統計学会公式認定 統計検定準1級対応 統計学実践ワークブック 増補版』の全33章の学習範囲に対応した、自習用HTMLテキストである（統計検定センターおよび日本統計学会とは無関係の非公式な学習教材として独自に執筆・作図したものである）。各章では具体的な数値例や前章までの手法が行き詰まる場面を起点に一般式を導き、本文の理解の要所に<strong>各章3点・全体で100点のインタラクティブ図版</strong>をインライン配置した。</p>
<p>公式だけを後から引き直したいときは <a href="appendix/formula_reference.html">公式と分布の早見表</a>、単元どうしの前後関係を俯瞰したいときは <a href="appendix/overview_map.html">全体系統図と学習ルート</a>、文体設計の指針は <a href="docs/anti_ai_writing_research.html">編集規範とAI臭さ対策</a> を参照されたい。</p>
"""
    sections = [intro]
    cur_part = None
    for slug, num, title, part_name, _, _, fig_desc in CHAPTERS:
        if part_name != cur_part:
            if cur_part is not None:
                sections.append("</div>")
            cur_part = part_name
            sections.append(f'<h2>{part_name}</h2>\n<div class="part-grid">')
        sections.append(
            f'<a class="part-card" href="chapters/{slug}.html">'
            f'<div class="ch-num">{num}</div>'
            f'<div class="ch-name">{title}</div>'
            f'<div class="ch-fig">図版3点：{fig_desc}</div>'
            f"</a>"
        )
    sections.append("</div>")
    page = wrap_page("目次", "\n".join(sections), "index.html", depth=0)
    (SITE / "index.html").write_text(page, encoding="utf-8")


def add_heading_ids(html_body: str) -> str:
    """Assign stable sec-N anchor IDs to h2 and h3 headings for direct search jumps."""
    counter = [0]

    def repl(m):
        tag, inner = m.group(1), m.group(2)
        counter[0] += 1
        return f'<{tag} id="sec-{counter[0]}">{inner}</{tag}>'

    return re.sub(r"<(h[23])>([\s\S]*?)</\1>", repl, html_body)


def clean_search_text(raw: str) -> str:
    """Normalize LaTeX math and HTML text into readable, searchable Japanese/ASCII text."""
    s = raw
    # Replace common Greek/math LaTeX macros with readable glyphs
    repls = [
        (r"\\chi\^2", "χ² カイ二乗"),
        (r"\\chi", "χ カイ"),
        (r"\\sigma", "σ"), (r"\\mu", "μ"), (r"\\lambda", "λ"),
        (r"\\beta", "β"), (r"\\alpha", "α"), (r"\\theta", "θ"),
        (r"\\rho", "ρ"), (r"\\pi", "π"), (r"\\phi", "φ"),
        (r"\\tau", "τ"), (r"\\varepsilon|\\epsilon", "ε"),
        (r"\\Sigma", "Σ"), (r"\\Omega", "Ω"), (r"\\Lambda", "Λ"),
        (r"\\Delta", "Δ"), (r"\\times", "×"),
        (r"\\text\{([^}]*)\}|\\mathrm\{([^}]*)\}|\\operatorname\{([^}]*)\}", r" \1\2\3 "),
        (r"\\[a-zA-Z]+", " "),
        (r"[\$\{\}\^_~`\\]", " "),
    ]
    for pat, rep in repls:
        s = re.sub(pat, rep, s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def extract_index_entries(page_rel: str, chapter_label: str, body_html: str, ch_code: str = None, kind_default: str = "sec"):
    """Extract section-level and figure-level search index entries from rendered HTML."""
    soup = BeautifulSoup(body_html, "html.parser")
    entries = []

    # 1. Interactive figure entries (for chapters and overview map)
    if ch_code and ch_code in CHAPTER_FIGURES:
        for _, fid, flabel in CHAPTER_FIGURES[ch_code]:
            entries.append({
                "p": f"{page_rel}#{fid}",
                "c": chapter_label,
                "s": f"図版：{flabel}",
                "t": f"{chapter_label} インタラクティブ図 {flabel}",
                "k": "fig",
            })

    # 2. Split by h2/h3 headings to index each section cleanly
    h1 = soup.find("h1")
    intro_parts = []
    cur_sec_id = ""
    cur_sec_title = chapter_label
    cur_buf = []

    def flush():
        txt = clean_search_text(" ".join(cur_buf))
        if not txt:
            return
        url = f"{page_rel}#{cur_sec_id}" if cur_sec_id else page_rel
        entries.append({
            "p": url,
            "c": chapter_label,
            "s": clean_search_text(cur_sec_title),
            "t": txt[:1400],
            "k": kind_default,
        })

    for node in soup.children:
        if not getattr(node, "name", None):
            continue
        if node.name == "h1":
            continue
        if node.name in ("div",) and (node.get("class") == ["fig-toc"] or (node.get("id") or "").startswith("fig-")):
            continue
        if node.name == "nav":
            continue
        if node.name in ("h2", "h3"):
            flush()
            cur_sec_id = node.get("id", "")
            cur_sec_title = node.get_text(" ", strip=True)
            cur_buf = []
        else:
            cur_buf.append(node.get_text(" ", strip=True))
    flush()
    return entries


def build_chapters():
    out_dir = SITE / "chapters"
    out_dir.mkdir(parents=True, exist_ok=True)
    all_entries = []
    for idx, (slug, num, title, _, js_part, js_extra, _) in enumerate(CHAPTERS):
        src = ROOT / "chapters" / f"{slug}.md"
        md_text = src.read_text(encoding="utf-8")
        body = render_markdown_with_math(md_text)
        ch_code = slug[:2]
        body = inject_figures_inline(body, ch_code)
        body = wrap_answers_collapsible(body)
        body = add_heading_ids(body)
        body = replace_footer_nav(body, idx)
        rel = f"chapters/{slug}.html"
        all_entries.extend(extract_index_entries(rel, f"{num} {title}", body, ch_code=ch_code))
        page = wrap_page(
            f"{num} {title}",
            body,
            rel,
            depth=1,
            extra_scripts=["fig_core.js", js_part, js_extra],
        )
        (out_dir / f"{slug}.html").write_text(page, encoding="utf-8")
    return all_entries


def build_appendices():
    app_dir = SITE / "appendix"
    app_dir.mkdir(parents=True, exist_ok=True)
    all_entries = []

    ov_md = (ROOT / "appendix" / "overview_map.md").read_text(encoding="utf-8")
    ov_md = re.sub(r"```mermaid[\s\S]*?```", '<div id="fig-overview"></div>', ov_md)
    ov_body = add_heading_ids(render_markdown_with_math(ov_md))
    all_entries.append({
        "p": "appendix/overview_map.html#fig-overview",
        "c": "全体系統図と学習ルート",
        "s": "図版：全33章インタラクティブ理論系統図",
        "t": "全体系統図 依存関係 学習ルート ロードマップ",
        "k": "fig",
    })
    all_entries.extend(extract_index_entries("appendix/overview_map.html", "全体系統図と学習ルート", ov_body, kind_default="app"))
    ov_page = wrap_page(
        "全体系統図と学習ルート",
        ov_body,
        "appendix/overview_map.html",
        depth=1,
        extra_scripts=["fig_core.js", "fig_part3.js"],
    )
    (app_dir / "overview_map.html").write_text(ov_page, encoding="utf-8")

    fm_md = (ROOT / "appendix" / "formula_reference.md").read_text(encoding="utf-8")
    fm_body = add_heading_ids(render_markdown_with_math(fm_md))
    all_entries.extend(extract_index_entries("appendix/formula_reference.html", "公式と分布の早見表", fm_body, kind_default="app"))
    search_bar = (
        '<div class="filter-bar">'
        '<input id="formula-filter" type="search" placeholder="分布名・検定名・キーワードで絞り込む（例：ポアソン、デルタ法、AIC）">'
        '<span id="formula-filter-status" style="font-size:0.85rem;color:#565d66;"></span>'
        "</div>"
    )
    fm_body = fm_body.replace("</h1>", "</h1>\n" + search_bar, 1)
    fm_page = wrap_page(
        "公式と分布の早見表",
        fm_body,
        "appendix/formula_reference.html",
        depth=1,
    )
    (app_dir / "formula_reference.html").write_text(fm_page, encoding="utf-8")

    docs_dir = SITE / "docs"
    docs_dir.mkdir(parents=True, exist_ok=True)
    doc_md = (ROOT / "docs" / "anti_ai_writing_research.md").read_text(encoding="utf-8")
    doc_body = add_heading_ids(render_markdown_with_math(doc_md))
    all_entries.extend(extract_index_entries("docs/anti_ai_writing_research.html", "編集規範とAI臭さ対策", doc_body, kind_default="app"))
    doc_page = wrap_page(
        "編集規範とAI臭さ対策",
        doc_body,
        "docs/anti_ai_writing_research.html",
        depth=1,
    )
    (docs_dir / "anti_ai_writing_research.html").write_text(doc_page, encoding="utf-8")
    return all_entries


def main():
    build_index()
    entries = build_chapters()
    entries.extend(build_appendices())
    idx_js = "window.SEARCH_INDEX = " + json.dumps(entries, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (SITE / "assets" / "search_index.js").write_text(idx_js, encoding="utf-8")
    (SITE / ".nojekyll").write_text("", encoding="utf-8")
    total_figs = sum(len(v) for v in CHAPTER_FIGURES.values()) + 1
    print(f"Built HTML textbook in {SITE} ({len(CHAPTERS) + 4} pages, {total_figs} interactive figures, {len(entries)} search entries).")


if __name__ == "__main__":
    main()
