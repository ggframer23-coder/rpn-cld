/**
 * MemoryManager Tests
 */

import { describe, it, expect } from 'vitest';
import { MemoryManager } from '../../src/core/MemoryManager.js';

describe('MemoryManager', () => {
  describe('constructor', () => {
    it('should initialize with empty memory', () => {
      const mem = new MemoryManager();
      expect(mem.recall('0')).toBe(0);
      expect(mem.recall('A')).toBe(0);
    });

    it('should initialize with provided memory', () => {
      const mem = new MemoryManager({ '0': 42, 'A': 3.14 });
      expect(mem.recall('0')).toBe(42);
      expect(mem.recall('A')).toBe(3.14);
    });
  });

  describe('store and recall', () => {
    it('should store and recall numeric registers', () => {
      const mem = new MemoryManager();
      const newMem = mem.store('0', 123);
      expect(newMem.recall('0')).toBe(123);
    });

    it('should store and recall alpha registers', () => {
      const mem = new MemoryManager();
      const newMem = mem.store('A', 456);
      expect(newMem.recall('A')).toBe(456);
    });

    it('should store and recall F register (hex support)', () => {
      const mem = new MemoryManager();
      const newMem = mem.store('F', 789);
      expect(newMem.recall('F')).toBe(789);
    });

    it('should support all hex registers 0-9, A-F', () => {
      const mem = new MemoryManager();
      const registers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];
      let current = mem;

      // Store values
      registers.forEach((reg, idx) => {
        current = current.store(reg, idx * 10);
      });

      // Verify all values
      registers.forEach((reg, idx) => {
        expect(current.recall(reg)).toBe(idx * 10);
      });
    });

    it('should return 0 for uninitialized registers', () => {
      const mem = new MemoryManager();
      expect(mem.recall('5')).toBe(0);
    });

    it('should ignore invalid registers on store', () => {
      const mem = new MemoryManager();
      const newMem = mem.store('Z', 999); // Invalid register
      expect(newMem).toBe(mem); // Should return same instance
    });

    it('should return 0 for invalid registers on recall', () => {
      const mem = new MemoryManager();
      expect(mem.recall('Z')).toBe(0);
    });
  });

  describe('immutability', () => {
    it('should not mutate original on store', () => {
      const mem1 = new MemoryManager();
      const mem2 = mem1.store('0', 42);
      expect(mem1.recall('0')).toBe(0);
      expect(mem2.recall('0')).toBe(42);
      expect(mem1).not.toBe(mem2);
    });
  });

  describe('clear', () => {
    it('should clear all memory', () => {
      const mem1 = new MemoryManager({ '0': 123, 'A': 456 });
      const mem2 = mem1.clear();
      expect(mem2.recall('0')).toBe(0);
      expect(mem2.recall('A')).toBe(0);
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const mem1 = new MemoryManager({ '0': 123 });
      const mem2 = mem1.clone();
      expect(mem2.recall('0')).toBe(123);
      expect(mem1).not.toBe(mem2);
    });
  });

  describe('toObject', () => {
    it('should return memory as object', () => {
      const mem = new MemoryManager({ '0': 123, 'A': 456 });
      const obj = mem.toObject();
      expect(obj).toEqual({ '0': 123, 'A': 456 });
    });
  });
});
