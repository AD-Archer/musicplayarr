import React, { useState, useEffect } from 'react';
import { getSetting } from '../services/database';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import Icon from '../components/Icon';
import { MusicList } from '../components/library/MusicList';
import PlayHistoryModal from '../components/PlayHistoryModal';
import { MusicItemData } from '../components/library/MusicItem';
import { usePlayer } from '../contexts/PlayerContext';
import { MusicCategory } from '@/components/library/CategorySelector';

export default function LibraryScreen() {
  // Load Jellyfin settings from DB for use in this screen (if needed)
  const [jellyfinUrl, setJellyfinUrl] = useState<string | null>(null);
  const [jellyfinUsername, setJellyfinUsername] = useState<string | null>(null);
  const [jellyfinAccessToken, setJellyfinAccessToken] = useState<string | null>(null);

  useEffect(() => {
    // Load settings from DB
    (async () => {
      setJellyfinUrl(await getSetting('jellyfin_url'));
      setJellyfinUsername(await getSetting('jellyfin_username'));
      setJellyfinAccessToken(await getSetting('jellyfin_access_token'));
    })();
  }, []);
  const { currentTrack, playTrack, addToQueue } = usePlayer();
  const [showPlayHistory, setShowPlayHistory] = useState(false);

  const handlePlay = (item: MusicItemData) => {
    playTrack(item);
    console.log('Playing:', item.name);
  };

  const handleAddToQueue = (item: MusicItemData) => {
    addToQueue(item);
    console.log('Added to queue:', item.name);
  };

  const goToPlayer = () => {
    router.push('/player');
  };

  // You can now use jellyfinUrl, jellyfinUsername, jellyfinAccessToken as needed
  return (
    <View style={{
      flex: 1,
      backgroundColor: '#0f1419',
      paddingHorizontal: 0,
      paddingVertical: 0,
    }}>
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
          <Icon name="library" size={24} color="#4ecdc4" />
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: 0.5 }}>Music Library</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <TouchableOpacity
            onPress={() => setShowPlayHistory(true)}
            style={{
              backgroundColor: 'transparent',
              borderRadius: 16,
              padding: 6,
              marginRight: currentTrack ? 2 : 0,
            }}
            accessibilityLabel="Show play history"
          >
            <Icon name="time" size={20} color="#888" />
          </TouchableOpacity>
          {currentTrack && (
            <TouchableOpacity
              onPress={goToPlayer}
              style={{
                backgroundColor: 'transparent',
                borderRadius: 16,
                padding: 6,
              }}
              accessibilityLabel="Now Playing"
            >
              <Icon name="musical-note" size={20} color="#4ecdc4" />
            </TouchableOpacity>
          )}
        </View>
      </View>


      {/* Music List */}
      <View style={{ flex: 1, paddingHorizontal: 12, paddingTop: 0 }}>
        <MusicList 
          onPlay={handlePlay} 
          onAddToQueue={handleAddToQueue}
          selectedCategory={'songs'} 
          onCategoryChange={(category: MusicCategory) => {
            console.log("Selected category: ", category);
          }} 
        />
      </View>

      {/* Play History Modal */}
      <PlayHistoryModal
        isVisible={showPlayHistory}
        onClose={() => setShowPlayHistory(false)}
      />
    </View>
  );
}
