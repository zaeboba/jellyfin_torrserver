# Jellyfin TorrServer Sync

Плагин для **Jellyfin**, который позволяет управлять раздачами на одном или нескольких серверах **TorrServer** прямо из веб-интерфейса Jellyfin, экспортировать их в `.strm` для медиатеки и редактировать локальные метаданные (`.nfo`, постеры, фанарты).

## Возможности

- **Несколько TorrServer-узлов:** добавление, переключение и проверка доступности (`/echo`) с поддержкой HTTP Basic Auth (`--httpauth`).
- **Управление торрентами:** просмотр списка раздач с поиском по названию/хешу, добавление по `magnet`-ссылке или загрузка `.torrent`-файла (включая drag-and-drop), удаление раздач с TorrServer.
- **Экспорт в `.strm` с предпросмотром дерева:**
  - автоматическое определение типа контента (1–3 видеофайла — фильм, 4 и более — сериал) или ручной выбор;
  - выборочный экспорт отдельных файлов из торрента;
  - настройка имени папки, замена пробелов на `_`, перезапись существующих `.strm`;
  - опциональное вшивание `логин:пароль` в ссылку внутри `.strm` (удобно для удалённого VDS);
  - индикация раздач, уже экспортированных в медиатеку.
- **Локальные метаданные:** создание `movie.nfo` / `tvshow.nfo` (название, оригинальное название, год, рейтинг, жанры, описание) и загрузка `poster` / `fanart` прямо при экспорте.
- **Редактор локальной медиатеки STRM:** сканирование папок с `.strm`, фильтрация (фильмы/сериалы), редактирование `.nfo`, замена постеров/фанартов, правка ссылок внутри `.strm` и удаление папок с диска.
- **Автосканирование Jellyfin:** автоматический запуск обновления медиатеки после экспорта или редактирования.

## Требования

- Сервер **Jellyfin** (10.10.x и выше; для 10.11+ / .NET 9 см. секцию сборки).
- Доступный с сервера Jellyfin экземпляр **TorrServer**.
- Права на запись у процесса Jellyfin в выбранные папки для `.strm` (например, `/media/movie` и `/media/tvshow`).

## Установка

### 1. Онлайн через репозиторий плагинов Jellyfin (рекомендуется)

Сборка не требуется — плагин устанавливается и обновляется прямо из веб-интерфейса Jellyfin:

1. В Jellyfin откройте **Панель управления → Плагины → Репозитории** (вкладка сверху или значок шестерёнки) и нажмите **«+»**.
2. Заполните поля:
   - **Название репозитория:** `TorrServer Sync`
   - **URL репозитория:**
     ```text
     [https://raw.githubusercontent.com/zaeboba/jellyfin_torrserver/main/manifest.json](https://raw.githubusercontent.com/zaeboba/jellyfin_torrserver/main/manifest.json)
     ```
3. Нажмите **Сохранить**.
4. Перейдите на вкладку **Каталог** (при необходимости обновите страницу `Ctrl+Shift+R`), найдите **TorrServer Sync** в категории **General**, выберите последнюю версию и нажмите **Установить**.
5. Перезапустите Jellyfin.

### 2. Ручная установка из готового релиза

1. Скачайте архив `Jellyfin.Plugin.TorrServer_*.zip` со страницы [Releases](https://github.com/zaeboba/jellyfin_torrserver/releases).
2. Распакуйте `Jellyfin.Plugin.TorrServer.dll` в папку плагинов Jellyfin (например, `<jellyfin-config>/plugins/TorrServerSync/`).
3. Перезапустите Jellyfin.

### 3. Сборка из исходников

Требуется [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0):

```bash
git clone [https://github.com/zaeboba/jellyfin_torrserver.git](https://github.com/zaeboba/jellyfin_torrserver.git)
cd jellyfin_torrserver
dotnet publish Jellyfin.Plugin.TorrServer.csproj -c Release -o publish
```

*(Для Jellyfin 10.11+ обновите в `Jellyfin.Plugin.TorrServer.csproj` `TargetFramework` на `net9.0` и версии пакетов `Jellyfin.Controller` / `Jellyfin.Model` на `10.11.*`.)*

Скопируйте `publish/Jellyfin.Plugin.TorrServer.dll` в каталог `plugins/TorrServerSync/` вашего сервера Jellyfin и перезапустите сервер.

## Настройка

1. Откройте **Панель управления → Плагины → TorrServer Sync**.
2. Перейдите на вкладку **«Настройки серверов»** и нажмите **«+ Добавить TorrServer»**.
3. Укажите URL вашего TorrServer (например, `http://192.168.1.10:8090`), при необходимости логин/пароль и пути на сервере Jellyfin для фильмов и сериалов.
4. Нажмите **«Проверить alive»**, чтобы убедиться, что сервер Jellyfin видит TorrServer, затем нажмите **«Сохранить настройки»**.
5. Добавьте указанные папки для фильмов и сериалов в обычные медиатеки Jellyfin.

## Структура проекта

- `Plugin.cs` — регистрация плагина и страницы конфигурации.
- `Api/TorrServerController.cs` — REST API прокси к TorrServer, генератор `.strm`/`.nfo`, работа с локальной библиотекой и раздача фронтенд-модуля.
- `Services/StrmParser.cs` — разбор структуры файлов и построение дерева `.strm`.
- `Configuration/configPage.html` и `Configuration/app.js` — веб-интерфейс плагина (ES-модуль, встроенный в сборку как `EmbeddedResource`).
- `Configuration/PluginConfiguration.cs` — модель настроек плагина.
- `manifest.json` — манифест репозитория плагинов для установки через каталог Jellyfin.

## Лицензия

См. файл [LICENSE](LICENSE).
