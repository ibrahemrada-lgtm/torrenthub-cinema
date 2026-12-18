/* TorrentHub PRO: 05-downloads-and-search.js | Load in numbered order. */
let searchSuggestionTimer = null;
let searchSuggestionRequestId = 0;
let searchSuggestions = [];

function loadSearchHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        searchHistory = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(searchHistory)) searchHistory = [];
    } catch (e) {
        searchHistory = [];
    }
}

function saveSearchHistory() {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(searchHistory.slice(0, 20)));
    scheduleSyncToLocalFile();
}

function addTermToSearchHistory(term) {
    const clean = (term || "").trim();
    if (!clean) return;
    searchHistory = [clean, ...searchHistory.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        20,
    );
    saveSearchHistory();
}

function removeTermFromSearchHistory(term, event) {
    if (event) event.stopPropagation();
    searchHistory = searchHistory.filter((t) => t !== term);
    saveSearchHistory();
    renderSearchHistoryList();
}

function clearAllSearchHistory() {
    searchHistory = [];
    saveSearchHistory();
    hideSearchHistoryDropdown();
    showToast("Search history cleared");
}

function showSearchHistoryDropdown() {
    renderSearchHistoryList();
    const dropdown = document.getElementById("searchHistoryDropdown");
    if (searchHistory.length > 0 && dropdown) dropdown.classList.remove("hidden");
}

function hideSearchHistoryDropdown() {
    const dropdown = document.getElementById("searchHistoryDropdown");
    if (dropdown) dropdown.classList.add("hidden");
}

function filterSearchHistoryDropdown() {
    const val = document.getElementById("searchInput").value.trim();
    const clearBtn = document.getElementById("clearSearchBtn");
    if (val) clearBtn.classList.remove("hidden");
    else clearBtn.classList.add("hidden");
    clearTimeout(searchSuggestionTimer);
    searchSuggestionRequestId++;
    searchSuggestions = [];
    if (val.length >= 2 && tmdbApiKey) {
        const requestId = ++searchSuggestionRequestId;
        searchSuggestionTimer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(tmdbApiKey)}&query=${encodeURIComponent(val)}&include_adult=false&language=en-US`,
                );
                if (!res.ok) return;
                const data = await res.json();
                if (requestId !== searchSuggestionRequestId) return;
                searchSuggestions = (data.results || [])
                    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
                    .slice(0, 6)
                    .map((item) => ({
                        title: item.title || item.name || "",
                        mediaType: item.media_type,
                        year: (item.release_date || item.first_air_date || "").slice(0, 4),
                    }))
                    .filter((item) => item.title);
                renderSearchHistoryList();
            } catch (error) {}
        }, 300);
    }
    showSearchHistoryDropdown();
}

function renderSearchHistoryList() {
    const listEl = document.getElementById("searchHistoryList");
    const dropdown = document.getElementById("searchHistoryDropdown");
    if (!listEl || !dropdown) return;

    const filterText = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
    const filtered = filterText
        ? searchHistory.filter((item) => item.toLowerCase().includes(filterText))
        : searchHistory;
    const suggestions = searchSuggestions.filter(
        (item) =>
            !filterText ||
            item.title.toLowerCase().includes(filterText),
    );
    if (filtered.length === 0 && suggestions.length === 0) {
        dropdown.classList.add("hidden");
        return;
    }

    const suggestionRows = suggestions
        .filter((suggestion, index, all) =>
            all.findIndex((item) => item.title.toLowerCase() === suggestion.title.toLowerCase()) === index,
        )
        .map((suggestion) => {
            const label = `${suggestion.title}${suggestion.year ? ` (${suggestion.year})` : ""}`;
            const typeLabel = suggestion.mediaType === "tv" ? "TV" : "Movie";
            return `
    <div onclick="selectSuggestion('${encodeURIComponent(suggestion.title)}')" class="flex items-center justify-between px-4 py-2.5 hover:bg-slate-800/80 cursor-pointer transition group">
        <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-indigo-400 shrink-0"></i>
            <span dir="ltr" class="font-en text-xs sm:text-sm text-slate-200 group-hover:text-white truncate">${escapeHTML(label)}</span>
        </div>
        <span class="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 shrink-0">${typeLabel}</span>
    </div>`;
        })
        .join("");

    const historyRows = filtered
        .slice(0, 5)
        .map(
            (term) => `
    <div onclick="selectHistoryTerm('${encodeURIComponent(term)}')" class="flex items-center justify-between px-4 py-2.5 hover:bg-slate-800/80 cursor-pointer transition group">
        <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 shrink-0"></i>
            <span dir="ltr" class="font-en text-xs sm:text-sm text-slate-200 group-hover:text-white truncate">${escapeHTML(term)}</span>
        </div>
        <button type="button" onclick="removeTermFromSearchHistory(decodeURIComponent('${encodeURIComponent(term)}'), event)" class="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
    </div>
`,
        )
        .join("");
    listEl.innerHTML =
        (suggestionRows ? `<div class="px-4 pt-2 pb-1 text-[10px] font-bold text-slate-500">Suggestions</div>${suggestionRows}` : "") +
        (historyRows ? `<div class="px-4 pt-2 pb-1 text-[10px] font-bold text-slate-500">Recent Searches</div>${historyRows}` : "");
    dropdown.classList.remove("hidden");
    lucide.createIcons();
}

function selectSuggestion(encodedTitle) {
    const title = decodeURIComponent(encodedTitle || "");
    document.getElementById("searchInput").value = title;
    document.getElementById("clearSearchBtn").classList.remove("hidden");
    hideSearchHistoryDropdown();
    handleSearch();
}

function selectHistoryTerm(encodedTerm) {
    const term = decodeURIComponent(encodedTerm || "");
    document.getElementById("searchInput").value = term;
    document.getElementById("clearSearchBtn").classList.remove("hidden");
    hideSearchHistoryDropdown();
    handleSearch();
}

function loadOpenedHistory() {
    try {
        const raw = localStorage.getItem(OPENED_HISTORY_STORAGE_KEY);
        openedHistory = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(openedHistory)) openedHistory = [];
    } catch (e) {
        openedHistory = [];
    }
    updateOpenedHistoryBadge();
}

function saveOpenedHistory() {
    localStorage.setItem(OPENED_HISTORY_STORAGE_KEY, JSON.stringify(openedHistory.slice(0, 60)));
    updateOpenedHistoryBadge();
    scheduleSyncToLocalFile();
}

function updateOpenedHistoryBadge() {
    const badge = document.getElementById("openedHistoryCountBadge");
    if (badge) badge.textContent = openedHistory.length;
}

function recordOpenedItem(item) {
    if (!item || !item.title) return;
    const entry = {
        id: item.id,
        mediaType: item.mediaType || "movie",
        title: item.title,
        year: item.year || "",
        poster: item.poster,
        genre: item.genre || "",
        genreIds: Array.isArray(item.genreIds) ? item.genreIds : [],
        genres: Array.isArray(item.genres) ? item.genres : [],
        rating: item.rating || "",
        overview: item.overview || "",
        openedAt: new Date().toISOString(),
    };
    openedHistory = [
        entry,
        ...openedHistory.filter(
            (h) => !(String(h.id) === String(entry.id) && h.mediaType === entry.mediaType),
        ),
    ].slice(0, 60);
    saveOpenedHistory();
    if (currentMediaType === "opened_history") {
        renderOpenedHistoryView();
    }
}

function clearOpenedHistory() {
    openedHistory = [];
    saveOpenedHistory();
    if (currentMediaType === "opened_history") {
        renderOpenedHistoryView();
    }
    showToast("Recently opened history cleared");
}

function formatOpenedTime(isoString) {
    if (!isoString) return "";
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return "";
        return d.toLocaleString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            day: "numeric",
            month: "short",
        });
    } catch (e) {
        return "";
    }
}

function showOpenedHistoryView() {
    setFeaturedCarouselVisibility(false);
    stopDownloadsPolling();
    currentMediaType = "opened_history";
    ["tmdb", "imdb", "rt", "favorites", "downloads", "trakt-calendar"].forEach((t) => {
        const btn = document.getElementById(`tab-${t}`);
        if (!btn) return;
        btn.className =
            "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition text-slate-400 hover:text-white flex items-center gap-1.5";
    });

    document.getElementById("loadingState").classList.add("hidden");
    document.getElementById("loadMoreSectionsWrap").classList.add("hidden");
    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("resultsHeading").textContent = "Recently Opened (History)";
    document.getElementById("resultsCount").textContent = `${openedHistory.length} items`;

    renderOpenedHistoryView();
}

function renderOpenedHistoryView() {
    const grid = document.getElementById("postersGrid");
    if (!grid) return;

    if (openedHistory.length === 0) {
        grid.className = "block";
        grid.innerHTML = `
        <div class="glass rounded-2xl p-10 text-center space-y-3 border border-slate-800">
            <div class="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400">
                <i data-lucide="history" class="w-7 h-7"></i>
            </div>
            <h3 class="text-base sm:text-lg font-extrabold text-white">Your recent history is empty</h3>
            <p class="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">Any movie or show you open in the studio appears here for quick access.</p>
        </div>
    `;
        lucide.createIcons();
        return;
    }

    currentRenderedItems = [...openedHistory];
    grid.className = "space-y-4";

    const headerBarHtml = `
    <div class="glass rounded-2xl px-4 py-3 border border-slate-800/90 flex items-center justify-between gap-3">
        <span class="text-xs sm:text-sm font-bold text-slate-300 flex items-center gap-2">
            <i data-lucide="clock" class="w-4 h-4 text-indigo-400"></i>
            <span>Recently Opened (${openedHistory.length})</span>
        </span>
        <button type="button" onclick="clearOpenedHistory()" class="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Clear History</span>
        </button>
    </div>
`;

    const cardsGridHtml = `
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        ${openedHistory
            .map((item, idx) => {
                const timeLabel = formatOpenedTime(item.openedAt);
                const baseCard = buildPosterCardHTML(item, idx);
                if (!timeLabel) return baseCard;
                return baseCard.replace(
                    '<div class="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">',
                    `<div class="mt-1.5 flex items-center justify-between gap-1 text-[11px] text-slate-400"><span class="text-[10px] text-indigo-300 font-semibold truncate">${escapeHTML(timeLabel)}</span>`,
                );
            })
            .join("")}
    </div>
`;

    grid.innerHTML = headerBarHtml + cardsGridHtml;
    lucide.createIcons();
}
