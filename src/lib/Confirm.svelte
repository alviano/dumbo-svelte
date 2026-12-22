<script lang="ts">
	interface Props {
		message?: string;
		title?: string;
		onconfirm?: () => void;
		/** called when the dialog is closed without confirming (Cancel, Escape, or a click outside) */
		oncancel?: () => void;
		/** called once the dialog is closed (used by show_confirm to unmount the dialog) */
		onclosed?: () => void;
	}

	let {
		message = 'Press OK or Cancel',
		title = 'Confirm',
		onconfirm = () => {},
		oncancel = () => {},
		onclosed = () => {}
	}: Props = $props();

	let dialog: HTMLDialogElement;
	let cancel_button: HTMLButtonElement;

	$effect(() => {
		dialog.showModal();
		cancel_button.focus();
	});

	function onDialogClose() {
		if (dialog.returnValue === 'ok') {
			onconfirm();
		} else {
			oncancel();
		}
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
			<button bind:this={cancel_button} class="btn" value="cancel">Cancel</button>
			<button class="btn btn-primary" value="ok">OK</button>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop"><button tabindex="-1">close</button></form>
</dialog>
