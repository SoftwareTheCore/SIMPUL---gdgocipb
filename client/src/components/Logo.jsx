import React, { useState } from 'react';
import { BRAND } from '../config/brand';

export default function Logo({
  height = 44,
  variant = 'horizontal',
  className = '',
  alt = BRAND.name,
}) {
  const [error, setError] = useState(false);
  const src = '/simpul-logo.png';

  if (error) {
    return (
      <span
        className={`logo-fallback ${className}`}
        style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#08254d' }}
      >
        {BRAND.name}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={variant === 'mark' ? 140 : 240}
      height={variant === 'mark' ? 78 : 134}
      style={{
        height: `${height}px`,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
      className={`logo-img ${className}`}
      onError={() => setError(true)}
    />
  );
}
