export class Input {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      jump: false
    };

    this.jumpBuffered = false;
    this.touchStartY = null;

    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === 'arrowleft' || key === 'a') this.keys.left = true;
      if (key === 'arrowright' || key === 'd') this.keys.right = true;
      if (key === 'arrowup' || key === 'w' || key === ' ') {
        if (!this.keys.jump) {
          this.jumpBuffered = true;
        }
        this.keys.jump = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') this.keys.left = false;
      if (key === 'arrowright' || key === 'd') this.keys.right = false;
      if (key === 'arrowup' || key === 'w' || key === ' ') this.keys.jump = false;
    });
    
    // Touch controls: tap left/right to dodge, swipe up to jump
    window.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      this.touchStartY = touch.clientY;
      if (touch.clientX < window.innerWidth / 2) this.keys.left = true;
      else this.keys.right = true;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (this.touchStartY === null) return;
      const dy = this.touchStartY - e.touches[0].clientY;
      if (dy > 40) {
        this.jumpBuffered = true;
        this.touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.keys.left = false;
      this.keys.right = false;
      this.touchStartY = null;
    });
  }

  consumeJump() {
    if (this.jumpBuffered) {
      this.jumpBuffered = false;
      return true;
    }
    return false;
  }
}
