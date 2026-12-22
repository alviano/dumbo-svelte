// `Utils` bundles every helper, for compatibility with earlier versions. Importing the functions
// themselves (from 'dumbo-svelte' or its subpaths) lets bundlers drop the helpers an app does not use.
import { abbreviate, add_copy_button, delay, sha256_digest } from './misc.js';
import { compress, uncompress } from './compress.js';
import { dom_purify, is_own_domain, render_inline_markdown, render_markdown } from './markdown.js';
import { latex } from './latex.js';
import { patch, to_index_map, to_map } from './records.js';
import { remove_all_cookies, show_alert, show_confirm, snackbar } from './dialogs.js';

export { DOMPurifyConfig } from './markdown.js';
export { RecordsCallbacks, type RecordCallback, type ToMapOptions } from './records.js';
export type { SnackbarProps } from './dialogs.js';

export class Utils {
	static to_map = to_map;
	static to_index_map = to_index_map;
	static patch = patch;
	static sha256_digest = sha256_digest;
	static remove_all_cookies = remove_all_cookies;
	static snackbar = snackbar;
	static confirm = show_confirm;
	static alert = show_alert;
	static render_markdown = render_markdown;
	static render_inline_markdown = render_inline_markdown;
	static dom_purify = dom_purify;
	static is_own_domain = is_own_domain;
	static latex = latex;
	static add_copy_button = add_copy_button;
	static delay = delay;
	static compress = compress;
	static uncompress = uncompress;
	static abbreviate = abbreviate;
}
