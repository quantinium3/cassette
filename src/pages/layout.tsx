import type { ComponentChildren, VNode } from 'preact';
import { render } from 'preact-render-to-string';
import type { Theme } from '../types';

export const Layout = ({ title, theme, children }: { title: string; theme: Theme; children: ComponentChildren }) => (
	<html lang="en" class="scheme-dark" data-theme={theme}>
		<head>
			<meta charSet="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<title>{title}</title>
			<link rel="stylesheet" href="/styles.css" />
		</head>
		<body class="min-h-screen bg-page text-stone-100 antialiased">
			<main class="mx-auto max-w-4xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
		</body>
	</html>
);

export const page = (node: VNode, headers: Record<string, string> = {}) =>
	new Response('<!doctype html>' + render(node), { headers: { 'content-type': 'text/html; charset=utf-8', ...headers } });
