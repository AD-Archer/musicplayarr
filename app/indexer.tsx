import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import Icon from '../components/Icon';
import Button from '../components/Button';

export default function IndexerScreen() {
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
          <Icon name="add-circle" size={28} color="#ff6b6b" />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#ffffff',
            marginLeft: 10,
          }}>
            Music Indexer (Lidarr)
          </Text>
        </View>

        <Text style={{
          fontSize: 16,
          color: '#b0b0b0',
          marginBottom: 20,
          lineHeight: 22,
        }}>
          Add new music to your collection. Search for artists, albums, and tracks to monitor and download.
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
            Quick Actions
          </Text>
          
          <Button
            text="Search for Artist"
            variant="primary"
            onPress={() => {
              // TODO: Implement artist search
              console.log('Search for artist');
            }}
          />
          
          <Button
            text="Search for Album"
            variant="secondary"
            onPress={() => {
              // TODO: Implement album search
              console.log('Search for album');
            }}
          />
          
          <Button
            text="View Monitored Items"
            variant="accent"
            onPress={() => {
              // TODO: Implement monitored items view
              console.log('View monitored items');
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
            Recent Activity
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#888888',
            fontStyle: 'italic',
          }}>
            Connect to Lidarr to see recent downloads and activity
          </Text>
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
            text="Configure Lidarr Connection"
            variant="text"
            onPress={() => {
              // TODO: Navigate to Lidarr settings
              console.log('Configure Lidarr');
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
