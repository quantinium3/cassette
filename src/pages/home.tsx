import type { Db } from '../db';
import { getListens } from '../db/queries/listens';
import { getNowPlaying } from '../db/queries/now-playing';
import { getActivity, getStats } from '../db/queries/stats';
import { getForgottenTracks, getNightTracks, getTopAlbums, getTopArtists, getTopTracks } from '../db/queries/top';
import { type Period, themes, type Theme } from '../types';
import { Cassette, FlipTape } from './cassette';
import { RankedList, Section } from './components';
import { Layout } from './layout';
import { Spiral, type SpiralTrack } from './spiral';

const periods: Period[] = ['day', 'week', 'month', 'year', 'all'];

export async function getHomeData(db: Db, requested?: string) {
	const period = periods.find((p) => p === requested) ?? 'week';

	const allTime = await getStats(db);

	return {
		period,
		nowPlaying: await getNowPlaying(db),
		stats:
			period === 'all'
				? allTime
				: { ...(await getStats(db, { period })), currentStreak: allTime.currentStreak, longestStreak: allTime.longestStreak },
		activity: await getActivity(db, { days: 364 }),
		artists: await getTopArtists(db, { period, limit: 5 }),
		albums: await getTopAlbums(db, { period, limit: 5 }),
		tracks: await getTopTracks(db, { period, limit: 5 }),
		listens: (await getListens(db, { limit: 8 })).items,
		forgotten: await getForgottenTracks(db),
		night: await getNightTracks(db),
	};
}

const number = (value: number) => value.toLocaleString('en-US');

const Heatmap = ({ activity }: { activity: { date: string; plays: number }[] }) => {
	const colors = ['bg-stone-900', 'bg-amber-950', 'bg-amber-800', 'bg-amber-600', 'bg-amber-400'];
	const max = Math.max(1, ...activity.map((day) => day.plays));
	const blanks = new Date(activity[0].date).getUTCDay();
	const weeks = Math.ceil((blanks + activity.length) / 7);
	const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
	const columns = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };

	return (
		<div>
			<div class="flex flex-row-reverse overflow-x-auto">
				<div class="w-full min-w-2xl shrink-0">
					<div class="mb-1 grid h-4 gap-[3px] text-xs text-stone-500" style={columns}>
						{activity
							.filter(({ date }) => date.endsWith('-01'))
							.map(({ date }) => {
								const column = Math.floor((blanks + activity.findIndex((day) => day.date === date)) / 7) + 1;
								return (
									<span class="whitespace-nowrap" style={{ gridColumn: String(column), gridRow: '1' }}>
										{month.format(new Date(date))}
									</span>
								);
							})}
					</div>
					<div class="grid grid-flow-col grid-rows-7 gap-[3px]" style={columns}>
						{Array.from({ length: blanks }, () => (
							<div class="aspect-square" />
						))}
						{activity.map(({ date, plays }) => (
							<div
								class={`aspect-square rounded-[3px] ${colors[Math.ceil(Math.sqrt(plays / max) * 4)]}`}
								title={`${date}: ${number(plays)} ${plays === 1 ? 'play' : 'plays'}`}
							/>
						))}
					</div>
				</div>
			</div>
			<div class="mt-3 flex items-center justify-end gap-1 text-xs text-stone-500">
				<span class="mr-1">Less</span>
				{colors.map((color) => (
					<span class={`size-2.5 rounded-[3px] ${color}`} />
				))}
				<span class="ml-1">More</span>
			</div>
		</div>
	);
};

export const Home = ({
	period,
	nowPlaying,
	stats,
	activity,
	artists,
	albums,
	tracks,
	listens,
	forgotten,
	night,
	theme,
}: Awaited<ReturnType<typeof getHomeData>> & { theme: Theme }) => {
	const recent: SpiralTrack[] = listens.map((l) => ({
		track: l.track,
		artist: l.artist,
		art: l.trackArt,
		url: l.originUrl ?? l.trackUrl,
	}));

	if (nowPlaying) {
		if (recent[0]?.track === nowPlaying.track && recent[0]?.artist === nowPlaying.artist) recent.shift();
		recent.unshift({
			track: nowPlaying.track,
			artist: nowPlaying.artist,
			art: nowPlaying.trackArt,
			url: nowPlaying.originUrl,
			status: nowPlaying.isPlaying ? 'Now playing' : 'Paused',
			playing: nowPlaying.isPlaying,
		});
	}
	const labels = { day: 'Day', week: 'Week', month: 'Month', year: 'Year', all: 'All time' };

	return (
		<Layout title="Cassette" theme={theme}>
			<header>
				<nav aria-label="Theme" class="mx-auto mb-3 flex max-w-3xl justify-end">
					{themes.map((t) => (
						<a
							href={`/?theme=${t.id}&period=${period}`}
							aria-label={`${t.label} theme`}
							aria-current={t.id === theme ? 'true' : undefined}
							title={t.label}
							class="group/swatch grid size-8 place-items-center rounded-full transition-[scale] duration-100 ease-out focus-visible:outline-2 focus-visible:outline-amber-400 active:scale-96"
						>
							<span
								class="size-4 rounded-full ring-white/80 ring-offset-2 ring-offset-page group-aria-[current=true]/swatch:ring-2"
								style={{ backgroundColor: t.swatch }}
							/>
						</a>
					))}
				</nav>
				<FlipTape
					front={
						<Cassette side="A" subtitle="recently played" spinning={nowPlaying?.isPlaying ?? false}>
							{recent.length > 0 ? <Spiral tracks={recent} /> : <p class="py-8 text-center text-sm">Nothing scrobbled yet.</p>}
						</Cassette>
					}
					back={
						<Cassette side="B" subtitle="forgotten favourites">
							{forgotten.length > 0 ? (
								<Spiral tracks={forgotten.map((t) => ({ ...t, status: `${number(t.plays)} plays` }))} />
							) : (
								<p class="py-8 text-center text-sm">Nothing forgotten yet.</p>
							)}
						</Cassette>
					}
					secret={
						<Cassette side="C" subtitle="3 am tape">
							{night.length > 0 ? (
								<Spiral tracks={night.map((t) => ({ ...t, status: `${number(t.plays)} plays` }))} />
							) : (
								<p class="py-8 text-center text-sm">No late nights yet.</p>
							)}
						</Cassette>
					}
				/>
			</header>

			<div id="stats" class="scroll-mt-6 space-y-8">
				<nav aria-label="Stats period" class="flex w-fit max-w-full gap-1 rounded-[10px] bg-black/40 p-1.5 font-mono text-xs uppercase">
					{periods.map((p) => (
						<a
							href={`/?period=${p}#stats`}
							aria-current={p === period ? 'page' : undefined}
							class="rounded border-b-4 border-black/60 bg-stone-700 px-2.5 py-2 whitespace-nowrap text-stone-300 transition-[translate,scale,border-width,background-color] duration-100 ease-out hover:bg-stone-600 focus-visible:outline-2 focus-visible:outline-amber-400 active:translate-y-0.5 active:scale-96 active:border-b-2 aria-[current=page]:translate-y-0.5 aria-[current=page]:border-b-2 aria-[current=page]:bg-paper aria-[current=page]:text-ink sm:px-4"
						>
							{labels[p]}
						</a>
					))}
				</nav>

				<div>
					<p class="font-mono text-5xl font-bold tracking-tighter text-paper tabular-nums sm:text-6xl">{number(stats.plays)}</p>
					<p class="text-stone-400">
						plays{' '}
						{
							{
								day: 'in the last 24 hours',
								week: 'in the last 7 days',
								month: 'in the last 30 days',
								year: 'in the last year',
								all: 'all time',
							}[period]
						}
					</p>
				</div>
				<dl class="grid grid-cols-3 gap-x-4 gap-y-5 border-t border-stone-800 pt-5 sm:grid-cols-6">
					{(
						[
							['Artists', stats.artists],
							['Albums', stats.albums],
							['Tracks', stats.tracks],
							['Days active', stats.daysActive],
							['Current streak', stats.currentStreak],
							['Longest streak', stats.longestStreak],
						] as const
					).map(([label, value]) => (
						<div class="flex flex-col-reverse justify-end">
							<dt class="text-sm text-stone-500">{label}</dt>
							<dd class="font-mono text-xl text-paper tabular-nums">{number(value)}</dd>
						</div>
					))}
				</dl>
			</div>

			<Section title="Activity">
				<Heatmap activity={activity} />
			</Section>

			<div>
				<div class="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
					<Section title="Top artists">
						<RankedList round items={artists.map((a) => ({ art: a.art, title: a.artist, plays: a.plays }))} />
					</Section>
					<Section title="Top albums">
						<RankedList items={albums.map((a) => ({ art: a.art, title: a.album, subtitle: a.artist, plays: a.plays }))} />
					</Section>
					<Section title="Top tracks">
						<RankedList items={tracks.map((t) => ({ art: t.art, title: t.track, subtitle: t.artist, plays: t.plays }))} />
					</Section>
				</div>
			</div>
		</Layout>
	);
};
