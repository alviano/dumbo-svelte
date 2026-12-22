# dumbo-svelte

General purpose Svelte 5 components and utilities, built on [sveltestrap](https://sveltestrap.js.org/) (Bootstrap 5).

## Installation

```bash
npm install dumbo-svelte @sveltestrap/sveltestrap
```

`svelte` (5.x) and `@sveltestrap/sveltestrap` (7.x) are peer dependencies.
Server-side rendering needs Node.js 22.22 or later (a requirement of `isomorphic-dompurify`).
The components expect Bootstrap and Bootstrap Icons CSS to be loaded by the page, for example:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css" />
<link
	rel="stylesheet"
	href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1/font/bootstrap-icons.css"
/>
```

`Utils.latex()` and `Utils.render_markdown()` also need the KaTeX and highlight.js stylesheets.

## Components

```svelte
<script lang="ts">
	import { ButtonSwitch, InternalLink, Tooltip } from 'dumbo-svelte';

	let mode = $state('list');
</script>

<ButtonSwitch bind:assign_to={mode} value="list">List</ButtonSwitch>
<ButtonSwitch bind:assign_to={mode} value="grid">Grid</ButtonSwitch>

<Tooltip value="Back to the home page">
	<InternalLink href="/">Home</InternalLink>
</Tooltip>
```

| Component                            | Purpose                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `Alert`, `Confirm`                   | Modal dialogs; usually opened with `Utils.alert()` / `Utils.confirm()`                          |
| `AutoHideBadge`                      | Badge in the top-right corner of its (positioned) container, hidden on hover                    |
| `Breadcrumb`                         | Breadcrumb from `path={[['home', '/'], ['page', null]]}`                                        |
| `ButtonSwitch`                       | Button that sets `bind:assign_to` to its `value` and looks active when they match               |
| `ButtonExternalLink`, `ExternalLink` | Links that open in a new tab, with an icon                                                      |
| `ButtonInternalLink`, `InternalLink` | Links that open in a new tab with Ctrl/Cmd/Alt+click                                            |
| `Calendar`                           | Embedded Google Calendar agenda (`src` = calendar id, `ctz` = time zone, default `Europe/Rome`) |
| `Keybindings`                        | Global single-key shortcuts, configured through the `keydown` store (see below)                 |
| `PollingButton`                      | Button that clicks itself every `interval` `measure`s (seconds, minutes or hours)               |
| `Popover`, `Tooltip`                 | Wrap content with a popover/tooltip; text via `value`/`title` or the `value`/`title` slots      |

`Popover` and `Tooltip` still use named slots (`<span slot="value">…</span>`), which work from both legacy and runes components.

## Utilities

```ts
import { DOMPurifyConfig, Utils } from 'dumbo-svelte';

Utils.snackbar('Saved', { color: 'success', body: 'All changes are stored.' });
Utils.snackbar('Heads up', { color: 'emoji-smile', position: 'is-bottom-left', autohide: false });

Utils.confirm({
	message: 'Delete this item?',
	onconfirm: () => remove(item)
});

const config = new DOMPurifyConfig({
	DOMAIN: 'example.com',
	PURIFY_EXTERNAL_LINK_PREFIXES: ['https://github.com/'],
	PURIFY_ALLOWED_TAGS: ['a', 'p', 'pre', 'code', 'span', 'strong', 'em', '#text'],
	PURIFY_ALLOWED_ATTR: ['href', 'class']
});
const html = Utils.render_markdown(text, config);
```

- `snackbar(message, props)`: toast notifications. `color` is a Bootstrap color or a Bootstrap Icons name; `position` is one of `is-top-right` (default), `is-top-left`, `is-bottom-right`, `is-bottom-left`; `body` is shown below the title (as HTML if `html_body: true`); `autohide` defaults to `true`; `header_font_size` and `body_font_size` change the text size.
- `alert(props)`, `confirm(props)`: open a modal dialog, removed from the page once closed.
- `render_markdown`, `render_inline_markdown`, `dom_purify`: Markdown (with syntax highlighting, including ASP) sanitized by DOMPurify. Links to `DOMAIN` are kept, links starting with one of `PURIFY_EXTERNAL_LINK_PREFIXES` open in a new tab, and other external links are disabled.
- `latex()`: renders KaTeX math inside elements with class `latex`.
- `add_copy_button(element)`: adds a copy-to-clipboard button to an element (for example, each `<pre>`).
- `compress(object)` / `uncompress(string)`: JSON to a compact base64 string and back.
- `to_map`, `to_index_map`, `patch`, `sha256_digest`, `abbreviate`, `delay`, `remove_all_cookies`.

`RecordsCallbacks` keeps a list of records indexed by a key (`uuid` by default) and notifies subscribers when `trigger(key, changes)` updates a record.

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

## Development

```bash
npm install
npm run dev          # demo page in src/routes
npm run check        # type checking
npm run test:unit    # unit tests (vitest)
npm test             # browser tests (playwright; run `npx playwright install chromium` once)
npm run build        # package src/lib into dist/
```
