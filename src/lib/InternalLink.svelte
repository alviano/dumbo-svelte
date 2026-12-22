<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Color, Size } from './colors.js';

	export interface InternalLinkProps {
		href?: string;
		role?: 'link' | 'button';
		/** the following ones only apply to buttons */
		block?: boolean;
		color?: Color;
		outline?: boolean;
		size?: Size;
		disabled?: boolean;
		title?: string;
		target?: string;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { BUTTON_COLORS, BUTTON_SIZES } from './colors.js';

	let {
		href = '#',
		role = 'link',
		block,
		color,
		disabled,
		outline,
		size,
		title,
		target,
		class: className = '',
		children
	}: InternalLinkProps = $props();

	const classes = $derived(
		role === 'button'
			? [
					'btn',
					color && BUTTON_COLORS[color],
					size && BUTTON_SIZES[size],
					block && 'btn-block',
					outline && 'btn-outline',
					disabled && 'btn-disabled',
					className
				]
					.filter(Boolean)
					.join(' ')
			: className
	);

	// a plain link already opens a new tab on Ctrl/Cmd+click and lets SvelteKit's router handle
	// normal clicks; Alt+click (which would download the target) also opens a new tab
	function onclick(event: MouseEvent) {
		if (disabled) {
			event.preventDefault();
		} else if (event.altKey) {
			event.preventDefault();
			window.open(href, '_blank', 'noreferrer');
		}
	}
</script>

<a
	{href}
	{target}
	{title}
	{onclick}
	role={role === 'button' ? 'button' : undefined}
	aria-disabled={disabled || undefined}
	tabindex={disabled ? -1 : undefined}
	class={classes || undefined}
>
	{@render children?.()}
</a>
