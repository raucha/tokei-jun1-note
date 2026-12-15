(function () {
  // Mobile sidebar toggle
  const btn = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const setSidebarOpen = (open) => {
    if (sidebar && backdrop) {
      sidebar.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
    }
  };
  if (btn && sidebar && backdrop) {
    btn.addEventListener("click", () => setSidebarOpen(!sidebar.classList.contains("open")));
    backdrop.addEventListener("click", () => setSidebarOpen(false));
  }

  // Scroll active sidebar link into view
  const active = document.querySelector(".sidebar-nav a.active");
  if (active) {
    active.scrollIntoView({ block: "center" });
  }

  // Formula table search filter (appendix/formula_reference.html)
  const filterInput = document.getElementById("formula-filter");
  if (filterInput) {
    const statusEl = document.getElementById("formula-filter-status");
    const rows = Array.from(document.querySelectorAll(".article tbody tr, .article ul li"));
    filterInput.addEventListener("input", () => {
      const q = filterInput.value.trim().normalize("NFKC").toLowerCase();
      let visible = 0;
      rows.forEach((el) => {
        const hit = !q || el.textContent.normalize("NFKC").toLowerCase().includes(q);
        el.style.display = hit ? "" : "none";
        if (hit) visible++;
      });
      if (statusEl) {
        statusEl.textContent = q ? `${visible} 件一致` : "";
      }
    });
  }

  // Global static full-text keyword search in sidebar
  const searchInput = document.getElementById("site-search");
  const clearBtn = document.getElementById("site-search-clear");
  const metaEl = document.getElementById("site-search-meta");
  const resultsEl = document.getElementById("site-search-results");
  const tocWrap = document.getElementById("sidebar-toc-wrap");
  const index = window.SEARCH_INDEX || [];

  if (searchInput && resultsEl && tocWrap && index.length) {
    const rootPrefix = document.body.getAttribute("data-root") || "";
    const norm = (s) => (s || "").normalize("NFKC").toLowerCase();
    const prepared = index.map((item) => ({
      item,
      cNorm: norm(item.c),
      sNorm: norm(item.s),
      tNorm: norm(item.t),
    }));

    const escHtml = (s) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const highlight = (str, terms) => {
      let out = escHtml(str);
      terms.forEach((t) => {
        if (!t) return;
        const safe = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out.replace(new RegExp(safe, "gi"), (m) => `<mark>${m}</mark>`);
      });
      return out;
    };

    const makeSnippet = (rawText, normText, terms) => {
      let pos = -1;
      for (const t of terms) {
        const i = normText.indexOf(t);
        if (i !== -1 && (pos === -1 || i < pos)) pos = i;
      }
      if (pos === -1) return rawText.slice(0, 72) + (rawText.length > 72 ? "…" : "");
      const start = Math.max(0, pos - 24);
      const end = Math.min(rawText.length, pos + 64);
      return (start > 0 ? "…" : "") + rawText.slice(start, end) + (end < rawText.length ? "…" : "");
    };

    let selIdx = -1;

    const updateSelection = () => {
      const items = resultsEl.querySelectorAll(".search-item");
      items.forEach((el, i) => el.classList.toggle("selected", i === selIdx));
      if (selIdx >= 0 && items[selIdx]) {
        items[selIdx].scrollIntoView({ block: "nearest" });
      }
    };

    const runSearch = () => {
      const rawQ = searchInput.value.trim();
      const hasQ = rawQ.length > 0;
      clearBtn.hidden = !hasQ;
      metaEl.hidden = !hasQ;
      resultsEl.hidden = !hasQ;
      tocWrap.hidden = hasQ;
      selIdx = -1;
      if (!hasQ) {
        resultsEl.innerHTML = "";
        return;
      }

      const terms = norm(rawQ).split(/\s+/).filter(Boolean);
      const scored = [];
      for (const entry of prepared) {
        let ok = true;
        let score = 0;
        for (const t of terms) {
          const inS = entry.sNorm.includes(t);
          const inC = entry.cNorm.includes(t);
          const inT = entry.tNorm.includes(t);
          if (!inS && !inC && !inT) {
            ok = false;
            break;
          }
          if (inS) score += 20;
          if (inC) score += 10;
          if (inT) {
            let count = 0, idx = 0;
            while ((idx = entry.tNorm.indexOf(t, idx)) !== -1 && count < 6) {
              count++;
              idx += t.length;
            }
            score += count * 2;
          }
        }
        if (ok) {
          if (entry.item.k === "fig") score += 3;
          scored.push({ entry, score });
        }
      }

      scored.sort((a, b) => b.score - a.score);
      const limit = 25;
      const shown = scored.slice(0, limit);
      metaEl.textContent = scored.length
        ? `${scored.length} 件一致${scored.length > limit ? `（上位 ${limit} 件を表示）` : ""}`
        : "一致する項目はありません";

      resultsEl.innerHTML = shown
        .map(({ entry }) => {
          const it = entry.item;
          const badge = it.k === "fig" ? '<span class="search-badge fig">図版</span>' : it.k === "app" ? '<span class="search-badge">付録</span>' : '<span class="search-badge">節</span>';
          const snip = makeSnippet(it.t, entry.tNorm, terms);
          return (
            `<a class="search-item" href="${rootPrefix}${it.p}">` +
            `<div class="search-item-head">${badge}<span>${highlight(it.c, terms)}</span></div>` +
            `<div class="search-item-title">${highlight(it.s, terms)}</div>` +
            `<div class="search-snippet">${highlight(snip, terms)}</div>` +
            `</a>`
          );
        })
        .join("");

      resultsEl.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => setSidebarOpen(false));
      });
    };

    searchInput.addEventListener("input", runSearch);
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      runSearch();
      searchInput.focus();
    });

    searchInput.addEventListener("keydown", (ev) => {
      const items = resultsEl.querySelectorAll(".search-item");
      if (ev.key === "Escape") {
        searchInput.value = "";
        runSearch();
        searchInput.blur();
      } else if (ev.key === "ArrowDown" && items.length) {
        ev.preventDefault();
        selIdx = Math.min(items.length - 1, selIdx + 1);
        updateSelection();
      } else if (ev.key === "ArrowUp" && items.length) {
        ev.preventDefault();
        selIdx = Math.max(0, selIdx - 1);
        updateSelection();
      } else if (ev.key === "Enter" && selIdx >= 0 && items[selIdx]) {
        ev.preventDefault();
        items[selIdx].click();
      }
    });

    // Press '/' anywhere to focus search
    document.addEventListener("keydown", (ev) => {
      const tag = (ev.target && ev.target.tagName) || "";
      if (ev.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        ev.preventDefault();
        setSidebarOpen(true);
        searchInput.focus();
        searchInput.select();
      }
    });
  }
})();
