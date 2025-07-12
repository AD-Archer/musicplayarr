import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MusicItemData } from '../components/library/MusicItem';
import { addToPlayHistory, saveMusicTrack } from '../services/database';

interface PlayerContextType {
  currentTrack: MusicItemData | null;
  isPlaying: boolean;
  setCurrentTrack: (track: MusicItemData | null) => void;
  setIsPlaying: (playing: boolean) => void;
  playTrack: (track: MusicItemData) => void;
  pauseTrack: () => void;
  togglePlayPause: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<MusicItemData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playTrack = async (track: MusicItemData) => {
    try {
      setCurrentTrack(track);
      setIsPlaying(true);
      console.log('Now playing:', track.name);
      
      // Save track to database if it doesn't exist
      await saveMusicTrack(track);
      
      // Add to play history
      await addToPlayHistory(track);
      
      // TODO: Integrate with actual audio player
    } catch (error) {
      console.error('Error playing track:', error);
    }
  };

  const pauseTrack = () => {
    setIsPlaying(false);
    console.log('Paused');
  };

  const togglePlayPause = () => {
    if (currentTrack) {
      setIsPlaying(!isPlaying);
      console.log(isPlaying ? 'Paused' : 'Playing');
    }
  };

  return (
    <PlayerContext.Provider value={{
      currentTrack,
      isPlaying,
      setCurrentTrack,
      setIsPlaying,
      playTrack,
      pauseTrack,
      togglePlayPause,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
