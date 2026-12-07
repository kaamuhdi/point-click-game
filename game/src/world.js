// Lentera Senja — world: the puzzle state and what each hotspot does.
// One job: hold the flags, decide what a click means, and hand the
// dialogue and inventory the lines and items the story earns.
// The painter only reads this state; it never changes it.
import { HOTSPOTS } from './config.js';
import { SCRIPT } from './dialogue.js';

export class World {
  constructor(dialogue, inventory, sounds) {
    this.dialogue = dialogue;
    this.inventory = inventory;
    this.sounds = sounds;
    this.reset();
  }

  reset() {
    this.brewed = false;
    this.drawerOpen = false;
    this.windowWiped = false;
    this.chestOpen = false;
    this.lanternLit = false;
    this.solved = false;
    this.hoveredId = null;
    this.tick = 0;
    this.inventory.held = [];
    this.inventory.selectedId = null;
    this.inventory.render();
    this.dialogue.say(SCRIPT.intro);
  }

  // The chest and the lantern hook only answer when the right item is
  // selected; every other hotspot answers on its own.
  hotspotAt(x, y) {
    for (const key of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[key];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
    }
    return null;
  }

  useHotspot(id) {
    if (this.solved) return;
    this.sounds.unlock();
    switch (id) {
      case 'ceret': this.brewCoffee(); break;
      case 'laci': this.openDrawer(); break;
      case 'jendela': this.wipeWindow(); break;
      case 'peti': this.openChest(); break;
      case 'lentera': this.lightLantern(); break;
      default: break;
    }
  }

  brewCoffee() {
    if (this.brewed) {
      this.dialogue.say(SCRIPT.ceretAgain);
      this.sounds.click();
      return;
    }
    this.brewed = true;
    this.sounds.pour();
    this.inventory.add('kopi');
    this.dialogue.say(SCRIPT.ceretFirst);
  }

  openDrawer() {
    if (this.drawerOpen) {
      this.dialogue.say(SCRIPT.laciAgain);
      this.sounds.click();
      return;
    }
    this.drawerOpen = true;
    this.sounds.drawer();
    this.sounds.keyClink();
    this.inventory.add('kunci');
    this.dialogue.say(SCRIPT.laciFirst);
  }

  wipeWindow() {
    if (this.windowWiped) {
      this.dialogue.say(SCRIPT.jendelaAgain);
      this.sounds.click();
      return;
    }
    this.windowWiped = true;
    this.sounds.wipe();
    this.dialogue.say(SCRIPT.jendelaFirst);
  }

  openChest() {
    if (this.chestOpen) {
      this.dialogue.say(SCRIPT.petiAgain);
      this.sounds.click();
      return;
    }
    const selected = this.inventory.selectedId;
    if (selected && selected !== 'kunci') {
      this.dialogue.say(SCRIPT.petiWrongItem);
      this.sounds.denied();
      return;
    }
    if (selected !== 'kunci') {
      this.dialogue.say(this.inventory.has('kunci') ? SCRIPT.petiSelectFirst : SCRIPT.petiLocked);
      this.sounds.denied();
      return;
    }
    this.chestOpen = true;
    this.sounds.chestOpen();
    this.inventory.remove('kunci');
    this.inventory.add('lentera');
    this.dialogue.say(SCRIPT.petiOpen);
  }

  lightLantern() {
    if (this.lanternLit) return;
    const selected = this.inventory.selectedId;
    if (selected && selected !== 'lentera') {
      this.dialogue.say(SCRIPT.lanternNoItem);
      this.sounds.denied();
      return;
    }
    if (!this.inventory.has('lentera')) {
      this.dialogue.say(SCRIPT.lanternNoItem);
      this.sounds.denied();
      return;
    }
    if (selected !== 'lentera') {
      this.dialogue.say(SCRIPT.lanternSelectFirst);
      this.sounds.denied();
      return;
    }
    this.lanternLit = true;
    this.solved = true;
    this.sounds.lanternLit();
    this.sounds.solvedJingle();
    this.dialogue.say(SCRIPT.lanternLit);
  }

  // Night falls only once the lantern is lit.
  get isNight() {
    return this.lanternLit;
  }
}
