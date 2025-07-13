import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import MusicItem, { MusicItemData } from './MusicItem';
import SearchBar from './SearchBar';
import CategorySelector, { MusicCategory } from './CategorySelector';

import { usePlayer } from '../../contexts/PlayerContext';
import { useJellyfin } from '../../contexts/JellyfinContext';
import { createPlaylist, getPlaylists, addTrackToPlaylist } from '../../services/database';
import AddToPlaylistModal from '../../app/library/playlist/AddToPlaylistModal';
import JellyfinApiService from '../../services/jellyfinApi';
interface MusicListProps {
  onPlay?: (item: MusicItemData) => void;
  onAddToQueue?: (item: MusicItemData) => void;
  selectedCategory: MusicCategory;
  onCategoryChange: (category: MusicCategory) => void;
}

export function MusicList({ onPlay, onAddToQueue, selectedCategory: propSelectedCategory, onCategoryChange }: MusicListProps) {
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const [addTrack, setAddTrack] = useState<MusicItemData | null>(null);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const { playTrack } = usePlayer();
  const [selectedCategory, setSelectedCategory] = useState<MusicCategory>(propSelectedCategory || 'all');
  const { fetchMusic, isLoading: jellyfinLoading, error } = useJellyfin();
  const [musicData, setMusicData] = useState<MusicItemData[]>([]);
  // For playlists category, store playlists from DB
  const [playlistsData, setPlaylistsData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [playlistError, setPlaylistError] = useState('');

  // Load data from Jellyfin and playlists from DB
  useEffect(() => {
    const loadMusicData = async () => {
      setIsLoading(true);
      try {
        const tracks = await fetchMusic();
        setMusicData(tracks);
      } catch (e) {
        setMusicData([]);
      } finally {
        setIsLoading(false);
      }
    };
    const loadPlaylists = async () => {
      try {
        const pls = await getPlaylists();
        setPlaylistsData(pls.map((p: any) => ({
          id: p.id.toString(),
          name: p.name,
          type: 'playlist',
        })));
      } catch (e) {
        setPlaylistsData([]);
      }
    };
    loadMusicData();
    loadPlaylists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Show playlists from DB if playlists category is selected
  const filteredData = selectedCategory === 'playlists'
    ? playlistsData.filter((item) =>
        !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : musicData.filter((item) => {
        // Filter by category
        if (selectedCategory !== 'all') {
          const categoryMap: Record<MusicCategory, string[]> = {
            all: [],
            songs: ['song'],
            albums: ['album'],
            artists: ['artist'],
            playlists: ['playlist'],
          };
          if (!categoryMap[selectedCategory].includes(item.type)) {
            return false;
          }
        }
        // Filter by search query
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          return (
            item.name?.toLowerCase().includes(query) ||
            item.artist?.toLowerCase().includes(query) ||
            item.album?.toLowerCase().includes(query)
          );
        }
        return true;
      });

  const handleItemPress = (item: MusicItemData) => {
    if (item.type === 'song') {
      onPlay?.(item);
    } else if (item.type === 'album') {
      // Navigate to album detail screen - use the ID, not the name
      router.push(`/library/album?album=${encodeURIComponent(item.id)}&artist=${encodeURIComponent(item.artist || '')}&albumName=${encodeURIComponent(item.name || '')}`);
    } else if (item.type === 'artist') {
      // Navigate to artist detail screen
      router.push(`/library/artist?artist=${encodeURIComponent(item.name || '')}`);
    } else if (item.type === 'playlist') {
      // Navigate to playlist detail screen
      router.push(`/library/playlist?playlist=${encodeURIComponent(item.name || '')}`);
    }
  };

  const handlePlay = (item: MusicItemData) => {
    playTrack(item);
    onPlay?.(item);
    // Navigate to player if not already there
    router.push('/player');
  };

  const handleMore = (item: MusicItemData) => {
    setAddTrack(item);
    setShowAddToPlaylist(true);
    setAddError('');
  };

  const handleDirectAddToPlaylist = (item: MusicItemData) => {
    setAddTrack(item);
    setShowAddToPlaylist(true);
    setAddError('');
  };

  const handleAlbumAddToPlaylist = async (albumItem: MusicItemData) => {
    if (albumItem.type !== 'album') return;
    
    // Simply set the album as the track to add - the playlist selection will handle the album
    setAddTrack(albumItem);
    setShowAddToPlaylist(true);
    setAddError('');
  };

  const handleArtistAddToPlaylist = async (artistItem: MusicItemData) => {
    if (artistItem.type !== 'artist') return;
    
    // Set the artist as the track to add - the playlist selection will handle the artist
    setAddTrack(artistItem);
    setShowAddToPlaylist(true);
    setAddError('');
  };

  const handleAddToPlaylist = async (playlistId: number) => {
    if (!addTrack) return;
    setAddLoading(true);
    setAddError('');
    try {
      if (addTrack.type === 'album') {
        // Handle album - fetch all tracks and add them
        const jellyfinApi = new JellyfinApiService();
        await jellyfinApi.initialize();
        const albumDetails = await jellyfinApi.fetchAlbumDetails(addTrack.id);
        
        if (albumDetails && albumDetails.songs) {
          // Add each track from the album
          for (const song of albumDetails.songs) {
            const trackData: MusicItemData = {
              id: song.id,
              name: song.title,
              artist: addTrack.artist || 'Unknown Artist',
              album: addTrack.name,
              duration: song.duration,
              type: 'song',
            };
            await addTrackToPlaylist(playlistId, trackData);
          }
          Alert.alert('Success', `All ${albumDetails.songs.length} tracks from "${addTrack.name}" added to playlist!`);
        } else {
          throw new Error('Could not fetch album tracks');
        }
      } else if (addTrack.type === 'artist') {
        // Handle artist - add all songs by this artist
        const artistSongs = musicData.filter(item => 
          item.type === 'song' && 
          item.artist?.toLowerCase() === addTrack.name.toLowerCase()
        );
        
        if (artistSongs.length > 0) {
          for (const song of artistSongs) {
            await addTrackToPlaylist(playlistId, song);
          }
          Alert.alert('Success', `All ${artistSongs.length} songs by "${addTrack.name}" added to playlist!`);
        } else {
          Alert.alert('Info', `No songs found for artist "${addTrack.name}"`);
        }
      } else {
        // Handle single track
        await addTrackToPlaylist(playlistId, addTrack);
        Alert.alert('Success', `"${addTrack.name}" added to playlist!`);
      }
      setShowAddToPlaylist(false);
      setAddTrack(null);
    } catch (e) {
      console.error('Error adding to playlist:', e);
      const itemType = addTrack.type === 'album' ? 'album' : 
                       addTrack.type === 'artist' ? 'artist songs' : 'track';
      setAddError(`Failed to add ${itemType} to playlist`);
      Alert.alert('Error', 'Failed to add to playlist. Please try again.');
    } finally {
      setAddLoading(false);
    }
  };

  const renderItem = ({ item }: { item: MusicItemData }) => (
    <MusicItem
      item={item}
      onPress={handleItemPress}
      onPlay={handlePlay}
      showPlayButton={item.type === 'song'}
      onMore={item.type === 'song' ? handleMore : undefined}
      onAddToPlaylist={item.type === 'song' ? handleDirectAddToPlaylist : 
                      item.type === 'album' ? handleAlbumAddToPlaylist :
                      item.type === 'artist' ? handleArtistAddToPlaylist : undefined}
      onAddToQueue={item.type === 'song' ? onAddToQueue : undefined}
    />
  );

  // Render empty state for FlatList
  const renderEmptyState = () => (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 40,
    }}>
      <Text style={{
        fontSize: 18,
        color: '#888888',
        textAlign: 'center',
      }}>
        {searchQuery ? 'No results found' : 'No music available'}
      </Text>
      <Text style={{
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
        marginTop: 8,
      }}>
        {searchQuery 
          ? 'Try adjusting your search terms' 
          : 'Connect to Jellyfin to see your music library'
        }
      </Text>
    </View>
  );

  // Render loading, error, or list
  if (isLoading || jellyfinLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
        <Text style={{ fontSize: 16, color: '#888888', marginTop: 16 }}>
          {jellyfinLoading ? 'Loading music from Jellyfin...' : 'Loading music...'}
        </Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: 'red' }}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, marginTop: 10 }}>
      <SearchBar
        placeholder="Search songs, albums, artists..."
        onSearch={setSearchQuery}
      />
      <CategorySelector
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      {/* Show Create Playlist button if playlists category is selected */}
      {selectedCategory === 'playlists' && (
        <TouchableOpacity
          style={{
            backgroundColor: '#4ecdc4',
            borderRadius: 8,
            paddingVertical: 10,
            paddingHorizontal: 18,
            alignSelf: 'center',
            marginVertical: 10,
          }}
          onPress={() => {
            setShowCreatePlaylist(true);
            setNewPlaylistName('');
            setPlaylistError('');
          }}
        >
          <Text style={{ color: '#0f1419', fontWeight: '700', fontSize: 16 }}>+ Create Playlist</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        ListHeaderComponent={<View style={{ height: 10 }} />}
        contentContainerStyle={{
          paddingBottom: 100, // Space for tab navigator
        }}
      />
      {/* Create Playlist Modal */}
      <Modal
        visible={showCreatePlaylist}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCreatePlaylist(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: '#1a1a1a', borderRadius: 12, padding: 24, width: '85%' }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Create Playlist</Text>
            <TextInput
              style={{ backgroundColor: '#23272e', color: '#fff', borderRadius: 6, padding: 10, fontSize: 16, marginBottom: 12 }}
              placeholder="Playlist name"
              placeholderTextColor="#888"
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              autoFocus
            />
            {playlistError ? <Text style={{ color: 'red', marginBottom: 8 }}>{playlistError}</Text> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
              <TouchableOpacity onPress={() => setShowCreatePlaylist(false)}>
                <Text style={{ color: '#888', fontSize: 16 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  if (!newPlaylistName.trim()) {
                    setPlaylistError('Playlist name required');
                    return;
                  }
                  try {
                    await createPlaylist(newPlaylistName.trim());
                    // Refresh playlists
                    const pls = await getPlaylists();
                    setPlaylistsData(pls.map((p: any) => ({
                      id: p.id.toString(),
                      name: p.name,
                      type: 'playlist',
                    })));
                    setShowCreatePlaylist(false);
                    setPlaylistError('');
                  } catch (e) {
                    setPlaylistError('Failed to create playlist');
                  }
                }}
                style={{ marginLeft: 12 }}
              >
                <Text style={{ color: '#4ecdc4', fontWeight: '700', fontSize: 16 }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add to Playlist Modal */}
      <AddToPlaylistModal
        visible={showAddToPlaylist}
        onClose={() => { setShowAddToPlaylist(false); setAddTrack(null); setAddError(''); }}
        onSelect={handleAddToPlaylist}
      />
      {addError ? (
        <View style={{ position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' }}>
          <Text style={{ color: 'red', backgroundColor: '#23272e', padding: 8, borderRadius: 8 }}>{addError}</Text>
        </View>
      ) : null}
      </View>
    );
  }



