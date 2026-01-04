/**
 * AngleMode - Angle Conversion Utilities
 * Handles DEG/RAD/GRD conversions
 * Extracted from rpn-calc.html lines 713-735
 */

export class AngleMode {
  static DEG = 'DEG';
  static RAD = 'RAD';
  static GRD = 'GRD';

  static toRadians(angle, mode) {
    switch (mode) {
      case AngleMode.RAD: return angle;
      case AngleMode.DEG: return angle * Math.PI / 180;
      case AngleMode.GRD: return angle * Math.PI / 200;
      default: return angle;
    }
  }

  static fromRadians(rad, mode) {
    switch (mode) {
      case AngleMode.RAD: return rad;
      case AngleMode.DEG: return rad * 180 / Math.PI;
      case AngleMode.GRD: return rad * 200 / Math.PI;
      default: return rad;
    }
  }
}
