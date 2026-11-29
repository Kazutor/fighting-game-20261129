// Keyboard + mouse input for Ember & Tide.
// Player 1 (left): A/D move, W jump, S block, F jab, G heavy, H special.
// Player 2 (right): arrows move/jump/block, , jab, . heavy, / special
// (Numpad 1/2/3 work too). Mouse clicks drive every menu button.
// Keys are edge-triggered per frame: held() stays true, pressed() fires once.
const P1_KEYS = {
  left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], block: ['KeyS'],
  jab: ['KeyF'], heavy: ['KeyG'], special: ['KeyH'],
};
const P2_KEYS = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], block: ['ArrowDown'],
  jab: ['Comma', 'Numpad1'], heavy: ['Period', 'Numpad2'], special: ['Slash', 'Numpad3'],
};

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.anyKey = false;
    this.canvas = canvas;
    this.scale = 1;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
      this.anyKey = true;
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => { this.held.clear(); });
    canvas.addEventListener('mousemove', (e) => this.updateMouse(e));
    canvas.addEventListener('mousedown', (e) => { this.updateMouse(e); this.mouse.down = true; });
    window.addEventListener('mouseup', (e) => { this.updateMouse(e); this.mouse.down = false; this.mouse.clicked = true; });
  }

  updateMouse(e) {
    const r = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - r.left) * (this.canvas.width / r.width);
    this.mouse.y = (e.clientY - r.top) * (this.canvas.height / r.height);
  }

  // Logical (1280x720) mouse position; the canvas is scaled to fit the window.
  click() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    return { x: this.mouse.x, y: this.mouse.y };
  }

  heldAction(player, action) {
    const map = player === 0 ? P1_KEYS : P2_KEYS;
    return map[action].some((c) => this.held.has(c));
  }

  pressedAction(player, action) {
    const map = player === 0 ? P1_KEYS : P2_KEYS;
    return map[action].some((c) => this.pressed.has(c));
  }

  // Any of these keys was pressed this frame (menu shortcuts).
  pressedAny(codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}

// Read one player's intent for this frame: -1/0/1 move, jump/block/attack edges.
export function readPlayerIntent(input, player) {
  let move = 0;
  if (input.heldAction(player, 'left')) move -= 1;
  if (input.heldAction(player, 'right')) move += 1;
  return {
    move,
    jump: input.pressedAction(player, 'jump'),
    block: input.heldAction(player, 'block'),
    jab: input.pressedAction(player, 'jab'),
    heavy: input.pressedAction(player, 'heavy'),
    special: input.pressedAction(player, 'special'),
  };
}
