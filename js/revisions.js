"use strict";

/* Страница истории версий: тема, шрифт, язык и хронология. */

const THEMES = [
  "classic", "dark", "forest", "sunset", "neon",
  "ocean", "sakura", "gameboy", "plum", "sky",
];
const FONTS = [
  "pixelify", "handjet", "pressstart", "tiny5", "russo",
  "play", "neucha", "oswald", "comfortaa", "mono",
];

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}
function storeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* хранилище недоступно — настройка просто не запомнится */
  }
}

const state = {
  lang: pick(storeGet("ec.lang"), ["ru", "en"], "ru"),
  theme: pick(storeGet("ec.theme"), THEMES, "classic"),
  font: pick(storeGet("ec.font"), FONTS, "pixelify"),
};

const UI = {
  ru: {
    pageTitle: "История версий",
    title: "История версий — English Cards",
    intro: "Как развивался сайт — коротко и по версиям. Свежая версия сверху.",
    current: "текущая",
    about: "Сайт с карточками для изучения английского языка.",
    author: "Автор:",
    home: "На главную",
    revisions: "История версий",
    timelineLabel: "История версий",
    theme: "Тема",
    font: "Шрифт",
    lang: "Язык интерфейса",
  },
  en: {
    pageTitle: "Version history",
    title: "Version history — English Cards",
    intro: "How the site evolved, version by version. The newest release is on top.",
    current: "current",
    about: "A card site for learning English.",
    author: "Author:",
    home: "Back to cards",
    revisions: "Version history",
    timelineLabel: "Version history",
    theme: "Theme",
    font: "Font",
    lang: "Interface language",
  },
};

const RELEASES = [
  {
    version: "1.4",
    date: "2026-12-16",
    current: true,
    title: {
      ru: "Публичный сайт, 10 тем, 10 шрифтов и викторина",
      en: "Public site, 10 themes, 10 fonts and a quiz",
    },
    items: {
      ru: [
        "Сайт опубликован на GitHub Pages и открыт для всех: https://gustafor.github.io/english-cards/.",
        "10 тем оформления (добавлены Ocean, Sakura, Game Boy, Plum, Sky) и 10 шрифтов (Press Start 2P, Tiny5, Russo One, Play, Neucha, Oswald, Comfortaa). Все шрифты лежат локально, с лицензиями OFL.",
        "Новая активность — викторина: 10 вопросов, 4 варианта перевода, ответ мышью или клавишами 1–4. Лучший результат хранится в браузере и не смешивается с SRS.",
        "Экспорт, импорт и сброс прогресса учитывают рекорды викторины.",
        "Аудит публичного сайта: Content-Security-Policy, Open Graph и Twitter-карточка, og-image, apple-touch-icon, canonical, sitemap.xml и корректная страница 404 на вложенных адресах.",
        "Доступность и приватность: контрастные цвета тем, подписи для скринридеров, кнопка «Повторить» при ошибке загрузки, безопасная работа при недоступном localStorage, без внешних запросов и трекеров.",
        "Версия 1.4.",
      ],
      en: [
        "The site is published on GitHub Pages and open to everyone: https://gustafor.github.io/english-cards/.",
        "10 themes (Ocean, Sakura, Game Boy, Plum and Sky added) and 10 fonts (Press Start 2P, Tiny5, Russo One, Play, Neucha, Oswald, Comfortaa). All fonts are bundled locally with their OFL licenses.",
        "A new activity — the quiz: 10 questions, 4 translation options, answered with a mouse or keys 1–4. The best score is kept in the browser and stays separate from SRS.",
        "Export, import and reset now include quiz records.",
        "Public site audit: Content-Security-Policy, Open Graph and Twitter card, og-image, apple-touch-icon, canonical, sitemap.xml and a working 404 page for nested paths.",
        "Accessibility and privacy: contrast-checked theme colours, screen-reader labels, a Retry button on load errors, safe operation when localStorage is unavailable, no external requests or trackers.",
        "Version 1.4.",
      ],
    },
  },
  {
    version: "1.3",
    date: "2026-12-15",
    title: {
      ru: "Поиск, порядок и история сайта",
      en: "Search, order and site history",
    },
    items: {
      ru: [
        "Появился поиск по английскому и русскому тексту и фильтр по блокам A/B/C — нужная карточка находится за пару секунд.",
        "Можно ограничить число новых карточек за сессию: все, 5, 10, 20 или 30. По умолчанию — все, как и раньше.",
        "В общей колоде видно, откуда карточка: например, D1·A-01.",
        "Парсер стал устойчивее: понимает дефис как разделитель, правильно сортирует файлы и поддерживает блоки после Z (AA, AB и дальше).",
        "Добавлены футер с автором и эта страница с хронологией версий.",
        "README и журнал обновлены под версию 1.3.",
      ],
      en: [
        "Search across English and Russian text plus an A/B/C block filter — find the right card in seconds.",
        "An optional limit on new cards per session: all, 5, 10, 20 or 30. The default is still all.",
        "The all-cards deck now shows where each card comes from, e.g. D1·A-01.",
        "A sturdier parser: a hyphen works as a separator, files sort naturally, and blocks after Z (AA, AB, …) are supported.",
        "Added the footer with the author and this version history page.",
        "README and the work journal were updated for 1.3.",
      ],
    },
  },
  {
    version: "1.2",
    date: "2026-12-15",
    title: {
      ru: "Удобство каждый день",
      en: "Everyday comfort",
    },
    items: {
      ru: [
        "В конце сессии показываются итоги: сколько верно, сколько ошибок, сколько карточек и минут. Кнопка «Отменить» возвращает последний ответ.",
        "Карточка стала доступнее: работает с клавиатуры, подписи для скринридера, видимый фокус, контрастные темы и отключение анимации по настройке системы.",
        "Локализация доведена до конца: названия тренировок, подсказки, кнопки и поиск — на выбранном языке, с правильными формами слов.",
        "«Назад» в режиме «Вразнобой» возвращает к предыдущей карточке, а не к случайной.",
        "Добавлены экспорт и импорт прогресса в JSON и сброс прогресса.",
        "Запуск сервера стал надёжнее: UTF-8, понятное сообщение при занятом порте, проверка /api/health.",
        "Исходники Python и листинг папки data больше не отдаются по HTTP.",
      ],
      en: [
        "The end of a session now shows results: correct, mistakes, cards and minutes. The Undo button restores the last answer.",
        "The card is more accessible: keyboard support, screen-reader labels, visible focus, higher-contrast themes, and reduced motion when the system asks for it.",
        "Localization is complete: training names, hints, buttons and search follow the selected language with correct plural forms.",
        "Back in Shuffle mode returns to the previous card instead of a random one.",
        "Export and import progress as JSON, plus a progress reset.",
        "More reliable server start: UTF-8, a clear message when the port is busy, and an /api/health check.",
        "Python sources and the data folder listing are no longer served over HTTP.",
      ],
    },
  },
  {
    version: "1.1",
    date: "2026-12-15",
    title: {
      ru: "Надёжность и точность",
      en: "Reliability and accuracy",
    },
    items: {
      ru: [
        "Прогресс больше не зависит от порядка карточек: у каждой фразы свой постоянный ID, а старый прогресс переносится автоматически.",
        "Тренировки и общая колода используют один общий прогресс. Повторяющиеся фразы не дублируются: в общей колоде 121 уникальная карточка.",
        "Пробел на кнопке больше не ставит оценку: пробел только переворачивает карточку.",
        "Повтор ошибок в конце сессии не поднимает карточку в следующую коробку — за один вечер она не перескакивает через ступени.",
        "Один повреждённый docx не ломает остальные колоды: сайт показывает предупреждение и при необходимости берёт сохранённый снапшот.",
        "Карточки тренировки №3 получили пиксель-арт, а поиск изображений больше не путает слова (open — это не pen).",
        "Мобильная вёрстка исправлена: на ширине 320 и 375 px нет горизонтальной прокрутки.",
      ],
      en: [
        "Progress no longer depends on card order: every phrase has a permanent ID, and old progress is migrated automatically.",
        "Trainings and the all-cards deck share one progress. Duplicate phrases are no longer counted twice: the all-cards deck has 121 unique cards.",
        "Space on a focused button no longer grades the card: Space only flips it.",
        "Repeating mistakes at the end of a session no longer promotes the card — it cannot skip boxes in one evening.",
        "One broken docx no longer breaks the other decks: the site shows a warning and falls back to the saved snapshot when needed.",
        "Training #3 cards got pixel art, and image matching no longer confuses words (open is not pen).",
        "Mobile layout fixed: no horizontal scrolling at 320 or 375 px.",
      ],
    },
  },
  {
    version: "1.0",
    date: "2026-12-15",
    title: {
      ru: "Первый рабочий сайт",
      en: "The first working site",
    },
    items: {
      ru: [
        "Сайт читает тренировки из Word (Drill-01, Drill-02, Drill-03) и сам собирает колоды: три тренировки и одна общая.",
        "Большая карточка: переворот, направления EN→RU и RU→EN, листание, «Вразнобой» и пиксель-арт для карточек с предметами.",
        "Повторение по методу Лейтнера: пять коробок, интервалы 1/1/2/3/3 дня, прогресс хранится в браузере.",
        "Пять пиксельных тем, три шрифта, интерфейс RU/EN и статистика по коробкам.",
        "Локальный Python-сервер и полная работа без интернета.",
      ],
      en: [
        "The site reads Word trainings (Drill-01, Drill-02, Drill-03) and builds the decks itself: three trainings and one combined deck.",
        "A large card: flip, EN→RU and RU→EN, browsing, Shuffle and pixel art for object cards.",
        "Leitner repetition: five boxes, 1/1/2/3/3-day intervals, progress stored in the browser.",
        "Five pixel themes, three fonts, a RU/EN interface and box statistics.",
        "A local Python server and fully offline operation.",
      ],
    },
  },
];

const $ = (id) => document.getElementById(id);
const text = (key) => UI[state.lang][key];

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $("theme-select").value = state.theme;
}
function applyFont() {
  document.documentElement.dataset.font = state.font;
  $("font-select").value = state.font;
}

function render() {
  document.documentElement.lang = state.lang;
  document.title = text("title");

  const langBtn = $("lang-toggle");
  langBtn.textContent = state.lang === "ru" ? "EN" : "RU";
  langBtn.title = text("lang");
  langBtn.setAttribute("aria-label", `${langBtn.textContent} — ${text("lang")}`);

  $("theme-select").title = text("theme");
  $("theme-select").setAttribute("aria-label", text("theme"));
  $("font-select").title = text("font");
  $("font-select").setAttribute("aria-label", text("font"));

  $("rev-title").textContent = text("pageTitle");
  $("rev-intro").textContent = text("intro");
  $("footer-about").textContent = text("about");
  $("footer-author-label").textContent = text("author");
  $("footer-home").textContent = text("home");
  $("footer-revisions").textContent = text("revisions");
  $("rev-version").textContent = "v" + RELEASES[0].version;

  const timeline = $("timeline");
  timeline.setAttribute("aria-label", text("timelineLabel"));
  timeline.innerHTML = "";

  RELEASES.forEach((release) => {
    const article = document.createElement("article");
    article.className = "release" + (release.current ? " current" : "");

    const head = document.createElement("div");
    head.className = "release-head";

    const version = document.createElement("span");
    version.className = "release-version";
    version.textContent = release.version;

    const title = document.createElement("h3");
    title.className = "release-title";
    title.textContent = release.title[state.lang];

    const date = document.createElement("time");
    date.className = "release-date";
    date.dateTime = release.date;
    const [year, month, day] = release.date.split("-");
    date.textContent = `${day}.${month}.${year}`;

    head.append(version, title, date);

    if (release.current) {
      const badge = document.createElement("span");
      badge.className = "badge-current";
      badge.textContent = text("current");
      head.append(badge);
    }

    const list = document.createElement("ul");
    release.items[state.lang].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    });

    article.append(head, list);
    timeline.append(article);
  });
}

$("theme-select").addEventListener("change", (event) => {
  state.theme = event.target.value;
  storeSet("ec.theme", state.theme);
  applyTheme();
});
$("font-select").addEventListener("change", (event) => {
  state.font = event.target.value;
  storeSet("ec.font", state.font);
  applyFont();
});
$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "ru" ? "en" : "ru";
  storeSet("ec.lang", state.lang);
  render();
});

applyTheme();
applyFont();
render();
