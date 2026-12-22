<script lang="ts">
	import 'bootstrap/dist/css/bootstrap.min.css';
	import 'bootstrap-icons/font/bootstrap-icons.min.css';
	import 'highlight.js/styles/atom-one-light.min.css';
	import 'katex/dist/katex.min.css';
	import '../app.css';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import {
		AutoHideBadge,
		Breadcrumb,
		ButtonExternalLink,
		ButtonSwitch,
		DOMPurifyConfig,
		ExternalLink,
		Keybindings,
		Popover,
		Tooltip,
		add_copy_button,
		keydown,
		latex,
		render_markdown,
		show_alert,
		show_confirm,
		snackbar
	} from '../lib';

	const purify_config = new DOMPurifyConfig({
		PURIFY_LOG_ERRORS: true,
		PURIFY_ALLOWED_TAGS:
			'a body code em h1 h2 h3 h4 h5 h6 img li ol p pre span strong table tbody td th thead tr ul #text'.split(
				' '
			),
		PURIFY_ALLOWED_ATTR: 'alt class href src style title'.split(' ')
	});

	const markdown = `
## Markdown with ASP highlighting

\`\`\`asp
a(1) :- #count{X : b(X)} == 1.
a(1) :- #sum+{X : b(X)} == 1.
a("foo",bar,0). #inf not [ ] 0b01
:~ foo. [1@1]
%* block comment *%
% line comment
#show foo.
\`\`\`
`;

	const math = 'Inline $e^{i\\pi} + 1 = 0$ and display $$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$$';

	let choice = $state('left');
	let last_action = $state('none');

	onMount(() => {
		[...document.getElementsByTagName('pre')].forEach(add_copy_button);
		latex();
		keydown.update((bindings) => [
			...bindings,
			[
				'alert',
				(event) => {
					if (event.uKey !== 'A') return false;
					show_alert({ message: 'Opened with the A key' });
					return true;
				}
			]
		]);
	});
</script>

<Keybindings />

<div class="container py-3">
	<h1>dumbo-svelte</h1>
	<Breadcrumb
		path={[
			['home', resolve('/')],
			['demo', null]
		]}
	/>

	<h2 class="h4 mt-4">Dialogs</h2>
	<p>Last action: <span data-testid="last-action">{last_action}</span></p>
	<button
		class="btn btn-primary"
		onclick={() =>
			show_alert({ message: 'This is an alert', onclose: () => (last_action = 'alert closed') })}
	>
		Alert
	</button>
	<button
		class="btn btn-primary"
		onclick={() =>
			show_confirm({
				message: 'Are you sure?',
				onconfirm: () => (last_action = 'confirmed'),
				oncancel: () => (last_action = 'cancelled')
			})}
	>
		Confirm
	</button>

	<h2 class="h4 mt-4">Snackbars</h2>
	<button
		class="btn btn-primary"
		onclick={() =>
			snackbar('Info snackbar', {
				position: 'is-bottom-right',
				body: '<u>html</u> body',
				html_body: true
			})}
	>
		Bottom right
	</button>
	<button
		class="btn btn-primary"
		onclick={() =>
			snackbar('Icon snackbar', {
				color: 'emoji-sunglasses',
				position: 'is-top-left',
				header_font_size: '200%'
			})}
	>
		Top left
	</button>
	<button
		class="btn btn-primary"
		onclick={() =>
			snackbar('Sticky snackbar', {
				color: 'warning',
				position: 'is-bottom-left',
				autohide: false
			})}
	>
		Sticky
	</button>

	<h2 class="h4 mt-4">Buttons and links</h2>
	<ButtonSwitch bind:assign_to={choice} value="left">Left</ButtonSwitch>
	<ButtonSwitch bind:assign_to={choice} value="right">Right</ButtonSwitch>
	<span data-testid="choice">{choice}</span>
	<div class="mt-2">
		<ButtonExternalLink href="https://svelte.dev">Svelte</ButtonExternalLink>
		<ExternalLink href="https://svelte.dev">svelte.dev</ExternalLink>
		<Tooltip value="A tooltip">hover me (tooltip)</Tooltip>
		<Popover title="Popover title">
			hover me (popover)
			{#snippet value()}<em>Popover</em> body{/snippet}
		</Popover>
	</div>

	<h2 class="h4 mt-4">Math</h2>
	<p class="latex" data-testid="latex">
		{math}
	</p>

	<div class="position-relative border mt-4 p-2">
		<AutoHideBadge color="info">badge</AutoHideBadge>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized by DOMPurify -->
		{@html render_markdown(markdown, purify_config)}
	</div>
</div>
