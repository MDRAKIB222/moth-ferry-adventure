// actors.js — the two people of the crossing, drawn as painted silhouettes:
// Wren the map-mender (teal hood, ember scarf) and Old Tam the ferryman
// (stooped, bearded, lantern in hand). Readable by shape alone at any size.

function limb(ctx, x, y, len, ang, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len); ctx.stroke();
}

// Wren stands with feet at (x, y); s scales the ~118px-tall figure.
export function drawWren(ctx, x, y, face, phase, walking, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s);
  const bob = walking ? Math.abs(Math.sin(phase)) * 3 : Math.sin(t * 1.6) * 1.2;
  const swing = walking ? Math.sin(phase) * 0.55 : 0.06;
  // soft contact shadow
  ctx.fillStyle = 'rgba(4,8,20,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, 7); ctx.fill();
  ctx.translate(0, -bob);
  // legs + boots
  limb(ctx, -4, -46, 44, swing, 9, '#22304d');
  limb(ctx, 5, -46, 44, -swing, 9, '#2b3d61');
  ctx.fillStyle = '#141c30';
  ctx.fillRect(-4 + Math.sin(swing) * 44 - 4, -6, 15, 6);
  ctx.fillRect(5 - Math.sin(swing) * 44 - 4, -6, 15, 6);
  // cloak: one painted sweep, darker at the hem
  const cloak = ctx.createLinearGradient(0, -112, 0, -38);
  cloak.addColorStop(0, '#2e7d86'); cloak.addColorStop(0.6, '#1f5a66'); cloak.addColorStop(1, '#143c47');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-6, -110);
  ctx.bezierCurveTo(-26, -96, -30, -62, -24, -40);
  ctx.quadraticCurveTo(0, -32, 22, -40);
  ctx.bezierCurveTo(24, -70, 20, -98, 8, -110);
  ctx.closePath(); ctx.fill();
  // cloak fold light
  ctx.strokeStyle = 'rgba(140,220,215,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12, -102); ctx.bezierCurveTo(-20, -76, -20, -58, -15, -44); ctx.stroke();
  // satchel with the chart tube
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-26, -72, 20, 24);
  ctx.fillStyle = '#a06a3c'; ctx.fillRect(-26, -72, 20, 7);
  ctx.save(); ctx.translate(-20, -84); ctx.rotate(-0.5);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-4, -16, 8, 30);
  ctx.fillStyle = '#c33f2e'; ctx.fillRect(-4, -16, 8, 5); ctx.restore();
  // arm swinging against the stride
  limb(ctx, 10, -96, 38, -swing * 0.8 + 0.25, 8, '#1c4f5a');
  ctx.fillStyle = '#e9b98d';
  ctx.beginPath(); ctx.arc(10 + Math.sin(-swing * 0.8 + 0.25) * 38, -96 + Math.cos(-swing * 0.8 + 0.25) * 38, 5, 0, 7); ctx.fill();
  // head + hood
  ctx.fillStyle = '#f0c49b';
  ctx.beginPath(); ctx.arc(3, -116, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e7d86';
  ctx.beginPath(); ctx.arc(0, -120, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16, -120); ctx.quadraticCurveTo(-20, -100, -12, -96);
  ctx.lineTo(-4, -104); ctx.quadraticCurveTo(-8, -114, -6, -122); ctx.closePath(); ctx.fill();
  // hair fringe + eye
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath(); ctx.arc(7, -124, 9, Math.PI, Math.PI * 1.9); ctx.fill();
  ctx.fillStyle = '#1c2438'; ctx.beginPath(); ctx.arc(11, -115, 1.8, 0, 7); ctx.fill();
  // ember scarf, tail streaming behind
  const wave = Math.sin(t * 3.1) * 4 - (walking ? 8 : 0);
  ctx.fillStyle = '#e0652f';
  ctx.beginPath(); ctx.ellipse(2, -102, 13, 6, 0.15, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -104);
  ctx.quadraticCurveTo(-30, -100 + wave, -40, -84 + wave);
  ctx.quadraticCurveTo(-26, -82 + wave, -12, -94);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0834a';
  ctx.beginPath(); ctx.ellipse(4, -104, 11, 4, 0.15, 0, 7); ctx.fill();
  ctx.restore();
}

// Old Tam: stooped ferryman with a beard like river foam and a brass lantern.
export function drawTam(ctx, x, y, t, s = 1, seated = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(4,8,20,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 2, 32, 6, 0, 0, 7); ctx.fill();
  const breathe = Math.sin(t * 1.1) * 1.4;
  if (seated) {
    limb(ctx, -6, -34, 34, 1.25, 10, '#3a3348');
    limb(ctx, 8, -34, 34, 1.45, 10, '#443c56');
  } else {
    limb(ctx, -6, -48, 46, 0.08, 10, '#3a3348');
    limb(ctx, 8, -48, 46, -0.1, 10, '#443c56');
    ctx.fillStyle = '#191423'; ctx.fillRect(-16, -6, 16, 6); ctx.fillRect(2, -6, 16, 6);
  }
  // oilskin coat
  const coat = ctx.createLinearGradient(0, -116, 0, -36);
  coat.addColorStop(0, '#7a5a2e'); coat.addColorStop(1, '#4d381c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-14, -108 + breathe);
  ctx.bezierCurveTo(-30, -88, -28, -54, -22, -38);
  ctx.quadraticCurveTo(2, -30, 24, -40);
  ctx.bezierCurveTo(26, -74, 18, -100, 4, -110 + breathe);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16, -100 + breathe); ctx.bezierCurveTo(-22, -72, -21, -56, -16, -44); ctx.stroke();
  // rope belt + token pouch
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-22, -64); ctx.quadraticCurveTo(0, -58, 23, -66); ctx.stroke();
  ctx.fillStyle = '#5d4326'; ctx.fillRect(12, -64, 15, 17);
  // arm down to the lantern
  limb(ctx, 16, -96 + breathe, 40, 0.35, 9, '#5d4525');
  const lx = 16 + Math.sin(0.35) * 40, ly = -96 + breathe + Math.cos(0.35) * 40;
  drawLantern(ctx, lx + 2, ly + 4, t, 0.9);
  // head, beard, sou'wester hat
  ctx.fillStyle = '#e3aa7e';
  ctx.beginPath(); ctx.arc(-2, -118 + breathe, 13, 0, 7); ctx.fill();
  const beard = ctx.createLinearGradient(0, -114, 0, -78);
  beard.addColorStop(0, '#e8e4da'); beard.addColorStop(1, '#b9b2a2');
  ctx.fillStyle = beard;
  ctx.beginPath();
  ctx.moveTo(-14, -112 + breathe);
  ctx.quadraticCurveTo(-16, -86, -4, -76 + Math.sin(t * 2) * 1.5);
  ctx.quadraticCurveTo(8, -86, 8, -110 + breathe);
  ctx.quadraticCurveTo(-3, -104 + breathe, -14, -112 + breathe);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.beginPath(); ctx.arc(-8, -119 + breathe, 1.9, 0, 7); ctx.fill();
  ctx.fillStyle = '#31435f';
  ctx.beginPath(); ctx.ellipse(-2, -129 + breathe, 24, 6, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -130 + breathe, 14, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#42597c'; ctx.fillRect(-16, -134 + breathe, 28, 4);
  ctx.restore();
}

// A brass lantern with a living flame; glow radius pulses like breath.
export function drawLantern(ctx, x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const flick = 0.9 + Math.sin(t * 7.3) * 0.06 + Math.sin(t * 13.7) * 0.04;
  const glow = ctx.createRadialGradient(0, 12, 2, 0, 12, 74 * flick);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(0.45, 'rgba(255,150,60,0.20)');
  glow.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 12, 74 * flick, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -4, 7, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3d2f1c'; ctx.fillRect(-9, -3, 18, 5);
  ctx.fillStyle = 'rgba(255,214,140,0.92)'; ctx.fillRect(-8, 2, 16, 20);
  const flame = ctx.createRadialGradient(0, 14, 1, 0, 14, 10);
  flame.addColorStop(0, '#fff6d8'); flame.addColorStop(0.5, '#ffc65e'); flame.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.ellipse(0, 13, 5.5 * flick, 9 * flick, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 2;
  ctx.strokeRect(-8, 2, 16, 20);
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 22); ctx.stroke();
  ctx.fillStyle = '#3d2f1c'; ctx.fillRect(-10, 22, 20, 4);
  ctx.restore();
}

// One glow-moth: two pale wings and a lantern-bright body.
export function drawMoth(ctx, x, y, t, seed, s = 1) {
  const flap = Math.sin(t * 14 + seed * 9) * 0.75;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
  glow.addColorStop(0, 'rgba(190,255,190,0.5)'); glow.addColorStop(1, 'rgba(160,255,170,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(232,246,210,0.92)';
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1); ctx.rotate(-0.5 - flap * 0.55);
    ctx.beginPath(); ctx.ellipse(6, -2, 7.5, 3.6, -0.5, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#d8ffb0';
  ctx.beginPath(); ctx.ellipse(0, 0, 2.2, 4.4, 0, 0, 7); ctx.fill();
  ctx.restore();
}
