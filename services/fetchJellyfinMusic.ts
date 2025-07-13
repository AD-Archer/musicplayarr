import JellyfinApiService from './jellyfinApi';
import { MusicItemData } from '../components/library/MusicItem';

const jellyfinApi = new JellyfinApiService();

export default jellyfinApi;

export async function fetchJellyfinMusic(url: string, token: string): Promise<MusicItemData[]> {
  console.log('[fetchJellyfinMusic] called with:', { url, token });
  await jellyfinApi.initialize();
  try {
    const albumsResponse = await jellyfinApi.getMusicAlbums();
    const tracksResponse = await jellyfinApi.getMusicTracks();

    const albums = albumsResponse.Items.map((item: any) => ({
      id: item.Id,
      name: item.Name,
      artist: item.AlbumArtist || 'Unknown Artist',
      album: item.Name,
      type: 'album' as 'album',
      imageUrl: item.ImageTags.Primary
        ? `${url}/Items/${item.Id}/Images/Primary?maxWidth=300&tag=${item.ImageTags.Primary}&quality=90`
        : undefined,
      artworkUrl: item.ImageTags.Primary
        ? `${url}/Items/${item.Id}/Images/Primary?maxWidth=300&tag=${item.ImageTags.Primary}&quality=90`
        : undefined,
    }));

    const tracks = tracksResponse.Items.map((item: any) => ({
      id: item.Id,
      name: item.Name,
      artist: item.Artists?.[0] || 'Unknown Artist',
      album: item.Album || 'Unknown Album',
      duration: item.RunTimeTicks ? String(Math.round(item.RunTimeTicks / 10000)) : undefined, // ms as string
      type: 'song' as 'song',
      imageUrl: item.AlbumPrimaryImageTag
        ? `${url}/Items/${item.AlbumId}/Images/Primary?maxWidth=300&tag=${item.AlbumPrimaryImageTag}&quality=90`
        : undefined,
      artworkUrl: item.AlbumPrimaryImageTag
        ? `${url}/Items/${item.AlbumId}/Images/Primary?maxWidth=300&tag=${item.AlbumPrimaryImageTag}&quality=90`
        : undefined,
    }));

    // Extract unique artists from albums and tracks with their images
    const artistMap = new Map<string, { name: string; imageUrl?: string }>();
    
    // Get artists from albums (prefer album art as artist image)
    albums.forEach(album => {
      if (album.artist && album.artist !== 'Unknown Artist') {
        const artistKey = album.artist.toLowerCase();
        if (!artistMap.has(artistKey)) {
          artistMap.set(artistKey, {
            name: album.artist,
            imageUrl: album.imageUrl // Use album art as artist image
          });
        }
      }
    });
    
    // Get artists from tracks (only if not already in map)
    tracks.forEach(track => {
      if (track.artist && track.artist !== 'Unknown Artist') {
        const artistKey = track.artist.toLowerCase();
        if (!artistMap.has(artistKey)) {
          artistMap.set(artistKey, {
            name: track.artist,
            imageUrl: track.imageUrl // Use track's album art as artist image
          });
        }
      }
    });

    // Create artist items
    const artists = Array.from(artistMap.values()).map(artistInfo => ({
      id: `artist-${artistInfo.name.toLowerCase().replace(/\s+/g, '-')}`,
      name: artistInfo.name,
      artist: artistInfo.name,
      type: 'artist' as 'artist',
      imageUrl: artistInfo.imageUrl, // Now includes album art as artist image
    }));

    return [...albums, ...tracks, ...artists];
  } catch (e: any) {
    console.log('[fetchJellyfinMusic] error:', e);
    throw new Error(e.message || 'Failed to fetch music data from Jellyfin.');
  }
}
