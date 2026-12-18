/* TorrentHub PRO: 02-trakt-config-and-auth.js | Load in numbered order. */
function buildBackupPayloadObject() {
    const localStorageSnapshot = {};
    for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key) localStorageSnapshot[key] = localStorage.getItem(key);
    }

    return {
        app: "TorrentHub PRO",
        version: 2,
        exportedAt: new Date().toISOString(),
        localStorage: localStorageSnapshot,
        data: {
            sites: torrentSites,
            favorites: favoriteItems,
            searchHistory: searchHistory,
            openedHistory: openedHistory,
            qbitConfig: qbitConfig,
            tmdbApiKey: tmdbApiKey,
            traktConfig: traktConfig,
            autoDownloadConfig: autoDownloadConfig,
            autoDownloadHistory: autoDownloadHistory,
        },
    };
}

function updateLocalFileSyncUI(statusText = "") {
    const dot = document.getElementById("localFileSyncDot");
    const label = document.getElementById("localFileStatusLabel");
    const unlinkBtn = document.getElementById("unlinkLocalFileBtn");
    const isLinked = !!localDataFileHandle;

    if (dot) {
        dot.className = isLinked
            ? "w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"
            : "w-2 h-2 rounded-full bg-slate-500";
    }
    if (label) {
        if (isLinked) {
            const fileName = localDataFileHandle.name || "torrenthub-data.json";
            label.className = "text-[11px] font-extrabold text-emerald-300";
            label.textContent = statusText || `✅ Automatically linked to local file: ${fileName}`;
        } else {
            label.className = "text-[11px] font-bold text-slate-400";
            label.textContent = "Status: No local file linked";
        }
    }
    if (unlinkBtn) {
        unlinkBtn.classList.toggle("hidden", !isLinked);
    }
}

function scheduleSyncToLocalFile() {
    if (!localDataFileHandle) return;
    clearTimeout(localFileSyncTimer);
    localFileSyncTimer = setTimeout(() => {
        writeStateToLinkedLocalFile(false);
    }, 350);
}

async function writeStateToLinkedLocalFile(notifyUser = false) {
    if (!localDataFileHandle) return;
    try {
        const writable = await localDataFileHandle.createWritable();
        await writable.write(JSON.stringify(buildBackupPayloadObject(), null, 2));
        await writable.close();
        const timeNow = new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
        updateLocalFileSyncUI(`✅ Automatically saved to "${localDataFileHandle.name}" (${timeNow})`);
        if (notifyUser) {
            showToast(`✅ Data saved to "${localDataFileHandle.name}" locally`);
        }
    } catch (err) {
        updateLocalFileSyncUI("⚠️ Could not write to the file. Select it again to grant permission.");
    }
}

async function applyImportedDataObject(d) {
    if (!d || typeof d !== "object") throw new Error("Invalid backup structure");

    if (d.localStorage && typeof d.localStorage === "object") {
        Object.entries(d.localStorage).forEach(([key, value]) => {
            if (typeof value === "string") localStorage.setItem(key, value);
        });
        setTimeout(() => location.reload(), 100);
        return;
    }

    if (Array.isArray(d.sites) && d.sites.length > 0) {
        torrentSites = d.sites;
        localStorage.setItem("torrenthub_sites_v1", JSON.stringify(torrentSites));
        updateActiveCount();
        renderQuickSitesBar();
    }
    if (Array.isArray(d.favorites)) {
        favoriteItems = d.favorites;
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteItems));
        updateFavoritesBadges();
    }
    if (Array.isArray(d.searchHistory)) {
        searchHistory = d.searchHistory.slice(0, 20);
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(searchHistory));
    }
    if (Array.isArray(d.openedHistory)) {
        openedHistory = d.openedHistory.slice(0, 60);
        localStorage.setItem(OPENED_HISTORY_STORAGE_KEY, JSON.stringify(openedHistory));
        updateOpenedHistoryBadge();
    }
    if (d.qbitConfig && typeof d.qbitConfig === "object") {
        qbitConfig = {
            enabled: true,
            url: "http://127.0.0.1:8080",
            username: "",
            password: "",
            ...d.qbitConfig,
        };
        localStorage.setItem("torrenthub_qbit_v1", JSON.stringify(qbitConfig));
        updateQbitIndicator();
    }
    if (typeof d.tmdbApiKey === "string" && d.tmdbApiKey.trim()) {
        tmdbApiKey = d.tmdbApiKey.trim();
        localStorage.setItem("torrenthub_tmdb_key", tmdbApiKey);
    }
    if (d.traktConfig && typeof d.traktConfig === "object") {
        traktConfig = {
            clientId: "",
            accessToken: "",
            days: 14,
            startDate: "",
            endDate: "",
            ...d.traktConfig,
        };
        localStorage.setItem("torrenthub_trakt_v1", JSON.stringify(traktConfig));
        updateTraktIndicator();
    }
    if (d.autoDownloadConfig && typeof d.autoDownloadConfig === "object") {
        autoDownloadConfig = normalizeAutoDownloadConfig(d.autoDownloadConfig);
        localStorage.setItem(AUTO_DOWNLOAD_SETTINGS_KEY, JSON.stringify(autoDownloadConfig));
    }

    renderManageSitesList();
    renderQuickSitesBar();
    if (currentMediaType === "favorites") showFavoritesView();
    else if (currentMediaType === "opened_history") showOpenedHistoryView();
    else if (currentMediaType === "trakt_calendar") await showTraktCalendarView();
    else if (!document.getElementById("searchInput")?.value.trim()) renderSuggestionSections();
}

async function createAndLinkLocalDataFile() {
    if (!window.showSaveFilePicker) {
        showToast("Direct file linking is not available here. Export JSON instead.");
        exportBackupJson();
        return;
    }
    try {
        const handle = await window.showSaveFilePicker({
            suggestedName: "torrenthub-data.json",
            types: [
                {
                    description: "JSON Data File",
                    accept: { "application/json": [".json"] },
                },
            ],
        });
        localDataFileHandle = handle;
        await writeStateToLinkedLocalFile(true);
    } catch (err) {
        if (err?.name !== "AbortError") {
            showToast("Could not link directly. Export JSON was used as a fallback.");
            exportBackupJson();
        }
    }
}

async function openAndLinkLocalDataFile() {
    if (!window.showOpenFilePicker) {
        triggerImportBackupJson();
        return;
    }
    try {
        const [handle] = await window.showOpenFilePicker({
            multiple: false,
            types: [
                {
                    description: "JSON Data File",
                    accept: { "application/json": [".json"] },
                },
            ],
        });
        if (!handle) return;
        const file = await handle.getFile();
        const text = await file.text();
        const parsed = JSON.parse(text);
        const d = parsed?.data || parsed;
        await applyImportedDataObject(d);
        localDataFileHandle = handle;
        updateLocalFileSyncUI();
        showToast(`✅ Linked and synced data from "${handle.name}"!`);
    } catch (err) {
        if (err?.name !== "AbortError") {
            showToast("Could not open or read the local file");
        }
    }
}

function unlinkLocalDataFile() {
    localDataFileHandle = null;
    clearTimeout(localFileSyncTimer);
    updateLocalFileSyncUI();
    showToast("Local file unlinked");
}

function exportBackupJson() {
    const payload = buildBackupPayloadObject();
    const jsonStr = JSON.stringify(payload, null, 2);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.download = `torrenthub-pro-backup-${dateStamp}.json`;

    try {
        const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
        link.href =
            "data:application/json;charset=utf-8," +
            encodeURIComponent(jsonStr);
        document.body.appendChild(link);
        link.click();
        link.remove();
    }
    showToast("✅ Backup exported as JSON");
}

function triggerImportBackupJson() {
    const input = document.getElementById("backupFileInput");
    if (!input) return;
    input.value = "";
    input.click();
}

async function handleBackupFileSelected(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const d = parsed?.data || parsed;
        await applyImportedDataObject(d);
        scheduleSyncToLocalFile();
        showToast("✅ Backup imported and all your data was updated!");
    } catch (err) {
        showToast("Could not read the backup file. Make sure it is valid JSON.");
    }
}

function getTraktRedirectUri() {
    try {
        return `${window.location.origin}${window.location.pathname}`;
    } catch (e) {
        return window.location.href.split("?")[0].split("#")[0];
    }
}

function stopTraktDevicePolling() {
    if (traktDevicePollTimer) {
        clearInterval(traktDevicePollTimer);
        traktDevicePollTimer = null;
    }
}

async function startTraktDeviceFlow() {
    const clientId = (
        document.getElementById("traktClientIdInput")?.value ||
        traktConfig.clientId ||
        ""
    ).trim();
    if (!clientId) {
        showToast("Enter your Trakt Client ID first");
        return;
    }

    stopTraktDevicePolling();
    const boxEl = document.getElementById("traktDeviceFlowBox");
    const codeEl = document.getElementById("traktDeviceUserCode");
    const linkEl = document.getElementById("traktDeviceVerifyLink");
    const statusEl = document.getElementById("traktDeviceStatusText");

    if (boxEl) boxEl.classList.remove("hidden");
    if (statusEl) {
        statusEl.className = "text-[11px] text-cyan-300";
        statusEl.textContent = "Generating a Trakt activation code...";
    }

    try {
        const res = await fetch("https://auth.trakt.tv/oauth/device/code", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ client_id: clientId }),
        });
        if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(
                errJson.error_description || errJson.error || "Could not generate an activation code",
            );
        }
        const data = await res.json();
        traktDeviceSession = {
            clientId,
            deviceCode: data.device_code,
            userCode: data.user_code,
            verificationUrl: data.verification_url || "https://auth.trakt.tv/activate",
            interval: Math.max(5, Number(data.interval) || 5),
            expiresAt: Date.now() + (Number(data.expires_in) || 600) * 1000,
        };

        if (codeEl) codeEl.textContent = data.user_code || "";
        if (linkEl) linkEl.href = traktDeviceSession.verificationUrl;
        if (statusEl) {
            statusEl.className = "text-[11px] text-amber-300";
            statusEl.textContent = "Waiting for you to approve the code on Trakt...";
        }

        window.open(traktDeviceSession.verificationUrl, "_blank", "noopener,noreferrer");
        lucide.createIcons();

        traktDevicePollTimer = setInterval(() => {
            pollTraktDeviceTokenOnce(false);
        }, traktDeviceSession.interval * 1000);
    } catch (e) {
        if (statusEl) {
            statusEl.className = "text-[11px] text-rose-300";
            statusEl.textContent = e?.message || "Could not start the Trakt Device Code connection";
        }
        showToast(e?.message || "Could not generate an activation code");
    }
}

async function pollTraktDeviceTokenOnce(manualClick = false) {
    const statusEl = document.getElementById("traktDeviceStatusText");
    if (!traktDeviceSession || !traktDeviceSession.deviceCode) {
        if (manualClick) showToast('Click "Generate Activation Code" first');
        return;
    }
    if (Date.now() > traktDeviceSession.expiresAt) {
        stopTraktDevicePolling();
        if (statusEl) {
            statusEl.className = "text-[11px] text-rose-300";
            statusEl.textContent = 'The code expired. Click "Generate Activation Code" to create a new one.';
        }
        return;
    }

    try {
        const res = await fetch("https://auth.trakt.tv/oauth/device/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                code: traktDeviceSession.deviceCode,
                client_id: traktDeviceSession.clientId,
            }),
        });

        if (res.status === 200) {
            const tokenJson = await res.json();
            if (tokenJson.access_token) {
                stopTraktDevicePolling();
                traktConfig = {
                    ...traktConfig,
                    clientId: traktDeviceSession.clientId,
                    accessToken: tokenJson.access_token,
                };
                localStorage.setItem("torrenthub_trakt_v1", JSON.stringify(traktConfig));
                scheduleSyncToLocalFile();
                const tokenInputEl = document.getElementById("traktAccessTokenInput");
                if (tokenInputEl) tokenInputEl.value = tokenJson.access_token;
                updateTraktIndicator();
                if (statusEl) {
                    statusEl.className = "text-[11px] text-emerald-300 font-bold";
                    statusEl.textContent = "✅ Activation complete; Access Token retrieved!";
                }
                showToast("✅ Trakt account connected successfully!");
                closeTraktModal();
                await showTraktCalendarView();
            }
            return;
        }

        if (res.status === 400) {
            if (manualClick && statusEl) {
                statusEl.className = "text-[11px] text-amber-300";
                statusEl.textContent =
                    "The code has not been approved on Trakt yet. Approve it, then try again.";
            }
            return;
        }

        if (res.status === 410 || res.status === 418) {
            stopTraktDevicePolling();
            if (statusEl) {
                statusEl.className = "text-[11px] text-rose-300";
                statusEl.textContent = "The activation code was cancelled or expired.";
            }
        }
    } catch (e) {
        if (manualClick) showToast("Could not check activation status right now");
    }
}

function base64UrlEncode(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function generateCodeVerifier() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
    const arr = new Uint8Array(64);
    crypto.getRandomValues(arr);
    let out = "";
    for (let i = 0; i < arr.length; i++) {
        out += chars[arr[i] % chars.length];
    }
    return out;
}

async function generateCodeChallenge(verifier) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return base64UrlEncode(digest);
}

async function startTraktPkceLogin() {
    const clientId = (
        document.getElementById("traktClientIdInput")?.value ||
        traktConfig.clientId ||
        ""
    ).trim();
    if (!clientId) {
        showToast("Enter your Trakt Client ID first");
        return;
    }
    if (!window.crypto || !window.crypto.subtle) {
        showToast("This browser does not support Web Crypto PKCE in this context");
        return;
    }

    try {
        const verifier = generateCodeVerifier();
        const challenge = await generateCodeChallenge(verifier);
        const state = generateCodeVerifier().slice(0, 24);
        const redirectUri = getTraktRedirectUri();

        localStorage.setItem(
            TRAKT_PKCE_STORAGE_KEY,
            JSON.stringify({
                clientId,
                verifier,
                state,
                redirectUri,
            }),
        );

        const authUrl = new URL("https://auth.trakt.tv/oauth/authorize");
        authUrl.searchParams.set("response_type", "code");
        authUrl.searchParams.set("client_id", clientId);
        authUrl.searchParams.set("redirect_uri", redirectUri);
        authUrl.searchParams.set("code_challenge", challenge);
        authUrl.searchParams.set("code_challenge_method", "S256");
        authUrl.searchParams.set("state", state);

        window.location.href = authUrl.toString();
    } catch (e) {
        showToast("Could not start Trakt sign-in");
    }
}

async function handleTraktOAuthCallbackIfPresent() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (!code) return;

    const cleanUrl = getTraktRedirectUri();
    window.history.replaceState({}, document.title, cleanUrl);
    await exchangeTraktAuthorizationCode(code, state, cleanUrl);
}

function extractTraktCodeFromInput(rawInput) {
    const text = (rawInput || "").trim();
    if (!text) return "";
    if (text.includes("code=")) {
        try {
            const normalizedUrl = text.includes("?")
                ? text
                : `https://local.invalid/?${text.replace(/^#/, "")}`;
            const queryPart = normalizedUrl.split("?")[1]?.split("#")[0] || "";
            const sp = new URLSearchParams(queryPart);
            const found = sp.get("code");
            if (found) return found.trim();
        } catch (e) {}
        const match = text.match(/[?&]code=([^&#\s]+)/i);
        if (match && match[1]) return decodeURIComponent(match[1]).trim();
    }
    return text;
}

async function exchangeTraktAuthorizationCode(code, state = "", fallbackRedirectUri = "") {
    const cleanCode = extractTraktCodeFromInput(code);
    if (!cleanCode) {
        showToast("Enter an Authorization Code or callback URL first");
        return;
    }

    let pkceData = null;
    try {
        const raw = localStorage.getItem(TRAKT_PKCE_STORAGE_KEY);
        pkceData = raw ? JSON.parse(raw) : null;
    } catch (e) {}

    const clientId = (
        document.getElementById("traktClientIdInput")?.value ||
        traktConfig?.clientId ||
        pkceData?.clientId ||
        ""
    ).trim();
    const redirectUri = fallbackRedirectUri || pkceData?.redirectUri || getTraktRedirectUri();

    if (!clientId) {
        showToast("Enter your Trakt Client ID first");
        return;
    }
    if (!pkceData || !pkceData.verifier) {
        showToast('Click "PKCE Login" first to create a PKCE session');
        return;
    }
    if (pkceData.state && state && pkceData.state !== state) {
        showToast("Could not check Trakt authorization status");
        return;
    }

    try {
        showToast("Retrieving the Trakt access token...");
        const res = await fetch("https://auth.trakt.tv/oauth/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                grant_type: "authorization_code",
                code: cleanCode,
                client_id: clientId,
                redirect_uri: redirectUri,
                code_verifier: pkceData.verifier,
            }),
        });

        if (!res.ok) {
            throw new Error("Token exchange failed");
        }
        const tokenJson = await res.json();
        if (!tokenJson.access_token) {
            throw new Error("No access token returned");
        }

        localStorage.removeItem(TRAKT_PKCE_STORAGE_KEY);
        traktConfig = {
            ...traktConfig,
            clientId,
            accessToken: tokenJson.access_token,
        };
        localStorage.setItem("torrenthub_trakt_v1", JSON.stringify(traktConfig));
        scheduleSyncToLocalFile();
        const tokenInputEl = document.getElementById("traktAccessTokenInput");
        if (tokenInputEl) tokenInputEl.value = tokenJson.access_token;
        updateTraktIndicator();
        showToast("✅ Signed in; Access Token retrieved!");
        await showTraktCalendarView();
    } catch (e) {
        showToast(
            'Could not exchange the Trakt authorization code. Use "Generate Activation Code" for local URLs.',
        );
    }
}
