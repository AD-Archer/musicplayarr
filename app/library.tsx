import { Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import Icon from '../components/Icon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';

interface Artist {
  id: number;
  artistName: string;
  albumCount: number;
  trackCount: number;
  status: string;
}

export default function LibraryScreen() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchArtists();
  }, []);

  const fetchArtists = async () => {
    try {
      const lidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const lidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');

      if (!lidarrUrl || !lidarrApiKey) {
        console.log('Lidarr not configured');
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${lidarrUrl}/api/v1/artist?apikey=${lidarrApiKey}`);
      if (response.ok) {
        const data = await response.json();
        setArtists(data.slice(0, 20)); // Limit to first 20 for demo
        console.log('Fetched artists:', data.length);
      } else {
        console.log('Failed to fetch artists');
      }
    } catch (error) {
      console.log('Error fetching artists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderArtist = (artist: Artist) => (
    <TouchableOpacity
      key={artist.id}
      style={styles.artistCard}
      onPress={() => router.push(`/artist/${artist.id}`)}
    >
      <View style={styles.artistInfo}>
        <Icon name="person" size={24} style={{ marginRight: 10 }} />
        <View style={styles.artistDetails}>
          <Text style={styles.artistName}>{artist.artistName}</Text>
          <Text style={styles.artistStats}>
            {artist.albumCount} albums • {artist.trackCount} tracks
          </Text>
          <Text style={[styles.status, { color: artist.status === 'continuing' ? colors.accent : colors.grey }]}>
            {artist.status}
          </Text>
        </View>
      </View>
      <Icon name="chevron-forward" size={20} />
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={commonStyles.container}>
        <View style={commonStyles.content}>
          <Icon name="musical-notes" size={60} style={{ marginBottom: 20 }} />
          <Text style={commonStyles.title}>Loading Library...</Text>
          <Text style={commonStyles.text}>Fetching your music collection</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <View style={styles.header}>
        <Text style={commonStyles.title}>Music Library</Text>
        <Text style={commonStyles.text}>{artists.length} artists found</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {artists.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="library" size={60} style={{ marginBottom: 20 }} />
            <Text style={commonStyles.text}>No artists found</Text>
            <Text style={[commonStyles.text, { fontSize: 14, opacity: 0.7 }]}>
              Make sure your Lidarr instance is configured and has music
            </Text>
          </View>
        ) : (
          artists.map(renderArtist)
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <Button
          text="Refresh"
          onPress={fetchArtists}
          style={[buttonStyles.backButton, { flex: 1, marginRight: 10 }]}
        />
        <Button
          text="Back"
          onPress={() => router.back()}
          style={[buttonStyles.backButton, { flex: 1 }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  artistCard: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  artistInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  artistDetails: {
    flex: 1,
  },
  artistName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  artistStats: {
    fontSize: 14,
    color: colors.grey,
    marginBottom: 2,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  bottomNav: {
    flexDirection: 'row',
    padding: 20,
  },
});