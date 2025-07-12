import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import MusicItem, { MusicItemData } from './MusicItem';
import SearchBar from './SearchBar';
import CategorySelector, { MusicCategory } from './CategorySelector';
import { usePlayer } from '../../contexts/PlayerContext';
import { useDatabase } from '../../contexts/DatabaseContext';
import { getMusicTracks, searchMusicTracks, saveMusicTrack } from '../../services/database';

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
}

export default function MusicList({ onPlay }: MusicListProps) {
  const { playTrack } = usePlayer();
  const { isInitialized, isLoading: dbLoading } = useDatabase();
  const [selectedCategory, setSelectedCategory] = useState<MusicCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [musicData, setMusicData] = useState<MusicItemData[]>([]);

  // Load data from database when database is initialized
  useEffect(() => {
    const loadMusicData = async () => {
      if (!isInitialized) return;
      
      try {
        setIsLoading(true);
        
        // First check if we have any data in the database
        const dbTracks = await getMusicTracks();
        
        if (dbTracks.length === 0) {
          // If no data in database, save mock data for development
          console.log('No tracks found in database, adding mock data...');
          for (const track of mockMusicData) {
            await saveMusicTrack(track);
          }
          // Reload from database
          const newTracks = await getMusicTracks();
          setMusicData(newTracks);
        } else {
          setMusicData(dbTracks);
        }
      } catch (error) {
        console.error('Error loading music data:', error);
        // Fallback to mock data if database fails
        setMusicData(mockMusicData);
      } finally {
        setIsLoading(false);
      }
    };

    loadMusicData();
  }, [isInitialized]);

  // Handle search with database
  useEffect(() => {
    const performSearch = async () => {
      if (!isInitialized) return;
      
      try {
        setIsLoading(true);
        
        if (searchQuery.trim()) {
          const results = await searchMusicTracks(searchQuery);
          setMusicData(results);
        } else {
          const allTracks = await getMusicTracks();
          setMusicData(allTracks);
        }
      } catch (error) {
        console.error('Error searching tracks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce search
    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, isInitialized]);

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
        item.name.toLowerCase().includes(query) ||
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

  return (
    <View style={{ flex: 1 }}>
      <SearchBar
        placeholder="Search songs, albums, artists..."
        onSearch={setSearchQuery}
      />
      
      <CategorySelector
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {(isLoading || dbLoading) ? (
        <View style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <ActivityIndicator size="large" color="#4ecdc4" />
          <Text style={{
            fontSize: 16,
            color: '#888888',
            marginTop: 16,
          }}>
            {dbLoading ? 'Initializing database...' : 'Loading music...'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={{
            paddingBottom: 100, // Space for tab navigator
          }}
        />
      )}
    </View>
  );
}
