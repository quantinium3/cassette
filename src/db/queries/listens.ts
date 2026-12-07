import { desc } from 'drizzle-orm';
import type { Db } from '..';
import { scrobbles } from '../schema';

export async function getListens(db: Db, { page = 1, limit = 20 } = {}) {
	const rows = await db
		.select()
		.from(scrobbles)
		.orderBy(desc(scrobbles.startedAt), desc(scrobbles.id))
		.limit(limit + 1)
		.offset((page - 1) * limit);

	return { items: rows.slice(0, limit), page, hasNext: rows.length > limit };
}
