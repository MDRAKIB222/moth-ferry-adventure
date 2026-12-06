// dialogue.js — Old Tam remembers. Every choice Wren makes at the ferry
// (kindness, lies, bell-ringing) is written into world.flags and read back
// here, so the ferryman's lines change with what you actually did.

import { has, give, take, say, refreshObjective } from './world.js';

// A dialogue node: lines to show, then choices. Each choice returns the
// next node, or null to close. fx = { bell(), chime(), cross(), end() }.
export function tamDialogue(world, fx) {
  const f = world.flags;
  const greeting = !f.metTam
    ? "Mind the wet planks, map-mender. If it's the far shore you want, the bell calls me — when its rope holds."
    : f.liedAboutToken && !f.specsReturned
      ? "Back again. My memory's better than my eyes, Wren. I remember who pays and who performs."
      : f.specsReturned
        ? "There's my spectacles' rescuer. Sit a moment — no, you'll not sit, dawn's coming. Ask."
        : f.bellRings >= 3
          ? "Three rings on a broken rope. The river heard you. So did I. What is it?"
          : "Wren. Still on this side of the water, I see.";
  f.metTam = true;

  const choices = [];
  choices.push({
    label: '"The fleet grounds at dawn without this chart. I must cross."',
    run: () => node(
      ['Wren', 'The fleet grounds at dawn without this chart. I must cross.'],
      ['Old Tam', f.ropeFixed
        ? 'Then ring the bell true and I will row. A ferryman answers a whole note.'
        : 'Then mend my bell rope first. It frayed through Tuesday, and I lost my spectacles by the crates. Blind hands splice nothing.'],
      back(world, fx)),
  });
  if (has(world, 'spectacles')) {
    choices.push({
      label: '"Your spectacles, Tam. By the crates, under the gulls."',
      run: () => {
        take(world, 'spectacles');
        f.specsReturned = true;
        if (!f.twineGiven) { f.twineGiven = true; give(world, 'twine'); }
        refreshObjective(world); fx.chime();
        return node(
          ['Wren', 'Your spectacles, Tam. By the crates, under the gulls.'],
          ['Old Tam', 'Ha! The world has edges again. Take my waxed twine — splice the bell rope where it frayed, neat as a sailmaker. And help yourself to honeycomb off the shelf; the moths owe me rent.'],
          back(world, fx));
      },
    });
  }
  if (!f.ropeFixed && !has(world, 'spectacles') && !f.specsReturned) {
    choices.push({
      label: '"Where exactly did you lose the spectacles?"',
      run: () => node(
        ['Old Tam', 'Set them on the crates to mend a net. Gulls held a meeting. Look where the light catches, that is my advice.'],
        back(world, fx)),
    });
  }
  choices.push({
    label: '"Why do moths crowd your lantern?"',
    run: () => node(
      ['Old Tam', 'Glow-moths. They follow honey the way sailors follow a lighthouse. Smear a comb by the lantern, hold a jar open, and you carry your own dawn. The chapel arch eats every other light.'],
      back(world, fx)),
  });
  if (has(world, 'token') && !f.liedAboutToken) {
    choices.push({
      label: '"I could pay the token now, if that helps."',
      run: () => node(
        ['Old Tam', 'Fare is paid on the water, not before. Keep it warm. One token, one crossing — unless you bring me something the river values more.'],
        back(world, fx)),
    });
    choices.push({
      label: '"I already paid yesterday, remember?"  (lie)',
      run: () => {
        f.liedAboutToken = true; fx.thud();
        return node(
          ['Wren', 'I already paid yesterday, remember?'],
          ['Old Tam', 'Yesterday you were mending charts in Millow and I was mending nets here. I remember crossings, Wren. Every one. Do not spend my trust; you will want it at dawn.'],
          back(world, fx));
      },
    });
  }
  if (f.liedAboutToken && !f.specsReturned) {
    choices.push({
      label: '"I am sorry I lied about the token."',
      run: () => {
        f.liedAboutToken = false; fx.chime();
        return node(
          ['Old Tam', 'Hm. An apology before dawn is worth half a token. Find my spectacles and we will call the ledger clean.'],
          back(world, fx));
      },
    });
  }
  choices.push({ label: '"I will see to the rope."  (leave)', run: () => null });

  return node(['Old Tam', greeting], choices);
}

function node(...parts) {
  const lines = parts.filter(p => Array.isArray(p) && typeof p[0] === 'string');
  const choices = parts.find(p => Array.isArray(p) && p.length && typeof p[0] === 'object') || [];
  return { lines, choices };
}

function back(world, fx) {
  return [{ label: 'Ask something else…', run: () => tamDialogue(world, fx) },
          { label: '(leave)', run: () => null }];
}

// The crossing bargain, struck on the dock when the true bell rings.
// What Tam accepts depends on what he remembers about Wren.
export function crossingDialogue(world, fx) {
  const f = world.flags;
  const open = f.liedAboutToken
    ? 'A true note at last. But I remember the token that never was, Wren. Fare first, then oars.'
    : f.specsReturned
      ? 'A true note, and my spectacles on my nose to hear it by. Step aboard. How do we settle the fare?'
      : 'A true note. Step aboard, map-mender. How do we settle the fare?';
  const choices = [];
  if (has(world, 'token')) {
    choices.push({
      label: 'Pay the brass token — exact fare.',
      run: () => { take(world, 'token'); f.paidToken = true; f.ending = 'fare'; fx.cross(); return null; },
    });
  }
  if (has(world, 'jarFull')) {
    choices.push({
      label: 'Offer the jar of glow-moths for his lantern.',
      run: () => {
        take(world, 'jarFull'); f.ending = 'light'; fx.cross();
        say(world, 'Old Tam', 'Light for a crossing. The river approves of that arithmetic.', 5);
        return null;
      },
    });
  }
  if (f.specsReturned && !f.liedAboutToken) {
    choices.push({
      label: '"Row me for the spectacles, and the story."',
      run: () => {
        f.ending = 'kindness'; fx.cross();
        say(world, 'Old Tam', 'For the spectacles, then. And you will tell it properly, with the gulls.', 5);
        return null;
      },
    });
  }
  choices.push({
    label: '"Not yet — I have things to finish here."',
    run: () => { say(world, 'Old Tam', 'The bell will keep. Dawn will not.', 3.6); return null; },
  });
  return node(['Old Tam', open], choices);
}

// The last words of the game, chosen by everything Tam remembers.
export function endingLines(world) {
  const f = world.flags;
  const fare = f.ending === 'fare'
    ? 'Tam pockets the token and rows home whistling.'
    : f.ending === 'light'
      ? 'On the water behind you, a jar of moths lights Tam home like a second moon.'
      : 'Tam rows home still laughing about the gulls.';
  const bell = f.bellRings >= 3
    ? ' Somewhere below, a ferryman counts your three false rings and forgives two of them.'
    : '';
  return [
    'The chapel bell takes the chart, the tide, and the dawn in one breath.',
    'Out on the Sorn the fleet turns with the water — every sail reading true.',
    fare + bell,
  ];
}
