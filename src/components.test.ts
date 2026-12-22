// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Calendar from './lib/Calendar.svelte';
import Popover from './lib/Popover.svelte';
import Tooltip from './lib/Tooltip.svelte';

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

describe('ids', () => {
	// ids must not depend on how many pages the server rendered before, so that the server-rendered
	// HTML already has the ids the browser uses
	it('are the same in every server render', () => {
		const first = render(Tooltip, { props: { value: 'tip' } }).body;
		render(Popover, { props: { value: 'body' } });
		const second = render(Tooltip, { props: { value: 'tip' } }).body;
		expect(second).toBe(first);
	});
});
