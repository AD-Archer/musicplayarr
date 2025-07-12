import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import Icon from '../components/Icon';
import MusicList from '../components/library/MusicList';
import PlayHistoryModal from '../components/PlayHistoryModal';
import { MusicItemData } from '../components/library/MusicItem';
import { usePlayer } from '../contexts/PlayerContext';

export default function LibraryScreen() {
  const { currentTrack, playTrack } = usePlayer();
  const [showPlayHistory, setShowPlayHistory] = useState(false);

  const handlePlay = (item: MusicItemData) => {
    playTrack(item);
    console.log('Playing:', item.name);
  };

  const goToPlayer = () => {
    router.push('/player');
  };

  return (
    <View style={{
      flex: 1,
      backgroundColor: '#0f1419',
      paddingHorizontal: 20,
      paddingVertical: 10,
    }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#2a2a2a',
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon name="library" size={28} color="#4ecdc4" />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#ffffff',
            marginLeft: 10,
          }}>
            Music Library
          </Text>
        </View>
        
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => setShowPlayHistory(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1a1a1a',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              marginRight: 8,
            }}
          >
            <Icon name="time" size={16} color="#888888" />
            <Text style={{
              fontSize: 12,
              color: '#888888',
              marginLeft: 6,
              fontWeight: '600',
            }}>
              History
            </Text>
          </TouchableOpacity>
          
          {currentTrack && (
            <TouchableOpacity
              onPress={goToPlayer}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#1a1a1a',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Icon name="musical-note" size={16} color="#4ecdc4" />
              <Text style={{
                fontSize: 12,
                color: '#4ecdc4',
                marginLeft: 6,
                fontWeight: '600',
              }}>
                Now Playing
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Music List */}
      <MusicList onPlay={handlePlay} />

      {/* Play History Modal */}
      <PlayHistoryModal
        isVisible={showPlayHistory}
        onClose={() => setShowPlayHistory(false)}
      />
    </View>
  );
}
