import { Elysia } from 'elysia';
import { withDb } from './db';
import { nowPlaying, scrobbles } from './db/schema';
import { webScrobblerEvent, type Song } from './types';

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

const saveScrobbles = (songs: Song[]) =>
	withDb((db) =>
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
			.onConflictDoNothing(),
	);

const setNowPlaying = (song: Song, isPlaying: boolean) => {
	const values = { ...trackValues(song), isPlaying, updatedAt: new Date() };
	return withDb((db) => db.insert(nowPlaying).values(values).onConflictDoUpdate({ target: nowPlaying.id, set: values }));
};

export const scrobble = new Elysia({ prefix: '/webscrobble' }).post(
	'/',
	async ({ body }) => {
		switch (body.eventName) {
			case 'nowplaying': // its just fallbacks to setNowPlaying to true
			case 'resumedplaying':
				await setNowPlaying(body.data.song, true);
				break;
			case 'paused':
				await setNowPlaying(body.data.song, false);
				break;
			case 'scrobble':
				await saveScrobbles(body.data.songs);
				break;
		}

		return { ok: true };
	},
	{ body: webScrobblerEvent },
);
