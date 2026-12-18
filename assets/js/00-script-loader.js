/* Sequential local script bundle loader for TorrentHub. */
(function () {
    "use strict";

    const scripts = [
        "assets/js/01-state-and-storage.js",
        "assets/js/02-trakt-config-and-auth.js",
        "assets/js/03-auto-download-and-trakt.js",
        "assets/js/04-qbittorrent-core.js",
        "assets/js/05-downloads-and-search.js",
        "assets/js/06-history-and-favorites.js",
        "assets/js/07-auto-download-queue.js",
        "assets/js/08-notifications-and-watchlist.js",
        "assets/js/09-featured-and-discovery.js",
        "assets/js/10-catalog-and-search.js",
        "assets/js/11-movie-and-episodes.js",
        "assets/js/12-sites-and-initialization.js",
        "assets/js/language.js",
    ];

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = false;
            script.onload = () => resolve(src);
            script.onerror = () => reject(new Error(`Failed to load ${src}`));
            document.body.appendChild(script);
        });
    }

    window.TorrentHubScriptLoader = {
        status: "loading",
        loaded: [],
    };

    (async () => {
        try {
            for (const src of scripts) {
                await loadScript(src);
                window.TorrentHubScriptLoader.loaded.push(src);
            }
            window.TorrentHubScriptLoader.status = "ready";
            document.dispatchEvent(new CustomEvent("torrenthub:scripts-ready"));
        } catch (error) {
            window.TorrentHubScriptLoader.status = "error";
            window.TorrentHubScriptLoader.error = error.message;
            console.error(error);
        }
    })();
})();
