import React from 'react';
import { isHighRiskWarningCode, WARNING_STYLES } from './TypeBadge';

export interface Warning {
  code: string;
  message: string;
}

export interface WarningListProps {
  warnings: Warning[];
}

export const WarningList: React.FC<WarningListProps> = ({ warnings }) => {
  if (warnings.length === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        padding: '0.75rem',
        borderRadius: '0.5rem',
        backgroundColor: '#fef3c7',
        border: '1px solid #f59e0b',
      }}
    >
      <div style={{ fontWeight: 600 }}>
        <span aria-hidden="true">⚠️</span> Warnings:
      </div>
      <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
        {warnings.map((warning, index) => {
          const highRisk = isHighRiskWarningCode(warning.code);
          const style = highRisk ? WARNING_STYLES[warning.code] : undefined;
          return (
            <li
              key={`${warning.code}-${warning.message}-${index}`}
              style={style}
            >
              <strong>{warning.code}:</strong> {warning.message}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default WarningList;
