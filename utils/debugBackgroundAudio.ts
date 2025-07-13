import { Audio } from 'expo-av';
import { Platform } from 'react-native';

export const debugBackgroundAudio = async () => {
  console.log('🔍 === BACKGROUND AUDIO DEBUG INFO ===');
  console.log('📱 Platform:', Platform.OS);
  console.log('📱 Platform Version:', Platform.Version);
  
  try {
    // Check current audio mode
    console.log('🔊 Checking current audio mode...');
    
    // Test setting audio mode
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: 0, // MIX_WITH_OTHERS
      interruptionModeAndroid: 1,
      allowsRecordingIOS: false,
    });
    
    console.log('✅ Audio mode set successfully');
    
    // Check permissions
    if (Platform.OS === 'ios') {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        console.log('🎤 Audio permissions:', status);
      } catch (permError) {
        console.log('⚠️ Audio permissions check failed:', permError);
      }
    }
    
    console.log('📋 TROUBLESHOOTING CHECKLIST:');
    console.log('□ Is this running on a physical iOS device? (Required for background audio)');
    console.log('□ Has the iOS app been rebuilt after adding UIBackgroundModes?');
    console.log('□ Is the app.json configured with UIBackgroundModes: ["audio"]?');
    console.log('□ Are you testing by backgrounding the app (not just minimizing)?');
    console.log('□ Is the audio actually playing before backgrounding?');
    
    if (Platform.OS === 'ios') {
      console.log('📱 iOS SPECIFIC:');
      console.log('□ Test on physical device (not simulator)');
      console.log('□ Check Control Center for media controls');
      console.log('□ Try locking/unlocking the device');
      console.log('□ Check if Silent Mode is affecting playback');
    }
    
    console.log('🔍 === END DEBUG INFO ===');
    
  } catch (error) {
    console.error('❌ Background audio debug failed:', error);
  }
};
