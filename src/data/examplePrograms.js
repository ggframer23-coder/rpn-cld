/**
 * Example Programs
 * Pre-built calculator programs demonstrating various programming techniques
 */

export const EXAMPLE_MACROS = [
  {
    name: 'Factorial',
    description: 'Calculates factorial of X (integer). Usage: n, R/S → n!',
    code: [
      { op: 'LBL', arg: 'A' },
      { op: 'ENTER' },
      { op: '1/x' },
      { op: 'x=0' },
      { op: 'GTO', arg: '0' },
      { op: 'R↓' },
      { op: 'NUMBER', arg: '1' },
      { op: 'LBL', arg: '1' },
      { op: 'x↔y' },
      { op: '*' },
      { op: 'R↓' },
      { op: 'NUMBER', arg: '1' },
      { op: '-' },
      { op: 'x≠0' },
      { op: 'GTO', arg: '1' },
      { op: 'LBL', arg: '0' },
      { op: 'R/S' }
    ],
    initialState: {
      stack: { x: 5, y: 0, z: 0, t: 0 },
      registers: {}
    }
  },
  {
    name: 'Quadratic Solver',
    description: 'Solves ax²+bx+c=0. Enter c, b, a (stack), R/S for first root',
    code: [
      { op: 'LBL', arg: 'B' },
      { op: 'STO', arg: '0' },
      { op: 'x↔y' },
      { op: 'STO', arg: '1' },
      { op: 'x↔y' },
      { op: 'STO', arg: '2' },
      { op: 'RCL', arg: '1' },
      { op: 'x²' },
      { op: 'NUMBER', arg: '4' },
      { op: 'RCL', arg: '0' },
      { op: '*' },
      { op: 'RCL', arg: '2' },
      { op: '*' },
      { op: '-' },
      { op: 'sqrt' },
      { op: 'RCL', arg: '1' },
      { op: 'chs' },
      { op: 'x↔y' },
      { op: '+' },
      { op: 'NUMBER', arg: '2' },
      { op: 'RCL', arg: '0' },
      { op: '*' },
      { op: '/' },
      { op: 'R/S' }
    ],
    initialState: {
      stack: { x: 1, y: -5, z: 6, t: 0 },
      registers: {}
    }
  },
  {
    name: 'Pi Approximation',
    description: 'Leibniz formula: π/4 ≈ 1-1/3+1/5-1/7... Enter iterations, R/S',
    code: [
      { op: 'LBL', arg: 'C' },
      { op: 'STO', arg: '0' },
      { op: 'NUMBER', arg: '0' },
      { op: 'STO', arg: '1' },
      { op: 'NUMBER', arg: '1' },
      { op: 'STO', arg: '2' },
      { op: 'LBL', arg: '1' },
      { op: 'NUMBER', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: '/' },
      { op: 'RCL', arg: '1' },
      { op: '+' },
      { op: 'STO', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: 'NUMBER', arg: '2' },
      { op: '+' },
      { op: 'STO', arg: '2' },
      { op: 'NUMBER', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: '/' },
      { op: 'RCL', arg: '1' },
      { op: 'x↔y' },
      { op: '-' },
      { op: 'STO', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: 'NUMBER', arg: '2' },
      { op: '+' },
      { op: 'STO', arg: '2' },
      { op: 'RCL', arg: '0' },
      { op: 'NUMBER', arg: '1' },
      { op: '-' },
      { op: 'STO', arg: '0' },
      { op: 'x≠0' },
      { op: 'GTO', arg: '1' },
      { op: 'RCL', arg: '1' },
      { op: 'NUMBER', arg: '4' },
      { op: '*' },
      { op: 'R/S' }
    ],
    initialState: {
      stack: { x: 100, y: 0, z: 0, t: 0 },
      registers: {}
    }
  },
  {
    name: 'Fibonacci',
    description: 'Calculates nth Fibonacci number. Enter n, R/S → Fib(n)',
    code: [
      { op: 'LBL', arg: 'D' },
      { op: 'STO', arg: '0' },
      { op: 'NUMBER', arg: '0' },
      { op: 'STO', arg: '1' },
      { op: 'NUMBER', arg: '1' },
      { op: 'STO', arg: '2' },
      { op: 'LBL', arg: '1' },
      { op: 'RCL', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: '+' },
      { op: 'STO', arg: '3' },
      { op: 'RCL', arg: '2' },
      { op: 'STO', arg: '1' },
      { op: 'RCL', arg: '3' },
      { op: 'STO', arg: '2' },
      { op: 'RCL', arg: '0' },
      { op: 'NUMBER', arg: '1' },
      { op: '-' },
      { op: 'STO', arg: '0' },
      { op: 'x≠0' },
      { op: 'GTO', arg: '1' },
      { op: 'RCL', arg: '2' },
      { op: 'R/S' }
    ],
    initialState: {
      stack: { x: 10, y: 0, z: 0, t: 0 },
      registers: {}
    }
  }
];
