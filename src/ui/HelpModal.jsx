/**
 * HelpModal Component
 * Displays comprehensive help documentation with tabbed interface and search
 */

import React, { useState, useMemo } from 'react';
import { getHelpContent, filterHelpContent } from '../data/helpContent.jsx';

export function HelpModal({
  engine,
  onClose,
  helpButtonPosition,
  onPositionChange,
  hapticIntensity = 2,
  onHapticChange
}) {
  const [helpTab, setHelpTab] = useState('basic');
  const [searchQuery, setSearchQuery] = useState('');

  // Get help content with dynamic engine data
  const helpContent = useMemo(() => getHelpContent(engine), [engine]);

  // Filter content based on search query
  const filteredContent = useMemo(
    () => filterHelpContent(helpContent, searchQuery),
    [helpContent, searchQuery]
  );

  // Count total results when searching
  const resultsCount = useMemo(() => {
    if (!searchQuery.trim()) return 0;
    return Object.values(filteredContent).reduce(
      (sum, sections) => sum + sections.length,
      0
    );
  }, [filteredContent, searchQuery]);

  return (
    <div className="settings-modal" onClick={onClose}>
      <div className="settings-content" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>HP-15C Help</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          {searchQuery && (
            <div className="search-results-count">
              {resultsCount === 0
                ? 'No results found'
                : `${resultsCount} section${resultsCount === 1 ? '' : 's'} found`
              }
            </div>
          )}
        </div>

        {!searchQuery && (
          <div className="help-tabs">
            <button
              className={`help-tab ${helpTab === 'basic' ? 'active' : ''}`}
              onClick={() => setHelpTab('basic')}
            >
              Basic
            </button>
            <button
              className={`help-tab ${helpTab === 'keys' ? 'active' : ''}`}
              onClick={() => setHelpTab('keys')}
            >
              Functions
            </button>
            <button
              className={`help-tab ${helpTab === 'macros' ? 'active' : ''}`}
              onClick={() => setHelpTab('macros')}
            >
              Macros
            </button>
            <button
              className={`help-tab ${helpTab === 'settings' ? 'active' : ''}`}
              onClick={() => setHelpTab('settings')}
            >
              About
            </button>
          </div>
        )}

        <div className="help-content">
          {searchQuery ? (
            // Search results from all tabs
            Object.values(filteredContent).flat().length > 0 ? (
              Object.entries(filteredContent).map(([tab, sections]) =>
                sections.map((section, idx) => (
                  <div key={`${tab}-${idx}`} className="help-section">
                    <h4>{section.title}</h4>
                    {typeof section.content === 'string'
                      ? <p>{section.content}</p>
                      : section.content
                    }
                  </div>
                ))
              )
            ) : (
              <p style={{ textAlign: 'center', opacity: 0.6, marginTop: '20px' }}>
                No matching help sections found.
              </p>
            )
          ) : (
            // Tab-based navigation
            <>
              {helpTab === 'basic' && filteredContent.basic.map((section, idx) => (
                <div key={idx} className="help-section">
                  <h4>{section.title}</h4>
                  <p>{section.content}</p>
                </div>
              ))}
              {helpTab === 'keys' && filteredContent.keys.map((section, idx) => (
                <div key={idx} className="help-section">
                  <h4>{section.title}</h4>
                  <p>{section.content}</p>
                </div>
              ))}
              {helpTab === 'macros' && filteredContent.macros.map((section, idx) => (
                <div key={idx} className="help-section">
                  <h4>{section.title}</h4>
                  {typeof section.content === 'string'
                    ? <p>{section.content}</p>
                    : section.content
                  }
                </div>
              ))}
              {helpTab === 'settings' && (
                <>
                  {filteredContent.settings.map((section, idx) => (
                    <div key={idx} className="help-section">
                      <h4>{section.title}</h4>
                      <p>{section.content}</p>
                    </div>
                  ))}
                  <div className="help-section">
                    <h4>Help Button Position</h4>
                    <div className="position-selector">
                      <button
                        className={`position-btn ${helpButtonPosition === 'top-left' ? 'active' : ''}`}
                        onClick={() => onPositionChange('top-left')}
                      >
                        ↖ Top Left
                      </button>
                      <button
                        className={`position-btn ${helpButtonPosition === 'top-right' ? 'active' : ''}`}
                        onClick={() => onPositionChange('top-right')}
                      >
                        ↗ Top Right
                      </button>
                      <button
                        className={`position-btn ${helpButtonPosition === 'bottom-left' ? 'active' : ''}`}
                        onClick={() => onPositionChange('bottom-left')}
                      >
                        ↙ Bottom Left
                      </button>
                      <button
                        className={`position-btn ${helpButtonPosition === 'bottom-right' ? 'active' : ''}`}
                        onClick={() => onPositionChange('bottom-right')}
                      >
                        ↘ Bottom Right
                      </button>
                    </div>
                  </div>
                  <div className="help-section">
                    <h4>Haptic Feedback</h4>
                    <div className="haptic-control">
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.5"
                        value={hapticIntensity}
                        onChange={(e) => onHapticChange?.(Number(e.target.value))}
                        className="haptic-slider"
                      />
                      <div className="haptic-value">
                        {hapticIntensity === 0 ? 'OFF' : hapticIntensity.toFixed(1)}
                      </div>
                    </div>
                    <p style={{ fontSize: '11px', color: '#7fa87f', marginTop: '5px' }}>
                      Mobile vibration feedback intensity (0 = disabled)
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
