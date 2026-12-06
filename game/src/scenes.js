// scenes.js — the three painted places of the crossing, plus dawn.
// Layered canvas painting: sky, far shore, water, props, light, grain.
// Each scene also declares its hotspots: where they are, what they are
// called, and where Wren walks to use them.

import { drawTam, drawLantern, drawMoth } from './actors.js';
import { SCENE_TOP, SCENE_BOT } from './world.js';

// Deterministic scatter so stars and grain sit still between frames.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const HOTSPOTS = {
  dock: [
    { id: 'crates',  label: 'dock crates',   x: 96,   y: 252, w: 168, h: 104, walkX: 300 },
    { id: 'lantern', label: 'lantern post',  x: 296,  y: 128, w: 64,  h: 150, walkX: 372 },
    { id: 'bell',    label: 'ferry bell',    x: 612,  y: 116, w: 96,  h: 176, walkX: 606 },
    { id: 'boat',    label: "Tam's rowboat", x: 786,  y: 244, w: 232, h: 96,  walkX: 790 },
    { id: 'river',   label: 'River Sorn',    x: 700,  y: 330, w: 330, h: 44,  walkX: 716 },
    { id: 'hutdoor', label: "ferryman's hut", x: 1086, y: 168, w: 118, h: 188, walkX: 1064 },
  ],
  hut: [
    { id: 'door',  label: 'hut door',      x: 66,   y: 150, w: 104, h: 206, walkX: 196 },
    { id: 'stove', label: 'iron stove',    x: 238,  y: 216, w: 128, h: 140, walkX: 392 },
    { id: 'chart', label: 'wall tide-chart', x: 452, y: 104, w: 190, h: 132, walkX: 548 },
    { id: 'tam',   label: 'Old Tam',       x: 700,  y: 168, w: 150, h: 188, walkX: 668 },
    { id: 'shelf', label: 'pantry shelf',  x: 934,  y: 128, w: 236, h: 118, walkX: 980 },
  ],
  chapel: [
    { id: 'sluice', label: 'sluice wheel',  x: 120,  y: 214, w: 118, h: 142, walkX: 262 },
    { id: 'arch',   label: 'dark yew arch', x: 330,  y: 132, w: 190, h: 224, walkX: 420 },
    { id: 'font',   label: 'stone font',    x: 592,  y: 258, w: 118, h: 98,  walkX: 604 },
    { id: 'chapel', label: 'chapel door',   x: 912,  y: 176, w: 150, h: 180, walkX: 896 },
    { id: 'tower',  label: 'bell tower',    x: 1010, y: 52,  w: 150, h: 150, walkX: 896 },
  ],
  ending: [],
};

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOT);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_TOP, 1280, SCENE_BOT - SCENE_TOP);
}

function stars(ctx, seed, n, alpha) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * 1280, y = SCENE_TOP + r() * 190, s = r();
    ctx.fillStyle = `rgba(235,242,255,${alpha * (0.35 + s * 0.65)})`;
    ctx.fillRect(x, y, s > 0.85 ? 2.4 : 1.4, s > 0.85 ? 2.4 : 1.4);
  }
}

function moon(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 4.2);
  glow.addColorStop(0, 'rgba(220,232,255,0.35)'); glow.addColorStop(1, 'rgba(220,232,255,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9eef7'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,196,220,0.55)';
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.2, r * 0.18, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.13, 0, 7); ctx.fill();
}

function hills(ctx, base, amp, col, seed) {
  const r = rng(seed); const pts = [];
  for (let x = 0; x <= 1280; x += 80) pts.push([x, base - r() * amp]);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, SCENE_BOT);
  ctx.lineTo(0, pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    ctx.quadraticCurveTo(px + 40, py, x, y);
  }
  ctx.lineTo(1280, SCENE_BOT); ctx.closePath(); ctx.fill();
}

function water(ctx, y0, t, deep, glint) {
  const g = ctx.createLinearGradient(0, y0, 0, SCENE_BOT);
  g.addColorStop(0, deep[0]); g.addColorStop(1, deep[1]);
  ctx.fillStyle = g; ctx.fillRect(0, y0, 1280, SCENE_BOT - y0);
  const r = rng(77);
  for (let i = 0; i < 90; i++) {
    const x = r() * 1280, y = y0 + 6 + r() * (SCENE_BOT - y0 - 12);
    const w = 14 + r() * 46, ph = Math.sin(t * 1.7 + i * 1.93) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(${glint},${0.05 + ph * 0.16})`;
    ctx.fillRect(x + Math.sin(t + i) * 4, y, w, 2);
  }
}

function planks(ctx, y0, colA, colB) {
  ctx.fillStyle = colA; ctx.fillRect(0, y0, 1280, SCENE_BOT - y0);
  const r = rng(31);
  for (let x = -20; x < 1280; x += 92) {
    ctx.fillStyle = r() > 0.5 ? colB : colA;
    ctx.beginPath();
    ctx.moveTo(x, SCENE_BOT); ctx.lineTo(x + 34, y0); ctx.lineTo(x + 118, y0); ctx.lineTo(x + 92, SCENE_BOT);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,8,18,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 34, y0); ctx.lineTo(x, SCENE_BOT); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,120,0.10)'; ctx.fillRect(0, y0, 1280, 3);
}

function grain(ctx, seed) {
  const r = rng(seed);
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,10,0.05)';
    ctx.fillRect(r() * 1280, SCENE_TOP + r() * (SCENE_BOT - SCENE_TOP), 2, 2);
  }
  const v = ctx.createRadialGradient(640, 220, 320, 640, 220, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,14,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, SCENE_TOP, 1280, SCENE_BOT - SCENE_TOP);
}

function mothSwarm(ctx, cx, cy, t, n, spread) {
  for (let i = 0; i < n; i++) {
    const a = t * (0.5 + i * 0.07) + i * 2.4;
    const x = cx + Math.cos(a) * spread * (0.5 + (i % 3) * 0.3);
    const y = cy + Math.sin(a * 1.7 + i) * spread * 0.42;
    drawMoth(ctx, x, y, t, i * 1.37, 0.74);
  }
}

// ---------------------------------------------------------------- dock
function paintDock(ctx, world) {
  const t = world.t, f = world.flags;
  sky(ctx, [[0, '#18204a'], [0.36, '#3d4072'], [0.6, '#8a5570'], [0.8, '#e08a52'], [1, '#f2ac62']]);
  stars(ctx, 5, 90, 0.8);
  moon(ctx, 1136, 92, 26);
  hills(ctx, 268, 66, '#2e3766', 9);
  hills(ctx, 300, 40, '#1a2142', 14);
  // far-shore chapel silhouette, the destination
  ctx.fillStyle = '#141a38';
  ctx.fillRect(884, 218, 92, 62);
  ctx.beginPath(); ctx.moveTo(878, 220); ctx.lineTo(930, 188); ctx.lineTo(982, 220); ctx.closePath(); ctx.fill();
  ctx.fillRect(946, 156, 30, 66);
  ctx.beginPath(); ctx.moveTo(942, 158); ctx.lineTo(961, 128); ctx.lineTo(980, 158); ctx.closePath(); ctx.fill();
  ctx.fillStyle = f.crossed ? '#ffd98a' : 'rgba(255,205,120,0.75)';
  ctx.fillRect(954, 172, 13, 20);
  water(ctx, 292, t, ['#3d4a7d', '#1c2447'], '255,190,130');
  // moon path on the water
  for (let i = 0; i < 26; i++) {
    const y = 298 + i * 4, w = 16 + i * 3.4;
    ctx.fillStyle = `rgba(220,232,255,${0.16 - i * 0.004})`;
    ctx.fillRect(1136 - w / 2 + Math.sin(t * 2 + i * 2.1) * 6, y, w, 2.4);
  }
  planks(ctx, 352, '#4a3826', '#54402c');
  // posts into the water
  ctx.fillStyle = '#2e2115';
  for (const x of [210, 560, 760, 1040]) ctx.fillRect(x, 318, 14, 52);

  // crates, one with a spectacles glint until found
  const crate = (x, y, w, h, c) => {
    ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(20,12,6,0.65)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  };
  crate(104, 286, 84, 70, '#6b4c2c'); crate(186, 300, 70, 56, '#77552f'); crate(128, 224, 66, 62, '#7d5a33');
  ctx.fillStyle = '#8a6a3e'; ctx.fillRect(196, 268, 46, 34);
  if (!f.specsFound) {
    const glint = 0.55 + Math.sin(t * 3.4) * 0.45;
    ctx.strokeStyle = `rgba(255,240,190,${glint})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(214, 282, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(232, 282, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(222, 282); ctx.lineTo(224, 282); ctx.stroke();
  }

  // lantern post with its moth congregation
  ctx.fillStyle = '#241a10'; ctx.fillRect(322, 168, 9, 188);
  ctx.fillRect(300, 160, 54, 8);
  drawLantern(ctx, 328, 168, t, 1.25);
  if (!f.mothsCaught) mothSwarm(ctx, 328, 178, t, f.honeySmeared ? 13 : 8, 52);

  // ferry bell on its gallows post
  ctx.fillStyle = '#2c2013';
  ctx.fillRect(648, 128, 12, 228); ctx.fillRect(606, 120, 104, 11);
  ctx.beginPath(); ctx.moveTo(654, 150); ctx.lineTo(614, 124); ctx.lineTo(622, 118); ctx.lineTo(654, 138); ctx.fill();
  const swing = f.ropeFixed ? Math.sin(t * 1.3) * 0.03 : 0.1;
  ctx.save(); ctx.translate(660, 131); ctx.rotate(swing);
  const bellG = ctx.createLinearGradient(-26, 0, 26, 0);
  bellG.addColorStop(0, '#8a6428'); bellG.addColorStop(0.45, '#e8bc62'); bellG.addColorStop(1, '#7a551f');
  ctx.fillStyle = bellG;
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-26, 16, -28, 44);
  ctx.lineTo(28, 44); ctx.quadraticCurveTo(26, 16, 8, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-32, 44, 64, 8);
  ctx.fillStyle = '#5d421a'; ctx.beginPath(); ctx.arc(0, 58, 6, 0, 7); ctx.fill();
  ctx.restore();
  // the rope: frayed stub, or whole and spliced
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(660, 196);
  if (f.ropeFixed) { ctx.quadraticCurveTo(668, 258, 656, 322); }
  else { ctx.quadraticCurveTo(664, 224, 658, 246); }
  ctx.stroke();
  if (!f.ropeFixed) {
    ctx.lineWidth = 2;
    for (const dx of [-7, -2, 4, 9]) {
      ctx.beginPath(); ctx.moveTo(658, 246);
      ctx.quadraticCurveTo(658 + dx, 258, 656 + dx * 1.6, 268); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(652, 252, 13, 16); // pale splice
  }

  // rowboat riding the swell
  const bobY = Math.sin(t * 1.4) * 3, tilt = Math.sin(t * 1.1) * 0.02;
  ctx.save(); ctx.translate(900, 316 + bobY); ctx.rotate(tilt);
  ctx.fillStyle = 'rgba(10,14,34,0.5)';
  ctx.beginPath(); ctx.ellipse(0, 34, 118, 10, 0, 0, 7); ctx.fill();
  const hull = ctx.createLinearGradient(0, -26, 0, 34);
  hull.addColorStop(0, '#7a4a2a'); hull.addColorStop(1, '#452a16');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-118, -18); ctx.quadraticCurveTo(-96, 26, -40, 32);
  ctx.lineTo(64, 32); ctx.quadraticCurveTo(112, 22, 122, -24);
  ctx.quadraticCurveTo(60, -8, 0, -8); ctx.quadraticCurveTo(-70, -8, -118, -18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.fillRect(-104, -16, 212, 7);
  ctx.fillStyle = '#5d3a20'; ctx.fillRect(-58, -6, 116, 8); ctx.fillRect(-30, 12, 70, 7);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(30, -4); ctx.lineTo(96, 26); ctx.stroke();
  ctx.fillStyle = '#a06a3c'; ctx.beginPath(); ctx.ellipse(102, 29, 16, 6, 0.6, 0, 7); ctx.fill();
  drawLantern(ctx, 112, -52, t, 0.85);
  ctx.strokeStyle = '#2c2013'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(112, -24); ctx.lineTo(112, -46); ctx.stroke();
  ctx.restore();

  // ferryman's hut, warm window, door ajar
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(1068, 196, 196, 160);
  ctx.fillStyle = '#2a1e12';
  ctx.beginPath(); ctx.moveTo(1052, 200); ctx.lineTo(1166, 132); ctx.lineTo(1280, 200); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,120,0.16)'; ctx.lineWidth = 3;
  for (let y = 222; y < 352; y += 26) { ctx.beginPath(); ctx.moveTo(1068, y); ctx.lineTo(1264, y); ctx.stroke(); }
  const win = ctx.createRadialGradient(1224, 258, 4, 1224, 258, 66);
  win.addColorStop(0, 'rgba(255,196,100,0.85)'); win.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = win; ctx.fillRect(1150, 190, 140, 140);
  ctx.fillStyle = '#ffca7a'; ctx.fillRect(1202, 232, 46, 54);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 4; ctx.strokeRect(1202, 232, 46, 54);
  ctx.beginPath(); ctx.moveTo(1225, 232); ctx.lineTo(1225, 286); ctx.moveTo(1202, 259); ctx.lineTo(1248, 259); ctx.stroke();
  ctx.fillStyle = '#1d130a'; ctx.fillRect(1096, 222, 72, 134);
  ctx.fillStyle = '#54381f'; ctx.fillRect(1102, 228, 60, 128);
  ctx.fillStyle = '#e8bc62'; ctx.beginPath(); ctx.arc(1152, 294, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FERRY', 1132, 214);
  grain(ctx, 3);
}

// ---------------------------------------------------------------- hut
function paintHut(ctx, world) {
  const t = world.t, f = world.flags;
  const wall = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOT);
  wall.addColorStop(0, '#4a3421'); wall.addColorStop(0.7, '#3a2817'); wall.addColorStop(1, '#2a1c10');
  ctx.fillStyle = wall; ctx.fillRect(0, SCENE_TOP, 1280, SCENE_BOT - SCENE_TOP);
  ctx.strokeStyle = 'rgba(16,10,4,0.55)'; ctx.lineWidth = 3;
  for (let x = 40; x < 1280; x += 86) { ctx.beginPath(); ctx.moveTo(x, SCENE_TOP); ctx.lineTo(x - 14, 352); ctx.stroke(); }
  planks(ctx, 352, '#503a24', '#5a422a');
  // beams
  ctx.fillStyle = '#241708'; ctx.fillRect(0, 66, 1280, 16);
  for (const x of [180, 620, 1060]) ctx.fillRect(x, 66, 18, 60);
  // window onto the river night
  ctx.fillStyle = '#1b2450'; ctx.fillRect(872, 96, 96, 108);
  stars(ctx, 21, 14, 0.9);
  moon(ctx, 936, 126, 13);
  ctx.strokeStyle = '#1d130a'; ctx.lineWidth = 6; ctx.strokeRect(872, 96, 96, 108);
  ctx.beginPath(); ctx.moveTo(920, 96); ctx.lineTo(920, 204); ctx.moveTo(872, 150); ctx.lineTo(968, 150); ctx.stroke();
  // door back to the dock
  ctx.fillStyle = '#54381f'; ctx.fillRect(78, 162, 84, 194);
  ctx.strokeStyle = 'rgba(20,12,6,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(78, 162, 84, 194);
  ctx.beginPath(); ctx.moveTo(78, 162); ctx.lineTo(162, 356); ctx.stroke();
  ctx.fillStyle = '#e8bc62'; ctx.beginPath(); ctx.arc(148, 262, 5, 0, 7); ctx.fill();
  // iron stove with a living fire
  const fireGlow = ctx.createRadialGradient(300, 300, 8, 300, 300, 190);
  fireGlow.addColorStop(0, 'rgba(255,150,60,0.4)'); fireGlow.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fireGlow; ctx.fillRect(90, 110, 420, 294);
  ctx.fillStyle = '#23202a'; ctx.fillRect(252, 238, 104, 118);
  ctx.fillRect(288, 120, 26, 122);
  ctx.fillStyle = '#17141e'; ctx.fillRect(240, 228, 128, 14);
  const flick = 0.9 + Math.sin(t * 9) * 0.1;
  const fire = ctx.createRadialGradient(304, 312, 2, 304, 312, 42 * flick);
  fire.addColorStop(0, '#fff2c8'); fire.addColorStop(0.45, '#ffab4a'); fire.addColorStop(1, 'rgba(200,60,20,0)');
  ctx.fillStyle = fire;
  ctx.beginPath(); ctx.ellipse(304, 310, 34, 40 * flick, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0e0c14'; ctx.lineWidth = 5; ctx.strokeRect(272, 274, 64, 68);
  ctx.fillStyle = '#3a3644'; ctx.beginPath(); ctx.arc(304, 224, 17, 0, 7); ctx.fill();
  ctx.fillRect(296, 196, 16, 16); // kettle
  // wall tide-chart, the twin of the one Wren carries
  ctx.save(); ctx.translate(547, 170); ctx.rotate(-0.015);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-92, -64, 184, 128);
  ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 3; ctx.strokeRect(-92, -64, 184, 128);
  ctx.strokeStyle = '#3d5a7d'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = -84; x <= 84; x += 8) {
      const y = -38 + i * 20 + Math.sin(x * 0.05 + i * 1.7) * 7;
      x === -84 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#c33f2e'; ctx.beginPath(); ctx.arc(46, -18, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3826'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDES OF THE SORN', 0, -44);
  ctx.restore();
  // Tam's chair, table, ledger of crossings
  ctx.fillStyle = '#3d2a16'; ctx.fillRect(668, 300, 150, 14); ctx.fillRect(680, 314, 12, 42); ctx.fillRect(794, 314, 12, 42);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(716, 284, 62, 16);
  ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 2; ctx.strokeRect(716, 284, 62, 16);
  ctx.fillStyle = '#4a3826'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('CROSSINGS', 747, 296);
  drawTam(ctx, 752, 356, t, 1.06, false);
  // pantry shelf: jars, and the honeycomb until taken
  ctx.fillStyle = '#2e2013'; ctx.fillRect(930, 196, 248, 12); ctx.fillRect(930, 262, 248, 12);
  const jar = (x, y, c) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 17, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6a3e'; ctx.fillRect(x - 11, y - 27, 22, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 10, y - 14, 5, 22);
  };
  jar(968, 172, '#7d9b6a'); jar(1022, 172, '#b0563a'); jar(1076, 172, '#5a7d9b');
  jar(968, 238, '#9b7d4a'); jar(1128, 238, '#6a5a8a');
  if (!f.honeyTaken) {
    ctx.save(); ctx.translate(1052, 240);
    ctx.fillStyle = '#e8a83e';
    ctx.beginPath(); ctx.moveTo(-24, 14); ctx.lineTo(-18, -14); ctx.lineTo(16, -18); ctx.lineTo(26, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9832a';
    for (const [hx, hy] of [[-12, -6], [0, -10], [12, -4], [-6, 4], [8, 6]]) {
      ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,230,160,0.8)';
    ctx.beginPath(); ctx.ellipse(2, -14, 16, 4, -0.1, 0, 7); ctx.fill();
    ctx.restore();
  }
  // hanging herbs + a spare oar
  ctx.strokeStyle = '#5a7d4a'; ctx.lineWidth = 3;
  for (const x of [430, 470]) {
    ctx.beginPath(); ctx.moveTo(x, 82); ctx.lineTo(x, 116); ctx.stroke();
    ctx.fillStyle = '#6a9455';
    ctx.beginPath(); ctx.ellipse(x, 130, 12, 20, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1216, 356); ctx.lineTo(1252, 168); ctx.stroke();
  ctx.fillStyle = '#a06a3c'; ctx.beginPath(); ctx.ellipse(1256, 150, 13, 30, 0.2, 0, 7); ctx.fill();
  grain(ctx, 8);
}

// ---------------------------------------------------------------- chapel
function paintChapel(ctx, world) {
  const t = world.t, f = world.flags;
  sky(ctx, [[0, '#0d1430'], [0.55, '#1d2a55'], [0.85, '#4a3d63'], [1, '#8a5a63']]);
  stars(ctx, 11, 130, 0.95);
  moon(ctx, 196, 88, 30);
  hills(ctx, 306, 44, '#16204a', 19);
  // chapel with bell tower, right of frame
  ctx.fillStyle = '#232c52'; ctx.fillRect(856, 196, 300, 160);
  ctx.fillStyle = '#1a2247';
  ctx.beginPath(); ctx.moveTo(840, 200); ctx.lineTo(1006, 128); ctx.lineTo(1172, 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a3560'; ctx.fillRect(1018, 84, 104, 272);
  ctx.fillStyle = '#1a2247';
  ctx.beginPath(); ctx.moveTo(1006, 88); ctx.lineTo(1070, 34); ctx.lineTo(1134, 88); ctx.closePath(); ctx.fill();
  // tower bell, still until dawn
  ctx.fillStyle = '#0d1330'; ctx.fillRect(1042, 104, 56, 74);
  const bellG = ctx.createLinearGradient(1050, 0, 1090, 0);
  bellG.addColorStop(0, '#8a6428'); bellG.addColorStop(0.5, '#e8bc62'); bellG.addColorStop(1, '#7a551f');
  ctx.fillStyle = bellG;
  ctx.beginPath(); ctx.moveTo(1062, 112); ctx.quadraticCurveTo(1048, 130, 1046, 152);
  ctx.lineTo(1094, 152); ctx.quadraticCurveTo(1092, 130, 1078, 112); ctx.closePath(); ctx.fill();
  // stained window, lit once the chart is delivered
  const lit = f.chartDelivered;
  ctx.fillStyle = lit ? '#ffd98a' : '#31406e';
  ctx.beginPath(); ctx.moveTo(896, 300); ctx.lineTo(896, 232);
  ctx.quadraticCurveTo(922, 204, 948, 232); ctx.lineTo(948, 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#101736'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(922, 214); ctx.lineTo(922, 300); ctx.moveTo(896, 256); ctx.lineTo(948, 256); ctx.stroke();
  if (lit) {
    const wg = ctx.createRadialGradient(922, 256, 6, 922, 256, 130);
    wg.addColorStop(0, 'rgba(255,205,120,0.5)'); wg.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = wg; ctx.fillRect(780, 120, 290, 280);
  }
  // arched chapel door
  ctx.fillStyle = f.chapelOpen ? '#ffca7a' : '#2c1e12';
  ctx.beginPath(); ctx.moveTo(972, 356); ctx.lineTo(972, 252);
  ctx.quadraticCurveTo(1012, 212, 1052, 252); ctx.lineTo(1052, 356); ctx.closePath(); ctx.fill();
  if (!f.chapelOpen) {
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3;
    for (const x of [992, 1012, 1032]) { ctx.beginPath(); ctx.moveTo(x, 238); ctx.lineTo(x, 356); ctx.stroke(); }
    ctx.fillStyle = '#c8ccd8'; ctx.beginPath(); ctx.arc(1040, 306, 6, 0, 7); ctx.fill();
    ctx.fillRect(1037, 306, 6, 12);
  }
  // garden ground + path of pale stones
  ctx.fillStyle = '#1c2b3a'; ctx.fillRect(0, 340, 1280, SCENE_BOT - 340);
  ctx.fillStyle = '#24384a'; ctx.fillRect(0, 340, 1280, 8);
  const r = rng(41);
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(190,210,220,${0.12 + r() * 0.2})`;
    ctx.beginPath(); ctx.ellipse(r() * 1280, 352 + r() * 46, 12 + r() * 22, 4 + r() * 4, 0, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = '#5a6a7d';
    ctx.beginPath(); ctx.ellipse(430 + i * 78, 388 - (i % 2) * 8, 30, 8, 0, 0, 7); ctx.fill();
  }
  // sluice wheel by the mill-race
  ctx.save(); ctx.translate(178, 282);
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); ctx.stroke();
    ctx.fillStyle = '#5d4326';
    ctx.fillRect(Math.cos(a) * 52 - 9, Math.sin(a) * 52 - 6, 18, 12);
  }
  ctx.fillStyle = '#2e2013'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2e2013'; ctx.fillRect(168, 330, 20, 28);
  water(ctx, 392, t, ['#22335e', '#141d3d'], '170,200,255');
  // the dark yew arch: a tunnel of black-green, moths or nothing
  const archG = ctx.createRadialGradient(425, 260, 20, 425, 260, 190);
  archG.addColorStop(0, f.archLit ? '#2c4a3a' : '#05070f');
  archG.addColorStop(0.7, '#0e241c'); archG.addColorStop(1, '#16301f');
  ctx.fillStyle = archG;
  ctx.beginPath(); ctx.moveTo(330, 356); ctx.lineTo(330, 226);
  ctx.quadraticCurveTo(425, 118, 520, 226); ctx.lineTo(520, 356); ctx.closePath(); ctx.fill();
  const r2 = rng(53);
  for (let i = 0; i < 60; i++) {
    const x = 318 + r2() * 214, y = 130 + r2() * 220;
    ctx.fillStyle = `rgba(${30 + r2() * 40},${70 + r2() * 50},${44 + r2() * 30},0.5)`;
    ctx.beginPath(); ctx.arc(x, y, 7 + r2() * 13, 0, 7); ctx.fill();
  }
  if (f.archLit || f.mothsCaught) mothSwarm(ctx, 425, 238, t, 11, 66);
  // stone font, where the silver key sleeps
  ctx.fillStyle = '#5a6a7d';
  ctx.beginPath(); ctx.ellipse(650, 286, 58, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#46586c'; ctx.fillRect(606, 286, 88, 26);
  ctx.fillStyle = '#3a4a5e'; ctx.fillRect(634, 312, 32, 44);
  ctx.fillStyle = '#2c3a4c'; ctx.fillRect(612, 350, 76, 8);
  const fontWater = ctx.createRadialGradient(650, 284, 2, 650, 284, 52);
  fontWater.addColorStop(0, 'rgba(200,225,255,0.85)'); fontWater.addColorStop(1, 'rgba(120,160,220,0.25)');
  ctx.fillStyle = fontWater;
  ctx.beginPath(); ctx.ellipse(650, 285, 50, 12, 0, 0, 7); ctx.fill();
  if (f.archLit && !f.keyFound) {
    const glint = 0.6 + Math.sin(t * 4) * 0.4;
    ctx.strokeStyle = `rgba(240,248,255,${glint})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(664, 284, 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(670, 288); ctx.lineTo(684, 296); ctx.stroke();
  }
  // gravestones + iron lanterns along the path
  for (const [x, h] of [[250, 44], [288, 34], [760, 40], [806, 30]]) {
    ctx.fillStyle = '#46586c';
    ctx.beginPath(); ctx.moveTo(x, 356); ctx.lineTo(x, 356 - h);
    ctx.quadraticCurveTo(x + 14, 344 - h, x + 28, 356 - h); ctx.lineTo(x + 28, 356); ctx.closePath(); ctx.fill();
  }
  drawLantern(ctx, 566, 300, t, 0.9);
  ctx.fillStyle = '#14100c'; ctx.fillRect(562, 330, 7, 26);
  grain(ctx, 6);
}

// ---------------------------------------------------------------- ending
function paintEnding(ctx, world) {
  const t = world.t;
  sky(ctx, [[0, '#2c3560'], [0.4, '#7a5a7d'], [0.72, '#e88a5a'], [1, '#ffd98a']]);
  const sun = ctx.createRadialGradient(640, 330, 10, 640, 330, 330);
  sun.addColorStop(0, 'rgba(255,236,180,0.95)'); sun.addColorStop(0.25, 'rgba(255,190,110,0.55)');
  sun.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sun; ctx.fillRect(240, 36, 800, 368);
  ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(640, 332, 44, 0, 7); ctx.fill();
  hills(ctx, 322, 52, '#3a3d63', 23);
  water(ctx, 318, t, ['#7a5a7d', '#3d3560'], '255,220,160');
  // the morning fleet, reading the tide, alive
  const ship = (x, y, s, sail) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#241c33';
    ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(36, 16); ctx.lineTo(-36, 16); ctx.closePath(); ctx.fill();
    ctx.fillRect(-3, -74, 5, 74);
    ctx.fillStyle = sail;
    ctx.beginPath(); ctx.moveTo(2, -72); ctx.quadraticCurveTo(40, -40, 4, -8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, -66); ctx.quadraticCurveTo(-36, -38, -6, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0652f'; ctx.fillRect(2, -76, 20, 8);
    ctx.restore();
  };
  ship(300, 336, 0.9, '#f2e4c8'); ship(520, 352, 1.15, '#e8dcc0');
  ship(790, 344, 1.0, '#f6ecd4'); ship(1010, 356, 0.8, '#e2d2b2');
  planks(ctx, 372, '#3a2a1c', '#443220');
  drawTam(ctx, 470, 402, t, 0.95, false);
  mothSwarm(ctx, 760, 250, t, 9, 80);
  grain(ctx, 12);
}

export function paintScene(ctx, world) {
  if (world.scene === 'dock') paintDock(ctx, world);
  else if (world.scene === 'hut') paintHut(ctx, world);
  else if (world.scene === 'chapel') paintChapel(ctx, world);
  else paintEnding(ctx, world);
}
