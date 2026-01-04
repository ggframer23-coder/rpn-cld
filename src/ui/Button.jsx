/**
 * Button Component
 * Individual calculator button with shift labels
 */

import React from 'react';

export function Button({ label, shift, gshift, onClick, primary, className = '' }) {
  const baseClass = 'calc-btn';
  const classes = [
    baseClass,
    primary && 'primary',
    className
  ].filter(Boolean).join(' ');

  return (
    <button className={classes} onClick={onClick}>
      {shift && <div className="shift-label yellow">{shift}</div>}
      {gshift && <div className="shift-label blue">{gshift}</div>}
      <div className="main-label">{label}</div>
    </button>
  );
}
