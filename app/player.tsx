import { Text, View, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import Icon from '../components/Icon';
import { Audio } from 'expo-av';
import { StyleSheet } from 'react-native';

export default function PlayerScreen() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState({
    title: 'No track selected',
    artist: 'Unknown Artist',
    album: 'Unknown Album',
  });
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    return sound
      ? () => {
          console.log('Unloading Sound');
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const playPauseTrack = async () => {
    try {
      if (sound) {
        if (isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
          console.log('Paused track');
        } else {
          await sound.playAsync();
          setIsPlaying(true);
          console.log('Resumed track');
        }
      } else {
        // For demo purposes, we'll show an alert
        Alert.alert(
          'No Track Loaded',
          'Please select a track from your library to start playing.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.log('Error playing/pausing track:', error);
    }
  };

  const stopTrack = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        setIsPlaying(false);
        setPosition(0);
        console.log('Stopped track');
      }
    } catch (error) {
      console.log('Error stopping track:', error);
    }
  };

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <View style={commonStyles.container}>
      <View style={styles.playerContainer}>
        <Text style={commonStyles.title}>Now Playing</Text>
        
        <View style={styles.albumArt}>
          <Icon name="musical-note" size={80} />
        </View>

        <View style={styles.trackInfo}>
          <Text style={styles.trackTitle}>{currentTrack.title}</Text>
          <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
          <Text style={styles.trackAlbum}>{currentTrack.album}</Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: duration > 0 ? `${(position / duration) * 100}%` : '0%' }]} />
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={styles.controlButton} onPress={() => console.log('Previous track')}>
            <Icon name="play-skip-back" size={30} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.playButton} onPress={playPauseTrack}>
            <Icon name={isPlaying ? "pause" : "play"} size={40} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.controlButton} onPress={() => console.log('Next track')}>
            <Icon name="play-skip-forward" size={30} />
          </TouchableOpacity>
        </View>

        <View style={styles.additionalControls}>
          <TouchableOpacity style={styles.smallButton} onPress={stopTrack}>
            <Icon name="stop" size={24} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.smallButton} onPress={() => console.log('Shuffle')}>
            <Icon name="shuffle" size={24} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.smallButton} onPress={() => console.log('Repeat')}>
            <Icon name="repeat" size={24} />
          </TouchableOpacity>
        </View>

        <View style={commonStyles.buttonContainer}>
          <Button
            text="Browse Library"
            onPress={() => router.push('/library')}
            style={[buttonStyles.instructionsButton, { marginBottom: 10 }]}
          />
          <Button
            text="Back to Home"
            onPress={() => router.push('/')}
            style={buttonStyles.backButton}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  playerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    maxWidth: 400,
    width: '100%',
  },
  albumArt: {
    width: 200,
    height: 200,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 30,
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
    elevation: 4,
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 30,
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  trackArtist: {
    fontSize: 18,
    color: colors.accent,
    textAlign: 'center',
    marginBottom: 4,
  },
  trackAlbum: {
    fontSize: 16,
    color: colors.grey,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 30,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 14,
    color: colors.grey,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  controlButton: {
    padding: 15,
    marginHorizontal: 20,
  },
  playButton: {
    backgroundColor: colors.accent,
    borderRadius: 40,
    padding: 20,
    marginHorizontal: 20,
  },
  additionalControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
  },
  smallButton: {
    padding: 12,
    marginHorizontal: 15,
  },
});