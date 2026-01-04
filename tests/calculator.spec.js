import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { join } from 'path';

test.describe('RPN Calculator Verification Suite', () => {
  test('should pass all verification tests', async ({ page }) => {
    // Navigate to the calculator page
    await page.goto('/rpn-calc.html');

    // Wait for the calculator to be fully loaded
    await page.waitForSelector('.calculator', { timeout: 10000 });

    // Give React time to initialize
    await page.waitForTimeout(1000);

    // Load the verification suite JSON
    const verifySuitePath = join(process.cwd(), 'rpn-calc-verify-suite.json');
    const verifySuite = JSON.parse(readFileSync(verifySuitePath, 'utf-8'));

    // Inject and run the verification suite
    const result = await page.evaluate((suiteData) => {
      // Find the runVerificationSuite function in the global scope
      // It's defined in the HP15CCalculator component, so we need to expose it

      // Instead, we'll directly run the suite using the engine
      const { CalculatorEngine } = window;

      if (!CalculatorEngine) {
        throw new Error('CalculatorEngine not found on window');
      }

      // Helper function from the HTML (replicate minimal version)
      const _isNumberClose = (a, b, tol = 1e-9) => {
        // Convert string "NaN" to actual NaN
        if (a === "NaN") a = NaN;
        if (b === "NaN") b = NaN;

        if (a === b) return true;
        if (a === undefined || b === undefined) return a === b;
        if (a === null || b === null) {
          // Treat null and NaN as equivalent for comparison
          if (a === null && isNaN(b)) return true;
          if (b === null && isNaN(a)) return true;
          return a === b;
        }
        if (typeof a !== 'number' || typeof b !== 'number') return false;
        if (isNaN(a) && isNaN(b)) return true;
        if (isNaN(a) || isNaN(b)) return false;
        if (!isFinite(a) || !isFinite(b)) return a === b;
        const absA = Math.abs(a);
        const absB = Math.abs(b);
        const maxAbs = Math.max(absA, absB);
        if (maxAbs < tol) return Math.abs(a - b) < tol;
        return Math.abs(a - b) / maxAbs < tol;
      };

      const tests = suiteData.tests || [];
      let pass = 0;
      let fail = 0;
      const failures = [];
      const debugLogs = [];

      for (const test of tests) {
        let eng = new CalculatorEngine();
        let threw = null;

        try {
          const code = test?.code || [];
          for (const instr of code) {
            if (instr.op) {
              // Handle PRGM mode: operations should be added to program, not executed
              if (eng.programMode && instr.op !== 'PRGM') {
                // In program mode, add instructions to the program
                eng = eng.addProgramInstruction(instr.op, instr.arg);
              } else {
                // Normal execution mode or PRGM toggle
                eng = eng.executeOperation(instr.op, instr.arg);

                // If GTO or GSB was called outside of program mode, start running the program
                if ((instr.op === 'GTO' || instr.op === 'GSB') && !eng.programMode && !eng.errorMessage) {
                  // Debug: log program for failing tests
                  if (test?.name && (test.name.includes('x=0 skips') || test.name.includes('GSB/RTN'))) {
                    debugLogs.push(`\n=== ${test.name} ===`);
                    debugLogs.push(`Program length: ${eng.program.length()}`);
                    debugLogs.push(`PC before run: ${eng.pc}`);
                    // Try to get program instructions
                    const progLen = eng.program.length();
                    for (let i = 0; i < Math.min(progLen, 10); i++) {
                      const instr = eng.program.getInstruction(i);
                      debugLogs.push(`  [${i}] ${instr?.op} ${instr?.arg || ''}`);
                    }
                  }

                  eng = eng.startRun();
                  // Run program to completion
                  let maxSteps = 100;
                  let stepCount = 0;
                  while (eng.running && maxSteps-- > 0) {
                    const prevPC = eng.pc;
                    const prevX = eng.stack.x;
                    eng = eng.step();
                    stepCount++;
                    if (test?.name && (test.name.includes('x=0 skips') || test.name.includes('GSB/RTN')) && stepCount <= 20) {
                      debugLogs.push(`Step ${stepCount}: PC ${prevPC} -> ${eng.pc}, X ${prevX} -> ${eng.stack.x}, running: ${eng.running}`);
                    }
                  }
                  if (maxSteps <= 0) {
                    threw = 'Program exceeded max steps';
                    if (test?.name && (test.name.includes('x=0 skips') || test.name.includes('GSB/RTN'))) {
                      debugLogs.push(`EXCEEDED at step ${stepCount}, PC=${eng.pc}, X=${eng.stack.x}`);
                    }
                  }
                }
              }
            }
          }
        } catch (e) {
          threw = (e && e.message) ? e.message : String(e);
        }

        const expect = test?.expect || null;
        const diffParts = [];
        const addDiff = (k, exp, act) => diffParts.push(`${k}: expected=${String(exp)} actual=${String(act)}`);

        if (expect) {
          if ("error" in expect) {
            const actErr = eng.errorMessage || null;
            if (actErr !== expect.error) addDiff("error", expect.error, actErr);
          } else if (eng.errorMessage) {
            addDiff("error", "(none)", eng.errorMessage);
          }

          if ("angleMode" in expect && eng.angleMode !== expect.angleMode) {
            addDiff("angleMode", expect.angleMode, eng.angleMode);
          }
          if ("programMode" in expect && !!eng.programMode !== !!expect.programMode) {
            addDiff("programMode", !!expect.programMode, !!eng.programMode);
          }

          if ("stack" in expect && Array.isArray(expect.stack)) {
            const st = eng.stack;
            const act = [st.x, st.y, st.z, st.t];
            for (let i = 0; i < Math.min(4, expect.stack.length); i++) {
              if (!_isNumberClose(act[i], expect.stack[i])) {
                addDiff(`stack[${i}]`, expect.stack[i], act[i]);
              }
            }
          } else {
            if ("x" in expect && !_isNumberClose(eng.stack.x, expect.x)) {
              addDiff("x", expect.x, eng.stack.x);
            }
            if ("y" in expect && !_isNumberClose(eng.stack.y, expect.y)) {
              addDiff("y", expect.y, eng.stack.y);
            }
            if ("z" in expect && !_isNumberClose(eng.stack.z, expect.z)) {
              addDiff("z", expect.z, eng.stack.z);
            }
            if ("t" in expect && !_isNumberClose(eng.stack.t, expect.t)) {
              addDiff("t", expect.t, eng.stack.t);
            }
          }

          if ("lastX" in expect && !_isNumberClose(eng.lastX, expect.lastX)) {
            addDiff("lastX", expect.lastX, eng.lastX);
          }
        }

        const ok = diffParts.length === 0 && !threw;

        if (ok) {
          pass++;
        } else {
          fail++;
          failures.push({
            name: test?.name || "(unnamed test)",
            threw,
            diff: diffParts.join("; "),
            state: {
              x: eng.stack.x,
              y: eng.stack.y,
              z: eng.stack.z,
              t: eng.stack.t,
              lastX: eng.lastX,
              angleMode: eng.angleMode,
              error: eng.errorMessage
            }
          });
        }
      }

      return {
        total: tests.length,
        pass,
        fail,
        failures,
        suiteTitle: suiteData?.title || "(untitled)",
        debugLogs
      };
    }, verifySuite);

    // Log results
    console.log(`\n=== ${result.suiteTitle} ===`);
    console.log(`Total: ${result.total}, Pass: ${result.pass}, Fail: ${result.fail}`);

    // Log debug info
    if (result.debugLogs && result.debugLogs.length > 0) {
      console.log('\n=== DEBUG LOGS ===');
      result.debugLogs.forEach(log => console.log(log));
    }

    if (result.failures.length > 0) {
      console.log('\nFailures:');
      result.failures.forEach((failure, idx) => {
        console.log(`\n${idx + 1}. ${failure.name}`);
        if (failure.threw) console.log(`   Threw: ${failure.threw}`);
        if (failure.diff) console.log(`   Diff: ${failure.diff}`);
        console.log(`   State: ${JSON.stringify(failure.state)}`);
      });
    }

    // Assert that all tests passed
    expect(result.fail).toBe(0);
    expect(result.pass).toBe(result.total);
  });

  test('calculator loads and displays correctly', async ({ page }) => {
    await page.goto('/rpn-calc.html');

    // Check that the calculator element is visible
    await expect(page.locator('.calculator')).toBeVisible();

    // Check that the display is visible
    await expect(page.locator('.display')).toBeVisible();

    // Check that the display shows initial value
    const displayText = await page.locator('.display').textContent();
    expect(displayText).toBeTruthy();
  });

  test('basic calculator operation', async ({ page }) => {
    await page.goto('/rpn-calc.html');
    await page.waitForSelector('.calculator');

    // Test that CalculatorEngine is available
    const engineAvailable = await page.evaluate(() => {
      return typeof window.CalculatorEngine !== 'undefined';
    });

    expect(engineAvailable).toBe(true);
  });
});
