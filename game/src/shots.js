// shots.js — screenshot staging (?shot=cover|ferryman|chapel|ending).
// Each shot is a real game state reached through the game's own systems:
// cover carries scene + character + three tagged hotspots + dialogue +
// inventory at a glance; the rest prove depth (memory, light, dawn).

import { say, refreshObjective } from './world.js';
import { tamDialogue } from './dialogue.js';

export function applyShot(world, name, fx) {
  world.t = 12.4;
  if (name === 'cover') {
    world.scene = 'dock';
    world.verb = 'use';
    world.inventory = ['chart', 'token', 'jar'];
    world.flags.bellSeen = true;
    world.wren.x = 500; world.wren.tx = 500; world.wren.face = 1;
    say(world, 'Wren', "Bell rope's frayed, dawn is coming, and the fleet can't read the tide without this chart.", 999);
    world.tags = ['bell', 'lantern', 'crates'];
    world.mouse = { x: 712, y: 176 };
  } else if (name === 'ferryman') {
    world.scene = 'hut';
    world.verb = 'talk';
    world.inventory = ['chart', 'token', 'jar', 'twine'];
    Object.assign(world.flags, {
      metTam: true, bellSeen: true, specsFound: true, specsReturned: true,
      twineGiven: true, bellRings: 3,
    });
    world.wren.x = 560; world.wren.tx = 560; world.wren.face = 1;
    world.dialogue = tamDialogue(world, fx);
    world.tags = ['tam', 'shelf', 'stove'];
    world.mouse = { x: 648, y: 206 };
  } else if (name === 'chapel') {
    world.scene = 'chapel';
    world.verb = 'use';
    world.inventory = ['chart', 'jarFull', 'key'];
    Object.assign(world.flags, {
      metTam: true, specsReturned: true, ropeFixed: true, mothsCaught: true,
      crossed: true, archLit: true, keyFound: true, ending: 'fare',
    });
    world.wren.x = 700; world.wren.tx = 700; world.wren.face = 1;
    say(world, 'Wren', 'The moths lit the arch, the font kept the key. One door between the fleet and dawn.', 999);
    world.tags = ['arch', 'font', 'chapel'];
    world.mouse = { x: 1012, y: 300 };
  } else if (name === 'ending') {
    world.scene = 'ending';
    world.inventory = ['jar'];
    Object.assign(world.flags, {
      crossed: true, archLit: true, keyFound: true, chapelOpen: true,
      chartDelivered: true, ending: 'light', bellRings: 3,
    });
    world.wren.x = 640; world.wren.tx = 640; world.wren.face = -1;
    world.tags = [];
    world.mouse = { x: 1090, y: 116 };
  }
  refreshObjective(world);
  return world;
}
