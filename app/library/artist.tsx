import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Image, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import JellyfinApiService from '../../services/jellyfinApi';
import Icon from '../../components/Icon';
import AddToPlaylistModal from './playlist/AddToPlaylistModal';
import { addTrackToPlaylist } from '../../services/database';
import MusicItem, { MusicItemData } from '../../components/library/MusicItem';
import { usePlayer } from '../../contexts/PlayerContext';
import { fetchJellyfinMusic } from '../../services/fetchJellyfinMusic';

interface ArtistData {
  id: string;
  name: string;
  albums: {
    id: string;
    name: string;
    year?: string;
    imageUrl?: string;
  }[];
  songs: {
    id: string;
    title: string;
    album?: string;
    duration: string;
  }[];
}

export default function ArtistDetailScreen() {
  const { artist } = useLocalSearchParams();
  const router = useRouter();
  
  const [artistData, setArtistData] = useState<ArtistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [artistImageUrl, setArtistImageUrl] = useState<string | null>(null);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<{ id: string; title: string; duration: string; album?: string } | null>(null);
  const [isAddingToPlaylist, setIsAddingToPlaylist] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'albums' | 'songs'>('albums');
  const { playTrack } = usePlayer();

  const artistName = Array.isArray(artist) ? artist[0] : artist;

  useEffect(() => {
    async function loadArtistData() {
      if (!artistName) {
        console.error('Invalid artist name:', artistName);
        setLoading(false);
        return;
      }

      try {
        const jellyfinApi = new JellyfinApiService();
        await jellyfinApi.initialize();
        // Fetch albums and tracks directly from Jellyfin API
        const albumsResponse = await jellyfinApi.getMusicAlbums();
        const tracksResponse = await jellyfinApi.getMusicTracks();

        const albums = albumsResponse.Items.map((item: any) => ({
          id: item.Id,
          name: item.Name,
          artist: item.AlbumArtist || 'Unknown Artist',
          type: 'album' as const,
          imageUrl: jellyfinApi.getImageUrl(item.Id, 'Primary', 300, 300),
        }));

        const tracks = tracksResponse.Items.map((item: any) => ({
          id: item.Id,
          name: item.Name,
          artist: item.AlbumArtist || item.ArtistItems?.[0]?.Name || 'Unknown Artist',
          album: item.Album || 'Unknown Album',
          duration: item.RunTimeTicks ? `${Math.floor(item.RunTimeTicks / 10000000 / 60)}:${String(Math.floor((item.RunTimeTicks / 10000000) % 60)).padStart(2, '0')}` : undefined,
          type: 'song' as const,
        }));

        const allMusic = [...albums, ...tracks];
        // Filter albums and songs by this artist
        const artistAlbums = allMusic.filter((item: any) =>
          item.type === 'album' &&
          item.artist?.toLowerCase() === artistName.toLowerCase()
        );
        const artistSongs = allMusic.filter((item: any) =>
          item.type === 'song' &&
          item.artist?.toLowerCase() === artistName.toLowerCase()
        );
        // Find artist ID from first item (for potential artist image)
        const artistId = artistAlbums[0]?.id || artistSongs[0]?.id;
        const artistData: ArtistData = {
          id: artistId || '',
          name: artistName,
          albums: artistAlbums.map((album: any) => ({
            id: album.id,
            name: album.name,
            imageUrl: album.imageUrl
          })),
          songs: artistSongs.map((song: any) => ({
            id: song.id,
            title: song.name,
            album: song.album,
            duration: song.duration || ''
          }))
        };
        setArtistData(artistData);
        // Try to get artist image (might not be available for all artists)
        if (artistId) {
          try {
            const imageUrl = jellyfinApi.getImageUrl(artistId, 'Primary', 400, 400);
            setArtistImageUrl(imageUrl);
          } catch (e) {
            // Artist image might not be available
            console.log('Artist image not available');
          }
        }
      } catch (error) {
        console.error('Failed to fetch artist data:', error);
        setArtistData(null);
      } finally {
        setLoading(false);
      }
    }
    loadArtistData();
  }, [artistName]);

  const handleAddTrackToPlaylist = (track: { id: string; title: string; duration: string; album?: string }) => {
    setSelectedTrack(track);
    setAddToPlaylistModalVisible(true);
  };

  const handleAddAllSongsToPlaylist = () => {
    if (!artistData || artistData.songs.length === 0) return;
    setSelectedTrack(null); // null means add all songs
    setAddToPlaylistModalVisible(true);
  };

  const handlePlaylistSelect = async (playlistId: number) => {
    if (!artistData) return;
    
    setIsAddingToPlaylist(true);
    try {
      if (selectedTrack) {
        // Add single track
        const trackData = {
          id: selectedTrack.id,
          name: selectedTrack.title,
          artist: artistName as string,
          album: selectedTrack.album || 'Unknown Album',
          duration: selectedTrack.duration,
          type: 'song' as const,
        };
        
        await addTrackToPlaylist(playlistId, trackData);
        Alert.alert('Success', `"${selectedTrack.title}" added to playlist!`);
      } else {
        // Add all artist songs
        for (const song of artistData.songs) {
          const trackData = {
            id: song.id,
            name: song.title,
            artist: artistName as string,
            album: song.album || 'Unknown Album',
            duration: song.duration,
            type: 'song' as const,
          };
          
          await addTrackToPlaylist(playlistId, trackData);
        }
        Alert.alert('Success', `All ${artistData.songs.length} songs by ${artistName} added to playlist!`);
      }
    } catch (error) {
      console.error('Error adding to playlist:', error);
      Alert.alert('Error', 'Failed to add to playlist. Please try again.');
    } finally {
      setIsAddingToPlaylist(false);
      setAddToPlaylistModalVisible(false);
      setSelectedTrack(null);
    }
  };

  const handleAlbumPress = (album: { id: string; name: string }) => {
    router.push(`/library/album?album=${encodeURIComponent(album.id)}&artist=${encodeURIComponent(artistName)}&albumName=${encodeURIComponent(album.name)}`);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
      </View>
    );
  }

  if (!artistData) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 18 }}>Artist not found.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 8,
        backgroundColor: '#0f1419',
        borderBottomWidth: 1,
        borderBottomColor: '#23272e',
        minHeight: 60,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 8 }}>
            <Icon name="arrow-back" size={24} color="#4ecdc4" />
          </TouchableOpacity>
          <Icon name="library" size={24} color="#4ecdc4" />
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: 0.5 }}>Music Library</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ padding: 20 }}>
          {/* Artist Info Section */}
          <View style={{ alignItems: 'center', marginBottom: 30 }}>
            <View style={{
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: '#2a2a2a',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}>
              {artistImageUrl ? (
                <Image
                  source={{ uri: artistImageUrl }}
                  style={{
                    width: 200,
                    height: 200,
                    borderRadius: 100,
                  }}
                  resizeMode="cover"
                />
              ) : (
                <Icon name="person" size={80} color="#888888" />
              )}
            </View>

            <Text style={{ 
              color: '#fff', 
              fontSize: 32, 
              fontWeight: '700', 
              textAlign: 'center',
              marginBottom: 8,
              lineHeight: 36,
            }}>
              {artistName}
            </Text>
            
            <Text style={{ 
              color: '#888', 
              fontSize: 16, 
              textAlign: 'center',
              marginBottom: 8,
            }}>
              {artistData.albums.length} album{artistData.albums.length !== 1 ? 's' : ''} • {artistData.songs.length} song{artistData.songs.length !== 1 ? 's' : ''}
            </Text>

            {/* Add All Songs to Playlist Button */}
            {artistData.songs.length > 0 && (
              <TouchableOpacity
                onPress={handleAddAllSongsToPlaylist}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#4ecdc4',
                  borderRadius: 12,
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  marginTop: 16,
                  gap: 8,
                }}
              >
                <Icon name="add" size={20} color="#ffffff" />
                <Text style={{ 
                  color: '#ffffff', 
                  fontSize: 16, 
                  fontWeight: '600',
                }}>
                  Add All Songs to Playlist
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Tab Selector */}
          <View style={{
            flexDirection: 'row',
            backgroundColor: '#1a1a1a',
            borderRadius: 12,
            padding: 4,
            marginBottom: 20,
          }}>
            <TouchableOpacity
              onPress={() => setSelectedTab('albums')}
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                backgroundColor: selectedTab === 'albums' ? '#4ecdc4' : 'transparent',
              }}
            >
              <Text style={{
                color: selectedTab === 'albums' ? '#ffffff' : '#888888',
                fontSize: 16,
                fontWeight: '600',
                textAlign: 'center',
              }}>
                Albums ({artistData.albums.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedTab('songs')}
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                backgroundColor: selectedTab === 'songs' ? '#4ecdc4' : 'transparent',
              }}
            >
              <Text style={{
                color: selectedTab === 'songs' ? '#ffffff' : '#888888',
                fontSize: 16,
                fontWeight: '600',
                textAlign: 'center',
              }}>
                Songs ({artistData.songs.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content based on selected tab */}
          {selectedTab === 'albums' ? (
            <View>
              <Text style={{ 
                color: '#fff', 
                fontSize: 20, 
                fontWeight: '700', 
                marginBottom: 16,
              }}>
                Albums
              </Text>
              
              {artistData.albums.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                  <Text style={{ color: '#888', fontSize: 16 }}>No albums found</Text>
                </View>
              ) : (
                artistData.albums.map((album) => (
                  <TouchableOpacity
                    key={album.id}
                    onPress={() => handleAlbumPress(album)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: '#1a1a1a',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 12,
                    }}
                  >
                    <View style={{
                      width: 50,
                      height: 50,
                      borderRadius: 8,
                      backgroundColor: '#2a2a2a',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 16,
                    }}>
                      {album.imageUrl ? (
                        <Image
                          source={{ uri: album.imageUrl }}
                          style={{
                            width: 50,
                            height: 50,
                            borderRadius: 8,
                          }}
                          resizeMode="cover"
                        />
                      ) : (
                        <Icon name="disc" size={24} color="#888888" />
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ 
                        color: '#fff', 
                        fontSize: 16, 
                        fontWeight: '600',
                        marginBottom: 4,
                      }}>
                        {album.name}
                      </Text>
                      <Text style={{ 
                        color: '#b0b0b0', 
                        fontSize: 14,
                      }}>
                        Album
                      </Text>
                    </View>

                    <Icon name="chevron-forward" size={20} color="#888888" />
                  </TouchableOpacity>
                ))
              )}
            </View>
          ) : (
            <View>
              <Text style={{ 
                color: '#fff', 
                fontSize: 20, 
                fontWeight: '700', 
                marginBottom: 16,
              }}>
                Songs
              </Text>
              
              {artistData.songs.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                  <Text style={{ color: '#888', fontSize: 16 }}>No songs found</Text>
                </View>
              ) : (
                artistData.songs.map((song) => (
                  <View
                    key={song.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: '#1a1a1a',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 12,
                    }}
                  >
                    <View style={{
                      width: 50,
                      height: 50,
                      borderRadius: 8,
                      backgroundColor: '#2a2a2a',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 16,
                    }}>
                      <Icon name="musical-note" size={24} color="#888888" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ 
                        color: '#fff', 
                        fontSize: 16, 
                        fontWeight: '600',
                        marginBottom: 4,
                      }}>
                        {song.title}
                      </Text>
                      <Text style={{ 
                        color: '#b0b0b0', 
                        fontSize: 14,
                        marginBottom: 2,
                      }}>
                        {song.album || 'Unknown Album'}
                      </Text>
                      {song.duration && (
                        <Text style={{ 
                          color: '#888888', 
                          fontSize: 12,
                        }}>
                          {song.duration}
                        </Text>
                      )}
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <TouchableOpacity
                        onPress={() => handleAddTrackToPlaylist(song)}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: '#2a2a2a',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon name="add" size={16} color="#4ecdc4" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          backgroundColor: '#4ecdc4',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon name="play" size={18} color="#ffffff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add to Playlist Modal */}
      <AddToPlaylistModal
        visible={addToPlaylistModalVisible}
        onClose={() => {
          setAddToPlaylistModalVisible(false);
          setSelectedTrack(null);
        }}
        onSelect={handlePlaylistSelect}
      />
    </View>
  );
}
