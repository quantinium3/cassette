import { env } from 'cloudflare:workers';
import { Elysia } from 'elysia';
import { withDb } from './db';
import { getNowPlaying } from './db/queries/now-playing';
import { saveScrobbles, setNowPlaying } from './db/queries/scrobbles';
import { type Listen, listenSubmission, type Song } from './types';

const authorized = (header?: string) => !!env.WEBHOOK_TOKEN && header === `Token ${env.WEBHOOK_TOKEN}`;

const toSong = ({ listened_at, track_metadata }: Listen): Song => {
	const info = track_metadata.additional_info ?? {};

	return {
		processed: {
			track: track_metadata.track_name,
			artist: track_metadata.artist_name,
			album: track_metadata.release_name ?? null,
			albumArtist: info.release_artist_name ?? null,
			duration: info.duration ?? (info.duration_ms === undefined ? null : info.duration_ms / 1000),
		},
		parsed: { uniqueID: null, trackArt: null, originUrl: info.origin_url ?? null, isPodcast: null },
		metadata: {
			startTimestamp: listened_at ?? 0,
			label: info.music_service_name ?? info.submission_client ?? info.media_player ?? null,
			trackUrl: null,
			artistUrl: null,
			albumUrl: null,
		},
	};
};

export const listenbrainzRoute = new Elysia()
	.get('/1/validate-token', ({ headers }) =>
		authorized(headers.authorization)
			? { code: 200, message: 'Token valid.', valid: true, user_name: 'cassette' }
			: { code: 200, message: 'Token invalid.', valid: false },
	)
	.post(
		'/1/submit-listens',
		async ({ body, status }) => {
			if (body.listen_type === 'playing_now') {
				await withDb((db) => setNowPlaying(db, toSong(body.payload[0]), true));
			} else {
				if (body.payload.some((listen) => !listen.listened_at)) return status(400, { code: 400, error: 'listened_at is required' });
				await withDb((db) => saveScrobbles(db, body.payload.map(toSong)));
			}

			return { status: 'ok' };
		},
		{
			body: listenSubmission,
			beforeHandle: ({ headers, status }) => {
				if (!authorized(headers.authorization)) return status(401, { code: 401, error: 'Invalid authorization token.' });
			},
		},
	)
	.get('/1/user/:username/playing-now', async ({ params, set }) => {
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
