<script>
  import { Popover } from '@sveltestrap/sveltestrap';
  import newUniqueId from 'locally-unique-id-generator';

  export let id = null;

  const random_id = newUniqueId();
  $: _id = id || random_id;

  /** @type {string | null} */
  export let value = null;
  /** @type {'left' | 'top' | 'bottom' | 'right' | 'auto'} */
  export let placement = 'top';
  /** @type {'click' | 'hover' | 'focus'} */
  export let trigger = 'hover';
  export let title = '';
  /** @type {boolean | undefined} */
  export let isOpen = undefined;
  /** @type {boolean | null} */
  export let block = null;
</script>

{#if id}
  <slot class={block ? 'd-block' : 'd-inline-block'} />
{:else}
  <span id={_id} class={block ? 'd-block' : 'd-inline-block'}>
    <slot />
  </span>
{/if}
<Popover target={_id} {placement} {trigger} {isOpen} class={$$props.class}>
  <span slot="title">
    {#if title}
      {title}
    {:else}
      <slot name="title" />
    {/if}
  </span>

  {#if value}
    {value}
  {:else}
    <slot name="value" />
  {/if}
</Popover>
