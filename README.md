# TorrentHub

TorrentHub is a modular, browser-based discovery and torrent search interface. It combines TMDB metadata, optional qBittorrent control, Trakt calendar and watch status, and direct torrent-site searches in one dashboard.

## Preview

These sanitized previews use generic sample titles and placeholders instead of third-party artwork or personal download data.

### Dashboard

![TorrentHub dashboard preview](screenshots/torrenthub-dashboard.png)

### Curated Collections

![Sanitized curated collections preview](screenshots/torrenthub-curated-collections.png)

### Download Manager

![Sanitized download manager preview](screenshots/torrenthub-downloads-preview.png)

### Torrent Search Studio

![Sanitized torrent search preview](screenshots/torrenthub-search-studio-preview.png)

### qBittorrent Integration

![TorrentHub qBittorrent settings preview](screenshots/torrenthub-qbittorrent-settings.png)

## Features

- Movie and TV discovery powered by TMDB
- Search by title, genre, popularity, and curated categories
- Poster-based browsing and detailed title pages
- Direct search across configured torrent sites
- qBittorrent Web UI integration and download management
- qBittorrent search plugin integration
- Trakt calendar, watched status, and optional episode notifications
- Manual JSON backup and restore
- Responsive desktop and mobile interface

## Quick Start

1. Clone or download the repository.
2. Serve the project over HTTP or HTTPS:

   ```bash
   npx serve .
   ```

   You can also open `index.html` directly, but some browser features and integrations may require a local server.

3. Open the application in a modern Chromium-based browser.
4. Add your TMDB, Trakt, and qBittorrent settings from the in-app configuration panels.

The application stores configuration and private credentials in browser `localStorage`. It does not include any service credentials in the source code.

## TMDB Setup

TorrentHub requires a TMDB API key for posters, search, recommendations, trailers, and metadata.

1. Create an account at [themoviedb.org](https://www.themoviedb.org/signup).
2. Open [TMDB API settings](https://www.themoviedb.org/settings/api).
3. Create an API key. TorrentHub uses the TMDB v3 API key.
4. In TorrentHub, click **TMDB Key**.
5. Paste the API key and select **Save & Enable**.

The key is stored locally in the browser under `torrenthub_tmdb_key`. Do not paste it into source files or commit it to Git.

## qBittorrent Web UI Setup

1. Start qBittorrent.
2. Open **Tools > Options > Web UI**.
3. Enable **Web User Interface (Remote control)**.
4. Set a port, username, and password.
5. Add `http://127.0.0.1:<port>` to the TorrentHub qBittorrent settings.
6. Save the connection and open **Download Manager**.

For a typical installation, the Web UI URL is:

```text
http://127.0.0.1:8080
```

If the page and qBittorrent run on different origins or ports, configure the Web UI Host Header Validation and CORS-related browser restrictions appropriately. Restrict access to trusted local networks and use a strong password.

### Search Plugin Setup

TorrentHub uses the qBittorrent Search API. qBittorrent must have at least one enabled search plugin.

1. Open qBittorrent.
2. Open the **Search** tab. If it is hidden, enable it from the **View** menu.
3. Select **Search plugins**.
4. Install plugins using **Install a new one** or enable built-in plugins.
5. If prompted, install Python 3 and restart qBittorrent.
6. Use **Check for updates** or update the plugin list after installing Python.
7. Confirm that one or more plugins are enabled in the plugin dialog.

Official references:

- [qBittorrent Search Plugins](https://github.com/qbittorrent/search-plugins)
- [qBittorrent Web UI API](https://github.com/qbittorrent/qBittorrent/wiki/WebUI-API-(qBittorrent-5.0))
- [qBittorrent options documentation](https://github.com/qbittorrent/qBittorrent/wiki)

## Trakt Setup

1. Create a Trakt application at [trakt.tv/oauth/applications](https://trakt.tv/oauth/applications).
2. Copy the application's **Client ID**.
3. In TorrentHub, open **Trakt**.
4. Paste the Client ID.
5. Select **Generate Activation Code**.
6. Open [auth.trakt.tv/activate](https://auth.trakt.tv/activate), enter the activation code, and approve the connection.
7. Return to TorrentHub and select **Confirm Activation & Get Token**.

The Device Code method is recommended for local HTTP use. The **Save & View Calendar** button loads your calendar after configuration.

If you use PKCE, register an HTTPS redirect URL that exactly matches the URL hosting TorrentHub. The device-code method does not require a redirect URI.

## Backup and Restore

Use the application's **Export JSON** action to save configuration and application data. Use **Import JSON** to restore it.

Backups may contain:

- TMDB API keys
- Trakt credentials
- qBittorrent usernames and passwords
- Favorites and browsing history

Treat exported JSON as a secret. Never upload backups to a public repository or share them in screenshots or issue reports.

The repository includes `.gitignore` rules for common backup files. If a backup was already tracked, remove it from Git and rotate any credentials it contains.

## Project Structure

```text
index.html
assets/
  css/
    layout.css
    rtl.css
    theme-palette.css
    theme-components.css
  js/
    00-script-loader.js
    01-state-and-storage.js
    02-trakt-config-and-auth.js
    03-auto-download-and-trakt.js
    04-qbittorrent-core.js
    05-downloads-and-search.js
    06-history-and-favorites.js
    07-auto-download-queue.js
    08-notifications-and-watchlist.js
    09-featured-and-discovery.js
    10-catalog-and-search.js
    11-movie-and-episodes.js
    12-sites-and-initialization.js
    language.js
    tailwind-config.js
    theme-settings.js
```

JavaScript files are loaded in numbered order. Do not convert them to ES modules or reorder the loader configuration without updating `index.html`.

## Security

- Keep API keys and access tokens out of source control.
- Use browser backups only for local storage and protect them like passwords.
- Restrict qBittorrent Web UI access to trusted devices.
- Use HTTPS and authentication when exposing any Web UI beyond localhost.
- Rotate credentials immediately if they are exposed.

## Development Notes

- This project is primarily a static HTML/CSS/JavaScript application.
- External CDNs and APIs require network access.
- Browser storage and File System Access behavior differ between browsers.
- TMDB, Trakt, and torrent index availability depend on their respective services.

## License

Add a project license before distributing the application commercially or publicly.
