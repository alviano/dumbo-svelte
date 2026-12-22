import { describe, expect, it, vi } from 'vitest';
import { DOMPurifyConfig, RecordsCallbacks, Utils } from './lib/utils.js';
import { snackbar } from './lib/dialogs.js';
import HtmlDescription from './lib/HtmlDescription.svelte';

const sonner = vi.hoisted(() => {
	const toast = Object.assign(vi.fn(), {
		info: vi.fn(),
		success: vi.fn(),
		warning: vi.fn(),
		error: vi.fn()
	});
	return { toast, Toaster: () => {} };
});
vi.mock('svelte-sonner', () => sonner);
vi.mock('svelte', async (original) => ({ ...(await original()), mount: vi.fn() }));

const config = new DOMPurifyConfig({
	DOMAIN: 'example.com',
	PURIFY_EXTERNAL_LINK_PREFIXES: ['https://trusted.org/'],
	PURIFY_ALLOWED_TAGS: 'a code em p pre span strong #text'.split(' '),
	PURIFY_ALLOWED_ATTR: 'class href target'.split(' ')
});

describe('Utils.compress', () => {
	it('round-trips objects, including non-ASCII text', () => {
		const data = { name: 'perché €', list: [1, 2, { nested: true }], empty: null };
		expect(Utils.uncompress(Utils.compress(data))).toEqual(data);
	});

	it('reads strings compressed by earlier versions (zlib format)', () => {
		// produced with Node's zlib, independently of pako
		const legacy = 'eJxLrfQqjQw3zPHMys9Mdg+rjDTKcikMdslMLyzP9HH2KvXMKkjyDS6vjIgwsAUAaKIP0Q==';
		expect(Utils.uncompress(legacy)).toEqual({ name: 'perché €', n: [1, 2] });
	});
});

describe('Utils.to_map', () => {
	const list = [
		{ id: 'a', v: 1 },
		{ id: 'b', v: 2 },
		{ id: 'a', v: 3 }
	];

	it('keeps the last object by default', () => {
		expect(Utils.to_map(list, 'id').get('a')).toEqual({ id: 'a', v: 3 });
	});

	it('supports custom initial and reduce functions', () => {
		const sums = Utils.to_map(list, 'id', {
			initial: (o) => o.v,
			reduce: (s: number, o) => s + o.v
		});
		expect([...sums]).toEqual([
			['a', 4],
			['b', 2]
		]);
	});

	it('gives index maps the position of the first record with each key', () => {
		expect([...Utils.to_index_map([{ k: 'x' }, { k: 'x' }, { k: 'y' }], 'k')]).toEqual([
			['x', 0],
			['y', 2]
		]);
	});

	it('builds index maps', () => {
		expect([...Utils.to_index_map([{ k: 'x' }, { k: 'y' }], 'k', 10)]).toEqual([
			['x', 10],
			['y', 11]
		]);
	});
});

describe('Utils.patch', () => {
	it('calls the callback for every patched field of matching records', () => {
		const list = [
			{ uuid: 'k1', v: 1, w: 1 },
			{ uuid: 'k2', v: 1, w: 1 }
		];
		const callback = vi.fn((index: number, record: (typeof list)[0], field: string) => {
			(list[index] as Record<string, unknown>)[field] = (record as Record<string, unknown>)[field];
		});
		Utils.patch(list, [{ uuid: 'k2', v: 5, w: 6 }], 'uuid', callback);
		expect(callback).toHaveBeenCalledTimes(2);
		expect(list).toEqual([
			{ uuid: 'k1', v: 1, w: 1 },
			{ uuid: 'k2', v: 5, w: 6 }
		]);
	});
});

describe('Utils.is_own_domain', () => {
	it.each([
		['https://example.com/page', 'example.com', true],
		['//example.com/page', 'example.com', true],
		['https://example.com/page', 'https://example.com', true],
		['https://evil.com/example.com', 'example.com', false],
		['https://example.com.evil.io/', 'example.com', false]
	])('%s on %s → %s', (href, domain, expected) => {
		expect(Utils.is_own_domain(href, domain)).toBe(expected);
	});
});

describe('Utils.dom_purify', () => {
	it('removes tags that are not allowed', () => {
		expect(Utils.dom_purify('<p>ok<script>alert(1)</script></p>', config)).toBe('<p>ok</p>');
	});

	it('keeps links to the own domain', () => {
		expect(Utils.dom_purify('<a href="https://example.com/x">x</a>', config)).toBe(
			'<a href="https://example.com/x">x</a>'
		);
	});

	it('opens trusted external links in a new tab', () => {
		expect(Utils.dom_purify('<a href="https://trusted.org/x">x</a>', config)).toContain(
			'target="_blank"'
		);
	});

	it('disables other external links', () => {
		expect(Utils.dom_purify('<a href="https://other.org/x">x</a>', config)).toContain(
			'href="#disabled:https://other.org/x"'
		);
	});
});

describe('Utils.render_markdown', () => {
	it('highlights ASP code blocks', () => {
		const html = Utils.render_markdown('```asp\na :- not b.\n```', config);
		expect(html).toContain('class="language-asp"');
		expect(html).toContain('<span class="hljs-keyword">not</span>');
	});

	it('highlights common languages', () => {
		const html = Utils.render_markdown('```python\ndef f():\n    return 1\n```', config);
		expect(html).toContain('<span class="hljs-keyword">def</span>');
	});

	it('renders inline markdown', () => {
		expect(Utils.render_inline_markdown('**bold**', config)).toBe('<strong>bold</strong>');
	});
});

describe('Utils misc', () => {
	it('abbreviates long strings', () => {
		expect(Utils.abbreviate('abcdef', 4)).toBe('abc…');
		expect(Utils.abbreviate('abc', 4)).toBe('abc');
	});

	it('computes sha256 digests', () => {
		expect(Utils.sha256_digest('abc')).toBe(
			'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
		);
	});

	it('adds a copy button without inline handlers', async () => {
		const writeText = vi.fn(() => Promise.resolve());
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
		const pre = document.createElement('pre');
		pre.textContent = 'code';
		Utils.add_copy_button(pre);
		const button = pre.querySelector('button')!;
		expect(button.getAttribute('onclick')).toBeNull();
		button.click();
		expect(writeText).toHaveBeenCalledWith('code');
	});
});

describe('RecordsCallbacks', () => {
	it('keeps the first record of a duplicate key and the positions of the others', () => {
		const records = new RecordsCallbacks('k').with([
			{ k: 'a', v: 1 },
			{ k: 'a', v: 2 },
			{ k: 'b', v: 3 }
		]);
		expect(records.index_of('a')).toBe(0);
		expect(records.get('a')).toEqual({ k: 'a', v: 1 });
		expect(records.get('b')).toEqual({ k: 'b', v: 3 });
	});

	it('indexes records added in several batches, and resets', () => {
		const records = new RecordsCallbacks('k').with([{ k: 'a' }]).with([{ k: 'b' }, { k: 'c' }]);
		expect([...records.keys]).toEqual(['a', 'b', 'c']);
		expect(records.index_of('c')).toBe(2);
		records.with([{ k: 'z' }], true);
		expect([...records.keys]).toEqual(['z']);
		expect(records.get('a')).toBeUndefined();
	});

	it('updates records and notifies subscribers', () => {
		const records = new RecordsCallbacks().with([
			{ uuid: 'a', v: 1 },
			{ uuid: 'b', v: 2 }
		]);
		const seen: unknown[] = [];
		const unsubscribe = records.subscribe((index, record, fields) => seen.push([index, fields]));
		records.trigger('b', { v: 3 });
		expect(records.get('b')).toEqual({ uuid: 'b', v: 3 });
		expect(seen).toEqual([[1, ['v']]]);
		unsubscribe();
		records.trigger('a', { v: 4 });
		expect(seen).toHaveLength(1);
		expect([...records.keys]).toEqual(['a', 'b']);
	});
});

describe('snackbar', () => {
	it('maps its options to svelte-sonner', async () => {
		const { mount } = await import('svelte');
		snackbar('saved');
		expect(sonner.toast.info).toHaveBeenLastCalledWith('saved', {
			position: 'top-right',
			duration: undefined
		});

		snackbar('sticky', { color: 'warning', position: 'bottom-left', autohide: false, body: 'b' });
		expect(sonner.toast.warning).toHaveBeenLastCalledWith('sticky', {
			position: 'bottom-left',
			duration: Number.POSITIVE_INFINITY,
			description: 'b'
		});

		snackbar('plain', { color: 'default', body: '<u>x</u>', html_body: true });
		expect(sonner.toast).toHaveBeenLastCalledWith('plain', {
			position: 'top-right',
			duration: undefined,
			description: HtmlDescription,
			componentProps: { html: '<u>x</u>' }
		});

		// the Toaster is mounted once
		expect(mount).toHaveBeenCalledTimes(1);
	});
});

describe('Utils', () => {
	it('delegates to the standalone functions', async () => {
		const lib = await import('./lib/index.js');
		const aliases: Record<string, string> = { alert: 'show_alert', confirm: 'show_confirm' };
		const names = Object.keys(Utils).filter((name) => typeof (Utils as never)[name] === 'function');
		expect(names.length).toBe(18);
		for (const name of names) {
			expect((Utils as never)[name], name).toBe((lib as never)[aliases[name] ?? name]);
		}
	});
});
