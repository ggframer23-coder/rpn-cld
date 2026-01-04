/**
 * Verification Suite Runner
 * Executes test suites and generates pass/fail reports
 */

import { CalculatorEngine } from '../core/CalculatorEngine.js';
import { UI_VERSION, ENGINE_VERSION, MACRO_VERSION, VERIFY_VERSION, BUILD_ID, EXPORT_VERSION } from '../utils/constants.js';

/**
 * Check if two numbers are close within tolerance
 * @param {number|string} a - First value
 * @param {number|string} b - Second value
 * @param {number} eps - Epsilon tolerance
 * @returns {boolean} True if values are close enough
 */
function isNumberClose(a, b, eps = 1e-10) {
  // Support portable NaN token in imported JSON suites
  if ((b === "NaN" || b === "nan") && Number.isNaN(a)) return true;
  if ((a === "NaN" || a === "nan") && Number.isNaN(b)) return true;
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  return Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
}

/**
 * Run a verification suite
 * @param {Object} suiteObj - Test suite object
 * @returns {Object} Results with pass/fail counts and report
 */
export function runVerificationSuite(suiteObj) {
  const lines = [];
  let pass = 0;
  let fail = 0;

  const tests = Array.isArray(suiteObj?.tests) ? suiteObj.tests : [];
  if (!tests.length) {
    return {
      pass: 0,
      fail: 1,
      report: "❌ Suite has no tests.",
      lines: ["❌ Suite has no tests."],
      suiteTitle: suiteObj?.title || "(untitled)",
      exportVersion: EXPORT_VERSION,
      versions: {
        uiVersion: UI_VERSION,
        engineVersion: ENGINE_VERSION,
        macroVersion: MACRO_VERSION,
        verificationVersion: VERIFY_VERSION,
        buildId: BUILD_ID,
        generatedUtc: new Date().toISOString()
      }
    };
  }

  for (const test of tests) {
    let eng = new CalculatorEngine();
    let threw = null;

    try {
      const code = Array.isArray(test?.code) ? test.code : [];
      for (const instr of code) {
        // Support both {op,arg} and older macro-style {t,op,arg}
        if (!instr) continue;
        if (instr.op) {
          eng = eng.executeOperation(instr.op, instr.arg);
        } else if (instr.t === "op") {
          eng = eng.executeOperation(instr.op, instr.arg);
        } else if (instr.t === "digit") {
          // Digits in suite are allowed as convenience
          eng = eng.appendDigit(String(instr.d ?? ""));
        }
      }
    } catch (e) {
      threw = (e && e.message) ? e.message : String(e);
    }

    // Check expectations
    const { ok, diff } = checkExpectations(test, eng, threw);

    if (ok) {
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

  const report = lines.join("\n");
  const summary = `${pass} passed, ${fail} failed (total: ${tests.length})`;

  return {
    pass,
    fail,
    total: tests.length,
    report,
    lines,
    summary,
    suiteTitle: suiteObj?.title || "(untitled)",
    exportVersion: EXPORT_VERSION,
    versions: {
      uiVersion: UI_VERSION,
      engineVersion: ENGINE_VERSION,
      macroVersion: MACRO_VERSION,
      verificationVersion: VERIFY_VERSION,
      buildId: BUILD_ID,
      generatedUtc: new Date().toISOString()
    }
  };
}

/**
 * Check test expectations against actual engine state
 * @param {Object} test - Test object with expectations
 * @param {CalculatorEngine} eng - Engine instance
 * @param {string|null} threw - Exception message if thrown
 * @returns {Object} { ok: boolean, diff: string }
 */
function checkExpectations(test, eng, threw) {
  const diffParts = [];
  const addDiff = (k, exp, act) => diffParts.push(`${k}: expected=${String(exp)} actual=${String(act)}`);

  const expect = test?.expect || null;
  if (!expect) return { ok: !threw, diff: "" };

  // Check error
  if ("error" in expect) {
    const actErr = eng.errorMessage || null;
    if (actErr !== expect.error) addDiff("error", expect.error, actErr);
  } else if (eng.errorMessage) {
    addDiff("error", "(none)", eng.errorMessage);
  }

  // Check angle mode
  if ("angleMode" in expect && eng.angleMode !== expect.angleMode) {
    addDiff("angleMode", expect.angleMode, eng.angleMode);
  }

  // Check program mode
  if ("programMode" in expect && !!eng.programMode !== !!expect.programMode) {
    addDiff("programMode", !!expect.programMode, !!eng.programMode);
  }

  // Check stack (array format or individual values)
  if ("stack" in expect && Array.isArray(expect.stack)) {
    const st = eng.stack;
    const act = [st.x, st.y, st.z, st.t];
    for (let i = 0; i < Math.min(4, expect.stack.length); i++) {
      if (!isNumberClose(act[i], expect.stack[i])) {
        addDiff(`stack[${i}]`, expect.stack[i], act[i]);
      }
    }
  } else {
    if ("x" in expect && !isNumberClose(eng.stack.x, expect.x)) addDiff("x", expect.x, eng.stack.x);
    if ("y" in expect && !isNumberClose(eng.stack.y, expect.y)) addDiff("y", expect.y, eng.stack.y);
    if ("z" in expect && !isNumberClose(eng.stack.z, expect.z)) addDiff("z", expect.z, eng.stack.z);
    if ("t" in expect && !isNumberClose(eng.stack.t, expect.t)) addDiff("t", expect.t, eng.stack.t);
  }

  // Check lastX
  if ("lastX" in expect && !isNumberClose(eng.lastX, expect.lastX)) {
    addDiff("lastX", expect.lastX, eng.lastX);
  }

  // Check registers
  if ("regs" in expect && expect.regs && typeof expect.regs === "object") {
    const r = eng.registers || {};
    for (const k of Object.keys(expect.regs)) {
      const expv = expect.regs[k];
      const actv = (k in r) ? r[k] : undefined;
      if (!isNumberClose(actv, expv)) {
        addDiff(`reg[${k}]`, expv, actv);
      }
    }
  }

  return {
    ok: diffParts.length === 0 && !threw,
    diff: diffParts.join("; ")
  };
}

/**
 * Build a failure-only report (for saving failed tests)
 * @param {Object} results - Verification results
 * @returns {string} Formatted report
 */
export function buildFailureOnlyReport(results) {
  const failureLines = results.lines.filter(line => line.startsWith('❌'));
  if (failureLines.length === 0) {
    return "All tests passed! ✓";
  }
  return [
    `Failures from: ${results.suiteTitle}`,
    `Generated: ${results.versions.generatedUtc}`,
    `${results.fail} failed, ${results.pass} passed`,
    "",
    ...failureLines
  ].join("\n");
}
