export const LAYOUT_STORAGE_PREFIX = "vf-layout-v1:";
export const RESIZE_KEYBOARD_STEP = 0.02;
export const RESIZE_KEYBOARD_STEP_LARGE = 0.06;

/**
 * Move the splitter after panel `index`: grow panel `index` by `deltaFraction`
 * and shrink the next panel by the same amount, keeping the pair total and
 * respecting each panel's minimum size in pixels.
 */
export function resizePair(
  sizes: readonly number[],
  index: number,
  deltaFraction: number,
  minSizesPx: readonly number[],
  availablePx: number,
): number[] {
  const next = [...sizes];
  if (index < 0 || index >= sizes.length - 1) return next;
  if (!Number.isFinite(availablePx) || availablePx <= 0) return next;
  if (!Number.isFinite(deltaFraction)) return next;

  const pairTotal = sizes[index] + sizes[index + 1];
  const minFirst = Math.max(0, minSizesPx[index] ?? 0) / availablePx;
  const minSecond = Math.max(0, minSizesPx[index + 1] ?? 0) / availablePx;

  if (pairTotal <= minFirst + minSecond) return next;

  const lower = minFirst;
  const upper = pairTotal - minSecond;
  const first = Math.min(Math.max(sizes[index] + deltaFraction, lower), upper);

  next[index] = first;
  next[index + 1] = pairTotal - first;
  return next;
}

/**
 * Read sizes saved in localStorage. Anything that is not a positive array of
 * the expected length summing to roughly 1 is ignored.
 */
export function parseStoredSizes(
  raw: string | null | undefined,
  count: number,
): number[] | null {
  if (!raw || count < 2) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length !== count) return null;
  if (
    !parsed.every(
      (value) =>
        typeof value === "number" && Number.isFinite(value) && value > 0,
    )
  ) {
    return null;
  }
  const values = parsed as number[];
  const sum = values.reduce((total, value) => total + value, 0);
  if (Math.abs(sum - 1) > 0.02) return null;
  return values.map((value) => value / sum);
}

const memoryFallback = new Map<string, string>();
const listeners = new Set<() => void>();

/** Subscribe to layout changes saved on this browser. */
export function subscribeLayout(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Snapshot of a saved layout for `useSyncExternalStore`. */
export function readStoredLayout(storageKey: string): string {
  try {
    const saved = window.localStorage.getItem(
      LAYOUT_STORAGE_PREFIX + storageKey,
    );
    if (saved !== null) return saved;
  } catch {
    // Storage can be unavailable (private mode); use the memory fallback.
  }
  return memoryFallback.get(storageKey) ?? "";
}

/** Snapshot on the server and during hydration: always the defaults. */
export function readServerLayout(): string {
  return "";
}

/** Save layout sizes for this browser and notify every group using the key. */
export function writeStoredLayout(
  storageKey: string,
  sizes: readonly number[],
) {
  const raw = JSON.stringify(sizes);
  memoryFallback.set(storageKey, raw);
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_PREFIX + storageKey, raw);
  } catch {
    // Saving layout sizes is a convenience, never a requirement.
  }
  listeners.forEach((listener) => listener());
}
