import type { ComponentChildren } from 'preact';

const Screw = ({ class: position }: { class: string }) => (
	<span class={`absolute grid size-2.5 place-items-center rounded-full bg-stone-500 shadow-inner ${position}`}>
		<span class="h-px w-1.5 rotate-45 bg-stone-800" />
	</span>
);

const LooseScrew = ({ class: position }: { class: string }) => (
	<label
		for="secret"
		title="This screw looks loose"
		class={`absolute grid size-3 -translate-x-px translate-y-px cursor-pointer place-items-center rounded-full bg-stone-400 shadow-md shadow-black transition-[rotate,scale] duration-150 ease-out before:absolute before:-inset-3 hover:rotate-45 active:scale-96 group-has-[#secret:focus-visible]:outline-2 group-has-[#secret:focus-visible]:outline-amber-400 ${position}`}
	>
		<span class="h-px w-2 -rotate-12 bg-stone-900" />
	</label>
);

const Reel = ({ spinning }: { spinning: boolean }) => (
	<div class="shrink-0 rounded-full bg-ink p-1.5">
		<svg
			viewBox="0 0 40 40"
			class={`size-9 lg:size-14 md:size-12 ${spinning ? 'animate-[spin_4s_linear_infinite] motion-reduce:animate-none' : ''}`}
		>
			<circle cx="20" cy="20" r="18" class="fill-paper" />
			<circle cx="20" cy="20" r="9" class="fill-ink" />
			{[0, 60, 120, 180, 240, 300].map((angle) => (
				<rect x="18.5" y="10" width="3" height="5" class="fill-paper" transform={`rotate(${angle} 20 20)`} />
			))}
		</svg>
	</div>
);

type CassetteProps = { side: 'A' | 'B' | 'C'; subtitle: string; spinning?: boolean; children: ComponentChildren };

export const Cassette = ({ side, subtitle, spinning = false, children }: CassetteProps) => (
	<div
		class={`relative flex h-full flex-col rounded-3xl bg-linear-to-b ${side === 'C' ? 'from-red-950 to-stone-950' : 'from-stone-700 to-stone-800'} p-4 shadow-2xl ring-1 shadow-black/60 ring-white/10 ring-inset md:aspect-100/64 md:rounded-[28px] md:p-5`}
	>
		<Screw class="top-2 left-2 md:top-2.5 md:left-2.5" />
		{side === 'B' ? <Screw class="top-2 right-2 md:top-2.5 md:right-2.5" /> : <LooseScrew class="top-2 right-2 md:top-2.5 md:right-2.5" />}
		<Screw class="bottom-2 left-2 md:bottom-2.5 md:left-2.5" />
		<Screw class="right-2 bottom-2 md:right-2.5 md:bottom-2.5" />

		<div class={`relative flex flex-1 flex-col rounded-lg p-3 text-ink md:p-4 ${side === 'C' ? 'bg-stone-400' : 'bg-paper'}`}>
			{side === 'C' && (
				<span class="absolute top-10 left-1/2 -translate-x-1/2 bg-stone-400 -rotate-6 rounded border-2 border-red-800 px-2 font-mono text-xs font-bold whitespace-nowrap text-red-800 uppercase md:top-3 md:text-sm">
					Do not play
				</span>
			)}
			<div class="flex items-baseline justify-between gap-3 font-mono uppercase">
				{side === 'A' ? (
					<h1 class="text-xl font-bold tracking-[0.3em] md:text-2xl">Cassette</h1>
				) : (
					<h2 class="text-xl font-bold tracking-[0.3em] md:text-2xl">Cassette</h2>
				)}
				<p class="text-right text-xs">
					Side {side}
					<span class="hidden sm:inline"> · {subtitle}</span>
				</p>
			</div>
			<div class="my-3 space-y-0.5">
				<div class="h-1 bg-amber-400" />
				<div class="h-1 bg-orange-500" />
				<div class="h-1 bg-red-700" />
			</div>
			<div class="flex flex-1 items-center justify-between">
				<div class="hidden md:block">
					<Reel spinning={spinning} />
				</div>
				<div class="w-full md:w-[72%]">{children}</div>
				<div class="hidden md:block">
					<Reel spinning={spinning} />
				</div>
			</div>
		</div>

		<div class="mt-3 flex justify-center gap-16 md:hidden">
			<Reel spinning={spinning} />
			<Reel spinning={spinning} />
		</div>

		<div class="mx-auto mt-3 -mb-4 hidden h-10 w-3/5 items-center justify-between bg-stone-900/70 px-10 [clip-path:polygon(6%_0,94%_0,100%_100%,0_100%)] md:-mb-5 md:flex">
			<span class="size-3 rounded-full bg-black" />
			<span class="size-2 rounded-sm bg-black" />
			<span class="size-2 rounded-sm bg-black" />
			<span class="size-3 rounded-full bg-black" />
		</div>
	</div>
);

export const FlipTape = ({ front, back, secret }: { front: ComponentChildren; back: ComponentChildren; secret: ComponentChildren }) => {
	const side =
		'transition-[visibility] duration-500 backface-hidden [grid-area:1/1] group-has-[#secret:checked]:invisible! motion-reduce:transition-none';

	return (
		<div class="group mx-auto max-w-3xl">
			<input type="checkbox" id="flip" class="sr-only" aria-label="Show side B" />
			<input type="checkbox" id="secret" class="sr-only" aria-label="Show the secret side" />
			<div class="grid perspective-distant">
				<div class="grid transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] [grid-area:1/1] transform-3d group-has-[#flip:checked]:rotate-y-180 motion-reduce:transition-none">
					<div class={`${side} group-has-[#flip:checked]:invisible`}>{front}</div>
					<div class={`invisible rotate-y-180 group-has-[#flip:checked]:visible ${side}`}>{back}</div>
				</div>
				<div class="invisible z-10 transition-[clip-path,visibility] duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] [clip-path:inset(0_0_100%_100%)] [grid-area:1/1] group-has-[#secret:checked]:visible group-has-[#secret:checked]:[clip-path:inset(0)] motion-reduce:transition-none">
					{secret}
				</div>
			</div>
			<label
				for="flip"
				class="mx-auto mt-4 block w-fit cursor-pointer rounded border-b-4 border-black/60 bg-stone-700 px-4 py-2 font-mono text-xs text-stone-300 uppercase transition-[translate,scale,border-width,background-color] duration-100 ease-out select-none group-has-[#flip:focus-visible]:outline-2 group-has-[#flip:focus-visible]:outline-amber-400 group-has-[#secret:checked]:invisible hover:bg-stone-600 active:translate-y-0.5 active:scale-96 active:border-b-2"
			>
				Flip tape
			</label>
		</div>
	);
};
