export class InputManager {
  constructor() {
    this.keys = {};
    this.p1 = { left: false, right: false, up: false, down: false, punch: false, kick: false };
    this.p2 = { left: false, right: false, up: false, down: false, punch: false, kick: false };
    this.enterPressed = false;

    window.addEventListener('keydown', (e) => this.handleKey(e, true));
    window.addEventListener('keyup', (e) => this.handleKey(e, false));
  }

  handleKey(e, isDown) {
    if (e.code === 'Enter' && isDown) {
      this.enterPressed = true;
    }

    if (e.code === 'KeyA') this.p1.left = isDown;
    if (e.code === 'KeyD') this.p1.right = isDown;
    if (e.code === 'KeyW') this.p1.up = isDown;
    if (e.code === 'KeyS') this.p1.down = isDown;
    if (e.code === 'KeyF') this.p1.punch = isDown;
    if (e.code === 'KeyG') this.p1.kick = isDown;

    if (e.code === 'ArrowLeft') this.p2.left = isDown;
    if (e.code === 'ArrowRight') this.p2.right = isDown;
    if (e.code === 'ArrowUp') this.p2.up = isDown;
    if (e.code === 'ArrowDown') this.p2.down = isDown;
    if (e.code === 'KeyL') this.p2.punch = isDown;
    if (e.code === 'KeyK') this.p2.kick = isDown;
  }

  consumeEnter() {
    const val = this.enterPressed;
    this.enterPressed = false;
    return val;
  }
}
