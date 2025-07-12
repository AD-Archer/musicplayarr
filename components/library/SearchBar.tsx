import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from '../Icon';

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onClear?: () => void;
}

export default function SearchBar({ 
  placeholder = "Search music...", 
  onSearch, 
  onClear 
}: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSearch = (text: string) => {
    setQuery(text);
    onSearch(text);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
    onClear?.();
  };

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1a1a1a',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 20,
    }}>
      <Icon name="search" size={20} color="#888888" />
      
      <TextInput
        style={{
          flex: 1,
          fontSize: 16,
          color: '#ffffff',
          marginLeft: 12,
          marginRight: 8,
        }}
        placeholder={placeholder}
        placeholderTextColor="#888888"
        value={query}
        onChangeText={handleSearch}
        returnKeyType="search"
        onSubmitEditing={() => onSearch(query)}
      />
      
      {query.length > 0 && (
        <TouchableOpacity
          onPress={handleClear}
          style={{
            padding: 4,
          }}
        >
          <Icon name="close" size={18} color="#888888" />
        </TouchableOpacity>
      )}
    </View>
  );
}
