<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BUTTON_COLORS, BUTTON_SIZES, type Color, type Size } from './colors.js';

	interface Props {
		/** bound variable; set to `value` on click (if `assign` is true) */
		assign_to?: unknown;
		value: unknown;
		assign?: boolean;
		block?: boolean;
		color?: Color;
		disabled?: boolean;
		size?: Size;
		click?: (event: MouseEvent) => void;
		class?: string;
		children?: Snippet;
	}

	let {
		assign_to = $bindable(),
		value,
		assign = true,
		block,
		color,
		disabled,
		size,
		click = () => {},
		class: className = '',
		children
	}: Props = $props();

	const active = $derived(assign_to === value);

	function onclick(event: MouseEvent) {
		click(event);
		if (assign) {
			assign_to = value;
		}
	}
</script>

<button
	type="button"
	class={[
		'btn',
		color && BUTTON_COLORS[color],
		size && BUTTON_SIZES[size],
		block && 'btn-block',
		active ? 'btn-active' : 'btn-outline',
		className
	]}
	aria-pressed={active}
	{disabled}
	{onclick}
>
	{@render children?.()}
</button>
