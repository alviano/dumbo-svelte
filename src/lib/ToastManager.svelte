<script lang="ts">
	// Original version: https://www.richardn.ca/posts/SveltKitToastMessages/#toastmanagersvelte
	// Author: RichardN
	//
	// Changes by Mario Alviano
	// - update sveltestrap
	// - handle four managers
	// - support icons in addition to colors

	import { Icon, Toast, ToastBody, ToastHeader } from '@sveltestrap/sveltestrap';
	import { toasts, type ToastPosition } from './ToastManager.js';

	let { position = 'is-bottom-right' }: { position?: ToastPosition } = $props();

	const BOOTSTRAP_COLORS = [
		'primary',
		'secondary',
		'success',
		'danger',
		'warning',
		'info',
		'light',
		'dark'
	];

	const POSITION_CLASSES: Record<ToastPosition, string> = {
		'is-bottom-right': 'bottom-0 end-0',
		'is-bottom-left': 'bottom-0 start-0',
		'is-top-left': 'top-0 start-0',
		'is-top-right': 'top-0 end-0'
	};

	const toastMessages = $derived($toasts.filter((toast) => toast.position === position));
</script>

<div class="toast-container position-fixed {POSITION_CLASSES[position]} p-3 w-50">
	{#each toastMessages as entry (entry.id)}
		<!-- an auto-hidden toast closes itself: drop it from the manager once its fade-out ends -->
		<Toast autohide={entry.autoHide} class="w-100" on:close={entry.dismiss}>
			{#if BOOTSTRAP_COLORS.includes(entry.color)}
				<ToastHeader
					icon={entry.color}
					toggle={entry.dismiss}
					style="font-size: {entry.props.header_font_size || '150%'};"
				>
					{entry.title}
				</ToastHeader>
			{:else}
				<ToastHeader
					toggle={entry.dismiss}
					style="font-size: {entry.props.header_font_size || '150%'};"
				>
					<Icon slot="icon" name={entry.color} class="me-2" />
					{entry.title}
				</ToastHeader>
			{/if}
			{#if entry.body}
				<ToastBody style="font-size: {entry.props.body_font_size || '110%'};">
					{#if entry.props.html_body}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- opt-in with html_body; the caller provides trusted HTML -->
						{@html entry.body}
					{:else}
						{entry.body}
					{/if}
				</ToastBody>
			{/if}
		</Toast>
	{/each}
</div>
