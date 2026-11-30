import { CONFIG } from './config.js';

export class Fighter {
  constructor(x, y, color, isFacingRight) {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.height = 120;
    this.vx = 0;
    this.vy = 0;
    this.color = color;
    this.isFacingRight = isFacingRight;
    this.health = 100;
    this.maxHealth = 100;
    this.roundsWon = 0;
    this.isGrounded = false;
    this.isBlocking = false;
    this.isAttacking = false;
    this.attackType = null;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.hitFlashTimer = 0;
  }

  reset(x, y, isFacingRight) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.health = 100;
    this.isBlocking = false;
    this.isAttacking = false;
    this.attackType = null;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.hitFlashTimer = 0;
    this.isFacingRight = isFacingRight;
  }

  update(input, opponent) {
    if (this.attackCooldown > 0) this.attackCooldown -= 16;
    if (this.attackTimer > 0) {
      this.attackTimer -= 16;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
        this.attackType = null;
      }
    }
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= 16;

    this.isBlocking = input.down;

    if (!this.isBlocking) {
      if (input.left) {
        this.vx = -CONFIG.moveSpeed;
        this.isFacingRight = false;
      } else if (input.right) {
        this.vx = CONFIG.moveSpeed;
        this.isFacingRight = true;
      } else {
        this.vx = 0;
      }

      if (input.up && this.isGrounded) {
        this.vy = CONFIG.jumpForce;
        this.isGrounded = false;
      }
    } else {
      this.vx = 0;
    }

    if (!this.isAttacking && this.attackCooldown <= 0) {
      if (input.punch) {
        this.isAttacking = true;
        this.attackType = 'punch';
        this.attackTimer = CONFIG.punch.duration;
        this.attackCooldown = CONFIG.punch.cooldown;
      } else if (input.kick) {
        this.isAttacking = true;
        this.attackType = 'kick';
        this.attackTimer = CONFIG.kick.duration;
        this.attackCooldown = CONFIG.kick.cooldown;
      }
    }

    this.vy += CONFIG.gravity;
    this.x += this.vx;
    this.y += this.vy;

    if (this.y + this.height >= CONFIG.groundY) {
      this.y = CONFIG.groundY - this.height;
      this.vy = 0;
      this.isGrounded = true;
    }

    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CONFIG.canvasWidth) this.x = CONFIG.canvasWidth - this.width;

    if (this.x < opponent.x) {
      this.isFacingRight = true;
    } else {
      this.isFacingRight = false;
    }
  }

  getHitbox() {
    if (!this.isAttacking) return null;
    const range = this.attackType === 'punch' ? CONFIG.punch.range : CONFIG.kick.range;
    const hx = this.isFacingRight ? this.x + this.width : this.x - range;
    return {
      x: hx,
      y: this.y + 20,
      width: range,
      height: 40,
      damage: this.attackType === 'punch' ? CONFIG.punch.damage : CONFIG.kick.damage
    };
  }

  takeDamage(amount) {
    const finalDmg = this.isBlocking ? amount / 2 : amount;
    this.health = Math.max(0, this.health - finalDmg);
    this.hitFlashTimer = 150;
  }
}
