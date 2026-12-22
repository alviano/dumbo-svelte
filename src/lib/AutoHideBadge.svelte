<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Badge, type Color } from '@sveltestrap/sveltestrap';

    let { color = "secondary", children }: { color?: Color, children?: Snippet } = $props();

    let is_mouse_over = $state(false);
</script>

<div class="position-absolute end-0" style="z-index: 1" role="status" onmouseenter={() => is_mouse_over = true} onmouseleave={() => is_mouse_over = false}>
    <Badge {color} class={is_mouse_over ? 'opacity-0' : 'opacity-75'}>
        {@render children?.()}
    </Badge>
</div>
