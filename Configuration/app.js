const PLUGIN_ID = "a7b4c2d1-9e8f-4a3b-8c1d-2e3f4a5b6c7d";

const state = {
    config: {
        Servers: [],
        AutoScanLibrary: true,
        DefaultMoviesPath: "/media/movie",
        DefaultTvShowsPath: "/media/tvshow"
    },
    activeServerId: null,
    torrents: [],
    localItems: [],
    blobUrls: [],
    loadingConfig: false,
    lastLoadAt: 0
};

let toastTimer = null;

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

function getApiClient() {
    return window.ApiClient || null;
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
    el.style.borderColor = isError ? "#ef4444" : "#00a4dc";
    el.classList.remove("ts-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("ts-hidden"), 3500);
}

function fmtSize(bytes) {
    if (!bytes) return "";
    const units = ["Б", "КБ", "МБ", "ГБ", "ТБ"];
    let i = 0;
    let v = bytes;
    while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
    }
    return v.toFixed(1) + " " + units[i];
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
        Url: src.Url ?? src.url ?? "http://127.0.0.1:8090",
        Username: src.Username ?? src.username ?? "",
        Password: src.Password ?? src.password ?? "",
        Enabled: src.Enabled ?? src.enabled ?? true,
        MoviesPath: src.MoviesPath ?? src.moviesPath ?? "/media/movie",
        TvShowsPath: src.TvShowsPath ?? src.tvShowsPath ?? "/media/tvshow",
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
        DefaultMoviesPath: src.DefaultMoviesPath ?? src.defaultMoviesPath ?? "/media/movie",
        DefaultTvShowsPath: src.DefaultTvShowsPath ?? src.defaultTvShowsPath ?? "/media/tvshow"
    };
}

async function fetchPluginConfig() {
    const client = getApiClient();
    if (!client) throw new Error("ApiClient недоступен — обновите страницу через Ctrl+Shift+R.");
    if (typeof client.getPluginConfiguration === "function") {
        return await client.getPluginConfiguration(PLUGIN_ID);
    }
    const token = typeof client.accessToken === "function" ? client.accessToken() : "";
    const resp = await fetch(client.getUrl(`Plugins/${PLUGIN_ID}/Configuration`), {
        headers: token ? { "Authorization": `MediaBrowser Token="${token}"` } : {}
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} при чтении конфигурации`);
    return await resp.json();
}

async function savePluginConfig(cfg) {
    const client = getApiClient();
    if (!client) throw new Error("ApiClient недоступен.");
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
    if (!resp.ok) throw new Error(`HTTP ${resp.status} при сохранении конфигурации`);
}

async function apiFetch(path, options) {
    const client = getApiClient();
    if (!client) {
        throw new Error("ApiClient недоступен — обновите страницу через Ctrl+Shift+R.");
    }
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

async function loadLocalImageInto(imgEl, rootPath, folderName, fileName) {
    try {
        const client = getApiClient();
        if (!client) return;
        const token = typeof client.accessToken === "function" ? client.accessToken() : "";
        const qs = new URLSearchParams({ rootPath, folderName, fileName }).toString();
        const resp = await fetch(client.getUrl("TorrServerSync/LocalImage?" + qs), {
            headers: token ? { "Authorization": `MediaBrowser Token="${token}"` } : {}
        });
        if (!resp.ok) return;
        const blob = await resp.blob();
        const objUrl = URL.createObjectURL(blob);
        state.blobUrls.push(objUrl);
        imgEl.src = objUrl;
        imgEl.style.display = "block";
        const ph = imgEl.nextElementSibling;
        if (ph) ph.style.display = "none";
    } catch { /* ignore missing poster */ }
}

function clearBlobUrls() {
    state.blobUrls.forEach(u => URL.revokeObjectURL(u));
    state.blobUrls = [];
}

function getActiveServer() {
    return state.config.Servers.find(s => s.Id === state.activeServerId) || state.config.Servers[0] || null;
}

function switchTab(tabName) {
    const page = getPage();
    if (!page) return;
    page.querySelectorAll(".ts-tab").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === tabName);
    });
    page.querySelector("#tsTabTorrents").classList.toggle("ts-hidden", tabName !== "torrents");
    page.querySelector("#tsTabLibrary").classList.toggle("ts-hidden", tabName !== "library");
    page.querySelector("#tsTabSettings").classList.toggle("ts-hidden", tabName !== "settings");
    if (tabName === "library") loadLocalLibrary();
    if (tabName === "settings") renderSettings();
}

function renderServerSelector() {
    const page = getPage();
    if (!page) return;
    const sel = page.querySelector("#tsActiveServer");
    sel.innerHTML = "";
    if (state.config.Servers.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = "Нет серверов (добавьте в настройках)";
        opt.value = "";
        sel.appendChild(opt);
        state.activeServerId = null;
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
        badge.textContent = "NO SERVER";
        return;
    }
    badge.className = "ts-badge ts-badge-wait";
    badge.textContent = "Проверка…";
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

async function loadTorrents() {
    const page = getPage();
    if (!page) return;
    const srv = getActiveServer();
    const grid = page.querySelector("#tsTorrentsGrid");
    if (!srv) {
        grid.innerHTML = `<div class="ts-empty">Перейдите в «Настройки серверов», добавьте свой TorrServer и нажмите «Сохранить настройки».</div>`;
        page.querySelector("#tsTorrentsCount").textContent = "";
        return;
    }
    grid.innerHTML = `<div class="ts-empty">Загрузка списка раздач с ${esc(srv.Name)}…</div>`;
    try {
        const res = await apiFetch("Torrents/" + encodeURIComponent(srv.Id));
        state.torrents = (res && res.torrents) || [];
        renderTorrents();
    } catch (e) {
        grid.innerHTML = `<div class="ts-empty">Не удалось загрузить торренты: ${esc(e.message)}</div>`;
        page.querySelector("#tsTorrentsCount").textContent = "";
    }
}

function renderTorrents() {
    const page = getPage();
    if (!page) return;
    const q = page.querySelector("#tsTorrentSearch").value.trim().toLowerCase();
    const grid = page.querySelector("#tsTorrentsGrid");
    const filtered = state.torrents.filter(t =>
        !q || (t.title || "").toLowerCase().includes(q) || (t.hash || "").toLowerCase().includes(q));
    page.querySelector("#tsTorrentsCount").textContent = `Показано: ${filtered.length} из ${state.torrents.length}`;

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ts-empty">Торренты не найдены. Добавьте magnet-ссылку или .torrent файл выше.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(t => {
        const files = Array.isArray(t.files) ? t.files : [];
        return `
        <div class="ts-card" data-hash="${esc(t.hash)}">
            <div class="ts-poster-wrap">
                ${t.poster ? `<img src="${esc(t.poster)}" alt="" loading="lazy" />` : `<div class="ts-poster-placeholder">Нажмите для экспорта в .strm</div>`}
                ${t.isExported ? `<span class="ts-badge ts-badge-exported ts-poster-badge">В медиатеке</span>` : ""}
                <span class="ts-badge ts-badge-wait ts-poster-kind">${files.length >= 4 ? "Сериал" : "Фильм"} • ${files.length}</span>
            </div>
            <div class="ts-card-body">
                <div class="ts-card-title">${esc(t.title)}</div>
                <div class="ts-card-meta">
                    <span>${esc((t.hash || "").slice(0, 10))}…</span>
                    <span>${fmtSize(t.size)}</span>
                </div>
            </div>
        </div>`;
    }).join("");

    grid.querySelectorAll(".ts-poster-wrap img").forEach(img => {
        img.addEventListener("error", () => { img.style.display = "none"; });
    });

    grid.querySelectorAll(".ts-card").forEach(card => {
        card.addEventListener("click", () => {
            const t = state.torrents.find(x => x.hash === card.dataset.hash);
            if (t) openExportModal(t);
        });
    });
}

async function loadLocalLibrary() {
    const page = getPage();
    if (!page) return;
    clearBlobUrls();
    const grid = page.querySelector("#tsLibGrid");
    grid.innerHTML = `<div class="ts-empty">Сканирование папок на диске…</div>`;
    try {
        const res = await apiFetch("LocalLibrary");
        state.localItems = (res && res.items) || [];
        renderLocalLibrary();
    } catch (e) {
        grid.innerHTML = `<div class="ts-empty">Ошибка сканирования: ${esc(e.message)}</div>`;
    }
}

function renderLocalLibrary() {
    const page = getPage();
    if (!page) return;
    clearBlobUrls();
    const q = page.querySelector("#tsLibSearch").value.trim().toLowerCase();
    const kind = page.querySelector("#tsLibKindFilter").value;
    const grid = page.querySelector("#tsLibGrid");
    const filtered = state.localItems.filter(it => {
        if (kind !== "all" && it.kind !== kind) return false;
        if (!q) return true;
        return (it.folderName || "").toLowerCase().includes(q) ||
               ((it.metadata && it.metadata.title) || "").toLowerCase().includes(q);
    });
    page.querySelector("#tsLibCount").textContent = `Найдено: ${filtered.length}`;
    if (filtered.length === 0) {
        grid.innerHTML = `<div class="ts-empty">В указанных папках пока не найдено .strm файлов.</div>`;
        return;
    }

    grid.innerHTML = filtered.map((it, idx) => `
        <div class="ts-card" data-idx="${idx}">
            <div class="ts-poster-wrap">
                <img class="ts-local-img" style="display:none;" alt="" />
                <div class="ts-poster-placeholder">${esc((it.metadata && it.metadata.title) || it.folderName)}</div>
                <span class="ts-badge ts-badge-wait ts-poster-kind">${it.kind === "movie" ? "Фильм" : "Сериал"} • ${it.strmCount} strm</span>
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

    filtered.forEach((it, idx) => {
        const card = grid.querySelector(`.ts-card[data-idx="${idx}"]`);
        if (it.posterFile) {
            loadLocalImageInto(card.querySelector(".ts-local-img"), it.rootPath, it.folderName, it.posterFile);
        } else if (it.fanartFile) {
            loadLocalImageInto(card.querySelector(".ts-local-img"), it.rootPath, it.folderName, it.fanartFile);
        }
        card.addEventListener("click", () => openEditLocalModal(it));
    });
}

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

function openExportModal(torrent) {
    const page = getPage();
    const srv = getActiveServer();
    if (!page || !srv) return;

    let posterDataUrl = null;
    let fanartDataUrl = null;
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
                    <h3>Экспорт в STRM: ${esc(torrent.title)}</h3>
                    <button type="button" class="ts-btn" id="tsModalClose">Закрыть</button>
                </div>
                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field">
                        <label>Имя папки (и имя .strm для одиночного фильма)</label>
                        <input type="text" id="tsExpFolder" class="ts-input" value="${esc(torrent.title)}" />
                    </div>
                    <div class="ts-field">
                        <label>Тип контента (авто: 1–3 видео = фильм, 4+ = сериал)</label>
                        <select id="tsExpKind" class="ts-select">
                            <option value="auto" selected>Авто (по strm.fish)</option>
                            <option value="movie">Фильм → ${esc(srv.MoviesPath || state.config.DefaultMoviesPath)}</option>
                            <option value="tv">Сериал → ${esc(srv.TvShowsPath || state.config.DefaultTvShowsPath)}</option>
                        </select>
                    </div>
                </div>
                <div style="display:flex; gap:16px; flex-wrap:wrap; margin-bottom:12px; font-size:13px;">
                    <label><input type="checkbox" id="tsExpUnderscore" checked /> Заменять пробелы на _</label>
                    <label><input type="checkbox" id="tsExpOverwrite" checked /> Перезаписывать существующие .strm</label>
                    <label><input type="checkbox" id="tsExpSaveNfo" checked /> Создать movie.nfo / tvshow.nfo</label>
                </div>

                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>Название для NFO</label><input type="text" id="tsExpMetaTitle" class="ts-input" value="${esc(torrent.title)}" /></div>
                    <div class="ts-field"><label>Оригинальное название</label><input type="text" id="tsExpMetaOrig" class="ts-input" /></div>
                    <div class="ts-field"><label>Год</label><input type="text" id="tsExpMetaYear" class="ts-input" placeholder="2007" /></div>
                    <div class="ts-field"><label>Жанры (через запятую)</label><input type="text" id="tsExpMetaGenres" class="ts-input" placeholder="Боевик, Фантастика" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>Описание</label>
                    <textarea id="tsExpMetaPlot" class="ts-textarea" rows="2"></textarea>
                </div>
                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>Загрузить poster.jpg</label><input type="file" id="tsExpPoster" accept="image/*" class="ts-input" /></div>
                    <div class="ts-field"><label>Загрузить fanart.jpg</label><input type="file" id="tsExpFanart" accept="image/*" class="ts-input" /></div>
                </div>

                <div class="ts-field" style="margin-bottom:10px;">
                    <label>Файлы из торрента (${files.length})</label>
                    <div class="ts-filelist">${filesHtml || "Нет видеофайлов"}</div>
                </div>
                <div class="ts-field" style="margin-bottom:14px;">
                    <label>Предпросмотр структуры на диске (по логике strm.fish)</label>
                    <div id="tsExpPreview" class="ts-tree">Расчёт…</div>
                </div>
                <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="tsBtnDelTorrent" class="ts-btn ts-btn-danger">Удалить торрент из TorrServer</button>
                    <div style="display:flex; gap:10px;">
                        <button type="button" id="tsBtnRefreshPreview" class="ts-btn">Обновить дерево</button>
                        <button type="button" id="tsBtnDoExport" class="ts-btn ts-btn-primary">Экспортировать .strm на диск</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    host.querySelector("#tsModalBackdrop").addEventListener("click", (e) => {
        if (e.target.id === "tsModalBackdrop") closeModal();
    });

    function buildReq() {
        const checkedIds = new Set(Array.from(host.querySelectorAll(".ts-exp-file:checked")).map(c => Number(c.value)));
        const selected = files.filter(f => checkedIds.has(f.id));
        return {
            serverId: srv.Id,
            torrentTitle: torrent.title,
            hash: torrent.hash,
            kind: host.querySelector("#tsExpKind").value,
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

    async function updatePreview() {
        const treeEl = host.querySelector("#tsExpPreview");
        const req = buildReq();
        if (req.files.length === 0) {
            treeEl.textContent = "Выберите хотя бы один файл.";
            return;
        }
        try {
            const plan = await apiFetch("PreviewExport", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(req)
            });
            const lines = [
                `Тип: ${plan.kind === "movie" ? "ФИЛЬМ" : "СЕРИАЛ"}`,
                `Папка: ${plan.baseDir}`,
                ""
            ];
            (plan.entries || []).forEach(e => lines.push(`  • ${e.relativePath}`));
            if (req.saveNfo) lines.push(`  • ${plan.kind === "movie" ? "movie.nfo" : "tvshow.nfo"}`);
            treeEl.textContent = lines.join("\n");
        } catch (err) {
            treeEl.textContent = "Ошибка предпросмотра: " + err.message;
        }
    }

    host.querySelector("#tsModalClose").addEventListener("click", closeModal);
    host.querySelector("#tsBtnRefreshPreview").addEventListener("click", updatePreview);
    ["#tsExpFolder", "#tsExpKind", "#tsExpUnderscore", "#tsExpSaveNfo"].forEach(sel => {
        host.querySelector(sel).addEventListener("change", updatePreview);
    });
    host.querySelectorAll(".ts-exp-file").forEach(el => el.addEventListener("change", updatePreview));

    host.querySelector("#tsExpPoster").addEventListener("change", async (e) => {
        if (e.target.files[0]) posterDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });
    host.querySelector("#tsExpFanart").addEventListener("change", async (e) => {
        if (e.target.files[0]) fanartDataUrl = await readFileAsDataUrl(e.target.files[0]);
    });

    host.querySelector("#tsBtnDoExport").addEventListener("click", async () => {
        const req = buildReq();
        if (req.files.length === 0) return toast("Выберите файлы для экспорта", true);
        try {
            const res = await apiFetch("Export", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(req)
            });
            toast(`Готово! Записано ${res.filesCreated} .strm в ${res.targetDir}`);
            closeModal();
            loadTorrents();
        } catch (err) {
            toast("Ошибка экспорта: " + err.message, true);
        }
    });

    host.querySelector("#tsBtnDelTorrent").addEventListener("click", async () => {
        if (!window.confirm(`Удалить «${torrent.title}» из TorrServer?`)) return;
        try {
            await apiFetch("DeleteTorrent/" + encodeURIComponent(srv.Id), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ hash: torrent.hash })
            });
            toast("Торрент удалён из TorrServer");
            closeModal();
            loadTorrents();
        } catch (err) {
            toast("Ошибка удаления: " + err.message, true);
        }
    });

    updatePreview();
}

function openEditLocalModal(item) {
    const page = getPage();
    if (!page) return;
    let posterDataUrl = null;
    let fanartDataUrl = null;
    const host = page.querySelector("#tsModalHost");
    host.classList.remove("ts-hidden");

    const meta = item.metadata || {};
    const strmEditors = (item.strmFiles || []).map(f => `
        <div class="ts-field" style="margin-bottom:8px;">
            <label>${esc(f.relPath)}</label>
            <input type="text" class="ts-input ts-edit-strm" data-rel="${esc(f.relPath)}" value="${esc(f.content)}" />
        </div>
    `).join("");

    host.innerHTML = `
        <div class="ts-modal-backdrop" id="tsModalBackdrop">
            <div class="ts-modal">
                <div class="ts-modal-head">
                    <h3>Редактирование: ${esc(item.folderName)}</h3>
                    <button type="button" class="ts-btn" id="tsEditClose">Закрыть</button>
                </div>
                <div style="font-size:12px; color:var(--ts-muted); margin-bottom:12px;">Путь: ${esc(item.fullPath)}</div>
                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>Название</label><input type="text" id="tsEdTitle" class="ts-input" value="${esc(meta.title)}" /></div>
                    <div class="ts-field"><label>Оригинальное название</label><input type="text" id="tsEdOrig" class="ts-input" value="${esc(meta.originalTitle)}" /></div>
                    <div class="ts-field"><label>Год</label><input type="text" id="tsEdYear" class="ts-input" value="${esc(meta.year)}" /></div>
                    <div class="ts-field"><label>Рейтинг</label><input type="text" id="tsEdRating" class="ts-input" value="${esc(meta.rating)}" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>Жанры (через запятую)</label>
                    <input type="text" id="tsEdGenres" class="ts-input" value="${esc(meta.genres)}" />
                </div>
                <div class="ts-field" style="margin-bottom:12px;">
                    <label>Описание</label>
                    <textarea id="tsEdPlot" class="ts-textarea" rows="3">${esc(meta.plot)}</textarea>
                </div>
                <div class="ts-form-grid" style="margin-bottom:12px;">
                    <div class="ts-field"><label>Заменить poster (${esc(item.posterFile || "нет")})</label><input type="file" id="tsEdPoster" accept="image/*" class="ts-input" /></div>
                    <div class="ts-field"><label>Заменить fanart (${esc(item.fanartFile || "нет")})</label><input type="file" id="tsEdFanart" accept="image/*" class="ts-input" /></div>
                </div>
                <div class="ts-field" style="margin-bottom:14px;">
                    <label>STRM файлы (${(item.strmFiles || []).length})</label>
                    <div class="ts-filelist" style="max-height:240px;">${strmEditors}</div>
                </div>
                <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <button type="button" id="tsBtnDelLocal" class="ts-btn ts-btn-danger">Удалить папку с диска</button>
                    <button type="button" id="tsBtnSaveLocal" class="ts-btn ts-btn-primary">Сохранить изменения</button>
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

    host.querySelector("#tsBtnSaveLocal").addEventListener("click", async () => {
        const strmFiles = Array.from(host.querySelectorAll(".ts-edit-strm")).map(inp => ({
            relPath: inp.dataset.rel,
            content: inp.value.trim()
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
            toast("Метаданные и .strm сохранены на диск");
            closeModal();
            loadLocalLibrary();
        } catch (err) {
            toast("Ошибка сохранения: " + err.message, true);
        }
    });

    host.querySelector("#tsBtnDelLocal").addEventListener("click", async () => {
        if (!window.confirm(`Полностью удалить папку ${item.fullPath}?`)) return;
        try {
            await apiFetch("DeleteLocalItem", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rootPath: item.rootPath, folderName: item.folderName })
            });
            toast("Папка удалена");
            closeModal();
            loadLocalLibrary();
        } catch (err) {
            toast("Ошибка удаления: " + err.message, true);
        }
    });
}

function renderSettings() {
    const page = getPage();
    if (!page) return;
    page.querySelector("#tsAutoScan").checked = !!state.config.AutoScanLibrary;
    page.querySelector("#tsDefMovies").value = state.config.DefaultMoviesPath || "/media/movie";
    page.querySelector("#tsDefTv").value = state.config.DefaultTvShowsPath || "/media/tvshow";

    const list = page.querySelector("#tsServersList");
    list.innerHTML = "";
    if (state.config.Servers.length === 0) {
        list.innerHTML = `<div class="ts-empty">Серверы пока не добавлены. Нажмите «+ Добавить TorrServer».</div>`;
        return;
    }

    state.config.Servers.forEach((srv, idx) => {
        const card = document.createElement("div");
        card.className = "ts-panel";
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <strong id="srv-title-${esc(srv.Id)}">${esc(srv.Name || "TorrServer")}</strong>
                <span id="srv-status-${esc(srv.Id)}" class="ts-badge ts-badge-wait">Не проверен</span>
            </div>
            <div class="ts-form-grid">
                <div class="ts-field"><label>Название</label><input class="ts-input" data-idx="${idx}" data-field="Name" value="${esc(srv.Name)}" /></div>
                <div class="ts-field"><label>URL (например http://vds-ip:8090)</label><input class="ts-input" data-idx="${idx}" data-field="Url" value="${esc(srv.Url)}" /></div>
                <div class="ts-field"><label>Логин TorrServer (если --httpauth)</label><input class="ts-input" data-idx="${idx}" data-field="Username" value="${esc(srv.Username)}" /></div>
                <div class="ts-field"><label>Пароль TorrServer</label><input class="ts-input" type="password" data-idx="${idx}" data-field="Password" value="${esc(srv.Password)}" /></div>
                <div class="ts-field"><label>Папка фильмов (.strm)</label><input class="ts-input" data-idx="${idx}" data-field="MoviesPath" value="${esc(srv.MoviesPath)}" /></div>
                <div class="ts-field"><label>Папка сериалов (.strm)</label><input class="ts-input" data-idx="${idx}" data-field="TvShowsPath" value="${esc(srv.TvShowsPath)}" /></div>
            </div>
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; margin:10px 0;">
                <input type="checkbox" data-idx="${idx}" data-field="EmbedAuthInStrm" ${srv.EmbedAuthInStrm ? "checked" : ""} />
                Вшивать логин:пароль в URL внутри .strm (нужно для воспроизведения с VDS в Jellyfin)
            </label>
            <div style="display:flex; gap:8px;">
                <button type="button" class="ts-btn ts-btn-check" data-idx="${idx}">Проверить alive</button>
                <button type="button" class="ts-btn ts-btn-danger ts-btn-del" data-idx="${idx}">Удалить</button>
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
            badge.textContent = "Проверка…";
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
    if (!srv) return toast("Сначала добавьте TorrServer в настройках", true);
    const fd = new FormData();
    fd.append("file", file);
    try {
        await apiFetch("UploadTorrent/" + encodeURIComponent(srv.Id), { method: "POST", body: fd });
        toast("Торрент загружен в " + srv.Name);
        loadTorrents();
    } catch (e) {
        toast("Ошибка загрузки .torrent: " + e.message, true);
    }
}

function bindStaticEvents(page) {
    if (page.dataset.tsBound === "1") return;
    page.dataset.tsBound = "1";

    page.querySelectorAll(".ts-tab").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            switchTab(btn.dataset.tab);
        });
    });

    page.querySelector("#tsActiveServer").addEventListener("change", (e) => {
        state.activeServerId = e.target.value;
        checkActiveStatus();
        loadTorrents();
    });

    page.querySelector("#tsBtnRefresh").addEventListener("click", () => {
        checkActiveStatus();
        loadTorrents();
    });

    page.querySelector("#tsBtnAddMagnet").addEventListener("click", async () => {
        const srv = getActiveServer();
        if (!srv) return toast("Сначала добавьте TorrServer в настройках", true);
        const link = page.querySelector("#tsMagnetInput").value.trim();
        const title = page.querySelector("#tsMagnetTitle").value.trim();
        if (!link) return toast("Вставьте magnet-ссылку", true);
        try {
            await apiFetch("AddMagnet/" + encodeURIComponent(srv.Id), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ link, title })
            });
            page.querySelector("#tsMagnetInput").value = "";
            page.querySelector("#tsMagnetTitle").value = "";
            toast("Magnet добавлен");
            setTimeout(loadTorrents, 800);
        } catch (e) {
            toast("Ошибка добавления: " + e.message, true);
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

    page.querySelector("#tsBtnAddServer").addEventListener("click", () => {
        state.config.Servers.push({
            Id: makeId(),
            Name: "TorrServer #" + (state.config.Servers.length + 1),
            Url: "http://127.0.0.1:8090",
            Username: "",
            Password: "",
            Enabled: true,
            MoviesPath: page.querySelector("#tsDefMovies").value.trim() || "/media/movie",
            TvShowsPath: page.querySelector("#tsDefTv").value.trim() || "/media/tvshow",
            EmbedAuthInStrm: true
        });
        renderSettings();
    });

    page.querySelector("#tsBtnSaveConfig").addEventListener("click", async () => {
        state.config.AutoScanLibrary = page.querySelector("#tsAutoScan").checked;
        state.config.DefaultMoviesPath = page.querySelector("#tsDefMovies").value.trim() || "/media/movie";
        state.config.DefaultTvShowsPath = page.querySelector("#tsDefTv").value.trim() || "/media/tvshow";
        try {
            await savePluginConfig(state.config);
            setBanner("");
            renderServerSelector();
            checkActiveStatus();
            loadTorrents();
            toast("Настройки сохранены");
        } catch (e) {
            const msg = "Ошибка сохранения: " + (e && e.message ? e.message : e);
            setBanner(msg);
            toast(msg, true);
        }
    });

    page.addEventListener("viewshow", () => loadConfig(false));
    page.addEventListener("pageshow", () => loadConfig(false));
}

async function loadConfig(force) {
    if (state.loadingConfig) return;
    if (!force && Date.now() - state.lastLoadAt < 500) return;

    state.loadingConfig = true;
    state.lastLoadAt = Date.now();
    try {
        const cfg = await fetchPluginConfig();
        state.config = normalizeConfig(cfg);
        setBanner("");
    } catch (e) {
        setBanner("Не удалось загрузить конфигурацию плагина: " + (e && e.message ? e.message : e));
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
        const badge = page.querySelector("#tsJsState");
        if (badge) {
            badge.className = "ts-badge ts-badge-alive";
            badge.textContent = "JS: OK";
        }
        loadConfig(first);
    } catch (err) {
        setBanner("Ошибка инициализации JS: " + (err && err.message ? err.message : err));
    }
    return true;
}

window.__tsMount = mountPage;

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
