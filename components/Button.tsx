import { Text, TouchableOpacity } from 'react-native';

interface ButtonProps {
  text: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'text';
}

export default function Button({ 
  text, 
  onPress, 
  className = '',
  textClassName = '',
  variant = 'primary'
}: ButtonProps) {
  const getButtonStyle = () => {
    const baseStyle = {
      borderRadius: 8,
      paddingVertical: 16,
      paddingHorizontal: 24,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      minHeight: 48,
      marginTop: 8,
      width: '100%' as const,
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: '#1a73e8',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 2,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: '#242938',
          borderWidth: 1,
          borderColor: '#3c4043',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 2,
        };
      case 'accent':
        return {
          ...baseStyle,
          backgroundColor: '#4285f4',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 2,
        };
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: '#ea4335',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 2,
        };
      case 'text':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          paddingVertical: 8,
          paddingHorizontal: 16,
          minHeight: 40,
        };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontSize: 16,
      fontWeight: 'bold' as const,
      textAlign: 'center' as const,
    };

    switch (variant) {
      case 'primary':
      case 'accent':
      case 'danger':
        return { ...baseTextStyle, color: '#ffffff' };
      case 'secondary':
      case 'text':
        return { ...baseTextStyle, color: '#e8eaed' };
      default:
        return { ...baseTextStyle, color: '#ffffff' };
    }
  };

  return (
    <TouchableOpacity 
      style={getButtonStyle()}
      onPress={onPress} 
      activeOpacity={0.7}
    >
      <Text style={getTextStyle()}>
        {text}
      </Text>
    </TouchableOpacity>
  );
}
