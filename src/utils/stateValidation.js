/**
 * State Validation Utilities
 * Validate and sanitize imported calculator state
 */

import { VALID_REGISTERS, EXPORT_VERSION } from './constants.js';

/**
 * Validate imported calculator state
 * @param {Object} data - Imported data object
 * @returns {Object} Validation result { valid: boolean, errors: string[] }
 */
export function validateImportedState(data) {
  const errors = [];

  // Check schema version
  if (!data.schema || !data.schema.startsWith('hp15c-export@')) {
    errors.push('Invalid or missing schema version');
  }

  // Check required state fields
  if (!data.state) {
    errors.push('Missing state object');
    return { valid: false, errors };
  }

  const { state } = data;

  // Validate stack
  if (!state.stack || typeof state.stack !== 'object') {
    errors.push('Invalid stack object');
  } else {
    if (typeof state.stack.x !== 'number') errors.push('Invalid stack.x');
    if (typeof state.stack.y !== 'number') errors.push('Invalid stack.y');
    if (typeof state.stack.z !== 'number') errors.push('Invalid stack.z');
    if (typeof state.stack.t !== 'number') errors.push('Invalid stack.t');
  }

  // Validate registers
  if (!state.registers || typeof state.registers !== 'object') {
    errors.push('Invalid registers object');
  } else {
    // Check all register keys are valid
    for (const key of Object.keys(state.registers)) {
      if (!VALID_REGISTERS.includes(key)) {
        errors.push(`Invalid register key: ${key}`);
      }
      if (typeof state.registers[key] !== 'number') {
        errors.push(`Invalid register value for ${key}`);
      }
    }
  }

  // Validate program (array of instructions)
  if (state.program !== undefined && !Array.isArray(state.program)) {
    errors.push('Program must be an array');
  }

  // Validate lastX
  if (state.lastX !== undefined && typeof state.lastX !== 'number') {
    errors.push('Invalid lastX value');
  }

  // Validate angleMode
  if (state.angleMode && !['DEG', 'RAD', 'GRD'].includes(state.angleMode)) {
    errors.push('Invalid angleMode (must be DEG, RAD, or GRD)');
  }

  // Validate programMode
  if (state.programMode !== undefined && typeof state.programMode !== 'boolean') {
    errors.push('Invalid programMode (must be boolean)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize imported state to ensure safe values
 * @param {Object} state - State object to sanitize
 * @returns {Object} Sanitized state
 */
export function sanitizeState(state) {
  return {
    stack: {
      x: Number(state.stack?.x) || 0,
      y: Number(state.stack?.y) || 0,
      z: Number(state.stack?.z) || 0,
      t: Number(state.stack?.t) || 0
    },
    registers: state.registers || {},
    program: Array.isArray(state.program) ? state.program : [],
    lastX: Number(state.lastX) || 0,
    angleMode: state.angleMode || 'DEG',
    programMode: Boolean(state.programMode),
    pc: Number(state.pc) || 0
  };
}
