/* TorrentHub PRO: 04-qbittorrent-core.js | Load in numbered order. */
function loadQbitConfig() {
    try {
        const raw = localStorage.getItem("torrenthub_qbit_v1");
        if (raw) {
            return {
                enabled: true,
                url: "http://127.0.0.1:8080",
                username: "",
                password: "",
                ...JSON.parse(raw),
            };
        }
    } catch (e) {}
    return { enabled: true, url: "http://127.0.0.1:8080", username: "", password: "" };
}

function loadQbitDownloadPreferences() {
    try {
        const saved = JSON.parse(localStorage.getItem(QBIT_DOWNLOAD_PREFERENCES_STORAGE_KEY) || "null");
        return {
            sequentialDownload:
                typeof saved?.sequentialDownload === "boolean" ? saved.sequentialDownload : true,
            firstLastPiecePrio:
                typeof saved?.firstLastPiecePrio === "boolean" ? saved.firstLastPiecePrio : false,
        };
    } catch (error) {
        console.warn("Could not read qBittorrent download preferences.", error);
        return { sequentialDownload: true, firstLastPiecePrio: false };
    }
}

function loadQbitPosterCache() {
    try {
        const saved = JSON.parse(localStorage.getItem(QBIT_POSTER_CACHE_STORAGE_KEY) || "{}");
        return saved && typeof saved === "object" && !Array.isArray(saved)
            ? new Map(Object.entries(saved).filter(([, value]) => typeof value === "string"))
            : new Map();
    } catch (error) {
        console.warn("Could not read the qBittorrent poster cache.", error);
        return new Map();
    }
}

function saveQbitPosterCache() {
    const entries = Array.from(qbitPosterCache.entries()).slice(-250);
    qbitPosterCache = new Map(entries);
    try {
        localStorage.setItem(
            QBIT_POSTER_CACHE_STORAGE_KEY,
            JSON.stringify(Object.fromEntries(qbitPosterCache)),
        );
    } catch (error) {
        console.warn("Could not save the qBittorrent poster cache.", error);
    }
}

function updateQbitDownloadPreference(name, enabled) {
    if (!["sequentialDownload", "firstLastPiecePrio"].includes(name) || typeof enabled !== "boolean") return;
    const nextPreferences = { ...qbitDownloadPreferences, [name]: enabled };
    try {
        localStorage.setItem(QBIT_DOWNLOAD_PREFERENCES_STORAGE_KEY, JSON.stringify(nextPreferences));
        qbitDownloadPreferences = nextPreferences;
        showToast("New-download preference saved");
    } catch (error) {
        console.warn("Could not save qBittorrent download preferences.", error);
        showToast("Could not save the download preference");
        if (currentMediaType === "downloads") renderQbitDownloadsDashboard();
    }
}

function getQbitPosterSearchTitle(name) {
    return String(name || "")
        .replace(/\[[^\]]*\]|\([^)]*\)/g, " ")
        .replace(/\.(mkv|mp4|avi|mov|wmv|flv|webm|m4v|ts|m2ts|mpg|mpeg|vob|3gp|ogv)$/i, " ")
        .replace(
            /\b(?:s\d{1,2}e\d{1,3}|s\d{1,2}|season\s*\d+|episode\s*\d+|2160p|1080p|720p|480p|4k|uhd|hdr10?\+?|dv|dolby[\s._-]?vision|bluray|blu[\s._-]?ray|bdrip|brrip|web[\s._-]?dl|webrip|hdtv|dvdrip|remux|x264|x265|h264|h265|hevc|av1|xvid|divx)\b.*$/i,
            " ",
        )
        .replace(/\b(?:19|20)\d{2}\b/g, " ")
        .replace(/[._]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function queueQbitPosterLookups(torrents) {
    if (!tmdbApiKey) return;
    for (const torrent of torrents) {
        const query = getQbitPosterSearchTitle(torrent.name);
        const key = query.toLowerCase();
        if (
            query.length < 2 ||
            qbitPosterCache.has(key) ||
            qbitPosterLookupPending.has(key) ||
            Date.now() < (qbitPosterLookupRetryAfter.get(key) || 0)
        )
            continue;
        qbitPosterLookupPending.add(key);
        qbitPosterLookupQueue.push({ key, query });
    }
    if (!qbitPosterLookupRunning && qbitPosterLookupQueue.length) {
        processQbitPosterLookupQueue();
    }
}

async function processQbitPosterLookupQueue() {
    if (qbitPosterLookupRunning) return;
    qbitPosterLookupRunning = true;
    try {
        while (qbitPosterLookupQueue.length) {
            const batch = qbitPosterLookupQueue.splice(0, 3);
            await Promise.all(
                batch.map(async ({ key, query }) => {
                    try {
                        const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(tmdbApiKey)}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US`;
                        const response = await fetch(url);
                        if (!response.ok)
                            throw new Error(`TMDB poster lookup failed (HTTP ${response.status}).`);
                        const data = await response.json();
                        const match = (Array.isArray(data.results) ? data.results : []).find(
                            (item) =>
                                (item.media_type === "movie" || item.media_type === "tv") && item.poster_path,
                        );
                        qbitPosterCache.set(
                            key,
                            match ? `https://image.tmdb.org/t/p/w185${match.poster_path}` : "",
                        );
                        qbitPosterLookupRetryAfter.delete(key);
                    } catch (error) {
                        qbitPosterLookupRetryAfter.set(key, Date.now() + 5 * 60 * 1000);
                        console.warn(`Could not find a poster for "${query}".`, error);
                    } finally {
                        qbitPosterLookupPending.delete(key);
                    }
                }),
            );
            saveQbitPosterCache();
            if (currentMediaType === "downloads") renderQbitDownloadsDashboard();
            if (qbitPosterLookupQueue.length) await new Promise((resolve) => setTimeout(resolve, 300));
        }
    } finally {
        qbitPosterLookupRunning = false;
        if (qbitPosterLookupQueue.length) processQbitPosterLookupQueue();
    }
}

function saveQbitSettings() {
    const enabled = document.getElementById("qbitEnabledInput").checked;
    const url = (document.getElementById("qbitUrlInput").value.trim() || "http://127.0.0.1:8080").replace(
        /\/+$/,
        "",
    );
    const username = document.getElementById("qbitUserInput").value.trim();
    const password = document.getElementById("qbitPassInput").value;

    qbitConfig = { enabled, url, username, password };
    localStorage.setItem("torrenthub_qbit_v1", JSON.stringify(qbitConfig));
    scheduleSyncToLocalFile();
    updateQbitIndicator();
    closeQbitModal();
    showToast(enabled ? "qBittorrent connection saved and enabled" : "qBittorrent connection disabled");
}

function openQbitModal() {
    document.getElementById("qbitEnabledInput").checked = !!qbitConfig.enabled;
    document.getElementById("qbitUrlInput").value = qbitConfig.url || "http://127.0.0.1:8080";
    document.getElementById("qbitUserInput").value = qbitConfig.username || "";
    document.getElementById("qbitPassInput").value = qbitConfig.password || "";
    const modal = document.getElementById("qbitModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeQbitModal() {
    const modal = document.getElementById("qbitModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function openQbitWebUi() {
    const url =
        document.getElementById("qbitUrlInput")?.value.trim() || qbitConfig.url || "http://127.0.0.1:8080";
    window.open(url, "_blank", "noopener,noreferrer");
}

function updateQbitIndicator() {
    const dot = document.getElementById("qbitStatusDot");
    if (!dot) return;
    dot.className = qbitConfig.enabled
        ? "w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"
        : "w-2 h-2 rounded-full bg-slate-500";
}

function stopDownloadsPolling() {
    if (qbitDownloadsPollTimer) {
        clearInterval(qbitDownloadsPollTimer);
        qbitDownloadsPollTimer = null;
    }
}

function updateDownloadsBadges(count) {
    const navBadge = document.getElementById("downloadsCountBadge");
    const tabBadge = document.getElementById("tabDownloadsCount");
    if (navBadge) navBadge.textContent = count;
    if (tabBadge) tabBadge.textContent = `(${count})`;
}

function formatEtaSeconds(seconds) {
    if (seconds === undefined || seconds === null || seconds < 0 || seconds >= 8640000) return "∞";
    if (seconds === 0) return "0s";
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

function translateTorrentState(state) {
    const map = {
        downloading: {
            label: "Loading...",
            cls: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
            bar: "from-cyan-500 to-indigo-500",
        },
        forcedDL: {
            label: "Force Download",
            cls: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
            bar: "from-cyan-500 to-indigo-500",
        },
        metaDL: {
            label: "Fetching Metadata",
            cls: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40",
            bar: "from-indigo-500 to-purple-500",
        },
        stalledDL: {
            label: "Waiting for Sources (Stalled)",
            cls: "bg-amber-500/20 text-amber-300 border-amber-500/40",
            bar: "from-amber-500 to-orange-500",
        },
        queuedDL: {
            label: "Queued",
            cls: "bg-slate-700/60 text-slate-300 border-slate-600",
            bar: "from-slate-500 to-slate-400",
        },
        pausedDL: {
            label: "Paused",
            cls: "bg-slate-800 text-slate-400 border-slate-700",
            bar: "from-slate-600 to-slate-500",
        },
        stoppedDL: {
            label: "Stopped",
            cls: "bg-slate-800 text-slate-400 border-slate-700",
            bar: "from-slate-600 to-slate-500",
        },
        uploading: {
            label: "Complete (Seeding)",
            cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
            bar: "from-emerald-500 to-teal-400",
        },
        forcedUP: {
            label: "Complete (Seeding)",
            cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
            bar: "from-emerald-500 to-teal-400",
        },
        pausedUP: {
            label: "Complete (Stopped)",
            cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
            bar: "from-emerald-500 to-teal-400",
        },
        stoppedUP: {
            label: "Complete (Stopped)",
            cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
            bar: "from-emerald-500 to-teal-400",
        },
        checkingUP: {
            label: "Checking Files",
            cls: "bg-purple-500/20 text-purple-300 border-purple-500/40",
            bar: "from-purple-500 to-indigo-500",
        },
        checkingDL: {
            label: "Checking Files",
            cls: "bg-purple-500/20 text-purple-300 border-purple-500/40",
            bar: "from-purple-500 to-indigo-500",
        },
        error: {
            label: "Download error",
            cls: "bg-rose-500/20 text-rose-300 border-rose-500/40",
            bar: "from-rose-600 to-red-500",
        },
        missingFiles: {
            label: "Missing Files",
            cls: "bg-rose-500/20 text-rose-300 border-rose-500/40",
            bar: "from-rose-600 to-red-500",
        },
    };
    return (
        map[state] || {
            label: state || "Unknown",
            cls: "bg-slate-800 text-slate-300 border-slate-700",
            bar: "from-indigo-500 to-cyan-500",
        }
    );
}

async function showDownloadsView() {
    setFeaturedCarouselVisibility(false);
    ["catalogSearchControls", "catalogTypeFilters", "torrentSitesSection", "catalogFilters"].forEach((id) => {
        document.getElementById(id)?.classList.add("hidden");
    });
    currentMediaType = "downloads";
    ["tmdb", "imdb", "rt", "favorites", "downloads", "trakt-calendar"].forEach((t) => {
        const btn = document.getElementById(`tab-${t}`);
        if (!btn) return;
        btn.className =
            t === "downloads"
                ? "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition bg-cyan-600 text-white flex items-center gap-1.5"
                : "px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition text-slate-400 hover:text-white flex items-center gap-1.5";
    });

    document.getElementById("loadMoreSectionsWrap").classList.add("hidden");
    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("resultsHeading").textContent = "Download Manager (qBittorrent Downloads)";
    document.getElementById("resultsCount").innerHTML =
        `<button type="button" onclick="refreshQbitDownloadsAndAutoSearch()" class="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700/50 hover:text-cyan-300 hover:border-cyan-500/50 transition">Refresh</button>`;

    stopDownloadsPolling();
    await fetchAndRenderQbitDownloads(true);
    qbitDownloadsPollTimer = setInterval(() => {
        if (currentMediaType === "downloads") {
            fetchAndRenderQbitDownloads(false);
        } else {
            stopDownloadsPolling();
        }
    }, 2500);
}

function setDownloadsSubFilter(filterKey) {
    qbitDownloadsFilter = filterKey;
    renderQbitDownloadsDashboard();
}

async function fetchAndRenderQbitDownloads(showLoader = false) {
    const grid = document.getElementById("postersGrid");
    const loading = document.getElementById("loadingState");

    if (!qbitConfig.enabled) {
        if (loading) loading.classList.add("hidden");
        grid.className = "block";
        grid.innerHTML = `
        <div class="glass rounded-2xl p-8 text-center space-y-4 border border-slate-800">
            <div class="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
                <i data-lucide="download-cloud" class="w-7 h-7"></i>
            </div>
            <h3 class="text-lg font-extrabold text-white">qBittorrent is not connected</h3>
            <p class="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">Connect to the qBittorrent Web UI to monitor download progress, speed, and remaining time here.</p>
            <button type="button" onclick="openQbitModal()" class="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-extrabold transition">
                Open qBittorrent Settings
            </button>
            <button type="button" onclick="openAutoDownloadSettings()" class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs sm:text-sm font-bold transition">
                Download Rule Settings
            </button>
        </div>
    `;
        lucide.createIcons();
        return;
    }

    if (showLoader && loading) {
        grid.innerHTML = "";
        loading.classList.remove("hidden");
    }

    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    try {
        const fetchOpts = qbitConfig.username && qbitConfig.password ? { credentials: "include" } : {};
        let res = await fetch(`${baseUrl}/api/v2/torrents/info?sort=added_on&reverse=true`, fetchOpts);

        if (res.status === 403 && qbitConfig.username && qbitConfig.password) {
            const loginBody = new URLSearchParams();
            loginBody.append("username", qbitConfig.username);
            loginBody.append("password", qbitConfig.password);
            await fetch(`${baseUrl}/api/v2/auth/login`, {
                method: "POST",
                body: loginBody,
                ...fetchOpts,
            });
            res = await fetch(`${baseUrl}/api/v2/torrents/info?sort=added_on&reverse=true`, fetchOpts);
        }

        if (!res.ok) throw new Error("Failed to fetch torrents");
        const list = await res.json();
        qbitTorrentsCache = Array.isArray(list) ? list : [];
        updateDownloadsBadges(qbitTorrentsCache.length);
        if (loading) loading.classList.add("hidden");
        renderQbitDownloadsDashboard();
    } catch (err) {
        if (loading) loading.classList.add("hidden");
        grid.className = "block";
        grid.innerHTML = `
        <div class="glass rounded-2xl p-8 text-center space-y-3 border border-rose-500/30">
            <h3 class="text-base sm:text-lg font-extrabold text-rose-300">Could not load downloads from qBittorrent</h3>
            <p class="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">Make sure the application is running <span class="font-en text-slate-200">qBittorrent</span> and enable <span class="font-en text-slate-200">Web UI</span> at <span dir="ltr" class="font-en text-cyan-300">${escapeHTML(baseUrl)}</span>.</p>
            <div class="flex items-center justify-center gap-2 pt-2">
                <button type="button" onclick="fetchAndRenderQbitDownloads(true)" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition">Retry</button>
                <button type="button" onclick="openQbitModal()" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-xs font-extrabold text-slate-950 transition">Connection Settings</button>
                <button type="button" onclick="openAutoDownloadSettings()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-200 transition">Download Rules</button>
            </div>
        </div>
    `;
    }
}

function renderQbitDownloadsDashboard() {
    const grid = document.getElementById("postersGrid");
    if (!grid) return;
    grid.className = "space-y-4";

    const totalDlSpeed = qbitTorrentsCache.reduce((sum, t) => sum + (Number(t.dlspeed) || 0), 0);
    const totalUpSpeed = qbitTorrentsCache.reduce((sum, t) => sum + (Number(t.upspeed) || 0), 0);
    const activeCount = qbitTorrentsCache.filter((t) =>
        ["downloading", "forcedDL", "metaDL", "stalledDL", "queuedDL"].includes(t.state),
    ).length;
    const completedCount = qbitTorrentsCache.filter((t) => (Number(t.progress) || 0) >= 1).length;

    const filteredList = qbitTorrentsCache.filter((t) => {
        const prog = Number(t.progress) || 0;
        if (qbitDownloadsFilter === "active")
            return prog < 1 && !["pausedDL", "stoppedDL", "pausedUP", "stoppedUP"].includes(t.state);
        if (qbitDownloadsFilter === "completed") return prog >= 1;
        if (qbitDownloadsFilter === "paused")
            return ["pausedDL", "stoppedDL", "pausedUP", "stoppedUP"].includes(t.state);
        return true;
    });
    const autoModeLabel =
        {
            off: "Stopped",
            confirm: "Waiting for your approval",
            automatic: "Automatic",
        }[autoDownloadConfig.mode] || "Stopped";
    const pendingAutoDownloads = Object.entries(autoDownloadHistory)
        .filter(([, item]) => item?.state === "waiting_approval")
        .sort((a, b) => Number(b[1]?.updatedAt || 0) - Number(a[1]?.updatedAt || 0));
    const pendingHtml = pendingAutoDownloads.length
        ? `<div class="glass rounded-2xl p-4 border border-amber-500/30 space-y-3">
            <div class="flex items-center justify-between gap-3">
                <div class="text-sm font-extrabold text-amber-300">Waiting for download approval</div>
                <span class="text-xs text-slate-400">${pendingAutoDownloads.length} pending</span>
            </div>
            ${pendingAutoDownloads
                .map(([key, item]) => {
                    const safeKey = encodeURIComponent(key);
                    return `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <div class="min-w-0">
                            <div dir="ltr" class="text-sm font-bold text-white font-en break-words">${escapeHTML(item.title || "Torrent")} ${escapeHTML(item.episodeCode || "")}</div>
                            <div dir="ltr" class="mt-1 text-xs text-slate-400 font-en break-words">${escapeHTML(item.release || item.candidate?.fileName || "Release found")}</div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <button type="button" onclick="approvePendingAutoDownload('${safeKey}')" class="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95">
                                <i data-lucide="play" class="w-3.5 h-3.5"></i><span>Start</span>
                            </button>
                            <button type="button" onclick="declinePendingAutoDownload('${safeKey}')" class="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold transition active:scale-95">Decline</button>
                        </div>
                    </div>`;
                })
                .join("")}
        </div>`
        : "";

    const summaryHtml = `
    <div class="glass rounded-2xl p-4 border border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm">
            <div class="flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-xl">
                <i data-lucide="arrow-down" class="w-4 h-4 text-cyan-400"></i>
                <span class="text-slate-400">Speed:</span>
                <span class="font-en font-extrabold text-cyan-300">${formatBytesSize(totalDlSpeed)}/s</span>
            </div>
            <div class="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
                <i data-lucide="arrow-up" class="w-4 h-4 text-emerald-400"></i>
                <span class="text-slate-400">Upload:</span>
                <span class="font-en font-extrabold text-emerald-300">${formatBytesSize(totalUpSpeed)}/s</span>
            </div>
            <span class="text-xs text-slate-400">Active: <strong class="text-white font-en">${activeCount}</strong></span>
            <span class="text-xs text-slate-400">Completed: <strong class="text-emerald-400 font-en">${completedCount}</strong></span>
            <span class="text-xs text-slate-400">Automatic Downloads: <strong class="${autoDownloadConfig.mode === "automatic" ? "text-emerald-300" : autoDownloadConfig.mode === "confirm" ? "text-amber-300" : "text-slate-300"}">${autoModeLabel}</strong></span>
        </div>

        <div class="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex-wrap">
        <button type="button" onclick="openAutoDownloadSettings()" class="px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 transition flex items-center gap-1">
            <i data-lucide="settings-2" class="w-3.5 h-3.5"></i>
            <span>Download Rules</span>
        </button>
            <button type="button" onclick="setDownloadsSubFilter('all')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${qbitDownloadsFilter === "all" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}">All (${qbitTorrentsCache.length})</button>
            <button type="button" onclick="setDownloadsSubFilter('active')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${qbitDownloadsFilter === "active" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"}">Loading...</button>
            <button type="button" onclick="setDownloadsSubFilter('completed')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${qbitDownloadsFilter === "completed" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">Completed (${completedCount})</button>
            <button type="button" onclick="setDownloadsSubFilter('paused')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${qbitDownloadsFilter === "paused" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-white"}">Paused</button>
        </div>
    </div>
    ${pendingHtml}
`;

    if (filteredList.length === 0) {
        grid.innerHTML =
            summaryHtml +
            `
        <div class="glass rounded-2xl p-10 text-center text-slate-400 text-sm">
            No torrents in this category right now.
        </div>
    `;
        lucide.createIcons();
        return;
    }

    const cardsHtml = filteredList
        .map((t) => {
            const progressPct = Math.min(100, Math.max(0, (Number(t.progress) || 0) * 100)).toFixed(1);
            const stateInfo = translateTorrentState(t.state);
            const isPaused = ["pausedDL", "stoppedDL", "pausedUP", "stoppedUP"].includes(t.state);
            const dlSpeedText = `${formatBytesSize(t.dlspeed || 0)}/s`;
            const etaText = (Number(t.progress) || 0) >= 1 ? "Complete" : formatEtaSeconds(t.eta);
            const downloadedText = `${formatBytesSize(t.completed || 0)} / ${formatBytesSize(t.size || 0)}`;
            const safeHash = encodeURIComponent(t.hash || "");
            const posterSearchTitle = getQbitPosterSearchTitle(t.name);
            const posterUrl = qbitPosterCache.get(posterSearchTitle.toLowerCase()) || "";
            const localPath = String(t.content_path || t.save_path || "");
            const pathIsVisible = qbitVisiblePaths.has(String(t.hash || ""));

            return `
        <div class="glass rounded-2xl p-4 sm:p-5 border border-slate-800/90 hover:border-cyan-500/40 transition space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex min-w-0 flex-1 items-start gap-3">
                    <div class="relative w-16 h-24 sm:w-20 sm:h-28 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                        ${
                            posterUrl
                                ? `<img data-no-translate="true" src="${escapeHTML(posterUrl)}" alt="${escapeHTML(t.name || "Torrent poster")}" loading="lazy" class="w-full h-full object-cover" onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden')" />`
                                : ""
                        }
                        <div class="${posterUrl ? "hidden " : ""}absolute inset-0 flex items-center justify-center text-cyan-400/70">
                            <i data-lucide="film" class="w-7 h-7"></i>
                        </div>
                    </div>
                    <div class="min-w-0 flex-1">
                        <div dir="ltr" data-no-translate="true" class="font-en font-bold text-sm sm:text-base text-white text-left break-words" title="${escapeHTML(t.name || "")}">
                            ${escapeHTML(t.name || "Unnamed Torrent")}
                        </div>
                        <div class="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                            <span class="px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${stateInfo.cls}">${stateInfo.label}</span>
                            <span class="text-slate-400 font-en">${downloadedText}</span>
                        </div>
                        <div class="mt-2">
                            <button type="button" onclick="toggleQbitTorrentPath('${safeHash}')" ${localPath ? "" : "disabled"} class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-cyan-200 transition">
                                ${pathIsVisible ? "Hide path" : "Show path"}
                            </button>
                            <div class="${pathIsVisible ? "" : "hidden"} mt-2 rounded-lg bg-slate-950/80 border border-slate-800 p-2 text-xs">
                                <span class="text-slate-400">Content path:</span>
                                <code dir="ltr" class="block mt-1 text-slate-200 font-en break-all select-all">${escapeHTML(localPath || "Path unavailable")}</code>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    ${
                        isPaused
                            ? `<button type="button" onclick="controlQbitTorrent('${safeHash}', 'resume')" title="Resume" class="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1 transition active:scale-95">
                            <i data-lucide="play" class="w-3.5 h-3.5"></i>
                            <span>Start</span>
                           </button>`
                            : `<button type="button" onclick="controlQbitTorrent('${safeHash}', 'pause')" title="Pause" class="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1 transition active:scale-95">
                            <i data-lucide="pause" class="w-3.5 h-3.5"></i>
                            <span>Stop</span>
                           </button>`
                    }
                    <button type="button" onclick="controlQbitTorrent('${safeHash}', 'delete')" title="Delete" class="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1 transition active:scale-95">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        <span>Delete</span>
                    </button>
                </div>
            </div>

            <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs font-en">
                    <span class="font-extrabold text-white">${progressPct}%</span>
                    <div class="flex items-center gap-4 text-slate-300">
                        <span>Speed: <strong class="text-cyan-300">${dlSpeedText}</strong></span>
                        <span>Remaining: <strong class="text-amber-300">${etaText}</strong></span>
                    </div>
                </div>
                <div class="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div class="h-full rounded-full bg-gradient-to-r ${stateInfo.bar} transition-all duration-500" style="width: ${progressPct}%"></div>
                </div>
            </div>
        </div>
    `;
        })
        .join("");

    grid.innerHTML = summaryHtml + cardsHtml;
    lucide.createIcons();
    queueQbitPosterLookups(filteredList);
}

function toggleQbitTorrentPath(encodedHash) {
    const hash = decodeURIComponent(encodedHash || "");
    if (!hash) return;
    if (qbitVisiblePaths.has(hash)) qbitVisiblePaths.delete(hash);
    else qbitVisiblePaths.add(hash);
    renderQbitDownloadsDashboard();
}

async function controlQbitTorrent(encodedHash, action) {
    const hash = decodeURIComponent(encodedHash || "");
    if (!hash || !qbitConfig.enabled) return;
    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    let lastError = "";
    try {
        const fetchOpts = typeof createQbitSessionOptions === "function"
            ? await createQbitSessionOptions()
            : qbitConfig.username && qbitConfig.password
              ? { credentials: "include" }
              : {};
        const body = new URLSearchParams();
        body.append("hashes", hash);
        if (action === "delete") body.append("deleteFiles", "false");
        const endpoints =
            action === "delete"
                ? ["/api/v2/torrents/delete"]
                : action === "resume"
                  ? ["/api/v2/torrents/resume", "/api/v2/torrents/start"]
                  : ["/api/v2/torrents/pause", "/api/v2/torrents/stop"];
        let succeeded = false;
        for (const endpoint of endpoints) {
            const res = await fetch(`${baseUrl}${endpoint}`, { method: "POST", body, ...fetchOpts });
            if (res.ok) {
                succeeded = true;
                break;
            }
            lastError = `${res.status} ${await res.text()}`.trim();
        }
        if (!succeeded) throw new Error(lastError || "qBittorrent rejected the command");
        showToast(
            action === "delete"
                ? "Torrent deleted"
                : action === "resume"
                  ? "Download started"
                  : "Download stopped",
        );
        await fetchAndRenderQbitDownloads(false);
    } catch (e) {
        showToast(e?.message ? `Could not execute qBittorrent command: ${e.message}` : "Could not execute the qBittorrent command");
    }
}

function stopAndHideQbitResults() {
    if (activeQbitPollTimer) {
        clearTimeout(activeQbitPollTimer);
        activeQbitPollTimer = null;
    }
    qbitSearchGeneration++;
    if (activeQbitSearchId !== null && qbitConfig?.url) {
        const baseUrl = qbitConfig.url.replace(/\/+$/, "");
        const body = new URLSearchParams();
        body.append("id", activeQbitSearchId);
        fetch(`${baseUrl}/api/v2/search/stop`, { method: "POST", body }).catch(() => {});
        activeQbitSearchId = null;
    }
    qbitIsSearchRunning = false;
    qbitRawResults = [];
    const container = document.getElementById("qbitResultsContainer");
    if (container) {
        container.classList.add("hidden");
        container.classList.remove("qbit-results-window");
        container.style.left = "";
        container.style.top = "";
        container.style.transform = "";
    }
}

function initQbitResultsDrag() {
    const container = document.getElementById("qbitResultsContainer");
    const header = document.getElementById("qbitResultsHeader");
    if (!container || !header || header.dataset.dragReady === "true") return;
    header.dataset.dragReady = "true";

    let dragState = null;
    header.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || event.target.closest("button, input, select, a")) return;
        const rect = container.getBoundingClientRect();
        container.style.left = `${rect.left}px`;
        container.style.top = `${rect.top}px`;
        container.style.transform = "none";
        dragState = {
            pointerId: event.pointerId,
            offsetX: event.clientX - rect.left,
            offsetY: event.clientY - rect.top,
        };
        header.setPointerCapture(event.pointerId);
    });

    header.addEventListener("pointermove", (event) => {
        if (!dragState || dragState.pointerId !== event.pointerId) return;
        const maxLeft = Math.max(0, window.innerWidth - container.offsetWidth);
        const maxTop = Math.max(0, window.innerHeight - container.offsetHeight);
        const left = Math.min(maxLeft, Math.max(0, event.clientX - dragState.offsetX));
        const top = Math.min(maxTop, Math.max(0, event.clientY - dragState.offsetY));
        container.style.left = `${left}px`;
        container.style.top = `${top}px`;
    });

    const finishDrag = (event) => {
        if (!dragState || dragState.pointerId !== event.pointerId) return;
        dragState = null;
        if (header.hasPointerCapture(event.pointerId)) {
            header.releasePointerCapture(event.pointerId);
        }
    };
    header.addEventListener("pointerup", finishDrag);
    header.addEventListener("pointercancel", finishDrag);
}

function toggleQbitQualityFilter(key) {
    const map = {
        "4k": "only4k",
        remux: "onlyRemux",
        x265: "onlyX265",
        hdr: "onlyHdr",
    };
    const stateKey = map[key];
    if (!stateKey) return;
    qbitSmartFilters[stateKey] = !qbitSmartFilters[stateKey];
    syncQbitFilterChipsUI();
    applyQbitSmartFilters();
}

function syncQbitFilterChipsUI() {
    const chipMap = [
        {
            id: "qbitFilter-4k",
            active: qbitSmartFilters.only4k,
            activeClass: "bg-cyan-600 border-cyan-400 text-white shadow-sm shadow-cyan-500/30",
        },
        {
            id: "qbitFilter-remux",
            active: qbitSmartFilters.onlyRemux,
            activeClass: "bg-amber-600 border-amber-400 text-white shadow-sm shadow-amber-500/30",
        },
        {
            id: "qbitFilter-x265",
            active: qbitSmartFilters.onlyX265,
            activeClass: "bg-indigo-600 border-indigo-400 text-white shadow-sm shadow-indigo-500/30",
        },
        {
            id: "qbitFilter-hdr",
            active: qbitSmartFilters.onlyHdr,
            activeClass: "bg-purple-600 border-purple-400 text-white shadow-sm shadow-purple-500/30",
        },
    ];
    chipMap.forEach((c) => {
        const el = document.getElementById(c.id);
        if (!el) return;
        el.className = c.active
            ? `px-2.5 py-1 rounded-lg border text-[11px] font-bold transition active:scale-95 ${c.activeClass}`
            : "px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 transition active:scale-95";
    });
}

function resetQbitSmartFilters() {
    qbitSmartFilters = { only4k: false, onlyRemux: false, onlyX265: false, onlyHdr: false };
    const minSizeEl = document.getElementById("qbitMinSizeGb");
    const maxSizeEl = document.getElementById("qbitMaxSizeGb");
    const minSeedEl = document.getElementById("qbitMinSeeders");
    const sortEl = document.getElementById("qbitSortBy");
    if (minSizeEl) minSizeEl.value = "";
    if (maxSizeEl) maxSizeEl.value = "";
    if (minSeedEl) minSeedEl.value = "";
    if (sortEl) sortEl.value = "seeders_desc";
    syncQbitFilterChipsUI();
    applyQbitSmartFilters();
}

function detectReleaseBadges(fileName) {
    const name = fileName || "";
    const badges = [];
    if (/\b(2160p|4k|uhd)\b/i.test(name)) {
        badges.push(
            `<span class="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-extrabold">4K</span>`,
        );
    } else if (/\b1080p\b/i.test(name)) {
        badges.push(
            `<span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold">1080p</span>`,
        );
    }
    if (/\bremux\b/i.test(name)) {
        badges.push(
            `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold">REMUX</span>`,
        );
    }
    if (/\b(x265|h[\s._-]?265|hevc)\b/i.test(name)) {
        badges.push(
            `<span class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold">x265</span>`,
        );
    }
    if (/\b(hdr|hdr10|hdr10\+|dv|dolby[\s._-]?vision)\b/i.test(name)) {
        badges.push(
            `<span class="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold">HDR / DV</span>`,
        );
    }
    return badges.join("");
}

function extractTorrentSiteName(item) {
    const rawSite = (item?.siteName || item?.engineName || "").trim();
    if (rawSite) return rawSite;

    const siteUrl = (item?.siteUrl || "").trim();
    if (siteUrl) {
        try {
            const host = new URL(
                siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`,
            ).hostname.replace(/^www\./i, "");
            const parts = host.split(".");
            if (parts.length >= 2) {
                const mainLabel = parts[parts.length - 2];
                return mainLabel.charAt(0).toUpperCase() + mainLabel.slice(1);
            }
            return host;
        } catch (e) {}
    }
    return "qBittorrent";
}

function extractVideoResolution(fileName) {
    const name = fileName || "";
    if (/\b(2160p|4k|uhd)\b/i.test(name)) return "2160p (4K)";
    if (/\b1080p\b/i.test(name)) return "1080p FHD";
    if (/\b720p\b/i.test(name)) return "720p HD";
    if (/\b480p\b/i.test(name)) return "480p SD";
    if (/\bremux\b/i.test(name)) return "REMUX";
    return "SD / Unspecified";
}

function extractAudioSystem(fileName) {
    const name = fileName || "";
    const detected = [];
    if (/\b(truehd[\s._-]?atmos|atmos)\b/i.test(name)) detected.push("Atmos");
    if (/\btruehd\b/i.test(name)) detected.push("TrueHD");
    if (/\b(ddp5[\s._-]?1|dd\+[\s._-]?5[\s._-]?1|eac3)\b/i.test(name)) detected.push("DDP5.1");
    else if (/\b(dd5[\s._-]?1|ac3)\b/i.test(name)) detected.push("AC3 5.1");
    if (/\b(dts[\s._-]?hd[\s._-]?ma|dts[\s._-]?hd)\b/i.test(name)) detected.push("DTS-HD");
    else if (/\bdts\b/i.test(name)) detected.push("DTS");
    if (/\b(aac5[\s._-]?1|aac)\b/i.test(name)) detected.push("AAC");
    if (/\bflac\b/i.test(name)) detected.push("FLAC");
    if (/\bopus\b/i.test(name)) detected.push("Opus");
    if (/\b7[\s._-]?1\b/i.test(name) && !detected.some((d) => d.includes("7.1"))) detected.push("7.1");
    if (/\b5[\s._-]?1\b/i.test(name) && !detected.some((d) => d.includes("5.1"))) detected.push("5.1");
    if (/\b2[\s._-]?0\b/i.test(name) && !detected.some((d) => d.includes("2.0"))) detected.push("2.0");

    return detected.length > 0 ? detected.slice(0, 3).join(" • ") : "Standard Audio (Stereo/Auto)";
}

function applyQbitSmartFilters() {
    const metaEl = document.getElementById("qbitResultsMeta");
    const listEl = document.getElementById("qbitResultsList");
    const resetBtn = document.getElementById("qbitResetFiltersBtn");
    if (!metaEl || !listEl) return;

    const minSizeGb = parseFloat(document.getElementById("qbitMinSizeGb")?.value || "");
    const maxSizeGb = parseFloat(document.getElementById("qbitMaxSizeGb")?.value || "");
    const minSeeders = parseInt(document.getElementById("qbitMinSeeders")?.value || "", 10);
    const sortBy = document.getElementById("qbitSortBy")?.value || "seeders_desc";

    const hasActiveFilter =
        qbitSmartFilters.only4k ||
        qbitSmartFilters.onlyRemux ||
        qbitSmartFilters.onlyX265 ||
        qbitSmartFilters.onlyHdr ||
        (!isNaN(minSizeGb) && minSizeGb > 0) ||
        (!isNaN(maxSizeGb) && maxSizeGb > 0) ||
        (!isNaN(minSeeders) && minSeeders > 0);

    if (resetBtn) {
        resetBtn.classList.toggle("hidden", !hasActiveFilter);
    }

    const GB_IN_BYTES = 1024 * 1024 * 1024;
    let filtered = qbitRawResults.filter((item) => {
        const name = item.fileName || "";
        const sizeBytes = Number(item.fileSize) || 0;
        const seeders = Number(item.nbSeeders) || 0;

        if (qbitSmartFilters.only4k && !/\b(2160p|4k|uhd)\b/i.test(name)) return false;
        if (qbitSmartFilters.onlyRemux && !/\bremux\b/i.test(name)) return false;
        if (qbitSmartFilters.onlyX265 && !/\b(x265|h[\s._-]?265|hevc)\b/i.test(name)) return false;
        if (qbitSmartFilters.onlyHdr && !/\b(hdr|hdr10|hdr10\+|dv|dolby[\s._-]?vision)\b/i.test(name))
            return false;

        if (!isNaN(minSizeGb) && minSizeGb > 0 && sizeBytes < minSizeGb * GB_IN_BYTES) return false;
        if (!isNaN(maxSizeGb) && maxSizeGb > 0 && sizeBytes > maxSizeGb * GB_IN_BYTES) return false;
        if (!isNaN(minSeeders) && minSeeders > 0 && seeders < minSeeders) return false;

        return true;
    });

    filtered.sort((a, b) => {
        if (sortBy === "size_desc") return (Number(b.fileSize) || 0) - (Number(a.fileSize) || 0);
        if (sortBy === "size_asc") return (Number(a.fileSize) || 0) - (Number(b.fileSize) || 0);
        return (Number(b.nbSeeders) || 0) - (Number(a.nbSeeders) || 0);
    });

    const statusSuffix = qbitIsSearchRunning ? " (Updating...)" : " (Complete)";
    if (qbitRawResults.length === 0 && qbitIsSearchRunning) {
        metaEl.textContent = "Searching...";
        return;
    }

    metaEl.textContent = hasActiveFilter
        ? `Showing ${filtered.length} of ${qbitRawResults.length} results${statusSuffix}`
        : `${filtered.length} video results${statusSuffix}`;

    if (filtered.length > 0) {
        listEl.innerHTML = filtered
            .map((item) => {
                const effectiveLink = (item.fileUrl || "").trim();
                const isMagnet = effectiveLink.toLowerCase().startsWith("magnet:");
                const qualityBadges = detectReleaseBadges(item.fileName);
                const siteName = extractTorrentSiteName(item);
                const videoRes = extractVideoResolution(item.fileName);
                const audioSys = extractAudioSystem(item.fileName);
                return `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-900/95 border border-slate-800 hover:border-cyan-500/40 transition">
                <div class="min-w-0 flex-1 space-y-1.5">
                    <div dir="ltr" class="font-en text-xs font-bold text-white truncate text-left" title="${escapeHTML(item.fileName || "")}">
                        ${escapeHTML(item.fileName || "Unknown Torrent")}
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-en">
                        <span class="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 font-bold flex items-center gap-1">
                            <span>🌐</span>
                            <span>${escapeHTML(siteName)}</span>
                        </span>
                        <span class="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-bold flex items-center gap-1">
                            <span>🎬</span>
                            <span>${escapeHTML(videoRes)}</span>
                        </span>
                        <span class="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 font-bold flex items-center gap-1">
                            <span>🔊</span>
                            <span>${escapeHTML(audioSys)}</span>
                        </span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-en">
                        <span class="text-emerald-400 font-bold">▲ ${item.nbSeeders ?? 0} Seeders</span>
                        <span class="text-rose-400">▼ ${item.nbLeechers ?? 0}</span>
                        <span class="text-cyan-300 font-semibold">${formatBytesSize(item.fileSize)}</span>
                        ${qualityBadges}
                        <span class="px-1.5 py-0.5 rounded ${isMagnet ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30" : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"} text-[10px]">${isMagnet ? "Magnet" : ".Torrent"}</span>
                    </div>
                </div>
                <button type="button" onclick="downloadQbitResult('${encodeURIComponent(effectiveLink)}', this)"
                        class="shrink-0 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95">
                    <i data-lucide="download" class="w-3.5 h-3.5"></i>
                    <span>Download</span>
                </button>
            </div>
        `;
            })
            .join("");
        lucide.createIcons();
    } else if (!qbitIsSearchRunning || qbitRawResults.length > 0) {
        listEl.innerHTML = hasActiveFilter
            ? `<div class="text-xs text-amber-300/90 text-center py-4">No results match the current filters. Try relaxing or clearing the filters.</div>`
            : `<div class="text-xs text-slate-400 text-center py-4">No direct video results for this title.</div>`;
    }
}

function formatBytesSize(bytes) {
    if (!bytes || bytes <= 0) return "—";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, idx)).toFixed(idx >= 3 ? 2 : 1)} ${units[idx]}`;
}

function isVideoTorrentItem(item) {
    const name = (item.fileName || "").trim();
    if (!name) return false;

    const nonVideoExtRegex =
        /\.(exe|msi|dmg|pkg|deb|rpm|apk|ipa|iso|img|bin|cue|zip|rar|7z|tar|gz|pdf|epub|mobi|azw3|cbz|cbr|doc|docx|txt|mp3|flac|aac|ogg|wav|m4a|srt|ass|sub|idx|nfo)$/i;
    if (nonVideoExtRegex.test(name)) return false;

    const videoExtRegex = /\.(mkv|mp4|avi|mov|wmv|flv|webm|m4v|ts|m2ts|mpg|mpeg|vob|3gp|ogv)$/i;
    if (videoExtRegex.test(name)) return true;

    const videoReleaseRegex =
        /\b(2160p|1080p|720p|480p|4k|uhd|hdr|hdr10|dv|dolby[\s._-]?vision|bluray|blu[\s._-]?ray|bdrip|brrip|web[\s._-]?dl|webrip|web|hdrip|hdtv|dvdrip|remux|x264|x265|h264|h265|hevc|av1|xvid|divx|s\d{1,2}e\d{1,3}|s\d{1,2}|season\s*\d+|complete\s*series)\b/i;
    return videoReleaseRegex.test(name);
}

async function fetchAllQbitSearchResults(baseUrl, searchId, fetchOptions, firstPage) {
    const pageSize = 100;
    const results = Array.isArray(firstPage.results) ? [...firstPage.results] : [];
    const reportedTotal = Number(firstPage.total);
    let offset = results.length;

    while (
        offset > 0 &&
        (Number.isFinite(reportedTotal) ? offset < reportedTotal : offset % pageSize === 0)
    ) {
        const response = await fetch(
            `${baseUrl}/api/v2/search/results?id=${encodeURIComponent(searchId)}&limit=${pageSize}&offset=${offset}`,
            fetchOptions,
        );
        if (!response.ok) throw new Error("Could not load more qBittorrent search results.");
        const page = await response.json();
        const pageResults = Array.isArray(page.results) ? page.results : [];
        if (pageResults.length === 0) break;
        results.push(...pageResults);
        offset += pageResults.length;
        if (!Number.isFinite(reportedTotal) && pageResults.length < pageSize) break;
    }

    return results;
}

function filterQbitVideoResults(results) {
    return (Array.isArray(results) ? results : []).filter((item) => {
        const siteLower = (item.siteUrl || "").trim().toLowerCase();
        if (siteLower.includes("limetorrents")) return false;
        const rawFileUrl = (item.fileUrl || "").trim().toLowerCase();
        const hasValidLink =
            rawFileUrl.startsWith("magnet:") ||
            rawFileUrl.endsWith(".torrent") ||
            rawFileUrl.includes(".torrent?");
        return hasValidLink && isVideoTorrentItem(item);
    });
}

async function sendSearchToQBittorrent() {
    const query = document.getElementById("modalCustomQuery").value.trim();
    if (!query) {
        showToast("Search query is empty");
        return;
    }
    if (!qbitConfig.enabled) {
        openQbitModal();
        showToast("Enable the qBittorrent connection first");
        return;
    }

    stopAndHideQbitResults();
    const searchGeneration = qbitSearchGeneration;
    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    const container = document.getElementById("qbitResultsContainer");
    const spinner = document.getElementById("qbitSearchSpinner");
    const metaEl = document.getElementById("qbitResultsMeta");
    const listEl = document.getElementById("qbitResultsList");

    container.classList.remove("hidden");
    container.classList.add("qbit-results-window");
    container.style.left = "";
    container.style.top = "";
    container.style.transform = "";
    initQbitResultsDrag();
    spinner.classList.remove("hidden");
    qbitIsSearchRunning = true;
    qbitRawResults = [];
    syncQbitFilterChipsUI();
    metaEl.textContent = "Searching...";
    listEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">Loading video results from qBittorrent Search...</div>`;
    lucide.createIcons();

    try {
        const fetchOpts = qbitConfig.username && qbitConfig.password ? { credentials: "include" } : {};
        if (qbitConfig.username && qbitConfig.password) {
            const loginBody = new URLSearchParams();
            loginBody.append("username", qbitConfig.username);
            loginBody.append("password", qbitConfig.password);
            const loginResponse = await fetch(`${baseUrl}/api/v2/auth/login`, {
                method: "POST",
                body: loginBody,
                ...fetchOpts,
            });
            if (!loginResponse.ok) throw new Error("Could not sign in to qBittorrent.");
        }
        if (searchGeneration !== qbitSearchGeneration) return;

        const startBody = new URLSearchParams();
        startBody.append("pattern", query);
        startBody.append("plugins", "enabled");
        startBody.append("category", "all");

        const startRes = await fetch(`${baseUrl}/api/v2/search/start`, {
            method: "POST",
            body: startBody,
            ...fetchOpts,
        });
        if (!startRes.ok) throw new Error("Start failed");
        const startData = await startRes.json();
        if (startData.id === undefined || startData.id === null)
            throw new Error("qBittorrent did not return a search job ID.");
        if (searchGeneration !== qbitSearchGeneration) {
            const stopBody = new URLSearchParams();
            stopBody.append("id", startData.id);
            await fetch(`${baseUrl}/api/v2/search/stop`, {
                method: "POST",
                body: stopBody,
                ...fetchOpts,
            }).catch(() => {});
            return;
        }
        activeQbitSearchId = startData.id;

        const pollSearchResults = async () => {
            if (searchGeneration !== qbitSearchGeneration || activeQbitSearchId === null) return;
            try {
                const res = await fetch(
                    `${baseUrl}/api/v2/search/results?id=${encodeURIComponent(activeQbitSearchId)}&limit=100&offset=0`,
                    fetchOpts,
                );
                if (!res.ok) throw new Error("Could not read qBittorrent search results.");
                if (searchGeneration !== qbitSearchGeneration) return;
                const data = await res.json();
                if (searchGeneration !== qbitSearchGeneration) return;
                qbitRawResults = filterQbitVideoResults(data.results);
                qbitIsSearchRunning = data.status === "Running";
                applyQbitSmartFilters();

                if (qbitIsSearchRunning) {
                    activeQbitPollTimer = setTimeout(pollSearchResults, 1200);
                    return;
                }

                const allResults = await fetchAllQbitSearchResults(baseUrl, startData.id, fetchOpts, data);
                if (searchGeneration !== qbitSearchGeneration) return;
                qbitRawResults = filterQbitVideoResults(allResults);
                applyQbitSmartFilters();
                activeQbitSearchId = null;
                if (activeQbitPollTimer) {
                    clearTimeout(activeQbitPollTimer);
                    activeQbitPollTimer = null;
                }
                spinner.classList.add("hidden");
            } catch (err) {
                if (searchGeneration !== qbitSearchGeneration) return;
                clearTimeout(activeQbitPollTimer);
                activeQbitPollTimer = null;
                if (activeQbitSearchId !== null) {
                    const stopBody = new URLSearchParams();
                    stopBody.append("id", activeQbitSearchId);
                    await fetch(`${baseUrl}/api/v2/search/stop`, {
                        method: "POST",
                        body: stopBody,
                        ...fetchOpts,
                    }).catch(() => {});
                    activeQbitSearchId = null;
                }
                qbitIsSearchRunning = false;
                spinner.classList.add("hidden");
                applyQbitSmartFilters();
                document.getElementById("qbitResultsMeta").textContent = "Could not finish loading results";
                showToast(err?.message || "Could not complete the qBittorrent search");
            }
        };
        pollSearchResults();
    } catch (err) {
        if (searchGeneration !== qbitSearchGeneration) return;
        qbitIsSearchRunning = false;
        spinner.classList.add("hidden");
        metaEl.textContent = "Could not connect";
        listEl.innerHTML = `<div class="text-xs text-rose-300 bg-rose-950/30 border border-rose-500/30 rounded-xl p-3">Could not connect to <strong>qBittorrent</strong> On <span dir="ltr" class="font-en">${escapeHTML(baseUrl)}</span>.</div>`;
    }
}

async function downloadQbitResult(encodedUrl, btnEl) {
    const torrentUrl = decodeURIComponent(encodedUrl || "").trim();
    if (!torrentUrl) return;
    const baseUrl = qbitConfig.url.replace(/\/+$/, "");
    try {
        const fetchOpts = qbitConfig.username && qbitConfig.password ? { credentials: "include" } : {};
        const body = new URLSearchParams();
        body.append("urls", torrentUrl);
        body.append("sequentialDownload", String(qbitDownloadPreferences.sequentialDownload));
        body.append("firstLastPiecePrio", String(qbitDownloadPreferences.firstLastPiecePrio));
        const res = await fetch(`${baseUrl}/api/v2/torrents/add`, {
            method: "POST",
            body,
            ...fetchOpts,
        });
        if (res.ok) {
            if (btnEl) {
                btnEl.className =
                    "shrink-0 px-3.5 py-2 rounded-xl bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5";
                btnEl.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Added</span>`;
                lucide.createIcons();
            }
            showToast("Torrent added to qBittorrent!");
            return;
        }
    } catch (e) {}

    if (torrentUrl.toLowerCase().startsWith("magnet:")) {
        window.location.href = torrentUrl;
    } else {
        window.open(torrentUrl, "_blank", "noopener,noreferrer");
    }
}
