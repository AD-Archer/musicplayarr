import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from '../../../components/Icon';

interface PlaylistTrackItemProps {
  track: {
    trackId: string;
    trackName: string;
    artist: string;
    album?: string | null;
    duration?: string | null;
    artworkUrl?: string | null;
  };
  onPlay: (track: PlaylistTrackItemProps['track']) => void;
  onRemove?: () => void;
}

const formatDuration = (seconds: number | null | undefined) => {
  if (seconds === null || seconds === undefined) return '';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export default function PlaylistTrackItem({ track, onPlay, onRemove }: PlaylistTrackItemProps) {
  const durationInSeconds = track.duration ? parseFloat(track.duration) : null;

  return (
    <TouchableOpacity onPress={() => onPlay(track)} style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: '#23272e',
    }}>
      <Image
        source={track.artworkUrl ? { uri: track.artworkUrl } : require('../../../assets/images/natively-dark.png')}
        style={{ width: 50, height: 50, borderRadius: 8, marginRight: 12 }}
      />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }} numberOfLines={1}>{track.trackName}</Text>
        <Text style={{ color: '#aaa', fontSize: 14 }} numberOfLines={1}>{track.artist}{track.album ? ` • ${track.album}` : ''}</Text>
      </View>
      {durationInSeconds !== null && (
        <Text style={{ color: '#4ecdc4', fontSize: 14, marginRight: 16, minWidth: 40, textAlign: 'right' }}>
          {formatDuration(durationInSeconds)}
        </Text>
      )}
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={{ padding: 8 }}>
          <Icon name="trash-outline" size={20} color="#ff5c5c" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
