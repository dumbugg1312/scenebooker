'use strict';
// afterwork.test — booking happens after work, never before (the booker, 2026-11-28). On a work day nothing goes on the
// clock before the evening, a reply that lands in the morning waits for the evening, and Week.schedule says which days
// of the week ahead are worked (the clock's SCHEDULE card).
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Week', 'Game'], 'after work')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const game = seed => H.newGame(SB, { seed: seed, tutorial: false });

  H.section(t, 'nothing before work', () => {
    const s = game('aw-1');
    t.eq([s.clock.cursor.half, SB.Week.tonight(s).off], ['DAY', false], 'a new game starts on a work morning');
    t.ok(SB.Week.atWork(s), 'and you are at work');
    const r = SB.Week.spend(s, 0.5);
    t.ok(r.ok === false && r.code === 'PHASE', 'nothing goes on the clock at work');
    t.ok(SB.Week.fits(s, 0.5).ok === false, 'and nothing fits');
    for (let n = 0; n < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); n++) {
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') break;
      if (SB.Week.step(s).ok === false) break;
    }
    t.eq(s.clock.stop && s.clock.stop.kind, 'EVENING', 'the evening comes');
    t.ok(!SB.Week.atWork(s), 'home from work');
    t.ok(SB.Week.spend(s, 0.5).ok, 'and the evening is yours');
  });

  H.section(t, 'a morning reply waits for the evening', () => {
    const s = game('aw-2');
    s.clock.pending.push({ kind: 'REPLY', messageId: 'm-x' });
    let seen = null;
    for (let n = 0; n < 40 && !seen; n++) {
      if (s.clock.stop && s.clock.stop.kind === 'REPLY') seen = s.clock.cursor.half;
      if (s.clock.stop && (s.clock.stop.kind === 'EVENING' || s.clock.stop.kind === 'DECISION')) break;
      if (!seen && SB.Week.step(s).ok === false) break;
    }
    t.eq(seen, 'NIGHT', 'the reply stops the clock once you are home, not at work');
  });

  H.section(t, 'the schedule', () => {
    const s = game('aw-3'), rows = SB.Week.schedule(s, 7);
    t.eq(rows.length, 7, 'a week ahead');
    t.ok(rows[0].today && rows[0].day === s.clock.day, 'from today');
    t.eq(rows.map(r => r.work), [true, true, true, true, true, false, false], 'a full-time job works Monday to Friday');
    s.clock.cursor.dayIdx = 6; s.clock.day += 6;
    t.eq(SB.Week.schedule(s, 2).map(r => r.work), [false, true], 'Sunday: next Monday is a work day');
  });
};
