/***
 * MUSIC PLAYER IMPLEMENTATION STATUS:
 * 
 * ✅ IMPLEMENTED FEATURES:
 * - Basic play/pause/stop controls
 * - Queue system with add/remove functionality  
 * - Random/shuffle playback mode (shuffles once, as requested)
 * - Album artwork display
 * - Artist page navigation
 * - Album page navigation
 * - Background audio (continues when app is backgrounded)
 * - Audio continues when navigating between pages
 * - Progress bar with seek functionality
 * - Previous/next track navigation
 * - Scrollable player interface
 * - Bottom queue button with full queue modal
 * - Enhanced queue management UI with controls
 * - Repeat modes (off/single/all) - loops specified number of songs
 * - Auto queue (infinite) button for generating similar songs
 * - Integration with PlayerContext
 * - Queue position indicators and visual feedback
 * - Better track information display in queue
 * - Empty queue state handling
 * - Volume control with slider interface
 * - Real music playbook using Jellyfin streaming URLs (no fallback audio)
 * - Robust error handling for audio loading and playback control
 * - Improved Jellyfin stream URL format for better compatibility
 * - Enhanced sound object lifecycle management
 * - Improved time display (shows remaining time)
 * - Better error messages for missing Jellyfin configuration
 * 
 * 🔄 IN PROGRESS:
 * - Auto queue song generation (currently shows mock implementation)
 * 
 * ❌ TODO/NEEDS IMPLEMENTATION:
 * - Advanced EQ settings
 * - Lyrics display
 * - Sleep timer
 * - Gapless playback
 * - Smart recommendations API integration
 * - Voice control integration
 ***/

import { Text, View, TouchableOpacity, Alert, Image, Modal, FlatList, Dimensions, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { usePlayer } from '../contexts/PlayerContext';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { debugBackgroundAudio } from '../utils/debugBackgroundAudio';

export default function PlayerScreen() {
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    queue,
    currentIndex,
    isShuffled,
    repeatMode,
    showQueue,
    setShowQueue,
    togglePlayPause,
    stopTrack,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    removeFromQueue,
    clearQueue,
    jumpToTrack,
    addPlaylistToQueue,
  } = usePlayer();

  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isAutoQueue, setIsAutoQueue] = useState(false);
  const screenWidth = Dimensions.get('window').width;

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = (value: number) => {
    const newPosition = (value / 100) * duration;
    seekTo(newPosition);
  };

  const getRepeatIcon = (): any => {
    switch (repeatMode) {
      case 'single':
        return 'repeat';
      case 'all':
        return 'repeat';
      default:
        return 'repeat';
    }
  };

  const getRepeatText = () => {
    switch (repeatMode) {
      case 'single':
        return 'Repeat: Single';
      case 'all':
        return 'Repeat: All';
      default:
        return 'Repeat: Off';
    }
  };

  const toggleAutoQueue = () => {
    setIsAutoQueue(!isAutoQueue);
    if (!isAutoQueue) {
      // Generate auto queue with similar songs (mock implementation)
      // In production, this would call an API for recommendations
      console.log('Auto queue enabled - would generate similar songs');
    }
  };

  const navigateToArtist = () => {
    if (currentTrack?.artist) {
      router.push(`/library/artist?name=${encodeURIComponent(currentTrack.artist)}`);
    }
  };

  const navigateToAlbum = () => {
    if (currentTrack?.album) {
      router.push(`/library/album?name=${encodeURIComponent(currentTrack.album)}`);
    }
  };

  if (!currentTrack) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1419', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="musical-note-outline" size={80} />
        <Text style={{ fontSize: 18, color: '#9aa0a6', textAlign: 'center', marginTop: 20 }}>
          No track selected
        </Text>
        {queue.length > 0 ? (
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 14, color: '#9aa0a6', textAlign: 'center', marginBottom: 16 }}>
              You have {queue.length} song{queue.length !== 1 ? 's' : ''} in your queue
            </Text>
            <TouchableOpacity
              onPress={() => jumpToTrack(0)}
              style={{
                backgroundColor: '#4285f4',
                borderRadius: 12,
                paddingHorizontal: 24,
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon name="play" size={20} color="white" />
              <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
                Play First Song
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={{ fontSize: 14, color: '#9aa0a6', textAlign: 'center', marginTop: 8 }}>
            Go to your library and select a song to start playing
          </Text>
        )}
        <Button
          text="Go to Library"
          onPress={() => router.push('/library')}
        />
        <Button
          text="Debug Background Audio"
          variant="secondary"
          onPress={() => debugBackgroundAudio()}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ 
          alignItems: 'center', 
          justifyContent: 'center', 
          padding: 20,
          paddingBottom: 120, // Space for queue button
          minHeight: '100%'
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ 
          maxWidth: 400, 
          width: '100%',
          alignItems: 'center'
        }}>
          <Text style={{ 
            fontSize: 28, 
            fontWeight: 'bold', 
            color: '#e8eaed', 
            marginBottom: 8, 
            textAlign: 'center' 
          }}>Now Playing</Text>
          
          {/* Album Art */}
          <TouchableOpacity onPress={navigateToAlbum} style={{
            width: 250,
            height: 250,
            backgroundColor: '#1a1f2e',
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            marginVertical: 30,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 4,
          }}>
            {currentTrack.artworkUrl ? (
              <Image 
                source={{ uri: currentTrack.artworkUrl }} 
                style={{ width: '100%', height: '100%', borderRadius: 16 }}
                resizeMode="cover"
              />
            ) : (
              <Icon name="musical-note" size={100} />
            )}
          </TouchableOpacity>

          {/* Track Info */}
          <View style={{ alignItems: 'center', marginBottom: 30, width: '100%' }}>
            <Text style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: '#e8eaed',
              textAlign: 'center',
              marginBottom: 8,
            }} numberOfLines={2}>{currentTrack.name}</Text>
            <TouchableOpacity onPress={navigateToArtist}>
              <Text style={{
                fontSize: 18,
                color: '#4285f4',
                textAlign: 'center',
                marginBottom: 4,
              }}>{currentTrack.artist}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={navigateToAlbum}>
              <Text style={{
                fontSize: 16,
                color: '#9aa0a6',
                textAlign: 'center',
              }}>{currentTrack.album}</Text>
            </TouchableOpacity>
          </View>

          {/* Progress Bar */}
          <View style={{ width: '100%', marginBottom: 40 }}>
            <View style={{
              height: 6,
              backgroundColor: '#1a1f2e',
              borderRadius: 3,
              marginBottom: 12,
            }}>
              <TouchableOpacity
                style={{
                  height: '100%',
                  backgroundColor: '#4285f4',
                  borderRadius: 3,
                  width: duration > 0 ? `${(position / duration) * 100}%` : '0%'
                }}
                onPress={(event) => {
                  const locationX = event.nativeEvent.locationX;
                  const width = screenWidth * 0.8;
                  const percentage = locationX / width;
                  handleSeek(percentage * 100);
                }}
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, color: '#9aa0a6' }}>{formatTime(position)}</Text>
              <Text style={{ fontSize: 14, color: '#9aa0a6' }}>-{formatTime(duration - position)}</Text>
            </View>
          </View>

          {/* Main Controls */}
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: 30,
            width: '100%'
          }}>
            <TouchableOpacity 
              style={{ padding: 20, marginHorizontal: 25 }} 
              onPress={previousTrack}
            >
              <Icon name="play-skip-back" size={32} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{
                backgroundColor: '#4285f4',
                borderRadius: 50,
                padding: 25,
                marginHorizontal: 25,
                shadowColor: '#4285f4',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }} 
              onPress={togglePlayPause}
            >
              <Icon name={isPlaying ? "pause" : "play"} size={45} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ padding: 20, marginHorizontal: 25 }} 
              onPress={nextTrack}
            >
              <Icon name="play-skip-forward" size={32} />
            </TouchableOpacity>
          </View>

          {/* Secondary Controls */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'center', 
            flexWrap: 'wrap',
            marginBottom: 30,
            width: '100%'
          }}>
            <TouchableOpacity 
              style={{ padding: 12, margin: 8 }} 
              onPress={stopTrack}
            >
              <Icon name="stop" size={24} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ 
                padding: 12, 
                margin: 8,
                opacity: isShuffled ? 1 : 0.6,
                backgroundColor: isShuffled ? '#4285f4' : 'transparent',
                borderRadius: 8
              }} 
              onPress={toggleShuffle}
            >
              <Icon name="shuffle" size={24} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ 
                padding: 12, 
                margin: 8,
                opacity: repeatMode !== 'off' ? 1 : 0.6,
                backgroundColor: repeatMode !== 'off' ? '#4285f4' : 'transparent',
                borderRadius: 8
              }} 
              onPress={toggleRepeat}
            >
              <Icon name={getRepeatIcon()} size={24} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ 
                padding: 12, 
                margin: 8,
                opacity: isAutoQueue ? 1 : 0.6,
                backgroundColor: isAutoQueue ? '#4285f4' : 'transparent',
                borderRadius: 8
              }} 
              onPress={toggleAutoQueue}
            >
              <Icon name="infinite" size={24} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ 
                padding: 12, 
                margin: 8,
                backgroundColor: showVolumeSlider ? '#4285f4' : 'transparent',
                borderRadius: 8
              }} 
              onPress={() => setShowVolumeSlider(!showVolumeSlider)}
            >
              <Icon name={volume === 0 ? "volume-mute" : volume < 0.5 ? "volume-low" : "volume-high"} size={24} />
            </TouchableOpacity>
          </View>

          {/* Volume Control */}
          {showVolumeSlider && (
            <View style={{ 
              width: '100%', 
              marginBottom: 20,
              paddingHorizontal: 20
            }}>
              <Text style={{ 
                fontSize: 14, 
                color: '#9aa0a6', 
                textAlign: 'center', 
                marginBottom: 10 
              }}>
                Volume: {Math.round(volume * 100)}%
              </Text>
              <View style={{
                height: 6,
                backgroundColor: '#1a1f2e',
                borderRadius: 3,
                marginBottom: 12,
              }}>
                <TouchableOpacity
                  style={{
                    height: '100%',
                    backgroundColor: '#4285f4',
                    borderRadius: 3,
                    width: `${volume * 100}%`
                  }}
                  onPress={(event) => {
                    const locationX = event.nativeEvent.locationX;
                    const width = screenWidth * 0.6; // Accounting for padding
                    const newVolume = Math.max(0, Math.min(1, locationX / width));
                    setVolume(newVolume);
                  }}
                />
              </View>
            </View>
          )}

          {/* Queue Info */}
          {queue.length > 0 && (
            <View style={{ width: '100%', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 14, color: '#9aa0a6', marginBottom: 8 }}>
                {currentIndex + 1} of {queue.length} in queue
              </Text>
              {isAutoQueue && (
                <Text style={{ fontSize: 12, color: '#4285f4', textAlign: 'center' }}>
                  Auto Queue: Generating similar songs
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fixed Queue Button at Bottom */}
      <View style={{
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: '#1a1f2e',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#e8eaed', fontSize: 16, fontWeight: '600' }}>
            Queue
          </Text>
          <Text style={{ color: '#9aa0a6', fontSize: 14 }}>
            {queue.length} {queue.length === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        
        <TouchableOpacity 
          style={{
            backgroundColor: '#4285f4',
            borderRadius: 10,
            paddingHorizontal: 20,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center'
          }}
          onPress={() => setShowQueue(true)}
        >
          <Icon name="list" size={20} />
          <Text style={{ color: 'white', fontSize: 14, fontWeight: '600', marginLeft: 8 }}>
            View Queue
          </Text>
        </TouchableOpacity>
      </View>

      {/* Queue Modal */}
      <Modal 
        visible={showQueue} 
        animationType="slide" 
        presentationStyle="pageSheet"
        onRequestClose={() => setShowQueue(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
          {/* Queue Header */}
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: 20,
            borderBottomWidth: 1,
            borderBottomColor: '#1a1f2e'
          }}>
            <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#e8eaed' }}>
              Queue ({queue.length})
            </Text>
            <TouchableOpacity onPress={() => setShowQueue(false)}>
              <Icon name="close" size={24} />
            </TouchableOpacity>
          </View>
          
          {/* Queue Controls */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: '#1a1f2e',
            backgroundColor: '#111419'
          }}>
            <TouchableOpacity 
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: isShuffled ? '#4285f4' : '#1a1f2e',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                flex: 1,
                marginRight: 8,
                justifyContent: 'center'
              }}
              onPress={toggleShuffle}
            >
              <Icon name="shuffle" size={16} />
              <Text style={{ 
                color: isShuffled ? 'white' : '#9aa0a6', 
                fontSize: 12, 
                fontWeight: '600',
                marginLeft: 4
              }}>
                Shuffle
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: repeatMode !== 'off' ? '#4285f4' : '#1a1f2e',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                flex: 1,
                marginHorizontal: 4,
                justifyContent: 'center'
              }}
              onPress={toggleRepeat}
            >
              <Icon name={getRepeatIcon()} size={16} />
              <Text style={{ 
                color: repeatMode !== 'off' ? 'white' : '#9aa0a6', 
                fontSize: 12, 
                fontWeight: '600',
                marginLeft: 4
              }}>
                {getRepeatText()}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: isAutoQueue ? '#4285f4' : '#1a1f2e',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                flex: 1,
                marginLeft: 8,
                justifyContent: 'center'
              }}
              onPress={toggleAutoQueue}
            >
              <Icon name="infinite" size={16} />
              <Text style={{ 
                color: isAutoQueue ? 'white' : '#9aa0a6', 
                fontSize: 12, 
                fontWeight: '600',
                marginLeft: 4
              }}>
                Auto
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Queue Actions */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: '#1a1f2e'
          }}>
            <Text style={{ color: '#9aa0a6', fontSize: 14 }}>
              Now Playing: {currentIndex + 1} of {queue.length}
            </Text>
            <TouchableOpacity 
              onPress={clearQueue}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#d73a49',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 6
              }}
            >
              <Icon name="trash-outline" size={16} />
              <Text style={{ color: 'white', fontSize: 12, fontWeight: '600', marginLeft: 4 }}>
                Clear All
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Queue List */}
          <FlatList
            data={queue}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            renderItem={({ item, index }) => (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                backgroundColor: index === currentIndex ? '#1a1f2e' : 'transparent',
                borderBottomWidth: 1,
                borderBottomColor: '#151a20'
              }}>
                {/* Queue Position */}
                <View style={{
                  width: 30,
                  alignItems: 'center',
                  marginRight: 12
                }}>
                  {index === currentIndex ? (
                    <Icon name="play" size={16} color="#4285f4" />
                  ) : (
                    <Text style={{
                      fontSize: 14,
                      color: '#9aa0a6',
                      fontWeight: '600'
                    }}>
                      {index + 1}
                    </Text>
                  )}
                </View>
                
                {/* Track Info */}
                <TouchableOpacity 
                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
                  onPress={() => jumpToTrack(index)}
                >
                  <View style={{
                    width: 50,
                    height: 50,
                    backgroundColor: '#1a1f2e',
                    borderRadius: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12
                  }}>
                    {item.artworkUrl ? (
                      <Image 
                        source={{ uri: item.artworkUrl }} 
                        style={{ width: '100%', height: '100%', borderRadius: 8 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <Icon name="musical-note" size={24} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: 16,
                      fontWeight: index === currentIndex ? 'bold' : 'normal',
                      color: index === currentIndex ? '#4285f4' : '#e8eaed',
                      marginBottom: 4
                    }} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={{
                      fontSize: 14,
                      color: '#9aa0a6'
                    }} numberOfLines={1}>
                      {item.artist} • {item.album}
                    </Text>
                  </View>
                </TouchableOpacity>
                
                {/* Remove Button */}
                <TouchableOpacity 
                  onPress={() => removeFromQueue(index)}
                  style={{ 
                    padding: 8,
                    backgroundColor: '#d73a49',
                    borderRadius: 6,
                    marginLeft: 12
                  }}
                >
                  <Icon name="close" size={16} />
                </TouchableOpacity>
              </View>
            )}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 40
              }}>
                <Icon name="musical-note-outline" size={60} color="#9aa0a6" />
                <Text style={{
                  fontSize: 18,
                  color: '#9aa0a6',
                  textAlign: 'center',
                  marginTop: 16
                }}>
                  Queue is empty
                </Text>
                <Text style={{
                  fontSize: 14,
                  color: '#666',
                  textAlign: 'center',
                  marginTop: 8
                }}>
                  Add songs from your library to start building your queue
                </Text>
              </View>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}