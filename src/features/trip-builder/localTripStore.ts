// Preserve unrecognized legacy rows and read storage again before every mutation.
export function createTripStore<T>(key: string, parse: (value: unknown) => T | null) {
  const server: T[] = [];
  let current: T[] | null = null;
  const listeners = new Set<() => void>();
  function readRaw(): unknown[] {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(value)) throw new Error("Invalid local collection");
    return value;
  }
  function parseRows(rows: unknown[]) { return rows.map(parse).filter((item): item is T => item !== null); }
  function read() { try { return parseRows(readRaw()); } catch { return []; } }
  function emit() { listeners.forEach((listener) => listener()); }
  function onStorage(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    current = read(); emit();
  }
  return {
    getSnapshot() { if (current === null) current = read(); return current; },
    getServerSnapshot() { return server; },
    subscribe(listener: () => void) {
      if (!listeners.size) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => { listeners.delete(listener); if (!listeners.size) window.removeEventListener("storage", onStorage); };
    },
    update(change: (rows: unknown[]) => unknown[]) {
      try {
        const next = change(readRaw());
        localStorage.setItem(key, JSON.stringify(next));
        current = parseRows(next); emit(); return true;
      } catch { return false; }
    },
  };
}
