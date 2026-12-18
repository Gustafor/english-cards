"use strict";

/* Страница истории версий: тема, шрифт, язык и хронология. */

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
};

const UI = {
  ru: {
    pageTitle: "История версий",
    title: "История версий — English Cards",
    intro: "Как развивался сайт — коротко и по версиям. Следующий план — сверху, под ним текущая версия и история.",
    current: "текущая",
    planned: "план · не реализовано",
    planDate: "предложение",
    about: "Сайт с карточками для изучения английского языка.",
    author: "Автор:",
    home: "На главную",
    revisions: "История версий",
    stats: "Статистика",
    privacy: "Приватность",
    timelineLabel: "История версий",
    theme: "Тема",
    font: "Шрифт",
    lang: "Язык интерфейса",
  },
  en: {
    pageTitle: "Version history",
    title: "Version history — English Cards",
    intro: "How the site evolved, version by version. The next plan is on top, followed by the current release and history.",
    current: "current",
    planned: "plan · not implemented",
    planDate: "proposal",
    about: "A card site for learning English.",
    author: "Author:",
    home: "Back to cards",
    revisions: "Version history",
    stats: "Statistics",
    privacy: "Privacy",
    timelineLabel: "Version history",
    theme: "Theme",
    font: "Font",
    lang: "Interface language",
  },
};

const RELEASES = [
  {
    version: "1.10",
    planned: true,
    title: {
      ru: "План: 5 корзин и ожившие ответы",
      en: "Plan: 5 baskets and lively answers",
    },
    items: {
      ru: [
        "Это предложение и план на будущее, а не реализованная версия: состав и сроки ещё обсуждаются.",
        "5 анимированных корзин SRS в «Общей колоде»: корзина №1 собирает ошибки со всех тренировок, остальные — карточки по срокам повторения; после ответа карточка красиво перелетает в нужную корзину. Для каждой колоды отдельно — быстрый повтор только её ошибочных карт.",
        "Анимации за ответы в викторине: персонаж прыгает или идёт вперёд за правильный ответ и реагирует на ошибку; серия верных ответов. Варианты исполнения (пиксельные спрайты, Lottie/Rive, короткие видео) разобраны в отдельном плане проекта и ещё обсуждаются.",
        "Оставшиеся лёгкие улучшения: свайпы в режиме «Листать», озвучка английской фразы системным голосом и запоминание направления перевода.",
        "Статус: план-предложение, не реализовано.",
      ],
      en: [
        "This is a proposal and a future plan, not a released version: scope and timing are still under discussion.",
        "5 animated SRS baskets in the All cards deck: basket #1 collects mistakes from every training, the others hold cards by review interval; after an answer the card flies neatly into the right basket. Each deck also gets a quick review of just its own missed cards.",
        "Quiz answer animations: a character jumps or walks forward for a correct answer and reacts to a mistake; a correct streak. Implementation options (pixel sprites, Lottie/Rive, short videos) are explored in a separate project plan and are still under discussion.",
        "Remaining lightweight improvements: swipe navigation in Browse, spoken English phrases via a system voice, and a remembered translation direction.",
        "Status: proposal only, not implemented.",
      ],
    },
  },
  {
    version: "1.9",
    date: "2026-12-18",
    current: true,
    title: {
      ru: "Оформление переезжает на все страницы",
      en: "Appearance travels across every page",
    },
    items: {
      ru: [
        "Тема, шрифт и оболочка теперь хранятся в одном модуле skins.js и применяются на главной, истории версий, 404, «Статистике» и «Приватности».",
        "При переходе между страницами сохраняются выбранная тема, шрифт и оболочка. Возврат из «Дуо» или «Тетради» в «Классику» восстанавливает прежнюю тему и прежний шрифт.",
        "Переключатели темы, шрифта и оболочки добавлены на 404, «Статистику» и «Приватность»: на каждой странице один и тот же набор контролов.",
        "В «Дуо» и «Тетради» тема и шрифт по-прежнему скрыты, потому что палитру и типографику задаёт оболочка; сохранённые значения при этом не перезаписываются.",
        "Настройки синхронизируются между вкладками. Если localStorage недоступен, сайт работает с оформлением по умолчанию и не теряет остальные функции.",
        "Версия 1.9.",
      ],
      en: [
        "Theme, font and shell now live in one module, skins.js, and are applied on the home page, version history, 404, Statistics and Privacy.",
        "The selected theme, font and shell persist when moving between pages. Returning from Duo or Notebook to Classic restores the previous theme and font.",
        "Theme, font and shell controls are added to 404, Statistics and Privacy: every page now has the same set of controls.",
        "In Duo and Notebook the theme and font controls stay hidden because the shell defines the palette and typography; the saved values are not overwritten.",
        "Settings sync between tabs. If localStorage is unavailable, the site falls back to the default appearance and keeps all other features.",
        "Version 1.9.",
      ],
    },
  },
  {
    version: "1.8",
    date: "2026-12-18",
    title: {
      ru: "Приватная статистика и аккуратные обещания",
      en: "Private analytics and honest promises",
    },
    items: {
      ru: [
        "Подготовлено подключение приватной cookieless-статистики GoatCounter: просмотры, старт «Учить», старт викторины и завершение викторины. Пока site code не вписан, внешние запросы не отправляются.",
        "Приблизительное активное время отправляется бакетами: 0–10 с, 10–30 с, 30–60 с, 1–3 мин, 3–10 мин, 10+ мин. Это не точные секунды и не «время учёбы».",
        "Ссылка «Статистика» в футере ведёт на noindex-страницу-переходник. Сами данные доступны только в приватном кабинете GoatCounter по логину и паролю; GitHub Action и данные в публичном репозитории не используются.",
        "Добавлена страница «Приватность» и opt-out: при отказе скрипт аналитики не загружается. Тексты про «без аналитики / без внешних запросов» заменены на «cookieless-статистика без рекламных трекеров»; основные функции по-прежнему работают офлайн.",
        "Версия 1.8.",
      ],
      en: [
        "Private cookieless GoatCounter analytics is prepared: page views, Learn start, Quiz start and Quiz complete. While the site code is empty, no external requests are sent.",
        "Approximate active time is sent in buckets: 0–10 s, 10–30 s, 30–60 s, 1–3 min, 3–10 min, 10+ min. It is not exact seconds and not study time.",
        "The Statistics link in the footer opens a noindex shortcut page. The data itself is available only in the private GoatCounter dashboard with login and password; no GitHub Action or analytics data in the public repository.",
        "Added a Privacy page and opt-out: once opted out, the analytics script is not loaded. Claims about no analytics/external requests are replaced with cookieless analytics without ad trackers; core features still work offline.",
        "Version 1.8.",
      ],
    },
  },
  {
    version: "1.7",
    date: "2026-12-17",
    title: {
      ru: "Учить — по порядку, перемешка только в викторине и повторе",
      en: "Learn in order, shuffle only in the quiz and Review",
    },
    items: {
      ru: [
        "Кнопка «Учить» теперь ведёт карточки последовательно, в порядке колоды: без случайного перемешивания. Лимит новых карточек применяется к первым новым карточкам в этом порядке.",
        "Повтор ошибок в конце сессии тоже идёт в порядке появления ошибок, без перемешивания.",
        "«Повторить» по-прежнему перемешивает всю колоду, а викторина перемешивает вопросы и варианты ответов — это единственные места, где есть случайный порядок.",
        "В режиме «Листать» убрана кнопка «Вразнобой»: просмотр всегда идёт последовательно; поиск и фильтр по блокам сохранены.",
        "Версия 1.7.",
      ],
      en: [
        "The Learn button now walks through cards sequentially, in deck order, with no random shuffle. The new-card limit applies to the first new cards in that order.",
        "Mistake review at the end of a session also follows the order in which mistakes appeared, without shuffling.",
        "Review still shuffles the whole deck, and the quiz shuffles questions and answer options — these are the only places with a random order.",
        "The Shuffle button has been removed from Browse: browsing is always sequential; search and block filters remain.",
        "Version 1.7.",
      ],
    },
  },
  {
    version: "1.6",
    date: "2026-12-16",
    title: {
      ru: "Две оболочки, прогресс-бар и повтор ошибок",
      en: "Two shells, a progress bar and mistake review",
    },
    items: {
      ru: [
        "Две новые оболочки страницы. «Дуо» — светлая, круглая, зелёная, с игровыми кнопками и оригинальным персонажем-карточкой; вдохновлена стилистикой Duolingo, но не копирует её логотип, шрифты и маскота. «Тетрадь» — бумажный разворот с рукописным шрифтом, линиями, скотчем и чернильными акцентами.",
        "Переключатель «Оболочка» в шапке меняет оформление и раскладку целиком: карточки колод, кнопки, прогресс, экран занятия, викторину, историю версий и 404. Выбор хранится в ec.skin; классический пиксельный вид остаётся доступен.",
        "На экране итогов SRS появилась кнопка «Повторить ошибки (N)»: она запускает новую сессию только с карточками, где были ошибки в этой сессии, не начиная всю колоду.",
        "Добавлен прогресс-бар сессии для SRS и викторины: видно, сколько уже пройдено; он обновляется после каждого ответа и доступен скринридеру.",
        "Добавлены кнопки A−/A+ для размера текста карточки и вопроса викторины: 5 ступеней, выбор хранится в ec.textSize.",
        "Оболочки и новые элементы адаптированы под 320/375 px; проверены контраст, клавиатура, prefers-reduced-motion, CSP и отсутствие внешних запросов. Версия 1.6.",
      ],
      en: [
        "Two new page shells. “Duo” is light, rounded and green, with game-like buttons and an original card character; it is inspired by Duolingo's style but does not copy its logo, fonts or mascot. “Notebook” is a paper spread with handwriting, ruled lines, tape and ink accents.",
        "The “Shell” switcher in the header changes the entire look and layout: deck cards, buttons, progress, the lesson screen, the quiz, version history and 404. The choice is stored in ec.skin; the classic pixel look remains available.",
        "The SRS summary now has a “Review mistakes (N)” button: it starts a new session with only the cards missed in this session, instead of replaying the whole deck.",
        "Added a session progress bar for SRS and the quiz: it shows how far you have progressed, updates after every answer and is available to screen readers.",
        "Added A−/A+ controls for card and quiz question text size: 5 steps, stored in ec.textSize.",
        "The shells and new controls are adapted for 320/375 px; contrast, keyboard access, prefers-reduced-motion, CSP and zero external requests were checked. Version 1.6.",
      ],
    },
  },
  {
    version: "1.5",
    date: "2026-12-16",
    title: {
      ru: "Бонусная тренировка, @Gustafor и новая 404",
      en: "Bonus training, @Gustafor and a new 404",
    },
    items: {
      ru: [
        "Бонусная тренировка №4 «В кафе и ресторане»: 50 карточек — 25 реплик гостя и 25 реплик официанта. В углу карточки колоды стоит значок «★ Бонус»; в «Общей колоде» теперь 171 уникальная карточка.",
        "Экспорт и импорт прогресса убраны из интерфейса и кода. Осталась кнопка «Сбросить прогресс»: она очищает историю SRS и рекорды викторины.",
        "Автор в футере, на странице истории версий, на 404 и в README — GitHub-аккаунт @Gustafor (https://github.com/Gustafor).",
        "Новая страница 404 «Карточка заблудилась»: пиксельная сцена с переворачивающейся карточкой и анимациями, переключение RU/EN, тема и шрифт из настроек сайта; работает офлайн и с CSP, ссылки ведут на главную и историю версий.",
        "Счётчики на главной стали точнее: «сегодня» = повторение + новые карточки в пределах лимита; отдельно показаны повторение, новые и ограничение лимита; общая сводка учитывает лимит и обновляется при его смене.",
        "Проверена логика корзин и викторины: 5 коробок, интервалы 1/1/2/3/3 дня, повтор ошибок в конце сессии, рекорды и итоги викторины. Правила работают корректно, показания счётчиков согласованы.",
        "Версия 1.5.",
      ],
      en: [
        "Bonus training #4 “At the Café and Restaurant”: 50 cards — 25 guest lines and 25 waiter lines. The deck card has a “★ Bonus” badge in the corner; the All cards deck now has 171 unique cards.",
        "Progress export and import have been removed from the UI and the code. The Reset progress button remains and clears both SRS history and quiz records.",
        "The author in the footer, on the version history page, on 404 and in the README is now the GitHub account @Gustafor (https://github.com/Gustafor).",
        "A new 404 page, “The card got lost”: a pixel scene with a flip-ready lost card and animations, RU/EN switching, and the theme and font taken from the site settings; works offline and with CSP, with links to the home page and version history.",
        "Home counters are now accurate: “today” = review + new cards within the limit; review, new and the limit cap are shown separately; the overall summary respects the limit and updates when it changes.",
        "Verified the boxes and quiz logic: 5 boxes, 1/1/2/3/3-day intervals, mistake retry at the end of a session, quiz records and results. The rules work correctly and the displayed numbers agree.",
        "Version 1.5.",
      ],
    },
  },
  {
    version: "1.4",
    date: "2026-12-16",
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
  $("footer-stats").textContent = text("stats");
  $("footer-privacy").textContent = text("privacy");
  const currentRelease = RELEASES.find((release) => release.current) || RELEASES[0];
  $("rev-version").textContent = "v" + currentRelease.version;
  if (window.EC_SKINS) window.EC_SKINS.renderUI();

  const timeline = $("timeline");
  timeline.setAttribute("aria-label", text("timelineLabel"));
  timeline.innerHTML = "";

  RELEASES.forEach((release) => {
    const article = document.createElement("article");
    article.className = "release"
      + (release.current ? " current" : "")
      + (release.planned ? " planned" : "");

    const head = document.createElement("div");
    head.className = "release-head";

    const version = document.createElement("span");
    version.className = "release-version";
    version.textContent = release.version;

    const title = document.createElement("h3");
    title.className = "release-title";
    title.textContent = release.title[state.lang];

    let date;
    if (release.planned) {
      date = document.createElement("span");
      date.className = "release-date";
      date.textContent = text("planDate");
    } else {
      date = document.createElement("time");
      date.className = "release-date";
      date.dateTime = release.date;
      const [year, month, day] = release.date.split("-");
      date.textContent = `${day}.${month}.${year}`;
    }

    head.append(version, title, date);

    if (release.current) {
      const badge = document.createElement("span");
      badge.className = "badge-current";
      badge.textContent = text("current");
      head.append(badge);
    } else if (release.planned) {
      const badge = document.createElement("span");
      badge.className = "badge-planned";
      badge.textContent = text("planned");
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

$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "ru" ? "en" : "ru";
  storeSet("ec.lang", state.lang);
  render();
});

render();
