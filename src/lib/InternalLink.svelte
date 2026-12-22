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
    children,
  }: InternalLinkProps = $props();

  let new_tab: HTMLAnchorElement | undefined = $state();
  let same_tab: HTMLAnchorElement | undefined = $state();

  // clicking one of the hidden anchors lets SvelteKit's router handle same-tab navigation
  function onclick(event: MouseEvent) {
    const link = event.ctrlKey || event.metaKey || event.altKey ? new_tab : same_tab;
    link?.click();
    event.preventDefault();
  }
</script>

{#if role === 'button'}
  <Button {href} {block} {color} {disabled} {outline} {size} {title} on:click={onclick} class={className}>
    {@render children?.()}
  </Button>
{:else}
  <a {href} {color} aria-disabled={disabled} {title} {onclick} class={className}>
    {@render children?.()}
  </a>
{/if}

<a bind:this={new_tab} class="d-none" target="_blank" rel="noreferrer" {href}>new-tab</a>
<a bind:this={same_tab} class="d-none" {target} {href}>same-tab</a>
