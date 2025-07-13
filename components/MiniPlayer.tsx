import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { usePlayer } from '../contexts/PlayerContext';
import Icon from './Icon';

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlayPause, nextTrack } = usePlayer();

  if (!currentTrack) return null;

  return (
    <TouchableOpacity
      style={{
        position: 'absolute',
        bottom: 100, // Account for tab bar
        left: 20,
        right: 20,
        backgroundColor: '#1a1f2e',
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
      onPress={() => router.push('/player')}
    >
      {/* Album Art */}
      <View style={{
        width: 40,
        height: 40,
        backgroundColor: '#2a2f3e',
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12
      }}>
        {currentTrack.artworkUrl ? (
          <Image 
            source={{ uri: currentTrack.artworkUrl }} 
            style={{ width: '100%', height: '100%', borderRadius: 6 }}
            resizeMode="cover"
          />
        ) : (
          <Icon name="musical-note" size={20} />
        )}
      </View>

      {/* Track Info */}
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={{
          fontSize: 14,
          fontWeight: '600',
          color: '#e8eaed',
          marginBottom: 2
        }} numberOfLines={1}>
          {currentTrack.name}
        </Text>
        <Text style={{
          fontSize: 12,
          color: '#9aa0a6'
        }} numberOfLines={1}>
          {currentTrack.artist}
        </Text>
      </View>

      {/* Controls */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity 
          onPress={(e) => {
            e.stopPropagation();
            togglePlayPause();
          }}
          style={{ 
            marginRight: 8,
            backgroundColor: '#4285f4',
            borderRadius: 20,
            padding: 8
          }}
        >
          <Icon name={isPlaying ? "pause" : "play"} size={16} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={(e) => {
            e.stopPropagation();
            nextTrack();
          }}
          style={{ marginRight: 4 }}
        >
          <Icon name="play-skip-forward" size={20} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
