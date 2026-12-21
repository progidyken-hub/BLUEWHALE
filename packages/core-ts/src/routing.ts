import { encodeAccountId } from "./strkey/index";
import { decodeStrKey } from "./strkey/decode";
import { BluewhaleError, BluewhaleErrorCode } from "./errors";

import type { DepositDestination } from "./types";

export type { DepositDestination, DepositRoute } from "./types";

export interface ParseConfig {
  /**
   * When true, the parsed destination record (including deeply nested memo
   * and route objects) is recursively frozen with `Object.freeze`.
   */
  immutable?: boolean;
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (Object.isFrozen(value)) {
    return value;
  }
  Object.freeze(value);
  for (const key of Object.keys(value as Record<string, unknown>)) {
    deepFreeze((value as Record<string, unknown>)[key]);
  }
  return value;
}

export function parseDepositDestination(
  input: string,
  config: ParseConfig = {},
): DepositDestination {
  const parsed = parseRaw(input);
  return config.immutable ? deepFreeze(parsed) : parsed;
}

function parseRaw(input: string): DepositDestination {
  const result = decodeStrKey(input.trim(), { allowLowercase: true });
  if (result.ok && result.kind === "G") return { address: result.address };
  if (result.ok && result.kind === "M") {
    const { payload } = result;
    const id = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
    return {
      address: result.address,
      baseG: encodeAccountId(payload.subarray(0, 32)),
      muxedId: id.getBigUint64(32),
    };
  }
  throw new BluewhaleError(BluewhaleErrorCode.InvalidChecksum, "Invalid deposit destination");
}
