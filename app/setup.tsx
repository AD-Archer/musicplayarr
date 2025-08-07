import { Text, View, TextInput, ScrollView, Alert, Switch, Platform, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, colors, spacing } from '../styles/commonStyles';
import Icon from '../components/Icon';
import { saveSetting, getSetting } from '../services/database';
import * as SecureStore from 'expo-secure-store';
import jellyfinApi from '../services/fetchJellyfinMusic';
import { useJellyfin } from '../contexts/JellyfinContext';
import { StyleSheet } from 'react-native';

export default function SetupScreen() {
  const { setJellyfinUrl: setCtxJellyfinUrl, setJellyfinUsername: setCtxJellyfinUsername, setJellyfinToken: setCtxJellyfinToken } = useJellyfin();
  // Tab state: 'lidarr' or 'jellyfin'
  const [activeTab, setActiveTab] = useState<'lidarr' | 'jellyfin'>('lidarr');
  // Lidarr settings
  const [lidarrEnabled, setLidarrEnabled] = useState(false);
  const [lidarrUrl, setLidarrUrl] = useState('');
  const [lidarrApiKey, setLidarrApiKey] = useState('');
  
  // Jellyfin settings
  const [jellyfinEnabled, setJellyfinEnabled] = useState(false);
  const [jellyfinUrl, setJellyfinUrl] = useState('');
  const [jellyfinUsername, setJellyfinUsername] = useState('');
  const [jellyfinPassword, setJellyfinPassword] = useState('');
  const [jellyfinPasswordSaved, setJellyfinPasswordSaved] = useState(false);
  const [jellyfinSSL, setJellyfinSSL] = useState(true); // default to true
  
  const [isLoading, setIsLoading] = useState(false);
  const [testingService, setTestingService] = useState<'lidarr' | 'jellyfin' | null>(null);

  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const savedLidarrUrl = await getSetting('lidarr_url');
      const savedLidarrApiKey = await getSetting('lidarr_api_key');
      const savedJellyfinUrl = await getSetting('jellyfin_url');
      const savedJellyfinUsername = await getSetting('jellyfin_username');
      const savedJellyfinPassword = await SecureStore.getItemAsync('jellyfin_password');

      if (savedLidarrUrl) {
        setLidarrUrl(savedLidarrUrl);
        setLidarrEnabled(true);
      }
      if (savedLidarrApiKey) setLidarrApiKey(savedLidarrApiKey);
      if (savedJellyfinUrl) {
        setJellyfinSSL(savedJellyfinUrl.startsWith('https://'));
        setJellyfinUrl(savedJellyfinUrl.replace(/^https?:\/\//, ''));
        setJellyfinEnabled(true);
      }
      if (savedJellyfinUsername) setJellyfinUsername(savedJellyfinUsername);
      if (savedJellyfinPassword) {
        setJellyfinPasswordSaved(true);
        setJellyfinPassword(''); // Always show empty, but keep flag for save
      }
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

  const normalizeJellyfinUrl = (url: string, ssl: boolean) => {
    let clean = url.trim();
    // Remove protocol if present
    clean = clean.replace(/^https?:\/\//, '');
    // Remove trailing slashes
    clean = clean.replace(/\/+$/, '');
    // Add port if missing (default 8096 for http, 443 for https)
    if (!/:[0-9]+$/.test(clean)) {
      clean += ':' + (ssl ? '443' : '8096');
    }
    // Add protocol
    clean = (ssl ? 'https://' : 'http://') + clean;
    return clean;
  };

  const testJellyfinConnection = async () => {
    if (!jellyfinUrl) {
      Alert.alert('Error', 'Please enter Jellyfin URL');
      return;
    }

    setTestingService('jellyfin');
    try {
      const fullUrl = normalizeJellyfinUrl(jellyfinUrl, jellyfinSSL);
      const response = await fetch(`${fullUrl}/System/Info/Public`);
      if (response.ok) {
        const data = await response.json();
        Alert.alert('Success', `Connected to Jellyfin successfully!\nServer: ${data.ServerName}\nVersion: ${data.Version}`);
      } else {
        Alert.alert('Error', `Failed to connect to Jellyfin. Check your URL, port, and SSL setting. [${response.status}]`);
      }
    } catch (error: any) {
      console.log('Jellyfin connection test error:', error);
      Alert.alert('Error', `Failed to connect to Jellyfin. ${error.message || 'Check your network connection.'}`);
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
        await saveSetting('lidarr_url', lidarrUrl);
        await saveSetting('lidarr_api_key', lidarrApiKey);
      } else {
        await saveSetting('lidarr_url', '');
        await saveSetting('lidarr_api_key', '');
      }

      // Save Jellyfin settings
      if (jellyfinEnabled) {
        const fullUrl = normalizeJellyfinUrl(jellyfinUrl, jellyfinSSL);
        await saveSetting('jellyfin_url', fullUrl);
        await saveSetting('jellyfin_username', jellyfinUsername);

        // Always attempt login if username and password are present
        let passwordToUse = jellyfinPassword;
        if (!jellyfinPassword && jellyfinPasswordSaved) {
          // If user didn't type a new password, use the saved one from SecureStore
          passwordToUse = await SecureStore.getItemAsync('jellyfin_password') || '';
        }
        if (jellyfinUsername && passwordToUse) {
          // Save password securely
          await SecureStore.setItemAsync('jellyfin_password', passwordToUse);
          setJellyfinPasswordSaved(true);
          // Use plain password for login, but only store in SecureStore
          console.log('[Setup] Attempting Jellyfin login with:', { fullUrl, jellyfinUsername });
          try {
            jellyfinApi.setBaseUrl(fullUrl);
            const response = await jellyfinApi.authenticateByName(jellyfinUsername, passwordToUse);
            if (response.AccessToken && response.User?.Id) {
              await saveSetting('jellyfin_access_token', response.AccessToken);
              await saveSetting('jellyfin_user_id', response.User.Id);
              console.log('[Setup] Jellyfin login successful, token and userId saved:', response.AccessToken, response.User.Id);
              // Update context immediately so app uses latest credentials
              setCtxJellyfinUrl(fullUrl);
              setCtxJellyfinUsername(jellyfinUsername);
              setCtxJellyfinToken(response.AccessToken);
              Alert.alert('Jellyfin Login Success', 'Successfully logged in to Jellyfin.');
            } else {
              throw new Error('No access token returned from Jellyfin');
            }
          } catch (err: any) {
            console.log('[Setup] Jellyfin login failed:', err);
            Alert.alert('Jellyfin Login Failed', err.message || 'Could not log in to Jellyfin. Please check your credentials, port, and SSL setting.');
            setIsLoading(false);
            return;
          }
        } else if (jellyfinUsername || jellyfinPassword) {
          Alert.alert('Jellyfin Login Skipped', 'Please enter both username and password to log in.');
        }
      } else {
        await saveSetting('jellyfin_url', '');
        await saveSetting('jellyfin_username', '');
        await saveSetting('jellyfin_access_token', '');
        await saveSetting('jellyfin_user_id', '');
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
      <View style={styles.headerModern}>
        <Icon name="settings" size={40} color={colors.primary} />
        <Text style={commonStyles.title}>Server Configuration</Text>
      </View>
      <View style={styles.tabHeader}>
        <Pressable
          style={[styles.tabButton, activeTab === 'lidarr' && styles.tabButtonActive]}
          onPress={() => setActiveTab('lidarr')}
        >
          <Icon name="library" size={20} color={activeTab === 'lidarr' ? colors.primary : colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'lidarr' && styles.tabTextActive]}>Lidarr</Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'jellyfin' && styles.tabButtonActive]}
          onPress={() => setActiveTab('jellyfin')}
        >
          <Icon name="musical-notes" size={20} color={activeTab === 'jellyfin' ? colors.primary : colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'jellyfin' && styles.tabTextActive]}>Jellyfin</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={commonStyles.scrollContent}>
        {activeTab === 'lidarr' && (
          <View style={[commonStyles.card, styles.serviceCard]}>
            <View style={commonStyles.rowBetween}>
              <View style={commonStyles.row}>
                <View style={{ marginRight: spacing.md }}>
                  <Icon name="library" size={24} color={colors.primary} />
                </View>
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
                <View style={{ marginTop: spacing.md }}>
                  <Button
                    text={testingService === 'lidarr' ? "Testing..." : "Test Connection"}
                    onPress={testLidarrConnection}
                  />
                </View>
              </View>
            )}
          </View>
        )}
        {activeTab === 'jellyfin' && (
          <View style={[commonStyles.card, styles.serviceCard]}>
            <View style={commonStyles.rowBetween}>
              <View style={commonStyles.row}>
                <View style={{ marginRight: spacing.md }}>
                  <Icon name="musical-notes" size={24} color={colors.primary} />
                </View>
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
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
                  <Text style={commonStyles.label}>SSL (https://)</Text>
                  <Switch
                    value={jellyfinSSL}
                    onValueChange={setJellyfinSSL}
                    style={{ marginLeft: 12 }}
                    trackColor={{ false: colors.disabled, true: colors.primary }}
                    thumbColor={jellyfinSSL ? colors.accent : colors.textSecondary}
                  />
                </View>
                <Text style={commonStyles.label}>Server Address (host[:port][/base])</Text>
                <TextInput
                  style={commonStyles.input}
                  value={jellyfinUrl}
                  onChangeText={setJellyfinUrl}
                  placeholder="your-jellyfin:8096 or your-jellyfin"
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
                  onChangeText={text => {
                    setJellyfinPassword(text);
                    if (text.length === 0) {
                      setJellyfinPasswordSaved(false);
                    }
                  }}
                  placeholder={jellyfinPasswordSaved ? 'Saved password (hidden)' : 'Your Jellyfin password'}
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                />
                {jellyfinPasswordSaved && jellyfinPassword.length === 0 && (
                  <View style={{ marginTop: 8 }}>
                    <Button
                      text="Clear Saved Password"
                      onPress={async () => {
                        await SecureStore.deleteItemAsync('jellyfin_password');
                        setJellyfinPasswordSaved(false);
                        setJellyfinPassword('');
                        Alert.alert('Password Cleared', 'Saved Jellyfin password has been removed.');
                      }}
                      variant="secondary"
                    />
                  </View>
                )}
                <View style={{ marginTop: spacing.md }}>
                  <Button
                    text={testingService === 'jellyfin' ? "Testing..." : "Test Connection"}
                    onPress={testJellyfinConnection}
                  />
                </View>
              </View>
            )}
          </View>
        )}
        <View style={styles.actions}>
          <View style={{ marginBottom: spacing.md }}>
            <Button
              text={isLoading ? "Saving..." : "Save Settings"}
              onPress={saveSettings}
            />
          </View>
          <Button
            text="Back"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerModern: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    justifyContent: 'center',
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
    padding: 4,
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'transparent',
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: colors.backgroundAlt,
  },
  tabText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  serviceCard: {
    marginBottom: spacing.md,
  },
  serviceConfig: {
    marginTop: spacing.md,
  },
  actions: {
    marginTop: spacing.lg,
  },
});