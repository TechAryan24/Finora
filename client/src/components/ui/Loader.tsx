import React from 'react';

interface LoaderProps {
  size?: number | string;
  color?: string;
  className?: string;
}

export default function Loader({ size = 35, color = '#635BFF', className = '' }: LoaderProps) {
  const sizeValue = typeof size === 'number' ? `${size}px` : size;

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <div 
        className="three-body" 
        style={{ 
          '--uib-size': sizeValue, 
          '--uib-color': color 
        } as React.CSSProperties}
      >
        <div className="three-body__dot" />
        <div className="three-body__dot" />
        <div className="three-body__dot" />
      </div>
    </div>
  );
}

export { Loader };
