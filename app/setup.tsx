import { Text, View, TextInput, ScrollView, Alert, Switch } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors, spacing } from '../styles/commonStyles';
import Icon from '../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';

export default function SetupScreen() {
  // Lidarr settings
  const [lidarrEnabled, setLidarrEnabled] = useState(false);
  const [lidarrUrl, setLidarrUrl] = useState('');
  const [lidarrApiKey, setLidarrApiKey] = useState('');
  
  // Jellyfin settings
  const [jellyfinEnabled, setJellyfinEnabled] = useState(false);
  const [jellyfinUrl, setJellyfinUrl] = useState('');
  const [jellyfinUsername, setJellyfinUsername] = useState('');
  const [jellyfinPassword, setJellyfinPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [testingService, setTestingService] = useState<'lidarr' | 'jellyfin' | null>(null);

  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const savedLidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const savedLidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');
      const savedJellyfinUrl = await AsyncStorage.getItem('jellyfin_url');
      const savedJellyfinUsername = await AsyncStorage.getItem('jellyfin_username');

      if (savedLidarrUrl) {
        setLidarrUrl(savedLidarrUrl);
        setLidarrEnabled(true);
      }
      if (savedLidarrApiKey) setLidarrApiKey(savedLidarrApiKey);
      if (savedJellyfinUrl) {
        setJellyfinUrl(savedJellyfinUrl);
        setJellyfinEnabled(true);
      }
      if (savedJellyfinUsername) setJellyfinUsername(savedJellyfinUsername);
    } catch (error) {
      console.log('Error loading saved settings:', error);
    }
  };

  const testLidarrConnection = async () => {
    if (!lidarrUrl || !lidarrApiKey) {
      Alert.alert('Error', 'Please enter Lidarr URL and API key');
      return;
    }

    setTestingService('lidarr');
    try {
      const response = await fetch(`${lidarrUrl}/api/v1/system/status?apikey=${lidarrApiKey}`);
      if (response.ok) {
        const data = await response.json();
        Alert.alert('Success', `Connected to Lidarr successfully!\nVersion: ${data.version}`);
      } else {
        Alert.alert('Error', 'Failed to connect to Lidarr. Check your URL and API key.');
      }
    } catch (error) {
      console.log('Lidarr connection test error:', error);
      Alert.alert('Error', 'Failed to connect to Lidarr. Check your network connection.');
    } finally {
      setTestingService(null);
    }
  };

  const testJellyfinConnection = async () => {
    if (!jellyfinUrl) {
      Alert.alert('Error', 'Please enter Jellyfin URL');
      return;
    }

    setTestingService('jellyfin');
    try {
      const response = await fetch(`${jellyfinUrl}/System/Info/Public`);
      if (response.ok) {
        const data = await response.json();
        Alert.alert('Success', `Connected to Jellyfin successfully!\nServer: ${data.ServerName}\nVersion: ${data.Version}`);
      } else {
        Alert.alert('Error', 'Failed to connect to Jellyfin. Check your URL.');
      }
    } catch (error) {
      console.log('Jellyfin connection test error:', error);
      Alert.alert('Error', 'Failed to connect to Jellyfin. Check your network connection.');
    } finally {
      setTestingService(null);
    }
  };

  const saveSettings = async () => {
    if (!lidarrEnabled && !jellyfinEnabled) {
      Alert.alert('Error', 'Please enable at least one service (Lidarr or Jellyfin)');
      return;
    }

    if (lidarrEnabled && (!lidarrUrl || !lidarrApiKey)) {
      Alert.alert('Error', 'Please fill in all Lidarr fields or disable Lidarr');
      return;
    }

    if (jellyfinEnabled && !jellyfinUrl) {
      Alert.alert('Error', 'Please fill in Jellyfin URL or disable Jellyfin');
      return;
    }

    setIsLoading(true);
    try {
      // Save Lidarr settings
      if (lidarrEnabled) {
        await AsyncStorage.setItem('lidarr_url', lidarrUrl);
        await AsyncStorage.setItem('lidarr_api_key', lidarrApiKey);
      } else {
        await AsyncStorage.removeItem('lidarr_url');
        await AsyncStorage.removeItem('lidarr_api_key');
      }

      // Save Jellyfin settings
      if (jellyfinEnabled) {
        await AsyncStorage.setItem('jellyfin_url', jellyfinUrl);
        await AsyncStorage.setItem('jellyfin_username', jellyfinUsername);
        // Note: We don't save password for security reasons
      } else {
        await AsyncStorage.removeItem('jellyfin_url');
        await AsyncStorage.removeItem('jellyfin_username');
        await AsyncStorage.removeItem('jellyfin_access_token');
        await AsyncStorage.removeItem('jellyfin_user_id');
      }
      
      Alert.alert('Success', 'Settings saved successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.log('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={commonStyles.scrollContent}>
        <View style={styles.header}>
          <Icon name="settings" size={60} style={styles.headerIcon} />
          <Text style={commonStyles.title}>Server Configuration</Text>
          <Text style={commonStyles.bodySecondary}>
            Configure your music services. You can use either Lidarr, Jellyfin, or both.
          </Text>
        </View>
        
        {/* Lidarr Section */}
        <View style={[commonStyles.card, styles.serviceCard]}>
          <View style={commonStyles.rowBetween}>
            <View style={commonStyles.row}>
              <Icon name="library" size={24} style={styles.serviceIcon} />
              <View>
                <Text style={commonStyles.heading}>Lidarr</Text>
                <Text style={commonStyles.caption}>Music collection management</Text>
              </View>
            </View>
            <Switch
              value={lidarrEnabled}
              onValueChange={setLidarrEnabled}
              trackColor={{ false: colors.disabled, true: colors.primary }}
              thumbColor={lidarrEnabled ? colors.accent : colors.textSecondary}
            />
          </View>
          
          {lidarrEnabled && (
            <View style={styles.serviceConfig}>
              <View style={commonStyles.divider} />
              
              <Text style={commonStyles.label}>Server URL</Text>
              <TextInput
                style={commonStyles.input}
                value={lidarrUrl}
                onChangeText={setLidarrUrl}
                placeholder="http://your-server:8686"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
              
              <Text style={[commonStyles.label, { marginTop: spacing.md }]}>API Key</Text>
              <TextInput
                style={commonStyles.input}
                value={lidarrApiKey}
                onChangeText={setLidarrApiKey}
                placeholder="Your Lidarr API key"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
              />
              
              <Button
                text={testingService === 'lidarr' ? "Testing..." : "Test Connection"}
                onPress={testLidarrConnection}
                style={[buttonStyles.secondary, { marginTop: spacing.md }]}
              />
            </View>
          )}
        </View>

        {/* Jellyfin Section */}
        <View style={[commonStyles.card, styles.serviceCard]}>
          <View style={commonStyles.rowBetween}>
            <View style={commonStyles.row}>
              <Icon name="musical-notes" size={24} style={styles.serviceIcon} />
              <View>
                <Text style={commonStyles.heading}>Jellyfin</Text>
                <Text style={commonStyles.caption}>Music streaming and playback</Text>
              </View>
            </View>
            <Switch
              value={jellyfinEnabled}
              onValueChange={setJellyfinEnabled}
              trackColor={{ false: colors.disabled, true: colors.primary }}
              thumbColor={jellyfinEnabled ? colors.accent : colors.textSecondary}
            />
          </View>
          
          {jellyfinEnabled && (
            <View style={styles.serviceConfig}>
              <View style={commonStyles.divider} />
              
              <Text style={commonStyles.label}>Server URL</Text>
              <TextInput
                style={commonStyles.input}
                value={jellyfinUrl}
                onChangeText={setJellyfinUrl}
                placeholder="http://your-jellyfin:8096"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
              
              <Text style={[commonStyles.label, { marginTop: spacing.md }]}>Username (Optional)</Text>
              <TextInput
                style={commonStyles.input}
                value={jellyfinUsername}
                onChangeText={setJellyfinUsername}
                placeholder="Your Jellyfin username"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
              
              <Text style={[commonStyles.label, { marginTop: spacing.md }]}>Password (Optional)</Text>
              <TextInput
                style={commonStyles.input}
                value={jellyfinPassword}
                onChangeText={setJellyfinPassword}
                placeholder="Your Jellyfin password"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
              />
              
              <Button
                text={testingService === 'jellyfin' ? "Testing..." : "Test Connection"}
                onPress={testJellyfinConnection}
                style={[buttonStyles.secondary, { marginTop: spacing.md }]}
              />
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <Button
            text={isLoading ? "Saving..." : "Save Settings"}
            onPress={saveSettings}
            style={[buttonStyles.primary, { marginBottom: spacing.md }]}
          />
          <Button
            text="Back"
            onPress={() => router.back()}
            style={buttonStyles.secondary}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerIcon: {
    marginBottom: spacing.md,
    color: colors.primary,
  },
  serviceCard: {
    marginBottom: spacing.md,
  },
  serviceIcon: {
    marginRight: spacing.md,
    color: colors.primary,
  },
  serviceConfig: {
    marginTop: spacing.md,
  },
  actions: {
    marginTop: spacing.lg,
  },
});