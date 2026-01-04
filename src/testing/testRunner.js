/**
 * Unified Test Runner
 * Consolidated from runVerificationSuite and runUserVerifySuite
 */

import { checkTestExpectation, executeTestCode } from './testHelpers.js';

/**
 * Run a verification test suite
 * @param {Array} tests - Array of test objects with {name, code, expect}
 * @param {Class} CalculatorEngine - CalculatorEngine class constructor
 * @param {string} suiteTitle - Optional title for the suite
 * @returns {Object} Test results with pass/fail counts and report
 */
export function runVerificationTests(tests, CalculatorEngine, suiteTitle = null) {
  const lines = [];
  let pass = 0;
  let fail = 0;

  if (!tests || tests.length === 0) {
    return {
      pass: 0,
      fail: 1,
      report: "❌ No tests to run.",
      lines: ["❌ No tests to run."]
    };
  }

  for (const test of tests) {
    let eng = new CalculatorEngine();
    let threw = null;

    try {
      const code = Array.isArray(test?.code) ? test.code : [];
      eng = executeTestCode(eng, code);
    } catch (e) {
      threw = (e && e.message) ? e.message : String(e);
    }

    const { ok, diff } = checkTestExpectation(eng, test?.expect);

    if (ok && !threw) {
      pass++;
      lines.push(`✅ ${test?.name || "(unnamed test)"}`);
    } else {
      fail++;
      const details = [
        threw ? `threw=${threw}` : null,
        diff || null,
        `X=${String(eng.stack.x)}`,
        `Y=${String(eng.stack.y)}`,
        `Z=${String(eng.stack.z)}`,
        `T=${String(eng.stack.t)}`,
        `LASTX=${String(eng.lastX)}`,
        `angle=${String(eng.angleMode)}`,
        `err=${String(eng.errorMessage || "")}`
      ].filter(Boolean).join(" | ");
      lines.push(`❌ ${test?.name || "(unnamed test)"}\n    ${details}`);
    }
  }

  return {
    pass,
    fail,
    report: `${suiteTitle || 'Tests'}: ${pass} passed, ${fail} failed\n` + lines.join("\n"),
    lines
  };
}
