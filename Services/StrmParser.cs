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
    private static readonly Regex BracketsJunkRx = new(@"\[.*?\]|\((?!\s*(?:19|20)\d{2}\s*\)).*?\)|\{.*?\}", RxOpts);
    private static readonly Regex MultiSpaceRx = new(@"\s+", RxOpts);
    private static readonly Regex SafeTitleRx = new(@"[^\p{L}\p{Nd} ._-]", RxOpts);
    private static readonly Regex SafeFolderRx = new(@"[^\p{L}\p{Nd} ._()-]", RxOpts);
    private static readonly Regex MultiUnderscoreRx = new(@"_+", RxOpts);
    private static readonly Regex TrailingExtRx = new(@"\.(?:mkv|mp4|avi|mov|ts|m4v|webm|wmv|flv)$", RxOpts);
    private static readonly Regex SpecialsRx = new(@"(?:^|[^a-zа-яё0-9])(?:ova|oad|ona|specials?|спэшл[ыа]?|спешл[ыа]?|ова)(?:$|[^a-zа-яё0-9])", RxOpts);

    private static readonly Regex[] NoisePatterns =
    {
        new(@"\[(?=[^\]]*[a-zа-яё])[^\]]*\]", RxOpts),
        new(@"\((?=[^\)]*[a-zа-яё])[^\)]*\)", RxOpts),
        new(@"\{(?=[^\}]*[a-zа-яё])[^\}]*\}", RxOpts),
        new(@"\b\d{3,4}x\d{3,4}\b", RxOpts),
        new(@"\b\d{3,4}(?:p|i)\b", RxOpts),
        new(@"\b(4k|8k|uhd|hdr\d*|sdr|hi10p|10bit|8bit|bd|dvd)\b", RxOpts),
        new(@"\b(web-?dl-?rip|web-?dl|webrip|bd-?rip|bdremux|blu-?ray|hdtv-?rip|hdtv|dvd-?rip|hd-?rip|hd-?tv|dvdscr|sat-?rip|iptv-?rip|tv-?rip|remux|nf|amzn|dsnp|hmax|atvp)\b", RxOpts),
        new(@"\b(x264|x265|h\.?264|h\.?265|hevc(?:10)?|avc|av1|xvid|divx|vp9)\b", RxOpts),
        new(@"\b(aac(?:\d\.\d)?|ac3|dts(?:-?hd)?|truehd|atmos|flac|mp3|opus|eac3|ddp?\d?(?:\.\d)?|5\.1|7\.1|2\.0)\b", RxOpts),
        new(@"\b(rus|eng|jpn|kor|ukr|multi|dub(?:lyazh)?|multi-?sub|sub(?:s)?|vo|original|line|raw|softsub|hardsub)\b", RxOpts),
        new(@"\b(avo|dvo|mvo|proff?(?:essional)?|zakadr\w*|zakadrovyj|odnogolos\w*|dvuhgolos\w*|mnogogolos\w*|licenz\w*|liczenz\w*|hdrezka|lostfilm|cubik|kubik|novafilm|baibako|anilibria|shiza|dreamcast)\b", RxOpts),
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

    private static readonly Regex SxxExxRx = new(@"(?<![a-zа-яё0-9])s(\d{1,2})\s*[\.\-_ ]?\s*e(?:p)?\s*(\d{1,4})(?![a-zа-яё0-9])", RxOpts);
    private static readonly Regex ShortSeasonRx = new(@"(?<![a-zа-яё0-9])s(\d{1,2})(?![a-zа-яё0-9])", RxOpts);
    private static readonly Regex OrdinalWordRx;
    private static readonly Regex OrdinalNumRx = new(@"(\d{1,2})(?:st|nd|rd|th|-?й)\s*(?:season|сезон)", RxOpts);
    private static readonly Regex NxNRx = new(@"(?:^|[^a-zа-яё0-9])(\d{1,2})\s*x\s*(\d{1,4})(?![a-zа-яё0-9])", RxOpts);
    private static readonly Regex LeadingSeasonSepEpRx = new(@"^\s*(\d{1,2})\s*[-–—_]\s*(\d{1,3})(?=\s|[-–—_.]|$)", RxOpts);
    private static readonly Regex EpOnlyKwRx = new(@"(?:^|[^a-zа-яё0-9])(?:ep|episode|эпизод|серия|вып(?:уск)?|№|#)\.?\s*№?\s*(\d{1,4})(?![a-zа-яё0-9])", RxOpts);
    private static readonly Regex EpOnlyStartRx = new(@"^\s*(?:e)?(\d{1,4})\s*[_\-\.\s]", RxOpts);
    private static readonly Regex EpOnlyDashRx = new(@"[\-–—]\s*(\d{1,4})\s*(?:[\-–—]|$)", RxOpts);
    private static readonly Regex EpOnlyTrailingRx = new(@"(?:^|[\s._\-])(\d{1,3})\s*$", RxOpts);
    private static readonly Regex EpOnlyAbsRx = new(@"(?:^|[^a-zа-яё0-9])(?:e)?(0\d{1,3}|\d{3,4})(?![a-zа-яё0-9])", RxOpts);
    private static readonly Regex AnyNumRx = new(@"\d+", RxOpts);

    private static readonly Regex SeasonBeforeRx = new($@"(?<![a-zа-яё0-9])(\d{{1,2}})\s*[\.\-_ ]?\s*(?<![a-zа-яё]){SeasonKw}", RxOpts);
    private static readonly Regex SeasonAfterRx = new($@"(?<![a-zа-яё0-9]){SeasonKw}\.?\s*[\.\-_ ]?\s*№?\s*(\d{{1,2}})", RxOpts);
    private static readonly Regex EpisodeBeforeRx = new($@"(?<![a-zа-яё0-9])(\d{{1,4}})\s*[\.\-_ ]?\s*(?<![a-zа-яё]){EpisodeKw}", RxOpts);
    private static readonly Regex EpisodeAfterRx = new($@"(?<![a-zа-яё0-9]){EpisodeKw}\.?\s*[\.\-_ ]?\s*№?\s*(\d{{1,4}})", RxOpts);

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

    public static string StripVideoExtension(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return string.Empty;
        var s = input.Trim();
        return TrailingExtRx.Replace(s, string.Empty).Trim();
    }

    public static string CleanReleaseJunk(string input)
    {
        var withoutExt = StripVideoExtension(input ?? string.Empty);
        var cleaned = BracketsJunkRx.Replace(withoutExt, string.Empty).Trim();
        return MultiSpaceRx.Replace(cleaned, " ").Trim(' ', '-', '_', '.');
    }

    public static string SanitizeSafeTitle(string input)
    {
        var clean = CleanReleaseJunk(input);
        clean = SafeTitleRx.Replace(clean, string.Empty).Trim();
        clean = MultiSpaceRx.Replace(clean, " ").Trim(' ', '-', '_', '.');
        return string.IsNullOrWhiteSpace(clean) ? "Video" : clean;
    }

    public static string SanitizeFolderName(string input, bool replaceSpacesWithUnderscore, bool preserveUserInput = false)
    {
        var clean = preserveUserInput
            ? StripVideoExtension(input ?? string.Empty)
            : CleanReleaseJunk(input);

        foreach (var c in Path.GetInvalidFileNameChars())
        {
            clean = clean.Replace(c, ' ');
        }

        clean = SafeFolderRx.Replace(clean, string.Empty).Trim();
        clean = MultiSpaceRx.Replace(clean, " ").Trim(' ', '-', '_', '.');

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
        var trimmed = value.TrimStart('0');
        return int.TryParse(string.IsNullOrEmpty(trimmed) ? "0" : trimmed, out var num) ? num : null;
    }

    private static string StripNoise(string input)
    {
        var clean = VersionSuffixRx.Replace(StripVideoExtension(input).ToLowerInvariant(), string.Empty);
        foreach (var p in NoisePatterns)
        {
            clean = p.Replace(clean, " ");
        }

        return MultiSpaceRx.Replace(clean, " ").Trim();
    }

    private static int? FindSeasonInText(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        var t = text.ToLowerInvariant();

        if (SpecialsRx.IsMatch(t)) return 0;

        var ordMatch = OrdinalWordRx.Match(t);
        if (ordMatch.Success && OrdinalMap.TryGetValue(ordMatch.Groups["ord"].Value, out var ordSeason) && IsPlausible(ordSeason, null))
        {
            return ordSeason;
        }

        var onum = OrdinalNumRx.Match(t);
        if (onum.Success)
        {
            var s = ParseInt(onum.Groups[1].Value);
            if (IsPlausible(s, null)) return s;
        }

        var sm = FindKeywordMatch(t, SeasonBeforeRx, SeasonAfterRx);
        if (sm.Success)
        {
            var s = ParseInt(sm.Groups[1].Value);
            if (IsPlausible(s, null)) return s;
        }

        var sShort = ShortSeasonRx.Match(t);
        if (sShort.Success)
        {
            var s = ParseInt(sShort.Groups[1].Value);
            if (IsPlausible(s, null)) return s;
        }

        return null;
    }

    private static int? FindEpisodeOnly(string cleanTitle)
    {
        var m = EpOnlyKwRx.Match(cleanTitle);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyStartRx.Match(cleanTitle);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyDashRx.Match(cleanTitle);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyTrailingRx.Match(cleanTitle);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        m = EpOnlyAbsRx.Match(cleanTitle);
        if (m.Success) return ParseInt(m.Groups[1].Value);

        var nums = AnyNumRx.Matches(cleanTitle);
        if (nums.Count > 0)
        {
            // Prefer the last plausible number so titles like "1917" or "2001" don't swallow episode index
            var candidate = ParseInt(nums[^1].Value);
            if (IsPlausible(null, candidate)) return candidate;
        }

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

    public static (int? Season, int? Episode) ExtractMeta(string filePath, string? torrentTitle = null)
    {
        var fileName = Path.GetFileName(filePath ?? string.Empty);
        var rawStem = StripVideoExtension(fileName);
        var t = VersionSuffixRx.Replace(rawStem.ToLowerInvariant(), string.Empty);
        var cleanTitle = StripNoise(rawStem);

        int? season = null;
        int? episode = null;

        // 1. Explicit S01E01 / s1.e02 / s01ep03 in filename
        var m = SxxExxRx.Match(t);
        if (m.Success)
        {
            var s = ParseInt(m.Groups[1].Value);
            var e = ParseInt(m.Groups[2].Value);
            if (IsPlausible(s, e)) return (s, e);
        }

        // 2. Ordinal season in filename ("Second Season", "2nd Season", "Второй сезон", "3-й сезон")
        var ordMatch = OrdinalWordRx.Match(t);
        if (ordMatch.Success && OrdinalMap.TryGetValue(ordMatch.Groups["ord"].Value, out var ordSeason) && IsPlausible(ordSeason, null))
        {
            season = ordSeason;
            episode = FindEpisodeOnly(cleanTitle);
            return (season, episode);
        }

        var onum = OrdinalNumRx.Match(t);
        if (onum.Success)
        {
            var s = ParseInt(onum.Groups[1].Value);
            if (IsPlausible(s, null))
            {
                return (s, FindEpisodeOnly(cleanTitle));
            }
        }

        // 3. Explicit season/episode keywords in filename
        var se = FindSeasonEpisode(t);
        if ((se.Season.HasValue || se.Episode.HasValue) && IsPlausible(se.Season, se.Episode))
        {
            season = se.Season;
            episode = se.Episode;
        }

        // 4. NxN (1x01, 01x05) on noise-stripped filename
        if (!season.HasValue || !episode.HasValue)
        {
            m = NxNRx.Match(cleanTitle);
            if (m.Success)
            {
                var s = ParseInt(m.Groups[1].Value);
                var e = ParseInt(m.Groups[2].Value);
                if (IsPlausible(s, e)) return (s, e);
            }
        }

        // 5. Keyword fallback on noise-stripped filename
        if (!season.HasValue && !episode.HasValue)
        {
            se = FindSeasonEpisode(cleanTitle);
            if ((se.Season.HasValue || se.Episode.HasValue) && IsPlausible(se.Season, se.Episode))
            {
                season = se.Season;
                episode = se.Episode;
            }
        }

        // 5b. Leading season-episode separator ("1-10 Histories (HD)", "3-01 Meaning", "2_05 Title")
        if (!season.HasValue || !episode.HasValue)
        {
            var lse = LeadingSeasonSepEpRx.Match(rawStem);
            if (lse.Success)
            {
                var ls = ParseInt(lse.Groups[1].Value);
                var le = ParseInt(lse.Groups[2].Value);
                if (ls.HasValue && ls.Value >= 1 && ls.Value <= 30 && le.HasValue && IsPlausible(ls, le))
                {
                    return (ls, le);
                }
            }
        }

        // 6. Episode-only heuristics on clean filename (handles "Мышь - Mouse 01 .mp4", "01.mkv", "Show - 05 - Title.mkv")
        if (!episode.HasValue)
        {
            episode = FindEpisodeOnly(cleanTitle);
        }

        // 7. If season is still unknown, inspect parent directories and torrent title
        if (!season.HasValue)
        {
            var dirPart = Path.GetDirectoryName(filePath ?? string.Empty);
            if (!string.IsNullOrWhiteSpace(dirPart))
            {
                var segments = dirPart.Split(new[] { '/', '\\' }, StringSplitOptions.RemoveEmptyEntries);
                for (var i = segments.Length - 1; i >= 0; i--)
                {
                    var found = FindSeasonInText(segments[i]);
                    if (found.HasValue)
                    {
                        season = found;
                        break;
                    }
                }
            }

            if (!season.HasValue && SpecialsRx.IsMatch(t))
            {
                season = 0;
            }

            if (!season.HasValue && !string.IsNullOrWhiteSpace(torrentTitle))
            {
                season = FindSeasonInText(torrentTitle);
            }
        }

        return (season, episode);
    }

    public static string FormatEpisodeCode(int season, int? episode)
    {
        if (!episode.HasValue) return $"S{season:D2}";
        var epStr = episode.Value >= 100 ? episode.Value.ToString() : $"{episode.Value:D2}";
        return $"S{season:D2}E{epStr}";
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
        IReadOnlyList<StrmSourceFile> selectedFiles,
        int defaultSeason = 1)
    {
        if (defaultSeason < 0 || defaultSeason > 99) defaultSeason = 1;

        var isMovie = requestedKind?.ToLowerInvariant() switch
        {
            "movie" => true,
            "tv" => false,
            _ => selectedFiles.Count >= 1 && selectedFiles.Count <= 3
        };

        var rootPath = isMovie ? moviesRoot : tvShowsRoot;
        var hasCustomFolder = !string.IsNullOrWhiteSpace(customFolderName);
        var rawFolder = hasCustomFolder ? customFolderName! : torrentTitle;
        var folderName = SanitizeFolderName(rawFolder, replaceSpacesWithUnderscore, preserveUserInput: hasCustomFolder);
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
                    strmName = $"{folderName}_pt{partIdx}.strm";
                    partIdx++;
                }
                else
                {
                    strmName = $"{folderName}.strm";
                }
            }
            else
            {
                (season, episode) = ExtractMeta(file.Path, torrentTitle);
                var resolvedSeason = season ?? defaultSeason;
                season = resolvedSeason;

                relDir = resolvedSeason == 0 ? "Specials" : $"Season {resolvedSeason:D2}";
                var epCode = FormatEpisodeCode(resolvedSeason, episode);

                if (episode.HasValue)
                {
                    // Jellyfin's recommended TV naming: Show Name - S01E01.strm
                    strmName = $"{folderName} - {epCode}.strm";
                }
                else
                {
                    strmName = $"{folderName} - {epCode} - {safeTitle}.strm";
                }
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
