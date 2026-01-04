/**
 * Transcendental Operations
 * Exponential, logarithmic, trigonometric, and Gaussian functions
 */

import { AngleMode } from '../core/AngleMode.js';

// ============================================================================
// Gaussian Q/QINV Helper Functions
// ============================================================================

const SQRT2 = 1.4142135623730951;
const SQRT2PI = 2.5066282746310002; // sqrt(2*pi)

const erfcApprox = (x) => {
  // Numerical Recipes approximation to erfc(x)
  const z = Math.abs(x);
  const t = 1.0 / (1.0 + 0.5 * z);
  const tau =
    t * Math.exp(
      -z * z - 1.26551223 +
        t * (1.00002368 +
        t * (0.37409196 +
        t * (0.09678418 +
        t * (-0.18628806 +
        t * (0.27886807 +
        t * (-1.13520398 +
        t * (1.48851587 +
        t * (-0.82215223 +
        t * (0.17087277)))))))))
    );
  return x >= 0 ? tau : 2.0 - tau;
};

const normCdf = (x) => 0.5 * erfcApprox(-x / SQRT2);
const normPdf = (x) => Math.exp(-0.5 * x * x) / SQRT2PI;

const invNormCdf = (p) => {
  // Acklam inverse normal CDF approximation + 2 Newton refinements
  if (!(p > 0 && p < 1) || !isFinite(p)) return NaN;

  const a1 = -3.969683028665376e+01;
  const a2 =  2.209460984245205e+02;
  const a3 = -2.759285104469687e+02;
  const a4 =  1.383577518672690e+02;
  const a5 = -3.066479806614716e+01;
  const a6 =  2.506628277459239e+00;

  const b1 = -5.447609879822406e+01;
  const b2 =  1.615858368580409e+02;
  const b3 = -1.556989798598866e+02;
  const b4 =  6.680131188771972e+01;
  const b5 = -1.328068155288572e+01;

  const c1 = -7.784894002430293e-03;
  const c2 = -3.223964580411365e-01;
  const c3 = -2.400758277161838e+00;
  const c4 = -2.549732539343734e+00;
  const c5 =  4.374664141464968e+00;
  const c6 =  2.938163982698783e+00;

  const d1 =  7.784695709041462e-03;
  const d2 =  3.224671290700398e-01;
  const d3 =  2.445134137142996e+00;
  const d4 =  3.754408661907416e+00;

  const plow = 0.02425;
  const phigh = 1.0 - plow;
  let q, r, x;

  if (p < plow) {
    q = Math.sqrt(-2.0 * Math.log(p));
    x =
      (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
      ((((d1 * q + d2) * q + d3) * q + d4) * q + 1.0);
    x = -x;
  } else if (p > phigh) {
    q = Math.sqrt(-2.0 * Math.log(1.0 - p));
    x =
      (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
      ((((d1 * q + d2) * q + d3) * q + d4) * q + 1.0);
  } else {
    q = p - 0.5;
    r = q * q;
    x =
      (((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q /
      (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1.0);
  }

  for (let i = 0; i < 2; i++) {
    const cdf = normCdf(x);
    const pdf = normPdf(x);
    if (!isFinite(cdf) || !isFinite(pdf) || pdf === 0) break;
    x = x - (cdf - p) / pdf;
  }
  return x;
};

const gaussianQ = (x) => 0.5 * erfcApprox(x / SQRT2);
const gaussianQinv = (p) => {
  if (!(p > 0 && p < 1) || !isFinite(p)) return NaN;
  // Qinv(p) = Φinv(1-p)
  return invNormCdf(1.0 - p);
};

// ============================================================================
// Transcendental Operations
// ============================================================================

export const transcendentalOperations = [
  {
    name: 'exp',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.exp(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'eˣ',
      shiftKey: 'LN',
      description: 'e raised to the power of X'
    }
  },
  {
    name: 'ln',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.log(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'LN',
      description: 'Natural logarithm of X'
    }
  },
  {
    name: '10^x',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.pow(10, x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: '10ˣ',
      shiftKey: 'LOG',
      description: '10 raised to the power of X'
    }
  },
  {
    name: 'log',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => Math.log10(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'LOG',
      description: 'Base-10 logarithm of X'
    }
  },
  {
    name: 'sin',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x =>
        Math.sin(AngleMode.toRadians(x, ctx.angleMode))
      ),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'SIN',
      gShiftKey: 'SIN⁻¹',
      description: 'Sine of X (angle mode aware)'
    }
  },
  {
    name: 'cos',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x =>
        Math.cos(AngleMode.toRadians(x, ctx.angleMode))
      ),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'COS',
      gShiftKey: 'COS⁻¹',
      description: 'Cosine of X (angle mode aware)'
    }
  },
  {
    name: 'tan',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x =>
        Math.tan(AngleMode.toRadians(x, ctx.angleMode))
      ),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'TAN',
      gShiftKey: 'TAN⁻¹',
      description: 'Tangent of X (angle mode aware)'
    }
  },
  {
    name: 'asin',
    handler: (ctx) => {
      if (Math.abs(ctx.stack.x) > 1) {
        return {
          stack: ctx.stack.setX(NaN),
          lastX: ctx.stack.x,
          error: 'Domain Error'
        };
      }
      return {
        stack: ctx.stack.monadic(x =>
          AngleMode.fromRadians(Math.asin(x), ctx.angleMode)
        ),
        lastX: ctx.stack.x
      };
    },
    metadata: {
      category: 'transcendental',
      label: 'SIN⁻¹',
      description: 'Arcsine of X (angle mode aware)'
    }
  },
  {
    name: 'acos',
    handler: (ctx) => {
      if (Math.abs(ctx.stack.x) > 1) {
        return {
          stack: ctx.stack.setX(NaN),
          lastX: ctx.stack.x,
          error: 'Domain Error'
        };
      }
      return {
        stack: ctx.stack.monadic(x =>
          AngleMode.fromRadians(Math.acos(x), ctx.angleMode)
        ),
        lastX: ctx.stack.x
      };
    },
    metadata: {
      category: 'transcendental',
      label: 'COS⁻¹',
      description: 'Arccosine of X (angle mode aware)'
    }
  },
  {
    name: 'atan',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x =>
        AngleMode.fromRadians(Math.atan(x), ctx.angleMode)
      ),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'TAN⁻¹',
      description: 'Arctangent of X (angle mode aware)'
    }
  },
  {
    name: 'Q',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => gaussianQ(x)),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'Q',
      description: 'Gaussian Q-function (tail probability)'
    }
  },
  {
    name: 'QINV',
    handler: (ctx) => ({
      stack: ctx.stack.monadic(x => {
        const p = x;
        if (!(p > 0 && p < 1) || !isFinite(p)) return NaN;
        return gaussianQinv(p);
      }),
      lastX: ctx.stack.x
    }),
    metadata: {
      category: 'transcendental',
      label: 'Q⁻¹',
      description: 'Inverse Gaussian Q-function'
    }
  }
];
