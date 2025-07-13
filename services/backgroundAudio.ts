import { Audio } from 'expo-av';
import { Platform } from 'react-native';

// Enhanced background audio configuration for iOS
export const configureBackgroundAudio = async () => {
  try {
    console.log('🎵 Configuring background audio for platform:', Platform.OS);
    
    // Configure audio session for continuous background playback
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: 0, // DUCK_OTHERS changed to MIX_WITH_OTHERS for better background support
      interruptionModeAndroid: 1, // DUCK_OTHERS
      allowsRecordingIOS: false,
    });
    
    console.log('✅ Background audio configured successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to configure background audio:', error);
    return false;
  }
};

// Keep audio session active (call this when starting playback)
export const activateAudioSession = async () => {
  try {
    console.log('🎵 Activating audio session for background playback');
    
    // First configure the background audio mode
    await configureBackgroundAudio();
    
    // Force re-configure to ensure it takes effect
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: 0, // MIX_WITH_OTHERS for background
      interruptionModeAndroid: 1,
      allowsRecordingIOS: false,
    });
    
    console.log('✅ Audio session activated for background playback');
    return true;
  } catch (error) {
    console.error('❌ Failed to activate audio session:', error);
    return false;
  }
};

// Additional function to ensure background audio continues
export const ensureBackgroundAudio = async () => {
  try {
    console.log('🔄 Ensuring background audio continues...');
    
    // Re-apply audio configuration when app goes to background
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: 0, // MIX_WITH_OTHERS
      interruptionModeAndroid: 1,
      allowsRecordingIOS: false,
    });
    
    console.log('✅ Background audio ensured');
    return true;
  } catch (error) {
    console.error('❌ Failed to ensure background audio:', error);
    return false;
  }
};
