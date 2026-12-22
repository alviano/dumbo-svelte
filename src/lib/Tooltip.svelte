<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Tooltip } from '@sveltestrap/sveltestrap';
	import newUniqueId from 'locally-unique-id-generator';

	interface Props {
		/** tooltip text, or a snippet for rich content */
		value?: string | Snippet;
		placement?: 'left' | 'top' | 'bottom' | 'right';
		class?: string;
		children?: Snippet;
	}

	let { value, placement = 'right', class: className = '', children }: Props = $props();

	const id = newUniqueId();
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
