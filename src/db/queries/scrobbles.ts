import { sql } from 'drizzle-orm';
import type { Song } from '../../types';
import type { Db } from '..';
import { nowPlaying, scrobbles } from '../schema';

const trackValues = ({ processed, parsed, metadata }: Song) => ({
	track: processed.track,
	artist: processed.artist,
	album: processed.album,
	albumArtist: processed.albumArtist,
	duration: processed.duration === null ? null : Math.round(processed.duration),
	trackArt: parsed.trackArt,
	originUrl: parsed.originUrl,
	uniqueId: parsed.uniqueID,
	source: metadata.label,
});

export const saveScrobbles = (db: Db, songs: Song[]) =>
	db
		.insert(scrobbles)
		.values(
			songs.map((song) => ({
				...trackValues(song),
				duration:
					trackValues(song).duration ??
					sql<number | null>`(select ${scrobbles.duration} from ${scrobbles}
						where lower(${scrobbles.artist}) = lower(${song.processed.artist}) and lower(${scrobbles.track}) = lower(${song.processed.track})
							and ${scrobbles.duration} > 0
						order by ${scrobbles.startedAt} desc limit 1)`,
				trackUrl: song.metadata.trackUrl,
				artistUrl: song.metadata.artistUrl,
				albumUrl: song.metadata.albumUrl,
				isPodcast: song.parsed.isPodcast ?? false,
				startedAt: new Date(song.metadata.startTimestamp * 1000),
			})),
		)
		.onConflictDoNothing();

export const setNowPlaying = (db: Db, song: Song, isPlaying: boolean) => {
	const values = { ...trackValues(song), isPlaying, updatedAt: new Date() };
	return db.insert(nowPlaying).values(values).onConflictDoUpdate({ target: nowPlaying.id, set: values });
};
