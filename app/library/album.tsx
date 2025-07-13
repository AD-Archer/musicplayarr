import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function AlbumDetailScreen() {
  const { album, artist } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>Album: {album}</Text>
      {artist ? <Text style={{ color: '#4ecdc4', fontSize: 18, marginTop: 8 }}>by {artist}</Text> : null}
      <Text style={{ color: '#888', marginTop: 24 }}>Album details coming soon...</Text>
    </View>
  );
}
