<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Button, type Color } from '@sveltestrap/sveltestrap';

  interface Props {
    /** bound variable; set to `value` on click (if `assign` is true) */
    assign_to?: unknown;
    value: unknown;
    assign?: boolean;
    block?: boolean;
    color?: Color;
    disabled?: boolean;
    size?: 'sm' | 'lg';
    click?: (event: MouseEvent) => void;
    class?: string;
    children?: Snippet;
  }

  let {
    assign_to = $bindable(),
    value,
    assign = true,
    block,
    color = 'secondary',
    disabled,
    size,
    click = () => {},
    class: className = '',
    children,
  }: Props = $props();

  function onclick(event: MouseEvent) {
    click(event);
    if (assign) {
      assign_to = value;
    }
  }
</script>

<Button
  active={assign_to === value}
  outline={assign_to !== value}
  on:click={onclick}
  {block}
  {color}
  {disabled}
  {size}
  class={className}
>
  {@render children?.()}
</Button>
