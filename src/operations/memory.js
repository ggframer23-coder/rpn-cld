/**
 * Memory Operations
 * Operations for storing and recalling values from memory registers
 */

export const memoryOperations = [
  {
    name: 'STO',
    handler: (ctx) => ({
      memory: ctx.memory.store(ctx.arg, ctx.stack.x)
    }),
    metadata: {
      category: 'memory',
      label: 'STO',
      takesArgument: true,
      gShiftKey: 'INT',
      description: 'Store X in register'
    }
  },
  {
    name: 'RCL',
    handler: (ctx) => ({
      stack: ctx.stack.push(ctx.memory.recall(ctx.arg))
    }),
    metadata: {
      category: 'memory',
      label: 'RCL',
      takesArgument: true,
      gShiftKey: 'MEM',
      description: 'Recall value from register'
    }
  }
];
