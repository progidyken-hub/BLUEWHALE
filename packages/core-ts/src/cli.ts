#!/usr/bin/env node
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { extractRoutingFromURI } from "./routing/extractFromURI";
import { extractRouting, filterBySeverity } from "./routing/extract";
import type { RoutingInput, RoutingResult } from "./routing/types";
import { stringifyRoutingResult } from "./routing/result";

async function run(): Promise<void> {
  const { values } = parseArgs({
    options: {
      dest: { type: "string" },
      memo: { type: "string" },
      type: { type: "string", default: "none" },
      uri: { type: "string" },
      stdin: { type: "boolean" },
      version: { type: "boolean", short: "v" },
      "min-severity": { type: "string" },
      strict: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log("Usage: stellar-route (--dest <address> [--memo <value>] [--type <type>] | --uri <SEP-7 URI> | --stdin) [--strict] [--min-severity <info|warn|error>]");
    console.log("       stellar-route --version");
    return;
  }
  if (values.version) {
    const require = createRequire(process.argv[1]);
    console.log(require("../package.json").version);
    return;
  }
  const min = values["min-severity"];
  if (min !== undefined && min !== "info" && min !== "warn" && min !== "error") {
    throw new Error("--min-severity requires info, warn, or error");
  }
  if ([values.dest, values.uri, values.stdin].filter(Boolean).length !== 1) {
    throw new Error("Specify exactly one of --dest, --uri, or --stdin");
  }
  function prepare(result: RoutingResult): RoutingResult {
    if (values.strict && (result.destinationError ||
      result.warnings.some((warning) => warning.severity === "error"))) {
      process.exitCode = 2;
    }
    result.warnings = filterBySeverity(result.warnings, min);
    return result;
  }
  if (values.stdin) {
    const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
    for await (const line of lines) {
      if (line.trim() === "") continue;
      try {
        const input = JSON.parse(line) as RoutingInput;
        console.log(stringifyRoutingResult(prepare(extractRouting(input))));
      } catch {
        console.log(JSON.stringify({ error: "Invalid routing input" }));
        process.exitCode = values.strict ? 2 : 1;
      }
    }
  } else if (values.uri) {
    const result = extractRoutingFromURI(values.uri);
    if (result.success) prepare(result.routing);
    console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exitCode = values.strict ? 2 : 1;
  } else {
    if (!values.dest) throw new Error("--dest is required");
    const result = extractRouting({
      destination: values.dest,
      memoType: values.type ?? "none",
      memoValue: values.memo ?? null,
      sourceAccount: null,
    });
    console.log(stringifyRoutingResult(prepare(result), 2));
  }
}

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Routing failed.");
  process.exitCode = 1;
});
