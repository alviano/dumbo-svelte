/** render the math inside elements with class `latex`; KaTeX is loaded on first use */
export async function latex() {
	const elems = document.getElementsByClassName('latex');
	if (elems.length === 0) {
		return;
	}
	const { default: renderMathInElement } = await import('katex/contrib/auto-render');
	Array.from(elems).forEach((e) => {
		renderMathInElement(e as HTMLElement, {
			delimiters: [
				{ left: '$$', right: '$$', display: true },
				{ left: '$', right: '$', display: false },
				{ left: '\\(', right: '\\)', display: false },
				{ left: '\\[', right: '\\]', display: true }
			]
		});
	});
}
