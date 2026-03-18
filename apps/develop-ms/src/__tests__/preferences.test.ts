import { beforeEach, describe, expect, it, vi } from 'vitest';

function createStorageMock(): Storage {
  const store = new Map<string, string>();

  return {
    clear: () => {
      store.clear();
    },
    getItem: (key) => {
      return store.get(key) ?? null;
    },
    key: (index) => {
      return [...store.keys()][index] ?? null;
    },
    get length() {
      return store.size;
    },
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  } as Storage;
}

describe('develop-ms preference overrides', () => {
  beforeEach(() => {
    const localStorage = createStorageMock();
    const sessionStorage = createStorageMock();

    vi.stubGlobal('localStorage', localStorage);
    vi.stubGlobal('sessionStorage', sessionStorage);

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: localStorage,
    });
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      value: sessionStorage,
    });
  });

  it('uses workspace as the backend default home path', async () => {
    const { overridesPreferences } = await import('../preferences');

    expect(overridesPreferences.app?.accessMode).toBe('backend');
    expect(overridesPreferences.app?.defaultHomePath).toBe('/workspace');
  });
});
