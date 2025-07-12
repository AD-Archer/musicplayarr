import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Artist {
  id: number;
  artistName: string;
  foreignArtistId: string;
  albumCount: number;
  trackCount: number;
  sizeOnDisk: number;
  status: string;
  overview: string;
  images: Array<{
    coverType: string;
    url: string;
  }>;
  path: string;
  qualityProfileId: number;
  metadataProfileId: number;
  monitored: boolean;
  genres: string[];
  cleanName: string;
  sortName: string;
  tags: number[];
  added: string;
  ratings: {
    votes: number;
    value: number;
  };
  statistics: {
    albumCount: number;
    trackFileCount: number;
    trackCount: number;
    totalTrackCount: number;
    sizeOnDisk: number;
    percentOfTracks: number;
  };
}

export interface Album {
  id: number;
  title: string;
  disambiguation: string;
  overview: string;
  artistId: number;
  foreignAlbumId: string;
  monitored: boolean;
  anyReleaseOk: boolean;
  profileId: number;
  duration: number;
  albumType: string;
  secondaryTypes: string[];
  mediumCount: number;
  ratings: {
    votes: number;
    value: number;
  };
  releaseDate: string;
  releases: any[];
  genres: string[];
  media: any[];
  artist: Artist;
  images: Array<{
    coverType: string;
    url: string;
  }>;
  links: any[];
  statistics: {
    trackFileCount: number;
    trackCount: number;
    totalTrackCount: number;
    sizeOnDisk: number;
    percentOfTracks: number;
  };
  grabbed: boolean;
}

export interface Track {
  id: number;
  title: string;
  trackNumber: string;
  duration: number;
  explicit: boolean;
  absoluteTrackNumber: number;
  artistId: number;
  albumId: number;
  trackFileId: number;
  monitored: boolean;
  ratings: {
    votes: number;
    value: number;
  };
  mediumNumber: number;
  hasFile: boolean;
}

class LidarrApiService {
  private baseUrl: string = '';
  private apiKey: string = '';

  async initialize() {
    try {
      const url = await AsyncStorage.getItem('lidarr_url');
      const key = await AsyncStorage.getItem('lidarr_api_key');
      
      if (url && key) {
        this.baseUrl = url;
        this.apiKey = key;
        return true;
      }
      return false;
    } catch (error) {
      console.log('Error initializing Lidarr API:', error);
      return false;
    }
  }

  private async makeRequest(endpoint: string) {
    if (!this.baseUrl || !this.apiKey) {
      throw new Error('Lidarr API not configured');
    }

    const url = `${this.baseUrl}/api/v1/${endpoint}${endpoint.includes('?') ? '&' : '?'}apikey=${this.apiKey}`;
    console.log('Making request to:', url);

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async getSystemStatus() {
    return this.makeRequest('system/status');
  }

  async getArtists(): Promise<Artist[]> {
    return this.makeRequest('artist');
  }

  async getArtist(id: number): Promise<Artist> {
    return this.makeRequest(`artist/${id}`);
  }

  async getArtistAlbums(artistId: number): Promise<Album[]> {
    return this.makeRequest(`album?artistId=${artistId}`);
  }

  async getAlbums(): Promise<Album[]> {
    return this.makeRequest('album');
  }

  async getAlbum(id: number): Promise<Album> {
    return this.makeRequest(`album/${id}`);
  }

  async getAlbumTracks(albumId: number): Promise<Track[]> {
    return this.makeRequest(`track?albumId=${albumId}`);
  }

  async searchArtist(query: string): Promise<Artist[]> {
    return this.makeRequest(`artist/lookup?term=${encodeURIComponent(query)}`);
  }

  async getQueue() {
    return this.makeRequest('queue');
  }

  async getHistory() {
    return this.makeRequest('history');
  }

  async getWantedMissing() {
    return this.makeRequest('wanted/missing');
  }

  async getWantedCutoffUnmet() {
    return this.makeRequest('wanted/cutoff');
  }
}

export const lidarrApi = new LidarrApiService();