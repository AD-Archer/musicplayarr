import { Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors, spacing } from '../styles/commonStyles';
import Icon from '../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';
import { lidarrApi, Artist as LidarrArtist } from '../services/lidarrApi';
import { jellyfinApi, JellyfinItem } from '../services/jellyfinApi';

interface LibraryItem {
  id: string;
  name: string;
  albumCount?: number;
  trackCount?: number;
  status?: string;
  type: 'lidarr' | 'jellyfin';
  imageUrl?: string;
}

export default function LibraryScreen() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeService, setActiveService] = useState<'lidarr' | 'jellyfin' | 'both'>('both');
  const [lidarrEnabled, setLidarrEnabled] = useState(false);
  const [jellyfinEnabled, setJellyfinEnabled] = useState(false);

  useEffect(() => {
    checkServices();
  }, []);

  const checkServices = async () => {
    try {
      const lidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const jellyfinUrl = await AsyncStorage.getItem('jellyfin_url');
      
      const lidarrAvailable = !!(lidarrUrl && await AsyncStorage.getItem('lidarr_api_key'));
      const jellyfinAvailable = !!jellyfinUrl;
      
      setLidarrEnabled(lidarrAvailable);
      setJellyfinEnabled(jellyfinAvailable);
      
      if (lidarrAvailable && jellyfinAvailable) {
        setActiveService('both');
      } else if (lidarrAvailable) {
        setActiveService('lidarr');
      } else if (jellyfinAvailable) {
        setActiveService('jellyfin');
      }
      
      await fetchLibraryData();
    } catch (error) {
      console.log('Error checking services:', error);
      setIsLoading(false);
    }
  };

  const fetchLibraryData = async () => {
    setIsLoading(true);
    const allItems: LibraryItem[] = [];

    try {
      // Fetch Lidarr data if enabled
      if (lidarrEnabled && (activeService === 'lidarr' || activeService === 'both')) {
        try {
          const initialized = await lidarrApi.initialize();
          if (initialized) {
            const artists = await lidarrApi.getArtists();
            const lidarrItems: LibraryItem[] = artists.slice(0, 20).map((artist: LidarrArtist) => ({
              id: `lidarr-${artist.id}`,
              name: artist.artistName,
              albumCount: artist.statistics?.albumCount || artist.albumCount,
              trackCount: artist.statistics?.trackCount || artist.trackCount,
              status: artist.status,
              type: 'lidarr',
              imageUrl: artist.images?.find(img => img.coverType === 'poster')?.url,
            }));
            allItems.push(...lidarrItems);
            console.log('Fetched Lidarr artists:', lidarrItems.length);
          }
        } catch (error) {
          console.log('Error fetching Lidarr data:', error);
        }
      }

      // Fetch Jellyfin data if enabled
      if (jellyfinEnabled && (activeService === 'jellyfin' || activeService === 'both')) {
        try {
          const initialized = await jellyfinApi.initialize();
          if (initialized) {
            // Try to authenticate if we have credentials
            const username = await AsyncStorage.getItem('jellyfin_username');
            const accessToken = await AsyncStorage.getItem('jellyfin_access_token');
            
            if (!accessToken && username) {
              // We need to authenticate
              Alert.alert(
                'Jellyfin Authentication',
                'Please enter your Jellyfin password to access the library',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Go to Settings', onPress: () => router.push('/setup') }
                ]
              );
              setIsLoading(false);
              return;
            }

            const response = await jellyfinApi.getMusicArtists();
            const jellyfinItems: LibraryItem[] = response.Items.slice(0, 20).map((item: JellyfinItem) => ({
              id: `jellyfin-${item.Id}`,
              name: item.Name,
              albumCount: 0, // Jellyfin doesn't provide this directly in artist list
              trackCount: 0,
              type: 'jellyfin',
              imageUrl: item.ImageTags?.Primary ? jellyfinApi.getImageUrl(item.Id, 'Primary') : undefined,
            }));
            allItems.push(...jellyfinItems);
            console.log('Fetched Jellyfin artists:', jellyfinItems.length);
          }
        } catch (error) {
          console.log('Error fetching Jellyfin data:', error);
          if (error.message.includes('401') || error.message.includes('403')) {
            Alert.alert(
              'Authentication Required',
              'Please check your Jellyfin credentials in settings',
              [
                { text: 'OK' },
                { text: 'Go to Settings', onPress: () => router.push('/setup') }
              ]
            );
          }
        }
      }

      setItems(allItems);
    } catch (error) {
      console.log('Error fetching library data:', error);
      Alert.alert('Error', 'Failed to fetch library data. Please check your settings.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderServiceFilter = () => {
    if (!lidarrEnabled && !jellyfinEnabled) return null;
    if (!lidarrEnabled || !jellyfinEnabled) return null;

    return (
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, activeService === 'both' && styles.filterButtonActive]}
          onPress={() => setActiveService('both')}
        >
          <Text style={[styles.filterText, activeService === 'both' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, activeService === 'lidarr' && styles.filterButtonActive]}
          onPress={() => setActiveService('lidarr')}
        >
          <Text style={[styles.filterText, activeService === 'lidarr' && styles.filterTextActive]}>
            Lidarr
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, activeService === 'jellyfin' && styles.filterButtonActive]}
          onPress={() => setActiveService('jellyfin')}
        >
          <Text style={[styles.filterText, activeService === 'jellyfin' && styles.filterTextActive]}>
            Jellyfin
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItem = (item: LibraryItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.itemCard}
      onPress={() => {
        // Navigate to artist detail (to be implemented)
        console.log('Selected item:', item.name);
      }}
    >
      <View style={commonStyles.row}>
        <View style={styles.itemIcon}>
          <Icon 
            name={item.type === 'lidarr' ? 'library' : 'musical-notes'} 
            size={24} 
            style={{ color: item.type === 'lidarr' ? colors.primary : colors.accent }} 
          />
        </View>
        <View style={styles.itemDetails}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.albumCount !== undefined && item.trackCount !== undefined && (
            <Text style={styles.itemStats}>
              {item.albumCount} albums • {item.trackCount} tracks
            </Text>
          )}
          {item.status && (
            <Text style={[styles.itemStatus, { 
              color: item.status === 'continuing' ? colors.success : colors.textSecondary 
            }]}>
              {item.status}
            </Text>
          )}
          <Text style={styles.itemSource}>
            {item.type === 'lidarr' ? 'Lidarr' : 'Jellyfin'}
          </Text>
        </View>
      </View>
      <Icon name="chevron-forward" size={20} style={{ color: colors.textSecondary }} />
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={commonStyles.centerContent}>
        <Icon name="musical-notes" size={60} style={[commonStyles.emptyStateIcon, { color: colors.primary }]} />
        <Text style={commonStyles.title}>Loading Library...</Text>
        <Text style={commonStyles.bodySecondary}>Fetching your music collection</Text>
      </View>
    );
  }

  if (!lidarrEnabled && !jellyfinEnabled) {
    return (
      <View style={commonStyles.centerContent}>
        <View style={commonStyles.emptyState}>
          <Icon name="settings" size={60} style={[commonStyles.emptyStateIcon, { color: colors.textSecondary }]} />
          <Text style={commonStyles.emptyStateTitle}>No Services Configured</Text>
          <Text style={commonStyles.emptyStateDescription}>
            Please configure at least one service (Lidarr or Jellyfin) in settings to browse your music library.
          </Text>
          <Button
            text="Go to Settings"
            onPress={() => router.push('/setup')}
            style={[buttonStyles.primary, { marginTop: spacing.lg }]}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <View style={styles.header}>
        <Text style={commonStyles.title}>Music Library</Text>
        <Text style={commonStyles.bodySecondary}>
          {items.length} {items.length === 1 ? 'artist' : 'artists'} found
        </Text>
        {renderServiceFilter()}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {items.length === 0 ? (
          <View style={commonStyles.emptyState}>
            <Icon name="library" size={60} style={[commonStyles.emptyStateIcon, { color: colors.textSecondary }]} />
            <Text style={commonStyles.emptyStateTitle}>No Artists Found</Text>
            <Text style={commonStyles.emptyStateDescription}>
              Make sure your services are configured and have music available
            </Text>
          </View>
        ) : (
          items.map(renderItem)
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <Button
          text="Refresh"
          onPress={() => {
            fetchLibraryData();
          }}
          style={[buttonStyles.secondary, { flex: 1, marginRight: spacing.sm }]}
        />
        <Button
          text="Settings"
          onPress={() => router.push('/setup')}
          style={[buttonStyles.secondary, { flex: 1 }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterContainer: {
    flexDirection: 'row',
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...commonStyles.card,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  itemStats: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  itemStatus: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  itemSource: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  bottomNav: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});