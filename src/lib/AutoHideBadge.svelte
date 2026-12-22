<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BADGE_COLORS, type Color } from './colors.js';

	let { color = 'neutral', children }: { color?: Color; children?: Snippet } = $props();
</script>

<!-- the badge fades out on mouse over, uncovering what is below it -->
<div class="group absolute right-0 z-[1]" role="status">
	<span class="badge {BADGE_COLORS[color]} opacity-75 transition-opacity group-hover:opacity-0">
		{@render children?.()}
	</span>
</div>
