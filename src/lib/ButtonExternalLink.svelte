<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BUTTON_COLORS, type Color } from './colors.js';
	import Icon from './Icon.svelte';

	let {
		color,
		href = '#',
		class: className = '',
		children
	}: { color?: Color; href?: string; class?: string; children?: Snippet } = $props();
</script>

<a
	{href}
	target="_blank"
	rel="noreferrer"
	class="btn {color ? BUTTON_COLORS[color] : ''} {className}"
>
	<Icon name="link" />
	{@render children?.()}
</a>
