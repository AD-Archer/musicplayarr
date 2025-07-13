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


function MusicItem({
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
    if (duration.includes(':')) {
      return duration;
    }
    const numDuration = parseInt(duration);
    if (isNaN(numDuration)) return duration;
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

  // Song row: name, duration, play/add buttons, album art, clickable artist/album
  if (item.type === 'song') {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#1a1a1a',
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
        }}
      >
        {/* Album Art clickable to album */}
        <TouchableOpacity
          onPress={() => item.album && onPress({ ...item, type: 'album', name: item.album || '' })}
          disabled={!item.album}
        >
          {item.artworkUrl || item.imageUrl ? (
            <Image
              source={{ uri: item.artworkUrl || item.imageUrl }}
              style={{ width: 48, height: 48, borderRadius: 8, marginRight: 16 }}
            />
          ) : (
            <View style={{ width: 48, height: 48, borderRadius: 8, marginRight: 16, backgroundColor: '#23272e', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={getIcon()} size={28} color="#4ecdc4" />
            </View>
          )}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#ffffff' }}>{item.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
            {/* Artist clickable */}
            {item.artist && (
              <TouchableOpacity onPress={() => onPress({ ...item, type: 'artist', name: item.artist || '' })}>
                <Text style={{ fontSize: 13, color: '#4ecdc4', marginRight: 8 }}>{item.artist}</Text>
              </TouchableOpacity>
            )}
            {/* Album clickable (if not already in album context) */}
            {item.album && (
              <TouchableOpacity onPress={() => onPress({ ...item, type: 'album', name: item.album || '' })}>
                <Text style={{ fontSize: 13, color: '#b0b0b0' }}>{item.album}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        {item.duration && (
          <Text style={{ fontSize: 13, color: '#b0b0b0', marginLeft: 12 }}>{formatDuration(item.duration)}</Text>
        )}
        {/* Play button */}
        {onPlay && (
          <TouchableOpacity
            style={{ marginLeft: 8, backgroundColor: '#2a2a2a', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
            onPress={() => onPlay(item)}
            accessibilityLabel="Play"
          >
            <Icon name="play" size={16} color="#4ecdc4" />
          </TouchableOpacity>
        )}
        {/* Add to queue button */}
        {onAddToQueue && (
          <TouchableOpacity
            style={{ marginLeft: 8, backgroundColor: '#2a2a2a', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
            onPress={() => onAddToQueue(item)}
            accessibilityLabel="Add to queue"
          >
            <Icon name="add" size={16} color="#b0b0b0" />
          </TouchableOpacity>
        )}
      </View>
    );
  }
  // Album/playlist/artist row: show icon, name, subtitle, and action buttons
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
      {item.artworkUrl || item.imageUrl ? (
        <Image
          source={{ uri: item.artworkUrl || item.imageUrl }}
          style={{ width: 48, height: 48, borderRadius: 8, marginRight: 16 }}
        />
      ) : (
        <View style={{ width: 48, height: 48, borderRadius: 8, marginRight: 16, backgroundColor: '#23272e', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={getIcon()} size={28} color="#4ecdc4" />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#ffffff', marginBottom: 4 }}>{item.name}</Text>
        <Text style={{ fontSize: 13, color: '#b0b0b0', marginBottom: 2 }}>{getSubtitle()}</Text>
      </View>
      {/* Only show playlist/queue buttons for albums/playlists */}
      {item.type !== 'artist' && onAddToPlaylist && (
        <TouchableOpacity
          style={{ marginLeft: 8, backgroundColor: '#2a2a2a', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
          onPress={(e) => {
            e.stopPropagation();
            onAddToPlaylist(item);
          }}
          accessibilityLabel="Add to playlist"
        >
          <Icon name="add" size={16} color="#4ecdc4" />
          <Text style={{ color: '#4ecdc4', fontSize: 12, fontWeight: '600' }}>Add to Playlist</Text>
        </TouchableOpacity>
      )}
      {item.type !== 'artist' && onAddToQueue && (
        <TouchableOpacity
          style={{ marginLeft: 8, backgroundColor: '#2a2a2a', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}
          onPress={(e) => {
            e.stopPropagation();
            onAddToQueue(item);
          }}
          accessibilityLabel="Add to queue"
        >
          <Icon name="add" size={16} color="#b0b0b0" />
          <Text style={{ color: '#b0b0b0', fontSize: 12, fontWeight: '600' }}>Add to Queue</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

export default React.memo(MusicItem);
