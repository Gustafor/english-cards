"use strict";

/* Страница-переходник к приватной статистике GoatCounter.
   Данные здесь не отображаются: только ссылка на защищённый кабинет. */
(function initStatsPage() {
  const code = window.EC_ANALYTICS && window.EC_ANALYTICS.code
    ? window.EC_ANALYTICS.code
    : "";
  const status = document.getElementById("analytics-status");
  const link = document.getElementById("analytics-open");
  if (!status) return;

  if (code) {
    const url = `https://${code}.goatcounter.com/`;
    if (link) {
      link.href = url;
      link.classList.remove("hidden");
    }
    status.textContent = "Статистика доступна только владельцу. Вход — по логину и паролю GoatCounter.";
  } else {
    if (link) link.classList.add("hidden");
    status.textContent = "Аналитика ещё не подключена: нужен site code GoatCounter.";
  }
})();
