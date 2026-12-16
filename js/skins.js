"use strict";

/* Оболочки страницы. Классика — текущий пиксельный вид, Duo — светлая
   округлая игровая оболочка, Notebook — бумажная тетрадь. Выбор хранится
   в ec.skin и применяется на всех страницах сайта. */
(function initSkins() {
  const SKINS = ["classic", "duo", "notebook"];
  const KEY = "ec.skin";
  const LABELS = {
    ru: {
      label: "Оболочка",
      menu: "Оболочка страницы",
      classic: "Классика",
      duo: "Дуо",
      notebook: "Тетрадь",
    },
    en: {
      label: "Shell",
      menu: "Page shell",
      classic: "Classic",
      duo: "Duo",
      notebook: "Notebook",
    },
  };

  function storeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function storeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* настройка не запомнится */ }
  }
  function read() {
    const value = storeGet(KEY);
    return SKINS.includes(value) ? value : "classic";
  }
  function lang() {
    return document.documentElement.lang === "en" ? "en" : "ru";
  }
  function labels() {
    return LABELS[lang()];
  }

  let current = read();

  function setDataset(skin) {
    document.documentElement.dataset.skin = skin;
    // В неклассических оболочках отключаем правила выбранной темы/шрифта:
    // их палитру и типографику задаёт сама оболочка.
    if (skin !== "classic") {
      document.documentElement.dataset.theme = "classic";
      document.documentElement.dataset.font = "skin";
    }
  }

  function renderUI() {
    const d = labels();
    const toggle = document.getElementById("skin-toggle");
    const menu = document.getElementById("skin-menu");
    const currentEl = document.getElementById("skin-current");
    const labelEl = document.getElementById("skin-label");

    if (labelEl) labelEl.textContent = d.label;
    if (currentEl) currentEl.textContent = d[current];
    if (toggle) {
      toggle.title = d.menu;
      toggle.setAttribute("aria-label", `${d.label}: ${d[current]}`);
    }
    if (menu) menu.setAttribute("aria-label", d.menu);

    document.querySelectorAll(".skin-option").forEach((btn) => {
      const skin = btn.dataset.skin;
      if (!SKINS.includes(skin)) return;
      btn.textContent = d[skin];
      btn.setAttribute("aria-pressed", skin === current ? "true" : "false");
    });
  }

  function set(skin) {
    if (!SKINS.includes(skin)) skin = "classic";
    current = skin;
    storeSet(KEY, skin);
    setDataset(skin);
    renderUI();
    document.dispatchEvent(new CustomEvent("ec:skinchange", { detail: { skin } }));
  }

  function bindMenu() {
    const picker = document.querySelector(".skin-picker");
    const toggle = document.getElementById("skin-toggle");
    const menu = document.getElementById("skin-menu");
    if (!picker || !toggle || !menu) return;

    const close = (returnFocus) => {
      menu.classList.add("hidden");
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener("click", () => {
      const opening = menu.classList.contains("hidden");
      menu.classList.toggle("hidden", !opening);
      toggle.setAttribute("aria-expanded", opening ? "true" : "false");
      if (opening) {
        const active = menu.querySelector(".skin-option[aria-pressed='true']")
          || menu.querySelector(".skin-option");
        if (active) active.focus({ preventScroll: true });
      }
    });

    menu.addEventListener("click", (event) => {
      const btn = event.target.closest(".skin-option");
      if (!btn) return;
      set(btn.dataset.skin);
      close(true);
    });

    document.addEventListener("click", (event) => {
      if (!picker.contains(event.target)) close(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.classList.contains("hidden")) {
        event.preventDefault();
        close(true);
      }
    });
  }

  setDataset(current);
  bindMenu();
  renderUI();

  window.EC_SKINS = {
    list: SKINS.slice(),
    get: () => current,
    set,
    renderUI,
  };
})();
