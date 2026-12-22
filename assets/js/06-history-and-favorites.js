/* TorrentHub PRO: 06-history-and-favorites.js | Load in numbered order. */
function loadFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
        favoriteItems = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(favoriteItems)) favoriteItems = [];
    } catch (e) {
        favoriteItems = [];
    }
    updateFavoritesBadges();
}

function saveFavorites() {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteItems));
    updateFavoritesBadges();
    scheduleSyncToLocalFile();
}

function updateFavoritesBadges() {
    const count = favoriteItems.length;
    const navBadge = document.getElementById("favoritesCountBadge");
    const tabBadge = document.getElementById("tabFavoritesCount");
    if (navBadge) navBadge.textContent = count;
    if (tabBadge) tabBadge.textContent = `(${count})`;

    const newEpisodeShows = favoriteItems.filter(
        (f) => f.mediaType === "tv" && f.hasNewEpisode && f.latestEpisodeCode,
    );
    const newEpisodesCount = newEpisodeShows.length;
    const navNewBadge = document.getElementById("watchlistNewNavBadge");
    const tabNewBadge = document.getElementById("watchlistNewTabBadge");
    if (navNewBadge) {
        if (newEpisodesCount > 0) {
            navNewBadge.textContent = `🆕 ${newEpisodesCount}`;
            navNewBadge.classList.remove("hidden");
        } else {
            navNewBadge.classList.add("hidden");
        }
    }
    if (tabNewBadge) {
        if (newEpisodesCount > 0) {
            tabNewBadge.textContent = `🆕 ${newEpisodesCount}`;
            tabNewBadge.classList.remove("hidden");
        } else {
            tabNewBadge.classList.add("hidden");
        }
    }

    rebuildEpisodeNotificationsFromFavorites(newEpisodeShows);
    renderNotificationsList();
}

function rebuildEpisodeNotificationsFromFavorites(newEpisodeShows) {
    const shows = Array.isArray(newEpisodeShows)
        ? newEpisodeShows
        : favoriteItems.filter((f) => f.mediaType === "tv" && f.hasNewEpisode && f.latestEpisodeCode);

    const previousMap = new Map(episodeNotifications.map((n) => [n.key, n]));
    const favoriteNotifications = shows.map((show) => {
        const key = `${show.id}_${show.latestEpisodeCode}`;
        const prev = previousMap.get(key);
        return {
            key,
            id: String(show.id),
            title: show.title,
            poster: show.poster,
            episodeCode: show.latestEpisodeCode,
            season: show.latestSeason,
            episode: show.latestEpisode,
            airDate: show.latestAirDate || "",
            episodeName: show.latestEpisodeName || "",
            read: prev ? !!prev.read : false,
        };
    });
    const calendarNotifications = traktEpisodeNotifications.map((notif) => {
        const prev = previousMap.get(notif.key);
        return {
            ...notif,
            read: prev ? !!prev.read : !!notif.read,
        };
    });

    const merged = new Map();
    [...favoriteNotifications, ...calendarNotifications].forEach((notif) => {
        if (!notif?.key) return;
        const existing = merged.get(notif.key);
        merged.set(
            notif.key,
            existing ? { ...existing, ...notif, read: existing.read || notif.read } : notif,
        );
    });
    episodeNotifications = [...merged.values()].sort(
        (a, b) => new Date(b.airDate || 0).getTime() - new Date(a.airDate || 0).getTime(),
    );

    const unreadCount = episodeNotifications.filter((n) => !n.read).length;
    const unreadBadge = document.getElementById("notificationsUnreadBadge");
    if (unreadBadge) {
        if (unreadCount > 0) {
            unreadBadge.textContent = unreadCount;
            unreadBadge.classList.remove("hidden");
        } else {
            unreadBadge.classList.add("hidden");
        }
    }
}

function loadTraktEpisodeNotifications() {
    try {
        const raw = localStorage.getItem(TRAKT_EPISODE_NOTIFICATIONS_KEY);
        traktEpisodeNotifications = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(traktEpisodeNotifications)) traktEpisodeNotifications = [];
    } catch (e) {
        traktEpisodeNotifications = [];
    }
}

function saveTraktEpisodeNotifications() {
    traktEpisodeNotifications = traktEpisodeNotifications.slice(0, 100);
    localStorage.setItem(TRAKT_EPISODE_NOTIFICATIONS_KEY, JSON.stringify(traktEpisodeNotifications));
    rebuildEpisodeNotificationsFromFavorites();
}

function syncTraktCalendarEpisodeNotifications(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return 0;

    const now = Date.now();
    const previousMap = new Map(traktEpisodeNotifications.map((n) => [n.key, n]));
    let newlyDiscoveredCount = 0;
    const newlyDiscoveredEntries = [];

    entries
        .filter(
            (entry) =>
                entry.mediaType === "tv" &&
                entry.episodeCode &&
                entry.airDate &&
                new Date(entry.airDate).getTime() <= now,
        )
        .forEach((entry) => {
            const key = `trakt_${entry.id}_${entry.episodeCode}_${entry.airDateDay || ""}`;
            if (!previousMap.has(key)) {
                newlyDiscoveredCount++;
                newlyDiscoveredEntries.push({ ...entry, autoDownloadKey: key });
            }
            const previous = previousMap.get(key);
            previousMap.set(key, {
                key,
                id: String(entry.id),
                tmdbId: entry.tmdbId ? String(entry.tmdbId) : "",
                title: entry.title,
                poster: entry.poster,
                episodeCode: entry.episodeCode,
                season: entry.seasonNum,
                episode: entry.episodeNum,
                airDate: entry.airDate,
                episodeName: entry.episodeTitle || "",
                read: previous ? !!previous.read : false,
            });
        });

    if (newlyDiscoveredCount > 0) {
        traktEpisodeNotifications = [...previousMap.values()]
            .sort((a, b) => new Date(b.airDate || 0).getTime() - new Date(a.airDate || 0).getTime())
            .slice(0, 100);
        saveTraktEpisodeNotifications();
        showToast(`🆕 ${newlyDiscoveredCount} new episodes appeared in your Trakt calendar`);
    }

    if (newlyDiscoveredEntries.length > 0) {
        processAutoDownloadEpisodes(newlyDiscoveredEntries);
    }
    return newlyDiscoveredCount;
}

async function pollTraktEpisodeNotifications() {
    if (!traktConfig?.clientId || !traktConfig?.accessToken) return;
    try {
        const entries = await fetchTraktCalendarEntries();
        syncTraktCalendarEpisodeNotifications(entries);
        const now = Date.now();
        processAutoDownloadEpisodes(
            entries.filter(
                (entry) =>
                    entry?.mediaType === "tv" &&
                    entry?.episodeCode &&
                    entry?.airDate &&
                    new Date(entry.airDate).getTime() <= now,
            ),
        );
        await retryPendingAutoDownloads(entries);
    } catch (e) {}
}

function startTraktEpisodeNotificationPolling() {
    if (traktEpisodeNotificationPollTimer) {
        clearInterval(traktEpisodeNotificationPollTimer);
        traktEpisodeNotificationPollTimer = null;
    }
    if (!traktConfig?.clientId || !traktConfig?.accessToken) return;
    pollTraktEpisodeNotifications();
    traktEpisodeNotificationPollTimer = setInterval(pollTraktEpisodeNotifications, 15 * 60 * 1000);
}

function getAutoDownloadProfile(entry) {
    const isAnime =
        entry?.originalLanguage === "ja" && Array.isArray(entry.genreIds) && entry.genreIds.includes(16);
    return autoDownloadConfig.profiles[isAnime ? "anime" : "series"];
}

function getAutoEpisodeKey(entry) {
    return entry.autoDownloadKey || `trakt_${entry.id}_${entry.episodeCode}_${entry.airDateDay || ""}`;
}

function splitAutoKeywords(value) {
    return String(value || "")
        .split(",")
        .map((part) => part.trim().toLowerCase())
        .filter(Boolean);
}

function getAutoTitleTokens(title) {
    const genericWords = new Set([
        "the",
        "a",
        "an",
        "and",
        "of",
        "to",
        "in",
        "on",
        "show",
        "series",
        "season",
        "episode",
    ]);
    return String(title || "")
        .toLowerCase()
        .split(/[^a-z0-9]+/i)
        .filter((word) => word.length >= 3 && !genericWords.has(word));
}

function getReleaseResolutionRank(name) {
    if (/\b(2160p|4k|uhd)\b/i.test(name || "")) return 2160;
    if (/\b1080p\b/i.test(name || "")) return 1080;
    if (/\b720p\b/i.test(name || "")) return 720;
    if (/\b480p\b/i.test(name || "")) return 480;
    return 0;
}

function autoEpisodeCodeMatches(name, episodeCode) {
    const normalizedName = String(name || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
    const match = String(episodeCode || "")
        .toUpperCase()
        .match(/^S(\d{2})E(\d{2})$/);
    if (!match) return false;
    const normalizedCode = `S${match[1]}E${match[2]}`;
    const oneXCode = `${Number(match[1])}X${match[2]}`;
    return normalizedName.includes(normalizedCode) || normalizedName.includes(oneXCode);
}

function autoEpisodeMatchesRelease(name, entry) {
    if (autoEpisodeCodeMatches(name, entry.episodeCode)) return true;
    const isAnime =
        entry?.originalLanguage === "ja" && Array.isArray(entry.genreIds) && entry.genreIds.includes(16);
    const episodeMatch = String(entry.episodeCode || "").match(/^S\d{2}E(\d{2})$/i);
    if (!isAnime || !episodeMatch) return false;
    const episodeNumber = String(Number(episodeMatch[1]));
    return new RegExp(`(^|[^a-z0-9])0?${episodeNumber}([^a-z0-9]|$)`, "i").test(String(name || ""));
}

function getAutoDownloadCandidates(results, entry, profile) {
    const minResolution = Number.parseInt(profile.resolution, 10) || 0;
    const minSizeGb = Number(profile.minSizeGb) || 0;
    const minSizeBytes = minSizeGb * 1024 * 1024 * 1024;
    const audioKeywords = splitAutoKeywords(profile.audioKeywords);
    const subtitleKeywords = splitAutoKeywords(profile.subtitleKeywords);
    const preferredSites = splitAutoKeywords(profile.preferredSites);
    const titleWords = getAutoTitleTokens(entry.title);

    return (Array.isArray(results) ? results : [])
        .filter((item) => {
            const name = String(item.fileName || "");
            const link = String(item.fileUrl || "")
                .trim()
                .toLowerCase();
            if (!(link.startsWith("magnet:") || link.endsWith(".torrent") || link.includes(".torrent?")))
                return false;
            if ((item.siteUrl || "").toLowerCase().includes("limetorrents")) return false;
            if (!isVideoTorrentItem(item) || !autoEpisodeMatchesRelease(name, entry)) return false;
            if (!titleWords.some((word) => name.toLowerCase().includes(word))) return false;
            if (minResolution && getReleaseResolutionRank(name) < minResolution) return false;
            if (minSizeBytes && (Number(item.fileSize) || 0) < minSizeBytes) return false;
            const lowerName = name.toLowerCase();
            if (audioKeywords.length && !audioKeywords.some((keyword) => lowerName.includes(keyword)))
                return false;
            if (subtitleKeywords.length && !subtitleKeywords.every((keyword) => lowerName.includes(keyword)))
                return false;
            return true;
        })
        .sort((a, b) => {
            const aSite = extractTorrentSiteName(a).toLowerCase();
            const bSite = extractTorrentSiteName(b).toLowerCase();
            const aSourceRank = preferredSites.findIndex((site) => aSite.includes(site));
            const bSourceRank = preferredSites.findIndex((site) => bSite.includes(site));
            const aRank = aSourceRank < 0 ? Number.MAX_SAFE_INTEGER : aSourceRank;
            const bRank = bSourceRank < 0 ? Number.MAX_SAFE_INTEGER : bSourceRank;
            if (aRank !== bRank) return aRank - bRank;
            const resolutionDifference =
                getReleaseResolutionRank(b.fileName) - getReleaseResolutionRank(a.fileName);
            if (resolutionDifference) return resolutionDifference;
            return (Number(b.nbSeeders) || 0) - (Number(a.nbSeeders) || 0);
        });
}

async function createQbitSessionOptions() {
    const fetchOptions = qbitConfig.username && qbitConfig.password ? { credentials: "include" } : {};
    if (qbitConfig.username && qbitConfig.password) {
        const loginBody = new URLSearchParams();
        loginBody.append("username", qbitConfig.username);
        loginBody.append("password", qbitConfig.password);
        const loginResponse = await fetch(`${qbitConfig.url.replace(/\/+$/, "")}/api/v2/auth/login`, {
            method: "POST",
            body: loginBody,
            ...fetchOptions,
        });
        if (!loginResponse.ok) throw new Error("Could not sign in to qBittorrent.");
    }
    return fetchOptions;
}

async function searchQbitForAutoDownload(query, fetchOptions) {
    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    const startBody = new URLSearchParams();
    startBody.append("pattern", query);
    startBody.append("plugins", "enabled");
    startBody.append("category", "all");
    const startResponse = await fetch(`${baseUrl}/api/v2/search/start`, {
        method: "POST",
        body: startBody,
        ...fetchOptions,
    });
    if (!startResponse.ok) throw new Error("Could not start searching qBittorrent engines.");

    const startData = await startResponse.json();
    if (startData.id === undefined || startData.id === null)
        throw new Error("qBittorrent did not return a search job ID.");
    const searchId = startData.id;
    let results = [];
    try {
        for (let attempt = 0; attempt < 15; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            const response = await fetch(
                `${baseUrl}/api/v2/search/results?id=${encodeURIComponent(searchId)}&limit=100&offset=0`,
                fetchOptions,
            );
            if (!response.ok) throw new Error("Could not read qBittorrent search results.");
            const data = await response.json();
            results = data.results || [];
            if (data.status !== "Running") break;
        }
    } finally {
        const stopBody = new URLSearchParams();
        stopBody.append("id", searchId);
        await fetch(`${baseUrl}/api/v2/search/stop`, {
            method: "POST",
            body: stopBody,
            ...fetchOptions,
        }).catch(() => {});
    }
    return results;
}

async function isEpisodeAlreadyInQbit(entry, fetchOptions) {
    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    const response = await fetch(`${baseUrl}/api/v2/torrents/info?filter=all`, fetchOptions);
    if (!response.ok) throw new Error("Could not check current qBittorrent downloads.");
    const torrents = await response.json();
    const titleWords = getAutoTitleTokens(entry.title)
        .filter((word) => word.length >= 4)
        .slice(0, 3);
    return torrents.some((torrent) => {
        const name = String(torrent.name || "").toLowerCase();
        return (
            autoEpisodeMatchesRelease(name, entry) &&
            titleWords.length > 0 &&
            titleWords.every((word) => name.includes(word))
        );
    });
}

async function addAutoDownloadToQbit(candidate, fetchOptions) {
    const body = new URLSearchParams();
    body.append("urls", String(candidate.fileUrl || "").trim());
    body.append("sequentialDownload", String(qbitDownloadPreferences.sequentialDownload));
    body.append("firstLastPiecePrio", String(qbitDownloadPreferences.firstLastPiecePrio));
    const response = await fetch(`${qbitConfig.url.replace(/\/+$/, "")}/api/v2/torrents/add`, {
        method: "POST",
        body,
        ...fetchOptions,
    });
    if (!response.ok) throw new Error("qBittorrent rejected the download result.");
    const resultText = (await response.text()).trim();
    if (/^fails?\.?$/i.test(resultText)) throw new Error("qBittorrent could not add the torrent link.");
}

async function approvePendingAutoDownload(key) {
    try {
        key = decodeURIComponent(key);
    } catch (error) {
        return;
    }
    const pending = autoDownloadHistory[key];
    if (!pending || pending.state !== "waiting_approval" || !pending.candidate?.fileUrl) {
        showToast("The download is no longer waiting for approval");
        return;
    }
    try {
        const fetchOptions = await createQbitSessionOptions();
        await addAutoDownloadToQbit(pending.candidate, fetchOptions);
        autoDownloadHistory[key] = {
            ...pending,
            state: "added",
            updatedAt: Date.now(),
        };
        saveAutoDownloadHistory();
        showToast(`Started download: ${pending.title || pending.release || "Torrent"}`);
        if (typeof fetchAndRenderQbitDownloads === "function") {
            await fetchAndRenderQbitDownloads(false);
        }
    } catch (error) {
        showToast(error?.message || "Could not start the download");
    }
}

function declinePendingAutoDownload(key) {
    try {
        key = decodeURIComponent(key);
    } catch (error) {
        return;
    }
    const pending = autoDownloadHistory[key];
    if (!pending) return;
    autoDownloadHistory[key] = {
        ...pending,
        state: "declined",
        updatedAt: Date.now(),
    };
    saveAutoDownloadHistory();
    showToast("Download declined");
    if (typeof fetchAndRenderQbitDownloads === "function") {
        fetchAndRenderQbitDownloads(false);
    }
}

async function processAutoDownloadEpisode(entry) {
    const key = getAutoEpisodeKey(entry);
    const current = autoDownloadHistory[key];
    const now = Date.now();
    if (
        !key ||
        autoDownloadConfig.mode === "off" ||
        !qbitConfig.enabled ||
        !traktConfig?.clientId ||
        !traktConfig?.accessToken
    )
        return;
    if (autoDownloadActiveJobs.has(key)) return;
    if (
        current?.state === "added" ||
        current?.state === "already_present" ||
        current?.state === "declined" ||
        current?.state === "waiting_approval"
    )
        return;
    if (current?.state === "not_found" && now - Number(current.updatedAt || 0) < 30 * 60 * 1000) return;

    autoDownloadActiveJobs.add(key);
    autoDownloadHistory[key] = {
        state: "searching",
        updatedAt: now,
        title: entry.title,
        episodeCode: entry.episodeCode,
    };
    saveAutoDownloadHistory();
    try {
        const profile = getAutoDownloadProfile(entry);
        const fetchOptions = await createQbitSessionOptions();
        if (await isEpisodeAlreadyInQbit(entry, fetchOptions)) {
            autoDownloadHistory[key] = {
                state: "already_present",
                updatedAt: Date.now(),
                title: entry.title,
                episodeCode: entry.episodeCode,
            };
            saveAutoDownloadHistory();
            return;
        }

        const isAnime =
            entry.originalLanguage === "ja" && Array.isArray(entry.genreIds) && entry.genreIds.includes(16);
        const animeEpisodeNumber = String(
            Number(String(entry.episodeCode).match(/^S\d{2}E(\d{2})$/i)?.[1]) || "",
        );
        const query = `${entry.title} ${isAnime ? animeEpisodeNumber : entry.episodeCode}`;
        const results = await searchQbitForAutoDownload(query, fetchOptions);
        const candidate = getAutoDownloadCandidates(results, entry, profile)[0];
        if (!candidate) {
            autoDownloadHistory[key] = {
                state: "not_found",
                updatedAt: Date.now(),
                title: entry.title,
                episodeCode: entry.episodeCode,
            };
            saveAutoDownloadHistory();
            if (current?.state !== "not_found") {
                showToast(
                    `No release matched ${entry.title} ${entry.episodeCode}; I will search again later`,
                );
            }
            return;
        }

        const name = String(candidate.fileName || "Untitled Release");
        const site = extractTorrentSiteName(candidate);
        if (autoDownloadConfig.mode === "confirm") {
            const detectedSubs = splitAutoKeywords(profile.subtitleKeywords).filter((keyword) =>
                name.toLowerCase().includes(keyword),
            );
            const subtitleSummary = detectedSubs.length
                ? detectedSubs.join(", ")
                : "Not clearly specified in the release name";
            autoDownloadHistory[key] = {
                state: "waiting_approval",
                updatedAt: Date.now(),
                title: entry.title,
                episodeCode: entry.episodeCode,
                release: name,
                site,
                candidate: {
                    fileUrl: String(candidate.fileUrl || ""),
                    fileName: name,
                    site,
                    resolution: extractVideoResolution(name),
                    audio: profile.audioKeywords || extractAudioSystem(name),
                    subtitles: subtitleSummary,
                },
            };
            saveAutoDownloadHistory();
            if (typeof fetchAndRenderQbitDownloads === "function" && currentMediaType === "downloads") {
                await fetchAndRenderQbitDownloads(false);
            }
            showToast(`Waiting for approval: ${entry.title} ${entry.episodeCode}`);
            return;
        }

        await addAutoDownloadToQbit(candidate, fetchOptions);
        autoDownloadHistory[key] = {
            state: "added",
            updatedAt: Date.now(),
            title: entry.title,
            episodeCode: entry.episodeCode,
            release: name,
            site,
        };
        saveAutoDownloadHistory();
        showToast(`⬇️ Added ${entry.title} ${entry.episodeCode} to qBittorrent`);
    } catch (error) {
        autoDownloadHistory[key] = {
            state: "error",
            updatedAt: Date.now(),
            title: entry.title,
            episodeCode: entry.episodeCode,
            error: error?.message || "Unknown error",
        };
        saveAutoDownloadHistory();
        showToast(error?.message || `Could not automatically download ${entry.title} ${entry.episodeCode}`);
    } finally {
        autoDownloadActiveJobs.delete(key);
    }
}

function processAutoDownloadEpisodes(entries) {
    (Array.isArray(entries) ? entries : []).forEach((entry) => {
        if (entry.mediaType !== "tv" || !entry.episodeCode) return;
        const key = getAutoEpisodeKey(entry);
        if (!key || autoDownloadQueuedKeys.has(key) || autoDownloadActiveJobs.has(key)) return;
        autoDownloadQueuedKeys.add(key);
        autoDownloadQueue.push(entry);
    });
    runAutoDownloadQueue();
}

async function runAutoDownloadQueue() {
    if (autoDownloadQueueRunning) return;
    autoDownloadQueueRunning = true;
    try {
        while (autoDownloadQueue.length > 0) {
            const entry = autoDownloadQueue.shift();
            const key = getAutoEpisodeKey(entry);
            autoDownloadQueuedKeys.delete(key);
            await processAutoDownloadEpisode(entry);
        }
    } finally {
        autoDownloadQueueRunning = false;
    }
}

async function retryPendingAutoDownloads(entries) {
    if (autoDownloadConfig.mode === "off") return;
    const now = Date.now();
    const pending = new Map(
        (Array.isArray(entries) ? entries : []).map((entry) => [getAutoEpisodeKey(entry), entry]),
    );
    const retryable = Object.entries(autoDownloadHistory)
        .filter(
            ([, state]) =>
                ["not_found", "error"].includes(state?.state) &&
                now - Number(state.updatedAt || 0) >= 30 * 60 * 1000,
        )
        .map(([key]) => pending.get(key))
        .filter(Boolean);
    processAutoDownloadEpisodes(retryable);
}

async function refreshQbitDownloadsAndAutoSearch() {
    qbitDownloadsFilter = "all";

    if (typeof fetchAndRenderQbitDownloads === "function") {
        await fetchAndRenderQbitDownloads(false);
    }

    if (
        autoDownloadConfig.mode === "off" ||
        !qbitConfig.enabled ||
        !traktConfig?.clientId ||
        !traktConfig?.accessToken ||
        typeof fetchTraktCalendarEntries !== "function"
    ) {
        showToast("Downloads refreshed");
        return;
    }

    showToast("Refreshing automatic download search...");
    try {
        const entries = await fetchTraktCalendarEntries();
        syncTraktCalendarEpisodeNotifications(entries);

        let changed = false;
        Object.entries(autoDownloadHistory).forEach(([key, state]) => {
            if (["not_found", "error", "declined"].includes(state?.state)) {
                delete autoDownloadHistory[key];
                changed = true;
            }
        });
        if (changed) saveAutoDownloadHistory();

        const airedEntries = entries.filter(
            (entry) =>
                entry?.mediaType === "tv" &&
                entry?.episodeCode &&
                entry?.airDate &&
                new Date(entry.airDate).getTime() <= Date.now(),
        );
        processAutoDownloadEpisodes(airedEntries);

        if (typeof fetchAndRenderQbitDownloads === "function") {
            await fetchAndRenderQbitDownloads(false);
        }
    } catch (error) {
        showToast(error?.message || "Could not refresh automatic downloads");
    }
}
