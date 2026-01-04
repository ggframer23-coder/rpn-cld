# Implementation Plan: Missing Features

## Overview

The modular version is currently **~95% complete** compared to the original `rpn-calc.html`. This document outlines a phased approach to add all missing features.

**Status**: ✅ **PHASES 1-2 COMPLETE** - All critical features implemented!

---

## ✅ Phase 1: Critical User Features (COMPLETE)

### 1.1 Help System ⭐ HIGH PRIORITY

**What's Missing:**
- Help modal with tabbed interface
- Floating "?" button (positionable in 4 corners)
- 4 help tabs: Basic, Keys, Macros, Settings
- Search functionality across all help content
- Help content with ~50+ sections

**Files to Create/Modify:**
```
src/ui/
  ├── HelpModal.jsx          (new) - Help modal component
  └── RPNCalculator.jsx      (modify) - Add help state & button

src/data/
  └── helpContent.js         (new) - All help documentation

src/styles/
  └── modals.css             (modify) - Add help modal styles
```

**State to Add:**
```javascript
const [showSettings, setShowSettings] = useState(false);
const [helpTab, setHelpTab] = useState('basic');
const [helpButtonPosition, setHelpButtonPosition] = useState('top-right');
const [searchQuery, setSearchQuery] = useState('');
```

**Help Content Structure:**
```javascript
{
  basic: [
    { title: 'RPN Basics', keywords: [...], content: '...' },
    { title: 'Angle Modes', keywords: [...], content: '...' },
    { title: 'Programming', keywords: [...], content: '...' }
  ],
  keys: [
    { title: 'Math Functions', keywords: [...], content: '...' },
    { title: 'Trigonometric', keywords: [...], content: '...' },
    // ... ~20 sections
  ],
  macros: [
    { title: 'Macro System', keywords: [...], content: '...' },
    { title: 'Example Programs', keywords: [...], content: '...' },
    { title: 'File Format', keywords: [...], content: '...' }
  ],
  settings: [
    { title: 'Version', keywords: [...], content: '...' },
    { title: 'Features', keywords: [...], content: '...' }
  ]
}
```

**Implementation Tasks:**
- [ ] Create `src/data/helpContent.js` with all help text
- [ ] Create `src/ui/HelpModal.jsx` component
- [ ] Add help state to RPNCalculator
- [ ] Add floating "?" button with position control
- [ ] Implement tab navigation
- [ ] Implement search with keyword matching
- [ ] Add help modal styles to modals.css
- [ ] Add keyboard shortcut to close modal (Escape)

**Estimated Files:** 2 new, 3 modified
**Estimated Lines:** ~600 lines

---

### 1.2 Macro & Verification System ⭐ HIGH PRIORITY

**What's Missing:**
- Macro modal with example programs
- Floating "M" button
- 4 built-in example programs (Factorial, Quadratic, Pi, Fibonacci)
- Load example programs with initial state
- Verification suite loader (.json import)
- Verification suite runner with pass/fail reporting
- Export verification results

**Files to Create/Modify:**
```
src/ui/
  ├── MacroModal.jsx         (new) - Macro management modal
  └── RPNCalculator.jsx      (modify) - Add macro state & button

src/data/
  └── examplePrograms.js     (new) - Built-in example programs

src/testing/
  ├── verificationRunner.js  (new) - Run verification suites
  └── reportGenerator.js     (new) - Format test results

src/styles/
  └── modals.css             (modify) - Add macro modal styles
```

**State to Add:**
```javascript
const [showMacros, setShowMacros] = useState(false);
const [verifyRunning, setVerifyRunning] = useState(false);
const [verifyCounts, setVerifyCounts] = useState({ pass: 0, fail: 0 });
const [lastVerification, setLastVerification] = useState(null);
const [loadedVerifySuite, setLoadedVerifySuite] = useState(null);
```

**Example Programs Structure:**
```javascript
export const EXAMPLE_MACROS = [
  {
    name: "Factorial",
    description: "Calculate n! (5! = 120)",
    program: [
      { op: "LBL", arg: "A" },
      { op: "NUMBER", arg: "1" },
      { op: "LBL", arg: "B" },
      // ... program steps
    ],
    initialState: {
      stack: { x: 5, y: 0, z: 0, t: 0 },
      registers: {}
    }
  },
  // ... 3 more programs
];
```

**Verification Runner:**
```javascript
export async function runVerificationSuite(suite, engine) {
  const results = { pass: 0, fail: 0, tests: [] };

  for (const test of suite.tests) {
    const testEngine = new CalculatorEngine();
    // Execute test.code instructions
    // Compare with test.expect
    // Record pass/fail
  }

  return results;
}
```

**Implementation Tasks:**
- [ ] Create `src/data/examplePrograms.js` with 4 programs
- [ ] Create `src/ui/MacroModal.jsx` component
- [ ] Create `src/testing/verificationRunner.js`
- [ ] Create `src/testing/reportGenerator.js`
- [ ] Add macro state to RPNCalculator
- [ ] Add floating "M" button
- [ ] Implement load example program functionality
- [ ] Implement file input for verification suites
- [ ] Implement run verification with progress tracking
- [ ] Add save results to file functionality
- [ ] Add macro modal styles

**Estimated Files:** 4 new, 2 modified
**Estimated Lines:** ~800 lines

---

### 1.3 Export/Import State System

**What's Missing:**
- Export complete calculator state to JSON file
- Import calculator state from JSON file
- File validation and error handling
- Filename generation with timestamp

**Files to Create/Modify:**
```
src/ui/
  └── RPNCalculator.jsx      (modify) - Add export/import

src/utils/
  ├── fileHandling.js        (new) - File download/upload utilities
  └── stateValidation.js     (new) - Validate imported state

src/styles/
  └── modals.css             (modify) - Add file controls styling
```

**State to Add:**
```javascript
const fileInputRef = useRef(null);
const verifyFileInputRef = useRef(null);
```

**Export Format:**
```javascript
{
  "schema": "hp15c-export@1",
  "version": "5.4.9",
  "timestamp": "2026-01-03T09:30:00.000Z",
  "state": {
    "stack": { x: 0, y: 0, z: 0, t: 0, u: 0, v: 0, w: 0 },
    "registers": { "0": 0, "1": 0, ... },
    "program": [...],
    "lastX": 0,
    "angleMode": "DEG",
    "programMode": false
  }
}
```

**Implementation Tasks:**
- [ ] Create `src/utils/fileHandling.js` with saveJsonToFile()
- [ ] Create `src/utils/stateValidation.js` with validation logic
- [ ] Add exportToFile() callback to RPNCalculator
- [ ] Add importFromFile() callback to RPNCalculator
- [ ] Add file input refs
- [ ] Add export button to macro modal
- [ ] Add import button to macro modal
- [ ] Implement timestamp generation
- [ ] Add error handling for invalid files

**Estimated Files:** 2 new, 2 modified
**Estimated Lines:** ~300 lines

---

## ✅ Phase 2: Enhanced User Experience (COMPLETE)

### 2.1 Status Message System

**What's Missing:**
- Toast-style status messages (success/error/info)
- Auto-dismiss after timeout
- Message queue system
- Visual styling for different message types

**Files to Create/Modify:**
```
src/ui/
  ├── StatusMessage.jsx      (new) - Status message component
  └── RPNCalculator.jsx      (modify) - Add status state

src/styles/
  └── statusMessage.css      (new) - Status message styles
```

**State to Add:**
```javascript
const [statusMessage, setStatusMessage] = useState(null);
const statusClearTimerRef = useRef(null);
```

**Message Format:**
```javascript
{
  type: 'success' | 'error' | 'info',
  text: 'Operation completed successfully'
}
```

**Implementation Tasks:**
- [ ] Create StatusMessage component
- [ ] Add status state to RPNCalculator
- [ ] Add scheduleStatusClear() with timeout
- [ ] Add status message styles
- [ ] Integrate with all operations (export, import, verify)
- [ ] Add keyboard dismiss (Escape)

**Estimated Files:** 2 new, 1 modified
**Estimated Lines:** ~200 lines

---

### 2.2 Haptic Feedback System

**What's Missing:**
- Vibration API integration for mobile devices
- Haptic intensity control (0-100+ slider)
- Haptic triggers on all button clicks
- Settings to adjust intensity

**Files to Create/Modify:**
```
src/ui/
  └── RPNCalculator.jsx      (modify) - Add haptic state & function

src/utils/
  └── haptic.js              (new) - Haptic utility function

src/styles/
  └── modals.css             (modify) - Add haptic slider styles
```

**State to Add:**
```javascript
const [hapticIntensity, setHapticIntensity] = useState(2);
```

**Haptic Function:**
```javascript
export function triggerHaptic(intensity, hapticIntensity) {
  if (hapticIntensity === 0) return;
  const duration = Math.round(intensity * hapticIntensity);
  if (navigator.vibrate && duration > 0) {
    navigator.vibrate(duration);
  }
}
```

**Implementation Tasks:**
- [ ] Create `src/utils/haptic.js`
- [ ] Add hapticIntensity state
- [ ] Add haptic() calls to all button clicks
- [ ] Add haptic intensity slider to settings
- [ ] Add haptic toggle (0 = off)
- [ ] Test on mobile devices

**Estimated Files:** 1 new, 2 modified
**Estimated Lines:** ~100 lines

---

## Phase 3: UI Refinements

### 3.1 Enhanced Keyboard Support

**What's Missing:**
- Comprehensive keyboard event handling
- Modal close on Escape
- Better keyboard shortcuts documentation

**Files to Modify:**
```
src/ui/
  └── RPNCalculator.jsx      (modify) - Enhance keyboard handling
```

**Implementation Tasks:**
- [ ] Add Escape to close modals
- [ ] Add Escape to cancel waitingForArg
- [ ] Add keyboard hints to help content
- [ ] Test all keyboard shortcuts

**Estimated Files:** 1 modified
**Estimated Lines:** ~50 lines

---

### 3.2 Settings Panel Enhancements

**What's Missing:**
- Help button position selector (4 corners)
- Visual position selector buttons
- Haptic intensity slider
- Version information display
- Feature checklist

**Files to Modify:**
```
src/ui/
  ├── HelpModal.jsx          (modify) - Add settings tab content

src/styles/
  └── modals.css             (modify) - Add position selector styles
```

**Position Selector:**
```jsx
<div className="position-selector">
  <button className={pos === 'top-left' ? 'active' : ''}>↖ Top Left</button>
  <button className={pos === 'top-right' ? 'active' : ''}>↗ Top Right</button>
  <button className={pos === 'bottom-left' ? 'active' : ''}>↙ Bottom Left</button>
  <button className={pos === 'bottom-right' ? 'active' : ''}>↘ Bottom Right</button>
</div>
```

**Implementation Tasks:**
- [ ] Add position selector to settings tab
- [ ] Add haptic intensity slider
- [ ] Add version display with BUILD_ID
- [ ] Add feature checklist
- [ ] Style position selector buttons

**Estimated Files:** 2 modified
**Estimated Lines:** ~150 lines

---

## Phase 4: Testing & Documentation

### 4.1 Component Tests

**Files to Create:**
```
tests/ui/
  ├── HelpModal.test.jsx     (new)
  ├── MacroModal.test.jsx    (new)
  └── StatusMessage.test.jsx (new)

tests/utils/
  ├── fileHandling.test.js   (new)
  └── haptic.test.js         (new)
```

**Implementation Tasks:**
- [ ] Add tests for HelpModal component
- [ ] Add tests for MacroModal component
- [ ] Add tests for file handling utilities
- [ ] Add tests for verification runner
- [ ] Update existing tests if needed
- [ ] Achieve >80% test coverage

**Estimated Files:** 5 new
**Estimated Lines:** ~400 lines

---

### 4.2 Documentation Updates

**Files to Modify:**
```
README.md              (modify) - Add new features
CLAUDE.md              (modify) - Update architecture
BUILD.md               (modify) - Update build info
```

**Implementation Tasks:**
- [ ] Document help system in README
- [ ] Document macro system in README
- [ ] Document export/import in README
- [ ] Update CLAUDE.md with new components
- [ ] Update BUILD.md with new dependencies
- [ ] Add screenshots/examples

**Estimated Files:** 3 modified
**Estimated Lines:** ~200 lines

---

## Implementation Summary

### Total Effort Estimate

| Phase | Files | Lines | Priority | Estimated Time |
|-------|-------|-------|----------|----------------|
| **Phase 1.1** | 5 files | ~600 lines | HIGH | 4-6 hours |
| **Phase 1.2** | 6 files | ~800 lines | HIGH | 6-8 hours |
| **Phase 1.3** | 4 files | ~300 lines | MEDIUM | 2-3 hours |
| **Phase 2.1** | 3 files | ~200 lines | MEDIUM | 1-2 hours |
| **Phase 2.2** | 3 files | ~100 lines | LOW | 1 hour |
| **Phase 3.1** | 1 file | ~50 lines | LOW | 30 min |
| **Phase 3.2** | 2 files | ~150 lines | LOW | 1 hour |
| **Phase 4.1** | 5 files | ~400 lines | MEDIUM | 3-4 hours |
| **Phase 4.2** | 3 files | ~200 lines | LOW | 1 hour |
| **TOTAL** | **~32 files** | **~2,800 lines** | | **20-25 hours** |

---

## Recommended Approach

### Option A: Full Implementation (All Phases)
- Complete feature parity with original
- ~20-25 hours of work
- 32 files created/modified
- Best for production use

### Option B: Phased Implementation
**Week 1:** Phase 1.1 + 1.2 (Help & Macros)
**Week 2:** Phase 1.3 + 2.1 (Export & Status)
**Week 3:** Phase 2.2 + 3.x (Haptics & UI)
**Week 4:** Phase 4.x (Testing & Docs)

### Option C: Minimal Viable (Priority Only)
- Phase 1.1 (Help System)
- Phase 1.2 (Macro System)
- ~12-14 hours of work
- Gets you the two most important missing features

---

## Dependencies & Considerations

### No New npm Dependencies Required
All features can be implemented with existing dependencies:
- React (already installed)
- File API (browser native)
- Vibration API (browser native)

### Browser Compatibility
- Help System: All modern browsers ✓
- Macro System: All modern browsers ✓
- File Download/Upload: All modern browsers ✓
- Haptic Feedback: Mobile browsers only (graceful degradation)

### Breaking Changes
None expected - all new features are additive.

---

## Next Steps

1. **Review this plan** - Approve approach (A, B, or C)
2. **Prioritize phases** - Reorder if needed
3. **Start implementation** - Begin with Phase 1.1
4. **Iterative testing** - Test each phase before moving to next
5. **Final integration** - Ensure all features work together

---

## File Structure After Implementation

```
src/
├── core/              # (existing) Core calculator classes
├── operations/        # (existing) Operation modules
├── ui/
│   ├── RPNCalculator.jsx      # (modified) Main component
│   ├── Display.jsx            # (existing)
│   ├── Button.jsx             # (existing)
│   ├── HelpModal.jsx          # (new) Phase 1.1
│   ├── MacroModal.jsx         # (new) Phase 1.2
│   └── StatusMessage.jsx      # (new) Phase 2.1
├── data/              # (new directory)
│   ├── helpContent.js         # (new) Phase 1.1
│   └── examplePrograms.js     # (new) Phase 1.2
├── testing/           # (existing, enhanced)
│   ├── verificationRunner.js  # (new) Phase 1.2
│   ├── reportGenerator.js     # (new) Phase 1.2
│   └── ... existing files
├── utils/
│   ├── constants.js           # (existing)
│   ├── formatters.js          # (existing)
│   ├── fileHandling.js        # (new) Phase 1.3
│   ├── stateValidation.js     # (new) Phase 1.3
│   └── haptic.js              # (new) Phase 2.2
└── styles/
    ├── calculator.css         # (existing)
    ├── buttons.css            # (existing)
    ├── modals.css             # (modified) Phases 1.1, 1.2, 1.3
    └── statusMessage.css      # (new) Phase 2.1

tests/
├── core/              # (existing)
├── operations/        # (existing)
├── ui/                # (new directory)
│   ├── HelpModal.test.jsx
│   ├── MacroModal.test.jsx
│   └── StatusMessage.test.jsx
└── utils/             # (new directory)
    ├── fileHandling.test.js
    └── haptic.test.js
```

---

**END OF IMPLEMENTATION PLAN**

Ready to proceed when you approve the approach!
