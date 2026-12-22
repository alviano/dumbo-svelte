<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Icon } from '@sveltestrap/sveltestrap';

    let { href = '#', children }: { href?: string, children?: Snippet } = $props();
</script>

<a {href} target="_blank" rel="noreferrer">{@render children?.()}<Icon name="box-arrow-up-right" class="ms-1" /></a>
