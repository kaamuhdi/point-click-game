// Lentera Senja — screenshot scenes behind ?shot=start|play|solved.
// Each scene sets the world to a fixed, reachable state and freezes the
// animation tick, so the same URL always renders the same frame:
// no clock, no random call, nothing a second load could change.
import { SCRIPT } from './dialogue.js';

export const SHOT_TICK = 42;

function applyPlayState(world) {
  world.brewed = true;
  world.drawerOpen = true;
  world.windowWiped = true;
  world.inventory.held = ['kopi', 'kunci'];
  world.inventory.selectedId = 'kunci';
  world.inventory.render();
  world.dialogue.say(SCRIPT.jendelaFirst);
}

function applySolvedState(world) {
  world.brewed = true;
  world.drawerOpen = true;
  world.windowWiped = true;
  world.chestOpen = true;
  world.lanternLit = true;
  world.solved = true;
  world.inventory.held = ['kopi', 'lentera'];
  world.inventory.selectedId = null;
  world.inventory.render();
  world.dialogue.say(SCRIPT.solved);
}

/**
 * Set `world` to the named scene (start, play or solved; any other name is
 * start) and freeze its tick. Returns the screen the page should show.
 */
export function stageShot(name, world) {
  world.reset();
  world.tick = SHOT_TICK;
  if (name === 'play') {
    applyPlayState(world);
    return 'play';
  }
  if (name === 'solved') {
    applySolvedState(world);
    return 'solved';
  }
  return 'play';
}
