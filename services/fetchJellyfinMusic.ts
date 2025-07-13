import { jellyfinApi } from './jellyfinApi';
import { MusicItemData } from '../components/library/MusicItem';

export async function fetchJellyfinMusic(url: string, token: string): Promise<MusicItemData[]> {
  console.log('[fetchJellyfinMusic] called with:', { url, token });
  await jellyfinApi.initialize();
  try {
    const { Items } = await jellyfinApi.getMusicTracks();
    console.log('[fetchJellyfinMusic] getMusicTracks returned:', Items?.length, 'items');
    if (!Items || !Array.isArray(Items)) {
      throw new Error('Jellyfin API returned no items. Please check your server connection and user permissions.');
    }
    return Items.map((item: any) => ({
      id: item.Id,
      name: item.Name,
      artist: item.Artists?.[0] || item.AlbumArtist || 'Unknown Artist',
      album: item.Album || 'Unknown Album',
      duration: item.RunTimeTicks ? String(Math.round(item.RunTimeTicks / 10000)) : undefined, // ms as string
      type: 'song',
      filePath: undefined,
      imageUrl: item.AlbumPrimaryImageTag
        ? `${url}/Items/${item.AlbumId}/Images/Primary?maxWidth=300&tag=${item.AlbumPrimaryImageTag}&quality=90`
        : undefined,
      artworkUrl: item.AlbumPrimaryImageTag
        ? `${url}/Items/${item.AlbumId}/Images/Primary?maxWidth=300&tag=${item.AlbumPrimaryImageTag}&quality=90`
        : undefined,
    }));
  } catch (e: any) {
    console.log('[fetchJellyfinMusic] error:', e);
    throw new Error(e.message || 'Failed to fetch music tracks from Jellyfin.');
  }
}
