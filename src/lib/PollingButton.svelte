<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Button, Progress, type Color } from '@sveltestrap/sveltestrap';
  import Tooltip from '$lib/Tooltip.svelte';

  type Measure = 'seconds' | 'minutes' | 'hours';

  interface Props {
    /** number of ticks before the automatic click */
    interval: number;
    ticks?: number;
    measure?: Measure;
    color?: Color;
    click?: () => void;
    children?: Snippet;
  }

  let {
    interval,
    ticks = $bindable(0),
    measure = 'seconds',
    color = 'secondary',
    click = () => {},
    children,
  }: Props = $props();

  const tick_times: Record<Measure, number> = {
    seconds: 1000,
    minutes: 60 * 1000,
    hours: 60 * 60 * 1000,
  };

  function onclick() {
    click();
    ticks = 0;
  }

  // runs only in the browser, and restarts if `measure` changes
  $effect(() => {
    const interval_id = setInterval(() => {
      ticks += 1;
      if (ticks >= interval) {
        onclick();
      }
    }, tick_times[measure]);
    return () => clearInterval(interval_id);
  });
</script>

<Button block {color} on:click={onclick}>
  {@render children?.()}
  <Tooltip value="Auto click in {interval - ticks} {measure}...">
    <Progress striped {color} value={ticks} max={interval} />
  </Tooltip>
</Button>
