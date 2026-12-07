import { Elysia, t } from 'elysia';

const optionalText = t.Optional(t.Union([t.String(), t.Null()]));

const song = t.Object({
	processed: t.Object({
		track: t.String(),
		artist: t.String(),
		album: optionalText,
		albumArtist: optionalText,
		duration: t.Optional(t.Union([t.Number(), t.Null()])),
	}),
	parsed: t.Object({
		uniqueID: optionalText,
		trackArt: optionalText,
		originUrl: optionalText,
	}),
	metadata: t.Object({
		startTimestamp: t.Number(),
	}),
});

const event = t.Union([
	t.Object({
		eventName: t.Literal('scrobble'),
		time: t.Number(),
		data: t.Object({ song, songs: t.Array(song) }),
	}),
	t.Object({
		eventName: t.Union([t.Literal('nowplaying'), t.Literal('paused'), t.Literal('resumedplaying'), t.Literal('loved')]),
		time: t.Number(),
		data: t.Object({ song }),
	}),
]);
export const scrobble = new Elysia({ prefix: '/webscrobble' }).post(
	'/',
	({ body }) => {
		switch (body.eventName) {
			case 'nowplaying':
				console.log(`nowplaying: ${body.data.song.processed.track}`);
				break;
			case 'resumedplaying':
				break;
			case 'paused':
				break;
			case 'scrobble':
				for (const { processed } of body.data.songs) {
					console.log(`scrobble: ${processed.artist} - ${processed.track}`);
				}
				break;
		}

		return { ok: true };
	},
	{
		body: event,
	},
);
