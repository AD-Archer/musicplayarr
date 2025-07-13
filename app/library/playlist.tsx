import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router, useRouter } from 'expo-router';
import { getPlaylistTracks, removeTrackFromPlaylist, getPlaylists } from '../../services/database';
import PlaylistTrackItem from './playlist/PlaylistTrackItem';
import { usePlayer } from '../../contexts/PlayerContext';
import { MusicItemData } from '../../components/library/MusicItem';
import Icon from '../../components/Icon';
import JellyfinApiService, { JellyfinItem } from '../../services/jellyfinApi';

type PlaylistTrack = {
  id: number;
  playlistId: number;
  trackId: string;
  trackName: string;
  artist: string;
  album: string | null;
  duration: string | null;
  addedAt: string;
  sortOrder: number;
  artworkUrl?: string | null;
};

type Playlist = {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function PlaylistDetailScreen() {
  const { playlist: playlistName } = useLocalSearchParams();
  const router = useRouter();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [tracks, setTracks] = useState<PlaylistTrack[]>([]);
  const [albums, setAlbums] = useState<JellyfinItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { playTrack } = usePlayer();

  const fetchPlaylistData = useCallback(async () => {
    if (!playlistName) {
      setError('Playlist name not provided.');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const allPlaylists = await getPlaylists();
      const currentPlaylist = allPlaylists.find(p => p.name === playlistName);

      if (currentPlaylist) {
        setPlaylist(currentPlaylist as Playlist);
        const playlistTracks = await getPlaylistTracks(currentPlaylist.id);
        setTracks(playlistTracks as PlaylistTrack[]);
      } else {
        setError(`Playlist "${playlistName}" not found.`);
      }
    } catch (e) {
      setError('Failed to load playlist data.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [playlistName]);

  const fetchAlbums = useCallback(async () => {
    const jellyfinApi = new JellyfinApiService();
    try {
      console.log('Fetching albums...');
      const albumData = await jellyfinApi.getMusicAlbums();
      console.log('Album Data:', albumData);
      if (albumData && albumData.Items) {
        setAlbums(albumData.Items);
      } else {
        console.error('No albums found in response:', albumData);
        setAlbums([]);
      }
    } catch (error) {
      console.error('Failed to fetch albums:', error);
      setAlbums([]);
    }
  }, []);

  useEffect(() => {
    fetchPlaylistData();
    fetchAlbums();
  }, [fetchPlaylistData, fetchAlbums]);

  const handlePlayTrack = (track: PlaylistTrack) => {
    const musicItem: MusicItemData = {
      id: track.trackId,
      name: track.trackName,
      artist: track.artist,
      album: track.album || undefined,
      duration: track.duration || undefined,
      type: 'song',
      artworkUrl: track.artworkUrl || undefined,
    };
    playTrack(musicItem);
    router.push('/player');
  };

  const handleRemoveTrack = async (trackId: number) => {
    if (!playlist) return;

    try {
      await removeTrackFromPlaylist(trackId);
      setTracks(prevTracks => prevTracks.filter(t => t.id !== trackId));
    } catch (e) {
      Alert.alert('Error', 'Failed to remove track from playlist.');
      console.error(e);
    }
  };

  const renderTrack = ({ item }: { item: PlaylistTrack }) => (
    <PlaylistTrackItem
      track={{
        ...item,
        album: item.album ?? undefined,
        duration: item.duration ?? undefined,
        artworkUrl: item.artworkUrl ?? undefined,
      }}
      onPlay={() => handlePlayTrack(item)}
      onRemove={() => handleRemoveTrack(item.id)}
    />
  );

  const renderAlbum = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#23272e' }}
      onPress={() => router.push(`/library/album?album=${item.Name}`)}
    >
      <Text style={{ color: '#fff', fontSize: 18 }}>{item.Name}</Text>
      <Text style={{ color: '#aaa', fontSize: 14 }}>{item.Artists?.join(', ')}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f1419' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f1419' }}>
        <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: '#4ecdc4', fontSize: 16 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
      <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#23272e', flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: 'bold' }}>{playlist?.name}</Text>
          <Text style={{ color: '#aaa', fontSize: 14 }}>{tracks.length} songs</Text>
        </View>
      </View>
      <FlatList
        data={albums}
        renderItem={renderAlbum}
        keyExtractor={(item) => item.Id.toString()}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Text style={{ color: '#888', fontSize: 16 }}>No albums found.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}
