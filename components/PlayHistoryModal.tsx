import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import Icon from './Icon';
import MusicItem, { MusicItemData } from './library/MusicItem';
import { getPlayHistory, type PlayHistory } from '../services/database';
import { useDatabase } from '../contexts/DatabaseContext';
import { usePlayer } from '../contexts/PlayerContext';

interface PlayHistoryModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function PlayHistoryModal({ isVisible, onClose }: PlayHistoryModalProps) {
  const { isInitialized } = useDatabase();
  const { playTrack } = usePlayer();
  const [playHistory, setPlayHistory] = useState<PlayHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isVisible && isInitialized) {
      loadPlayHistory();
    }
  }, [isVisible, isInitialized]);

  const loadPlayHistory = async () => {
    try {
      setIsLoading(true);
      const history = await getPlayHistory(50); // Get last 50 plays
      setPlayHistory(history);
    } catch (error) {
      console.error('Error loading play history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayTrack = (item: MusicItemData) => {
    playTrack(item);
  };

  const handlePlayFromHistory = (historyItem: PlayHistory) => {
    const track: MusicItemData = {
      id: historyItem.trackId,
      name: historyItem.trackName,
      artist: historyItem.artist,
      album: historyItem.album ?? undefined,
      type: 'song'
    };
    playTrack(track);
  };

  const formatPlayedAt = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const renderHistoryItem = ({ item }: { item: PlayHistory }) => {
    const track: MusicItemData = {
      id: item.trackId,
      name: item.trackName,
      artist: item.artist,
      album: item.album ?? undefined,
      type: 'song'
    };

    return (
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
      }}>
        <View style={{ flex: 1 }}>
          <MusicItem
            item={track}
            onPress={handlePlayTrack}
            onPlay={handlePlayTrack}
            showPlayButton={true}
          />
        </View>
        <TouchableOpacity
          onPress={() => handlePlayFromHistory(item)}
          style={{
            padding: 8,
            marginLeft: 8,
          }}
        >
          <Text style={{
            fontSize: 12,
            color: '#888888',
          }}>
            {formatPlayedAt(item.playedAt || '')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 40,
    }}>
      <Icon name="musical-note" size={48} color="#4ecdc4" />
      <Text style={{
        fontSize: 18,
        color: '#888888',
        textAlign: 'center',
        marginTop: 16,
      }}>
        No play history yet
      </Text>
      <Text style={{
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
        marginTop: 8,
      }}>
        Start playing some music to see your history here
      </Text>
    </View>
  );

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{
        flex: 1,
        backgroundColor: '#0f1419',
      }}>
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: '#2a2a2a',
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="time" size={24} color="#4ecdc4" />
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: '#ffffff',
              marginLeft: 12,
            }}>
              Play History
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={onClose}
            style={{
              padding: 8,
              backgroundColor: '#1a1a1a',
              borderRadius: 20,
            }}
          >
            <Icon name="close" size={20} color="#888888" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 16 }}>
          {isLoading ? (
            <View style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ActivityIndicator size="large" color="#4ecdc4" />
              <Text style={{
                fontSize: 16,
                color: '#888888',
                marginTop: 16,
              }}>
                Loading history...
              </Text>
            </View>
          ) : (
            <FlatList
              data={playHistory}
              renderItem={renderHistoryItem}
              keyExtractor={(item) => `${item.id}`}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={renderEmptyState}
              contentContainerStyle={{
                paddingBottom: 20,
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
