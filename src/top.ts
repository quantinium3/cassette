import { Elysia, t } from 'elysia';
import { withDb } from './db';
import { getTopAlbums, getTopArtists, getTopTracks } from './db/queries/top';
import { pagination, period } from './types';

const options = { query: t.Object({ ...pagination, period: t.Optional(period) }) };

export const topRoute = new Elysia({ prefix: '/top' })
	.get('/artists', ({ query }) => withDb((db) => getTopArtists(db, query)), options)
	.get('/albums', ({ query }) => withDb((db) => getTopAlbums(db, query)), options)
	.get('/tracks', ({ query }) => withDb((db) => getTopTracks(db, query)), options);
