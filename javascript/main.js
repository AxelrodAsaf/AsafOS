import { defaultResumePdfUrl } from "./config.js";
import { fetchApi, fetchBackend, fetchGoodreadsWidgets } from "./services/api.js";
import { initializeAdmin } from "./features/admin.js";
import { initializeTileReflow } from "./layout/reflow.js";
import { updateGitHubCard } from "./features/github.js";
import {
  updateSpotifyArtists,
  updateSpotifyHero,
  updateSpotifySongsList
} from "./features/spotify.js";
import {
  updateGoodreadsCurrentBook,
  updateGoodreadsRatedBooks
} from "./features/goodreads.js";
import { updateNews } from "./features/news.js";
import { updateResumeTile } from "./features/resume.js";
import { buildMap } from "./features/maps.js";
import {
  updateStravaActivityTile,
  updateStravaTile
} from "./features/strava.js";
import { initializeTheme } from "./features/theme.js";
import { initializeCarousel } from "./features/gallery.js";
import { initializeAudioPlayer } from "./features/audio.js";
import { loadTiles } from "./features/loading.js";
import { initializeAutoScroll } from "./features/autoscroll.js";
import { initializeTileDrag } from "./features/drag.js";

document.addEventListener("DOMContentLoaded", () => {
  const maps = [];
  let mapConfig;
  const isDark = () => document.body.classList.contains("dark");

  initializeAdmin();
  initializeTheme(maps, () => mapConfig);
  initializeCarousel();
  initializeAudioPlayer();
  updateResumeTile(defaultResumePdfUrl);
  initializeTileReflow();
  initializeTileDrag();

  const config = fetchBackend("Site configuration", "/api/config").catch(() => null);

  loadTiles(["map-seattle-tile", "map-herzliya-tile"], async () => {
    const settings = await config;
    if (settings?.resumePdfUrl) updateResumeTile(settings.resumePdfUrl);
    mapConfig = settings?.map;
    for (const [id, coords, zoom] of [
      ["map-seattle", [47.6252, -122.2021], 9.5],
      ["map-herzliya", [32.1663, 34.8436], 11.5]
    ]) {
      const map = buildMap(id, coords, zoom, mapConfig, isDark());
      if (map) maps.push(map);
      else document.getElementById(`${id}-tile`).hidden = true;
    }
  });

  loadTiles(["spotify-songs-tile", "spotify-songs-list"], async () => {
    const songs = await fetchBackend("Spotify recent songs", "/api/spotify/recent-songs?limit=50", "./recentSongs.json");
    if (!songs.length) {
      document.getElementById("spotify-songs-tile").hidden = true;
      document.getElementById("spotify-songs-list").hidden = true;
      return;
    }
    updateSpotifyHero(songs[0]);
    updateSpotifySongsList(songs);
    initializeAutoScroll("spotify-songs-scroll-container", 0.3);
  });

  loadTiles(["spotify-artists-tile"], async () => {
    updateSpotifyArtists(await fetchBackend("Spotify top artists", "/api/spotify/top-artists?limit=20", "./topArtists.json"));
    initializeAutoScroll("spotify-artists-container", 0.22);
  });

  loadTiles(["news-list"], async () => {
    updateNews(await fetchBackend("N12 news", "/api/news/n12", "./newsArticles.json"));
    initializeAutoScroll("news-scroll-container", 0.25);
  });

  loadTiles(["goodreads-current-tile"], async () => {
    const books = await fetchGoodreadsWidgets("currently-reading");
    updateGoodreadsCurrentBook(books?.currentBook);
  });

  loadTiles(["goodreads-ratings-tile"], async () => {
    const books = await fetchGoodreadsWidgets("read");
    updateGoodreadsRatedBooks(books?.ratedBooks);
    if ((books?.ratedBooks?.length ?? 0) > 5) {
      initializeAutoScroll("goodreads-ratings-scroll-container", 0.24);
    }
  });

  loadTiles(["strava-tile"], async () => {
    const [run, settings] = await Promise.all([
      fetchBackend("Strava latest run", "/api/strava/latest-run"), config
    ]);
    const map = updateStravaTile(run, settings?.map, isDark());
    if (map) maps.push(map);
    else document.getElementById("strava-tile").hidden = true;
  });

  loadTiles(["strava-activity-tile"], async () => {
    const activity = await fetchBackend("Strava latest activity", "/api/strava/latest-non-run");
    updateStravaActivityTile(activity);
  });

  loadTiles(["discogs-tile", "discogs-tile-tall"], async () => {
    const path = "/api/discogs/collection?limit=100";
    const local = ["localhost", "127.0.0.1"].includes(location.hostname);
    const releases = local && window.ASAFOS_BACKEND_URL == null
      ? await fetchApi("Discogs collection", "http://127.0.0.1:3002" + path)
      : await fetchBackend("Discogs collection", path);
    if (!Array.isArray(releases) || releases.length === 0) throw new Error("No Discogs releases were returned.");
    const artistCollator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
    const sortedReleases = releases.map(release => ({
      ...release,
      artist: (release.artist ?? "").replace(/\s+\(\d+\)(?=,|$)/g, "")
    })).sort((a, b) => artistCollator.compare(
      a.artist.replace(/^the\s+/i, ""), b.artist.replace(/^the\s+/i, "")
    ) || artistCollator.compare(a.title, b.title));
    [
      ["discogs-tile", "discogs-list"],
      ["discogs-tile-tall", "discogs-list-tall"]
    ].forEach(([tileId, listId]) => {
      document.getElementById(tileId).hidden = false;
      const list = document.getElementById(listId);
      list.replaceChildren(...sortedReleases.map(release => {
        const item = document.createElement("a");
        item.className = "discogs-item";
        item.href = release.url;
        item.target = "_blank";
        item.rel = "noreferrer";
        const image = new Image();
        image.src = release.cover;
        image.alt = "";
        const details = document.createElement("span");
        const title = document.createElement("strong");
        title.textContent = release.title;
        const artist = document.createElement("small");
        artist.textContent = [release.artist, release.year].filter(Boolean).join(" · ");
        details.append(title, artist);
        item.append(image, details);
        return item;
      }));
      initializeAutoScroll(listId, 0.2);
    });
  });

  updateGitHubCard();
});
