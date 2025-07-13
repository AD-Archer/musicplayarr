import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from '../Icon';

export interface MusicItemData {
  id: string;
  name: string;
  artist?: string;
  album?: string;
  duration?: string;
  imageUrl?: string;
  filePath?: string;
  artworkUrl?: string;
  type: 'song' | 'album' | 'artist' | 'playlist';
}

interface MusicItemProps {
  item: MusicItemData;
  onPress: (item: MusicItemData) => void;
  onPlay?: (item: MusicItemData) => void;
  showPlayButton?: boolean;
  onMore?: (item: MusicItemData) => void;
  onAddToPlaylist?: (item: MusicItemData) => void;
  onAddToQueue?: (item: MusicItemData) => void;
}

export default function MusicItem({
  item,
  onPress,
  onPlay,
  showPlayButton = true,
  onMore,
  onAddToPlaylist,
  onAddToQueue
}: MusicItemProps) {
  const getIcon = () => {
    switch (item.type) {
      case 'song':
        return 'musical-note';
      case 'album':
        return 'disc';
      case 'artist':
        return 'person';
      case 'playlist':
        return 'list';
      default:
        return 'musical-note';
    }
  };

  const getSubtitle = () => {
    if (item.type === 'song') {
      return `${item.artist || 'Unknown Artist'}${item.album ? ` • ${item.album}` : ''}`;
    } else if (item.type === 'album') {
      return item.artist || 'Unknown Artist';
    } else if (item.type === 'playlist') {
      return 'Playlist';
    }
    return item.type.charAt(0).toUpperCase() + item.type.slice(1);
  };

  const formatDuration = (duration?: string) => {
    if (!duration) return null;
    
    // If it's already in MM:SS or HH:MM:SS format, return as is
    if (duration.includes(':')) {
      return duration;
    }
    
    // If it's in milliseconds (10+ digits) or seconds, convert to MM:SS
    const numDuration = parseInt(duration);
    if (isNaN(numDuration)) return duration;
    
    // Convert from milliseconds to seconds if needed
    const seconds = numDuration > 10000 ? Math.floor(numDuration / 1000) : numDuration;
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
  };

  return (
    <TouchableOpacity
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
      }}
      onPress={() => onPress(item)}
    >
      {/* Album Art / Icon */}
      <View style={{
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#2a2a2a',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
      }}>
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={{
              width: 50,
              height: 50,
              borderRadius: 8,
            }}
            resizeMode="cover"
          />
        ) : (
          <Icon name={getIcon() as any} size={24} color="#888888" />
        )}
      </View>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <Text style={{
          fontSize: 16,
          fontWeight: '600',
          color: '#ffffff',
          marginBottom: 4,
        }}>
          {item.name}
        </Text>
        <Text style={{
          fontSize: 14,
          color: '#b0b0b0',
        }}>
          {getSubtitle()}
        </Text>
        {item.duration && formatDuration(item.duration) && (
          <Text style={{
            fontSize: 12,
            color: '#888888',
            marginTop: 2,
          }}>
            {formatDuration(item.duration)}
          </Text>
        )}
      </View>

      {/* Action Buttons */}
      {item.type === 'song' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {onAddToQueue && (
            <TouchableOpacity
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: '#2a2a2a',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={(e) => {
                e.stopPropagation();
                onAddToQueue(item);
              }}
              accessibilityLabel="Add to queue"
            >
              <Icon name="list" size={16} color="#4285f4" />
            </TouchableOpacity>
          )}
          {onAddToPlaylist && (
            <TouchableOpacity
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: '#2a2a2a',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={(e) => {
                e.stopPropagation();
                onAddToPlaylist(item);
              }}
              accessibilityLabel="Add to playlist"
            >
              <Icon name="add" size={16} color="#4ecdc4" />
            </TouchableOpacity>
          )}
          {showPlayButton && onPlay && (
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: '#4ecdc4',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={(e) => {
                e.stopPropagation();
                onPlay(item);
              }}
            >
              <Icon name="play" size={18} color="#ffffff" />
            </TouchableOpacity>
          )}
        </View>
      )}
      
      {/* Album Actions */}
      {item.type === 'album' && onAddToPlaylist && (
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#2a2a2a',
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            gap: 6,
          }}
          onPress={(e) => {
            e.stopPropagation();
            onAddToPlaylist(item);
          }}
          accessibilityLabel="Add album to playlist"
        >
          <Icon name="add" size={16} color="#4ecdc4" />
          <Text style={{ color: '#4ecdc4', fontSize: 12, fontWeight: '600' }}>
            Add to Playlist
          </Text>
        </TouchableOpacity>
      )}

      {/* Artist Actions */}
      {item.type === 'artist' && onAddToPlaylist && (
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#2a2a2a',
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            gap: 6,
          }}
          onPress={(e) => {
            e.stopPropagation();
            onAddToPlaylist(item);
          }}
          accessibilityLabel="Add artist songs to playlist"
        >
          <Icon name="add" size={16} color="#4ecdc4" />
          <Text style={{ color: '#4ecdc4', fontSize: 12, fontWeight: '600' }}>
            Add to Playlist
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
