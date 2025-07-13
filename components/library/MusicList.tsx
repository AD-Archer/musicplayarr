import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import MusicItem, { MusicItemData } from './MusicItem';
import SearchBar from './SearchBar';
import CategorySelector, { MusicCategory } from './CategorySelector';
import { usePlayer } from '../../contexts/PlayerContext';
import { useJellyfin } from '../../contexts/JellyfinContext';

import { useDatabase } from '../../contexts/DatabaseContext';

// Mock data for development - this will be replaced with database data
const mockMusicData: MusicItemData[] = [
  {
    id: '1',
    name: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    duration: '5:55',
    type: 'song',
  },
  {
    id: '2',
    name: 'Stairway to Heaven',
    artist: 'Led Zeppelin',
    album: 'Led Zeppelin IV',
    duration: '8:02',
    type: 'song',
  },
  {
    id: '3',
    name: 'Abbey Road',
    artist: 'The Beatles',
    type: 'album',
  },
  {
    id: '4',
    name: 'The Beatles',
    type: 'artist',
  },
  {
    id: '5',
    name: 'Classic Rock Favorites',
    type: 'playlist',
  },
  {
    id: '6',
    name: 'Hotel California',
    artist: 'Eagles',
    album: 'Hotel California',
    duration: '6:30',
    type: 'song',
  },
  {
    id: '7',
    name: 'Dark Side of the Moon',
    artist: 'Pink Floyd',
    type: 'album',
  },
  {
    id: '8',
    name: 'Queen',
    type: 'artist',
  },
];

interface MusicListProps {
  onPlay?: (item: MusicItemData) => void;
  selectedCategory: MusicCategory;
  onCategoryChange: (category: MusicCategory) => void;
}

export default function MusicList({ onPlay }: MusicListProps) {
  const { playTrack } = usePlayer();
  const { isInitialized, isLoading: dbLoading } = useDatabase();
  const [selectedCategory, setSelectedCategory] = useState<MusicCategory>('all');
  const { fetchMusic, isLoading: jellyfinLoading, error } = useJellyfin();
  const [musicData, setMusicData] = useState<MusicItemData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Load data from Jellyfin
  useEffect(() => {
    const loadMusicData = async () => {
      setIsLoading(true);
      try {
        const tracks = await fetchMusic();
        setMusicData(tracks);
      } catch (e) {
        setMusicData([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadMusicData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const filteredData = musicData.filter((item) => {
    // Filter by category
    if (selectedCategory !== 'all') {
      const categoryMap: Record<MusicCategory, string[]> = {
        all: [],
        songs: ['song'],
        albums: ['album'],
        artists: ['artist'],
        playlists: ['playlist'],
      };
      if (!categoryMap[selectedCategory].includes(item.type)) {
        return false;
      }
    }
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        item.name?.toLowerCase().includes(query) ||
        item.artist?.toLowerCase().includes(query) ||
        item.album?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const handleItemPress = (item: MusicItemData) => {
    if (item.type === 'song') {
      // Play the song
      onPlay?.(item);
    } else if (item.type === 'album') {
      // Navigate to album view
      console.log('Navigate to album:', item.name);
    } else if (item.type === 'artist') {
      // Navigate to artist view
      console.log('Navigate to artist:', item.name);
    } else if (item.type === 'playlist') {
      // Navigate to playlist view
      console.log('Navigate to playlist:', item.name);
    }
  };

  const handlePlay = (item: MusicItemData) => {
    playTrack(item);
    onPlay?.(item);
    // Navigate to player if not already there
    router.push('/player');
  };

  const renderItem = ({ item }: { item: MusicItemData }) => (
    <MusicItem
      item={item}
      onPress={handleItemPress}
      onPlay={handlePlay}
      showPlayButton={item.type === 'song'}
    />
  );

  // Render empty state for FlatList
  const renderEmptyState = () => (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 40,
    }}>
      <Text style={{
        fontSize: 18,
        color: '#888888',
        textAlign: 'center',
      }}>
        {searchQuery ? 'No results found' : 'No music available'}
      </Text>
      <Text style={{
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
        marginTop: 8,
      }}>
        {searchQuery 
          ? 'Try adjusting your search terms' 
          : 'Connect to Jellyfin to see your music library'
        }
      </Text>
    </View>
  );

  // Render loading, error, or list
  if (isLoading || dbLoading || jellyfinLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#4ecdc4" />
        <Text style={{ fontSize: 16, color: '#888888', marginTop: 16 }}>
          {dbLoading ? 'Initializing database...' : jellyfinLoading ? 'Loading music from Jellyfin...' : 'Loading music...'}
        </Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: 'red' }}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, marginTop: 10 }}>
      <SearchBar
        placeholder="Search songs, albums, artists..."
        onSearch={setSearchQuery}
      />
      <CategorySelector
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        ListHeaderComponent={<View style={{ height: 10 }} />}
        contentContainerStyle={{
          paddingBottom: 100, // Space for tab navigator
        }}
      />
    </View>
  );
}
