import { Elysia } from 'elysia';
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker';
import { withDb } from './db';
import { listenbrainzRoute } from './listenbrainz';
import { listensRoute } from './listens';
import { nowPlayingRoute } from './now-playing';
import { getHomeData, Home } from './pages/home';
import { page } from './pages/layout';
import { scrobble } from './scrobble';
import { statsRoute } from './stats';
import { topRoute } from './top';
import { themes } from './types';

export default new Elysia({ adapter: CloudflareAdapter })
	.get('/', async ({ query, request }) => {
		const saved = request.headers.get('cookie')?.match(/(?:^|;\s*)theme=([a-z]+)/)?.[1];
		const picked = themes.find((t) => t.id === query.theme)?.id;
		const theme = picked ?? themes.find((t) => t.id === saved)?.id ?? 'classic';

		return page(
			<Home theme={theme} {...await withDb((db) => getHomeData(db, query.period))} />,
			picked ? { 'set-cookie': `theme=${picked}; Path=/; Max-Age=31536000; SameSite=Lax` } : {},
		);
	})
	.group('/api', (api) => api.use(scrobble).use(nowPlayingRoute).use(listensRoute).use(topRoute).use(statsRoute).use(listenbrainzRoute))
	.compile();
