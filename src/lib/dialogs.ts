import { mount, unmount, type ComponentProps } from 'svelte';
import Alert from './Alert.svelte';
import Confirm from './Confirm.svelte';
import ToastManager from './ToastManager.svelte';
import { toast, type ToastPosition, type ToastProps } from './ToastManager.js';

export interface SnackbarProps extends ToastProps {
	position?: ToastPosition;
	/** a bootstrap color (info, success, ...) or the name of a bootstrap icon */
	color?: string;
	body?: string;
	autohide?: boolean;
}

const toast_managers = new Set<ToastPosition>();

/** show a toast notification */
export function snackbar(message: string, props: SnackbarProps = {}) {
	const position = props.position || 'is-top-right';
	const color = props.color || 'info';

	if (!toast_managers.has(position)) {
		toast_managers.add(position);
		mount(ToastManager, { target: document.body, props: { position } });
	}

	toast(position, color, message, props.body, props.autohide ?? true, { ...props });
}

/** open a confirmation dialog, removed from the page once closed */
export function show_confirm(props: Omit<ComponentProps<typeof Confirm>, 'onclosed'>) {
	const component = mount(Confirm, {
		target: document.body,
		props: { ...props, onclosed: () => unmount(component) }
	});
}

/** open an alert dialog, removed from the page once closed */
export function show_alert(props: Omit<ComponentProps<typeof Alert>, 'onclosed'>) {
	const component = mount(Alert, {
		target: document.body,
		props: { ...props, onclosed: () => unmount(component) }
	});
}

export function remove_all_cookies() {
	show_confirm({
		message: 'Do you want to remove all our cookies from this browser and reload the page?',
		onconfirm: () => {
			document.cookie = '';
			localStorage.clear();
			sessionStorage.clear();
			location.reload();
		}
	});
}
