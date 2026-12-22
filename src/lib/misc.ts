import { sha256 } from 'js-sha256';

export function sha256_digest(message: string) {
	const hash = sha256.create();
	hash.update(message);
	return hash.hex();
}

/** add a copy-to-clipboard button to an element (for example, a `<pre>`) */
export function add_copy_button(element: Element) {
	element.classList.add('position-relative', 'p-2');

	const div = document.createElement('div');
	div.className = 'position-absolute top-0 end-0';
	div.style.zIndex = '1';

	const button = document.createElement('button');
	button.className = 'btn btn-secondary btn-sm';
	button.type = 'button';
	button.title = 'Copy to clipboard';
	button.innerHTML = '<i class="bi-clipboard-plus"></i>';
	// a listener, not an inline onclick, so that pages with a strict Content-Security-Policy work
	button.addEventListener('click', () => navigator.clipboard.writeText(element.textContent ?? ''));

	div.append(button);
	element.prepend(div);
}

export function delay(time: number) {
	return new Promise((resolve) => setTimeout(resolve, time));
}

export function abbreviate(string: string, length: number) {
	return string.length <= length ? string : string.substring(0, length - 1) + '…';
}
