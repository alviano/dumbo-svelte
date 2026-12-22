import DOMPurify from 'isomorphic-dompurify';
import MarkdownIt from 'markdown-it';
// the 36 most common languages; apps can register more on the shared 'highlight.js/lib/core' instance
import highlight from 'highlight.js/lib/common';
import { asp } from './highlight_asp.js';

export class DOMPurifyConfig {
	DOMAIN = 'example.com';
	PURIFY_LOG_ERRORS = false;
	PURIFY_EXTERNAL_LINK_PREFIXES: string[] = [];
	PURIFY_ALLOWED_TAGS: string[] = [];
	PURIFY_ALLOWED_ATTR: string[] = [];

	constructor(consts: Partial<DOMPurifyConfig> = {}) {
		// copy only the known settings
		for (const key of Object.keys(this) as (keyof DOMPurifyConfig)[]) {
			if (key in consts) {
				(this as Record<string, unknown>)[key] = consts[key];
			}
		}
	}
}

let markdown_it: InstanceType<typeof MarkdownIt> | undefined;

// created on first use, so that importing this module costs nothing
function markdown() {
	if (markdown_it === undefined) {
		highlight.registerLanguage('asp', asp);
		markdown_it = new MarkdownIt({
			highlight: function (str, lang) {
				if (lang && highlight.getLanguage(lang)) {
					try {
						return `<pre class="language-${lang}"><code class="language-${lang}">${highlight.highlight(str, { language: lang }).value}</code></pre>`;
					} catch {
						/* empty */
					}
				}

				return ''; // use external default escaping
			},
			linkify: true
		});
	}
	return markdown_it;
}

/** render markdown (with syntax highlighting, including ASP) and sanitize the result */
export function render_markdown(content: string, config: DOMPurifyConfig) {
	return dom_purify(markdown().render(content), config);
}

export function render_inline_markdown(content: string, config: DOMPurifyConfig) {
	return dom_purify(markdown().renderInline(content), config);
}

const PROTOCOL_REGEX = /^(?:[a-z]+:)?\/\//i;

/**
 * sanitize HTML: links to `DOMAIN` are kept, links starting with one of `PURIFY_EXTERNAL_LINK_PREFIXES`
 * open in a new tab, and other external links are disabled
 */
export function dom_purify(content: string, config: DOMPurifyConfig = new DOMPurifyConfig({})) {
	const accepted_prefixes = config.PURIFY_EXTERNAL_LINK_PREFIXES;
	DOMPurify.addHook('afterSanitizeAttributes', (node) => {
		if ('href' in node) {
			const link = node as HTMLAnchorElement;
			const href = link.href;
			if (accepted_prefixes.some((prefix) => href.startsWith(prefix))) {
				link.target = '_blank';
			} else if (PROTOCOL_REGEX.test(href) && !is_own_domain(href, config.DOMAIN)) {
				link.href = '#disabled:' + href;
			}
		}
	});
	const res = DOMPurify.sanitize(content, {
		ALLOWED_TAGS: config.PURIFY_ALLOWED_TAGS,
		ALLOWED_ATTR: config.PURIFY_ALLOWED_ATTR,
		KEEP_CONTENT: false
	});
	DOMPurify.removeHook('afterSanitizeAttributes');
	if (config.PURIFY_LOG_ERRORS && DOMPurify.removed.length > 0) {
		console.log('DOMPurified:', DOMPurify.removed);
	}
	return res;
}

/** `domain` may be a bare host (example.com) or a URL prefix (https://example.com) */
export function is_own_domain(href: string, domain: string) {
	if (href.startsWith(domain)) {
		return true;
	}
	try {
		return new URL(href, 'https://' + domain).hostname === domain;
	} catch {
		return false;
	}
}
