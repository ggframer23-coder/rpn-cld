# Build System Migration Plan

## Overview

This document outlines the migration from a single-file HTML application to a modern modular build system using Vite.

## Migration Goals

1. **Modularization**: Split the monolithic `rpn-calc.html` (~3500 lines) into logical modules
2. **Modern Tooling**: Implement Vite for fast development and optimized production builds
3. **Testing Infrastructure**: Add comprehensive unit testing with Vitest (93 tests)
4. **Maintainability**: Improve code organization and developer experience
5. **Backwards Compatibility**: Preserve the original single-file version

## Architecture Changes

### Before (Single-File)
- All code in `rpn-calc.html`
- React/Babel loaded from CDN
- In-browser JSX transformation
- No build step required
- ~3500 lines in one file

### After (Modular)
- Source organized in `src/` directory
- React as npm dependency
- Vite for bundling and dev server
- Hot module replacement (HMR)
- Separated concerns across ~50 files

## Directory Structure

```
src/
├── core/                      # Core calculator logic
│   ├── StackManager.js        # RPN stack (X, Y, Z, T)
│   ├── MemoryManager.js       # Storage registers (0-9, A-F) - 16 hex
│   ├── ProgramManager.js      # Program storage & labels
│   ├── AngleMode.js           # DEG/RAD/GRD handling
│   └── CalculatorEngine.js    # Main coordinator
│
├── operations/                # Operation modules
│   ├── OperationRegistry.js   # Registry system
│   ├── arithmetic.js          # +, -, *, /, sqrt, etc.
│   ├── transcendental.js      # sin, cos, ln, exp, etc.
│   ├── stack.js               # ENTER, x↔y, R↓, R↑
│   ├── memory.js              # STO, RCL
│   ├── program.js             # LBL, GTO, GSB, RTN
│   └── index.js               # Export aggregator
│
├── ui/                        # React components
│   ├── RPNCalculator.jsx      # Main component (373 lines)
│   ├── Display.jsx            # Stack display
│   └── Button.jsx             # Calculator button
│
├── styles/                    # Stylesheets
│   ├── calculator.css         # Layout & structure
│   ├── buttons.css            # Button styling
│   └── modals.css             # Modal dialogs
│
├── utils/                     # Shared utilities
│   ├── constants.js           # Version constants
│   └── formatters.js          # Number formatting
│
├── App.jsx                    # Root component
└── main.jsx                   # Entry point
```

## Build System Components

### Vite (`vite.config.js`)
- **Plugin**: `@vitejs/plugin-react` for JSX transformation
- **Base Path**: `'./'` for relative paths (portable builds)
- **Output**: `dist/` directory with optimized bundles
- **Source Maps**: Enabled for debugging

### Vitest (`vitest.config.js`)
- **Environment**: jsdom (browser simulation)
- **Globals**: Enabled for describe/it/expect
- **Setup**: `tests/setup.js` loads testing-library
- **Coverage**: Available via `npm run test:coverage`

### Package Scripts
```json
{
  "dev": "vite",                    // Dev server with HMR
  "build": "vite build",            // Production build
  "preview": "vite preview",        // Preview build locally
  "test": "vitest",                 // Run unit tests
  "test:watch": "vitest --watch",   // Watch mode
  "test:e2e": "playwright test"     // E2E tests
}
```

## Testing Strategy

### Unit Tests (Vitest) - 93 tests
- **Core Classes**: StackManager, MemoryManager, ProgramManager, AngleMode, CalculatorEngine
- **Operations**: Arithmetic, transcendental operations
- **Location**: `tests/core/` and `tests/operations/`
- **All tests passing** ✓

### E2E Tests (Playwright)
- Uses existing `rpn-calc-verify-suite.json`
- Tests full user workflows
- Browser automation for UI testing

## Migration Benefits

### Developer Experience
- ✓ **Hot Module Replacement**: Instant feedback during development
- ✓ **Better IDE Support**: Modules enable better autocomplete and navigation
- ✓ **Faster Testing**: Vitest runs tests in milliseconds
- ✓ **Clear Organization**: Easy to find and modify specific functionality

### Code Quality
- ✓ **Separation of Concerns**: Each module has single responsibility
- ✓ **Testability**: Modules can be tested in isolation
- ✓ **Reusability**: Operations exported for potential reuse
- ✓ **Type Safety Ready**: Structure supports TypeScript migration if needed

### Production
- ✓ **Optimized Bundles**: Vite creates minified, tree-shaken builds
- ✓ **Code Splitting**: Automatic chunking for better loading
- ✓ **Source Maps**: Debugging support in production
- ✓ **Modern Output**: ES modules for better performance

## Backwards Compatibility

The original `rpn-calc.html` remains available:
- No dependencies required
- Works in any modern browser
- Useful for quick demos or offline use
- Serves as reference implementation

## Build Output

Production build creates:
```
dist/
├── index.html                  # Entry HTML (377 bytes)
├── assets/
│   ├── index-[hash].js        # Bundled JavaScript (~169 KB)
│   ├── index-[hash].js.map    # Source map (~437 KB)
│   └── index-[hash].css       # Bundled CSS (~11 KB)
```

## Version Tracking

Versions defined in `src/utils/constants.js`:
- `UI_VERSION`: "5.4.9"
- `ENGINE_VERSION`: "core@5.4.3"
- `BUILD_ID`: Unique build identifier

## Next Steps (Future Enhancements)

### Potential Improvements
- [ ] TypeScript migration for type safety
- [ ] Component library extraction
- [ ] Performance profiling and optimization
- [ ] Additional operation test coverage
- [ ] CI/CD pipeline setup
- [ ] Deploy to static hosting (GitHub Pages, Netlify, etc.)

### Documentation
- [ ] API documentation generation (JSDoc)
- [ ] Component storybook
- [ ] Architecture decision records (ADRs)

## Development Workflow

### Adding New Features
1. Create/modify files in `src/`
2. Add unit tests in `tests/`
3. Run `npm test` to verify
4. Test in dev server (`npm run dev`)
5. Build for production (`npm run build`)
6. Update version constants

### Making Changes
1. **Core Logic**: Edit `src/core/*.js`
2. **Operations**: Edit `src/operations/*.js`
3. **UI**: Edit `src/ui/*.jsx`
4. **Styles**: Edit `src/styles/*.css`
5. Changes auto-reload in dev mode

## Troubleshooting

### Build Issues
- Clear `dist/` and rebuild: `rm -rf dist && npm run build`
- Clear node_modules: `rm -rf node_modules && npm install`

### Test Issues
- Update snapshots: `npm test -- -u`
- Check setup: Verify `tests/setup.js` is configured

### Dev Server Issues
- Check port 5173 is available
- Try `npm run dev -- --port 3000` for alternate port

## References

- [Vite Documentation](https://vitejs.dev/)
- [Vitest Documentation](https://vitest.dev/)
- [React Documentation](https://react.dev/)
- Original architecture: See `CLAUDE.md`
- Testing guide: See `TESTING.md`

---

**Migration Completed**: 2026-01-03
**Total Tests**: 93 passing
**Build Time**: ~1s
**Bundle Size**: 169 KB (53 KB gzipped)
