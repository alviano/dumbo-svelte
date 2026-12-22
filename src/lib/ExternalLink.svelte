<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	let {
		href = '#',
		class: className = 'link',
		children
	}: { href?: string; class?: string; children?: Snippet } = $props();
</script>

<a {href} target="_blank" rel="noreferrer" class={className}>
	{@render children?.()}<Icon name="external" class="ms-1" />
</a>
