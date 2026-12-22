<script lang="ts">
  import InternalLink, { type InternalLinkProps } from '$lib/InternalLink.svelte';

  let props: Omit<InternalLinkProps, 'role'> = $props();
</script>

<InternalLink role="button" {...props} />
