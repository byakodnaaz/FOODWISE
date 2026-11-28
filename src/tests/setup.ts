import { vi } from 'vitest';

const store = new Map<string, string>();
const mockStorage: Storage = {
  get length() {
    return store.size;
  },
  clear: () => store.clear(),
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  key: (idx: number) => Array.from(store.keys())[idx] ?? null,
  removeItem: (k: string) => {
    store.delete(k);
  },
  setItem: (k: string, v: string) => {
    store.set(k, String(v));
  },
};

Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', { value: mockStorage, configurable: true });
  window.scrollTo = vi.fn();
}

globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
  const url = typeof input === 'string' ? input : input.toString();
  if (url.includes('/api/health')) {
    return new Response(
      JSON.stringify({ ok: true, geminiConfigured: false, sarvamConfigured: false, supabaseConfigured: false, mode: 'local' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
  return new Response(JSON.stringify({ ok: true, items: [], results: [], days: [], recipes: [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}) as unknown as typeof fetch;
