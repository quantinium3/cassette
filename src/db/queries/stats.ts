import { env } from 'cloudflare:workers';
import { count, gte, sql } from 'drizzle-orm';
import type { Period } from '../../types';
import type { Db } from '..';
import { scrobbles } from '../schema';
import { within } from './period';

const DAY = 24 * 60 * 60 * 1000;

const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);

const playsPerDay = (db: Db, where: ReturnType<typeof within>) =>
	db
		.select({ date: sql<string>`to_char(${scrobbles.startedAt} at time zone ${env.TIMEZONE}, 'YYYY-MM-DD')`, plays: count() })
		.from(scrobbles)
		.where(where)
		.groupBy(sql`1`)
		.orderBy(sql`1`);

function streaks(dates: string[]) {
	let longest = 0;
	let run = 0;
	let previous = '';
	for (const date of dates) {
		run = previous && addDays(previous, 1) === date ? run + 1 : 1;
		longest = Math.max(longest, run);
		previous = date;
	}
	const today = new Intl.DateTimeFormat('en-CA', { timeZone: env.TIMEZONE }).format(new Date());
	const current = previous >= addDays(today, -1) ? run : 0;
	return { longestStreak: longest, currentStreak: current };
}

export async function getStats(db: Db, { period = 'all' }: { period?: Period } = {}) {
	const [totals] = await db
		.select({
			plays: count(),
			minutes: sql`coalesce(sum(${scrobbles.duration}), 0) / 60`.mapWith(Number),
			tracks: sql`count(distinct (${scrobbles.artist}, ${scrobbles.track}))`.mapWith(Number),
			albums:
				sql`count(distinct (coalesce(${scrobbles.albumArtist}, ${scrobbles.artist}), ${scrobbles.album})) filter (where ${scrobbles.album} <> '')`.mapWith(
					Number,
				),
			artists: sql`count(distinct ${scrobbles.artist})`.mapWith(Number),
		})
		.from(scrobbles)
		.where(within(period));

	const dates = (await playsPerDay(db, within(period))).map((day) => day.date);

	return {
		...totals,
		daysActive: dates.length,
		avgDailyPlays: dates.length ? Math.round((totals.plays / dates.length) * 10) / 10 : 0,
		...streaks(dates),
	};
}

export async function getActivity(db: Db, { days = 252 } = {}) {
	const rows = await playsPerDay(db, gte(scrobbles.startedAt, new Date(Date.now() - (days + 1) * DAY)));
	const plays = new Map(rows.map((row) => [row.date, row.plays]));
	const today = new Intl.DateTimeFormat('en-CA', { timeZone: env.TIMEZONE }).format(new Date());
	const first = addDays(today, 1 - days);

	return Array.from({ length: days }, (_, i) => {
		const date = addDays(first, i);
		return { date, plays: plays.get(date) ?? 0 };
	});
}
