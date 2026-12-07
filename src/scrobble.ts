import { Elysia } from 'elysia';
import { withDb } from './db';
import { saveScrobbles, setNowPlaying } from './db/queries/scrobbles';
import { webScrobblerEvent } from './types';

export const scrobble = new Elysia({ prefix: '/webscrobble' }).post(
	'/',
	async ({ body }) => {
		switch (body.eventName) {
			case 'nowplaying': // its just fallbacks to setNowPlaying to true
			case 'resumedplaying':
				await withDb((db) => setNowPlaying(db, body.data.song, true));
				break;
			case 'paused':
				await withDb((db) => setNowPlaying(db, body.data.song, false));
				break;
			case 'scrobble':
				await withDb((db) => saveScrobbles(db, body.data.songs));
				break;
		}

		return { ok: true };
	},
	{ body: webScrobblerEvent },
);
