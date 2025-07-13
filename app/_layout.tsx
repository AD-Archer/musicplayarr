import '../global.css';
import { Stack, useGlobalSearchParams, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, SafeAreaView, View } from 'react-native';
import { useEffect, useState } from 'react';
import { setupErrorLogging } from '../utils/errorLogger';
import TabNavigator from '../components/TabNavigator';
import MiniPlayer from '../components/MiniPlayer';
import { PlayerProvider } from '../contexts/PlayerContext';
import { DatabaseProvider } from '../contexts/DatabaseContext';
import { JellyfinProvider } from '../contexts/JellyfinContext';

const STORAGE_KEY = 'emulated_device';

export default function RootLayout() {
  const actualInsets = useSafeAreaInsets();
  const { emulate } = useGlobalSearchParams<{ emulate?: string }>();
  const [storedEmulate, setStoredEmulate] = useState<string | null>(null);

  useEffect(() => {
    // Set up global error logging
    setupErrorLogging();

    if (Platform.OS === 'web') {
      // If there's a new emulate parameter, store it
      if (emulate) {
        localStorage.setItem(STORAGE_KEY, emulate);
        setStoredEmulate(emulate);
      } else {
        // If no emulate parameter, try to get from localStorage
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setStoredEmulate(stored);
        }
      }
    }
  }, [emulate]);

  let insetsToUse = actualInsets;

  if (Platform.OS === 'web') {
    const simulatedInsets = {
      ios: { top: 47, bottom: 20, left: 0, right: 0 },
      android: { top: 40, bottom: 0, left: 0, right: 0 },
    };

    // Use stored emulate value if available, otherwise use the current emulate parameter
    const deviceToEmulate = storedEmulate || emulate;
    insetsToUse = deviceToEmulate ? simulatedInsets[deviceToEmulate as keyof typeof simulatedInsets] || actualInsets : actualInsets;
  }

  const segments = useSegments() as string[];
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <PlayerProvider>
          <JellyfinProvider>
            <SafeAreaView style={[{
                backgroundColor: '#0f1419',
                flex: 1,
                paddingTop: insetsToUse.top,
                paddingBottom: insetsToUse.bottom,
                paddingLeft: insetsToUse.left,
                paddingRight: insetsToUse.right,
            }]}> 
              <StatusBar style="light" />
              <View style={{ flex: 1 }}>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    animation: 'default',
                  }}
                />
                <TabNavigator />
                {/* Hide mini player on player page */}
                {!segments.includes('player') && <MiniPlayer />}
              </View>
            </SafeAreaView>
          </JellyfinProvider>
        </PlayerProvider>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
