/**
 * Test Helper Functions
 * Extracted from rpn-calc.html testing infrastructure
 */

/**
 * Compare two numbers with tolerance for floating point errors
 * Supports portable NaN tokens in JSON test suites
 */
export function isNumberClose(a, b, eps = 1e-10) {
  // Support portable NaN token in imported JSON suites
  if ((b === "NaN" || b === "nan") && Number.isNaN(a)) return true;
  if ((a === "NaN" || a === "nan") && Number.isNaN(b)) return true;
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  return Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
}

/**
 * Check if engine state matches test expectations
 * Returns {ok: boolean, diff: string}
 */
export function checkTestExpectation(engine, expect) {
  const diffParts = [];
  const addDiff = (k, exp, act) =>
    diffParts.push(`${k}: expected=${String(exp)} actual=${String(act)}`);

  if (!expect) return { ok: true, diff: "" };

  // Error expectation
  if ("error" in expect) {
    const actErr = engine.errorMessage || null;
    if (actErr !== expect.error) addDiff("error", expect.error, actErr);
  } else if (engine.errorMessage) {
    addDiff("error", "(none)", engine.errorMessage);
  }

  // Angle / mode expectations
  if ("angleMode" in expect && engine.angleMode !== expect.angleMode) {
    addDiff("angleMode", expect.angleMode, engine.angleMode);
  }
  if ("programMode" in expect && !!engine.programMode !== !!expect.programMode) {
    addDiff("programMode", !!expect.programMode, !!engine.programMode);
  }

  // Stack expectations (x,y,z,t or full stack array)
  if ("stack" in expect && Array.isArray(expect.stack)) {
    const st = engine.stack;
    const act = [st.x, st.y, st.z, st.t];
    for (let i = 0; i < Math.min(4, expect.stack.length); i++) {
      if (!isNumberClose(act[i], expect.stack[i])) {
        addDiff(`stack[${i}]`, expect.stack[i], act[i]);
      }
    }
  } else {
    if ("x" in expect && !isNumberClose(engine.stack.x, expect.x)) {
      addDiff("x", expect.x, engine.stack.x);
    }
    if ("y" in expect && !isNumberClose(engine.stack.y, expect.y)) {
      addDiff("y", expect.y, engine.stack.y);
    }
    if ("z" in expect && !isNumberClose(engine.stack.z, expect.z)) {
      addDiff("z", expect.z, engine.stack.z);
    }
    if ("t" in expect && !isNumberClose(engine.stack.t, expect.t)) {
      addDiff("t", expect.t, engine.stack.t);
    }
  }

  // LASTX
  if ("lastX" in expect && !isNumberClose(engine.lastX, expect.lastX)) {
    addDiff("lastX", expect.lastX, engine.lastX);
  }

  // Simple register expectations: { regs: { "0": 42, "A": 1.23 } }
  if ("regs" in expect && expect.regs && typeof expect.regs === "object") {
    const r = engine.registers || {};
    for (const k of Object.keys(expect.regs)) {
      const expv = expect.regs[k];
      const actv = (k in r) ? r[k] : undefined;
      if (!isNumberClose(actv, expv)) {
        addDiff(`reg[${k}]`, expv, actv);
      }
    }
  }

  return {
    ok: diffParts.length === 0,
    diff: diffParts.join("; ")
  };
}

/**
 * Execute test code (array of instructions) on a calculator engine
 * Supports both {op, arg} and macro-style {t, op, arg, d} formats
 */
export function executeTestCode(engine, code) {
  let eng = engine;
  for (const instr of code) {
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
  return eng;
}
