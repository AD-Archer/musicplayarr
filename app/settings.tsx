import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Switch, TouchableOpacity } from 'react-native';
import Icon from '../components/Icon';
import Button from '../components/Button';
import { getSetting, saveSetting } from '../services/database';

export default function SettingsScreen() {
  const [jellyfinStatus, setJellyfinStatus] = useState<string | null>(null);
  const [lidarrStatus, setLidarrStatus] = useState<string | null>(null);
  const [jellyfinEnabled, setJellyfinEnabled] = useState(false);
  const [lidarrEnabled, setLidarrEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const jellyfinUrl = await getSetting('jellyfin_url');
        const lidarrUrl = await getSetting('lidarr_url');
        const jellyfinToggle = await getSetting('jellyfin_enabled');
        const lidarrToggle = await getSetting('lidarr_enabled');

        setJellyfinStatus(jellyfinUrl ? 'Connected' : 'Not Connected');
        setLidarrStatus(lidarrUrl ? 'Connected' : 'Not Connected');
        setJellyfinEnabled(jellyfinToggle === 'true');
        setLidarrEnabled(lidarrToggle === 'true');
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleToggle = async (service: 'jellyfin' | 'lidarr', value: boolean) => {
    try {
      console.log(`Saving toggle state for ${service}: ${value}`);
      if (service === 'jellyfin') {
        setJellyfinEnabled(value);
        await saveSetting('jellyfin_enabled', value.toString());
      } else if (service === 'lidarr') {
        setLidarrEnabled(value);
        await saveSetting('lidarr_enabled', value.toString());
      }
    } catch (error) {
      console.error(`Error updating ${service} toggle:`, error);
    }
  };

  const handleEditCredentials = (service: 'jellyfin' | 'lidarr') => {
    console.log(`Edit credentials for ${service}`);
    // TODO: Navigate to the respective setup screen
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f1419' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Loading settings...</Text>
      </View>
    );
  }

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
            Status: {lidarrStatus}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
            <Text style={{ color: '#b0b0b0', fontSize: 14, marginRight: 10 }}>Enable Lidarr</Text>
            <Switch
              value={lidarrEnabled}
              onValueChange={(value) => handleToggle('lidarr', value)}
            />
          </View>
          <TouchableOpacity
            onPress={() => handleEditCredentials('lidarr')}
            style={{ marginBottom: 15 }}
          >
            <Text style={{ color: '#4ecdc4', fontSize: 14 }}>Edit Lidarr Credentials</Text>
          </TouchableOpacity>
          <Button
            text="Setup Lidarr Connection"
            variant="primary"
            onPress={() => {
              console.log('Setup Lidarr');
            }}
          />
          <Button
            text="Test Connection"
            variant="secondary"
            onPress={() => {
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
            Status: {jellyfinStatus}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
            <Text style={{ color: '#b0b0b0', fontSize: 14, marginRight: 10 }}>Enable Jellyfin</Text>
            <Switch
              value={jellyfinEnabled}
              onValueChange={(value) => handleToggle('jellyfin', value)}
            />
          </View>
          <TouchableOpacity
            onPress={() => handleEditCredentials('jellyfin')}
            style={{ marginBottom: 15 }}
          >
            <Text style={{ color: '#4ecdc4', fontSize: 14 }}>Edit Jellyfin Credentials</Text>
          </TouchableOpacity>
          <Button
            text="Setup Jellyfin Connection"
            variant="primary"
            onPress={() => {
              console.log('Setup Jellyfin');
            }}
          />
          <Button
            text="Test Connection"
            variant="secondary"
            onPress={() => {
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
              console.log('Audio quality settings');
            }}
          />
          <Button
            text="Download Preferences"
            variant="text"
            onPress={() => {
              console.log('Download preferences');
            }}
          />
          <Button
            text="Notification Settings"
            variant="text"
            onPress={() => {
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
