import { t, type Static } from 'elysia';

const optionalText = t.Optional(t.Union([t.String(), t.Null()]));
export const song = t.Object({
	processed: t.Object({
		track: t.String({ minLength: 1 }),
		artist: t.String({ minLength: 1 }),
		album: optionalText,
		albumArtist: optionalText,
		duration: t.Optional(t.Union([t.Number(), t.Null()])),
	}),
	parsed: t.Object({
		uniqueID: optionalText,
		trackArt: optionalText,
		originUrl: optionalText,
		isPodcast: t.Optional(t.Union([t.Boolean(), t.Null()])),
	}),
	metadata: t.Object({
		startTimestamp: t.Number(),
		label: optionalText,
		trackUrl: optionalText,
		artistUrl: optionalText,
		albumUrl: optionalText,
	}),
});

export const webScrobblerEvent = t.Union([
	t.Object({
		eventName: t.Literal('scrobble'),
		time: t.Number(),
		data: t.Object({ song, songs: t.Array(song, { minItems: 1 }) }),
	}),
	t.Object({
		eventName: t.Union([t.Literal('nowplaying'), t.Literal('paused'), t.Literal('resumedplaying'), t.Literal('loved')]),
		time: t.Number(),
		data: t.Object({ song }),
	}),
]);

export type Song = Static<typeof song>;

export const pagination = {
	page: t.Optional(t.Numeric({ minimum: 1, multipleOf: 1 })),
	limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100, multipleOf: 1 })),
};
