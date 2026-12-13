/*
 * A small in-memory IndexedDB for tests: enough of the real API for the app's stored data
 * (open with an upgrade step, object stores with an optional keyPath, transactions that complete,
 * get/getAll/put/delete). Requests and transactions settle asynchronously like the real ones,
 * so code awaiting them behaves the same.
 */

class FakeRequest<T> {
  onsuccess: ((event: { target: FakeRequest<T> }) => void) | null = null;
  onerror: ((event: { target: FakeRequest<T> }) => void) | null = null;
  onupgradeneeded: ((event: { target: FakeRequest<T> }) => void) | null = null;
  onblocked: (() => void) | null = null;
  result: T | undefined;
  error: unknown = null;
}

type Store = Map<unknown, unknown>;

class FakeTransaction {
  oncomplete: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;
  error: unknown = null;
  #pending = 0;
  #settled = false;
  constructor(
    private stores: Map<string, Store>,
    private keyPaths: Map<string, string | undefined>,
  ) {}

  objectStore(name: string) {
    const store = this.stores.get(name);
    if (!store) throw new Error(`no object store ${name}`);
    return {
      getAll: () => this.#request(() => [...store.values()]),
      getAllKeys: () => this.#request(() => [...store.keys()]),
      get: (key: unknown) => this.#request(() => store.get(key)),
      put: (value: unknown, key?: unknown) =>
        this.#request(() => {
          const keyPath = this.keyPaths.get(name);
          const at = key ?? (keyPath ? (value as Record<string, unknown>)[keyPath] : undefined);
          store.set(at, value);
          return at;
        }),
      delete: (key: unknown) => this.#request(() => store.delete(key)),
    };
  }

  #request<T>(run: () => T): FakeRequest<T> {
    this.#pending += 1;
    const request = new FakeRequest<T>();
    queueMicrotask(() => {
      try {
        request.result = run();
      } catch (error) {
        request.error = error;
      }
      queueMicrotask(() => {
        if (request.error !== null) this.onerror?.();
        else request.onsuccess?.({ target: request });
        this.#pending -= 1;
        if (this.#pending === 0 && !this.#settled) {
          this.#settled = true;
          queueMicrotask(() => this.oncomplete?.());
        }
      });
    });
    return request;
  }
}

class FakeDatabase {
  stores = new Map<string, Store>();
  keyPaths = new Map<string, string | undefined>();
  objectStoreNames = { contains: (name: string) => this.stores.has(name) };
  createObjectStore(name: string, options: { keyPath?: string } = {}) {
    this.stores.set(name, new Map());
    this.keyPaths.set(name, options.keyPath);
    return {};
  }
  transaction(names: string | string[]) {
    void names;
    return new FakeTransaction(this.stores, this.keyPaths);
  }
  close() {}
}

/** A fresh fake `indexedDB` global (install it with vi.stubGlobal). */
export function fakeIndexedDb() {
  const databases = new Map<string, FakeDatabase>();
  return {
    databases,
    open(name: string) {
      const request = new FakeRequest<FakeDatabase>();
      const fresh = !databases.has(name);
      const db = databases.get(name) ?? new FakeDatabase();
      databases.set(name, db);
      queueMicrotask(() => {
        request.result = db;
        if (fresh) request.onupgradeneeded?.({ target: request });
        request.onsuccess?.({ target: request });
      });
      return request;
    },
  };
}
