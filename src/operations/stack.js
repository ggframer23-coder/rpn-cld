/**
 * Stack Operations
 * Operations for manipulating the RPN stack
 */

export const stackOperations = [
  {
    name: 'ENTER',
    handler: (ctx) => ({
      stack: ctx.stack.enter()
    }),
    metadata: {
      category: 'stack',
      label: 'ENTER',
      keyboardShortcut: 'Enter',
      shiftKey: 'LBL',
      gShiftKey: 'LSTx',
      description: 'Duplicate X into Y'
    }
  },
  {
    name: 'x↔y',
    handler: (ctx) => ({
      stack: ctx.stack.swap()
    }),
    metadata: {
      category: 'stack',
      label: 'x↔y',
      gShiftKey: 'RND',
      description: 'Swap X and Y'
    }
  },
  {
    name: 'R↓',
    handler: (ctx) => ({
      stack: ctx.stack.rollDown()
    }),
    metadata: {
      category: 'stack',
      label: 'R↓',
      gShiftKey: 'R↑',
      description: 'Roll stack down'
    }
  },
  {
    name: 'R↑',
    handler: (ctx) => ({
      stack: ctx.stack.rollUp()
    }),
    metadata: {
      category: 'stack',
      label: 'R↑',
      description: 'Roll stack up'
    }
  },
  {
    name: 'clx',
    handler: (ctx) => ({
      stack: ctx.stack.clearX()
    }),
    metadata: {
      category: 'stack',
      label: 'CLx',
      description: 'Clear X register'
    }
  },
  {
    name: 'lstx',
    handler: (ctx) => ({
      stack: ctx.stack.push(ctx.lastX)
    }),
    metadata: {
      category: 'stack',
      label: 'LSTx',
      description: 'Push last X onto stack'
    }
  },
  {
    name: 'pi',
    handler: (ctx) => ({
      stack: ctx.stack.push(Math.PI)
    }),
    metadata: {
      category: 'stack',
      label: 'π',
      description: 'Push π onto stack'
    }
  }
];
