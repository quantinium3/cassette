import { createId } from '@paralleldrive/cuid2';
import { boolean, index, integer, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core';

const trackColumns = () => ({
	track: text('track').notNull(),
	artist: text('artist').notNull(),
	album: text('album'),
	albumArtist: text('album_artist'),
	duration: integer('duration'),
	trackArt: text('track_art'),
	originUrl: text('origin_url'),
	uniqueId: text('unique_id'),
	source: text('source'),
});

export const scrobbles = pgTable(
	'scrobble',
	{
		id: text('id')
			.$defaultFn(() => `scrobble-${createId()}`)
			.primaryKey(),
		...trackColumns(),
		trackUrl: text('track_url'),
		artistUrl: text('artist_url'),
		albumUrl: text('album_url'),
		isPodcast: boolean('is_podcast').default(false).notNull(),
		startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
	},
	(t) => [unique().on(t.startedAt, t.artist, t.track), index().on(t.artist)],
);

export const nowPlaying = pgTable('now_playing', {
	id: text('id').primaryKey().default('current'),
	...trackColumns(),
	isPlaying: boolean('is_playing').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
