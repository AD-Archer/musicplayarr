import { Text, View, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '../components/Icon';
import Button from '../components/Button';
import { router } from 'expo-router';
import { commonStyles, buttonStyles, colors, spacing } from '../styles/commonStyles';
import { useState, useEffect } from 'react';
import { StyleSheet } from 'react-native';

interface ServiceStatus {
  lidarr: {
    enabled: boolean;
    connected: boolean;
    stats?: {
      artistCount: number;
      albumCount: number;
      trackCount: number;
    };
  };
  jellyfin: {
    enabled: boolean;
    connected: boolean;
    stats?: {
      serverName: string;
      version: string;
    };
  };
}

export default function MainScreen() {
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus>({
    lidarr: { enabled: false, connected: false },
    jellyfin: { enabled: false, connected: false },
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async () => {
    setIsLoading(true);
    try {
      const lidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const lidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');
      const jellyfinUrl = await AsyncStorage.getItem('jellyfin_url');

      const newStatus: ServiceStatus = {
        lidarr: { enabled: !!(lidarrUrl && lidarrApiKey), connected: false },
        jellyfin: { enabled: !!jellyfinUrl, connected: false },
      };

      // Test Lidarr connection if enabled
      if (newStatus.lidarr.enabled) {
        try {
          const response = await fetch(`${lidarrUrl}/api/v1/system/status?apikey=${lidarrApiKey}`);
          if (response.ok) {
            newStatus.lidarr.connected = true;
            // Fetch basic stats
            try {
              const artistsResponse = await fetch(`${lidarrUrl}/api/v1/artist?apikey=${lidarrApiKey}`);
              if (artistsResponse.ok) {
                const artists = await artistsResponse.json();
                const stats = artists.reduce((acc: any, artist: any) => {
                  acc.artistCount++;
                  acc.albumCount += artist.statistics?.albumCount || 0;
                  acc.trackCount += artist.statistics?.trackCount || 0;
                  return acc;
                }, { artistCount: 0, albumCount: 0, trackCount: 0 });
                newStatus.lidarr.stats = stats;
              }
            } catch (error) {
              console.log('Error fetching Lidarr stats:', error);
            }
          }
        } catch (error) {
          console.log('Lidarr connection failed:', error);
        }
      }

      // Test Jellyfin connection if enabled
      if (newStatus.jellyfin.enabled) {
        try {
          const response = await fetch(`${jellyfinUrl}/System/Info/Public`);
          if (response.ok) {
            const data = await response.json();
            newStatus.jellyfin.connected = true;
            newStatus.jellyfin.stats = {
              serverName: data.ServerName || 'Jellyfin Server',
              version: data.Version || 'Unknown',
            };
          }
        } catch (error) {
          console.log('Jellyfin connection failed:', error);
        }
      }

      setServiceStatus(newStatus);
    } catch (error) {
      console.log('Error checking configuration:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderServiceCard = (service: 'lidarr' | 'jellyfin') => {
    const status = serviceStatus[service];
    const isLidarr = service === 'lidarr';
    
    return (
      <View key={service} style={[commonStyles.card, styles.serviceCard]}>
        <View style={commonStyles.rowBetween}>
          <View style={commonStyles.row}>
            <View style={[styles.serviceIcon, { 
              backgroundColor: status.connected ? colors.success : status.enabled ? colors.warning : colors.disabled 
            }]}>
              <Icon 
                name={isLidarr ? 'library' : 'musical-notes'} 
                size={24} 
                style={{ color: colors.text }} 
              />
            </View>
            <View>
              <Text style={commonStyles.heading}>
                {isLidarr ? 'Lidarr' : 'Jellyfin'}
              </Text>
              <Text style={[commonStyles.caption, { 
                color: status.connected ? colors.success : status.enabled ? colors.warning : colors.textSecondary 
              }]}>
                {status.connected ? 'Connected' : status.enabled ? 'Configured' : 'Not configured'}
              </Text>
            </View>
          </View>
          <View style={[styles.statusDot, { 
            backgroundColor: status.connected ? colors.success : status.enabled ? colors.warning : colors.disabled 
          }]} />
        </View>
        
        {status.connected && status.stats && (
          <View style={styles.statsContainer}>
            <View style={commonStyles.divider} />
            {isLidarr ? (
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{status.stats.artistCount}</Text>
                  <Text style={styles.statLabel}>Artists</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{status.stats.albumCount}</Text>
                  <Text style={styles.statLabel}>Albums</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{status.stats.trackCount}</Text>
                  <Text style={styles.statLabel}>Tracks</Text>
                </View>
              </View>
            ) : (
              <View style={styles.jellyfinInfo}>
                <Text style={commonStyles.caption}>
                  Server: {status.stats.serverName}
                </Text>
                <Text style={commonStyles.caption}>
                  Version: {status.stats.version}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={commonStyles.centerContent}>
        <Icon name="refresh" size={60} style={[commonStyles.emptyStateIcon, { color: colors.primary }]} />
        <Text style={commonStyles.title}>Loading...</Text>
        <Text style={commonStyles.bodySecondary}>Checking service configuration</Text>
      </View>
    );
  }

  const hasAnyService = serviceStatus.lidarr.enabled || serviceStatus.jellyfin.enabled;
  const hasConnectedService = serviceStatus.lidarr.connected || serviceStatus.jellyfin.connected;

  if (!hasAnyService) {
    return (
      <View style={commonStyles.centerContent}>
        <View style={commonStyles.emptyState}>
          <Icon name="settings" size={60} style={[commonStyles.emptyStateIcon, { color: colors.textSecondary }]} />
          <Text style={commonStyles.emptyStateTitle}>Welcome to Lidarr Mobile</Text>
          <Text style={commonStyles.emptyStateDescription}>
            Get started by configuring your music services. You can use Lidarr for music management, 
            Jellyfin for streaming, or both together.
          </Text>
          <Button
            text="Setup Services"
            onPress={() => router.push('/setup')}
            style={[buttonStyles.primary, { marginTop: spacing.lg }]}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView contentContainerStyle={commonStyles.scrollContent}>
        <View style={styles.header}>
          <Icon name="musical-notes" size={60} style={[styles.headerIcon, { color: colors.primary }]} />
          <Text style={commonStyles.title}>Lidarr Mobile</Text>
          <Text style={commonStyles.bodySecondary}>
            Your music collection at your fingertips
          </Text>
        </View>

        <View style={styles.servicesSection}>
          <Text style={[commonStyles.sectionTitle, { textAlign: 'left' }]}>Services</Text>
          {serviceStatus.lidarr.enabled && renderServiceCard('lidarr')}
          {serviceStatus.jellyfin.enabled && renderServiceCard('jellyfin')}
        </View>

        <View style={styles.actionsSection}>
          <Button
            text="Browse Library"
            onPress={() => router.push('/library')}
            style={[buttonStyles.primary, { marginBottom: spacing.md }]}
          />
          
          {hasConnectedService && (
            <Button
              text="Music Player"
              onPress={() => router.push('/player')}
              style={[buttonStyles.accent, { marginBottom: spacing.md }]}
            />
          )}
          
          <Button
            text="Settings"
            onPress={() => router.push('/setup')}
            style={buttonStyles.secondary}
          />
        </View>

        <View style={styles.refreshSection}>
          <Button
            text="Refresh Status"
            onPress={checkConfiguration}
            style={[buttonStyles.text, { marginTop: spacing.md }]}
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
  },
  servicesSection: {
    marginBottom: spacing.xl,
  },
  serviceCard: {
    marginBottom: spacing.md,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statsContainer: {
    marginTop: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  jellyfinInfo: {
    marginTop: spacing.sm,
  },
  actionsSection: {
    marginBottom: spacing.lg,
  },
  refreshSection: {
    alignItems: 'center',
  },
});