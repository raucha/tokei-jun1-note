(function () {
  // Mobile sidebar toggle
  const btn = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (btn && sidebar && backdrop) {
    const toggle = (open) => {
      sidebar.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
    };
    btn.addEventListener("click", () => toggle(!sidebar.classList.contains("open")));
    backdrop.addEventListener("click", () => toggle(false));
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
      const q = filterInput.value.trim().toLowerCase();
      let visible = 0;
      rows.forEach((el) => {
        const hit = !q || el.textContent.toLowerCase().includes(q);
        el.style.display = hit ? "" : "none";
        if (hit) visible++;
      });
      if (statusEl) {
        statusEl.textContent = q ? `${visible} 件一致` : "";
      }
    });
  }
})();
