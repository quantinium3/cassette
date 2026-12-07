import { Elysia, t } from 'elysia';
import { withDb } from './db';
import { getActivity, getStats } from './db/queries/stats';
import { period } from './types';

export const statsRoute = new Elysia()
	.get('/stats', ({ query }) => withDb((db) => getStats(db, query)), {
		query: t.Object({ period: t.Optional(period) }),
	})
	.get('/activity', ({ query }) => withDb((db) => getActivity(db, query)), {
		query: t.Object({ days: t.Optional(t.Numeric({ minimum: 1, maximum: 730, multipleOf: 1 })) }),
	});
