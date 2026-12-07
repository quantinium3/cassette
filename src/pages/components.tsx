import type { ComponentChildren } from 'preact';

export const isWebUrl = (url?: string | null): url is string => !!url && /^https?:\/\//.test(url);

export const Section = ({ title, children }: { title: string; children: ComponentChildren }) => (
	<section>
		<h2 class="mb-4 border-b border-dashed border-stone-700 pb-2 font-mono text-xs tracking-widest text-stone-400 uppercase">{title}</h2>
		{children}
	</section>
);

export const Art = ({ src, name, class: className }: { src: string | null; name: string; class: string }) => (
	<div class={`relative grid shrink-0 place-items-center overflow-hidden bg-stone-800 ${className}`}>
		<span class="font-medium text-stone-500 uppercase">{Array.from(name)[0]}</span>
		{isWebUrl(src) && <img src={src} alt="" loading="lazy" class="absolute inset-0 size-full object-cover" />}
		<div class="absolute inset-0 rounded-[inherit] ring-1 ring-white/10 ring-inset" />
	</div>
);

type Ranked = { art: string | null; title: string; subtitle?: string; plays: number };

export const RankedList = ({ items, round }: { items: Ranked[]; round?: boolean }) => {
	if (items.length === 0) return <p class="text-sm text-stone-500">No plays in this period.</p>;

	return (
		<ol class="space-y-3">
			{items.map((item, i) => (
				<li class="flex items-center gap-3">
					<span class="w-4 shrink-0 text-right text-sm text-stone-500 tabular-nums">{i + 1}</span>
					<Art src={item.art} name={item.title} class={`size-11 ${round ? 'rounded-full' : 'rounded-md'}`} />
					<div class="min-w-0 flex-1">
						<p class="truncate text-sm font-medium" title={item.title}>
							{item.title}
						</p>
						{item.subtitle && <p class="truncate text-sm text-stone-400">{item.subtitle}</p>}
						<div class="mt-1 h-0.5 rounded-full bg-amber-500/70" style={{ width: `${(item.plays / items[0].plays) * 100}%` }} />
					</div>
					<span class="shrink-0 text-sm text-stone-400 tabular-nums" title={`${item.plays} plays`}>
						{item.plays.toLocaleString('en-US')}
					</span>
				</li>
			))}
		</ol>
	);
};
