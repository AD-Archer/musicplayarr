import { Audio } from 'expo-av';
import { Platform, Alert } from 'react-native';

export const testBackgroundAudio = async (): Promise<boolean> => {
  try {
    console.log('🧪 Testing background audio configuration...');
    
    // Test 1: Audio mode configuration
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: 2, // DUCK_OTHERS
      interruptionModeAndroid: 2, // DUCK_OTHERS
      allowsRecordingIOS: false,
    });
    
    console.log('✅ Audio mode configuration successful');
    
    // Test 2: Platform-specific checks
    if (Platform.OS === 'ios') {
      console.log('📱 iOS detected - background audio should work with proper app.json configuration');
    } else if (Platform.OS === 'android') {
      console.log('🤖 Android detected - background audio requires foreground service');
    } else {
      console.log('🌐 Web platform - background audio has limitations');
    }
    
    // Test 3: Audio permissions (iOS)
    if (Platform.OS === 'ios') {
      try {
        // Try to get recording permissions (which indicates audio subsystem is available)
        const { status } = await Audio.requestPermissionsAsync();
        console.log('🎤 Audio permissions status:', status);
      } catch (permError) {
        console.warn('⚠️ Audio permissions check failed:', permError);
      }
    }
    
    console.log('✅ Background audio test completed successfully');
    return true;
    
  } catch (error) {
    console.error('❌ Background audio test failed:', error);
    
    if (Platform.OS === 'ios') {
      Alert.alert(
        'Background Audio Test Failed',
        'Please ensure your app.json has UIBackgroundModes configured with "audio" and rebuild the app.',
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert(
        'Background Audio Test Failed',
        'Background audio configuration failed. Check console for details.',
        [{ text: 'OK' }]
      );
    }
    
    return false;
  }
};

export const getBackgroundAudioStatus = () => {
  const status = {
    platform: Platform.OS,
    supportsBackground: Platform.OS === 'ios' || Platform.OS === 'android',
    expectedBehavior: Platform.OS === 'ios' 
      ? 'Should continue playing when app is backgrounded or phone is locked'
      : Platform.OS === 'android'
      ? 'Should continue playing with foreground service notification'
      : 'Limited background support on web',
  };
  
  console.log('📊 Background Audio Status:', status);
  return status;
};
