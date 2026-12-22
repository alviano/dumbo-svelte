<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Popover } from '@sveltestrap/sveltestrap';
	import newUniqueId from 'locally-unique-id-generator';

	interface Props {
		/** id of an element inside the content to attach to; by default the content is wrapped in a span */
		id?: string;
		/** popover body: text, or a snippet for rich content */
		value?: string | Snippet;
		/** popover header: text, or a snippet for rich content */
		title?: string | Snippet;
		placement?: 'left' | 'top' | 'bottom' | 'right' | 'auto';
		trigger?: 'click' | 'hover' | 'focus';
		isOpen?: boolean;
		block?: boolean;
		class?: string;
		children?: Snippet;
	}

	let {
		id,
		value,
		title,
		placement = 'top',
		trigger = 'hover',
		isOpen,
		block = false,
		class: className = '',
		children
	}: Props = $props();

	const random_id = newUniqueId();
	const target = $derived(id || random_id);
</script>

{#if id}
	{@render children?.()}
{:else}
	<span id={target} class={block ? 'd-block' : 'd-inline-block'}>
		{@render children?.()}
	</span>
{/if}
<Popover {target} {placement} {trigger} {isOpen} class={className}>
	<!-- sveltestrap's Popover only accepts a rich title through a legacy slot -->
	<span slot="title">
		{#if typeof title === 'function'}
			{@render title()}
		{:else}
			{title}
		{/if}
	</span>

	{#if typeof value === 'function'}
		{@render value()}
	{:else}
		{value}
	{/if}
</Popover>
