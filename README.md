# dumbo-svelte

General purpose Svelte 5 components and utilities, styled with [daisyUI](https://daisyui.com/) 5 (Tailwind CSS 4).

Live demo: https://alviano.github.io/dumbo-svelte/

Version 1.0 moved from sveltestrap (Bootstrap) to daisyUI; see [Upgrading from 0.6](#upgrading-from-06).
Apps that stay on Bootstrap can keep using `dumbo-svelte@0.6`.

## Installation

```bash
npm install dumbo-svelte svelte-sonner
```

`svelte` (5.20 or later), `tailwindcss` (4.x), `daisyui` (5.x) and `svelte-sonner` (1.x, used by `snackbar`) are peer dependencies.
Server-side rendering needs Node.js 22.22 or later (a requirement of `isomorphic-dompurify`).

Tailwind generates only the classes it finds in the files it scans, and it skips `node_modules`.
Add the package to your CSS with `@source`, or some components lose part of their styling:

```css
@import 'tailwindcss';
@source '../node_modules/dumbo-svelte/dist';
@plugin 'daisyui';
```

The path is relative to the CSS file (the line above is for `src/app.css`).
The components follow the daisyUI theme, including dark themes.

`latex()` and `render_markdown()` also need the KaTeX and highlight.js stylesheets.
Use the KaTeX stylesheet of the version installed with `dumbo-svelte` (0.19):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.19/dist/katex.min.css" />
<link
	rel="stylesheet"
	href="https://cdn.jsdelivr.net/npm/highlight.js@11/styles/atom-one-light.min.css"
/>
```

With a bundler, the same stylesheets can be imported from `node_modules`, as the demo page does
(`import 'katex/dist/katex.min.css'`).

## Components

```svelte
<script lang="ts">
	import { ButtonSwitch, InternalLink, Popover, Tooltip } from 'dumbo-svelte';

	let mode = $state('list');
</script>

<ButtonSwitch bind:assign_to={mode} value="list">List</ButtonSwitch>
<ButtonSwitch bind:assign_to={mode} value="grid">Grid</ButtonSwitch>

<Tooltip value="Back to the home page">
	<InternalLink href="/">Home</InternalLink>
</Tooltip>

<Popover title="Shortcuts">
	Keyboard
	{#snippet value()}Press <kbd>H</kbd> for help{/snippet}
</Popover>
```

| Component                            | Purpose                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `Alert`, `Confirm`                   | Modal dialogs (`<dialog>`); usually opened with `show_alert()` / `show_confirm()`               |
| `AutoHideBadge`                      | Badge in the top-right corner of its (positioned) container, hidden on hover                    |
| `Breadcrumb`                         | Breadcrumb from `path={[['home', '/'], ['page', null]]}`                                        |
| `ButtonSwitch`                       | Button that sets `bind:assign_to` to its `value` and looks active when they match               |
| `ButtonExternalLink`, `ExternalLink` | Links that open in a new tab, with an icon                                                      |
| `ButtonInternalLink`, `InternalLink` | Links that open in a new tab with Ctrl/Cmd/Alt+click                                            |
| `Calendar`                           | Embedded Google Calendar agenda (`src` = calendar id, `ctz` = time zone, default `Europe/Rome`) |
| `Keybindings`                        | Global single-key shortcuts, configured through the `keydown` store (see below)                 |
| `PollingButton`                      | Button that clicks itself every `interval` `measure`s (seconds, minutes or hours)               |
| `Popover`, `Tooltip`                 | Wrap content with a popover/tooltip; `value` (and `title`) take a string or a snippet           |

Colors are the daisyUI ones (`neutral`, `primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`); buttons without a `color` use daisyUI's default button. Sizes are `xs`, `sm`, `md`, `lg` and `xl`.

`Tooltip` and `Popover` need no JavaScript: they open on hover, and on keyboard focus (the content of a `Tooltip` must contain a focusable element for that; the `Popover` trigger is focusable). A `Popover` with `trigger="focus"` opens on click or focus instead of hover.

## Utilities

```ts
import { DOMPurifyConfig, render_markdown, show_confirm, snackbar } from 'dumbo-svelte';

snackbar('Saved', { color: 'success', body: 'All changes are stored.' });
snackbar('Heads up', { color: 'warning', position: 'bottom-left', autohide: false });
snackbar('Hello', { color: 'default', icon: Smile }); // import { Smile } from '@lucide/svelte'

show_confirm({
	message: 'Delete this item?',
	onconfirm: () => remove(item)
});

const config = new DOMPurifyConfig({
	DOMAIN: 'example.com',
	PURIFY_EXTERNAL_LINK_PREFIXES: ['https://github.com/'],
	PURIFY_ALLOWED_TAGS: ['a', 'p', 'pre', 'code', 'span', 'strong', 'em', '#text'],
	PURIFY_ALLOWED_ATTR: ['href', 'class']
});
const html = render_markdown(text, config);
```

Each helper is a separate function, and the package is free of side effects, so bundlers include only what an app uses: a page that only uses a component does not ship the markdown, sanitizing or compression code. The helpers can also be imported from their module:

| Module                  | Exports                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `dumbo-svelte/dialogs`  | `snackbar`, `show_alert`, `show_confirm`, `remove_all_cookies`                                |
| `dumbo-svelte/markdown` | `render_markdown`, `render_inline_markdown`, `dom_purify`, `is_own_domain`, `DOMPurifyConfig` |
| `dumbo-svelte/latex`    | `latex`                                                                                       |
| `dumbo-svelte/compress` | `compress`, `uncompress`                                                                      |
| `dumbo-svelte/records`  | `RecordsCallbacks`, `to_map`, `to_index_map`, `patch`                                         |
| `dumbo-svelte/misc`     | `add_copy_button`, `sha256_digest`, `abbreviate`, `delay`                                     |

- `snackbar(message, props)`: toast notifications, shown with [svelte-sonner](https://svelte-sonner.vercel.app/). `color` is `info` (default), `success`, `warning`, `error` or `default`; `icon` is an icon component that replaces the default icon; `position` is one of `top-right` (default), `top-left`, `top-center`, `bottom-right`, `bottom-left`, `bottom-center`; `body` is shown below the message; `autohide` defaults to `true`, and `duration` sets how long the toast stays, in milliseconds. The first call adds a svelte-sonner `<Toaster>` to the page, unless the app already renders one.
- `body` is shown as HTML if `html_body: true`. Use it only for HTML you wrote, never for text that users can enter: the HTML is not sanitized.
- `show_alert(props)`, `show_confirm(props)`: open a modal dialog, removed from the page once closed. Escape and a click outside the dialog close it (as Cancel for `show_confirm`).
- `render_markdown`, `render_inline_markdown`, `dom_purify`: Markdown (with syntax highlighting, including ASP) sanitized by DOMPurify. Links to `DOMAIN` are kept, links starting with one of `PURIFY_EXTERNAL_LINK_PREFIXES` open in a new tab, and other external links are disabled. The markdown parser is created on first use.
- `latex()`: renders KaTeX math inside elements with class `latex`. KaTeX is loaded on first use, so `latex()` returns a promise.
- `add_copy_button(element)`: adds a copy-to-clipboard button to an element (for example, each `<pre>`).
- `compress(object)` / `uncompress(string)`: JSON to a compact base64 string and back.
- `to_map`, `to_index_map`, `patch`, `sha256_digest`, `abbreviate`, `delay`, `remove_all_cookies`.

`RecordsCallbacks` keeps a list of records indexed by a key (`uuid` by default) and notifies subscribers when `trigger(key, changes)` updates a record.

`Utils` still offers every helper as a static method (`Utils.snackbar`, `Utils.alert`, `Utils.confirm`, `Utils.render_markdown`, …) for code written for earlier versions. Using it includes all the helpers in the bundle, so prefer the functions in new code.

### Keybindings

```svelte
<script lang="ts">
	import { Keybindings, keydown } from 'dumbo-svelte';

	keydown.update((bindings) => [
		...bindings,
		[
			'help',
			(event) => {
				if (event.uKey !== 'H') return false;
				openHelp();
				return true; // event handled
			}
		]
	]);
</script>

<Keybindings />
```

Handlers run only when nothing is focused and no modifier key is pressed; `Escape` removes the focus.

### ASP syntax highlighting

`dumbo-svelte/highlight_asp` exports a highlight.js language definition for Answer Set Programming (clingo syntax); `Utils.render_markdown` registers it as `asp`.

`Utils.render_markdown` highlights the [common highlight.js languages](https://github.com/highlightjs/highlight.js/blob/main/SUPPORTED_LANGUAGES.md) and ASP.
To highlight other languages, register them on the shared highlight.js instance:

```ts
import hljs from 'highlight.js/lib/core';
import prolog from 'highlight.js/lib/languages/prolog';

hljs.registerLanguage('prolog', prolog);
```

## Upgrading from 0.6

1.0 replaces sveltestrap and Bootstrap with daisyUI and Tailwind CSS:

- Set up Tailwind CSS 4 and daisyUI 5 (see [Installation](#installation)); Bootstrap, Bootstrap Icons and sveltestrap are no longer needed.
- `color` takes daisyUI colors: use `error` instead of `danger`, and `neutral` instead of `dark`. Components that defaulted to `secondary` now default to daisyUI's plain button, and `AutoHideBadge` to `neutral`.
- `snackbar`: positions lose the `is-` prefix (`top-right`); `color` no longer takes icon names (pass an `icon` component instead); `header_font_size` and `body_font_size` are gone. Install `svelte-sonner`.
- `Popover`: the `id` prop and `trigger="click"` are gone (`trigger="focus"` also opens on click), and `placement` no longer accepts `auto`.
- `Tooltip`: `class` now applies to the wrapper around the content.
- `ExternalLink` takes a `class` (daisyUI's `link` by default).
- `Keybindings` leaves all keys to an open dialog, so that Escape closes it.
- The `ToastPosition` and `ToastProps` types are replaced by `SnackbarPosition` and `SnackbarProps`.

## Development

```bash
npm install
npm run dev          # demo page in src/routes
npm run check        # type checking
npm run test:unit    # unit tests (vitest)
npm test             # browser tests (playwright; run `npx playwright install chromium` once)
npm run build        # package src/lib into dist/
npm run check:bundle # check that apps only bundle the helpers they use (after build)
npm run build:demo   # static demo site into build/
```

Pushing to `main` deploys the demo to GitHub Pages; pushing a `v*` tag publishes to npm and creates a GitHub Release.
