export class XdrReader {
  private offset = 0;

  constructor(private readonly bytes: Uint8Array) {}

  fixed(length: number): Uint8Array {
    const end = this.offset + length;
    if (end > this.bytes.length) throw new RangeError("Truncated XDR envelope");
    const value = this.bytes.subarray(this.offset, end);
    this.offset = end;
    return value;
  }

  uint(): number {
    const bytes = this.fixed(4);
    return new DataView(bytes.buffer, bytes.byteOffset, 4).getUint32(0);
  }

  count(max: number): number {
    const count = this.uint();
    if (count > max) throw new RangeError("XDR count exceeds its limit");
    return count;
  }

  opaque(max: number): Uint8Array {
    const length = this.count(max);
    const value = this.fixed(length);
    this.fixed((4 - length % 4) % 4);
    return value;
  }

  finish(): void {
    if (this.offset !== this.bytes.length) throw new Error("Unexpected trailing XDR data");
  }
}
