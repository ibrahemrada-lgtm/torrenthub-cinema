/* TorrentHub PRO: 08-notifications-and-watchlist.js | Load in numbered order. */
function loadSitesFromStorage() {
    try {
        const saved = localStorage.getItem("torrenthub_sites_v1");
        torrentSites = saved ? JSON.parse(saved) : [...DEFAULT_SITES];
        if (!Array.isArray(torrentSites) || torrentSites.length === 0) torrentSites = [...DEFAULT_SITES];
    } catch (e) {
        torrentSites = [...DEFAULT_SITES];
    }
    updateActiveCount();
}

function saveSitesToStorage() {
    localStorage.setItem("torrenthub_sites_v1", JSON.stringify(torrentSites));
    updateActiveCount();
    renderQuickSitesBar();
    scheduleSyncToLocalFile();
}

function updateActiveCount() {
    document.getElementById("activeSitesCount").textContent = torrentSites.filter((s) => s.active).length;
}

function getColorClasses(color) {
    const map = {
        indigo: "from-indigo-600/20 to-indigo-900/20 border-indigo-500/40 hover:border-indigo-400 text-indigo-300",
        cyan: "from-cyan-600/20 to-cyan-900/20 border-cyan-500/40 hover:border-cyan-400 text-cyan-300",
        emerald:
            "from-emerald-600/20 to-emerald-900/20 border-emerald-500/40 hover:border-emerald-400 text-emerald-300",
        amber: "from-amber-600/20 to-amber-900/20 border-amber-500/40 hover:border-amber-400 text-amber-300",
        rose: "from-rose-600/20 to-rose-900/20 border-rose-500/40 hover:border-rose-400 text-rose-300",
    };
    return map[color] || map.indigo;
}

function renderQuickSitesBar() {
    const container = document.getElementById("quickSitesBar");
    const activeSites = torrentSites.filter((s) => s.active);
    if (activeSites.length === 0) {
        container.innerHTML = `<span class="text-xs text-rose-400">No sites are enabled. Click "Manage Sites" to enable at least one.</span>`;
        return;
    }

    container.innerHTML = activeSites
        .map((site) => {
            let baseUrl = site.url;
            try {
                baseUrl = new URL(site.url.replace("{query}", "test")).origin;
            } catch (e) {}
            return `
        <a href="${baseUrl}" target="_blank" rel="noopener noreferrer"
           class="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r ${getColorClasses(site.color)} border text-xs font-bold transition hover:-translate-y-0.5">
            <span class="font-en text-white">${escapeHTML(site.name)}</span>
            <span class="text-[10px] opacity-75 hidden sm:inline">(${escapeHTML(site.tag)})</span>
            <i data-lucide="arrow-up-left" class="w-3.5 h-3.5 opacity-60 group-hover:opacity-100"></i>
        </a>
    `;
        })
        .join("");
    lucide.createIcons();
}

function setFeaturedCarouselVisibility(visible) {
    document.getElementById("featuredReleasesSection")?.classList.toggle("hidden", !visible);
    document.body.classList.toggle("search-active", !visible);
}

function getFeaturedReleaseWindow() {
    const today = new Date().toISOString().slice(0, 10);
    const since = new Date(Date.now() - FEATURED_RELEASES_LOOKBACK_DAYS * 86400000)
        .toISOString()
        .slice(0, 10);
    return { today, since };
}

async function fetchFeaturedTmdbJson(path) {
    if (!tmdbApiKey) throw new Error("TMDB API key is required.");
    const separator = path.includes("?") ? "&" : "?";
    const url = /[?&]api_key=/.test(path)
        ? `https://api.themoviedb.org/3${path}`
        : `https://api.themoviedb.org/3${path}${separator}api_key=${encodeURIComponent(tmdbApiKey)}&language=en-US`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`TMDB request failed (HTTP ${response.status}).`);
    return response.json();
}

const arabicOverviewRequests = new Map();

function renderLocalizedOverview(element, item, language = document.documentElement.lang) {
    if (!element || !item) return;
    const itemId = item.tmdbId || item.id;
    const cacheKey = `${item.mediaType}_${itemId}`;
    const englishOverview = item.overview || "No description available.";
    const arabicFallback = englishOverview;
    element.dataset.noTranslate = "true";
    element.dataset.overviewItem = cacheKey;
    element.dir = language === "ar" ? "rtl" : "ltr";
    element.textContent = language === "ar" ? arabicFallback : englishOverview;
    if (language !== "ar" || !tmdbApiKey || !itemId) return;

    let request = arabicOverviewRequests.get(cacheKey);
    if (!request) {
        request = fetchFeaturedTmdbJson(
            `/${item.mediaType}/${encodeURIComponent(itemId)}?api_key=${encodeURIComponent(tmdbApiKey)}&language=ar-SA`,
        ).then((details) => (typeof details.overview === "string" ? details.overview.trim() : ""));
        arabicOverviewRequests.set(cacheKey, request);
        request.catch(() => arabicOverviewRequests.delete(cacheKey));
    }

    request
        .then((overview) => {
            if (document.documentElement.lang !== "ar" || element.dataset.overviewItem !== cacheKey) return;
            element.textContent = overview || arabicFallback;
        })
        .catch((error) => {
            console.warn("Could not load the Arabic description from TMDB.", error);
        });
}

function toFeaturedItem(record, mediaType, releaseDate, details = null) {
    const genreDetails = Array.isArray(details?.genres) ? details.genres : [];
    const genreIds = genreDetails.length
        ? genreDetails.map((genre) => Number(genre.id)).filter(Number.isFinite)
        : Array.isArray(record.genre_ids)
          ? record.genre_ids.map(Number).filter(Number.isFinite)
          : [];
    const isAnime =
        mediaType === "tv" &&
        (details?.original_language === "ja" || record.original_language === "ja") &&
        genreIds.includes(16);
    return {
        id: record.id,
        tmdbId: record.id,
        mediaType,
        title: record.title || record.name || "Untitled",
        year: String(releaseDate || record.release_date || record.first_air_date || "").slice(0, 4),
        poster: record.poster_path ? `https://image.tmdb.org/t/p/w500${record.poster_path}` : "",
        backdrop: record.backdrop_path ? `https://image.tmdb.org/t/p/w1280${record.backdrop_path}` : "",
        overview: record.overview || details?.overview || "",
        rating: Number(record.vote_average || details?.vote_average || 0).toFixed(1),
        voteCount: Number(record.vote_count || details?.vote_count || 0),
        popularity: Number(record.popularity || details?.popularity || 0),
        genreIds,
        genres: genreDetails,
        originalLanguage: details?.original_language || record.original_language || "",
        isAnime,
        releaseDate,
        releaseLabel: mediaType === "movie" ? "WEB RELEASE" : isAnime ? "NEW ANIME SERIES" : "NEW SERIES",
    };
}

async function fetchFeaturedReleasesFromTmdb() {
    if (!tmdbApiKey) return [];
    const { today, since } = getFeaturedReleaseWindow();
    const query = `api_key=${encodeURIComponent(tmdbApiKey)}&language=en-US`;
    const paths = [
        `/discover/movie?${query}&region=US&with_release_type=4&with_original_language=en&release_date.gte=${since}&release_date.lte=${today}&vote_average.gte=${FEATURED_MIN_RATING}&vote_count.gte=${FEATURED_MOVIE_MIN_VOTES}&sort_by=release_date.desc&page=1`,
        `/tv/on_the_air?${query}&page=1`,
        `/tv/popular?${query}&page=1`,
        `/discover/tv?${query}&with_original_language=en&first_air_date.gte=${since}&first_air_date.lte=${today}&vote_average.gte=${FEATURED_MIN_RATING}&vote_count.gte=${FEATURED_TV_MIN_VOTES}&sort_by=first_air_date.desc&page=1`,
        `/discover/tv?${query}&with_genres=16&with_origin_country=JP&first_air_date.gte=${since}&first_air_date.lte=${today}&vote_average.gte=${FEATURED_MIN_RATING}&vote_count.gte=${FEATURED_TV_MIN_VOTES}&sort_by=first_air_date.desc&page=1`,
    ];
    const responses = await Promise.all(
        paths.map((path) =>
            fetchFeaturedTmdbJson(path).catch((error) => ({ results: [], requestError: error })),
        ),
    );
    const failedRequests = responses.filter((response) => response.requestError);
    if (failedRequests.length === paths.length) throw failedRequests[0].requestError;

    const movieCandidates = Array.isArray(responses[0].results) ? responses[0].results : [];
    const tvCandidates = new Map();
    responses.slice(1).forEach((response) => {
        (Array.isArray(response.results) ? response.results : []).forEach((show) => {
            const isJapaneseAnime =
                show.original_language === "ja" &&
                Array.isArray(show.genre_ids) &&
                show.genre_ids.includes(16);
            const rating = Number(show.vote_average);
            if (
                (show.original_language !== "en" && !isJapaneseAnime) ||
                !Number.isFinite(rating) ||
                rating <= FEATURED_MIN_RATING ||
                Number(show.vote_count) < FEATURED_TV_MIN_VOTES
            )
                return;
            tvCandidates.set(String(show.id), show);
        });
    });

    const movieItems = movieCandidates
        .filter(
            (movie) =>
                movie.original_language === "en" &&
                Number(movie.vote_average) > FEATURED_MIN_RATING &&
                Number(movie.vote_count) >= FEATURED_MOVIE_MIN_VOTES &&
                movie.release_date >= since &&
                movie.release_date <= today,
        )
        .map((movie) => toFeaturedItem(movie, "movie", movie.release_date));

    const tvList = [...tvCandidates.values()]
        .sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0))
        .slice(0, 40);
    const tvItems = [];
    for (let offset = 0; offset < tvList.length; offset += 5) {
        const batch = tvList.slice(offset, offset + 5);
        const details = await Promise.all(
            batch.map((show) =>
                fetchFeaturedTmdbJson(
                    `/tv/${encodeURIComponent(show.id)}?api_key=${encodeURIComponent(tmdbApiKey)}&language=en-US`,
                ).catch(() => null),
            ),
        );
        details.forEach((detail, index) => {
            const candidate = batch[index];
            if (!detail) return;
            const recentSeason = (Array.isArray(detail.seasons) ? detail.seasons : [])
                .filter(
                    (season) =>
                        Number(season.season_number) > 0 &&
                        season.air_date >= since &&
                        season.air_date <= today,
                )
                .sort((a, b) => b.air_date.localeCompare(a.air_date))[0];
            const firstAirDate = detail.first_air_date || candidate.first_air_date || "";
            const isNewSeries = firstAirDate >= since && firstAirDate <= today;
            if (!recentSeason && !isNewSeries) return;
            const seasonNumber = recentSeason ? Number(recentSeason.season_number) : 1;
            const releaseDate = recentSeason?.air_date || firstAirDate;
            const rating = Number(detail.vote_average || candidate.vote_average);
            const voteCount = Number(detail.vote_count || candidate.vote_count);
            if (
                !Number.isFinite(rating) ||
                rating <= FEATURED_MIN_RATING ||
                !Number.isFinite(voteCount) ||
                voteCount < FEATURED_TV_MIN_VOTES
            )
                return;
            const item = toFeaturedItem(candidate, "tv", releaseDate, detail);
            if (item.originalLanguage !== "en" && !item.isAnime) return;
            item.releaseLabel = item.isAnime
                ? seasonNumber > 1
                    ? "NEW ANIME SEASON"
                    : "NEW ANIME SERIES"
                : seasonNumber > 1
                  ? "NEW SEASON"
                  : "NEW SERIES";
            tvItems.push(item);
        });
    }

    const uniqueItems = new Map();
    [...movieItems, ...tvItems].forEach((item) => {
        const key = `${item.mediaType}_${item.id}`;
        if (!uniqueItems.has(key)) uniqueItems.set(key, item);
    });
    return [...uniqueItems.values()]
        .sort(
            (a, b) =>
                b.popularity - a.popularity ||
                b.releaseDate.localeCompare(a.releaseDate) ||
                Number(b.rating) - Number(a.rating) ||
                b.voteCount - a.voteCount,
        )
        .slice(0, FEATURED_RELEASES_LIMIT);
}

function getFeaturedReleaseCache() {
    try {
        const cached = JSON.parse(localStorage.getItem(FEATURED_RELEASES_STORAGE_KEY) || "null");
        return cached && Array.isArray(cached.items) ? cached : null;
    } catch (error) {
        return null;
    }
}

async function loadFeaturedReleases(forceRefresh = false) {
    const section = document.getElementById("featuredReleasesSection");
    const count = document.getElementById("featuredCount");
    const cached = getFeaturedReleaseCache();
    if (
        !forceRefresh &&
        cached?.items.length &&
        Date.now() - Number(cached.fetchedAt || 0) < FEATURED_RELEASES_CACHE_TTL
    ) {
        featuredReleaseItems = cached.items;
        renderFeaturedRelease(0);
        return;
    }

    count.textContent = "Selecting top picks...";
    try {
        const items = await fetchFeaturedReleasesFromTmdb();
        featuredReleaseItems = items;
        featuredReleaseIndex = 0;
        if (items.length) {
            localStorage.setItem(
                FEATURED_RELEASES_STORAGE_KEY,
                JSON.stringify({
                    fetchedAt: Date.now(),
                    items,
                }),
            );
            renderFeaturedRelease(0);
        } else {
            renderFeaturedReleaseEmpty("No new releases currently meet the quality criteria.");
        }
    } catch (error) {
        if (cached?.items.length) {
            featuredReleaseItems = cached.items;
            renderFeaturedRelease(0);
            count.textContent = "Could not refresh • Showing the last list";
        } else {
            renderFeaturedReleaseEmpty("Could not load TMDB releases. Refresh to try again.");
            count.textContent = "Could not load";
        }
    }
    section?.classList.remove("hidden");
}

function renderFeaturedReleaseEmpty(message) {
    featuredReleaseItems = [];
    featuredReleaseIndex = 0;
    document.getElementById("featuredBackdrop").style.backgroundImage = "";
    const title = document.getElementById("featuredTitle");
    title.removeAttribute("data-no-translate");
    title.textContent = "Top Picks";
    const overview = document.getElementById("featuredOverview");
    overview.removeAttribute("data-no-translate");
    overview.textContent = message;
    document.getElementById("featuredMediaType").textContent = "CURATED PICKS";
    document.getElementById("featuredReleaseType").textContent = "RATING 6.5+";
    document.getElementById("featuredRating").classList.add("hidden");
    document.getElementById("featuredGenres").innerHTML = "";
    document.getElementById("featuredMoreInfo").disabled = true;
    document.getElementById("featuredPosition").textContent = "";
    document.getElementById("featuredDots").innerHTML = "";
    document.getElementById("featuredCount").textContent = "0 / 15";
    if (featuredReleaseTimer) clearInterval(featuredReleaseTimer);
}

function renderFeaturedRelease(index) {
    if (!featuredReleaseItems.length) return;
    featuredReleaseIndex = (index + featuredReleaseItems.length) % featuredReleaseItems.length;
    const item = featuredReleaseItems[featuredReleaseIndex];
    const backdrop = document.getElementById("featuredBackdrop");
    backdrop.style.backgroundImage = item.backdrop ? `url("${item.backdrop}")` : "";
    document.getElementById("featuredMediaType").textContent =
        item.mediaType === "movie" ? "MOVIE" : item.isAnime ? "ANIME" : "TV SERIES";
    document.getElementById("featuredReleaseType").textContent = item.releaseLabel;
    const rating = document.getElementById("featuredRating");
    rating.textContent = `★ ${item.rating}`;
    rating.classList.remove("hidden");
    const title = document.getElementById("featuredTitle");
    title.dataset.noTranslate = "true";
    title.textContent = item.title;
    renderLocalizedOverview(document.getElementById("featuredOverview"), item);
    document.getElementById("featuredGenres").innerHTML = getItemGenreNames(item)
        .slice(0, 4)
        .map(
            (name) =>
                `<span class="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-slate-100">${escapeHTML(name)}</span>`,
        )
        .join("");
    document.getElementById("featuredMoreInfo").disabled = false;
    document.getElementById("featuredPosition").textContent =
        `${featuredReleaseIndex + 1} / ${featuredReleaseItems.length}`;
    document.getElementById("featuredCount").textContent =
        `${featuredReleaseItems.length} top picks • out of 15`;
    document.getElementById("featuredDots").innerHTML = featuredReleaseItems
        .map(
            (_, dotIndex) => `
    <button type="button" onclick="setFeaturedReleaseIndex(${dotIndex})" aria-label="View Item ${dotIndex + 1}"
        class="h-1.5 rounded-full transition-all ${dotIndex === featuredReleaseIndex ? "w-7 bg-rose-500" : "w-2 bg-white/35 hover:bg-white/70"}"></button>
`,
        )
        .join("");
    if (featuredReleaseItems.length < 2) {
        document.getElementById("featuredPosition").textContent = "1 / 1";
    }
    lucide.createIcons();
}

window.refreshVisibleOverviews = (language) => {
    const featuredSection = document.getElementById("featuredReleasesSection");
    if (featuredReleaseItems.length && featuredSection && !featuredSection.classList.contains("hidden")) {
        renderLocalizedOverview(
            document.getElementById("featuredOverview"),
            featuredReleaseItems[featuredReleaseIndex],
            language,
        );
    }
    const modal = document.getElementById("movieModal");
    if (currentSelectedItem && modal && !modal.classList.contains("hidden")) {
        renderLocalizedOverview(document.getElementById("modalOverview"), currentSelectedItem, language);
    }
};

function setFeaturedReleaseIndex(index) {
    renderFeaturedRelease(index);
}

function stepFeaturedItem(direction) {
    if (featuredReleaseItems.length > 1) renderFeaturedRelease(featuredReleaseIndex + direction);
}

function openFeaturedItem() {
    const item = featuredReleaseItems[featuredReleaseIndex];
    if (item) openMovieModal(item);
}

function startFeaturedReleaseRotation() {
    if (featuredReleaseTimer) clearInterval(featuredReleaseTimer);
    featuredReleaseTimer = setInterval(() => {
        if (
            !featuredCarouselHovered &&
            document.visibilityState === "visible" &&
            featuredReleaseItems.length > 1
        ) {
            stepFeaturedItem(1);
        }
    }, 7000);
}
