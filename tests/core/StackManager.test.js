/**
 * StackManager Tests
 */

import { describe, it, expect } from 'vitest';
import { StackManager } from '../../src/core/StackManager.js';

describe('StackManager', () => {
  describe('constructor and getters', () => {
    it('should initialize with zeros by default', () => {
      const stack = new StackManager();
      expect(stack.x).toBe(0);
      expect(stack.y).toBe(0);
      expect(stack.z).toBe(0);
      expect(stack.t).toBe(0);
    });

    it('should initialize with provided values', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      expect(stack.x).toBe(1);
      expect(stack.y).toBe(2);
      expect(stack.z).toBe(3);
      expect(stack.t).toBe(4);
    });
  });

  describe('immutability', () => {
    it('should return new instance on push', () => {
      const stack1 = new StackManager();
      const stack2 = stack1.push(42);
      expect(stack1).not.toBe(stack2);
      expect(stack1.x).toBe(0);
      expect(stack2.x).toBe(42);
    });

    it('should not mutate original on setX', () => {
      const stack1 = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const stack2 = stack1.setX(99);
      expect(stack1.x).toBe(1);
      expect(stack2.x).toBe(99);
    });
  });

  describe('push and pop', () => {
    it('should push value onto stack', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const newStack = stack.push(42);
      expect(newStack.x).toBe(42);
      expect(newStack.y).toBe(1);
      expect(newStack.z).toBe(2);
      expect(newStack.t).toBe(3);
    });

    it('should pop value from stack', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const newStack = stack.pop();
      expect(newStack.x).toBe(2);
      expect(newStack.y).toBe(3);
      expect(newStack.z).toBe(4);
    });
  });

  describe('dyadic operations', () => {
    it('should perform addition', () => {
      const stack = new StackManager([5, 3, 0, 0, 0, 0, 0]);
      const result = stack.dyadic((y, x) => y + x);
      expect(result.x).toBe(8); // 3 + 5
    });

    it('should perform subtraction', () => {
      const stack = new StackManager([2, 10, 0, 0, 0, 0, 0]);
      const result = stack.dyadic((y, x) => y - x);
      expect(result.x).toBe(8); // 10 - 2
    });

    it('should drop stack properly', () => {
      const stack = new StackManager([5, 3, 7, 9, 0, 0, 0]);
      const result = stack.dyadic((y, x) => y + x);
      expect(result.y).toBe(7);
      expect(result.z).toBe(9);
    });
  });

  describe('monadic operations', () => {
    it('should perform square root', () => {
      const stack = new StackManager([9, 2, 3, 4, 5, 6, 7]);
      const result = stack.monadic(x => Math.sqrt(x));
      expect(result.x).toBe(3);
      expect(result.y).toBe(2); // Y should be unchanged
    });

    it('should perform negation', () => {
      const stack = new StackManager([5, 2, 3, 4, 5, 6, 7]);
      const result = stack.monadic(x => -x);
      expect(result.x).toBe(-5);
    });
  });

  describe('enter', () => {
    it('should duplicate X into Y', () => {
      const stack = new StackManager([42, 1, 2, 3, 4, 5, 6]);
      const result = stack.enter();
      expect(result.x).toBe(42);
      expect(result.y).toBe(42);
      expect(result.z).toBe(1);
      expect(result.t).toBe(2);
    });
  });

  describe('swap', () => {
    it('should swap X and Y', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const result = stack.swap();
      expect(result.x).toBe(2);
      expect(result.y).toBe(1);
      expect(result.z).toBe(3);
      expect(result.t).toBe(4);
    });
  });

  describe('roll operations', () => {
    it('should roll down', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const result = stack.rollDown();
      expect(result.x).toBe(2);
      expect(result.y).toBe(3);
      expect(result.z).toBe(4);
      expect(result.toArray()[6]).toBe(1);
    });

    it('should roll up', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const result = stack.rollUp();
      expect(result.x).toBe(7);
      expect(result.y).toBe(1);
      expect(result.z).toBe(2);
      expect(result.t).toBe(3);
    });
  });

  describe('clearX', () => {
    it('should set X to 0', () => {
      const stack = new StackManager([42, 1, 2, 3, 4, 5, 6]);
      const result = stack.clearX();
      expect(result.x).toBe(0);
      expect(result.y).toBe(1);
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const stack1 = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const stack2 = stack1.clone();
      expect(stack1.toArray()).toEqual(stack2.toArray());
      expect(stack1).not.toBe(stack2);
    });
  });

  describe('toArray', () => {
    it('should return stack as array', () => {
      const stack = new StackManager([1, 2, 3, 4, 5, 6, 7]);
      const arr = stack.toArray();
      expect(arr).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });
});
