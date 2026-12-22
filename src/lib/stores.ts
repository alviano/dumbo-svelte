import { writable } from 'svelte/store';

export type KeyboardEventWithUKey = KeyboardEvent & { uKey: string };

/** [name, handler]: a handler returns true if it consumed the event */
export type KeyBinding = [string, (event: KeyboardEventWithUKey) => boolean];

export const keydown = writable<KeyBinding[]>([]);
