/**
 * Help Content Data
 * Comprehensive help documentation for the RPN Calculator
 */

import React from 'react';
import { UI_VERSION, ENGINE_VERSION } from '../utils/constants.js';

/**
 * Get help content organized by tabs
 * @param {Object} engine - Calculator engine instance (for dynamic content)
 * @returns {Object} Help content organized by tab
 */
export function getHelpContent(engine) {
  return {
    basic: [
      {
        title: 'RPN Basics',
        keywords: ['rpn', 'reverse', 'polish', 'notation', 'enter', 'stack'],
        content: 'Type: 2 ENTER 3 + → Result: 5. ENTER duplicates X. Scientific notation: 1.5 EEX 3 → 1500. During EEX entry, CHS toggles exponent sign.'
      },
      {
        title: 'Angle Modes',
        keywords: ['angle', 'deg', 'rad', 'grd'],
        content: 'g 7 DEG | g 8 RAD | g 9 GRD'
      },
      {
        title: 'Programming',
        keywords: ['program', 'prgm', 'run', 'stop', 'label'],
        content: 'f PRGM - Enter/exit program mode. R/S - Run/Stop. Use 0-9 or A-F for labels/memory. Max 100K instructions per run.'
      }
    ],
    keys: [
      {
        title: 'Functions',
        keywords: ['math', 'function', 'trig', 'log'],
        content: 'Math: √x, x², 1/x, yˣ, eˣ, ln, 10ˣ, log. Trig: SIN, COS, TAN + inverses. Stack: ENTER, x↔y, R↓, R↑, LSTx, CLx. Memory: STO/RCL 0-9,A-F. Programming: LBL, GTO, GSB, RTN, x=0, x≠0, x≤y, R/S'
      }
    ],
    macros: [
      {
        title: 'Save & Load',
        keywords: ['save', 'load', 'export', 'import', 'file', 'json'],
        content: (
          <>
            <p><strong>Export State:</strong> Click M → "💾 Export to File". Saves complete calculator state as JSON file (stack, memory, program, angle mode, etc.).</p>
            <p><strong>Import State:</strong> Click M → "📂 Import from File". Restores previously saved state from JSON file.</p>
            <p><strong>What Gets Saved:</strong> All 7 stack levels (X,Y,Z,T,U,V,W), all memory registers (0-9, A-F), complete program, Last X, angle mode, program counter.</p>
          </>
        )
      },
      {
        title: 'Example Programs',
        keywords: ['example', 'factorial', 'quadratic', 'pi', 'fibonacci', 'programs'],
        content: (
          <>
            <p><strong>Factorial (Label A):</strong> Calculate n! for integer n. Usage: 5 R/S → 120</p>
            <p><strong>Quadratic (Label B):</strong> Solve ax²+bx+c=0. Usage: c ENTER b ENTER a R/S. Example: 1 ENTER -5 ENTER 6 R/S → 3.0</p>
            <p><strong>Pi Approx (Label C):</strong> Leibniz series. Usage: 100 R/S → ≈3.14</p>
            <p><strong>Fibonacci (Label D):</strong> nth Fib number. Usage: 10 R/S → 55</p>
            <p>Click any example in the Macro menu to auto-load with test data.</p>
          </>
        )
      },
      {
        title: 'File Format',
        keywords: ['json', 'format', 'structure'],
        content: (
          <>
            <p>Files are saved in JSON format with these fields:</p>
            <div className="help-code">
              version: "5.4.9"<br/>
              timestamp: ISO datetime<br/>
              stack: &#123;x, y, z, t&#125;<br/>
              memory: &#123;0-9, A-F&#125;<br/>
              program: [instructions]<br/>
              lastX: number<br/>
              angleMode: DEG/RAD/GRD<br/>
              pc: program counter
            </div>
          </>
        )
      },
      {
        title: 'Troubleshooting',
        keywords: ['error', 'problem', 'help', 'fix', 'troubleshoot'],
        content: (
          <>
            <p><strong>Import Failed:</strong> Check JSON syntax. Ensure all required fields present. Verify register names are valid (0-9, A-F).</p>
            <p><strong>Wrong Results:</strong> Verify angle mode matches expectations. Check initial stack values. Confirm memory registers.</p>
            <p><strong>Export Issues:</strong> Check browser permissions. Ensure sufficient disk space.</p>
            <p><strong>Invalid JSON:</strong> Use JSON validator (JSONLint) to check file structure.</p>
          </>
        )
      }
    ],
    settings: [
      {
        title: 'Version',
        keywords: ['version', 'changelog', 'fixes'],
        content: `${UI_VERSION} (${ENGINE_VERSION}). Program: ${engine?.program?.program?.length || 0} lines. Features: Export/import state, 4 example programs, comprehensive help system, modular architecture.`
      },
      {
        title: 'Features',
        keywords: ['features', 'rpn'],
        content: '✓ Correct ENTER ✓ Stable run loop ✓ Register validation ✓ EEX +/- support ✓ Label error handling ✓ Overflow protection ✓ Domain checking ✓ Macro save/load ✓ Example programs ✓ Enhanced in-app help ✓ Modular build system'
      }
    ]
  };
}

/**
 * Filter help content by search query
 * @param {Object} helpContent - Complete help content
 * @param {string} searchQuery - Search query string
 * @returns {Object} Filtered help content
 */
export function filterHelpContent(helpContent, searchQuery) {
  if (!searchQuery.trim()) return helpContent;

  const query = searchQuery.toLowerCase();
  const filtered = {};

  Object.keys(helpContent).forEach(tab => {
    filtered[tab] = helpContent[tab].filter(section => {
      const titleMatch = section.title.toLowerCase().includes(query);
      const keywordMatch = section.keywords.some(kw => kw.toLowerCase().includes(query));
      const contentText = typeof section.content === 'string'
        ? section.content
        : section.content?.props?.children?.toString() || '';
      const contentMatch = contentText.toLowerCase().includes(query);

      return titleMatch || keywordMatch || contentMatch;
    });
  });

  return filtered;
}
