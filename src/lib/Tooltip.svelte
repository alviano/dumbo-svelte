<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** tooltip text, or a snippet for rich content */
		value?: string | Snippet;
		placement?: 'left' | 'top' | 'bottom' | 'right';
		/** classes for the wrapper around the content */
		class?: string;
		children?: Snippet;
	}

	let { value, placement = 'right', class: className = '', children }: Props = $props();

	// full class names, so that Tailwind finds them
	const PLACEMENTS = {
		left: 'tooltip-left',
		top: 'tooltip-top',
		bottom: 'tooltip-bottom',
		right: 'tooltip-right'
	};
</script>

<!-- CSS only: shown on hover, and while something inside has the keyboard focus -->
<span class="tooltip {PLACEMENTS[placement]} {className}">
	<span class="tooltip-content" role="tooltip">
		{#if typeof value === 'function'}
			{@render value()}
		{:else}
			{value}
		{/if}
	</span>
	{@render children?.()}
</span>
