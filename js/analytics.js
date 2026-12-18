"use strict";

/* GoatCounter: cookieless-аналитика без рекламных трекеров.
   Site code нужно вписать после создания аккаунта GoatCounter.
   Пока код пуст, внешние запросы не отправляются и скрипт не загружается. */
(function initAnalytics() {
  const GOATCOUNTER_CODE = ""; // например: "english-cards"
  const OPT_OUT_KEY = "ec.analyticsOptOut";
  const code = /^[a-z0-9-]{2,40}$/i.test(GOATCOUNTER_CODE.trim())
    ? GOATCOUNTER_CODE.trim()
    : "";

  function storeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function storeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* настройка не запомнится */ }
  }

  const localHost = ["localhost", "127.0.0.1", "::1"].includes(location.hostname);
  const forceLocal = new URLSearchParams(location.search).has("analytics");
  const noTrackPage = !!document.body && document.body.dataset.noAnalytics === "1";
  const optedOut = storeGet(OPT_OUT_KEY) === "1";
  const enabled = !!code && !noTrackPage && !optedOut && (!localHost || forceLocal);
  const queue = [];
  let goatReady = false;

  function track(name) {
    if (!enabled || !/^[a-z0-9_]{2,64}$/i.test(name)) return;
    if (goatReady && window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: name, event: true, no_session: true });
    } else {
      queue.push(name);
    }
  }

  window.EC_ANALYTICS = {
    code,
    configured: !!code,
    enabled,
    optedOut,
    track,
    setOptOut(value) {
      storeSet(OPT_OUT_KEY, value ? "1" : "0");
      window.EC_ANALYTICS.optedOut = value;
      window.EC_ANALYTICS.enabled = enabled && !value;
    },
  };

  if (!enabled) return;

  window.goatcounter = {
    path: () => location.pathname, // без query/hash и без содержимого карточек
  };

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.setAttribute("data-goatcounter", `https://${code}.goatcounter.com/count`);
  script.addEventListener("load", () => {
    goatReady = true;
    while (queue.length) track(queue.shift());
  });
  script.addEventListener("error", () => {
    // Сайт продолжает работать без аналитики.
    goatReady = false;
    queue.length = 0;
  });
  document.head.append(script);

  let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
  let activeMs = 0;
  let timeSent = false;

  function accumulate() {
    if (!visibleSince) return;
    activeMs += Math.max(0, Date.now() - visibleSince);
    visibleSince = 0;
  }

  function sendTimeBucket() {
    if (timeSent) return;
    timeSent = true;
    accumulate();
    const seconds = Math.min(activeMs, 30 * 60 * 1000) / 1000;
    let bucket = "ec_time_0_10";
    if (seconds >= 600) bucket = "ec_time_10m_plus";
    else if (seconds >= 180) bucket = "ec_time_3_10m";
    else if (seconds >= 60) bucket = "ec_time_1_3m";
    else if (seconds >= 30) bucket = "ec_time_30_60";
    else if (seconds >= 10) bucket = "ec_time_10_30";
    track(bucket);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendTimeBucket();
    else if (!timeSent) visibleSince = Date.now();
  });
  window.addEventListener("pagehide", sendTimeBucket);
})();
