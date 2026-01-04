# RPN Calculator

A full-featured RPN (Reverse Polish Notation) scientific calculator implemented as a single-page HTML application with React. Based on the HP-15C design.

## Features

- Complete RPN (Reverse Polish Notation) calculator implementation
- All HP-15C operations: arithmetic, trigonometric, logarithmic, statistical
- Programmable with labels, subroutines, and conditionals
- **Help System**: Comprehensive in-app documentation with search
- **Example Programs**: 4 pre-built programs (Factorial, Quadratic, Pi, Fibonacci)
- **State Management**: Export/import complete calculator state
- **Verification Suite**: Load and run test suites with pass/fail reporting
- **Haptic Feedback**: Configurable vibration on mobile devices
- Undo/Redo history (300 states)
- Keyboard shortcuts

## Quick Start

### Option 1: Modular Build System (Recommended)

The calculator is now available as a modern modular React application with Vite:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

   Then open http://localhost:5173 in your browser.

3. **Build for production:**
   ```bash
   npm run build
   ```

   The built files will be in the `dist/` directory.

### Option 2: Legacy Single-File Version

For backwards compatibility, the original single-file version is still available:

Simply open `rpn-calc.html` in your browser. No build step required!

## Testing

### Unit Tests (Vitest)

Run the unit test suite:

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

The unit test suite includes 93 tests covering:
- Core classes (StackManager, MemoryManager, ProgramManager, AngleMode)
- CalculatorEngine operations and state management
- Arithmetic, transcendental, and other operations

You can also load and run custom verification suites:
1. Click the "M" button (Macros & Programs)
2. Use "📋 Load Suite" to import a JSON test file
3. Click "▶ Run Suite" to execute all tests
4. Save results with "💾 Save Report"

### End-to-End Tests (Playwright)

Run the E2E test suite:

```bash
# Install browsers (first time only)
npm run install:browsers

# Run E2E tests headless (CI mode)
npm run test:e2e

# Run E2E tests with browser visible
npm run test:e2e:headed

# Run E2E tests in interactive UI mode
npm run test:e2e:ui
```

The E2E test suite (`rpn-calc-verify-suite.json`) includes comprehensive tests for:
- Basic arithmetic operations
- RPN stack operations
- Trigonometric functions
- Logarithmic functions
- Statistical functions
- Program execution
- Conditional branching
- Macro playback

### Manual Testing in Browser

1. Open the calculator in your browser
2. Click the settings gear icon (⚙)
3. Use "Load Verify Suite" to import `rpn-calc-verify-suite.json`
4. Click "Run Verify Suite"
5. View results with pass/fail indicators

## Development

### Project Structure

```
.
├── src/                         # Source files
│   ├── core/                    # Core calculator classes
│   │   ├── StackManager.js      # RPN stack management
│   │   ├── MemoryManager.js     # Storage registers
│   │   ├── ProgramManager.js    # Program storage
│   │   ├── AngleMode.js         # Angle mode handling
│   │   └── CalculatorEngine.js  # Main coordinator
│   ├── operations/              # Operation modules
│   │   ├── arithmetic.js        # +, -, *, /, etc.
│   │   ├── transcendental.js    # sin, cos, ln, etc.
│   │   ├── stack.js             # ENTER, x↔y, R↓, etc.
│   │   ├── memory.js            # STO, RCL
│   │   ├── program.js           # LBL, GTO, GSB, RTN
│   │   ├── OperationRegistry.js # Operation registry
│   │   └── index.js             # Exports all operations
│   ├── ui/                      # React components
│   │   ├── RPNCalculator.jsx    # Main calculator component
│   │   ├── Display.jsx          # Display component
│   │   └── Button.jsx           # Button component
│   ├── styles/                  # CSS files
│   │   ├── calculator.css       # Main layout
│   │   ├── buttons.css          # Button styling
│   │   └── modals.css           # Modal dialogs
│   ├── utils/                   # Utilities
│   │   ├── constants.js         # Constants and versions
│   │   └── formatters.js        # Number formatting
│   ├── App.jsx                  # App root component
│   └── main.jsx                 # Entry point
├── tests/                       # Test files
│   ├── core/                    # Core class tests
│   │   ├── StackManager.test.js
│   │   ├── MemoryManager.test.js
│   │   ├── ProgramManager.test.js
│   │   ├── AngleMode.test.js
│   │   └── CalculatorEngine.test.js
│   ├── operations/              # Operation tests
│   │   └── arithmetic.test.js
│   └── setup.js                 # Test setup
├── dist/                        # Build output (generated)
├── public/                      # Static assets
├── rpn-calc.html                # Legacy single-file version
├── rpn-calc-verify-suite.json   # E2E test suite
├── index.html                   # Vite entry HTML
├── vite.config.js               # Vite configuration
├── vitest.config.js             # Vitest configuration
├── package.json                 # Dependencies and scripts
├── CLAUDE.md                    # AI assistant guidance
├── TESTING.md                   # Testing documentation
└── README.md                    # This file
```

### Making Changes

1. Edit files in `src/` directory
2. Changes will hot-reload automatically with `npm run dev`
3. Run `npm test` to verify unit tests pass
4. Run `npm run build` to create production build

### Architecture

The calculator uses a clean separation of concerns:

- **StackManager**: RPN stack (X, Y, Z, T registers)
- **MemoryManager**: Storage registers (0-9, A-F) - 16 hex registers
- **ProgramManager**: Program storage and label tracking
- **OperationRegistry**: Central operation system
- **CalculatorEngine**: Main state coordinator
- **RPNCalculator**: React UI component

See [CLAUDE.md](CLAUDE.md) for detailed architecture documentation.

### Adding New Operations

1. Add the operation to the appropriate file in `src/operations/`:
   ```javascript
   // In src/operations/arithmetic.js (for example)
   {
     name: 'myOp',
     handler: (ctx) => ({
       stack: ctx.stack.monadic((x) => /* transform x */),
       lastX: ctx.stack.x
     }),
     metadata: { category: 'arithmetic' }
   }
   ```

2. Add a button in `src/ui/RPNCalculator.jsx` (if needed)

3. Add unit tests in the appropriate test file

4. Run `npm test` to verify tests pass

5. Update version constants in `src/utils/constants.js`

## Testing with Verification Suites

Create custom test suites as JSON files following this format:

```json
{
  "schema": "rpn-calc-verify-suite@1",
  "title": "My Test Suite",
  "version": "1.0",
  "tests": [
    {
      "name": "Test description",
      "code": [
        {"op": "NUMBER", "arg": "5"},
        {"op": "ENTER"},
        {"op": "NUMBER", "arg": "3"},
        {"op": "+"}
      ],
      "expect": {
        "x": 8,
        "y": 5
      }
    }
  ]
}
```

Load and run via the UI settings panel or programmatically via Playwright tests.

## Browser Compatibility

Works in all modern browsers with ES6+ support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

See project documentation for license information.
