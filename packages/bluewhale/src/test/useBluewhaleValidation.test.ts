import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useBluewhaleMemoValidation, useBluewhaleValidation } from '../hooks/useBluewhaleValidation';

describe('useBluewhaleValidation', () => {
  it('accepts valid G and M destination addresses', () => {
    const { result } = renderHook(() => useBluewhaleValidation());

    expect(result.current('GBRPYHIL2CI3FNQ4BXLFMNDLFJUNPU2HY3ZMFSHONUCEOASW7QC7OX2H')).toBe(true);
    expect(result.current('MBRPYHIL2CI3FNQ4BXLFMNDLFJUNPU2HY3ZMFSHONUCEOASW7QC7OAAAAAAAAAAAPOGVY')).toBe(true);
  });

  it('allows blank values for the separate required rule', () => {
    const { result } = renderHook(() => useBluewhaleValidation());

    expect(result.current('  ')).toBe(true);
  });

  it('returns an error for malformed and contract addresses', () => {
    const { result } = renderHook(() => useBluewhaleValidation());

    expect(result.current('Gnot-an-address')).toMatch(/valid stellar/i);
    expect(result.current('CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4')).toMatch(/contract/i);
  });

  it('rejects lowercase c... contract addresses consistently', () => {
    const { result } = renderHook(() => useBluewhaleValidation());

    expect(result.current('caaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabsc4')).toMatch(/contract/i);
  });

  it('rejects secret seeds with a dedicated message', () => {
    const { result } = renderHook(() => useBluewhaleValidation());

    expect(result.current('SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4')).toMatch(/secret/i);
  });

  it('supports a custom error message', () => {
    const { result } = renderHook(() => useBluewhaleValidation('Invalid destination'));

    expect(result.current('Gnot-an-address')).toBe('Invalid destination');
  });

  it('supports per-error-kind custom messages', () => {
    const { result } = renderHook(() =>
      useBluewhaleValidation({ contractAddress: 'No contracts', secretSeed: 'No secrets' }),
    );

    expect(result.current('CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4')).toBe('No contracts');
    expect(result.current('SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4')).toBe('No secrets');
  });
});

describe('useBluewhaleMemoValidation', () => {
  it('validates MEMO_ID uint64 bounds', () => {
    const { result } = renderHook(() => useBluewhaleMemoValidation('MEMO_ID'));

    expect(result.current('0')).toBe(true);
    expect(result.current('18446744073709551615')).toBe(true);
    expect(result.current('18446744073709551616')).toMatch(/64-bit/i);
    expect(result.current('abc')).toMatch(/64-bit/i);
  });

  it('validates MEMO_TEXT 28 UTF-8 byte limit', () => {
    const { result } = renderHook(() => useBluewhaleMemoValidation('MEMO_TEXT'));

    expect(result.current('hello')).toBe(true);
    expect(result.current('a'.repeat(28))).toBe(true);
    expect(result.current('a'.repeat(29))).toMatch(/28 UTF-8/i);
  });

  it('validates MEMO_HASH and MEMO_RETURN 64-char hex', () => {
    const hash = renderHook(() => useBluewhaleMemoValidation('MEMO_HASH'));
    const ret = renderHook(() => useBluewhaleMemoValidation('MEMO_RETURN'));

    expect(hash.result.current('a'.repeat(64))).toBe(true);
    expect(hash.result.current('a'.repeat(63))).toMatch(/64-character hex/i);
    expect(ret.result.current('b'.repeat(64))).toBe(true);
    expect(ret.result.current('zz')).toMatch(/64-character hex/i);
  });
});
