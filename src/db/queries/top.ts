import { and, count, desc, isNotNull, sql } from 'drizzle-orm';
import type { Period } from '../../types';
import type { Db } from '..';
import { scrobbles } from '../schema';
import { within } from './period';

type TopOptions = { period?: Period; page?: number; limit?: number };

export const getTopArtists = (db: Db, { period = 'week', page = 1, limit = 10 }: TopOptions = {}) =>
	db
		.select({
			artist: scrobbles.artist,
			art: sql<
				string | null
			>`(array_agg(${scrobbles.trackArt} order by ${scrobbles.startedAt} desc) filter (where ${scrobbles.trackArt} is not null))[1]`,
			plays: count(),
		})
		.from(scrobbles)
		.where(within(period))
		.groupBy(scrobbles.artist)
		.orderBy(desc(count()), scrobbles.artist)
		.limit(limit)
		.offset((page - 1) * limit);

export const getTopAlbums = (db: Db, { period = 'week', page = 1, limit = 10 }: TopOptions = {}) => {
	const albumArtist = sql<string>`coalesce(${scrobbles.albumArtist}, ${scrobbles.artist})`;

	return db
		.select({
			album: sql<string>`${scrobbles.album}`,
			artist: albumArtist,
			// Artwork from the most recent play that had any.
			art: sql<
				string | null
			>`(array_agg(${scrobbles.trackArt} order by ${scrobbles.startedAt} desc) filter (where ${scrobbles.trackArt} is not null))[1]`,
			plays: count(),
		})
		.from(scrobbles)
		.where(and(within(period), isNotNull(scrobbles.album), sql`${scrobbles.album} <> ''`))
		.groupBy(scrobbles.album, albumArtist)
		.orderBy(desc(count()), scrobbles.album)
		.limit(limit)
		.offset((page - 1) * limit);
};

export const getTopTracks = (db: Db, { period = 'week', page = 1, limit = 10 }: TopOptions = {}) =>
	db
		.select({
			track: scrobbles.track,
			artist: scrobbles.artist,
			// Artwork from the most recent play that had any.
			art: sql<
				string | null
			>`(array_agg(${scrobbles.trackArt} order by ${scrobbles.startedAt} desc) filter (where ${scrobbles.trackArt} is not null))[1]`,
			plays: count(),
		})
		.from(scrobbles)
		.where(within(period))
		.groupBy(scrobbles.track, scrobbles.artist)
		.orderBy(desc(count()), scrobbles.track)
		.limit(limit)
		.offset((page - 1) * limit);
