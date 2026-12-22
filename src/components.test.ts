// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import ButtonSwitch from './lib/ButtonSwitch.svelte';
import Calendar from './lib/Calendar.svelte';
import InternalLink from './lib/InternalLink.svelte';
import Popover from './lib/Popover.svelte';
import Tooltip from './lib/Tooltip.svelte';

// the server HTML without Svelte's hydration markers
function without_markers(html: string) {
	return html.replace(/<!--[^>]*-->/g, '');
}

function iframe_src(html: string) {
	const match = html.match(/src="([^"]*)"/);
	return new URL(match![1].replaceAll('&amp;', '&'));
}

describe('Calendar', () => {
	it('encodes the calendar id and the time zone', () => {
		const url = iframe_src(
			render(Calendar, { props: { src: 'team&co@example.com', ctz: 'America/New_York' } }).body
		);
		expect(url.searchParams.get('src')).toBe('team&co@example.com');
		expect(url.searchParams.get('ctz')).toBe('America/New_York');
		expect(url.searchParams.get('mode')).toBe('AGENDA');
	});

	it('accepts an already encoded id', () => {
		const plain = render(Calendar, { props: { src: 'a@example.com' } }).body;
		const encoded = render(Calendar, { props: { src: 'a%40example.com' } }).body;
		expect(encoded).toBe(plain);
	});
});

describe('server rendering', () => {
	// tooltips and popovers are CSS only, so they work before (and without) hydration
	it('renders a tooltip with its content', () => {
		const html = without_markers(
			render(Tooltip, { props: { value: 'tip', placement: 'top' } }).body
		);
		expect(html).toContain('class="tooltip tooltip-top ');
		expect(html).toMatch(/<span class="tooltip-content" role="tooltip">\s*tip/);
	});

	it('renders a popover that keyboard users can open', () => {
		const html = without_markers(
			render(Popover, { props: { value: 'body', title: 'title' } }).body
		);
		expect(html).toContain('dropdown-hover');
		expect(html).toContain('tabindex="0"');
		expect(html).toMatch(/card-title[^>]*>title</);
	});

	it('marks the active button of a switch', () => {
		const active = render(ButtonSwitch, { props: { assign_to: 'a', value: 'a' } }).body;
		const inactive = render(ButtonSwitch, { props: { assign_to: 'a', value: 'b' } }).body;
		expect(active).toContain('btn-active');
		expect(active).toContain('aria-pressed="true"');
		expect(inactive).toContain('btn-outline');
		expect(inactive).toContain('aria-pressed="false"');
	});

	it('renders disabled button links as not focusable', () => {
		const html = render(InternalLink, {
			props: { href: '/x', role: 'button', color: 'primary', size: 'sm', disabled: true }
		}).body;
		expect(html).toContain('class="btn btn-primary btn-sm btn-disabled"');
		expect(html).toContain('aria-disabled="true"');
		expect(html).toContain('tabindex="-1"');
	});
});
