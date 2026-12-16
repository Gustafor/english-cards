"use strict";

/* ============ Константы и состояние ============ */
const INTERVALS = [1, 1, 2, 3, 3]; // дни для коробок 1..5
const MAX_BOX = 5;
const PROGRESS_KEY = "ec.srs.cards";
const MIGRATION_KEY = "ec.srs.version";
const NEW_LIMIT_KEY = "ec.newLimit";
const APP_VERSION = "1.3";
const THEMES = ["classic", "dark", "forest", "sunset", "neon"];
const FONTS = ["pixelify", "handjet", "mono"];

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

const state = {
  lang: pick(localStorage.getItem("ec.lang"), ["ru", "en"], "ru"),
  theme: pick(localStorage.getItem("ec.theme"), THEMES, "classic"),
  font: pick(localStorage.getItem("ec.font"), FONTS, "pixelify"),
  decks: [],
  allCards: [],
  deckNumbers: new Map(),
  warnings: [],
  mode: "browse", // browse | srs
  deckId: null,
  deckCards: [],
  viewCards: [],
  order: [],
  direction: "en-ru",
  shuffle: false,
  pos: 0,
  queue: [],
  tail: [],
  tailPhase: false,
  srsData: {},
  flipped: false,
  sessionDone: false,
  srsEmpty: false,
  session: { ok: 0, fail: 0, start: 0, answered: new Set() },
  undo: null,
  search: "",
  block: "all",
};

/* ============ Утилиты ============ */
const $ = (id) => document.getElementById(id);

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function norm(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-");
}
function isTyping(el) {
  return !!el && !!el.closest("input, textarea, select, [contenteditable='true']");
}

/* ============ Прогресс ============ */
function validRecord(rec) {
  if (!rec || typeof rec !== "object") return false;
  const box = Number(rec.box);
  return Number.isFinite(box) && box >= 1 && box <= MAX_BOX
    && /^\d{4}-\d{2}-\d{2}$/.test(String(rec.due || ""));
}

function normalizeRecord(rec) {
  return {
    box: Math.min(MAX_BOX, Math.max(1, Math.round(Number(rec.box) || 1))),
    due: /^\d{4}-\d{2}-\d{2}$/.test(String(rec.due || "")) ? rec.due : localToday(),
    ok: Math.max(0, Math.round(Number(rec.ok) || 0)),
    fail: Math.max(0, Math.round(Number(rec.fail) || 0)),
    reviews: Math.max(0, Math.round(Number(rec.reviews) || 0)),
  };
}

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

function saveProgressData(data) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn("Не удалось сохранить прогресс", err);
  }
}

/* Миграция старых ключей ec.srs.drill-* и ec.srs.all на глобальный прогресс. */
function migrateProgress() {
  const data = loadProgress();
  const marker = localStorage.getItem(MIGRATION_KEY);

  // Чистим возможный мусор в новых данных.
  Object.entries(data).forEach(([id, rec]) => {
    if (validRecord(rec)) data[id] = normalizeRecord(rec);
    else delete data[id];
  });

  if (marker !== "2") {
    const byLegacy = new Map();
    const stableIds = new Set();
    state.decks.forEach((deck) => deck.cards.forEach((card) => {
      stableIds.add(card.id);
      if (card.legacy_id) byLegacy.set(card.legacy_id, card.id);
    }));

    const merge = (key, rec) => {
      if (!validRecord(rec)) return;
      const id = byLegacy.get(key) || (stableIds.has(key) ? key : null);
      if (!id) return;
      const old = data[id];
      if (!old || (Number(rec.reviews) || 0) > (Number(old.reviews) || 0)) {
        data[id] = normalizeRecord(rec);
      }
    };

    const oldKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("ec.srs.") && key !== PROGRESS_KEY && key !== MIGRATION_KEY) {
        oldKeys.push(key);
      }
    }
    oldKeys.forEach((key) => {
      let obj = null;
      try { obj = JSON.parse(localStorage.getItem(key) || "{}"); } catch { obj = null; }
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) return;
      Object.entries(obj).forEach(([cardKey, rec]) => merge(cardKey, rec));
    });
    oldKeys.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(MIGRATION_KEY, "2");
  }

  state.srsData = data;
  saveProgressData(data);
}

function recordOf(card) {
  return state.srsData[card.id] || null;
}

function saveProgress() {
  saveProgressData(state.srsData);
}

/* ============ Оформление и язык ============ */
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const select = $("theme-select");
  if (select) select.value = state.theme;
}
function applyFont() {
  document.documentElement.dataset.font = state.font;
  const select = $("font-select");
  if (select) select.value = state.font;
}

function applyLang() {
  document.documentElement.lang = state.lang;

  const langBtn = $("lang-toggle");
  langBtn.textContent = state.lang === "ru" ? "EN" : "RU";
  langBtn.title = t("langTitle");
  langBtn.setAttribute("aria-label", `${langBtn.textContent} — ${t("langTitle")}`);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  $("theme-select").setAttribute("aria-label", t("themeTitle"));
  $("font-select").setAttribute("aria-label", t("fontTitle"));
  $("card-search").placeholder = t("searchPlaceholder");
  $("card-search").setAttribute("aria-label", t("searchPlaceholder"));
  $("block-filter").setAttribute("aria-label", t("allBlocks"));
  $("direction-toggle").title = t("directionLabel");
  $("btn-back").title = t("backLabel");
  $("btn-back").setAttribute("aria-label", t("backLabel"));
  $("btn-prev").setAttribute("aria-label", t("prevLabel"));
  $("btn-next").setAttribute("aria-label", t("nextLabel"));

  if (state.deckId) buildBlockFilter();
  renderWarnings();
  renderHome();
  renderCard();
}

function renderWarnings() {
  const el = $("warnings");
  const files = state.warnings
    .map((item) => item && item.file)
    .filter(Boolean);
  el.classList.toggle("hidden", files.length === 0);
  el.textContent = files.length ? t("warnings", files.join(", ")) : "";
}

/* ============ Экран колод ============ */
function deckTitle(deck) {
  if (deck.number == null) return deck.subtitle || deck.title;
  return state.lang === "ru" && deck.subtitle
    ? t("trainingNo", deck.number, deck.subtitle)
    : t("trainingNoShort", deck.number);
}

function deckStats(cards) {
  const counts = [0, 0, 0, 0, 0];
  let due = 0;
  let newCount = 0;
  const seen = new Set();
  const today = localToday();
  cards.forEach((card) => {
    if (seen.has(card.id)) return;
    seen.add(card.id);
    const rec = state.srsData[card.id];
    if (!rec) {
      newCount += 1;
      return;
    }
    counts[rec.box - 1] += 1;
    if (rec.due <= today) due += 1;
  });
  return { counts, due, newCount, unique: seen.size };
}

function renderHome() {
  const list = $("deck-list");
  list.innerHTML = "";

  if (!state.decks.length) return;

  const rows = state.decks.map((deck) => ({
    id: deck.id,
    title: deckTitle(deck),
    cards: deck.cards,
  }));
  rows.push({ id: "all", title: t("allDeck"), cards: state.allCards });

  rows.forEach((row) => {
    const stats = deckStats(row.cards);
    const li = document.createElement("li");
    li.className = "deck-item";

    const info = document.createElement("div");
    info.className = "deck-info";

    const name = document.createElement("div");
    name.className = "deck-name";
    name.textContent = row.title;

    const meta = document.createElement("div");
    meta.className = "deck-meta";
    meta.textContent = t("cardsN", stats.unique)
      + (stats.counts[4] ? ` · ${stats.counts[4]} ${t("learned")}` : "");

    const statsRow = document.createElement("div");
    statsRow.className = "deck-stats";
    stats.counts.forEach((n, index) => {
      const box = document.createElement("span");
      box.className = "mbox" + (n > 0 ? " filled" : "");
      box.textContent = `${index + 1}:${n}`;
      box.title = t("boxTitle", index + 1, n);
      statsRow.append(box);
    });
    const due = document.createElement("span");
    due.className = "deck-due";
    due.textContent = `${t("dueToday", stats.due)} · ${t("newCards", stats.newCount)}`;
    statsRow.append(due);

    info.append(name, meta, statsRow);

    const actions = document.createElement("div");
    actions.className = "deck-actions";
    const btnLearn = document.createElement("button");
    btnLearn.className = "btn ok";
    btnLearn.textContent = t("learn");
    btnLearn.addEventListener("click", () => startSRS(row.id, false));
    const btnRepeat = document.createElement("button");
    btnRepeat.className = "btn";
    btnRepeat.textContent = t("repeat");
    btnRepeat.addEventListener("click", () => startSRS(row.id, true));
    const btnBrowse = document.createElement("button");
    btnBrowse.className = "btn";
    btnBrowse.textContent = t("browse");
    btnBrowse.addEventListener("click", () => startBrowse(row.id));
    actions.append(btnLearn, btnRepeat, btnBrowse);

    li.append(info, actions);
    list.append(li);
  });

  let dueTotal = 0;
  const today = localToday();
  const seen = new Set();
  state.allCards.forEach((card) => {
    if (seen.has(card.id)) return;
    seen.add(card.id);
    const rec = state.srsData[card.id];
    if (!rec || rec.due <= today) dueTotal += 1;
  });

  const summary = $("summary");
  summary.classList.toggle("hidden", dueTotal === 0);
  summary.textContent = dueTotal ? t("summary", dueTotal) : "";
}

/* ============ Режимы и навигация ============ */
function getDeckCards(deckId) {
  if (deckId === "all") return state.allCards;
  const deck = state.decks.find((d) => d.id === deckId);
  return deck ? deck.cards : [];
}

function showScreen(name) {
  $("screen-home").classList.toggle("hidden", name !== "home");
  $("screen-cards").classList.toggle("hidden", name !== "cards");
}

function displayCode(card) {
  if (state.deckId !== "all") return card.code;
  const number = state.deckNumbers.get(card.deck) || "?";
  return `D${number}·${card.code}`;
}

function currentCard() {
  if (state.mode === "srs") return state.queue[0] || null;
  const index = state.order[state.pos];
  return state.viewCards[index] || null;
}

function buildBlockFilter() {
  const select = $("block-filter");
  select.innerHTML = "";
  const all = document.createElement("option");
  all.value = "all";
  all.textContent = t("allBlocks");
  select.append(all);

  const blocks = [...new Set(state.deckCards.map((card) => card.block))];
  blocks.forEach((block) => {
    const option = document.createElement("option");
    option.value = block;
    option.textContent = block;
    select.append(option);
  });

  const wanted = blocks.includes(state.block) ? state.block : "all";
  state.block = wanted;
  select.value = wanted;
}

function rebuildView(keepCurrent) {
  const current = keepCurrent && state.mode === "browse" ? currentCard() : null;
  const query = norm(state.search.trim());
  const filtered = state.deckCards.filter((card) => {
    if (state.block !== "all" && card.block !== state.block) return false;
    if (!query) return true;
    return norm(card.en).includes(query) || norm(card.ru).includes(query);
  });

  state.viewCards = filtered;

  if (state.shuffle) {
    const indices = filtered.map((_, index) => index);
    state.order = shuffleArr(indices);
    if (current) {
      const index = filtered.indexOf(current);
      if (index >= 0) {
        state.order = [index, ...state.order.filter((item) => item !== index)];
        state.pos = 0;
        return;
      }
    }
    state.pos = 0;
    return;
  }

  state.order = filtered.map((_, index) => index);
  const index = current ? filtered.indexOf(current) : -1;
  state.pos = index >= 0 ? index : 0;
}

function startBrowse(deckId) {
  state.mode = "browse";
  state.deckId = deckId;
  state.deckCards = getDeckCards(deckId);
  state.search = "";
  state.block = "all";
  state.shuffle = false;
  state.pos = 0;
  state.queue = [];
  state.tail = [];
  state.undo = null;
  state.sessionDone = false;
  state.srsEmpty = false;
  state.flipped = false;

  $("card-search").value = "";
  buildBlockFilter();
  state.viewCards = state.deckCards.slice();
  state.order = state.viewCards.map((_, index) => index);

  showScreen("cards");
  renderCard();
  $("card").focus({ preventScroll: true });
}

function browseStep(delta) {
  const total = state.viewCards.length;
  if (!total) return;
  state.pos = (state.pos + delta + total) % total;
  renderCard();
}

function getNewLimit() {
  const value = $("new-limit").value;
  if (value === "all") return Infinity;
  const limit = Number.parseInt(value, 10);
  return Number.isFinite(limit) && limit > 0 ? limit : Infinity;
}

function buildSrsQueue(cards, forceAll) {
  const unique = new Map();
  cards.forEach((card) => {
    if (!unique.has(card.id)) unique.set(card.id, card);
  });
  const list = [...unique.values()];
  if (forceAll) return shuffleArr(list);

  const today = localToday();
  const due = [];
  const fresh = [];
  list.forEach((card) => {
    const rec = state.srsData[card.id];
    if (!rec) fresh.push(card);
    else if (rec.due <= today) due.push(card);
  });

  const limit = getNewLimit();
  const newPart = shuffleArr(fresh);
  return [...shuffleArr(due), ...(limit === Infinity ? newPart : newPart.slice(0, limit))];
}

function startSRS(deckId, forceAll) {
  const cards = getDeckCards(deckId);
  if (!cards.length) return;

  state.mode = "srs";
  state.deckId = deckId;
  state.deckCards = cards;
  state.viewCards = [];
  state.order = [];
  state.pos = 0;
  state.search = "";
  state.block = "all";
  state.tail = [];
  state.tailPhase = false;
  state.flipped = false;
  state.undo = null;
  state.sessionDone = false;
  state.srsEmpty = false;
  state.session = { ok: 0, fail: 0, start: Date.now(), answered: new Set() };

  state.queue = buildSrsQueue(cards, forceAll);
  if (!state.queue.length) state.srsEmpty = true;

  showScreen("cards");
  renderCard();
  $("card").focus({ preventScroll: true });
}

/* ============ Карточка ============ */
function faceText(card) {
  return state.direction === "en-ru" ? card.en : card.ru;
}
function backText(card) {
  return state.direction === "en-ru" ? card.ru : card.en;
}

function renderBoxes(box) {
  document.querySelectorAll("#box-indicator .box").forEach((el) => {
    el.classList.toggle("filled", Number(el.dataset.box) <= box);
  });
}

function syncModeUI() {
  const srs = state.mode === "srs";
  const card = currentCard();
  const finished = srs && (state.sessionDone || state.srsEmpty);

  $("browse-tools").classList.toggle("hidden", srs);
  $("shuffle-btn").classList.toggle("hidden", srs);
  $("btn-prev").classList.toggle("hidden", srs);
  $("btn-next").classList.toggle("hidden", srs);
  $("btn-know").classList.toggle("hidden", !srs || finished || !card);
  $("btn-dont").classList.toggle("hidden", !srs || finished || !card);
  $("box-indicator").classList.toggle("hidden", !srs || finished || !card);
  $("btn-undo").classList.toggle("hidden", !state.undo);
}

function updateCardAria(card) {
  const el = $("card");
  if (!card) {
    // Без карточки это не кнопка: сообщение читается как обычный текст.
    el.removeAttribute("role");
    el.removeAttribute("tabindex");
    el.removeAttribute("aria-pressed");
    el.removeAttribute("aria-label");
    $("card-front-face").setAttribute("aria-hidden", "false");
    $("card-back-face").setAttribute("aria-hidden", "true");
    return;
  }

  const label = state.flipped
    ? `${backText(card)}. [${displayCode(card)}]. ${t("cardBackLabel")}`
    : `${faceText(card)}. ${t("cardFlipLabel")}`;
  el.setAttribute("role", "button");
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-pressed", state.flipped ? "true" : "false");
  el.setAttribute("aria-label", label);
  $("card-front-face").setAttribute("aria-hidden", state.flipped ? "true" : "false");
  $("card-back-face").setAttribute("aria-hidden", state.flipped ? "false" : "true");
}

function renderCard() {
  const card = currentCard();
  const deck = state.decks.find((d) => d.id === state.deckId);

  $("deck-title").textContent = state.deckId === "all"
    ? t("allDeck")
    : deck ? deckTitle(deck) : "";
  const dirText = state.direction === "en-ru" ? "EN→RU" : "RU→EN";
  $("direction-toggle").textContent = dirText;
  $("direction-toggle").setAttribute("aria-label", `${dirText} — ${t("directionLabel")}`);
  const shuffleText = t(state.shuffle ? "order" : "shuffle");
  $("shuffle-btn").textContent = shuffleText;
  $("shuffle-btn").setAttribute("aria-label", `${shuffleText} — ${t("shuffleLabel")}`);
  $("shuffle-btn").setAttribute("aria-pressed", state.shuffle ? "true" : "false");

  $("card").classList.remove("flipped");
  state.flipped = false;

  if (!card) {
    let message;
    if (state.mode === "srs") {
      if (state.sessionDone) {
        const minutes = Math.max(1, Math.round((Date.now() - state.session.start) / 60000));
        message = t("srsSummary", state.session.ok, state.session.fail,
          state.session.answered.size, minutes);
      } else if (state.srsEmpty) {
        message = t("nothingDue");
      } else {
        message = t("srsDone");
      }
      $("progress").textContent = "";
    } else {
      message = state.deckCards.length ? t("noMatches") : t("deckEmpty");
      $("progress").textContent = "";
    }

    $("card-front").textContent = message;
    $("card-back").textContent = "";
    $("card-code").textContent = "";
    $("card-art").innerHTML = "";
    $("card-art").classList.add("hidden");
    renderBoxes(0);
    updateCardAria(null);
    syncModeUI();
    return;
  }

  $("card-front").textContent = faceText(card);
  $("card-back").textContent = backText(card);
  $("card-code").textContent = `[${displayCode(card)}]`;

  const artId = artForCard(card);
  const artEl = $("card-art");
  if (artId) {
    artEl.innerHTML = renderArt(artId);
    artEl.classList.remove("hidden");
  } else {
    artEl.innerHTML = "";
    artEl.classList.add("hidden");
  }

  if (state.mode === "srs") {
    const rec = recordOf(card);
    $("progress").textContent = state.tailPhase
      ? t("retryPhase", state.queue.length)
      : t("srsLeft", state.queue.length, state.tail.length);
    renderBoxes(rec ? rec.box : 0);
  } else {
    $("progress").textContent = t("progressOf", state.pos + 1, state.viewCards.length);
    renderBoxes(0);
  }

  updateCardAria(card);
  syncModeUI();
}

function flipCard() {
  if (!currentCard()) return;
  state.flipped = !state.flipped;
  $("card").classList.toggle("flipped", state.flipped);
  updateCardAria(currentCard());
}

/* ============ SRS-ответы ============ */
function srsAnswer(ok) {
  const card = state.queue[0];
  if (!card || state.sessionDone) return;

  const today = localToday();
  const before = state.srsData[card.id] ? { ...state.srsData[card.id] } : null;
  state.undo = {
    cardId: card.id,
    record: before,
    queue: state.queue.slice(),
    tail: state.tail.slice(),
    tailPhase: state.tailPhase,
    session: {
      ok: state.session.ok,
      fail: state.session.fail,
      start: state.session.start,
      answered: new Set(state.session.answered),
    },
    sessionDone: state.sessionDone,
    srsEmpty: state.srsEmpty,
  };

  const rec = state.srsData[card.id]
    || { box: 1, due: today, ok: 0, fail: 0, reviews: 0 };

  if (ok) {
    if (!state.tailPhase) rec.box = Math.min(MAX_BOX, rec.box + 1);
    rec.ok += 1;
    state.session.ok += 1;
  } else {
    rec.box = 1;
    rec.fail += 1;
    state.session.fail += 1;
    if (!state.tailPhase) state.tail.push(card);
  }
  rec.due = addDays(today, INTERVALS[rec.box - 1]);
  rec.reviews += 1;
  state.srsData[card.id] = rec;
  state.session.answered.add(card.id);
  saveProgress();

  state.queue.shift();

  if (!state.queue.length && state.tail.length) {
    // Повтор ошибок: коробку здесь уже не повышаем, сессия не зацикливается.
    state.queue = shuffleArr(state.tail);
    state.tail = [];
    state.tailPhase = true;
  }
  if (!state.queue.length && !state.tail.length) {
    state.sessionDone = true;
  }

  renderCard();
}

function undoAnswer() {
  const snapshot = state.undo;
  if (!snapshot) return;

  state.queue = snapshot.queue;
  state.tail = snapshot.tail;
  state.tailPhase = snapshot.tailPhase;
  state.session = snapshot.session;
  state.sessionDone = snapshot.sessionDone;
  state.srsEmpty = snapshot.srsEmpty;

  if (snapshot.record) {
    state.srsData[snapshot.cardId] = snapshot.record;
  } else {
    delete state.srsData[snapshot.cardId];
  }
  saveProgress();

  state.undo = null;
  state.flipped = false;
  renderCard();
}

/* ============ Экспорт, импорт, сброс ============ */
function exportProgress() {
  const bundle = {
    app: "English Cards",
    version: APP_VERSION,
    exported: new Date().toISOString(),
    cards: state.srsData,
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `english-cards-progress-${localToday()}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importProgress(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const source = parsed && typeof parsed === "object" && !Array.isArray(parsed)
      && parsed.cards && typeof parsed.cards === "object" && !Array.isArray(parsed.cards)
      ? parsed.cards
      : parsed;
    if (!source || typeof source !== "object" || Array.isArray(source)) {
      throw new Error("bad format");
    }

    const cleaned = {};
    Object.entries(source).forEach(([id, rec]) => {
      if (typeof id === "string" && id && validRecord(rec)) {
        cleaned[id] = normalizeRecord(rec);
      }
    });

    const count = Object.keys(cleaned).length;
    if (!confirm(t("importConfirm", count))) return;

    state.srsData = cleaned;
    saveProgressData(cleaned);
    state.undo = null;
    state.sessionDone = false;
    state.srsEmpty = false;
    renderHome();
    renderCard();
    alert(t("importDone", count));
  } catch (err) {
    console.warn("Импорт не удался", err);
    alert(t("importError"));
  }
}

function resetProgress() {
  if (!confirm(t("resetConfirm"))) return;
  state.srsData = {};
  saveProgressData({});
  state.undo = null;
  state.sessionDone = false;
  state.srsEmpty = false;
  renderHome();
  renderCard();
}

/* ============ События ============ */
function bindEvents() {
  $("card").addEventListener("click", flipCard);
  $("btn-prev").addEventListener("click", () => browseStep(-1));
  $("btn-next").addEventListener("click", () => browseStep(1));
  $("btn-know").addEventListener("click", () => srsAnswer(true));
  $("btn-dont").addEventListener("click", () => srsAnswer(false));
  $("btn-undo").addEventListener("click", undoAnswer);

  $("btn-back").addEventListener("click", () => {
    state.mode = "browse";
    state.queue = [];
    state.tail = [];
    state.undo = null;
    state.sessionDone = false;
    state.srsEmpty = false;
    state.flipped = false;
    showScreen("home");
    renderHome();
  });

  $("shuffle-btn").addEventListener("click", () => {
    if (state.mode !== "browse") return;
    const current = currentCard();
    state.shuffle = !state.shuffle;

    if (state.shuffle) {
      state.order = shuffleArr(state.viewCards.map((_, index) => index));
      if (current) {
        const index = state.viewCards.indexOf(current);
        if (index >= 0) {
          state.order = [index, ...state.order.filter((item) => item !== index)];
        }
      }
      state.pos = 0;
    } else {
      state.order = state.viewCards.map((_, index) => index);
      const index = current ? state.viewCards.indexOf(current) : -1;
      state.pos = index >= 0 ? index : 0;
    }
    renderCard();
  });

  $("direction-toggle").addEventListener("click", () => {
    state.direction = state.direction === "en-ru" ? "ru-en" : "en-ru";
    renderCard();
  });

  $("theme-select").addEventListener("change", (event) => {
    state.theme = event.target.value;
    localStorage.setItem("ec.theme", state.theme);
    applyTheme();
  });
  $("font-select").addEventListener("change", (event) => {
    state.font = event.target.value;
    localStorage.setItem("ec.font", state.font);
    applyFont();
  });
  $("lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "ru" ? "en" : "ru";
    localStorage.setItem("ec.lang", state.lang);
    applyLang();
  });

  $("new-limit").addEventListener("change", (event) => {
    localStorage.setItem(NEW_LIMIT_KEY, event.target.value);
  });

  $("card-search").addEventListener("input", (event) => {
    state.search = event.target.value;
    rebuildView(true);
    renderCard();
  });
  $("block-filter").addEventListener("change", (event) => {
    state.block = event.target.value;
    rebuildView(true);
    renderCard();
  });

  $("btn-export").addEventListener("click", exportProgress);
  $("btn-import").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) importProgress(file);
    event.target.value = "";
  });
  $("btn-reset").addEventListener("click", resetProgress);
}

function bindKeyboard() {
  document.addEventListener("keydown", (event) => {
    if ($("screen-cards").classList.contains("hidden")) return;
    if (event.repeat) return;

    const target = event.target instanceof Element ? event.target : null;

    // Пробел всегда переворачивает карточку, но не мешает вводу в поля.
    // На кнопках пробел не активирует их — для кнопок есть Enter и цифры 1/2.
    if (event.code === "Space" || event.key === " ") {
      if (isTyping(target)) return;
      event.preventDefault();
      flipCard();
      return;
    }

    if (isTyping(target)) return;

    if ((event.code === "ArrowRight" || event.key === "ArrowRight") && state.mode === "browse") {
      event.preventDefault();
      browseStep(1);
    } else if ((event.code === "ArrowLeft" || event.key === "ArrowLeft") && state.mode === "browse") {
      event.preventDefault();
      browseStep(-1);
    } else if ((event.code === "Digit1" || event.key === "1") && state.mode === "srs") {
      event.preventDefault();
      srsAnswer(false);
    } else if ((event.code === "Digit2" || event.key === "2") && state.mode === "srs") {
      event.preventDefault();
      srsAnswer(true);
    } else if (event.key === "Enter" && target && target.id === "card") {
      event.preventDefault();
      flipCard();
    }
  });
}

/* ============ Старт ============ */
/* На GitHub Pages нет Python-сервера: там карточки читаются из data/cards.json.
   Локально сначала пробуем API, затем — сохранённый снапшот. */
async function loadCardsData() {
  const isLocal = ["127.0.0.1", "localhost"].includes(location.hostname);
  const forceStatic = new URLSearchParams(location.search).has("static");
  const sources = isLocal && !forceStatic
    ? ["/api/cards", "data/cards.json"]
    : ["data/cards.json"];

  let lastError = null;
  for (const url of sources) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status + " " + url);
      return await res.json();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error("cards source unavailable");
}

async function init() {
  const savedLimit = localStorage.getItem(NEW_LIMIT_KEY);
  if (savedLimit && [...$("new-limit").options].some((option) => option.value === savedLimit)) {
    $("new-limit").value = savedLimit;
  }

  applyTheme();
  applyFont();
  bindEvents();
  bindKeyboard();
  applyLang();

  try {
    const data = await loadCardsData();

    state.decks = Array.isArray(data.decks) ? data.decks : [];
    state.warnings = Array.isArray(data.warnings) ? data.warnings : [];
    state.deckNumbers = new Map(
      state.decks.map((deck, index) => [deck.id, deck.number == null ? index + 1 : deck.number])
    );

    const seen = new Set();
    state.allCards = [];
    state.decks.forEach((deck) => {
      (deck.cards || []).forEach((card) => {
        if (seen.has(card.id)) return;
        seen.add(card.id);
        state.allCards.push(card);
      });
    });

    if ($("app-version")) {
      $("app-version").textContent = "v" + (data.version || APP_VERSION);
    }

    migrateProgress();
    applyLang();
  } catch (err) {
    console.error(err);
    const list = $("deck-list");
    list.innerHTML = "";
    const li = document.createElement("li");
    li.className = "deck-item";
    li.textContent = t("error") + err.message;
    list.append(li);
  }
}

init();
