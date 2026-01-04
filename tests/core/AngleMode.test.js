/**
 * AngleMode Tests
 */

import { describe, it, expect } from 'vitest';
import { AngleMode } from '../../src/core/AngleMode.js';

describe('AngleMode', () => {
  describe('constants', () => {
    it('should define mode constants', () => {
      expect(AngleMode.DEG).toBe('DEG');
      expect(AngleMode.RAD).toBe('RAD');
      expect(AngleMode.GRD).toBe('GRD');
    });
  });

  describe('toRadians', () => {
    it('should convert DEG to radians', () => {
      const rad = AngleMode.toRadians(180, 'DEG');
      expect(rad).toBeCloseTo(Math.PI, 10);
    });

    it('should convert DEG to radians (90 degrees)', () => {
      const rad = AngleMode.toRadians(90, 'DEG');
      expect(rad).toBeCloseTo(Math.PI / 2, 10);
    });

    it('should keep RAD unchanged', () => {
      const rad = AngleMode.toRadians(Math.PI, 'RAD');
      expect(rad).toBe(Math.PI);
    });

    it('should convert GRD to radians', () => {
      const rad = AngleMode.toRadians(200, 'GRD');
      expect(rad).toBeCloseTo(Math.PI, 10);
    });

    it('should convert GRD to radians (100 gradians)', () => {
      const rad = AngleMode.toRadians(100, 'GRD');
      expect(rad).toBeCloseTo(Math.PI / 2, 10);
    });

    it('should handle invalid mode', () => {
      const rad = AngleMode.toRadians(45, 'INVALID');
      expect(rad).toBe(45);
    });
  });

  describe('fromRadians', () => {
    it('should convert radians to DEG', () => {
      const deg = AngleMode.fromRadians(Math.PI, 'DEG');
      expect(deg).toBeCloseTo(180, 10);
    });

    it('should convert radians to DEG (π/2)', () => {
      const deg = AngleMode.fromRadians(Math.PI / 2, 'DEG');
      expect(deg).toBeCloseTo(90, 10);
    });

    it('should keep RAD unchanged', () => {
      const rad = AngleMode.fromRadians(Math.PI, 'RAD');
      expect(rad).toBe(Math.PI);
    });

    it('should convert radians to GRD', () => {
      const grd = AngleMode.fromRadians(Math.PI, 'GRD');
      expect(grd).toBeCloseTo(200, 10);
    });

    it('should convert radians to GRD (π/2)', () => {
      const grd = AngleMode.fromRadians(Math.PI / 2, 'GRD');
      expect(grd).toBeCloseTo(100, 10);
    });

    it('should handle invalid mode', () => {
      const result = AngleMode.fromRadians(Math.PI, 'INVALID');
      expect(result).toBe(Math.PI);
    });
  });

  describe('round-trip conversions', () => {
    it('should round-trip DEG', () => {
      const original = 45;
      const rad = AngleMode.toRadians(original, 'DEG');
      const back = AngleMode.fromRadians(rad, 'DEG');
      expect(back).toBeCloseTo(original, 10);
    });

    it('should round-trip GRD', () => {
      const original = 50;
      const rad = AngleMode.toRadians(original, 'GRD');
      const back = AngleMode.fromRadians(rad, 'GRD');
      expect(back).toBeCloseTo(original, 10);
    });

    it('should round-trip RAD', () => {
      const original = Math.PI / 4;
      const rad = AngleMode.toRadians(original, 'RAD');
      const back = AngleMode.fromRadians(rad, 'RAD');
      expect(back).toBeCloseTo(original, 10);
    });
  });
});
