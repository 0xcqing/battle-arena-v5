import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  clear() {
    this.ctx.fillStyle = '#1e1e2f';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#2d2d44';
    this.ctx.fillRect(0, CONFIG.groundY, this.canvas.width, this.canvas.height - CONFIG.groundY);

    this.ctx.strokeStyle = '#444466';
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(0, CONFIG.groundY);
    this.ctx.lineTo(this.canvas.width, CONFIG.groundY);
    this.ctx.stroke();
  }

  drawFighter(fighter) {
    this.ctx.save();
    if (fighter.hitFlashTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
      this.ctx.fillStyle = '#ffffff';
    } else {
      this.ctx.fillStyle = fighter.color;
    }

    this.ctx.fillRect(fighter.x, fighter.y, fighter.width, fighter.height);

    this.ctx.fillStyle = '#000000';
    const eyeX = fighter.isFacingRight ? fighter.x + fighter.width - 15 : fighter.x + 10;
    this.ctx.fillRect(eyeX, fighter.y + 20, 10, 10);

    if (fighter.isAttacking) {
      this.ctx.fillStyle = '#fbbf24';
      const range = fighter.attackType === 'punch' ? CONFIG.punch.range : CONFIG.kick.range;
      const ax = fighter.isFacingRight ? fighter.x + fighter.width : fighter.x - range;
      const ay = fighter.attackType === 'punch' ? fighter.y + 25 : fighter.y + 70;
      const ah = fighter.attackType === 'punch' ? 25 : 35;
      this.ctx.fillRect(ax, ay, range, ah);
    }

    if (fighter.isBlocking) {
      this.ctx.strokeStyle = '#38bdf8';
      this.ctx.lineWidth = 4;
      this.ctx.strokeRect(fighter.x - 5, fighter.y - 5, fighter.width + 10, fighter.height + 10);
    }

    this.ctx.restore();
  }

  updateHUD(p1, p2, timer, round, gameState, winner) {
    const p1Percent = (p1.health / p1.maxHealth) * 100;
    const p2Percent = (p2.health / p2.maxHealth) * 100;

    document.getElementById('p1-health').style.width = `${p1Percent}%`;
    document.getElementById('p2-health').style.width = `${p2Percent}%`;
    document.getElementById('p1-rounds').innerText = `Rounds: ${p1.roundsWon}`;
    document.getElementById('p2-rounds').innerText = `Rounds: ${p2.roundsWon}`;
    document.getElementById('timer').innerText = Math.ceil(timer);

    if (gameState === 'ko' || gameState === 'gameover') {
      const overlay = document.getElementById('ko-overlay') || (() => {
        const div = document.createElement('div');
        div.id = 'ko-overlay';
        div.style.position = 'absolute';
        div.style.top = '50%';
        div.style.left = '50%';
        div.style.transform = 'translate(-50%, -50%)';
        div.style.fontSize = '36px';
        div.style.fontWeight = 'bold';
        div.style.color = '#fbbf24';
        div.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        div.style.background = 'rgba(0,0,0,0.8)';
        div.style.padding = '20px 40px';
        div.style.borderRadius = '10px';
        div.style.textAlign = 'center';
        document.body.appendChild(div);
        return div;
      })();

      if (gameState === 'ko') {
        overlay.innerText = `Round ${round} Over!\nPress Enter for Next Round`;
        overlay.style.display = 'block';
      } else {
        overlay.innerText = `KO! Player ${winner} Wins!\nPress Enter to Restart`;
        overlay.style.display = 'block';
      }
    } else {
      const overlay = document.getElementById('ko-overlay');
      if (overlay) overlay.style.display = 'none';
    }
  }
}
