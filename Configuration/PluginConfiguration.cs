using MediaBrowser.Model.Plugins;

namespace Jellyfin.Plugin.TorrServer.Configuration;

public class TorrServerNode
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Name { get; set; } = "Main TorrServer";
    public string Url { get; set; } = "http://127.0.0.1:8090";
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public bool Enabled { get; set; } = true;
    public string MoviesPath { get; set; } = "/media/movie";
    public string TvShowsPath { get; set; } = "/media/tvshow";
    public bool EmbedAuthInStrm { get; set; } = true;
}

public class PluginConfiguration : BasePluginConfiguration
{
    public List<TorrServerNode> Servers { get; set; } = new();
    public bool AutoScanLibrary { get; set; } = true;
    public string DefaultMoviesPath { get; set; } = "/media/movie";
    public string DefaultTvShowsPath { get; set; } = "/media/tvshow";
    public string LetterboxdUsername { get; set; } = "official";
    public bool MakeGroupWritable { get; set; } = true;
    public string FileOwnerUid { get; set; } = string.Empty;
    public string FileOwnerGid { get; set; } = string.Empty;
}
