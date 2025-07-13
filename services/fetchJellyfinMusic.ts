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

    return [...albums, ...tracks];
  } catch (e: any) {
    console.log('[fetchJellyfinMusic] error:', e);
    throw new Error(e.message || 'Failed to fetch music data from Jellyfin.');
  }
}
