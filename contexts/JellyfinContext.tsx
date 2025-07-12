import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchJellyfinMusic } from '../services/fetchJellyfinMusic';
import { MusicItemData } from '../components/library/MusicItem';

interface JellyfinContextProps {
  jellyfinUrl: string;
  jellyfinUsername: string;
  jellyfinToken: string;
  setJellyfinUrl: (url: string) => void;
  setJellyfinUsername: (username: string) => void;
  setJellyfinToken: (token: string) => void;
  fetchMusic: () => Promise<MusicItemData[]>;
  isLoading: boolean;
  error: string | null;
}

const JellyfinContext = createContext<JellyfinContextProps | undefined>(undefined);

export const JellyfinProvider = ({ children }: { children: ReactNode }) => {
  const [jellyfinUrl, setJellyfinUrl] = useState('');
  const [jellyfinUsername, setJellyfinUsername] = useState('');
  const [jellyfinToken, setJellyfinToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const url = await AsyncStorage.getItem('jellyfin_url');
      const username = await AsyncStorage.getItem('jellyfin_username');
      const token = await AsyncStorage.getItem('jellyfin_access_token');
      if (url) setJellyfinUrl(url);
      if (username) setJellyfinUsername(username);
      if (token) setJellyfinToken(token);
    })();
  }, []);

  const fetchMusic = async (): Promise<MusicItemData[]> => {
    setIsLoading(true);
    setError(null);
    try {
      if (!jellyfinUrl || !jellyfinToken) throw new Error('Jellyfin not configured');
      const tracks = await fetchJellyfinMusic(jellyfinUrl, jellyfinToken);
      return tracks;
    } catch (e: any) {
      setError(e.message || 'Failed to fetch music');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <JellyfinContext.Provider value={{
      jellyfinUrl,
      jellyfinUsername,
      jellyfinToken,
      setJellyfinUrl,
      setJellyfinUsername,
      setJellyfinToken,
      fetchMusic,
      isLoading,
      error,
    }}>
      {children}
    </JellyfinContext.Provider>
  );
};

export const useJellyfin = () => {
  const ctx = useContext(JellyfinContext);
  if (!ctx) throw new Error('useJellyfin must be used within JellyfinProvider');
  return ctx;
};
