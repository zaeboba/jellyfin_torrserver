const PLUGIN_ID = "a7b4c2d1-9e8f-4a3b-8c1d-2e3f4a5b6c7d";
const LANG_KEY = "ts_sync_lang";
const SERVER_KEY = "ts_sync_active_server";

const I18N = {
    en: {
        eyebrow: "Jellyfin Plugin · TorrServer Collection",
        subtitle: "Manage remote torrents, export clean Jellyfin .strm libraries, and browse Letterboxd picks",
        refresh: "Refresh",
        tab_torrents: "Torrents",
        tab_library: "STRM Library",
        tab_letterboxd: "Letterboxd Picks",
        tab_settings: "Servers & Settings",
        step_1: "Add a magnet link or drop a .torrent file",
        step_2: "Wait for live metadata refresh (auto-polling)",
        step_3: "Click a card to preview & export .strm",
        ph_magnet: "Paste magnet link (magnet:?xt=urn:btih:...)",
        ph_magnet_title: "Title (optional)",
        btn_add_magnet: "Add magnet",
        btn_upload_torrent: "Upload .torrent",
        dropzone: "Drop a .torrent file here or click “Upload .torrent”",
        btn_stop_live: "Stop",
        ph_search_torrents: "Search by title or hash...",
        live_auto: "Live",
        live_on: "Live ON",
        live_polling: "Waiting for metadata from TorrServer… live refresh active ({sec}s)",
        live_added: "Torrent added — refreshing list live…",
        live_ready: "Torrent metadata updated!",
        ph_search_lib: "Search local folders...",
        filter_all: "All types",
        filter_movies: "Movies",
        filter_tv: "TV Shows",
        btn_rescan: "Rescan disk",
        ph_lb_user: "Letterboxd username",
        btn_lb_load: "Load feed",
        btn_lb_refresh: "Refresh",
        ph_lb_filter: "Filter films...",
        btn_add_server: "+ Add TorrServer",
        btn_save_config: "Save settings",
        lbl_autoscan: "Automatically scan Jellyfin library after export or edit",
        lbl_def_movies: "Default movies folder",
        lbl_def_tv: "Default TV shows folder",
        lbl_group_writable: "Make exported folders/files group-writable (0775 / 0664)",
        lbl_owner_uid: "Owner UID (optional, e.g. 1000)",
        lbl_owner_gid: "Owner GID (optional, e.g. 100)",
        no_servers_opt: "No servers (add one in Settings)",
        no_servers_empty: "Open “Servers & Settings”, add your TorrServer node, and click “Save settings”.",
        loading_torrents: "Loading torrents from {name}…",
        load_torrents_err: "Failed to load torrents: {msg}",
        no_torrents: "No torrents found. Paste a magnet link or drop a .torrent file above.",
        shown_count: "Showing {shown} of {total}",
        in_library: "Exported",
        kind_movie: "Movie",
        kind_tv: "TV",
        click_to_export: "Click to preview & export .strm",
        checking: "Checking…",
        not_checked: "Not checked",
        no_server: "No server",
        scanning_disk: "Scanning local folders…",
        scan_err: "Scan error: {msg}",
        found_count: "Found: {n}",
        no_local: "No .strm files found in configured library folders yet.",
        export_title: "Export to STRM: {title}",
        close: "Close",
        folder_name: "Folder name (and .strm name for single movie)",
        content_type: "Content type (auto: 1–3 files = movie, 4+ = TV)",
        kind_auto: "Auto detect",
        default_season: "Default season",
        opt_underscore: "Replace spaces with _",
        opt_overwrite: "Overwrite existing .strm",
        opt_save_nfo: "Create movie.nfo / tvshow.nfo",
        nfo_title: "Title (NFO)",
        nfo_orig: "Original title",
        nfo_year: "Year",
        nfo_rating: "Rating",
        nfo_genres: "Genres (comma-separated)",
        nfo_plot: "Plot / Overview",
        upload_poster: "Upload poster.jpg",
        upload_fanart: "Upload fanart.jpg",
        replace_poster: "Replace poster ({cur})",
        replace_fanart: "Replace fanart ({cur})",
        none: "none",
        torrent_files: "Video files in torrent ({n})",
        no_video_files: "No video files yet — TorrServer may still be fetching metadata.",
        preview_label: "Disk structure preview (editable, Jellyfin-checked)",
        calculating: "Calculating…",
        pick_one_file: "Select at least one file.",
        preview_type: "Type",
        preview_folder: "Folder",
        preview_err: "Preview error: {msg}",
        preview_col_src: "Source file",
        preview_col_target: "Target .strm path",
        preview_col_status: "Check",
        preview_warn_count: "{n} issue(s) to check",
        preview_all_ok: "All names match Jellyfin rules",
        val_ok: "OK",
        val_dup: "Duplicate",
        val_collision: "Collision _N",
        val_no_season: "No Season dir",
        val_no_sxe: "No SxxExx",
        val_vid_ext: "Video ext",
        btn_del_torrent: "Delete from TorrServer",
        btn_refresh_preview: "Refresh preview",
        btn_do_export: "Export .strm to disk",
        edit_title: "Edit: {name}",
        path_label: "Path",
        strm_files_label: "STRM files ({n})",
        col_filename: "Relative path / filename (.strm)",
        col_url: "Stream URL",
        btn_auto_organize: "Auto-organize S01E01",
        btn_del_local: "Delete folder",
        btn_save_local: "Save changes",
        btn_check_alive: "Check alive",
        btn_delete: "Delete",
        srv_name: "Name",
        srv_url: "URL (e.g. http://torrserver:8090)",
        srv_user: "Username (if --httpauth)",
        srv_pass: "Password",
        srv_movies: "Movies folder (.strm)",
        srv_tv: "TV shows folder (.strm)",
        srv_embed_auth: "Embed username:password into .strm URLs (required if TorrServer uses Basic Auth)",
        no_servers_settings: "No servers added yet. Click “+ Add TorrServer”.",
        toast_add_server_first: "Add a TorrServer in Settings first",
        toast_paste_magnet: "Paste a magnet link first",
        toast_magnet_added: "Magnet added — watching for live updates",
        toast_uploaded: ".torrent uploaded to {name} — watching for live updates",
        toast_export_ok: "Done! Wrote {n} .strm file(s) to {dir}",
        toast_export_err: "Export failed: {msg}",
        toast_select_files: "Select at least one file to export",
        toast_deleted_torrent: "Torrent deleted from TorrServer",
        toast_saved_local: "Metadata & .strm files saved",
        toast_deleted_folder: "Folder deleted",
        toast_saved_cfg: "Settings saved",
        toast_copied: "Copied: {text}",
        toast_organized: "Suggested clean SxxExx paths — review and click Save",
        confirm_del_torrent: "Delete “{title}” from TorrServer?",
        confirm_del_folder: "Permanently delete folder {path}?",
        lb_loading: "Loading Letterboxd RSS for @{user}…",
        lb_empty: "No films found in this Letterboxd feed.",
        lb_meta: "{title} · {n} film(s)",
        lb_err: "Failed to load Letterboxd feed: {msg}",
        lb_open: "Letterboxd",
        lb_popular: "Popular",
        lb_open_week: "Popular this week ↗",
        lb_copy: "Copy title",
        lb_search_hint: "Use copy to quickly search magnets/torrents for this title",
        err_apiclient: "ApiClient unavailable — refresh with Ctrl+Shift+R."
    },
    ru: {
        eyebrow: "Плагин Jellyfin · Коллекция TorrServer",
        subtitle: "Управление раздачами, чистый экспорт .strm для Jellyfin и подборки Letterboxd",
        refresh: "Обновить",
        tab_torrents: "Торренты",
        tab_library: "Медиатека STRM",
        tab_letterboxd: "Рекомендации Letterboxd",
        tab_settings: "Серверы и настройки",
        step_1: "Добавьте magnet-ссылку или перетащите .torrent",
        step_2: "Дождитесь авто-обновления метаданных (Live)",
        step_3: "Нажмите на карточку для предпросмотра и экспорта",
        ph_magnet: "Вставьте magnet-ссылку (magnet:?xt=urn:btih:...)",
        ph_magnet_title: "Название (необязательно)",
        btn_add_magnet: "Добавить magnet",
        btn_upload_torrent: "Загрузить .torrent",
        dropzone: "Перетащите .torrent файл сюда или нажмите «Загрузить .torrent»",
        btn_stop_live: "Стоп",
        ph_search_torrents: "Поиск по названию или hash...",
        live_auto: "Live",
        live_on: "Live ВКЛ",
        live_polling: "Ждём метаданные от TorrServer… live-обновление активно ({sec}с)",
        live_added: "Торрент добавлен — обновляем список в прямом эфире…",
        live_ready: "Метаданные торрента обновились!",
        ph_search_lib: "Поиск в локальных папках...",
        filter_all: "Все типы",
        filter_movies: "Фильмы",
        filter_tv: "Сериалы",
        btn_rescan: "Пересканировать диск",
        ph_lb_user: "Ник на Letterboxd",
        btn_lb_load: "Загрузить",
        btn_lb_refresh: "Обновить",
        ph_lb_filter: "Фильтр по названию...",
        btn_add_server: "+ Добавить TorrServer",
        btn_save_config: "Сохранить настройки",
        lbl_autoscan: "Автоматически сканировать медиатеку Jellyfin после экспорта/редактирования",
        lbl_def_movies: "Папка фильмов по умолчанию",
        lbl_def_tv: "Папка сериалов по умолчанию",
        lbl_group_writable: "Выставлять права записи для группы (0775 / 0664)",
        lbl_owner_uid: "Владелец UID (необязательно, напр. 1000)",
        lbl_owner_gid: "Владелец GID (необязательно, напр. 100)",
        no_servers_opt: "Нет серверов (добавьте в настройках)",
        no_servers_empty: "Откройте «Серверы и настройки», добавьте TorrServer и нажмите «Сохранить настройки».",
        loading_torrents: "Загрузка раздач с {name}…",
        load_torrents_err: "Не удалось загрузить торренты: {msg}",
        no_torrents: "Торренты не найдены. Добавьте magnet-ссылку или .torrent файл выше.",
        shown_count: "Показано: {shown} из {total}",
        in_library: "В медиатеке",
        kind_movie: "Фильм",
        kind_tv: "Сериал",
        click_to_export: "Нажмите для экспорта в .strm",
        checking: "Проверка…",
        not_checked: "Не проверен",
        no_server: "Нет сервера",
        scanning_disk: "Сканирование папок на диске…",
        scan_err: "Ошибка сканирования: {msg}",
        found_count: "Найдено: {n}",
        no_local: "В указанных папках пока не найдено .strm файлов.",
        export_title: "Экспорт в STRM: {title}",
        close: "Закрыть",
        folder_name: "Имя папки (и имя .strm для одиночного фильма)",
        content_type: "Тип контента (авто: 1–3 видео = фильм, 4+ = сериал)",
        kind_auto: "Авто",
        default_season: "Сезон по умолчанию",
        opt_underscore: "Заменять пробелы на _",
        opt_overwrite: "Перезаписывать существующие .strm",
        opt_save_nfo: "Создать movie.nfo / tvshow.nfo",
        nfo_title: "Название для NFO",
        nfo_orig: "Оригинальное название",
        nfo_year: "Год",
        nfo_rating: "Рейтинг",
        nfo_genres: "Жанры (через запятую)",
        nfo_plot: "Описание",
        upload_poster: "Загрузить poster.jpg",
        upload_fanart: "Загрузить fanart.jpg",
        replace_poster: "Заменить poster ({cur})",
        replace_fanart: "Заменить fanart ({cur})",
        none: "нет",
        torrent_files: "Видеофайлы в торренте ({n})",
        no_video_files: "Видеофайлы ещё не подгрузились — TorrServer может получать метаданные.",
        preview_label: "Предпросмотр структуры (редактируемый, с проверкой Jellyfin)",
        calculating: "Расчёт…",
        pick_one_file: "Выберите хотя бы один файл.",
        preview_type: "Тип",
        preview_folder: "Папка",
        preview_err: "Ошибка предпросмотра: {msg}",
        preview_col_src: "Исходный файл",
        preview_col_target: "Итоговый путь .strm",
        preview_col_status: "Проверка",
        preview_warn_count: "Проверьте строк: {n}",
        preview_all_ok: "Все имена соответствуют Jellyfin",
        val_ok: "OK",
        val_dup: "Дубль",
        val_collision: "Коллизия _N",
        val_no_season: "Нет Season",
        val_no_sxe: "Нет SxxExx",
        val_vid_ext: "Лишнее расш.",
        btn_del_torrent: "Удалить из TorrServer",
        btn_refresh_preview: "Обновить дерево",
        btn_do_export: "Экспортировать .strm",
        edit_title: "Редактирование: {name}",
        path_label: "Путь",
        strm_files_label: "STRM файлы ({n})",
        col_filename: "Относительный путь / имя файла (.strm)",
        col_url: "Ссылка потока (URL)",
        btn_auto_organize: "Авто-формат S01E01",
        btn_del_local: "Удалить папку",
        btn_save_local: "Сохранить изменения",
        btn_check_alive: "Проверить alive",
        btn_delete: "Удалить",
        srv_name: "Название",
        srv_url: "URL (например http://torrserver:8090)",
        srv_user: "Логин (если --httpauth)",
        srv_pass: "Пароль",
        srv_movies: "Папка фильмов (.strm)",
        srv_tv: "Папка сериалов (.strm)",
        srv_embed_auth: "Вшивать логин:пароль в URL внутри .strm (нужно при Basic Auth)",
        no_servers_settings: "Серверы пока не добавлены. Нажмите «+ Добавить TorrServer».",
        toast_add_server_first: "Сначала добавьте TorrServer в настройках",
        toast_paste_magnet: "Вставьте magnet-ссылку",
        toast_magnet_added: "Magnet добавлен — ждём live-обновления",
        toast_uploaded: ".torrent загружен в {name} — ждём live-обновления",
        toast_export_ok: "Готово! Записано {n} .strm в {dir}",
        toast_export_err: "Ошибка экспорта: {msg}",
        toast_select_files: "Выберите хотя бы один файл",
        toast_deleted_torrent: "Торрент удалён из TorrServer",
        toast_saved_local: "Метаданные и .strm сохранены",
        toast_deleted_folder: "Папка удалена",
        toast_saved_cfg: "Настройки сохранены",
        toast_copied: "Скопировано: {text}",
        toast_organized: "Предложены имена SxxExx — проверьте и нажмите «Сохранить»",
        confirm_del_torrent: "Удалить «{title}» из TorrServer?",
        confirm_del_folder: "Полностью удалить папку {path}?",
        lb_loading: "Загрузка ленты Letterboxd @{user}…",
        lb_empty: "В этой ленте Letterboxd пока нет фильмов.",
        lb_meta: "{title} · фильмов: {n}",
        lb_err: "Ошибка загрузки Letterboxd: {msg}",
        lb_open: "Letterboxd",
        lb_popular: "Популярное",
        lb_open_week: "Топ недели ↗",
        lb_copy: "Копировать",
        lb_search_hint: "Скопируйте название для быстрого поиска раздачи",
        err_apiclient: "ApiClient недоступен — обновите страницу (Ctrl+Shift+R)."
    }
};

function getInitialLang() {
    try {
        const saved = localStorage.getItem(LANG_KEY);
        if (saved === "ru" || saved === "en") return saved;
    } catch { /* ignore */ }
    return "en";
}

function getSavedServerId() {
    try {
        return localStorage.getItem(SERVER_KEY) || null;
    } catch { /* ignore */ }
    return null;
}

function saveActiveServerId(id) {
    try {
        if (id) localStorage.setItem(SERVER_KEY, id);
        else localStorage.removeItem(SERVER_KEY);
    } catch { /* ignore */ }
}

const state = {
    lang: getInitialLang(),
    config: {
        Servers: [],
        AutoScanLibrary: true,
        DefaultMoviesPath: "/mediaroot/media/movies",
        DefaultTvShowsPath: "/mediaroot/media/shows",
        LetterboxdUsername: "official",
        MakeGroupWritable: true,
        FileOwnerUid: "",
        FileOwnerGid: ""
    },
    activeServerId: getSavedServerId(),
    configLoaded: false,
    activeTab: "torrents",
    torrents: [],
    localItems: [],
    lbItems: [],
    lbChannelTitle: "",
    lbUser: "popular",
    blobUrls: [],
    localObserver: null,
    loadingConfig: false,
    lastLoadAt: 0,
    liveEnabled: false,
    liveTimer: null,
    liveStartedAt: 0,
    liveUntil: 0,
    liveInFlight: false,
    liveLastSnapshot: ""
};

let toastTimer = null;

function t(key, vars) {
    const dict = I18N[state.lang] || I18N.en;
    let s = dict[key] ?? I18N.en[key] ?? key;
    if (vars) {
        Object.keys(vars).forEach(k => {
            s = s.replaceAll(`{${k}}`, String(vars[k] ?? ""));
        });
    }
    return s;
}

function getPage() {
    const pages = document.querySelectorAll("#TorrServerConfigPage");
    if (pages.length === 0) return null;
    for (let i = pages.length - 1; i >= 0; i--) {
        if (!pages[i].classList.contains("hide") && pages[i].offsetParent !== null) {
            return pages[i];
        }
    }
    return pages[pages.length - 1];
}

function isPageVisible(page) {
    const p = page || getPage();
    return !!p && !p.classList.contains("hide") && p.offsetParent !== null && document.visibilityState === "visible";
}

function getApiClient() {
    return window.ApiClient || null;
}

function applyI18n() {
    const page = getPage();
    if (!page) return;
    page.querySelectorAll("[data-i18n]").forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    page.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    page.querySelectorAll(".ts-lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
    renderServerSelector();
    updateLiveButton();
    if (state.activeTab === "torrents" && state.torrents.length >= 0) renderTorrents();
    if (state.activeTab === "library") renderLocalLibrary();
    if (state.activeTab === "letterboxd") renderLetterboxd();
    if (state.activeTab === "settings") renderSettings();
}

function setBanner(msg) {
    const page = getPage();
    if (!page) return;
    const el = page.querySelector("#tsStatusBanner");
    if (!el) return;
    if (!msg) {
        el.textContent = "";
        el.classList.add("ts-hidden");
    } else {
        el.textContent = msg;
        el.classList.remove("ts-hidden");
    }
}

function toast(msg, isError) {
    const page = getPage();
    if (!page) return;
    const el = page.querySelector("#tsToast");
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? "#e58e7e" : "#ddb08e";
    el.classList.remove("ts-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("ts-hidden"), 3800);
}

function fmtSize(bytes) {
    if (!bytes) return "";
    const units = state.lang === "ru" ? ["Б", "КБ", "МБ", "ГБ", "ТБ"] : ["B", "KB", "MB", "GB", "TB"];
    let i = 0;
    let v = bytes;
    while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
    }
    return v.toFixed(1) + " " + units[i];
}

function fmtStars(rating) {
    const num = parseFloat(rating);
    if (isNaN(num) || num <= 0) return "";
    const full = Math.floor(num);
    const half = num - full >= 0.5 ? "½" : "";
    return "★".repeat(full) + half;
}

function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, s => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    }[s]));
}

function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID().replace(/-/g, "");
    }
    return String(Date.now()) + String(Math.floor(Math.random() * 100000));
}

function normalizeServer(s) {
    const src = s || {};
    return {
        Id: src.Id || src.id || makeId(),
        Name: src.Name ?? src.name ?? "TorrServer",
        Url: src.Url ?? src.url ?? "http://torrserver:8090",
        Username: src.Username ?? src.username ?? "",
        Password: src.Password ?? src.password ?? "",
        Enabled: src.Enabled ?? src.enabled ?? true,
        MoviesPath: src.MoviesPath ?? src.moviesPath ?? "/mediaroot/media/movies",
        TvShowsPath: src.TvShowsPath ?? src.tvShowsPath ?? "/mediaroot/media/shows",
        EmbedAuthInStrm: src.EmbedAuthInStrm ?? src.embedAuthInStrm ?? true
    };
}

function normalizeConfig(cfg) {
    const src = cfg || {};
    const rawServers = Array.isArray(src.Servers)
        ? src.Servers
        : (Array.isArray(src.servers) ? src.servers : []);
    return {
        Servers: rawServers.map(normalizeServer),
        AutoScanLibrary: src.AutoScanLibrary ?? src.autoScanLibrary ?? true,
        DefaultMoviesPath: src.DefaultMoviesPath ?? src.defaultMoviesPath ?? "/mediaroot/media/movies",
        DefaultTvShowsPath: src.DefaultTvShowsPath ?? src.defaultTvShowsPath ?? "/mediaroot/media/shows",
        LetterboxdUsername: src.LetterboxdUsername ?? src.letterboxdUsername ?? "official",
        MakeGroupWritable: src.MakeGroupWritable ?? src.makeGroupWritable ?? true,
        FileOwnerUid: src.FileOwnerUid ?? src.fileOwnerUid ?? "",
        FileOwnerGid: src.FileOwnerGid ?? src.fileOwnerGid ?? ""
    };
}

async function fetchPluginConfig() {
    const client = getApiClient();
    if (!client) throw new Error(t("err_apiclient"));
    if (typeof client.getPluginConfiguration === "function") {
        return await client.getPluginConfiguration(PLUGIN_ID);
    }
    const token = typeof client.accessToken === "function" ? client.accessToken() : "";
    const resp = await fetch(client.getUrl(`Plugins/${PLUGIN_ID}/Configuration`), {
        headers: token ? { "Authorization": `MediaBrowser Token="${token}"` } : {}
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
}

async function savePluginConfig(cfg) {
    const client = getApiClient();
    if (!client) throw new Error(t("err_apiclient"));
    if (typeof client.updatePluginConfiguration === "function") {
        await client.updatePluginConfiguration(PLUGIN_ID, cfg);
        return;
    }
    const token = typeof client.accessToken === "function" ? client.accessToken() : "";
    const resp = await fetch(client.getUrl(`Plugins/${PLUGIN_ID}/Configuration`), {
        method: "POST",
        headers: Object.assign(
            { "Content-Type": "application/json" },
            token ? { "Authorization": `MediaBrowser Token="${token}"` } : {}
        ),
        body: JSON.stringify(cfg)
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
}

async function apiFetch(path, options) {
    const client = getApiClient();
    if (!client) throw new Error(t("err_apiclient"));
    const token = typeof client.accessToken === "function" ? client.accessToken() : "";
    const headers = Object.assign(
        token ? { "Authorization": `MediaBrowser Token="${token}"` } : {},
        (options && options.headers) || {}
    );
    const url = client.getUrl("TorrServerSync/" + path);
    const resp = await fetch(url, Object.assign({}, options, { headers }));
    const text = await resp.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!resp.ok) {
        throw new Error((data && data.error) || `HTTP ${resp.status}`);
    }
    return data;
}

async function loadLocalImageInto(imgEl, rootPath, folderName, fileName, version) {
    try {
        const client = getApiClient();
        if (!client || !fileName) return;
        const token = typeof client.accessToken === "function" ? client.accessToken() : "";
        const params = { rootPath, folderName, fileName };
        if (version) params.v = String(version);
        const qs = new URLSearchParams(params).toString();
        const resp = await fetch(client.getUrl("TorrServerSync/LocalImage?" + qs), {
            headers: token ? { "Authorization": `MediaBrowser Token="${token}"` } : {}
        });
        if (!resp.ok || !imgEl.isConnected) return;
        const blob = await resp.blob();
        if (!imgEl.isConnected) return;
        const objUrl = URL.createObjectURL(blob);
        state.blobUrls.push(objUrl);
        imgEl.src = objUrl;
        imgEl.style.display = "block";
        const ph = imgEl.nextElementSibling;
        if (ph) ph.style.display = "none";
    } catch { /* ignore */ }
}

function clearBlobUrls() {
    state.blobUrls.forEach(u => URL.revokeObjectURL(u));
    state.blobUrls = [];
}

function disconnectLocalObserver() {
    if (state.localObserver) {
        state.localObserver.disconnect();
        state.localObserver = null;
    }
}

function getActiveServer() {
    return state.config.Servers.find(s => s.Id === state.activeServerId) || state.config.Servers[0] || null;
}

function switchTab(tabName) {
    const page = getPage();
    if (!page) return;
    const prevTab = state.activeTab;
    state.activeTab = tabName;
    page.querySelectorAll(".ts-tab").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === tabName);
    });
    page.querySelector("#tsTabTorrents").classList.toggle("ts-hidden", tabName !== "torrents");
    page.querySelector("#tsTabLibrary").classList.toggle("ts-hidden", tabName !== "library");
    page.querySelector("#tsTabLetterboxd").classList.toggle("ts-hidden", tabName !== "letterboxd");
    page.querySelector("#tsTabSettings").classList.toggle("ts-hidden", tabName !== "settings");
    if (prevTab === "library" && tabName !== "library") {
        disconnectLocalObserver();
        clearBlobUrls();
    }
    if (tabName === "torrents") {
        resumeLivePollingIfNeeded();
    } else if (prevTab === "torrents") {
        pauseLivePolling();
    }
    if (tabName === "library") loadLocalLibrary();
    if (tabName === "letterboxd" && state.lbItems.length === 0) loadLetterboxd(false);
    if (tabName === "settings") renderSettings();
}

function renderServerSelector() {
    const page = getPage();
    if (!page) return;
    const sel = page.querySelector("#tsActiveServer");
    if (!sel) return;
    sel.innerHTML = "";
    if (state.config.Servers.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = t("no_servers_opt");
        opt.value = state.configLoaded ? "" : (state.activeServerId || "");
        sel.appendChild(opt);
        if (state.configLoaded) {
            state.activeServerId = null;
            saveActiveServerId(null);
        }
        return;
    }
    state.config.Servers.forEach(s => {
        const opt = document.createElement("option");
        opt.value = s.Id;
        opt.textContent = s.Name || s.Url;
        sel.appendChild(opt);
    });
    if (!state.config.Servers.some(s => s.Id === state.activeServerId)) {
        state.activeServerId = state.config.Servers[0].Id;
        saveActiveServerId(state.activeServerId);
    }
    sel.value = state.activeServerId;
}

async function checkActiveStatus() {
    const page = getPage();
    if (!page) return;
    const badge = page.querySelector("#tsActiveBadge");
    const srv = getActiveServer();
    if (!srv) {
        badge.className = "ts-badge ts-badge-wait";
        badge.textContent = t("no_server");
        return;
    }
    badge.className = "ts-badge ts-badge-wait";
    badge.textContent = t("checking");
    try {
        const res = await apiFetch("CheckStatus", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(srv)
        });
        if (res && res.alive) {
            badge.className = "ts-badge ts-badge-alive";
            badge.textContent = "ALIVE " + (res.version || "");
        } else {
            badge.className = "ts-badge ts-badge-dead";
            badge.textContent = "OFFLINE (" + ((res && res.error) || "err") + ")";
        }
    } catch {
        badge.className = "ts-badge ts-badge-dead";
        badge.textContent = "OFFLINE";
    }
}

/* ---------- Live Polling ---------- */

function updateLiveButton() {
    const page = getPage();
    if (!page) return;
    const btn = page.querySelector("#tsBtnToggleLive");
    const dot = page.querySelector("#tsLiveDot");
    const bar = page.querySelector("#tsLiveBar");
    const barText = page.querySelector("#tsLiveBarText");
    if (!btn || !dot) return;

    const active = !!state.liveTimer;
    btn.classList.toggle("ts-badge-live", active);
    dot.classList.toggle("ts-dot-pulse", active);
    dot.style.color = active ? "var(--ts-accent)" : "var(--ts-muted)";
    const labelSpan = btn.querySelector("[data-i18n]");
    if (labelSpan) labelSpan.textContent = active ? t("live_on") : t("live_auto");

    if (bar && barText) {
        if (active && state.liveUntil > Date.now()) {
            const sec = Math.max(0, Math.round((Date.now() - state.liveStartedAt) / 1000));
            barText.textContent = t("live_polling", { sec });
            bar.classList.remove("ts-hidden");
        } else {
            bar.classList.add("ts-hidden");
        }
    }
}

function pauseLivePolling() {
    if (state.liveTimer) {
        clearInterval(state.liveTimer);
        state.liveTimer = null;
    }
    if (state.liveUntil > 0 && Date.now() > state.liveUntil) {
        state.liveUntil = 0;
        state.liveEnabled = false;
    }
    updateLiveButton();
}

function stopLivePolling() {
    if (state.liveTimer) {
        clearInterval(state.liveTimer);
        state.liveTimer = null;
    }
    state.liveUntil = 0;
    state.liveEnabled = false;
    updateLiveButton();
}

function resumeLivePollingIfNeeded() {
    if (!state.liveEnabled || state.activeTab !== "torrents" || !isPageVisible(getPage())) return;
    if (state.liveUntil > 0 && Date.now() > state.liveUntil) {
        stopLivePolling();
        return;
    }
    ensureLiveInterval();
    updateLiveButton();
}

function ensureLiveInterval() {
    if (state.liveTimer) return;
    state.liveTimer = setInterval(async () => {
        if (!isPageVisible(getPage()) || state.activeTab !== "torrents") {
            pauseLivePolling();
            return;
        }
        if (state.liveUntil > 0 && Date.now() > state.liveUntil) {
            stopLivePolling();
            return;
        }
        await refreshTorrentsSilent();
        updateLiveButton();
    }, 1800);
}

function snapshotTorrents(list) {
    return (list || []).map(x => `${x.hash}:${(x.files || []).length}:${x.size}:${x.stat}:${x.title}`).join("|");
}

function hasPendingTorrents(list) {
    return (list || []).some(x => {
        const files = Array.isArray(x.files) ? x.files : [];
        const stat = String(x.stat || "").toLowerCase();
        return files.length === 0 || stat.includes("getting") || stat.includes("preload") || stat.includes("loading");
    });
}

function startLivePolling(durationMs = 0) {
    state.liveEnabled = true;
    state.liveStartedAt = Date.now();
    state.liveUntil = durationMs > 0 ? Date.now() + durationMs : 0;
    if (state.activeTab === "torrents" && isPageVisible(getPage())) {
        ensureLiveInterval();
    }
    updateLiveButton();
}

async function refreshTorrentsSilent() {
    const srv = getActiveServer();
    if (!srv || state.liveInFlight) return;
    state.liveInFlight = true;
    try {
        const prevCount = state.torrents.length;
        const prevSnap = state.liveLastSnapshot;
        const res = await apiFetch("Torrents/" + encodeURIComponent(srv.Id));
        const next = (res && res.torrents) || [];
        const nextSnap = snapshotTorrents(next);
        state.torrents = next;
        state.liveLastSnapshot = nextSnap;
        if (nextSnap !== prevSnap) {
            renderTorrents();
        }
        if (state.liveUntil > 0 && next.length >= prevCount && next.length > 0 && !hasPendingTorrents(next) && nextSnap !== prevSnap) {
            toast(t("live_ready"));
            // Keep polling a couple seconds more just in case posters/title finish updating
            state.liveUntil = Math.min(state.liveUntil, Date.now() + 4500);
        }
    } catch { /* ignore transient poll failure */ }
    finally {
        state.liveInFlight = false;
    }
}

async function loadTorrents() {
    const page = getPage();
    if (!page) return;
    const srv = getActiveServer();
    const grid = page.querySelector("#tsTorrentsGrid");
    if (!srv) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("no_servers_empty"))}</div>`;
        page.querySelector("#tsTorrentsCount").textContent = "";
        return;
    }
    if (state.torrents.length === 0) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("loading_torrents", { name: srv.Name }))}</div>`;
    }
    try {
        const res = await apiFetch("Torrents/" + encodeURIComponent(srv.Id));
        state.torrents = (res && res.torrents) || [];
        state.liveLastSnapshot = snapshotTorrents(state.torrents);
        renderTorrents();
        if (hasPendingTorrents(state.torrents) && !state.liveTimer) {
            startLivePolling(60000);
        }
    } catch (e) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("load_torrents_err", { msg: e.message }))}</div>`;
        page.querySelector("#tsTorrentsCount").textContent = "";
    }
}

function renderTorrents() {
    const page = getPage();
    if (!page) return;
    const q = (page.querySelector("#tsTorrentSearch")?.value || "").trim().toLowerCase();
    const grid = page.querySelector("#tsTorrentsGrid");
    if (!grid) return;

    const filtered = state.torrents.filter(x =>
        !q || (x.title || "").toLowerCase().includes(q) || (x.hash || "").toLowerCase().includes(q));
    page.querySelector("#tsTorrentsCount").textContent = t("shown_count", { shown: filtered.length, total: state.torrents.length });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("no_torrents"))}</div>`;
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const files = Array.isArray(item.files) ? item.files : [];
        const kindLabel = files.length >= 4 ? t("kind_tv") : t("kind_movie");
        const statLine = item.stat ? `<div class="ts-card-stat">${esc(item.stat)}</div>` : "";
        return `
        <div class="ts-card" data-hash="${esc(item.hash)}">
            <div class="ts-poster-wrap">
                ${item.poster ? `<img src="${esc(item.poster)}" alt="" loading="lazy" />` : `<div class="ts-poster-placeholder">${esc(t("click_to_export"))}</div>`}
                ${item.isExported ? `<span class="ts-badge ts-badge-exported ts-poster-badge">${esc(t("in_library"))}</span>` : ""}
                <span class="ts-badge ts-badge-wait ts-poster-kind">${esc(kindLabel)} · ${files.length}</span>
            </div>
            <div class="ts-card-body">
                <div class="ts-card-title">${esc(item.title)}</div>
                ${statLine}
                <div class="ts-card-meta">
                    <span>${esc((item.hash || "").slice(0, 10))}…</span>
                    <span>${fmtSize(item.size)}</span>
                </div>
            </div>
        </div>`;
    }).join("");

    grid.querySelectorAll(".ts-poster-wrap img").forEach(img => {
        img.addEventListener("error", () => { img.style.display = "none"; });
    });

    grid.querySelectorAll(".ts-card").forEach(card => {
        card.addEventListener("click", () => {
            const found = state.torrents.find(x => x.hash === card.dataset.hash);
            if (found) openExportModal(found);
        });
    });
}

/* ---------- Local STRM Library ---------- */

function normalizeMeta(m) {
    const src = m || {};
    return {
        title: src.title ?? src.Title ?? "",
        originalTitle: src.originalTitle ?? src.OriginalTitle ?? "",
        year: src.year ?? src.Year ?? "",
        rating: src.rating ?? src.Rating ?? "",
        genres: src.genres ?? src.Genres ?? "",
        plot: src.plot ?? src.Plot ?? ""
    };
}

function normalizeLocalItem(it) {
    const src = it || {};
    return {
        rootPath: src.rootPath ?? src.RootPath ?? "",
        kind: src.kind ?? src.Kind ?? "movie",
        folderName: src.folderName ?? src.FolderName ?? "",
        fullPath: src.fullPath ?? src.FullPath ?? "",
        strmCount: src.strmCount ?? src.StrmCount ?? 0,
        strmFiles: (src.strmFiles ?? src.StrmFiles ?? []).map(f => ({
            relPath: f.relPath ?? f.RelPath ?? "",
            content: f.content ?? f.Content ?? ""
        })),
        hashes: src.hashes ?? src.Hashes ?? [],
        hasNfo: !!(src.hasNfo ?? src.HasNfo),
        metadata: normalizeMeta(src.metadata ?? src.Metadata),
        posterFile: src.posterFile ?? src.PosterFile ?? "",
        fanartFile: src.fanartFile ?? src.FanartFile ?? "",
        posterVersion: src.posterVersion ?? src.PosterVersion ?? 0,
        fanartVersion: src.fanartVersion ?? src.FanartVersion ?? 0,
        jellyfinItemId: src.jellyfinItemId ?? src.JellyfinItemId ?? "",
        jellyfinImageType: src.jellyfinImageType ?? src.JellyfinImageType ?? "",
        jellyfinImageTag: src.jellyfinImageTag ?? src.JellyfinImageTag ?? ""
    };
}

function getJellyfinImageUrl(item) {
    if (!item || !item.jellyfinItemId || !item.jellyfinImageType) return "";
    const client = getApiClient();
    if (!client) return "";
    const params = { maxWidth: "300", quality: "85" };
    if (item.jellyfinImageTag) params.tag = item.jellyfinImageTag;
    const qs = new URLSearchParams(params).toString();
    return client.getUrl(
        `Items/${encodeURIComponent(item.jellyfinItemId)}/Images/${encodeURIComponent(item.jellyfinImageType)}?${qs}`
    );
}

async function loadLocalLibrary() {
    const page = getPage();
    if (!page) return;
    disconnectLocalObserver();
    clearBlobUrls();
    const grid = page.querySelector("#tsLibGrid");
    grid.innerHTML = `<div class="ts-empty">${esc(t("scanning_disk"))}</div>`;
    try {
        const res = await apiFetch("LocalLibrary");
        const raw = (res && (res.items || res.Items)) || [];
        state.localItems = raw.map(normalizeLocalItem);
        renderLocalLibrary();
    } catch (e) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("scan_err", { msg: e.message }))}</div>`;
    }
}

function loadCardPoster(card, it) {
    const imgEl = card.querySelector(".ts-local-img");
    if (!imgEl || imgEl.dataset.loaded === "1") return;
    imgEl.dataset.loaded = "1";

    const fallbackFile = it.posterFile || it.fanartFile;
    const fallbackVersion = it.posterFile ? it.posterVersion : it.fanartVersion;
    const jfUrl = getJellyfinImageUrl(it);

    if (jfUrl) {
        let fellBack = false;
        imgEl.addEventListener("load", () => {
            imgEl.style.display = "block";
            const ph = imgEl.nextElementSibling;
            if (ph) ph.style.display = "none";
        }, { once: true });
        imgEl.addEventListener("error", () => {
            if (fellBack || !fallbackFile) return;
            fellBack = true;
            loadLocalImageInto(imgEl, it.rootPath, it.folderName, fallbackFile, fallbackVersion);
        }, { once: true });
        imgEl.src = jfUrl;
    } else if (fallbackFile) {
        loadLocalImageInto(imgEl, it.rootPath, it.folderName, fallbackFile, fallbackVersion);
    }
}

function renderLocalLibrary() {
    const page = getPage();
    if (!page) return;
    disconnectLocalObserver();
    clearBlobUrls();
    const q = (page.querySelector("#tsLibSearch")?.value || "").trim().toLowerCase();
    const kind = page.querySelector("#tsLibKindFilter")?.value || "all";
    const grid = page.querySelector("#tsLibGrid");
    if (!grid) return;

    const filtered = state.localItems.filter(it => {
        if (kind !== "all" && it.kind !== kind) return false;
        if (!q) return true;
        return (it.folderName || "").toLowerCase().includes(q) ||
               ((it.metadata && it.metadata.title) || "").toLowerCase().includes(q);
    });
    page.querySelector("#tsLibCount").textContent = t("found_count", { n: filtered.length });
    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("no_local"))}</div>`;
        return;
    }

    grid.innerHTML = filtered.map((it, idx) => `
        <div class="ts-card" data-idx="${idx}">
            <div class="ts-poster-wrap">
                <img class="ts-local-img" style="display:none;" alt="" decoding="async" />
                <div class="ts-poster-placeholder">${esc((it.metadata && it.metadata.title) || it.folderName)}</div>
                <span class="ts-badge ts-badge-wait ts-poster-kind">${esc(it.kind === "movie" ? t("kind_movie") : t("kind_tv"))} · ${it.strmCount} strm</span>
                ${it.hasNfo ? `<span class="ts-badge ts-badge-alive ts-poster-badge">NFO</span>` : ""}
            </div>
            <div class="ts-card-body">
                <div class="ts-card-title">${esc((it.metadata && it.metadata.title) || it.folderName)}</div>
                <div class="ts-card-meta">
                    <span>${esc(it.folderName)}</span>
                    <span>${esc((it.metadata && it.metadata.year) || "")}</span>
                </div>
            </div>
        </div>
    `).join("");

    const supportsObserver = typeof IntersectionObserver === "function";
    if (supportsObserver) {
        state.localObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const card = entry.target;
                obs.unobserve(card);
                const idx = Number(card.dataset.idx);
                if (filtered[idx]) loadCardPoster(card, filtered[idx]);
            });
        }, { rootMargin: "200px 0px" });
    }

    filtered.forEach((it, idx) => {
        const card = grid.querySelector(`.ts-card[data-idx="${idx}"]`);
        if (!card) return;
        const hasPoster = !!(it.jellyfinItemId && it.jellyfinImageType) || !!(it.posterFile || it.fanartFile);
        if (hasPoster) {
            if (state.localObserver) {
                state.localObserver.observe(card);
            } else {
                loadCardPoster(card, it);
            }
        }
        card.addEventListener("click", () => openEditLocalModal(it));
    });
}

/* ---------- Letterboxd Tab ---------- */

async function loadLetterboxd(forceRefresh = false) {
    const page = getPage();
    if (!page) return;
    const input = page.querySelector("#tsLbUsername");
    const rawVal = (input?.value || state.lbUser || "popular").trim().replace(/^@/, "") || "popular";
    const user = rawVal.toLowerCase() === "official" ? "popular" : rawVal;
    state.lbUser = user;
    if (input) input.value = user;
    const grid = page.querySelector("#tsLbGrid");
    const meta = page.querySelector("#tsLbMeta");

    page.querySelectorAll("#tsLbPresets .ts-chip").forEach(ch => {
        ch.classList.toggle("active", (ch.dataset.lbUser || "").toLowerCase() === user.toLowerCase());
    });

    grid.innerHTML = `<div class="ts-empty">${esc(t("lb_loading", { user }))}</div>`;
    if (meta) meta.textContent = "";

    try {
        const endpoint = user.toLowerCase() === "popular"
            ? `PopularMovies?refresh=${forceRefresh ? "true" : "false"}`
            : `Letterboxd?${new URLSearchParams({ username: user, refresh: forceRefresh ? "true" : "false" }).toString()}`;
        const res = await apiFetch(endpoint);
        state.lbItems = (res && res.items) || [];
        state.lbChannelTitle = (res && res.channelTitle) || `@${user}`;
        renderLetterboxd();
    } catch (e) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("lb_err", { msg: e.message }))}</div>`;
    }
}

function renderLetterboxd() {
    const page = getPage();
    if (!page) return;
    const grid = page.querySelector("#tsLbGrid");
    const meta = page.querySelector("#tsLbMeta");
    if (!grid) return;

    const q = (page.querySelector("#tsLbSearch")?.value || "").trim().toLowerCase();
    const filtered = state.lbItems.filter(it =>
        !q || (it.title || "").toLowerCase().includes(q) || (it.summary || "").toLowerCase().includes(q));

    if (meta) {
        meta.textContent = state.lbChannelTitle ? t("lb_meta", { title: state.lbChannelTitle, n: filtered.length }) : "";
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ts-empty">${esc(t("lb_empty"))}</div>`;
        return;
    }

    grid.innerHTML = filtered.map((it, idx) => {
        const stars = fmtStars(it.rating);
        return `
        <div class="ts-card" data-lb-idx="${idx}" style="cursor:default;">
            <div class="ts-poster-wrap ts-poster-wrap--tall">
                ${it.poster ? `<img src="${esc(it.poster)}" alt="" loading="lazy" />` : `<div class="ts-poster-placeholder">${esc(it.title)}</div>`}
                ${it.year ? `<span class="ts-badge ts-badge-wait ts-poster-kind">${esc(it.year)}</span>` : ""}
                ${stars ? `<span class="ts-badge ts-badge-exported ts-poster-badge">${esc(stars)}</span>` : ""}
            </div>
            <div class="ts-card-body">
                <div class="ts-card-title">${esc(it.title)}</div>
                ${it.summary ? `<div class="ts-card-summary">${esc(it.summary)}</div>` : ""}
                <div class="ts-card-actions">
                    <button type="button" class="ts-btn ts-btn-sm ts-btn-primary ts-lb-copy" data-title="${esc(it.title + (it.year ? " " + it.year : ""))}">${esc(t("lb_copy"))}</button>
                    ${it.link ? `<a href="${esc(it.link)}" target="_blank" rel="noopener noreferrer" class="ts-btn ts-btn-sm">${esc(t("lb_open"))}</a>` : ""}
                </div>
            </div>
        </div>`;
    }).join("");

    grid.querySelectorAll(".ts-lb-copy").forEach(btn => {
        btn.addEventListener("click", async () => {
            const text = btn.dataset.title || "";
            try {
                await navigator.clipboard.writeText(text);
                toast(t("toast_copied", { text }));
            } catch {
                toast(text);
            }
        });
    });
}

/* ---------- Modals ---------- */

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(file);
    });
}

function closeModal() {
    const page = getPage();
    if (!page) return;
    const host = page.querySelector("#tsModalHost");
    host.innerHTML = "";
    host.classList.add("ts-hidden");
}

function validateJellyfinPath(relPath, kind, dupSet) {
    const clean = String(relPath || "").replace(/\\/g, "/").trim();
    const norm = clean.toLowerCase();
    if (!clean) return { level: "err", key: "val_dup" };
    if (dupSet && dupSet.has(norm)) return { level: "err", key: "val_dup" };
    if (/\.(mkv|mp4|avi|mov|ts|m4v|webm|wmv|flv)\.strm$/i.test(clean)) {
        return { level: "warn", key: "val_vid_ext" };
    }
    if (kind === "tv") {
        if (/s\d{1,2}e\d{1,4}_\d+\.strm$/i.test(clean)) {
            return { level: "warn", key: "val_collision" };
        }
        if (!/^(Season\s+\d{1,2}|Specials)\//i.test(clean)) {
            return { level: "warn", key: "val_no_season" };
        }
        if (!/s\d{1,2}e\d{1,4}/i.test(clean)) {
            return { level: "warn", key: "val_no_sxe" };
        }
    }
    return { level: "ok", key: "val_ok" };
}

function openExportModal(torrent) {
    const page = getPage();
    const srv = getActiveServer();
    if (!page || !srv) return;

    let posterDataUrl = null;
    let fanartDataUrl = null;
    let lastPlanKind = "tv";
    const customPaths = new Map();
    const host = page.querySelector("#tsModalHost");
    host.classList.remove("ts-hidden");

    const files = Array.isArray(torrent.files) ? torrent.files : [];
    const filesHtml = files.map(f => `
        <label class="ts-file-row">
            <input type="checkbox" class="ts-exp-file" value="${f.id}" checked />
            <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(f.path)}</span>
            <span style="color:var(--ts-muted);">${fmtSize(f.length)}</span>
        </label>
    `).join("");

    host.innerHTML = `
        <div class="ts-modal-backdrop" id="tsModalBackdrop">
            <div class="ts-modal">
                <div class="ts-modal-head">
                    <h3>${esc(t("export_title", { title: torrent.title }))}</h3>
                    <button type="button" class="ts-btn ts-btn-sm" id="tsModalClose">${esc(t("close"))}</button>
                </div>
                <div class="ts-form-grid-3" style="margin-bottom:12px;">
                    <div class="ts-field">
                        <label>${esc(t("folder_name"))}</label>
                        <input type="text" id="tsExpFolder" class="ts-input" value="${esc(torrent.title)}" />
                    </div>
                    <div class="ts-field">
                        <label>${esc(t("content_type"))}</label>
                        <select id="tsExpKind" class="ts-select">
                            <option value="auto" selected>${esc(t("kind_auto"))}</option>
                            <option value="movie">${esc(t("kind_movie"))} → ${esc(srv.MoviesPath || state.config.DefaultMoviesPath)}</option>
                            <option value="tv">${esc(t("kind_tv"))} → ${esc(srv.TvShowsPath || state.config.DefaultTvShowsPath)}</option>
                        </select>
                    </div>
                    <div class="ts-field">
                        <label>${esc(t("default_season"))}</label>
                        <input type="number" id="tsExpDefaultSeason" class="ts-input" min="0" max="99" value="1" />
                    </div>
                </div>
                <div style="display:flex; gap:16px; flex-wrap:wrap; margin-bottom:14px; font-size:12.5px; color:var(--ts-cream-soft);">
                    <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="tsExpUnderscore" /> ${esc(t("opt_underscore"))}</label>
                    <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="tsExpOverwrite" checked /> ${esc(t("opt_overwrite"))}</label>
                    <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="tsExpSaveNfo" checked /> ${esc(t("opt_save_nfo"))}</label>
                </div>

                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>${esc(t("nfo_title"))}</label><input type="text" id="tsExpMetaTitle" class="ts-input" value="${esc(torrent.title)}" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_orig"))}</label><input type="text" id="tsExpMetaOrig" class="ts-input" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_year"))}</label><input type="text" id="tsExpMetaYear" class="ts-input" placeholder="2024" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_genres"))}</label><input type="text" id="tsExpMetaGenres" class="ts-input" placeholder="Drama, Thriller" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>${esc(t("nfo_plot"))}</label>
                    <textarea id="tsExpMetaPlot" class="ts-textarea" rows="2"></textarea>
                </div>
                <div class="ts-form-grid" style="margin-bottom:14px;">
                    <div class="ts-field"><label>${esc(t("upload_poster"))}</label><input type="file" id="tsExpPoster" accept="image/*" class="ts-input" /></div>
                    <div class="ts-field"><label>${esc(t("upload_fanart"))}</label><input type="file" id="tsExpFanart" accept="image/*" class="ts-input" /></div>
                </div>

                <div class="ts-field" style="margin-bottom:12px;">
                    <label>${esc(t("torrent_files", { n: files.length }))}</label>
                    <div class="ts-filelist">${filesHtml || `<div style="padding:10px;color:var(--ts-muted);font-size:12.5px;">${esc(t("no_video_files"))}</div>`}</div>
                </div>
                <div class="ts-field" style="margin-bottom:16px;">
                    <label>${esc(t("preview_label"))}</label>
                    <div id="tsExpSummary" class="ts-exp-summary"></div>
                    <div id="tsExpPreview" class="ts-filelist" style="max-height:300px;">${esc(t("calculating"))}</div>
                </div>
                <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="tsBtnDelTorrent" class="ts-btn ts-btn-danger">${esc(t("btn_del_torrent"))}</button>
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                        <button type="button" id="tsBtnRefreshPreview" class="ts-btn">${esc(t("btn_refresh_preview"))}</button>
                        <button type="button" id="tsBtnDoExport" class="ts-btn ts-btn-primary">${esc(t("btn_do_export"))}</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    host.querySelector("#tsModalBackdrop").addEventListener("click", (e) => {
        if (e.target.id === "tsModalBackdrop") closeModal();
    });

    function buildReq(includeCustomPaths) {
        const checkedIds = new Set(Array.from(host.querySelectorAll(".ts-exp-file:checked")).map(c => Number(c.value)));
        const selected = files.filter(f => checkedIds.has(f.id)).map(f => {
            const copy = { id: f.id, path: f.path, length: f.length };
            if (includeCustomPaths && customPaths.has(f.id)) {
                copy.customRelativePath = customPaths.get(f.id);
            }
            return copy;
        });
        const defSeason = parseInt(host.querySelector("#tsExpDefaultSeason").value, 10);
        return {
            serverId: srv.Id,
            torrentTitle: torrent.title,
            hash: torrent.hash,
            kind: host.querySelector("#tsExpKind").value,
            defaultSeason: isNaN(defSeason) ? 1 : defSeason,
            customFolderName: host.querySelector("#tsExpFolder").value.trim(),
            replaceSpacesWithUnderscore: host.querySelector("#tsExpUnderscore").checked,
            overwriteExisting: host.querySelector("#tsExpOverwrite").checked,
            saveNfo: host.querySelector("#tsExpSaveNfo").checked,
            posterDataUrl,
            fanartDataUrl,
            metadata: {
                title: host.querySelector("#tsExpMetaTitle").value.trim(),
                originalTitle: host.querySelector("#tsExpMetaOrig").value.trim(),
                year: host.querySelector("#tsExpMetaYear").value.trim(),
                genres: host.querySelector("#tsExpMetaGenres").value.trim(),
                plot: host.querySelector("#tsExpMetaPlot").value.trim()
            },
            files: selected
        };
    }

    function refreshValidationBadges() {
        const rows = Array.from(host.querySelectorAll(".ts-exp-preview-row"));
        const counts = new Map();
        rows.forEach(r => {
            const val = (r.querySelector(".ts-exp-target-input")?.value || "").replace(/\\/g, "/").trim().toLowerCase();
            if (val) counts.set(val, (counts.get(val) || 0) + 1);
        });
        const dupSet = new Set();
        counts.forEach((cnt, key) => { if (cnt > 1) dupSet.add(key); });

        let issues = 0;
        rows.forEach(r => {
            const inp = r.querySelector(".ts-exp-target-input");
            const badge = r.querySelector(".ts-exp-status-badge");
            if (!inp || !badge) return;
            const res = validateJellyfinPath(inp.value, lastPlanKind, dupSet);
            r.classList.toggle("is-warn", res.level === "warn");
            r.classList.toggle("is-err", res.level === "err");
            if (res.level === "err") {
                badge.className = "ts-badge ts-badge-dead ts-exp-status-badge";
                issues++;
            } else if (res.level === "warn") {
                badge.className = "ts-badge ts-badge-warn ts-exp-status-badge";
                issues++;
            } else {
                badge.className = "ts-badge ts-badge-alive ts-exp-status-badge";
            }
            badge.textContent = t(res.key);
        });

        const sumEl = host.querySelector("#tsExpSummary");
        if (sumEl && rows.length > 0) {
            const baseText = sumEl.dataset.base || "";
            const badgeHtml = issues > 0
                ? `<span class="ts-badge ts-badge-warn">${esc(t("preview_warn_count", { n: issues }))}</span>`
                : `<span class="ts-badge ts-badge-alive">${esc(t("preview_all_ok"))}</span>`;
            sumEl.innerHTML = `<span>${esc(baseText)}</span>${badgeHtml}`;
        }
    }

    async function updatePreview(resetCustom = false) {
        const treeEl = host.querySelector("#tsExpPreview");
        const sumEl = host.querySelector("#tsExpSummary");
        if (resetCustom) customPaths.clear();
        const req = buildReq(false);
        if (req.files.length === 0) {
            if (sumEl) sumEl.innerHTML = "";
            treeEl.innerHTML = `<div style="padding:10px;color:var(--ts-muted);font-size:12.5px;">${esc(t("pick_one_file"))}</div>`;
            return;
        }
        try {
            const plan = await apiFetch("PreviewExport", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(req)
            });
            lastPlanKind = plan.kind || "tv";
            const baseInfo = `${t("preview_type")}: ${lastPlanKind === "movie" ? t("kind_movie").toUpperCase() : t("kind_tv").toUpperCase()} · ${t("preview_folder")}: ${plan.baseDir}`;
            if (sumEl) sumEl.dataset.base = baseInfo;

            const rowsHtml = (plan.entries || []).map(e => {
                const value = customPaths.has(e.fileId) ? customPaths.get(e.fileId) : e.relativePath;
                const srcShort = String(e.sourcePath || "").split(/[\\/]/).pop() || e.sourcePath;
                return `
                <div class="ts-exp-preview-row" data-file-id="${e.fileId}">
                    <span class="ts-exp-src" title="${esc(e.sourcePath)}">${esc(srcShort)}</span>
                    <input type="text" class="ts-input ts-exp-target-input" value="${esc(value)}" />
                    <span class="ts-badge ts-badge-alive ts-exp-status-badge">OK</span>
                </div>`;
            }).join("");

            treeEl.innerHTML = `
                <div class="ts-exp-preview-row" style="padding-top:2px;font-size:10.5px;text-transform:uppercase;letter-spacing:0.09em;color:var(--ts-muted-dim);">
                    <span>${esc(t("preview_col_src"))}</span>
                    <span>${esc(t("preview_col_target"))}</span>
                    <span>${esc(t("preview_col_status"))}</span>
                </div>
                ${rowsHtml}`;

            treeEl.querySelectorAll(".ts-exp-target-input").forEach(inp => {
                inp.addEventListener("input", () => {
                    const id = Number(inp.closest(".ts-exp-preview-row").dataset.fileId);
                    customPaths.set(id, inp.value.trim());
                    refreshValidationBadges();
                });
            });
            refreshValidationBadges();
        } catch (err) {
            treeEl.innerHTML = `<div style="padding:10px;color:var(--ts-err);font-size:12.5px;">${esc(t("preview_err", { msg: err.message }))}</div>`;
        }
    }

    host.querySelector("#tsModalClose").addEventListener("click", closeModal);
    host.querySelector("#tsBtnRefreshPreview").addEventListener("click", () => updatePreview(true));
    ["#tsExpFolder", "#tsExpKind", "#tsExpDefaultSeason", "#tsExpUnderscore", "#tsExpSaveNfo"].forEach(sel => {
        host.querySelector(sel).addEventListener("change", () => updatePreview(true));
    });
    host.querySelectorAll(".ts-exp-file").forEach(el => el.addEventListener("change", () => updatePreview(false)));

    host.querySelector("#tsExpPoster").addEventListener("change", async (e) => {
        if (e.target.files[0]) posterDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });
    host.querySelector("#tsExpFanart").addEventListener("change", async (e) => {
        if (e.target.files[0]) fanartDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });

    host.querySelector("#tsBtnDoExport").addEventListener("click", async () => {
        const req = buildReq(true);
        if (req.files.length === 0) return toast(t("toast_select_files"), true);
        try {
            const res = await apiFetch("Export", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(req)
            });
            toast(t("toast_export_ok", { n: res.filesCreated, dir: res.targetDir }));
            closeModal();
            loadTorrents();
        } catch (err) {
            toast(t("toast_export_err", { msg: err.message }), true);
        }
    });

    host.querySelector("#tsBtnDelTorrent").addEventListener("click", async () => {
        if (!window.confirm(t("confirm_del_torrent", { title: torrent.title }))) return;
        try {
            await apiFetch("DeleteTorrent/" + encodeURIComponent(srv.Id), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ hash: torrent.hash })
            });
            toast(t("toast_deleted_torrent"));
            closeModal();
            loadTorrents();
        } catch (err) {
            toast(err.message, true);
        }
    });

    updatePreview();
}

function suggestCleanStrmPath(relPath, folderName) {
    const clean = String(relPath || "").replace(/\.strm$/i, "").replace(/\.(mkv|mp4|avi|mov|ts|m4v|webm|wmv|flv)$/i, "").trim();
    const sxe = clean.match(/s(\d{1,2})\s*[.\-_ ]?\s*e(?:p)?\s*(\d{1,4})/i);
    if (sxe) {
        const s = parseInt(sxe[1], 10);
        const e = parseInt(sxe[2], 10);
        const epStr = e >= 100 ? String(e) : String(e).padStart(2, "0");
        return `Season ${String(s).padStart(2, "0")}/${folderName} - S${String(s).padStart(2, "0")}E${epStr}.strm`;
    }
    const eOnly = clean.match(/(?:^|[^a-zа-яё0-9])e(\d{1,4})(?:[^0-9]|$)/i)
        || clean.match(/(?:^|[\s.\-_])(\d{1,3})\s*$/);
    if (eOnly) {
        const e = parseInt(eOnly[1], 10);
        const epStr = e >= 100 ? String(e) : String(e).padStart(2, "0");
        return `Season 01/${folderName} - S01E${epStr}.strm`;
    }
    return relPath;
}

function openEditLocalModal(item) {
    const page = getPage();
    if (!page) return;
    let posterDataUrl = null;
    let fanartDataUrl = null;
    const host = page.querySelector("#tsModalHost");
    host.classList.remove("ts-hidden");

    const meta = normalizeMeta(item.metadata);
    const strmEditors = (item.strmFiles || []).map(f => `
        <div class="ts-strm-edit-row" data-old-rel="${esc(f.relPath)}">
            <input type="text" class="ts-input ts-edit-strm-path" value="${esc(f.relPath)}" />
            <input type="text" class="ts-input ts-edit-strm-url" value="${esc(f.content)}" />
        </div>
    `).join("");

    host.innerHTML = `
        <div class="ts-modal-backdrop" id="tsModalBackdrop">
            <div class="ts-modal">
                <div class="ts-modal-head">
                    <h3>${esc(t("edit_title", { name: item.folderName }))}</h3>
                    <button type="button" class="ts-btn ts-btn-sm" id="tsEditClose">${esc(t("close"))}</button>
                </div>
                <div style="font-size:12px; color:var(--ts-muted); margin-bottom:14px;">${esc(t("path_label"))}: ${esc(item.fullPath)}</div>
                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>${esc(t("nfo_title"))}</label><input type="text" id="tsEdTitle" class="ts-input" value="${esc(meta.title)}" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_orig"))}</label><input type="text" id="tsEdOrig" class="ts-input" value="${esc(meta.originalTitle)}" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_year"))}</label><input type="text" id="tsEdYear" class="ts-input" value="${esc(meta.year)}" /></div>
                    <div class="ts-field"><label>${esc(t("nfo_rating"))}</label><input type="text" id="tsEdRating" class="ts-input" value="${esc(meta.rating)}" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>${esc(t("nfo_genres"))}</label>
                    <input type="text" id="tsEdGenres" class="ts-input" value="${esc(meta.genres)}" />
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>${esc(t("nfo_plot"))}</label>
                    <textarea id="tsEdPlot" class="ts-textarea" rows="3">${esc(meta.plot)}</textarea>
                </div>
                <div class="ts-form-grid" style="margin-bottom:14px;">
                    <div class="ts-field"><label>${esc(t("replace_poster", { cur: item.posterFile || t("none") }))}</label><input type="file" id="tsEdPoster" accept="image/*" class="ts-input" /></div>
                    <div class="ts-field"><label>${esc(t("replace_fanart", { cur: item.fanartFile || t("none") }))}</label><input type="file" id="tsEdFanart" accept="image/*" class="ts-input" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:16px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
                        <label style="margin:0;">${esc(t("strm_files_label", { n: (item.strmFiles || []).length }))}</label>
                        ${item.kind === "tv" ? `<button type="button" id="tsBtnAutoOrganize" class="ts-btn ts-btn-sm">${esc(t("btn_auto_organize"))}</button>` : ""}
                    </div>
                    <div class="ts-filelist" style="max-height:300px;">
                        <div class="ts-strm-edit-head">
                            <span>${esc(t("col_filename"))}</span>
                            <span>${esc(t("col_url"))}</span>
                        </div>
                        ${strmEditors}
                    </div>
                </div>
                <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="tsBtnDelLocal" class="ts-btn ts-btn-danger">${esc(t("btn_del_local"))}</button>
                    <button type="button" id="tsBtnSaveLocal" class="ts-btn ts-btn-primary">${esc(t("btn_save_local"))}</button>
                </div>
            </div>
        </div>
    `;

    host.querySelector("#tsModalBackdrop").addEventListener("click", (e) => {
        if (e.target.id === "tsModalBackdrop") closeModal();
    });
    host.querySelector("#tsEditClose").addEventListener("click", closeModal);
    host.querySelector("#tsEdPoster").addEventListener("change", async (e) => {
        if (e.target.files[0]) posterDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });
    host.querySelector("#tsEdFanart").addEventListener("change", async (e) => {
        if (e.target.files[0]) fanartDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });

    const orgBtn = host.querySelector("#tsBtnAutoOrganize");
    if (orgBtn) {
        orgBtn.addEventListener("click", () => {
            host.querySelectorAll(".ts-strm-edit-row").forEach(row => {
                const pathInput = row.querySelector(".ts-edit-strm-path");
                if (pathInput) {
                    pathInput.value = suggestCleanStrmPath(pathInput.value, item.folderName);
                }
            });
            toast(t("toast_organized"));
        });
    }

    host.querySelector("#tsBtnSaveLocal").addEventListener("click", async () => {
        const strmFiles = Array.from(host.querySelectorAll(".ts-strm-edit-row")).map(row => ({
            relPath: row.dataset.oldRel,
            newRelPath: row.querySelector(".ts-edit-strm-path").value.trim(),
            content: row.querySelector(".ts-edit-strm-url").value.trim()
        }));
        try {
            await apiFetch("UpdateLocalItem", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    rootPath: item.rootPath,
                    kind: item.kind,
                    folderName: item.folderName,
                    posterDataUrl,
                    fanartDataUrl,
                    metadata: {
                        title: host.querySelector("#tsEdTitle").value.trim(),
                        originalTitle: host.querySelector("#tsEdOrig").value.trim(),
                        year: host.querySelector("#tsEdYear").value.trim(),
                        rating: host.querySelector("#tsEdRating").value.trim(),
                        genres: host.querySelector("#tsEdGenres").value.trim(),
                        plot: host.querySelector("#tsEdPlot").value.trim()
                    },
                    strmFiles
                })
            });
            toast(t("toast_saved_local"));
            closeModal();
            loadLocalLibrary();
        } catch (err) {
            toast(err.message, true);
        }
    });

    host.querySelector("#tsBtnDelLocal").addEventListener("click", async () => {
        if (!window.confirm(t("confirm_del_folder", { path: item.fullPath }))) return;
        try {
            await apiFetch("DeleteLocalItem", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rootPath: item.rootPath, folderName: item.folderName })
            });
            toast(t("toast_deleted_folder"));
            closeModal();
            loadLocalLibrary();
        } catch (err) {
            toast(err.message, true);
        }
    });
}

/* ---------- Settings ---------- */

function renderSettings() {
    const page = getPage();
    if (!page) return;
    page.querySelector("#tsAutoScan").checked = !!state.config.AutoScanLibrary;
    page.querySelector("#tsDefMovies").value = state.config.DefaultMoviesPath || "/mediaroot/media/movies";
    page.querySelector("#tsDefTv").value = state.config.DefaultTvShowsPath || "/mediaroot/media/shows";
    const gwEl = page.querySelector("#tsGroupWritable");
    if (gwEl) gwEl.checked = state.config.MakeGroupWritable !== false;
    const uidEl = page.querySelector("#tsOwnerUid");
    if (uidEl) uidEl.value = state.config.FileOwnerUid || "";
    const gidEl = page.querySelector("#tsOwnerGid");
    if (gidEl) gidEl.value = state.config.FileOwnerGid || "";

    const list = page.querySelector("#tsServersList");
    list.innerHTML = "";
    if (state.config.Servers.length === 0) {
        list.innerHTML = `<div class="ts-empty">${esc(t("no_servers_settings"))}</div>`;
        return;
    }

    state.config.Servers.forEach((srv, idx) => {
        const card = document.createElement("div");
        card.className = "ts-panel";
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <strong id="srv-title-${esc(srv.Id)}" style="font-family:var(--ts-serif);font-size:19px;font-weight:500;">${esc(srv.Name || "TorrServer")}</strong>
                <span id="srv-status-${esc(srv.Id)}" class="ts-badge ts-badge-wait">${esc(t("not_checked"))}</span>
            </div>
            <div class="ts-form-grid">
                <div class="ts-field"><label>${esc(t("srv_name"))}</label><input class="ts-input" data-idx="${idx}" data-field="Name" value="${esc(srv.Name)}" /></div>
                <div class="ts-field"><label>${esc(t("srv_url"))}</label><input class="ts-input" data-idx="${idx}" data-field="Url" value="${esc(srv.Url)}" /></div>
                <div class="ts-field"><label>${esc(t("srv_user"))}</label><input class="ts-input" data-idx="${idx}" data-field="Username" value="${esc(srv.Username)}" /></div>
                <div class="ts-field"><label>${esc(t("srv_pass"))}</label><input class="ts-input" type="password" data-idx="${idx}" data-field="Password" value="${esc(srv.Password)}" /></div>
                <div class="ts-field"><label>${esc(t("srv_movies"))}</label><input class="ts-input" data-idx="${idx}" data-field="MoviesPath" value="${esc(srv.MoviesPath)}" /></div>
                <div class="ts-field"><label>${esc(t("srv_tv"))}</label><input class="ts-input" data-idx="${idx}" data-field="TvShowsPath" value="${esc(srv.TvShowsPath)}" /></div>
            </div>
            <label style="display:flex; align-items:center; gap:9px; font-size:12.5px; margin:12px 0 14px; color:var(--ts-cream-soft); cursor:pointer;">
                <input type="checkbox" data-idx="${idx}" data-field="EmbedAuthInStrm" ${srv.EmbedAuthInStrm ? "checked" : ""} />
                ${esc(t("srv_embed_auth"))}
            </label>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="ts-btn ts-btn-check" data-idx="${idx}">${esc(t("btn_check_alive"))}</button>
                <button type="button" class="ts-btn ts-btn-danger ts-btn-del" data-idx="${idx}">${esc(t("btn_delete"))}</button>
            </div>
        `;
        list.appendChild(card);
    });

    list.querySelectorAll("input").forEach(el => {
        const syncField = (e) => {
            const s = state.config.Servers[Number(e.target.dataset.idx)];
            if (!s) return;
            s[e.target.dataset.field] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
            if (e.target.dataset.field === "Name") {
                const titleEl = list.querySelector("#srv-title-" + s.Id);
                if (titleEl) titleEl.textContent = s.Name || "TorrServer";
            }
        };
        el.addEventListener("input", syncField);
        el.addEventListener("change", syncField);
    });

    list.querySelectorAll(".ts-btn-check").forEach(btn => {
        btn.addEventListener("click", async () => {
            const srv = state.config.Servers[Number(btn.dataset.idx)];
            if (!srv) return;
            const badge = list.querySelector("#srv-status-" + srv.Id);
            badge.className = "ts-badge ts-badge-wait";
            badge.textContent = t("checking");
            try {
                const res = await apiFetch("CheckStatus", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(srv)
                });
                if (res && res.alive) {
                    badge.className = "ts-badge ts-badge-alive";
                    badge.textContent = "ALIVE (" + (res.version || "OK") + ")";
                } else {
                    badge.className = "ts-badge ts-badge-dead";
                    badge.textContent = "OFFLINE (" + ((res && res.error) || "err") + ")";
                }
            } catch (err) {
                badge.className = "ts-badge ts-badge-dead";
                badge.textContent = "OFFLINE (" + err.message + ")";
            }
        });
    });

    list.querySelectorAll(".ts-btn-del").forEach(btn => {
        btn.addEventListener("click", () => {
            state.config.Servers.splice(Number(btn.dataset.idx), 1);
            renderSettings();
        });
    });
}

async function uploadTorrentFile(file) {
    const srv = getActiveServer();
    if (!srv) return toast(t("toast_add_server_first"), true);
    const fd = new FormData();
    fd.append("file", file);
    try {
        await apiFetch("UploadTorrent/" + encodeURIComponent(srv.Id), { method: "POST", body: fd });
        toast(t("toast_uploaded", { name: srv.Name }));
        startLivePolling(90000);
        setTimeout(refreshTorrentsSilent, 500);
    } catch (e) {
        toast(e.message, true);
    }
}

function bindStaticEvents(page) {
    if (page.dataset.tsBound === "1") return;
    page.dataset.tsBound = "1";

    page.querySelectorAll(".ts-lang-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            state.lang = btn.dataset.lang === "ru" ? "ru" : "en";
            try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* ignore */ }
            applyI18n();
        });
    });

    page.querySelectorAll(".ts-tab").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            switchTab(btn.dataset.tab);
        });
    });

    page.querySelector("#tsActiveServer").addEventListener("change", (e) => {
        state.activeServerId = e.target.value;
        saveActiveServerId(state.activeServerId);
        state.torrents = [];
        checkActiveStatus();
        loadTorrents();
    });

    page.querySelector("#tsBtnRefresh").addEventListener("click", () => {
        checkActiveStatus();
        loadTorrents();
    });

    page.querySelector("#tsBtnToggleLive").addEventListener("click", () => {
        if (state.liveTimer) {
            stopLivePolling();
        } else {
            startLivePolling(0);
            refreshTorrentsSilent();
        }
    });

    page.querySelector("#tsBtnStopLive").addEventListener("click", stopLivePolling);

    page.querySelector("#tsBtnAddMagnet").addEventListener("click", async () => {
        const srv = getActiveServer();
        if (!srv) return toast(t("toast_add_server_first"), true);
        const link = page.querySelector("#tsMagnetInput").value.trim();
        const title = page.querySelector("#tsMagnetTitle").value.trim();
        if (!link) return toast(t("toast_paste_magnet"), true);
        try {
            await apiFetch("AddMagnet/" + encodeURIComponent(srv.Id), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ link, title })
            });
            page.querySelector("#tsMagnetInput").value = "";
            page.querySelector("#tsMagnetTitle").value = "";
            toast(t("toast_magnet_added"));
            startLivePolling(90000);
            setTimeout(refreshTorrentsSilent, 500);
        } catch (e) {
            toast(e.message, true);
        }
    });

    const fileInput = page.querySelector("#tsTorrentFileInput");
    page.querySelector("#tsBtnPickFile").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
        if (fileInput.files[0]) uploadTorrentFile(fileInput.files[0]);
        fileInput.value = "";
    });

    const dz = page.querySelector("#tsDropzone");
    dz.addEventListener("click", () => fileInput.click());
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", e => {
        e.preventDefault();
        dz.classList.remove("dragover");
        const f = e.dataTransfer.files[0];
        if (f) uploadTorrentFile(f);
    });

    page.querySelector("#tsTorrentSearch").addEventListener("input", renderTorrents);
    page.querySelector("#tsLibSearch").addEventListener("input", renderLocalLibrary);
    page.querySelector("#tsLibKindFilter").addEventListener("change", renderLocalLibrary);
    page.querySelector("#tsBtnRescanLib").addEventListener("click", loadLocalLibrary);

    // Letterboxd controls
    page.querySelectorAll("#tsLbPresets .ts-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            page.querySelector("#tsLbUsername").value = chip.dataset.lbUser;
            loadLetterboxd(false);
        });
    });
    page.querySelector("#tsBtnLbLoad").addEventListener("click", () => loadLetterboxd(false));
    page.querySelector("#tsBtnLbRefresh").addEventListener("click", () => loadLetterboxd(true));
    page.querySelector("#tsLbSearch").addEventListener("input", renderLetterboxd);
    page.querySelector("#tsLbUsername").addEventListener("keydown", (e) => {
        if (e.key === "Enter") loadLetterboxd(false);
    });

    page.querySelector("#tsBtnAddServer").addEventListener("click", () => {
        state.config.Servers.push({
            Id: makeId(),
            Name: "TorrServer #" + (state.config.Servers.length + 1),
            Url: "http://torrserver:8090",
            Username: "",
            Password: "",
            Enabled: true,
            MoviesPath: page.querySelector("#tsDefMovies").value.trim() || "/mediaroot/media/movies",
            TvShowsPath: page.querySelector("#tsDefTv").value.trim() || "/mediaroot/media/shows",
            EmbedAuthInStrm: true
        });
        renderSettings();
    });

    page.querySelector("#tsBtnSaveConfig").addEventListener("click", async () => {
        state.config.AutoScanLibrary = page.querySelector("#tsAutoScan").checked;
        state.config.DefaultMoviesPath = page.querySelector("#tsDefMovies").value.trim() || "/mediaroot/media/movies";
        state.config.DefaultTvShowsPath = page.querySelector("#tsDefTv").value.trim() || "/mediaroot/media/shows";
        state.config.MakeGroupWritable = page.querySelector("#tsGroupWritable")?.checked !== false;
        state.config.FileOwnerUid = (page.querySelector("#tsOwnerUid")?.value || "").trim();
        state.config.FileOwnerGid = (page.querySelector("#tsOwnerGid")?.value || "").trim();
        try {
            await savePluginConfig(state.config);
            setBanner("");
            renderServerSelector();
            checkActiveStatus();
            loadTorrents();
            toast(t("toast_saved_cfg"));
        } catch (e) {
            const msg = (e && e.message) || String(e);
            setBanner(msg);
            toast(msg, true);
        }
    });

    const onPageHide = () => {
        pauseLivePolling();
        disconnectLocalObserver();
        clearBlobUrls();
    };
    const onPageShow = () => {
        loadConfig(false);
        resumeLivePollingIfNeeded();
        if (state.activeTab === "library" && state.localItems.length > 0) {
            renderLocalLibrary();
        }
    };
    page.addEventListener("viewbeforehide", onPageHide);
    page.addEventListener("viewhide", onPageHide);
    page.addEventListener("viewshow", onPageShow);
    page.addEventListener("pageshow", onPageShow);
}

async function loadConfig(force) {
    if (state.loadingConfig) return;
    if (!force && Date.now() - state.lastLoadAt < 500) return;

    state.loadingConfig = true;
    state.lastLoadAt = Date.now();
    try {
        const cfg = await fetchPluginConfig();
        state.config = normalizeConfig(cfg);
        state.configLoaded = true;
        state.lbUser = state.config.LetterboxdUsername || "popular";
        if (state.lbUser.toLowerCase() === "official") state.lbUser = "popular";
        const lbInput = getPage()?.querySelector("#tsLbUsername");
        if (lbInput) lbInput.value = state.lbUser;
        setBanner("");
    } catch (e) {
        setBanner((e && e.message) || String(e));
    } finally {
        renderServerSelector();
        renderSettings();
        state.loadingConfig = false;
    }

    await checkActiveStatus();
    await loadTorrents();
}

function mountPage(targetPage) {
    const page = targetPage || getPage();
    if (!page) return false;
    const first = page.dataset.tsBound !== "1";
    try {
        bindStaticEvents(page);
        applyI18n();
        const badge = page.querySelector("#tsJsState");
        if (badge) {
            badge.className = "ts-badge ts-badge-alive";
            badge.textContent = "JS: OK";
        }
        loadConfig(first);
    } catch (err) {
        setBanner("JS init error: " + ((err && err.message) || err));
    }
    return true;
}

window.__tsMount = mountPage;

if (!window.__tsVisibilityInstalled) {
    window.__tsVisibilityInstalled = true;
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            resumeLivePollingIfNeeded();
        } else {
            pauseLivePolling();
        }
    });
}

if (!window.__tsObserverInstalled) {
    window.__tsObserverInstalled = true;
    const obs = new MutationObserver(() => {
        const p = getPage();
        if (p && p.dataset.tsBound !== "1") {
            mountPage(p);
        }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
}

mountPage();
