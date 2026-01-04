/**
 * Haptic Feedback Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { triggerHaptic, hapticLight, hapticMedium, hapticStrong } from '../../src/utils/haptic.js';

describe('haptic utilities', () => {
  let vibrateMock;
  let consoleWarnMock;

  beforeEach(() => {
    // Mock navigator.vibrate
    vibrateMock = vi.fn();
    global.navigator = {
      ...global.navigator,
      vibrate: vibrateMock
    };

    // Mock console.warn
    consoleWarnMock = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('triggerHaptic', () => {
    it('should vibrate with correct duration', () => {
      triggerHaptic(10, 2);
      expect(vibrateMock).toHaveBeenCalledWith(20);
    });

    it('should not vibrate when multiplier is 0', () => {
      triggerHaptic(10, 0);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should not vibrate when duration is 0', () => {
      triggerHaptic(0, 2);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should not vibrate when duration is negative', () => {
      triggerHaptic(-10, 2);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should round duration to integer', () => {
      triggerHaptic(10, 2.5);
      expect(vibrateMock).toHaveBeenCalledWith(25);
    });

    it('should handle fractional results', () => {
      triggerHaptic(15, 1.5);
      expect(vibrateMock).toHaveBeenCalledWith(23); // 15 * 1.5 = 22.5 → 23
    });

    it('should not vibrate when navigator.vibrate is undefined', () => {
      delete global.navigator.vibrate;
      triggerHaptic(10, 2);
      // Should not throw, just silently skip
      expect(consoleWarnMock).not.toHaveBeenCalled();
    });

    it('should catch and log vibrate exceptions', () => {
      vibrateMock.mockImplementation(() => {
        throw new Error('Vibrate not supported');
      });

      triggerHaptic(10, 2);
      expect(consoleWarnMock).toHaveBeenCalledWith(
        'Haptic feedback not supported:',
        expect.any(Error)
      );
    });

    it('should handle large multipliers', () => {
      triggerHaptic(10, 100);
      expect(vibrateMock).toHaveBeenCalledWith(1000);
    });

    it('should handle decimal intensities', () => {
      triggerHaptic(10.5, 2);
      expect(vibrateMock).toHaveBeenCalledWith(21);
    });
  });

  describe('hapticLight', () => {
    it('should call triggerHaptic with 10ms base', () => {
      hapticLight(2);
      expect(vibrateMock).toHaveBeenCalledWith(20); // 10 * 2
    });

    it('should respect multiplier of 0', () => {
      hapticLight(0);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should work with multiplier 1', () => {
      hapticLight(1);
      expect(vibrateMock).toHaveBeenCalledWith(10);
    });

    it('should work with fractional multiplier', () => {
      hapticLight(1.5);
      expect(vibrateMock).toHaveBeenCalledWith(15);
    });
  });

  describe('hapticMedium', () => {
    it('should call triggerHaptic with 15ms base', () => {
      hapticMedium(2);
      expect(vibrateMock).toHaveBeenCalledWith(30); // 15 * 2
    });

    it('should respect multiplier of 0', () => {
      hapticMedium(0);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should work with multiplier 1', () => {
      hapticMedium(1);
      expect(vibrateMock).toHaveBeenCalledWith(15);
    });

    it('should work with fractional multiplier', () => {
      hapticMedium(2.5);
      expect(vibrateMock).toHaveBeenCalledWith(38); // 15 * 2.5 = 37.5 → 38
    });
  });

  describe('hapticStrong', () => {
    it('should call triggerHaptic with 20ms base', () => {
      hapticStrong(2);
      expect(vibrateMock).toHaveBeenCalledWith(40); // 20 * 2
    });

    it('should respect multiplier of 0', () => {
      hapticStrong(0);
      expect(vibrateMock).not.toHaveBeenCalled();
    });

    it('should work with multiplier 1', () => {
      hapticStrong(1);
      expect(vibrateMock).toHaveBeenCalledWith(20);
    });

    it('should work with large multiplier', () => {
      hapticStrong(10);
      expect(vibrateMock).toHaveBeenCalledWith(200);
    });
  });

  describe('multiple calls', () => {
    it('should handle multiple sequential haptic calls', () => {
      hapticLight(1);
      hapticMedium(1);
      hapticStrong(1);

      expect(vibrateMock).toHaveBeenCalledTimes(3);
      expect(vibrateMock).toHaveBeenNthCalledWith(1, 10);
      expect(vibrateMock).toHaveBeenNthCalledWith(2, 15);
      expect(vibrateMock).toHaveBeenNthCalledWith(3, 20);
    });
  });
});
