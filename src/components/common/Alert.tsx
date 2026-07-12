import React from 'react';
import { AlertCircle, CheckCircle, Info, TriangleAlert } from 'lucide-react';

interface AlertProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  style?: React.CSSProperties;
}

export const Alert: React.FC<AlertProps> = ({
  children,
  variant = 'info',
  className = '',
  style,
}) => {
  const getColors = () => {
    switch (variant) {
      case 'success':
        return {
          bg: 'var(--success-light)',
          border: 'rgba(34, 197, 94, 0.3)',
          text: '#4ade80',
          icon: <CheckCircle size={18} />,
        };
      case 'warning':
        return {
          bg: 'var(--warning-light)',
          border: 'rgba(245, 158, 11, 0.3)',
          text: '#fbbf24',
          icon: <TriangleAlert size={18} />,
        };
      case 'danger':
        return {
          bg: 'var(--danger-light)',
          border: 'rgba(239, 68, 68, 0.3)',
          text: '#f87171',
          icon: <AlertCircle size={18} />,
        };
      default:
        return {
          bg: 'var(--info-light)',
          border: 'rgba(59, 130, 246, 0.3)',
          text: '#60a5fa',
          icon: <Info size={18} />,
        };
    }
  };

  const colors = getColors();

  return (
    <div
      className={`glass ${className}`}
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        fontSize: '0.875rem',
        borderRadius: 'var(--radius-sm)',
        borderWidth: '1px',
        borderStyle: 'solid',
        lineHeight: 1.5,
        ...style,
      }}
    >
      <span style={{ display: 'inline-flex', flexShrink: 0, marginTop: '2px' }}>{colors.icon}</span>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
};
export default Alert;
