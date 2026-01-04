/**
 * Verification Runner Tests
 */

import { describe, it, expect } from 'vitest';
import { runVerificationSuite, buildFailureOnlyReport } from '../../src/testing/verificationRunner.js';

describe('verificationRunner', () => {
  describe('runVerificationSuite', () => {
    it('should run empty test suite', () => {
      const suite = {
        title: 'Empty Suite',
        tests: []
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(0);
      expect(result.fail).toBe(1);
      expect(result.report).toContain('❌ Suite has no tests');
    });

    it('should run simple passing test', () => {
      const suite = {
        title: 'Simple Suite',
        tests: [
          {
            name: 'Test 1',
            code: [
              { op: 'NUMBER', arg: '5' },
              { op: 'ENTER' },
              { op: 'NUMBER', arg: '3' },
              { op: '+' }
            ],
            expect: {
              x: 8,
              y: 5
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
      expect(result.fail).toBe(0);
      expect(result.total).toBe(1);
      expect(result.lines[0]).toContain('✅');
      expect(result.lines[0]).toContain('Test 1');
    });

    it('should run failing test', () => {
      const suite = {
        title: 'Failing Suite',
        tests: [
          {
            name: 'Wrong expectation',
            code: [
              { op: 'NUMBER', arg: '5' },
              { op: 'ENTER' },
              { op: '+' }
            ],
            expect: {
              x: 999 // Wrong expectation
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(0);
      expect(result.fail).toBe(1);
      expect(result.lines[0]).toContain('❌');
      expect(result.lines[0]).toContain('Wrong expectation');
    });

    it('should handle multiple tests', () => {
      const suite = {
        title: 'Multiple Tests',
        tests: [
          {
            name: 'Pass 1',
            code: [{ op: 'NUMBER', arg: '1' }],
            expect: { x: 1 }
          },
          {
            name: 'Fail 1',
            code: [{ op: 'NUMBER', arg: '2' }],
            expect: { x: 999 }
          },
          {
            name: 'Pass 2',
            code: [{ op: 'NUMBER', arg: '3' }],
            expect: { x: 3 }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(2);
      expect(result.fail).toBe(1);
      expect(result.total).toBe(3);
    });

    it('should check stack values', () => {
      const suite = {
        tests: [
          {
            name: 'Stack test',
            code: [
              { op: 'NUMBER', arg: '1' },
              { op: 'ENTER' },
              { op: 'NUMBER', arg: '2' },
              { op: 'ENTER' },
              { op: 'NUMBER', arg: '3' }
            ],
            expect: {
              x: 3,
              y: 2,
              z: 1,
              t: 0
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
      expect(result.fail).toBe(0);
    });

    it('should check stack array format', () => {
      const suite = {
        tests: [
          {
            name: 'Array stack test',
            code: [
              { op: 'NUMBER', arg: '1' },
              { op: 'ENTER' },
              { op: 'NUMBER', arg: '2' }
            ],
            expect: {
              stack: [2, 1, 0, 0] // [x, y, z, t]
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should check angle mode', () => {
      const suite = {
        tests: [
          {
            name: 'Angle mode test',
            code: [],
            expect: {
              angleMode: 'DEG'
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should check program mode', () => {
      const suite = {
        tests: [
          {
            name: 'Program mode test',
            code: [],
            expect: {
              programMode: false
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should check error messages', () => {
      const suite = {
        tests: [
          {
            name: 'No error expected',
            code: [{ op: 'NUMBER', arg: '5' }],
            expect: {
              error: null
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should handle NaN comparisons', () => {
      const suite = {
        tests: [
          {
            name: 'NaN test',
            code: [
              { op: 'NUMBER', arg: '0' },
              { op: 'ENTER' },
              { op: '/' }
            ],
            expect: {
              x: 'NaN'
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should use approximate equality for floating point', () => {
      const suite = {
        tests: [
          {
            name: 'Float test',
            code: [
              { op: 'NUMBER', arg: '0.1' },
              { op: 'ENTER' },
              { op: 'NUMBER', arg: '0.2' },
              { op: '+' }
            ],
            expect: {
              x: 0.3 // Should pass despite float precision issues
            }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should handle test without expectations', () => {
      const suite = {
        tests: [
          {
            name: 'No expectations',
            code: [{ op: 'NUMBER', arg: '5' }]
            // No expect field
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.pass).toBe(1);
    });

    it('should handle unnamed tests', () => {
      const suite = {
        tests: [
          {
            code: [{ op: 'NUMBER', arg: '1' }],
            expect: { x: 1 }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.lines[0]).toContain('(unnamed test)');
    });

    it('should include suite title in results', () => {
      const suite = {
        title: 'My Test Suite',
        tests: [
          {
            name: 'Test 1',
            code: [],
            expect: {}
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.suiteTitle).toBe('My Test Suite');
    });

    it('should handle missing suite title', () => {
      const suite = {
        tests: [
          {
            name: 'Test 1',
            code: [],
            expect: {}
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.suiteTitle).toBe('(untitled)');
    });

    it('should include version info in results', () => {
      const suite = {
        tests: []
      };

      const result = runVerificationSuite(suite);

      expect(result.versions).toBeDefined();
      expect(result.versions.uiVersion).toBeDefined();
      expect(result.versions.engineVersion).toBeDefined();
    });

    it('should generate summary', () => {
      const suite = {
        tests: [
          {
            code: [{ op: 'NUMBER', arg: '1' }],
            expect: { x: 1 }
          },
          {
            code: [{ op: 'NUMBER', arg: '2' }],
            expect: { x: 999 }
          }
        ]
      };

      const result = runVerificationSuite(suite);

      expect(result.summary).toBe('1 passed, 1 failed (total: 2)');
    });
  });

  describe('buildFailureOnlyReport', () => {
    it('should build report with failures', () => {
      const results = {
        suiteTitle: 'Test Suite',
        pass: 1,
        fail: 2,
        lines: [
          '✅ Passing test',
          '❌ Failing test 1\n    details',
          '❌ Failing test 2\n    more details'
        ],
        versions: {
          generatedUtc: '2026-01-03T12:00:00Z'
        }
      };

      const report = buildFailureOnlyReport(results);

      expect(report).toContain('Failures from: Test Suite');
      expect(report).toContain('2 failed, 1 passed');
      expect(report).toContain('❌ Failing test 1');
      expect(report).toContain('❌ Failing test 2');
      expect(report).not.toContain('✅ Passing test');
    });

    it('should handle all passing tests', () => {
      const results = {
        suiteTitle: 'All Pass',
        pass: 3,
        fail: 0,
        lines: [
          '✅ Test 1',
          '✅ Test 2',
          '✅ Test 3'
        ],
        versions: {
          generatedUtc: '2026-01-03T12:00:00Z'
        }
      };

      const report = buildFailureOnlyReport(results);

      expect(report).toBe('All tests passed! ✓');
    });

    it('should include timestamp', () => {
      const results = {
        suiteTitle: 'Test',
        pass: 0,
        fail: 1,
        lines: ['❌ Fail'],
        versions: {
          generatedUtc: '2026-01-03T12:00:00Z'
        }
      };

      const report = buildFailureOnlyReport(results);

      expect(report).toContain('Generated: 2026-01-03T12:00:00Z');
    });
  });
});
