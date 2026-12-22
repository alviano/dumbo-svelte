// Bundle tiny apps against the packaged library (dist/, so run `npm run build` first) and check
// that each one includes only the dependencies it needs: bundlers drop the rest only while the
// package is free of side effects ("sideEffects": false) and the helpers stay in separate modules.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

const root = path.resolve(import.meta.dirname, '..');
const work = path.join(root, 'node_modules/.cache/check-bundle');
const heavy = ['markdown-it', 'highlight.js', 'dompurify', 'pako', 'js-sha256', 'katex'];

const cases = [
	{
		name: 'a component',
		code: "import { ButtonSwitch } from 'dumbo-svelte'; console.log(ButtonSwitch);",
		forbidden: heavy
	},
	{
		name: 'compress',
		code: "import { compress, uncompress } from 'dumbo-svelte'; console.log(compress, uncompress);",
		forbidden: ['markdown-it', 'highlight.js', 'dompurify', 'js-sha256', 'katex', '@sveltestrap']
	},
	{
		name: 'compress (subpath)',
		code: "import { compress, uncompress } from 'dumbo-svelte/compress'; console.log(compress, uncompress);",
		forbidden: ['markdown-it', 'highlight.js', 'dompurify', 'js-sha256', 'katex', '@sveltestrap']
	},
	{
		name: 'snackbar',
		code: "import { snackbar } from 'dumbo-svelte'; console.log(snackbar);",
		forbidden: ['markdown-it', 'highlight.js', 'dompurify', 'pako', 'js-sha256', 'katex']
	},
	{
		name: 'render_markdown',
		code: "import { render_markdown } from 'dumbo-svelte'; console.log(render_markdown);",
		forbidden: ['pako', 'js-sha256', 'katex', '@sveltestrap']
	},
	{
		name: 'Utils (everything)',
		code: "import { Utils } from 'dumbo-svelte'; console.log(Utils);",
		forbidden: ['katex'] // KaTeX is loaded on demand
	}
];

function package_of(file) {
	const relative = path.relative(path.join(root, 'node_modules'), file);
	if (relative.startsWith('..')) return null; // the library itself
	const parts = relative.split(path.sep);
	return parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
}

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });

let failed = false;
for (const [i, test] of cases.entries()) {
	const entry = path.join(work, `entry-${i}.js`);
	fs.writeFileSync(entry, test.code);
	const output = await build({
		configFile: false,
		root: work,
		logLevel: 'silent',
		plugins: [svelte()],
		resolve: {
			alias: [
				{ find: /^dumbo-svelte$/, replacement: path.join(root, 'dist/src/index.js') },
				{ find: /^dumbo-svelte\/(.*)$/, replacement: path.join(root, 'dist/src/$1.js') }
			]
		},
		build: { write: false, sourcemap: true, rolldownOptions: { input: entry } }
	});
	const chunks = (Array.isArray(output) ? output : [output]).flatMap((o) => o.output);
	const by_name = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));

	// the code loaded up front: the entry chunk and what it imports statically
	const initial = new Set();
	const visit = (chunk) => {
		if (!chunk || initial.has(chunk)) return;
		initial.add(chunk);
		chunk.imports?.forEach((name) => visit(by_name.get(name)));
	};
	chunks.filter((chunk) => chunk.type === 'chunk' && chunk.isEntry).forEach(visit);

	const packages = new Set();
	let size = 0;
	for (const chunk of initial) {
		size += chunk.code.length;
		// sources are relative to the chunk's location in the output directory
		const dir = path.join(work, 'dist', path.dirname(chunk.fileName));
		chunk.map?.sources.forEach((source) => packages.add(package_of(path.resolve(dir, source))));
	}
	const found = test.forbidden.filter((name) => packages.has(name));
	const status = found.length ? `FAIL (includes ${found.join(', ')})` : 'ok';
	console.log(`${test.name.padEnd(22)} ${(size / 1024).toFixed(0).padStart(5)} kB  ${status}`);
	failed ||= found.length > 0;
}

fs.rmSync(work, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
