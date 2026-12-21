/** Bounded LRU interner for short strings that recur in payment streams. */
export class StringInterner {
  private readonly table = new Map<string, string>();

  constructor(private readonly maxEntries = 512) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) {
      throw new RangeError("maxEntries must be a positive safe integer");
    }
  }

  intern(value: string): string {
    if (value === "") return value;
    const cached = this.table.get(value);
    if (cached !== undefined) this.table.delete(value);
    const result = cached ?? value;
    this.table.set(value, result);
    if (this.table.size > this.maxEntries) {
      const leastRecent = this.table.keys().next().value;
      if (leastRecent !== undefined) this.table.delete(leastRecent);
    }
    return result;
  }

  get size(): number {
    return this.table.size;
  }

  has(value: string): boolean {
    return this.table.has(value);
  }

  clear(): void {
    this.table.clear();
  }
}

const defaultInterner = new StringInterner();

export const internAssetString = (value: string): string => defaultInterner.intern(value);
export const internTableSize = (): number => defaultInterner.size;
export const clearInternTable = (): void => defaultInterner.clear();
