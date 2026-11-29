import React from 'react';

interface SkeletonLoaderProps {
  variant?: 'card' | 'list' | 'text' | 'circle' | 'button' | 'image' | 'custom';
  width?: string | number;
  height?: string | number;
  className?: string;
  count?: number;
  animated?: boolean;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  variant = 'text',
  width,
  height,
  className = '',
  count = 1,
  animated = true
}) => {
  const getSkeletonClass = () => {
    const baseClass = `skeleton-base ${animated ? 'skeleton-animated' : ''}`;
    
    switch (variant) {
      case 'card':
        return `${baseClass} skeleton-card`;
      case 'list':
        return `${baseClass} skeleton-list`;
      case 'text':
        return `${baseClass} skeleton-text`;
      case 'circle':
        return `${baseClass} skeleton-circle`;
      case 'button':
        return `${baseClass} skeleton-button`;
      case 'image':
        return `${baseClass} skeleton-image`;
      default:
        return `${baseClass} skeleton-custom`;
    }
  };

  const getInlineStyles = () => {
    const styles: React.CSSProperties = {};
    if (width) styles.width = typeof width === 'number' ? `${width}px` : width;
    if (height) styles.height = typeof height === 'number' ? `${height}px` : height;
    return styles;
  };

  const renderSkeleton = () => (
    <div 
      className={`${getSkeletonClass()} ${className}`}
      style={getInlineStyles()}
    >
      {variant === 'card' && (
        <div className="skeleton-card-content">
          <div className="skeleton-card-image"></div>
          <div className="skeleton-card-body">
            <div className="skeleton-card-title"></div>
            <div className="skeleton-card-text"></div>
            <div className="skeleton-card-text skeleton-card-text-short"></div>
          </div>
        </div>
      )}
      
      {variant === 'list' && (
        <div className="skeleton-list-content">
          <div className="skeleton-list-avatar"></div>
          <div className="skeleton-list-body">
            <div className="skeleton-list-title"></div>
            <div className="skeleton-list-subtitle"></div>
          </div>
          <div className="skeleton-list-action"></div>
        </div>
      )}
    </div>
  );

  if (count === 1) {
    return renderSkeleton();
  }

  return (
    <div className="skeleton-group">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-item">
          {renderSkeleton()}
        </div>
      ))}
    </div>
  );
};

// Specific skeleton components for common use cases
export const ItemCardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="skeleton-grid">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="skeleton-item-card">
        <div className="skeleton-item-image"></div>
        <div className="skeleton-item-content">
          <div className="skeleton-item-title"></div>
          <div className="skeleton-item-price"></div>
          <div className="skeleton-item-description"></div>
        </div>
      </div>
    ))}
  </div>
);

export const OrderCardSkeleton: React.FC<{ count?: number }> = ({ count = 2 }) => (
  <div className="skeleton-orders">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="skeleton-order-card">
        <div className="skeleton-order-header">
          <div className="skeleton-order-id"></div>
          <div className="skeleton-order-status"></div>
        </div>
        <div className="skeleton-order-body">
          <div className="skeleton-order-details">
            <div className="skeleton-order-text"></div>
            <div className="skeleton-order-text skeleton-order-text-short"></div>
          </div>
          <div className="skeleton-order-amount"></div>
        </div>
        <div className="skeleton-order-footer">
          <div className="skeleton-order-date"></div>
          <div className="skeleton-order-action"></div>
        </div>
      </div>
    ))}
  </div>
);

export const ProfileSkeleton: React.FC = () => (
  <div className="skeleton-profile">
    <div className="skeleton-profile-header">
      <div className="skeleton-profile-avatar"></div>
      <div className="skeleton-profile-info">
        <div className="skeleton-profile-name"></div>
        <div className="skeleton-profile-email"></div>
      </div>
    </div>
    <div className="skeleton-profile-stats">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="skeleton-stat-card">
          <div className="skeleton-stat-value"></div>
          <div className="skeleton-stat-label"></div>
        </div>
      ))}
    </div>
    <div className="skeleton-profile-menu">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="skeleton-menu-item">
          <div className="skeleton-menu-icon"></div>
          <div className="skeleton-menu-text"></div>
          <div className="skeleton-menu-arrow"></div>
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonLoader;