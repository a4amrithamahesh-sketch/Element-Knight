/**
 * Handles keyboard and pointer controls for Obsidian Catoptric.
 */
export class InputManager {
  constructor(canvas, renderer, handlers = {}) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.handlers = handlers;

    this.keysDown = new Set();
    this.pointer = {
      active: false,
      x: 0,
      y: 0,
      draggingUnit: null,
      dragMode: null,
      startX: 0,
      startY: 0,
      startValue: 0,
    };

    this.#onKeyDown = this.#handleKeyDown.bind(this);
    this.#onKeyUp = this.#handleKeyUp.bind(this);

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.#onKeyDown);
      window.addEventListener('keyup', this.#onKeyUp);
    }
  }

  #onKeyDown;
  #onKeyUp;

  #handleKeyDown(e) {
    const code = e.code;
    const relevant = [
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Space',
      'KeyR',
      'Escape',
    ];
    if (relevant.includes(code) && this.handlers.shouldCaptureKeys?.()) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'ArrowUp') {
        this.handlers.onSelectDelta?.(1);
      } else if (code === 'ArrowDown') {
        this.handlers.onSelectDelta?.(-1);
      } else if (code === 'Space') {
        this.handlers.onTogglePause?.();
      } else if (code === 'KeyR') {
        this.handlers.onRestart?.();
      } else if (code === 'Escape') {
        this.handlers.onEscape?.();
      }
    }

    this.keysDown.add(code);
  }

  #handleKeyUp(e) {
    this.keysDown.delete(e.code);
  }

  getAdjustmentAxis() {
    const left = this.keysDown.has('ArrowLeft');
    const right = this.keysDown.has('ArrowRight');
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  isFinePrecision() {
    return this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');
  }

  clearKeys() {
    this.keysDown.clear();
  }

  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.#onKeyDown);
      window.removeEventListener('keyup', this.#onKeyUp);
    }
  }
}
