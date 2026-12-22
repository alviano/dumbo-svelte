<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Color } from '@sveltestrap/sveltestrap';

	export interface InternalLinkProps {
		href?: string;
		role?: 'link' | 'button';
		block?: boolean;
		color?: Color;
		disabled?: boolean;
		outline?: boolean;
		size?: 'sm' | 'lg';
		title?: string;
		target?: string;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { Button } from '@sveltestrap/sveltestrap';

	let {
		href = '#',
		role = 'link',
		block,
		color = 'secondary',
		disabled,
		outline,
		size,
		title,
		target,
		class: className = '',
		children
	}: InternalLinkProps = $props();

	// a plain link already opens a new tab on Ctrl/Cmd+click and lets SvelteKit's router handle
	// normal clicks; Alt+click (which would download the target) also opens a new tab
	function onclick(event: MouseEvent) {
		if (event.altKey) {
			event.preventDefault();
			window.open(href, '_blank', 'noreferrer');
		}
	}
</script>

{#if role === 'button'}
	<Button
		{href}
		{target}
		{block}
		{color}
		{disabled}
		{outline}
		{size}
		{title}
		{onclick}
		class={className}
	>
		{@render children?.()}
	</Button>
{:else}
	<a {href} {target} {color} aria-disabled={disabled} {title} {onclick} class={className}>
		{@render children?.()}
	</a>
{/if}
