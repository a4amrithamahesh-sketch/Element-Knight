import { STAGE_WIDTH, STAGE_HEIGHT } from './gameState.js';

export class InputHandler {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.justPressed = new Set();
    this.pointer = { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2, active: false };
    this._boundKeyDown = (e) => this.onKeyDown(e);
    this._boundKeyUp = (e) => this.onKeyUp(e);
    this._boundMouseMove = (e) => this.onMouseMove(e);
    this._boundMouseDown = (e) => this.onMouseDown(e);
  }

  attach() {
    window.addEventListener('keydown', this._boundKeyDown);
    window.addEventListener('keyup', this._boundKeyUp);
    if (this.canvas) {
      this.canvas.addEventListener('mousemove', this._boundMouseMove);
      this.canvas.addEventListener('mousedown', this._boundMouseDown);
    }
  }

  detach() {
    window.removeEventListener('keydown', this._boundKeyDown);
    window.removeEventListener('keyup', this._boundKeyUp);
    if (this.canvas) {
      this.canvas.removeEventListener('mousemove', this._boundMouseMove);
      this.canvas.removeEventListener('mousedown', this._boundMouseDown);
    }
  }

  onKeyDown(event) {
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
    }

    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);

    if (code === 'Digit1' || code === 'Numpad1') this.callbacks.onSelectWeapon?.('fire');
    if (code === 'Digit2' || code === 'Numpad2') this.callbacks.onSelectWeapon?.('water');
    if (code === 'Digit3' || code === 'Numpad3') this.callbacks.onSelectWeapon?.('earth');
    if (code === 'Digit4' || code === 'Numpad4') this.callbacks.onSelectWeapon?.('lightning');
    if (code === 'KeyP' || code === 'Escape') this.callbacks.onTogglePause?.();
    if (code === 'KeyR') this.callbacks.onRestart?.();
    if (code === 'Space') this.callbacks.onAttack?.();
    if (code === 'ShiftLeft' || code === 'ShiftRight') this.callbacks.onDash?.();
  }

  onKeyUp(event) {
    this.keys.delete(event.code);
  }

  onMouseMove(event) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH;
    this.pointer.y = ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT;
    this.pointer.active = true;
  }

  onMouseDown(event) {
    if (event.button !== 0) return;
    this.onMouseMove(event);
    this.callbacks.onAttack?.(true);
  }

  getMoveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y += 1;

    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  clearFrame() {
    this.justPressed.clear();
  }
}
