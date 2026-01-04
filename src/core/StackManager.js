/**
 * StackManager - RPN Stack Operations
 * Immutable stack management with 7-element stack
 * Extracted from rpn-calc.html lines 554-629
 */

export class StackManager {
  constructor(initialStack = [0, 0, 0, 0, 0, 0, 0]) {
    this.stack = [...initialStack];
  }

  get x() { return this.stack[0]; }
  get y() { return this.stack[1]; }
  get z() { return this.stack[2]; }
  get t() { return this.stack[3]; }

  clone() {
    return new StackManager([...this.stack]);
  }

  toArray() {
    return [...this.stack];
  }

  push(value) {
    const newStack = new StackManager();
    newStack.stack = [value, ...this.stack.slice(0, 6)];
    return newStack;
  }

  pop() {
    const newStack = new StackManager();
    newStack.stack = [...this.stack.slice(1), 0];
    return newStack;
  }

  setX(value) {
    const newStack = this.clone();
    newStack.stack[0] = value;
    return newStack;
  }

  dyadic(fn) {
    const result = fn(this.y, this.x);
    const newStack = new StackManager();
    newStack.stack = [result, ...this.stack.slice(2), 0];
    return newStack;
  }

  monadic(fn) {
    const result = fn(this.x);
    return this.setX(result);
  }

  enter() {
    const newStack = new StackManager();
    newStack.stack = [this.x, this.x, ...this.stack.slice(1, 6)];
    return newStack;
  }

  swap() {
    const newStack = this.clone();
    [newStack.stack[0], newStack.stack[1]] = [newStack.stack[1], newStack.stack[0]];
    return newStack;
  }

  rollDown() {
    const newStack = new StackManager();
    newStack.stack = [...this.stack.slice(1), this.stack[0]];
    return newStack;
  }

  rollUp() {
    const newStack = new StackManager();
    newStack.stack = [this.stack[6], ...this.stack.slice(0, 6)];
    return newStack;
  }

  clearX() {
    return this.setX(0);
  }
}
