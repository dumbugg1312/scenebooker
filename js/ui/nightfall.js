/* Scene Booker — js/ui/nightfall.js
 * SB.Nightfall: the end of the day over the whole screen (user 2026-11-24: "there needs to be a whole screen animation
 * when you click call it a night to give the ending of the day more gravity"; then "embrace what we've established").
 * It is one frame of a cutscene (js/ui/cutscene.js, kind SCENE): a photocopied collage picture out of the scrap kits
 * (SB.Scenes: somebody asleep on the floor, or the empty room), the title on its strip of tape, one typed caption.
 * It turns by itself after a few seconds; a click, Space or Enter turns it sooner, like any cutscene.
 * On 'sb-callnight' (js/ui/nightclock.js call() and skipTo(), before the lamp is pulled). Not on a show night: that
 * call goes to the show, the day is not over.
 * A skip passes { skip: true, last: day }: the caption names the last night the skip plays, not the first.
 * A night with no ask out and nothing due is only the lamp clicking off, about a second (round 3, Q6): no cutscene.
 */
(function (SB) {
  'use strict';

  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var HOLD = 3600;                          // ms the picture stays before it turns by itself
  var CLICK = 1000;                         // ms a quiet night's lamp takes to click off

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

  /* nothing out and nothing due: no ask waiting for an answer, nothing to answer, no work due soon, no show of the player's tonight or
   * tomorrow. Such a night is not a scene, just the lamp. */
  function quietNight(s) {
    return safe(function () {
      var k, x;
      if (waiting(s)) return false;
      if ((SB.Mail.needsYou(s) || []).length) return false;
      if ((SB.Week.crunch(s) || []).length) return false;
      for (k in (s.shows || {})) {
        x = s.shows[k];
        if (x && (!x.by || x.by === 'player') && (x.status === 'CONFIRMED' || x.status === 'DRAFT') && x.day >= s.clock.day && x.day <= s.clock.day + 1) return false;
      }
      return true;
    }, false);
  }

  /* the short lights-out: a dim over the screen for a second and the lamp's click; with reduced motion only the click */
  function click() {
    var el;
    safe(function () { if (SB.Sfx && SB.Sfx.play) SB.Sfx.play('lampOff', { gain: -6 }); }, null);
    if (!D || !D.body || !D.createElement || safe(function () { return SB.Finish && SB.Finish.reduced && SB.Finish.reduced(); }, true)) return;
    el = D.createElement('div');
    el.className = 'nf-click'; el.setAttribute('aria-hidden', 'true');
    D.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, CLICK);
  }

  /* o: { skip, last } from the event; last is the day of the last night a skip plays */
  function play(s, o) {
    var day, cs, handle;
    if (!D || !s || !s.clock || showTonight(s) || !SB.Cutscene || !SB.Cutscene.play) return;
    if (safe(function () { return SB.Cutscene.playing(); }, false)) return;
    o = o || {};
    if (!o.skip && quietNight(s)) { click(); return; }
    day = typeof o.last === 'number' ? o.last : s.clock.day;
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
      if (e && e.detail && e.detail.at === 'before') play(safe(function () { return SB.UI.game(); }, null), e.detail);
    });
  }

  SB.Nightfall = { play: play, quietNight: quietNight };
})(SB);
