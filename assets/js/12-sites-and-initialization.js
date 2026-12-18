/* TorrentHub PRO: 12-sites-and-initialization.js | Load in numbered order. */
function openSitesModal() {
    resetSiteForm();
    renderManageSitesList();
    updateLocalFileSyncUI();
    const modal = document.getElementById("sitesModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function closeSitesModal() {
    const modal = document.getElementById("sitesModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function renderManageSitesList() {
    const container = document.getElementById("manageSitesList");
    container.innerHTML = torrentSites
        .map(
            (site) => `
    <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/90 border ${site.active ? "border-slate-700/80" : "border-slate-800/50 opacity-60"}">
        <div class="flex items-center gap-3 min-w-0">
            <input type="checkbox" ${site.active ? "checked" : ""} onchange="toggleSiteActive('${site.id}')" class="w-4 h-4 rounded accent-indigo-600 cursor-pointer" />
            <div class="min-w-0">
                <div class="flex items-center gap-2">
                    <span class="font-en font-bold text-sm text-white truncate">${escapeHTML(site.name)}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">${escapeHTML(site.tag)}</span>
                </div>
                <p dir="ltr" class="text-xs font-en text-slate-400 truncate text-left mt-0.5">${escapeHTML(site.url)}</p>
            </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="editSite('${site.id}')" class="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600/30 text-slate-300 hover:text-indigo-300 transition">
                <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="deleteSite('${site.id}')" class="p-2 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-slate-300 hover:text-rose-400 transition">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>
    </div>
`,
        )
        .join("");
    lucide.createIcons();
}

function toggleSiteActive(id) {
    const site = torrentSites.find((s) => s.id === id);
    if (!site) return;
    site.active = !site.active;
    saveSitesToStorage();
    renderManageSitesList();
}

function handleSaveSite(e) {
    e.preventDefault();
    const id = document.getElementById("editSiteId").value;
    const name = document.getElementById("siteNameInput").value.trim();
    const tag = document.getElementById("siteTagInput").value;
    const color = document.getElementById("siteColorInput").value;
    const url = document.getElementById("siteUrlInput").value.trim();

    if (id) {
        const idx = torrentSites.findIndex((s) => s.id === id);
        if (idx !== -1) torrentSites[idx] = { ...torrentSites[idx], name, tag, color, url };
        showToast("Site updated");
    } else {
        torrentSites.push({ id: "site-" + Date.now(), name, tag, color, url, active: true });
        showToast("Site added");
    }
    saveSitesToStorage();
    renderManageSitesList();
    resetSiteForm();
}

function resetSiteForm() {
    document.getElementById("editSiteId").value = "";
    document.getElementById("siteNameInput").value = "";
    document.getElementById("siteUrlInput").value = "";
    document.getElementById("formTitle").textContent = "+ Add Torrent Site";
    document.getElementById("saveSiteBtn").textContent = "Save Site";
    document.getElementById("cancelEditBtn").classList.add("hidden");
}

function editSite(id) {
    const site = torrentSites.find((s) => s.id === id);
    if (!site) return;
    document.getElementById("editSiteId").value = site.id;
    document.getElementById("siteNameInput").value = site.name;
    document.getElementById("siteTagInput").value = site.tag || "General / Movies";
    document.getElementById("siteColorInput").value = site.color || "indigo";
    document.getElementById("siteUrlInput").value = site.url;
    document.getElementById("formTitle").textContent = `Edit Site: ${site.name}`;
    document.getElementById("saveSiteBtn").textContent = "Refresh Site";
    document.getElementById("cancelEditBtn").classList.remove("hidden");
}

function deleteSite(id) {
    torrentSites = torrentSites.filter((s) => s.id !== id);
    saveSitesToStorage();
    renderManageSitesList();
    showToast("Site deleted");
}

function restoreDefaultSites() {
    torrentSites = [...DEFAULT_SITES];
    saveSitesToStorage();
    renderManageSitesList();
    showToast("Default sites restored");
}

function openDirectSearchModal() {
    document.getElementById("directQueryInput").value = document.getElementById("searchInput").value.trim();
    const grid = document.getElementById("directSitesGrid");
    grid.innerHTML = torrentSites
        .filter((s) => s.active)
        .map(
            (site) => `
    <button type="button" onclick="launchSingleDirect('${site.id}')" class="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r ${getColorClasses(site.color)} border transition hover:scale-[1.01] text-right">
        <span class="font-en font-bold text-sm text-white">${escapeHTML(site.name)}</span>
        <i data-lucide="external-link" class="w-4 h-4 text-white"></i>
    </button>
`,
        )
        .join("");
    const modal = document.getElementById("directSearchModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function closeDirectSearchModal() {
    const modal = document.getElementById("directSearchModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function launchSingleDirect(siteId) {
    const q = document.getElementById("directQueryInput").value.trim();
    const site = torrentSites.find((s) => s.id === siteId);
    if (q && site) window.open(buildSearchUrl(site.url, q), "_blank", "noopener,noreferrer");
}

function launchAllDirect() {
    const q = document.getElementById("directQueryInput").value.trim();
    if (!q) return;
    torrentSites
        .filter((s) => s.active)
        .forEach((site) => window.open(buildSearchUrl(site.url, q), "_blank", "noopener,noreferrer"));
}

function openSettingsModal() {
    document.getElementById("tmdbKeyInput").value = tmdbApiKey;
    const modal = document.getElementById("settingsModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeSettingsModal() {
    const modal = document.getElementById("settingsModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function saveTmdbKey() {
    tmdbApiKey = document.getElementById("tmdbKeyInput").value.trim();
    if (tmdbApiKey) {
        localStorage.setItem("torrenthub_tmdb_key", tmdbApiKey);
    } else {
        localStorage.removeItem("torrenthub_tmdb_key");
    }
    scheduleSyncToLocalFile();
    closeSettingsModal();
    setMediaType("tmdb");
    showToast(tmdbApiKey ? "TMDB key saved and enabled" : "Key removed; enter your own to enable TMDB");
}

function clearTmdbKey() {
    tmdbApiKey = "";
    localStorage.removeItem("torrenthub_tmdb_key");
    scheduleSyncToLocalFile();
    document.getElementById("tmdbKeyInput").value = "";
    closeSettingsModal();
    setMediaType("tmdb");
    showToast("TMDB key removed; enter your own to enable the service");
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    document.getElementById("toastMessage").textContent = msg;
    toast.classList.remove("hidden");
    toast.classList.add("flex");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
        toast.classList.add("hidden");
        toast.classList.remove("flex");
    }, 3000);
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str).replace(
        /[&<>"']/g,
        (m) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[m],
    );
}

let torrentHubInitialized = false;

async function initializeTorrentHub() {
    if (torrentHubInitialized) return;
    torrentHubInitialized = true;

    try {
        const svgIcon = encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#070b14"/><circle cx="64" cy="64" r="44" fill="none" stroke="#6366f1" stroke-width="10"/><path d="M44 42v24a20 20 0 0 0 40 0V42" fill="none" stroke="#22d3ee" stroke-width="10" stroke-linecap="round"/></svg>`,
        );
        const manifestData = {
            name: "TorrentHub PRO",
            short_name: "TorrentHub",
            start_url: "./",
            scope: "./",
            display: "standalone",
            background_color: "#070b14",
            theme_color: "#070b14",
            icons: [
                {
                    src: `data:image/svg+xml,${svgIcon}`,
                    sizes: "128x128",
                    type: "image/svg+xml",
                    purpose: "any",
                },
            ],
        };
        const existingLink = document.querySelector('link[rel="manifest"]');
        if (existingLink) existingLink.remove();
        const link = document.createElement("link");
        link.rel = "manifest";
        link.href = `data:application/manifest+json;charset=utf-8,${encodeURIComponent(JSON.stringify(manifestData))}`;
        document.head.appendChild(link);
    } catch (e) {}

    if (typeof loadQbitConfig === "function") qbitConfig = loadQbitConfig();
    if (typeof loadQbitDownloadPreferences === "function")
        qbitDownloadPreferences = loadQbitDownloadPreferences();
    if (typeof loadQbitPosterCache === "function") qbitPosterCache = loadQbitPosterCache();
    if (typeof loadTraktConfig === "function") traktConfig = loadTraktConfig();
    if (typeof loadAutoDownloadConfig === "function")
        autoDownloadConfig = loadAutoDownloadConfig();
    if (typeof loadAutoDownloadHistory === "function")
        autoDownloadHistory = loadAutoDownloadHistory();

    loadSitesFromStorage();
    loadSearchHistory();
    loadOpenedHistory();
    loadFavorites();
    loadTraktEpisodeNotifications();
    rebuildEpisodeNotificationsFromFavorites();
    startTraktEpisodeNotificationPolling();
    updateQbitIndicator();
    updateTraktIndicator();
    updateLocalFileSyncUI();
    renderQuickSitesBar();
    lucide.createIcons();
    const featuredCarousel = document.getElementById("featuredCarousel");
    featuredCarousel.addEventListener("pointerenter", () => {
        featuredCarouselHovered = true;
    });
    featuredCarousel.addEventListener("pointerleave", () => {
        featuredCarouselHovered = false;
    });
    featuredCarousel.addEventListener("focusin", () => {
        featuredCarouselHovered = true;
    });
    featuredCarousel.addEventListener("focusout", (event) => {
        if (!featuredCarousel.contains(event.relatedTarget)) featuredCarouselHovered = false;
    });
    loadFeaturedReleases();
    startFeaturedReleaseRotation();

    document.addEventListener("click", (e) => {
        const wrapper = document.getElementById("searchBoxWrapper");
        if (wrapper && !wrapper.contains(e.target)) hideSearchHistoryDropdown();

        const notifWrapper = document.getElementById("notificationsBoxWrapper");
        if (notifWrapper && !notifWrapper.contains(e.target)) closeNotificationsDropdown();
    });

    await handleTraktOAuthCallbackIfPresent();
    if (currentMediaType !== "trakt_calendar") {
        fetchSuggestionSections("Find Something to Watch", SUGGESTION_SECTION_ORDER);
    }
    syncWatchlistEpisodes(true);
    if (qbitConfig.enabled) fetchAndRenderQbitDownloads(false);
}

document.addEventListener("DOMContentLoaded", initializeTorrentHub);
document.addEventListener("torrenthub:scripts-ready", initializeTorrentHub);

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeNotificationsDropdown();
        closeTraktModal();
        closeMovieModal();
        closeSeeAllModal();
        closeSitesModal();
        closeSettingsModal();
        closeQbitModal();
        closeDirectSearchModal();
    }
});
