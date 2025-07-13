import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Image, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import JellyfinApiService from '../../services/jellyfinApi';
import Icon from '../../components/Icon';
import AddToPlaylistModal from './playlist/AddToPlaylistModal';
import { addTrackToPlaylist } from '../../services/database';

export default function AlbumDetailScreen() {
  const { album, artist, albumName } = useLocalSearchParams();
  console.log('useLocalSearchParams:', { album, artist, albumName });

  const router = useRouter();
  const [albumDetails, setAlbumDetails] = useState<{ name: string; songs: { id: string; title: string; duration: string }[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [albumArtUrl, setAlbumArtUrl] = useState<string | null>(null);
  const [addToPlaylistModalVisible, setAddToPlaylistModalVisible] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<{ id: string; title: string; duration: string } | null>(null);
  const [isAddingToPlaylist, setIsAddingToPlaylist] = useState(false);

  const albumId = Array.isArray(album) ? album[0] : album;
  const displayAlbumName = Array.isArray(albumName) ? albumName[0] : albumName;
  console.log('Derived albumId:', albumId);

  useEffect(() => {
    async function loadAlbumDetails() {
      const jellyfinApi = new JellyfinApiService();
      if (!albumId) {
        console.error('Invalid albumId:', albumId);
        setLoading(false);
        return;
      }
      console.log('Album ID:', albumId);
      try {
        await jellyfinApi.initialize();
        const details = await jellyfinApi.fetchAlbumDetails(albumId);
        console.log('API Response:', details);
        if (!details || !details.name || !details.songs) {
          console.error('Invalid response from fetchAlbumDetails:', details);
          setAlbumDetails(null);
        } else {
          console.log('Album Details:', details);
          setAlbumDetails(details);
          // Generate album art URL
          if (albumId) {
            const artUrl = jellyfinApi.getImageUrl(albumId, 'Primary', 400, 400);
            setAlbumArtUrl(artUrl);
          }
        }
      } catch (error) {
        console.error('Failed to fetch album details:', error);
        setAlbumDetails(null);
      } finally {
        console.log('Loading state set to false');
        setLoading(false);
      }
    }
    loadAlbumDetails();
  }, [albumId]);

  const handleAddTrackToPlaylist = (track: { id: string; title: string; duration: string }) => {
    setSelectedTrack(track);
    setAddToPlaylistModalVisible(true);
  };

  const handleAddAlbumToPlaylist = () => {
    if (!albumDetails || albumDetails.songs.length === 0) return;
    setSelectedTrack(null); // null means add entire album
    setAddToPlaylistModalVisible(true);
  };

  const handlePlaylistSelect = async (playlistId: number) => {
    if (!albumDetails) return;
    
    setIsAddingToPlaylist(true);
    try {
      if (selectedTrack) {
        // Add single track
        const trackData = {
          id: selectedTrack.id,
          name: selectedTrack.title,
          artist: artist as string || 'Unknown Artist',
          album: displayAlbumName || albumDetails.name,
          duration: selectedTrack.duration,
          type: 'song' as const,
        };
        
        await addTrackToPlaylist(playlistId, trackData);
        Alert.alert('Success', `"${selectedTrack.title}" added to playlist!`);
      } else {
        // Add entire album
        for (const song of albumDetails.songs) {
          const trackData = {
            id: song.id,
            name: song.title,
            artist: artist as string || 'Unknown Artist',
            album: displayAlbumName || albumDetails.name,
            duration: song.duration,
            type: 'song' as const,
          };
          
          await addTrackToPlaylist(playlistId, trackData);
        }
        Alert.alert('Success', `All ${albumDetails.songs.length} tracks from "${displayAlbumName || albumDetails.name}" added to playlist!`);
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

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
      </View>
    );
  }

  if (!albumDetails) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 18 }}>Album details not found.</Text>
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
          {/* Album Art and Info Section */}
          <View style={{ alignItems: 'center', marginBottom: 30 }}>
            <View style={{
              width: 250,
              height: 250,
              borderRadius: 16,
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
              {albumArtUrl ? (
                <Image
                  source={{ uri: albumArtUrl }}
                  style={{
                    width: 250,
                    height: 250,
                    borderRadius: 16,
                  }}
                  resizeMode="cover"
                />
              ) : (
                <Icon name="disc" size={80} color="#888888" />
              )}
            </View>

            <Text style={{ 
              color: '#fff', 
              fontSize: 28, 
              fontWeight: '700', 
              textAlign: 'center',
              marginBottom: 8,
              lineHeight: 32,
            }}>
              {displayAlbumName || albumDetails.name}
            </Text>
            
            {artist && (
              <TouchableOpacity onPress={() => router.push(`/library/artist?artist=${artist}`)}>
                <Text style={{ 
                  color: '#4ecdc4', 
                  fontSize: 18, 
                  fontWeight: '600',
                  textAlign: 'center',
                }}>
                  by {artist}
                </Text>
              </TouchableOpacity>
            )}

            <Text style={{ 
              color: '#888', 
              fontSize: 16, 
              marginTop: 8,
              textAlign: 'center',
            }}>
              {albumDetails.songs.length} track{albumDetails.songs.length !== 1 ? 's' : ''}
            </Text>

            {/* Add Album to Playlist Button */}
            <TouchableOpacity
              onPress={handleAddAlbumToPlaylist}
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
                Add Album to Playlist
              </Text>
            </TouchableOpacity>
          </View>

          {/* Track List */}
          <View style={{ marginTop: 20 }}>
            <Text style={{ 
              color: '#fff', 
              fontSize: 20, 
              fontWeight: '700', 
              marginBottom: 16,
            }}>
              Tracks
            </Text>
            
            {albumDetails.songs.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#1a1a1a',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 8,
                }}
              >
                <View style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: '#2a2a2a',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 16,
                }}>
                  <Text style={{ color: '#4ecdc4', fontSize: 16, fontWeight: '700' }}>
                    {index + 1}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ 
                    color: '#fff', 
                    fontSize: 16, 
                    fontWeight: '600',
                    marginBottom: 4,
                  }}>
                    {item.title}
                  </Text>
                  <Text style={{ color: '#888', fontSize: 14 }}>
                    Duration: {item.duration}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleAddTrackToPlaylist(item)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: '#2a2a2a',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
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
              </TouchableOpacity>
            ))}
          </View>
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
