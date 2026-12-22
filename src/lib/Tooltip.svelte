<script>
  import { Tooltip } from '@sveltestrap/sveltestrap';
  import newUniqueId from 'locally-unique-id-generator';

  const id = newUniqueId();

  /** @type {string | null} */
  export let value = null;
  /** @type {'left' | 'top' | 'bottom' | 'right'} */
  export let placement = 'right';
</script>

<span {id}>
  <slot />
</span>
<Tooltip target={id} {placement} class={$$props.class}>
  {#if value}
    {value}
  {:else}
    <slot name="value" />
  {/if}
</Tooltip>
