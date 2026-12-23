import React from 'react';
import { BRAND } from '../config/brand';

export default function Logo({
  height = 44,
  variant = 'horizontal',
  className = '',
  alt = BRAND.name,
}) {
  const isMark = variant === 'mark';
  const isOnDark = variant === 'onDark';
  const src = isMark
    ? '/logo-simpul-compact.webp'
    : isOnDark
      ? '/SIMPUL_logo_white.png'
      : '/SIMPUL_bgremover.png';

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
      className={`logo-img${isOnDark ? ' logo-img--white' : ''} ${className}`.trim()}
    />
  );
}
