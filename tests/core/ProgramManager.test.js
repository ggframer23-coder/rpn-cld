/**
 * ProgramManager Tests
 */

import { describe, it, expect } from 'vitest';
import { ProgramManager } from '../../src/core/ProgramManager.js';

describe('ProgramManager', () => {
  describe('constructor', () => {
    it('should initialize with empty program', () => {
      const prog = new ProgramManager();
      expect(prog.length()).toBe(0);
    });

    it('should initialize with provided program', () => {
      const program = [
        { op: 'LBL', arg: 'A' },
        { op: '+', arg: null }
      ];
      const prog = new ProgramManager(program);
      expect(prog.length()).toBe(2);
    });
  });

  describe('addInstruction', () => {
    it('should add instruction to program', () => {
      const prog = new ProgramManager();
      const newProg = prog.addInstruction('LBL', 'A');
      expect(newProg.length()).toBe(1);
      expect(prog.length()).toBe(0); // Original unchanged
    });

    it('should add instruction without arg', () => {
      const prog = new ProgramManager();
      const newProg = prog.addInstruction('ENTER');
      expect(newProg.length()).toBe(1);
      const instr = newProg.getInstruction(0);
      expect(instr.op).toBe('ENTER');
      expect(instr.arg).toBe(null);
    });
  });

  describe('buildLabels', () => {
    it('should build label index', () => {
      const program = [
        { op: 'LBL', arg: 'A' },
        { op: '+', arg: null },
        { op: 'LBL', arg: 'B' },
        { op: '*', arg: null }
      ];
      const prog = new ProgramManager(program);
      expect(prog.getLabelAddress('A')).toBe(0);
      expect(prog.getLabelAddress('B')).toBe(2);
    });

    it('should return null for non-existent label', () => {
      const prog = new ProgramManager();
      expect(prog.getLabelAddress('Z')).toBe(null);
    });

    it('should update labels when adding instruction', () => {
      const prog = new ProgramManager();
      const prog2 = prog.addInstruction('LBL', 'A');
      const prog3 = prog2.addInstruction('+');
      const prog4 = prog3.addInstruction('LBL', 'B');
      expect(prog4.getLabelAddress('A')).toBe(0);
      expect(prog4.getLabelAddress('B')).toBe(2);
    });
  });

  describe('getInstruction', () => {
    it('should get instruction at pc', () => {
      const program = [
        { op: 'LBL', arg: 'A' },
        { op: '+', arg: null }
      ];
      const prog = new ProgramManager(program);
      const instr = prog.getInstruction(1);
      expect(instr.op).toBe('+');
    });

    it('should return null for invalid pc', () => {
      const prog = new ProgramManager();
      expect(prog.getInstruction(99)).toBe(null);
    });
  });

  describe('clear', () => {
    it('should clear program and labels', () => {
      const program = [
        { op: 'LBL', arg: 'A' },
        { op: '+', arg: null }
      ];
      const prog1 = new ProgramManager(program);
      const prog2 = prog1.clear();
      expect(prog2.length()).toBe(0);
      expect(prog2.getLabelAddress('A')).toBe(null);
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const program = [{ op: 'LBL', arg: 'A' }];
      const prog1 = new ProgramManager(program);
      const prog2 = prog1.clone();
      expect(prog2.length()).toBe(1);
      expect(prog1).not.toBe(prog2);
    });
  });

  describe('toArray', () => {
    it('should return program as array', () => {
      const program = [
        { op: 'LBL', arg: 'A' },
        { op: '+', arg: null }
      ];
      const prog = new ProgramManager(program);
      const arr = prog.toArray();
      expect(arr).toEqual(program);
    });
  });
});
