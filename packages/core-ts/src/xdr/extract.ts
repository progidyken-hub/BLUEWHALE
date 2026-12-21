import { extractRouting } from "../routing/extract";
import type { RoutingResult } from "../routing/types";
import { encodeAccountId, encodeMuxedAccount } from "../strkey/index";
import { XdrReader } from "./reader";

function account(reader: XdrReader, muxed = true): string {
  const kind = reader.uint();
  if (kind === 0) return encodeAccountId(reader.fixed(32));
  if (kind !== 256 || !muxed) throw new Error("Unsupported XDR account type");
  const id = reader.fixed(8);
  const payload = new Uint8Array(40);
  payload.set(reader.fixed(32));
  payload.set(id, 32);
  return encodeMuxedAccount(payload);
}

function asset(reader: XdrReader): void {
  const kind = reader.uint();
  if (kind === 0) return;
  if (kind !== 1 && kind !== 2) throw new Error("Unsupported XDR asset type");
  reader.fixed(kind === 1 ? 4 : 12);
  account(reader, false);
}

function signatures(reader: XdrReader): void {
  for (let i = reader.count(20); i > 0; i--) {
    reader.fixed(4);
    reader.opaque(64);
  }
}

function preconditions(reader: XdrReader, v0: boolean): void {
  const kind = reader.count(v0 ? 1 : 2);
  if (kind === 1) reader.fixed(16);
  if (kind !== 2) return;
  if (reader.count(1)) reader.fixed(16);
  if (reader.count(1)) reader.fixed(8);
  if (reader.count(1)) reader.fixed(8);
  reader.fixed(12);
  for (let i = reader.count(2); i > 0; i--) {
    const signerType = reader.count(3);
    reader.fixed(32);
    if (signerType === 3) reader.opaque(64);
  }
}

function transaction(reader: XdrReader, v0: boolean): RoutingResult[] {
  const source = v0 ? encodeAccountId(reader.fixed(32)) : account(reader);
  reader.fixed(12);
  preconditions(reader, v0);
  const memoType = ["none", "text", "id", "hash", "return"][reader.count(4)];
  let memoValue: string | null = null;
  if (memoType === "text") memoValue = new TextDecoder().decode(reader.opaque(28));
  if (memoType === "id") {
    const id = reader.fixed(8);
    memoValue = new DataView(id.buffer, id.byteOffset, 8).getBigUint64(0).toString();
  }
  if (memoType === "hash" || memoType === "return") {
    memoValue = Array.from(reader.fixed(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  const payments: RoutingResult[] = [];
  for (let i = reader.count(100); i > 0; i--) {
    const sourceAccount = reader.count(1) ? account(reader) : source;
    const kind = reader.uint();
    let destination: string;
    switch (kind) {
      case 0:
        destination = account(reader, false);
        reader.fixed(8);
        break;
      case 1:
        destination = account(reader);
        asset(reader);
        reader.fixed(8);
        break;
      case 2:
      case 13:
        asset(reader);
        reader.fixed(8);
        destination = account(reader);
        asset(reader);
        reader.fixed(8);
        for (let j = reader.count(5); j > 0; j--) asset(reader);
        break;
      default:
        throw new Error("Unsupported XDR operation type");
    }
    payments.push(extractRouting({ destination, sourceAccount, memoType, memoValue }));
  }
  reader.count(0); // Transaction extension
  signatures(reader);
  return payments;
}

/** Extract payment routing from a base64 Stellar transaction envelope. */
export function extractRoutingFromXDR(base64Envelope: string): RoutingResult[] {
  if (base64Envelope.length > 256 * 1024) throw new RangeError("XDR envelope exceeds 256 KiB");
  const reader = new XdrReader(Uint8Array.from(atob(base64Envelope.trim()), (char) => char.charCodeAt(0)));
  const envelopeType = reader.uint();
  let results: RoutingResult[];
  if (envelopeType === 0 || envelopeType === 2) {
    results = transaction(reader, envelopeType === 0);
  } else if (envelopeType === 5) {
    account(reader);
    reader.fixed(8);
    if (reader.uint() !== 2) throw new Error("Unsupported fee bump transaction type");
    results = transaction(reader, false);
    reader.count(0);
    signatures(reader);
  } else {
    throw new Error("Unsupported XDR envelope type");
  }
  reader.finish();
  return results;
}
