import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { getPlaylists } from '../../../services/database';

interface AddToPlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (playlistId: number) => void;
}

export default function AddToPlaylistModal({ visible, onClose, onSelect }: AddToPlaylistModalProps) {
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(true);
      getPlaylists().then((pls) => {
        setPlaylists(pls);
        setLoading(false);
      });
    }
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: '#1a1a1a', borderRadius: 12, padding: 24, width: '85%' }}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Add to Playlist</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#4ecdc4" />
          ) : playlists.length === 0 ? (
            <Text style={{ color: '#888', fontSize: 16 }}>No playlists found.</Text>
          ) : (
            <FlatList
              data={playlists}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#23272e' }}
                  onPress={() => onSelect(item.id)}
                >
                  <Text style={{ color: '#4ecdc4', fontSize: 16 }}>{item.name}</Text>
                </TouchableOpacity>
              )}
              style={{ maxHeight: 300 }}
            />
          )}
          <TouchableOpacity onPress={onClose} style={{ marginTop: 16, alignSelf: 'flex-end' }}>
            <Text style={{ color: '#888', fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
