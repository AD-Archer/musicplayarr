import { Text, View, TextInput, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import Icon from '../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';

export default function SetupScreen() {
  const [lidarrUrl, setLidarrUrl] = useState('');
  const [lidarrApiKey, setLidarrApiKey] = useState('');
  const [jellyfinUrl, setJellyfinUrl] = useState('');
  const [jellyfinUsername, setJellyfinUsername] = useState('');
  const [jellyfinPassword, setJellyfinPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const savedLidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const savedLidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');
      const savedJellyfinUrl = await AsyncStorage.getItem('jellyfin_url');
      const savedJellyfinUsername = await AsyncStorage.getItem('jellyfin_username');

      if (savedLidarrUrl) setLidarrUrl(savedLidarrUrl);
      if (savedLidarrApiKey) setLidarrApiKey(savedLidarrApiKey);
      if (savedJellyfinUrl) setJellyfinUrl(savedJellyfinUrl);
      if (savedJellyfinUsername) setJellyfinUsername(savedJellyfinUsername);
    } catch (error) {
      console.log('Error loading saved settings:', error);
    }
  };

  const testConnection = async () => {
    if (!lidarrUrl || !lidarrApiKey) {
      Alert.alert('Error', 'Please enter Lidarr URL and API key');
      return;
    }

    setIsLoading(true);
    try {
      // Test Lidarr connection
      const response = await fetch(`${lidarrUrl}/api/v1/system/status?apikey=${lidarrApiKey}`);
      if (response.ok) {
        Alert.alert('Success', 'Connected to Lidarr successfully!');
      } else {
        Alert.alert('Error', 'Failed to connect to Lidarr. Check your URL and API key.');
      }
    } catch (error) {
      console.log('Connection test error:', error);
      Alert.alert('Error', 'Failed to connect to Lidarr. Check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!lidarrUrl || !lidarrApiKey || !jellyfinUrl) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await AsyncStorage.setItem('lidarr_url', lidarrUrl);
      await AsyncStorage.setItem('lidarr_api_key', lidarrApiKey);
      await AsyncStorage.setItem('jellyfin_url', jellyfinUrl);
      await AsyncStorage.setItem('jellyfin_username', jellyfinUsername);
      
      Alert.alert('Success', 'Settings saved successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.log('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Icon name="settings" size={60} style={{ marginBottom: 20 }} />
        <Text style={commonStyles.title}>Server Configuration</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lidarr Settings</Text>
          
          <Text style={styles.label}>Lidarr URL *</Text>
          <TextInput
            style={styles.input}
            value={lidarrUrl}
            onChangeText={setLidarrUrl}
            placeholder="http://your-server:8686"
            placeholderTextColor={colors.grey}
            autoCapitalize="none"
            autoCorrect={false}
          />
          
          <Text style={styles.label}>API Key *</Text>
          <TextInput
            style={styles.input}
            value={lidarrApiKey}
            onChangeText={setLidarrApiKey}
            placeholder="Your Lidarr API key"
            placeholderTextColor={colors.grey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          
          <Button
            text={isLoading ? "Testing..." : "Test Connection"}
            onPress={testConnection}
            style={[buttonStyles.backButton, { marginBottom: 20 }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jellyfin Settings</Text>
          
          <Text style={styles.label}>Jellyfin URL *</Text>
          <TextInput
            style={styles.input}
            value={jellyfinUrl}
            onChangeText={setJellyfinUrl}
            placeholder="http://your-jellyfin:8096"
            placeholderTextColor={colors.grey}
            autoCapitalize="none"
            autoCorrect={false}
          />
          
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            value={jellyfinUsername}
            onChangeText={setJellyfinUsername}
            placeholder="Your Jellyfin username"
            placeholderTextColor={colors.grey}
            autoCapitalize="none"
            autoCorrect={false}
          />
          
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={jellyfinPassword}
            onChangeText={setJellyfinPassword}
            placeholder="Your Jellyfin password"
            placeholderTextColor={colors.grey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
        </View>

        <View style={commonStyles.buttonContainer}>
          <Button
            text="Save Settings"
            onPress={saveSettings}
            style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
          />
          <Button
            text="Back"
            onPress={() => router.back()}
            style={buttonStyles.backButton}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
  },
  section: {
    width: '100%',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 15,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: colors.backgroundAlt,
    borderColor: colors.grey,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    width: '100%',
  },
});