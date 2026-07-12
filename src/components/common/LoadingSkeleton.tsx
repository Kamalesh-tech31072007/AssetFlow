import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  variant?: 'text' | 'title' | 'avatar' | 'card';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className = '',
  style,
  variant = 'text',
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'title':
        return 'skeleton-title';
      case 'avatar':
        return 'skeleton-avatar';
      case 'card':
        return 'glass';
      default:
        return 'skeleton-text';
    }
  };

  const getCardStyle = (): React.CSSProperties => {
    if (variant === 'card') {
      return {
        height: '180px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        border: '1px solid rgba(255, 255, 255, 0.04)',
      };
    }
    return {};
  };

  if (variant === 'card') {
    return (
      <div className="glass" style={{ ...getCardStyle(), ...style }}>
        <div className="skeleton skeleton-title" style={{ width: '40%' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
          <div className="skeleton skeleton-text" style={{ width: '100%' }} />
          <div className="skeleton skeleton-text" style={{ width: '90%' }} />
          <div className="skeleton skeleton-text" style={{ width: '75%' }} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`skeleton ${getVariantClass()} ${className}`}
      style={style}
    />
  );
};
export default LoadingSkeleton;
