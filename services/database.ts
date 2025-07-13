import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import { eq, desc, like, or, sql, asc } from 'drizzle-orm';
import { 
  musicTracks, 
  playHistory, 
  userSettings, 
  playlists, 
  playlistTracks,
  type MusicTrack,
  type PlayHistory,
  type UserSetting,
  type Playlist,
  type PlaylistTrack,
  type NewMusicTrack,
  type NewPlayHistory,
  type NewUserSetting,
  type NewPlaylist,
  type NewPlaylistTrack
} from '../db/schema';
import { MusicItemData } from '../components/library/MusicItem';
export const getAllAlbums = async () => {
  if (!db) throw new Error('Database not initialized');
  const rows = await db.select({
    album: musicTracks.album,
    artist: musicTracks.artist,
    artworkUrl: musicTracks.artworkUrl,
  }).from(musicTracks).where(sql`album IS NOT NULL`).groupBy(musicTracks.album);
  return rows.map(row => ({
    id: row.album,
    name: row.album,
    artist: row.artist,
    artworkUrl: row.artworkUrl,
    type: 'album',
  }));
};

// Get all unique artists from tracks
export const getAllArtists = async () => {
  if (!db) throw new Error('Database not initialized');
  const rows = await db.select({
    artist: musicTracks.artist,
  }).from(musicTracks).groupBy(musicTracks.artist);
  return rows.map(row => ({
    id: row.artist,
    name: row.artist,
    type: 'artist',
  }));
};

// Get all playlists
export const getAllPlaylists = async () => {
  if (!db) throw new Error('Database not initialized');
  const rows = await db.select().from(playlists).orderBy(asc(playlists.name));
  return rows.map(row => ({
    id: row.id.toString(),
    name: row.name,
    type: 'playlist',
  }));
};

// Batch save functions for background sync
export const saveTracks = async (tracks: any[]) => {
  for (const t of tracks) await saveMusicTrack(t);
};
export const saveAlbums = async (albums: any[]) => {
  if (!db) throw new Error('Database not initialized');
  for (const album of albums) {
    await db.insert(musicTracks)
      .values({
        id: album.id,
        name: album.name,
        artist: album.artist || '',
        album: album.name,
        duration: null,
        type: 'album',
        filePath: null,
        artworkUrl: album.artworkUrl || album.imageUrl || null,
        updatedAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: musicTracks.id,
        set: {
          name: album.name,
          artist: album.artist || '',
          album: album.name,
          type: 'album',
          artworkUrl: album.artworkUrl || album.imageUrl || null,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });
  }
};
export const saveArtists = async (artists: any[]) => {
  if (!db) throw new Error('Database not initialized');
  for (const artist of artists) {
    await db.insert(musicTracks)
      .values({
        id: artist.id,
        name: artist.name,
        artist: artist.name,
        album: null,
        duration: null,
        type: 'artist',
        filePath: null,
        artworkUrl: artist.artworkUrl || artist.imageUrl || null,
        updatedAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: musicTracks.id,
        set: {
          name: artist.name,
          artist: artist.name,
          type: 'artist',
          artworkUrl: artist.artworkUrl || artist.imageUrl || null,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });
  }
};
export const savePlaylists = async (playlistsArr: any[]) => {
  if (!db) throw new Error('Database not initialized');
  for (const playlist of playlistsArr) {
    await db.insert(playlists)
      .values({
        id: playlist.id ? parseInt(playlist.id) : undefined,
        name: playlist.name,
        description: playlist.description || null,
        createdAt: playlist.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: playlists.id,
        set: {
          name: playlist.name,
          description: playlist.description || null,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });
  }
};
// (removed duplicate imports)
// (removed duplicate stub exports)

// Database instance - will be initialized in initDatabase
let db: ReturnType<typeof drizzle> | null = null;

// Initialize the database
export const initDatabase = async (): Promise<void> => {
  try {
    const expo = await SQLite.openDatabaseAsync('musicplayarr.db');
    db = drizzle(expo);
    // Enable foreign keys and WAL mode
    await db.run(sql`PRAGMA journal_mode = WAL`);
    await db.run(sql`PRAGMA foreign_keys = ON`);
    
    // Create tables manually since we don't have migrations set up yet
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS music_tracks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        artist TEXT NOT NULL,
        album TEXT,
        duration TEXT,
        type TEXT NOT NULL DEFAULT 'song',
        file_path TEXT,
        artwork_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS play_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        track_id TEXT NOT NULL,
        track_name TEXT NOT NULL,
        artist TEXT NOT NULL,
        album TEXT,
        played_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (track_id) REFERENCES music_tracks (id)
      )
    `);
    
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS user_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS playlists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS playlist_tracks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        playlist_id INTEGER NOT NULL,
        track_id TEXT NOT NULL,
        track_name TEXT NOT NULL,
        artist TEXT NOT NULL,
        album TEXT,
        duration TEXT,
        added_at TEXT DEFAULT CURRENT_TIMESTAMP,
        sort_order INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (playlist_id) REFERENCES playlists (id) ON DELETE CASCADE,
        FOREIGN KEY (track_id) REFERENCES music_tracks (id)
      )
    `);
    
    // Create indexes
    await db.run(sql`CREATE INDEX IF NOT EXISTS idx_play_history_track_id ON play_history (track_id)`);
    await db.run(sql`CREATE INDEX IF NOT EXISTS idx_play_history_played_at ON play_history (played_at)`);
    await db.run(sql`CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist_id ON playlist_tracks (playlist_id)`);
    await db.run(sql`CREATE INDEX IF NOT EXISTS idx_playlist_tracks_sort_order ON playlist_tracks (playlist_id, sort_order)`);
    
    console.log('Database initialized successfully with Drizzle ORM');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Helper function to convert MusicItemData to NewMusicTrack
const musicItemToTrack = (item: MusicItemData): NewMusicTrack => ({
  id: item.id,
  name: item.name,
  artist: item.artist || '',
  album: item.album || null,
  duration: item.duration || null,
  type: item.type,
  filePath: item.filePath || null,
  artworkUrl: item.artworkUrl || item.imageUrl || null,
  updatedAt: new Date().toISOString(),
});

// Helper function to convert MusicTrack to MusicItemData
const trackToMusicItem = (track: MusicTrack): MusicItemData => ({
  id: track.id,
  name: track.name,
  artist: track.artist,
  album: track.album || undefined,
  duration: track.duration || undefined,
  type: track.type as 'song' | 'album' | 'artist' | 'playlist',
  filePath: track.filePath || undefined,
  imageUrl: track.artworkUrl || undefined,
  artworkUrl: track.artworkUrl || undefined,
});

// Music Tracks Operations
export const saveMusicTrack = async (track: MusicItemData): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const newTrack = musicItemToTrack(track);
    await db.insert(musicTracks)
      .values(newTrack)
      .onConflictDoUpdate({
        target: musicTracks.id,
        set: {
          name: newTrack.name,
          artist: newTrack.artist,
          album: newTrack.album,
          duration: newTrack.duration,
          type: newTrack.type,
          filePath: newTrack.filePath,
          artworkUrl: newTrack.artworkUrl,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });
  } catch (error) {
    console.error('Error saving music track:', error);
    throw error;
  }
};

export const getMusicTracks = async (): Promise<MusicItemData[]> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const tracks = await db.select().from(musicTracks).orderBy(asc(musicTracks.name));
    return tracks.map(trackToMusicItem);
  } catch (error) {
    console.error('Error getting music tracks:', error);
    throw error;
  }
};

export const searchMusicTracks = async (query: string): Promise<MusicItemData[]> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const searchQuery = `%${query.toLowerCase()}%`;
    const tracks = await db.select()
      .from(musicTracks)
      .where(
        or(
          like(sql`LOWER(${musicTracks.name})`, searchQuery),
          like(sql`LOWER(${musicTracks.artist})`, searchQuery),
          like(sql`LOWER(${musicTracks.album})`, searchQuery)
        )
      )
      .orderBy(asc(musicTracks.name));
    
    return tracks.map(trackToMusicItem);
  } catch (error) {
    console.error('Error searching music tracks:', error);
    throw error;
  }
};

// Play History Operations
export const addToPlayHistory = async (track: MusicItemData): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const newHistory: NewPlayHistory = {
      trackId: track.id,
      trackName: track.name,
      artist: track.artist || '',
      album: track.album || null,
    };
    
    await db.insert(playHistory).values(newHistory);
  } catch (error) {
    console.error('Error adding to play history:', error);
    throw error;
  }
};

export const getPlayHistory = async (limit: number = 50): Promise<PlayHistory[]> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    return await db.select()
      .from(playHistory)
      .orderBy(desc(playHistory.playedAt))
      .limit(limit);
  } catch (error) {
    console.error('Error getting play history:', error);
    throw error;
  }
};

// Settings Operations
export const saveSetting = async (key: string, value: string): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const newSetting: NewUserSetting = {
      key,
      value,
      updatedAt: new Date().toISOString(),
    };
    
    await db.insert(userSettings)
      .values(newSetting)
      .onConflictDoUpdate({
        target: userSettings.key,
        set: {
          value: newSetting.value,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });
  } catch (error) {
    console.error('Error saving setting:', error);
    throw error;
  }
};

export const getSetting = async (key: string): Promise<string | null> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const result = await db.select({ value: userSettings.value })
      .from(userSettings)
      .where(eq(userSettings.key, key))
      .limit(1);
    
    return result[0]?.value || null;
  } catch (error) {
    console.error('Error getting setting:', error);
    throw error;
  }
};

// Playlist Operations
export const createPlaylist = async (name: string, description?: string): Promise<number> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    const newPlaylist: NewPlaylist = {
      name,
      description: description || null,
    };
    
    const result = await db.insert(playlists).values(newPlaylist).returning({ id: playlists.id });
    return result[0].id;
  } catch (error) {
    console.error('Error creating playlist:', error);
    throw error;
  }
};

export const getPlaylists = async (): Promise<Playlist[]> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    return await db.select()
      .from(playlists)
      .orderBy(desc(playlists.updatedAt));
  } catch (error) {
    console.error('Error getting playlists:', error);
    throw error;
  }
};

export const addTrackToPlaylist = async (
  playlistId: number, 
  track: MusicItemData, 
  sortOrder?: number
): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    // Ensure the track exists in music_tracks for foreign key constraint
    await saveMusicTrack(track);
    // If no sort order provided, add to end
    if (sortOrder === undefined) {
      const result = await db.select({ 
        nextOrder: sql<number>`COALESCE(MAX(${playlistTracks.sortOrder}), 0) + 1` 
      })
        .from(playlistTracks)
        .where(eq(playlistTracks.playlistId, playlistId));
      
      sortOrder = result[0]?.nextOrder || 1;
    }
    
    const newPlaylistTrack: NewPlaylistTrack = {
      playlistId,
      trackId: track.id,
      trackName: track.name,
      artist: track.artist || '',
      album: track.album || null,
      duration: track.duration || null,
      sortOrder,
    };
    
    await db.insert(playlistTracks).values(newPlaylistTrack);
    
    // Update playlist's updated_at timestamp
    await db.update(playlists)
      .set({ updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(playlists.id, playlistId));
  } catch (error) {
    console.error('Error adding track to playlist:', error);
    throw error;
  }
};

export const getPlaylistTracks = async (playlistId: number): Promise<PlaylistTrack[]> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    return await db.select()
      .from(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId))
      .orderBy(asc(playlistTracks.sortOrder));
  } catch (error) {
    console.error('Error getting playlist tracks:', error);
    throw error;
  }
};

export const removeTrackFromPlaylist = async (playlistTrackId: number): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    await db.delete(playlistTracks)
      .where(eq(playlistTracks.id, playlistTrackId));
  } catch (error) {
    console.error('Error removing track from playlist:', error);
    throw error;
  }
};

export const deletePlaylist = async (playlistId: number): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    await db.delete(playlists)
      .where(eq(playlists.id, playlistId));
  } catch (error) {
    console.error('Error deleting playlist:', error);
    throw error;
  }
};

// Utility function to clear all data (for development/testing)
export const clearAllData = async (): Promise<void> => {
  if (!db) throw new Error('Database not initialized');
  
  try {
    await db.delete(playlistTracks);
    await db.delete(playlists);
    await db.delete(playHistory);
    await db.delete(userSettings);
    await db.delete(musicTracks);
    console.log('All data cleared from database');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};

// Export the database instance for advanced queries if needed
export { db };

// Re-export types for convenience
export type { PlayHistory, UserSetting, Playlist, PlaylistTrack };
