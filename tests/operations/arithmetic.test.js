/**
 * Arithmetic Operations Tests
 */

import { describe, it, expect } from 'vitest';
import { StackManager } from '../../src/core/StackManager.js';
import { arithmeticOperations } from '../../src/operations/arithmetic.js';

describe('Arithmetic Operations', () => {
  describe('addition (+)', () => {
    it('should add two numbers', () => {
      const addOp = arithmeticOperations.find(op => op.name === '+');
      const ctx = {
        stack: new StackManager([5, 3, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = addOp.handler(ctx);
      expect(result.stack.x).toBe(8); // 3 + 5
      expect(result.lastX).toBe(5);
    });
  });

  describe('subtraction (-)', () => {
    it('should subtract X from Y', () => {
      const subOp = arithmeticOperations.find(op => op.name === '-');
      const ctx = {
        stack: new StackManager([3, 10, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = subOp.handler(ctx);
      expect(result.stack.x).toBe(7); // 10 - 3
    });
  });

  describe('multiplication (*)', () => {
    it('should multiply two numbers', () => {
      const mulOp = arithmeticOperations.find(op => op.name === '*');
      const ctx = {
        stack: new StackManager([4, 5, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = mulOp.handler(ctx);
      expect(result.stack.x).toBe(20); // 5 * 4
    });
  });

  describe('division (/)', () => {
    it('should divide Y by X', () => {
      const divOp = arithmeticOperations.find(op => op.name === '/');
      const ctx = {
        stack: new StackManager([4, 20, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = divOp.handler(ctx);
      expect(result.stack.x).toBe(5); // 20 / 4
    });

    it('should return NaN on divide by zero', () => {
      const divOp = arithmeticOperations.find(op => op.name === '/');
      const ctx = {
        stack: new StackManager([0, 10, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = divOp.handler(ctx);
      expect(result.stack.x).toBeNaN();
      expect(result.error).toBe('Divide by 0');
    });
  });

  describe('power (y^x)', () => {
    it('should raise Y to the power of X', () => {
      const powOp = arithmeticOperations.find(op => op.name === 'y^x');
      const ctx = {
        stack: new StackManager([3, 2, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = powOp.handler(ctx);
      expect(result.stack.x).toBe(8); // 2^3
    });
  });

  describe('square root (sqrt)', () => {
    it('should calculate square root', () => {
      const sqrtOp = arithmeticOperations.find(op => op.name === 'sqrt');
      const ctx = {
        stack: new StackManager([16, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = sqrtOp.handler(ctx);
      expect(result.stack.x).toBe(4);
    });
  });

  describe('square (x²)', () => {
    it('should calculate square', () => {
      const sqOp = arithmeticOperations.find(op => op.name === 'x²');
      const ctx = {
        stack: new StackManager([5, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = sqOp.handler(ctx);
      expect(result.stack.x).toBe(25);
    });
  });

  describe('reciprocal (1/x)', () => {
    it('should calculate reciprocal', () => {
      const recOp = arithmeticOperations.find(op => op.name === '1/x');
      const ctx = {
        stack: new StackManager([4, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = recOp.handler(ctx);
      expect(result.stack.x).toBe(0.25);
    });

    it('should return NaN for reciprocal of zero', () => {
      const recOp = arithmeticOperations.find(op => op.name === '1/x');
      const ctx = {
        stack: new StackManager([0, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = recOp.handler(ctx);
      expect(result.stack.x).toBeNaN();
      expect(result.error).toBe('Divide by 0');
    });
  });

  describe('change sign (chs)', () => {
    it('should change sign of positive number', () => {
      const chsOp = arithmeticOperations.find(op => op.name === 'chs');
      const ctx = {
        stack: new StackManager([5, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = chsOp.handler(ctx);
      expect(result.stack.x).toBe(-5);
    });

    it('should change sign of negative number', () => {
      const chsOp = arithmeticOperations.find(op => op.name === 'chs');
      const ctx = {
        stack: new StackManager([-3, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = chsOp.handler(ctx);
      expect(result.stack.x).toBe(3);
    });
  });

  describe('absolute value (abs)', () => {
    it('should return absolute value of negative number', () => {
      const absOp = arithmeticOperations.find(op => op.name === 'abs');
      const ctx = {
        stack: new StackManager([-5, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = absOp.handler(ctx);
      expect(result.stack.x).toBe(5);
    });

    it('should return absolute value of positive number', () => {
      const absOp = arithmeticOperations.find(op => op.name === 'abs');
      const ctx = {
        stack: new StackManager([5, 0, 0, 0, 0, 0, 0]),
        lastX: 0
      };
      const result = absOp.handler(ctx);
      expect(result.stack.x).toBe(5);
    });
  });
});
