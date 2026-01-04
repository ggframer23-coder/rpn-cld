/**
 * State Validation Tests
 */

import { describe, it, expect } from 'vitest';
import { validateImportedState, sanitizeState } from '../../src/utils/stateValidation.js';

describe('validateImportedState', () => {
  const validState = {
    schema: 'hp15c-export@1',
    state: {
      stack: { x: 0, y: 0, z: 0, t: 0 },
      registers: { '0': 0, 'A': 0 },
      program: [],
      lastX: 0,
      angleMode: 'DEG',
      programMode: false
    }
  };

  describe('schema validation', () => {
    it('should accept valid schema', () => {
      const result = validateImportedState(validState);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing schema', () => {
      const data = { ...validState };
      delete data.schema;
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid or missing schema version');
    });

    it('should reject invalid schema', () => {
      const data = { ...validState, schema: 'wrong-format' };
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid or missing schema version');
    });
  });

  describe('state object validation', () => {
    it('should reject missing state', () => {
      const data = { schema: 'hp15c-export@1' };
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Missing state object');
    });
  });

  describe('stack validation', () => {
    it('should accept valid stack', () => {
      const result = validateImportedState(validState);
      expect(result.valid).toBe(true);
    });

    it('should reject missing stack', () => {
      const data = { ...validState };
      delete data.state.stack;
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid stack object');
    });

    it('should reject non-numeric stack.x', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.stack.x = 'invalid';
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid stack.x');
    });

    it('should reject non-numeric stack values', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.stack = { x: 'a', y: 'b', z: 'c', t: 'd' };
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid stack.x');
      expect(result.errors).toContain('Invalid stack.y');
      expect(result.errors).toContain('Invalid stack.z');
      expect(result.errors).toContain('Invalid stack.t');
    });
  });

  describe('registers validation', () => {
    it('should accept valid registers', () => {
      const result = validateImportedState(validState);
      expect(result.valid).toBe(true);
    });

    it('should reject missing registers', () => {
      const data = { ...validState };
      delete data.state.registers;
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid registers object');
    });

    it('should reject invalid register keys', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.registers = { 'Z': 123 }; // Z not in VALID_REGISTERS
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid register key: Z');
    });

    it('should accept all valid hex registers (0-9, A-F)', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.registers = {
        '0': 0, '1': 1, '2': 2, '3': 3, '4': 4,
        '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
        'A': 10, 'B': 11, 'C': 12, 'D': 13, 'E': 14, 'F': 15
      };
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should reject non-numeric register values', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.registers = { '0': 'invalid' };
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid register value for 0');
    });
  });

  describe('program validation', () => {
    it('should accept array program', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.program = [{ op: 'LBL', arg: 'A' }];
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept undefined program', () => {
      const data = { ...validState };
      delete data.state.program;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should reject non-array program', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.program = 'not an array';
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Program must be an array');
    });
  });

  describe('lastX validation', () => {
    it('should accept numeric lastX', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.lastX = 123.45;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept undefined lastX', () => {
      const data = { ...validState };
      delete data.state.lastX;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should reject non-numeric lastX', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.lastX = 'invalid';
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid lastX value');
    });
  });

  describe('angleMode validation', () => {
    it('should accept DEG', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.angleMode = 'DEG';
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept RAD', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.angleMode = 'RAD';
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept GRD', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.angleMode = 'GRD';
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should reject invalid angleMode', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.angleMode = 'INVALID';
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid angleMode (must be DEG, RAD, or GRD)');
    });
  });

  describe('programMode validation', () => {
    it('should accept boolean true', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.programMode = true;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept boolean false', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.programMode = false;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should accept undefined programMode', () => {
      const data = { ...validState };
      delete data.state.programMode;
      const result = validateImportedState(data);
      expect(result.valid).toBe(true);
    });

    it('should reject non-boolean programMode', () => {
      const data = JSON.parse(JSON.stringify(validState));
      data.state.programMode = 'true';
      const result = validateImportedState(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Invalid programMode (must be boolean)');
    });
  });
});

describe('sanitizeState', () => {
  it('should sanitize complete valid state', () => {
    const state = {
      stack: { x: 1, y: 2, z: 3, t: 4 },
      registers: { '0': 5 },
      program: [{ op: 'LBL', arg: 'A' }],
      lastX: 6,
      angleMode: 'RAD',
      programMode: true,
      pc: 10
    };

    const result = sanitizeState(state);

    expect(result).toEqual({
      stack: { x: 1, y: 2, z: 3, t: 4 },
      registers: { '0': 5 },
      program: [{ op: 'LBL', arg: 'A' }],
      lastX: 6,
      angleMode: 'RAD',
      programMode: true,
      pc: 10
    });
  });

  it('should provide defaults for missing stack', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.stack).toEqual({ x: 0, y: 0, z: 0, t: 0 });
  });

  it('should provide defaults for partial stack', () => {
    const state = { stack: { x: 5 } };
    const result = sanitizeState(state);
    expect(result.stack).toEqual({ x: 5, y: 0, z: 0, t: 0 });
  });

  it('should provide empty object for missing registers', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.registers).toEqual({});
  });

  it('should provide empty array for missing program', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.program).toEqual([]);
  });

  it('should convert non-array program to empty array', () => {
    const state = { program: 'invalid' };
    const result = sanitizeState(state);
    expect(result.program).toEqual([]);
  });

  it('should provide default lastX of 0', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.lastX).toBe(0);
  });

  it('should provide default angleMode of DEG', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.angleMode).toBe('DEG');
  });

  it('should provide default programMode of false', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.programMode).toBe(false);
  });

  it('should provide default pc of 0', () => {
    const state = {};
    const result = sanitizeState(state);
    expect(result.pc).toBe(0);
  });

  it('should convert string numbers to actual numbers', () => {
    const state = {
      stack: { x: '123', y: '456' },
      lastX: '789',
      pc: '5'
    };
    const result = sanitizeState(state);
    expect(result.stack.x).toBe(123);
    expect(result.stack.y).toBe(456);
    expect(result.lastX).toBe(789);
    expect(result.pc).toBe(5);
  });

  it('should convert invalid numbers to 0', () => {
    const state = {
      stack: { x: 'abc' },
      lastX: null,
      pc: undefined
    };
    const result = sanitizeState(state);
    expect(result.stack.x).toBe(0);
    expect(result.lastX).toBe(0);
    expect(result.pc).toBe(0);
  });
});
