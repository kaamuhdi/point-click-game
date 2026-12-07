// Lentera Senja — inventory: the strip under the dialogue box.
// Items are earned by playing, never bought; clicking one selects it,
// and the selected item is what the next hotspot click tries to use.
import { ITEMS } from './config.js';

export class Inventory {
  constructor(stripEl, onSelect) {
    this.stripEl = stripEl;
    this.onSelect = onSelect;
    this.held = [];
    this.selectedId = null;
  }

  has(id) {
    return this.held.includes(id);
  }

  add(id) {
    if (!this.held.includes(id)) this.held.push(id);
    this.selectedId = id;
    this.render();
  }

  remove(id) {
    this.held = this.held.filter((heldId) => heldId !== id);
    if (this.selectedId === id) this.selectedId = null;
    this.render();
  }

  // Clicking a slot always selects that item (never toggles it off):
  // the newest item is auto-selected when earned, so a toggle would
  // silently deselect exactly the item the player just reached for.
  // Escape clears the selection.
  select(id) {
    if (!this.has(id)) return;
    this.selectedId = id;
    this.render();
    if (this.onSelect) this.onSelect(this.selectedId);
  }

  cycle() {
    if (this.held.length === 0) return;
    const at = this.held.indexOf(this.selectedId);
    this.selectedId = this.held[(at + 1) % this.held.length];
    this.render();
    if (this.onSelect) this.onSelect(this.selectedId);
  }

  clearSelection() {
    this.selectedId = null;
    this.render();
  }

  // A small painted glyph per item, drawn on its own canvas so the strip
  // needs no image files.
  paintGlyph(canvas, id) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (id === 'kopi') {
      ctx.fillStyle = '#f7ead2';
      ctx.fillRect(14, 22, 34, 26);
      ctx.strokeStyle = '#8a5f36';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 22, 34, 26);
      ctx.beginPath();
      ctx.arc(50, 35, 9, -1.2, 1.2);
      ctx.stroke();
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(14, 22, 34, 8);
      ctx.strokeStyle = '#c9c9c9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 16);
      ctx.quadraticCurveTo(20, 10, 24, 5);
      ctx.moveTo(34, 16);
      ctx.quadraticCurveTo(38, 10, 34, 5);
      ctx.stroke();
    } else if (id === 'kunci') {
      ctx.strokeStyle = '#d9b45b';
      ctx.fillStyle = '#d9b45b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(20, 30, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(30, 30);
      ctx.lineTo(52, 30);
      ctx.lineTo(52, 22);
      ctx.moveTo(52, 30);
      ctx.lineTo(52, 38);
      ctx.moveTo(46, 30);
      ctx.lineTo(46, 38);
      ctx.stroke();
    } else if (id === 'lentera') {
      ctx.fillStyle = '#3a2b63';
      ctx.fillRect(22, 10, 20, 8);
      ctx.fillStyle = '#ffca6a';
      ctx.beginPath();
      ctx.moveTo(18, 18);
      ctx.lineTo(46, 18);
      ctx.lineTo(42, 46);
      ctx.lineTo(22, 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9b45b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff3c9';
      ctx.beginPath();
      ctx.arc(32, 32, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2b63';
      ctx.fillRect(24, 46, 16, 5);
    }
  }

  render() {
    this.stripEl.innerHTML = '';
    const label = document.createElement('div');
    label.className = 'strip-label';
    label.textContent = 'TAS';
    this.stripEl.appendChild(label);
    for (const id of this.held) {
      const item = ITEMS[id];
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'slot' + (this.selectedId === id ? ' selected' : '');
      slot.title = item.hint;
      const glyph = document.createElement('canvas');
      glyph.width = 64;
      glyph.height = 56;
      glyph.className = 'glyph';
      this.paintGlyph(glyph, id);
      const name = document.createElement('span');
      name.className = 'slot-name';
      name.textContent = item.name;
      slot.appendChild(glyph);
      slot.appendChild(name);
      slot.addEventListener('click', () => this.select(id));
      this.stripEl.appendChild(slot);
    }
    if (this.held.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'strip-empty';
      empty.textContent = 'Tas masih kosong — klik benda di warung.';
      this.stripEl.appendChild(empty);
    }
  }
}
