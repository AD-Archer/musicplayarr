import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import Icon from '../components/Icon';
import Button from '../components/Button';

export default function LibraryScreen() {
  return (
    <View style={{
      flex: 1,
      backgroundColor: '#0f1419',
      paddingHorizontal: 20,
      paddingVertical: 10,
    }}>
      <ScrollView style={{ flex: 1 }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 20,
          paddingBottom: 10,
          borderBottomWidth: 1,
          borderBottomColor: '#2a2a2a',
        }}>
          <Icon name="library" size={28} color="#4ecdc4" />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#ffffff',
            marginLeft: 10,
          }}>
            Music Library (Jellyfin)
          </Text>
        </View>

        <Text style={{
          fontSize: 16,
          color: '#b0b0b0',
          marginBottom: 20,
          lineHeight: 22,
        }}>
          Browse and play your music collection. Stream your favorite artists, albums, and playlists.
        </Text>

        <View style={{
          backgroundColor: '#1a1a1a',
          borderRadius: 12,
          padding: 20,
          marginBottom: 20,
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: 15,
          }}>
            Quick Access
          </Text>
          
          <Button
            text="Browse Artists"
            variant="primary"
            onPress={() => {
              // TODO: Implement artist browsing
              console.log('Browse artists');
            }}
          />
          
          <Button
            text="Browse Albums"
            variant="secondary"
            onPress={() => {
              // TODO: Implement album browsing
              console.log('Browse albums');
            }}
          />
          
          <Button
            text="My Playlists"
            variant="accent"
            onPress={() => {
              // TODO: Implement playlist view
              console.log('View playlists');
            }}
          />
        </View>

        <View style={{
          backgroundColor: '#1a1a1a',
          borderRadius: 12,
          padding: 20,
          marginBottom: 20,
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: 15,
          }}>
            Recently Played
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#888888',
            fontStyle: 'italic',
          }}>
            Connect to Jellyfin to see your recently played music
          </Text>
        </View>

        <View style={{
          backgroundColor: '#1a1a1a',
          borderRadius: 12,
          padding: 20,
          marginBottom: 20,
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: 15,
          }}>
            Now Playing
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#888888',
            fontStyle: 'italic',
            marginBottom: 15,
          }}>
            No music currently playing
          </Text>
          
          <Button
            text="Go to Player"
            variant="text"
            onPress={() => {
              // TODO: Navigate to player
              console.log('Go to player');
            }}
          />
        </View>

        <View style={{
          backgroundColor: '#1a1a1a',
          borderRadius: 12,
          padding: 20,
          marginBottom: 80, // Extra space for tab navigator
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: 15,
          }}>
            Settings
          </Text>
          
          <Button
            text="Configure Jellyfin Connection"
            variant="text"
            onPress={() => {
              // TODO: Navigate to Jellyfin settings
              console.log('Configure Jellyfin');
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
