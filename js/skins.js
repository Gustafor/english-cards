"use strict";

/* Оформление сайта: тема, шрифт и оболочка.
   Это единственное место, которое читает и записывает ключи
   ec.theme, ec.font и ec.skin. Остальные страницы только читают
   EC_SKINS.getPrefs() и слушают события ec:prefchange / ec:skinchange.

   В оболочках «Дуо» и «Тетрадь» палитру и типографику задаёт оболочка,
   поэтому в dataset уходят вычисленные classic/skin, но сохранённые
   ec.theme и ec.font не перезаписываются. Вернувшись в «Классику»,
   пользователь получает прежнюю тему и прежний шрифт. */
(function initSkins() {
  const THEMES = [
    "classic", "dark", "forest", "sunset", "neon",
    "ocean", "sakura", "gameboy", "plum", "sky",
  ];
  const FONTS = [
    "pixelify", "handjet", "pressstart", "tiny5", "russo",
    "play", "neucha", "oswald", "comfortaa", "mono",
  ];
  const SKINS = ["classic", "duo", "notebook"];
  const KEYS = { theme: "ec.theme", font: "ec.font", skin: "ec.skin" };
  const DEFAULTS = { theme: "classic", font: "pixelify", skin: "classic" };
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
  function pick(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
  }
  function readPrefs() {
    return {
      theme: pick(storeGet(KEYS.theme), THEMES, DEFAULTS.theme),
      font: pick(storeGet(KEYS.font), FONTS, DEFAULTS.font),
      skin: pick(storeGet(KEYS.skin), SKINS, DEFAULTS.skin),
    };
  }
  function lang() {
    return document.documentElement.lang === "en" ? "en" : "ru";
  }
  function labels() {
    return LABELS[lang()];
  }

  const prefs = readPrefs();

  /* Сохранённое значение и то, что реально попадает в dataset, — разное.
     В неклассических оболочках тема и шрифт выключены, но не забыты. */
  function effectiveTheme() {
    return prefs.skin === "classic" ? prefs.theme : "classic";
  }
  function effectiveFont() {
    return prefs.skin === "classic" ? prefs.font : "skin";
  }
  function snapshot() {
    return {
      theme: prefs.theme,
      font: prefs.font,
      skin: prefs.skin,
      effectiveTheme: effectiveTheme(),
      effectiveFont: effectiveFont(),
    };
  }

  function syncControls() {
    const themeSelect = document.getElementById("theme-select");
    const fontSelect = document.getElementById("font-select");
    if (themeSelect) themeSelect.value = prefs.theme;
    if (fontSelect) fontSelect.value = prefs.font;
  }

  function renderUI() {
    const d = labels();
    const toggle = document.getElementById("skin-toggle");
    const menu = document.getElementById("skin-menu");
    const currentEl = document.getElementById("skin-current");
    const labelEl = document.getElementById("skin-label");

    if (labelEl) labelEl.textContent = d.label;
    if (currentEl) currentEl.textContent = d[prefs.skin];
    if (toggle) {
      toggle.title = d.menu;
      toggle.setAttribute("aria-label", `${d.label}: ${d[prefs.skin]}`);
    }
    if (menu) menu.setAttribute("aria-label", d.menu);

    document.querySelectorAll(".skin-option").forEach((btn) => {
      const skin = btn.dataset.skin;
      if (!SKINS.includes(skin)) return;
      btn.textContent = d[skin];
      btn.setAttribute("aria-pressed", skin === prefs.skin ? "true" : "false");
    });
  }

  function apply() {
    const root = document.documentElement;
    root.dataset.theme = effectiveTheme();
    root.dataset.font = effectiveFont();
    root.dataset.skin = prefs.skin;
    syncControls();
    renderUI();
  }

  function announce(changed) {
    document.dispatchEvent(new CustomEvent("ec:prefchange", { detail: snapshot() }));
    if (changed === "skin") {
      document.dispatchEvent(new CustomEvent("ec:skinchange", {
        detail: { skin: prefs.skin },
      }));
    }
  }

  function commit(changed) {
    storeSet(KEYS[changed], prefs[changed]);
    apply();
    announce(changed);
  }

  function setTheme(value) {
    if (!THEMES.includes(value) || prefs.theme === value) return;
    prefs.theme = value;
    commit("theme");
  }
  function setFont(value) {
    if (!FONTS.includes(value) || prefs.font === value) return;
    prefs.font = value;
    commit("font");
  }
  function setSkin(value) {
    const skin = SKINS.includes(value) ? value : DEFAULTS.skin;
    if (prefs.skin === skin) return;
    prefs.skin = skin;
    commit("skin");
  }

  /* Изменение в другой вкладке: подхватываем без перезаписи хранилища. */
  function reloadFromStore() {
    const next = readPrefs();
    if (next.theme === prefs.theme && next.font === prefs.font && next.skin === prefs.skin) return;
    const skinChanged = next.skin !== prefs.skin;
    prefs.theme = next.theme;
    prefs.font = next.font;
    prefs.skin = next.skin;
    apply();
    announce(skinChanged ? "skin" : "external");
  }

  function bindControls() {
    const themeSelect = document.getElementById("theme-select");
    const fontSelect = document.getElementById("font-select");
    if (themeSelect) {
      themeSelect.addEventListener("change", (event) => setTheme(event.target.value));
    }
    if (fontSelect) {
      fontSelect.addEventListener("change", (event) => setFont(event.target.value));
    }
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
      setSkin(btn.dataset.skin);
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

  apply();
  bindControls();
  bindMenu();
  window.addEventListener("storage", (event) => {
    if (event.key && !Object.values(KEYS).includes(event.key)) return;
    reloadFromStore();
  });

  window.EC_SKINS = {
    list: SKINS.slice(),
    themes: THEMES.slice(),
    fonts: FONTS.slice(),
    get: () => prefs.skin,
    getPrefs: snapshot,
    set: setSkin,
    setSkin,
    setTheme,
    setFont,
    refresh: apply,
    renderUI,
  };
})();
