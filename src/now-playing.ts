import { Elysia } from 'elysia';
import { withDb } from './db';

const DEFAULT_DURATION = 10 * 60;
const MARGIN = 60;

export async function getNowPlaying() {
	const row = await withDb((db) => db.query.nowPlaying.findFirst());
	if (!row) return null;

	const age = (Date.now() - row.updatedAt.getTime()) / 1000;
	if (age > (row.duration ?? DEFAULT_DURATION) + MARGIN) return null;

	const { id, ...song } = row;
	return song;
}

export const nowPlayingRoute = new Elysia({ prefix: '/now-playing' }).get('/', async () => ({ song: await getNowPlaying() }));
