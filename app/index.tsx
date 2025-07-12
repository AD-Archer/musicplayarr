import { Text, View, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import Icon from '../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MainScreen() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [lidarrStats, setLidarrStats] = useState<any>(null);

  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async () => {
    try {
      const lidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const lidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');
      const jellyfinUrl = await AsyncStorage.getItem('jellyfin_url');
      
      if (lidarrUrl && lidarrApiKey && jellyfinUrl) {
        setIsConfigured(true);
        fetchLidarrStats();
      }
    } catch (error) {
      console.log('Error checking configuration:', error);
    }
  };

  const fetchLidarrStats = async () => {
    try {
      // This will be implemented when user configures their servers
      console.log('Fetching Lidarr stats...');
    } catch (error) {
      console.log('Error fetching Lidarr stats:', error);
    }
  };

  if (!isConfigured) {
    return (
      <View style={commonStyles.container}>
        <ScrollView contentContainerStyle={commonStyles.content}>
          <Icon name="musical-notes" size={80} style={{ marginBottom: 20 }} />
          <Text style={commonStyles.title}>Lidarr Music Manager</Text>
          <Text style={commonStyles.text}>
            Connect to your Lidarr instance to manage your music library and stream with Jellyfin
          </Text>
          
          <View style={commonStyles.buttonContainer}>
            <Button
              text="Configure Servers"
              onPress={() => router.push('/setup')}
              style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
            />
            <Button
              text="Browse Library"
              onPress={() => router.push('/library')}
              style={buttonStyles.backButton}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={commonStyles.content}>
        <Text style={commonStyles.title}>Music Library</Text>
        
        <View style={commonStyles.card}>
          <Text style={[commonStyles.text, { fontSize: 18, fontWeight: 'bold' }]}>
            Quick Stats
          </Text>
          <Text style={commonStyles.text}>Artists: Loading...</Text>
          <Text style={commonStyles.text}>Albums: Loading...</Text>
          <Text style={commonStyles.text}>Tracks: Loading...</Text>
        </View>

        <View style={commonStyles.buttonContainer}>
          <Button
            text="Browse Artists"
            onPress={() => router.push('/artists')}
            style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
          />
          <Button
            text="Browse Albums"
            onPress={() => router.push('/albums')}
            style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
          />
          <Button
            text="Now Playing"
            onPress={() => router.push('/player')}
            style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
          />
          <Button
            text="Settings"
            onPress={() => router.push('/setup')}
            style={buttonStyles.backButton}
          />
        </View>
      </ScrollView>
    </View>
  );
}