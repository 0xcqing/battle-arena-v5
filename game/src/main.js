import { CONFIG } from './config.js';
import { InputManager } from './input.js';
import { Fighter } from './fighter.js';
import { Renderer } from './render.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('arena');
    this.input = new InputManager();
    this.renderer = new Renderer(this.canvas);

    this.p1 = new Fighter(200, CONFIG.groundY - 120, '#3b82f6', true);
    this.p2 = new Fighter(700, CONFIG.groundY - 120, '#ef4444', false);

    this.round = 1;
    this.timer = CONFIG.roundDuration;
    this.gameState = 'waiting';
    this.winner = null;

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  checkAABB(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  startRound() {
    this.p1.reset(200, CONFIG.groundY - 120, true);
    this.p2.reset(700, CONFIG.groundY - 120, false);
    this.timer = CONFIG.roundDuration;
    this.gameState = 'fighting';
  }

  update(dt) {
    if (this.input.consumeEnter()) {
      if (this.gameState === 'waiting') {
        this.startRound();
      } else if (this.gameState === 'ko') {
        if (this.p1.roundsWon >= 2 || this.p2.roundsWon >= 2 || this.round >= CONFIG.maxRounds) {
          this.p1.roundsWon = 0;
          this.p2.roundsWon = 0;
          this.round = 1;
        } else {
          this.round++;
        }
        this.startRound();
      } else if (this.gameState === 'gameover') {
        this.p1.roundsWon = 0;
        this.p2.roundsWon = 0;
        this.round = 1;
        this.startRound();
      }
    }

    if (this.gameState === 'fighting') {
      this.timer -= dt / 1000;
      if (this.timer <= 0) {
        this.timer = 0;
        if (this.p1.health > this.p2.health) {
          this.p1.roundsWon++;
          this.winner = 1;
        } else if (this.p2.health > this.p1.health) {
          this.p2.roundsWon++;
          this.winner = 2;
        } else {
          this.winner = 0;
        }
        this.gameState = 'ko';
      }

      this.p1.update(this.input.p1, this.p2);
      this.p2.update(this.input.p2, this.p1);

      const hb1 = this.p1.getHitbox();
      if (hb1 && this.checkAABB(hb1, this.p2)) {
        this.p2.takeDamage(hb1.damage);
        this.p1.isAttacking = false;
      }

      const hb2 = this.p2.getHitbox();
      if (hb2 && this.checkAABB(hb2, this.p1)) {
        this.p1.takeDamage(hb2.damage);
        this.p2.isAttacking = false;
      }

      if (this.p1.health <= 0 || this.p2.health <= 0) {
        if (this.p1.health <= 0 && this.p2.health <= 0) {
          this.winner = 0;
        } else if (this.p1.health <= 0) {
          this.p2.roundsWon++;
          this.winner = 2;
        } else {
          this.p1.roundsWon++;
          this.winner = 1;
        }

        if (this.p1.roundsWon >= 2 || this.p2.roundsWon >= 2 || this.round >= CONFIG.maxRounds) {
          this.gameState = 'gameover';
        } else {
          this.gameState = 'ko';
        }
      }
    }
  }

  render() {
    this.renderer.clear();
    this.renderer.drawFighter(this.p1);
    this.renderer.drawFighter(this.p2);
    this.renderer.updateHUD(this.p1, this.p2, this.timer, this.round, this.gameState, this.winner);
  }

  loop(time) {
    const dt = time - this.lastTime;
    this.lastTime = time;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('load', () => {
  new Game();
});
