import AsyncStorage from '@react-native-async-storage/async-storage';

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
  ArtistItems: Array<{
    Name: string;
    Id: string;
  }>;
  Album: string;
  AlbumId: string;
  AlbumPrimaryImageTag: string;
  AlbumArtist: string;
  AlbumArtists: Array<{
    Name: string;
    Id: string;
  }>;
  MediaType: string;
  MediaStreams: any[];
  ImageTags: {
    Primary: string;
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
  MediaType: string;
}

class JellyfinApiService {
  private baseUrl: string = '';
  private accessToken: string = '';
  private userId: string = '';

  async initialize() {
    try {
      const url = await AsyncStorage.getItem('jellyfin_url');
      const token = await AsyncStorage.getItem('jellyfin_access_token');
      const userId = await AsyncStorage.getItem('jellyfin_user_id');
      
      if (url) {
        this.baseUrl = url;
        if (token) this.accessToken = token;
        if (userId) this.userId = userId;
        return true;
      }
      return false;
    } catch (error) {
      console.log('Error initializing Jellyfin API:', error);
      return false;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    if (!this.baseUrl) {
      throw new Error('Jellyfin API not configured');
    }

    const url = `${this.baseUrl}${endpoint}`;
    console.log('Making Jellyfin request to:', url);

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Emby-Authorization': `MediaBrowser Client="Lidarr Mobile", Device="Mobile App", DeviceId="lidarr-mobile-app", Version="1.0.0"${this.accessToken ? `, Token="${this.accessToken}"` : ''}`,
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async authenticateByName(username: string, password: string) {
    try {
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
        
        return response;
      }
      
      throw new Error('Authentication failed');
    } catch (error) {
      console.log('Jellyfin authentication error:', error);
      throw error;
    }
  }

  async getUsers(): Promise<JellyfinUser[]> {
    return this.makeRequest('/Users/Public');
  }

  async getItems(params: {
    parentId?: string;
    includeItemTypes?: string;
    recursive?: boolean;
    sortBy?: string;
    sortOrder?: string;
    limit?: number;
    startIndex?: number;
  } = {}): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/Users/${this.userId}/Items?${queryParams.toString()}`);
  }

  async getMusicArtists(): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    return this.getItems({
      includeItemTypes: 'MusicArtist',
      recursive: true,
      sortBy: 'SortName',
      sortOrder: 'Ascending',
    });
  }

  async getMusicAlbums(artistId?: string): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    const params: any = {
      includeItemTypes: 'MusicAlbum',
      recursive: true,
      sortBy: 'ProductionYear,SortName',
      sortOrder: 'Descending',
    };

    if (artistId) {
      params.artistIds = artistId;
    }

    return this.getItems(params);
  }

  async getMusicTracks(albumId?: string): Promise<{ Items: JellyfinItem[]; TotalRecordCount: number }> {
    const params: any = {
      includeItemTypes: 'Audio',
      recursive: true,
      sortBy: 'ParentIndexNumber,IndexNumber,SortName',
      sortOrder: 'Ascending',
    };

    if (albumId) {
      params.parentId = albumId;
    }

    return this.getItems(params);
  }

  getStreamUrl(itemId: string): string {
    if (!this.baseUrl || !this.accessToken) {
      throw new Error('Jellyfin not configured');
    }
    
    return `${this.baseUrl}/Audio/${itemId}/stream?api_key=${this.accessToken}`;
  }

  getImageUrl(itemId: string, imageType: string = 'Primary'): string {
    if (!this.baseUrl) {
      throw new Error('Jellyfin not configured');
    }
    
    return `${this.baseUrl}/Items/${itemId}/Images/${imageType}`;
  }

  async logout() {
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
    }
  }
}

export const jellyfinApi = new JellyfinApiService();