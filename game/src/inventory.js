// inventory.js — the strip along the bottom: verb buttons on the left,
// carried objects as painted icons with names, always visible so a single
// screenshot proves this is a point-and-click game. Click an object to
// hold it on the cursor, then click a hotspot to use it there.

import { ITEMS, STRIP_TOP } from './world.js';
import { drawMoth } from './actors.js';

export const VERBS = [
  { id: 'look', label: 'Look', key: 'L' },
  { id: 'use',  label: 'Use',  key: 'U' },
  { id: 'talk', label: 'Talk', key: 'T' },
  { id: 'take', label: 'Take', key: 'K' },
];

const SLOT = 92, SLOT_X = 372;

export function stripHit(world, x, y) {
  if (y < STRIP_TOP) return null;
  for (let i = 0; i < VERBS.length; i++) {
    const bx = 18 + i * 84;
    if (x >= bx && x < bx + 76 && y >= STRIP_TOP + 14 && y < STRIP_TOP + 48) {
      return { kind: 'verb', verb: VERBS[i].id };
    }
  }
  for (let i = 0; i < world.inventory.length; i++) {
    const bx = SLOT_X + i * SLOT;
    if (x >= bx && x < bx + SLOT - 8 && y >= STRIP_TOP + 8 && y < STRIP_TOP + 68) {
      return { kind: 'item', item: world.inventory[i] };
    }
  }
  return { kind: 'strip' };
}

export function drawStrip(ctx, world, hover) {
  const g = ctx.createLinearGradient(0, STRIP_TOP, 0, 480);
  g.addColorStop(0, '#1d2748'); g.addColorStop(1, '#111830');
  ctx.fillStyle = g; ctx.fillRect(0, STRIP_TOP, 1280, 480 - STRIP_TOP);
  ctx.fillStyle = '#e8bc62'; ctx.fillRect(0, STRIP_TOP, 1280, 2.5);
  // verb buttons
  ctx.textAlign = 'center';
  VERBS.forEach((v, i) => {
    const bx = 18 + i * 84, by = STRIP_TOP + 14;
    const active = world.verb === v.id && !world.selected;
    ctx.fillStyle = active ? '#e0652f' : '#26335c';
    roundRect(ctx, bx, by, 76, 34, 8); ctx.fill();
    ctx.strokeStyle = active ? '#ffb27a' : '#46598c'; ctx.lineWidth = 2;
    roundRect(ctx, bx, by, 76, 34, 8); ctx.stroke();
    ctx.fillStyle = active ? '#fff3e2' : '#c8d4f2';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(v.label, bx + 38, by + 22);
  });
  ctx.fillStyle = '#8fa3cc'; ctx.font = '12px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(world.selected
    ? 'Using: ' + ITEMS[world.selected].name + ' — click a hotspot (Esc puts it back)'
    : 'Right-click cycles verb · arrows walk · Tab cycles hotspots', 18, STRIP_TOP + 66);
  // carried objects
  world.inventory.forEach((item, i) => {
    const bx = SLOT_X + i * SLOT, by = STRIP_TOP + 8;
    const sel = world.selected === item;
    ctx.fillStyle = sel ? '#3d2c14' : '#1a2444';
    roundRect(ctx, bx, by, SLOT - 8, 60, 9); ctx.fill();
    ctx.strokeStyle = sel ? '#e8bc62' : (hover === item ? '#7d94c8' : '#3a4a7d');
    ctx.lineWidth = sel ? 3 : 2;
    roundRect(ctx, bx, by, SLOT - 8, 60, 9); ctx.stroke();
    drawItemIcon(ctx, item, bx + (SLOT - 8) / 2, by + 24, world.t);
    ctx.fillStyle = '#dbe4fa'; ctx.font = '11.5px Georgia, serif'; ctx.textAlign = 'center';
    wrapLabel(ctx, ITEMS[item].name, bx + (SLOT - 8) / 2, by + 46);
  });
  if (!world.inventory.length) {
    ctx.fillStyle = '#8fa3cc'; ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('Pockets empty. The river provides.', SLOT_X, STRIP_TOP + 42);
  }
}

function wrapLabel(ctx, text, cx, y) {
  const words = text.split(' ');
  if (words.length <= 2) { ctx.fillText(text, cx, y + 4); return; }
  ctx.fillText(words.slice(0, -1).join(' '), cx, y);
  ctx.fillText(words[words.length - 1], cx, y + 13);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Each object painted small but unmistakable.
export function drawItemIcon(ctx, item, cx, cy, t) {
  ctx.save(); ctx.translate(cx, cy);
  if (item === 'chart') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-17, -13, 34, 26);
    ctx.strokeStyle = '#3d5a7d'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let x = -14; x <= 14; x += 4) {
        const y = -6 + i * 7 + Math.sin(x * 0.35 + i) * 2.4;
        x === -14 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#c33f2e'; ctx.beginPath(); ctx.arc(9, -5, 3, 0, 7); ctx.fill();
  } else if (item === 'token') {
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, 16);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#b8862e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a551f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.stroke();
    ctx.fillStyle = '#7a551f'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('F', 0, 5);
  } else if (item === 'jar' || item === 'jarFull') {
    ctx.fillStyle = 'rgba(190,220,235,0.28)'; ctx.fillRect(-11, -12, 22, 27);
    ctx.strokeStyle = '#a8c4d4'; ctx.lineWidth = 2; ctx.strokeRect(-11, -12, 22, 27);
    ctx.fillStyle = '#8a6a3e'; ctx.fillRect(-12, -17, 24, 6);
    if (item === 'jarFull') {
      drawMoth(ctx, -4, 2, t, 1.3, 0.8);
      drawMoth(ctx, 5, -4, t, 4.1, 0.7);
      drawMoth(ctx, 2, 9, t, 7.7, 0.65);
    }
  } else if (item === 'spectacles') {
    ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(-9, 0, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(10, 0, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -2); ctx.quadraticCurveTo(0, -6, 2, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-17, -3); ctx.lineTo(-21, -9); ctx.moveTo(18, -3); ctx.lineTo(22, -9); ctx.stroke();
  } else if (item === 'twine') {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(0, -6 + i * 5, 15 - i, 5, 0, 0, 7); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(13, 8); ctx.quadraticCurveTo(22, 14, 18, 19); ctx.stroke();
  } else if (item === 'honey') {
    ctx.fillStyle = '#e8a83e';
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-11, -12); ctx.lineTo(11, -14); ctx.lineTo(17, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9832a';
    for (const [hx, hy] of [[-7, -5], [3, -8], [10, -1], [-2, 3], [7, 6]]) {
      ctx.beginPath(); ctx.arc(hx, hy, 4, 0, 7); ctx.fill();
    }
  } else if (item === 'key') {
    ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-9, -6, 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(14, 13); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(9, 8); ctx.lineTo(15, 4); ctx.moveTo(13, 12); ctx.lineTo(19, 8); ctx.stroke();
  }
  ctx.restore();
}
