// themes.js - TorrentHub PRO themes + fonts + auto-rotate

const THEME_STORAGE_KEY = "torrenthub_theme_v1";
const FONT_STORAGE_KEY = "torrenthub_font_v1";
const AUTO_THEME_KEY = "torrenthub_auto_theme_v1";
const AUTO_THEME_INTERVAL = 10 * 60 * 1000; // 10 دقائق

const THEMES = [
    { id: "cinema", name: "Cinema", icon: "🎬" },
    { id: "black", name: "Black", icon: "⚫" },
    { id: "neon", name: "Neon", icon: "🌃" },
    { id: "noir", name: "Noir", icon: "🖤" },
    { id: "retro", name: "Retro", icon: "🕹️" },
    { id: "aurora", name: "Aurora", icon: "🌌" },
    { id: "sunset", name: "Sunset", icon: "🌇" },
    { id: "ember", name: "Ember", icon: "🔥" },
    { id: "glacier", name: "Glacier", icon: "🧊" },
    { id: "midnight-blue", name: "Midnight Blue", icon: "🌠" },
    { id: "graphite", name: "Graphite", icon: "🩶" },
    { id: "midnight-rose", name: "Midnight Rose", icon: "🌹" },
    { id: "deep-teal", name: "Deep Teal", icon: "🪼" },
];
const DEFAULT_THEME_ID = "cinema";

const FONTS = [
    { id: "inter", name: "Inter", en: "Inter", ar: "Cairo" },
    { id: "poppins", name: "Poppins", en: "Poppins", ar: "Tajawal" },
    { id: "montserrat", name: "Montserrat", en: "Montserrat", ar: "Almarai" },
    { id: "grotesk", name: "Grotesk", en: "Space Grotesk", ar: "IBM Plex Sans Arabic" },
    { id: "outfit", name: "Outfit", en: "Outfit", ar: "Noto Sans Arabic" },
];
const DEFAULT_FONT_ID = "inter";

let autoThemeTimer = null;

function readSaved(key, valid, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return valid.includes(saved) ? saved : fallback;
    } catch (e) {
        return fallback;
    }
}

function writeSaved(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {}
}

function applyTheme(id) {
    const theme = THEMES.find((t) => t.id === id) || THEMES[0];
    document.documentElement.dataset.theme = theme.id;
    writeSaved(THEME_STORAGE_KEY, theme.id);
    const select = document.getElementById("themeSelect");
    if (select) select.value = theme.id;
}

function applyFont(id) {
    const font = FONTS.find((f) => f.id === id) || FONTS[0];
    const root = document.documentElement.style;
    root.setProperty("--font-en", `'${font.en}', sans-serif`);
    root.setProperty("--font-ar", `'${font.ar}', sans-serif`);
    document.documentElement.dataset.font = font.id;
    writeSaved(FONT_STORAGE_KEY, font.id);
    const select = document.getElementById("fontSelect");
    if (select) select.value = font.id;
}

function nextTheme() {
    const current = document.documentElement.dataset.theme || DEFAULT_THEME_ID;
    const index = THEMES.findIndex((t) => t.id === current);
    applyTheme(THEMES[(index + 1) % THEMES.length].id);
}

// تبديل تلقائي كل 10 دقائق
function startAutoTheme() {
    stopAutoTheme();
    autoThemeTimer = setInterval(nextTheme, AUTO_THEME_INTERVAL);
}

function stopAutoTheme() {
    if (autoThemeTimer) clearInterval(autoThemeTimer);
    autoThemeTimer = null;
}

function setAutoTheme(on) {
    writeSaved(AUTO_THEME_KEY, on ? "1" : "0");
    if (on) startAutoTheme();
    else stopAutoTheme();
    const btn = document.getElementById("autoThemeBtn");
    if (btn) {
        btn.textContent = on ? "⏱️ Auto: On" : "⏱️ Auto: Off";
        btn.setAttribute("aria-pressed", String(on));
    }
}

applyTheme(
    readSaved(
        THEME_STORAGE_KEY,
        THEMES.map((t) => t.id),
        DEFAULT_THEME_ID,
    ),
);
applyFont(
    readSaved(
        FONT_STORAGE_KEY,
        FONTS.map((f) => f.id),
        DEFAULT_FONT_ID,
    ),
);

function makeSelect(id, label, items, textFn, current, onChange) {
    const select = document.createElement("select");
    select.id = id;
    select.setAttribute("aria-label", label);
    items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = textFn(item);
        option.style.background = "var(--surface)";
        option.style.color = "var(--text)";
        select.appendChild(option);
    });
    select.value = current;
    select.addEventListener("change", () => onChange(select.value));
    return select;
}

document.addEventListener("DOMContentLoaded", () => {
    const langBtn = document.getElementById("languageToggle");
    if (!langBtn || document.getElementById("prefsBtn")) return;

    const prefsBtn = document.createElement("button");
    prefsBtn.type = "button";
    prefsBtn.id = "prefsBtn";
    prefsBtn.title = "Settings";
    prefsBtn.setAttribute("aria-label", "Settings");
    prefsBtn.textContent = "⚙️ Settings";

    const panel = document.createElement("div");
    panel.id = "prefsPanel";

    const themeSelect = makeSelect(
        "themeSelect",
        "Theme",
        THEMES,
        (t) => `${t.icon} ${t.name}`,
        document.documentElement.dataset.theme,
        applyTheme,
    );
    const fontSelect = makeSelect(
        "fontSelect",
        "Font",
        FONTS,
        (f) => `Aa ${f.name}`,
        document.documentElement.dataset.font,
        applyFont,
    );

    const themeLabel = document.createElement("label");
    themeLabel.textContent = "Theme / الثيم";
    const fontLabel = document.createElement("label");
    fontLabel.textContent = "Font / الخط";

    // زر التبديل التلقائي
    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    autoBtn.id = "autoThemeBtn";
    autoBtn.style.cssText =
        "padding:0.45rem 0.6rem;border-radius:0.6rem;border:1px solid var(--border);background:var(--surface);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;";
    autoBtn.addEventListener("click", () => {
        setAutoTheme(readSaved(AUTO_THEME_KEY, ["0", "1"], "0") !== "1");
    });

    panel.append(themeLabel, themeSelect, fontLabel, fontSelect, autoBtn);

    langBtn.classList.remove("shrink-0");
    panel.appendChild(langBtn);

    const wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.append(prefsBtn, panel);

    const anchor = document.getElementById("navSearchInput")?.closest(".site-nav-search");
    const nav = document.querySelector(".site-nav");
    if (nav) nav.insertBefore(wrap, anchor || null);

    prefsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        panel.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
        if (!wrap.contains(e.target)) panel.classList.remove("open");
    });

    // تشغيل التبديل التلقائي إذا كان مفعّلًا
    setAutoTheme(readSaved(AUTO_THEME_KEY, ["0", "1"], "0") === "1");
});

// اختصار لوحة المفاتيح: Alt + T للثيم التالي
document.addEventListener("keydown", (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        nextTheme();
    }
});
