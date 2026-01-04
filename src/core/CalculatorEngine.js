/**
 * CalculatorEngine - Main Calculator Coordinator
 * Manages calculator state and coordinates all subsystems
 * Extracted from rpn-calc.html lines 1095-1569
 */

import { StackManager } from './StackManager.js';
import { MemoryManager } from './MemoryManager.js';
import { ProgramManager } from './ProgramManager.js';
import { AngleMode } from './AngleMode.js';
import { createOperationRegistry } from '../operations/index.js';
import {
  UI_VERSION,
  ENGINE_VERSION,
  EXPORT_VERSION,
  MACRO_VERSION,
  VERIFY_VERSION,
  BUILD_ID,
  VALID_NUMBER_PATTERN,
  MAX_INSTRUCTIONS_PER_RUN
} from '../utils/constants.js';
import { formatStackValue } from '../utils/formatters.js';

export class CalculatorEngine {
  constructor() {
    this.stack = new StackManager();
    this.memory = new MemoryManager();
    this.program = new ProgramManager();
    this.lastX = 0;
    this.angleMode = AngleMode.DEG;
    this.operations = createOperationRegistry();

    this.pc = 0;
    this.returnStack = [];
    this.running = false;
    this.instructionCount = 0;

    this.entering = false;
    this.entryBuffer = '0';
    this.errorMessage = null;

    this.programMode = false;
    this.shifted = false;
    this.gShifted = false;
    this.waitingForArg = false;
    this.pendingOp = null;

    // Expose registers for backward compatibility with tests
    Object.defineProperty(this, 'registers', {
      get: () => this.memory.memory,
      enumerable: true
    });
  }

  clone() {
    const engine = new CalculatorEngine();
    engine.stack = this.stack.clone();
    engine.memory = this.memory.clone();
    engine.program = this.program.clone();
    engine.lastX = this.lastX;
    engine.angleMode = this.angleMode;
    engine.pc = this.pc;
    engine.returnStack = [...this.returnStack];
    engine.running = this.running;
    engine.instructionCount = this.instructionCount;
    engine.entering = this.entering;
    engine.entryBuffer = this.entryBuffer;
    engine.errorMessage = this.errorMessage;
    engine.programMode = this.programMode;
    engine.shifted = this.shifted;
    engine.gShifted = this.gShifted;
    engine.waitingForArg = this.waitingForArg;
    engine.pendingOp = this.pendingOp;
    return engine;
  }

  exportState() {
    const enc = (v) => {
      if (typeof v !== 'number') return v;
      if (Number.isFinite(v)) return v;
      if (Number.isNaN(v)) return { __hp15c_nonfinite: 'NaN' };
      return { __hp15c_nonfinite: (v > 0 ? 'Infinity' : '-Infinity') };
    };

    return {
      exportVersion: EXPORT_VERSION,
      seVersions: {
        uiVersion: UI_VERSION,
        engineVersion: ENGINE_VERSION,
        macroVersion: MACRO_VERSION,
        verificationVersion: VERIFY_VERSION,
        buildId: BUILD_ID,
        generatedUtc: new Date().toISOString()
      },
      stack: this.stack.toArray().map(enc),
      memory: this.memory.toObject(),
      program: this.program.toArray(),
      lastX: enc(this.lastX),
      angleMode: this.angleMode,
      pc: this.pc
    };
  }

  static importState(stateData) {
    try {
      const engine = new CalculatorEngine();

      const dec = (v) => {
        if (typeof v === 'number') return v;
        if (v && typeof v === 'object' && v.__hp15c_nonfinite) {
          switch (v.__hp15c_nonfinite) {
            case 'NaN': return NaN;
            case 'Infinity': return Infinity;
            case '-Infinity': return -Infinity;
            default: return NaN;
          }
        }
        return NaN;
      };

      // Program first (pc depends on program length)
      if (stateData.program && Array.isArray(stateData.program)) {
        engine.program = new ProgramManager(stateData.program);
      }

      // Stack must be exactly 7 entries; decode & pad
      if (stateData.stack && Array.isArray(stateData.stack)) {
        const s = stateData.stack.slice(0, 7).map(dec);
        while (s.length < 7) s.push(0);
        engine.stack = new StackManager(s);
      }

      if (stateData.memory && typeof stateData.memory === 'object') {
        engine.memory = new MemoryManager(stateData.memory);
      }

      if (stateData.lastX !== undefined) {
        engine.lastX = dec(stateData.lastX);
      }

      if (typeof stateData.angleMode === 'string' && Object.values(AngleMode).includes(stateData.angleMode)) {
        engine.angleMode = stateData.angleMode;
      }

      if (typeof stateData.pc === 'number') {
        const maxPc = engine.program.length();
        engine.pc = Math.max(0, Math.min(maxPc, Math.floor(stateData.pc)));
      }

      return engine;
    } catch (error) {
      console.error('Import error:', error);
      throw new Error('Invalid state data');
    }
  }

  startEntry(digit) {
    const engine = this.clone();
    engine.entering = true;
    engine.entryBuffer = digit;
    engine.shifted = false;
    engine.gShifted = false;
    return engine;
  }

  startEntryText(text) {
    const engine = this.clone();
    engine.entering = true;
    engine.entryBuffer = text;
    engine.shifted = false;
    engine.gShifted = false;
    return engine;
  }

  appendDigit(digit) {
    const engine = this.clone();
    if (engine.entryBuffer === '0' && !engine.entryBuffer.includes('.')) {
      engine.entryBuffer = digit;
    } else {
      engine.entryBuffer += digit;
    }
    return engine;
  }

  appendDecimal() {
    const engine = this.clone();
    if (!engine.entryBuffer.includes('.')) {
      engine.entryBuffer += '.';
    }
    return engine;
  }

  appendExponent() {
    const engine = this.clone();
    if (!engine.entryBuffer.includes('e')) {
      engine.entryBuffer += 'e';
    }
    return engine;
  }

  appendExponentSign(sign) {
    const engine = this.clone();
    const match = engine.entryBuffer.match(/^(.*)e([+-]?)(.*)$/);
    if (match) {
      const [, base, , exp] = match;
      const expDigits = exp.replace(/[^0-9]/g, '');
      engine.entryBuffer = base + 'e' + sign + expDigits;
    }
    return engine;
  }

  toggleExponentSign() {
    const engine = this.clone();
    const match = engine.entryBuffer.match(/^(.*)e([+-]?)(.*)$/);
    if (match) {
      const [, base, sign, exp] = match;
      const newSign = sign === '-' ? '' : '-';
      engine.entryBuffer = base + 'e' + newSign + exp;
    }
    return engine;
  }

  commitEntry() {
    const engine = this.clone();

    if (/e[+-]?$/.test(engine.entryBuffer)) {
      engine.stack = engine.stack.setX(NaN);
      engine.entering = false;
      engine.errorMessage = 'Error';
      return engine;
    }

    if (!VALID_NUMBER_PATTERN.test(engine.entryBuffer)) {
      engine.stack = engine.stack.setX(NaN);
      engine.entering = false;
      engine.errorMessage = 'Invalid Number';
      return engine;
    }

    const num = parseFloat(engine.entryBuffer);
    if (!isNaN(num) && isFinite(num)) {
      engine.stack = engine.stack.setX(num);
    } else {
      engine.stack = engine.stack.setX(NaN);
      engine.errorMessage = 'Error';
    }
    engine.entering = false;
    return engine;
  }

  executeOperation(opName, arg = null) {
    let engine = this.clone();

    engine.errorMessage = null;

    // Angle mode ops
    if (opName === 'DEG' || opName === 'RAD' || opName === 'GRD' || opName === 'GRAD' || opName === 'GRA') {
      engine.angleMode = (opName === 'RAD') ? 'RAD' : ((opName === 'DEG') ? 'DEG' : 'GRD');
      engine.shifted = false;
      engine.gShifted = false;
      return engine;
    }

    // Program mode toggle
    if (opName === 'PRGM') {
      engine.programMode = !engine.programMode;
      engine.running = false;
      engine.shifted = false;
      engine.gShifted = false;
      return engine;
    }

    // Macro/literal support: push a numeric literal onto X
    if (opName === 'NUMBER') {
      const raw = (arg ?? '').toString().trim();
      if (!raw || /e[+-]?$/.test(raw) || !VALID_NUMBER_PATTERN.test(raw)) {
        engine.stack = engine.stack.setX(NaN);
        engine.errorMessage = 'Invalid Number';
        engine.entering = false;
        engine.entryBuffer = '0';
        if (engine.running || engine.programMode) {
          engine.pc += 1;
        }
        return engine;
      }
      const num = parseFloat(raw);
      engine.lastX = engine.stack.x;
      // When running a program, NUMBER should lift the stack like normal number entry
      if (engine.running) {
        engine.stack = engine.stack.push(num);
      } else {
        engine.stack = engine.stack.setX(num);
      }
      engine.entering = false;
      engine.entryBuffer = '0';
      engine.shifted = false;
      engine.gShifted = false;
      if (engine.running || engine.programMode) {
        engine.pc += 1;
      }
      return engine;
    }

    if (opName === 'ENTER' && engine.entering) {
      if (/e[+-]?$/.test(engine.entryBuffer)) {
        engine.stack = engine.stack.setX(NaN);
        engine.errorMessage = 'Error';
        engine.entering = false;
      } else if (!VALID_NUMBER_PATTERN.test(engine.entryBuffer)) {
        engine.stack = engine.stack.setX(NaN);
        engine.errorMessage = 'Invalid Number';
        engine.entering = false;
      } else {
        const num = parseFloat(engine.entryBuffer);
        if (!isNaN(num) && isFinite(num)) {
          engine.stack = engine.stack.setX(num);
          engine.stack = engine.stack.enter();
        } else {
          engine.stack = engine.stack.setX(NaN);
          engine.errorMessage = 'Error';
        }
        engine.entering = false;
      }
      engine.shifted = false;
      engine.gShifted = false;
      return engine;
    }

    if (engine.entering) {
      engine = engine.commitEntry();
    }

    const context = {
      stack: engine.stack,
      memory: engine.memory,
      program: engine.program,
      lastX: engine.lastX,
      angleMode: engine.angleMode,
      pc: engine.pc,
      arg: arg,
      returnStack: engine.returnStack
    };

    try {
      const result = engine.operations.execute(opName, context);

      if (result.stack !== undefined) engine.stack = result.stack;
      if (result.memory !== undefined) engine.memory = result.memory;
      if (result.lastX !== undefined) engine.lastX = result.lastX;
      if (result.error !== undefined) engine.errorMessage = result.error;

      // Normalize domain errors for unary functions that yield NaN
      if ((engine.errorMessage == null || engine.errorMessage === '') &&
          (opName === 'sqrt' || opName === 'log' || opName === 'ln' || opName === 'asin' || opName === 'acos') &&
          Number.isNaN(engine.stack.x)) {
        engine.errorMessage = 'Domain error';
      }

      if (engine.running || engine.programMode) {
        if (result.jump !== undefined && result.jump !== null) {
          engine.pc = result.jump;
        } else if (result.jump === null) {
          engine.running = false;
        }

        if (result.pushReturn !== undefined) {
          engine.returnStack = [...engine.returnStack, result.pushReturn];
        }
        if (result.popReturn) {
          if (engine.returnStack.length > 0) {
            engine.pc = engine.returnStack[engine.returnStack.length - 1];
            engine.returnStack = engine.returnStack.slice(0, -1);
          } else {
            engine.running = false;
          }
        }
        if (result.halt) {
          engine.running = false;
          if (result.pc !== undefined) engine.pc = result.pc;
        }
        if (result.skip !== undefined) {
          engine.pc += result.skip;
        } else if (result.jump === undefined && !result.popReturn) {
          engine.pc += 1;
        }
      }
    } catch (error) {
      console.error('Operation error:', error);
      engine.errorMessage = 'Exec Error';
      engine.running = false;
    }

    engine.shifted = false;
    engine.gShifted = false;

    return engine;
  }

  step() {
    const engine = this.clone();

    if (engine.pc >= engine.program.length()) {
      engine.running = false;
      return engine;
    }

    if (engine.instructionCount >= MAX_INSTRUCTIONS_PER_RUN) {
      engine.running = false;
      engine.errorMessage = 'Timeout';
      return engine;
    }

    engine.instructionCount++;

    const instr = engine.program.getInstruction(engine.pc);
    if (!instr) {
      engine.running = false;
      return engine;
    }

    try {
      return engine.executeOperation(instr.op, instr.arg);
    } catch (error) {
      console.error('Step error:', error);
      const errorEngine = engine.clone();
      errorEngine.running = false;
      errorEngine.errorMessage = 'Exec Error';
      return errorEngine;
    }
  }

  addProgramInstruction(op, arg = null) {
    const engine = this.clone();
    engine.program = engine.program.addInstruction(op, arg);
    engine.pc = engine.program.length();
    return engine;
  }

  clearProgram() {
    const engine = this.clone();
    engine.program = new ProgramManager();
    engine.pc = 0;
    engine.returnStack = [];
    engine.shifted = false;
    engine.gShifted = false;
    return engine;
  }

  startRun() {
    const engine = this.clone();
    if (engine.pc >= engine.program.length()) {
      engine.pc = 0;
    }
    engine.running = true;
    engine.instructionCount = 0;
    return engine;
  }

  stopRun() {
    const engine = this.clone();
    engine.running = false;
    return engine;
  }

  setAngleMode(mode) {
    const engine = this.clone();
    engine.angleMode = mode;
    engine.shifted = false;
    engine.gShifted = false;
    return engine;
  }

  clearAll() {
    const engine = this.clone();
    engine.stack = new StackManager();
    engine.memory = new MemoryManager();
    engine.entering = false;
    engine.entryBuffer = '0';
    engine.errorMessage = null;
    engine.shifted = false;
    engine.gShifted = false;
    return engine;
  }

  getDisplay() {
    if (this.waitingForArg) {
      return this.pendingOp + ' _';
    }

    if (this.programMode) {
      return String(this.pc + 1).padStart(3, '0');
    }

    if (this.entering) {
      return this.entryBuffer;
    }

    if (this.errorMessage) {
      return this.errorMessage;
    }

    return formatStackValue(this.stack.x);
  }
}
