/**
 * CalculatorEngine Integration Tests
 */

import { describe, it, expect } from 'vitest';
import { CalculatorEngine } from '../../src/core/CalculatorEngine.js';

describe('CalculatorEngine', () => {
  describe('constructor', () => {
    it('should initialize with default state', () => {
      const engine = new CalculatorEngine();
      expect(engine.stack.x).toBe(0);
      expect(engine.stack.y).toBe(0);
      expect(engine.lastX).toBe(0);
      expect(engine.angleMode).toBe('DEG');
      expect(engine.errorMessage).toBe(null);
    });
  });

  describe('basic arithmetic', () => {
    it('should add two numbers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '3');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '5');
      engine = engine.executeOperation('+');
      expect(engine.stack.x).toBe(8);
    });

    it('should subtract two numbers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '10');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '3');
      engine = engine.executeOperation('-');
      expect(engine.stack.x).toBe(7);
    });

    it('should multiply two numbers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '5');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '4');
      engine = engine.executeOperation('*');
      expect(engine.stack.x).toBe(20);
    });

    it('should divide two numbers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '20');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '4');
      engine = engine.executeOperation('/');
      expect(engine.stack.x).toBe(5);
    });
  });

  describe('stack operations', () => {
    it('should perform ENTER', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '42');
      engine = engine.executeOperation('ENTER');
      expect(engine.stack.x).toBe(42);
      expect(engine.stack.y).toBe(42);
    });

    it('should swap X and Y', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '1');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '2');
      engine = engine.executeOperation('x↔y');
      expect(engine.stack.x).toBe(1);
      expect(engine.stack.y).toBe(2);
    });

    it('should push pi', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('pi');
      expect(engine.stack.x).toBeCloseTo(Math.PI, 10);
    });

    it('should push last X', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '5');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '3');
      engine = engine.executeOperation('+');
      expect(engine.lastX).toBe(3);
      engine = engine.executeOperation('lstx');
      expect(engine.stack.x).toBe(3);
    });
  });

  describe('memory operations', () => {
    it('should store and recall from memory', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '123');
      engine = engine.executeOperation('STO', '0');
      expect(engine.memory.recall('0')).toBe(123);

      engine = engine.executeOperation('NUMBER', '456');
      expect(engine.stack.x).toBe(456);

      engine = engine.executeOperation('RCL', '0');
      expect(engine.stack.x).toBe(123);
    });
  });

  describe('transcendental functions', () => {
    it('should calculate sine', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '90');
      engine = engine.executeOperation('sin');
      expect(engine.stack.x).toBeCloseTo(1, 10);
    });

    it('should respect angle mode', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('RAD');
      expect(engine.angleMode).toBe('RAD');

      engine = engine.executeOperation('NUMBER', String(Math.PI / 2));
      engine = engine.executeOperation('sin');
      expect(engine.stack.x).toBeCloseTo(1, 10);
    });

    it('should calculate natural log', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', String(Math.E));
      engine = engine.executeOperation('ln');
      expect(engine.stack.x).toBeCloseTo(1, 10);
    });
  });

  describe('error handling', () => {
    it('should handle divide by zero', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '10');
      engine = engine.executeOperation('ENTER');
      engine = engine.executeOperation('NUMBER', '0');
      engine = engine.executeOperation('/');
      expect(engine.stack.x).toBeNaN();
      expect(engine.errorMessage).toBe('Divide by 0');
    });

    it('should handle domain error for arcsin', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '2');
      engine = engine.executeOperation('asin');
      expect(engine.stack.x).toBeNaN();
      expect(engine.errorMessage).toBe('Domain Error');
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const engine1 = new CalculatorEngine();
      const engine2 = engine1.clone();
      expect(engine1).not.toBe(engine2);
      expect(engine1.stack.x).toBe(engine2.stack.x);
    });

    it('should not mutate original', () => {
      let engine1 = new CalculatorEngine();
      engine1 = engine1.executeOperation('NUMBER', '42');
      const engine2 = engine1.clone();
      const engine3 = engine2.executeOperation('NUMBER', '99');
      expect(engine1.stack.x).toBe(42);
      expect(engine3.stack.x).toBe(99);
    });
  });

  describe('export and import', () => {
    it('should export and import state', () => {
      let engine1 = new CalculatorEngine();
      engine1 = engine1.executeOperation('NUMBER', '123');
      engine1 = engine1.executeOperation('ENTER');
      engine1 = engine1.executeOperation('NUMBER', '456');
      engine1 = engine1.executeOperation('STO', '0');

      const state = engine1.exportState();
      const engine2 = CalculatorEngine.importState(state);

      expect(engine2.stack.x).toBe(456);
      expect(engine2.stack.y).toBe(123);
      expect(engine2.memory.recall('0')).toBe(456);
    });

    it('should handle NaN in export/import', () => {
      let engine1 = new CalculatorEngine();
      engine1 = engine1.executeOperation('NUMBER', '0');
      engine1 = engine1.executeOperation('ENTER');
      engine1 = engine1.executeOperation('/');

      const state = engine1.exportState();
      const engine2 = CalculatorEngine.importState(state);

      expect(engine2.stack.x).toBeNaN();
    });

    it('should handle Infinity in export/import', () => {
      let engine1 = new CalculatorEngine();
      engine1 = engine1.executeOperation('NUMBER', '1');
      engine1 = engine1.executeOperation('ENTER');
      engine1 = engine1.executeOperation('NUMBER', '0');
      engine1 = engine1.executeOperation('/');

      const state = engine1.exportState();
      const engine2 = CalculatorEngine.importState(state);

      expect(engine2.stack.x).toBeNaN();
    });
  });

  describe('memory operations', () => {
    it('should store and recall from numeric registers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '42');
      engine = engine.executeOperation('STO', '5');
      engine = engine.executeOperation('NUMBER', '0');
      engine = engine.executeOperation('RCL', '5');

      expect(engine.stack.x).toBe(42);
    });

    it('should store and recall from alpha registers', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '123');
      engine = engine.executeOperation('STO', 'A');
      engine = engine.executeOperation('NUMBER', '0');
      engine = engine.executeOperation('RCL', 'A');

      expect(engine.stack.x).toBe(123);
    });

    it('should store and recall from F register (hex support)', () => {
      let engine = new CalculatorEngine();
      engine = engine.executeOperation('NUMBER', '999');
      engine = engine.executeOperation('STO', 'F');
      engine = engine.executeOperation('NUMBER', '0');
      engine = engine.executeOperation('RCL', 'F');

      expect(engine.stack.x).toBe(999);
    });

    it('should support all 16 hex registers (0-9, A-F)', () => {
      let engine = new CalculatorEngine();
      const registers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];

      // Store unique values in each register
      registers.forEach((reg, idx) => {
        engine = engine.executeOperation('NUMBER', String((idx + 1) * 100));
        engine = engine.executeOperation('STO', reg);
      });

      // Verify each register
      registers.forEach((reg, idx) => {
        engine = engine.executeOperation('RCL', reg);
        expect(engine.stack.x).toBe((idx + 1) * 100);
      });
    });
  });

  describe('program mode', () => {
    it('should toggle program mode', () => {
      let engine = new CalculatorEngine();
      expect(engine.programMode).toBe(false);

      engine = engine.executeOperation('PRGM');
      expect(engine.programMode).toBe(true);

      engine = engine.executeOperation('PRGM');
      expect(engine.programMode).toBe(false);
    });

    it('should add instructions in program mode', () => {
      let engine = new CalculatorEngine();
      engine = engine.addProgramInstruction('NUMBER', '5');
      engine = engine.addProgramInstruction('ENTER');
      engine = engine.addProgramInstruction('NUMBER', '3');
      engine = engine.addProgramInstruction('+');

      expect(engine.program.length()).toBe(4);
    });
  });
});
