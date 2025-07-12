import { Text, View, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '../components/Icon';
import Button from '../components/Button';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';

interface ServiceStatus {
  lidarr: {
    enabled: boolean;
    connected: boolean;
    stats?: {
      artistCount: number;
      albumCount: number;
      trackCount: number;
    };
  };
  jellyfin: {
    enabled: boolean;
    connected: boolean;
    stats?: {
      serverName: string;
      version: string;
    };
  };
}

export default function MainScreen() {
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus>({
    lidarr: { enabled: false, connected: false },
    jellyfin: { enabled: false, connected: false },
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async () => {
    setIsLoading(true);
    try {
      const lidarrUrl = await AsyncStorage.getItem('lidarr_url');
      const lidarrApiKey = await AsyncStorage.getItem('lidarr_api_key');
      const jellyfinUrl = await AsyncStorage.getItem('jellyfin_url');

      const newStatus: ServiceStatus = {
        lidarr: { enabled: !!(lidarrUrl && lidarrApiKey), connected: false },
        jellyfin: { enabled: !!jellyfinUrl, connected: false },
      };

      // Test Lidarr connection if enabled
      if (newStatus.lidarr.enabled) {
        try {
          const response = await fetch(`${lidarrUrl}/api/v1/system/status?apikey=${lidarrApiKey}`);
          if (response.ok) {
            newStatus.lidarr.connected = true;
            // Fetch basic stats
            try {
              const artistsResponse = await fetch(`${lidarrUrl}/api/v1/artist?apikey=${lidarrApiKey}`);
              if (artistsResponse.ok) {
                const artists = await artistsResponse.json();
                const stats = artists.reduce((acc: any, artist: any) => {
                  acc.artistCount++;
                  acc.albumCount += artist.statistics?.albumCount || 0;
                  acc.trackCount += artist.statistics?.trackCount || 0;
                  return acc;
                }, { artistCount: 0, albumCount: 0, trackCount: 0 });
                newStatus.lidarr.stats = stats;
              }
            } catch (error) {
              console.log('Error fetching Lidarr stats:', error);
            }
          }
        } catch (error) {
          console.log('Lidarr connection failed:', error);
        }
      }

      // Test Jellyfin connection if enabled
      if (newStatus.jellyfin.enabled) {
        try {
          const response = await fetch(`${jellyfinUrl}/System/Info/Public`);
          if (response.ok) {
            const data = await response.json();
            newStatus.jellyfin.connected = true;
            newStatus.jellyfin.stats = {
              serverName: data.ServerName || 'Jellyfin Server',
              version: data.Version || 'Unknown',
            };
          }
        } catch (error) {
          console.log('Jellyfin connection failed:', error);
        }
      }

      setServiceStatus(newStatus);
    } catch (error) {
      console.log('Error checking configuration:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderServiceCard = (service: 'lidarr' | 'jellyfin') => {
    const status = serviceStatus[service];
    const isLidarr = service === 'lidarr';
    
    const getStatusColor = () => {
      if (status.connected) return '#34a853';
      if (status.enabled) return '#fbbc04';
      return '#5f6368';
    };
    
    const getStatusTextColor = () => {
      if (status.connected) return '#34a853';
      if (status.enabled) return '#fbbc04';
      return '#9aa0a6';
    };
    
    return (
      <View 
        key={service} 
        style={{
          backgroundColor: '#242938',
          borderRadius: 12,
          padding: 16,
          marginVertical: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 3,
          elevation: 2,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: getStatusColor(),
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 16,
            }}>
              <Icon 
                name={isLidarr ? 'library' : 'musical-notes'} 
                size={24} 
                color="#e8eaed"
              />
            </View>
            <View>
              <Text style={{ fontSize: 18, fontWeight: '600', color: '#e8eaed', marginBottom: 4 }}>
                {isLidarr ? 'Lidarr' : 'Jellyfin'}
              </Text>
              <Text style={{ fontSize: 14, color: getStatusTextColor() }}>
                {status.connected ? 'Connected' : status.enabled ? 'Configured' : 'Not configured'}
              </Text>
            </View>
          </View>
          <View style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: getStatusColor(),
          }} />
        </View>
        
        {status.connected && status.stats && (
          <View style={{ marginTop: 16 }}>
            <View style={{ height: 1, backgroundColor: '#3c4043', marginVertical: 16 }} />
            {isLidarr ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 }}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#e8eaed' }}>
                    {(status.stats as { artistCount: number; albumCount: number; trackCount: number }).artistCount}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#9aa0a6', marginTop: 4 }}>Artists</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#e8eaed' }}>
                    {(status.stats as { artistCount: number; albumCount: number; trackCount: number }).albumCount}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#9aa0a6', marginTop: 4 }}>Albums</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#e8eaed' }}>
                    {(status.stats as { artistCount: number; albumCount: number; trackCount: number }).trackCount}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#9aa0a6', marginTop: 4 }}>Tracks</Text>
                </View>
              </View>
            ) : (
              <View style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 14, color: '#9aa0a6' }}>
                  Server: {(status.stats as { serverName: string; version: string }).serverName}
                </Text>
                <Text style={{ fontSize: 14, color: '#9aa0a6' }}>
                  Version: {(status.stats as { serverName: string; version: string }).version}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={{ 
        flex: 1, 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingHorizontal: 16,
        backgroundColor: '#0f1419'
      }}>
        <Icon name="refresh" size={60} color="#1a73e8" />
        <Text style={{ 
          fontSize: 28, 
          fontWeight: 'bold', 
          color: '#e8eaed', 
          marginBottom: 8, 
          marginTop: 16,
          textAlign: 'center' 
        }}>Loading...</Text>
        <Text style={{ 
          fontSize: 16, 
          color: '#9aa0a6', 
          lineHeight: 24 
        }}>Checking service configuration</Text>
      </View>
    );
  }

  const hasAnyService = serviceStatus.lidarr.enabled || serviceStatus.jellyfin.enabled;
  const hasConnectedService = serviceStatus.lidarr.connected || serviceStatus.jellyfin.connected;

  if (!hasAnyService) {
    return (
      <View style={{ 
        flex: 1, 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingHorizontal: 16,
        backgroundColor: '#0f1419'
      }}>
        <View style={{ 
          alignItems: 'center', 
          justifyContent: 'center', 
          paddingVertical: 48, 
          paddingHorizontal: 24 
        }}>
          <Icon name="settings" size={60} color="#9aa0a6" />
          <Text style={{ 
            fontSize: 18, 
            fontWeight: '600', 
            color: '#e8eaed', 
            marginBottom: 8, 
            marginTop: 16,
            textAlign: 'center' 
          }}>Welcome to Lidarr Mobile</Text>
          <Text style={{ 
            fontSize: 14, 
            color: '#9aa0a6', 
            textAlign: 'center', 
            lineHeight: 20,
            marginBottom: 24
          }}>
            Get started by configuring your music services. You can use Lidarr for music management, 
            Jellyfin for streaming, or both together.
          </Text>
          <Button
            text="Setup Services"
            onPress={() => router.push('/setup')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f1419' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
        <View style={{ alignItems: 'center', marginBottom: 32 }}>
          <Icon name="musical-notes" size={60} color="#1a73e8" />
          <Text style={{ 
            fontSize: 28, 
            fontWeight: 'bold', 
            color: '#e8eaed', 
            marginBottom: 8, 
            marginTop: 16,
            textAlign: 'center' 
          }}>Lidarr Mobile</Text>
          <Text style={{ 
            fontSize: 16, 
            color: '#9aa0a6', 
            lineHeight: 24 
          }}>
            Your music collection at your fingertips
          </Text>
        </View>

        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#e8eaed', marginBottom: 4 }}>Services</Text>
          {serviceStatus.lidarr.enabled && renderServiceCard('lidarr')}
          {serviceStatus.jellyfin.enabled && renderServiceCard('jellyfin')}
        </View>

        <View style={{ marginBottom: 24 }}>
          <Button
            text="Browse Library"
            onPress={() => router.push('/library')}
            className="mb-4"
          />
          
          {hasConnectedService && (
            <Button
              text="Music Player"
              onPress={() => router.push('/player')}
              variant="accent"
              className="mb-4"
            />
          )}
          
          <Button
            text="Settings"
            onPress={() => router.push('/setup')}
            variant="secondary"
          />
        </View>

        <View style={{ alignItems: 'center' }}>
          <Button
            text="Refresh Status"
            onPress={checkConfiguration}
            variant="text"
          />
        </View>
      </ScrollView>
    </View>
  );
}