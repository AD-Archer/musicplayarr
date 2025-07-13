import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseAppStateProps {
  onForeground?: () => void;
  onBackground?: () => void;
}

export const useAppState = ({ onForeground, onBackground }: UseAppStateProps = {}) => {
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log(`🔄 App state changed: ${appStateRef.current} → ${nextAppState}`);
      
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        console.log('📱 App has come to the foreground');
        onForeground?.();
      } else if (appStateRef.current === 'active' && nextAppState.match(/inactive|background/)) {
        console.log('📱 App has gone to the background');
        onBackground?.();
      }

      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [onForeground, onBackground]);

  return appStateRef.current;
};
