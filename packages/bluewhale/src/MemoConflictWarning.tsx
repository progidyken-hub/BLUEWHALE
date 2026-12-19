import React from 'react';
import type { AddressInputLocale } from './i18n';
import { getTranslations } from './i18n';

export interface MemoConflictWarningProps {
  /** The memo value that conflicts with an existing memo */
  memo?: string;
  /** Callback when user chooses to convert the memo */
  onConvert?: () => void;
  /** Callback when user dismisses the warning */
  onDismiss?: () => void;
  /** Locale for localized copy */
  locale?: AddressInputLocale;
  /** Optional translation overrides */
  translations?: Partial<Record<string, string>>;
}

const DEFAULT_TRANSLATIONS: Record<string, string> = {
  title: 'Memo conflict detected',
  description:
    'This memo is already used by another transaction. Converting it may result in lost funds.',
  convert: 'Convert memo',
  dismiss: 'Dismiss',
};

export function MemoConflictWarning({
  memo,
  onConvert,
  onDismiss,
  locale = 'en',
  translations,
}: MemoConflictWarningProps) {
  const i18n = getTranslations(locale);
  const t = {
    ...DEFAULT_TRANSLATIONS,
    ...(i18n?.memoConflict ?? {}),
    ...(translations ?? {}),
  };

  return (
    <div
      role="alert"
      style={{
        backgroundColor: 'var(--bw-danger-bg)',
        border: '1px solid var(--bw-danger-border)',
        color: 'var(--bw-danger-text)',
        borderRadius: '8px',
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
        <span aria-hidden="true">⚠️</span>
        <span>{t.title}</span>
      </div>
      <p style={{ margin: 0, fontSize: '14px' }}>{t.description}</p>
      {memo ? (
        <code
          style={{
            fontSize: '12px',
            wordBreak: 'break-all',
            opacity: 0.9,
          }}
        >
          {memo}
        </code>
      ) : null}
      <div style={{ display: 'flex', gap: '8px' }}>
        {onConvert ? (
          <button
            type="button"
            onClick={onConvert}
            style={{
              backgroundColor: 'var(--bw-danger-btn-bg)',
              color: 'var(--bw-danger-btn-text)',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {t.convert}
          </button>
        ) : null}
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            style={{
              backgroundColor: 'transparent',
              color: 'var(--bw-danger-text)',
              border: '1px solid var(--bw-danger-border)',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: 'pointer',
            }}
          >
            {t.dismiss}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default MemoConflictWarning;
