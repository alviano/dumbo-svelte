import { mount, unmount, type ComponentProps } from 'svelte';
import { toast, Toaster, type ExternalToast } from 'svelte-sonner';
import Alert from './Alert.svelte';
import Confirm from './Confirm.svelte';
import HtmlDescription from './HtmlDescription.svelte';

export type SnackbarPosition =
	'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';

export interface SnackbarProps {
	/** where the toast appears; `top-right` by default */
	position?: SnackbarPosition;
	/** `info` (default), `success`, `warning`, `error`, or `default` for a toast without a color */
	color?: 'info' | 'success' | 'warning' | 'error' | 'default';
	/** an icon component (for example, from lucide-svelte) to show instead of the default one */
	icon?: ExternalToast['icon'];
	/** text shown below the message */
	body?: string;
	/** show `body` as HTML; only for trusted HTML, never for text that users can write */
	html_body?: boolean;
	/** hide the toast after a few seconds; `true` by default */
	autohide?: boolean;
	/** how long the toast is shown, in milliseconds, if `autohide` is true */
	duration?: number;
}

let toaster_mounted = false;

// svelte-sonner shows toasts in its <Toaster>: mount one, unless the app renders its own
function ensure_toaster() {
	if (toaster_mounted) {
		return;
	}
	toaster_mounted = true;
	if (!document.querySelector('section[aria-live][aria-label^="Notifications"]')) {
		mount(Toaster, {
			target: document.body,
			props: { richColors: true, closeButton: true, theme: 'system' }
		});
	}
}

/** show a toast notification (with svelte-sonner) */
export function snackbar(message: string, props: SnackbarProps = {}) {
	ensure_toaster();
	const options: ExternalToast = {
		position: props.position ?? 'top-right',
		duration: props.autohide === false ? Number.POSITIVE_INFINITY : props.duration
	};
	if (props.icon) {
		options.icon = props.icon;
	}
	if (props.body) {
		if (props.html_body) {
			options.description = HtmlDescription;
			options.componentProps = { html: props.body };
		} else {
			options.description = props.body;
		}
	}
	const color = props.color ?? 'info';
	return color === 'default' ? toast(message, options) : toast[color](message, options);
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
