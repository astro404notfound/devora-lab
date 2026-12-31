(() => {
  const head = el("h2", "", "Reports"), list = el("div", "", "");
  $("stats").after(head, list);
  async function loadReports() {
    const { data, error } = await db.rpc("admin_reports");
    if (error) return list.textContent = "Reports unavailable: " + error.message;
    head.textContent = `Reports (${data.filter(r => !r.fixed).length} open)`;
    list.textContent = data.length ? "" : "No reports yet.";
    data.forEach(r => {
      const card = el("div", "user", `${r.kind}: ${r.message}`), btn = el("button", "", r.fixed ? "Fixed ✓ (tap to reopen)" : "Mark as fixed");
      card.style.opacity = r.fixed ? ".5" : "1";
      card.append(el("small", "", `${r.email} · ${when(r.created_at)}`), el("small", "", r.page || ""), el("small", "", r.device || ""), btn);
      btn.onclick = async () => { btn.disabled = true; await db.rpc("admin_mark", { p_id: r.id, p_fixed: !r.fixed }); loadReports(); };
      list.append(card);
    });
  }
  $("reload").addEventListener("click", loadReports);
  loadReports();
})();
