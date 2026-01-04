/**
 * Program Operations
 * Operations for program flow control
 */

import { MAX_RETURN_DEPTH } from '../utils/constants.js';

export const programOperations = [
  {
    name: 'LBL',
    handler: (ctx) => ({}),
    metadata: {
      category: 'program',
      label: 'LBL',
      takesArgument: true,
      description: 'Define a label'
    }
  },
  {
    name: 'GTO',
    handler: (ctx) => {
      const addr = ctx.program.getLabelAddress(ctx.arg);
      if (addr === null) {
        return { error: 'Label Not Found', halt: true };
      }
      return { jump: addr };
    },
    metadata: {
      category: 'program',
      label: 'GTO',
      takesArgument: true,
      gShiftKey: 'HYP',
      description: 'Go to label'
    }
  },
  {
    name: 'GSB',
    handler: (ctx) => {
      const addr = ctx.program.getLabelAddress(ctx.arg);
      if (addr === null) {
        return { error: 'Label Not Found', halt: true };
      }
      if (ctx.returnStack.length >= MAX_RETURN_DEPTH) {
        return { error: 'Stack Overflow', halt: true };
      }
      return {
        jump: addr,
        pushReturn: ctx.pc + 1
      };
    },
    metadata: {
      category: 'program',
      label: 'GSB',
      takesArgument: true,
      gShiftKey: 'RTN',
      description: 'Gosub to label (subroutine call)'
    }
  },
  {
    name: 'RTN',
    handler: (ctx) => ({
      popReturn: true
    }),
    metadata: {
      category: 'program',
      label: 'RTN',
      description: 'Return from subroutine'
    }
  },
  {
    name: 'R/S',
    handler: (ctx) => ({
      halt: true,
      pc: ctx.pc + 1
    }),
    metadata: {
      category: 'program',
      label: 'R/S',
      gShiftKey: 'P/R',
      description: 'Run/Stop program'
    }
  },
  {
    name: 'x=0',
    handler: (ctx) => ({
      skip: (isNaN(ctx.stack.x) || ctx.stack.x !== 0) ? 1 : 2
    }),
    metadata: {
      category: 'program',
      label: 'x=0',
      description: 'Skip next instruction if X ≠ 0'
    }
  },
  {
    name: 'x≠0',
    handler: (ctx) => ({
      skip: (isNaN(ctx.stack.x) || ctx.stack.x === 0) ? 1 : 2
    }),
    metadata: {
      category: 'program',
      label: 'x≠0',
      description: 'Skip next instruction if X = 0'
    }
  },
  {
    name: 'x≤y',
    handler: (ctx) => ({
      skip: (isNaN(ctx.stack.x) || isNaN(ctx.stack.y) || ctx.stack.x > ctx.stack.y) ? 1 : 2
    }),
    metadata: {
      category: 'program',
      label: 'x≤y',
      description: 'Skip next instruction if X > Y'
    }
  }
];
