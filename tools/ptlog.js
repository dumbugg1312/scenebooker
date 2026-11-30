#!/usr/bin/env node
'use strict';
// tools/ptlog.js — sum up playtest behaviour logs written by tools/playtest.js (PT_LOG=...).
//   node tools/ptlog.js design/playtest/runs/*.jsonl         one block per run, then a table across runs
//   node tools/ptlog.js --json design/playtest/runs/*.jsonl  the same numbers as JSON
// What it counts (behaviour, not opinion):
//   presses      clicks + typing + keys
//   dead         presses after which the screen text did not change (the press did nothing the player could see)
//   covered      presses on something the driver saw as covered by something else
//   greyed       presses on something greyed out
//   missing      presses on a number that was not on screen any more
//   looks/press  how often the player looked again without acting (re-reading, lost)
//   repeats      the same label pressed 3+ times in a row on the same screen (stuck in a loop)
//   screens      each screen in order of first visit, with presses and minutes spent there
//   days         first and last game day seen, and presses per game day
//   notes        the player's own notes by kind (SURPRISE, PATIENCE, NEXT, QUIT, FUN...), with screen and game day
//   fun curve    WANT: 0-3 notes in order, their average, CHOICE / CHORE / WISH counts, and WANT by screen across runs
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), asJson = args.includes('--json');
const files = args.filter(a => a !== '--json');
if (!files.length) { console.log('usage: node tools/ptlog.js [--json] FILE.jsonl ...'); process.exit(0); }

function sum(file) {
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  const presses = rows.filter(r => r.cmd === 'click' || r.cmd === 'type' || r.cmd === 'key');
  const looks = rows.filter(r => r.cmd === 'look' || r.cmd === 'wait').length;
  const screens = [], byScreen = {};
  rows.forEach((r, i) => {
    const s = r.route || '?';
    if (!byScreen[s]) { byScreen[s] = { screen: s, presses: 0, dead: 0, ms: 0 }; screens.push(byScreen[s]); }
    if (r.cmd === 'click' || r.cmd === 'type' || r.cmd === 'key') { byScreen[s].presses++; if (r.changed === false) byScreen[s].dead++; }
    if (i + 1 < rows.length) byScreen[s].ms += Math.min(5 * 60000, rows[i + 1].t - r.t); // cap idle gaps at 5 min
  });
  let repeats = 0, run = 1;
  for (let i = 1; i < presses.length; i++) {
    const a = presses[i - 1], b = presses[i];
    if (a.label && a.label === b.label && a.route === b.route) { run++; if (run === 3) repeats++; } else run = 1;
  }
  const days = rows.map(r => r.day).filter(d => typeof d === 'number');
  const errs = rows.filter(r => r.errors).map(r => r.errors);
  const notes = rows.filter(r => r.cmd === 'note' && r.text).map(r => ({ kind: ((r.text.match(/^([A-Z+]+):/) || [])[1] || 'NOTE'), where: (r.route || '?') + (typeof r.day === 'number' ? ' d' + r.day : ''), text: r.text }));
  const kinds = {}; notes.forEach(x => { kinds[x.kind] = (kinds[x.kind] || 0) + 1; });
  const expects = presses.filter(r => r.expect).length;
  // fun pulse: WANT: 0-3 notes in order (0 = would close the tab ... 3 = one more night), and choices against chores
  const wants = notes.filter(x => x.kind === 'WANT').map(x => ({ where: x.where, v: +((x.text.match(/^WANT:\s*([0-3])/) || [])[1]) })).filter(x => !isNaN(x.v));
  const wantAvg = wants.length ? +(wants.reduce((a, x) => a + x.v, 0) / wants.length).toFixed(2) : null;
  const deadList = presses.filter(r => r.changed === false).map(r => (r.route || '?') + ': ' + (r.label || r.key || r.cmd));
  return {
    run: path.basename(file, '.jsonl'), presses: presses.length,
    dead: presses.filter(r => r.changed === false).length,
    covered: presses.filter(r => r.covered).length, greyed: presses.filter(r => r.greyed).length,
    missing: presses.filter(r => r.missing).length,
    looksPerPress: presses.length ? +(looks / presses.length).toFixed(2) : looks, repeats,
    minutes: rows.length > 1 ? Math.round((rows[rows.length - 1].t - rows[0].t) / 60000) : 0,
    firstDay: days.length ? days[0] : null, lastDay: days.length ? days[days.length - 1] : null,
    pressesPerDay: days.length && days[days.length - 1] > days[0] ? +(presses.length / (days[days.length - 1] - days[0])).toFixed(1) : null,
    screens: screens.map(s => ({ screen: s.screen, presses: s.presses, dead: s.dead, min: +(s.ms / 60000).toFixed(1) })),
    deadPresses: deadList.slice(0, 40), errors: errs.slice(0, 10),
    expects, noteKinds: kinds, notes, wants, wantAvg
  };
}

const all = files.map(sum);
if (asJson) { console.log(JSON.stringify(all, null, 2)); process.exit(0); }
all.forEach(r => {
  console.log('## ' + r.run);
  console.log(`presses ${r.presses} · dead ${r.dead} · covered ${r.covered} · greyed ${r.greyed} · missing ${r.missing} · looks/press ${r.looksPerPress} · loops ${r.repeats} · ${r.minutes} min · game days ${r.firstDay}→${r.lastDay} (${r.pressesPerDay == null ? '-' : r.pressesPerDay} presses/day)`);
  console.log('screens: ' + r.screens.map(s => `${s.screen} ${s.presses}p/${s.dead}d/${s.min}m`).join(' · '));
  if (r.deadPresses.length) console.log('dead presses: ' + r.deadPresses.join(' | '));
  if (r.errors.length) console.log('errors: ' + r.errors.join(' | '));
  console.log('notes: ' + (Object.keys(r.noteKinds).map(k => k + ' ' + r.noteKinds[k]).join(' · ') || 'none') + ` · presses with an expectation ${r.expects}/${r.presses}`);
  if (r.wants.length) console.log('fun curve (WANT 0-3): ' + r.wants.map(w => w.v + '@' + w.where).join(' → ') + ' · avg ' + r.wantAvg + ` · choices ${r.noteKinds.CHOICE || 0} · chores ${r.noteKinds.CHORE || 0} · wishes ${r.noteKinds.WISH || 0}`);
  r.notes.forEach(x => console.log('  - [' + x.where + '] ' + x.text.slice(0, 240)));
  console.log('');
});
if (all.length > 1) {
  console.log('| run | presses | dead | covered | greyed | loops | days | surprise | patience | quit | want avg | choices | chores | wishes |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  all.forEach(r => console.log(`| ${r.run} | ${r.presses} | ${r.dead} | ${r.covered} | ${r.greyed} | ${r.repeats} | ${r.firstDay}→${r.lastDay} | ${r.noteKinds.SURPRISE || 0} | ${r.noteKinds.PATIENCE || 0} | ${r.noteKinds.QUIT ? 'yes' : '-'} | ${r.wantAvg == null ? '-' : r.wantAvg} | ${r.noteKinds.CHOICE || 0} | ${r.noteKinds.CHORE || 0} | ${r.noteKinds.WISH || 0} |`));
  // the fun pulse by screen, across every run: where people want to keep going and where they sag
  const by = {}; all.forEach(r => r.wants.forEach(w => { const k = w.where.split(' ')[0]; (by[k] = by[k] || []).push(w.v); }));
  const ks = Object.keys(by);
  if (ks.length) { console.log('\nWANT by screen (all runs): ' + ks.map(k => k + ' ' + (by[k].reduce((a, v) => a + v, 0) / by[k].length).toFixed(1) + ' (n' + by[k].length + ')').join(' · ')); }
}
