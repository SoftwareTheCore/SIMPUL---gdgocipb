import React from 'react';
import './KatingMark.css';

export default function KatingMark({ size = 32, className = '' }) {
  const style = {
    '--kating-mark-size': `${size}px`,
    '--kating-symbol-size': `${Math.round(size * 0.62)}px`,
    '--kating-spark-size': `${Math.max(5, Math.round(size * 0.2))}px`,
  };

  return (
    <span className={`kating-mark ${className}`.trim()} style={style} aria-hidden="true">
      <span className="material-symbols-outlined kating-mark-symbol">forum</span>
      <span className="kating-mark-spark" />
    </span>
  );
}