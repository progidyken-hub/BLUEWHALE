import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { decodeStrKey, extractRouting } from "../src/index";

interface NonDestinationVector {
  name: string;
  prefix: string;
  strKey: string;
  expectedDecodeError: string;
  expectedExtractRoutingError: string;
  mustNotReflectInput?: boolean;
}

interface NonDestinationVectorFile {
  vectors: NonDestinationVector[];
}

const vectorPath = join(
  __dirname,
  "..",
  "..",
  "spec",
  "vectors",
  "non-destination-strkeys.json",
);

const { vectors } = JSON.parse(
  readFileSync(vectorPath, "utf8"),
) as NonDestinationVectorFile;

describe("non-destination SEP-0023 StrKey vectors", () => {
  it("covers all non-destination prefixes", () => {
    const prefixes = new Set(vectors.map((v) => v.prefix));
    expect(prefixes).toEqual(new Set(["S", "T", "X", "P", "L"]));
  });

  for (const vector of vectors) {
    it(`${vector.name}: decodeStrKey rejects with ${vector.expectedDecodeError}`, () => {
      let error: unknown;
      try {
        decodeStrKey(vector.strKey);
      } catch (e) {
        error = e;
      }
      expect(error).toBeDefined();
      const message = error instanceof Error ? error.message : String(error);
      expect(message).toContain(vector.expectedDecodeError);
      if (vector.mustNotReflectInput) {
        expect(message).not.toContain(vector.strKey);
      }
    });

    it(`${vector.name}: extractRouting rejects with ${vector.expectedExtractRoutingError}`, () => {
      let error: unknown;
      try {
        extractRouting(vector.strKey);
      } catch (e) {
        error = e;
      }
      expect(error).toBeDefined();
      const message = error instanceof Error ? error.message : String(error);
      expect(message).toContain(vector.expectedExtractRoutingError);
      if (vector.mustNotReflectInput) {
        expect(message).not.toContain(vector.strKey);
      }
    });
  }
});
