import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Platform } from 'react-native';

export type MusicCategory = 'all' | 'songs' | 'albums' | 'artists' | 'playlists';

interface CategorySelectorProps {
  selectedCategory: MusicCategory;
  onCategoryChange: (category: MusicCategory) => void;
}

const categories: { key: MusicCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'songs', label: 'Songs' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
  { key: 'playlists', label: 'Playlists' },
];

export default function CategorySelector({ 
  selectedCategory, 
  onCategoryChange 
}: CategorySelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 22 }}
      contentContainerStyle={{ paddingHorizontal: 0, gap: 6 }}
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category.key;
        return (
          <TouchableOpacity
            key={category.key}
            style={{
              backgroundColor: isSelected ? '#4ecdc4' : '#181c20',
              borderRadius: 12,
              paddingHorizontal: 14,
              height: 34,
              minWidth: 48,
              maxWidth: 100,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: isSelected ? '#4ecdc4' : 'transparent',
              shadowOpacity: isSelected ? 0.12 : 0,
              shadowRadius: isSelected ? 2 : 0,
              elevation: isSelected ? 1 : 0,
            }}
            onPress={() => {
              console.log('Category changed to:', category.key);
              onCategoryChange(category.key);
            }}
            activeOpacity={0.85}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                fontSize: 13,
                fontWeight: isSelected ? '900' : '700',
                color: isSelected ? '#0f1419' : '#f5f5f5',
                fontFamily: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
                letterSpacing: 0.2,
                textAlign: 'center',
                width: '100%',
                textShadowColor: isSelected ? 'transparent' : '#000',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: isSelected ? 0 : 1,
              }}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
