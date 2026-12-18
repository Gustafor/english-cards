"use strict";

/* Страница 404: тема, шрифт и язык из настроек сайта + переворачивающаяся
   заблудившаяся карточка. Работает без внешних запросов. */
(function initNotFound() {
  const THEMES = [
    "classic", "dark", "forest", "sunset", "neon",
    "ocean", "sakura", "gameboy", "plum", "sky",
  ];
  const FONTS = [
    "pixelify", "handjet", "pressstart", "tiny5", "russo",
    "play", "neucha", "oswald", "comfortaa", "mono",
  ];

  function storeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function storeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* настройка не запомнится */ }
  }
  function pick(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
  }

  const state = {
    lang: pick(storeGet("ec.lang"), ["ru", "en"], "ru"),
    theme: pick(storeGet("ec.theme"), THEMES, "classic"),
    font: pick(storeGet("ec.font"), FONTS, "pixelify"),
    skin: window.EC_SKINS ? window.EC_SKINS.get() : "classic",
  };

  const T = {
    ru: {
      docTitle: "404 — Карточка заблудилась · English Cards",
      metaDescription: "Страница не найдена: карточка заблудилась. Вернитесь к тренировкам English Cards.",
      switchLabel: "Переключить на английский",
      kicker: "Ошибка 404 · страница не найдена",
      heading: "Карточка заблудилась",
      lead: "Такой страницы нет: возможно, ссылка устарела или в адресе опечатка. Зато все карточки на месте — можно вернуться и продолжить.",
      lostLabel: "потерялась",
      quip0: "Кажется, эта карточка выпала из колоды. Нажмите на неё — вдруг найдётся?",
      quips: [
        "404: карточка выпала из колоды. Попробуйте начать с главной.",
        "Я обыскал все пять коробок — этой страницы там нет.",
        "Похоже, ссылка перепутала колоду. Проверьте адрес!",
        "Даже в «Общей колоде» нет такой страницы. Зато 171 карточка на месте.",
        "Может, это была бонусная страница? Увы, её не существует.",
      ],
      tip: "Нажмите на карточку в сцене или на кнопку «Перевернуть карточку».",
      flip: "Перевернуть карточку",
      unflip: "Вернуть вопрос",
      toCards: "Вернуться к карточкам",
      toRevisions: "История версий",
      fact1: "4 тренировки (включая бонусную «В кафе и ресторане») и 171 уникальная карточка",
      fact2: "10 тем, 10 шрифтов, викторина и интервальное повторение",
      fact3: "Основные функции работают офлайн; cookieless-статистика без рекламных трекеров",
      footerAbout: "Сайт с карточками для изучения английского языка.",
      footerAuthorLabel: "Автор:",
      footerHome: "На главную",
      footerRevisions: "История версий",
      footerStats: "Статистика",
      footerPrivacy: "Приватность",
    },
    en: {
      docTitle: "404 — Lost card · English Cards",
      metaDescription: "Page not found: a card got lost. Head back to the English Cards trainings.",
      switchLabel: "Switch to Russian",
      kicker: "Error 404 · page not found",
      heading: "The card got lost",
      lead: "This page doesn't exist: the link may be outdated or mistyped. All the cards are safe, though — head back and keep going.",
      lostLabel: "lost",
      quip0: "Looks like this card fell out of the deck. Click it — maybe it will turn up?",
      quips: [
        "404: card lost in the deck. Try starting from the home page.",
        "I searched all five boxes — this page isn't there.",
        "Looks like the link mixed up the decks. Check the address!",
        "Even the All cards deck doesn't have this page. All 171 cards are safe, though.",
        "Maybe it was a bonus page? Alas, it doesn't exist.",
      ],
      tip: "Click the card in the scene or the “Flip the card” button.",
      flip: "Flip the card",
      unflip: "Show the question",
      toCards: "Back to the cards",
      toRevisions: "Version history",
      fact1: "4 trainings (including the bonus “At the Café and Restaurant”) and 171 unique cards",
      fact2: "10 themes, 10 fonts, a quiz and spaced repetition",
      fact3: "Core features work offline; cookieless analytics without ad trackers",
      footerAbout: "A card site for learning English.",
      footerAuthorLabel: "Author:",
      footerHome: "Home",
      footerRevisions: "Version history",
      footerStats: "Statistics",
      footerPrivacy: "Privacy",
    },
  };

  const scene = document.getElementById("nf-scene");
  const langBtn = document.getElementById("nf-lang");
  const flipBtn = document.getElementById("nf-flip");
  const quip = document.getElementById("nf-quip");
  const desc = document.querySelector('meta[name="description"]');
  if (!scene || !langBtn || !flipBtn || !quip) return;

  scene.classList.add("is-interactive");

  let flipped = false;
  let quipIndex = -1;
  let sequenceLang = state.lang;

  function currentQuip() {
    const dict = T[state.lang];
    if (!flipped) return dict.quip0;
    return dict.quips[quipIndex % dict.quips.length];
  }

  function renderTexts() {
    const dict = T[state.lang];
    const other = state.lang === "ru" ? "en" : "ru";
    document.documentElement.lang = state.lang;
    document.title = dict.docTitle;
    if (desc) desc.content = dict.metaDescription;

    document.querySelectorAll("[data-nf]").forEach((el) => {
      const key = el.dataset.nf;
      if (key && typeof dict[key] === "string") el.textContent = dict[key];
    });

    langBtn.textContent = other.toUpperCase();
    langBtn.title = dict.switchLabel;
    langBtn.setAttribute("aria-label", `${langBtn.textContent} — ${dict.switchLabel}`);

    flipBtn.textContent = flipped ? dict.unflip : dict.flip;
    flipBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
    quip.textContent = currentQuip();
    if (window.EC_SKINS) window.EC_SKINS.renderUI();
  }

  function toggleFlip() {
    flipped = !flipped;
    scene.classList.toggle("is-flipped", flipped);
    if (flipped) {
      if (sequenceLang !== state.lang) {
        sequenceLang = state.lang;
        quipIndex = 0;
      } else {
        quipIndex = (quipIndex + 1) % T[state.lang].quips.length;
      }
    }
    renderTexts();
  }

  scene.addEventListener("click", toggleFlip);
  flipBtn.addEventListener("click", toggleFlip);

  langBtn.addEventListener("click", () => {
    state.lang = state.lang === "ru" ? "en" : "ru";
    storeSet("ec.lang", state.lang);
    renderTexts();
  });

  document.addEventListener("ec:skinchange", (event) => {
    state.skin = event.detail.skin;
    document.documentElement.dataset.theme = state.skin === "classic"
      ? state.theme
      : "classic";
    document.documentElement.dataset.font = state.skin === "classic"
      ? state.font
      : "skin";
  });

  document.documentElement.dataset.theme = state.skin === "classic"
    ? state.theme
    : "classic";
  document.documentElement.dataset.font = state.skin === "classic"
    ? state.font
    : "skin";
  renderTexts();
})();
