export interface ToMapOptions<T, V> {
	/** value stored for the first object with a given key (default: the object itself) */
	initial?: (obj: T) => V;
	/** value stored when another object with the same key is found (default: the last object) */
	reduce?: (previous: V, obj: T) => V;
}

export function to_map<T, K extends keyof T, V = T>(
	list: T[],
	key: K,
	options: ToMapOptions<T, V> = {}
): Map<T[K], V> {
	const initial = options.initial || ((obj: T) => obj as unknown as V);
	const reduce = options.reduce || ((_previous: V, obj: T) => obj as unknown as V);
	return list.reduce((map, obj) => {
		if (!map.has(obj[key])) {
			map.set(obj[key], initial(obj));
		} else {
			map.set(obj[key], reduce(map.get(obj[key]) as V, obj));
		}
		return map;
	}, new Map<T[K], V>());
}

export function to_index_map<T, K extends keyof T>(
	list: T[],
	key: K,
	start_index = 0
): Map<T[K], number> {
	return to_map(list, key, {
		initial: () => start_index++,
		reduce: (first) => (start_index++, first) // duplicate keys keep their first index
	});
}

/** for each element of `list` with a matching `key` in `patched_data`, call `callback` on every other field of the patch */
export function patch<T, K extends keyof T>(
	list: T[],
	patched_data: T[],
	key: K,
	callback: (index: number, record: T, field: string) => void
) {
	const patches = to_map(patched_data, key);
	list.forEach((element, index) => {
		const record = patches.get(element[key]);
		if (record !== undefined) {
			Object.keys(record as object).forEach((field) => {
				if (field !== key) {
					callback(index, record, field);
				}
			});
		}
	});
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

export type RecordCallback<T> = (index: number, record: Partial<T>, fields: string[]) => void;

export class RecordsCallbacks<T extends AnyRecord = AnyRecord> {
	key: string;
	all: T[] = [];
	key2index = new Map<unknown, number>();
	callbacks = new Map<string, RecordCallback<T>>();
	private next_subscription = 0;

	constructor(key = 'uuid') {
		this.key = key;

		this.subscribe((index, record, fields) => {
			fields.forEach((field) => {
				(this.all[index] as AnyRecord)[field] = record[field];
			});
		});
	}

	get keys() {
		return this.key2index.keys();
	}

	/** add records (after removing the current ones if `reset`); a duplicate key keeps its first record */
	with(records: T[], reset = false) {
		if (reset) {
			this.all.length = 0;
			this.key2index.clear();
		}
		// index only the new records, instead of the whole list
		for (const record of records) {
			const key = record[this.key];
			if (!this.key2index.has(key)) {
				this.key2index.set(key, this.all.length);
			}
			this.all.push(record);
		}
		return this;
	}

	subscribe(callback: RecordCallback<T>) {
		const id = String(this.next_subscription++);
		this.callbacks.set(id, callback);
		return () => this.callbacks.delete(id);
	}

	trigger(key: unknown, record: Partial<T>, fields: string[] | null = null) {
		const changed = fields || Object.keys(record);
		const index = this.index_of(key) as number;
		this.callbacks.forEach((callback) => {
			callback(index, record, changed);
		});
	}

	at(index: number) {
		return this.all[index];
	}

	get(key: unknown) {
		return this.all[this.index_of(key) as number];
	}

	index_of(key: unknown) {
		return this.key2index.get(key);
	}
}
