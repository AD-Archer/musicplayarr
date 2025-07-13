import { View, TouchableOpacity, Text, Animated } from 'react-native';
import { router, usePathname } from 'expo-router';
import Icon from './Icon';
import { useRef } from 'react';

interface TabItem {
  name: string;
  icon: string;
  route: string;
  label: string;
}

const tabs: TabItem[] = [
  {
    name: 'home',
    icon: 'home',
    route: '/',
    label: 'Home'
  },
  {
    name: 'indexer',
    icon: 'search',
    route: '/indexer',
    label: 'Indexer'
  },
  {
    name: 'library',
    icon: 'library',
    route: '/library',
    label: 'Library'
  },
  {
    name: 'player',
    icon: 'musical-notes',
    route: '/player',
    label: 'Player'
  },
  {
    name: 'settings',
    icon: 'settings',
    route: '/setup',
    label: 'Settings'
  }
];

export default function TabNavigator() {
  const pathname = usePathname();
  const lastPress = useRef(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleTabPress = (route: string) => {
    const now = Date.now();
    if (now - lastPress.current < 500 || pathname === route) {
      return;
    }

    lastPress.current = now;

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.5,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push(route as any);
    });
  };

  return (
    <View style={{
      flexDirection: 'row',
      backgroundColor: '#1a1f2e',
      borderTopWidth: 1,
      borderTopColor: '#3c4043',
      paddingVertical: 8,
      paddingHorizontal: 4,
    }}>
      {tabs.map((tab) => {
        const isActive = pathname === tab.route;
        
        return (
          <TouchableOpacity
            key={tab.name}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
              paddingHorizontal: 4,
            }}
            onPress={() => handleTabPress(tab.route)}
            activeOpacity={0.7}
          >
            <Animated.View style={{ opacity: fadeAnim }}>
              <Icon 
                name={tab.icon as any}
                size={24}
                color={isActive ? '#4285f4' : '#9aa0a6'}
              />
              <Text style={{
                fontSize: 11,
                fontWeight: isActive ? '600' : '400',
                color: isActive ? '#4285f4' : '#9aa0a6',
                marginTop: 2,
                textAlign: 'center',
              }}>
                {tab.label}
              </Text>
            </Animated.View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
