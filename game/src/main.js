// Lentera Senja — main: boots the game, runs the frame loop, owns the
// title and solved overlays. Shot mode (?shot=start|play|solved) skips the
// title, stages a fixed world state and freezes the animation tick so a
// screenshot URL always renders the same frame.
import { SoundBank } from './audio.js';
import { DialogueBox } from './dialogue.js';
import { InputHandler } from './input.js';
import { Inventory } from './inventory.js';
import { ScenePainter } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const dialogueTextEl = document.getElementById('dialogue-text');
const stripEl = document.getElementById('inventory');
const titleOverlay = document.getElementById('title-overlay');
const solvedOverlay = document.getElementById('solved-overlay');
const startButton = document.getElementById('start-button');
const againButton = document.getElementById('again-button');
const restartButton = document.getElementById('restart-button');
const statusEl = document.getElementById('status');

const sounds = new SoundBank();
const dialogue = new DialogueBox(speakerEl, dialogueTextEl, dialogueBox);
const inventory = new Inventory(stripEl, () => {});
const world = new World(dialogue, inventory, sounds);
const painter = new ScenePainter(canvas);
new InputHandler(canvas, world, dialogue);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;

let solvedShown = false;

function showSolvedOverlay() {
  if (solvedShown) return;
  solvedShown = true;
  solvedOverlay.classList.remove('hidden');
  statusEl.textContent = 'Selesai. Lentera Senja menyala.';
}

function startGame() {
  sounds.unlock();
  sounds.click();
  titleOverlay.classList.add('hidden');
  statusEl.textContent = 'Warung kopi Nara. Klik benda-benda di warung untuk memecahkan misterinya.';
}

function restartGame() {
  sounds.unlock();
  solvedShown = false;
  solvedOverlay.classList.add('hidden');
  world.reset();
  titleOverlay.classList.add('hidden');
  statusEl.textContent = 'Permainan dimulai lagi dari awal.';
}

startButton.addEventListener('click', startGame);
againButton.addEventListener('click', restartGame);
restartButton.addEventListener('click', restartGame);
dialogueBox.addEventListener('click', () => {
  if (dialogue.hasMore()) dialogue.advance();
});

if (shotMode) {
  stageShot(shotName, world);
  titleOverlay.classList.add('hidden');
  if (world.solved) showSolvedOverlay();
  // Frozen frame: the painter reads world.tick, which stageShot fixed.
  painter.paint(world);
  window.__shotReady = true;
} else {
  const loop = () => {
    world.tick += 1;
    painter.paint(world);
    if (world.solved) showSolvedOverlay();
    requestAnimationFrame(loop);
  };
  painter.paint(world);
  requestAnimationFrame(loop);
}

// Expose the world for headless playtests: window.__world lets a test
// drive clicks and read flags without reaching into module scope.
window.__world = world;
window.__dialogue = dialogue;
