/**
 * RPNCalculator - Main Calculator Component
 * Full RPN calculator with history, keyboard support, and all operations
 */

import React, { useState, useCallback, useEffect } from 'react';
import { CalculatorEngine } from '../core/CalculatorEngine.js';
import { Display } from './Display.jsx';
import { Button } from './Button.jsx';
import { HelpModal } from './HelpModal.jsx';
import { MacroModal } from './MacroModal.jsx';
import { hapticMedium } from '../utils/haptic.js';
import { MAX_HISTORY, VALID_REGISTERS } from '../utils/constants.js';

export function RPNCalculator() {
  const [engine, setEngine] = useState(() => new CalculatorEngine());
  const [history, setHistory] = useState([new CalculatorEngine()]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Help system state
  const [showSettings, setShowSettings] = useState(false);
  const [helpButtonPosition, setHelpButtonPosition] = useState('top-right');

  // Macro system state
  const [showMacros, setShowMacros] = useState(false);

  // Haptic feedback state
  const [hapticIntensity, setHapticIntensity] = useState(2);

  // Save state to history
  const saveState = useCallback((newEngine) => {
    setEngine(newEngine);
    setHistory(h => {
      const newHistory = h.slice(0, historyIndex + 1);
      newHistory.push(newEngine.clone());
      return newHistory.slice(-MAX_HISTORY);
    });
    setHistoryIndex(idx => Math.min(idx + 1, MAX_HISTORY - 1));
  }, [historyIndex]);

  // Undo/Redo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(idx => idx - 1);
      setEngine(history[historyIndex - 1].clone());
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(idx => idx + 1);
      setEngine(history[historyIndex + 1].clone());
    }
  }, [history, historyIndex]);

  // Digit entry
  const handleDigit = useCallback((digit) => {
    saveState(
      engine.entering
        ? engine.appendDigit(digit)
        : engine.startEntry(digit)
    );
  }, [engine, saveState]);

  const handleDecimal = useCallback(() => {
    saveState(
      engine.entering
        ? engine.appendDecimal()
        : engine.startEntry('0.')
    );
  }, [engine, saveState]);

  const handleEnter = useCallback(() => {
    if (engine.waitingForArg) return;

    if (engine.entering) {
      const committed = engine.commitEntry();
      saveState(committed.executeOperation('ENTER'));
    } else {
      saveState(engine.executeOperation('ENTER'));
    }
  }, [engine, saveState]);

  // Handle alpha input for register selection
  const handleAlpha = useCallback((alpha) => {
    if (engine.waitingForArg && VALID_REGISTERS.includes(alpha)) {
      const updated = engine.clone();
      updated.waitingForArg = false;
      const newEngine = updated.executeOperation(updated.pendingOp, alpha);
      updated.pendingOp = null;
      saveState(newEngine);
    }
  }, [engine, saveState]);

  // Operations
  const handleOperation = useCallback((opName) => {
    if (engine.waitingForArg) return;

    // Operations that need arguments
    if (['STO', 'RCL', 'GTO', 'GSB', 'LBL'].includes(opName)) {
      const updated = engine.clone();
      updated.waitingForArg = true;
      updated.pendingOp = opName;
      setEngine(updated);
      return;
    }

    // Special case for EEX
    if (opName === 'eex') {
      if (engine.entering) {
        saveState(engine.appendExponent());
      } else {
        saveState(engine.startEntry('1e'));
      }
      return;
    }

    // Execute operation
    saveState(engine.executeOperation(opName));
  }, [engine, saveState]);

  // Clear
  const handleClear = useCallback(() => {
    saveState(engine.clearAll());
  }, [engine, saveState]);

  // Angle mode
  const setAngleModeFunc = useCallback((mode) => {
    saveState(engine.setAngleMode(mode));
  }, [engine, saveState]);

  // Program mode
  const toggleProgramMode = useCallback(() => {
    saveState(engine.executeOperation('PRGM'));
  }, [engine, saveState]);

  const clearProgram = useCallback(() => {
    saveState(engine.clearProgram());
  }, [engine, saveState]);

  // Load program from macro
  const handleLoadProgram = useCallback(({ program, initialState }) => {
    const newEngine = engine.clone();

    // Load program
    if (program && Array.isArray(program)) {
      newEngine.program.program = [...program];
    }

    // Set initial state if provided
    if (initialState) {
      if (initialState.stack) {
        newEngine.stack.x = initialState.stack.x ?? newEngine.stack.x;
        newEngine.stack.y = initialState.stack.y ?? newEngine.stack.y;
        newEngine.stack.z = initialState.stack.z ?? newEngine.stack.z;
        newEngine.stack.t = initialState.stack.t ?? newEngine.stack.t;
      }
      if (initialState.registers) {
        Object.assign(newEngine.memory.memory, initialState.registers);
      }
    }

    saveState(newEngine);
    setShowMacros(false);
  }, [engine, saveState]);

  const singleStep = useCallback(() => {
    if (!engine.programMode) {
      const newEngine = engine.step();
      setEngine(newEngine);
    }
  }, [engine]);

  const backStep = useCallback(() => {
    if (!engine.programMode && engine.pc > 0) {
      const newEngine = engine.clone();
      newEngine.pc = Math.max(0, newEngine.pc - 1);
      setEngine(newEngine);
    }
  }, [engine]);

  const runStop = useCallback(() => {
    if (engine.running) {
      setEngine(engine.stopRun());
    } else {
      const running = engine.startRun();
      setEngine(running);
      // Run program
      let current = running;
      while (current.running && current.instructionCount < 10000) {
        current = current.step();
      }
      setEngine(current);
    }
  }, [engine]);

  // Keyboard support
  useEffect(() => {
    const handleKeyboard = (e) => {
      // Waiting for argument - capture register
      if (engine.waitingForArg) {
        const key = e.key.toUpperCase();
        if (VALID_REGISTERS.includes(key)) {
          e.preventDefault();
          handleAlpha(key);
          return;
        }
      }

      // Ctrl+Z/Y for undo/redo
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          undo();
          return;
        }
        if (e.key === 'y' || e.key === 'Y') {
          e.preventDefault();
          redo();
          return;
        }
      }

      // Help modal toggle with '?'
      if (e.key === '?') {
        e.preventDefault();
        setShowSettings(!showSettings);
        return;
      }

      // Macro modal toggle with 'm' or 'M'
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setShowMacros(!showMacros);
        return;
      }

      // Escape
      if (e.key === 'Escape') {
        // Close modals first
        if (showSettings) {
          setShowSettings(false);
          return;
        }
        if (showMacros) {
          setShowMacros(false);
          return;
        }
        // Then handle calculator state
        if (engine.waitingForArg) {
          const updated = engine.clone();
          updated.waitingForArg = false;
          updated.pendingOp = null;
          setEngine(updated);
        } else {
          handleClear();
        }
        return;
      }

      // Digits
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
        return;
      }

      // Decimal point
      if (e.key === '.') {
        e.preventDefault();
        handleDecimal();
        return;
      }

      // Enter
      if (e.key === 'Enter') {
        e.preventDefault();
        handleEnter();
        return;
      }

      // Operators
      if (e.key === '+') {
        e.preventDefault();
        handleOperation('+');
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        handleOperation('-');
        return;
      }
      if (e.key === '*') {
        e.preventDefault();
        handleOperation('*');
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        handleOperation('/');
        return;
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [engine, handleDigit, handleDecimal, handleEnter, handleOperation, handleClear, handleAlpha, undo, redo, showSettings, showMacros]);

  return (
    <div className="calculator">
      <Display
        engine={engine}
        historyIndex={historyIndex}
        historyLength={history.length}
      />

      {/* Alpha row for hex input */}
      <div className="alpha-row">
        <button className="alpha-btn" onClick={() => handleAlpha('A')}>A</button>
        <button className="alpha-btn" onClick={() => handleAlpha('B')}>B</button>
        <button className="alpha-btn" onClick={() => handleAlpha('C')}>C</button>
        <button className="alpha-btn" onClick={() => handleAlpha('D')}>D</button>
        <button className="alpha-btn" onClick={() => handleAlpha('E')}>E</button>
        <button className="alpha-btn" onClick={() => handleAlpha('F')}>F</button>
      </div>

      <div className="buttons">
        {/* Row 1 */}
        <Button label="√x" shift="x²" onClick={() => engine.shifted ? handleOperation('x²') : handleOperation('sqrt')} />
        <Button label="eˣ" shift="LN" onClick={() => engine.shifted ? handleOperation('ln') : handleOperation('exp')} />
        <Button label="10ˣ" shift="LOG" onClick={() => engine.shifted ? handleOperation('log') : handleOperation('10^x')} />
        <Button label="yˣ" shift="%" onClick={() => handleOperation('y^x')} />
        <Button label="1/x" shift="Δ%" onClick={() => handleOperation('1/x')} />
        <Button label="ON" onClick={handleClear} className="on-btn" />

        {/* Row 2 */}
        <Button label="SST" gshift="BST" onClick={() => engine.gShifted ? backStep() : singleStep()} />
        <Button label="GTO" gshift="HYP" onClick={() => !engine.gShifted && handleOperation('GTO')} />
        <Button label="SIN" gshift="SIN⁻¹" onClick={() => engine.gShifted ? handleOperation('asin') : handleOperation('sin')} />
        <Button label="COS" gshift="COS⁻¹" onClick={() => engine.gShifted ? handleOperation('acos') : handleOperation('cos')} />
        <Button label="TAN" gshift="TAN⁻¹" onClick={() => engine.gShifted ? handleOperation('atan') : handleOperation('tan')} />
        <Button label="CHS" gshift="ABS" onClick={() => engine.gShifted ? handleOperation('abs') : handleOperation('chs')} />

        {/* Row 3 */}
        <Button label="R/S" gshift="P/R" onClick={runStop} />
        <Button label="GSB" gshift="RTN" onClick={() => engine.gShifted ? handleOperation('RTN') : handleOperation('GSB')} />
        <Button label="R↓" gshift="R↑" onClick={() => engine.gShifted ? handleOperation('R↑') : handleOperation('R↓')} />
        <Button label="x↔y" gshift="RND" onClick={() => handleOperation('x↔y')} />
        <Button label="←" gshift="CLx" onClick={() => engine.gShifted && handleOperation('clx')} />
        <Button label="EEX" gshift="π" onClick={() => engine.gShifted ? handleOperation('pi') : handleOperation('eex')} />

        {/* Row 4 */}
        <Button label="STO" gshift="INT" onClick={() => handleOperation('STO')} />
        <Button label="RCL" gshift="MEM" onClick={() => handleOperation('RCL')} />
        <Button label="7" gshift="DEG" onClick={() => engine.gShifted ? setAngleModeFunc('DEG') : handleDigit('7')} />
        <Button label="8" gshift="RAD" onClick={() => engine.gShifted ? setAngleModeFunc('RAD') : handleDigit('8')} />
        <Button label="9" gshift="GRD" onClick={() => engine.gShifted ? setAngleModeFunc('GRD') : handleDigit('9')} />
        <Button label="÷" gshift="x≤y" onClick={() => engine.gShifted ? handleOperation('x≤y') : handleOperation('/')} />

        {/* Row 5 */}
        <Button
          label="f"
          shift="PRGM"
          onClick={() => {
            if (engine.shifted) {
              toggleProgramMode();
            } else {
              const u = engine.clone();
              u.shifted = !u.shifted;
              u.gShifted = false;
              setEngine(u);
            }
          }}
          primary
          className="f-btn"
        />
        <Button
          label="g"
          gshift="P.CL"
          onClick={() => {
            if (engine.gShifted) {
              clearProgram();
            } else {
              const u = engine.clone();
              u.gShifted = !u.gShifted;
              u.shifted = false;
              setEngine(u);
            }
          }}
          primary
          className="g-btn"
        />
        <Button label="4" gshift="SF" onClick={() => handleDigit('4')} />
        <Button label="5" gshift="CF" onClick={() => handleDigit('5')} />
        <Button label="6" gshift="F?" onClick={() => handleDigit('6')} />
        <Button label="×" gshift="x=0" onClick={() => engine.gShifted ? handleOperation('x=0') : handleOperation('*')} />

        {/* Row 6 - with undo/redo */}
        <div className="undo-redo-group">
          <button
            onClick={undo}
            disabled={historyIndex <= 0 || engine.running}
            className="calc-btn undo-btn-stack"
          >
            <div className="main-label">UNDO</div>
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1 || engine.running}
            className="calc-btn redo-btn-stack"
          >
            <div className="main-label">REDO</div>
          </button>
        </div>

        <Button
          label="ENTER"
          gshift="LSTx"
          shift="LBL"
          onClick={() => {
            if (engine.shifted) {
              handleOperation('LBL');
            } else if (engine.gShifted) {
              handleOperation('lstx');
            } else {
              handleEnter();
            }
          }}
          primary
          className="enter-btn-tall"
        />

        <Button label="1" gshift="→P" onClick={() => handleDigit('1')} />
        <Button label="2" gshift="→H" onClick={() => handleDigit('2')} />
        <Button label="3" gshift="→DEG" onClick={() => handleDigit('3')} />
        <Button label="−" gshift="TEST" onClick={() => handleOperation('-')} />

        {/* Row 7 */}
        <Button label="0" gshift="x̄" onClick={() => handleDigit('0')} />
        <Button label="·" gshift="s" onClick={handleDecimal} />
        <Button label="Σ+" gshift="Σ−" onClick={() => {/* Statistical functions not implemented */}} />
        <Button label="+" gshift="Cy,x" onClick={() => handleOperation('+')} />
      </div>

      {/* Floating Help Button */}
      <button
        className={`settings-btn-float ${helpButtonPosition}`}
        onClick={() => {
          hapticMedium(hapticIntensity);
          setShowSettings(!showSettings);
        }}
        title="Help"
      >
        ?
      </button>

      {/* Floating Macro Button */}
      <button
        className="macro-btn-float"
        onClick={() => {
          hapticMedium(hapticIntensity);
          setShowMacros(!showMacros);
        }}
        title="Macros & Programs"
      >
        M
      </button>

      {/* Help Modal */}
      {showSettings && (
        <HelpModal
          engine={engine}
          onClose={() => setShowSettings(false)}
          helpButtonPosition={helpButtonPosition}
          onPositionChange={setHelpButtonPosition}
          hapticIntensity={hapticIntensity}
          onHapticChange={setHapticIntensity}
        />
      )}

      {/* Macro Modal */}
      {showMacros && (
        <MacroModal
          engine={engine}
          onClose={() => setShowMacros(false)}
          onLoadProgram={handleLoadProgram}
        />
      )}
    </div>
  );
}
