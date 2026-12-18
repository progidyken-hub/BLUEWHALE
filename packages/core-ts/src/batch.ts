import { extractRouting } from "./routing/extract";
import type { RoutingInput } from "./routing/types";
import { BluewhaleError, BluewhaleErrorCode } from "./errors";
import type { DepositDestination } from "./types";
import type { RawOperation } from "./types";

/**
 * Result of parsing a single operation within a batch.
 *
 * Exactly one of `result` or `error` is populated depending on `success`.
 */
export type DepositBatchItem =
  | { success: true; index: number; result: DepositDestination }
  | { success: false; index: number; error: BluewhaleError };

/**
 * Parse a batch of raw operations into deposit destinations.
 *
 * Errors are aggregated per item rather than aborting the whole batch on the
 * first failure: the returned array always has one entry per input operation,
 * preserving input order.
 *
 * @param operations Raw operations to parse.
 * @param parse Single-operation parser used for each entry.
 */
export function parseDepositBatch(
  operations: RawOperation[],
  parse: (operation: RawOperation) => DepositDestination,
): DepositBatchItem[] {
  const results: DepositBatchItem[] = new Array(operations.length);

  for (let i = 0; i < operations.length; i++) {
    try {
      results[i] = { success: true, index: i, result: parse(operations[i]) };
    } catch (err) {
      const error =
        err instanceof BluewhaleError
          ? err
          : new BluewhaleError(
              // Fall back to a generic code for unexpected failures.
              BluewhaleErrorCode.Unknown,
              err instanceof Error ? err.message : String(err),
            );
      results[i] = { success: false, index: i, error };
    }
  }

  return results;
}

/** Extract routing while preserving input order and summarizing the results. */
export function extractRoutingBatch(inputs: readonly RoutingInput[]) {
  const items = inputs.map((input) => extractRouting(input));
  const summary = { total: items.length, routable: 0, unroutable: 0, withWarnings: 0, withErrors: 0 };
  for (const item of items) {
    if (item.destinationError) summary.unroutable++;
    else summary.routable++;
    if (item.warnings.length) summary.withWarnings++;
    if (item.destinationError || item.warnings.some((warning) => warning.severity === "error")) {
      summary.withErrors++;
    }
  }
  return { items, summary };
}
