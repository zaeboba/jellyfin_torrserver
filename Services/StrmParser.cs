using System.Text.RegularExpressions;

namespace Jellyfin.Plugin.TorrServer.Services;

public sealed record StrmSourceFile(int Id, string Path, long Length);

public sealed record PlannedStrmEntry(
    int FileId,
    string SourcePath,
    string DisplayTitle,
    int? Season,
    int? Episode,
    string RelativeDir,
    string FileName,
    string RelativePath,
    string StreamUrl);

public sealed record ExportPlan(
    string Kind,
    string RootPath,
    string FolderName,
    string BaseDir,
    List<PlannedStrmEntry> Entries);

public static class StrmParser
{
    private const string SeasonKw = @"(?:sezon[a-z]*|сезон[а-яё]*|season[s]?|saison[s]?|staffel[n]?|temporada[s]?|stagione[a-z]*)";
    private const string EpisodeKw = @"(?:serij[a-z]*|seri[iy][a-z]*|seria[a-z]*|серия|серии|серий|сер\.?|эпизод[а-яё]*|epizod[a-z]*|episode[s]?|épisode[s]?|episodio[s]?|folge[n]?|вып(?:уск)?[а-яё]*|part[s]?|часть|части|ep)";

    private static readonly RegexOptions RxOpts = RegexOptions.IgnoreCase | RegexOptions.Compiled;

    private static readonly Regex VersionSuffixRx = new(@"(?<=\d)v\d\b", RxOpts);
    private static readonly Regex BracketsJunkRx = new(@"\[.*?\]|\(.*?\)", RxOpts);
    private static readonly Regex MultiSpaceRx = new(@"\s+", RxOpts);
    private static readonly Regex SafeTitleRx = new(@"[^\p{L}\p{Nd} ._-]", RxOpts);
    private static readonly Regex MultiUnderscoreRx = new(@"_+", RxOpts);

    private static readonly Regex[] NoisePatterns =
    {
        new(@"\[(?=[^\]]*[a-zа-яё])[^\]]*\]", RxOpts),
        new(@"\((?=[^\)]*[a-zа-яё])[^\)]*\)", RxOpts),
        new(@"\{(?=[^\}]*[a-zа-яё])[^\}]*\}", RxOpts),
        new(@"\b\d{3,4}x\d{3,4}\b", RxOpts),
        new(@"\b\d{3,4}(?:p|i)\b", RxOpts),
        new(@"\b(4k|8k|uhd|hdr\d*|sdr|hi10p|10bit|8bit)\b", RxOpts),
        new(@"\b(web-?dl-?rip|web-?dl|webrip|bd-?rip|bdremux|blu-?ray|hdtv-?rip|hdtv|dvd-?rip|hd-?rip|hd-?tv|dvdscr|sat-?rip|iptv-?rip|tv-?rip|remux)\b", RxOpts),
        new(@"\b(x264|x265|h\.?264|h\.?265|hevc(?:10)?|avc|xvid|divx)\b", RxOpts),
        new(@"\b(aac(?:\d\.\d)?|ac3|dts(?:-?hd)?|truehd|atmos|flac|mp3|opus|eac3|dd\+?\d?(?:\.\d)?|5\.1|7\.1|2\.0)\b", RxOpts),
        new(@"\b(rus|eng|jpn|ukr|multi|dub(?:lyazh)?|multi-?sub|sub(?:s)?|vo|original|line)\b", RxOpts),
        new(@"\b(avo|dvo|mvo|proff?(?:essional)?|zakadr\w*|zakadrovyj|odnogolos\w*|dvuhgolos\w*|mnogogolos\w*|licenz\w*|liczenz\w*)\b", RxOpts),
        new(@"\b(19\d\d|20\d\d)\b", RxOpts),
        new(@"\.(mkv|mp4|avi|ts|mov|webm|flv|wmv|m4v)\b", RxOpts)
    };

    private static readonly Dictionary<string, int> OrdinalMap = new(StringComparer.OrdinalIgnoreCase)
    {
        ["перв"] = 1, ["втор"] = 2, ["трет"] = 3, ["четверт"] = 4, ["четвёрт"] = 4,
        ["пят"] = 5, ["шест"] = 6, ["седьм"] = 7, ["восьм"] = 8, ["девят"] = 9, ["десят"] = 10,
        ["first"] = 1, ["second"] = 2, ["third"] = 3, ["fourth"] = 4, ["fifth"] = 5,
        ["sixth"] = 6, ["seventh"] = 7, ["eighth"] = 8, ["ninth"] = 9, ["tenth"] = 10
    };

    private static readonly Regex SxxExxRx = new(@"s(\d{1,2})\s*[\.\-_]?\s*e(\d{1,4})", RxOpts);
    private static readonly Regex OrdinalWordRx;
    private static readonly Regex OrdinalNumRx = new(@"(\d{1,2})(?:st|nd|rd|th|-?й)\s*(?:season|сезон)", RxOpts);
    private static readonly Regex NxNRx = new(@"(?:^|[^a-zа-яё0-9])(\d{1,2})\s*x\s*(\d{1,4})", RxOpts);
    private static readonly Regex EpOnlyKwRx = new(@"(?:^|[^a-zа-яё0-9])(?:ep|episode|эпизод|серия|вып(?:уск)?|№|#)\.?\s*№?\s*(\d{1,5})", RxOpts);
    private static readonly Regex EpOnlyStartRx = new(@"^\s*(?:e)?(\d{1,5})\s*[_\-\.\s]", RxOpts);
    private static readonly Regex EpOnlyDashRx = new(@"[\-–—]\s*(\d{2,5})\s*[\-–—]", RxOpts);
    private static readonly Regex EpOnlyAbsRx = new(@"(?:^|[^a-zа-яё0-9])(?:e)?(0\d+|\d{3,5})", RxOpts);
    private static readonly Regex AnyNumRx = new(@"\d+", RxOpts);

    private static readonly Regex SeasonBeforeRx = new($@"(?<![a-zа-яё0-9])(\d{{1,2}})\s*[\.\-_ ]?\s*(?<![a-zа-яё]){SeasonKw}", RxOpts);
    private static readonly Regex SeasonAfterRx = new($@"(?<![a-zа-яё0-9]){SeasonKw}\.?\s*[\.\-_ ]?\s*№?\s*(\d{{1,2}})", RxOpts);
    private static readonly Regex EpisodeBeforeRx = new($@"(?<![a-zа-яё0-9])(\d{{1,5}})\s*[\.\-_ ]?\s*(?<![a-zа-яё]){EpisodeKw}", RxOpts);
    private static readonly Regex EpisodeAfterRx = new($@"(?<![a-zа-яё0-9]){EpisodeKw}\.?\s*[\.\-_ ]?\s*№?\s*(\d{{1,5}})", RxOpts);

    private static readonly string[] MoviePartExts = { ".mkv", ".mp4", ".avi" };

    public static readonly string[] VideoExtensions =
        { ".mkv", ".mp4", ".avi", ".mov", ".ts", ".m4v", ".webm", ".wmv", ".flv" };

    static StrmParser()
    {
        var alt = string.Join('|', OrdinalMap.Keys);
        OrdinalWordRx = new Regex(
            $@"(?:\b(?<ord>{alt})[a-zа-яё]*\s*(?:season|сезон)|\b(?:season|сезон)\s*(?<ord>{alt})[a-zа-яё]*)",
            RxOpts);
    }

    public static string CleanReleaseJunk(string input)
    {
        var cleaned = BracketsJunkRx.Replace(input ?? string.Empty, string.Empty).Trim();
        return MultiSpaceRx.Replace(cleaned, " ");
    }

    public static string SanitizeSafeTitle(string input)
    {
        var clean = CleanReleaseJunk(input);
        clean = SafeTitleRx.Replace(clean, string.Empty).Trim();
        return string.IsNullOrWhiteSpace(clean) ? "Video" : clean;
    }

    public static string SanitizeFolderName(string input, bool replaceSpacesWithUnderscore)
    {
        var clean = CleanReleaseJunk(input);
        foreach (var c in Path.GetInvalidFileNameChars())
        {
            clean = clean.Replace(c, ' ');
        }

        clean = SafeTitleRx.Replace(clean, string.Empty).Trim();
        clean = MultiSpaceRx.Replace(clean, " ");

        if (replaceSpacesWithUnderscore)
        {
            clean = clean.Replace(' ', '_');
            clean = MultiUnderscoreRx.Replace(clean, "_").Trim('_');
        }

        return string.IsNullOrWhiteSpace(clean) ? "Video" : clean.Trim();
    }

    private static bool IsPlausible(int? season, int? episode)
    {
        if (season.HasValue && (season.Value < 0 || season.Value > 99))
        {
            return false;
        }

        if (episode.HasValue && (episode.Value < 0 || episode.Value > 9999))
        {
            return false;
        }

        return true;
    }

    private static int? ParseInt(string value)
    {
        return int.TryParse(value.TrimStart('0').PadLeft(1, '0'), out var num) ? num : null;
    }

    private static int? FindEpisodeOnly(string text)
    {
        var m = EpOnlyKwRx.Match(text);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyStartRx.Match(text);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyDashRx.Match(text);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyAbsRx.Match(text);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        var num = AnyNumRx.Match(text);
        if (num.Success) return ParseInt(num.Value);

        return null;
    }

    private static Match FindKeywordMatch(string text, Regex beforeRx, Regex afterRx)
    {
        var m = beforeRx.Match(text);
        return m.Success ? m : afterRx.Match(text);
    }

    private static (int? Season, int? Episode) FindSeasonEpisode(string text)
    {
        int? season = null;
        int? episode = null;
        var episodeText = text;

        var sm = FindKeywordMatch(text, SeasonBeforeRx, SeasonAfterRx);
        if (sm.Success)
        {
            season = ParseInt(sm.Groups[1].Value);
            var chars = text.ToCharArray();
            for (var i = sm.Index; i < sm.Index + sm.Length && i < chars.Length; i++)
            {
                chars[i] = ' ';
            }

            episodeText = new string(chars);
        }

        var em = FindKeywordMatch(episodeText, EpisodeBeforeRx, EpisodeAfterRx);
        if (em.Success)
        {
            episode = ParseInt(em.Groups[1].Value);
        }

        return (season, episode);
    }

    public static (int? Season, int? Episode) ExtractMeta(string title)
    {
        var t = VersionSuffixRx.Replace((title ?? string.Empty).ToLowerInvariant(), string.Empty);
        var cleanTitle = t;
        foreach (var p in NoisePatterns)
        {
            cleanTitle = p.Replace(cleanTitle, " ");
        }

        // 1. Жёсткая сцепка s01e01
        var m = SxxExxRx.Match(t);
        if (m.Success)
        {
            var s = ParseInt(m.Groups[1].Value);
            var e = ParseInt(m.Groups[2].Value);
            if (IsPlausible(s, e)) return (s, e);
        }

        // 2. Порядковый сезон словом или числом ("Second Season", "2nd Season", "Второй сезон", "3-й сезон")
        var ordMatch = OrdinalWordRx.Match(t);
        if (ordMatch.Success && OrdinalMap.TryGetValue(ordMatch.Groups["ord"].Value, out var ordSeason))
        {
            if (IsPlausible(ordSeason, null))
            {
                return (ordSeason, FindEpisodeOnly(cleanTitle));
            }
        }
        else
        {
            var onum = OrdinalNumRx.Match(t);
            if (onum.Success)
            {
                var s = ParseInt(onum.Groups[1].Value);
                if (IsPlausible(s, null))
                {
                    return (s, FindEpisodeOnly(cleanTitle));
                }
            }
        }

        // 2b. Ключевые слова на исходной строке
        var se = FindSeasonEpisode(t);
        if ((se.Season.HasValue || se.Episode.HasValue) && IsPlausible(se.Season, se.Episode))
        {
            return se;
        }

        // 3. Формат NxN (1x01, 01x05)
        m = NxNRx.Match(cleanTitle);
        if (m.Success)
        {
            var s = ParseInt(m.Groups[1].Value);
            var e = ParseInt(m.Groups[2].Value);
            if (IsPlausible(s, e)) return (s, e);
        }

        // 4. Резервный поиск ключевых слов на очищенной строке
        se = FindSeasonEpisode(cleanTitle);
        if ((se.Season.HasValue || se.Episode.HasValue) && IsPlausible(se.Season, se.Episode))
        {
            return se;
        }

        // 5. Номер в начале имени файла
        m = EpOnlyStartRx.Match(cleanTitle);
        if (m.Success) return (null, ParseInt(m.Groups[1].Value));

        // 6. Номер между дефисами/тире
        m = EpOnlyDashRx.Match(cleanTitle);
        if (m.Success) return (null, ParseInt(m.Groups[1].Value));

        // 7. Абсолютная нумерация (ведущий 0 или 3+ цифры)
        m = EpOnlyAbsRx.Match(cleanTitle);
        if (m.Success) return (null, ParseInt(m.Groups[1].Value));

        // 8. Резерв для плоских списков
        var nums = AnyNumRx.Matches(cleanTitle);
        if (nums.Count > 0)
        {
            var first = ParseInt(nums[0].Value);
            if (nums.Count >= 2 && first.HasValue && first.Value <= 30)
            {
                return (first, ParseInt(nums[1].Value));
            }

            return (null, first);
        }

        return (null, null);
    }

    public static ExportPlan BuildPlan(
        string torrentTitle,
        string hash,
        string baseStreamUrl,
        string moviesRoot,
        string tvShowsRoot,
        string requestedKind,
        string? customFolderName,
        bool replaceSpacesWithUnderscore,
        IReadOnlyList<StrmSourceFile> selectedFiles)
    {
        var isMovie = requestedKind?.ToLowerInvariant() switch
        {
            "movie" => true,
            "tv" => false,
            _ => selectedFiles.Count >= 1 && selectedFiles.Count <= 3
        };

        var rootPath = isMovie ? moviesRoot : tvShowsRoot;
        var rawFolder = string.IsNullOrWhiteSpace(customFolderName) ? torrentTitle : customFolderName;
        var folderName = SanitizeFolderName(rawFolder, replaceSpacesWithUnderscore);
        var baseDir = Path.Combine(rootPath, folderName);

        var entries = new List<PlannedStrmEntry>();
        var usedPaths = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var partIdx = 1;

        foreach (var file in selectedFiles)
        {
            var rawFileName = Path.GetFileName(file.Path);
            var cleanDisplay = CleanReleaseJunk(rawFileName);
            var safeTitle = SanitizeSafeTitle(rawFileName);
            var streamUrl = $"{baseStreamUrl}/stream/{Uri.EscapeDataString(rawFileName)}?link={hash}&index={file.Id}&play";

            string relDir;
            string strmName;
            int? season = null;
            int? episode = null;

            if (isMovie)
            {
                relDir = string.Empty;
                if (selectedFiles.Count > 1)
                {
                    var ext = Path.GetExtension(rawFileName).ToLowerInvariant();
                    if (MoviePartExts.Contains(ext))
                    {
                        strmName = $"{folderName}_pt{partIdx}{ext}.strm";
                    }
                    else
                    {
                        strmName = $"{folderName}_pt{partIdx}.strm";
                    }

                    partIdx++;
                }
                else
                {
                    strmName = $"{folderName}.strm";
                }
            }
            else
            {
                (season, episode) = ExtractMeta(rawFileName);
                string prefix;
                if (season.HasValue)
                {
                    relDir = $"Season {season.Value:D2}";
                    prefix = episode.HasValue
                        ? $"S{season.Value:D2}E{episode.Value:D2}"
                        : $"S{season.Value:D2}";
                }
                else
                {
                    relDir = string.Empty;
                    prefix = episode.HasValue ? $"E{episode.Value:D4}" : "Video";
                }

                strmName = $"{prefix} - {safeTitle}.strm";
            }

            var relPath = string.IsNullOrEmpty(relDir) ? strmName : Path.Combine(relDir, strmName);
            if (usedPaths.Contains(relPath))
            {
                var stem = Path.GetFileNameWithoutExtension(strmName);
                var ext = Path.GetExtension(strmName);
                var idx = 2;
                string candidateName;
                string candidateRel;
                do
                {
                    candidateName = $"{stem}_{idx}{ext}";
                    candidateRel = string.IsNullOrEmpty(relDir) ? candidateName : Path.Combine(relDir, candidateName);
                    idx++;
                }
                while (usedPaths.Contains(candidateRel));

                strmName = candidateName;
                relPath = candidateRel;
            }

            usedPaths.Add(relPath);
            entries.Add(new PlannedStrmEntry(
                file.Id,
                file.Path,
                cleanDisplay,
                season,
                episode,
                relDir,
                strmName,
                relPath.Replace('\\', '/'),
                streamUrl));
        }

        return new ExportPlan(isMovie ? "movie" : "tv", rootPath, folderName, baseDir, entries);
    }
}
