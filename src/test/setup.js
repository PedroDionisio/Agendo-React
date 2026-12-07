import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { act, cleanup } from "@testing-library/react";
import toast from "react-hot-toast";
import { resetDb } from "./db";
import { server } from "./server";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
    key: (index) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  };
}

// O Node 25 tem um localStorage próprio que, sem configuração, não funciona
// e tapa o do jsdom. Nesse caso usa-se um em memória.
if (typeof globalThis.localStorage?.clear !== "function") {
  const storage = createMemoryStorage();
  for (const target of new Set([globalThis, window]))
    Object.defineProperty(target, "localStorage", { value: storage, configurable: true });
}

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  window.matchMedia ??= () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  });
});

beforeEach(() => {
  resetDb();
  localStorage.clear();
});

afterEach(() => {
  act(() => toast.remove());
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
