import { isWebUrl } from './components';

export type SpiralTrack = {
	track: string;
	artist: string;
	art: string | null;
	url: string | null;
	status?: string;
	playing?: boolean;
};

const squares = [
	'col-[1/14] row-[1/14]',
	'col-[1/9] row-[14/22] sm:col-[14/22] sm:row-[1/9]',
	'col-[9/14] row-[17/22] sm:col-[17/22] sm:row-[9/14]',
	'col-[11/14] row-[14/17] sm:col-[14/17] sm:row-[11/14]',
	'col-[9/11] row-[14/16] sm:col-[14/16] sm:row-[9/11]',
	'col-[9/10] row-[16/17] sm:col-[16/17] sm:row-[9/10]',
	'col-[10/11] row-[16/17] sm:col-[16/17] sm:row-[10/11]',
];

const captions = [
	{ box: 'p-3 sm:p-4', title: 'text-lg font-semibold sm:text-2xl', detail: 'text-sm' },
	{ box: 'p-2 sm:p-3', title: 'text-sm font-medium sm:text-base', detail: 'text-xs sm:text-sm' },
	{ box: 'p-2 sm:p-3', title: 'text-xs font-medium sm:text-sm', detail: 'text-xs' },
];

const Tile = ({ item, index }: { item?: SpiralTrack; index: number }) => {
	const frame = `relative min-h-0 min-w-0 overflow-hidden ${squares[index]}`;
	if (!item) return <div class={frame} />;

	const caption = captions[index];
	const Tag = isWebUrl(item.url) ? 'a' : 'div';
	const art = index < 2 ? item.art?.replace('/i/u/300x300/', '/i/u/770x0/') : item.art;
	const label = `${item.track} by ${item.artist}`;

	return (
		<Tag
			href={Tag === 'a' ? item.url! : undefined}
			title={label}
			aria-label={label}
			class={`group/tile focus-visible:outline-none ${frame}`}
		>
			{index !== 2 && (
				<span class={`absolute inset-0 grid place-items-center text-amber-200/50 uppercase ${index < 2 ? 'text-4xl' : 'text-xs'}`}>
					{Array.from(item.track)[0]}
				</span>
			)}
			{isWebUrl(art) && (
				<img
					src={art}
					alt=""
					class="absolute inset-0 size-full object-cover transition-opacity duration-150 ease-out group-hover/tile:opacity-80"
				/>
			)}
			{caption && (
				<div class={`absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent pt-10! ${caption.box}`}>
					<p class={`truncate ${caption.title}`}>{item.track}</p>
					<p class={`truncate text-stone-300 ${caption.detail}`}>{item.artist}</p>
					{item.status && (
						<p class={`mt-0.5 flex items-center gap-2 truncate text-amber-300 ${caption.detail}`}>
							{item.playing && (
								<span class="flex h-3 shrink-0 items-end gap-0.5" aria-hidden="true">
									{[0, -0.6, -0.3].map((delay) => (
										<span
											class="animate-equalize h-full w-0.5 origin-bottom bg-current motion-reduce:animate-none"
											style={{ animationDelay: `${delay}s` }}
										/>
									))}
								</span>
							)}
							{item.status}
						</p>
					)}
				</div>
			)}
			<span class="absolute inset-0 hidden ring-3 ring-amber-300 ring-inset group-focus-visible/tile:block" />
		</Tag>
	);
};

export const Spiral = ({ tracks }: { tracks: SpiralTrack[] }) => (
	<div class="grid aspect-13/21 grid-cols-13 grid-rows-21 gap-px overflow-hidden rounded-sm bg-ink text-white sm:aspect-21/13 sm:grid-cols-21 sm:grid-rows-13">
		{squares.map((_, i) => (
			<Tile item={tracks[i]} index={i} />
		))}
	</div>
);
