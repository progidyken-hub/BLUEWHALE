import React, { useState, useEffect, useId, CSSProperties } from 'react';

export interface TruncatedAddressProps {
  address: string;
  prefixLength?: number;
  suffixLength?: number;
  className?: string;
  style?: CSSProperties;
  copyOnClick?: boolean;
}

export const TruncatedAddress: React.FC<TruncatedAddressProps> = ({
  address,
  prefixLength = 4,
  suffixLength = 4,
  className,
  style,
  copyOnClick = false,
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const tooltipId = useId();
  const prefix = Math.max(0, Math.floor(prefixLength));
  const suffix = Math.max(0, Math.floor(suffixLength));
  const isTruncated = address.length > prefix + suffix;
  const visibleAddress = isTruncated
    ? `${address.slice(0, prefix)}...${suffix ? address.slice(-suffix) : ''}`
    : address;
  const tooltipVisible = isTruncated && !dismissed && (hovered || focused || pinned);
  const rootClass = ['bw-truncated-address', className].filter(Boolean).join(' ');

  useEffect(() => {
    if (!tooltipVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDismissed(true);
        setPinned(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [tooltipVisible]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  if (!isTruncated) {
    return (
      <span className={rootClass} style={style}>
        {address}
      </span>
    );
  }

  return (
    <span
      className={rootClass}
      style={{ position: 'relative', display: 'inline-flex', ...style }}
    >
      <button
        type="button"
        title={address}
        aria-label={address}
        aria-expanded={tooltipVisible}
        aria-describedby={tooltipVisible ? tooltipId : undefined}
        className="bw-truncated-address__trigger"
        dir="ltr"
        onMouseEnter={() => {
          setDismissed(false);
          setHovered(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
          setDismissed(false);
        }}
        onFocus={() => {
          setDismissed(false);
          setFocused(true);
        }}
        onBlur={() => {
          setFocused(false);
          setDismissed(false);
        }}
        onClick={() => {
          setDismissed(false);
          setPinned((value) => !value);
          if (copyOnClick && typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(address).then(
              () => setCopied(true),
              () => undefined,
            );
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setDismissed(true);
            setPinned(false);
          }
        }}
        style={{
          border: 0,
          padding: 0,
          background: 'transparent',
          color: 'inherit',
          font: 'inherit',
          textAlign: 'inherit',
          cursor: 'pointer',
        }}
      >
        {visibleAddress}
      </button>
      {tooltipVisible && (
        <span
          id={tooltipId}
          role="tooltip"
          className="bw-truncated-address__tooltip"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            position: 'absolute',
            zIndex: 1,
            top: '100%',
            left: 0,
            maxWidth: 'min(90vw, 32rem)',
            padding: '0.375rem 0.5rem',
            border: '1px solid var(--bw-border, #cbd5e1)',
            borderRadius: '0.25rem',
            backgroundColor: 'var(--bw-bg, #ffffff)',
            color: 'var(--bw-text, #1e293b)',
            overflowWrap: 'anywhere',
            whiteSpace: 'normal',
          }}
        >
          {address}
        </span>
      )}
      {copyOnClick && (
        <span
          role="status"
          aria-live="polite"
          className="bw-truncated-address__status"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
        >
          {copied ? 'Address copied to clipboard' : ''}
        </span>
      )}
    </span>
  );
};
