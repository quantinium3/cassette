import { Elysia, t } from 'elysia';
import { withDb } from './db';
import { getListens } from './db/queries/listens';
import { pagination } from './types';

export const listensRoute = new Elysia({ prefix: '/listens' }).get('/', ({ query }) => withDb((db) => getListens(db, query)), {
	query: t.Object(pagination),
});
