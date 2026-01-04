/**
 * OperationRegistry - Central registry for calculator operations
 * Operations are registered with metadata for UI generation and keyboard shortcuts
 */

export class OperationRegistry {
  constructor() {
    this.operations = new Map();
    this.metadata = new Map();
  }

  /**
   * Register an operation with its handler and metadata
   * @param {string} opName - Operation name
   * @param {Function} handler - Operation handler function
   * @param {Object} metadata - Operation metadata (category, label, keyboard shortcuts, etc.)
   */
  register(opName, handler, metadata = {}) {
    this.operations.set(opName, handler);
    this.metadata.set(opName, {
      category: metadata.category || 'misc',
      label: metadata.label || opName,
      keyboardShortcut: metadata.keyboardShortcut || null,
      shiftKey: metadata.shiftKey || null,
      gShiftKey: metadata.gShiftKey || null,
      takesArgument: metadata.takesArgument || false,
      description: metadata.description || '',
      ...metadata
    });
  }

  /**
   * Execute an operation
   * @param {string} opName - Operation name
   * @param {Object} context - Execution context (stack, memory, program, etc.)
   * @returns {Object} Result object with updates
   */
  execute(opName, context) {
    const handler = this.operations.get(opName);
    if (!handler) {
      throw new Error(`Unknown operation: ${opName}`);
    }
    return handler(context);
  }

  /**
   * Check if an operation exists
   */
  has(opName) {
    return this.operations.has(opName);
  }

  /**
   * Get all operations in a category
   */
  getByCategory(category) {
    return Array.from(this.metadata.entries())
      .filter(([_, meta]) => meta.category === category)
      .map(([op, _]) => op);
  }

  /**
   * Get metadata for an operation
   */
  getMetadata(opName) {
    return this.metadata.get(opName);
  }

  /**
   * Get all operation names
   */
  getAllOperations() {
    return Array.from(this.operations.keys());
  }
}
