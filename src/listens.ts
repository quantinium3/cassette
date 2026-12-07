import { desc } from 'drizzle-orm';
import { Elysia, t } from 'elysia';
import { withDb, type Db } from './db';
import { scrobbles } from './db/schema';
import { pagination } from './types';

export async function getListens(db: Db, { page = 1, limit = 20 } = {}) {
	const rows = await db
		.select()
		.from(scrobbles)
		.orderBy(desc(scrobbles.startedAt), desc(scrobbles.id))
		.limit(limit + 1)
		.offset((page - 1) * limit);

	return { items: rows.slice(0, limit), page, hasNext: rows.length > limit };
}

export const listensRoute = new Elysia({ prefix: '/listens' }).get('/', ({ query }) => withDb((db) => getListens(db, query)), {
	query: t.Object(pagination),
});
