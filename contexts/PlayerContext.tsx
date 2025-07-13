import React, { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { MusicItemData } from '../components/library/MusicItem';
import { addToPlayHistory, saveMusicTrack, getSetting } from '../services/database';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { Alert } from 'react-native';
import JellyfinApiService from '../services/jellyfinApi';
import { useAppState } from '../hooks/useAppState';
import { configureBackgroundAudio, activateAudioSession, ensureBackgroundAudio } from '../services/backgroundAudio';
import { MediaSessionManager } from '../services/mediaSession';

export enum RepeatMode {
  OFF = 'off',
  SINGLE = 'single', 
  ALL = 'all'
}

interface PlayerContextType {
  // Current state
  currentTrack: MusicItemData | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  volume: number;
  
  // Queue management
  queue: MusicItemData[];
  currentIndex: number;
  
  // Playback modes
  isShuffled: boolean;
  repeatMode: RepeatMode;
  
  // Basic controls
  setCurrentTrack: (track: MusicItemData | null) => void;
  setIsPlaying: (playing: boolean) => void;
  playTrack: (track: MusicItemData) => void;
  pauseTrack: () => void;
  togglePlayPause: () => void;
  stopTrack: () => void;
  setVolume: (volume: number) => void;
  
  // Navigation controls
  nextTrack: () => void;
  previousTrack: () => void;
  seekTo: (position: number) => void;
  
  // Queue controls
  addToQueue: (track: MusicItemData) => void;
  addPlaylistToQueue: (tracks: MusicItemData[]) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  jumpToTrack: (index: number) => void;
  
  // Mode controls
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  
  // UI state
  showQueue: boolean;
  setShowQueue: (show: boolean) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  // Basic state
  const [currentTrack, setCurrentTrack] = useState<MusicItemData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1.0);
  
  // Queue state
  const [queue, setQueue] = useState<MusicItemData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [originalQueue, setOriginalQueue] = useState<MusicItemData[]>([]);
  
  // Playback modes
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(RepeatMode.OFF);
  
  // UI state
  const [showQueue, setShowQueue] = useState(false);
  
  // Audio object reference
  const soundRef = useRef<Audio.Sound | null>(null);
  const positionUpdateInterval = useRef<number | null>(null);
  // Prevent overlapping play calls
  const isLoadingRef = useRef(false);

  const loadAndPlayTrack = async (track: MusicItemData) => {
    // If the same track is currently loaded and playing, skip reload
    if (soundRef.current) {
      try {
        const prevStatus = await soundRef.current.getStatusAsync();
        if (prevStatus.isLoaded && prevStatus.isPlaying && currentTrack?.id === track.id) {
          console.log('Load skipped: track already playing');
          return;
        }
      } catch (err) {
        console.warn('Error checking current sound status:', err);
      }
    }
    if (isLoadingRef.current) {
      console.log('Track load already in progress');
      return;
    }
    isLoadingRef.current = true;
    try {
      // Stop any current playback
      await stopTrack();

      let audioUri = '';
      
      // Always try to get Jellyfin streaming URL first if this track has an ID
      if (track.id) {
        try {
          const jellyfinUrl = await getSetting('jellyfin_url');
          const jellyfinToken = await getSetting('jellyfin_access_token');
          
          console.log('Track attempting to play:', { 
            id: track.id, 
            name: track.name, 
            type: track.type,
            hasJellyfinUrl: !!jellyfinUrl,
            hasJellyfinToken: !!jellyfinToken
          });
          
          if (jellyfinUrl && jellyfinToken) {
            const jellyfinApi = new JellyfinApiService();
            await jellyfinApi.initialize();
            
            // Always try to get stream URL if we have credentials
            if (jellyfinApi.isInitialized()) {
              // Debug the URLs being generated
              jellyfinApi.debugStreamUrls(track.id);
              
              // Generate test URLs for browser testing
              const testUrls = jellyfinApi.getTestUrls(track.id);
              console.log('🌐 BROWSER TEST URLS:');
              testUrls.forEach(url => console.log(url));
              
              // First, check what format the server returns
              try {
                const formatInfo = await jellyfinApi.checkAudioFormat(track.id);
                console.log('📄 Server audio format info:', formatInfo);
                
                // Check if the format is compatible with React Native
                const compatibleFormats = ['audio/mpeg', 'audio/mp3', 'audio/aac', 'audio/mp4', 'audio/m4a'];
                const isCompatible = compatibleFormats.some(format => 
                  formatInfo.contentType.toLowerCase().includes(format.split('/')[1])
                );
                
                console.log('🎵 Format compatibility:', { 
                  contentType: formatInfo.contentType, 
                  isCompatible 
                });
                
                if (isCompatible) {
                  // Try direct stream first (original file)
                  audioUri = jellyfinApi.getDirectStreamUrl(track.id);
                  console.log('✅ Using direct stream (compatible format):', audioUri);
                } else {
                  // Try download endpoint first, then transcoding
                  try {
                    audioUri = jellyfinApi.getDownloadUrl(track.id);
                    console.log('🔄 Using download URL (may need transcoding):', audioUri);
                  } catch (downloadError) {
                    // Force transcoding to compatible format
                    audioUri = jellyfinApi.getTranscodedStreamUrl(track.id);
                    console.log('🔄 Using transcoded stream (incompatible format):', audioUri);
                  }
                }
              } catch (formatError) {
                console.warn('Format check failed, trying default stream:', formatError);
                audioUri = jellyfinApi.getDirectStreamUrl(track.id);
              }
              
              // Log the track ID for debugging
              console.log('Jellyfin track ID:', track.id);
              console.log('Jellyfin base URL:', jellyfinUrl);
            } else {
              console.warn('Jellyfin API not properly initialized');
            }
          } else {
            console.warn('Jellyfin credentials not available:', { 
              hasUrl: !!jellyfinUrl, 
              hasToken: !!jellyfinToken 
            });
          }
        } catch (error) {
          console.warn('Failed to get Jellyfin stream URL:', error);
          audioUri = ''; // Reset to empty so we fall back to other sources
        }
      }
      
      // Only fallback to filePath if Jellyfin didn't work and we have a filePath
      if (!audioUri && track.filePath) {
        audioUri = track.filePath;
        console.log('Using file path:', audioUri);
      }
      
      // If still no audio URI, that's an error - don't use demo audio
      if (!audioUri || audioUri.trim() === '') {
        throw new Error(`No valid audio source available for track "${track.name}". Please ensure Jellyfin is properly configured and the track exists.`);
      }
      
      console.log('Attempting to load audio from:', audioUri);

      // Configure audio session BEFORE creating the sound
      await activateAudioSession();

      let sound;
      try {
        const result = await Audio.Sound.createAsync(
          { uri: audioUri },
          { 
            shouldPlay: true, 
            isLooping: false,
            volume: volume,
            rate: 1.0,
            shouldCorrectPitch: true,
            // Enhanced background audio support
            isMuted: false,
            progressUpdateIntervalMillis: 1000,
          },
          // Status update callback for background handling
          (status) => {
            if (status.isLoaded) {
              setPosition((status as any).positionMillis || 0);
              setDuration((status as any).durationMillis || 0);
              
              // Handle track completion in background
              if ((status as any).didJustFinish) {
                nextTrack();
              }
            }
          }
        );
        sound = result.sound;
      } catch (audioError) {
        console.error('Failed to load primary audio source:', audioError);
        console.error('Failed URL was:', audioUri);
        
        // If this was a Jellyfin URL, try alternative endpoints and formats
        const isJellyfinUrl = audioUri.includes('jellyfin') || audioUri.includes('/Audio/');
        if (isJellyfinUrl && track.id) {
        try {
            console.log('Trying alternative Jellyfin formats...');
            const jellyfinApi = new JellyfinApiService();
            await jellyfinApi.initialize();
            // Fetch token for header auth
            const jellyfinToken = await getSetting('jellyfin_access_token');
            // Try different formats including header-based streaming for iOS
            const fallbackUrls: { url: string; format: string; headers?: Record<string, string> }[] = [
              { url: jellyfinApi.getDirectStreamUrl(track.id), format: 'Direct Stream', headers: { 'X-Emby-Token': jellyfinToken || '' } },
              { url: jellyfinApi.getDownloadUrl(track.id), format: 'Download', headers: { 'X-Emby-Token': jellyfinToken || '' } },
              { url: jellyfinApi.getAlternativeStreamUrl(track.id, 'mp3'), format: 'MP3' },
              { url: jellyfinApi.getAlternativeStreamUrl(track.id, 'aac'), format: 'AAC' },
              { url: jellyfinApi.getTranscodedStreamUrl(track.id), format: 'Transcoded M4A' },
              { url: jellyfinApi.getAlternativeStreamUrl(track.id, 'm4a'), format: 'M4A' }
            ];
            for (const fallback of fallbackUrls) {
              try {
                console.log(`🔄 Trying ${fallback.format} format:`, fallback.url);
                const source: any = fallback.headers
                  ? { uri: fallback.url, headers: fallback.headers }
                  : { uri: fallback.url };
                const result = await Audio.Sound.createAsync(
                  source,
                  { shouldPlay: true, isLooping: false, volume, rate: 1.0, shouldCorrectPitch: true }
                );
                sound = result.sound;
                audioUri = fallback.url;
                console.log(`✅ Successfully loaded with ${fallback.format} format`);
                break;
              } catch (fallbackError) {
                console.error(`❌ ${fallback.format} format failed:`, fallbackError);
              }
            }
            
            if (!sound) {
              throw new Error('All audio format fallbacks failed');
            }
          } catch (alternativeError) {
            console.error('All alternative formats failed:', alternativeError);
            // Fallback to local file path if available
            if (track.filePath) {
              console.log('Falling back to local file path:', track.filePath);
              try {
                const resultLocal = await Audio.Sound.createAsync(
                  { uri: track.filePath },
                  { 
                    shouldPlay: true, 
                    isLooping: false,
                    volume: volume,
                    rate: 1.0,
                    shouldCorrectPitch: true
                  }
                );
                sound = resultLocal.sound;
                audioUri = track.filePath;
                console.log('✅ Successfully loaded from local file path');
              } catch (localError) {
                console.error('Local file path fallback failed:', localError);
                throw audioError;
              }
            } else {
              throw audioError; // Throw original if no local path
            }
          }
        } else {
          throw audioError; // Not a Jellyfin URL, throw original error
        }
      }

      soundRef.current = sound;
      setCurrentTrack(track);
      setIsPlaying(true);
      
      // Activate audio session for background playback
      await activateAudioSession();
      
      // Setup media session for lock screen controls
      await MediaSessionManager.setupMediaSession({
        track,
        isPlaying: true,
        onPlay: () => togglePlayPause(),
        onPause: () => togglePlayPause(),
        onNext: () => nextTrack(),
        onPrevious: () => previousTrack(),
      });
      
      // Save to database
      await saveMusicTrack(track);
      await addToPlayHistory(track);
      console.log('🎵 Now playing:', track.name, 'from:', audioUri);
    } catch (error) {
      console.error('Error loading track:', error);
      setIsPlaying(false);
      // More specific error messages based on error type
      let errorMessage = `Could not load "${track.name}".`;
      if (error instanceof Error) {
        if (error.message.includes('-1008') || error.message.includes('-1100')) {
          errorMessage += ' The audio file appears to be corrupted or unavailable. Please check the Jellyfin server or try a different track.';
        } else if (error.message.includes('NSURLErrorDomain')) {
          errorMessage += ' Network error occurred. Please check your internet connection and Jellyfin server availability.';
        } else if (error.message.includes('Jellyfin not configured')) {
          errorMessage += ' Jellyfin server is not properly configured. Please check your settings.';
        } else if (error.message.includes('No valid audio source')) {
          errorMessage = error.message; // Use the full message for this specific error
        } else {
          errorMessage += ` Error: ${error.message}`;
        }
      }
      Alert.alert(
        'Playback Error', 
        errorMessage,
        [
          { text: 'OK' },
          { 
            text: 'Open Settings', 
            onPress: () => {
              // Navigate to settings if there's a navigation context
              console.log('User requested to open settings for Jellyfin configuration');
            }
          }
        ]
      );
    } finally {
      isLoadingRef.current = false;
    }
  }

  async function stopTrack() {
    try {
      if (soundRef.current) {
        try {
          const status = await soundRef.current.getStatusAsync();
          if (status.isLoaded) {
            await soundRef.current.stopAsync();
          }
          // Always unload to free resources and prevent duplicate playback
          await soundRef.current.unloadAsync();
        } catch (error) {
          console.warn('Error stopping/unloading sound:', error);
        }
        soundRef.current = null;
      }
      
      // Clear media session
      await MediaSessionManager.clearMediaNotification();
      
      setIsPlaying(false);
      setPosition(0);
    } catch (error) {
      console.error('Error stopping track:', error);
      // Force reset state even if stopping fails
      setIsPlaying(false);
      setPosition(0);
      soundRef.current = null;
    }
  }

  const nextTrack = async () => {
    if (queue.length === 0) return;
    
    let nextIndex = currentIndex;
    
    if (repeatMode === RepeatMode.SINGLE) {
      // Stay on same track
      if (currentTrack) {
        await loadAndPlayTrack(currentTrack);
      }
      return;
    }
    
    if (repeatMode === RepeatMode.ALL) {
      nextIndex = (currentIndex + 1) % queue.length;
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        // End of queue, stop playing
        await stopTrack();
        return;
      }
    }
    
    setCurrentIndex(nextIndex);
    await loadAndPlayTrack(queue[nextIndex]);
  };

  // Configure audio session for background playback
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        // Configure background audio session
        await configureBackgroundAudio();
        
        console.log('✅ Audio session and background support configured');
      } catch (error) {
        console.error('❌ Error configuring audio session:', error);
      }
    };
    
    initializeAudio();
    
    return () => {
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
      }
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(console.warn);
      }
    };
  }, []);

  // Update position periodically when playing
  useEffect(() => {
    if (isPlaying && soundRef.current) {
      positionUpdateInterval.current = setInterval(async () => {
        try {
          const status = await soundRef.current!.getStatusAsync();
          if (status.isLoaded) {
            setPosition(status.positionMillis || 0);
            setDuration(status.durationMillis || 0);
            
            // Auto-advance to next track when current track ends
            if (status.didJustFinish) {
              nextTrack();
            }
          }
        } catch (error) {
          console.error('Error getting playback status:', error);
        }
      }, 1000);
    } else {
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
        positionUpdateInterval.current = null;
      }
    }

    return () => {
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  // Auto-select first track if queue has items but no current track
  useEffect(() => {
    if (queue.length > 0 && !currentTrack) {
      setCurrentIndex(0);
      setCurrentTrack(queue[0]);
    }
  }, [queue, currentTrack]);

  // Handle app state changes for background audio
  useAppState({
    onBackground: async () => {
      console.log('🎵 App backgrounded - ensuring audio continues');
      
      // Force re-configure audio session for background playback
      await ensureBackgroundAudio();
      
      // Update media session to ensure lock screen controls work
      if (currentTrack) {
        MediaSessionManager.updateMediaNotification({
          track: currentTrack,
          isPlaying,
          onPlay: () => togglePlayPause(),
          onPause: () => togglePlayPause(),
          onNext: () => nextTrack(),
          onPrevious: () => previousTrack(),
        }).catch(console.warn);
      }
      
      // Double-check that audio is still playing and log status
      if (soundRef.current) {
        try {
          const status = await soundRef.current.getStatusAsync();
          console.log('🎵 Background audio status:', {
            isLoaded: status.isLoaded,
            isPlaying: status.isLoaded ? (status as any).isPlaying : false,
            position: status.isLoaded ? (status as any).positionMillis : 0,
            duration: status.isLoaded ? (status as any).durationMillis : 0,
          });
          
          // If audio stopped, try to resume it
          if (status.isLoaded && !(status as any).isPlaying && isPlaying) {
            console.log('🔄 Attempting to resume audio in background');
            await soundRef.current.playAsync();
          }
        } catch (error) {
          console.error('❌ Error checking background audio status:', error);
        }
      }
    },
    onForeground: () => {
      console.log('🎵 App foregrounded - syncing audio state');
      // Sync the UI state with actual audio state when returning to foreground
      if (soundRef.current) {
        soundRef.current.getStatusAsync().then((status) => {
          if (status.isLoaded) {
            setIsPlaying(status.isPlaying || false);
            setPosition(status.positionMillis || 0);
            setDuration(status.durationMillis || 0);
            
            // Update media session with current state
            if (currentTrack) {
              MediaSessionManager.updateMediaNotification({
                track: currentTrack,
                isPlaying: status.isPlaying || false,
                onPlay: () => togglePlayPause(),
                onPause: () => togglePlayPause(),
                onNext: () => nextTrack(),
                onPrevious: () => previousTrack(),
              }).catch(console.warn);
            }
          }
        }).catch(console.warn);
      }
    }
  });

  const playTrack = async (track: MusicItemData) => {
    // If track is not in queue, add it and set as current
    const existingIndex = queue.findIndex(t => t.id === track.id);
    if (existingIndex === -1) {
      const newQueue = [...queue, track];
      setQueue(newQueue);
      setCurrentIndex(newQueue.length - 1);
    } else {
      setCurrentIndex(existingIndex);
    }
    
    await loadAndPlayTrack(track);
  };

  const pauseTrack = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error pausing track:', error);
    }
  };

  const togglePlayPause = async () => {
    try {
      if (soundRef.current) {
        // Check if sound is loaded before trying to play/pause
        try {
          const status = await soundRef.current.getStatusAsync();
          if (status.isLoaded) {
            if (isPlaying) {
              await soundRef.current.pauseAsync();
              setIsPlaying(false);
            } else {
              await soundRef.current.playAsync();
              setIsPlaying(true);
            }
          } else {
            console.warn('Sound not loaded, attempting to reload track');
            if (currentTrack) {
              await loadAndPlayTrack(currentTrack);
            }
          }
        } catch (statusError) {
          console.warn('Error checking sound status:', statusError);
          // Try to reload the track
          if (currentTrack) {
            await loadAndPlayTrack(currentTrack);
          }
        }
      } else if (currentTrack) {
        await loadAndPlayTrack(currentTrack);
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  const previousTrack = async () => {
    if (queue.length === 0) return;
    
    // If more than 3 seconds into track, restart current track
    if (position > 3000) {
      await seekTo(0);
      return;
    }
    
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      if (repeatMode === RepeatMode.ALL) {
        prevIndex = queue.length - 1;
      } else {
        return; // Don't go before first track
      }
    }
    
    setCurrentIndex(prevIndex);
    await loadAndPlayTrack(queue[prevIndex]);
  };

  const seekTo = async (positionMillis: number) => {
    try {
      if (soundRef.current) {
        await soundRef.current.setPositionAsync(positionMillis);
        setPosition(positionMillis);
      }
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const addToQueue = (track: MusicItemData) => {
    setQueue(prev => {
      const newQueue = [...prev, track];
      // If no track is currently selected and we have items in queue, select the first one
      if (!currentTrack && newQueue.length > 0) {
        setCurrentIndex(0);
        setCurrentTrack(newQueue[0]);
      }
      return newQueue;
    });
  };

  const addPlaylistToQueue = (tracks: MusicItemData[]) => {
    setQueue(prev => {
      const newQueue = [...prev, ...tracks];
      // If no track is currently selected and we have items in queue, select the first one
      if (!currentTrack && newQueue.length > 0) {
        setCurrentIndex(0);
        setCurrentTrack(newQueue[0]);
      }
      return newQueue;
    });
  };

  const removeFromQueue = (index: number) => {
    const newQueue = queue.filter((_, i) => i !== index);
    setQueue(newQueue);
    
    if (index === currentIndex && newQueue.length > 0) {
      // If we removed current track, play next available
      const newIndex = Math.min(currentIndex, newQueue.length - 1);
      setCurrentIndex(newIndex);
      loadAndPlayTrack(newQueue[newIndex]);
    } else if (index < currentIndex) {
      // Adjust current index if we removed a track before current
      setCurrentIndex(currentIndex - 1);
    }
  };

  const clearQueue = async () => {
    await stopTrack();
    setQueue([]);
    setCurrentIndex(0);
    setCurrentTrack(null);
  };

  const jumpToTrack = async (index: number) => {
    if (index >= 0 && index < queue.length) {
      setCurrentIndex(index);
      await loadAndPlayTrack(queue[index]);
    }
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const toggleShuffle = () => {
    if (!isShuffled) {
      // Enable shuffle: save original order and shuffle queue
      setOriginalQueue([...queue]);
      const currentTrack = queue[currentIndex];
      const otherTracks = queue.filter((_, i) => i !== currentIndex);
      const shuffledOthers = shuffleArray(otherTracks);
      const newQueue = [currentTrack, ...shuffledOthers];
      setQueue(newQueue);
      setCurrentIndex(0);
    } else {
      // Disable shuffle: restore original order
      if (originalQueue.length > 0) {
        const currentTrack = queue[currentIndex];
        const originalIndex = originalQueue.findIndex(t => t.id === currentTrack?.id);
        setQueue(originalQueue);
        setCurrentIndex(originalIndex >= 0 ? originalIndex : 0);
        setOriginalQueue([]);
      }
    }
    setIsShuffled(!isShuffled);
  };

  const setVolume = async (newVolume: number) => {
    try {
      setVolumeState(newVolume);
      if (soundRef.current) {
        await soundRef.current.setVolumeAsync(newVolume);
      }
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  };

  const toggleRepeat = () => {
    const modes = [RepeatMode.OFF, RepeatMode.ALL, RepeatMode.SINGLE];
    const currentModeIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentModeIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  return (
    <PlayerContext.Provider value={{
      // Current state
      currentTrack,
      isPlaying,
      position,
      duration,
      volume,
      
      // Queue management
      queue,
      currentIndex,
      
      // Playback modes
      isShuffled,
      repeatMode,
      
      // Basic controls
      setCurrentTrack,
      setIsPlaying,
      playTrack,
      pauseTrack,
      togglePlayPause,
      stopTrack,
      setVolume,
      
      // Navigation controls
      nextTrack,
      previousTrack,
      seekTo,
      
      // Queue controls
      addToQueue,
      addPlaylistToQueue,
      removeFromQueue,
      clearQueue,
      jumpToTrack,
      
      // Mode controls
      toggleShuffle,
      toggleRepeat,
      
      // UI state
      showQueue,
      setShowQueue,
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
