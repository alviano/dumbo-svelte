// locally-unique-id-generator ships typings, but its "exports" map does not point to them
declare module 'locally-unique-id-generator' {
	export default function newUniqueId(): string;
}
