using System.Collections.Concurrent;
using System.Net.Http.Headers;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Xml.Linq;
using Jellyfin.Plugin.TorrServer.Configuration;
using Jellyfin.Plugin.TorrServer.Services;
using MediaBrowser.Controller.Drawing;
using MediaBrowser.Controller.Library;
using MediaBrowser.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.TorrServer.Api;

[ApiController]
[Authorize(Policy = "RequiresElevation")]
[Route("TorrServerSync")]
public class TorrServerController : ControllerBase
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILibraryManager _libraryManager;
    private readonly IImageProcessor _imageProcessor;
    private readonly ILogger<TorrServerController> _logger;

    private static readonly Regex LinkHashRx = new(@"[?&]link=([a-fA-F0-9]{32,64}|urn:btih:[^&\s]+)", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex SafeUsernameRx = new(@"^[a-zA-Z0-9_]{1,40}$", RegexOptions.Compiled);
    private static readonly Regex ImgSrcRx = new(@"<img[^>]+src=""([^""]+)""", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex HtmlTagRx = new(@"<[^>]+>", RegexOptions.Compiled);
    private static readonly ConcurrentDictionary<string, (DateTimeOffset ExpiresAt, object Payload)> LetterboxdCache = new(StringComparer.OrdinalIgnoreCase);
    private static readonly TimeSpan ExportedHashesCacheTtl = TimeSpan.FromSeconds(60);
    private static readonly object ExportedHashesLock = new();
    private static (string RootsKey, DateTimeOffset ExpiresAt, Dictionary<string, List<string>> Map)? _exportedHashesCache;
    private static readonly string[] PosterNames = { "poster.jpg", "poster.jpeg", "poster.png", "poster.webp", "folder.jpg", "folder.png" };
    private static readonly string[] FanartNames = { "fanart.jpg", "fanart.jpeg", "fanart.png", "fanart.webp", "backdrop.jpg", "backdrop.png" };
    private static readonly Dictionary<string, string> MimeToExt = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/jpg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    public TorrServerController(
        IHttpClientFactory httpClientFactory,
        ILibraryManager libraryManager,
        IImageProcessor imageProcessor,
        ILogger<TorrServerController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _libraryManager = libraryManager;
        _imageProcessor = imageProcessor;
        _logger = logger;
    }

    // ---------- Фронтенд-скрипт (ES-модуль) ----------

    [HttpGet("assets/app.js")]
    [AllowAnonymous]
    public ActionResult GetAppJs()
    {
        var asm = typeof(Plugin).Assembly;
        var resourceName = asm.GetManifestResourceNames()
            .FirstOrDefault(n => n.EndsWith("Configuration.app.js", StringComparison.OrdinalIgnoreCase));
        if (resourceName is null)
        {
            return NotFound("Embedded resource Configuration.app.js not found");
        }

        var stream = asm.GetManifestResourceStream(resourceName);
        if (stream is null)
        {
            return NotFound();
        }

        Response.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
        return File(stream, "application/javascript; charset=utf-8");
    }

    // ---------- Проверка доступности ----------

    [HttpPost("CheckStatus")]
    public async Task<ActionResult> CheckStatus([FromBody] TorrServerNode node)
    {
        if (string.IsNullOrWhiteSpace(node.Url))
        {
            return Ok(new { alive = false, error = "Не указан URL" });
        }

        try
        {
            using var client = CreateClient(node);
            var resp = await client.GetAsync($"{node.Url.TrimEnd('/')}/echo");
            if (resp.IsSuccessStatusCode)
            {
                var version = (await resp.Content.ReadAsStringAsync()).Trim();
                return Ok(new { alive = true, version });
            }

            return Ok(new { alive = false, error = $"HTTP {(int)resp.StatusCode}" });
        }
        catch (Exception ex)
        {
            return Ok(new { alive = false, error = ex.Message });
        }
    }

    // ---------- Работа с TorrServer ----------

    [HttpGet("Torrents/{serverId}")]
    public async Task<ActionResult> GetTorrents(string serverId)
    {
        var node = FindNode(serverId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });

        try
        {
            using var client = CreateClient(node);
            var content = new StringContent("{\"action\":\"list\"}", Encoding.UTF8, "application/json");
            using var resp = await client.PostAsync($"{node.Url.TrimEnd('/')}/torrents", content);
            resp.EnsureSuccessStatusCode();

            var exportedHashes = CollectExportedHashes(GetAllRoots());
            var list = new List<object>();

            await using var bodyStream = await resp.Content.ReadAsStreamAsync();
            if (resp.Content.Headers.ContentLength != 0)
            {
                JsonDocument? doc = null;
                try
                {
                    doc = await JsonDocument.ParseAsync(bodyStream);
                }
                catch (JsonException)
                {
                    doc = null;
                }

                using (doc)
                if (doc != null && doc.RootElement.ValueKind == JsonValueKind.Array)
                {
                    foreach (var t in doc.RootElement.EnumerateArray())
                    {
                        var hash = GetString(t, "hash").ToLowerInvariant();
                        var title = GetString(t, "title");
                        if (string.IsNullOrEmpty(title)) title = hash;
                        var poster = GetString(t, "poster");
                        var stat = GetString(t, "stat_string");
                        var size = t.TryGetProperty("torrent_size", out var sz) && sz.TryGetInt64(out var sVal) ? sVal : 0L;
                        var files = ExtractTorrentFiles(t);

                        list.Add(new
                        {
                            hash,
                            title,
                            poster,
                            stat,
                            size,
                            files = files.Select(f => new { id = f.Id, path = f.Path, length = f.Length }).ToList(),
                            isExported = exportedHashes.TryGetValue(hash, out var paths),
                            exportedPaths = paths ?? new List<string>()
                        });
                    }
                }
            }

            return Ok(new { torrents = list });
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    [HttpPost("AddMagnet/{serverId}")]
    public async Task<ActionResult> AddMagnet(string serverId, [FromBody] AddMagnetRequest req)
    {
        var node = FindNode(serverId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });
        if (string.IsNullOrWhiteSpace(req.Link)) return BadRequest(new { error = "Укажите magnet-ссылку" });

        try
        {
            using var client = CreateClient(node);
            var payload = JsonSerializer.Serialize(new
            {
                action = "add",
                link = req.Link.Trim(),
                title = req.Title?.Trim() ?? string.Empty,
                poster = req.Poster?.Trim() ?? string.Empty,
                save_to_db = true
            });

            var resp = await client.PostAsync(
                $"{node.Url.TrimEnd('/')}/torrents",
                new StringContent(payload, Encoding.UTF8, "application/json"));

            var body = await resp.Content.ReadAsStringAsync();
            if (!resp.IsSuccessStatusCode)
            {
                return StatusCode((int)resp.StatusCode, new { error = $"TorrServer вернул {(int)resp.StatusCode}: {body}" });
            }

            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    [HttpPost("UploadTorrent/{serverId}")]
    public async Task<ActionResult> UploadTorrent(string serverId, [FromForm] IFormFile file, [FromForm] string? title, [FromForm] string? poster)
    {
        var node = FindNode(serverId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });
        if (file == null || file.Length == 0) return BadRequest(new { error = "Файл .torrent пустой" });

        try
        {
            using var client = CreateClient(node);
            using var form = new MultipartFormDataContent();
            await using var stream = file.OpenReadStream();
            using var fileContent = new StreamContent(stream);
            fileContent.Headers.ContentType = new MediaTypeHeaderValue(
                string.IsNullOrWhiteSpace(file.ContentType) ? "application/x-bittorrent" : file.ContentType);

            form.Add(fileContent, "file", file.FileName);
            form.Add(new StringContent("true"), "save");
            if (!string.IsNullOrWhiteSpace(title)) form.Add(new StringContent(title.Trim()), "title");
            if (!string.IsNullOrWhiteSpace(poster)) form.Add(new StringContent(poster.Trim()), "poster");

            var resp = await client.PostAsync($"{node.Url.TrimEnd('/')}/torrent/upload", form);
            var body = await resp.Content.ReadAsStringAsync();
            if (!resp.IsSuccessStatusCode)
            {
                return StatusCode((int)resp.StatusCode, new { error = $"TorrServer вернул {(int)resp.StatusCode}: {body}" });
            }

            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    [HttpPost("DeleteTorrent/{serverId}")]
    public async Task<ActionResult> DeleteTorrent(string serverId, [FromBody] DeleteTorrentRequest req)
    {
        var node = FindNode(serverId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });
        if (string.IsNullOrWhiteSpace(req.Hash)) return BadRequest(new { error = "Не передан hash" });

        try
        {
            using var client = CreateClient(node);
            var payload = JsonSerializer.Serialize(new { action = "rem", hash = req.Hash.Trim() });
            var resp = await client.PostAsync(
                $"{node.Url.TrimEnd('/')}/torrents",
                new StringContent(payload, Encoding.UTF8, "application/json"));

            if (!resp.IsSuccessStatusCode)
            {
                var body = await resp.Content.ReadAsStringAsync();
                return StatusCode((int)resp.StatusCode, new { error = body });
            }

            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    // ---------- Предпросмотр и экспорт STRM (без .m3u) ----------

    [HttpPost("PreviewExport")]
    public ActionResult PreviewExport([FromBody] ExportRequest req)
    {
        var node = FindNode(req.ServerId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });

        var plan = BuildPlanFromRequest(node, req);
        return Ok(new
        {
            kind = plan.Kind,
            rootPath = plan.RootPath,
            folderName = plan.FolderName,
            baseDir = plan.BaseDir,
            entries = plan.Entries.Select(e => new
            {
                fileId = e.FileId,
                sourcePath = e.SourcePath,
                displayTitle = e.DisplayTitle,
                season = e.Season,
                episode = e.Episode,
                relativeDir = e.RelativeDir,
                fileName = e.FileName,
                relativePath = e.RelativePath,
                streamUrl = e.StreamUrl
            }).ToList()
        });
    }

    [HttpPost("Export")]
    public async Task<ActionResult> Export([FromBody] ExportRequest req)
    {
        var node = FindNode(req.ServerId);
        if (node == null) return NotFound(new { error = "Сервер не найден" });
        if (req.Files == null || req.Files.Count == 0) return BadRequest(new { error = "Не выбрано ни одного файла" });

        try
        {
            var plan = BuildPlanFromRequest(node, req);
            var rootFull = Path.GetFullPath(plan.RootPath);
            Directory.CreateDirectory(rootFull);

            var baseFull = EnsureInsideRoot(rootFull, plan.FolderName);
            Directory.CreateDirectory(baseFull);
            ApplyPermissions(baseFull, isDirectory: true);

            var customPathMap = (req.Files ?? new List<ExportFileDto>())
                .Where(f => !string.IsNullOrWhiteSpace(f.CustomRelativePath))
                .GroupBy(f => f.Id)
                .ToDictionary(g => g.Key, g => g.First().CustomRelativePath!.Trim());

            var written = 0;
            foreach (var entry in plan.Entries)
            {
                var relPath = entry.RelativePath;
                if (customPathMap.TryGetValue(entry.FileId, out var customRel))
                {
                    relPath = customRel.Replace('\\', '/').TrimStart('/');
                    if (!relPath.EndsWith(".strm", StringComparison.OrdinalIgnoreCase))
                    {
                        relPath += ".strm";
                    }
                }

                var filePath = EnsureInsideRoot(baseFull, relPath);
                var targetDir = Path.GetDirectoryName(filePath);
                if (!string.IsNullOrEmpty(targetDir))
                {
                    EnsureDirectoryWithPermissions(baseFull, targetDir);
                }

                if (!req.OverwriteExisting && System.IO.File.Exists(filePath))
                {
                    continue;
                }

                await System.IO.File.WriteAllTextAsync(filePath, entry.StreamUrl + Environment.NewLine, Encoding.UTF8);
                ApplyPermissions(filePath, isDirectory: false);
                written++;
            }

            if (req.Metadata != null && req.SaveNfo)
            {
                var nfoPath = await SaveNfoAsync(baseFull, plan.Kind, req.Metadata);
                ApplyPermissions(nfoPath, isDirectory: false);
            }

            if (!string.IsNullOrWhiteSpace(req.PosterDataUrl))
            {
                var imgPath = await SaveImageFromDataUrlAsync(baseFull, "poster", PosterNames, req.PosterDataUrl);
                if (imgPath != null) ApplyPermissions(imgPath, isDirectory: false);
            }

            if (!string.IsNullOrWhiteSpace(req.FanartDataUrl))
            {
                var imgPath = await SaveImageFromDataUrlAsync(baseFull, "fanart", FanartNames, req.FanartDataUrl);
                if (imgPath != null) ApplyPermissions(imgPath, isDirectory: false);
            }

            InvalidateExportedHashesCache();
            TriggerLibraryScanIfEnabled();

            return Ok(new
            {
                success = true,
                filesCreated = written,
                targetDir = baseFull,
                kind = plan.Kind
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Ошибка экспорта STRM");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // ---------- Локальная медиатека (сканирование существующих /media/movie и /media/tvshow) ----------

    [HttpGet("LocalLibrary")]
    public ActionResult GetLocalLibrary()
    {
        var roots = GetAllRoots();
        var items = new List<object>();

        foreach (var (rootPath, kind) in roots)
        {
            if (!Directory.Exists(rootPath)) continue;

            var rootFull = Path.GetFullPath(rootPath);
            string[] dirs;
            try
            {
                dirs = Directory.GetDirectories(rootFull);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Не удалось прочитать каталог {Path}", rootFull);
                continue;
            }

            foreach (var dir in dirs.OrderBy(d => d, StringComparer.OrdinalIgnoreCase))
            {
                string[] strmPaths;
                try
                {
                    strmPaths = Directory.GetFiles(dir, "*.strm", SearchOption.AllDirectories)
                        .OrderBy(p => p, StringComparer.OrdinalIgnoreCase)
                        .ToArray();
                }
                catch
                {
                    continue;
                }

                if (strmPaths.Length == 0) continue;

                var folderName = Path.GetFileName(dir);
                var hashes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                var strmFiles = new List<object>();

                foreach (var sp in strmPaths)
                {
                    var content = string.Empty;
                    try
                    {
                        content = System.IO.File.ReadAllText(sp).Trim();
                    }
                    catch
                    {
                        // ignore read error for individual file
                    }

                    foreach (Match m in LinkHashRx.Matches(content))
                    {
                        hashes.Add(m.Groups[1].Value.ToLowerInvariant());
                    }

                    var rel = Path.GetRelativePath(dir, sp).Replace('\\', '/');
                    strmFiles.Add(new { relPath = rel, content });
                }

                var nfoName = kind == "movie" ? "movie.nfo" : "tvshow.nfo";
                var nfoPath = Path.Combine(dir, nfoName);
                var meta = ReadNfo(nfoPath, folderName);

                var posterFile = FindExistingImage(dir, PosterNames);
                var fanartFile = FindExistingImage(dir, FanartNames);
                var posterVersion = GetFileVersionTicks(dir, posterFile);
                var fanartVersion = GetFileVersionTicks(dir, fanartFile);
                var (jellyfinItemId, jellyfinImageType, jellyfinImageTag) = ResolveJellyfinImage(
                    dir, kind, strmPaths, posterFile, fanartFile);

                items.Add(new
                {
                    rootPath = rootFull,
                    kind,
                    folderName,
                    fullPath = dir,
                    strmCount = strmFiles.Count,
                    strmFiles,
                    hashes = hashes.ToList(),
                    hasNfo = System.IO.File.Exists(nfoPath),
                    metadata = new
                    {
                        title = meta.Title,
                        originalTitle = meta.OriginalTitle,
                        year = meta.Year,
                        rating = meta.Rating,
                        genres = meta.Genres,
                        plot = meta.Plot
                    },
                    posterFile,
                    fanartFile,
                    posterVersion,
                    fanartVersion,
                    jellyfinItemId,
                    jellyfinImageType,
                    jellyfinImageTag
                });
            }
        }

        return Ok(new { items });
    }

    [HttpGet("LocalImage")]
    public ActionResult GetLocalImage(
        [FromQuery] string rootPath,
        [FromQuery] string folderName,
        [FromQuery] string fileName,
        [FromQuery] string? v = null)
    {
        if (!IsAllowedRoot(rootPath)) return Forbid();

        var full = EnsureInsideRoot(Path.Combine(Path.GetFullPath(rootPath), folderName), fileName);
        if (!System.IO.File.Exists(full)) return NotFound();

        var ext = Path.GetExtension(full).ToLowerInvariant();
        var mime = ext switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            _ => "image/jpeg"
        };

        Response.Headers["Cache-Control"] = string.IsNullOrWhiteSpace(v)
            ? "private, no-cache"
            : "private, max-age=86400";

        return PhysicalFile(full, mime);
    }

    [HttpPost("UpdateLocalItem")]
    public async Task<ActionResult> UpdateLocalItem([FromBody] UpdateLocalItemRequest req)
    {
        if (!IsAllowedRoot(req.RootPath)) return Forbid();
        if (string.IsNullOrWhiteSpace(req.FolderName)) return BadRequest(new { error = "Не указана папка" });

        try
        {
            var baseFull = EnsureInsideRoot(Path.GetFullPath(req.RootPath), req.FolderName);
            if (!Directory.Exists(baseFull)) return NotFound(new { error = "Папка не найдена" });

            if (req.Metadata != null)
            {
                var nfoPath = await SaveNfoAsync(baseFull, req.Kind == "tv" ? "tv" : "movie", req.Metadata);
                ApplyPermissions(nfoPath, isDirectory: false);
            }

            if (!string.IsNullOrWhiteSpace(req.PosterDataUrl))
            {
                var imgPath = await SaveImageFromDataUrlAsync(baseFull, "poster", PosterNames, req.PosterDataUrl);
                if (imgPath != null) ApplyPermissions(imgPath, isDirectory: false);
            }

            if (!string.IsNullOrWhiteSpace(req.FanartDataUrl))
            {
                var imgPath = await SaveImageFromDataUrlAsync(baseFull, "fanart", FanartNames, req.FanartDataUrl);
                if (imgPath != null) ApplyPermissions(imgPath, isDirectory: false);
            }

            if (req.StrmFiles != null)
            {
                var dirsToCheck = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (var sf in req.StrmFiles)
                {
                    if (string.IsNullOrWhiteSpace(sf.RelPath) || !sf.RelPath.EndsWith(".strm", StringComparison.OrdinalIgnoreCase))
                    {
                        continue;
                    }

                    var oldRel = sf.RelPath.Replace('\\', '/').TrimStart('/');
                    var oldTarget = EnsureInsideRoot(baseFull, oldRel);

                    var rawNew = string.IsNullOrWhiteSpace(sf.NewRelPath) ? oldRel : sf.NewRelPath.Trim();
                    rawNew = rawNew.Replace('\\', '/').TrimStart('/');
                    if (!rawNew.EndsWith(".strm", StringComparison.OrdinalIgnoreCase))
                    {
                        rawNew += ".strm";
                    }

                    var newTarget = EnsureInsideRoot(baseFull, rawNew);
                    var newParent = Path.GetDirectoryName(newTarget);
                    if (!string.IsNullOrEmpty(newParent))
                    {
                        EnsureDirectoryWithPermissions(baseFull, newParent);
                    }

                    await System.IO.File.WriteAllTextAsync(newTarget, (sf.Content ?? string.Empty).Trim() + Environment.NewLine, Encoding.UTF8);
                    ApplyPermissions(newTarget, isDirectory: false);

                    if (!string.Equals(oldTarget, newTarget, StringComparison.OrdinalIgnoreCase) && System.IO.File.Exists(oldTarget))
                    {
                        System.IO.File.Delete(oldTarget);
                        var oldParent = Path.GetDirectoryName(oldTarget);
                        if (!string.IsNullOrEmpty(oldParent)) dirsToCheck.Add(oldParent);
                    }
                }

                // Clean up empty subfolders created by renamed/moved .strm files
                var normalizedBase = Path.GetFullPath(baseFull).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                foreach (var dir in dirsToCheck.OrderByDescending(d => d.Length))
                {
                    try
                    {
                        var normDir = Path.GetFullPath(dir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                        if (!string.Equals(normDir, normalizedBase, StringComparison.OrdinalIgnoreCase)
                            && Directory.Exists(normDir)
                            && !Directory.EnumerateFileSystemEntries(normDir).Any())
                        {
                            Directory.Delete(normDir);
                        }
                    }
                    catch
                    {
                        // ignore cleanup error
                    }
                }
            }

            InvalidateExportedHashesCache();
            TriggerLibraryScanIfEnabled();
            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("DeleteLocalItem")]
    public ActionResult DeleteLocalItem([FromBody] DeleteLocalItemRequest req)
    {
        if (!IsAllowedRoot(req.RootPath)) return Forbid();
        if (string.IsNullOrWhiteSpace(req.FolderName)) return BadRequest(new { error = "Не указана папка" });

        try
        {
            var baseFull = EnsureInsideRoot(Path.GetFullPath(req.RootPath), req.FolderName);
            if (!Directory.Exists(baseFull)) return NotFound(new { error = "Папка не найдена" });

            Directory.Delete(baseFull, recursive: true);
            InvalidateExportedHashesCache();
            TriggerLibraryScanIfEnabled();
            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // ---------- Popular Movies (open public feed, fallback for CF-protected Letterboxd popular page) ----------

    [HttpGet("PopularMovies")]
    public async Task<ActionResult> GetPopularMovies([FromQuery] bool refresh = false)
    {
        const string cacheKey = "__popular_movies__";
        if (!refresh && LetterboxdCache.TryGetValue(cacheKey, out var cached) && cached.ExpiresAt > DateTimeOffset.UtcNow)
        {
            return Ok(cached.Payload);
        }

        try
        {
            using var handler = new HttpClientHandler
            {
                AutomaticDecompression = System.Net.DecompressionMethods.GZip | System.Net.DecompressionMethods.Deflate | System.Net.DecompressionMethods.Brotli
            };
            using var client = new HttpClient(handler) { Timeout = TimeSpan.FromSeconds(15) };
            client.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (compatible; JellyfinTorrServerSync/1.0.1)");

            var json = await client.GetStringAsync("https://s3.amazonaws.com/popular-movies/movies.json");
            using var doc = JsonDocument.Parse(json);
            var items = new List<object>();

            if (doc.RootElement.ValueKind == JsonValueKind.Array)
            {
                foreach (var el in doc.RootElement.EnumerateArray().Take(40))
                {
                    var title = GetString(el, "title");
                    if (string.IsNullOrWhiteSpace(title)) continue;

                    var tmdbId = el.TryGetProperty("tmdb_id", out var tp) ? tp.ToString() : string.Empty;
                    var imdbId = GetString(el, "imdb_id");
                    var poster = GetString(el, "poster_url");
                    if (poster.StartsWith("http://image.tmdb.org/", StringComparison.OrdinalIgnoreCase))
                    {
                        poster = "https://" + poster["http://".Length..];
                    }

                    var genres = string.Empty;
                    if (el.TryGetProperty("genres", out var gp) && gp.ValueKind == JsonValueKind.Array)
                    {
                        genres = string.Join(", ", gp.EnumerateArray()
                            .Where(g => g.ValueKind == JsonValueKind.String)
                            .Select(g => (g.GetString() ?? string.Empty).Replace('_', ' ')));
                    }

                    var link = !string.IsNullOrWhiteSpace(tmdbId)
                        ? $"https://letterboxd.com/tmdb/{tmdbId}/"
                        : (!string.IsNullOrWhiteSpace(imdbId) ? $"https://letterboxd.com/imdb/{imdbId}/" : "https://letterboxd.com/films/popular/this/week/");

                    items.Add(new
                    {
                        title,
                        year = string.Empty,
                        rating = string.Empty,
                        link,
                        poster,
                        tmdbId,
                        watchedDate = string.Empty,
                        summary = genres,
                        creator = "popular"
                    });
                }
            }

            var payload = new
            {
                username = "popular",
                channelTitle = "Popular Movies (Letterboxd links)",
                fetchedAt = DateTimeOffset.UtcNow,
                items
            };

            PruneLetterboxdCache();
            LetterboxdCache[cacheKey] = (DateTimeOffset.UtcNow.AddMinutes(60), payload);
            return Ok(payload);
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    // ---------- Letterboxd RSS Recommendations ----------

    [HttpGet("Letterboxd")]
    public async Task<ActionResult> GetLetterboxd([FromQuery] string? username, [FromQuery] bool refresh = false)
    {
        var user = string.IsNullOrWhiteSpace(username)
            ? (Plugin.Instance?.Configuration?.LetterboxdUsername ?? "official")
            : username.Trim().TrimStart('@');
        if (!SafeUsernameRx.IsMatch(user))
        {
            return BadRequest(new { error = "Invalid Letterboxd username" });
        }

        if (!refresh && LetterboxdCache.TryGetValue(user, out var cached) && cached.ExpiresAt > DateTimeOffset.UtcNow)
        {
            return Ok(cached.Payload);
        }

        try
        {
            using var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(15);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (compatible; JellyfinTorrServerSync/3.1)");

            var url = $"https://letterboxd.com/{user}/rss/";
            using var resp = await client.GetAsync(url);
            if (!resp.IsSuccessStatusCode)
            {
                return StatusCode((int)resp.StatusCode, new { error = $"Letterboxd returned HTTP {(int)resp.StatusCode}" });
            }

            var xml = await resp.Content.ReadAsStringAsync();
            var doc = XDocument.Parse(xml);
            XNamespace lb = "https://letterboxd.com";
            XNamespace tmdb = "https://themoviedb.org";
            XNamespace dc = "http://purl.org/dc/elements/1.1/";

            var channelTitle = doc.Root?.Element("channel")?.Element("title")?.Value ?? $"Letterboxd - {user}";
            var items = new List<object>();

            foreach (var item in doc.Descendants("item"))
            {
                var filmTitle = item.Element(lb + "filmTitle")?.Value?.Trim();
                var rawTitle = item.Element("title")?.Value?.Trim() ?? string.Empty;
                var link = item.Element("link")?.Value?.Trim() ?? string.Empty;
                var year = item.Element(lb + "filmYear")?.Value?.Trim() ?? string.Empty;
                var rating = item.Element(lb + "memberRating")?.Value?.Trim() ?? string.Empty;
                var watchedDate = item.Element(lb + "watchedDate")?.Value?.Trim() ?? string.Empty;
                var tmdbId = item.Element(tmdb + "movieId")?.Value?.Trim() ?? string.Empty;
                var creator = item.Element(dc + "creator")?.Value?.Trim() ?? user;
                var descHtml = item.Element("description")?.Value ?? string.Empty;
                var guid = item.Element("guid")?.Value ?? string.Empty;
                var isList = guid.Contains("letterboxd-list-", StringComparison.OrdinalIgnoreCase);

                var poster = string.Empty;
                var imgMatch = ImgSrcRx.Match(descHtml);
                if (imgMatch.Success) poster = imgMatch.Groups[1].Value;

                var summary = System.Net.WebUtility.HtmlDecode(HtmlTagRx.Replace(descHtml, " "));
                summary = Regex.Replace(summary, @"\s+", " ").Trim();
                if (summary.Length > 220) summary = summary[..220].TrimEnd() + "…";

                if (isList && string.IsNullOrEmpty(filmTitle)) continue;

                items.Add(new
                {
                    title = string.IsNullOrEmpty(filmTitle) ? rawTitle : filmTitle,
                    year,
                    rating,
                    link,
                    poster,
                    tmdbId,
                    watchedDate,
                    summary,
                    creator
                });
            }

            var payload = new
            {
                username = user,
                channelTitle,
                fetchedAt = DateTimeOffset.UtcNow,
                items
            };

            PruneLetterboxdCache();
            LetterboxdCache[user] = (DateTimeOffset.UtcNow.AddMinutes(15), payload);
            return Ok(payload);
        }
        catch (Exception ex)
        {
            return StatusCode(502, new { error = ex.Message });
        }
    }

    // ---------- Вспомогательные методы ----------

    private ExportPlan BuildPlanFromRequest(TorrServerNode node, ExportRequest req)
    {
        var config = Plugin.Instance?.Configuration;
        var moviesRoot = string.IsNullOrWhiteSpace(node.MoviesPath)
            ? config?.DefaultMoviesPath ?? "/media/movie"
            : node.MoviesPath;
        var tvRoot = string.IsNullOrWhiteSpace(node.TvShowsPath)
            ? config?.DefaultTvShowsPath ?? "/media/tvshow"
            : node.TvShowsPath;

        var baseStreamUrl = BuildStreamBaseUrl(node);
        var sources = (req.Files ?? new List<ExportFileDto>())
            .Select(f => new StrmSourceFile(f.Id, f.Path, f.Length))
            .ToList();

        return StrmParser.BuildPlan(
            req.TorrentTitle ?? "Video",
            req.Hash ?? string.Empty,
            baseStreamUrl,
            moviesRoot,
            tvRoot,
            req.Kind ?? "auto",
            req.CustomFolderName,
            req.ReplaceSpacesWithUnderscore,
            sources,
            req.DefaultSeason);
    }

    private TorrServerNode? FindNode(string serverId)
    {
        return Plugin.Instance?.Configuration?.Servers.FirstOrDefault(s => s.Id == serverId);
    }

    private List<(string Path, string Kind)> GetAllRoots()
    {
        var config = Plugin.Instance?.Configuration;
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var result = new List<(string, string)>();

        void AddRoot(string? path, string kind)
        {
            if (string.IsNullOrWhiteSpace(path)) return;
            var full = Path.GetFullPath(path.Trim());
            if (seen.Add(full))
            {
                result.Add((full, kind));
            }
        }

        if (config != null)
        {
            foreach (var s in config.Servers)
            {
                AddRoot(s.MoviesPath, "movie");
                AddRoot(s.TvShowsPath, "tv");
            }

            AddRoot(config.DefaultMoviesPath, "movie");
            AddRoot(config.DefaultTvShowsPath, "tv");
        }

        return result;
    }

    private bool IsAllowedRoot(string? rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return false;
        var full = Path.GetFullPath(rootPath);
        return GetAllRoots().Any(r => string.Equals(r.Path, full, StringComparison.OrdinalIgnoreCase));
    }

    private static string EnsureInsideRoot(string rootFull, string relativeSegment)
    {
        var normalizedRoot = Path.GetFullPath(rootFull).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                             + Path.DirectorySeparatorChar;
        var combined = Path.GetFullPath(Path.Combine(normalizedRoot, relativeSegment));
        if (!combined.StartsWith(normalizedRoot, StringComparison.Ordinal))
        {
            throw new UnauthorizedAccessException("Недопустимый путь за пределами корневой папки.");
        }

        return combined;
    }

    private static void PruneLetterboxdCache()
    {
        var now = DateTimeOffset.UtcNow;
        foreach (var kv in LetterboxdCache)
        {
            if (kv.Value.ExpiresAt <= now)
            {
                LetterboxdCache.TryRemove(kv.Key, out _);
            }
        }
    }

    private static void InvalidateExportedHashesCache()
    {
        lock (ExportedHashesLock)
        {
            _exportedHashesCache = null;
        }
    }

    private Dictionary<string, List<string>> CollectExportedHashes(List<(string Path, string Kind)> roots)
    {
        var rootsKey = string.Join("|", roots
            .Select(r => r.Path)
            .OrderBy(p => p, StringComparer.OrdinalIgnoreCase));
        var now = DateTimeOffset.UtcNow;

        lock (ExportedHashesLock)
        {
            if (_exportedHashesCache is { } cached
                && cached.ExpiresAt > now
                && string.Equals(cached.RootsKey, rootsKey, StringComparison.OrdinalIgnoreCase))
            {
                return cached.Map;
            }

            var map = ScanExportedHashes(roots);
            _exportedHashesCache = (rootsKey, now.Add(ExportedHashesCacheTtl), map);
            return map;
        }
    }

    private static Dictionary<string, List<string>> ScanExportedHashes(List<(string Path, string Kind)> roots)
    {
        var map = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var (rootPath, _) in roots)
        {
            if (!Directory.Exists(rootPath)) continue;
            IEnumerable<string> strms;
            try
            {
                strms = Directory.EnumerateFiles(rootPath, "*.strm", SearchOption.AllDirectories);
            }
            catch
            {
                continue;
            }

            foreach (var sp in strms)
            {
                try
                {
                    var text = System.IO.File.ReadAllText(sp);
                    var dir = Path.GetDirectoryName(sp) ?? rootPath;
                    foreach (Match m in LinkHashRx.Matches(text))
                    {
                        var h = m.Groups[1].Value.ToLowerInvariant();
                        if (!map.TryGetValue(h, out var list))
                        {
                            list = new List<string>();
                            map[h] = list;
                        }

                        var rel = Path.GetRelativePath(rootPath, dir).Split(Path.DirectorySeparatorChar)[0];
                        if (!list.Contains(rel)) list.Add(rel);
                    }
                }
                catch
                {
                    // skip unreadable file
                }
            }
        }

        return map;
    }

    private static long GetFileVersionTicks(string dir, string? fileName)
    {
        if (string.IsNullOrEmpty(fileName)) return 0;
        try
        {
            var full = Path.Combine(dir, fileName);
            return System.IO.File.Exists(full) ? System.IO.File.GetLastWriteTimeUtc(full).Ticks : 0;
        }
        catch
        {
            return 0;
        }
    }

    private (string? ItemId, string? ImageType, string? ImageTag) ResolveJellyfinImage(
        string dir,
        string kind,
        string[] strmPaths,
        string? posterFile,
        string? fanartFile)
    {
        try
        {
            MediaBrowser.Controller.Entities.BaseItem? item = null;
            if (kind == "tv")
            {
                item = _libraryManager.FindByPath(dir, isFolder: true);
            }
            else
            {
                if (strmPaths.Length > 0)
                {
                    item = _libraryManager.FindByPath(strmPaths[0], isFolder: false);
                }

                item ??= _libraryManager.FindByPath(dir, isFolder: true);
            }

            if (item == null) return (null, null, null);

            var itemId = item.Id.ToString("N");
            var desiredType = !string.IsNullOrEmpty(posterFile)
                ? ImageType.Primary
                : (!string.IsNullOrEmpty(fanartFile) ? ImageType.Backdrop : ImageType.Primary);
            var diskFile = desiredType == ImageType.Primary ? posterFile : fanartFile;

            if (!item.HasImage(desiredType, 0))
            {
                // Do not substitute Jellyfin Backdrop if a local poster file exists on disk
                if (!string.IsNullOrEmpty(posterFile))
                {
                    return (itemId, null, null);
                }

                var altType = desiredType == ImageType.Primary ? ImageType.Backdrop : ImageType.Primary;
                if (!item.HasImage(altType, 0)) return (itemId, null, null);
                desiredType = altType;
                diskFile = altType == ImageType.Primary ? posterFile : fanartFile;
            }

            var imgInfo = item.GetImageInfo(desiredType, 0);
            if (imgInfo == null) return (itemId, null, null);

            if (!string.IsNullOrEmpty(diskFile))
            {
                var diskPath = Path.Combine(dir, diskFile);
                if (System.IO.File.Exists(diskPath))
                {
                    var diskMtime = System.IO.File.GetLastWriteTimeUtc(diskPath);
                    if (diskMtime > imgInfo.DateModified.ToUniversalTime().AddSeconds(1))
                    {
                        return (itemId, null, null);
                    }
                }
            }

            var tag = _imageProcessor.GetImageCacheTag(item, imgInfo);
            var typeName = desiredType == ImageType.Backdrop ? "Backdrop" : "Primary";
            return (itemId, typeName, tag);
        }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Could not resolve Jellyfin image for {Dir}", dir);
            return (null, null, null);
        }
    }

    private static List<StrmSourceFile> ExtractTorrentFiles(JsonElement torrent)
    {
        var files = new List<StrmSourceFile>();

        if (torrent.TryGetProperty("data", out var dataProp) && dataProp.ValueKind == JsonValueKind.String)
        {
            var dataStr = dataProp.GetString();
            if (!string.IsNullOrWhiteSpace(dataStr))
            {
                try
                {
                    using var dataDoc = JsonDocument.Parse(dataStr);
                    if (dataDoc.RootElement.TryGetProperty("TorrServer", out var ts) &&
                        ts.TryGetProperty("Files", out var arr) &&
                        arr.ValueKind == JsonValueKind.Array)
                    {
                        ReadFilesArray(arr, files);
                    }
                }
                catch
                {
                    // fallback to file_stats below
                }
            }
        }

        if (files.Count == 0 && torrent.TryGetProperty("file_stats", out var stats) && stats.ValueKind == JsonValueKind.Array)
        {
            ReadFilesArray(stats, files);
        }

        return files;
    }

    private static void ReadFilesArray(JsonElement arr, List<StrmSourceFile> target)
    {
        foreach (var f in arr.EnumerateArray())
        {
            var path = GetString(f, "path");
            if (string.IsNullOrWhiteSpace(path)) continue;
            var ext = Path.GetExtension(path).ToLowerInvariant();
            if (!StrmParser.VideoExtensions.Contains(ext)) continue;

            var id = f.TryGetProperty("id", out var idProp) && idProp.TryGetInt32(out var idVal) ? idVal : 0;
            var len = f.TryGetProperty("length", out var lenProp) && lenProp.TryGetInt64(out var lenVal) ? lenVal : 0L;
            target.Add(new StrmSourceFile(id, path, len));
        }
    }

    private static NfoMetadataDto ReadNfo(string nfoPath, string fallbackTitle)
    {
        var dto = new NfoMetadataDto { Title = fallbackTitle };
        if (!System.IO.File.Exists(nfoPath)) return dto;

        try
        {
            var doc = XDocument.Load(nfoPath);
            var root = doc.Root;
            if (root == null) return dto;

            dto.Title = string.IsNullOrWhiteSpace(root.Element("title")?.Value)
                ? fallbackTitle
                : root.Element("title")!.Value.Trim();
            dto.OriginalTitle = root.Element("originaltitle")?.Value?.Trim() ?? string.Empty;
            dto.Year = root.Element("year")?.Value?.Trim() ?? string.Empty;
            dto.Plot = root.Element("plot")?.Value?.Trim() ?? string.Empty;
            dto.Rating = (root.Element("rating")?.Value ?? root.Element("userrating")?.Value ?? string.Empty).Trim();
            dto.Genres = string.Join(", ", root.Elements("genre").Select(g => g.Value.Trim()).Where(v => !string.IsNullOrEmpty(v)));
        }
        catch
        {
            // return defaults on malformed nfo
        }

        return dto;
    }

    private static async Task<string> SaveNfoAsync(string folderFull, string kind, NfoMetadataDto meta)
    {
        var isMovie = kind == "movie";
        var rootTag = isMovie ? "movie" : "tvshow";
        var fileName = isMovie ? "movie.nfo" : "tvshow.nfo";

        var root = new XElement(rootTag);
        if (!string.IsNullOrWhiteSpace(meta.Title)) root.Add(new XElement("title", meta.Title.Trim()));
        if (!string.IsNullOrWhiteSpace(meta.OriginalTitle)) root.Add(new XElement("originaltitle", meta.OriginalTitle.Trim()));
        if (!string.IsNullOrWhiteSpace(meta.Year)) root.Add(new XElement("year", meta.Year.Trim()));
        if (!string.IsNullOrWhiteSpace(meta.Rating)) root.Add(new XElement("rating", meta.Rating.Trim()));
        if (!string.IsNullOrWhiteSpace(meta.Plot)) root.Add(new XElement("plot", meta.Plot.Trim()));

        if (!string.IsNullOrWhiteSpace(meta.Genres))
        {
            foreach (var g in meta.Genres.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                root.Add(new XElement("genre", g));
            }
        }

        var doc = new XDocument(new XDeclaration("1.0", "utf-8", "yes"), root);
        var fullPath = Path.Combine(folderFull, fileName);
        await System.IO.File.WriteAllTextAsync(fullPath, doc.ToString(), Encoding.UTF8);
        return fullPath;
    }

    private static string? FindExistingImage(string dir, string[] candidates)
    {
        foreach (var name in candidates)
        {
            if (System.IO.File.Exists(Path.Combine(dir, name))) return name;
        }

        return null;
    }

    private static async Task<string?> SaveImageFromDataUrlAsync(string folderFull, string baseName, string[] oldCandidates, string dataUrl)
    {
        var commaIdx = dataUrl.IndexOf(',');
        if (commaIdx <= 0 || !dataUrl.StartsWith("data:", StringComparison.OrdinalIgnoreCase)) return null;

        var header = dataUrl.Substring(5, commaIdx - 5);
        var mime = header.Split(';')[0];
        if (!MimeToExt.TryGetValue(mime, out var ext)) return null;

        var bytes = Convert.FromBase64String(dataUrl[(commaIdx + 1)..]);

        foreach (var old in oldCandidates)
        {
            var oldPath = Path.Combine(folderFull, old);
            if (System.IO.File.Exists(oldPath) && old.StartsWith(baseName + ".", StringComparison.OrdinalIgnoreCase))
            {
                System.IO.File.Delete(oldPath);
            }
        }

        var fullPath = Path.Combine(folderFull, baseName + ext);
        await System.IO.File.WriteAllBytesAsync(fullPath, bytes);
        return fullPath;
    }

    [DllImport("libc", EntryPoint = "chown", SetLastError = true)]
    private static extern int UnixChown(string pathname, uint owner, uint group);

    private void EnsureDirectoryWithPermissions(string baseFull, string targetDir)
    {
        var normBase = Path.GetFullPath(baseFull).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        var normTarget = Path.GetFullPath(targetDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        Directory.CreateDirectory(normTarget);

        var cur = normTarget;
        while (!string.IsNullOrEmpty(cur) && cur.Length >= normBase.Length)
        {
            ApplyPermissions(cur, isDirectory: true);
            if (string.Equals(cur, normBase, StringComparison.OrdinalIgnoreCase)) break;
            cur = Path.GetDirectoryName(cur);
        }
    }

    private void ApplyPermissions(string fullPath, bool isDirectory)
    {
        if (OperatingSystem.IsWindows()) return;
        var cfg = Plugin.Instance?.Configuration;
        if (cfg == null) return;

        try
        {
            if (cfg.MakeGroupWritable)
            {
                var mode = isDirectory
                    ? (UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute
                       | UnixFileMode.GroupRead | UnixFileMode.GroupWrite | UnixFileMode.GroupExecute
                       | UnixFileMode.OtherRead | UnixFileMode.OtherExecute)
                    : (UnixFileMode.UserRead | UnixFileMode.UserWrite
                       | UnixFileMode.GroupRead | UnixFileMode.GroupWrite
                       | UnixFileMode.OtherRead);
                System.IO.File.SetUnixFileMode(fullPath, mode);
            }
        }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Could not set Unix permissions on {Path}", fullPath);
        }

        try
        {
            var hasUid = uint.TryParse(cfg.FileOwnerUid?.Trim(), out var uid);
            var hasGid = uint.TryParse(cfg.FileOwnerGid?.Trim(), out var gid);
            if (hasUid || hasGid)
            {
                var rc = UnixChown(fullPath, hasUid ? uid : uint.MaxValue, hasGid ? gid : uint.MaxValue);
                if (rc != 0)
                {
                    _logger.LogDebug("chown({Path}) returned {Code} (errno {Errno})", fullPath, rc, Marshal.GetLastWin32Error());
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Could not chown {Path}", fullPath);
        }
    }

    private HttpClient CreateClient(TorrServerNode node)
    {
        var client = _httpClientFactory.CreateClient();
        client.Timeout = TimeSpan.FromSeconds(20);

        if (!string.IsNullOrWhiteSpace(node.Username))
        {
            var raw = $"{node.Username}:{node.Password ?? string.Empty}";
            var creds = Convert.ToBase64String(Encoding.UTF8.GetBytes(raw));
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", creds);
        }

        return client;
    }

    private static string BuildStreamBaseUrl(TorrServerNode node)
    {
        var uri = new UriBuilder(node.Url.TrimEnd('/'));
        if (node.EmbedAuthInStrm && !string.IsNullOrWhiteSpace(node.Username))
        {
            uri.UserName = Uri.EscapeDataString(node.Username);
            uri.Password = Uri.EscapeDataString(node.Password ?? string.Empty);
        }

        return uri.Uri.AbsoluteUri.TrimEnd('/');
    }

    private void TriggerLibraryScanIfEnabled()
    {
        if (Plugin.Instance?.Configuration?.AutoScanLibrary != true) return;
        try
        {
            _libraryManager.QueueLibraryScan();
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Ошибка постановки сканирования медиатеки в очередь");
        }
    }

    private static string GetString(JsonElement el, string prop)
    {
        return el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() ?? string.Empty : string.Empty;
    }
}

public class AddMagnetRequest
{
    public string Link { get; set; } = string.Empty;
    public string? Title { get; set; }
    public string? Poster { get; set; }
}

public class DeleteTorrentRequest
{
    public string Hash { get; set; } = string.Empty;
}

public class ExportFileDto
{
    public int Id { get; set; }
    public string Path { get; set; } = string.Empty;
    public long Length { get; set; }
    public string? CustomRelativePath { get; set; }
}

public class NfoMetadataDto
{
    public string Title { get; set; } = string.Empty;
    public string OriginalTitle { get; set; } = string.Empty;
    public string Year { get; set; } = string.Empty;
    public string Rating { get; set; } = string.Empty;
    public string Genres { get; set; } = string.Empty;
    public string Plot { get; set; } = string.Empty;
}

public class ExportRequest
{
    public string ServerId { get; set; } = string.Empty;
    public string TorrentTitle { get; set; } = string.Empty;
    public string Hash { get; set; } = string.Empty;
    public string Kind { get; set; } = "auto";
    public int DefaultSeason { get; set; } = 1;
    public string? CustomFolderName { get; set; }
    public bool ReplaceSpacesWithUnderscore { get; set; } = true;
    public bool OverwriteExisting { get; set; } = true;
    public bool SaveNfo { get; set; } = true;
    public string? PosterDataUrl { get; set; }
    public string? FanartDataUrl { get; set; }
    public NfoMetadataDto? Metadata { get; set; }
    public List<ExportFileDto> Files { get; set; } = new();
}

public class StrmEditDto
{
    public string RelPath { get; set; } = string.Empty;
    public string? NewRelPath { get; set; }
    public string Content { get; set; } = string.Empty;
}

public class UpdateLocalItemRequest
{
    public string RootPath { get; set; } = string.Empty;
    public string Kind { get; set; } = "movie";
    public string FolderName { get; set; } = string.Empty;
    public NfoMetadataDto? Metadata { get; set; }
    public string? PosterDataUrl { get; set; }
    public string? FanartDataUrl { get; set; }
    public List<StrmEditDto>? StrmFiles { get; set; }
}

public class DeleteLocalItemRequest
{
    public string RootPath { get; set; } = string.Empty;
    public string FolderName { get; set; } = string.Empty;
}
