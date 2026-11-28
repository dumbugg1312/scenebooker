/* Scene Booker — js/ui/nightfall.js
 * SB.Nightfall: the end of the day over the whole screen (user 2026-11-24: "there needs to be a whole screen animation
 * when you click call it a night to give the ending of the day more gravity"; then "embrace what we've established").
 * It is one frame of a cutscene (js/ui/cutscene.js, kind SCENE): a photocopied collage picture out of the scrap kits
 * (SB.Scenes: somebody asleep on the floor, or the empty room), the title on its strip of tape, one typed caption.
 * It turns by itself after a few seconds; a click, Space or Enter turns it sooner, like any cutscene.
 * On 'sb-callnight' (js/ui/nightclock.js call() and skipTo(), before the lamp is pulled). Not on a show night: that
 * call goes to the show, the day is not over.
 */
(function (SB) {
  'use strict';

  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var HOLD = 3600;                          // ms the picture stays before it turns by itself

  SB.Content.ui.nightfall = {
    title: 'Lights out',
    waiting: '{dow} is done. Whatever you asked for, the answers come overnight.',
    quiet: '{dow} is done. Tomorrow is {next}.'
  };

  function L(k, ctx) { return SB.text.label('ui.nightfall.' + k, ctx); }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { return fb; } }

  function showTonight(s) {
    var k, sh;
    if (!s || !s.shows || !s.clock) return false;
    for (k in s.shows) { sh = s.shows[k]; if (sh && sh.status === 'CONFIRMED' && sh.day === s.clock.day) return true; }
    return false;
  }
  function waiting(s) {
    return safe(function () { return Object.keys(s.asks || {}).some(function (k) { var a = s.asks[k]; return !a.answer && a.status !== 'WITHDRAWN'; }); }, false);
  }

  function play(s) {
    var day, cs, handle;
    if (!D || !s || !s.clock || showTonight(s) || !SB.Cutscene || !SB.Cutscene.play) return;
    if (safe(function () { return SB.Cutscene.playing(); }, false)) return;
    day = s.clock.day;
    cs = { kind: 'SCENE', key: 'NIGHTFALL', mood: 'quiet', title: L('title'), frames: [
      /* the floor most nights; every third night the room with nobody in it, so it is never the same picture twice running */
      { art: day % 3 === 2 ? 'EMPTY_ROOM' : 'FLOOR_SLEEP', amb: 'room', bleed: null,
        caption: L(waiting(s) ? 'waiting' : 'quiet', { dow: SB.time.fmt(day, 'dow'), next: SB.time.fmt(day + 1, 'dow') }), lines: [] }
    ] };
    handle = SB.Cutscene.play(cs, { seed: String(s.seed || '') + ':night:' + day }, null);
    if (handle && handle.close) setTimeout(function () { handle.close(); }, HOLD);
  }

  if (D) {
    D.addEventListener('sb-callnight', function (e) {
      if (e && e.detail && e.detail.at === 'before') play(safe(function () { return SB.UI.game(); }, null));
    });
  }

  SB.Nightfall = { play: play };
})(SB);
