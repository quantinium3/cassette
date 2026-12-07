import { t, type Static } from 'elysia';

const nullableText = t.Union([t.String(), t.Null()], { default: null });
export const song = t.Object({
	processed: t.Object({
		track: t.String({ minLength: 1 }),
		artist: t.String({ minLength: 1 }),
		album: nullableText,
		albumArtist: nullableText,
		duration: t.Union([t.Number(), t.Null()], { default: null }),
	}),
	parsed: t.Object({
		uniqueID: nullableText,
		trackArt: nullableText,
		originUrl: nullableText,
		isPodcast: t.Union([t.Boolean(), t.Null()], { default: null }),
	}),
	metadata: t.Object({
		startTimestamp: t.Number(),
		label: nullableText,
		trackUrl: nullableText,
		artistUrl: nullableText,
		albumUrl: nullableText,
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

export const period = t.Union([t.Literal('day'), t.Literal('week'), t.Literal('month'), t.Literal('year'), t.Literal('all')]);

export type Period = Static<typeof period>;

export const themes = [
	{ id: 'classic', label: 'Classic', swatch: '#f59e0b' },
	{ id: 'midnight', label: 'Midnight', swatch: '#38bdf8' },
	{ id: 'sakura', label: 'Sakura', swatch: '#f472b6' },
	{ id: 'forest', label: 'Forest', swatch: '#a3e635' },
] as const;

export type Theme = (typeof themes)[number]['id'];
