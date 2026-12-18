/* TorrentHub PRO: 09-featured-and-discovery.js | Load in numbered order. */
function getDailyThemeSelection(themeList, stateStorageKey, usedStorageKey) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const themeById = new Map(themeList.map((theme) => [theme.id, theme]));
    const savedState = (localStorage.getItem(stateStorageKey) || "").split("|");
    if (savedState[0] === today) {
        const savedThemes = (savedState[1] || "")
            .split(",")
            .map((id) => themeById.get(id))
            .filter(Boolean);
        if (savedThemes.length) return savedThemes;
    }

    const usedIds = new Set(
        (localStorage.getItem(usedStorageKey) || "").split(",").filter((id) => themeById.has(id)),
    );
    let availableThemes = themeList.filter((theme) => !usedIds.has(theme.id));
    if (!availableThemes.length) {
        usedIds.clear();
        availableThemes = [...themeList];
    }
    for (let i = availableThemes.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [availableThemes[i], availableThemes[randomIndex]] = [
            availableThemes[randomIndex],
            availableThemes[i],
        ];
    }

    const selectedThemes = availableThemes.slice(0, Math.min(2, availableThemes.length));
    selectedThemes.forEach((theme) => usedIds.add(theme.id));
    localStorage.setItem(usedStorageKey, [...usedIds].join(","));
    localStorage.setItem(stateStorageKey, `${today}|${selectedThemes.map((theme) => theme.id).join(",")}`);
    return selectedThemes;
}

function getDailyThemes() {
    return getDailyThemeSelection(DISCOVERY_THEMES, DAILY_THEME_STORAGE_KEY, DAILY_THEME_USED_STORAGE_KEY);
}

function getImdbDailyThemes() {
    return getDailyThemeSelection(
        IMDB_DAILY_THEMES,
        IMDB_DAILY_THEME_STORAGE_KEY,
        IMDB_DAILY_THEME_USED_STORAGE_KEY,
    );
}

function getRtDailyThemes() {
    return getDailyThemeSelection(
        RT_DAILY_THEMES,
        RT_DAILY_THEME_STORAGE_KEY,
        RT_DAILY_THEME_USED_STORAGE_KEY,
    );
}

function buildDailyThemeConfigs(themes, keyPrefix, apiKey) {
    const configs = {};
    themes.forEach((theme, index) => {
        const key = `${keyPrefix}_${index + 1}`;
        const mediaType = theme.mediaType || "movie";
        let url;
        if (theme.collectionId) {
            url = `https://api.themoviedb.org/3/collection/${theme.collectionId}?api_key=${apiKey}`;
        } else if (theme.companyIds) {
            url = `https://api.themoviedb.org/3/discover/${mediaType}?api_key=${apiKey}&with_companies=${encodeURIComponent(theme.companyIds)}&sort_by=popularity.desc&vote_count.gte=${theme.minVoteCount || 40}`;
        } else {
            url = `https://api.themoviedb.org/3/discover/${mediaType}?api_key=${apiKey}&with_genres=${encodeURIComponent(theme.genreIds)}&vote_average.gte=${theme.minRating || 7}&vote_count.gte=${theme.minVoteCount || 100}&sort_by=vote_average.desc`;
        }
        configs[key] = {
            title: `🎬 ${theme.title}`,
            url,
            collectionId: theme.collectionId || null,
            defaultMediaType: mediaType,
            sourceLabel: `${theme.label} • TMDB`,
            minVoteCount: theme.minVoteCount || 40,
        };
    });
    return configs;
}

function getCatalogSectionConfigs() {
    const k = encodeURIComponent(tmdbApiKey);
    const dailyThemeConfigs = {
        ...buildDailyThemeConfigs(getDailyThemes(), "daily_theme", k),
        ...buildDailyThemeConfigs(getImdbDailyThemes(), "imdb_daily_theme", k),
        ...buildDailyThemeConfigs(getRtDailyThemes(), "rt_daily_theme", k),
    };
    return {
        ...dailyThemeConfigs,
        trakt_calendar_section: {
            title: "📅 Trakt Calendar",
            url: "",
            defaultMediaType: null,
            sourceLabel: "Trakt Calendar",
        },
        favorites_section: {
            title: "❤️ Your Favorites",
            url: "",
            defaultMediaType: null,
            sourceLabel: "Favorites",
        },
        trending_movies: {
            title: "🔥 Trending Movies Today",
            url: `https://api.themoviedb.org/3/trending/movie/day?api_key=${k}`,
            defaultMediaType: "movie",
            sourceLabel: "Trending Worldwide • TMDB",
        },
        trending_tv: {
            title: "📺 Trending TV Shows Today",
            url: `https://api.themoviedb.org/3/trending/tv/day?api_key=${k}`,
            defaultMediaType: "tv",
            sourceLabel: "Trending Worldwide • TMDB",
        },
        top_rated_tv: {
            title: "🏆 Top-Rated TV Shows",
            url: `https://api.themoviedb.org/3/tv/top_rated?api_key=${k}&vote_count.gte=1000`,
            defaultMediaType: "tv",
            sourceLabel: "Trusted Ratings • TMDB",
        },
        anime_series: {
            title: "🎌 Popular Japanese Anime",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_genres=16&with_origin_country=JP&vote_count.gte=80&vote_average.gte=6.8&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Anime • TMDB",
        },
        trending_day: {
            title: "🔥 Trending Today",
            url: `https://api.themoviedb.org/3/trending/all/day?api_key=${k}`,
            defaultMediaType: null,
        },
        today_new_episodes: {
            title: "⚡ Episodes Airing Today",
            url: `https://api.themoviedb.org/3/tv/airing_today?api_key=${k}`,
            defaultMediaType: "tv",
            sourceLabel: "Episodes Airing Today",
        },
        weekly_tv_episodes: {
            title: "🆕 New Weekly TV Episodes",
            url: `https://api.themoviedb.org/3/tv/on_the_air?api_key=${k}`,
            defaultMediaType: "tv",
            sourceLabel: "New Episode",
        },
        platform_netflix: {
            title: "🔴 Trending on Netflix",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=213&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Netflix",
        },
        platform_hbo: {
            title: "🟣 Trending on HBO / Max",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=49&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "HBO / Max",
        },
        platform_appletv: {
            title: "🍎 Trending on Apple TV+",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=2552&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Apple TV+",
        },
        platform_crunchyroll: {
            title: "🧡 Trending on Crunchyroll",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=1112&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Crunchyroll",
        },
        platform_disney: {
            title: "🏰 Trending on Disney+",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=2739&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Disney+",
        },
        platform_prime: {
            title: "📦 Trending on Amazon Prime Video",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=1024&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Prime Video",
        },
        platform_hulu: {
            title: "🟢 Trending on Hulu",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=453&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "Hulu",
        },
        platform_originals: {
            title: "✨ New Streaming Originals",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_networks=213|49|2552|2739|1024|453&sort_by=first_air_date.desc&vote_count.gte=50`,
            defaultMediaType: "tv",
            sourceLabel: "Original",
        },
        imdb_top_movies: {
            title: "🏆 Top-Rated Movies • TMDB",
            url: `https://api.themoviedb.org/3/movie/top_rated?api_key=${k}&vote_count.gte=1000`,
            defaultMediaType: "movie",
            sourceLabel: "TMDB Rating",
        },
        imdb_top_tv: {
            title: "📺 Top-Rated TV Shows • TMDB",
            url: `https://api.themoviedb.org/3/tv/top_rated?api_key=${k}&vote_count.gte=500`,
            defaultMediaType: "tv",
            sourceLabel: "TMDB Rating",
        },
        rt_certified_movies: {
            title: "🍅 Highly Rated Movies • TMDB",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&vote_average.gte=7.5&vote_count.gte=400&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "TMDB Rating",
        },
        rt_fresh_tv: {
            title: "🥗 Highly Rated TV Shows • TMDB",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&vote_average.gte=7.8&vote_count.gte=250&sort_by=popularity.desc`,
            defaultMediaType: "tv",
            sourceLabel: "TMDB Rating",
        },
        top_rated_movies: {
            title: "⭐ Highly Rated Movies",
            url: `https://api.themoviedb.org/3/movie/top_rated?api_key=${k}&vote_count.gte=2000`,
            defaultMediaType: "movie",
            sourceLabel: "Trusted Ratings • TMDB",
        },
        now_playing_movies: {
            title: "🆕 New in Theaters",
            url: `https://api.themoviedb.org/3/movie/now_playing?api_key=${k}`,
            defaultMediaType: "movie",
        },
        popular_movies: {
            title: "🎬 Popular Movies",
            url: `https://api.themoviedb.org/3/movie/popular?api_key=${k}`,
            defaultMediaType: "movie",
        },
        popular_tv: {
            title: "📺 Popular TV Shows",
            url: `https://api.themoviedb.org/3/tv/popular?api_key=${k}`,
            defaultMediaType: "tv",
        },
        genre_horror_mystery: {
            title: "👻 Horror & Mystery Movies",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&with_genres=27,9648&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "Horror & Mystery",
        },
        genre_action_scifi: {
            title: "🚀 Action & Sci-Fi Movies",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&with_genres=28,878&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "Action & Sci-Fi",
        },
        genre_animation: {
            title: "🎨 Animated Movies",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&with_genres=16&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "Animation",
        },
        completed_tv_series: {
            title: "✅ Completed Series / Full Seasons",
            url: `https://api.themoviedb.org/3/discover/tv?api_key=${k}&with_status=3&sort_by=vote_average.desc&vote_count.gte=300`,
            defaultMediaType: "tv",
            sourceLabel: "Complete",
        },
        hidden_gems_high_rated: {
            title: "💎 Hidden Gems",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&vote_average.gte=7.5&vote_count.gte=80&vote_count.lte=2500&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "Highly Rated • TMDB",
        },
        web_4k_latest_releases: {
            title: "🖥️ 4K Movies / Latest Web Releases",
            url: `https://api.themoviedb.org/3/discover/movie?api_key=${k}&with_release_type=4&primary_release_date.gte=2025-01-01&sort_by=popularity.desc`,
            defaultMediaType: "movie",
            sourceLabel: "4K / WEB",
        },
    };
}

function getCurrentCatalogOrder() {
    const orderList = currentCatalogOrder.length ? currentCatalogOrder : SUGGESTION_SECTION_ORDER;
    if (!catalogFiltersEnabled || currentCatalogFilter === "all") return orderList;
    const allowedSections = new Set(CATALOG_FILTER_SECTIONS[currentCatalogFilter] || []);
    return orderList.filter((key) => allowedSections.has(key));
}

function syncCatalogFilterButtons() {
    const filterButtons = {
        all: "catalogFilterAll",
        movies: "catalogFilterMovies",
        series: "catalogFilterSeries",
        anime: "catalogFilterAnime",
    };
    Object.entries(filterButtons).forEach(([filter, id]) => {
        const button = document.getElementById(id);
        if (button) button.setAttribute("aria-pressed", String(currentCatalogFilter === filter));
    });
}

function setCatalogFilter(filter) {
    if (filter !== "all" && !CATALOG_FILTER_SECTIONS[filter]) return;
    currentCatalogFilter = filter;
    const filteredOrder = getCurrentCatalogOrder();
    visibleCatalogSectionsCount = Math.min(filter === "all" ? 7 : 5, filteredOrder.length);
    syncCatalogFilterButtons();
    renderSuggestionSections();
}

function dedupeCatalogRecommendations(order) {
    const seen = new Set();
    const getIdentity = (item) => {
        if (!item) return "";
        const mediaType = item.mediaType || "unknown";
        const title = String(item.title || "")
            .trim()
            .toLowerCase();
        return title
            ? `${mediaType}:${title}:${item.year || ""}`
            : item.id !== undefined && item.id !== null
              ? `${mediaType}:${item.id}`
              : "";
    };

    (catalogSectionsData.favorites_section || favoriteItems || []).forEach((item) => {
        const identity = getIdentity(item);
        if (identity) seen.add(identity);
    });

    order.forEach((key) => {
        if (key === "trakt_calendar_section" || key === "favorites_section") return;
        const items = catalogSectionsData[key];
        if (!Array.isArray(items)) return;
        catalogSectionsData[key] = items.filter((item) => {
            const identity = getIdentity(item);
            if (!identity || seen.has(identity)) return false;
            seen.add(identity);
            return true;
        });
    });
}

async function fetchSingleSuggestionSection(key) {
    if (key === "trakt_calendar_section") {
        if (!traktConfig?.clientId || !traktConfig?.accessToken) {
            traktCalendarEntries = [];
            updateTraktCalendarCountBadge(0);
            return [];
        }
        if (Array.isArray(traktCalendarEntries) && traktCalendarEntries.length > 0) {
            updateTraktCalendarCountBadge(traktCalendarEntries.length);
            return [...traktCalendarEntries];
        }
        const list = await fetchTraktCalendarEntries();
        traktCalendarEntries = list;
        updateTraktCalendarCountBadge(list.length);
        return [...list];
    }
    if (key === "favorites_section") {
        return Array.isArray(favoriteItems) ? [...favoriteItems] : [];
    }
    if (!tmdbApiKey) return [];
    const configs = getCatalogSectionConfigs();
    const cfg = configs[key];
    if (!cfg || !cfg.url) return [];
    let rawList = [];
    if (cfg.collectionId) {
        const collection = await fetch(cfg.url)
            .then((r) => r.json())
            .catch(() => ({ parts: [] }));
        rawList = collection.parts || [];
    } else {
        const page1Url = cfg.url.includes("page=") ? cfg.url : `${cfg.url}&page=1`;
        const page2Url = cfg.url.includes("page=")
            ? cfg.url.replace(/page=\d+/, "page=2")
            : `${cfg.url}&page=2`;
        const [res1, res2] = await Promise.all([
            fetch(page1Url)
                .then((r) => r.json())
                .catch(() => ({ results: [] })),
            fetch(page2Url)
                .then((r) => r.json())
                .catch(() => ({ results: [] })),
        ]);
        rawList = [...(res1.results || []), ...(res2.results || [])];
    }
    if (key === "platform_crunchyroll" && rawList.length === 0) {
        const activeKey = encodeURIComponent(tmdbApiKey);
        const fbRes = await fetch(
            `https://api.themoviedb.org/3/discover/tv?api_key=${activeKey}&with_genres=16&sort_by=popularity.desc&page=1`,
        )
            .then((r) => r.json())
            .catch(() => ({ results: [] }));
        rawList = fbRes.results || [];
    }

    const seen = new Set();
    const minimumVoteCounts = {
        trending_movies: 100,
        trending_tv: 100,
        top_rated_movies: 2000,
        top_rated_tv: 1000,
        anime_series: 80,
        hidden_gems_high_rated: 80,
        completed_tv_series: 300,
    };
    const minimumVoteCount = Math.max(minimumVoteCounts[key] || 0, cfg.minVoteCount || 0);
    return rawList
        .filter((i) => {
            if (!i || !i.poster_path) return false;
            if (minimumVoteCount > Number(i.vote_count || 0)) return false;
            if (key === "hidden_gems_high_rated" && Number(i.vote_count || 0) > 2500) return false;
            const uid = `${i.media_type || cfg.defaultMediaType || "m"}_${i.id}`;
            if (seen.has(uid)) return false;
            seen.add(uid);
            return true;
        })
        .map((i) => {
            const resolvedType = cfg.defaultMediaType || (i.media_type === "tv" ? "tv" : "movie");
            return {
                id: i.id,
                mediaType: resolvedType,
                title: i.title || i.name,
                year: (i.release_date || i.first_air_date || "").slice(0, 4),
                poster: `https://image.tmdb.org/t/p/w500${i.poster_path}`,
                genre: cfg.sourceLabel || (resolvedType === "movie" ? "Movie • TMDB" : "TV Show • TMDB"),
                genreIds: Array.isArray(i.genre_ids) ? i.genre_ids : [],
                rating: i.vote_average ? i.vote_average.toFixed(1) : "",
                overview: i.overview || "",
            };
        });
}

async function fetchSuggestionSections(customHeading, orderOverride) {
    const grid = document.getElementById("postersGrid");
    const loading = document.getElementById("loadingState");
    const empty = document.getElementById("emptyState");
    const heading = document.getElementById("resultsHeading");
    const countBadge = document.getElementById("resultsCount");

    currentCatalogOrder = [...(orderOverride || SUGGESTION_SECTION_ORDER)];
    catalogFiltersEnabled = !orderOverride || orderOverride === SUGGESTION_SECTION_ORDER;
    currentCatalogFilter = "all";
    const hasFavs = Array.isArray(favoriteItems) && favoriteItems.length > 0;
    visibleCatalogSectionsCount = Math.min(
        catalogFiltersEnabled ? 7 : hasFavs ? 5 : 4,
        currentCatalogOrder.length,
    );
    const filters = document.getElementById("catalogFilters");
    if (filters) filters.classList.toggle("hidden", !catalogFiltersEnabled);
    syncCatalogFilterButtons();

    grid.className = "space-y-9";
    heading.textContent = customHeading || "Find Something to Watch";
    grid.innerHTML = "";
    empty.classList.add("hidden");
    loading.classList.remove("hidden");
    countBadge.textContent = catalogFiltersEnabled ? "Curated Picks" : `${currentCatalogOrder.length} lists`;

    const entries = await Promise.all(
        currentCatalogOrder.map(async (key) => {
            try {
                const list = await fetchSingleSuggestionSection(key);
                return [key, list];
            } catch (e) {
                return [key, []];
            }
        }),
    );

    catalogSectionsData = Object.fromEntries(entries);
    dedupeCatalogRecommendations(currentCatalogOrder);
    loading.classList.add("hidden");
    renderSuggestionSections();
}

function renderSuggestionSections() {
    const grid = document.getElementById("postersGrid");
    const loadMoreWrap = document.getElementById("loadMoreSectionsWrap");
    const configs = getCatalogSectionConfigs();
    const orderList = getCurrentCatalogOrder();
    const visibleKeys = orderList.slice(0, visibleCatalogSectionsCount);
    const flatPool = [];

    const htmlSections = visibleKeys
        .map((key) => {
            if (key === "trakt_calendar_section" && (!traktConfig?.clientId || !traktConfig?.accessToken)) {
                return "";
            }
            if (
                key === "favorites_section" &&
                (!Array.isArray(favoriteItems) || favoriteItems.length === 0)
            ) {
                return "";
            }
            const cfg = configs[key];
            const items =
                key === "trakt_calendar_section"
                    ? catalogSectionsData[key] || traktCalendarEntries || []
                    : key === "favorites_section"
                      ? favoriteItems || []
                      : catalogSectionsData[key] || [];
            if (!cfg || items.length === 0) return "";

            const preview = items.slice(0, 5);
            const cardsHtml = preview
                .map((item) => {
                    const idx = flatPool.length;
                    flatPool.push(item);
                    return buildPosterCardHTML(item, idx);
                })
                .join("");

            return `
        <section class="bg-slate-900/45 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                    <div class="w-1.5 h-6 rounded-full bg-gradient-to-b from-amber-400 to-indigo-500"></div>
                    <h3 class="text-base sm:text-lg font-extrabold text-white">${escapeHTML(cfg.title)}</h3>
                </div>
                <button type="button" onclick="openSeeAllModal('${key}')"
                        class="px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600 text-cyan-300 hover:text-white border border-slate-700/80 hover:border-indigo-500 text-xs font-extrabold flex items-center gap-1.5 transition active:scale-95">
                    <span>See More</span>
                    <span class="font-en opacity-80">(${items.length})</span>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                </button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
                ${cardsHtml}
            </div>
        </section>
    `;
        })
        .filter(Boolean);

    grid.innerHTML = htmlSections.join("");
    currentRenderedItems = flatPool;

    if (loadMoreWrap) {
        if (visibleCatalogSectionsCount < orderList.length) {
            loadMoreWrap.classList.remove("hidden");
        } else {
            loadMoreWrap.classList.add("hidden");
        }
    }
    lucide.createIcons();
}

function revealMoreCatalogSections() {
    const orderList = getCurrentCatalogOrder();
    if (visibleCatalogSectionsCount < orderList.length) {
        visibleCatalogSectionsCount = Math.min(orderList.length, visibleCatalogSectionsCount + 3);
        renderSuggestionSections();
    }
}
