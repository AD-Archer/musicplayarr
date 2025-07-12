import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Music tracks table
export const musicTracks = sqliteTable('music_tracks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  artist: text('artist').notNull(),
  album: text('album'),
  duration: text('duration'),
  type: text('type').notNull().default('song'),
  filePath: text('file_path'),
  artworkUrl: text('artwork_url'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// Play history table
export const playHistory = sqliteTable('play_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  trackId: text('track_id').notNull().references(() => musicTracks.id),
  trackName: text('track_name').notNull(),
  artist: text('artist').notNull(),
  album: text('album'),
  playedAt: text('played_at').default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  trackIdIdx: index('idx_play_history_track_id').on(table.trackId),
  playedAtIdx: index('idx_play_history_played_at').on(table.playedAt),
}));

// User settings table
export const userSettings = sqliteTable('user_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').unique().notNull(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// Playlists table
export const playlists = sqliteTable('playlists', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// Playlist tracks table
export const playlistTracks = sqliteTable('playlist_tracks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  playlistId: integer('playlist_id').notNull().references(() => playlists.id, { onDelete: 'cascade' }),
  trackId: text('track_id').notNull().references(() => musicTracks.id),
  trackName: text('track_name').notNull(),
  artist: text('artist').notNull(),
  album: text('album'),
  duration: text('duration'),
  addedAt: text('added_at').default(sql`CURRENT_TIMESTAMP`),
  sortOrder: integer('sort_order').notNull().default(0),
}, (table) => ({
  playlistIdIdx: index('idx_playlist_tracks_playlist_id').on(table.playlistId),
  sortOrderIdx: index('idx_playlist_tracks_sort_order').on(table.playlistId, table.sortOrder),
}));

// Export types for TypeScript
export type MusicTrack = typeof musicTracks.$inferSelect;
export type NewMusicTrack = typeof musicTracks.$inferInsert;

export type PlayHistory = typeof playHistory.$inferSelect;
export type NewPlayHistory = typeof playHistory.$inferInsert;

export type UserSetting = typeof userSettings.$inferSelect;
export type NewUserSetting = typeof userSettings.$inferInsert;

export type Playlist = typeof playlists.$inferSelect;
export type NewPlaylist = typeof playlists.$inferInsert;

export type PlaylistTrack = typeof playlistTracks.$inferSelect;
export type NewPlaylistTrack = typeof playlistTracks.$inferInsert;
