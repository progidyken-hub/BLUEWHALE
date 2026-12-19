import { useCallback } from 'react';
import { parse, extractRouting } from '@redishfish/bluewhale-core';

export type BluewhaleValidationErrorKind =
  | 'invalidChecksum'
  | 'contractAddress'
  | 'secretSeed'
  | 'invalidFormat';

export type BluewhaleValidationMessages = Partial<Record<BluewhaleValidationErrorKind, string>>;

export interface UseBluewhaleValidationOptions {
  messages?: BluewhaleValidationMessages;
  /** Backwards-compatible single fallback message. */
  message?: string;
}

const DEFAULT_MESSAGES: Record<BluewhaleValidationErrorKind, string> = {
  invalidChecksum: 'Invalid address checksum. Please verify the address and try again.',
  contractAddress: 'Contract addresses (C...) are not supported here. Please enter a valid account address.',
  secretSeed: 'Secret seeds (S...) must not be entered. Please use your public address instead.',
  invalidFormat: 'Invalid address format.',
};

function resolveMessages(options?: UseBluewhaleValidationOptions): Record<BluewhaleValidationErrorKind, string> {
  const fallback = options?.message;
  const custom = options?.messages ?? {};
  return {
    invalidChecksum: custom.invalidChecksum ?? fallback ?? DEFAULT_MESSAGES.invalidChecksum,
    contractAddress: custom.contractAddress ?? fallback ?? DEFAULT_MESSAGES.contractAddress,
    secretSeed: custom.secretSeed ?? fallback ?? DEFAULT_MESSAGES.secretSeed,
    invalidFormat: custom.invalidFormat ?? fallback ?? DEFAULT_MESSAGES.invalidFormat,
  };
}

export function useBluewhaleValidation(options?: UseBluewhaleValidationOptions | string) {
  const normalizedOptions: UseBluewhaleValidationOptions | undefined =
    typeof options === 'string' ? { message: options } : options;

  const validate = useCallback(
    (value: string): true | string => {
      const messages = resolveMessages(normalizedOptions);
      const trimmedAddress = (value ?? '').trim();

      if (!trimmedAddress) {
        return messages.invalidFormat;
      }

      // Reject secret seeds (S...) case-insensitively before parsing.
      if (trimmedAddress.toUpperCase().startsWith('S')) {
        return messages.secretSeed;
      }

      // Reject contract addresses (C...) case-insensitively, including lowercase c...
      if (trimmedAddress.toUpperCase().startsWith('C')) {
        return messages.contractAddress;
      }

      try {
        const parsed = parse(trimmedAddress);
        const routing = extractRouting(parsed);
        if (!routing) {
          return messages.invalidFormat;
        }
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message.toLowerCase() : '';
        if (message.includes('checksum')) {
          return messages.invalidChecksum;
        }
        return messages.invalidFormat;
      }
    },
    [normalizedOptions],
  );

  return { validate };
}

export type BluewhaleMemoType = 'MEMO_ID' | 'MEMO_TEXT' | 'MEMO_HASH' | 'MEMO_RETURN';

export interface UseBluewhaleMemoValidationOptions {
  messages?: Partial<Record<BluewhaleMemoType, string>>;
  message?: string;
}

const UINT64_MAX = 18446744073709551615n;
const MEMO_TEXT_MAX_BYTES = 28;
const MEMO_HASH_LENGTH = 64;
const HEX_REGEX = /^[0-9a-fA-F]+$/;

const DEFAULT_MEMO_MESSAGES: Record<BluewhaleMemoType, string> = {
  MEMO_ID: 'Memo ID must be a valid uint64 value.',
  MEMO_TEXT: 'Memo text must be 28 UTF-8 bytes or fewer.',
  MEMO_HASH: 'Memo hash must be a 64-character hex string.',
  MEMO_RETURN: 'Memo return must be a 64-character hex string.',
};

function resolveMemoMessages(options?: UseBluewhaleMemoValidationOptions): Record<BluewhaleMemoType, string> {
  const fallback = options?.message;
  const custom = options?.messages ?? {};
  return {
    MEMO_ID: custom.MEMO_ID ?? fallback ?? DEFAULT_MEMO_MESSAGES.MEMO_ID,
    MEMO_TEXT: custom.MEMO_TEXT ?? fallback ?? DEFAULT_MEMO_MESSAGES.MEMO_TEXT,
    MEMO_HASH: custom.MEMO_HASH ?? fallback ?? DEFAULT_MEMO_MESSAGES.MEMO_HASH,
    MEMO_RETURN: custom.MEMO_RETURN ?? fallback ?? DEFAULT_MEMO_MESSAGES.MEMO_RETURN,
  };
}

export function useBluewhaleMemoValidation(
  memoType: BluewhaleMemoType,
  options?: UseBluewhaleMemoValidationOptions | string,
) {
  const normalizedOptions: UseBluewhaleMemoValidationOptions | undefined =
    typeof options === 'string' ? { message: options } : options;

  const validate = useCallback(
    (value: string): true | string => {
      const messages = resolveMemoMessages(normalizedOptions);
      const trimmed = (value ?? '').trim();

      if (!trimmed) {
        return true;
      }

      switch (memoType) {
        case 'MEMO_ID': {
          if (!/^\d+$/.test(trimmed)) {
            return messages.MEMO_ID;
          }
          try {
            const parsed = BigInt(trimmed);
            if (parsed < 0n || parsed > UINT64_MAX) {
              return messages.MEMO_ID;
            }
          } catch {
            return messages.MEMO_ID;
          }
          return true;
        }
        case 'MEMO_TEXT': {
          const bytes = new TextEncoder().encode(trimmed).length;
          if (bytes > MEMO_TEXT_MAX_BYTES) {
            return messages.MEMO_TEXT;
          }
          return true;
        }
        case 'MEMO_HASH':
        case 'MEMO_RETURN': {
          if (trimmed.length !== MEMO_HASH_LENGTH || !HEX_REGEX.test(trimmed)) {
            return messages[memoType];
          }
          return true;
        }
        default:
          return true;
      }
    },
    [memoType, normalizedOptions],
  );

  return { validate };
}
