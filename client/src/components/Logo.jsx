import React from 'react';
import { BRAND } from '../config/brand';

export default function Logo({
  height = 44,
  variant = 'horizontal',
  className = '',
  alt = BRAND.name,
}) {
  const isMark = variant === 'mark';
  const src = isMark ? '/logo-simpul-compact.webp' : '/simpul-horizontal.webp';

  return (
    <img
      src={src}
      alt={alt}
      width={isMark ? 617 : 1344}
      height={isMark ? 617 : 756}
      style={{
        height: `${height}px`,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
      className={`logo-img ${className}`}
    />
  );
}
