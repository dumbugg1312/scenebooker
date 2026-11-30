'use strict';
// openings.test — round 3 F7: no way into the game may reach the first month-end short of its bills before a show is played.
// One playtest (Atlanta, "I've booked shows before") came to the first month-end with $2,184 due and $1,960 held: the
// starting cash was one number for every town, and the bills and the paychecks followed the town's prices. For every
// opening in SB.Content.story.openings the game is started with bills on and played to the first month-end doing
// nothing but the day job; the bank must cover the month. Then the same arithmetic over every town's pack.
const H = require('../helpers.js');
const run = require('../bots/run.js');

const IDLE = { name: 'idle', planWeek() {}, onClose() { return {}; } };

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Money', 'Week'], 'openings')) return;
  const slugs = H.packSlugs();
  const SB = H.fresh({ packs: slugs.length ? slugs : ['pensacola'] });
  const openings = Object.keys((SB.Content.story && SB.Content.story.openings) || {});
  t.ok(openings.length >= 2, 'the story has openings to try: ' + openings.length);

  /* one game, only the day job, to the first month-end: what the bank held against what was due (read before the bills are paid) */
  function firstMonthEnd(slug, opening, tutorial, seed) {
    const state = H.newGame(SB, { seed: seed || 'open-1', citySlug: slug, bills: true, tutorial: tutorial });
    const e = state.story && state.story.chapters && state.story.chapters.GOING_AWAY;
    if (e && opening) { e.refs = e.refs || {}; e.refs.opening = opening; }
    let w = 0; while (!SB.time.billsDue(w)) w++;
    let seen = null;
    const r = run.runGame({ sb: SB, resume: { state: state, startWeek: 0 }, bot: IDLE, weeks: w + 1, bills: true, city: slug,
      hooks: { afterClose(st, sb, report, week) { if (week === w) { const b = sb.Money.billsView(st); seen = b ? { total: b.total, bank: b.bank, after: b.after } : null; } } } });
    return { r: r, seen: seen, w: w, state: state };
  }

  H.section(t, 'every opening, Pensacola, walked through and not', () => {
    openings.forEach(id => {
      [undefined, false].forEach(tut => {
        const f = firstMonthEnd('pensacola', id, tut);
        const label = id + (tut === false ? ' (skipped the walkthrough)' : '');
        t.ok(f.r.ok, label + ': the game ran to the first month-end' + (f.r.error ? ' (' + f.r.error.message + ')' : ''));
        t.ok(f.seen !== null, label + ': the bills came due at week ' + f.w);
        if (f.seen) t.ok(f.seen.after >= 0, label + ': the bank covers the month ($' + f.seen.bank + ' held, $' + f.seen.total + ' due)');
        t.eq(f.r.shows.length, 0, label + ': no show was played');
      });
    });
  });

  H.section(t, 'the dearest towns, the way playtest b2 started', () => {
    ['atlanta', 'los-angeles', 'chicago'].filter(s => slugs.indexOf(s) >= 0).forEach(slug => {
      const f = firstMonthEnd(slug, openings[0], false);
      t.ok(f.r.ok, slug + ': ran' + (f.r.error ? ' (' + f.r.error.message + ')' : ''));
      t.ok(f.seen && f.seen.after >= 0, slug + ': the bank covers the first month' + (f.seen ? ' ($' + f.seen.bank + ' held, $' + f.seen.total + ' due)' : ''));
    });
  });

  H.section(t, 'every town: starting bank plus the paychecks before the first month-end covers the bills', () => {
    let w = 0; while (!SB.time.billsDue(w)) w++;
    const bad = [];
    slugs.forEach(slug => {
      const p = SB.Cities.pack({ citySlug: slug }), m = p.money, bills = Object.values(m.bills).reduce((a, b) => a + b, 0);
      const bank = SB.Game.startBank(p), wages = (w + 1) * SB.Config.SHIFTS.FULL.length * m.shiftPay;
      if (bank + wages < bills) bad.push(slug + ' ($' + (bills - bank - wages) + ' short)');
    });
    t.ok(bad.length === 0, 'no town starts short: ' + bad.slice(0, 5).join(', '));
  });
};
