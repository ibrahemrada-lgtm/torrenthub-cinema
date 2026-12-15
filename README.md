# TorrentHub Cinema

A bilingual, browser-based media discovery and torrent-search interface. It provides Arabic (RTL) and English (LTR) versions, configurable search providers, optional TMDB and Trakt features, and optional integration with a qBittorrent Web UI.

[English](#english) | [العربية](#العربية)

**Live site:** [Choose Arabic or English](https://ibrahemrada-lgtm.github.io/torrenthub-cinema/).

## English

### Features

- Arabic and English interfaces, with a language chooser at `index.html`.
- Search and browse movies, TV shows, and anime with poster-based results and curated discovery sections.
- Optional TMDB-powered search and discovery; the app does not ship with a TMDB API key.
- Configurable search providers. Search URLs use `{query}` as the search-term placeholder.
- Optional Trakt calendar and watch-history features.
- Optional qBittorrent Web UI connection for searching and managing transfers, plus configurable search and download rules.
- Browser-local favorites, history, site settings, and preferences.

### Files

| File | Description |
|---|---|
| `index.html` | Language chooser with links to open or download either version |
| `TorrentHubAr/public/index.html` | Arabic interface (right-to-left), also ready for qBittorrent |
| `TorrentHubEn/public/index.html` | English interface (left-to-right), also ready for qBittorrent |
| `index-en.html` | Direct English interface shortcut |
| `README.md` | Setup, configuration, privacy, and troubleshooting |
| `LICENSE` | MIT License |

### Screenshots

Media artwork and titles are obscured in these screenshots.

<p align="center">
  <img src="screenshots/01-home.png" width="48%" alt="Home screen with media details obscured">
  <img src="screenshots/02-search.png" width="48%" alt="Search screen with media artwork obscured">
</p>
<p align="center">
  <img src="screenshots/03-calendar.png" width="48%" alt="Trakt calendar with media artwork and titles obscured">
  <img src="screenshots/04-downloads.png" width="48%" alt="Download manager with media titles obscured">
</p>
<p align="center">
  <img src="screenshots/05-notifications.png" width="48%" alt="Notifications screen with media details obscured">
  <img src="screenshots/06-search-results.png" width="48%" alt="Torrent search with media artwork and titles obscured">
</p>

### Quick start

1. Download the files or clone this repository:
   ```bash
   git clone https://github.com/ibrahemrada-lgtm/torrenthub-cinema.git
   cd torrenthub-cinema
   ```
2. Open `index.html` and choose Arabic or English. Direct links are `TorrentHubAr/public/` for Arabic and `TorrentHubEn/public/` for English; `index-en.html` is also an English shortcut. The chooser also provides a download link for either qBittorrent-ready `index.html`.
3. For more predictable browser storage and local integrations, serve the folder over HTTP instead of opening a `file://` URL. For example, with Python installed:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000/` to choose a language, or open either direct link above.

The app is a static front end; there is no build step or bundled backend. It loads Tailwind CSS, Lucide icons, and fonts from CDNs, so an internet connection is needed for those assets and online features.

### Default search providers

The included list is: 1337x, made2seed, TorrentGalaxy, Ext.to, PirateBayProxy, UIndex, EZTV, and AnimeTosho. Availability, access requirements, and search behavior can change. Use **Manage Sites** to enable, disable, or edit providers. Keep `{query}` in a URL wherever the search term should be inserted.

### Optional integrations

#### TMDB

1. Create your own TMDB API key at [TMDB API settings](https://www.themoviedb.org/settings/api).
2. Open **TMDB Key** in the app, enter the v3 API key, then save it.
3. The key is stored in this browser's local storage. Remove it from **TMDB API Settings** when no longer needed.

Without a key, TMDB-backed search, recommendations, and discovery sections will be unavailable. Never paste a private key into a public repository or use a shared device to store it.

#### Trakt

1. Register your own application at [Trakt API applications](https://trakt.tv/oauth/applications) and copy its Client ID.
2. Open **Trakt Settings**, enter the Client ID, and choose **Generate Activation Code**.
3. Visit the displayed Trakt activation page, approve the code, then return to the app and confirm activation to retrieve the token.
4. Save the settings. The app can then load the calendar and use supported watch-history features.

The app also offers PKCE login when served over HTTPS. Trakt credentials and tokens are saved in browser local storage; clear them from Trakt Settings when disconnecting.

#### qBittorrent

1. Install and run qBittorrent, then enable its Web UI in qBittorrent settings.
2. To use this app as qBittorrent's alternative Web UI, open **Tools → Options → Web UI**, enable **Use alternative WebUI**, then browse to and select the matching `public` folder: `TorrentHubAr/public` for Arabic or `TorrentHubEn/public` for English. Both selected folders contain a file named `index.html`.
3. Open **qBittorrent** in the app and enter the Web UI base URL, username, and password. The default URL shown by the app is `http://127.0.0.1:8080`; use the address configured in your own qBittorrent instance.
4. Enable the connection and save. qBittorrent's search feature also requires its search plugins to be installed and enabled. In qBittorrent, open the **Search** tab (enable it via **View → Search Engine** if needed), click **Search plugins**, then **Install a new one → Local file** and choose the downloaded `.py` file. Enable the plugin in the plugin list. See the [official qBittorrent search-plugin installation guide](https://github.com/qbittorrent/search-plugins/wiki/Install-search-plugins).
5. Search plugins are third-party Python code. Install them only from sources you trust. Auto-search rules run only while the app is open. Detected quality, audio, and subtitle information is inferred from release names and is not guaranteed.

**Security:** qBittorrent credentials are stored in browser local storage and are not encrypted by this app. Keep the Web UI limited to localhost or a trusted private network; do not expose it directly to the public internet. The browser may also restrict connections from a hosted HTTPS page to a local qBittorrent HTTP endpoint because of CORS or private-network policies. No proxy backend is included.

### Privacy and data

- This repository contains a static front end and no application server or analytics backend.
- TMDB and Trakt requests go directly from the browser to those services. Searches opened on a configured provider send the search query to that provider.
- API keys, Trakt credentials, qBittorrent connection details, site settings, and app preferences may be stored in this browser's `localStorage`; they are not encrypted by the app.
- Do not use the app to store credentials on a shared/public computer. Clear saved integrations from their settings before handing the device to someone else.

### Troubleshooting

- **TMDB content does not load:** confirm that your own API key is saved and valid, then refresh the page.
- **Trakt will not connect:** verify the Client ID, complete the activation step, and reconnect if the token was revoked or expired.
- **qBittorrent is unavailable:** confirm qBittorrent is running, the Web UI is enabled, the URL and credentials are correct, and browser cross-origin restrictions are not blocking the request.
- **A search provider fails:** the site may be unavailable, may require access, or may have changed its URL format. Update it under **Manage Sites**.
- **GitHub Pages:** the root page lets visitors choose a language. The Arabic app is at `/TorrentHubAr/public/`; the English app is at `/TorrentHubEn/public/` (and `/index-en.html`). qBittorrent remains a local integration and must be reachable from the visitor's browser.

### Responsible use, attribution, and license

Use search providers and download tools only for content you are legally authorized to access. Provider availability and applicable laws vary by location; users are responsible for complying with copyright law and each service's terms. This project does not host, index, or distribute media files.

This product uses the TMDB API but is not endorsed or certified by TMDB. Trakt, qBittorrent, and the listed search providers are separate services and are not affiliated with this project.

This project is distributed under the [MIT License](LICENSE).

---

## العربية

**الموقع المنشور:** [اختر العربية أو الإنجليزية](https://ibrahemrada-lgtm.github.io/torrenthub-cinema/).

### نبذة

TorrentHub Cinema واجهة تعمل داخل المتصفح لاكتشاف الأفلام والمسلسلات والأنمي والبحث في مواقع التورنت. تتضمن نسخة عربية باتجاه RTL ونسخة إنجليزية باتجاه LTR، مع إمكانية إعداد مواقع البحث وربط اختياري مع TMDB وTrakt وواجهة qBittorrent Web UI.

### المزايا

- `index.html`: صفحة اختيار اللغة، وتوفر روابط لفتح أو تنزيل أي من النسختين.
- `TorrentHubAr/public/index.html`: الواجهة العربية من اليمين إلى اليسار، وجاهزة كواجهة Web UI لـ qBittorrent.
- `TorrentHubEn/public/index.html`: الواجهة الإنجليزية من اليسار إلى اليمين، وجاهزة كواجهة Web UI لـ qBittorrent.
- `index-en.html`: رابط مباشر إضافي للواجهة الإنجليزية.
- `LICENSE`: ترخيص MIT مفتوح المصدر.
- البحث وتصفح الأفلام والمسلسلات والأنمي باستخدام الملصقات والأقسام المقترحة.
- أقسام البحث والاكتشاف المعتمدة على TMDB بعد إضافة مفتاح API الخاص بك؛ لا يوجد مفتاح افتراضي مضمّن.
- إدارة مواقع البحث وتعديل روابطها، مع استخدام `{query}` مكان عبارة البحث.
- تكامل اختياري مع تقويم Trakt وسجل المشاهدة.
- تكامل اختياري مع qBittorrent للبحث وإدارة التنزيلات، مع قواعد بحث وتنزيل قابلة للإعداد.
- حفظ المفضلة والسجل والإعدادات محلياً في المتصفح.

### لقطات الشاشة

أُخفيت الصور والعناوين الخاصة بالأعمال من اللقطات المنشورة؛ راجع معرض الصور في قسم [Screenshots](#screenshots) أعلاه.

### التشغيل السريع

1. نزّل الملفات أو استنسخ المستودع:
   ```bash
   git clone https://github.com/ibrahemrada-lgtm/torrenthub-cinema.git
   cd torrenthub-cinema
   ```
2. افتح `index.html` واختر العربية أو الإنجليزية. الروابط المباشرة هي `TorrentHubAr/public/` للعربية و`TorrentHubEn/public/` للإنجليزية؛ ويتوفر أيضاً `index-en.html` كرابط مباشر للإنجليزية. توفر صفحة الاختيار رابط تنزيل لكل نسخة باسم `index.html` لتكون جاهزة لـ qBittorrent.
3. لعمل أكثر استقراراً مع التخزين المحلي والتكاملات، شغّل الملفات عبر خادم HTTP محلي بدلاً من فتحها مباشرةً بصيغة `file://`:
   ```bash
   python -m http.server 8000
   ```
   ثم افتح `http://localhost:8000/` لاختيار اللغة، أو استخدم أحد الرابطين المباشرين أعلاه.

المشروع واجهة ثابتة ولا يحتاج إلى عملية بناء أو خادم خلفي. يتم تحميل Tailwind CSS وLucide والخطوط من خدمات CDN، لذلك تحتاج الواجهة والميزات المتصلة بالإنترنت إلى اتصال بالشبكة.

### مواقع البحث الافتراضية

القائمة الافتراضية هي: 1337x وmade2seed وTorrentGalaxy وExt.to وPirateBayProxy وUIndex وEZTV وAnimeTosho. قد تتغير إتاحة هذه المواقع أو طريقة عملها أو متطلبات الوصول إليها. استخدم **Manage Sites** لتفعيل المواقع أو تعطيلها أو تعديلها. اترك `{query}` في الرابط بالمكان الذي تريد إدراج عبارة البحث فيه.

### إعداد الخدمات الاختيارية

#### TMDB

1. أنشئ مفتاح API خاصاً بك من [إعدادات TMDB API](https://www.themoviedb.org/settings/api).
2. افتح **TMDB Key** داخل التطبيق، وأدخل مفتاح v3 ثم احفظه.
3. يُحفظ المفتاح في التخزين المحلي لهذا المتصفح. احذفه من إعدادات TMDB عند عدم الحاجة إليه.

من دون المفتاح لن تعمل ميزات البحث والتوصيات والاكتشاف المعتمدة على TMDB. لا تضع مفتاحاً خاصاً داخل مستودع عام ولا تحفظه على جهاز مشترك.

#### Trakt

1. سجّل تطبيقاً خاصاً بك من [تطبيقات Trakt API](https://trakt.tv/oauth/applications) وانسخ Client ID.
2. افتح **Trakt Settings**، أدخل Client ID، ثم اختر **Generate Activation Code**.
3. افتح صفحة تفعيل Trakt المعروضة ووافق على الرمز، ثم ارجع إلى التطبيق واضغط تأكيد التفعيل لجلب الرمز تلقائياً.
4. احفظ الإعدادات لعرض التقويم واستخدام ميزات سجل المشاهدة المدعومة.

يتوفر أيضاً تسجيل PKCE عند تشغيل التطبيق على HTTPS. تُحفظ بيانات Trakt ورموز الوصول في التخزين المحلي للمتصفح؛ امسحها من إعدادات Trakt عند فصل الحساب.

#### qBittorrent

1. ثبّت qBittorrent وشغّله، ثم فعّل Web UI من إعداداته.
2. لاستخدام التطبيق كواجهة Web UI بديلة، افتح **Tools → Options → Web UI** وفعّل **Use alternative WebUI**، ثم اختر مجلد `public` المطابق للغة: `TorrentHubAr/public` للعربية أو `TorrentHubEn/public` للإنجليزية. يحتوي كلا المجلدين على ملف باسم `index.html`.
3. افتح **qBittorrent** داخل التطبيق وأدخل رابط Web UI واسم المستخدم وكلمة المرور. الرابط الافتراضي الظاهر هو `http://127.0.0.1:8080`؛ استخدم العنوان المضبوط في نسختك.
4. فعّل الاتصال واحفظ الإعدادات. تحتاج ميزة البحث في qBittorrent أيضاً إلى تثبيت إضافات البحث وتفعيلها. في qBittorrent افتح تبويب **Search** (أظهره من **View → Search Engine** إذا لم يكن ظاهراً)، ثم اضغط **Search plugins** وبعدها **Install a new one → Local file** واختر ملف الإضافة الذي ينتهي بـ `.py`، ثم فعّلها من قائمة الإضافات. راجع [دليل تثبيت إضافات البحث الرسمي لـ qBittorrent](https://github.com/qbittorrent/search-plugins/wiki/Install-search-plugins).
5. إضافات البحث شيفرات Python من جهات خارجية؛ ثبّت الإضافات من مصادر تثق بها فقط. تعمل قواعد البحث التلقائي ما دام التطبيق مفتوحاً. استنتاج الجودة والصوت والترجمة من اسم الإصدار غير مضمون.

**تنبيه أمني:** تُحفظ بيانات qBittorrent في التخزين المحلي للمتصفح ولا يقوم التطبيق بتشفيرها. احصر Web UI على الجهاز المحلي أو شبكة خاصة موثوقة، ولا تعرضه مباشرةً على الإنترنت. قد يمنع المتصفح أيضاً الاتصال بين صفحة مستضافة عبر HTTPS وواجهة qBittorrent المحلية عبر HTTP بسبب سياسات CORS أو الشبكات الخاصة. لا يتضمن المشروع خادماً وسيطاً.

### الخصوصية والبيانات

- المستودع واجهة ثابتة ولا يحتوي على خادم تطبيق أو خادم تحليلات.
- يتصل المتصفح مباشرةً بخدمات TMDB وTrakt. وعند فتح البحث في موقع مضاف، تُرسل عبارة البحث إلى ذلك الموقع.
- قد تُخزّن مفاتيح API وبيانات Trakt وبيانات اتصال qBittorrent ومواقع البحث والتفضيلات في `localStorage` للمتصفح؛ التطبيق لا يشفّرها.
- لا تحفظ بيانات الدخول على جهاز عام أو مشترك. امسح بيانات التكاملات من إعداداتها قبل تسليم الجهاز لشخص آخر.

### حل المشكلات

- **محتوى TMDB لا يظهر:** تأكد من حفظ مفتاح API الخاص بك وصلاحيته، ثم حدّث الصفحة.
- **تعذر الاتصال بـ Trakt:** تحقق من Client ID وأكمل خطوة التفعيل، ثم أعد الاتصال إذا أُلغي الرمز أو انتهت صلاحيته.
- **qBittorrent غير متاح:** تأكد من تشغيل البرنامج وتفعيل Web UI وصحة الرابط وبيانات الدخول، وتحقق من أن المتصفح لا يمنع الطلب بسبب قيود الاتصال بين النطاقات.
- **موقع بحث لا يعمل:** قد يكون متوقفاً أو يتطلب صلاحية وصول أو غيّر صيغة الرابط؛ حدّثه من **Manage Sites**.
- **GitHub Pages:** الصفحة الرئيسية تتيح اختيار اللغة. الواجهة العربية على `/TorrentHubAr/public/` والإنجليزية على `/TorrentHubEn/public/` (وتتوفر أيضاً عبر `/index-en.html`). تكامل qBittorrent يبقى محلياً ويجب أن يكون متاحاً من متصفح المستخدم.

### الاستخدام المسؤول والنسبة والترخيص

استخدم مواقع البحث وأدوات التنزيل فقط للوصول إلى محتوى يحق لك الوصول إليه قانونياً. تختلف القوانين والإتاحة حسب البلد، والمستخدم مسؤول عن الالتزام بحقوق النشر وشروط الخدمات. هذا المشروع لا يستضيف ملفات وسائط ولا يوزعها.

يستخدم هذا المنتج TMDB API، لكنه غير معتمد أو موصى به من TMDB. خدمات Trakt وqBittorrent ومواقع البحث مستقلة وغير تابعة لهذا المشروع.

هذا المشروع متاح كمصدر مفتوح بموجب [ترخيص MIT](LICENSE).