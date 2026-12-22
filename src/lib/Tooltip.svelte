<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Tooltip } from '@sveltestrap/sveltestrap';

	interface Props {
		/** tooltip text, or a snippet for rich content */
		value?: string | Snippet;
		placement?: 'left' | 'top' | 'bottom' | 'right';
		class?: string;
		children?: Snippet;
	}

	let { value, placement = 'right', class: className = '', children }: Props = $props();

	const id = $props.id();
</script>

<span {id}>
	{@render children?.()}
</span>
<Tooltip target={id} {placement} class={className}>
	{#if typeof value === 'function'}
		{@render value()}
	{:else}
		{value}
	{/if}
</Tooltip>
