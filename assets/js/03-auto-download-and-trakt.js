/* TorrentHub PRO: 03-auto-download-and-trakt.js | Load in numbered order. */
function loadTraktConfig() {
    try {
        const raw = localStorage.getItem("torrenthub_trakt_v1");
        if (raw) {
            return {
                clientId: "",
                accessToken: "",
                days: 14,
                startDate: "",
                endDate: "",
                ...JSON.parse(raw),
            };
        }
    } catch (e) {}
    return { clientId: "", accessToken: "", days: 14, startDate: "", endDate: "" };
}

function defaultAutoDownloadProfile() {
    return {
        resolution: "1080p",
        minSizeGb: 0,
        audioKeywords: "",
        subtitleKeywords: "",
        preferredSites: "",
    };
}

function normalizeAutoDownloadConfig(raw = {}) {
    const profile = (value) => {
        const normalized = {
            ...defaultAutoDownloadProfile(),
            ...(value && typeof value === "object" ? value : {}),
        };
        if (!["2160p", "1080p", "720p", "any"].includes(normalized.resolution))
            normalized.resolution = "1080p";
        ["audioKeywords", "subtitleKeywords", "preferredSites"].forEach((key) => {
            if (typeof normalized[key] !== "string") normalized[key] = "";
        });
        const minSizeGb = Number(normalized.minSizeGb);
        normalized.minSizeGb = Number.isFinite(minSizeGb) && minSizeGb >= 0 ? minSizeGb : 0;
        return normalized;
    };
    const mode = ["off", "confirm", "automatic"].includes(raw.mode) ? raw.mode : "off";
    return {
        mode,
        profiles: {
            series: profile(raw.profiles?.series),
            anime: profile(raw.profiles?.anime),
        },
    };
}

function loadAutoDownloadConfig() {
    try {
        const raw = localStorage.getItem(AUTO_DOWNLOAD_SETTINGS_KEY);
        return normalizeAutoDownloadConfig(raw ? JSON.parse(raw) : {});
    } catch (error) {
        return normalizeAutoDownloadConfig();
    }
}

function loadAutoDownloadHistory() {
    try {
        const raw = localStorage.getItem(AUTO_DOWNLOAD_HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
        return {};
    }
}

function saveAutoDownloadHistory() {
    const recent = Object.entries(autoDownloadHistory)
        .sort((a, b) => Number(b[1]?.updatedAt || 0) - Number(a[1]?.updatedAt || 0))
        .slice(0, 200);
    autoDownloadHistory = Object.fromEntries(recent);
    localStorage.setItem(AUTO_DOWNLOAD_HISTORY_KEY, JSON.stringify(autoDownloadHistory));
}

function openAutoDownloadSettings() {
    autoDownloadConfig = normalizeAutoDownloadConfig(autoDownloadConfig);
    document.getElementById("autoDownloadModeInput").value = autoDownloadConfig.mode;
    ["series", "anime"].forEach((kind) => {
        const profile = autoDownloadConfig.profiles[kind];
        document.getElementById(`${kind}DownloadResolution`).value = profile.resolution;
        document.getElementById(`${kind}DownloadMinSize`).value = String(profile.minSizeGb || 0);
        document.getElementById(`${kind}DownloadAudio`).value = profile.audioKeywords;
        document.getElementById(`${kind}DownloadSubs`).value = profile.subtitleKeywords;
        document.getElementById(`${kind}DownloadSites`).value = profile.preferredSites;
    });
    const modal = document.getElementById("autoDownloadSettingsModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function closeAutoDownloadSettings() {
    const modal = document.getElementById("autoDownloadSettingsModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function saveAutoDownloadSettings() {
    const profiles = {};
    ["series", "anime"].forEach((kind) => {
        profiles[kind] = {
            resolution: document.getElementById(`${kind}DownloadResolution`).value,
            minSizeGb: Number(document.getElementById(`${kind}DownloadMinSize`).value) || 0,
            audioKeywords: document.getElementById(`${kind}DownloadAudio`).value.trim(),
            subtitleKeywords: document.getElementById(`${kind}DownloadSubs`).value.trim(),
            preferredSites: document.getElementById(`${kind}DownloadSites`).value.trim(),
        };
    });
    autoDownloadConfig = normalizeAutoDownloadConfig({
        mode: document.getElementById("autoDownloadModeInput").value,
        profiles,
    });
    localStorage.setItem(AUTO_DOWNLOAD_SETTINGS_KEY, JSON.stringify(autoDownloadConfig));
    scheduleSyncToLocalFile();
    closeAutoDownloadSettings();
    startTraktEpisodeNotificationPolling();
    if (autoDownloadConfig.mode === "off") {
        showToast("Settings saved; automatic downloads disabled");
    } else if (!qbitConfig.enabled) {
        showToast("Rules saved. Enable qBittorrent to download.");
    } else if (!traktConfig?.clientId || !traktConfig?.accessToken) {
        showToast("Rules saved. Connect Trakt to detect new episodes.");
    } else {
        showToast("Search and auto-download rules saved");
    }
}

function updateTraktIndicator() {
    const dot = document.getElementById("traktStatusDot");
    if (!dot) return;
    const isConfigured = !!(traktConfig?.clientId && traktConfig?.accessToken);
    dot.className = isConfigured
        ? "w-2 h-2 rounded-full bg-purple-400 shadow-sm shadow-purple-400"
        : "w-2 h-2 rounded-full bg-slate-500";
    if (!isConfigured) {
        currentTraktWatchedState = null;
        currentTraktWatchedKey = "";
    }
    renderCurrentTraktWatchedButton(currentTraktWatchedState);
    if (typeof startTraktEpisodeNotificationPolling === "function") {
        startTraktEpisodeNotificationPolling();
    }
}

function updateTraktCalendarCountBadge(count) {
    const badge = document.getElementById("tabTraktCalendarCount");
    if (badge) badge.textContent = `(${count || 0})`;
}

function traktEpisodeKey(item) {
    return `${item.traktId || ""}_${item.seasonNum || ""}_${item.episodeNum || ""}`;
}

function formatTraktCalendarTime(value) {
    const date = new Date(value);
    return value && Number.isFinite(date.getTime())
        ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date)
        : "";
}

function getTraktApiHeaders() {
    return {
        "Content-Type": "application/json",
        "trakt-api-version": "2",
        "trakt-api-key": traktConfig.clientId,
        Authorization: `Bearer ${traktConfig.accessToken}`,
    };
}

async function fetchTraktWatchedEpisodeKeys(entries) {
    const episodes = new Map();
    entries
        .filter((item) => item.mediaType === "tv" && item.traktId && item.traktEpisodeId)
        .forEach((item) => episodes.set(String(item.traktEpisodeId), traktEpisodeKey(item)));

    const headers = getTraktApiHeaders();
    const watchedKeys = new Set();
    const episodeIds = [...episodes.keys()];

    for (let offset = 0; offset < episodeIds.length; offset += 10) {
        const batch = episodeIds.slice(offset, offset + 10);
        const results = await Promise.all(
            batch.map(async (episodeId) => {
                const response = await fetch(
                    `https://api.trakt.tv/sync/history/episodes/${encodeURIComponent(episodeId)}`,
                    { headers },
                );
                if (!response.ok) {
                    throw new Error(
                        response.status === 401 || response.status === 403
                            ? "Trakt history-read permission is unavailable. Reconnect your account."
                            : "Could not sync watch history with Trakt.",
                    );
                }
                const history = await response.json();
                return {
                    key: episodes.get(episodeId),
                    watched: Array.isArray(history) && history.length > 0,
                };
            }),
        );
        results.filter((result) => result.watched).forEach((result) => watchedKeys.add(result.key));
    }

    return watchedKeys;
}

function getCurrentTraktWatchTarget() {
    const item = currentSelectedItem;
    if (!item) return null;

    if (item.mediaType === "movie") {
        const id = item.traktId || item.tmdbId || item.id;
        const idType = item.traktId ? "trakt" : "tmdb";
        if (!id) return null;
        return {
            mediaType: "movie",
            key: `movie_${idType}_${id}`,
            historyId: id,
            payload: { movies: [{ ids: { [idType]: id } }] },
        };
    }

    if (item.mediaType !== "tv") return null;
    const seasonNum = Number(document.getElementById("seasonSelect")?.value || item.seasonNum);
    const episodeNum = Number(document.getElementById("episodeSelect")?.value || item.episodeNum);
    if (!seasonNum || !episodeNum) return null;

    const selectedEpisode = currentSeasonEpisodesCache.find((ep) => Number(ep.episode_number) === episodeNum);
    const traktEpisodeId =
        item.seasonNum === seasonNum && item.episodeNum === episodeNum && item.traktEpisodeId
            ? item.traktEpisodeId
            : null;
    const showId = item.traktId || item.tmdbId || item.id;
    const showIdType = item.traktId ? "trakt" : "tmdb";
    if (!showId) return null;
    const airDate = selectedEpisode?.air_date || item.airDate || "";
    const airDateTime = airDate ? new Date(airDate).getTime() : NaN;

    return {
        mediaType: "tv",
        key: `episode_${showIdType}_${showId}_${seasonNum}_${episodeNum}`,
        historyId: traktEpisodeId,
        traktEpisodeId,
        showId,
        showIdType,
        seasonNum,
        episodeNum,
        isAired: !Number.isFinite(airDateTime) || airDateTime <= Date.now(),
        payload: {
            shows: [
                {
                    ids: { [showIdType]: showId },
                    seasons: [{ number: seasonNum, episodes: [{ number: episodeNum }] }],
                },
            ],
        },
        episodeCode: formatEpisodeCode(seasonNum, episodeNum),
    };
}

async function resolveTraktShowId(target, headers = getTraktApiHeaders()) {
    if (target.showIdType === "trakt") return String(target.showId);
    const cacheKey = String(target.showId);
    if (traktShowIdCache.has(cacheKey)) return traktShowIdCache.get(cacheKey);

    const response = await fetch(
        `https://api.trakt.tv/search/tmdb/${encodeURIComponent(target.showId)}?type=show`,
        { headers },
    );
    if (!response.ok) {
        throw new Error(
            response.status === 401 || response.status === 403
                ? "Trakt show-search permission is unavailable. Reconnect your account."
                : `Could not convert the show ID to Trakt (HTTP ${response.status}).`,
        );
    }
    const results = await response.json();
    const traktShowId = Array.isArray(results)
        ? results.find((result) => result.type === "show" && result.show?.ids?.trakt)?.show.ids.trakt
        : null;
    if (!traktShowId) {
        throw new Error("Trakt could not find a show matching the TMDB ID.");
    }

    const resolvedId = String(traktShowId);
    traktShowIdCache.set(cacheKey, resolvedId);
    return resolvedId;
}

async function resolveTraktEpisodeId(target, headers = getTraktApiHeaders()) {
    if (target.mediaType !== "tv") return target.historyId;
    if (target.traktEpisodeId) return String(target.traktEpisodeId);

    const traktShowId = await resolveTraktShowId(target, headers);
    const response = await fetch(
        `https://api.trakt.tv/shows/${encodeURIComponent(traktShowId)}/seasons/${target.seasonNum}/episodes/${target.episodeNum}`,
        { headers },
    );
    if (!response.ok) {
        throw new Error(
            response.status === 401 || response.status === 403
                ? "Trakt history-read permission is unavailable. Reconnect your account."
                : `Could not find the episode ID on Trakt (HTTP ${response.status}).`,
        );
    }
    const episode = await response.json();
    if (!episode?.ids?.trakt) {
        throw new Error("Trakt did not return a valid ID for the selected episode.");
    }
    return String(episode.ids.trakt);
}

function buildTraktEpisodePayload(traktShowId, episodes) {
    const episodesBySeason = new Map();
    episodes.forEach((episode) => {
        if (!episodesBySeason.has(episode.seasonNum)) episodesBySeason.set(episode.seasonNum, []);
        episodesBySeason.get(episode.seasonNum).push({ number: episode.episodeNum });
    });
    return {
        shows: [
            {
                ids: { trakt: Number(traktShowId) || traktShowId },
                seasons: [...episodesBySeason.entries()].map(([number, seasonEpisodes]) => ({
                    number,
                    episodes: seasonEpisodes,
                })),
            },
        ],
    };
}

async function getTraktEpisodesThroughTarget(target, scope = "through_selected") {
    const headers = getTraktApiHeaders();
    const traktShowId = await resolveTraktShowId(target, headers);
    let episodes;

    if (scope === "episode") {
        const targetEpisodeId = await resolveTraktEpisodeId(
            {
                ...target,
                showId: traktShowId,
                showIdType: "trakt",
            },
            headers,
        );
        episodes = [
            {
                seasonNum: target.seasonNum,
                episodeNum: target.episodeNum,
                traktEpisodeId: targetEpisodeId,
            },
        ];
    } else {
        const seasonsResponse = await fetch(
            `https://api.trakt.tv/shows/${encodeURIComponent(traktShowId)}/seasons?extended=full`,
            { headers },
        );
        if (!seasonsResponse.ok) {
            throw new Error(
                seasonsResponse.status === 401 || seasonsResponse.status === 403
                    ? "Trakt season-read permission is unavailable. Reconnect your account."
                    : `Could not load the show seasons from Trakt (HTTP ${seasonsResponse.status}).`,
            );
        }

        const seasons = await seasonsResponse.json();
        const seasonNumbers = (Array.isArray(seasons) ? seasons : [])
            .map((season) => Number(season.number))
            .filter((number) => number > 0 && (scope === "all_aired" || number <= target.seasonNum))
            .sort((a, b) => a - b);
        if (!seasonNumbers.includes(target.seasonNum)) {
            throw new Error("Could not load all seasons from Trakt; watch history was not updated.");
        }

        const seasonResults = await Promise.all(
            seasonNumbers.map(async (seasonNum) => {
                const response = await fetch(
                    `https://api.trakt.tv/shows/${encodeURIComponent(traktShowId)}/seasons/${seasonNum}/episodes?extended=full`,
                    { headers },
                );
                if (!response.ok) {
                    throw new Error(
                        response.status === 401 || response.status === 403
                            ? "Trakt episode-read permission is unavailable. Reconnect your account."
                            : `Could not load season ${seasonNum} episodes from Trakt (HTTP ${response.status}).`,
                    );
                }
                return { seasonNum, episodes: await response.json() };
            }),
        );

        episodes = seasonResults
            .flatMap(({ seasonNum, episodes: seasonEpisodes }) =>
                (Array.isArray(seasonEpisodes) ? seasonEpisodes : [])
                    .filter((episode) => {
                        const episodeNum = Number(episode.number);
                        if (!episode.ids?.trakt || episodeNum <= 0) return false;
                        if (
                            scope !== "all_aired" &&
                            seasonNum === target.seasonNum &&
                            episodeNum > target.episodeNum
                        )
                            return false;
                        const airedAt = episode.first_aired ? new Date(episode.first_aired).getTime() : NaN;
                        if (scope === "all_aired") {
                            const isTargetEpisode =
                                seasonNum === target.seasonNum && episodeNum === target.episodeNum;
                            return Number.isFinite(airedAt)
                                ? airedAt <= Date.now()
                                : isTargetEpisode && target.isAired !== false;
                        }
                        return !Number.isFinite(airedAt) || airedAt <= Date.now();
                    })
                    .map((episode) => ({
                        seasonNum,
                        episodeNum: Number(episode.number),
                        traktEpisodeId: String(episode.ids.trakt),
                    })),
            )
            .sort((a, b) => a.seasonNum - b.seasonNum || a.episodeNum - b.episodeNum);

        const targetEpisodeIsInScope = episodes.some(
            (episode) => episode.seasonNum === target.seasonNum && episode.episodeNum === target.episodeNum,
        );
        if (scope === "all_aired" && !targetEpisodeIsInScope) {
            throw new Error("The selected episode is not among the episodes shown on Trakt.");
        }

        const targetEpisodeId = await resolveTraktEpisodeId(
            {
                ...target,
                showId: traktShowId,
                showIdType: "trakt",
            },
            headers,
        );
        if (
            scope !== "all_aired" &&
            !episodes.some((episode) => episode.traktEpisodeId === targetEpisodeId)
        ) {
            episodes.push({
                seasonNum: target.seasonNum,
                episodeNum: target.episodeNum,
                traktEpisodeId: targetEpisodeId,
            });
            episodes.sort((a, b) => a.seasonNum - b.seasonNum || a.episodeNum - b.episodeNum);
        }
    }

    const watchedEpisodeIds = new Set();
    for (let offset = 0; offset < episodes.length; offset += 10) {
        const batch = episodes.slice(offset, offset + 10);
        const results = await Promise.all(
            batch.map(async (episode) => {
                const response = await fetch(
                    `https://api.trakt.tv/sync/history/episodes/${encodeURIComponent(episode.traktEpisodeId)}`,
                    { headers },
                );
                if (!response.ok) {
                    throw new Error(
                        response.status === 401 || response.status === 403
                            ? "Trakt history-read permission is unavailable. Reconnect your account."
                            : `Could not verify the episode history on Trakt (HTTP ${response.status}).`,
                    );
                }
                const history = await response.json();
                return {
                    id: episode.traktEpisodeId,
                    watched: Array.isArray(history) && history.length > 0,
                };
            }),
        );
        results.filter((result) => result.watched).forEach((result) => watchedEpisodeIds.add(result.id));
    }

    const watchedEpisodes = episodes.filter((episode) => watchedEpisodeIds.has(episode.traktEpisodeId));
    const unwatchedEpisodes = episodes.filter((episode) => !watchedEpisodeIds.has(episode.traktEpisodeId));
    return {
        traktShowId,
        episodes,
        watchedEpisodes,
        unwatchedEpisodes,
        payload: buildTraktEpisodePayload(traktShowId, unwatchedEpisodes),
        removePayload: buildTraktEpisodePayload(traktShowId, watchedEpisodes),
    };
}

function renderCurrentTraktWatchedButton(state, message = "") {
    const button = document.getElementById("modalTraktWatchedBtn");
    const text = document.getElementById("modalTraktWatchedText");
    if (!button || !text) return;
    const target = getCurrentTraktWatchTarget();
    const canUseTrakt = !!(traktConfig?.clientId && traktConfig?.accessToken);
    const isBusy = state === "busy";
    const isUnavailable = !canUseTrakt || !target;
    const isNotAired = target?.isAired === false;
    button.disabled = isBusy || isUnavailable || isNotAired;
    button.className = `px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-60 disabled:cursor-not-allowed ${
        state === true
            ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
            : "bg-slate-800/90 border-slate-700 text-slate-300 hover:border-purple-400/50 hover:text-purple-200"
    }`;
    button.title =
        message ||
        (isUnavailable
            ? !canUseTrakt
                ? "Connect your Trakt account first"
                : "Select an available episode to update its watch status"
            : isNotAired
              ? "An episode cannot be marked watched before it airs"
              : state === true
                ? "Mark Unwatched on Trakt"
                : "Mark as Watched on Trakt");
    text.textContent = isBusy
        ? "Checking..."
        : !canUseTrakt
          ? "Connect Trakt"
          : !target
            ? "Select an episode"
            : isNotAired
              ? "Not Yet Aired"
              : state === true
                ? "Watched"
                : state === null
                  ? message
                      ? "Could not verify"
                      : "Check"
                  : "Not Watched";
    const icon = button.querySelector("[data-lucide]");
    if (icon)
        icon.setAttribute("data-lucide", isBusy ? "refresh-cw" : state === true ? "circle-check" : "circle");
    if (icon && isBusy) icon.classList.add("animate-spin");
    else if (icon) icon.classList.remove("animate-spin");
    lucide.createIcons();
}

function openTraktEpisodeScopeModal(target, wasWatched) {
    pendingTraktEpisodeScopeAction = { key: target.key, wasWatched };
    document.getElementById("traktEpisodeScopeTitle").textContent = wasWatched
        ? "Mark Unwatched"
        : "Mark Watched on Trakt";
    document.getElementById("traktEpisodeScopeEpisode").textContent = target.episodeCode || "";
    document.getElementById("traktEpisodeScopeDescription").textContent = wasWatched
        ? "Choose what to mark unwatched: this episode only, or all aired episodes in the series."
        : "Choose what to mark watched: this episode only, or all aired episodes in the series.";
    const modal = document.getElementById("traktEpisodeScopeModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function closeTraktEpisodeScopeModal() {
    const modal = document.getElementById("traktEpisodeScopeModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    pendingTraktEpisodeScopeAction = null;
}

async function chooseTraktEpisodeScope(scope) {
    const action = pendingTraktEpisodeScopeAction;
    closeTraktEpisodeScopeModal();
    if (!action || !["episode", "all_aired"].includes(scope)) return;
    if (getCurrentTraktWatchTarget()?.key !== action.key) {
        showToast("The selected episode changed; refresh its watch status");
        await refreshCurrentTraktWatchedState();
        return;
    }
    await toggleCurrentTraktWatched(scope, action.wasWatched);
}

async function refreshCurrentTraktWatchedState() {
    const target = getCurrentTraktWatchTarget();
    currentTraktWatchedState = null;
    currentTraktWatchedKey = target?.key || "";
    if (!target || !traktConfig?.clientId || !traktConfig?.accessToken) {
        renderCurrentTraktWatchedButton(null);
        return;
    }

    renderCurrentTraktWatchedButton("busy");
    try {
        const headers = getTraktApiHeaders();
        const historyId = await resolveTraktEpisodeId(target, headers);
        const response = await fetch(
            `https://api.trakt.tv/sync/history/${target.mediaType === "movie" ? "movies" : "episodes"}/${encodeURIComponent(historyId)}`,
            { headers },
        );
        if (!response.ok) {
            throw new Error(
                response.status === 401 || response.status === 403
                    ? "Trakt authorization is unavailable. Reconnect your account."
                    : `Could not verify watch status (HTTP ${response.status}).`,
            );
        }
        const history = await response.json();
        if (getCurrentTraktWatchTarget()?.key !== target.key) return;
        currentTraktWatchedState = Array.isArray(history) && history.length > 0;
        renderCurrentTraktWatchedButton(currentTraktWatchedState);
    } catch (error) {
        if (getCurrentTraktWatchTarget()?.key !== target.key) return;
        currentTraktWatchedState = null;
        renderCurrentTraktWatchedButton(null, error?.message || "Could not check watch status");
    }
}

async function toggleCurrentTraktWatched(scope = null, expectedWatched = null) {
    const target = getCurrentTraktWatchTarget();
    if (!target || !traktConfig?.clientId || !traktConfig?.accessToken) {
        showToast("Connect Trakt and select an episode or movie first");
        return;
    }
    if (target.isAired === false) {
        showToast("An episode cannot be marked watched before it airs");
        return;
    }
    if (currentTraktWatchedKey !== target.key || currentTraktWatchedState === null) {
        await refreshCurrentTraktWatchedState();
        if (currentTraktWatchedState === null) return;
    }

    if (target.mediaType === "tv" && !scope) {
        openTraktEpisodeScopeModal(target, currentTraktWatchedState);
        return;
    }

    const wasWatched = typeof expectedWatched === "boolean" ? expectedWatched : currentTraktWatchedState;
    renderCurrentTraktWatchedButton("busy");
    try {
        const episodeProgress =
            target.mediaType === "tv" ? await getTraktEpisodesThroughTarget(target, scope) : null;
        if (getCurrentTraktWatchTarget()?.key !== target.key) {
            await refreshCurrentTraktWatchedState();
            return;
        }

        if (episodeProgress) {
            const selectedEpisodeIsWatched = episodeProgress.watchedEpisodes.some(
                (episode) =>
                    episode.seasonNum === target.seasonNum && episode.episodeNum === target.episodeNum,
            );
            if (selectedEpisodeIsWatched !== wasWatched) {
                currentTraktWatchedState = selectedEpisodeIsWatched;
                currentTraktWatchedKey = target.key;
                renderCurrentTraktWatchedButton(selectedEpisodeIsWatched);
                showToast("The episode status changed on Trakt; it has been refreshed");
                return;
            }
        }

        const affectedEpisodes = episodeProgress
            ? wasWatched
                ? episodeProgress.watchedEpisodes
                : episodeProgress.unwatchedEpisodes
            : [];
        if (episodeProgress && affectedEpisodes.length === 0) {
            currentTraktWatchedState = wasWatched;
            currentTraktWatchedKey = target.key;
            renderCurrentTraktWatchedButton(wasWatched);
            showToast("No more episodes to update in this range");
            return;
        }

        const response = await fetch(
            wasWatched ? "https://api.trakt.tv/sync/history/remove" : "https://api.trakt.tv/sync/history",
            {
                method: "POST",
                headers: getTraktApiHeaders(),
                body: JSON.stringify(
                    episodeProgress
                        ? wasWatched
                            ? episodeProgress.removePayload
                            : episodeProgress.payload
                        : target.payload,
                ),
            },
        );
        if (!response.ok) {
            throw new Error(
                response.status === 401 || response.status === 403
                    ? "Insufficient permission to update watch status on Trakt. Reconnect your account."
                    : `Could not update Trakt watch status (HTTP ${response.status}).`,
            );
        }
        if (scope === "all_aired") {
            const updateResult = await response.json();
            const resultKey = wasWatched ? "deleted" : "added";
            const affectedCount = Number(updateResult?.[resultKey]?.episodes);
            if (!Number.isInteger(affectedCount) || affectedCount !== affectedEpisodes.length) {
                throw new Error(
                    `Trakt updated only ${Number.isInteger(affectedCount) ? affectedCount : 0} of ${affectedEpisodes.length} episodes; the full range was not confirmed.`,
                );
            }
        }
        if (getCurrentTraktWatchTarget()?.key !== target.key) {
            await refreshCurrentTraktWatchedState();
            return;
        }
        currentTraktWatchedState = !wasWatched;
        currentTraktWatchedKey = target.key;
        if (target.mediaType === "tv" && currentSelectedItem?.traktId) {
            const updatedEpisodes = episodeProgress
                ? wasWatched
                    ? episodeProgress.watchedEpisodes
                    : episodeProgress.episodes
                : [
                      {
                          seasonNum: target.seasonNum,
                          episodeNum: target.episodeNum,
                      },
                  ];
            updatedEpisodes.forEach((episode) => {
                const calendarKey = traktEpisodeKey({
                    traktId: currentSelectedItem.traktId,
                    seasonNum: episode.seasonNum,
                    episodeNum: episode.episodeNum,
                });
                if (currentTraktWatchedState) traktWatchedEpisodeKeys.add(calendarKey);
                else traktWatchedEpisodeKeys.delete(calendarKey);
            });
            if (currentMediaType === "trakt_calendar") renderTraktCalendarDashboard();
        }
        renderCurrentTraktWatchedButton(currentTraktWatchedState);
        if (target.mediaType === "movie") {
            showToast(
                wasWatched
                    ? `Marked ${currentSelectedItem?.title || "the movie"} as unwatched on Trakt`
                    : `Marked ${currentSelectedItem?.title || "the movie"} as watched on Trakt`,
            );
        } else if (scope === "episode") {
            showToast(
                wasWatched
                    ? `Marked ${target.episodeCode} as unwatched on Trakt`
                    : `Marked ${target.episodeCode} as watched on Trakt`,
            );
        } else {
            showToast(
                wasWatched
                    ? `Marked ${affectedEpisodes.length} aired episodes as unwatched on Trakt`
                    : `Marked ${affectedEpisodes.length} aired episodes as watched on Trakt`,
            );
        }
    } catch (error) {
        currentTraktWatchedState = null;
        renderCurrentTraktWatchedButton(null, error?.message || "Could not update watch status on Trakt");
        showToast(error?.message || "Could not update watch status on Trakt");
    }
}

async function markTraktEpisodeWatchedByIndex(index, event) {
    if (event) event.stopPropagation();
    const item = currentRenderedItems[index];
    if (
        !item ||
        item.mediaType !== "tv" ||
        !item.traktId ||
        !item.traktEpisodeId ||
        !item.seasonNum ||
        !item.episodeNum
    ) {
        showToast("Not enough Trakt data to update the episode status");
        return;
    }

    const episodeKey = traktEpisodeKey(item);
    const wasWatched = traktWatchedEpisodeKeys.has(episodeKey);
    const target = {
        mediaType: "tv",
        showId: item.traktId,
        showIdType: "trakt",
        traktEpisodeId: String(item.traktEpisodeId),
        seasonNum: Number(item.seasonNum),
        episodeNum: Number(item.episodeNum),
        episodeCode: item.episodeCode,
        payload: {
            shows: [
                {
                    ids: { trakt: Number(item.traktId) || item.traktId },
                    seasons: [
                        {
                            number: Number(item.seasonNum),
                            episodes: [{ number: Number(item.episodeNum) }],
                        },
                    ],
                },
            ],
        },
    };

    const watchedButton = event?.currentTarget;
    if (watchedButton) {
        watchedButton.disabled = true;
        watchedButton.title = wasWatched ? "Marking as unwatched on Trakt" : "Updating on Trakt";
        watchedButton.innerHTML = '<i data-lucide="refresh-cw" class="h-4 w-4 animate-spin"></i>';
        lucide.createIcons();
    }

    try {
        const episodeProgress = wasWatched ? null : await getTraktEpisodesThroughTarget(target);
        if (episodeProgress && episodeProgress.unwatchedEpisodes.length === 0) {
            episodeProgress.episodes.forEach((episode) => {
                traktWatchedEpisodeKeys.add(
                    traktEpisodeKey({
                        traktId: item.traktId,
                        seasonNum: episode.seasonNum,
                        episodeNum: episode.episodeNum,
                    }),
                );
            });
            if (currentMediaType === "trakt_calendar") renderTraktCalendarDashboard();
            showToast("Episodes up to this one are marked as watched on Trakt");
            return;
        }
        const endpoint = wasWatched
            ? "https://api.trakt.tv/sync/history/remove"
            : "https://api.trakt.tv/sync/history";
        const response = await fetch(endpoint, {
            method: "POST",
            headers: getTraktApiHeaders(),
            body: JSON.stringify(episodeProgress?.payload || target.payload),
        });

        if (!response.ok) {
            throw new Error(
                response.status === 401 || response.status === 403
                    ? "Insufficient permission to update Trakt watch history. Reconnect your account."
                    : wasWatched
                      ? `Could not mark as unwatched on Trakt (HTTP ${response.status}).`
                      : `Could not update Trakt watch status (HTTP ${response.status}).`,
            );
        }

        if (wasWatched) {
            traktWatchedEpisodeKeys.delete(episodeKey);
        } else {
            episodeProgress.episodes.forEach((episode) => {
                traktWatchedEpisodeKeys.add(
                    traktEpisodeKey({
                        traktId: item.traktId,
                        seasonNum: episode.seasonNum,
                        episodeNum: episode.episodeNum,
                    }),
                );
            });
        }
        if (currentMediaType === "trakt_calendar") renderTraktCalendarDashboard();
        showToast(
            wasWatched
                ? `Marked ${item.episodeCode} as unwatched on Trakt`
                : `Marked ${episodeProgress.unwatchedEpisodes.length} episodes through ${item.episodeCode} as watched on Trakt`,
        );
    } catch (error) {
        if (currentMediaType === "trakt_calendar") renderTraktCalendarDashboard();
        showToast(error?.message || "Could not update Trakt watch status");
    }
}

function openTraktModal() {
    document.getElementById("traktClientIdInput").value = traktConfig.clientId || "";
    document.getElementById("traktAccessTokenInput").value = traktConfig.accessToken || "";
    document.getElementById("traktStartDateInput").value = traktConfig.startDate || "";
    document.getElementById("traktEndDateInput").value = traktConfig.endDate || "";
    document.getElementById("traktDaysInput").value = String(traktConfig.days || 14);
    toggleTraktCustomDateRange();
    const uriEl = document.getElementById("traktCurrentRedirectUri");
    if (uriEl) uriEl.textContent = getTraktRedirectUri();
    const modal = document.getElementById("traktModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    lucide.createIcons();
}

function toggleTraktCustomDateRange() {
    const isCustom = document.getElementById("traktDaysInput")?.value === "custom";
    const rangeFields = document.getElementById("traktCustomDateRange");
    const endDateInput = document.getElementById("traktEndDateInput");
    if (rangeFields) rangeFields.classList.toggle("hidden", !isCustom);
    if (endDateInput) endDateInput.required = isCustom;
}

function getTraktDateRangeDayCount(startDate, endDate) {
    if (![startDate, endDate].every((value) => /^\d{4}-\d{2}-\d{2}$/.test(value || ""))) return 0;
    const startTime = Date.parse(`${startDate}T00:00:00Z`);
    const endTime = Date.parse(`${endDate}T00:00:00Z`);
    if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime < startTime) return 0;
    if (
        new Date(startTime).toISOString().slice(0, 10) !== startDate ||
        new Date(endTime).toISOString().slice(0, 10) !== endDate
    )
        return 0;
    return Math.floor((endTime - startTime) / 86400000) + 1;
}

function closeTraktModal() {
    stopTraktDevicePolling();
    const modal = document.getElementById("traktModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

async function saveTraktSettings(openCalendarAfter = false) {
    const clientId = document.getElementById("traktClientIdInput").value.trim();
    const accessToken = document.getElementById("traktAccessTokenInput").value.trim();
    const startDate = document.getElementById("traktStartDateInput").value.trim();
    const endDate = document.getElementById("traktEndDateInput").value.trim();
    const daySelection = document.getElementById("traktDaysInput").value;
    const days = daySelection === "custom" ? "custom" : parseInt(daySelection, 10) || 14;

    if (days === "custom") {
        const rangeDays = getTraktDateRangeDayCount(startDate, endDate);
        if (!rangeDays) {
            showToast("Choose a valid start and end date for the custom range");
            return;
        }
        if (rangeDays > 365) {
            showToast("The custom range cannot exceed one year");
            return;
        }
    }

    traktConfig = { clientId, accessToken, startDate, endDate, days };
    localStorage.setItem("torrenthub_trakt_v1", JSON.stringify(traktConfig));
    scheduleSyncToLocalFile();
    updateTraktIndicator();
    closeTraktModal();
    showToast("Trakt account settings saved");

    if (openCalendarAfter) {
        await showTraktCalendarView();
    } else if (currentMediaType === "trakt_calendar") {
        await fetchAndRenderTraktCalendar(true);
    }
}

function clearTraktSettings() {
    stopTraktDevicePolling();
    if (traktCalendarSyncTimer) clearInterval(traktCalendarSyncTimer);
    traktCalendarSyncTimer = null;
    traktDeviceSession = null;
    traktConfig = { clientId: "", accessToken: "", days: 14, startDate: "", endDate: "" };
    localStorage.removeItem("torrenthub_trakt_v1");
    localStorage.removeItem("torrenthub_trakt_watched_episodes_v1");
    traktWatchedEpisodeKeys = new Set();
    traktWatchedSyncReady = false;
    scheduleSyncToLocalFile();
    traktCalendarEntries = [];
    updateTraktIndicator();
    updateTraktCalendarCountBadge(0);
    document.getElementById("traktClientIdInput").value = "";
    document.getElementById("traktAccessTokenInput").value = "";
    document.getElementById("traktStartDateInput").value = "";
    document.getElementById("traktEndDateInput").value = "";
    document.getElementById("traktDaysInput").value = "14";
    toggleTraktCustomDateRange();
    const boxEl = document.getElementById("traktDeviceFlowBox");
    if (boxEl) boxEl.classList.add("hidden");
    showToast("Trakt connection data cleared");
    if (currentMediaType === "trakt_calendar") {
        renderTraktCalendarSetupPrompt();
    }
}

function renderTraktCalendarSetupPrompt(errorMessage = "") {
    const grid = document.getElementById("postersGrid");
    const loading = document.getElementById("loadingState");
    if (loading) loading.classList.add("hidden");
    if (!grid) return;

    grid.className = "block";
    grid.innerHTML = `
    <div class="glass rounded-2xl p-8 text-center space-y-4 border border-purple-500/30">
        <div class="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-300">
            <i data-lucide="calendar-days" class="w-7 h-7"></i>
        </div>
        <h3 class="text-lg font-extrabold text-white">${errorMessage ? "Could not load the Trakt calendar" : "Connect your Trakt account to view the calendar"}</h3>
        <p class="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            ${escapeHTML(errorMessage || 'Enter your Client ID and use "Generate Activation Code" to connect your account using a local URL and view your episode and movie calendar.')}
        </p>
        <div class="flex items-center justify-center gap-2 pt-1">
            <button type="button" onclick="openTraktModal()" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs sm:text-sm font-extrabold transition">
                Set Up Trakt Account
            </button>
        </div>
    </div>
`;
    lucide.createIcons();
}

async function enrichTraktEntriesWithTmdb(entries) {
    if (!tmdbApiKey || !Array.isArray(entries) || entries.length === 0) return entries;
    const cache = new Map();

    await Promise.all(
        entries.map(async (entry) => {
            const tmdbId = entry.tmdbId;
            const mediaType = entry.mediaType;
            if (!tmdbId) return;
            const cacheKey = `${mediaType}_${tmdbId}`;
            if (!cache.has(cacheKey)) {
                const promise = fetch(
                    `https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${encodeURIComponent(tmdbApiKey)}`,
                )
                    .then((r) => (r.ok ? r.json() : null))
                    .catch(() => null);
                cache.set(cacheKey, promise);
            }
            const details = await cache.get(cacheKey);
            if (details) {
                entry.genreIds = Array.isArray(details.genres)
                    ? details.genres.map((genre) => Number(genre.id)).filter(Number.isFinite)
                    : [];
                entry.originalLanguage = details.original_language || "";
                if (details.poster_path) {
                    entry.poster = `https://image.tmdb.org/t/p/w500${details.poster_path}`;
                }
                if (details.backdrop_path) {
                    entry.backdrop = `https://image.tmdb.org/t/p/w780${details.backdrop_path}`;
                }
                if (!entry.overview && details.overview) {
                    entry.overview = details.overview;
                }
                if (!entry.rating && details.vote_average) {
                    entry.rating = Number(details.vote_average).toFixed(1);
                }
            }
        }),
    );

    return entries;
}

function canAutoSyncTraktCalendar() {
    if (traktConfig?.days !== "custom") return true;
    const rangeDays = getTraktDateRangeDayCount(traktConfig.startDate, traktConfig.endDate);
    return rangeDays > 0 && rangeDays <= 30;
}

function startTraktCalendarSyncPolling() {
    if (traktCalendarSyncTimer) clearInterval(traktCalendarSyncTimer);
    traktCalendarSyncTimer = setInterval(
        () => {
            if (
                currentMediaType === "trakt_calendar" &&
                traktConfig?.clientId &&
                traktConfig?.accessToken &&
                canAutoSyncTraktCalendar() &&
                !traktCalendarSyncInProgress
            ) {
                fetchAndRenderTraktCalendar(false);
            }
        },
        5 * 60 * 1000,
    );
}

window.addEventListener("focus", () => {
    if (
        currentMediaType === "trakt_calendar" &&
        traktConfig?.clientId &&
        traktConfig?.accessToken &&
        canAutoSyncTraktCalendar() &&
        !traktCalendarSyncInProgress
    ) {
        fetchAndRenderTraktCalendar(false);
    }
});

async function showTraktCalendarView() {
    ["catalogSearchControls", "catalogTypeFilters", "torrentSitesSection"].forEach((id) => {
        document.getElementById(id)?.classList.remove("hidden");
    });
    setFeaturedCarouselVisibility(false);
    stopDownloadsPolling();
    currentMediaType = "trakt_calendar";
    ["tmdb", "imdb", "rt", "favorites", "downloads", "trakt-calendar"].forEach((t) => {
        const btn = document.getElementById(`tab-${t}`);
        if (!btn) return;
        btn.className =
            t === "trakt-calendar"
                ? "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition bg-purple-600 text-white flex items-center gap-1.5"
                : "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition text-slate-400 hover:text-white flex items-center gap-1.5";
    });

    document.getElementById("loadMoreSectionsWrap").classList.add("hidden");
    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("resultsHeading").textContent = "Your Trakt Calendar";
    document.getElementById("resultsCount").textContent = "Sync Trakt";
    await fetchAndRenderTraktCalendar(true);
    startTraktCalendarSyncPolling();
}

async function fetchTraktCalendarEntries() {
    if (!traktConfig?.clientId || !traktConfig?.accessToken) {
        return [];
    }

    const isCustomRange = traktConfig.days === "custom";
    const baseStart = traktConfig.startDate
        ? traktConfig.startDate
        : new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const chunks = [];
    if (isCustomRange) {
        const totalDays = getTraktDateRangeDayCount(baseStart, traktConfig.endDate);
        if (!totalDays || totalDays > 365) {
            throw new Error("The custom date range is invalid or exceeds one year.");
        }
        for (let offset = 0; offset < totalDays; offset += 30) {
            const chunkStart = new Date(`${baseStart}T00:00:00Z`);
            chunkStart.setUTCDate(chunkStart.getUTCDate() + offset);
            chunks.push({
                start: chunkStart.toISOString().slice(0, 10),
                days: Math.min(30, totalDays - offset),
            });
        }
    } else {
        chunks.push({
            start: baseStart,
            days: Math.min(30, Math.max(1, parseInt(traktConfig.days, 10) || 14)),
        });
    }

    const headers = {
        "Content-Type": "application/json",
        "trakt-api-version": "2",
        "trakt-api-key": traktConfig.clientId,
        Authorization: `Bearer ${traktConfig.accessToken}`,
    };

    const showsData = [];
    const moviesData = [];
    for (const chunk of chunks) {
        const [showsRes, moviesRes] = await Promise.all([
            fetch(
                `https://api.trakt.tv/calendars/my/shows/${encodeURIComponent(chunk.start)}/${chunk.days}`,
                { headers },
            ),
            fetch(
                `https://api.trakt.tv/calendars/my/movies/${encodeURIComponent(chunk.start)}/${chunk.days}`,
                { headers },
            ),
        ]);

        if (showsRes.status === 401 || moviesRes.status === 401) {
            throw new Error("The Trakt Access Token or Client ID is invalid or expired.");
        }
        if (!showsRes.ok || !moviesRes.ok) {
            throw new Error("Could not connect to the Trakt API. Check your credentials and connection.");
        }

        const [chunkShows, chunkMovies] = await Promise.all([showsRes.json(), moviesRes.json()]);
        if (Array.isArray(chunkShows)) showsData.push(...chunkShows);
        if (Array.isArray(chunkMovies)) moviesData.push(...chunkMovies);
    }

    const normalizedShows = (Array.isArray(showsData) ? showsData : []).map((row, idx) => {
        const showObj = row.show || {};
        const epObj = row.episode || {};
        const sNum = Number(epObj.season) || 1;
        const eNum = Number(epObj.number) || 1;
        const epCode = formatEpisodeCode(sNum, eNum);
        const airDateStr = (row.first_aired || "").slice(0, 10);
        return {
            uid: `tv_${showObj.ids?.trakt || idx}_${epCode}_${row.first_aired || idx}`,
            id: showObj.ids?.tmdb || showObj.ids?.trakt || `trakt-tv-${idx}`,
            tmdbId: showObj.ids?.tmdb || null,
            traktId: showObj.ids?.trakt || null,
            traktEpisodeId: epObj.ids?.trakt || null,
            isTraktCalendar: true,
            mediaType: "tv",
            title: showObj.title || "Unknown Show",
            year: showObj.year ? String(showObj.year) : airDateStr ? airDateStr.slice(0, 4) : "",
            poster: "https://placehold.co/400x600/111827/a855f7?text=Trakt+TV",
            genre: `Trakt Calendar • ${epCode}`,
            genres: Array.isArray(showObj.genres) ? showObj.genres : [],
            rating: "",
            overview: epObj.title ? `${epCode}: ${epObj.title}` : showObj.overview || "",
            episodeCode: epCode,
            seasonNum: sNum,
            episodeNum: eNum,
            episodeTitle: epObj.title || "",
            airDate: row.first_aired || "",
            airDateDay: airDateStr,
        };
    });

    const normalizedMovies = (Array.isArray(moviesData) ? moviesData : []).map((row, idx) => {
        const movieObj = row.movie || {};
        const releaseDay = row.released || (row.first_aired || "").slice(0, 10) || "";
        return {
            uid: `movie_${movieObj.ids?.trakt || idx}_${releaseDay}_${idx}`,
            id: movieObj.ids?.tmdb || movieObj.ids?.trakt || `trakt-m-${idx}`,
            tmdbId: movieObj.ids?.tmdb || null,
            traktId: movieObj.ids?.trakt || null,
            mediaType: "movie",
            title: movieObj.title || "Unknown Movie",
            year: movieObj.year ? String(movieObj.year) : releaseDay ? releaseDay.slice(0, 4) : "",
            poster: "https://placehold.co/400x600/111827/6366f1?text=Trakt+Movie",
            genre: "Trakt Calendar • Movie",
            genres: Array.isArray(movieObj.genres) ? movieObj.genres : [],
            rating: "",
            overview: movieObj.overview || "",
            episodeCode: "",
            seasonNum: null,
            episodeNum: null,
            episodeTitle: "",
            airDate: row.released || row.first_aired || "",
            airDateDay: releaseDay,
        };
    });

    const combined = [...normalizedShows, ...normalizedMovies].sort((a, b) => {
        const ta = new Date(a.airDate || 0).getTime();
        const tb = new Date(b.airDate || 0).getTime();
        return tb - ta;
    });

    return await enrichTraktEntriesWithTmdb(combined);
}

async function fetchAndRenderTraktCalendar(showLoader = false) {
    if (!traktConfig?.clientId || !traktConfig?.accessToken) {
        renderTraktCalendarSetupPrompt();
        return;
    }
    if (traktCalendarSyncInProgress) return;

    const grid = document.getElementById("postersGrid");
    const loading = document.getElementById("loadingState");

    if (showLoader && loading) {
        grid.innerHTML = "";
        loading.classList.remove("hidden");
    }

    traktCalendarSyncInProgress = true;
    try {
        traktCalendarEntries = await fetchTraktCalendarEntries();
        try {
            traktWatchedEpisodeKeys = await fetchTraktWatchedEpisodeKeys(traktCalendarEntries);
            traktWatchedSyncReady = true;
            localStorage.removeItem("torrenthub_trakt_watched_episodes_v1");
        } catch (syncError) {
            traktWatchedSyncReady = false;
            showToast(syncError?.message || "Could not sync watch status with Trakt.");
        }
        catalogSectionsData.trakt_calendar_section = [...traktCalendarEntries];
        syncTraktCalendarEpisodeNotifications(traktCalendarEntries);
        updateTraktCalendarCountBadge(traktCalendarEntries.length);
        document.getElementById("resultsCount").textContent =
            `${traktCalendarEntries.length} scheduled items`;

        if (loading) loading.classList.add("hidden");
        renderTraktCalendarDashboard();
    } catch (err) {
        if (loading) loading.classList.add("hidden");
        renderTraktCalendarSetupPrompt(err?.message || "An error occurred while loading the Trakt calendar.");
    } finally {
        traktCalendarSyncInProgress = false;
    }
}

function setTraktCalendarFilter(filterKey) {
    traktCalendarFilter = filterKey;
    renderTraktCalendarDashboard();
}

function renderTraktCalendarDashboard() {
    const grid = document.getElementById("postersGrid");
    if (!grid) return;

    const showsCount = traktCalendarEntries.filter((e) => e.mediaType === "tv").length;
    const moviesCount = traktCalendarEntries.filter((e) => e.mediaType === "movie").length;

    const filtered = traktCalendarEntries.filter((e) => {
        if (traktCalendarFilter === "tv") return e.mediaType === "tv";
        if (traktCalendarFilter === "movie") return e.mediaType === "movie";
        return true;
    });

    const topBarHtml = `
    <div class="glass rounded-2xl p-4 border border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button type="button" onclick="setTraktCalendarFilter('all')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${traktCalendarFilter === "all" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"}">All (${traktCalendarEntries.length})</button>
            <button type="button" onclick="setTraktCalendarFilter('tv')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${traktCalendarFilter === "tv" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"}">Episodes (${showsCount})</button>
            <button type="button" onclick="setTraktCalendarFilter('movie')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${traktCalendarFilter === "movie" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}">Movies (${moviesCount})</button>
        </div>
        <div class="flex items-center gap-2">
            <button type="button" onclick="fetchAndRenderTraktCalendar(true)" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
                <span>Refresh Calendar</span>
            </button>
            <button type="button" onclick="openTraktModal()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-purple-300 flex items-center gap-1.5 transition">
                <i data-lucide="settings" class="w-3.5 h-3.5"></i>
                <span>Trakt Settings</span>
            </button>
        </div>
    </div>
`;

    if (filtered.length === 0) {
        grid.className = "space-y-4";
        grid.innerHTML =
            topBarHtml +
            `
        <div class="glass rounded-2xl p-10 text-center text-slate-400 text-sm">
            No episodes or movies are scheduled in the Trakt calendar for this period.
        </div>
    `;
        lucide.createIcons();
        return;
    }

    const getDateKey = (date) =>
        [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
        ].join("-");
    const today = new Date();
    const todayKey = getDateKey(today);
    const sortedItems = [...filtered].sort((a, b) => {
        const aKey = a.airDateDay || a.airDate?.slice(0, 10) || "unknown";
        const bKey = b.airDateDay || b.airDate?.slice(0, 10) || "unknown";
        if (aKey === "unknown") return bKey === "unknown" ? 0 : 1;
        if (bKey === "unknown") return -1;
        const aUpcoming = aKey >= todayKey;
        const bUpcoming = bKey >= todayKey;
        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
        if (aKey !== bKey) return aUpcoming ? aKey.localeCompare(bKey) : bKey.localeCompare(aKey);
        const aTime = new Date(a.airDate || "").getTime();
        const bTime = new Date(b.airDate || "").getTime();
        if (Number.isFinite(aTime) && Number.isFinite(bTime) && aTime !== bTime) return aTime - bTime;
        return (a.title || "").localeCompare(b.title || "");
    });
    currentRenderedItems = sortedItems;

    const dateGroups = [];
    sortedItems.forEach((item, idx) => {
        const dateKey = item.airDateDay || item.airDate?.slice(0, 10) || "unknown";
        let group = dateGroups[dateGroups.length - 1];
        if (!group || group.dateKey !== dateKey) {
            group = { dateKey, items: [] };
            dateGroups.push(group);
        }
        group.items.push({ item, idx });
    });

    const calendarGroupsHtml = dateGroups
        .map((group) => {
            let dateNumber = "—";
            let weekday = "Unscheduled";
            let month = "";
            if (group.dateKey !== "unknown") {
                const groupDate = new Date(`${group.dateKey}T12:00:00`);
                dateNumber = new Intl.DateTimeFormat("en-US", { day: "numeric" }).format(groupDate);
                weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(groupDate);
                month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(groupDate);
            }

            const cardsHtml = group.items
                .map(({ item, idx }) => {
                    const watchedKey = traktEpisodeKey(item);
                    const isWatched = traktWatchedEpisodeKeys.has(watchedKey);
                    const hasAired = !item.airDate || new Date(item.airDate).getTime() <= Date.now();
                    const timeLabel = item.mediaType === "tv" ? formatTraktCalendarTime(item.airDate) : "";
                    let watchedButton = "";
                    let episodeStatus = "";

                    if (item.mediaType === "tv") {
                        if (!item.traktId || !item.traktEpisodeId) {
                            watchedButton = `<span title="Episode data is incomplete" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700/90 text-slate-300"><i data-lucide="circle-help" class="h-4 w-4"></i></span>`;
                            episodeStatus = `<span class="inline-flex items-center gap-1.5 rounded-full border border-slate-600/70 bg-slate-800/90 px-2.5 py-1 text-[11px] font-semibold text-slate-300"><i data-lucide="circle-help" class="h-3.5 w-3.5"></i>Status Unavailable</span>`;
                        } else if (!traktWatchedSyncReady) {
                            watchedButton = `<span title="Could not retrieve Trakt watch status" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-slate-950"><i data-lucide="refresh-cw" class="h-4 w-4"></i></span>`;
                            episodeStatus = `<span class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"><i data-lucide="refresh-cw" class="h-3.5 w-3.5"></i>Could not verify</span>`;
                        } else if (isWatched) {
                            watchedButton = `<button type="button" title="Mark as unwatched on Trakt" aria-label="Mark ${escapeHTML(item.episodeCode || item.title)} as unwatched" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-300/40 transition hover:scale-105 hover:bg-rose-400"><i data-lucide="check" class="h-4 w-4"></i></button>`;
                            episodeStatus = `<span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200"><i data-lucide="check" class="h-3.5 w-3.5"></i>Watched</span>`;
                        } else if (!hasAired) {
                            watchedButton = `<span title="Episode has not aired yet" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30"><i data-lucide="clock-3" class="h-4 w-4"></i></span>`;
                            episodeStatus = `<span class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"><i data-lucide="clock-3" class="h-3.5 w-3.5"></i>Not Released Yet</span>`;
                        } else {
                            watchedButton = `<button type="button" title="Mark as watched on Trakt" aria-label="Mark ${escapeHTML(item.episodeCode || item.title)} as watched" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-900 shadow-lg ring-1 ring-white/70 transition hover:scale-105 hover:bg-emerald-300"><i data-lucide="check" class="h-4 w-4"></i></button>`;
                            episodeStatus = `<span class="inline-flex items-center gap-1.5 rounded-full border border-slate-500/80 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-100"><i data-lucide="circle" class="h-3.5 w-3.5"></i>Not Watched Yet</span>`;
                        }
                    }

                    return `
            <article class="min-w-0" dir="ltr">
                <div class="relative">
                    <button type="button" onclick="openMovieModalByIndex(${idx})" class="group block w-full text-left">
                        <span class="relative block aspect-video overflow-hidden rounded-xl bg-slate-900">
                            <img src="${escapeHTML(item.backdrop || item.poster || "")}" alt="" loading="lazy" onerror="this.src='https://placehold.co/640x360/111827/6366f1?text=Trakt'" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                            <span class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"></span>
                            <span class="absolute right-2 top-2 rounded-lg bg-black/45 p-1.5 text-white"><i data-lucide="more-vertical" class="h-4 w-4"></i></span>
                            <span class="absolute bottom-2 left-2 flex items-center gap-1.5">
                                ${timeLabel ? `<span class="rounded-md bg-black/75 px-2 py-1 text-[11px] font-bold text-white font-en">${escapeHTML(timeLabel)}</span>` : ""}
                                <span class="flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[11px] font-bold text-white"><span class="h-1.5 w-1.5 rounded-full ${item.mediaType === "tv" ? "bg-sky-400" : "bg-indigo-400"}"></span>${item.mediaType === "tv" ? "New" : "Movie"}</span>
                            </span>
                        </span>
                    </button>
                    ${watchedButton ? `<span class="absolute -bottom-3 left-1/2 -translate-x-1/2">${watchedButton}</span>` : ""}
                </div>
                <div class="mt-4 flex items-start justify-between gap-2">
                    <button type="button" onclick="openMovieModalByIndex(${idx})" class="min-w-0 flex-1 text-left">
                        <span class="block truncate text-sm font-bold text-slate-100">${escapeHTML(item.title || "Unknown")}</span>
                        <span class="mt-0.5 block truncate text-xs text-slate-400">${item.episodeCode ? `${escapeHTML(item.episodeCode)}${item.episodeTitle ? " - " : ""}` : ""}${escapeHTML(item.episodeTitle || (item.mediaType === "tv" ? "Episode details unavailable" : "Movie"))}</span>
                    </button>
                    ${episodeStatus ? `<span class="mt-1 shrink-0">${episodeStatus}</span>` : ""}
                </div>
            </article>
        `;
                })
                .join("");

            return `
        <section class="space-y-5" dir="ltr">
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-xl font-extrabold text-white">${dateNumber}</span>
                    <span class="min-w-0">
                        <span class="block text-sm font-bold text-slate-100">${weekday}</span>
                        <span class="block text-[11px] text-slate-400">${month}</span>
                    </span>
                </div>
                <span class="text-[11px] text-slate-400">${group.items.length} ${group.items.length === 1 ? "Item" : "Items"}</span>
            </div>
            <div class="grid gap-x-3 gap-y-6" style="grid-template-columns:repeat(auto-fill,minmax(205px,1fr))">${cardsHtml}</div>
        </section>
    `;
        })
        .join("");

    grid.className = "space-y-4";
    grid.innerHTML =
        topBarHtml +
        `
    <div class="space-y-6">${calendarGroupsHtml}</div>
`;
    lucide.createIcons();
}
