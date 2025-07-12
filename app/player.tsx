import { Text, View, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { Audio } from 'expo-av';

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
    <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
      <View style={{ 
        flex: 1, 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: 20, 
        maxWidth: 400, 
        width: '100%',
        alignSelf: 'center'
      }}>
        <Text style={{ 
          fontSize: 28, 
          fontWeight: 'bold', 
          color: '#e8eaed', 
          marginBottom: 8, 
          textAlign: 'center' 
        }}>Now Playing</Text>
        
        <View style={{
          width: 200,
          height: 200,
          backgroundColor: '#1a1f2e',
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          marginVertical: 30,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 4,
        }}>
          <Icon name="musical-note" size={80} />
        </View>

        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#e8eaed',
            textAlign: 'center',
            marginBottom: 8,
          }}>{currentTrack.title}</Text>
          <Text style={{
            fontSize: 18,
            color: '#4285f4',
            textAlign: 'center',
            marginBottom: 4,
          }}>{currentTrack.artist}</Text>
          <Text style={{
            fontSize: 16,
            color: '#9aa0a6',
            textAlign: 'center',
          }}>{currentTrack.album}</Text>
        </View>

        <View style={{ width: '100%', marginBottom: 30 }}>
          <View style={{
            height: 4,
            backgroundColor: '#1a1f2e',
            borderRadius: 2,
            marginBottom: 8,
          }}>
            <View 
              style={{
                height: '100%',
                backgroundColor: '#4285f4',
                borderRadius: 2,
                width: duration > 0 ? `${(position / duration) * 100}%` : '0%'
              }}
            />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 14, color: '#9aa0a6' }}>{formatTime(position)}</Text>
            <Text style={{ fontSize: 14, color: '#9aa0a6' }}>{formatTime(duration)}</Text>
          </View>
        </View>

        <View style={{ 
          flexDirection: 'row', 
          alignItems: 'center', 
          justifyContent: 'center', 
          marginBottom: 20 
        }}>
          <TouchableOpacity 
            style={{ padding: 15, marginHorizontal: 20 }} 
            onPress={() => console.log('Previous track')}
          >
            <Icon name="play-skip-back" size={30} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={{
              backgroundColor: '#4285f4',
              borderRadius: 40,
              padding: 20,
              marginHorizontal: 20,
            }} 
            onPress={playPauseTrack}
          >
            <Icon name={isPlaying ? "pause" : "play"} size={40} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={{ padding: 15, marginHorizontal: 20 }} 
            onPress={() => console.log('Next track')}
          >
            <Icon name="play-skip-forward" size={30} />
          </TouchableOpacity>
        </View>

        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'center', 
          marginBottom: 30 
        }}>
          <TouchableOpacity 
            style={{ padding: 12, marginHorizontal: 15 }} 
            onPress={stopTrack}
          >
            <Icon name="stop" size={24} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={{ padding: 12, marginHorizontal: 15 }} 
            onPress={() => console.log('Shuffle')}
          >
            <Icon name="shuffle" size={24} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={{ padding: 12, marginHorizontal: 15 }} 
            onPress={() => console.log('Repeat')}
          >
            <Icon name="repeat" size={24} />
          </TouchableOpacity>
        </View>

        <View style={{ width: '100%' }}>
          <Button
            text="Browse Library"
            onPress={() => router.push('/library')}
          />
          <Button
            text="Back to Home"
            onPress={() => router.push('/')}
            variant="secondary"
          />
        </View>
      </View>
    </View>
  );
}