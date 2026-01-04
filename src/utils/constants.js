/**
 * Constants and Configuration
 * Extracted from rpn-calc.html
 */

// Version constants
export const UI_VERSION = "5.4.9";
export const ENGINE_VERSION = "core@5.4.3";
export const EXPORT_VERSION = "hp15c-export@1";
export const MACRO_VERSION = "hp15c-macro@1";
export const VERIFY_VERSION = "hp15c-verify@1";
export const BUILD_ID = "release2-safe-overlay";

// Valid memory registers (0-9, A-F) - 16 hex registers
export const VALID_REGISTERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];

// Program execution limits
export const MAX_RETURN_DEPTH = 64;
export const MAX_INSTRUCTIONS_PER_RUN = 100000;

// Number validation pattern
export const VALID_NUMBER_PATTERN = /^-?\d*\.?\d*(?:e[+-]?\d+)?$/i;

// History limit for undo/redo
export const MAX_HISTORY = 300;
