import React, { useState } from 'react';
import { getAddressInputTranslations } from '../i18n';

export interface AddressInputProps {
  value: string;
  onChange: (value: string) => void;
  locale?: string;
  error?: string;
  disabled?: boolean;
}

export const AddressInput: React.FC<AddressInputProps> = ({
  value,
  onChange,
  locale,
  error,
  disabled,
}) => {
  const t = getAddressInputTranslations(locale);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setCopyFailed(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 2000);
    }
  };

  return (
    <div className="address-input">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.inputPlaceholder}
        aria-label={t.inputAriaLabel}
        disabled={disabled}
        aria-invalid={Boolean(error)}
      />
      {value && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={t.copyLabel}
          disabled={disabled}
        >
          {copied ? t.copiedLabel : copyFailed ? t.copyFailedLabel : t.copyLabel}
        </button>
      )}
      {error && <div role="alert">{error}</div>}
    </div>
  );
};
