// Lentera Senja — render: paints the whole warung scene on one canvas.
// One job: turn world state into pixels. It never changes state, and every
// moving thing (steam, fireflies, Nara's idle sway) is a pure function of
// world.tick, so a frozen tick is a frozen, reproducible frame.
import { HOTSPOTS, PALETTE, SCENE_HEIGHT, SCENE_WIDTH, WORLD_SEED } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed scatter: stars, fireflies and steam puffs never move between loads.
const rng = mulberry32(WORLD_SEED);
const STARS = Array.from({ length: 60 }, () => ({ x: rng() * SCENE_WIDTH, y: rng() * 240, r: 0.6 + rng() * 1.6 }));
const FIREFLIES = Array.from({ length: 14 }, () => ({ x: rng() * SCENE_WIDTH, y: 300 + rng() * 200, p: rng() * 6.28, s: 0.4 + rng() * 0.8 }));
const STEAM = Array.from({ length: 7 }, (_, i) => ({ dx: (rng() - 0.5) * 26, rise: 14 + rng() * 26, size: 5 + rng() * 7, phase: i * 0.9 }));

export class ScenePainter {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  paint(world) {
    const ctx = this.ctx;
    const night = world.isNight;
    const t = world.tick;
    this.paintSky(ctx, night);
    this.paintField(ctx, night);
    this.paintRoof(ctx, night, t);
    this.paintCounter(ctx, night);
    this.paintWindow(ctx, world, night);
    this.paintStoveAndKettle(ctx, world, night, t);
    this.paintDrawer(ctx, world);
    this.paintChest(ctx, world);
    this.paintNara(ctx, world, t);
    this.paintLanternHook(ctx, world, night, t);
    this.paintStringLights(ctx, night, t);
    if (night) this.paintNightVeil(ctx, world, t);
    this.paintHotspotMarkers(ctx, world);
    this.paintVignette(ctx);
  }

  paintSky(ctx, night) {
    const g = ctx.createLinearGradient(0, 0, 0, 380);
    if (night) {
      g.addColorStop(0, PALETTE.skyTopNight);
      g.addColorStop(0.6, PALETTE.skyMidNight);
      g.addColorStop(1, PALETTE.skyLowNight);
    } else {
      g.addColorStop(0, PALETTE.skyTopDusk);
      g.addColorStop(0.55, PALETTE.skyMidDusk);
      g.addColorStop(1, PALETTE.skyLowDusk);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SCENE_WIDTH, 400);
    if (night) {
      for (const s of STARS) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(s.x + s.y);
        ctx.fillStyle = '#fff8dd';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f4ead0';
      ctx.beginPath();
      ctx.arc(1120, 110, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2d3a8';
      ctx.beginPath();
      ctx.arc(1108, 102, 7, 0, Math.PI * 2);
      ctx.arc(1132, 120, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.sunCore;
      ctx.beginPath();
      ctx.arc(1010, 250, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(1010, 250, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(247, 234, 210, 0.16)';
      ctx.beginPath();
      ctx.ellipse(300, 120, 180, 26, 0, 0, Math.PI * 2);
      ctx.ellipse(700, 80, 220, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  paintField(ctx, night) {
    ctx.fillStyle = night ? '#16281a' : PALETTE.fieldGreen;
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.quadraticCurveTo(320, 300, 640, 335);
    ctx.quadraticCurveTo(960, 365, SCENE_WIDTH, 330);
    ctx.lineTo(SCENE_WIDTH, 400);
    ctx.lineTo(0, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = night ? '#0f1d12' : PALETTE.fieldDark;
    ctx.fillRect(0, 380, SCENE_WIDTH, 20);
    ctx.strokeStyle = night ? 'rgba(120, 180, 110, 0.25)' : 'rgba(20, 60, 20, 0.5)';
    ctx.lineWidth = 2;
    for (let x = 20; x < SCENE_WIDTH; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 400);
      ctx.lineTo(x - 8, 372);
      ctx.moveTo(x + 12, 400);
      ctx.lineTo(x + 4, 370);
      ctx.stroke();
    }
  }

  paintRoof(ctx, night, t) {
    ctx.fillStyle = night ? '#3a2418' : PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(20, 78);
    ctx.lineTo(70, 8);
    ctx.lineTo(1210, 8);
    ctx.lineTo(1260, 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = night ? '#54301c' : PALETTE.woodMid;
    for (let x = 70; x < 1210; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x + 21, 72);
      ctx.lineTo(x + 42, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(60, 66, 26, 320);
    ctx.fillRect(1194, 66, 26, 320);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(60, 66, 26, 8);
    ctx.fillRect(1194, 66, 26, 8);
  }

  paintCounter(ctx, night) {
    ctx.fillStyle = night ? '#4a2f1c' : PALETTE.counterTop;
    ctx.fillRect(70, 380, 1140, 26);
    ctx.fillStyle = night ? '#33200f' : PALETTE.woodMid;
    ctx.fillRect(70, 406, 1140, 154);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 200; x < 1210; x += 130) {
      ctx.beginPath();
      ctx.moveTo(x, 406);
      ctx.lineTo(x, 560);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,160,0.18)';
    ctx.beginPath();
    ctx.moveTo(70, 384);
    ctx.lineTo(1210, 384);
    ctx.stroke();
  }

  paintWindow(ctx, world, night) {
    const w = HOTSPOTS.jendela;
    ctx.fillStyle = night ? '#241a2e' : '#7a4a2a';
    ctx.fillRect(w.x - 12, w.y - 12, w.w + 24, w.h + 24);
    const glass = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
    if (world.windowWiped) {
      glass.addColorStop(0, night ? '#2c3a6e' : '#f2a65e');
      glass.addColorStop(1, night ? '#120f2e' : '#c65d3b');
    } else {
      glass.addColorStop(0, '#cfd8d2');
      glass.addColorStop(1, '#9fb0a4');
    }
    ctx.fillStyle = glass;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    if (world.windowWiped) {
      if (night) {
        ctx.fillStyle = '#fff8dd';
        for (let i = 0; i < 8; i += 1) {
          ctx.beginPath();
          ctx.arc(w.x + 20 + i * 21, w.y + 24 + (i % 3) * 26, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath();
        ctx.arc(w.x + 140, w.y + 46, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      // The clue itself is drawn later, as a note card on top of the frame
      // bars, so no bar ever cuts through its words.
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(w.x + 14 + i * 44, w.y + 20);
        ctx.quadraticCurveTo(w.x + 30 + i * 44, w.y + 70, w.x + 16 + i * 44, w.y + 120);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w.x + w.w / 2, w.y);
    ctx.lineTo(w.x + w.w / 2, w.y + w.h);
    ctx.moveTo(w.x, w.y + w.h / 2);
    ctx.lineTo(w.x + w.w, w.y + w.h / 2);
    ctx.stroke();
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    ctx.strokeRect(w.x, w.y, w.w, w.h);
    if (world.windowWiped) {
      const nx = w.x + 8;
      const ny = w.y + w.h - 56;
      ctx.fillStyle = 'rgba(247, 234, 210, 0.94)';
      ctx.beginPath();
      ctx.roundRect(nx, ny, w.w - 16, 46, 6);
      ctx.fill();
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#5a3a22';
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('“Lentera hanya menyala', w.x + w.w / 2, ny + 18);
      ctx.fillText('untuk yang sabar membuka peti.”', w.x + w.w / 2, ny + 36);
    }
  }

  paintStoveAndKettle(ctx, world, night, t) {
    const h = HOTSPOTS.ceret;
    ctx.fillStyle = '#2e2e2e';
    ctx.fillRect(h.x + 8, h.y + 96, 134, 14);
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(h.x + 20, h.y + 110, 110, 18);
    if (!night) {
      ctx.fillStyle = '#ff9a3c';
      const flick = 6 + 3 * Math.sin(t * 0.25);
      ctx.beginPath();
      ctx.moveTo(h.x + 30, h.y + 98);
      ctx.quadraticCurveTo(h.x + 40, h.y + 98 - flick, h.x + 52, h.y + 98);
      ctx.moveTo(h.x + 80, h.y + 98);
      ctx.quadraticCurveTo(h.x + 92, h.y + 98 - flick * 0.8, h.x + 104, h.y + 98);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.copper;
    ctx.beginPath();
    ctx.ellipse(h.x + 75, h.y + 62, 52, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.copperBright;
    ctx.beginPath();
    ctx.ellipse(h.x + 58, h.y + 46, 26, 18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a26';
    ctx.fillRect(h.x + 58, h.y + 12, 34, 12);
    ctx.beginPath();
    ctx.arc(h.x + 75, h.y + 12, 8, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.copper;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(h.x + 26, h.y + 52);
    ctx.quadraticCurveTo(h.x - 2, h.y + 40, h.x + 8, h.y + 18);
    ctx.stroke();
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(h.x + 122, h.y + 60, 16, -1.1, 1.1);
    ctx.stroke();
    if (world.brewed) {
      ctx.fillStyle = '#5a3a22';
      ctx.beginPath();
      ctx.ellipse(h.x + 75, h.y + 30, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Steam: puffs rise and fade on a fixed cycle of world.tick.
    for (const puff of STEAM) {
      const cycle = (t * 0.9 + puff.phase * 20) % 60;
      const y = h.y + 8 - cycle * 0.9;
      const alpha = Math.max(0, 0.5 - cycle / 130);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(h.x + 75 + puff.dx + Math.sin(cycle * 0.12) * 6, y, puff.size * (0.7 + cycle / 90), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  paintDrawer(ctx, world) {
    const h = HOTSPOTS.laci;
    ctx.fillStyle = world.drawerOpen ? '#3a2418' : PALETTE.woodLight;
    ctx.fillRect(h.x, h.y + 22, h.w, 62);
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    ctx.strokeRect(h.x, h.y + 22, h.w, 62);
    if (world.drawerOpen) {
      ctx.fillStyle = '#241608';
      ctx.fillRect(h.x + 6, h.y + 26, h.w - 12, 54);
      ctx.fillStyle = '#d9b45b';
      ctx.beginPath();
      ctx.arc(h.x + 40, h.y + 52, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(h.x + 44, h.y + 50, 26, 4);
    } else {
      ctx.fillStyle = '#3a2418';
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + 53, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(h.x + 6, h.y + 26, h.w - 12, 6);
    }
    ctx.fillStyle = '#5a3a22';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.drawerOpen ? 'LACI TERBUKA' : 'LACI TUA', h.x + h.w / 2, h.y + 16);
  }

  paintChest(ctx, world) {
    const h = HOTSPOTS.peti;
    ctx.fillStyle = world.chestOpen ? '#241608' : PALETTE.woodMid;
    ctx.beginPath();
    ctx.moveTo(h.x, h.y + 34);
    ctx.lineTo(h.x, h.y + h.h);
    ctx.lineTo(h.x + h.w, h.y + h.h);
    ctx.lineTo(h.x + h.w, h.y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (world.chestOpen) {
      ctx.fillStyle = '#f7ead2';
      ctx.beginPath();
      ctx.ellipse(h.x + h.w / 2, h.y + 30, h.w / 2 - 8, 10, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffca6a';
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + 22, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.woodLight;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y + 34);
      ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 6, h.x + h.w, h.y + 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a2418';
      ctx.stroke();
      ctx.fillStyle = '#d9b45b';
      ctx.fillRect(h.x + h.w / 2 - 12, h.y + 22, 24, 20);
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + 32, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#3a2418';
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(h.x + 30, h.y + 30);
    ctx.lineTo(h.x + 30, h.y + h.h);
    ctx.moveTo(h.x + h.w - 30, h.y + 30);
    ctx.lineTo(h.x + h.w - 30, h.y + h.h);
    ctx.stroke();
  }

  paintNara(ctx, world, t) {
    const bob = Math.sin(t * 0.06) * 2;
    const cx = 735;
    const baseY = 386 + bob;
    ctx.save();
    ctx.translate(cx, baseY);
    // Back hair
    ctx.fillStyle = PALETTE.hairDark;
    ctx.beginPath();
    ctx.ellipse(0, -118, 34, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -152, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b45b';
    ctx.beginPath();
    ctx.arc(0, -152, 4, 0, Math.PI * 2);
    ctx.fill();
    // Body: blouse + blue apron
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.moveTo(-42, 6);
    ctx.quadraticCurveTo(-46, -70, -24, -82);
    ctx.lineTo(24, -82);
    ctx.quadraticCurveTo(46, -70, 42, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.apronBlue;
    ctx.beginPath();
    ctx.moveTo(-30, 6);
    ctx.lineTo(-22, -78);
    ctx.lineTo(22, -78);
    ctx.lineTo(30, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.apronDark;
    ctx.fillRect(-14, -58, 28, 4);
    ctx.fillRect(-18, -34, 36, 22);
    ctx.strokeStyle = PALETTE.apronDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(-18, -34, 36, 22);
    // Arms resting on the counter
    ctx.strokeStyle = '#f7ead2';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, -66);
    ctx.quadraticCurveTo(-52, -30, -40, 2);
    ctx.moveTo(34, -66);
    ctx.quadraticCurveTo(52, -30, 40, 2);
    ctx.stroke();
    // Neck + face
    ctx.fillStyle = PALETTE.skinWarm;
    ctx.fillRect(-8, -96, 16, 16);
    ctx.beginPath();
    ctx.arc(0, -116, 26, 0, Math.PI * 2);
    ctx.fill();
    // Fringe
    ctx.fillStyle = PALETTE.hairDark;
    ctx.beginPath();
    ctx.arc(0, -122, 26, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-26, -122);
    ctx.quadraticCurveTo(-14, -104, -6, -120);
    ctx.quadraticCurveTo(0, -106, 8, -120);
    ctx.quadraticCurveTo(16, -104, 26, -122);
    ctx.closePath();
    ctx.fill();
    // Eyes + smile
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-10, -114, 2.6, 0, Math.PI * 2);
    ctx.arc(10, -114, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a3a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -104, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Blush
    ctx.fillStyle = 'rgba(220, 110, 90, 0.45)';
    ctx.beginPath();
    ctx.arc(-17, -105, 5, 0, Math.PI * 2);
    ctx.arc(17, -105, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Name tag under the counter edge
    ctx.fillStyle = 'rgba(36, 26, 18, 0.85)';
    ctx.beginPath();
    ctx.roundRect(cx - 46, 396, 92, 24, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('NARA', cx, 413);
  }

  paintLanternHook(ctx, world, night, t) {
    const h = HOTSPOTS.lentera;
    const cx = h.x + h.w / 2;
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 78);
    ctx.lineTo(cx, h.y + 34);
    ctx.stroke();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(cx, h.y + 36, 5, 0, Math.PI * 2);
    ctx.fill();
    if (world.lanternLit) {
      const flick = 1 + 0.06 * Math.sin(t * 0.3);
      const glow = ctx.createRadialGradient(cx, h.y + 90, 8, cx, h.y + 90, 150 * flick);
      glow.addColorStop(0, 'rgba(255, 202, 106, 0.55)');
      glow.addColorStop(1, 'rgba(255, 202, 106, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 160, h.y - 60, 320, 320);
      ctx.fillStyle = '#ffca6a';
      ctx.beginPath();
      ctx.moveTo(cx - 34, h.y + 46);
      ctx.lineTo(cx + 34, h.y + 46);
      ctx.lineTo(cx + 26, h.y + 118);
      ctx.lineTo(cx - 26, h.y + 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3c9';
      ctx.beginPath();
      ctx.arc(cx, h.y + 82, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2b63';
      ctx.fillRect(cx - 30, h.y + 38, 60, 10);
      ctx.fillRect(cx - 28, h.y + 118, 56, 8);
    } else {
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx - 30, h.y + 46);
      ctx.lineTo(cx + 30, h.y + 46);
      ctx.lineTo(cx + 24, h.y + 118);
      ctx.lineTo(cx - 24, h.y + 118);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(247, 234, 210, 0.75)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('kosong', cx, h.y + 86);
    }
  }

  paintStringLights(ctx, night, t) {
    ctx.strokeStyle = 'rgba(40, 26, 14, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(86, 84);
    ctx.quadraticCurveTo(640, 150, 1194, 84);
    ctx.stroke();
    const bulbs = [180, 330, 480, 630, 780, 930, 1080];
    bulbs.forEach((x, i) => {
      const y = 84 + Math.sin((x - 86) / 1108 * Math.PI) * 62 + 4;
      const lit = night || i % 2 === 0;
      const glow = lit ? 0.9 : 0.35;
      ctx.globalAlpha = glow;
      ctx.fillStyle = i % 3 === 0 ? '#ffca6a' : i % 3 === 1 ? '#ff9a6a' : '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#241a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 4);
      ctx.stroke();
    });
  }

  paintNightVeil(ctx, world, t) {
    ctx.fillStyle = 'rgba(8, 10, 40, 0.28)';
    ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    for (const f of FIREFLIES) {
      const x = f.x + Math.sin(t * 0.02 * f.s + f.p) * 26;
      const y = f.y + Math.cos(t * 0.017 * f.s + f.p) * 14;
      const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.05 + f.p));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#d8ff9a';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  paintHotspotMarkers(ctx, world) {
    for (const key of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[key];
      const hovered = world.hoveredId === h.id;
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const rx = h.w / 2 + (hovered ? 8 : 4);
      const ry = h.h / 2 + (hovered ? 8 : 4);
      ctx.save();
      ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255, 233, 168, 0.75)';
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const label = h.label;
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = cx - tw / 2 - 8;
      const ly = h.y + h.h + 6;
      ctx.fillStyle = hovered ? 'rgba(36, 26, 18, 0.95)' : 'rgba(36, 26, 18, 0.8)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw + 16, 22, 11);
      ctx.fill();
      ctx.fillStyle = hovered ? '#ffe9a8' : '#f7ead2';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, ly + 15);
      if (hovered) {
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  paintVignette(ctx) {
    const g = ctx.createRadialGradient(
      SCENE_WIDTH / 2, SCENE_HEIGHT / 2, SCENE_HEIGHT * 0.55,
      SCENE_WIDTH / 2, SCENE_HEIGHT / 2, SCENE_WIDTH * 0.62,
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  }
}
