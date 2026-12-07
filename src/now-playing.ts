import { Elysia } from 'elysia';
import { withDb } from './db';
import { getNowPlaying } from './db/queries/now-playing';

export const nowPlayingRoute = new Elysia({ prefix: '/now-playing' }).get('/', async () => ({ song: await withDb(getNowPlaying) }));
