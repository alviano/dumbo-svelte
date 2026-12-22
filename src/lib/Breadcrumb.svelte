<script lang="ts">
	import InternalLink from './InternalLink.svelte';

	/** pairs of [label, href]; a falsy href renders a plain label */
	let {
		path = [['home', '/']],
		class: className = ''
	}: { path?: [string, string | null | undefined][]; class?: string } = $props();
</script>

{#if path}
	<nav class="breadcrumbs text-sm {className}" aria-label="breadcrumb">
		<ul>
			{#each path as [key, value], index (index)}
				<li>
					{#if value}
						<InternalLink href={value}>{key}</InternalLink>
					{:else}
						<span aria-current={index === path.length - 1 ? 'page' : undefined}>{key}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>
{/if}
