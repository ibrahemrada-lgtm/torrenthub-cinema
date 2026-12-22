(() => {
    const languagePairs = [
        {
            en: "TorrentHub Cinema | Poster-Based Torrent Search",
            ar: "TorrentHub Cinema | لوحة بحث التورنت بالبوسترات",
        },
        { en: "Sync data with a local file", ar: "مزامنة البيانات مع ملف على الحاسبة" },
        { en: "Backup", ar: "نسخة احتياطية" },
        { en: "Downloads", ar: "التحميلات" },
        { en: "Favorites", ar: "المفضلة" },
        { en: "Watch History", ar: "سجل المشاهدة" },
        { en: "Trakt Settings", ar: "إعدادات Trakt" },
        { en: "Trakt Calendar", ar: "تقويم Trakt" },
        { en: "📅 Trakt Calendar", ar: "📅 تقويم Trakt" },
        { en: "Settings", ar: "الإعدادات" },
        { en: "⚙️ Settings", ar: "⚙️ الإعدادات" },
        { en: "Notifications", ar: "الإشعارات" },
        { en: "New Episode Notifications", ar: "إشعارات الحلقات الجديدة" },
        { en: "Mark All as Read", ar: "تحديد الكل كمقروء" },
        { en: "TMDB Key", ar: "مفتاح TMDB" },
        { en: "My Sites", ar: "مواقعي" },
        { en: "My Sites (", ar: "مواقعي (" },
        { en: "Quick Search", ar: "بحث سريع" },
        { en: "Search", ar: "بحث" },
        { en: "Top New Releases", ar: "أعمال جديدة قوية" },
        { en: "Loading picks...", ar: "جاري الاختيار..." },
        { en: "Refresh New Releases", ar: "تحديث الأعمال الجديدة" },
        { en: "Finding the best new picks for you...", ar: "نختار لك الأعمال الأقوى الجديدة..." },
        {
            en: "We collect the latest digital movie releases and highly rated TV shows and anime.",
            ar: "نجمع أحدث الأفلام المتوفرة رقميًا والمسلسلات والأنمي ذات التقييمات العالية.",
        },
        { en: "Previous Item", ar: "العمل السابق" },
        { en: "Next Item", ar: "العمل التالي" },
        { en: "More Info", ar: "معلومات أكثر" },
        { en: "See More", ar: "عرض المزيد" },
        { en: "Watch Trailer", ar: "مشاهدة التريلر" },
        { en: "Close", ar: "إغلاق" },
        { en: 'dir="ltr"', ar: 'dir="auto"' },
        {
            en: "Search for a movie, TV show, or anime... (e.g. Dune, Breaking Bad, Attack on Titan)",
            ar: "ابحث عن فيلم أو مسلسل أو أنمي... (مثال: Dune, Breaking Bad, Attack on Titan)",
        },
        {
            en: 'placeholder="Search for a movie, TV show, or anime... (e.g. Dune, Breaking Bad, Attack on Titan)"',
            ar: 'placeholder="ابحث عن فيلم أو مسلسل أو أنمي... (مثال: Dune, Breaking Bad, Attack on Titan)"',
        },
        { en: "Recent Searches", ar: "عمليات البحث السابقة" },
        { en: "Clear History", ar: "مسح السجل" },
        { en: "Poster Search", ar: "بحث بالبوسترات" },
        { en: "Quick Direct Search", ar: "بحث مباشر سريع" },
        { en: "❤️ Favorites", ar: "❤️ المفضلة" },
        { en: "⬇️ Downloads", ar: "⬇️ التحميلات" },
        { en: "Suggestions:", ar: "مقترحات:" },
        {
            en: "Your enabled torrent sites (click a site to open it):",
            ar: "مواقع التورنت المفعّلة لديك (اضغط على أي موقع لفتحه مباشرة):",
        },
        { en: "Manage Sites", ar: "إضافة / تعديل المواقع" },
        { en: "Find Something to Watch", ar: "اكتشف شي يناسبك" },
        { en: "Choose a Mood", ar: "اختار جوّك" },
        {
            en: "Two rotating daily themes with trusted TMDB picks, refreshed without repeating",
            ar: "موضوعان عشوائيان يتبدلان يوميًا بدون تكرار، مع ترشيحات TMDB موثوقة",
        },
        { en: "Filter Recommendation Lists", ar: "تصفية قوائم الاقتراحات" },
        { en: "All", ar: "الكل" },
        { en: "Type", ar: "النوع" },
        { en: "Year", ar: "السنة" },
        { en: "e.g. 2024", ar: "مثال: 2024" },
        { en: "Movies", ar: "أفلام" },
        { en: "TV Shows", ar: "مسلسلات" },
        { en: "Anime", ar: "أنمي" },
        { en: "Loading posters and lists...", ar: "جاري جلب البوسترات والقوائم..." },
        { en: "Load More Sections ↓", ar: "عرض المزيد من الأقسام بالأسفل ↓" },
        { en: "No matching posters found", ar: "لم يتم العثور على بوسترات مطابقة" },
        {
            en: "Check the title or try searching torrent sites directly.",
            ar: "تأكد من كتابة الاسم بشكل صحيح، أو استخدم البحث المباشر في مواقع التورنت.",
        },
        { en: "Search Torrent Sites Directly", ar: "ابحث مباشرة في مواقع التورنت" },
        { en: "Torrent Search Studio", ar: "استوديو تجهيز البحث في التورنت" },
        { en: "Checking Trakt watch status", ar: "جارٍ التحقق من حالة المشاهدة في Trakt" },
        {
            en: 'title="Checking Trakt watch status"\u003e',
            ar: 'title="جارٍ التحقق من حالة المشاهدة في Trakt"\u003e',
        },
        { en: "Favorite", ar: "مفضلة" },
        { en: "Auto-search Latest Episode", ar: "بحث تلقائي لأحدث حلقة" },
        { en: "✓ Set as Latest Episode", ar: "✓ تحديث كآخر حلقة" },
        { en: "Select Season and Episode (S01E01)", ar: "تحديد الموسم والحلقة (S01E01)" },
        { en: "Season", ar: "الموسم (Season)" },
        { en: "Episode or Full Season", ar: "الحلقة أو موسم كامل" },
        { en: "Complete Season", ar: "Complete Season (موسم كامل)" },
        {
            en: "Search query sent to sites (you can edit it):",
            ar: "عبارة البحث المرسلة للمواقع (يمكنك تعديلها):",
        },
        { en: "Search in", ar: "بحث في" },
        { en: "Copy", ar: "نسخ" },
        { en: "Add Quality:", ar: "إضافة جودة:" },
        {
            en: "qBittorrent Search Results (Videos Only)",
            ar: "نتائج محرك بحث qBittorrent (فيديوهات فقط)",
        },
        { en: "Quick Filters:", ar: "فلترة سريعة:" },
        { en: "4K Only", ar: "4K فقط" },
        { en: "REMUX Only", ar: "REMUX فقط" },
        { en: "x265 Only", ar: "x265 فقط" },
        { en: "Reset Filters", ar: "إعادة ضبط الفلاتر" },
        { en: "Min File Size (GB)", ar: "حجم الملف من (GB)" },
        { en: "e.g. 2", ar: "مثال: 2" },
        { en: "Max File Size (GB)", ar: "حجم الملف إلى (GB)" },
        { en: "e.g. 80", ar: "مثال: 80" },
        { en: "Minimum Seeders", ar: "الحد الأدنى لـ Seeders" },
        { en: "e.g. 10", ar: "مثال: 10" },
        { en: "Sort Results", ar: "ترتيب النتائج" },
        { en: "Most Seeders", ar: "الأكثر Seeders" },
        { en: "Largest", ar: "الأكبر حجماً" },
        { en: "Smallest", ar: "الأصغر حجماً" },
        { en: "Choose a Torrent Site to Search:", ar: "اختر موقع التورنت للبحث فيه:" },
        { en: "Open All Sites", ar: "فتح في الكل دفعة واحدة" },
        { en: "Update Watch Status on Trakt", ar: "تحديث المشاهدة في Trakt" },
        { en: "Close", ar: "إغلاق" },
        { en: "This Episode Only", ar: "هذه الحلقة فقط" },
        {
            en: "Change the selected episode\u0027s status without affecting other episodes",
            ar: "تغيير حالة الحلقة المحددة دون باقي الحلقات",
        },
        { en: "All aired episodes of the series", ar: "كل حلقات المسلسل المعروضة" },
        {
            en: "Includes aired episodes before and after the selected episode",
            ar: "يشمل الحلقات المعروضة قبل وبعد الحلقة المحددة",
        },
        { en: "Cancel", ar: "إلغاء" },
        { en: "Manage Sites \u0026 Local Storage", ar: "إدارة المواقع والتخزين على الحاسبة" },
        {
            en: "Automatic Local Storage \u0026 Browser Sync",
            ar: "تخزين تلقائي على الحاسبة ومشاركة بين المتصفحات",
        },
        {
            en: "Link the app to a file on your computer (such as",
            ar: "اربط التطبيق بملف على حاسبتك (مثل",
        },
        {
            en: ") to save changes automatically. Select the same file in another browser to load your data!",
            ar: ") ليحفظ كل التغييرات تلقائياً على القرص، وعند فتح أي متصفح آخر اختر نفس الملف لتحميل كل بياناتك!",
        },
        { en: "Status: No local file linked", ar: "الحالة: غير مربوط بملف على الحاسبة حالياً" },
        { en: "Create New File", ar: "إنشاء ملف جديد" },
        { en: "Open Existing File", ar: "فتح ملف موجود" },
        { en: "Unlink", ar: "فصل" },
        {
            en: "Or manually export/import for browsers that do not support direct linking:",
            ar: "أو تصدير/استيراد يدوي لمتصفحات لا تدعم الربط المباشر:",
        },
        { en: "Export JSON", ar: "تصدير JSON" },
        { en: "Import JSON", ar: "استيراد JSON" },
        { en: "+ Add Torrent Site", ar: "+ إضافة موقع تورنت جديد" },
        { en: "Cancel Edit", ar: "إلغاء التعديل" },
        { en: "Site Name", ar: "اسم الموقع" },
        { en: "e.g. 1337x", ar: "مثال: 1337x" },
        { en: "Category", ar: "التصنيف" },
        { en: "General / Movies", ar: "عام / أفلام" },
        { en: "4K / High Quality", ar: "4K / جودة عالية" },
        { en: "4K / High Quality", ar: "4K / جودة عالية" },
        { en: "Games \u0026 Software", ar: "ألعاب وبرامج" },
        { en: "Private", ar: "خاص (Private)" },
        { en: "Card Color", ar: "لون البطاقة" },
        { en: "Indigo", ar: "أزرق نيلي (Indigo)" },
        { en: "Cyan", ar: "سماوي (Cyan)" },
        { en: "Emerald", ar: "أخضر زمردي (Emerald)" },
        { en: "Amber", ar: "ذهبي (Amber)" },
        { en: "Rose", ar: "أحمر وردي (Rose)" },
        { en: "Search URL (use", ar: "رابط البحث (استخدم" },
        { en: "as the search term placeholder)", ar: "مكان كلمة البحث)" },
        { en: "Save Site", ar: "حفظ الموقع" },
        { en: "Currently Saved Sites", ar: "المواقع المحفوظة حالياً" },
        { en: "Restore Defaults", ar: "استعادة الافتراضي" },
        { en: "TMDB API Settings", ar: "إعدادات TMDB API" },
        {
            en: "Enter your own TMDB API key to use recommendations, streaming, IMDb, and Rotten Tomatoes.",
            ar: "أدخل مفتاح TMDB الخاص بك لعرض أقسام الاقتراحات والمنصات وIMDb وRotten Tomatoes.",
        },
        { en: "Enter your TMDB API key...", ar: "أدخل مفتاح TMDB هنا..." },
        { en: "Remove Key", ar: "حذف المفتاح" },
        { en: "Save \u0026 Enable", ar: "حفظ وتفعيل" },
        { en: "Search Torrent Sites Directly", ar: "بحث مباشر في مواقع التورنت" },
        {
            en: "Enter a game, software, or movie title:",
            ar: "اكتب اسم اللعبة، البرنامج، أو الفيلم مباشرة:",
        },
        { en: "Choose a Site:", ar: "اختر الموقع:" },
        { en: "Open on All Sites", ar: "فتح في جميع المواقع" },
        { en: "Connect Search to qBittorrent (Web UI)", ar: "ربط البحث مع qBittorrent (Web UI)" },
        { en: "Enable sending to qBittorrent", ar: "تفعيل الإرسال إلى qBittorrent" },
        { en: "qBittorrent Web UI URL", ar: "رابط qBittorrent Web UI" },
        { en: "Username", ar: "اسم المستخدم" },
        { en: "Password", ar: "كلمة المرور" },
        { en: "Open qBittorrent Web UI", ar: "فتح واجهة qBittorrent" },
        { en: "Save Settings", ar: "حفظ الإعدادات" },
        { en: "Auto Search \u0026 Download Settings", ar: "إعدادات البحث والتنزيل التلقائي" },
        { en: "Mode", ar: "طريقة العمل" },
        { en: "Disable Feature", ar: "إيقاف الخاصية" },
        {
            en: "Search Automatically; Confirm Before Adding",
            ar: "بحث تلقائي، وأوافق قبل الإضافة",
        },
        { en: "Search and Add Automatically", ar: "بحث وإضافة تلقائيًا" },
        { en: "TV Shows", ar: "المسلسلات" },
        { en: "Minimum Resolution", ar: "أقل دقة مقبولة" },
        { en: "4K / 2160p or Higher", ar: "4K / 2160p فما فوق" },
        { en: "1080p or Higher", ar: "1080p فما فوق" },
        { en: "720p or Higher", ar: "720p فما فوق" },
        { en: "Any Resolution", ar: "أي دقة" },
        { en: "Accepted Audio Formats (Match Any)", ar: "صيغ صوت مقبولة (يكفي تطابق واحدة)" },
        { en: "e.g. DDP, AAC, Dual Audio", ar: "مثال: DDP, AAC, Dual Audio" },
        {
            en: "Required Subtitle Keywords (All Must Match)",
            ar: "كلمات الترجمة المطلوبة (يجب تطابق كلها)",
        },
        { en: "e.g. Arabic, Multi-Sub", ar: "مثال: Arabic, Multi-Sub" },
        {
            en: "Preferred qBittorrent Search Engines, in Order",
            ar: "محركات qBittorrent المفضلة، بالترتيب",
        },
        { en: "e.g. 1337x, EZTV", ar: "مثال: 1337x, EZTV" },
        { en: "Anime", ar: "الأنمي" },
        { en: "e.g. Japanese, AAC", ar: "مثال: Japanese, AAC" },
        { en: "e.g. Nyaa, AnimeTosho", ar: "مثال: Nyaa, AnimeTosho" },
        {
            en: "Automatic search runs while the app is open and uses enabled qBittorrent search engines. Audio, subtitles, and resolution are inferred from the release name and cannot be guaranteed if they are not listed.",
            ar: "البحث التلقائي يعمل بينما صفحة التطبيق مفتوحة ويستخدم محركات البحث المفعّلة في qBittorrent. الصوت والترجمات والدقة تُقدّر من اسم الإصدار فقط؛ إذا ما ذكرها الاسم ما نكدر نضمنها قبل التنزيل.",
        },
        { en: "All Items", ar: "جميع العناصر" },
        { en: "Connect a Trakt Account to View Calendar", ar: "ربط حساب Trakt لعرض Calendar" },
        { en: "Enter your", ar: "أدخل" },
        { en: ", then use", ar: "ثم استخدم" },
        {
            en: "Connect with Activation Code (Device Code)",
            ar: "ربط برمز التفعيل (Device Code)",
        },
        { en: "to avoid restrictions", ar: "لتجنب قيود" },
        { en: "and retrieve", ar: "واستخراج" },
        { en: "automatically.", ar: "تلقائياً." },
        { en: "Enter your Trakt Client ID...", ar: "أدخل Trakt Client ID..." },
        {
            en: "Quick Device Code Connection (No Redirect URI)",
            ar: "ربط سريع عبر Device Code (بدون Redirect URI)",
        },
        { en: "Generate Activation Code", ar: "توليد رمز التفعيل" },
        { en: "Activation Code (User Code):", ar: "رمز التفعيل (User Code):" },
        {
            en: "Open the activation page, enter the code above, then click",
            ar: "افتح صفحة التفعيل وأدخل الرمز أعلاه، ثم اضغط",
        },
        { en: "Confirm Activation \u0026 Get Token", ar: "تأكيد التفعيل وجلب Token" },
        { en: "Open auth.trakt.tv/activate", ar: "فتح auth.trakt.tv/activate" },
        {
            en: "Or try OAuth PKCE (requires an HTTPS URL):",
            ar: "أو محاولة OAuth PKCE (يتطلب رابط HTTPS):",
        },
        {
            en: "Shown after activation, or paste your token here...",
            ar: "يظهر هنا تلقائياً بعد التفعيل أو الصقه هنا...",
        },
        { en: "Start Date / From (Optional)", ar: "تاريخ البداية / من (اختياري)" },
        { en: "Displayed Range", ar: "الفترة المعروضة" },
        { en: "Open / Custom Date", ar: "تاريخ مفتوح / مخصص" },
        { en: "To Date", ar: "إلى تاريخ" },
        {
            en: "Choose a start and end date, up to one year. Ranges longer than 30 days require manual refreshes.",
            ar: "اختر البداية والنهاية، بحد أقصى سنة. النطاقات الأطول من 30 يومًا تحتاج تحديثًا يدويًا.",
        },
        { en: "Clear Connection", ar: "مسح الربط" },
        { en: "Save", ar: "حفظ" },
        { en: "Save \u0026 View Calendar", ar: "حفظ وعرض Calendar" },
        { en: "Done", ar: "تمت العملية بنجاح" },
        { en: "Fast Index", ar: "فهرس سريع" },
        { en: "Anime / High Quality", ar: "أنمي / جودة عالية" },
        { en: "DC Universe", ar: "عالم DC" },
        { en: "The Lord of the Rings", ar: "سيد الخواتم" },
        { en: "Harry Potter", ar: "هاري بوتر" },
        { en: "Star Wars", ar: "حرب النجوم" },
        { en: "Jurassic Park", ar: "العالم الجوراسي" },
        { en: "Pirates of the Caribbean", ar: "قراصنة الكاريبي" },
        { en: "The Matrix", ar: "ماتريكس" },
        { en: "Fast \u0026 Furious", ar: "فاست أند فيوريس" },
        { en: "The Hunger Games", ar: "ألعاب الجوع" },
        { en: "Avatar", ar: "أفاتار" },
        { en: "Toy Story", ar: "حكاية لعبة" },
        { en: "Marvel Universe", ar: "عالم مارفل" },
        { en: "Crime \u0026 Mystery • Movies", ar: "جريمة وغموض • أفلام" },
        { en: "Crime \u0026 Mystery", ar: "جريمة وغموض" },
        { en: "Sci-Fi \u0026 Fantasy", ar: "خيال علمي وفانتازيا" },
        { en: "Highly Rated Drama", ar: "دراما عالية التقييم" },
        { en: "Drama", ar: "دراما" },
        { en: "Top Crime Shows", ar: "مسلسلات جريمة قوية" },
        { en: "Crime Shows", ar: "مسلسلات جريمة" },
        { en: "Sci-Fi TV Shows", ar: "مسلسلات خيال علمي" },
        { en: "Sci-Fi Shows", ar: "مسلسلات خيال علمي" },
        { en: "History \u0026 Biographies", ar: "تاريخ وسير ذاتية" },
        { en: "Horror \u0026 Thrillers", ar: "رعب وتشويق" },
        { en: "Feel-Good Comedies", ar: "كوميديا ترفع المزاج" },
        { en: "Comedy", ar: "كوميديا" },
        { en: "Top Animation Picks", ar: "أنيميشن يستاهل" },
        { en: "Animation", ar: "أنيميشن" },
        { en: "Romance \u0026 Drama", ar: "رومانسية ودراما" },
        { en: "Adventure \u0026 Fantasy", ar: "مغامرات وخيال" },
        { en: "Documentaries \u0026 True Stories", ar: "وثائقيات وقصص حقيقية" },
        { en: "Documentaries", ar: "وثائقيات" },
        {
            en: "✅ Automatically linked to local file: ${fileName}",
            ar: "✅ مربوط تلقائياً بملف الحاسبة: ${fileName}",
        },
        { en: "en-US", ar: "ar-IQ" },
        {
            en: '✅ Automatically saved to "${localDataFileHandle.name}" (${timeNow})',
            ar: '✅ محفوظ تلقائياً في "${localDataFileHandle.name}" (${timeNow})',
        },
        {
            en: '✅ Data saved to "${localDataFileHandle.name}" locally',
            ar: '✅ تم حفظ البيانات في "${localDataFileHandle.name}" على الحاسبة',
        },
        {
            en: "⚠️ Could not write to the file. Select it again to grant permission.",
            ar: "⚠️ تعذرت الكتابة في الملف. أعد اختيار الملف لمنح الصلاحية.",
        },
        {
            en: "This browser does not support direct saving. Use Chrome, Edge, or Export JSON.",
            ar: "هذا المتصفح لا يدعم الحفظ المباشر. استخدم Chrome أو Edge أو زر تصدير JSON.",
        },
        {
            en: "Could not create the local storage file",
            ar: "تعذر إنشاء ملف التخزين على الحاسبة",
        },
        {
            en: '✅ Linked and synced data from "${handle.name}"!',
            ar: '✅ تم ربط ومزامنة البيانات من "${handle.name}"!',
        },
        { en: "Could not open or read the local file", ar: "تعذر فتح أو قراءة الملف من الحاسبة" },
        { en: "Local file unlinked", ar: "تم فصل الربط مع ملف الحاسبة" },
        { en: "✅ Backup exported as JSON", ar: "✅ تم تصدير النسخة الاحتياطية (JSON) بنجاح" },
        {
            en: "✅ Backup imported and all your data was updated!",
            ar: "✅ تم استيراد النسخة الاحتياطية وتحديث كل بياناتك!",
        },
        {
            en: "Could not read the backup file. Make sure it is valid JSON.",
            ar: "تعذر قراءة ملف النسخة الاحتياطية. تأكد من أنه ملف JSON صالح.",
        },
        { en: "Enter your Trakt Client ID first", ar: "أدخل Trakt Client ID أولاً" },
        { en: "Generating a Trakt activation code...", ar: "جاري توليد رمز التفعيل من Trakt..." },
        { en: "Could not generate an activation code", ar: "تعذر توليد رمز التفعيل" },
        {
            en: "Waiting for you to approve the code on Trakt...",
            ar: "بانتظار موافقتك على الرمز في صفحة Trakt...",
        },
        {
            en: "Could not start the Trakt Device Code connection",
            ar: "تعذر بدء ربط Device Code مع Trakt",
        },
        { en: 'Click "Generate Activation Code" first', ar: 'اضغط "توليد رمز التفعيل" أولاً' },
        {
            en: 'The code expired. Click "Generate Activation Code" to create a new one.',
            ar: 'انتهت صلاحية الرمز. اضغط "توليد رمز التفعيل" لإنشاء رمز جديد.',
        },
        {
            en: "✅ Activation complete; Access Token retrieved!",
            ar: "✅ تم التفعيل واستخراج Access Token بنجاح!",
        },
        { en: "✅ Trakt account connected successfully!", ar: "✅ تم ربط حساب Trakt بنجاح!" },
        {
            en: "The code has not been approved on Trakt yet. Approve it, then try again.",
            ar: "لم يتم تأكيد الرمز بعد في صفحة Trakt. أكمل الموافقة ثم أعد المحاولة.",
        },
        {
            en: "The activation code was cancelled or expired.",
            ar: "تم إلغاء أو انتهاء صلاحية رمز التفعيل.",
        },
        {
            en: "Could not check activation status right now",
            ar: "تعذر التحقق من حالة التفعيل الآن",
        },
        {
            en: "This browser does not support Web Crypto PKCE in this context",
            ar: "المتصفح لا يدعم Web Crypto PKCE في هذا السياق",
        },
        { en: "Could not start Trakt sign-in", ar: "تعذر بدء تسجيل الدخول عبر Trakt" },
        {
            en: "Enter an Authorization Code or callback URL first",
            ar: "أدخل Authorization Code أو رابط العودة أولاً",
        },
        {
            en: 'Click "PKCE Login" first to create a PKCE session',
            ar: 'اضغط "PKCE Login" أولاً حتى تتولد جلسة PKCE',
        },
        {
            en: "Could not check Trakt authorization status",
            ar: "تعذر التحقق من حالة تفويض Trakt",
        },
        { en: "Retrieving the Trakt access token...", ar: "جاري استخراج رمز الوصول من Trakt..." },
        {
            en: "✅ Signed in; Access Token retrieved!",
            ar: "✅ تم تسجيل الدخول واستخراج Access Token بنجاح!",
        },
        {
            en: 'Could not exchange the Trakt authorization code. Use "Generate Activation Code" for local URLs.',
            ar: 'تعذر تبديل رمز التفويض من Trakt. استخدم "توليد رمز التفعيل" للروابط المحلية.',
        },
        {
            en: "Settings saved; automatic downloads disabled",
            ar: "تم حفظ الإعدادات وإيقاف التنزيل التلقائي",
        },
        {
            en: "Rules saved. Enable qBittorrent to download.",
            ar: "تم حفظ القواعد، فعّل ربط qBittorrent حتى يعمل التنزيل",
        },
        {
            en: "Rules saved. Connect Trakt to detect new episodes.",
            ar: "تم حفظ القواعد، اربط Trakt حتى يكتشف الحلقات الجديدة",
        },
        {
            en: "Search and auto-download rules saved",
            ar: "تم حفظ قواعد البحث والتنزيل التلقائي",
        },
        {
            en: "Trakt history-read permission is unavailable. Reconnect your account.",
            ar: "صلاحية قراءة سجل Trakt غير متوفرة. أعد ربط الحساب.",
        },
        {
            en: "Could not sync watch history with Trakt.",
            ar: "تعذر مزامنة سجل المشاهدة مع Trakt.",
        },
        {
            en: "Trakt show-search permission is unavailable. Reconnect your account.",
            ar: "صلاحية البحث عن المسلسل في Trakt غير متوفرة. أعد ربط الحساب.",
        },
        {
            en: "Could not convert the show ID to Trakt (HTTP ${response.status}).",
            ar: "تعذر تحويل معرّف المسلسل إلى Trakt (HTTP ${response.status}).",
        },
        {
            en: "Trakt could not find a show matching the TMDB ID.",
            ar: "لم يعثر Trakt على مسلسل يطابق معرّف TMDB.",
        },
        {
            en: "Could not find the episode ID on Trakt (HTTP ${response.status}).",
            ar: "تعذر العثور على معرّف الحلقة في Trakt (HTTP ${response.status}).",
        },
        {
            en: "Trakt did not return a valid ID for the selected episode.",
            ar: "لم يُرجع Trakt معرّفاً صالحاً للحلقة المحددة.",
        },
        {
            en: "Trakt season-read permission is unavailable. Reconnect your account.",
            ar: "صلاحية قراءة مواسم Trakt غير متوفرة. أعد ربط الحساب.",
        },
        {
            en: "Could not load the show seasons from Trakt (HTTP ${seasonsResponse.status}).",
            ar: "تعذر جلب مواسم المسلسل من Trakt (HTTP ${seasonsResponse.status}).",
        },
        {
            en: "Could not load all seasons from Trakt; watch history was not updated.",
            ar: "تعذر جلب مواسم المسلسل كاملة من Trakt؛ لم يتم تحديث سجل المشاهدة.",
        },
        {
            en: "Trakt episode-read permission is unavailable. Reconnect your account.",
            ar: "صلاحية قراءة حلقات Trakt غير متوفرة. أعد ربط الحساب.",
        },
        {
            en: "Could not load season ${seasonNum} episodes from Trakt (HTTP ${response.status}).",
            ar: "تعذر جلب حلقات الموسم ${seasonNum} من Trakt (HTTP ${response.status}).",
        },
        {
            en: "The selected episode is not among the episodes shown on Trakt.",
            ar: "الحلقة المحددة غير موجودة ضمن الحلقات المعروضة في Trakt.",
        },
        {
            en: "Could not verify the episode history on Trakt (HTTP ${response.status}).",
            ar: "تعذر التحقق من سجل الحلقة في Trakt (HTTP ${response.status}).",
        },
        { en: "Connect your Trakt account first", ar: "اربط حساب Trakt أولاً" },
        {
            en: "Select an available episode to update its watch status",
            ar: "حدد حلقة متاحة لتحديث المشاهدة",
        },
        {
            en: "An episode cannot be marked watched before it airs",
            ar: "لا يمكن تسجيل حلقة لم تُعرض بعد",
        },
        { en: "Mark Unwatched on Trakt", ar: "إلغاء تسجيل المشاهدة في Trakt" },
        { en: "Mark as Watched on Trakt", ar: "تسجيل كمشاهَد في Trakt" },
        { en: "Checking...", ar: "جارٍ التحقق..." },
        { en: "Connect Trakt", ar: "اربط Trakt" },
        { en: "Select an episode", ar: "حدد حلقة" },
        { en: "Not Yet Aired", ar: "لم تعرض بعد" },
        { en: "Watched", ar: "تمت المشاهدة" },
        { en: "Could not verify", ar: "تعذر التحقق" },
        { en: "Check", ar: "تحقق" },
        { en: "Not Watched", ar: "غير مشاهدة" },
        { en: "Mark Unwatched", ar: "إلغاء تسجيل المشاهدة" },
        { en: "Mark Watched on Trakt", ar: "تسجيل المشاهدة في Trakt" },
        {
            en: "Choose what to mark unwatched: this episode only, or all aired episodes in the series.",
            ar: "اختار نطاق إلغاء المشاهدة: الحلقة المحددة فقط، أو كل حلقات المسلسل التي عُرضت.",
        },
        {
            en: "Choose what to mark watched: this episode only, or all aired episodes in the series.",
            ar: "اختار نطاق تسجيل المشاهدة: الحلقة المحددة فقط، أو كل حلقات المسلسل التي عُرضت.",
        },
        {
            en: "The selected episode changed; refresh its watch status",
            ar: "تغيرت الحلقة المحددة؛ حدّث حالة المشاهدة من جديد",
        },
        {
            en: "Trakt authorization is unavailable. Reconnect your account.",
            ar: "صلاحية Trakt غير متوفرة. أعد ربط الحساب.",
        },
        {
            en: "Could not verify watch status (HTTP ${response.status}).",
            ar: "تعذر التحقق من حالة المشاهدة (HTTP ${response.status}).",
        },
        { en: "Could not check watch status", ar: "تعذر التحقق من حالة المشاهدة" },
        {
            en: "Connect Trakt and select an episode or movie first",
            ar: "اربط Trakt وحدد حلقة أو فيلماً أولاً",
        },
        {
            en: "The episode status changed on Trakt; it has been refreshed",
            ar: "تغيرت حالة الحلقة في Trakt؛ تم تحديثها",
        },
        {
            en: "No more episodes to update in this range",
            ar: "لا توجد حلقات أخرى لتحديثها في هذا النطاق",
        },
        {
            en: "Insufficient permission to update watch status on Trakt. Reconnect your account.",
            ar: "صلاحية تحديث المشاهدة في Trakt غير كافية. أعد ربط الحساب.",
        },
        {
            en: "Could not update Trakt watch status (HTTP ${response.status}).",
            ar: "تعذر تحديث حالة المشاهدة في Trakt (HTTP ${response.status}).",
        },
        {
            en: "Trakt updated only ${Number.isInteger(affectedCount) ? affectedCount : 0} of ${affectedEpisodes.length} episodes; the full range was not confirmed.",
            ar: "Trakt حدّث ${Number.isInteger(affectedCount) ? affectedCount : 0} من أصل ${affectedEpisodes.length} حلقة فقط؛ لم يتم تأكيد تحديث النطاق كاملًا.",
        },
        {
            en: "Marked ${currentSelectedItem?.title || \u0027the movie\u0027} as unwatched on Trakt",
            ar: "تم إلغاء مشاهدة ${currentSelectedItem?.title || \u0027الفيلم\u0027} في Trakt",
        },
        {
            en: "Marked ${currentSelectedItem?.title || \u0027the movie\u0027} as watched on Trakt",
            ar: "تم تسجيل ${currentSelectedItem?.title || \u0027الفيلم\u0027} كمشاهَد في Trakt",
        },
        {
            en: "Marked ${target.episodeCode} as unwatched on Trakt",
            ar: "تم إلغاء مشاهدة ${target.episodeCode} في Trakt",
        },
        {
            en: "Marked ${target.episodeCode} as watched on Trakt",
            ar: "تم تسجيل ${target.episodeCode} كمشاهدة في Trakt",
        },
        {
            en: "Marked ${affectedEpisodes.length} aired episodes as unwatched on Trakt",
            ar: "تم إلغاء مشاهدة ${affectedEpisodes.length} حلقة معروضة في Trakt",
        },
        {
            en: "Marked ${affectedEpisodes.length} aired episodes as watched on Trakt",
            ar: "تم تسجيل ${affectedEpisodes.length} حلقة معروضة كمشاهدة في Trakt",
        },
        { en: "Could not update watch status on Trakt", ar: "تعذر تحديث المشاهدة في Trakt" },
        {
            en: "Not enough Trakt data to update the episode status",
            ar: "لا تتوفر بيانات Trakt الكافية لتحديث حالة الحلقة",
        },
        { en: "Marking as unwatched on Trakt", ar: "جارٍ إلغاء المشاهدة على Trakt" },
        { en: "Updating on Trakt", ar: "جارٍ التحديث على Trakt" },
        {
            en: "Episodes up to this one are marked as watched on Trakt",
            ar: "الحلقات حتى هذه الحلقة مسجلة كمشاهدة في Trakt",
        },
        {
            en: "Insufficient permission to update Trakt watch history. Reconnect your account.",
            ar: "صلاحية تحديث سجل المشاهدة في Trakt غير كافية. أعد ربط الحساب.",
        },
        {
            en: "Could not mark as unwatched on Trakt (HTTP ${response.status}).",
            ar: "تعذر إلغاء حالة المشاهدة في Trakt (HTTP ${response.status}).",
        },
        {
            en: "Marked ${item.episodeCode} as unwatched on Trakt",
            ar: "تم إلغاء مشاهدة ${item.episodeCode} على Trakt",
        },
        {
            en: "Marked ${episodeProgress.unwatchedEpisodes.length} episodes through ${item.episodeCode} as watched on Trakt",
            ar: "تم تسجيل ${episodeProgress.unwatchedEpisodes.length} حلقة حتى ${item.episodeCode} كمشاهدة على Trakt",
        },
        { en: "Could not update Trakt watch status", ar: "تعذر تحديث حالة المشاهدة في Trakt" },
        {
            en: "Choose a valid start and end date for the custom range",
            ar: "اختر تاريخ بداية ونهاية صحيحين للنطاق المخصص",
        },
        {
            en: "The custom range cannot exceed one year",
            ar: "النطاق المخصص لا يمكن أن يتجاوز سنة واحدة",
        },
        { en: "Trakt account settings saved", ar: "تم حفظ إعدادات حساب Trakt" },
        { en: "Trakt connection data cleared", ar: "تم مسح بيانات ربط Trakt" },
        { en: "Could not load the Trakt calendar", ar: "تعذر جلب Trakt Calendar" },
        {
            en: "Connect your Trakt account to view the calendar",
            ar: "اربط حسابك في Trakt لعرض Calendar",
        },
        {
            en: 'Enter your Client ID and use "Generate Activation Code" to connect your account using a local URL and view your episode and movie calendar.',
            ar: 'أدخل Client ID واستخدم "توليد رمز التفعيل" لربط حسابك على الرابط المحلي بسهولة وعرض جدول حلقاتك وأفلامك.',
        },
        { en: "Your Trakt Calendar", ar: "تقويم حسابك في Trakt (Trakt Calendar)" },
        { en: "Sync Trakt", ar: "مزامنة Trakt" },
        {
            en: "The custom date range is invalid or exceeds one year.",
            ar: "تاريخ النطاق المخصص غير صحيح أو يتجاوز سنة واحدة.",
        },
        {
            en: "The Trakt Access Token or Client ID is invalid or expired.",
            ar: "رمز الوصول (Access Token) أو Client ID غير صالح أو منتهي الصلاحية في Trakt.",
        },
        {
            en: "Could not connect to the Trakt API. Check your credentials and connection.",
            ar: "تعذر الاتصال بخوادم Trakt API. تحقق من صحة البيانات والاتصال.",
        },
        { en: "Trakt Calendar • Movie", ar: "Trakt Calendar • فيلم" },
        {
            en: "Could not sync watch status with Trakt.",
            ar: "تعذر مزامنة حالة المشاهدة مع Trakt.",
        },
        {
            en: "${traktCalendarEntries.length} scheduled items",
            ar: "${traktCalendarEntries.length} موعد مجدول",
        },
        {
            en: "An error occurred while loading the Trakt calendar.",
            ar: "حدث خطأ أثناء جلب تقويم Trakt.",
        },
        { en: "Unscheduled", ar: "موعد غير محدد" },
        {
            en: '\u003cspan title="Episode data is incomplete" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700/90 text-slate-300"\u003e\u003ci data-lucide="circle-help" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
            ar: '\u003cspan title="بيانات الحلقة غير مكتملة" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700/90 text-slate-300"\u003e\u003ci data-lucide="circle-help" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
        },
        { en: "Episode data is incomplete", ar: "بيانات الحلقة غير مكتملة" },
        {
            en: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-slate-600/70 bg-slate-800/90 px-2.5 py-1 text-[11px] font-semibold text-slate-300"\u003e\u003ci data-lucide="circle-help" class="h-3.5 w-3.5"\u003e\u003c/i\u003eStatus Unavailable\u003c/span\u003e',
            ar: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-slate-600/70 bg-slate-800/90 px-2.5 py-1 text-[11px] font-semibold text-slate-300"\u003e\u003ci data-lucide="circle-help" class="h-3.5 w-3.5"\u003e\u003c/i\u003eحالة غير متاحة\u003c/span\u003e',
        },
        { en: "Status Unavailable", ar: "حالة غير متاحة" },
        {
            en: '\u003cspan title="Could not retrieve Trakt watch status" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-slate-950"\u003e\u003ci data-lucide="refresh-cw" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
            ar: '\u003cspan title="تعذر جلب حالة المشاهدة من Trakt" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-slate-950"\u003e\u003ci data-lucide="refresh-cw" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
        },
        { en: "Could not retrieve Trakt watch status", ar: "تعذر جلب حالة المشاهدة من Trakt" },
        {
            en: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"\u003e\u003ci data-lucide="refresh-cw" class="h-3.5 w-3.5"\u003e\u003c/i\u003eCould not verify\u003c/span\u003e',
            ar: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"\u003e\u003ci data-lucide="refresh-cw" class="h-3.5 w-3.5"\u003e\u003c/i\u003eتعذر التحقق\u003c/span\u003e',
        },
        {
            en: '\u003cbutton type="button" title="Mark as unwatched on Trakt" aria-label="Mark ${escapeHTML(item.episodeCode || item.title)} as unwatched" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-300/40 transition hover:scale-105 hover:bg-rose-400"\u003e\u003ci data-lucide="check" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/button\u003e',
            ar: '\u003cbutton type="button" title="إلغاء تسجيل المشاهدة على Trakt" aria-label="إلغاء مشاهدة ${escapeHTML(item.episodeCode || item.title)}" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-300/40 transition hover:scale-105 hover:bg-rose-400"\u003e\u003ci data-lucide="check" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/button\u003e',
        },
        { en: "Mark as unwatched on Trakt", ar: "إلغاء تسجيل المشاهدة على Trakt" },
        {
            en: "Mark ${escapeHTML(item.episodeCode || item.title)} as unwatched",
            ar: "إلغاء مشاهدة ${escapeHTML(item.episodeCode || item.title)}",
        },
        {
            en: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200"\u003e\u003ci data-lucide="check" class="h-3.5 w-3.5"\u003e\u003c/i\u003eWatched\u003c/span\u003e',
            ar: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200"\u003e\u003ci data-lucide="check" class="h-3.5 w-3.5"\u003e\u003c/i\u003eتمت المشاهدة\u003c/span\u003e',
        },
        {
            en: '\u003cspan title="Episode has not aired yet" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30"\u003e\u003ci data-lucide="clock-3" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
            ar: '\u003cspan title="لم تعرض الحلقة بعد" class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30"\u003e\u003ci data-lucide="clock-3" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/span\u003e',
        },
        { en: "Episode has not aired yet", ar: "لم تعرض الحلقة بعد" },
        {
            en: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"\u003e\u003ci data-lucide="clock-3" class="h-3.5 w-3.5"\u003e\u003c/i\u003eNot Released Yet\u003c/span\u003e',
            ar: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"\u003e\u003ci data-lucide="clock-3" class="h-3.5 w-3.5"\u003e\u003c/i\u003eلم تنزل بعد\u003c/span\u003e',
        },
        { en: "Not Released Yet", ar: "لم تنزل بعد" },
        {
            en: '\u003cbutton type="button" title="Mark as watched on Trakt" aria-label="Mark ${escapeHTML(item.episodeCode || item.title)} as watched" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-900 shadow-lg ring-1 ring-white/70 transition hover:scale-105 hover:bg-emerald-300"\u003e\u003ci data-lucide="check" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/button\u003e',
            ar: '\u003cbutton type="button" title="تحديد كمشاهدة على Trakt" aria-label="تحديد ${escapeHTML(item.episodeCode || item.title)} كمشاهدة" onclick="markTraktEpisodeWatchedByIndex(${idx}, event)" class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-900 shadow-lg ring-1 ring-white/70 transition hover:scale-105 hover:bg-emerald-300"\u003e\u003ci data-lucide="check" class="h-4 w-4"\u003e\u003c/i\u003e\u003c/button\u003e',
        },
        { en: "Mark as watched on Trakt", ar: "تحديد كمشاهدة على Trakt" },
        {
            en: "Mark ${escapeHTML(item.episodeCode || item.title)} as watched",
            ar: "تحديد ${escapeHTML(item.episodeCode || item.title)} كمشاهدة",
        },
        {
            en: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-slate-500/80 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-100"\u003e\u003ci data-lucide="circle" class="h-3.5 w-3.5"\u003e\u003c/i\u003eNot Watched Yet\u003c/span\u003e',
            ar: '\u003cspan class="inline-flex items-center gap-1.5 rounded-full border border-slate-500/80 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-100"\u003e\u003ci data-lucide="circle" class="h-3.5 w-3.5"\u003e\u003c/i\u003eلم تُشاهد بعد\u003c/span\u003e',
        },
        { en: "Not Watched Yet", ar: "لم تُشاهد بعد" },
        { en: "qBittorrent connection saved and enabled", ar: "تم حفظ وتفعيل ربط qBittorrent" },
        { en: "qBittorrent connection disabled", ar: "تم إيقاف ربط qBittorrent" },
        { en: "Loading...", ar: "جاري التحميل" },
        { en: "Force Download", ar: "تحميل إجباري" },
        { en: "Fetching Metadata", ar: "جلب البيانات الوصفية" },
        { en: "Waiting for Sources (Stalled)", ar: "بانتظار مصادر (Stalled)" },
        { en: "Queued", ar: "في طابور الانتظار" },
        { en: "Paused", ar: "متوقف مؤقتاً" },
        { en: "Stopped", ar: "متوقف" },
        { en: "Complete (Seeding)", ar: "مكتمل (Seeding)" },
        { en: "Complete (Stopped)", ar: "مكتمل (متوقف)" },
        { en: "Checking Files", ar: "فحص الملفات" },
        { en: "Download error", ar: "خطأ في التحميل" },
        { en: "Missing Files", ar: "ملفات مفقودة" },
        { en: "Unknown", ar: "غير معروف" },
        {
            en: "Download Manager (qBittorrent Downloads)",
            ar: "مركز إدارة التحميلات (qBittorrent Downloads)",
        },
        { en: "Refresh", ar: "تحديث مباشر" },
        { en: "Waiting for your approval", ar: "بانتظار موافقتك" },
        { en: "Automatic", ar: "تلقائي" },
        { en: "Complete", ar: "مكتمل" },
        { en: "Resume", ar: "استئناف" },
        { en: "Pause", ar: "إيقاف مؤقت" },
        { en: "Delete", ar: "حذف" },
        { en: "Torrent deleted", ar: "تم حذف التورنت" },
        { en: "Download resumed", ar: "تم استئناف التحميل" },
        { en: "Download paused", ar: "تم إيقاف التحميل مؤقتاً" },
        {
            en: "Could not execute the qBittorrent command",
            ar: "تعذر تنفيذ الأمر على qBittorrent",
        },
        { en: "SD / Unspecified", ar: "SD / غير محدد" },
        { en: "Standard Audio (Stereo/Auto)", ar: "صوت قياسي (Stereo/Auto)" },
        { en: "(Updating...)", ar: "(جاري التحديث...)" },
        { en: "(Complete)", ar: "(مكتمل)" },
        { en: "Searching...", ar: "جاري البحث..." },
        {
            en: "Showing ${filtered.length} of ${qbitRawResults.length} results${statusSuffix}",
            ar: "عرض ${filtered.length} من أصل ${qbitRawResults.length} نتيجة${statusSuffix}",
        },
        {
            en: "${filtered.length} video results${statusSuffix}",
            ar: "${filtered.length} نتيجة فيديو${statusSuffix}",
        },
        {
            en: '\u003cdiv class="text-xs text-amber-300/90 text-center py-4"\u003eNo results match the current filters. Try relaxing or clearing the filters.\u003c/div\u003e',
            ar: '\u003cdiv class="text-xs text-amber-300/90 text-center py-4"\u003eلا توجد نتائج تطابق الفلاتر المحددة حالياً. جرّب تخفيف الشروط أو مسح الفلاتر.\u003c/div\u003e',
        },
        {
            en: "No results match the current filters. Try relaxing or clearing the filters.",
            ar: "لا توجد نتائج تطابق الفلاتر المحددة حالياً. جرّب تخفيف الشروط أو مسح الفلاتر.",
        },
        {
            en: '\u003cdiv class="text-xs text-slate-400 text-center py-4"\u003eNo direct video results for this title.\u003c/div\u003e',
            ar: '\u003cdiv class="text-xs text-slate-400 text-center py-4"\u003eلا توجد نتائج فيديو مباشرة لهذا الاسم.\u003c/div\u003e',
        },
        {
            en: "No direct video results for this title.",
            ar: "لا توجد نتائج فيديو مباشرة لهذا الاسم.",
        },
        {
            en: "Could not load more qBittorrent search results.",
            ar: "تعذر جلب بقية نتائج بحث qBittorrent.",
        },
        { en: "Search query is empty", ar: "عبارة البحث فارغة" },
        {
            en: "Enable the qBittorrent connection first",
            ar: "فعّل خيار الاتصال بـ qBittorrent أولاً",
        },
        {
            en: '\u003cdiv class="text-xs text-slate-400 text-center py-4"\u003eLoading video results from qBittorrent Search...\u003c/div\u003e',
            ar: '\u003cdiv class="text-xs text-slate-400 text-center py-4"\u003eجاري جلب نتائج الفيديو من محرك بحث qBittorrent...\u003c/div\u003e',
        },
        {
            en: "Loading video results from qBittorrent Search...",
            ar: "جاري جلب نتائج الفيديو من محرك بحث qBittorrent...",
        },
        { en: "Could not sign in to qBittorrent.", ar: "تعذر تسجيل الدخول إلى qBittorrent." },
        {
            en: "qBittorrent did not return a search job ID.",
            ar: "لم يُرجع qBittorrent رقم جلسة البحث.",
        },
        {
            en: "Could not read qBittorrent search results.",
            ar: "تعذر قراءة نتائج بحث qBittorrent.",
        },
        { en: "Could not finish loading results", ar: "تعذر إكمال جلب النتائج" },
        { en: "Could not complete the qBittorrent search", ar: "تعذر إكمال بحث qBittorrent" },
        { en: "Could not connect", ar: "تعذر الاتصال" },
        {
            en: '\u003cdiv class="text-xs text-rose-300 bg-rose-950/30 border border-rose-500/30 rounded-xl p-3"\u003eCould not connect to \u003cstrong\u003eqBittorrent\u003c/strong\u003e On \u003cspan dir="ltr" class="font-en"\u003e${escapeHTML(baseUrl)}\u003c/span\u003e.\u003c/div\u003e',
            ar: '\u003cdiv class="text-xs text-rose-300 bg-rose-950/30 border border-rose-500/30 rounded-xl p-3"\u003eتعذر الاتصال بـ \u003cstrong\u003eqBittorrent\u003c/strong\u003e على \u003cspan dir="ltr" class="font-en"\u003e${escapeHTML(baseUrl)}\u003c/span\u003e.\u003c/div\u003e',
        },
        { en: "Could not connect to", ar: "تعذر الاتصال بـ" },
        { en: "On", ar: "على" },
        {
            en: '\u003ci data-lucide="check" class="w-3.5 h-3.5"\u003e\u003c/i\u003e\u003cspan\u003eAdded\u003c/span\u003e',
            ar: '\u003ci data-lucide="check" class="w-3.5 h-3.5"\u003e\u003c/i\u003e\u003cspan\u003eتمت الإضافة\u003c/span\u003e',
        },
        { en: "Added", ar: "تمت الإضافة" },
        { en: "Torrent added to qBittorrent!", ar: "تمت إضافة التورنت إلى qBittorrent!" },
        { en: "Search history cleared", ar: "تم مسح سجل البحث" },
        { en: "ltr", ar: "auto" },
        { en: "Recently opened history cleared", ar: "تم مسح سجل العناصر المفتوحة" },
        { en: "Recently Opened (History)", ar: "سجل العناصر المفتوحة (History)" },
        { en: "${openedHistory.length} items", ar: "${openedHistory.length} عنصر" },
        {
            en: "🆕 ${newlyDiscoveredCount} new episodes appeared in your Trakt calendar",
            ar: "🆕 ظهرت حلقات جديدة في تقويم Trakt (${newlyDiscoveredCount})",
        },
        {
            en: "Could not start searching qBittorrent engines.",
            ar: "تعذر بدء البحث في محركات qBittorrent.",
        },
        {
            en: "Could not check current qBittorrent downloads.",
            ar: "تعذر التحقق من التحميلات الحالية في qBittorrent.",
        },
        {
            en: "qBittorrent rejected the download result.",
            ar: "رفض qBittorrent إضافة نتيجة التنزيل.",
        },
        {
            en: "qBittorrent could not add the torrent link.",
            ar: "لم يتمكن qBittorrent من إضافة رابط التورنت.",
        },
        {
            en: "No release matched ${entry.title} ${entry.episodeCode}; I will search again later",
            ar: "لم أجد إصدارًا يطابق شروط ${entry.title} ${entry.episodeCode}؛ سأعيد البحث لاحقًا",
        },
        { en: "Untitled Release", ar: "إصدار غير مسمى" },
        {
            en: "Not clearly specified in the release name",
            ar: "غير مذكورة بوضوح في اسم الإصدار",
        },
        {
            en: 'Found a release for ${entry.episodeCode} of "${entry.title}":\\n\\n${name}\\nEngine: ${site}\\nResolution: ${extractVideoResolution(name)}\\nAudio: ${profile.audioKeywords || extractAudioSystem(name)}\\nSubtitles: ${subtitleSummary}\\n\\nAdd it to qBittorrent?',
            ar: 'وجدت إصدارًا للحلقة ${entry.episodeCode} من "${entry.title}":\\n\\n${name}\\nالمحرك: ${site}\\nالدقة: ${extractVideoResolution(name)}\\nالصوت: ${profile.audioKeywords || extractAudioSystem(name)}\\nالترجمة: ${subtitleSummary}\\n\\nهل تريد إضافته إلى qBittorrent؟',
        },
        {
            en: "⬇️ Added ${entry.title} ${entry.episodeCode} to qBittorrent",
            ar: "⬇️ تمت إضافة ${entry.title} ${entry.episodeCode} إلى qBittorrent",
        },
        { en: "Unknown error", ar: "خطأ غير معروف" },
        {
            en: "Could not automatically download ${entry.title} ${entry.episodeCode}",
            ar: "تعذر تنزيل ${entry.title} ${entry.episodeCode} تلقائيًا",
        },
        { en: "All notifications marked as read", ar: "تم تحديد جميع الإشعارات كمقروءة" },
        {
            en: '\u003cspan class="text-[10px] text-slate-500"\u003eRead\u003c/span\u003e',
            ar: '\u003cspan class="text-[10px] text-slate-500"\u003eمقروء\u003c/span\u003e',
        },
        { en: "Read", ar: "مقروء" },
        {
            en: '✅ Confirmed episode "${show.title}" (${show.baselineCode})',
            ar: '✅ تم تأكيد حلقة "${show.title}" (${show.baselineCode})',
        },
        {
            en: "Episode confirmed and notification dismissed",
            ar: "تم تأكيد الحلقة وإزالة إشعارها",
        },
        {
            en: "🆕 New episodes are available for ${newlyDiscoveredCount} of your favorite shows!",
            ar: "🆕 تتوفر حلقات جديدة لـ ${newlyDiscoveredCount} من مسلسلاتك المفضلة!",
        },
        {
            en: "✅ Updated the latest episode to ${fav.baselineCode}",
            ar: "✅ تم تحديث آخر حلقة إلى ${fav.baselineCode}",
        },
        {
            en: "🆕 New episode available: ${fav.latestEpisodeCode}",
            ar: "🆕 حلقة جديدة متوفرة ${fav.latestEpisodeCode}",
        },
        {
            en: "Auto-search for ${fav.latestEpisodeCode}",
            ar: "بحث تلقائي عن ${fav.latestEpisodeCode}",
        },
        {
            en: "✅ Latest episode released: ${fav.baselineCode}",
            ar: "✅ آخر حلقة نزلت ${fav.baselineCode}",
        },
        {
            en: "🔎 Auto-searching for ${item.title} ${episodeCode}...",
            ar: "🔎 جاري البحث التلقائي عن ${item.title} ${episodeCode}...",
        },
        {
            en: "Search query prepared: ${item.title} ${episodeCode}",
            ar: "تم تجهيز عبارة البحث: ${item.title} ${episodeCode}",
        },
        {
            en: 'Removed "${item.title}" from favorites',
            ar: 'تمت إزالة "${item.title}" من المفضلة',
        },
        {
            en: "Added to favorites • ✅ Latest episode released: ${newFav.baselineCode}",
            ar: "تمت الإضافة للمفضلة • ✅ آخر حلقة نزلت ${newFav.baselineCode}",
        },
        {
            en: 'Added "${item.title}" to favorites ❤️',
            ar: 'تمت إضافة "${item.title}" إلى المفضلة ❤️',
        },
        { en: "In Favorites", ar: "في المفضلة" },
        { en: "Your saved favorites", ar: "قائمة المفضلة المحفوظة لديك" },
        { en: "${favoriteItems.length} saved items", ar: "${favoriteItems.length} عنصر محفوظ" },
        {
            en: '\u003cspan class="text-xs text-rose-400"\u003eNo sites are enabled. Click "Manage Sites" to enable at least one.\u003c/span\u003e',
            ar: '\u003cspan class="text-xs text-rose-400"\u003eلا توجد مواقع مفعلة. اضغط على "إضافة / تعديل المواقع" لتفعيل موقع واحد على الأقل.\u003c/span\u003e',
        },
        {
            en: 'No sites are enabled. Click "Manage Sites" to enable at least one.',
            ar: 'لا توجد مواقع مفعلة. اضغط على "إضافة / تعديل المواقع" لتفعيل موقع واحد على الأقل.',
        },
        { en: "Selecting top picks...", ar: "جاري اختيار الأعمال القوية..." },
        {
            en: "No new releases currently meet the quality criteria.",
            ar: "حالياً ماكو أعمال جديدة تستوفي شروط الجودة.",
        },
        { en: "Could not refresh • Showing the last list", ar: "تعذر التحديث • عرض آخر قائمة" },
        {
            en: "Could not load TMDB releases. Refresh to try again.",
            ar: "تعذر جلب الإصدارات من TMDB. اضغط تحديث للمحاولة مرة ثانية.",
        },
        { en: "Could not load", ar: "تعذر التحميل" },
        { en: "Top Picks", ar: "أعمال قوية فقط" },
        { en: "No description is available for this title.", ar: "لا يتوفر وصف لهذا العمل." },
        {
            en: "${featuredReleaseItems.length} top picks • out of 15",
            ar: "${featuredReleaseItems.length} عمل قوي • من أصل 15",
        },
        { en: "View Item ${dotIndex + 1}", ar: "عرض العمل ${dotIndex + 1}" },
        { en: "❤️ Your Favorites", ar: "❤️ المفضلة الخاصة بك" },
        { en: "🔥 Trending Movies Today", ar: "🔥 أفلام رائجة عالمياً اليوم" },
        { en: "Trending Worldwide • TMDB", ar: "رائج عالمياً • TMDB" },
        { en: "📺 Trending TV Shows Today", ar: "📺 مسلسلات رائجة عالمياً اليوم" },
        { en: "🏆 Top-Rated TV Shows", ar: "🏆 مسلسلات تقييمها عالي" },
        { en: "Trusted Ratings • TMDB", ar: "تقييم موثوق • TMDB" },
        { en: "🎌 Popular Japanese Anime", ar: "🎌 أنمي ياباني رائج" },
        { en: "Anime • TMDB", ar: "أنمي • TMDB" },
        { en: "🔥 Trending Today", ar: "🔥 الأكثر رواجاً اليوم" },
        { en: "⚡ Episodes Airing Today", ar: "⚡ حلقات اليوم الجديدة" },
        { en: "Episodes Airing Today", ar: "حلقة اليوم" },
        { en: "🆕 New Weekly TV Episodes", ar: "🆕 حلقات مسلسلات أسبوعية جديدة" },
        { en: "New Episode", ar: "حلقة جديدة" },
        { en: "🔴 Trending on Netflix", ar: "🔴 ترند في نتفليكس (Netflix)" },
        { en: "🟣 Trending on HBO / Max", ar: "🟣 ترند في HBO / Max" },
        { en: "🍎 Trending on Apple TV+", ar: "🍎 ترند في Apple TV+" },
        { en: "🧡 Trending on Crunchyroll", ar: "🧡 ترند في كرانشي رول (Crunchyroll)" },
        { en: "🏰 Trending on Disney+", ar: "🏰 ترند في Disney+" },
        { en: "📦 Trending on Amazon Prime Video", ar: "📦 ترند في Amazon Prime Video" },
        { en: "🟢 Trending on Hulu", ar: "🟢 ترند في Hulu" },
        { en: "✨ New Streaming Originals", ar: "✨ أعمال أصلية جديدة على المنصات" },
        { en: "🏆 Top-Rated Movies • TMDB", ar: "🏆 أفلام الأعلى تقييماً • TMDB" },
        { en: "TMDB Rating", ar: "تقييم TMDB" },
        { en: "📺 Top-Rated TV Shows • TMDB", ar: "📺 مسلسلات الأعلى تقييماً • TMDB" },
        { en: "🍅 Highly Rated Movies • TMDB", ar: "🍅 أفلام بتقييم مرتفع • TMDB" },
        { en: "🥗 Highly Rated TV Shows • TMDB", ar: "🥗 مسلسلات بتقييم مرتفع • TMDB" },
        { en: "⭐ Highly Rated Movies", ar: "⭐ أفلام تقييمها عالي" },
        { en: "🆕 New in Theaters", ar: "🆕 جديد بالسينما" },
        { en: "🎬 Popular Movies", ar: "🎬 أفلام رائجة" },
        { en: "📺 Popular TV Shows", ar: "📺 مسلسلات رائجة" },
        { en: "👻 Horror \u0026 Mystery Movies", ar: "👻 أفلام رعب وغموض" },
        { en: "Horror \u0026 Mystery", ar: "رعب وغموض" },
        { en: "🚀 Action \u0026 Sci-Fi Movies", ar: "🚀 أفلام أكشن وخيال علمي" },
        { en: "Action \u0026 Sci-Fi", ar: "أكشن وخيال علمي" },
        { en: "🎨 Animated Movies", ar: "🎨 أفلام أنيميشن" },
        { en: "✅ Completed Series / Full Seasons", ar: "✅ مسلسلات انتهت / مواسم مكتملة" },
        { en: "💎 Hidden Gems", ar: "💎 جواهر مخفية تستاهل" },
        { en: "Highly Rated • TMDB", ar: "تقييم جيد • TMDB" },
        { en: "🖥️ 4K Movies / Latest Web Releases", ar: "🖥️ أفلام 4K / أحدث إصدارات الويب" },
        { en: "Movie • TMDB", ar: "فيلم • TMDB" },
        { en: "TV Show • TMDB", ar: "مسلسل • TMDB" },
        { en: "Curated Picks", ar: "مختارة بعناية" },
        { en: "${currentCatalogOrder.length} lists", ar: "${currentCatalogOrder.length} قوائم" },
        { en: "${items.length} items", ar: "${items.length} عنصر" },
        { en: "TV Show", ar: "مسلسل" },
        { en: "Movie", ar: "فيلم" },
        { en: "Select an Episode / Torrent", ar: "اختر حلقة / تورنت" },
        { en: "Torrent Search", ar: "بحث تورنت" },
        { en: "IMDb Lists", ar: "قوائم IMDb" },
        { en: "Rotten Tomatoes Lists", ar: "قوائم Rotten Tomatoes" },
        { en: 'Search results for: "${query}"', ar: 'نتائج البحث عن: "${query}"' },
        { en: 'Search results for: "${term}"', ar: 'نتائج البحث عن: "${term}"' },
        { en: "Search Results", ar: "نتائج البحث" },
        { en: "No description available.", ar: "لا يوجد وصف متوفر." },
        { en: "${items.length} results", ar: "${items.length} نتيجة" },
        { en: "An error occurred while loading results", ar: "حدث خطأ أثناء جلب النتائج" },
        { en: "TV Show", ar: "مسلسل (TV Show)" },
        { en: "Movie", ar: "فيلم (Movie)" },
        {
            en: '\u003coption value=""\u003eLoading seasons...\u003c/option\u003e',
            ar: '\u003coption value=""\u003eجاري تحميل المواسم...\u003c/option\u003e',
        },
        { en: "Loading seasons...", ar: "جاري تحميل المواسم..." },
        {
            en: '\u003coption value="all"\u003eComplete Season\u003c/option\u003e\u003coption value="${item.episodeNum}"\u003e${escapeHTML(epLabel)}\u003c/option\u003e',
            ar: '\u003coption value="all"\u003eComplete Season (موسم كامل)\u003c/option\u003e\u003coption value="${item.episodeNum}"\u003e${escapeHTML(epLabel)}\u003c/option\u003e',
        },
        {
            en: '\u003coption value=""\u003eLoading episodes...\u003c/option\u003e',
            ar: '\u003coption value=""\u003eجاري تحميل الحلقات...\u003c/option\u003e',
        },
        { en: "Loading episodes...", ar: "جاري تحميل الحلقات..." },
        { en: "Could not load title details", ar: "تعذر تحميل بيانات العمل" },
        { en: "Loading the latest season and episode...", ar: "جاري جلب أحدث موسم وحلقة..." },
        {
            en: "${validSeasons.length} seasons • Latest: S${padNum(targetSeasonNum)}",
            ar: "${validSeasons.length} مواسم • آخر موسم: S${padNum(targetSeasonNum)}",
        },
        {
            en: '\u003coption value="all"\u003eComplete Season\u003c/option\u003e',
            ar: '\u003coption value="all"\u003eComplete Season (موسم كامل)\u003c/option\u003e',
        },
        {
            en: "Search sent to ${activeSites.length} sites",
            ar: "تم إرسال البحث إلى ${activeSites.length} مواقع",
        },
        { en: "Search query copied to clipboard", ar: "تم نسخ اسم البحث للحافظة" },
        { en: "Site updated", ar: "تم تحديث الموقع" },
        { en: "Site added", ar: "تمت إضافة الموقع" },
        { en: "Edit Site: ${site.name}", ar: "تعديل موقع: ${site.name}" },
        { en: "Refresh Site", ar: "تحديث الموقع" },
        { en: "Site deleted", ar: "تم حذف الموقع" },
        { en: "Default sites restored", ar: "تمت استعادة المواقع الافتراضية" },
        { en: "TMDB key saved and enabled", ar: "تم حفظ وتفعيل مفتاح TMDB" },
        {
            en: "Key removed; enter your own to enable TMDB",
            ar: "تم حذف المفتاح؛ أدخل مفتاحك لتفعيل TMDB",
        },
        {
            en: "TMDB key removed; enter your own to enable the service",
            ar: "تم حذف مفتاح TMDB؛ أدخل مفتاحك لتفعيل الخدمة",
        },
    ];
    languagePairs.push(
        { en: "Action", ar: "أكشن" },
        { en: "Adventure", ar: "مغامرة" },
        { en: "Animation", ar: "أنيميشن" },
        { en: "Comedy", ar: "كوميديا" },
        { en: "Crime", ar: "جريمة" },
        { en: "Documentary", ar: "وثائقي" },
        { en: "Drama", ar: "دراما" },
        { en: "Family", ar: "عائلة" },
        { en: "Fantasy", ar: "فانتازيا" },
        { en: "History", ar: "تاريخ" },
        { en: "Horror", ar: "رعب" },
        { en: "Music", ar: "موسيقى" },
        { en: "Mystery", ar: "غموض" },
        { en: "Romance", ar: "رومانسية" },
        { en: "Science Fiction", ar: "خيال علمي" },
        { en: "Sci-Fi & Fantasy", ar: "خيال علمي وفانتازيا" },
        { en: "Thriller", ar: "إثارة" },
        { en: "War", ar: "حرب" },
        { en: "Western", ar: "غربي" },
        { en: "Action & Adventure", ar: "أكشن ومغامرة" },
        { en: "Reality", ar: "واقعى" },
        { en: "New downloads:", ar: "التنزيلات الجديدة:" },
        { en: "Download in sequential order", ar: "التنزيل بترتيب تسلسلي" },
        { en: "Download first and last pieces first", ar: "تنزيل أول وآخر قطعة أولاً" },
        { en: "Show path", ar: "عرض المسار" },
        { en: "Hide path", ar: "إخفاء المسار" },
        { en: "Content path:", ar: "مسار المحتوى:" },
        { en: "Path unavailable", ar: "المسار غير متاح" },
        { en: "New-download preference saved", ar: "تم حفظ تفضيلات التنزيل الجديد" },
        { en: "Could not save the download preference", ar: "تعذر حفظ تفضيلات التنزيل" },
        { en: "Could not load downloads from qBittorrent", ar: "تعذر تحميل التنزيلات من qBittorrent" },
        { en: "Make sure the application is running", ar: "تأكد من تشغيل التطبيق" },
        { en: "and enable", ar: "وقم بتفعيل" },
        { en: "at", ar: "على" },
        { en: "Retry", ar: "إعادة المحاولة" },
        { en: "Connection Settings", ar: "إعدادات الاتصال" },
        { en: "Download Rules", ar: "قواعد التنزيل" },
        { en: "Loading video results from qBittorrent Search...", ar: "جاري تحميل نتائج الفيديو من بحث qBittorrent..." },
        { en: "Loading genres...", ar: "جاري تحميل التصنيفات..." },
        { en: "Genres unavailable", ar: "التصنيفات غير متاحة" },
        { en: "Recently Opened", ar: "تم فتحها مؤخرًا" },
        { en: "items", ar: "عناصر" },
        { en: "saved items", ar: "عناصر محفوظة" },
        { en: "No matching posters found", ar: "لم يتم العثور على بوسترات مطابقة" },
        { en: "Check the title or try searching torrent sites directly.", ar: "تحقق من الاسم أو جرّب البحث المباشر في مواقع التورنت." },
    );
    const englishToArabic = new Map();
    const arabicToEnglish = new Map();
    englishToArabic.set("RATING 6.5+", "التقييم 6.5+");
    arabicToEnglish.set("التقييم 6.5+", "RATING 6.5+");
    for (const pair of languagePairs) {
        if (!englishToArabic.has(pair.en)) englishToArabic.set(pair.en, pair.ar);
        if (!arabicToEnglish.has(pair.ar)) arabicToEnglish.set(pair.ar, pair.en);
    }
    const dynamicPairs = languagePairs.filter(
        (pair) => /\$\{[^{}]*\}/.test(pair.en) && /\$\{[^{}]*\}/.test(pair.ar),
    );
    const dynamicMatchers = new Map();
    let currentLanguage = "en";

    function escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function translateDynamic(value, language) {
        for (const pair of dynamicPairs) {
            const source = language === "ar" ? pair.en : pair.ar;
            const target = language === "ar" ? pair.ar : pair.en;
            const placeholders = source.match(/\$\{[^{}]*\}/g) || [];
            const targetPlaceholders = target.match(/\$\{[^{}]*\}/g) || [];
            if (!placeholders.length || placeholders.length !== targetPlaceholders.length) continue;
            let matcher = dynamicMatchers.get(source);
            if (!matcher) {
                const segments = source.split(/\$\{[^{}]*\}/g);
                matcher = new RegExp("^" + segments.map(escapeRegex).join("([\\s\\S]*?)") + "$");
                dynamicMatchers.set(source, matcher);
            }
            const match = matcher.exec(value);
            if (!match) continue;
            let translated = target;
            for (let index = 1; index < match.length; index++) {
                translated = translated.replace(/\$\{[^{}]*\}/, () => match[index]);
            }
            return translated;
        }
        return value;
    }

    function translateText(value, language) {
        const trimmed = value.trim();
        if (!trimmed) return value;
        const dictionary = language === "ar" ? englishToArabic : arabicToEnglish;
        let translated = dictionary.get(trimmed);
        if (translated === undefined) {
            const dynamicallyTranslated = translateDynamic(trimmed, language);
            translated = dynamicallyTranslated;
        }
        if (translated === trimmed) return value;
        return (
            value.slice(0, value.indexOf(trimmed)) +
            translated +
            value.slice(value.indexOf(trimmed) + trimmed.length)
        );
    }

    function translateSubtree(root, language) {
        if (!root || (root.nodeType === Node.ELEMENT_NODE && root.matches("script, style"))) return;
        const elements = [];
        if (root.nodeType === Node.ELEMENT_NODE) elements.push(root);
        if (root.querySelectorAll) elements.push(...root.querySelectorAll("*"));
        for (const element of elements) {
            if (element.matches("script, style") || element.closest("[data-no-translate]")) continue;
            for (const attribute of ["title", "aria-label", "placeholder", "alt", "value"]) {
                const value = element.getAttribute(attribute);
                if (value === null) continue;
                const translated = translateText(value, language);
                if (translated !== value) element.setAttribute(attribute, translated);
            }
        }
        if (root.nodeType === Node.TEXT_NODE) {
            if (root.parentElement && !root.parentElement.closest("script, style, [data-no-translate]")) {
                root.nodeValue = translateText(root.nodeValue, language);
            }
            return;
        }
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let textNode;
        while ((textNode = walker.nextNode())) {
            if (
                textNode.parentElement &&
                !textNode.parentElement.closest("script, style, [data-no-translate]")
            ) {
                textNode.nodeValue = translateText(textNode.nodeValue, language);
            }
        }
    }

    function updateLanguageButton(language) {
        const button = document.getElementById("languageToggle");
        if (!button) return;
        button.textContent = language === "ar" ? "English" : "العربية";
        button.setAttribute("aria-label", language === "ar" ? "التبديل إلى الإنجليزية" : "Switch to Arabic");
        button.title = language === "ar" ? "تغيير اللغة" : "Switch language";
    }

    window.setTorrentHubLanguage = (language) => {
        if (language !== "ar" && language !== "en") return;
        if (language !== currentLanguage) translateSubtree(document.body, language);
        currentLanguage = language;
        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        const prevBtn = document.getElementById("featuredPrevBtn");
        const nextBtn = document.getElementById("featuredNextBtn");
        if (prevBtn && nextBtn) {
            prevBtn.querySelector("i")?.setAttribute(
                "data-lucide",
                language === "ar" ? "chevron-right" : "chevron-left",
            );
            nextBtn.querySelector("i")?.setAttribute(
                "data-lucide",
                language === "ar" ? "chevron-left" : "chevron-right",
            );
            lucide?.createIcons();
        }
        updateLanguageButton(language);
        window.refreshVisibleOverviews?.(language);
        const searchInput = document.getElementById("navSearchInput");
        if (searchInput) searchInput.dir = language === "ar" ? "auto" : "ltr";
        const overview = document.getElementById("modalOverview");
        if (overview) overview.dir = language === "ar" ? "auto" : "ltr";
        try {
            localStorage.setItem("torrenthub_language_v1", language);
        } catch (error) {
            console.warn("Could not save the selected language.", error);
        }
    };

    window.toggleTorrentHubLanguage = () => {
        window.setTorrentHubLanguage(currentLanguage === "en" ? "ar" : "en");
    };

    let savedLanguage = "en";
    try {
        savedLanguage = localStorage.getItem("torrenthub_language_v1") === "ar" ? "ar" : "en";
    } catch (error) {
        console.warn("Could not read the saved language.", error);
    }
    if (savedLanguage === "ar") window.setTorrentHubLanguage("ar");
    else updateLanguageButton("en");

    const pendingNodes = new Set();
    let translationScheduled = false;
    const observer = new MutationObserver((records) => {
        if (currentLanguage !== "ar") return;
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.TEXT_NODE) continue;
                let covered = false;
                for (const pending of pendingNodes) {
                    if (
                        pending === node ||
                        (pending.nodeType === Node.ELEMENT_NODE && pending.contains(node))
                    ) {
                        covered = true;
                        break;
                    }
                }
                if (!covered) {
                    for (const pending of Array.from(pendingNodes)) {
                        if (node.nodeType === Node.ELEMENT_NODE && node.contains(pending))
                            pendingNodes.delete(pending);
                    }
                    pendingNodes.add(node);
                }
            }
        }
        if (pendingNodes.size && !translationScheduled) {
            translationScheduled = true;
            requestAnimationFrame(() => {
                for (const node of pendingNodes) translateSubtree(node, currentLanguage);
                pendingNodes.clear();
                translationScheduled = false;
            });
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
})();
