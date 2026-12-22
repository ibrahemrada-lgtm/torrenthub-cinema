/* TorrentHub PRO: 07-auto-download-queue.js | Load in numbered order. */
function toggleNotificationsDropdown() {
    const dropdown = document.getElementById("notificationsDropdown");
    if (!dropdown) return;
    isNotificationsOpen = !isNotificationsOpen;
    if (isNotificationsOpen) {
        renderNotificationsList();
        dropdown.classList.remove("hidden");
        lucide.createIcons();
    } else {
        dropdown.classList.add("hidden");
    }
}

function closeNotificationsDropdown() {
    const dropdown = document.getElementById("notificationsDropdown");
    isNotificationsOpen = false;
    if (dropdown) dropdown.classList.add("hidden");
}

function markNotificationRead(notifKey) {
    const item = episodeNotifications.find((n) => n.key === notifKey);
    if (item) {
        item.read = true;
        const traktItem = traktEpisodeNotifications.find((n) => n.key === notifKey);
        if (traktItem) {
            traktItem.read = true;
            saveTraktEpisodeNotifications();
        }
        rebuildEpisodeNotificationsFromFavorites();
        renderNotificationsList();
    }
}

function markAllNotificationsRead() {
    episodeNotifications.forEach((n) => {
        n.read = true;
    });
    traktEpisodeNotifications.forEach((n) => {
        n.read = true;
    });
    saveTraktEpisodeNotifications();
    rebuildEpisodeNotificationsFromFavorites();
    renderNotificationsList();
    showToast("All notifications marked as read");
}

function renderNotificationsList() {
    const listEl = document.getElementById("notificationsList");
    if (!listEl) return;

    if (!episodeNotifications.length) {
        listEl.innerHTML = `
        <div class="p-6 text-center space-y-1.5">
            <p class="text-xs sm:text-sm font-bold text-slate-300">No new episodes right now</p>
            <p class="text-[11px] text-slate-500">You'll receive a separate notification here for each new episode of your favorite shows.</p>
        </div>
    `;
        return;
    }

    listEl.innerHTML = episodeNotifications
        .map((notif) => {
            const encodedId = encodeURIComponent(notif.id);
            const encodedKey = encodeURIComponent(notif.key);
            return `
        <div class="p-3.5 ${notif.read ? "bg-slate-900/50 opacity-80" : "bg-emerald-950/25"} hover:bg-slate-800/70 transition space-y-2.5">
            <div class="flex items-start gap-3">
                <img src="${notif.poster}" alt="${escapeHTML(notif.title)}" onerror="this.src='https://placehold.co/80x120/111827/6366f1?text=TV'" class="w-10 h-14 rounded-lg object-cover border border-white/10 shrink-0" />
                <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-en text-[11px] font-extrabold">
                            🆕 ${escapeHTML(notif.episodeCode)}
                        </span>
                        ${!notif.read ? '<span class="w-2 h-2 rounded-full bg-emerald-400"></span>' : '<span class="text-[10px] text-slate-500">Read</span>'}
                    </div>
                    <button type="button" onclick="openNotificationShow('${encodedId}', '${encodedKey}')" dir="ltr" class="mt-1 font-en text-xs sm:text-sm font-extrabold text-white hover:text-emerald-300 truncate block text-left w-full transition">
                        ${escapeHTML(notif.title)}
                    </button>
                    ${notif.episodeName ? `<p dir="ltr" class="text-[11px] text-slate-400 font-en truncate text-left">${escapeHTML(notif.episodeName)}</p>` : ""}
                    ${notif.airDate ? `<p class="text-[10px] text-slate-500 font-en mt-0.5 text-left" dir="ltr">Air: ${escapeHTML(notif.airDate)}</p>` : ""}
                </div>
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
                <button type="button" onclick="searchNotificationEpisode('${encodedId}', '${encodedKey}')" class="flex-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 text-[11px] font-extrabold flex items-center justify-center gap-1 transition active:scale-95">
                    <i data-lucide="search-check" class="w-3.5 h-3.5 stroke-[2.5]"></i>
                    <span>Search ${escapeHTML(notif.episodeCode)}</span>
                </button>
                <button type="button" onclick="confirmNotificationEpisodeSeen('${encodedId}', '${encodedKey}')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition active:scale-95">
                    ✓ Done
                </button>
            </div>
        </div>
    `;
        })
        .join("");
    lucide.createIcons();
}

function findFavoriteTvShowById(encodedId) {
    const targetId = decodeURIComponent(encodedId || "");
    return favoriteItems.find((f) => f.mediaType === "tv" && String(f.id) === targetId);
}

function findNotificationTvShowById(encodedId) {
    const targetId = decodeURIComponent(encodedId || "");
    const favorite = findFavoriteTvShowById(encodedId);
    if (favorite) return favorite;

    const calendarItem = traktCalendarEntries.find(
        (entry) =>
            entry.mediaType === "tv" && (String(entry.id) === targetId || String(entry.tmdbId) === targetId),
    );
    return calendarItem || null;
}

async function openNotificationShow(encodedId, encodedKey) {
    markNotificationRead(decodeURIComponent(encodedKey || ""));
    closeNotificationsDropdown();
    const show = findNotificationTvShowById(encodedId);
    if (!show) return;
    await openMovieModal(show);
}

async function searchNotificationEpisode(encodedId, encodedKey) {
    markNotificationRead(decodeURIComponent(encodedKey || ""));
    closeNotificationsDropdown();
    const show = findNotificationTvShowById(encodedId);
    if (!show) return;
    const notif = traktEpisodeNotifications.find((n) => n.id === decodeURIComponent(encodedId || ""));
    const episodeCode = notif?.episodeCode || show.latestEpisodeCode;
    const season = notif?.season || show.latestSeason || show.seasonNum;
    const episode = notif?.episode || show.latestEpisode || show.episodeNum;
    if (!episodeCode) return;
    await triggerAutoSearchForLatestEpisode(show, episodeCode, season, episode, true);
}

function confirmNotificationEpisodeSeen(encodedId, encodedKey = "") {
    const notifKey = decodeURIComponent(encodedKey || "");
    const show = findFavoriteTvShowById(encodedId);
    if (show) {
        const sNum = show.latestSeason || show.baselineSeason;
        const eNum = show.latestEpisode || show.baselineEpisode;
        if (sNum && eNum) {
            markSeriesBaselineAsLatest(show, sNum, eNum);
            if (notifKey) {
                traktEpisodeNotifications = traktEpisodeNotifications.filter((n) => n.key !== notifKey);
                saveTraktEpisodeNotifications();
            }
            updateModalWatchlistBanner();
            if (currentMediaType === "favorites") showFavoritesView();
            else if (!document.getElementById("searchInput")?.value.trim()) renderSuggestionSections();
            showToast(`✅ Confirmed episode "${show.title}" (${show.baselineCode})`);
            return;
        }
    }

    if (notifKey) {
        traktEpisodeNotifications = traktEpisodeNotifications.filter((n) => n.key !== notifKey);
        saveTraktEpisodeNotifications();
        showToast("Episode confirmed and notification dismissed");
    }
}

function formatEpisodeCode(seasonNum, episodeNum) {
    if (!seasonNum || !episodeNum) return "";
    return `S${String(seasonNum).padStart(2, "0")}E${String(episodeNum).padStart(2, "0")}`;
}

async function fetchLatestSeriesEpisodeInfo(tvId) {
    if (!tmdbApiKey || !tvId) return null;
    try {
        const res = await fetch(
            `https://api.themoviedb.org/3/tv/${tvId}?api_key=${encodeURIComponent(tmdbApiKey)}`,
        );
        if (!res.ok) return null;
        const data = await res.json();
        const lastEp = data.last_episode_to_air;
        if (lastEp && lastEp.season_number > 0 && lastEp.episode_number > 0) {
            return {
                season: Number(lastEp.season_number),
                episode: Number(lastEp.episode_number),
                code: formatEpisodeCode(lastEp.season_number, lastEp.episode_number),
                airDate: lastEp.air_date || "",
                name: lastEp.name || "",
            };
        }
    } catch (e) {}
    return null;
}

async function syncWatchlistEpisodes(notifyUser = false) {
    const tvFavorites = favoriteItems.filter((f) => f.mediaType === "tv" && f.id);
    if (tvFavorites.length === 0 || !tmdbApiKey) return;

    let updatedAny = false;
    let newlyDiscoveredCount = 0;

    await Promise.all(
        tvFavorites.map(async (fav) => {
            const latest = await fetchLatestSeriesEpisodeInfo(fav.id);
            if (!latest) return;

            if (!fav.baselineCode) {
                fav.baselineSeason = latest.season;
                fav.baselineEpisode = latest.episode;
                fav.baselineCode = latest.code;
                fav.latestEpisodeCode = latest.code;
                fav.hasNewEpisode = false;
                updatedAny = true;
                return;
            }

            const isNewer =
                latest.season > (fav.baselineSeason || 0) ||
                (latest.season === (fav.baselineSeason || 0) && latest.episode > (fav.baselineEpisode || 0));

            fav.latestAirDate = latest.airDate || "";
            fav.latestEpisodeName = latest.name || "";

            if (isNewer) {
                if (!fav.hasNewEpisode || fav.latestEpisodeCode !== latest.code) {
                    newlyDiscoveredCount++;
                }
                fav.hasNewEpisode = true;
                fav.latestSeason = latest.season;
                fav.latestEpisode = latest.episode;
                fav.latestEpisodeCode = latest.code;
                updatedAny = true;
            } else if (fav.hasNewEpisode) {
                fav.hasNewEpisode = false;
                fav.latestEpisodeCode = latest.code;
                updatedAny = true;
            }
        }),
    );

    if (updatedAny) {
        saveFavorites();
        if (currentMediaType === "favorites") {
            showFavoritesView();
        } else if (!document.getElementById("searchInput")?.value.trim()) {
            renderSuggestionSections();
        }
    }

    if (notifyUser && newlyDiscoveredCount > 0) {
        showToast(`🆕 New episodes are available for ${newlyDiscoveredCount} of your favorite shows!`);
    }
}

function markSeriesBaselineAsLatest(favItem, seasonNum, episodeNum) {
    if (!favItem || !seasonNum || !episodeNum) return;
    const code = formatEpisodeCode(seasonNum, episodeNum);
    favItem.baselineSeason = Number(seasonNum);
    favItem.baselineEpisode = Number(episodeNum);
    favItem.baselineCode = code;
    favItem.latestSeason = Number(seasonNum);
    favItem.latestEpisode = Number(episodeNum);
    favItem.latestEpisodeCode = code;
    favItem.hasNewEpisode = false;
    saveFavorites();
}

function markCurrentSeriesEpisodeSeen() {
    if (!currentSelectedItem || currentSelectedItem.mediaType !== "tv") return;
    const fav = favoriteItems.find(
        (f) => String(f.id) === String(currentSelectedItem.id) && f.mediaType === "tv",
    );
    if (!fav) return;

    const targetSeason = fav.latestSeason || fav.baselineSeason;
    const targetEp = fav.latestEpisode || fav.baselineEpisode;
    if (targetSeason && targetEp) {
        markSeriesBaselineAsLatest(fav, targetSeason, targetEp);
        updateModalWatchlistBanner();
        if (currentMediaType === "favorites") showFavoritesView();
        else if (!document.getElementById("searchInput")?.value.trim()) renderSuggestionSections();
        showToast(`✅ Updated the latest episode to ${fav.baselineCode}`);
    }
}

function updateModalWatchlistBanner() {
    const badgeEl = document.getElementById("modalWatchlistStatusBadge");
    const markBtn = document.getElementById("modalMarkSeenBtn");
    const autoSearchBtn = document.getElementById("modalAutoSearchLatestEpBtn");
    const autoSearchText = document.getElementById("modalAutoSearchLatestEpText");
    if (!badgeEl || !markBtn) return;

    if (!currentSelectedItem || currentSelectedItem.mediaType !== "tv") {
        badgeEl.classList.add("hidden");
        markBtn.classList.add("hidden");
        if (autoSearchBtn) autoSearchBtn.classList.add("hidden");
        return;
    }

    const fav = favoriteItems.find(
        (f) => String(f.id) === String(currentSelectedItem.id) && f.mediaType === "tv",
    );
    if (!fav || (!fav.baselineCode && !fav.latestEpisodeCode)) {
        badgeEl.classList.add("hidden");
        markBtn.classList.add("hidden");
        if (autoSearchBtn) autoSearchBtn.classList.add("hidden");
        return;
    }

    badgeEl.classList.remove("hidden");
    if (fav.hasNewEpisode && fav.latestEpisodeCode) {
        badgeEl.className =
            "px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold animate-pulse";
        badgeEl.textContent = `🆕 New episode available: ${fav.latestEpisodeCode}`;
        markBtn.classList.remove("hidden");
        if (autoSearchBtn && autoSearchText) {
            autoSearchText.textContent = `Auto-search for ${fav.latestEpisodeCode}`;
            autoSearchBtn.classList.remove("hidden");
        }
    } else {
        badgeEl.className =
            "px-2.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-bold";
        badgeEl.textContent = `✅ Latest episode released: ${fav.baselineCode}`;
        markBtn.classList.add("hidden");
        if (autoSearchBtn) autoSearchBtn.classList.add("hidden");
    }
}

async function triggerAutoSearchForLatestEpisode(
    item,
    episodeCode,
    seasonNum,
    epNum,
    openModalIfNeeded = false,
) {
    if (!item || !episodeCode) return;

    if (openModalIfNeeded) {
        await openMovieModal(item);
        await currentModalDataLoadPromise;
        if (currentSelectedItem !== item) return;
    }

    if (seasonNum) {
        const seasonSelect = document.getElementById("seasonSelect");
        if (seasonSelect && seasonSelect.querySelector(`option[value="${seasonNum}"]`)) {
            seasonSelect.value = String(seasonNum);
            await handleSeasonChange();
        }
    }
    if (epNum) {
        const episodeSelect = document.getElementById("episodeSelect");
        if (episodeSelect && episodeSelect.querySelector(`option[value="${epNum}"]`)) {
            episodeSelect.value = String(epNum);
        }
    }

    const qualityPart = activeQualityTags.length ? ` ${activeQualityTags.join(" ")}` : "";
    const queryInput = document.getElementById("modalCustomQuery");
    if (queryInput) {
        queryInput.value = `${item.title} ${episodeCode}${qualityPart}`.trim();
    }

    if (qbitConfig?.enabled) {
        showToast(`🔎 Auto-searching for ${item.title} ${episodeCode}...`);
        await sendSearchToQBittorrent();
    } else {
        showToast(`Search query prepared: ${item.title} ${episodeCode}`);
    }
}

async function autoSearchLatestWatchlistEpisode() {
    if (!currentSelectedItem || currentSelectedItem.mediaType !== "tv") return;
    const fav = favoriteItems.find(
        (f) => String(f.id) === String(currentSelectedItem.id) && f.mediaType === "tv",
    );
    const epCode = fav?.latestEpisodeCode || fav?.baselineCode;
    if (!epCode) return;
    await triggerAutoSearchForLatestEpisode(
        currentSelectedItem,
        epCode,
        fav?.latestSeason,
        fav?.latestEpisode,
        false,
    );
}

async function autoSearchLatestEpisodeByIndex(index, event) {
    if (event) event.stopPropagation();
    const item = currentRenderedItems[index];
    if (!item || item.mediaType !== "tv") return;
    const fav = favoriteItems.find((f) => String(f.id) === String(item.id) && f.mediaType === "tv");
    const epCode = fav?.latestEpisodeCode || fav?.baselineCode;
    if (!epCode) return;
    await triggerAutoSearchForLatestEpisode(item, epCode, fav?.latestSeason, fav?.latestEpisode, true);
}

function isItemFavorited(item) {
    if (!item) return false;
    return favoriteItems.some((f) => String(f.id) === String(item.id) && f.mediaType === item.mediaType);
}

async function toggleFavoriteItem(item) {
    const existsIdx = favoriteItems.findIndex(
        (f) => String(f.id) === String(item.id) && f.mediaType === item.mediaType,
    );
    if (existsIdx > -1) {
        favoriteItems.splice(existsIdx, 1);
        saveFavorites();
        updateModalWatchlistBanner();
        showToast(`Removed "${item.title}" from favorites`);
    } else {
        const newFav = {
            id: item.id,
            mediaType: item.mediaType,
            title: item.title,
            year: item.year || "",
            poster: item.poster,
            genre: item.genre || "",
            genreIds: Array.isArray(item.genreIds) ? item.genreIds : [],
            genres: Array.isArray(item.genres) ? item.genres : [],
            rating: item.rating || "",
            overview: item.overview || "",
            hasNewEpisode: false,
        };

        if (item.mediaType === "tv" && item.id) {
            const latest = await fetchLatestSeriesEpisodeInfo(item.id);
            if (latest) {
                newFav.baselineSeason = latest.season;
                newFav.baselineEpisode = latest.episode;
                newFav.baselineCode = latest.code;
                newFav.latestSeason = latest.season;
                newFav.latestEpisode = latest.episode;
                newFav.latestEpisodeCode = latest.code;
            }
        }

        favoriteItems.unshift(newFav);
        saveFavorites();
        updateModalWatchlistBanner();

        if (newFav.baselineCode) {
            showToast(`Added to favorites • ✅ Latest episode released: ${newFav.baselineCode}`);
        } else {
            showToast(`Added "${item.title}" to favorites ❤️`);
        }

        if (currentMediaType === "favorites") {
            showFavoritesView();
        } else if (!document.getElementById("searchInput")?.value.trim()) {
            renderSuggestionSections();
        } else {
            renderPosterCards(currentRenderedItems);
        }
    }
}

async function toggleFavoriteByIndex(index, event) {
    if (event) event.stopPropagation();
    const item = currentRenderedItems[index];
    if (!item) return;
    await toggleFavoriteItem(item);
    if (currentMediaType === "favorites") {
        showFavoritesView();
    } else if (!document.getElementById("searchInput")?.value.trim()) {
        renderSuggestionSections();
    } else {
        renderPosterCards(currentRenderedItems);
    }
}

async function toggleCurrentItemFavorite() {
    if (!currentSelectedItem) return;
    await toggleFavoriteItem(currentSelectedItem);
    updateModalFavoriteButton();
    updateModalWatchlistBanner();
    if (currentMediaType === "favorites") {
        showFavoritesView();
    } else if (!document.getElementById("searchInput")?.value.trim()) {
        renderSuggestionSections();
    }
}

function updateModalFavoriteButton() {
    const btn = document.getElementById("modalFavoriteBtn");
    const textEl = document.getElementById("modalFavoriteText");
    if (!btn || !textEl) return;
    const fav = isItemFavorited(currentSelectedItem);
    if (fav) {
        btn.className =
            "px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95";
        textEl.textContent = "In Favorites";
    } else {
        btn.className =
            "px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95";
        textEl.textContent = "Favorite";
    }
}

function showFavoritesView() {
    ["catalogSearchControls", "catalogTypeFilters", "torrentSitesSection"].forEach((id) => {
        document.getElementById(id)?.classList.remove("hidden");
    });
    setFeaturedCarouselVisibility(false);
    currentMediaType = "favorites";
    ["tmdb", "imdb", "rt", "favorites", "downloads", "trakt-calendar"].forEach((t) => {
        const btn = document.getElementById(`tab-${t}`);
        if (!btn) return;
        btn.className =
            t === "favorites"
                ? "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition bg-rose-600 text-white flex items-center gap-1.5"
                : "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition text-slate-400 hover:text-white flex items-center gap-1.5";
    });

    document.getElementById("loadingState").classList.add("hidden");
    document.getElementById("loadMoreSectionsWrap").classList.add("hidden");
    document.getElementById("resultsHeading").textContent = "Your saved favorites";
    document.getElementById("resultsCount").textContent = `${favoriteItems.length} saved items`;

    if (favoriteItems.length === 0) {
        document.getElementById("postersGrid").innerHTML = "";
        document.getElementById("emptyState").classList.remove("hidden");
        return;
    }

    document.getElementById("emptyState").classList.add("hidden");
    renderPosterCards(favoriteItems);
}
