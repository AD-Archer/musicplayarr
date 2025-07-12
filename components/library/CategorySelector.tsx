import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';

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
      style={{ marginBottom: 20 }}
      contentContainerStyle={{ paddingHorizontal: 0 }}
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category.key;
        return (
          <TouchableOpacity
            key={category.key}
            style={{
              backgroundColor: isSelected ? '#4ecdc4' : '#1a1a1a',
              borderRadius: 20,
              paddingHorizontal: 16,
              paddingVertical: 8,
              marginRight: 12,
            }}
            onPress={() => onCategoryChange(category.key)}
          >
            <Text style={{
              fontSize: 14,
              fontWeight: '600',
              color: isSelected ? '#000000' : '#ffffff',
            }}>
              {category.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
