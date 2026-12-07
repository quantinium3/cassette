import { gte } from 'drizzle-orm';
import { scrobbles } from '../schema';
import type { Period } from '../../types';

const DAYS = { day: 1, week: 7, month: 30, year: 365 };

export const within = (period: Period) =>
	period === 'all' ? undefined : gte(scrobbles.startedAt, new Date(Date.now() - DAYS[period] * 24 * 60 * 60 * 1000));
