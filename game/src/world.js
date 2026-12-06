// world.js — story state for The Moth Ferry: scenes, flags Tam remembers,
// inventory, objectives. One clear job: what is true in the story right now.

export const W = 1280, H = 480;
export const SCENE_TOP = 36, SCENE_BOT = 404;      // painted scene band
export const STRIP_TOP = 404;                      // inventory strip band

export const ITEMS = {
  chart:      { name: 'mended tide-chart', hint: 'For the chapel bell-ringer, before dawn.' },
  token:      { name: 'brass ferry token', hint: 'One crossing, exact fare. Tam counts.' },
  jar:        { name: 'empty moth jar',    hint: 'Punched lid. Moths approve of honey.' },
  jarFull:    { name: 'jar of glow-moths', hint: 'A lantern that hums and forgives.' },
  spectacles: { name: "Tam's spectacles",  hint: 'One lens cracked, both arms bent.' },
  twine:      { name: 'waxed twine',       hint: 'For splicing a bell rope, Tam says.' },
  honey:      { name: 'honeycomb',         hint: 'Still warm from the hut shelf.' },
  key:        { name: 'silver chapel key', hint: 'Cold as river water. Smells of stone.' },
};

export function newWorld() {
  return {
    scene: 'dock',                 // dock | hut | chapel | ending
    verb: 'look',                  // look | use | talk | take
    selected: null,                // inventory item id held on the cursor
    inventory: ['chart', 'token', 'jar'],
    flags: {
      metTam: false,               // spoken to the ferryman
      bellSeen: false,             // examined the frayed bell rope
      bellRings: 0,                // times the broken bell was rung anyway
      specsFound: false,
      specsReturned: false,        // Tam remembers this kindness
      liedAboutToken: false,       // Tam remembers this too
      twineGiven: false,
      ropeFixed: false,
      honeyTaken: false,
      honeySmeared: false,
      mothsCaught: false,
      crossed: false,              // Tam rowed Wren to the far shore
      paidToken: false,
      archLit: false,
      keyFound: false,
      chapelOpen: false,
      chartDelivered: false,
      ending: null,                // 'fare' | 'light' | 'bell'
    },
    wren: { x: 430, y: 356, tx: 430, face: 1, walking: false, phase: 0 },
    say: null,                     // {who, text, until} floating dialogue line
    dialogue: null,                // active choice list from dialogue.js
    objective: 'Cross the River Sorn before dawn. The ferry bell is by the dock.',
    toast: null,                   // {text, until} small banner (item gained etc.)
    t: 0,
  };
}

export function has(world, item) { return world.inventory.includes(item); }

export function give(world, item) {
  if (!has(world, item)) world.inventory.push(item);
  world.toast = { text: 'Taken: ' + ITEMS[item].name, until: world.t + 2.6 };
}

export function take(world, item) {
  world.inventory = world.inventory.filter(i => i !== item);
  if (world.selected === item) world.selected = null;
}

export function say(world, who, text, secs = 4.2) {
  world.say = { who, text, until: world.t + secs };
}

// The objective line always names the next story step, never a shopping list.
export function refreshObjective(world) {
  const f = world.flags;
  world.objective =
    f.chartDelivered ? 'Dawn. The fleet reads the tide and lives.' :
    f.chapelOpen     ? 'Deliver the mended tide-chart inside the chapel.' :
    f.keyFound       ? 'Unlock the chapel door with the silver key.' :
    f.crossed        ? (f.mothsCaught ? 'The chapel arch is pitch dark. Your moths know the way.'
                                       : 'The chapel arch is pitch dark, and you brought no light.') :
    f.ropeFixed      ? 'Ring the ferry bell. Tam rows for a true note.' :
    f.twineGiven     ? 'Splice the bell rope with the waxed twine.' :
    f.specsReturned  ? 'Tam can see again. Ask him about the bell rope.' :
    f.specsFound     ? "Return Tam's spectacles. He is in the hut." :
    f.metTam         ? 'Tam lost his spectacles near the dock crates. Find them.' :
    f.bellSeen       ? 'The bell rope is frayed through. Ask in the hut.' :
                       'Cross the River Sorn before dawn. The ferry bell is by the dock.';
}
