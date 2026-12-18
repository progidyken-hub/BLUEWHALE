#!/usr/bin/env node
import { parseArgs } from "node:util";
import { extractRoutingFromURI } from "./routing/extractFromURI";
import { extractRouting } from "./routing/extract";
import { stringifyRoutingResult } from "./routing/result";

try {
  const { values } = parseArgs({
    options: {
      dest: { type: "string" },
      memo: { type: "string" },
      type: { type: "string", default: "none" },
      uri: { type: "string" },
      strict: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log("Usage: stellar-route --dest <address> [--memo <value>] [--type <type>] | --uri <SEP-7 URI>");
  } else if (values.uri) {
    if (values.dest) throw new Error("Choose either --dest or --uri");
    const result = extractRoutingFromURI(values.uri);
    console.log(JSON.stringify(result, null, 2));
    if (!result.success) process.exitCode = values.strict ? 2 : 1;
    else if (values.strict && (result.routing.destinationError ||
      result.routing.warnings.some((warning) => warning.severity === "error"))) {
      process.exitCode = 2;
    }
  } else {
    if (!values.dest) throw new Error("--dest is required");
    const result = extractRouting({
      destination: values.dest,
      memoType: values.type ?? "none",
      memoValue: values.memo ?? null,
      sourceAccount: null,
    });
    console.log(stringifyRoutingResult(result, 2));
    if (values.strict && (result.destinationError ||
      result.warnings.some((warning) => warning.severity === "error"))) {
      process.exitCode = 2;
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : "Routing failed.");
  process.exitCode = 1;
}
