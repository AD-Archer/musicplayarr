import { jellyfinApi } from './jellyfinApi';
import { MusicItemData } from '../components/library/MusicItem';

export async function fetchJellyfinMusic(url: string, token: string): Promise<MusicItemData[]> {
  // Set up the API instance
  await jellyfinApi.initialize();
  // Optionally override baseUrl/token if needed
  // (for now, assume initialize() loads from AsyncStorage)
  const { Items } = await jellyfinApi.getMusicTracks();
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
}
