#!/usr/bin/env node
/**
 * generate-parity-matrix.js
 *
 * Checks for exported symbols (functions, classes, types) across the
 * TypeScript, Go, and Dart SDKs and outputs a Markdown feature-parity
 * table.  The table is then embedded in
 * docs/concepts/design-principles.mdx between two sentinel comments so
 * the file can be regenerated idempotently.
 *
 * Usage:
 *   node scripts/generate-parity-matrix.js          # write to doc
 *   node scripts/generate-parity-matrix.js --print  # print to stdout only
 *   node scripts/generate-parity-matrix.js --check  # exit non-zero if doc is stale
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DESIGN_PRINCIPLES_DOC = path.join(
  ROOT,
  "docs",
  "concepts",
  "design-principles.mdx"
);

// ─── sentinel markers ────────────────────────────────────────────────────────
const BEGIN_MARKER = "<!-- PARITY_MATRIX_BEGIN -->";
const END_MARKER = "<!-- PARITY_MATRIX_END -->";

// ─── feature definitions ────────────────────────────────────────────────────
//
// Each entry describes one cross-platform capability.  The `check` object
// maps an SDK identifier to a list of file glob patterns or explicit file
// paths that must contain at least one of the `symbols` exported.
//
// Checks are done with simple regex-based text search so the script has
// zero npm dependencies.

const FEATURES = [
  {
    name: "Address detection (`Detect` / `detectAddress`)",
    description: "Classify a raw string as G, M, or C address",
    checks: {
      ts: {
        files: ["packages/core-ts/src/address/detect.ts"],
        symbols: ["detectAddress", "export function detect"],
      },
      go: {
        files: ["packages/core-go/address/detect.go"],
        symbols: ["func Detect("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/address/detect.dart"],
        symbols: ["detectAddress(", "AddressKind detect"],
      },
    },
  },
  {
    name: "Address parsing (`Parse` / `parse`)",
    description: "Full parse into a typed result with warnings",
    checks: {
      ts: {
        files: ["packages/core-ts/src/address/parse.ts"],
        symbols: ["export function parse"],
      },
      go: {
        files: ["packages/core-go/address/parse.go"],
        symbols: ["func Parse("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/address/parse.dart"],
        symbols: ["ParsedAddress parse(", "ParsedAddress", "export"],
      },
    },
  },
  {
    name: "Address validation (`Validate` / `validate`)",
    description: "Boolean validity check for a Stellar address",
    checks: {
      ts: {
        files: ["packages/core-ts/src/address/validate.ts"],
        symbols: ["export function validate", "export function isValid"],
      },
      go: {
        files: ["packages/core-go/address/validate.go"],
        symbols: ["func Validate(", "func IsValid("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/address/validate.dart"],
        symbols: ["bool validate(", "bool isValid("],
      },
    },
  },
  {
    name: "Muxed address encoding",
    description: "Encode a G-address + uint64 ID into an M-address",
    checks: {
      ts: {
        files: ["packages/core-ts/src/muxed/encode.ts"],
        symbols: ["export function encodeMuxed", "export function encode"],
      },
      go: {
        files: ["packages/core-go/muxed/encode.go"],
        symbols: ["func EncodeMuxed(", "func Encode("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/muxed/encode.dart"],
        symbols: ["encodeMuxed(", "String encode("],
      },
    },
  },
  {
    name: "Muxed address decoding",
    description: "Decode an M-address back to G-address + uint64 ID",
    checks: {
      ts: {
        files: ["packages/core-ts/src/muxed/decode.ts"],
        symbols: ["export function decodeMuxed", "export function decode"],
      },
      go: {
        files: ["packages/core-go/muxed/decode.go"],
        symbols: ["func DecodeMuxed(", "func Decode("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/muxed/decode.dart"],
        symbols: ["decodeMuxed(", "DecodedMuxedAddress decode"],
      },
    },
  },
  {
    name: "Routing extraction (`extractRouting`)",
    description: "Resolve deposit routing ID from address + memo",
    checks: {
      ts: {
        files: ["packages/core-ts/src/routing/extract.ts"],
        symbols: ["export function extractRouting"],
      },
      go: {
        files: ["packages/core-go/routing/extract.go"],
        symbols: ["func ExtractRouting("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/extract.dart"],
        symbols: ["Future<RoutingResult> extractRouting(", "RoutingResult extractRoutingSync("],
      },
    },
  },
  {
    name: "Precision-safe routing ID (`SafeRoutingId`)",
    description: "Lossless uint64 wrapper for JS/Flutter Web",
    checks: {
      ts: {
        files: ["packages/core-ts/src/routing/safeRoutingId.ts"],
        symbols: ["export class SafeRoutingId"],
      },
      go: {
        files: ["packages/core-go/routing/result.go"],
        symbols: ["type RoutingID struct", "func NewRoutingID("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/safe_routing_id.dart"],
        symbols: ["class SafeRoutingId"],
      },
    },
  },
  {
    name: "Routing ID JSON as string",
    description: "routingId serializes as a decimal string, never a raw integer",
    checks: {
      ts: {
        files: ["packages/core-ts/src/routing/safeRoutingId.ts"],
        symbols: ["toJSON()", "toString()"],
      },
      go: {
        files: ["packages/core-go/routing/result.go"],
        symbols: ["MarshalJSON"],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/routing_result.dart"],
        symbols: ["idString", "get idString"],
      },
    },
  },
  {
    name: "Warning system",
    description: "Structured, non-throwing warnings on edge cases",
    checks: {
      ts: {
        files: ["packages/core-ts/src/address/types.ts"],
        symbols: ["WarningCode", "Warning"],
      },
      go: {
        files: ["packages/core-go/address/warnings.go"],
        symbols: ["type Warning struct", "Warn"],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/routing_result.dart"],
        symbols: ["class RoutingWarning"],
      },
    },
  },
  {
    name: "SEP-0029 memo requirement check",
    description: "Flag when a destination account requires a routing memo",
    checks: {
      ts: {
        files: ["packages/core-ts/src/routing/memoRequirement.ts"],
        symbols: ["MISSING_REQUIRED_MEMO", "memoRequirement", "extractRoutingWith"],
      },
      go: {
        files: ["packages/core-go/routing/extract.go"],
        symbols: ["ExtractRoutingWithMemoRequirement(", "WarnMissingRequiredMemo"],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/extract.dart"],
        symbols: ["fetchMemoRequirement", "missingRequiredMemo"],
      },
    },
  },
  {
    name: "Spec test-vector runner",
    description: "Consume vectors.json to validate implementation",
    checks: {
      ts: {
        files: ["packages/core-ts/src/spec"],
        symbols: ["spec", "vectors", "runSpec"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/spec/vectors_test.go"],
        symbols: ["TestVectors", "spec_version"],
      },
      dart: {
        files: ["packages/core-dart/test/spec_runner_test.dart"],
        symbols: ["spec", "vectors"],
      },
    },
  },
  {
    name: "URI / SEP-0007 routing extraction",
    description: "Extract routing info from a SEP-0007 payment URI",
    checks: {
      ts: {
        files: ["packages/core-ts/src/routing/extractFromURI.ts"],
        symbols: ["extractFromURI", "extractRoutingFromURI"],
      },
      go: {
        files: ["packages/core-go/routing/uri.go"],
        symbols: ["func ExtractFromURI(", "func ParseURI("],
      },
      dart: {
        files: ["packages/core-dart/lib/src/routing/uri.dart"],
        symbols: ["extractFromURI", "extractRoutingFromURI"],
      },
    },
  },
  {
    name: "XDR extraction",
    description: "Decode XDR-encoded memo / routing payloads",
    checks: {
      ts: {
        files: ["packages/core-ts/src/xdr"],
        symbols: ["xdr", "extractXdr", "decodeXdr"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/xdr"],
        symbols: ["xdr", "ExtractXDR", "DecodeXDR"],
        directory: true,
      },
      dart: {
        files: ["packages/core-dart/lib/src/xdr"],
        symbols: ["xdr", "extractXdr", "decodeXdr"],
        directory: true,
      },
    },
  },
  {
    name: "SEP-0029 caching",
    description: "Cache memo-requirement lookups to avoid repeated network calls",
    checks: {
      ts: {
        files: ["packages/core-ts/src/sep0029"],
        symbols: ["sep0029", "cache", "MemoRequirementCache"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/sep0029"],
        symbols: ["sep0029", "Cache", "MemoRequirementCache"],
        directory: true,
      },
      dart: {
        files: ["packages/core-dart/lib/src/sep0029"],
        symbols: ["sep0029", "cache", "MemoRequirementCache"],
        directory: true,
      },
    },
  },
  {
    name: "Batch routing",
    description: "Resolve routing for many addresses in a single call",
    checks: {
      ts: {
        files: ["packages/core-ts/src/batch"],
        symbols: ["batch", "extractRoutingBatch", "BatchRouting"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/batch"],
        symbols: ["batch", "ExtractRoutingBatch", "BatchRouting"],
        directory: true,
      },
      dart: {
        files: ["packages/core-dart/lib/src/batch"],
        symbols: ["batch", "extractRoutingBatch", "BatchRouting"],
        directory: true,
      },
    },
  },
  {
    name: "Secret-seed detection",
    description: "Detect and reject secret seeds passed as addresses",
    checks: {
      ts: {
        files: ["packages/core-ts/src/address"],
        symbols: ["isSecretSeed", "SecretSeed", "detectSecretSeed"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/address"],
        symbols: ["IsSecretSeed", "SecretSeed", "DetectSecretSeed"],
        directory: true,
      },
      dart: {
        files: ["packages/core-dart/lib/src/address"],
        symbols: ["isSecretSeed", "SecretSeed", "detectSecretSeed"],
        directory: true,
      },
    },
  },
  {
    name: "CLI entrypoint",
    description: "Command-line interface for routing extraction",
    checks: {
      ts: {
        files: ["packages/core-ts/src/cli"],
        symbols: ["cli", "main", "runCli"],
        directory: true,
      },
      go: {
        files: ["packages/core-go/cmd"],
        symbols: ["main", "cli"],
        directory: true,
      },
      dart: {
        files: ["packages/core-dart/bin"],
        symbols: ["main", "cli"],
        directory: true,
      },
    },
  },
];

// ─── SDK identifiers ─────────────────────────────────────────────────────────
const SDKS = [
  { id: "ts", label: "core-ts" },
  { id: "go", label: "core-go" },
  { id: "dart", label: "core-dart" },
];

// ─── helpers ─────────────────────────────────────────────────────────────────

function readFileSafe(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch (_err) {
    return null;
  }
}

function collectFiles(entry) {
  const results = [];
  for (const rel of entry.files) {
    const abs = path.join(ROOT, rel);
    let stat;
    try {
      stat = fs.statSync(abs);
    } catch (_err) {
      continue;
    }
    if (stat.isDirectory()) {
      const walk = (dir) => {
        for (const name of fs.readdirSync(dir)) {
          const child = path.join(dir, name);
          const childStat = fs.statSync(child);
          if (childStat.isDirectory()) {
            walk(child);
          } else {
            results.push(child);
          }
        }
      };
      walk(abs);
    } else {
      results.push(abs);
    }
  }
  return results;
}

function hasSymbol(entry) {
  const files = collectFiles(entry);
  if (files.length === 0) return false;
  const contents = files
    .map((f) => readFileSafe(f))
    .filter((c) => c !== null)
    .join("\n");
  if (!contents) return false;
  return entry.symbols.some((sym) => contents.includes(sym));
}

function checkFeature(feature, sdkId) {
  const entry = feature.checks[sdkId];
  if (!entry) return false;
  return hasSymbol(entry);
}

// ─── matrix rendering ────────────────────────────────────────────────────────

function renderMatrix() {
  const header = `| Feature | ${SDKS.map((s) => s.label).join(" | ")} |`;
  const separator = `| --- | ${SDKS.map(() => ":---:").join(" | ")} |`;
  const rows = FEATURES.map((feature) => {
    const cells = SDKS.map((sdk) =>
      checkFeature(feature, sdk.id) ? "✅" : "❌"
    );
    return `| ${feature.name} | ${cells.join(" | ")} |`;
  });
  return [header, separator, ...rows].join("\n");
}

function buildDocContent(matrix) {
  return `${BEGIN_MARKER}\n${matrix}\n${END_MARKER}`;
}

function extractCommittedMatrix(docContent) {
  const beginIdx = docContent.indexOf(BEGIN_MARKER);
  const endIdx = docContent.indexOf(END_MARKER);
  if (beginIdx === -1 || endIdx === -1 || endIdx < beginIdx) {
    return null;
  }
  return docContent.slice(beginIdx + BEGIN_MARKER.length, endIdx).trim();
}

// ─── main ────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  const printOnly = args.includes("--print");
  const checkMode = args.includes("--check");

  const matrix = renderMatrix();

  if (printOnly) {
    process.stdout.write(matrix + "\n");
    return;
  }

  const docContent = readFileSafe(DESIGN_PRINCIPLES_DOC);

  if (checkMode) {
    if (docContent === null) {
      console.error(
        `Parity matrix check failed: ${path.relative(ROOT, DESIGN_PRINCIPLES_DOC)} not found.`
      );
      process.exit(1);
    }
    const committed = extractCommittedMatrix(docContent);
    if (committed === null) {
      console.error(
        "Parity matrix check failed: sentinel markers not found in design-principles.mdx."
      );
      process.exit(1);
    }
    if (committed !== matrix) {
      console.error(
        "Parity matrix is out of date. Run `node scripts/generate-parity-matrix.js` to regenerate."
      );
      process.exit(1);
    }
    console.log("Parity matrix is up to date.");
    return;
  }

  if (docContent === null) {
    console.error(
      `Cannot update parity matrix: ${path.relative(ROOT, DESIGN_PRINCIPLES_DOC)} not found.`
    );
    process.exit(1);
  }

  const beginIdx = docContent.indexOf(BEGIN_MARKER);
  const endIdx = docContent.indexOf(END_MARKER);
  if (beginIdx === -1 || endIdx === -1 || endIdx < beginIdx) {
    console.error(
      "Cannot update parity matrix: sentinel markers not found in design-principles.mdx."
    );
    process.exit(1);
  }

  const updated =
    docContent.slice(0, beginIdx) +
    buildDocContent(matrix) +
    docContent.slice(endIdx + END_MARKER.length);

  fs.writeFileSync(DESIGN_PRINCIPLES_DOC, updated, "utf8");
  console.log("Parity matrix updated in design-principles.mdx.");
}

main();
