<script lang="ts">
	import { ICONS } from './icons.js';

	let { name, class: className = '' }: { name: keyof typeof ICONS; class?: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- static SVG from icons.ts -->
<span class="inline-flex align-[-0.125em] {className}">{@html ICONS[name]}</span>
