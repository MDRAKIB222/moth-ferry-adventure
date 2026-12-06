// cursor.js — the verb cursor: an eye for Look, a hand for Use, a speech
// tail for Talk, a grasp for Take. Hovering a hotspot names the action
// ("Use ferry bell") so the cursor always says what answers back.

const VERB_WORD = { look: 'Look at', use: 'Use', talk: 'Talk to', take: 'Take' };

export function actionLabel(world, hotspot) {
  if (world.selected) return 'Use held object on ' + hotspot.label;
  return VERB_WORD[world.verb] + ' ' + hotspot.label;
}

export function drawCursor(ctx, world, mx, my, hoverHotspot) {
  ctx.save(); ctx.translate(mx, my);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
  const verb = world.selected ? 'use' : world.verb;
  if (verb === 'look') {
    ctx.fillStyle = '#f2ecd8';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2e7d86'; ctx.beginPath(); ctx.arc(0, 0, 5.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#101830'; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#101830'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, 7); ctx.stroke();
  } else if (verb === 'talk') {
    ctx.fillStyle = '#f2ecd8';
    ctx.beginPath();
    ctx.moveTo(-14, -11); ctx.lineTo(15, -11); ctx.lineTo(15, 6); ctx.lineTo(2, 6);
    ctx.lineTo(-6, 16); ctx.lineTo(-5, 6); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#101830'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#101830';
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(dx, -2.5, 2.2, 0, 7); ctx.fill(); }
  } else {
    // hand: palm + fingers, grasping tighter for Take
    const grasp = verb === 'take' ? 0.55 : 0.15;
    ctx.fillStyle = '#f0c49b'; ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 6, 9.5, 10.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const fx = -7.5 + i * 5, len = 13 - Math.abs(i - 1.5) * 2.2;
      ctx.save(); ctx.translate(fx, -2); ctx.rotate((i - 1.5) * 0.13 + grasp * 0.5);
      ctx.beginPath(); ctx.ellipse(0, -len / 2, 2.7, len / 2, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.save(); ctx.translate(9.5, 5); ctx.rotate(0.9 - grasp * 0.4);
    ctx.beginPath(); ctx.ellipse(0, -6, 2.8, 6.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // hover label chip
  if (hoverHotspot) {
    const text = actionLabel(world, hoverHotspot);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(text).width + 22;
    const x = Math.min(Math.max(mx - w / 2, 8), 1280 - w - 8);
    const y = my - 46 < 44 ? my + 26 : my - 46;
    ctx.fillStyle = 'rgba(13,19,40,0.88)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 28, 8); ctx.fill();
    ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#ffe9bd'; ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + 19);
  }
}

// Pulsing ring + name tag marking a usable hotspot (shot staging and
// Tab-focus both use it, so screenshots show hotspots that look usable).
export function drawHotspotTag(ctx, hotspot, t, strong) {
  const cx = hotspot.x + hotspot.w / 2, cy = hotspot.y + hotspot.h / 2;
  const pulse = 0.5 + Math.sin(t * 2.6) * 0.5;
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,140,${strong ? 0.55 + pulse * 0.4 : 0.35})`;
  ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 14;
  ctx.beginPath(); ctx.roundRect(hotspot.x + 3, hotspot.y + 3, hotspot.w - 6, hotspot.h - 6, 12); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(hotspot.label).width + 18;
  const x = Math.min(Math.max(cx - w / 2, 8), 1280 - w - 8);
  const y = Math.max(hotspot.y - 34, 44);
  ctx.fillStyle = 'rgba(13,19,40,0.85)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 25, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(232,188,98,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.textAlign = 'center';
  ctx.fillText(hotspot.label, x + w / 2, y + 17);
  ctx.restore();
}
