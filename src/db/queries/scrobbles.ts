import type { Song } from '../../types';
import type { Db } from '..';
import { nowPlaying, scrobbles } from '../schema';

const trackValues = ({ processed, parsed, metadata }: Song) => ({
	track: processed.track,
	artist: processed.artist,
	album: processed.album ?? null,
	albumArtist: processed.albumArtist ?? null,
	duration: processed.duration == null ? null : Math.round(processed.duration),
	trackArt: parsed.trackArt ?? null,
	originUrl: parsed.originUrl ?? null,
	uniqueId: parsed.uniqueID ?? null,
	source: metadata.label ?? null,
});

export const saveScrobbles = (db: Db, songs: Song[]) =>
	db
		.insert(scrobbles)
		.values(
			songs.map((song) => ({
				...trackValues(song),
				trackUrl: song.metadata.trackUrl ?? null,
				artistUrl: song.metadata.artistUrl ?? null,
				albumUrl: song.metadata.albumUrl ?? null,
				isPodcast: song.parsed.isPodcast ?? false,
				startedAt: new Date(song.metadata.startTimestamp * 1000),
			})),
		)
		.onConflictDoNothing();

export const setNowPlaying = (db: Db, song: Song, isPlaying: boolean) => {
	const values = { ...trackValues(song), isPlaying, updatedAt: new Date() };
	return db.insert(nowPlaying).values(values).onConflictDoUpdate({ target: nowPlaying.id, set: values });
};
