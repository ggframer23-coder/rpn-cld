/**
 * Display Component
 * Calculator display with stack and indicators
 */

import React from 'react';
import { formatStackValue } from '../utils/formatters.js';

export function Display({ engine, historyIndex, historyLength }) {
  return (
    <div className="display-container">
      <div className="model-badge">RPN-15C</div>

      <div className="stack-display">
        <div className="stack-line">
          <span>T:</span>
          <span>{formatStackValue(engine.stack.t)}</span>
        </div>
        <div className="stack-line">
          <span>Z:</span>
          <span>{formatStackValue(engine.stack.z)}</span>
        </div>
        <div className="stack-line">
          <span>Y:</span>
          <span>{formatStackValue(engine.stack.y)}</span>
        </div>
      </div>

      <div className="display">{engine.getDisplay()}</div>

      <div className="indicators">
        <span className="angle-mode">{engine.angleMode}</span>
        <div>
          {engine.programMode && <span className="prgm-indicator">PRGM </span>}
          {engine.shifted && <span className="waiting-indicator">f </span>}
          {engine.gShifted && <span className="waiting-indicator">g </span>}
          {engine.waitingForArg && <span className="waiting-indicator">ARG </span>}
          {engine.running && <span className="running-indicator">RUN</span>}
        </div>
        <span style={{fontSize: '8px', opacity: 0.6}}>
          [{historyIndex + 1}/{historyLength}]
        </span>
      </div>
    </div>
  );
}
