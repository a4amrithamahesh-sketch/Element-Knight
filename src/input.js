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
    this.#onPointerDown = this.#handlePointerDown.bind(this);
    this.#onPointerMove = this.#handlePointerMove.bind(this);
    this.#onPointerUp = this.#handlePointerUp.bind(this);

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.#onKeyDown);
      window.addEventListener('keyup', this.#onKeyUp);
      window.addEventListener('pointerup', this.#onPointerUp);
    }

    if (this.canvas) {
      this.canvas.addEventListener('pointerdown', this.#onPointerDown);
      this.canvas.addEventListener('pointermove', this.#onPointerMove);
    }
  }

  #onKeyDown;
  #onKeyUp;
  #onPointerDown;
  #onPointerMove;
  #onPointerUp;

  #toCanvasPos(e) {
    if (this.renderer) {
      return this.renderer.clientToLogical(e.clientX, e.clientY);
    }
    return { x: e.offsetX ?? 0, y: e.offsetY ?? 0 };
  }

  #handlePointerDown(e) {
    if (e.button !== 0) return;
    if (!this.handlers.shouldCapturePointer?.()) return;

    const pos = this.#toCanvasPos(e);
    this.pointer.active = true;
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.startX = pos.x;
    this.pointer.startY = pos.y;

    const unit = this.handlers.onPointerSelect?.(pos);
    this.pointer.draggingUnit = unit || null;
  }

  #handlePointerMove(e) {
    if (!this.handlers.shouldCapturePointer?.()) return;
    const pos = this.#toCanvasPos(e);
    const dx = pos.x - this.pointer.x;
    const dy = pos.y - this.pointer.y;
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;

    if (this.pointer.active && this.pointer.draggingUnit) {
      this.handlers.onPointerDrag?.(this.pointer.draggingUnit, pos, { dx, dy });
    } else {
      this.handlers.onPointerHover?.(pos);
    }
  }

  #handlePointerUp() {
    this.pointer.active = false;
    this.pointer.draggingUnit = null;
  }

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
      window.removeEventListener('pointerup', this.#onPointerUp);
    }
    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this.#onPointerDown);
      this.canvas.removeEventListener('pointermove', this.#onPointerMove);
    }
  }
}
