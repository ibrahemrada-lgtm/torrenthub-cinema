/* TorrentHub PRO: 11-movie-and-episodes.js | Load in numbered order. */
function resetMovieTrailer() {
    const button = document.getElementById("modalTrailerBtn");
    const player = document.getElementById("modalTrailerPlayer");
    const frame = document.getElementById("modalTrailerFrame");
    if (frame) {
        frame.src = "about:blank";
        frame.title = "Movie trailer";
    }
    if (button) {
        delete button.dataset.videoKey;
        button.classList.add("hidden");
    }
    if (player) player.classList.add("hidden");
}

async function loadMovieTrailer(item) {
    resetMovieTrailer();
    const tmdbId = item.tmdbId || (!item.traktId ? item.id : null);
    if (!tmdbApiKey || !tmdbId || !["movie", "tv"].includes(item.mediaType)) return;

    try {
        const mediaType = item.mediaType === "tv" ? "tv" : "movie";
        const response = await fetch(
            `https://api.themoviedb.org/3/${mediaType}/${encodeURIComponent(tmdbId)}/videos?api_key=${encodeURIComponent(tmdbApiKey)}&language=en-US`,
        );
        if (!response.ok) throw new Error(`TMDB trailer lookup failed (HTTP ${response.status}).`);
        const data = await response.json();
        if (currentSelectedItem !== item) return;

        const videos = (Array.isArray(data.results) ? data.results : [])
            .filter(
                (video) =>
                    video.site === "YouTube" &&
                    typeof video.key === "string" &&
                    /^[A-Za-z0-9_-]{6,}$/.test(video.key),
            )
            .sort(
                (a, b) =>
                    Number(b.official === true) - Number(a.official === true) ||
                    Number(b.type === "Trailer") - Number(a.type === "Trailer"),
            );
        const trailer = videos.find((video) => video.type === "Trailer") || videos[0];
        if (!trailer) return;

        const button = document.getElementById("modalTrailerBtn");
        if (!button) return;
        button.dataset.videoKey = trailer.key;
        button.classList.remove("hidden");
        lucide.createIcons();
    } catch (error) {
        console.warn("Could not load a trailer for this title.", error);
    }
}

function playMovieTrailer() {
    const button = document.getElementById("modalTrailerBtn");
    const player = document.getElementById("modalTrailerPlayer");
    const frame = document.getElementById("modalTrailerFrame");
    const videoKey = button?.dataset.videoKey;
    if (!videoKey || !/^[A-Za-z0-9_-]{6,}$/.test(videoKey) || !player || !frame) return;

    frame.title = `${currentSelectedItem?.title || "Movie"} trailer`;
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoKey)}?autoplay=1&rel=0`;
    player.classList.remove("hidden");
    player.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeMovieTrailer() {
    const player = document.getElementById("modalTrailerPlayer");
    const frame = document.getElementById("modalTrailerFrame");
    if (frame) frame.src = "about:blank";
    if (player) player.classList.add("hidden");
}

async function loadMovieGenres(item) {
    const tmdbId = item.tmdbId || (!item.traktId ? item.id : null);
    if (!tmdbApiKey || !tmdbId) {
        renderModalGenres(item);
        return;
    }
    try {
        const response = await fetch(
            `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}?api_key=${encodeURIComponent(tmdbApiKey)}`,
        );
        if (!response.ok) throw new Error(`TMDB genre lookup failed (HTTP ${response.status}).`);
        const details = await response.json();
        if (currentSelectedItem !== item) return;
        if (Array.isArray(details.genres) && details.genres.length)
            saveTmdbGenresToItem(item, details.genres);
    } catch (error) {
        if (currentSelectedItem === item) renderModalGenres(item);
    }
}

async function loadTvSeasonsForShow(item) {
    const seasonSelect = document.getElementById("seasonSelect");
    const episodeSelect = document.getElementById("episodeSelect");
    const statusLabel = document.getElementById("tvEpisodesStatus");
    statusLabel.textContent = "Loading the latest season and episode...";
    if (currentSelectedItem !== item) return;

    if (tmdbApiKey && item.id) {
        try {
            const detailsRes = await fetch(
                `https://api.themoviedb.org/3/tv/${item.id}?api_key=${encodeURIComponent(tmdbApiKey)}`,
            );
            const detailsData = await detailsRes.json();
            if (currentSelectedItem !== item) return;
            if (Array.isArray(detailsData.genres) && detailsData.genres.length)
                saveTmdbGenresToItem(item, detailsData.genres);
            const validSeasons = (detailsData.seasons || []).filter((s) => s.season_number > 0);
            currentTvSeasonsCache = validSeasons;

            if (validSeasons.length > 0) {
                seasonSelect.innerHTML = validSeasons
                    .map(
                        (s) =>
                            `<option value="${s.season_number}">Season ${padNum(s.season_number)}${s.episode_count ? ` (${s.episode_count} eps)` : ""}</option>`,
                    )
                    .join("");
                seasonSelect.disabled = false;
                const lastAired = detailsData.last_episode_to_air;
                let targetSeasonNum = validSeasons[validSeasons.length - 1].season_number;
                let preferredEpNum = null;

                if (item.seasonNum && validSeasons.some((s) => s.season_number === Number(item.seasonNum))) {
                    targetSeasonNum = Number(item.seasonNum);
                    preferredEpNum = item.episodeNum ? Number(item.episodeNum) : null;
                } else if (
                    lastAired &&
                    lastAired.season_number > 0 &&
                    validSeasons.some((s) => s.season_number === lastAired.season_number)
                ) {
                    targetSeasonNum = lastAired.season_number;
                    preferredEpNum = lastAired.episode_number;
                }

                if (lastAired && lastAired.season_number > 0 && lastAired.episode_number > 0) {
                    const traktSeason = item.seasonNum ? Number(item.seasonNum) : 0;
                    const traktEp = item.episodeNum ? Number(item.episodeNum) : 0;
                    const tmdbIsNewer =
                        lastAired.season_number > traktSeason ||
                        (lastAired.season_number === traktSeason && lastAired.episode_number > traktEp);
                    if (
                        tmdbIsNewer &&
                        validSeasons.some((s) => s.season_number === lastAired.season_number)
                    ) {
                        targetSeasonNum = lastAired.season_number;
                        preferredEpNum = lastAired.episode_number;
                    }
                }

                seasonSelect.value = String(targetSeasonNum);
                const targetSeasonObj =
                    validSeasons.find((s) => s.season_number === targetSeasonNum) ||
                    validSeasons[validSeasons.length - 1];
                statusLabel.textContent = `${validSeasons.length} seasons • Latest: S${padNum(targetSeasonNum)}`;
                await loadEpisodesForSeason(
                    item.id,
                    targetSeasonNum,
                    targetSeasonObj.episode_count || 12,
                    preferredEpNum,
                    item,
                );
                if (currentSelectedItem !== item) return;

                const fav = favoriteItems.find(
                    (f) => String(f.id) === String(item.id) && f.mediaType === "tv",
                );
                if (fav && lastAired && lastAired.season_number > 0 && lastAired.episode_number > 0) {
                    const latestCode = formatEpisodeCode(lastAired.season_number, lastAired.episode_number);
                    if (!fav.baselineCode) {
                        markSeriesBaselineAsLatest(fav, lastAired.season_number, lastAired.episode_number);
                    } else {
                        const isNewer =
                            lastAired.season_number > (fav.baselineSeason || 0) ||
                            (lastAired.season_number === (fav.baselineSeason || 0) &&
                                lastAired.episode_number > (fav.baselineEpisode || 0));
                        fav.hasNewEpisode = isNewer;
                        fav.latestSeason = Number(lastAired.season_number);
                        fav.latestEpisode = Number(lastAired.episode_number);
                        fav.latestEpisodeCode = latestCode;
                        saveFavorites();
                    }
                    updateModalWatchlistBanner();
                }
                return;
            }
        } catch (e) {}
    }

    if (currentSelectedItem !== item) return;
    seasonSelect.innerHTML = Array.from(
        { length: 6 },
        (_, i) => `<option value="${i + 1}">Season ${padNum(i + 1)}</option>`,
    ).join("");
    seasonSelect.disabled = false;
    populateEpisodeOptions(12, []);
    episodeSelect.disabled = false;
    updateFormattedSearchQuery();
}

async function handleSeasonChange() {
    const item = currentSelectedItem;
    if (!item) return;
    const seasonNum = parseInt(document.getElementById("seasonSelect").value, 10) || 1;
    const cachedSeason = currentTvSeasonsCache.find((s) => s.season_number === seasonNum);
    const fallbackEpCount = cachedSeason?.episode_count || 12;
    renderCurrentTraktWatchedButton("busy");
    if (tmdbApiKey && item.id) {
        await loadEpisodesForSeason(item.id, seasonNum, fallbackEpCount, null, item);
        if (currentSelectedItem !== item) return;
        await refreshCurrentTraktWatchedState();
        return;
    }
    populateEpisodeOptions(fallbackEpCount, []);
    document.getElementById("episodeSelect").disabled = false;
    updateFormattedSearchQuery();
    await refreshCurrentTraktWatchedState();
}

async function loadEpisodesForSeason(
    showId,
    seasonNumber,
    fallbackCount,
    preferredEpNum = null,
    expectedItem = currentSelectedItem,
) {
    const requestId = ++tvEpisodeLoadRequestId;
    const episodeSelect = document.getElementById("episodeSelect");
    episodeSelect.disabled = true;
    try {
        const res = await fetch(
            `https://api.themoviedb.org/3/tv/${showId}/season/${seasonNumber}?api_key=${encodeURIComponent(tmdbApiKey)}`,
        );
        const data = await res.json();
        if (currentSelectedItem !== expectedItem || requestId !== tvEpisodeLoadRequestId) return;
        const episodes = data.episodes || [];
        currentSeasonEpisodesCache = episodes;
        const maxEpFromList = episodes.length
            ? Math.max(...episodes.map((e) => Number(e.episode_number) || 0))
            : 0;
        const totalEps =
            Math.max(
                episodes.length || 0,
                fallbackCount || 0,
                maxEpFromList || 0,
                Number(preferredEpNum) || 0,
            ) || 12;
        populateEpisodeOptions(totalEps, episodes);
        episodeSelect.disabled = false;

        let defaultEp = preferredEpNum;
        if (!defaultEp && episodes.length > 0) {
            const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
            const airedEps = episodes.filter((e) => e.air_date && e.air_date <= tomorrowStr);
            defaultEp =
                airedEps.length > 0
                    ? airedEps[airedEps.length - 1].episode_number
                    : episodes[episodes.length - 1].episode_number;
        } else if (!defaultEp && totalEps > 0) {
            defaultEp = totalEps;
        }

        if (defaultEp && episodeSelect.querySelector(`option[value="${defaultEp}"]`)) {
            episodeSelect.value = String(defaultEp);
            handleEpisodeChange(false);
        } else {
            updateFormattedSearchQuery();
        }
    } catch (e) {
        if (currentSelectedItem !== expectedItem || requestId !== tvEpisodeLoadRequestId) return;
        const safeTotal = Math.max(fallbackCount || 12, Number(preferredEpNum) || 0);
        populateEpisodeOptions(safeTotal, []);
        episodeSelect.disabled = false;
        if (preferredEpNum && episodeSelect.querySelector(`option[value="${preferredEpNum}"]`)) {
            episodeSelect.value = String(preferredEpNum);
            handleEpisodeChange(false);
        } else {
            updateFormattedSearchQuery();
        }
    }
}

function populateEpisodeOptions(count, episodesList) {
    const episodeSelect = document.getElementById("episodeSelect");
    let html = `<option value="all">Complete Season</option>`;
    for (let ep = 1; ep <= count; ep++) {
        const foundEp = episodesList.find((item) => item.episode_number === ep);
        const epTitle = foundEp?.name ? ` - ${foundEp.name}` : "";
        html += `<option value="${ep}">Episode ${padNum(ep)}${escapeHTML(epTitle)}</option>`;
    }
    episodeSelect.innerHTML = html;
}

function handleEpisodeChange(refreshWatchState = true) {
    const epVal = document.getElementById("episodeSelect").value;
    const previewEl = document.getElementById("selectedEpisodeTitlePreview");
    if (epVal !== "all") {
        const epNum = parseInt(epVal, 10);
        const foundEp = currentSeasonEpisodesCache.find((e) => e.episode_number === epNum);
        if (foundEp?.name) {
            previewEl.textContent = `Episode ${padNum(epNum)}: ${foundEp.name}`;
            previewEl.classList.remove("hidden");
        } else {
            previewEl.classList.add("hidden");
        }
    } else {
        previewEl.classList.add("hidden");
    }
    updateFormattedSearchQuery();
    if (refreshWatchState) refreshCurrentTraktWatchedState();
}

function updateFormattedSearchQuery() {
    if (!currentSelectedItem || currentSelectedItem.mediaType !== "tv") return;
    const seasonNum = parseInt(document.getElementById("seasonSelect").value, 10) || 1;
    const epVal = document.getElementById("episodeSelect").value;
    const sCode = `S${padNum(seasonNum)}`;
    const tagPart = epVal === "all" ? sCode : `${sCode}E${padNum(parseInt(epVal, 10))}`;
    const qualityPart = activeQualityTags.length ? ` ${activeQualityTags.join(" ")}` : "";
    document.getElementById("modalCustomQuery").value =
        `${currentSelectedItem.title} ${tagPart}${qualityPart}`.trim();
}

function syncQualityChipsVisual() {
    document.querySelectorAll(".quality-chip").forEach((btn) => {
        const tag = btn.textContent.replace(" 4K", "").trim();
        const isActive = activeQualityTags.includes(tag);
        btn.className = isActive
            ? "quality-chip px-2.5 py-1 rounded-lg bg-indigo-600 text-xs font-en font-bold text-white ring-1 ring-cyan-400/50 transition active:scale-95"
            : "quality-chip px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-indigo-600 text-xs font-en font-semibold text-slate-300 hover:text-white transition active:scale-95";
    });
}

function toggleQualityTag(tag) {
    const input = document.getElementById("modalCustomQuery");
    const idx = activeQualityTags.indexOf(tag);
    if (idx > -1) activeQualityTags.splice(idx, 1);
    else activeQualityTags.push(tag);
    syncQualityChipsVisual();

    let val = input.value.trim();
    const regex = new RegExp(`\\b${tag.replace("-", "\\-")}\\b`, "i");
    val = regex.test(val) ? val.replace(regex, "").replace(/\s+/g, " ").trim() : `${val} ${tag}`.trim();
    input.value = val;
}

function closeMovieModal() {
    stopAndHideQbitResults();
    resetMovieTrailer();
    const modal = document.getElementById("movieModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function buildSearchUrl(siteUrlTemplate, queryText) {
    const encoded = encodeURIComponent(queryText.trim());
    return siteUrlTemplate.includes("{query}")
        ? siteUrlTemplate.replace(/\{query\}/g, encoded)
        : siteUrlTemplate + encoded;
}

function renderModalSiteButtons() {
    const container = document.getElementById("modalSitesGrid");
    const activeSites = torrentSites.filter((s) => s.active);
    container.innerHTML = activeSites
        .map(
            (site) => `
    <button type="button" onclick="launchSingleSiteSearch('${site.id}')" title="${escapeHTML(site.tag || site.name)}"
            aria-label="Search ${escapeHTML(site.name)}"
            class="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r ${getColorClasses(site.color)} border px-3 transition hover:-translate-y-0.5 active:scale-95">
        <span class="font-en text-xs font-bold text-white">${escapeHTML(site.name)}</span>
        <i data-lucide="external-link" class="h-3.5 w-3.5 shrink-0 text-white/80"></i>
    </button>
`,
        )
        .join("");
    lucide.createIcons();
}

function launchSingleSiteSearch(siteId) {
    const site = torrentSites.find((s) => s.id === siteId);
    const query = document.getElementById("modalCustomQuery").value.trim();
    if (site && query) window.open(buildSearchUrl(site.url, query), "_blank", "noopener,noreferrer");
}

function openAllActiveSites() {
    const query = document.getElementById("modalCustomQuery").value.trim();
    const activeSites = torrentSites.filter((s) => s.active);
    if (!query || activeSites.length === 0) return;
    activeSites.forEach((site) =>
        window.open(buildSearchUrl(site.url, query), "_blank", "noopener,noreferrer"),
    );
    showToast(`Search sent to ${activeSites.length} sites`);
}

function copyFinalQuery() {
    const input = document.getElementById("modalCustomQuery");
    input.select();
    document.execCommand("copy");
    showToast("Search query copied to clipboard");
}
