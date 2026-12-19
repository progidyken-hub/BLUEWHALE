import { isValidRfc1035Domain } from "../routing/memoRequirement";

/** Default time a fetched stellar.toml stays fresh: 15 minutes. */
export const DEFAULT_STELLAR_TOML_TTL_MS = 15 * 60 * 1000;

export interface StellarTomlCacheOptions {
  /**
   * How long a fetched stellar.toml is reused when the response carries no
   * usable `Cache-Control: max-age`. Defaults to 15 minutes.
   */
  ttlMs?: number;
  maxEntries?: number;
  maxBodyBytes?: number;
  /**
   * Honour the response's `Cache-Control` header: `max-age` replaces
   * `ttlMs`, and `no-store` / `no-cache` / `max-age=0` disable caching for
   * that response. Defaults to true.
   */
  respectCacheControl?: boolean;
  /** Fetch implementation; defaults to the global `fetch`. */
  fetch?: typeof fetch;
  /** Clock in milliseconds; defaults to `Date.now`. Injectable for tests. */
  now?: () => number;
}

export interface StellarTomlGetOptions {
  /** Aborts the network request. A cache hit returns without fetching. */
  signal?: AbortSignal;
}

interface Entry {
  controller: AbortController;
  waiters: number;
  /** The in-flight or settled fetch. Concurrent callers share it. */
  value: Promise<string>;
  /** Epoch ms after which the entry is stale; Infinity while in flight. */
  expiresAt: number;
}

/**
 * In-memory cache of SEP-1 `stellar.toml` files keyed by home domain, so a
 * burst of deposits to the same anchor does one network round trip instead of
 * one per deposit.
 *
 * Entries stay fresh for `ttlMs` (15 minutes by default), or for the
 * response's `Cache-Control: max-age` when present. Concurrent lookups for a
 * domain share one request, and failed requests are never cached.
 *
 * Create one instance and share it; nothing is cached at module scope.
 */
export class StellarTomlCache {
  private readonly entries = new Map<string, Entry>();
  private readonly ttlMs: number;
  private readonly maxEntries: number;
  private readonly maxBodyBytes: number;
  private hits = 0;
  private misses = 0;
  private readonly respectCacheControl: boolean;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;

  constructor(options: StellarTomlCacheOptions = {}) {
    const ttlMs = options.ttlMs ?? DEFAULT_STELLAR_TOML_TTL_MS;
    if (!Number.isFinite(ttlMs) || ttlMs < 0) {
      throw new RangeError(`ttlMs must be a finite, non-negative number, got ${ttlMs}`);
    }
    this.maxEntries = options.maxEntries ?? 500;
    if (!Number.isSafeInteger(this.maxEntries) || this.maxEntries < 1) {
      throw new RangeError("maxEntries must be a positive safe integer");
    }
    this.maxBodyBytes = options.maxBodyBytes ?? 100 * 1024;
    if (!Number.isSafeInteger(this.maxBodyBytes) || this.maxBodyBytes < 1) {
      throw new RangeError("maxBodyBytes must be a positive safe integer");
    }
    this.ttlMs = ttlMs;
    this.respectCacheControl = options.respectCacheControl ?? true;
    this.fetchImpl = options.fetch ?? ((input, init) => fetch(input, init));
    this.now = options.now ?? Date.now;
  }

  /** Number of cached or in-flight domains, including stale ones. */
  get size(): number {
    return this.entries.size;
  }

  /**
   * Returns the stellar.toml text for `domain`, from cache when fresh,
   * otherwise from `https://<domain>/.well-known/stellar.toml`.
   */
  get(domain: string, options: StellarTomlGetOptions = {}): Promise<string> {
    if (options.signal?.aborted) return Promise.reject(options.signal.reason);
    const key = domain.toLowerCase();
    if (!isValidRfc1035Domain(key)) {
      return Promise.reject(new Error(`Invalid stellar.toml home domain: "${domain}"`));
    }

    const cached = this.entries.get(key);
    if (cached && cached.expiresAt > this.now()) {
      this.hits++;
      this.entries.delete(key);
      this.entries.set(key, cached);
      return this.wait(key, cached, options.signal);
    }

    this.misses++;
    const controller = new AbortController();
    const entry: Entry = { controller, waiters: 0, value: Promise.resolve(""), expiresAt: Infinity };
    entry.value = this.load(key, controller.signal).then(
      ({ text, ttlMs }) => {
        // Only touch the map if this entry was not invalidated meanwhile.
        if (this.entries.get(key) === entry) {
          if (ttlMs > 0) entry.expiresAt = this.now() + ttlMs;
          else this.entries.delete(key);
        }
        return text;
      },
      (error: unknown) => {
        if (this.entries.get(key) === entry) this.entries.delete(key);
        throw error;
      },
    );
    this.entries.delete(key);
    this.entries.set(key, entry);
    while (this.entries.size > this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
    return this.wait(key, entry, options.signal);
  }

  getStats(): { hits: number; misses: number; size: number } {
    return { hits: this.hits, misses: this.misses, size: this.size };
  }

  pruneExpired(): number {
    const now = this.now();
    let removed = 0;
    for (const [key, entry] of this.entries) {
      if (entry.expiresAt <= now && this.entries.delete(key)) removed++;
    }
    return removed;
  }

  private wait(key: string, entry: Entry, signal?: AbortSignal): Promise<string> {
    entry.waiters++;
    return new Promise((resolve, reject) => {
      let finished = false;
      const finish = () => {
        if (finished) return false;
        finished = true;
        entry.waiters--;
        signal?.removeEventListener("abort", abort);
        return true;
      };
      const abort = () => {
        if (!finish()) return;
        if (entry.waiters === 0 && entry.expiresAt === Infinity) {
          if (this.entries.get(key) === entry) this.entries.delete(key);
          entry.controller.abort();
        }
        reject(signal?.reason);
      };
      entry.value.then(
        (text) => { if (finish()) resolve(text); },
        (error: unknown) => { if (finish()) reject(error); },
      );
      if (signal?.aborted) abort();
      else signal?.addEventListener("abort", abort, { once: true });
    });
  }

  /** Drops the cached entry for `domain`, or every entry when omitted. */
  invalidate(domain?: string): void {
    if (domain === undefined) this.entries.clear();
    else this.entries.delete(domain.toLowerCase());
  }

  private async load(domain: string, signal?: AbortSignal): Promise<{ text: string; ttlMs: number }> {
    const response = await this.fetchImpl(`https://${domain}/.well-known/stellar.toml`, { signal });
    if (!response.ok) {
      throw new Error(
        `Failed to fetch stellar.toml from "${domain}": ${response.status} ${response.statusText}`,
      );
    }
    const length = Number(response.headers?.get("content-length"));
    if (length > this.maxBodyBytes) {
      await response.body?.cancel();
      throw new RangeError("stellar.toml exceeds maxBodyBytes");
    }
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let text = "";
    if (reader) {
      let bytes = 0;
      try {
        for (;;) {
          const chunk = await reader.read();
          if (chunk.done) break;
          bytes += chunk.value.byteLength;
          if (bytes > this.maxBodyBytes) {
            await reader.cancel();
            throw new RangeError("stellar.toml exceeds maxBodyBytes");
          }
          text += decoder.decode(chunk.value, { stream: true });
        }
        text += decoder.decode();
      } finally {
        reader.releaseLock();
      }
    }

    let ttlMs = this.ttlMs;
    if (this.respectCacheControl) {
      const fromHeader = cacheControlTtlMs(response.headers?.get("cache-control") ?? null);
      if (fromHeader !== undefined) ttlMs = fromHeader;
    }
    return { text, ttlMs };
  }
}

/**
 * Freshness lifetime, in milliseconds, that a `Cache-Control` header grants a
 * private cache: 0 for `no-store` / `no-cache`, `max-age` seconds otherwise,
 * or undefined when the header says nothing usable.
 */
export function cacheControlTtlMs(header: string | null): number | undefined {
  if (!header) return undefined;

  let maxAge: number | undefined;
  for (const raw of header.split(",")) {
    const [name, value] = raw.trim().split("=", 2);
    const directive = name.toLowerCase();
    if (directive === "no-store" || directive === "no-cache") return 0;
    if (directive === "max-age" && maxAge === undefined && value !== undefined) {
      const unquoted = value.trim().replace(/^"(.*)"$/, "$1");
      if (/^\d+$/.test(unquoted)) maxAge = Number(unquoted) * 1000;
    }
  }
  return maxAge;
}
