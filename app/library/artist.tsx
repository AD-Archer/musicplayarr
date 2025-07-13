import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function ArtistDetailScreen() {
  const { artist } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '700' }}>Artist: {artist}</Text>
      <Text style={{ color: '#888', marginTop: 24 }}>Artist details coming soon...</Text>
    </View>
  );
}
