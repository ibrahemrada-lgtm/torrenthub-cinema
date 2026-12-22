/* TorrentHub PRO: 10-catalog-and-search.js | Load in numbered order. */
let searchFilterTimer = null;

function scheduleSearchFilter() {
    clearTimeout(searchFilterTimer);
    searchFilterTimer = setTimeout(() => {
        const query = document.getElementById("searchInput")?.value.trim();
        if (query) handleSearch();
    }, 350);
}

window.addEventListener("scroll", () => {
    if (
        currentMediaType === "favorites" ||
        currentMediaType === "trakt_calendar" ||
        document.getElementById("searchInput")?.value.trim()
    )
        return;
    const orderList = getCurrentCatalogOrder();
    if (visibleCatalogSectionsCount >= orderList.length) return;
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 420) {
        revealMoreCatalogSections();
    }
});

function openSeeAllModal(collectionKey) {
    const configs = getCatalogSectionConfigs();
    const cfg = configs[collectionKey];
    const items =
        collectionKey === "trakt_calendar_section"
            ? catalogSectionsData[collectionKey] || traktCalendarEntries || []
            : collectionKey === "favorites_section"
              ? favoriteItems || []
              : catalogSectionsData[collectionKey] || [];
    if (!cfg || items.length === 0) return;

    currentRenderedItems = [...items];
    document.getElementById("seeAllModalTitle").textContent = cfg.title;
    document.getElementById("seeAllModalCount").textContent = `${items.length} items`;
    document.getElementById("seeAllGrid").innerHTML = items
        .map((item, idx) => {
            return buildPosterCardHTML(item, idx);
        })
        .join("");

    const modal = document.getElementById("seeAllModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function closeSeeAllModal() {
    const modal = document.getElementById("seeAllModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

const TMDB_GENRE_NAMES = {
    12: "Adventure",
    14: "Fantasy",
    16: "Animation",
    18: "Drama",
    27: "Horror",
    28: "Action",
    35: "Comedy",
    36: "History",
    37: "Western",
    53: "Thriller",
    80: "Crime",
    99: "Documentary",
    10402: "Music",
    10749: "Romance",
    10751: "Family",
    10759: "Action & Adventure",
    10762: "Kids",
    10763: "News",
    10764: "Reality",
    10765: "Sci-Fi & Fantasy",
    10766: "Soap",
    10767: "Talk",
    10768: "War & Politics",
    10770: "TV Movie",
    10752: "War",
    878: "Science Fiction",
    9648: "Mystery",
};
const TRAKT_GENRE_NAMES = {
    "action-adventure": "Action & Adventure",
    "science-fiction": "Science Fiction",
    "sci-fi-fantasy": "Sci-Fi & Fantasy",
    "war-politics": "War & Politics",
    "tv-movie": "TV Movie",
};

function getItemGenreNames(item) {
    return [
        ...(Array.isArray(item.genreIds)
            ? item.genreIds.map((id) => TMDB_GENRE_NAMES[Number(id)]).filter(Boolean)
            : []),
        ...(Array.isArray(item.genres)
            ? item.genres
                  .map((genre) => {
                      const value = typeof genre === "string" ? genre : genre?.name || genre?.slug || "";
                      const slug = String(value)
                          .trim()
                          .toLowerCase()
                          .replace(/[\s_]+/g, "-");
                      return (
                          TRAKT_GENRE_NAMES[slug] ||
                          String(value)
                              .replace(/[-_]+/g, " ")
                              .replace(/\b\w/g, (letter) => letter.toUpperCase())
                      );
                  })
                  .filter(Boolean)
            : []),
    ].filter((name, index, names) => names.indexOf(name) === index);
}

function getItemGenreLabels(item) {
    const genreLabels = getItemGenreNames(item);
    return genreLabels.length ? genreLabels.join(" • ") : "Genres unavailable";
}

function buildPosterCardHTML(item, idx) {
    const isSeries = item.mediaType === "tv";
    const favRecord = favoriteItems.find(
        (f) => String(f.id) === String(item.id) && f.mediaType === item.mediaType,
    );
    const isFav = !!favRecord;
    const genreText = getItemGenreLabels(item);

    let watchlistBadgeHtml = "";
    if (isSeries && favRecord && (favRecord.baselineCode || favRecord.latestEpisodeCode)) {
        if (favRecord.hasNewEpisode && favRecord.latestEpisodeCode) {
            watchlistBadgeHtml = `
            <div class="mt-2 space-y-1.5">
                <div class="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold flex items-center justify-between gap-1">
                    <span>🆕 New Episode Available</span>
                    <span class="font-en">${escapeHTML(favRecord.latestEpisodeCode)}</span>
                </div>
                <button type="button" onclick="autoSearchLatestEpisodeByIndex(${idx}, event)"
                        class="w-full px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 text-[11px] font-extrabold flex items-center justify-center gap-1 shadow transition active:scale-95">
                    <i data-lucide="search-check" class="w-3.5 h-3.5 stroke-[2.5]"></i>
                    <span>Auto-search for <span class="font-en">${escapeHTML(favRecord.latestEpisodeCode)}</span></span>
                </button>
            </div>
        `;
        } else if (favRecord.baselineCode) {
            watchlistBadgeHtml = `
            <div class="mt-2 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700/80 text-slate-300 text-[11px] font-bold flex items-center justify-between gap-1">
                <span>✅ Latest episode released</span>
                <span class="font-en text-cyan-300">${escapeHTML(favRecord.baselineCode)}</span>
            </div>
        `;
        }
    }

    const traktStripHtml =
        item.airDateDay || item.episodeCode
            ? `
            <div class="poster-card-trakt-strip absolute left-2.5 right-2.5 bottom-2.5 z-20 flex items-center justify-between gap-1.5">
                ${item.airDateDay ? `<span class="poster-card-date-badge">${escapeHTML(item.airDateDay)}</span>` : ""}
                ${item.episodeCode ? `<span class="poster-card-episode-badge font-en">${escapeHTML(item.episodeCode)}</span>` : ""}
            </div>
        `
            : "";

    return `
    <div onclick="openMovieModalByIndex(${idx})"
         class="poster-card group relative rounded-2xl overflow-hidden bg-slate-900/90 border ${favRecord?.hasNewEpisode ? "border-emerald-500/70 shadow-emerald-500/15" : "border-slate-800/90"} hover:border-indigo-500/70 shadow-lg hover:shadow-indigo-500/25 cursor-pointer flex flex-col">
        <div class="relative aspect-[2/3] w-full overflow-hidden bg-slate-950">
            <img data-no-translate="true" src="${item.poster}"
                 alt="${escapeHTML(item.title)}"
                 loading="lazy"
                 onerror="this.src='https://placehold.co/400x600/111827/6366f1?text=No+Poster'"
                 class="poster-img w-full h-full object-cover transition-transform duration-500" />

            <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent opacity-85 group-hover:opacity-95 transition"></div>

            <div class="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                ${item.year ? `<span class="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-white font-en text-xs font-bold border border-white/10">${escapeHTML(item.year)}</span>` : ""}
                <span class="px-2 py-0.5 rounded-md ${isSeries ? "bg-cyan-500/25 text-cyan-200 border-cyan-400/30" : "bg-indigo-500/25 text-indigo-200 border-indigo-400/30"} backdrop-blur-md text-[10px] font-bold border">
                    ${isSeries ? "TV Show" : "Movie"}
                </span>
            </div>

            <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
                ${item.rating ? `<span class="px-2 py-0.5 rounded-md bg-amber-500/90 text-slate-950 font-en text-xs font-extrabold flex items-center gap-1 shadow">★ ${escapeHTML(String(item.rating))}</span>` : ""}
                <button type="button" onclick="toggleFavoriteByIndex(${idx}, event)"
                        class="w-7 h-7 rounded-lg ${isFav ? "bg-rose-600 text-white border-rose-400" : "bg-black/70 text-slate-200 hover:bg-rose-600/90 hover:text-white border-white/15"} backdrop-blur-md border flex items-center justify-center shadow transition active:scale-90">
                    <i data-lucide="heart" class="w-3.5 h-3.5 ${isFav ? "fill-current" : ""}"></i>
                </button>
            </div>

            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span class="px-4 py-2 rounded-xl bg-indigo-600/95 text-white text-xs font-bold shadow-xl flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition">
                    <i data-lucide="${isSeries ? "tv" : "magnet"}" class="w-4 h-4"></i>
                    <span>${isSeries ? "Select an Episode / Torrent" : "Torrent Search"}</span>
                </span>
            </div>
            ${traktStripHtml}
        </div>

        <div class="poster-card-footer p-3.5 flex-1 flex flex-col justify-between">
            <div>
                <h3 dir="ltr" data-no-translate="true" class="poster-card-title font-en font-bold text-sm transition" title="${escapeHTML(item.title)}">
                    ${escapeHTML(item.title)}
                </h3>
                <div class="poster-card-meta mt-2">
                    <span class="poster-card-source">${escapeHTML(item.genre)}</span>
                    <span dir="ltr" class="poster-card-genres font-en">${escapeHTML(genreText)}</span>
                </div>
            </div>
            ${watchlistBadgeHtml}
        </div>
    </div>
`;
}

function setMediaType(type) {
    if (type !== "downloads") {
        ["catalogSearchControls", "catalogTypeFilters", "torrentSitesSection"].forEach((id) => {
            document.getElementById(id)?.classList.remove("hidden");
        });
    }
    if (type !== "downloads") stopDownloadsPolling();
    currentMediaType = type;
    ["tmdb", "imdb", "rt", "favorites", "downloads", "trakt-calendar"].forEach((t) => {
        const btn = document.getElementById(`tab-${t}`);
        if (!btn) return;
        btn.className =
            t === type
                ? "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition bg-indigo-600 text-white flex items-center gap-1.5"
                : "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition text-slate-400 hover:text-white flex items-center gap-1.5";
    });

    const query = document.getElementById("searchInput").value.trim();
    if (query) {
        setFeaturedCarouselVisibility(false);
        handleSearch();
        return;
    }
    setFeaturedCarouselVisibility(true);
    if (type === "imdb") fetchSuggestionSections("IMDb Lists", IMDB_SECTION_ORDER);
    else if (type === "rt") fetchSuggestionSections("Rotten Tomatoes Lists", RT_SECTION_ORDER);
    else fetchSuggestionSections("Find Something to Watch", SUGGESTION_SECTION_ORDER);
}

function submitNavSearch() {
    const query = document.getElementById("navSearchInput").value.trim();
    if (!query) return;
    document.getElementById("searchInput").value = query;
    hideSearchHistoryDropdown();
    handleSearch();
}

function handleSearch() {
    const query = document.getElementById("searchInput").value.trim();
    if (query) setFeaturedCarouselVisibility(false);
    const clearBtn = document.getElementById("clearSearchBtn");
    if (query) clearBtn.classList.remove("hidden");
    else clearBtn.classList.add("hidden");

    if (!query) {
        setMediaType(currentMediaType === "favorites" ? "tmdb" : currentMediaType);
        return;
    }
    addTermToSearchHistory(query);
    fetchMediaResults(query, "all", `Search results for: "${query}"`);
}

function quickDemoSearch(term) {
    document.getElementById("searchInput").value = term;
    document.getElementById("clearSearchBtn").classList.remove("hidden");
    fetchMediaResults(term, "all", `Search results for: "${term}"`);
}

function clearSearchInput() {
    document.getElementById("searchInput").value = "";
    document.getElementById("clearSearchBtn").classList.add("hidden");
    const typeFilter = document.getElementById("searchTypeFilter");
    const yearFilter = document.getElementById("searchYearFilter");
    if (typeFilter) typeFilter.value = "all";
    if (yearFilter) yearFilter.value = "";
    document.getElementById("searchInput").focus();
}

function resetToDefault() {
    clearSearchInput();
    setMediaType("tmdb");
}

async function fetchMediaResults(query, type, customHeading) {
    setFeaturedCarouselVisibility(false);
    const grid = document.getElementById("postersGrid");
    const loading = document.getElementById("loadingState");
    const empty = document.getElementById("emptyState");
    const heading = document.getElementById("resultsHeading");
    const countBadge = document.getElementById("resultsCount");
    const loadMoreWrap = document.getElementById("loadMoreSectionsWrap");
    const filters = document.getElementById("catalogFilters");

    grid.className = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6";
    if (loadMoreWrap) loadMoreWrap.classList.add("hidden");
    if (filters) filters.classList.add("hidden");
    heading.textContent = customHeading || "Search Results";
    grid.innerHTML = "";
    empty.classList.add("hidden");
    loading.classList.remove("hidden");
    countBadge.textContent = "...";

    try {
        let items = [];
        if (tmdbApiKey) {
            const res = await fetch(
                `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(tmdbApiKey)}&query=${encodeURIComponent(query)}&include_adult=false`,
            );
            const data = await res.json();
            items = (data.results || [])
                .filter((i) => (i.media_type === "movie" || i.media_type === "tv") && i.poster_path)
                .map((i) => ({
                    id: i.id,
                    mediaType: i.media_type,
                    title: i.title || i.name,
                    year: (i.release_date || i.first_air_date || "").slice(0, 4),
                    poster: `https://image.tmdb.org/t/p/w500${i.poster_path}`,
                    genre: i.media_type === "movie" ? "Movie • TMDB" : "TV Show • TMDB",
                    genreIds: Array.isArray(i.genre_ids) ? i.genre_ids : [],
                    rating: i.vote_average ? i.vote_average.toFixed(1) : "",
                    overview: i.overview || "No description available.",
                }));
        }
        const typeFilter = document.getElementById("searchTypeFilter")?.value || "all";
        const yearFilter = document.getElementById("searchYearFilter")?.value.trim();
        items = items.filter((item) => {
            if (typeFilter !== "all" && item.mediaType !== typeFilter) return false;
            if (yearFilter && item.year !== yearFilter) return false;
            return true;
        });

        loading.classList.add("hidden");
        countBadge.textContent = `${items.length} results`;
        if (items.length === 0) {
            empty.classList.remove("hidden");
            return;
        }
        renderPosterCards(items);
    } catch (e) {
        loading.classList.add("hidden");
        empty.classList.remove("hidden");
        showToast("An error occurred while loading results");
    }
}

function renderPosterCards(items) {
    currentRenderedItems = Array.isArray(items) ? items : [];
    const grid = document.getElementById("postersGrid");
    grid.className = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6";
    grid.innerHTML = currentRenderedItems.map((item, idx) => buildPosterCardHTML(item, idx)).join("");
    lucide.createIcons();
}

function openMovieModalByIndex(index) {
    const item = currentRenderedItems[index];
    if (!item) return;
    openMovieModal(item);
}

function padNum(n) {
    return String(n).padStart(2, "0");
}

async function openMovieModal(item) {
    currentSelectedItem = item;
    tvEpisodeLoadRequestId++;
    currentTraktWatchedState = null;
    currentTraktWatchedKey = "";
    renderCurrentTraktWatchedButton("busy");
    recordOpenedItem(item);
    activeQualityTags = [];
    currentTvSeasonsCache = [];
    currentSeasonEpisodesCache = [];
    stopAndHideQbitResults();

    document.getElementById("modalPoster").src = item.poster;
    document.getElementById("modalTitle").textContent = item.title;
    renderLocalizedOverview(document.getElementById("modalOverview"), item);
    document.getElementById("modalTypeBadge").textContent = item.mediaType === "tv" ? "TV Show" : "Movie";
    document.getElementById("modalYearBadge").textContent = item.year || "N/A";
    document.getElementById("modalGenreBadge").textContent = item.genre || "Media";
    renderModalGenres(item, true);

    const ratingBadge = document.getElementById("modalRatingBadge");
    if (item.rating) {
        ratingBadge.textContent = `★ ${item.rating}`;
        ratingBadge.classList.remove("hidden");
    } else {
        ratingBadge.classList.add("hidden");
    }

    updateModalFavoriteButton();
    updateModalWatchlistBanner();
    syncQualityChipsVisual();

    const tvBox = document.getElementById("tvSelectorBox");

    if (item.mediaType === "tv") {
        tvBox.classList.remove("hidden");
        const sSelect = document.getElementById("seasonSelect");
        const eSelect = document.getElementById("episodeSelect");
        sSelect.disabled = true;
        eSelect.disabled = true;
        if (item.seasonNum) {
            sSelect.innerHTML = `<option value="${item.seasonNum}">Season ${padNum(item.seasonNum)}</option>`;
            sSelect.value = String(item.seasonNum);
        } else {
            sSelect.innerHTML = '<option value="">Loading seasons...</option>';
        }
        if (item.episodeNum) {
            const epLabel = item.episodeTitle
                ? `Episode ${padNum(item.episodeNum)} - ${item.episodeTitle}`
                : `Episode ${padNum(item.episodeNum)}`;
            eSelect.innerHTML = `<option value="all">Complete Season</option><option value="${item.episodeNum}">${escapeHTML(epLabel)}</option>`;
            eSelect.value = String(item.episodeNum);
        } else {
            eSelect.innerHTML = '<option value="">Loading episodes...</option>';
        }
        updateFormattedSearchQuery();
    } else {
        tvBox.classList.add("hidden");
        document.getElementById("modalCustomQuery").value = item.year
            ? `${item.title} ${item.year}`
            : item.title;
    }

    renderModalSiteButtons();
    const modal = document.getElementById("movieModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    lucide.createIcons();
    loadMovieTrailer(item);

    currentModalDataLoadPromise = (async () => {
        try {
            if (item.mediaType === "tv") await loadTvSeasonsForShow(item);
            else await loadMovieGenres(item);
            if (currentSelectedItem !== item) return;
            await refreshCurrentTraktWatchedState();
        } catch (error) {
            if (currentSelectedItem !== item) return;
            currentTraktWatchedState = null;
            renderCurrentTraktWatchedButton(null, error?.message || "Could not load title details");
            showToast(error?.message || "Could not load title details");
        }
    })();
}

function renderModalGenres(item, showLoading = false) {
    const container = document.getElementById("modalGenres");
    if (!container) return;
    const genres = getItemGenreNames(item);
    if (genres.length) {
        container.innerHTML = genres
            .map(
                (name) => `
        <span class="px-2.5 py-1 rounded-lg bg-slate-800/90 text-slate-300 border border-slate-700/80">${escapeHTML(name)}</span>
    `,
            )
            .join("");
        return;
    }
    container.innerHTML = `<span class="text-[11px] text-slate-500">${showLoading ? "Loading genres..." : "Genres unavailable"}</span>`;
}

function saveTmdbGenresToItem(item, genres) {
    const genreDetails = Array.isArray(genres) ? genres : [];
    item.genreIds = genreDetails.map((genre) => Number(genre.id)).filter(Number.isFinite);
    item.genres = genreDetails;
    renderModalGenres(item);

    const updateStoredItems = (items) => {
        let updated = false;
        items.forEach((storedItem) => {
            if (String(storedItem.id) !== String(item.id) || storedItem.mediaType !== item.mediaType) return;
            storedItem.genreIds = item.genreIds;
            storedItem.genres = item.genres;
            updated = true;
        });
        return updated;
    };
    if (updateStoredItems(favoriteItems)) saveFavorites();
    if (updateStoredItems(openedHistory)) saveOpenedHistory();
}
