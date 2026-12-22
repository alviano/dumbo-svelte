<script lang="ts">
	// renders the body of a snackbar created with `html_body: true`
	let { html }: { html: string } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- opt-in with html_body; the caller provides trusted HTML -->
{@html html}
