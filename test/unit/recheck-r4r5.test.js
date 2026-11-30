'use strict';
// recheck-r4r5.test — round 4 browser recheck, R4 and R5:
//   R4: the patch card is a note laid on the desk, not a layer over it: its box takes no press (pointer-events: none), only its own button does;
//   R5: the NEXT strip and the clock offer the same thing. The strip says "skip ahead" exactly when the clock draws a skip (one function,
//       SB.NightClock.skipOffer), and a wait that names only the call gets the skip after it on a night the clock has both.
const fs = require('fs'), path = require('path');
const H = require('../helpers.js');
const load = require('../load.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Shows', 'Jobs', 'Mail', 'Bands', 'Rooms'];
  if (!H.needs(t, NEED, 'the recheck')) return;

  H.section(t, 'R4: the patch card takes no press, its button does', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', '..', 'css', 'story.css'), 'utf8');
    t.ok(/\.sy-card\.pz-paper[^{]*\{\s*pointer-events:\s*none/.test(css),
         'the card box has pointer-events: none (it lands over the to-do list, so a press must go through it)');
    t.ok(/\.sy-card-go\s*\{\s*pointer-events:\s*auto/.test(css), 'its own button still takes the press');
  });

  H.section(t, 'R5: the strip and the clock say the same about the skip', () => {
    const SB = H.fresh({ packs: ['pensacola'], text: true });
    try { load.run('js/ui/components.js'); load.run('js/ui/story.js'); load.run('js/ui/nightclock.js'); } catch (e) { t.fail('the interface files load in Node: ' + e.message); return; }
    const S = SB.UI.story, NC = SB.NightClock;
    t.ok(NC && typeof NC.skipOffer === 'function', 'the clock exports the one answer, skipOffer');
    if (!NC || !NC.skipOffer) return;
    function toEvening(g) {
      for (let k = 0; k < 80; k++) {
        const st = g.clock.stop;
        if (st && st.kind === 'EVENING') return st;
        const r = SB.Week.step(g);
        if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(g, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      }
      return null;
    }
    /* a quiet evening: one confirmed show of the player's `ahead` nights off, flyer done, every job done, nothing to answer */
    const g = H.newGame(SB, { seed: 'recheck-r5', tutorial: false });
    SB.UI.game = () => g;
    toEvening(g);
    Object.keys(g.requests || {}).forEach(k => { g.requests[k].status = 'PASSED'; });
    g.mail.messages.forEach(m => { m.needs = false; m.read = true; });
    const today = g.clock.day, bands = Object.keys(g.bands).filter(id => g.bands[id].local).slice(0, 2), room = Object.keys(g.rooms)[0];
    g.shows.s1 = { id: 's1', status: 'CONFIRMED', by: 'player', day: today + 4, roomId: room, zoneId: g.rooms[room].zoneId, jobs: [], promo: { flyer: true },
                   bill: { slots: bands.map((id, i) => ({ bandId: id, role: i ? 'OPEN' : 'HEADLINE', confirmed: true })), draft: bands, locked: false } };
    SB.Jobs.ensure(g, 's1');
    Object.keys(g.jobs).forEach(k => { if (g.jobs[k].showId === 's1') g.jobs[k].status = 'DONE'; });
    const text = () => S.reminder(g).list[0].text;
    SB.UI.lamp = { label: () => ({ key: 'night', text: 'call it a night' }) };
    const plan = SB.Week.skipPlan(g);
    if (!plan) { t.fail('a quiet evening with a show four nights out has a skip plan'); return; }
    t.ok(NC.skipOffer(g), 'on an open evening the clock offers the skip');
    t.ok(/skip ahead/i.test(text()), 'the strip names it too, whatever its line is ("' + text() + '")');
    /* the other way: the clock cannot draw the skip (the lamp is not on a night), so the strip must not promise it */
    SB.UI.lamp = { label: () => ({ key: 'resume', text: 'play on' }) };
    t.eq(NC.skipOffer(g), null, 'with the lamp off the night the clock offers no skip');
    t.ok(!/skip ahead|both are on the clock/i.test(S.quietNight(g, today, today + 4)), 'and the quiet-night line does not promise one');
    SB.UI.lamp = { label: () => ({ key: 'night', text: 'call it a night' }) };
    t.ok(/skip ahead/i.test(S.quietNight(g, today, today + 4)), 'on the night lamp the quiet-night line says both are on the clock');
    /* a show of the player's tonight: no skip on the clock, none promised */
    g.shows.s1.day = today;
    t.eq(NC.skipOffer(g), null, 'with a show tonight the clock draws no skip');
    t.ok(!/skip ahead/i.test(S.quietNight(g, today, today)), 'and the strip does not say one');
  });

  H.section(t, 'R5: the guided wait no longer says there is nothing to do but call it a night', () => {
    const SB = H.fresh({ packs: ['pensacola'], text: true });
    const st = SB.Content && SB.Content.story && SB.Content.story.tutorial && SB.Content.story.tutorial.steps;
    const w = st && st.ASKS && st.ASKS.stages && st.ASKS.stages.WAIT;
    t.ok(typeof w === 'string' && w.length, 'the ASKS wait line exists');
    t.ok(!/nothing to do but call it a night/i.test(w || ''), 'it does not claim the call is the only thing, with a skip on the clock beside it');
  });
};
