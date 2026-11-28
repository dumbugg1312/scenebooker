'use strict';
// rungs.test — a guided start fills the desk in show by show (js/engine/story/rungs.js).
//   off unless the game started guided; rung follows shows played; the friend's chores, the hidden extras and the
//   put-off day job follow the rung; the desk's six things are opened by the walkthrough alone (spec 15 section 14.1),
//   so the rung map holds none of them; an old save without the setting sees everything.
const H = require('../helpers.js');

const NEED = ['Rungs', 'Game', 'Jobs', 'Money', 'Week'];
const SIX = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];

module.exports = function (t) {
  if (!H.needs(t, NEED, 'the ladder')) return;
  const sb = H.fresh({ packs: ['pensacola'], text: false });
  const R = sb.Rungs;
  function guided(seed) {
    return sb.Game.newGame({ seed: seed, citySlug: 'pensacola', bookingName: 'Carport Weather', mark: H.MARK,
                             settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: true });
  }

  H.section(t, 'off by default', () => {
    const s = H.newGame(sb, { seed: 'rungs-off' });
    t.ok(!s.settings.ladder, 'a game not started guided has no ladder');
    t.eq(R.rung(s), R.AT.length - 1, 'off: the top rung');
    t.ok(SIX.concat('tin').every(id => R.onDesk(s, id)), 'off: everything on the desk');
    t.ok(!R.covers(s, 'ADVANCE') && !R.hides(s, 'HAND_OUT') && !R.billsWaiting(s), 'off: nothing covered, hidden or put off');
    t.eq(s.player.dayJob, 'FULL', 'off: the day job from day one');
  });

  H.section(t, 'a guided start', () => {
    const s = guided('rungs-on');
    t.ok(s.settings.ladder && R.rung(s) === 0, 'guided: on, at rung 0');
    t.eq(Object.keys(R.DESK).length, 0, 'the rung map holds nothing: the walkthrough opens the six');
    SIX.concat('tin').forEach(id => t.ok(R.onDesk(s, id), id + ' is out'));
    t.ok(R.mentor(s), 'the friend who handed it over is there');
    t.ok(!R.covers(s, 'PRINT') && !R.covers(s, 'FLYER_RUN') && !R.covers(s, 'LISTINGS') && !R.covers(s, 'MAKE_FLYER') && !R.covers(s, 'ANNOUNCE'), 'getting the word out is yours from the first show');
    t.ok(R.covers(s, 'ADVANCE') && R.covers(s, 'HOUSE_RULES') && R.covers(s, 'NEIGHBORS') && R.covers(s, 'THANKS'), 'the friend covers the running-the-night chores');
    t.ok(R.hides(s, 'HAND_OUT') && R.hides(s, 'LOCAL_AD'), 'the extras wait');
    t.ok(R.covers(s, 'LOCK_BILL'), 'the friend locks the bill on the first show');
    t.eq(s.player.dayJob, 'FULL', 'the day job from day one: work nights from the first show');
    t.eq(s.player.dayJobLater, null, 'nothing put off');
    t.ok(R.billsWaiting(s) && sb.Money.billsSettled(s), 'no rent yet');
    t.ok(R.isNew(s, 'notebook') === false, 'nothing is new before it is out');
  });

  H.section(t, 'climbing', () => {
    const s = guided('rungs-climb');
    s.player.showsPlayed = 1;
    t.eq(R.rung(s), 1, 'one show: rung 1');
    t.ok(SIX.every(id => R.onDesk(s, id) && !R.isNew(s, id)), 'the six are out and none is new by the rung');
    s.player.showsPlayed = 2;
    t.ok(R.covers(s, 'ADVANCE'), 'two shows: the friend still advances');
    t.ok(!R.covers(s, 'LOCK_BILL'), 'two shows: locking the bill is yours');
    s.player.showsPlayed = 5;
    t.eq(R.rung(s), 4, 'five shows: rung 4');
    t.ok(!R.covers(s, 'ADVANCE') && !R.hides(s, 'HAND_OUT') && R.onDesk(s, 'tin'), 'the chores and the extras are yours');
    t.ok(!R.billsWaiting(s), 'the rent comes due');
    s.player.dayJob = 'NONE'; s.player.dayJobLater = 'FULL';   // a save from before the day job started on day one
    R.weekly(s);
    t.ok(s.player.dayJob === 'FULL' && s.player.dayJobLater === null, 'an old save: the day job starts at the week turn');
    s.player.showsPlayed = 8;
    t.ok(SIX.every(id => R.onDesk(s, id)), 'eight shows: the whole desk');
  });

  H.section(t, 'a covered job is AUTO and off the tray', () => {
    const s = guided('rungs-tray');
    const tray = sb.Jobs.tray(s), all = [].concat(tray.late, tray.thisWeek, tray.soon, tray.later);
    t.ok(all.every(v => !R.covers(s, v.type) && !R.hides(s, v.type)), 'nothing covered or hidden on the tray');
    Object.keys(s.jobs).forEach(id => {
      const j = s.jobs[id];
      if (R.covers(s, j.type) && (j.status === 'TODO')) t.eq(sb.Jobs.modeOf(s, j), 'AUTO', j.type + ' runs itself');
    });
  });

  H.section(t, 'greyed, not gone: the lock', () => {
    const off = H.newGame(sb, { seed: 'lock-off' });
    SIX.concat('tin').forEach(id => t.ok(!R.locked(off, id).locked, 'ladder off: ' + id + ' is open'));
    const s = guided('lock-on');
    const saved = sb.Tutorial;
    sb.Tutorial = undefined;   // the rung map alone
    try {
      [0, 1, 2, 5, 8].forEach(n => {
        s.player.showsPlayed = n;
        SIX.concat('tin').forEach(id => t.ok(!R.locked(s, id).locked, n + ' shows, no walkthrough: ' + id + ' is open'));
      });
      /* the walkthrough decides while it is on */
      s.player.showsPlayed = 0;
      sb.Tutorial = { deskOpen: (st, id) => id === 'notebook' ? true : id === 'phone' ? false : undefined, deskWhy: () => 'Not yet.' };
      t.ok(!R.locked(s, 'notebook').locked, 'the walkthrough opens the notebook');
      const ph = R.locked(s, 'phone');
      t.ok(ph.locked && ph.why === 'Not yet.', 'the walkthrough locks the phone and says why');
      t.ok(!R.locked(s, 'drawer').locked, 'undefined from the walkthrough: the empty rung map leaves it open');
      sb.Tutorial = { deskOpen: () => false, deskWhy: () => '' };
      t.eq(R.locked(s, 'paper').why, 'Not yet. It opens a little later.', 'no line from the walkthrough: a plain one');
      t.ok(!R.locked(off, 'phone').locked, 'ladder off beats the walkthrough');
    } finally { sb.Tutorial = saved; }
  });
};
