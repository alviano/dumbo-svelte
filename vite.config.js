import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

/** @type {'' | `/${string}`} */
const base = /** @type {any} */ (process.env.BASE_PATH ?? '');

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// the demo page is a static site; on GitHub Pages it is served from /<repository>
			adapter: adapter({ pages: 'build', assets: 'build' }),
			paths: { base }
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}'],
		environment: 'jsdom'
	}
});
