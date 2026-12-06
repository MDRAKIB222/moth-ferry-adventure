// main.js — The Moth Ferry. Input, walking, verb-and-hotspot interactions,
// dialogue presentation, and the frame loop. Story truth lives in world.js,
// painting in scenes.js, Tam's memory in dialogue.js.

import { newWorld, has, give, take, say, refreshObjective, ITEMS, SCENE_TOP, SCENE_BOT, STRIP_TOP } from './world.js';
import { paintScene, HOTSPOTS } from './scenes.js';
import { drawWren, drawTam } from './actors.js';
import { tamDialogue, crossingDialogue, endingLines } from './dialogue.js';
import { drawStrip, stripHit, roundRect, VERBS } from './inventory.js';
import { drawCursor, drawHotspotTag } from './cursor.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let world = newWorld();
world.tags = [];
world.mouse = { x: 640, y: 240 };
let pending = null;        // action to run when Wren arrives
let focusIdx = -1;         // Tab-focused hotspot
let keys = {};
let lastStepPhase = 0;

const fx = {
  bell: () => sfx.bellTrue(),
  chime: () => sfx.chime(),
  thud: () => sfx.thud(),
  cross() {
    const f = world.flags;
    f.crossed = true; f.tamAtDock = false;
    world.scene = 'chapel';
    world.wren.x = 300; world.wren.tx = 300; world.wren.face = 1;
    sfx.splash();
    say(world, 'Old Tam', 'Far shore. Chapel arch ahead — mind the dark, it minds you back.', 5);
    refreshObjective(world);
  },
};

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) applyShot(world, shotName, fx);
refreshObjective(world);

// ------------------------------------------------------------- interaction
function line(who, text) { say(world, who, text); }

function interact(hotspot) {
  const f = world.flags, verb = world.verb, id = hotspot.id;
  if (world.selected) return useItemOn(world.selected, hotspot);
  const W = (text) => line('Wren', text);

  if (world.scene === 'dock') {
    if (id === 'crates') {
      if (!f.specsFound && verb !== 'look' && verb !== 'talk') {
        f.specsFound = true; give(world, 'spectacles'); sfx.pickup();
        W("Spectacles! One lens cracked, both arms bent. Tam's, beyond doubt.");
      } else if (!f.specsFound) W('Crates of lamp oil and salt. Something glints between them — spectacles?');
      else W('Lamp oil, salt, and one very smug gull feather.');
      refreshObjective(world);
    } else if (id === 'lantern') {
      if (verb === 'use' && f.honeySmeared && has(world, 'jar') && !f.mothsCaught) catchMoths();
      else if (verb === 'take') W('The post is bolted to the dock. The moths are negotiable; the post is not.');
      else W(f.mothsCaught ? 'The lantern burns lonelier now. The moths ride with me.'
        : 'Glow-moths, drunk on lamplight. Tam says they follow honey anywhere.');
    } else if (id === 'bell') {
      if (verb === 'look') {
        f.bellSeen = true; refreshObjective(world);
        W(f.ropeFixed ? 'Spliced neat with waxed twine. It will sing true now.'
                      : 'The rope frayed through — a stub and whiskers. No true note from this.');
      } else if (verb === 'use' || verb === 'take') {
        if (f.ropeFixed) {
          sfx.bellTrue(); f.tamAtDock = true;
          world.dialogue = crossingDialogue(world, fx);
        } else {
          f.bellRings++; sfx.bellBroken();
          W(f.bellRings >= 3 ? 'Clunk. From the hut, Tam shouts something unprintable about counting.'
            : f.bellRings === 2 ? 'Clunk. The stub swings. The river is unimpressed.'
            : 'Clunk. A frayed rope rings no ferry.');
        }
      } else W('Talking to bells is how ferrymen are made, probably.');
    } else if (id === 'boat') {
      if (verb === 'use') W(f.ropeFixed ? 'Ring the bell and Tam rows. Those are the rules of the river.'
                                        : 'Tam rows, not me. And Tam answers the bell — when its rope holds.');
      else W("Tam's rowboat: tar, patience, and a lantern at the prow. It has crossed ten thousand dawns.");
    } else if (id === 'river') {
      if (verb === 'use') { sfx.splash(); W('Cold enough to keep secrets. The tide is turning under it.'); }
      else W('The River Sorn, wide as a held breath. The fleet waits on its tide.');
    } else if (id === 'hutdoor') {
      if (verb === 'look') W("The ferryman's hut. Warm window, woodsmoke, and Old Tam inside.");
      else enterScene('hut', 220);
    }
  }

  else if (world.scene === 'hut') {
    if (id === 'door') {
      if (verb === 'look') W('Back to the dock, the bell, and the coming dawn.');
      else enterScene('dock', 1030);
    } else if (id === 'stove') {
      W(verb === 'take' ? 'The kettle stays. Tam counts kettles too.'
        : 'An iron stove, a singing kettle, and Tam\'s whole philosophy: keep the fire, keep the river.');
    } else if (id === 'chart') {
      W('The twin of my chart — same tides, older ink. Someone circled the chapel arch in red, years ago.');
    } else if (id === 'tam') {
      if (verb === 'look') W(f.specsReturned
        ? 'Old Tam, spectacles restored, beard like river foam. He remembers everything. Everything.'
        : 'Old Tam the ferryman, squinting at a world gone soft at the edges.');
      else { world.dialogue = tamDialogue(world, fx); sfx.tick(); }
    } else if (id === 'shelf') {
      if (verb === 'look') W(f.honeyTaken ? 'Pickles, plums, and a honey-shaped absence.'
                                          : 'Pickles, plums — and a honeycomb, still warm. Moths would cross the river for that.');
      else if (!f.honeyTaken) {
        if (f.specsReturned) {
          f.honeyTaken = true; give(world, 'honey'); sfx.pickup();
          W('Honeycomb, with Tam\'s blessing. Smear it by the lantern and hold the jar open.');
        } else {
          line('Old Tam', 'Hands off the shelf, map-mender. Earn your honey.');
          sfx.thud();
        }
      } else W('The shelf has given what it had.');
      refreshObjective(world);
    }
  }

  else if (world.scene === 'chapel') {
    if (id === 'sluice') {
      if (verb === 'use') { sfx.creak(); W('The sluice wheel groans a quarter-turn and thinks better of it. The fleet needs the chart, not my engineering.'); }
      else W('The mill-race sluice. Half the valley\'s water argues through here at dawn.');
    } else if (id === 'arch') {
      if (f.archLit) W('Moths drift in the yew arch like slow green snow. The dark has retired.');
      else if (verb === 'use' && has(world, 'jarFull')) lightArch();
      else W('A tunnel of yew so dark it has weight. No lantern survives it — Tam said only moths know the way.');
    } else if (id === 'font') {
      if (!f.archLit) W('A stone font, black water, blacker bottom. I cannot see what sleeps in it. Light first.');
      else if (!f.keyFound && verb !== 'look') {
        f.keyFound = true; give(world, 'key'); sfx.pickup();
        W('A silver key in the font water, cold as the river. The chapel keeps its spare where only moth-light looks.');
        refreshObjective(world);
      } else W('Font water, moth reflections, and my own face looking relieved.');
    } else if (id === 'chapel') {
      if (f.chapelOpen) deliverChart();
      else if (verb === 'use' && has(world, 'key')) unlockChapel();
      else W('The chapel door: oak, iron, and a silver lock. Inside, a bell-ringer who needs this chart before dawn.');
    } else if (id === 'tower') {
      W('The chapel bell, waiting for the chart to tell it when. One true note and the fleet turns with the tide.');
    }
  }
}

function useItemOn(item, hotspot) {
  const f = world.flags, id = hotspot.id;
  const W = (text) => line('Wren', text);
  world.selected = null;
  if (item === 'twine' && id === 'bell') {
    take(world, 'twine'); f.ropeFixed = true; sfx.chime();
    W('Over, under, waxed and neat. The bell rope is whole. Ring it, and Tam must answer.');
    refreshObjective(world);
  } else if (item === 'honey' && id === 'lantern') {
    take(world, 'honey'); f.honeySmeared = true; sfx.tick();
    W('Honey smeared on the lantern post. The moths are already holding a meeting about it. Now — the jar.');
  } else if (item === 'jar' && id === 'lantern') {
    if (f.honeySmeared && !f.mothsCaught) catchMoths();
    else W('The moths scatter from an empty jar. They want a reason. Honey, Tam said.');
  } else if (item === 'jarFull' && id === 'arch') {
    lightArch();
  } else if (item === 'key' && id === 'chapel') {
    unlockChapel();
  } else if (item === 'chart' && id === 'chapel') {
    if (f.chapelOpen) deliverChart();
    else W('Chart first needs an open door. Silver lock, silver key — somewhere.');
  } else if (item === 'spectacles' && id === 'tam') {
    world.dialogue = tamDialogue(world, fx);
  } else if (item === 'token' && (id === 'tam' || id === 'boat')) {
    W('Fare is paid on the water, Tam says. Ring the true bell first.');
  } else if (item === 'honey' && id === 'tam') {
    line('Old Tam', 'Keep your honey, Wren. The moths are the ones with the sweet tooth.');
  } else {
    W(`The ${ITEMS[item].name} has no opinion about the ${hotspot.label}.`);
  }
}

function catchMoths() {
  const f = world.flags;
  take(world, 'jar'); give(world, 'jarFull'); f.mothsCaught = true; sfx.chime();
  line('Wren', 'In they drift, one by one, until the jar hums green-gold. A lantern that forgives.');
  refreshObjective(world);
}

function lightArch() {
  const f = world.flags;
  f.archLit = true; sfx.chime();
  line('Wren', 'The moths pour out and take the arch apart, shadow by shadow. Something glints in the font.');
  refreshObjective(world);
}

function unlockChapel() {
  const f = world.flags;
  if (!has(world, 'key')) { line('Wren', 'Locked. Silver lock, and I hold no silver key.'); return; }
  f.chapelOpen = true; sfx.creak(); sfx.chime();
  line('Wren', 'The silver key turns like it was oiled yesterday. Warm light, and the bell-ringer stirring.');
  refreshObjective(world);
}

function deliverChart() {
  const f = world.flags;
  take(world, 'chart'); f.chartDelivered = true;
  world.scene = 'ending';
  world.wren.x = 640; world.wren.tx = 640; world.wren.face = -1;
  sfx.dawn(); sfx.bellTrue();
  refreshObjective(world);
}

function enterScene(scene, x) {
  world.scene = scene;
  world.wren.x = x; world.wren.tx = x;
  world.wren.face = scene === 'hut' ? 1 : -1;
  focusIdx = -1;
  sfx.creak();
}

// ------------------------------------------------------------- input
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * 1280 / r.width,
    y: (e.clientY - r.top) * 480 / r.height,
  };
}

function hotspotAt(x, y) {
  return (HOTSPOTS[world.scene] || []).find(h =>
    x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || null;
}

canvas.addEventListener('mousemove', (e) => { world.mouse = toGame(e); });
canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault(); ensureAudio();
  const order = VERBS.map(v => v.id);
  world.verb = order[(order.indexOf(world.verb) + 1) % order.length];
  world.selected = null; sfx.tick();
});

canvas.addEventListener('mousedown', (e) => {
  ensureAudio();
  if (e.button !== 0) return;
  const { x, y } = toGame(e);
  world.mouse = { x, y };
  if (world.scene === 'ending') { restart(); return; }
  // dialogue choices first
  if (world.dialogue) {
    const rows = choiceRows();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        sfx.tick();
        world.dialogue = world.dialogue.choices[i].run() || null;
        refreshObjective(world);
        return;
      }
    }
    return; // clicks elsewhere wait for a choice
  }
  const strip = stripHit(world, x, y);
  if (strip) {
    if (strip.kind === 'verb') { world.verb = strip.verb; world.selected = null; sfx.tick(); }
    else if (strip.kind === 'item') {
      world.selected = world.selected === strip.item ? null : strip.item;
      line('Wren', ITEMS[strip.item].hint);
      sfx.tick();
    }
    return;
  }
  const hs = hotspotAt(x, y);
  if (hs) {
    world.wren.tx = hs.walkX;
    pending = () => interact(hs);
  } else if (y > SCENE_TOP && y < SCENE_BOT) {
    world.wren.tx = Math.min(Math.max(x, 60), 1220);
    pending = null;
  }
});

window.addEventListener('keydown', (e) => {
  ensureAudio();
  keys[e.key] = true;
  if (e.key === 'Tab') {
    e.preventDefault();
    const list = HOTSPOTS[world.scene] || [];
    focusIdx = list.length ? (focusIdx + 1) % list.length : -1;
    sfx.tick();
  } else if (e.key === 'Enter' && focusIdx >= 0 && !world.dialogue) {
    const hs = HOTSPOTS[world.scene][focusIdx];
    world.wren.tx = hs.walkX; pending = () => interact(hs);
  } else if (e.key === 'Escape') {
    world.selected = null;
  } else {
    const v = VERBS.find(v => v.key.toLowerCase() === e.key.toLowerCase());
    if (v) { world.verb = v.id; world.selected = null; }
    if (world.dialogue && /^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (world.dialogue.choices[i]) {
        world.dialogue = world.dialogue.choices[i].run() || null;
        refreshObjective(world);
      }
    }
  }
});
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

function restart() {
  const tags = world.tags, mouse = world.mouse;
  world = newWorld(); world.tags = tags; world.mouse = mouse;
  pending = null; focusIdx = -1;
  refreshObjective(world);
}

// ------------------------------------------------------------- presentation
function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    if (ctx.measureText(cur + ' ' + w).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawTopBar() {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_TOP);
  g.addColorStop(0, '#141d3d'); g.addColorStop(1, '#0e1530');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, SCENE_TOP);
  ctx.fillStyle = '#e8bc62'; ctx.fillRect(0, SCENE_TOP - 2, 1280, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE MOTH FERRY', 18, 24);
  ctx.fillStyle = '#a9bce0'; ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText(world.objective, 212, 24);
  const place = { dock: 'the dock', hut: "Tam's hut", chapel: 'far shore', ending: 'dawn' }[world.scene];
  ctx.textAlign = 'right'; ctx.fillStyle = '#7d94c8'; ctx.font = '13px Georgia, serif';
  ctx.fillText(place + ' · 3 scenes · 2 puzzle chains · 1 ferryman who remembers', 1262, 24);
}

const SPEAKER_COL = { Wren: '#7fe0d8', 'Old Tam': '#ffc98a' };

function drawSay() {
  if (!world.say || world.t > world.say.until || world.dialogue) return;
  const { who, text } = world.say;
  ctx.font = '17px Georgia, serif';
  const lines = wrap(ctx, text, 760);
  const w = Math.min(820, Math.max(...lines.map(l => ctx.measureText(l).width)) + 120);
  const h = 34 + lines.length * 22;
  const x = 640 - w / 2, y = SCENE_BOT - h - 12;
  ctx.fillStyle = 'rgba(10,15,34,0.88)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = SPEAKER_COL[who] || '#e8bc62'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = SPEAKER_COL[who] || '#ffe9bd'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(who, x + 18, y + 24);
  ctx.fillStyle = '#f2ecd8'; ctx.font = '17px Georgia, serif';
  lines.forEach((l, i) => ctx.fillText(l, x + 18, y + 48 + i * 22 - (lines.length > 1 ? 2 : 6)));
}

function choiceRows() {
  if (!world.dialogue) return [];
  const n = world.dialogue.choices.length;
  const rowH = 27, totalH = n * rowH + 14;
  const y0 = SCENE_BOT - totalH - 8;
  return world.dialogue.choices.map((c, i) => ({
    x: 300, y: y0 + 7 + i * rowH, w: 680, h: rowH - 5,
  }));
}

function drawDialogue() {
  if (!world.dialogue) return;
  const { lines } = world.dialogue;
  // spoken lines panel
  ctx.font = '16.5px Georgia, serif';
  const wrapped = lines.flatMap(([who, text]) =>
    wrap(ctx, text, 700).map((l, i) => ({ who: i === 0 ? who : '', text: l })));
  const lh = 21, panelH = wrapped.length * lh + 22;
  const rows = choiceRows();
  const panelY = 46; // spoken lines ride at the top so the scene stays visible
  ctx.fillStyle = 'rgba(10,15,34,0.9)';
  roundRect(ctx, 270, panelY, 740, panelH, 12); ctx.fill();
  ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 2;
  roundRect(ctx, 270, panelY, 740, panelH, 12); ctx.stroke();
  ctx.textAlign = 'left';
  wrapped.forEach((l, i) => {
    if (l.who) {
      ctx.fillStyle = SPEAKER_COL[l.who] || '#ffe9bd';
      ctx.font = 'bold 14.5px Georgia, serif';
      ctx.fillText(l.who, 292, panelY + 26 + i * lh);
    }
    ctx.fillStyle = '#f2ecd8'; ctx.font = '16.5px Georgia, serif';
    ctx.fillText(l.text, 392, panelY + 26 + i * lh);
  });
  // choices
  rows.forEach((r, i) => {
    const hover = world.mouse.x >= r.x && world.mouse.x < r.x + r.w &&
                  world.mouse.y >= r.y && world.mouse.y < r.y + r.h;
    ctx.fillStyle = hover ? '#e0652f' : 'rgba(26,36,68,0.92)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = hover ? '#ffb27a' : '#46598c'; ctx.lineWidth = 1.8;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    ctx.fillStyle = hover ? '#fff3e2' : '#dbe4fa';
    ctx.font = '15.5px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}.  ${world.dialogue.choices[i].label}`, r.x + 16, r.y + 17);
  });
}

function drawToast() {
  if (!world.toast || world.t > world.toast.until) return;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(world.toast.text).width + 36;
  ctx.fillStyle = 'rgba(61,44,20,0.92)';
  roundRect(ctx, 640 - w / 2, 48, w, 32, 16); ctx.fill();
  ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 2;
  roundRect(ctx, 640 - w / 2, 48, w, 32, 16); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.textAlign = 'center';
  ctx.fillText(world.toast.text, 640, 69);
}

function drawEnding() {
  const lines = endingLines(world);
  ctx.fillStyle = 'rgba(10,15,34,0.82)';
  roundRect(ctx, 240, 84, 800, 168, 16); ctx.fill();
  ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 2.4;
  roundRect(ctx, 240, 84, 800, 168, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('THE MOTH FERRY', 640, 128);
  ctx.fillStyle = '#f2ecd8'; ctx.font = '16.5px Georgia, serif';
  const wrapped = lines.flatMap(l => wrap(ctx, l, 730));
  wrapped.forEach((l, i) => ctx.fillText(l, 640, 160 + i * 23));
  ctx.fillStyle = '#a9bce0'; ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('— the end · click to cross again —', 640, 160 + wrapped.length * 23 + 12);
}

// ------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  world.t += dt;
  const wren = world.wren;
  if (!world.dialogue && world.scene !== 'ending') {
    if (keys.ArrowLeft || keys.a) { wren.tx = Math.max(60, wren.x - 260 * dt); pending = null; }
    if (keys.ArrowRight || keys.d) { wren.tx = Math.min(1220, wren.x + 260 * dt); pending = null; }
  }
  const dx = wren.tx - wren.x;
  wren.walking = Math.abs(dx) > 3;
  if (wren.walking) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
    wren.x += step; wren.face = Math.sign(dx);
    wren.phase += dt * 11;
    if (Math.floor(wren.phase / Math.PI) !== Math.floor(lastStepPhase / Math.PI)) sfx.step();
    lastStepPhase = wren.phase;
  } else if (pending) {
    const run = pending; pending = null; run();
  }

  paintScene(ctx, world);
  if (world.scene === 'dock' && world.flags.tamAtDock) drawTam(ctx, 812, 358, world.t, 1.02, false);
  drawWren(ctx, wren.x, world.scene === 'ending' ? 402 : 358, wren.face, wren.phase, wren.walking, world.t, 1.04);

  const hover = world.dialogue ? null : hotspotAt(world.mouse.x, world.mouse.y);
  for (const id of world.tags || []) {
    const hs = (HOTSPOTS[world.scene] || []).find(h => h.id === id);
    if (hs) drawHotspotTag(ctx, hs, world.t, true);
  }
  if (focusIdx >= 0 && HOTSPOTS[world.scene]?.[focusIdx]) {
    drawHotspotTag(ctx, HOTSPOTS[world.scene][focusIdx], world.t, true);
  } else if (hover && !(world.tags || []).includes(hover.id)) {
    drawHotspotTag(ctx, hover, world.t, false);
  }

  drawTopBar();
  drawSay();
  drawDialogue();
  if (world.scene === 'ending') drawEnding();
  drawToast();
  const stripHover = stripHit(world, world.mouse.x, world.mouse.y);
  drawStrip(ctx, world, stripHover?.kind === 'item' ? stripHover.item : null);
  drawCursor(ctx, world, world.mouse.x, world.mouse.y, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
