/* TorrentHub PRO: 01-state-and-storage.js | Load in numbered order. */
const DEFAULT_SITES = [
    {
        id: "site-1",
        name: "1337x",
        url: "https://1337x.to/search/{query}/1/",
        tag: "General / Movies",
        color: "amber",
        active: true,
    },
    {
        id: "site-2",
        name: "made2seed",
        url: "https://made2seed.org/search?q={query}",
        tag: "Private",
        color: "emerald",
        active: true,
    },
    {
        id: "site-3",
        name: "TorrentGalaxy",
        url: "https://torrentgalaxy.one/get-posts/?keywords={query}",
        tag: "",
        color: "indigo",
        active: true,
    },
    {
        id: "site-5",
        name: "Ext.to",
        url: "https://ext.to/browse/?q={query}",
        tag: "Private",
        color: "rose",
        active: true,
    },
    {
        id: "site-6",
        name: "PirateBayProxy",
        url: "https://tpbpxy.site/search/{query}/1/99/0",
        tag: "",
        color: "amber",
        active: true,
    },
    {
        id: "site-7",
        name: "UIndex",
        url: "https://uindex.org/search.php?search={query}",
        tag: "Fast Index",
        color: "cyan",
        active: true,
    },
    {
        id: "site-8",
        name: "EZTV",
        url: "https://eztvx.to/search/{query}",
        tag: "TV Shows",
        color: "indigo",
        active: true,
    },
    {
        id: "site-9",
        name: "AnimeTosho",
        url: "https://animetosho.net/search?q={query}",
        tag: "Anime / High Quality",
        color: "emerald",
        active: true,
    },
];

const HISTORY_STORAGE_KEY = "torrenthub_search_history_v1";
const OPENED_HISTORY_STORAGE_KEY = "torrenthub_opened_history_v1";
const FAVORITES_STORAGE_KEY = "torrenthub_favorites_v1";
const TRAKT_PKCE_STORAGE_KEY = "torrenthub_trakt_pkce_v1";
const TRAKT_EPISODE_NOTIFICATIONS_KEY = "torrenthub_trakt_episode_notifications_v1";
const AUTO_DOWNLOAD_SETTINGS_KEY = "torrenthub_auto_download_settings_v1";
const AUTO_DOWNLOAD_HISTORY_KEY = "torrenthub_auto_download_history_v1";
const DAILY_THEME_STORAGE_KEY = "torrenthub_discovery_daily_themes_v1";
const DAILY_THEME_USED_STORAGE_KEY = "torrenthub_discovery_used_themes_v1";
const IMDB_DAILY_THEME_STORAGE_KEY = "torrenthub_imdb_daily_themes_v1";
const IMDB_DAILY_THEME_USED_STORAGE_KEY = "torrenthub_imdb_used_themes_v1";
const RT_DAILY_THEME_STORAGE_KEY = "torrenthub_rt_daily_themes_v1";
const RT_DAILY_THEME_USED_STORAGE_KEY = "torrenthub_rt_used_themes_v1";
const FEATURED_RELEASES_STORAGE_KEY = "torrenthub_featured_releases_v3";
const FEATURED_RELEASES_CACHE_TTL = 30 * 60 * 1000;
const FEATURED_RELEASES_LIMIT = 15;
const FEATURED_RELEASES_LOOKBACK_DAYS = 180;
const FEATURED_MIN_RATING = 6.5;
const FEATURED_MOVIE_MIN_VOTES = 50;
const FEATURED_TV_MIN_VOTES = 25;
const QBIT_DOWNLOAD_PREFERENCES_STORAGE_KEY = "torrenthub_qbit_download_preferences_v1";
const QBIT_POSTER_CACHE_STORAGE_KEY = "torrenthub_qbit_poster_cache_v1";

const DISCOVERY_THEMES = [
    { id: "dc", title: "DC Universe", label: "DC", companyIds: "429|9993|184898" },
    {
        id: "lord_of_the_rings",
        title: "The Lord of the Rings",
        label: "The Lord of the Rings",
        collectionId: 119,
    },
    { id: "harry_potter", title: "Harry Potter", label: "Harry Potter", collectionId: 1241 },
    { id: "star_wars", title: "Star Wars", label: "Star Wars", collectionId: 10 },
    { id: "jurassic_park", title: "Jurassic Park", label: "Jurassic Park", collectionId: 328 },
    {
        id: "pirates",
        title: "Pirates of the Caribbean",
        label: "Pirates of the Caribbean",
        collectionId: 295,
    },
    { id: "the_matrix", title: "The Matrix", label: "The Matrix", collectionId: 2344 },
    { id: "fast_furious", title: "Fast & Furious", label: "Fast & Furious", collectionId: 9485 },
    {
        id: "hunger_games",
        title: "The Hunger Games",
        label: "The Hunger Games",
        collectionId: 131635,
    },
    { id: "avatar", title: "Avatar", label: "Avatar", collectionId: 87096 },
    { id: "toy_story", title: "Toy Story", label: "Toy Story", collectionId: 10194 },
    { id: "marvel", title: "Marvel Universe", label: "Marvel Studios", companyIds: "420" },
];

const IMDB_DAILY_THEMES = [
    {
        id: "crime_mystery_movies",
        title: "Crime & Mystery • Movies",
        label: "Crime & Mystery",
        mediaType: "movie",
        genreIds: "80|9648",
        minRating: 7.2,
        minVoteCount: 250,
    },
    {
        id: "scifi_fantasy_movies",
        title: "Sci-Fi & Fantasy",
        label: "Sci-Fi & Fantasy",
        mediaType: "movie",
        genreIds: "878|14",
        minRating: 7.2,
        minVoteCount: 250,
    },
    {
        id: "highly_rated_drama",
        title: "Highly Rated Drama",
        label: "Drama",
        mediaType: "movie",
        genreIds: "18",
        minRating: 7.5,
        minVoteCount: 300,
    },
    {
        id: "crime_series",
        title: "Top Crime Shows",
        label: "Crime Shows",
        mediaType: "tv",
        genreIds: "80",
        minRating: 7.5,
        minVoteCount: 150,
    },
    {
        id: "scifi_series",
        title: "Sci-Fi TV Shows",
        label: "Sci-Fi Shows",
        mediaType: "tv",
        genreIds: "10765",
        minRating: 7.2,
        minVoteCount: 100,
    },
    {
        id: "history_biography_movies",
        title: "History & Biographies",
        label: "History & Biographies",
        mediaType: "movie",
        genreIds: "36|18",
        minRating: 7.2,
        minVoteCount: 200,
    },
];

const RT_DAILY_THEMES = [
    {
        id: "horror_thrillers",
        title: "Horror & Thrillers",
        label: "Horror & Thrillers",
        mediaType: "movie",
        genreIds: "27|53",
        minRating: 6.8,
        minVoteCount: 100,
    },
    {
        id: "feel_good_comedies",
        title: "Feel-Good Comedies",
        label: "Comedy",
        mediaType: "movie",
        genreIds: "35",
        minRating: 6.8,
        minVoteCount: 100,
    },
    {
        id: "animation_picks",
        title: "Top Animation Picks",
        label: "Animation",
        mediaType: "movie",
        genreIds: "16",
        minRating: 7.0,
        minVoteCount: 100,
    },
    {
        id: "romance_drama",
        title: "Romance & Drama",
        label: "Romance & Drama",
        mediaType: "movie",
        genreIds: "10749|18",
        minRating: 7.0,
        minVoteCount: 100,
    },
    {
        id: "adventure_fantasy",
        title: "Adventure & Fantasy",
        label: "Adventure & Fantasy",
        mediaType: "movie",
        genreIds: "12|14",
        minRating: 7.0,
        minVoteCount: 100,
    },
    {
        id: "documentary_stories",
        title: "Documentaries & True Stories",
        label: "Documentaries",
        mediaType: "movie",
        genreIds: "99",
        minRating: 7.0,
        minVoteCount: 60,
    },
];

const SUGGESTION_SECTION_ORDER = [
    "trakt_calendar_section",
    "favorites_section",
    "daily_theme_1",
    "daily_theme_2",
    "trending_movies",
    "trending_tv",
    "top_rated_movies",
    "top_rated_tv",
    "anime_series",
    "hidden_gems_high_rated",
    "completed_tv_series",
];

const CATALOG_FILTER_SECTIONS = {
    movies: [
        "daily_theme_1",
        "daily_theme_2",
        "trending_movies",
        "top_rated_movies",
        "hidden_gems_high_rated",
    ],
    series: ["trending_tv", "top_rated_tv", "completed_tv_series"],
    anime: ["anime_series"],
};

const IMDB_SECTION_ORDER = [
    "trakt_calendar_section",
    "favorites_section",
    "imdb_daily_theme_1",
    "imdb_daily_theme_2",
    "imdb_top_movies",
    "imdb_top_tv",
    "top_rated_movies",
    "top_rated_tv",
    "hidden_gems_high_rated",
    "completed_tv_series",
];

const RT_SECTION_ORDER = [
    "trakt_calendar_section",
    "favorites_section",
    "rt_daily_theme_1",
    "rt_daily_theme_2",
    "rt_certified_movies",
    "rt_fresh_tv",
    "top_rated_movies",
    "top_rated_tv",
    "genre_horror_mystery",
    "genre_action_scifi",
    "genre_animation",
    "web_4k_latest_releases",
];

let torrentSites = [];
let currentMediaType = "tmdb";
let tmdbApiKey = localStorage.getItem("torrenthub_tmdb_key") || "";
let currentSelectedItem = null;
let currentRenderedItems = [];
let currentTvSeasonsCache = [];
let currentSeasonEpisodesCache = [];
let currentModalDataLoadPromise = Promise.resolve();
let tvEpisodeLoadRequestId = 0;
let activeQualityTags = [];
let qbitConfig = {
    enabled: true,
    url: "http://127.0.0.1:8080",
    username: "",
    password: "",
};
let activeQbitSearchId = null;
let activeQbitPollTimer = null;
let qbitSearchGeneration = 0;
let qbitDownloadsPollTimer = null;
let qbitTorrentsCache = [];
let qbitDownloadsFilter = "all";
let qbitDownloadPreferences = { sequentialDownload: true, firstLastPiecePrio: false };
let qbitPosterCache = new Map();
let qbitPosterLookupQueue = [];
let qbitPosterLookupPending = new Set();
let qbitPosterLookupRetryAfter = new Map();
let qbitPosterLookupRunning = false;
let qbitVisiblePaths = new Set();
let qbitRawResults = [];
let qbitIsSearchRunning = false;
let qbitSmartFilters = {
    only4k: false,
    onlyRemux: false,
    onlyX265: false,
    onlyHdr: false,
};
let searchHistory = [];
let openedHistory = [];
let favoriteItems = [];
let episodeNotifications = [];
let traktEpisodeNotifications = [];
let traktEpisodeNotificationPollTimer = null;
let isNotificationsOpen = false;
let traktConfig = { clientId: "", accessToken: "", days: 14, startDate: "", endDate: "" };
let autoDownloadConfig = {
    mode: "off",
    profiles: {
        series: { resolution: "1080p", minSizeGb: 0, audioKeywords: "", subtitleKeywords: "", preferredSites: "" },
        anime: { resolution: "1080p", minSizeGb: 0, audioKeywords: "", subtitleKeywords: "", preferredSites: "" },
    },
};
let autoDownloadHistory = {};
let autoDownloadActiveJobs = new Set();
let autoDownloadQueue = [];
let autoDownloadQueuedKeys = new Set();
let autoDownloadQueueRunning = false;
let currentTraktWatchedState = null;
let currentTraktWatchedKey = "";
let pendingTraktEpisodeScopeAction = null;
const traktShowIdCache = new Map();
let traktDeviceSession = null;
let traktDevicePollTimer = null;
let traktCalendarEntries = [];
let traktCalendarFilter = "all";
let traktWatchedEpisodeKeys = new Set();
let traktWatchedSyncReady = false;
let traktCalendarSyncTimer = null;
let traktCalendarSyncInProgress = false;
let catalogSectionsData = {};
let currentCatalogOrder = [];
let visibleCatalogSectionsCount = 4;
let currentCatalogFilter = "all";
let catalogFiltersEnabled = false;
let featuredReleaseItems = [];
let featuredReleaseIndex = 0;
let featuredReleaseTimer = null;
let featuredCarouselHovered = false;

let localDataFileHandle = null;
let localFileSyncTimer = null;
