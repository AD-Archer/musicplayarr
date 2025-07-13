import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSetting } from './database';

export interface JellyfinUser {
  Name: string;
  ServerId: string;
  Id: string;
  HasPassword: boolean;
  HasConfiguredPassword: boolean;
  HasConfiguredEasyPassword: boolean;
  EnableAutoLogin: boolean;
  LastLoginDate: string;
  LastActivityDate: string;
  Configuration: any;
  Policy: any;
}

export interface JellyfinItem {
  Name: string;
  ServerId: string;
  Id: string;
  Etag: string;
  DateCreated: string;
  CanDelete: boolean;
  CanDownload: boolean;
  SortName: string;
  ExternalUrls: any[];
  Path: string;
  EnableMediaSourceDisplay: boolean;
  Overview: string;
  Taglines: string[];
  Genres: string[];
  CommunityRating: number;
  RunTimeTicks: number;
  ProductionYear: number;
  IndexNumber: number;
  ParentIndexNumber: number;
  IsFolder: boolean;
  Type: string;
  ParentBackdropItemId: string;
  ParentBackdropImageTags: string[];
  UserData: {
    PlaybackPositionTicks: number;
    PlayCount: number;
    IsFavorite: boolean;
    Played: boolean;
    Key: string;
  };
  Artists: string[];
  ArtistItems: {
    Name: string;
    Id: string;
  }[];
  Album: string;
  AlbumId: string;
  AlbumPrimaryImageTag: string;
  AlbumArtist: string;
  AlbumArtists: {
    Name: string;
    Id: string;
  }[];
  MediaType: string;
  MediaStreams: any[];
  ImageTags: {
    Primary?: string;
    Banner?: string;
    Logo?: string;
    Thumb?: string;
  };
  BackdropImageTags: string[];
  ParentLogoImageTag: string;
  ParentArtItemId: string;
  ParentArtImageTag: string;
  SeriesThumbImageTag: string;
  ImageBlurHashes: any;
  SeriesStudio: string;
  ParentThumbItemId: string;
  ParentThumbImageTag: string;
  ParentPrimaryImageItemId: string;
  ParentPrimaryImageTag: string;
  Chapters: any[];
  LocationType: string;
}

export interface JellyfinAuthResponse {
  User: JellyfinUser;
  SessionInfo: {
    PlayState: any;
    AdditionalUsers: any[];
    Capabilities: any;
    RemoteEndPoint: string;
    PlayableMediaTypes: string[];
    Id: string;
    UserId: string;
    UserName: string;
    Client: string;
    LastActivityDate: string;
    LastPlaybackCheckIn: string;
    DeviceName: string;
    DeviceId: string;
    ApplicationVersion: string;
    IsActive: boolean;
    SupportsMediaControl: boolean;
    SupportsRemoteControl: boolean;
    NowPlayingItem: any;
    NowPlayingQueueFullItems: any[];
    HasCustomDeviceName: boolean;
    PlaylistItemId: string;
    ServerId: string;
    SupportedCommands: string[];
  };
  AccessToken: string;
  ServerId: string;
}

class JellyfinApiService {
  private baseUrl: string = '';
  private accessToken: string = '';
  private userId: string = '';
  private deviceId: string = 'Musicplayarr';

  public setBaseUrl(url: string) {
    this.baseUrl = url.replace(/\/$/, '');
  }

  async initialize(): Promise<boolean> {
    try {
      let url = await AsyncStorage.getItem('jellyfin_url');
      let token = await AsyncStorage.getItem('jellyfin_access_token');
      let userId = await AsyncStorage.getItem('jellyfin_user_id');

      if (!url || !token || !userId) {
        console.log('Token or URL missing in AsyncStorage, attempting to fetch from database');
        const dbUrl = await getSetting('jellyfin_url');
        const dbToken = await getSetting('jellyfin_access_token');
        const dbUserId = await getSetting('jellyfin_user_id');

        if (dbUrl) url = dbUrl;
        if (dbToken) token = dbToken;
        if (dbUserId) userId = dbUserId;
      }

      if (url) {
        this.baseUrl = url.replace(/\/$/, ''); // Remove trailing slash
        if (token) {
          this.accessToken = token;
        } else {
          throw new Error('Access token missing. Please log in again.');
        }
        if (userId) {
          this.userId = userId;
        } else {
          throw new Error('User ID missing. Please log in again.');
        }
        console.log('Jellyfin API initialized:', { baseUrl: this.baseUrl, hasToken: !!this.accessToken });
        return true;
      } else {
        throw new Error('Jellyfin server URL not set. Please configure your server in settings.');
      }
    } catch (error) {
      console.log('Error initializing Jellyfin API:', error);
      throw error;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.baseUrl) {
      throw new Error('Jellyfin API not configured');
    }

    const url = `${this.baseUrl}${endpoint}`;
    console.log('Making Jellyfin request to:', url);

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };

    // Add authorization header
    if (this.accessToken) {
      headers['Authorization'] = `MediaBrowser Client="Musicplayarr", Device="Mobile App", DeviceId="${this.deviceId}", Version="1.0.0", Token="${this.accessToken}"`;
    } else {
      headers['Authorization'] = `MediaBrowser Client="Musicplayarr", Device="Mobile App", DeviceId="${this.deviceId}", Version="1.0.0"`;
    }

    console.log('Request headers:', headers);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      console.log('Jellyfin response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Jellyfin error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return response.json();
      } else {
        return response.text();
      }
    } catch (error) {
      console.log('Jellyfin request error:', error);
      throw error;
    }
  }

  async authenticateByName(username: string, password: string): Promise<JellyfinAuthResponse> {
    try {
      console.log('Attempting Jellyfin authentication for user:', username);
      
      const response = await this.makeRequest('/Users/AuthenticateByName', {
        method: 'POST',
        body: JSON.stringify({
          Username: username,
          Pw: password,
        }),
      });

      if (response.AccessToken) {
        this.accessToken = response.AccessToken;
        this.userId = response.User.Id;
        
        await AsyncStorage.setItem('jellyfin_access_token', this.accessToken);
        await AsyncStorage.setItem('jellyfin_user_id', this.userId);
        
        console.log('Jellyfin authentication successful');
        return response;
      }
      
      throw new Error('Authentication failed - no access token received');
    } catch (error) {
      console.log('Jellyfin authentication error:', error);
      throw error;
    }
  }

  async getUsers(): Promise<JellyfinUser[]> {
    try {
      return await this.makeRequest('/Users/Public');
    } catch (error) {
      console.log('Error getting Jellyfin users:', error);
      throw error;
    }
  }

  async getSystemInfo(): Promise<any> {
    try {
      return await this.makeRequest('/System/Info/Public');
    } catch (error) {
      console.log('Error getting Jellyfin system info:', error);
      throw error;
    }
  }

  async getItems(params: {
    parentId?: string;
    includeItemTypes?: string;
    recursive?: boolean;
    sortBy?: string;
    sortOrder?: string;
    limit?: number;
    startIndex?: number;
    fields?: string;
  } = {}): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    if (!this.userId) {
      throw new Error('User not authenticated');
    }

    const queryParams = new URLSearchParams();
    
    // Add default fields for music items
    const defaultFields = 'BasicSyncInfo,CanDelete,CanDownload,Container,PrimaryImageAspectRatio,ProductionYear,Status,EndDate';
    queryParams.append('Fields', params.fields || defaultFields);
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && key !== 'fields') {
        queryParams.append(key, value.toString());
      }
    });

    try {
      return await this.makeRequest(`/Users/${this.userId}/Items?${queryParams.toString()}`);
    } catch (error) {
      console.log('Error getting Jellyfin items:', error);
      throw error;
    }
  }

  async getMusicArtists(): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    console.log('Fetching music artists from Jellyfin...');
    try {
      return await this.getItems({
        includeItemTypes: 'MusicArtist',
        recursive: true,
        sortBy: 'SortName',
        sortOrder: 'Ascending',
        limit: 50,
      });
    } catch (error) {
      console.log('Error getting music artists:', error);
      throw error;
    }
  }

  async getMusicAlbums(artistId?: string): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    console.log('Fetching music albums from Jellyfin...', artistId ? `for artist ${artistId}` : '');
    try {
      const params: any = {
        includeItemTypes: 'MusicAlbum',
        recursive: true,
        sortBy: 'ProductionYear,SortName',
        sortOrder: 'Descending',
        limit: 50,
      };

      if (artistId) {
        params.artistIds = artistId;
      }

      return await this.getItems(params);
    } catch (error) {
      console.log('Error getting music albums:', error);
      throw error;
    }
  }

  async getMusicTracks(albumId?: string, artistId?: string): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    console.log('Fetching music tracks from Jellyfin...', albumId ? `for album ${albumId}` : '', artistId ? `for artist ${artistId}` : '');
    try {
      const params: any = {
        includeItemTypes: 'Audio',
        recursive: true,
        sortBy: 'ParentIndexNumber,IndexNumber,SortName',
        sortOrder: 'Ascending',
        limit: 200,
      };

      if (albumId) {
        params.parentId = albumId;
      } else if (artistId) {
        params.artistIds = artistId;
      }

      return await this.getItems(params);
    } catch (error) {
      console.log('Error getting music tracks:', error);
      throw error;
    }
  }

  async fetchAlbumDetails(albumId: string): Promise<{ name: string; songs: { id: string; title: string; duration: string }[] }> {
    console.log('Fetching album details from Jellyfin for album:', albumId);
    try {
      const albumTracks = await this.getMusicTracks(albumId);
      console.log('Album tracks fetched:', albumTracks.Items.length);

      const songs = albumTracks.Items.map((track) => ({
        id: track.Id,
        title: track.Name,
        duration: `${Math.floor(track.RunTimeTicks / 600000000)}:${Math.floor((track.RunTimeTicks % 600000000) / 10000000).toString().padStart(2, '0')}`,
      }));

      return {
        name: albumTracks.Items[0]?.Album || 'Unknown Album',
        songs,
      };
    } catch (error) {
      console.log('Error fetching album details:', error);
      console.log('Album ID:', albumId);
      console.log('Access Token:', this.accessToken);
      console.log('Base URL:', this.baseUrl);
      throw error;
    }
  }

  getStreamUrl(itemId: string, format: string = 'mp3'): string {
    if (!this.baseUrl || !this.accessToken) {
      throw new Error('Jellyfin not configured');
    }
    
    return `${this.baseUrl}/Audio/${itemId}/stream?Container=${format}&api_key=${this.accessToken}`;
  }

  getImageUrl(itemId: string, imageType: string = 'Primary', maxWidth?: number, maxHeight?: number): string {
    if (!this.baseUrl) {
      throw new Error('Jellyfin not configured');
    }
    
    let url = `${this.baseUrl}/Items/${itemId}/Images/${imageType}`;
    const params = new URLSearchParams();
    
    if (maxWidth) params.append('maxWidth', maxWidth.toString());
    if (maxHeight) params.append('maxHeight', maxHeight.toString());
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return url;
  }

  async logout(): Promise<void> {
    try {
      if (this.accessToken) {
        await this.makeRequest('/Sessions/Logout', { method: 'POST' });
      }
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      this.accessToken = '';
      this.userId = '';
      await AsyncStorage.removeItem('jellyfin_access_token');
      await AsyncStorage.removeItem('jellyfin_user_id');
      console.log('Jellyfin logout completed');
    }
  }

  // Helper method to check if user is authenticated
  isAuthenticated(): boolean {
    return !!(this.accessToken && this.userId);
  }

  // Helper method to get current user ID
  getCurrentUserId(): string {
    return this.userId;
  }
}

export default JellyfinApiService;