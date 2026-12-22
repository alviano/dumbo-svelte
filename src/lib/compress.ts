import { deflate, inflate } from 'pako';
import { Base64 } from 'js-base64';

/** JSON to a compact base64 string */
export function compress(object: unknown) {
	const json = JSON.stringify(object);
	const encoded = Base64.encode(json);
	const binData = deflate(encoded);
	return Base64.fromUint8Array(binData);
}

/** the inverse of `compress` */
export function uncompress(base64data: string) {
	const binData = Base64.toUint8Array(base64data);
	const encoded = inflate(binData);
	// the deflated data is the ASCII text of a base64 string
	const json = Base64.decode(new TextDecoder().decode(encoded));
	return JSON.parse(json);
}
