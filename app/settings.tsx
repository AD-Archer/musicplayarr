import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import Icon from '../components/Icon';
import Button from '../components/Button';

export default function SettingsScreen() {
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
          <Icon name="settings" size={28} color="#ffd93d" />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#ffffff',
            marginLeft: 10,
          }}>
            Settings
          </Text>
        </View>

        <Text style={{
          fontSize: 16,
          color: '#b0b0b0',
          marginBottom: 20,
          lineHeight: 22,
        }}>
          Configure your music services and app preferences.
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
            Lidarr Configuration
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#b0b0b0',
            marginBottom: 15,
          }}>
            Configure connection to your Lidarr instance for music indexing and monitoring.
          </Text>
          
          <Button
            text="Setup Lidarr Connection"
            variant="primary"
            onPress={() => {
              // TODO: Navigate to Lidarr setup
              console.log('Setup Lidarr');
            }}
          />
          
          <Button
            text="Test Connection"
            variant="secondary"
            onPress={() => {
              // TODO: Test Lidarr connection
              console.log('Test Lidarr connection');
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
            Jellyfin Configuration
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#b0b0b0',
            marginBottom: 15,
          }}>
            Configure connection to your Jellyfin server for music streaming and playback.
          </Text>
          
          <Button
            text="Setup Jellyfin Connection"
            variant="primary"
            onPress={() => {
              // TODO: Navigate to Jellyfin setup
              console.log('Setup Jellyfin');
            }}
          />
          
          <Button
            text="Test Connection"
            variant="secondary"
            onPress={() => {
              // TODO: Test Jellyfin connection
              console.log('Test Jellyfin connection');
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
            App Preferences
          </Text>
          
          <Button
            text="Audio Quality Settings"
            variant="text"
            onPress={() => {
              // TODO: Navigate to audio settings
              console.log('Audio quality settings');
            }}
          />
          
          <Button
            text="Download Preferences"
            variant="text"
            onPress={() => {
              // TODO: Navigate to download settings
              console.log('Download preferences');
            }}
          />
          
          <Button
            text="Notification Settings"
            variant="text"
            onPress={() => {
              // TODO: Navigate to notification settings
              console.log('Notification settings');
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
            About
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#b0b0b0',
            marginBottom: 10,
          }}>
            MusicPlayarr v1.0.0
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: '#888888',
          }}>
            A modern music management and streaming app combining Lidarr indexing with Jellyfin playback.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
