<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BUTTON_COLORS, PROGRESS_COLORS, type Color } from './colors.js';
	import Tooltip from './Tooltip.svelte';

	type Measure = 'seconds' | 'minutes' | 'hours';

	interface Props {
		/** number of ticks before the automatic click */
		interval: number;
		ticks?: number;
		measure?: Measure;
		color?: Color;
		click?: () => void;
		children?: Snippet;
	}

	let {
		interval,
		ticks = $bindable(0),
		measure = 'seconds',
		color,
		click = () => {},
		children
	}: Props = $props();

	const tick_times: Record<Measure, number> = {
		seconds: 1000,
		minutes: 60 * 1000,
		hours: 60 * 60 * 1000
	};

	function onclick() {
		click();
		ticks = 0;
	}

	// runs only in the browser, and restarts if `measure` changes
	$effect(() => {
		const interval_id = setInterval(() => {
			ticks += 1;
			if (ticks >= interval) {
				onclick();
			}
		}, tick_times[measure]);
		return () => clearInterval(interval_id);
	});
</script>

<button
	type="button"
	class="btn btn-block h-auto flex-col gap-1 py-2 {color ? BUTTON_COLORS[color] : ''}"
	{onclick}
>
	{@render children?.()}
	<Tooltip value="Auto click in {interval - ticks} {measure}..." placement="bottom" class="w-full">
		<progress
			class="progress w-full {color ? PROGRESS_COLORS[color] : ''}"
			value={ticks}
			max={interval}
		></progress>
	</Tooltip>
</button>
