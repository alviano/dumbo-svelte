import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

/** @type {'' | `/${string}`} */
const base = /** @type {any} */ (process.env.BASE_PATH ?? '');

export default defineConfig({
	plugins: [
		sveltekit({
			// the demo page is a static site; on GitHub Pages it is served from /<repository>
			adapter: adapter({ pages: 'build', assets: 'build' }),
			paths: { base }
		})
	],
	ssr: {
		noExternal: ['@popperjs/core']
	},
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}'],
		environment: 'jsdom'
	}
});
