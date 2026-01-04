/**
 * Operations Index
 * Aggregates all operation modules and provides a factory function
 * to create a fully-configured OperationRegistry
 */

import { OperationRegistry } from './OperationRegistry.js';
import { arithmeticOperations } from './arithmetic.js';
import { transcendentalOperations } from './transcendental.js';
import { stackOperations } from './stack.js';
import { memoryOperations } from './memory.js';
import { programOperations } from './program.js';

/**
 * Create and configure an OperationRegistry with all operations
 * @returns {OperationRegistry} Configured operation registry
 */
export function createOperationRegistry() {
  const registry = new OperationRegistry();

  // Aggregate all operations
  const allOperations = [
    ...arithmeticOperations,
    ...transcendentalOperations,
    ...stackOperations,
    ...memoryOperations,
    ...programOperations
  ];

  // Register each operation with its metadata
  allOperations.forEach(({ name, handler, metadata }) => {
    registry.register(name, handler, metadata);
  });

  return registry;
}

// Export the registry class and individual operation modules
export { OperationRegistry };
export { arithmeticOperations } from './arithmetic.js';
export { transcendentalOperations } from './transcendental.js';
export { stackOperations } from './stack.js';
export { memoryOperations } from './memory.js';
export { programOperations } from './program.js';
