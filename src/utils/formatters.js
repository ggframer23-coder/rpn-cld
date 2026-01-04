/**
 * Number Formatting Utilities
 * Extracted from rpn-calc.html
 */

/**
 * Format a stack value for display
 * Uses scientific notation for very large or very small numbers
 */
export const formatStackValue = (num) => {
  if (num === undefined || num === null) return '0';
  if (isNaN(num)) return 'Error';
  if (!isFinite(num)) return num > 0 ? 'Infinity' : '-Infinity';

  if (Math.abs(num) < 1e10 && Math.abs(num) > 1e-3) {
    return parseFloat(num.toPrecision(10)).toString();
  }
  return num.toExponential(9);
};
