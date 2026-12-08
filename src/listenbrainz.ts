import { Elysia } from 'elysia';
import { withDb } from './db';
import { getNowPlaying } from './db/queries/now-playing';

export const listenbrainzRoute = new Elysia().get('/1/user/:username/playing-now', async ({ params, set }) => {
	set.headers['access-control-allow-origin'] = '*';

	const song = await withDb(getNowPlaying);
	const listens = song?.isPlaying
		? [
				{
					playing_now: true,
					track_metadata: {
						track_name: song.track,
						artist_name: song.artist,
						release_name: song.album ?? undefined,
						additional_info: {
							music_service_name: song.source ?? undefined,
							origin_url: song.originUrl ?? undefined,
						},
					},
				},
			]
		: [];

	return { payload: { count: listens.length, listens, playing_now: true, user_id: params.username } };
});
