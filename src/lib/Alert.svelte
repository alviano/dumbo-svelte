<script lang="ts">
	interface Props {
		message?: string;
		title?: string;
		/** called when the user closes the dialog */
		onclose?: () => void;
		/** called once the dialog is closed (used by show_alert to unmount the dialog) */
		onclosed?: () => void;
	}

	let {
		message = 'Press OK',
		title = 'Alert',
		onclose = () => {},
		onclosed = () => {}
	}: Props = $props();

	let dialog: HTMLDialogElement;
	let close_button: HTMLButtonElement;

	$effect(() => {
		dialog.showModal();
		close_button.focus();
	});

	// Escape, the backdrop and the buttons all close the dialog
	function onDialogClose() {
		onclose();
		onclosed();
	}
</script>

<dialog bind:this={dialog} class="modal" onclose={onDialogClose}>
	<div class="modal-box">
		<form method="dialog">
			<button class="btn btn-sm btn-circle btn-ghost absolute top-2 right-2" aria-label="Close">
				✕
			</button>
		</form>
		<h3 class="text-lg font-bold">{title}</h3>
		<p class="py-4">{message}</p>
		<form method="dialog" class="modal-action">
			<button bind:this={close_button} class="btn btn-primary">Close</button>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop"><button tabindex="-1">close</button></form>
</dialog>
