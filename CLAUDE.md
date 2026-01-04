# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an RPN (Reverse Polish Notation) calculator based on the HP-15C design, now implemented as a modern modular React application with Vite build system.

**Key characteristics:**
- Modular architecture: Source code organized in `src/` directory
- Modern build system: Vite for fast development and optimized production builds
- Comprehensive testing: Vitest for unit tests (93 tests), Playwright for E2E tests
- React + Hooks: Uses React 18 with modern hooks (useState, useCallback, useEffect)
- TypeScript-ready: JavaScript modules with ES6+ syntax

**Legacy version:**
- The original single-file version (`rpn-calc.html`) is still available for backwards compatibility
- Uses Babel standalone for in-browser JSX transformation
- Self-contained with React loaded from CDN

## Architecture

### Core Classes (in `src/core/`)

The calculator is built on a clean separation of concerns:

1. **StackManager** (`src/core/StackManager.js`)
   - Manages RPN stack (X, Y, Z, T registers)
   - Immutable operations: `enter()`, `swap()`, `rollDown()`, `rollUp()`, `clearX()`
   - Stack manipulation: `push()`, `setX()`, `monadic()`, `dyadic()`

2. **MemoryManager** (`src/core/MemoryManager.js`)
   - Manages storage registers (0-9, A-F)
   - Operations: `store(register, value)`, `recall(register)`
   - Supports 16 registers total (VALID_REGISTERS constant)

3. **ProgramManager** (`src/core/ProgramManager.js`)
   - Stores and manages calculator programs
   - Label tracking: `getLabelAddress(label)` finds LBL positions
   - Program storage as array of instruction objects: `{op: 'opName', arg: value}`

4. **AngleMode** (`src/core/AngleMode.js`)
   - Handles DEG/RAD/GRD conversions
   - Methods: `toRadians()`, `fromRadians()`

5. **OperationRegistry** (`src/operations/OperationRegistry.js`)
   - Central registry for all calculator operations
   - Operations registered via `register(opName, handler, metadata)`
   - Handlers receive context object with: `{stack, memory, program, lastX, arg, pc, returnStack, angleMode}`
   - Handlers return update objects: `{stack?, memory?, error?, halt?, jump?, pushReturn?, popReturn?, skip?}`

6. **CalculatorEngine** (`src/core/CalculatorEngine.js`)
   - Main state container and coordinator
   - State: stack, memory, program, registers, lastX, angleMode, programMode, running, errorMessage
   - Key methods:
     - `executeOperation(opName, arg)`: Executes single operation
     - `runProgram()`: Executes program with instruction limit (MAX_INSTRUCTIONS_PER_RUN = 100000)
     - `clone()`: Deep copy for immutable state updates
     - `exportState()` / `importState()`: JSON serialization

### React Component Structure (in `src/ui/`)

**RPNCalculator** (`src/ui/RPNCalculator.jsx`) - Main component
- Manages UI state: display, buttons, history
- Features:
  - History/undo system (MAX_HISTORY states)
  - Keyboard support for all operations
  - Program mode support
  - Angle mode switching (DEG/RAD/GRD)
  - State management with React hooks

**Display** (`src/ui/Display.jsx`) - Display component
- Shows current X register value
- Displays stack (Y, Z, T registers)
- Shows error messages and mode indicators

**Button** (`src/ui/Button.jsx`) - Button component
- Renders calculator buttons with labels
- Supports shift/g-shift modes
- Handles click events

### Operation System (in `src/operations/`)

Operations are organized into modules and registered via `createOperationRegistry()`:

- **Arithmetic** (`src/operations/arithmetic.js`): `+`, `-`, `*`, `/`, `1/x`, `sqrt`, `x^2`, `y^x`, `abs`, `chs`
- **Transcendental** (`src/operations/transcendental.js`): `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `ln`, `log`, `exp`, `10^x`, `pi`
- **Stack** (`src/operations/stack.js`): `ENTER`, `x↔y`, `R↓`, `R↑`, `clx`, `lstx`
- **Memory** (`src/operations/memory.js`): `STO`, `RCL`
- **Program** (`src/operations/program.js`): `LBL`, `GTO`, `GSB`, `RTN`, `R/S`, `x=0`, `x≠0`, `x≤y`, `PRGM`

Each operation is defined as an object with:
- `name`: Operation identifier
- `handler`: Function that receives context and returns state updates
- `metadata`: Optional metadata (category, description, etc.)

## Testing

### Verification Suite Format

Test suites are JSON files following the `rpn-calc-verify-suite@1` schema (see `rpn-calc-verify-suite.json`):

```json
{
  "schema": "rpn-calc-verify-suite@1",
  "title": "Suite Name",
  "version": "x.y",
  "tests": [
    {
      "name": "Test description",
      "code": [
        {"op": "NUMBER", "arg": "123"},
        {"op": "ENTER"},
        {"op": "+"}
      ],
      "expect": {
        "x": 246,
        "y": 123,
        "error": null,
        "angleMode": "DEG",
        "programMode": false
      }
    }
  ]
}
```

### Unit Tests (Vitest)

Run unit tests with Vitest:

```bash
npm test              # Run tests once
npm run test:watch    # Run in watch mode
npm run test:coverage # Generate coverage report
```

Unit tests are located in `tests/` directory:
- `tests/core/`: Tests for core classes (StackManager, MemoryManager, etc.)
- `tests/operations/`: Tests for operation modules
- 93 total tests covering all core functionality

### End-to-End Tests (Playwright)

Run E2E tests with verification suite:

```bash
npm run test:e2e        # Run headless
npm run test:e2e:headed # Run with browser visible
npm run test:e2e:ui     # Run in interactive UI mode
```

E2E tests use the verification suite JSON format:
- Each test gets a fresh CalculatorEngine
- Code instructions executed sequentially
- Expectations checked with numeric tolerance
- Reports include full state dump on failures

## File Organization

### Source Files
- `src/core/`: Core calculator classes (StackManager, MemoryManager, ProgramManager, AngleMode, CalculatorEngine)
- `src/operations/`: Operation modules (arithmetic, transcendental, stack, memory, program)
- `src/ui/`: React components (RPNCalculator, Display, Button)
- `src/styles/`: CSS files (calculator.css, buttons.css, modals.css)
- `src/utils/`: Utilities (constants.js, formatters.js)
- `src/App.jsx`: App root component
- `src/main.jsx`: Entry point

### Tests
- `tests/core/`: Unit tests for core classes
- `tests/operations/`: Unit tests for operations
- `tests/setup.js`: Vitest setup

### Configuration
- `vite.config.js`: Vite build configuration
- `vitest.config.js`: Vitest test configuration
- `package.json`: Dependencies and scripts

### Legacy
- `rpn-calc.html`: Original single-file version
- `rpn-calc-verify-suite.json`: E2E test suite

## Version Constants

Defined in `src/utils/constants.js`:
- `UI_VERSION`: "5.4.9"
- `ENGINE_VERSION`: "core@5.4.3"
- `EXPORT_VERSION`: "hp15c-export@1"
- `MACRO_VERSION`: "hp15c-macro@1"
- `VERIFY_VERSION`: "hp15c-verify@1"
- `BUILD_ID`: Build identifier for tracking

## Development Workflow

### Making Changes

1. Edit files in `src/` directory
2. Changes hot-reload automatically with `npm run dev`
3. Run `npm test` to verify unit tests pass
4. Run `npm run build` to create production build

### Adding New Operations

1. Add operation to appropriate file in `src/operations/`:
   ```javascript
   // In src/operations/arithmetic.js (for example)
   export const arithmeticOperations = [
     // ... existing operations
     {
       name: 'myOp',
       handler: (ctx) => ({
         stack: ctx.stack.monadic((x) => /* transform x */),
         lastX: ctx.stack.x
       }),
       metadata: { category: 'arithmetic' }
     }
   ];
   ```

2. Add button in `src/ui/RPNCalculator.jsx` (if needed)

3. Add unit tests in appropriate test file (e.g., `tests/operations/arithmetic.test.js`)

4. Update UI_VERSION and ENGINE_VERSION in `src/utils/constants.js`

### Adding Tests

1. Edit or create a verification suite JSON file
2. Add test object to `tests` array with `code` and `expect` fields
3. Load and run in the UI

## Important Constraints

- **Return stack depth**: MAX_RETURN_DEPTH = 64 (GSB nesting limit)
- **Program execution limit**: MAX_INSTRUCTIONS_PER_RUN = 100000
- **Valid registers**: 0-9, A-F (16 total, full hex)
- **Number display**: Scientific notation for |x| >= 1e10 or |x| < 1e-3
- **Numeric tolerance**: Tests use approximate equality for floating point

## State Persistence

The calculator supports full state export/import:
- Export format: `rpn-calc-export@1` JSON schema
- Includes: stack, registers, program, memory, angleMode, lastX
- Files named: `rpn-calc-state-YYYY-MM-DD.json`

## Macro System

Macros are pre-programmed sequences:
- Format: Array of instruction objects `{op: string, arg?: any}`
- Special `NUMBER` op for literals: `{op: 'NUMBER', arg: '123'}`
- Example macros defined in `EXAMPLE_MACROS` (line ~1782)
- Recording captures all operations during a session
- Playback executes recorded operations in sequence
