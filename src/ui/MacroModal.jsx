/**
 * MacroModal Component
 * Manages example programs, state export/import, and verification suites
 */

import React, { useRef, useState } from 'react';
import { EXAMPLE_MACROS } from '../data/examplePrograms.js';
import { saveJsonToFile, readJsonFile, generateTimestampedFilename } from '../utils/fileHandling.js';
import { validateImportedState, sanitizeState } from '../utils/stateValidation.js';
import { runVerificationSuite, buildFailureOnlyReport } from '../testing/verificationRunner.js';
import { EXPORT_VERSION, UI_VERSION } from '../utils/constants.js';

export function MacroModal({
  engine,
  onClose,
  onLoadProgram
}) {
  const fileInputRef = useRef(null);
  const verifyFileInputRef = useRef(null);

  const [statusMessage, setStatusMessage] = useState(null);
  const [loadedVerifySuite, setLoadedVerifySuite] = useState(null);
  const [verifyRunning, setVerifyRunning] = useState(false);
  const [verifyCounts, setVerifyCounts] = useState({ pass: 0, fail: 0 });
  const [lastVerification, setLastVerification] = useState(null);

  // Load example program
  const handleLoadExample = (macro) => {
    try {
      onLoadProgram({
        program: macro.code,
        initialState: macro.initialState
      });
      setStatusMessage({ type: 'success', text: `✓ Loaded: ${macro.name}` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Error loading ${macro.name}: ${error.message}` });
    }
  };

  // Export calculator state
  const handleExport = () => {
    try {
      const state = engine.exportState();
      const exportData = {
        schema: EXPORT_VERSION,
        version: UI_VERSION,
        timestamp: new Date().toISOString(),
        state
      };

      const filename = generateTimestampedFilename('rpn-calc-state');
      saveJsonToFile(exportData, filename);

      setStatusMessage({ type: 'success', text: `✓ Exported to ${filename}` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Export failed: ${error.message}` });
    }
  };

  // Import calculator state
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);

      // Validate
      const validation = validateImportedState(data);
      if (!validation.valid) {
        setStatusMessage({
          type: 'error',
          text: `Import failed:\n${validation.errors.join('\n')}`
        });
        return;
      }

      // Sanitize and import
      const sanitized = sanitizeState(data.state);
      engine.importState(sanitized);

      setStatusMessage({ type: 'success', text: `✓ Imported from ${file.name}` });
      setTimeout(() => setStatusMessage(null), 3000);

      // Trigger re-render by notifying parent
      onLoadProgram({ program: sanitized.program || [], initialState: {} });
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Import failed: ${error.message}` });
    }

    // Reset file input
    event.target.value = '';
  };

  // Load verification suite
  const handleLoadVerifySuite = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJsonFile(file);

      // Accept both hp15c and rpn-calc schema names for compatibility
      if (!data.schema ||
          (!data.schema.startsWith('rpn-calc-verify-suite@') &&
           !data.schema.startsWith('hp15c-verify-suite@'))) {
        setStatusMessage({ type: 'error', text: 'Invalid verification suite schema' });
        return;
      }

      setLoadedVerifySuite(data);
      setStatusMessage({ type: 'success', text: `✓ Loaded suite: ${data.title || file.name}` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Failed to load suite: ${error.message}` });
    }

    // Reset file input
    event.target.value = '';
  };

  // Run verification suite
  const handleRunVerify = () => {
    if (!loadedVerifySuite) {
      setStatusMessage({ type: 'error', text: 'No verification suite loaded' });
      return;
    }

    setVerifyRunning(true);
    setStatusMessage({ type: 'info', text: 'Running verification suite...' });

    // Run async to allow UI to update
    setTimeout(() => {
      try {
        const results = runVerificationSuite(loadedVerifySuite);
        setVerifyCounts({ pass: results.pass, fail: results.fail });
        setLastVerification(results);
        setVerifyRunning(false);

        const status = results.fail === 0 ? 'success' : 'error';
        setStatusMessage({
          type: status,
          text: results.fail === 0
            ? `✓ All tests passed! (${results.pass}/${results.total})`
            : `${results.fail} test(s) failed (${results.pass}/${results.total} passed)`
        });
      } catch (error) {
        setVerifyRunning(false);
        setStatusMessage({ type: 'error', text: `Verification error: ${error.message}` });
      }
    }, 50);
  };

  // Save verification report
  const handleSaveReport = () => {
    if (!lastVerification) {
      setStatusMessage({ type: 'error', text: 'No verification results to save' });
      return;
    }

    try {
      const filename = generateTimestampedFilename('verify-report', 'txt');
      const blob = new Blob([lastVerification.report], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMessage({ type: 'success', text: `✓ Saved report: ${filename}` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Failed to save report: ${error.message}` });
    }
  };

  return (
    <div className="settings-modal" onClick={onClose}>
      <div className="settings-content" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>Macros & Programs</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className={`status-message status-${statusMessage.type}`}>
            <pre className="status-pre">{statusMessage.text}</pre>
          </div>
        )}

        {/* Example Programs */}
        <div className="macro-section">
          <h4 style={{ color: '#d4af37', marginBottom: '10px' }}>Example Programs</h4>
          <p style={{ fontSize: '12px', color: '#7fa87f', marginBottom: '10px' }}>
            Click to load a program with test data
          </p>
          {EXAMPLE_MACROS.map((macro, idx) => (
            <div key={idx} className="example-macro" onClick={() => handleLoadExample(macro)}>
              <div className="example-macro-title">{macro.name}</div>
              <div className="example-macro-desc">{macro.description}</div>
            </div>
          ))}
        </div>

        {/* Export/Import State */}
        <div className="macro-section">
          <h4 style={{ color: '#d4af37', marginBottom: '10px' }}>State Management</h4>
          <div className="macro-buttons">
            <button className="macro-btn primary" onClick={handleExport}>
              💾 Export to File
            </button>
            <label className="macro-btn primary" style={{ margin: 0 }}>
              📂 Import from File
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="file-input-hidden"
              />
            </label>
          </div>
          <p style={{ fontSize: '12px', color: '#7fa87f', lineHeight: '1.5', marginTop: '8px' }}>
            Export saves the complete calculator state including stack, memory, program, and settings to a JSON file.
            Import restores a previously saved state. Example programs demonstrate programming techniques.
          </p>
        </div>

        {/* Verification Suite */}
        <div className="macro-section">
          <h4 style={{ color: '#d4af37', marginBottom: '10px' }}>Verification Suite</h4>
          <div className="macro-buttons">
            <label className="macro-btn" style={{ margin: 0 }}>
              📋 Load Suite
              <input
                ref={verifyFileInputRef}
                type="file"
                accept=".json"
                onChange={handleLoadVerifySuite}
                className="file-input-hidden"
              />
            </label>
            <button
              className="macro-btn primary"
              onClick={handleRunVerify}
              disabled={!loadedVerifySuite || verifyRunning}
            >
              {verifyRunning ? '⏳ Running...' : '▶ Run Suite'}
            </button>
            <button
              className="macro-btn"
              onClick={handleSaveReport}
              disabled={!lastVerification}
            >
              💾 Save Report
            </button>
          </div>
          {loadedVerifySuite && (
            <p style={{ fontSize: '11px', color: '#b8e8b8', marginTop: '8px' }}>
              Loaded: {loadedVerifySuite.title || '(untitled)'} ({loadedVerifySuite.tests?.length || 0} tests)
            </p>
          )}
          {lastVerification && (
            <div style={{ marginTop: '12px' }}>
              <div style={{
                fontSize: '12px',
                color: verifyCounts.fail === 0 ? '#51cf66' : '#ff6b6b',
                marginBottom: '8px',
                fontWeight: '600'
              }}>
                Results: {verifyCounts.pass} passed, {verifyCounts.fail} failed
              </div>
              <div style={{
                maxHeight: '300px',
                overflowY: 'auto',
                backgroundColor: 'rgba(0,0,0,0.3)',
                padding: '8px',
                borderRadius: '4px',
                fontFamily: 'monospace',
                fontSize: '11px',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.6'
              }}>
                {lastVerification.lines.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      color: line.startsWith('✅') ? '#51cf66' : line.startsWith('❌') ? '#ff6b6b' : '#ccc',
                      marginBottom: '4px'
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
