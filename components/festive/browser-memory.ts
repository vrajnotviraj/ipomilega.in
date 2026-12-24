type Store = "localStorage" | "sessionStorage";

/** Reads a saved value. Null when there is none or the browser blocks storage. */
export function recall(store: Store, key: string) {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
}

/** Saves a value. Does nothing when the browser blocks storage. */
export function remember(store: Store, key: string, value: string) {
  try {
    window[store].setItem(key, value);
  } catch {}
}
