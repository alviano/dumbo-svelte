<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** popover body: text, or a snippet for rich content */
		value?: string | Snippet;
		/** popover header: text, or a snippet for rich content */
		title?: string | Snippet;
		placement?: 'left' | 'top' | 'bottom' | 'right';
		/** hover (default) also opens on keyboard focus; focus opens on click or keyboard focus */
		trigger?: 'hover' | 'focus';
		/** keep the popover open */
		isOpen?: boolean;
		block?: boolean;
		/** classes for the popover box */
		class?: string;
		children?: Snippet;
	}

	let {
		value,
		title,
		placement = 'top',
		trigger = 'hover',
		isOpen = false,
		block = false,
		class: className = '',
		children
	}: Props = $props();

	// full class names, so that Tailwind finds them
	const PLACEMENTS = {
		left: 'dropdown-left dropdown-center',
		top: 'dropdown-top dropdown-center',
		bottom: 'dropdown-bottom dropdown-center',
		right: 'dropdown-right dropdown-center'
	};
</script>

{#snippet text(content: string | Snippet | undefined)}
	{#if typeof content === 'function'}
		{@render content()}
	{:else}
		{content}
	{/if}
{/snippet}

<div
	class={[
		'dropdown',
		PLACEMENTS[placement],
		trigger === 'hover' && 'dropdown-hover',
		isOpen && 'dropdown-open',
		block ? 'block' : 'inline-block'
	]}
>
	<!-- the trigger is focusable, so that keyboard users can open the popover too -->
	<div tabindex="0" role="button" class="cursor-default">
		{@render children?.()}
	</div>
	<div
		tabindex="-1"
		role="tooltip"
		class="dropdown-content card card-sm bg-base-100 border-base-300 z-10 w-64 border shadow-md {className}"
	>
		<div class="card-body">
			{#if title}
				<h3 class="card-title text-base">{@render text(title)}</h3>
			{/if}
			<div>{@render text(value)}</div>
		</div>
	</div>
</div>
