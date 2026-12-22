<script lang="ts">
  import { Breadcrumb, BreadcrumbItem } from '@sveltestrap/sveltestrap';
  import InternalLink from '$lib/InternalLink.svelte';

  /** pairs of [label, href]; a falsy href renders a plain label */
  let { path = [['home', '/']], class: className = '' }: { path?: [string, string | null | undefined][], class?: string } = $props();
</script>

{#if path}
  <Breadcrumb class={className}>
    {#each path as [key, value]}
      <BreadcrumbItem>
        {#if value}
          <InternalLink href={value}>{key}</InternalLink>
        {:else}
          {key}
        {/if}
      </BreadcrumbItem>
    {/each}
  </Breadcrumb>
{/if}
