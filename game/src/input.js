// Lentera Senja — input: mouse, touch and keyboard.
// One job: translate a pointer or a key into a world action, and keep the
// cursor honest — pointer over a hotspot, default everywhere else.
import { HOTSPOTS } from './config.js';

export class InputHandler {
  constructor(canvas, world, dialogue) {
    this.canvas = canvas;
    this.world = world;
    this.dialogue = dialogue;
    this.attach();
  }

  scenePoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (event.clientY - rect.top) * (this.canvas.height / rect.height),
    };
  }

  attach() {
    this.canvas.addEventListener('mousemove', (event) => {
      const p = this.scenePoint(event);
      const id = this.world.hotspotAt(p.x, p.y);
      if (id !== this.world.hoveredId) {
        this.world.hoveredId = id;
        if (id) this.world.sounds.hover();
      }
      this.canvas.style.cursor = id ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.world.hoveredId = null;
      this.canvas.style.cursor = 'default';
    });

    this.canvas.addEventListener('click', (event) => {
      const p = this.scenePoint(event);
      const id = this.world.hotspotAt(p.x, p.y);
      if (id) this.world.useHotspot(id);
    });

    this.canvas.addEventListener('touchstart', (event) => {
      event.preventDefault();
      const touch = event.changedTouches[0];
      const p = this.scenePoint(touch);
      const id = this.world.hotspotAt(p.x, p.y);
      if (id) this.world.useHotspot(id);
    }, { passive: false });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.world.inventory.clearSelection();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        this.world.inventory.cycle();
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        if (this.dialogue.hasMore()) {
          event.preventDefault();
          this.dialogue.advance();
        }
        return;
      }
      const keys = ['1', '2', '3', '4', '5'];
      const index = keys.indexOf(event.key);
      if (index !== -1) {
        const ids = Object.keys(HOTSPOTS);
        const id = ids[index];
        if (id) {
          this.world.hoveredId = id;
          this.world.useHotspot(id);
        }
      }
    });
  }
}
