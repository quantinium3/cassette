import { Elysia } from 'elysia';
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker';
import { render } from 'preact-render-to-string';
import { listensRoute } from './listens';
import { nowPlayingRoute } from './now-playing';
import { scrobble } from './scrobble';
import { statsRoute } from './stats';
import { topRoute } from './top';

const page = () =>
	new Response(
		'<!doctype html>' +
			render(
				<html lang="en">
					<head>
						<meta charSet="utf-8" />
						<meta name="viewport" content="width=device-width, initial-scale=1" />
						<title>Cassette</title>
						<link rel="stylesheet" href="/styles.css" />
					</head>
					<body class="min-h-screen bg-stone-950 p-8 text-stone-100">
						<h1 class="text-3xl font-bold">Cassette</h1>
					</body>
				</html>,
			),
		{ headers: { 'content-type': 'text/html; charset=utf-8' } },
	);

export default new Elysia({ adapter: CloudflareAdapter })
	.get('/', page)
	.group('/api', (api) => api.use(scrobble).use(nowPlayingRoute).use(listensRoute).use(topRoute).use(statsRoute))
	.compile();
