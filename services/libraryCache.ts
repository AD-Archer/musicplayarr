import { getMusicTracks, getAllAlbums, getAllArtists, getAllPlaylists, saveTracks, saveAlbums, saveArtists, savePlaylists, clearAllData } from './database';
import { MusicItemData } from '../components/library/MusicItem';
import JellyfinApiService from './jellyfinApi';

// Loads all metadata from local cache (SQLite/Drizzle)
export async function loadLibraryFromCache() {
  const [cachedTracks, cachedAlbums, cachedArtists, cachedPlaylists] = await Promise.all([
    getMusicTracks(),
    getAllAlbums(),
    getAllArtists(),
    getAllPlaylists(),
  ]);
  return { tracks: cachedTracks, albums: cachedAlbums, artists: cachedArtists, playlists: cachedPlaylists };
}

// Fetches all metadata from Jellyfin and updates the local cache
export async function syncLibraryCache() {
  const jellyfinApi = new JellyfinApiService();
  await jellyfinApi.initialize();
  // Fetch all metadata from Jellyfin
  const [tracksResp, albumsResp, artistsResp] = await Promise.all([
    jellyfinApi.getMusicTracks(),
    jellyfinApi.getMusicAlbums(),
    jellyfinApi.getMusicArtists(),
  ]);
  // Convert JellyfinItem[] to MusicItemData[]
  const syncedTracks: MusicItemData[] = tracksResp.Items.map(track => ({
    id: track.Id,
    name: track.Name,
    artist: track.Artists?.[0] || track.AlbumArtist || '',
    album: track.Album || '',
    duration: track.RunTimeTicks ? Math.floor(track.RunTimeTicks / 10000000).toString() : undefined,
    type: 'song',
    filePath: undefined,
    artworkUrl: track.AlbumPrimaryImageTag ? jellyfinApi.getImageUrl(track.AlbumId, 'Primary') : undefined,
    imageUrl: track.AlbumPrimaryImageTag ? jellyfinApi.getImageUrl(track.AlbumId, 'Primary') : undefined,
  }));
  const syncedAlbums: MusicItemData[] = albumsResp.Items.map(album => ({
    id: album.Id,
    name: album.Name,
    artist: album.AlbumArtist || album.Artists?.[0] || '',
    type: 'album',
    artworkUrl: album.AlbumPrimaryImageTag ? jellyfinApi.getImageUrl(album.Id, 'Primary') : undefined,
    imageUrl: album.AlbumPrimaryImageTag ? jellyfinApi.getImageUrl(album.Id, 'Primary') : undefined,
  }));
  const syncedArtists: MusicItemData[] = artistsResp.Items.map(artist => ({
    id: artist.Id,
    name: artist.Name,
    type: 'artist',
    artworkUrl: artist.ImageTags?.Primary ? jellyfinApi.getImageUrl(artist.Id, 'Primary') : undefined,
    imageUrl: artist.ImageTags?.Primary ? jellyfinApi.getImageUrl(artist.Id, 'Primary') : undefined,
  }));
  // Playlists: not supported in Jellyfin API v1, so leave as empty array for now
  const syncedPlaylists: MusicItemData[] = [];
  // Save to local cache
  await Promise.all([
    saveTracks(syncedTracks),
    saveAlbums(syncedAlbums),
    saveArtists(syncedArtists),
    savePlaylists(syncedPlaylists),
  ]);
  return { tracks: syncedTracks, albums: syncedAlbums, artists: syncedArtists, playlists: syncedPlaylists };
}

// Clears all cached metadata
export async function clearLibraryCache() {
  await clearAllData();
}
