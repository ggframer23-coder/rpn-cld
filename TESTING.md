# Testing Documentation

## Test Framework Setup

The project uses Playwright for automated end-to-end testing of the RPN calculator.

## Running Tests

```bash
# Install dependencies (first time only)
npm install
npm run install:browsers

# Run all tests
npm test

# Run tests with visible browser
npm run test:headed

# Run tests in interactive UI mode
npm run test:ui
```

## Test Suite Coverage

The automated tests use `rpn-calc-verify-suite.json` which includes **91 test cases** covering:

- ✅ Basic arithmetic operations (+, -, *, /)
- ✅ RPN stack operations (ENTER, x↔y, R↓, R↑, CLX, LSTX)
- ✅ Trigonometric functions (sin, cos, tan, asin, acos, atan)
- ✅ Logarithmic functions (ln, log, e^x, 10^x)
- ✅ Power functions (x^2, sqrt, y^x)
- ✅ Statistical functions (Σ+, Σ-, mean, std dev)
- ✅ Memory operations (STO, RCL)
- ✅ Constants (π)
- ✅ Angle mode switching (DEG, RAD, GRD)
- ✅ Display formatting
- ✅ Error handling (NaN values)
- ✅ Program execution with labels and conditionals

## Current Test Results

**Latest run: 91/91 tests passing (100% pass rate)** ✅

All test cases pass successfully! The verification suite validates:
- All arithmetic operations
- RPN stack manipulation
- Trigonometric and logarithmic functions
- Error handling with NaN values
- Program execution with conditionals
- Nested subroutine calls (GSB/RTN)
- Memory operations
- Angle mode switching

### Fixed Issues

#### 1. NaN Comparison Issues (7 tests) - FIXED ✅
**Problem**: Tests expected string "NaN" but test runner didn't handle conversion
**Solution**: Enhanced `_isNumberClose()` to convert string "NaN" to actual NaN and treat null/NaN as equivalent

#### 2. Conditional Skip Logic (2 tests) - FIXED ✅
**Problem**: Conditional tests (x=0, x≠0, x≤y) had inverted skip values
**Solution**: Fixed to return skip:2 when condition is TRUE (skip next), skip:1 when FALSE (continue)

#### 3. Program NUMBER Operation (1 test) - FIXED ✅
**Problem**: NUMBER instruction in programs caused infinite loops and didn't preserve stack
**Solution**:
- Increment PC when running/programMode to advance through program
- Use stack.push() instead of setX() when running to lift stack and preserve values

## Test Architecture

### Test Files

- `tests/calculator.spec.js`: Main test suite
  - Loads the calculator HTML page
  - Injects verification suite JSON
  - Executes tests in browser context
  - Reports results with detailed failure information

- `playwright.config.js`: Playwright configuration
  - Auto-starts http-server on port 8080
  - Configured for Chromium browser
  - HTML reporter for detailed results

### How Tests Work

1. Playwright starts the local HTTP server
2. Opens the calculator HTML page in a headless browser
3. Waits for React to initialize
4. Injects the verification suite JSON
5. Executes each test by:
   - Creating a fresh CalculatorEngine
   - Running the test code sequence
   - Comparing actual vs expected state
6. Reports pass/fail with detailed diffs

### Test Suite JSON Format

```json
{
  "schema": "rpn-calc-verify-suite@1",
  "title": "Test Suite Name",
  "tests": [
    {
      "name": "Test description",
      "code": [
        {"op": "NUMBER", "arg": "5"},
        {"op": "ENTER"},
        {"op": "+"}
      ],
      "expect": {
        "x": 10,
        "y": 5,
        "error": null,
        "angleMode": "DEG"
      }
    }
  ]
}
```

## Manual Testing

You can also run tests manually through the UI:

1. Open `rpn-calc.html` in a browser
2. Click the settings gear icon (⚙)
3. Use "Load Verify Suite" to import a JSON test file
4. Click "Run Verify Suite"
5. View results with ✅/❌ indicators and detailed state on failures

## Adding New Tests

1. Edit `rpn-calc-verify-suite.json`
2. Add a new test object to the `tests` array
3. Run `npm test` to verify
4. Tests are automatically picked up - no code changes needed

## Continuous Integration

The test suite is designed to be CI-friendly:
- Automatic server startup/shutdown
- Headless browser execution
- Exit code 0 on success, non-zero on failure
- HTML report generation in `playwright-report/`

## Troubleshooting

### Tests fail to start
- Ensure port 8080 is available
- Run `npm run serve` manually to check for HTTP server issues

### Browser not found
- Run `npm run install:browsers` to download Chromium

### Tests timeout
- Increase timeout in `playwright.config.js`
- Check browser console for JavaScript errors

### All tests fail
- Verify `window.CalculatorEngine` is exposed (line ~1918 in HTML file)
- Check that HTML file loads correctly in browser manually
