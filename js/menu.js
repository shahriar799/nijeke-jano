/* Personality Types mega menu: a button that opens a panel; closes on outside click, Escape, or choosing a type. */
(function () {
  document.querySelectorAll('a[href="#coffee"]').forEach(a => a.addEventListener("click", e => {
    const t = document.getElementById("coffee");
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
  const m = document.querySelector(".mega");
  if (!m) return;
  const btn = m.querySelector(".mega-btn"), panel = m.querySelector(".mega-panel");
  const set = open => { btn.setAttribute("aria-expanded", String(open)); panel.hidden = !open; m.classList.toggle("open", open); };
  window.closeMega = () => set(false);
  btn.addEventListener("click", e => { e.stopPropagation(); set(panel.hidden); });
  document.addEventListener("click", e => { if (!panel.hidden && !m.contains(e.target)) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  panel.querySelectorAll("a").forEach(a => a.addEventListener("click", () => set(false)));
})();
