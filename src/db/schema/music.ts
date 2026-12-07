import { createId } from '@paralleldrive/cuid2';
import { boolean, integer, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core';

export const scrobbles = pgTable(
	'scrobble',
	{
		id: text('id')
			.$defaultFn(() => `scrobble-${createId()}`)
			.primaryKey(),
		track: text('track').notNull(),
		artist: text('artist').notNull(),
		album: text('album'),
		duration: integer('duration'),
		trackArt: text('track_art'),
		originUrl: text('origin_url'),
		startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
	},
	(t) => [unique().on(t.startedAt, t.artist, t.track)],
);

export const nowPlaying = pgTable('now_playing', {
	id: text('id').primaryKey().default('current'),
	track: text('track').notNull(),
	artist: text('artist').notNull(),
	trackArt: text('track_art'),
	duration: integer('duration'),
	isPlaying: boolean('is_playing').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
