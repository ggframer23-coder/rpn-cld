/**
 * MemoryManager - Register Storage
 * Manages storage registers (0-9, A-F) - 16 hex registers
 * Extracted from rpn-calc.html lines 631-663
 */

import { VALID_REGISTERS } from '../utils/constants.js';

export class MemoryManager {
  constructor(initialMemory = {}) {
    this.memory = { ...initialMemory };
  }

  clone() {
    return new MemoryManager({ ...this.memory });
  }

  store(register, value) {
    if (!VALID_REGISTERS.includes(register)) {
      return this;
    }
    const newMem = this.clone();
    newMem.memory[register] = value;
    return newMem;
  }

  recall(register) {
    if (!VALID_REGISTERS.includes(register)) {
      return 0;
    }
    return register in this.memory ? this.memory[register] : 0;
  }

  clear() {
    return new MemoryManager();
  }

  toObject() {
    return { ...this.memory };
  }
}
