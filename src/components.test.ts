// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Calendar from './lib/Calendar.svelte';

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
