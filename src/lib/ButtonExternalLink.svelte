<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Icon, type Color } from '@sveltestrap/sveltestrap';

	let {
		color = 'secondary',
		href = '#',
		class: className = '',
		children
	}: { color?: Color; href?: string; class?: string; children?: Snippet } = $props();
</script>

<Button {color} {href} target="_blank" rel="noreferrer" class={className}>
	<Icon name="link-45deg" class="me-1" />
	{@render children?.()}
</Button>
