/**
 * Arithmetic Operations
 * Basic arithmetic operations for the RPN calculator
 */

export const arithmeticOperations = [
  {
    name: '+',
    handler: (ctx) => ({
      stack: ctx.stack.dyadic((y, x) => y + x),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: '+',
      keyboardShortcut: '+',
      gShiftKey: 'Cy,x',
      description: 'Add Y and X'
    }
  },
  {
    name: '-',
    handler: (ctx) => ({
      stack: ctx.stack.dyadic((y, x) => y - x),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: '−',
      keyboardShortcut: '-',
      gShiftKey: 'TEST',
      description: 'Subtract X from Y'
    }
  },
  {
    name: '*',
    handler: (ctx) => ({
      stack: ctx.stack.dyadic((y, x) => y * x),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: '×',
      keyboardShortcut: '*',
      gShiftKey: 'x=0',
      description: 'Multiply Y and X'
    }
  },
  {
    name: '/',
    handler: (ctx) => {
      if (ctx.stack.x === 0) {
        return { stack: ctx.stack.setX(NaN), lastX: ctx.stack.x, error: 'Divide by 0' };
      }
      return {
        stack: ctx.stack.dyadic((y, x) => y / x),
        lastX: ctx.stack.x
      };
    },
    metadata: {
      category: 'arithmetic',
      label: '÷',
      keyboardShortcut: '/',
      gShiftKey: 'x≤y',
      description: 'Divide Y by X'
    }
  },
  {
    name: 'y^x',
    handler: (ctx) => ({
      stack: ctx.stack.dyadic((y, x) => Math.pow(y, x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: 'yˣ',
      shiftKey: '%',
      description: 'Raise Y to the power of X'
    }
  },
  {
    name: 'sqrt',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.sqrt(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: '√x',
      shiftKey: 'x²',
      description: 'Square root of X'
    }
  },
  {
    name: 'x²',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => x * x),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: 'x²',
      description: 'Square of X'
    }
  },
  {
    name: '1/x',
    handler: (ctx) => {
      if (ctx.stack.x === 0) {
        return { stack: ctx.stack.setX(NaN), lastX: ctx.stack.x, error: 'Divide by 0' };
      }
      return {
        stack: ctx.stack.monadic(x => 1 / x),
        lastX: ctx.stack.x
      };
    },
    metadata: {
      category: 'arithmetic',
      label: '1/x',
      shiftKey: 'Δ%',
      description: 'Reciprocal of X'
    }
  },
  {
    name: 'chs',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => -x),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: 'CHS',
      gShiftKey: 'ABS',
      description: 'Change sign of X'
    }
  },
  {
    name: 'abs',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.abs(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'arithmetic',
      label: 'ABS',
      description: 'Absolute value of X'
    }
  }
];
