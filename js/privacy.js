"use strict";

/* Управление отказом от cookieless-аналитики (без cookies). */
(function initPrivacyPage() {
  const KEY = "ec.analyticsOptOut";
  const status = document.getElementById("privacy-status");
  const off = document.getElementById("analytics-off");
  const on = document.getElementById("analytics-on");

  function get() {
    try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
  }
  function set(value) {
    try { localStorage.setItem(KEY, value ? "1" : "0"); } catch { /* ignore */ }
    render();
  }
  function render() {
    const optedOut = get();
    if (status) {
      status.textContent = optedOut
        ? "Аналитика отключена в этом браузере."
        : "Аналитика включена: cookieless, без рекламных трекеров.";
    }
    if (off) off.classList.toggle("hidden", optedOut);
    if (on) on.classList.toggle("hidden", !optedOut);
  }

  if (off) off.addEventListener("click", () => set(true));
  if (on) on.addEventListener("click", () => set(false));
  render();
})();
