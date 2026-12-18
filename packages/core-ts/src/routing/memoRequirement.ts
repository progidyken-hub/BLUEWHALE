import type { MemoRequirementFetcher, RoutingInput, RoutingResult } from "./types";
import { extractRouting } from "./extract";
import { RFC1035_LABEL, TRAILING_SLASH } from "../patterns";

const DEFAULT_HORIZON_URL = "https://horizon.stellar.org";

/**
 * Validates domain format conforming to RFC 1035 rules (Issue #293).
 */
export function isValidRfc1035Domain(domain: string): boolean {
  if (!domain || domain.length > 253) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;

  return labels.every((label) => RFC1035_LABEL.test(label));
}

export type MemoRequirement = {
  required: boolean;
};

export interface StellarTomlResolverOptions {
  allowHttp?: boolean;
  timeoutMs?: number;
  signal?: AbortSignal;
  pinnedCertFingerprints?: string[];
}

function decodeDataValue(value: unknown): boolean {
  if (value === "1" || value === 1 || value === true) return true;
  if (typeof value !== "string") return false;
  try {
    return atob(value) === "1";
  } catch {
    return false;
  }
}

/** Fetches the SEP-0029 memo requirement from a Horizon account response. */
export async function fetchMemoRequirement(
  baseAccount: string,
  fetchImpl: typeof fetch = fetch,
  horizonUrl = DEFAULT_HORIZON_URL,
  options?: StellarTomlResolverOptions
): Promise<boolean> {
  // Enforce strict HTTPS (Issue #292)
  if (!options?.allowHttp && !horizonUrl.startsWith("https://")) {
    throw new Error("SEP-0029 requires strict HTTPS protocol for resolver endpoint");
  }
  if (options?.pinnedCertFingerprints?.length) {
    throw new Error("Certificate pinning is not supported by standard fetch");
  }
  const controller = new AbortController();
  const external = options?.signal;
  const abort = () => controller.abort(external?.reason);
  if (external?.aborted) abort();
  else external?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 5000);
  try {
    const response = await fetchImpl(
      `${horizonUrl.replace(TRAILING_SLASH, "")}/accounts/${encodeURIComponent(baseAccount)}`,
      { signal: controller.signal },
    );
    if (response.status === 404) return false;
    if (!response.ok) throw new Error(`Horizon returned HTTP ${response.status}`);
    const account = (await response.json()) as { data?: Record<string, unknown> };
    return decodeDataValue(account.data?.["config.memo_required"]) ||
      decodeDataValue(account.data?.["config.requiring_memo"]);
  } finally {
    clearTimeout(timer);
    external?.removeEventListener("abort", abort);
  }
}

/**
 * Performs normal routing extraction and optionally checks SEP-0029 account data.
 * A failed network lookup is treated as unknown and does not block parsing.
 */
export async function extractRoutingAsync(
  input: RoutingInput,
  requirementFetcher: MemoRequirementFetcher = fetchMemoRequirement,
  onLookupError?: (error: unknown) => void
): Promise<RoutingResult> {
  const result = extractRouting(input);
  if (!result.destinationBaseAccount || result.routingId !== null || result.destinationError) {
    return result;
  }

  try {
    if (await requirementFetcher(result.destinationBaseAccount)) {
      result.warnings = [
        ...result.warnings,
        {
          code: "MISSING_REQUIRED_MEMO",
          severity: "error",
          message: "Destination account requires a memo, but no routing ID was provided.",
        },
      ];
    }
  } catch (error) {
    onLookupError?.(error);
  }
  return result;
}
