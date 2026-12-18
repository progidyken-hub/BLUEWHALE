import { describe, expect, it } from "vitest";
import { decodeStrKey } from "../strkey/decode";
import { parse } from "../address/parse";
import { extractRouting } from "../routing/extract";
import { extractRoutingFromURI } from "../routing/extractFromURI";
import { encodeMuxed } from "../muxed/encode";
import { decodeMuxed } from "../muxed/decode";

const account = "GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI";
const seed = Number(process.env.FC_SEED ?? 123456789);

function generator() {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
}

describe(`routing properties (seed ${seed})`, () => {
  it("handles arbitrary string inputs without throwing", () => {
    const next = generator();
    const string = () => Array.from({ length: next() % 80 }, () =>
      String.fromCharCode(next() >>> 16)).join("");
    for (let i = 0; i < 200; i++) {
      const destination = string();
      const memoType = string();
      const memoValue = string();
      expect(() => decodeStrKey(destination)).not.toThrow();
      expect(() => extractRouting({ destination, memoType, memoValue, sourceAccount: null })).not.toThrow();
    }
  });

  it("round-trips uint64 muxed IDs", () => {
    const next = generator();
    const ids = [0n, 2n ** 53n + 1n, 2n ** 64n - 1n];
    for (let i = 0; i < 100; i++) ids.push((BigInt(next()) << 32n) | BigInt(next()));
    for (const id of ids) {
      const muxed = encodeMuxed(account, id);
      expect(decodeMuxed(muxed)).toEqual({ baseG: account, id });
      expect(parse(muxed)).toMatchObject({ kind: "M", muxedId: id });
    }
  });

  it("omits sensitive URI parameters from unsupported-operation errors", () => {
    const next = generator();
    for (let i = 0; i < 50; i++) {
      const signature = `secret-signature-${next()}`;
      const memo = `secret-memo-${next()}`;
      const result = extractRoutingFromURI(`web+stellar:tx?signature=${signature}&memo=${memo}`);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).not.toContain(signature);
        expect(result.error).not.toContain(memo);
      }
    }
  });
});
