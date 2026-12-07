import { Elysia } from 'elysia';
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker';
import { render } from 'preact-render-to-string';
import { nowPlayingRoute } from './now-playing';
import { scrobble } from './scrobble';

const page = () =>
	new Response(
		'<!doctype html>' +
			render(
				<html lang="en">
					<head>
						<meta charSet="utf-8" />
						<title>Cassette</title>
					</head>
					<body>
						<h1>Hello World</h1>
					</body>
				</html>,
			),
		{ headers: { 'content-type': 'text/html; charset=utf-8' } },
	);

export default new Elysia({ adapter: CloudflareAdapter })
	.get('/', page)
	.group('/api', (api) => api.use(scrobble).use(nowPlayingRoute))
	.compile();
