'use strict';
// clocklesson.test — the clock lesson can never lock the desk (round 4, G3, Q2; design/playtest/round4/build-calls.md,
// "Locks that name their key"):
//   * calling the night at any point in the lesson ends it: SB.Week.endNight tells SB.Tutorial ('NIGHT'), the step moves on
//     to REQUEST and the phone is open;
//   * GOT IT (notify 'TIME') works exactly as before, one beat at a time;
//   * a save already stuck in the lesson is freed by the day turning over (t.day0), and one with no t.day0 gets it on its
//     first look, so the second night at the latest frees it;
//   * with the walkthrough off the new event does nothing;
//   * the greyed desk lines name what to press.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Week', 'Tutorial', 'Chapters', 'Mail', 'Jobs'], 'the clock lesson')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const ok = r => r && r.ok !== false;

  function toEvening(s) {
    for (let g = 0; g < 80; g++) {
      const st = s.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(s);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      else if (r.stop && r.stop.kind === 'END_OF_WEEK') return r.stop;
    }
    return null;
  }
  /* a new guided game at its first evening, the lesson untouched */
  function guided(seed) {
    const s = H.newGame(SB, { seed: seed });
    toEvening(s);
    return s;
  }
  const step = s => { const c = SB.Tutorial.current(s); return c ? c.step : null; };

  H.section(t, 'calling the night with no GOT IT ends the lesson', () => {
    const s = guided('lesson-night'), T = s.story.tutorial;
    t.eq([T.step, T.time, step(s)], ['TIME', 0, 'TIME'], 'a new guided game starts in the clock lesson');
    t.eq(T.day0, s.clock.day, 'and writes down the day it began (t.day0)');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), false, 'with the phone shut');
    t.eq(SB.Tutorial.undone(s), null, 'the lesson never asks "you still haven\'t ..." before the night is called');
    const r = SB.Week.endNight(s);
    t.ok(ok(r), 'CALL IT A NIGHT is not refused in the lesson (' + (r && r.code) + ')');
    t.ok(step(s) !== 'TIME', 'the step is no longer TIME (' + step(s) + ')');
    t.eq(T.step, 'REQUEST', 'the record moved on to REQUEST');
    t.eq(T.time, SB.Tutorial.TIME_BEATS, 'the lesson counts as had');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), true, 'and the phone is open');
    toEvening(s);
    const c = SB.Tutorial.current(s);
    t.ok(c && c.step === 'REQUEST' && c.target === 'phone' && c.opens === 'phone', 'the next evening the walkthrough points at the phone');
    t.ok(c && typeof c.more === 'string' && c.more.length > 0, 'with the friend\'s line for the request up: "' + (c && c.more) + '"');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), true, 'the phone is still open the next evening');
    t.eq(SB.Tutorial.deskWhy(s, 'phone'), '', 'and has no greyed line');
  });

  H.section(t, 'one GOT IT, then the night', () => {
    const s = guided('lesson-one'), T = s.story.tutorial;
    const n = SB.Tutorial.notify(s, 'TIME', null);
    t.eq([T.step, T.time], ['TIME', 1], 'one GOT IT is one beat, and the lesson goes on');
    t.eq(n && n.advanced, [], 'nothing is finished by it');
    t.eq(SB.Tutorial.current(s).stage, 'B2', 'the second beat is up');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), false, 'the phone is still shut');
    SB.Week.endNight(s);
    t.ok(step(s) !== 'TIME' && T.step === 'REQUEST', 'the night ends the lesson from the second beat too (' + T.step + ')');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), true, 'and the phone is open');
  });

  H.section(t, 'two GOT ITs and no night: as before', () => {
    const s = guided('lesson-two'), T = s.story.tutorial;
    SB.Tutorial.notify(s, 'TIME', null);
    const n = SB.Tutorial.notify(s, 'CLOCK', null);       // a tap on the clock is the same press
    t.eq(n && n.advanced, ['TIME'], 'the second read finishes the lesson');
    t.eq([T.step, T.time], ['REQUEST', 2], 'the step is REQUEST after two reads');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), true, 'and the phone is open the same evening');
    t.eq(s.clock.stop && s.clock.stop.kind, 'EVENING', 'with the night not called');
    const day = s.clock.day;
    SB.Week.endNight(s); toEvening(s);
    t.eq([T.step, s.clock.day], ['REQUEST', day + 1], 'calling the night afterwards changes nothing about the step');
  });

  H.section(t, 'the night on another step is a plain look', () => {
    const s = guided('lesson-other'), T = s.story.tutorial;
    SB.Tutorial.notify(s, 'TIME', null); SB.Tutorial.notify(s, 'TIME', null);
    const before = JSON.stringify(T);
    const n = SB.Tutorial.notify(s, 'NIGHT', null);
    t.eq(n && n.step, 'REQUEST', 'NIGHT at REQUEST leaves the step where it is');
    t.eq(JSON.stringify(T), before, 'and writes nothing');
  });

  H.section(t, 'a save stuck in the lesson is freed', () => {
    /* forced back, as a save made before this fix: the lesson unread and no day written down */
    const s = guided('lesson-stuck'), T = s.story.tutorial;
    SB.Week.endNight(s); toEvening(s);
    T.step = 'TIME'; T.time = 0; delete T.day0;
    t.eq([step(s), SB.Tutorial.deskOpen(s, 'phone')], ['TIME', false], 'the stuck save reads as the lesson with the phone shut');
    /* the day alone: a look the same day writes the day down, a look on a later day ends the lesson */
    const a = SB.Tutorial.notify(s, 'STEP', null);
    t.eq([a && a.step, T.time, T.day0], ['TIME', 0, s.clock.day], 'the first look writes today down and leaves the lesson up');
    SB.Tutorial.notify(s, 'STEP', null);
    t.eq(T.step, 'TIME', 'a second look the same day changes nothing');
    const copy = JSON.parse(JSON.stringify(s));
    copy.clock.day += 1;
    const b = SB.Tutorial.notify(copy, 'STEP', null);
    t.ok(b && b.step !== 'TIME' && copy.story.tutorial.time === SB.Tutorial.TIME_BEATS, 'any look on a later day ends it (' + (b && b.step) + ')');
    t.eq(SB.Tutorial.deskOpen(copy, 'phone'), true, 'and the phone is open');
    /* played for real: CALL IT A NIGHT, twice at most */
    let nights = 0;
    while (step(s) === 'TIME' && nights < 2) { SB.Week.endNight(s); toEvening(s); nights++; }
    t.ok(step(s) !== 'TIME' && nights <= 2, 'the stuck save is free by the second night (' + nights + ' called)');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), true, 'with the phone open');
    /* and a stuck save that never hears the night (the notify lost): the day turning over frees it by the second evening */
    const u = guided('lesson-stuck-2'), U = u.story.tutorial;
    delete U.day0;
    const real = SB.Tutorial.notify;
    let evenings = 0;
    try {
      SB.Tutorial.notify = function (st, ev, data) { return real.call(SB.Tutorial, st, ev === 'NIGHT' ? 'STEP' : ev, data); };
      while (step(u) === 'TIME' && evenings < 3) { SB.Week.endNight(u); toEvening(u); evenings++; }
    } finally { SB.Tutorial.notify = real; }
    t.ok(step(u) !== 'TIME' && evenings <= 2, 'with no NIGHT event at all the day frees it within two evenings (' + evenings + ')');
  });

  H.section(t, 'a new game\'s lesson cannot outlast its first day', () => {
    const s = guided('lesson-day0'), T = s.story.tutorial;
    T.day0 = s.clock.day; s.clock.day += 1;
    SB.Tutorial.notify(s, 'STEP', null);
    t.eq(T.step, 'REQUEST', 'a look on the day after it began ends the lesson');
  });

  H.section(t, 'the walkthrough off', () => {
    const s = H.newGame(SB, { seed: 'lesson-off', tutorial: false });
    toEvening(s);
    const before = JSON.stringify(s);
    t.eq(SB.Tutorial.notify(s, 'NIGHT', null), null, 'notify(NIGHT) returns null');
    t.eq(JSON.stringify(s), before, 'and changes nothing');
    t.eq(SB.Tutorial.deskOpen(s, 'phone'), undefined, 'the desk is not the walkthrough\'s to open');
    t.ok(ok(SB.Week.endNight(s)), 'and the night is called as ever');
  });

  H.section(t, 'each lock names its key', () => {
    const s = guided('lesson-words'), W = SB.Content.story.tutorial;
    const why = id => SB.Tutorial.deskWhy(s, id);
    t.ok(/call it a night/.test(why('phone')) && /GOT IT/.test(why('phone')), 'the phone: "' + why('phone') + '"');
    t.ok(/phone/.test(why('notebook')) && /room/.test(why('notebook')), 'the notebook says where it happens: "' + why('notebook') + '"');
    t.ok(/notebook/.test(why('paper')), 'the craft mat: "' + why('paper') + '"');
    t.ok(/phone/.test(why('tonight')), 'the to-do list: "' + why('tonight') + '"');
    t.ok(/feed/.test(why('drawer')) && /ratings/.test(why('drawer')), 'the folder: "' + why('drawer') + '"');
    t.ok(/GOT IT/.test(W.steps.TIME.stages.B2) && /call it a night/.test(W.steps.TIME.stages.B2), 'the second beat names both ways out: "' + W.steps.TIME.stages.B2 + '"');
    ['phone', 'notebook', 'paper', 'tonight', 'drawer'].forEach(id => t.ok(/^Opens /.test(W.deskWhy[id]) && !/[{}]/.test(why(id)), id + ' still starts with when it opens, with no slot left open'));
    t.eq(W.deskWhy.later, 'Comes out after your first show.', 'the line for everything later is as it was');
  });
};
