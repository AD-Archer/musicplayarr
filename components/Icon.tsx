import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface IconProps {
  name: keyof typeof Ionicons.glyphMap;
  size?: number;
  className?: string;
  color?: string;
}

export default function Icon({ name, size = 40, className = '', color = 'white' }: IconProps) {
  return (
    <View className={`items-center justify-center ${className}`}>
      <Ionicons name={name} size={size} color={color} />
    </View>
  );
}
