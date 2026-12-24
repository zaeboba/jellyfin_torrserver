using Jellyfin.Plugin.TorrServer.Configuration;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.TorrServer;

public class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
    }

    public override string Name => "TorrServer Sync";
    public override Guid Id => Guid.Parse("a7b4c2d1-9e8f-4a3b-8c1d-2e3f4a5b6c7d");
    public override string Description => "Управление TorrServer (локальные и VDS с Basic Auth), прямой экспорт .strm по правилам strm.fish и редактор локальных метаданных/постеров.";

    public static Plugin? Instance { get; private set; }

    public IEnumerable<PluginPageInfo> GetPages()
    {
        return new[]
        {
            new PluginPageInfo
            {
                Name = Name,
                DisplayName = "TorrServer Sync",
                EnableInMainMenu = true,
                MenuIcon = "cloud_download",
                EmbeddedResourcePath = $"{GetType().Namespace}.Configuration.configPage.html"
            }
        };
    }
}
