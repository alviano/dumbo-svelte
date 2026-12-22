import Alert from './Alert.svelte';
import Confirm from './Confirm.svelte';
import DOMPurify from 'isomorphic-dompurify';
import { sha256 } from 'js-sha256';
import MarkdownIt from 'markdown-it';
import { deflate, inflate } from 'pako';
import { Base64 } from 'js-base64';
// the 36 most common languages; apps can register more on the shared 'highlight.js/lib/core' instance
import highlight from 'highlight.js/lib/common';
import { asp } from './highlight_asp.js';
import { mount, unmount, type ComponentProps } from 'svelte';
import { toast, type ToastPosition, type ToastProps } from './ToastManager.js';
import ToastManager from './ToastManager.svelte';

highlight.registerLanguage('asp', asp);

const markdownIt = new MarkdownIt({
	highlight: function (str, lang) {
		if (lang && highlight.getLanguage(lang)) {
			try {
				return `<pre class="language-${lang}"><code class="language-${lang}">${highlight.highlight(str, { language: lang }).value}</code></pre>`;
			} catch {
				/* empty */
			}
		}

		return ''; // use external default escaping
	},
	linkify: true
});

export class DOMPurifyConfig {
	DOMAIN = 'example.com';
	PURIFY_LOG_ERRORS = false;
	PURIFY_EXTERNAL_LINK_PREFIXES: string[] = [];
	PURIFY_ALLOWED_TAGS: string[] = [];
	PURIFY_ALLOWED_ATTR: string[] = [];

	constructor(consts: Partial<DOMPurifyConfig> = {}) {
		// copy only the known settings
		for (const key of Object.keys(this) as (keyof DOMPurifyConfig)[]) {
			if (key in consts) {
				(this as Record<string, unknown>)[key] = consts[key];
			}
		}
	}
}

export interface ToMapOptions<T, V> {
	/** value stored for the first object with a given key (default: the object itself) */
	initial?: (obj: T) => V;
	/** value stored when another object with the same key is found (default: the last object) */
	reduce?: (previous: V, obj: T) => V;
}

export interface SnackbarProps extends ToastProps {
	position?: ToastPosition;
	/** a bootstrap color (info, success, ...) or the name of a bootstrap icon */
	color?: string;
	body?: string;
	autohide?: boolean;
}

export class Utils {
	static to_map<T, K extends keyof T, V = T>(
		list: T[],
		key: K,
		options: ToMapOptions<T, V> = {}
	): Map<T[K], V> {
		const initial = options.initial || ((obj: T) => obj as unknown as V);
		const reduce = options.reduce || ((_previous: V, obj: T) => obj as unknown as V);
		return list.reduce((map, obj) => {
			if (!map.has(obj[key])) {
				map.set(obj[key], initial(obj));
			} else {
				map.set(obj[key], reduce(map.get(obj[key]) as V, obj));
			}
			return map;
		}, new Map<T[K], V>());
	}

	static to_index_map<T, K extends keyof T>(list: T[], key: K, start_index = 0): Map<T[K], number> {
		return Utils.to_map(list, key, {
			initial: () => start_index++,
			reduce: (first) => (start_index++, first) // duplicate keys keep their first index
		});
	}

	/** for each element of `list` with a matching `key` in `patched_data`, call `callback` on every other field of the patch */
	static patch<T, K extends keyof T>(
		list: T[],
		patched_data: T[],
		key: K,
		callback: (index: number, record: T, field: string) => void
	) {
		const patches = Utils.to_map(patched_data, key);
		list.forEach((element, index) => {
			const record = patches.get(element[key]);
			if (record !== undefined) {
				Object.keys(record as object).forEach((field) => {
					if (field !== key) {
						callback(index, record, field);
					}
				});
			}
		});
	}

	static sha256_digest(message: string) {
		const hash = sha256.create();
		hash.update(message);
		return hash.hex();
	}

	static remove_all_cookies() {
		this.confirm({
			message: 'Do you want to remove all our cookies from this browser and reload the page?',
			onconfirm: () => {
				document.cookie = '';
				localStorage.clear();
				sessionStorage.clear();
				location.reload();
			}
		});
	}

	private static __toast_managers = new Set<ToastPosition>();
	static snackbar(message: string, props: SnackbarProps = {}) {
		const position = props.position || 'is-top-right';
		const color = props.color || 'info';
		const body = props.body;

		if (!this.__toast_managers.has(position)) {
			this.__toast_managers.add(position);
			mount(ToastManager, {
				target: document.body,
				props: {
					position: position
				}
			});
		}

		toast(position, color, message, body, props.autohide ?? true, { ...props });
	}

	static confirm(props: Omit<ComponentProps<typeof Confirm>, 'onclosed'>) {
		const component = mount(Confirm, {
			target: document.body,
			props: { ...props, onclosed: () => unmount(component) }
		});
	}

	static alert(props: Omit<ComponentProps<typeof Alert>, 'onclosed'>) {
		const component = mount(Alert, {
			target: document.body,
			props: { ...props, onclosed: () => unmount(component) }
		});
	}

	static render_markdown(content: string, config: DOMPurifyConfig) {
		return this.dom_purify(markdownIt.render(content), config);
	}

	static render_inline_markdown(content: string, config: DOMPurifyConfig) {
		return this.dom_purify(markdownIt.renderInline(content), config);
	}

	static dom_purify(content: string, config: DOMPurifyConfig = new DOMPurifyConfig({})) {
		const accepted_prefixes = config.PURIFY_EXTERNAL_LINK_PREFIXES;
		const protocol_regex = new RegExp('^(?:[a-z]+:)?//', 'i');
		DOMPurify.addHook('afterSanitizeAttributes', (node) => {
			if ('href' in node) {
				const link = node as HTMLAnchorElement;
				const href = link.href;
				if (accepted_prefixes.some((prefix) => href.startsWith(prefix))) {
					link.target = '_blank';
				} else if (protocol_regex.test(href) && !Utils.is_own_domain(href, config.DOMAIN)) {
					link.href = '#disabled:' + href;
				}
			}
		});
		const res = DOMPurify.sanitize(content, {
			// USE_PROFILES: {html: true},
			ALLOWED_TAGS: config.PURIFY_ALLOWED_TAGS,
			ALLOWED_ATTR: config.PURIFY_ALLOWED_ATTR,
			KEEP_CONTENT: false
		});
		DOMPurify.removeHook('afterSanitizeAttributes');
		if (config.PURIFY_LOG_ERRORS && DOMPurify.removed.length > 0) {
			console.log('DOMPurified:', DOMPurify.removed);
		}
		return res;
	}

	// DOMAIN may be a bare host (example.com) or a URL prefix (https://example.com)
	static is_own_domain(href: string, domain: string) {
		if (href.startsWith(domain)) {
			return true;
		}
		try {
			return new URL(href, 'https://' + domain).hostname === domain;
		} catch {
			return false;
		}
	}

	/** render the math inside elements with class `latex`; KaTeX is loaded on first use */
	static async latex() {
		const elems = document.getElementsByClassName('latex');
		if (elems.length === 0) {
			return;
		}
		const { default: renderMathInElement } = await import('katex/contrib/auto-render');
		Array.from(elems).forEach((e) => {
			renderMathInElement(e as HTMLElement, {
				delimiters: [
					{ left: '$$', right: '$$', display: true },
					{ left: '$', right: '$', display: false },
					{ left: '\\(', right: '\\)', display: false },
					{ left: '\\[', right: '\\]', display: true }
				]
			});
		});
	}

	static add_copy_button(element: Element) {
		element.classList.add('position-relative', 'p-2');

		const div = document.createElement('div');
		div.className = 'position-absolute top-0 end-0';
		div.style.zIndex = '1';

		const button = document.createElement('button');
		button.className = 'btn btn-secondary btn-sm';
		button.type = 'button';
		button.title = 'Copy to clipboard';
		button.innerHTML = '<i class="bi-clipboard-plus"></i>';
		// a listener, not an inline onclick, so that pages with a strict Content-Security-Policy work
		button.addEventListener('click', () =>
			navigator.clipboard.writeText(element.textContent ?? '')
		);

		div.append(button);
		element.prepend(div);
	}

	static delay(time: number) {
		return new Promise((resolve) => setTimeout(resolve, time));
	}

	static compress(object: unknown) {
		const json = JSON.stringify(object);
		const encoded = Base64.encode(json);
		const binData = deflate(encoded);
		return Base64.fromUint8Array(binData);
	}

	static uncompress(base64data: string) {
		const binData = Base64.toUint8Array(base64data);
		const encoded = inflate(binData);
		// the deflated data is the ASCII text of a base64 string
		const json = Base64.decode(new TextDecoder().decode(encoded));
		return JSON.parse(json);
	}

	static abbreviate(string: string, length: number) {
		return string.length <= length ? string : string.substring(0, length - 1) + '…';
	}
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

export type RecordCallback<T> = (index: number, record: Partial<T>, fields: string[]) => void;

export class RecordsCallbacks<T extends AnyRecord = AnyRecord> {
	key: string;
	all: T[] = [];
	key2index = new Map<unknown, number>();
	callbacks = new Map<string, RecordCallback<T>>();
	private next_subscription = 0;

	constructor(key = 'uuid') {
		this.key = key;

		this.subscribe((index, record, fields) => {
			fields.forEach((field) => {
				(this.all[index] as AnyRecord)[field] = record[field];
			});
		});
	}

	get keys() {
		return this.key2index.keys();
	}

	/** add records (after removing the current ones if `reset`); a duplicate key keeps its first record */
	with(records: T[], reset = false) {
		if (reset) {
			this.all.length = 0;
			this.key2index.clear();
		}
		// index only the new records, instead of the whole list
		for (const record of records) {
			const key = record[this.key];
			if (!this.key2index.has(key)) {
				this.key2index.set(key, this.all.length);
			}
			this.all.push(record);
		}
		return this;
	}

	subscribe(callback: RecordCallback<T>) {
		const id = String(this.next_subscription++);
		this.callbacks.set(id, callback);
		return () => this.callbacks.delete(id);
	}

	trigger(key: unknown, record: Partial<T>, fields: string[] | null = null) {
		const changed = fields || Object.keys(record);
		const index = this.index_of(key) as number;
		this.callbacks.forEach((callback) => {
			callback(index, record, changed);
		});
	}

	at(index: number) {
		return this.all[index];
	}

	get(key: unknown) {
		return this.all[this.index_of(key) as number];
	}

	index_of(key: unknown) {
		return this.key2index.get(key);
	}
}
