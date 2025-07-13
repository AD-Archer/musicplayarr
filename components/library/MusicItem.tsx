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
}

export default function MusicItem({
  item,
  onPress,
  onPlay,
  showPlayButton = true,
  onMore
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
        {item.duration && (
          <Text style={{
            fontSize: 12,
            color: '#888888',
            marginTop: 2,
          }}>
            {item.duration}
          </Text>
        )}
      </View>

      {/* Play Button & More Button */}
      {item.type === 'song' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {showPlayButton && onPlay && (
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: '#4ecdc4',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 2,
              }}
              onPress={(e) => {
                e.stopPropagation();
                onPlay(item);
              }}
            >
              <Icon name="play" size={18} color="#ffffff" />
            </TouchableOpacity>
          )}
          {onMore && (
            <TouchableOpacity
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={(e) => {
                e.stopPropagation();
                onMore(item);
              }}
              accessibilityLabel="More options"
            >
              <Icon name="ellipsis-horizontal" size={22} color="#888" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
