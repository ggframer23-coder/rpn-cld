/**
 * ProgramManager - Program Storage & Label Management
 * Stores and manages calculator programs
 * Extracted from rpn-calc.html lines 665-711
 */

export class ProgramManager {
  constructor(initialProgram = []) {
    this.program = [...initialProgram];
    this.labels = this.buildLabels();
  }

  clone() {
    return new ProgramManager([...this.program]);
  }

  buildLabels() {
    const labels = {};
    this.program.forEach((instr, index) => {
      if (instr.op === 'LBL') {
        labels[instr.arg] = index;
      }
    });
    return labels;
  }

  addInstruction(op, arg = null) {
    const newProg = this.clone();
    newProg.program.push({ op, arg });
    newProg.labels = newProg.buildLabels();
    return newProg;
  }

  clear() {
    return new ProgramManager();
  }

  getInstruction(pc) {
    return this.program[pc] || null;
  }

  length() {
    return this.program.length;
  }

  getLabelAddress(label) {
    return this.labels[label] ?? null;
  }

  toArray() {
    return [...this.program];
  }
}
