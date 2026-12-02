/* test/tutorial-walk.js — the guided first show, played through the interface, in the order of
 * design/spec/15-show-flow.md section 12: TIME, REQUEST, VET, ROOM, TAKE, DRAFT, ASKS, FLYER, WORD, WAIT, DOOR, SETTLE,
 * RATINGS, FEED, FILES (SB.Tutorial.STEPS).
 * One script, two hosts: test/uismoke.js runs it against the fake DOM (node test/uismoke.js --only tutorial, or just
 * node test/tutorial-walk.js), and test/tutshots.js runs it in headless Chrome and saves a picture of every step.
 *
 *   SBTutorialWalk(env) -> { phases: [{ name, shot, need, run }], log: [], at() }
 *   env: { flush() }   flush runs the timers that are waiting (the fake DOM's never fire by themselves); a browser passes nothing.
 * A new Pensacola game must already be at the desk with the opening cutscenes over (step TIME).
 * Everything is a press on the thing the masking tape points at: every press first checks that there is exactly one tape
 * on the page, that the element under it carries data-taped and is a real, enabled, shown control, and that it is one
 * of the things this step is allowed to point at; then it is clicked. Waiting is CALL IT A NIGHT on the pinned night
 * clock; the called night is played to the next stop with the 'sb-play' { cmd: 'next' } event (js/ui/screens/week.js).
 * Every tour (js/ui/tour.js, spec 15 section 14.4) met on the way is played: NEXT to the end, each card checked (a title,
 * a body of 35 words at most, a why line, its lit part on the page, no tape under it, and since round 4 no layer over the
 * page, a ring round the part, a card that is a note docked in a corner and leaves the keyboard alone); one is skipped with SKIP THE TOUR
 * and played again, one step is gone back over with BACK, and by the end every tour of HOW THINGS WORK has been met.
 * It also checks that the desk has exactly its six things and a greyed one does not open, that nothing asks SB.UI.go for
 * a retired route (spec 15 section 14.2), and that once the folder is opened the walkthrough is over and the setup
 * scene plays at the desk. env.later(ms) (optional) moves Date.now on, for the tours' settle time on the fake DOM.
 * A phase throws on the first thing that is wrong. `shot` names the picture to take after it.
 */
(function (root) {
  'use strict';
  function SBTutorialWalk(env) {
    env = env || {};
    var SB = root.SB, d = root.document, log = [], seenCuts = [], cards = [], pressed = [];
    function S() { return SB.UI.game(); }
    function cur() { return SB.Tutorial.current(S()) || {}; }
    function at() { var c = cur(); return (c.step || 'OFF') + ':' + (c.stage || ''); }
    function q(sel) { return d.querySelector(sel); }
    /* the first match that is not on a card already peeling off (SB.Finish removes it on a timer the fake DOM never runs) */
    function live(sel) {
      var all = d.querySelectorAll(sel), i, e, gone;
      for (i = 0; i < all.length; i++) {
        for (e = all[i], gone = false; e; e = e.parentNode) if (e.classList && e.classList.contains('is-leaving')) { gone = true; break; }
        if (!gone) return all[i];
      }
      return null;
    }
    function day() { var c = S() && S().clock; return c ? 'day ' + c.day + ' ' + c.phase + (c.stop && c.stop.kind ? '/' + c.stop.kind : '') : 'no clock'; }
    function fail(msg) {
      if (root.process && root.process.env && root.process.env.SB_WALK_DEBUG) {
        console.log('  pressed: ' + pressed.slice(-25).join(' / '));
        console.log('  cur: ' + JSON.stringify(cur()));
        console.log('  jobs: ' + (SB.Jobs.todo(S()) || []).map(function (b) { return b.jobs.map(function (j) { return j.id + ':' + j.type + ':' + JSON.stringify(SB.Week.canDoNow(S(), j.id)) + JSON.stringify(SB.Week.canDoNow(S(), j.id, { opt: null })) + JSON.stringify(j.tonight || null) + (j.opt ? ':opt ' + j.opt.kind + '/' + j.opt.chosen : ''); }).join(' '); }).join(' | '));
        console.log('  desk: ' + SB.Desk.objects().map(function (o) { return o.id + '>' + o.route + (o.locked ? '(locked)' : ''); }).join(' '));
        console.log('  on the page: ' + Array.prototype.map.call(d.querySelectorAll('#main [data-tut], #main [data-fk], #overlay [data-tut], #overlay [data-fk], body > [data-tut]'), function (e) { return describe(e) + (e.disabled ? '(off)' : ''); }).join(' '));
      }
      throw new Error('tutorial walk [' + at() + ', ' + SB.UI.route() + ', ' + day() + ']: ' + msg); }
    function flush() { if (env.flush) env.flush(); }
    function tapedEl() { return q('[data-taped]'); }
    function describe(e) {
      if (!e) return 'nothing';
      return (e.getAttribute('data-tut') ? 'data-tut=' + e.getAttribute('data-tut') + (e.getAttribute('data-tut-ref') ? '/' + e.getAttribute('data-tut-ref') : '') : '') ||
             (e.getAttribute('data-fk') ? 'data-fk=' + e.getAttribute('data-fk') : '') || (e.getAttribute('data-obj') ? 'desk ' + e.getAttribute('data-obj') : '') ||
             String(e.className || e.tagName);
    }
    function words(t) { return String(t || '').split(/\s+/).filter(function (w) { return /\S/.test(w); }).length; }
    /* the outgoing booker's call at the start of a step (js/ui/story.js coach) plays over whatever is up: watch it through */
    function coachKey() {
      var c = cur(), k = 'TUT_' + (c.step || '') + (c.stage ? '_' + c.stage : ''), all = SB.Content.story.coach || {};
      return all[k] ? k : 'TUT_' + (c.step || '');
    }
    /* round 3 (F12): the patch card after the first show lists the patches within reach under ALMOST SEWN ON */
    var nearSeen = 0;
    function nearCheck() {
      var c = q('.sy-card'), h, rows;
      if (!c || c.getAttribute('data-patch') !== 'DOORS_AT_8' || c.getAttribute('data-near-checked')) return;
      c.setAttribute('data-near-checked', '1');
      h = c.querySelector('.sy-card-near-h'); rows = c.querySelectorAll('.sy-card-near-row');
      if (!h || h.textContent !== 'ALMOST SEWN ON') fail('the hand-back patch card has no ALMOST SEWN ON list');
      if (rows.length < 1 || rows.length > 3) fail('the hand-back patch card lists ' + rows.length + ' patches, not one to three');
      Array.prototype.forEach.call(rows, function (r) { if (!/\d/.test(r.textContent) || /\{|\}|undefined/.test(r.textContent)) fail('a patch within reach has no count or a hole: "' + r.textContent + '"'); });
      nearSeen++;
      log.push('patch card: ALMOST SEWN ON ' + Array.prototype.map.call(rows, function (r) { return r.textContent; }).join(' | '));
    }
    /* round 3 (verify a and b): what the friend's strip says is true of the screen it is on. It never says to press DONE with no
       sheet open, never says the show is on tonight once it has been played, and never says to skip ahead on a clock with no skip. */
    var stripSeen = 0;
    function stripCheck() {
      var e = live('.sy-strip .sy-strip-text'), t, sh;
      if (!e) return;
      t = String(e.textContent || ''); stripSeen++;
      if (/press DONE/.test(t) && cur().stage === 'PICK' && !live('.wo-card')) fail('the strip says to press DONE with no sheet open: "' + t + '"');
      if (/skip ahead on the clock/.test(t) && !live('#nightclock .ck-skip')) fail('the strip says to skip ahead on the clock with no skip button on it: "' + t + '"');
      sh = S() && S().shows && cur().showId ? S().shows[cur().showId] : null;
      if (/on tonight|night screen/.test(t) && sh && sh.status === 'PLAYED') fail('the strip says the show is on tonight after it was played: "' + t + '"');
    }
    function cuts() {
      nearCheck();
      stripCheck();
      for (var i = 0; i < 12 && q('.cs-root'); i++) { var c = SB.Chapters.nextCutscene(S()); seenCuts.push(c ? c.key : coachKey()); q('.cs-root .cs-skip').click(); flush(); }
      tours();
      noRetired();
    }
    /* the tours (js/ui/tour.js, spec 15 section 14.4): whenever one is due it is played through with NEXT to the end,
     * every step's card checked (a title, a body of 35 words at most, a why line, the lit part on the page) and the tape
     * checked to wait under it; one tour is skipped with SKIP THE TOUR (and then played again to the end), one step is
     * gone back over with BACK. In a browser the tour's own timer starts them; on the fake DOM env.later moves the clock. */
    var met = {}, metOrder = [], skipAt = 2, backDone = false;
    function TT() { return SB.UI.tour || null; }
    function tourId() {
      var r = q('.tr'), lab = r && r.getAttribute('aria-label'), T = SB.Content.tours.ui, hit = null;
      TT().list().forEach(function (x) { if (lab === String(T.label).replace('{name}', x.name)) hit = x.id; });
      return hit;
    }
    function tourCard(id, steps) {
      var title = q('.tr .tr-title'), body = q('.tr .tr-body'), why = q('.tr .tr-why'), st, t;
      /* round 4 (Q3, G5): no wash and no layer over the page; a ring round the part and a card that is a note, docked in a
         corner, that leaves the keyboard alone */
      if (q('.tr-block')) fail('the ' + id + ' tour put a blocking layer over the page');
      if (!q('.tr .tr-hole')) fail('the ' + id + ' tour has no ring round its part');
      if (!q('.tr .tr-card') || q('.tr .tr-card').getAttribute('role') !== 'note' || q('.tr .tr-card').getAttribute('aria-modal') !== null) fail('the ' + id + ' tour\'s card is not a plain note (role ' + (q('.tr .tr-card') && q('.tr .tr-card').getAttribute('role')) + ')');
      /* 2026-12-01 (user): the tour is an overlay, its card beside the part; a corner dock only when there is no room beside it */
      if (['beside', 'left', 'right'].indexOf(q('.tr .tr-card').getAttribute('data-side')) < 0) fail('the ' + id + ' tour\'s card is neither beside its part nor docked (' + q('.tr .tr-card').getAttribute('data-side') + ')');
      if (d.activeElement && d.activeElement.closest && d.activeElement.closest('.tr')) fail('the ' + id + ' tour took the keyboard');
      if (!title || !/\S/.test(title.textContent)) fail('a step of the ' + id + ' tour has no title');
      t = title.textContent;
      if (!body || !/\S/.test(body.textContent)) fail('the ' + id + ' tour\'s "' + t + '" has no body');
      if (words(body.textContent) > 35) fail('the ' + id + ' tour\'s "' + t + '" is ' + words(body.textContent) + ' words, over 35');
      if (!why || why.hidden || !/\S/.test((why.querySelector('.tr-v') || why).textContent)) fail('the ' + id + ' tour\'s "' + t + '" has no why line');
      if (/\{|\}|undefined|NaN/.test(q('.tr .tr-card').textContent)) fail('the ' + id + ' tour\'s "' + t + '" has a hole in it');
      st = steps.filter(function (x) { return x.step.title === t; })[0];
      if (!st) fail('the ' + id + ' tour shows "' + t + '", which is none of its steps');
      if (!TT().util.sels(st.step).some(function (s) { var e = q(s); return e && e.isConnected !== false && !e.closest('.tr'); })) fail('the ' + id + ' tour lights "' + t + '", but its part is not on the page');
      if (q('.sy-tape')) fail('the tape stayed up under the ' + id + ' tour (busy ' + SB.UI.story.busy() + ', cutscene ' + !!q('.cs-root') + ', tour up ' + TT().active() + ', tape for ' + q('.sy-tape').getAttribute('data-for') + ')');
      return t;
    }
    function playTour(again) {
      var T = TT(), id = tourId(), steps, seen = [], k, t, skip;
      if (!id) fail('a tour is up that is not on the list (' + (q('.tr') && q('.tr').getAttribute('aria-label')) + ')');
      steps = T.util.steps(id);
      /* every step's words, the ones not on screen now included */
      steps.forEach(function (x) {
        if (!x.step.title || !x.step.why || words(x.step.body) < 1 || words(x.step.body) > 35) fail('the ' + x.tour + ' tour\'s step "' + x.step.title + '" needs a title, a why and a body of 35 words at most (' + words(x.step.body) + ')');
      });
      skip = !again && metOrder.length === skipAt;
      if (!again) metOrder.push(id);
      for (k = 0; k < 40 && T.active(); k++) {
        t = tourCard(id, steps);
        if (skip) { pressed.push(at() + ' tour-skip/' + id); q('.tr [data-tut="tour-skip"]').click(); flush(); break; }
        if (!backDone && seen.length === 1 && t !== seen[0]) {
          pressed.push(at() + ' tour-back/' + id); q('.tr [data-tut="tour-back"]').click(); flush();
          if (q('.tr .tr-title').textContent !== seen[0]) fail('BACK on the ' + id + ' tour did not go back to "' + seen[0] + '"');
          backDone = true;
        }
        if (seen.indexOf(t) < 0) seen.push(t);
        pressed.push(at() + ' tour-next/' + id); q('.tr [data-tut="tour-next"]').click(); flush();
      }
      if (T.active()) fail('the ' + id + ' tour never ended');
      /* a step whose part was not on screen stays unseen and plays later (round 3): only a tour shown whole must be seen */
      if ((skip || seen.length >= steps.length) && !T.seen(id)) fail('the ' + id + ' tour was not marked seen');
      met[id] = { steps: steps.length, shown: Math.max(met[id] ? met[id].shown : 0, seen.length), skipped: skip || !!(met[id] && met[id].skipped),
                  unlit: steps.filter(function (x) { return seen.indexOf(x.step.title) < 0 && !(met[id] && met[id].lit.indexOf(x.step.title) >= 0); }).map(function (x) { return x.tour + ':' + x.step.title; }),
                  lit: seen.concat(met[id] ? met[id].lit : []) };
      if (skip) {
        flush();
        if (T.active()) fail('a tour is still up after SKIP THE TOUR on the ' + id + ' tour');
        if (T.util.due({ route: SB.UI.route(), has: function (sel) { return !!q(sel); }, deskReady: true }, T.seen) === id) fail('the ' + id + ' tour is due again after SKIP THE TOUR');
        if (!T.run(id, { force: true })) fail('the skipped ' + id + ' tour could not be played again');
        playTour(true);
      }
    }
    function tours() {
      var T = TT(), i;
      if (!T) return;
      for (i = 0; i < 8; i++) {
        if (!T.active() && !q('.cs-root')) { T.maybe(); if (env.later) env.later(900); T.maybe(); }
        if (!T.active()) return;
        flush();
        playTour(false);
      }
      fail('tours kept coming');
    }
    /* no screen offers a retired route (spec 15 section 14.2): SB.UI.go is watched for one */
    var RETIRED = ['week', 'bands', 'band', 'rooms', 'room', 'people', 'town', 'legacy', 'jacket'], askedRetired = [];
    (function () {
      var realGo = SB.UI.go;
      SB.UI.go = function (n, p) {
        if (RETIRED.indexOf(n) >= 0 && !(n === 'legacy' && p && p.tab === 'end')) askedRetired.push(n + ' (' + at() + ', from ' + SB.UI.route() + ')');
        return realGo.apply(this, arguments);
      };
    })();
    function noRetired() {
      if (askedRetired.length) fail('a press asked for a retired route: ' + askedRetired.join(', '));
      RETIRED.forEach(function (r) { if (q('[href="#/' + r + '"]') || q('[data-route="' + r + '"]')) fail('a link to the retired route ' + r + ' is on the page'); });
    }
    /* the coach's words now: 25 words at most each (spec 15 section 1), no holes, and the strip says the one line */
    function lines() {
      var c = cur(), st;
      [c.more, c.nudge, c.wrong].forEach(function (x) {
        if (x && words(x) > 25) fail('a walkthrough line is ' + words(x) + ' words, over 25: "' + x + '"');
        if (x && /\{|\}|undefined|NaN/.test(x)) fail('a walkthrough line has a hole in it: "' + x + '"');
      });
      st = q('.sy-strip .sy-strip-text');
      /* a strip that says anything but the phone must not label itself "Open the phone" (round 3 recheck: the craft mat note did) */
      (function () {
        var b = q('.sy-strip button.sy-strip-open'), lab = b && b.getAttribute('aria-label');
        if (b && c.target && c.target !== 'phone' && c.target !== 'lamp' && c.target !== 'tonight' && lab) fail('the strip is a button about ' + c.target + ' but is labelled "' + lab + '"');
        if (b && q('.sy-strip [data-fk="got-it"]') && lab && /Open the phone/.test(lab)) fail('a desk note with GOT IT is a button that opens the phone: "' + lab + '"');
      })();
      if (st && c.text && c.text !== c.more && st.textContent.indexOf(c.text) >= 0) fail('the strip stacks the step\'s why on its line: "' + st.textContent + '"');
    }
    /* shown: connected, not hidden, no hidden or inert ancestor, not display:none */
    function shown(e) {
      var n;
      if (!e || e.isConnected === false) return false;
      for (n = e; n && n.nodeType === 1; n = n.parentNode) {
        if (n.hidden || (n.hasAttribute && (n.hasAttribute('inert') || n.getAttribute('aria-hidden') === 'true' && n !== e && n.classList && !n.classList.contains('sy-tape')))) return false;
        if (n.style && n.style.display === 'none') return false;
      }
      if (e.getBoundingClientRect && root.navigator && root.navigator.userAgent !== 'uismoke') { var b = e.getBoundingClientRect(); if (!b.width && !b.height) return false; }
      return true;
    }
    function why(e) { var n, out = []; for (n = e; n && n.nodeType === 1; n = n.parentNode) out.push(n.localName + (n.id ? '#' + n.id : '') + (n.className ? '.' + String(n.className).split(' ').join('.') : '') + (n.hidden ? '[hidden]' : '') + (n.getAttribute('aria-hidden') ? '[aria-hidden]' : '') + (n.hasAttribute('inert') ? '[inert]' : '') + (n.style && n.style.display === 'none' ? '{none}' : '')); return out.join(' < ') + (e.isConnected === false ? ' (not connected)' : ''); }
    /* the one tape: there is one, its element carries data-taped, is shown and enabled, and it is one of `allow` */
    function theTape(allow, what) {
      var tapes, e, k, cx, cy, W, H, flat, hw, hh;
      cuts();
      lines();
      tapes = d.querySelectorAll('.sy-tape'); e = tapedEl();
      if (tapes.length !== 1) fail(tapes.length + ' tapes on the page' + (what ? ' while ' + what : ''));
      if (d.querySelectorAll('[data-taped]').length !== 1) fail(d.querySelectorAll('[data-taped]').length + ' things carry data-taped');
      if (!e) fail('the tape is up but nothing carries data-taped');
      if (e.disabled) fail('the tape is on ' + describe(e) + ', which is disabled');
      if (!shown(e)) fail('the tape is on ' + describe(e) + ', which is not shown (' + why(e) + ')');
      if (allow && !allow.some(function (s) { return e.matches(s); })) fail('the tape is on ' + describe(e) + ', not on one of ' + allow.join(' | ') + (what ? ' (' + what + ')' : ''));
      /* where it comes to rest, on the window (it is 134 x 55 and turned) */
      k = (tapes[0].offsetWidth || 134) / 134;
      cx = parseFloat(tapes[0].style.left) + 67 * k; cy = parseFloat(tapes[0].style.top) + 27.5 * k; W = root.innerWidth || 1280; H = root.innerHeight || 800;
      flat = /(^|[^0-9])-?90deg/.test(String(tapes[0].style.getPropertyValue ? tapes[0].style.getPropertyValue('--tr') : ''));
      hw = (flat ? 28 : 72) * k; hh = (flat ? 67 : 58) * k;
      if (!(cx - hw >= 0 && cy - hh >= 0 && cx + hw <= W && cy + hh <= H)) fail('the tape on ' + describe(e) + ' hangs off the window: centre ' + Math.round(cx) + ',' + Math.round(cy));
      return e;
    }
    function taped(sel, what) { var e = theTape([sel], what); if (e !== q(sel) && !e.matches(sel)) fail('the tape is not on ' + sel); return e; }
    /* the things the guide tells apart by whose they are carry data-tut-ref (a band, room, request or job id) */
    var REFD = /^(vet-|room-ask|room-row|offer-take|tell-band|find-room|roster-band|ask-band|crew-ask|todo-do|todo-job|bill-up|feed-post)/;
    function press(e) {
      var t = e.getAttribute('data-tut');
      if (t && REFD.test(t) && !e.getAttribute('data-tut-ref')) fail(describe(e) + ' has no data-tut-ref');
      pressed.push(at() + ' ' + describe(e)); e.click(); flush(); }
    function tap(sel, what) { var e = taped(sel, what); press(e); return e; }
    function expect(step, stage) {
      cuts();
      var c = cur();
      if (c.step !== step || (stage && c.stage !== stage)) fail('expected ' + step + (stage ? ':' + stage : ''));
      lines();
      clean();
    }
    function text() { var c = cur(); return (c.text || '') + ' ' + (c.more || ''); }
    function clean() { var t = text(); if (!/\S/.test(t) || /\{|\}|undefined|  |\.,|, ,| \./.test(t)) fail('the step text has a hole in it: "' + t + '"'); }
    function fk(v) { return '[data-fk="' + v + '"]'; }
    function tut(n) { return '[data-tut="' + n + '"]'; }
    function hit(id) { return '#desk .dk-hit[data-obj="' + id + '"]'; }
    var NIGHT = '#nightclock .ck-call';
    var WEEKEND = '[data-fk="closeweek"]:not([disabled])';
    function nightSel() { return q(WEEKEND) && !q(NIGHT) ? WEEKEND : NIGHT; }
    function show() { return S().shows[cur().showId || SB.Tutorial.showOf(S()).id]; }
    /* the ways to get somewhere that every step may point at: a desk object, putting a close-up down, the phone's tabs
     * and rows, the clip of the show */
    var NAV = ['#desk .dk-hit', '.cu-down', fk('back'), tut('tab-messages'), '.ph-row', tut('open-notebook'), tut('room-row')];

    /* the night clock's CALL IT A NIGHT, asked once while something is still undone (NOT YET / CALL IT A NIGHT) */
    function callNight() {
      var nc = q('#nightclock'), a;
      q(nightSel()).click(); flush();
      a = nc && nc.querySelector('.ck-ask');
      if (a) { a.querySelector('[data-fk="callnight"]').click(); flush(); }
      if (SB.UI.playing()) SB.UI.fire('sb-play', { cmd: 'pause', by: 'player' });
    }
    /* let the days go by, through the interface, until done() */
    function time(done, what) {
      var i, e, c, bs, s;
      for (i = 0; i < 400; i++) {
        s = S();
        flush();
        if (done()) return;
        if (!q('.cs-root')) { tours(); noRetired(); }
        if (q('.cs-root')) { c = SB.Chapters.nextCutscene(s); seenCuts.push(c ? c.key : coachKey()); q('.cs-root .cs-skip').click(); continue; }
        if (q('.sy-card')) { nearCheck(); cards.push(q('.sy-card').getAttribute('data-patch')); q('.sy-card .sy-card-go').click(); continue; }
        e = live('#overlay .sb-check');
        if (e) { bs = e.querySelectorAll('button'); bs[bs.length - 1].click(); continue; }
        e = live('#overlay .sb-decision') || live('#overlay .cc-slap');
        if (e) {
          bs = Array.prototype.filter.call(e.querySelectorAll('button'), function (b) { return !b.disabled; });
          if (!bs.length) fail('a card with nothing to press: ' + e.textContent.slice(0, 80));
          c = bs.filter(function (b) { return /^\s*\d*\s*(later|keep waiting|close)\b/i.test(b.textContent); })[0] || bs[0];
          c.click(); continue;
        }
        if (SB.UI.route() === 'night') { if (done()) return; fail('the night opened while waiting for ' + what); }
        if (s.clock.phase === 'CLOSE') {
          if (SB.UI.route() !== 'close') SB.UI.go('close');
          e = q('#main .cc-tab--big.is-hot') || q('#main .cc-tab--big');
          if (!e) fail('the close-out has no button to go on');
          e.click(); continue;
        }
        if (s.clock.stop && (s.clock.stop.kind === 'EVENING' || s.clock.stop.kind === 'END_OF_WEEK')) {
          if (cur().target === 'lamp') {
            /* waiting: the notebook's DATES tab once (inside the notebook), else SKIP AHEAD or CALL IT A NIGHT on the clock */
            e = theTape([nightSel(), '#nightclock .ck-skip', tut('nb-tab') + '[data-tut-ref="dates"]'], 'waiting for ' + what);
            if (!e.matches(nightSel())) { press(e); if (SB.UI.playing()) SB.UI.fire('sb-play', { cmd: 'pause', by: 'player' }); continue; }
          }
          callNight();
          continue;
        }
        SB.UI.fire('sb-play', { cmd: 'next' });
      }
      e = q('#overlay');
      fail('time ran out waiting for ' + what + (e && /\S/.test(e.textContent || '') ? '; on the overlay: "' + String(e.textContent).replace(/\s+/g, ' ').slice(0, 200) + '"' : ''));
    }
    /* follow the tape inside one step: press what it is on (one of `allow`, or a way to get there), call it a night when
     * the guide says to wait; stop once the step is over. A press that changes nothing twice over fails. */
    function follow(step, allow, o) {
      var i, e, k0, same = 0, last = null, c;
      o = o || {};
      for (i = 0; i < (o.max || 60); i++) {
        cuts();
        c = cur();
        if (c.step !== step) return;
        if (o.stop && o.stop()) return;
        if (c.wait) {
          k0 = at();
          time(function () { var x = cur(); return x.step !== step || !x.wait || at() !== k0; }, step + ' (' + k0 + ')');
          continue;
        }
        e = theTape(allow.concat(NAV), step + ':' + c.stage);
        if (o.on && o.on(e)) { flush(); continue; }
        k0 = at() + '|' + SB.UI.route() + '|' + describe(e) + '|' + JSON.stringify(S().story.tutorial) + '|' + (q('#main') ? q('#main').textContent : '') + '|' + (q('#overlay') ? q('#overlay').textContent : '');
        press(e);
        if (k0 === last) { if (++same >= 2) fail('pressing ' + describe(e) + ' changed nothing (' + at() + ')'); } else same = 0;
        last = k0;
      }
      fail('the step ' + step + ' never finished: last pressed ' + pressed.slice(-4).join(', '));
    }
    /* the to-do list is put away once its steps are over (a player closes it before the night) */
    function todoAway() { var e = live('.sb-scrim [data-fk="ev-close"]'); if (e) { e.click(); flush(); } }
    function goesTo(step) { cuts(); if (cur().step !== step) fail('after the step before, the guide is on ' + at() + ', not ' + step); }

    /* the desk has six things and that is all (spec 15 section 14.1); a greyed one does not open */
    var SIX = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];
    function deskSix() {
      var on, r0, locked;
      if (SB.UI.route() !== 'desk') fail('the desk check is not at the desk');
      on = Array.prototype.filter.call(d.querySelectorAll('#desk .dk-hit[data-obj]'), function (e) { return !e.hidden; }).map(function (e) { return e.getAttribute('data-obj'); });
      if (on.slice().sort().join(',') !== SIX.slice().sort().join(',')) fail('the desk has ' + on.join(',') + ', not the six things');
      locked = SB.Desk.objects().filter(function (o) { return o.locked && !o.hidden; });
      locked.forEach(function (o) {
        r0 = SB.UI.route();
        q(hit(o.id)).click(); flush();
        if (SB.UI.route() !== r0 || q('.sb-scrim .ev-card')) fail('the greyed ' + o.id + ' opened');
      });
      log.push('desk: ' + on.join(',') + '; greyed ' + (locked.map(function (o) { return o.id; }).join(',') || 'none'));
    }
    var P = [];
    /* need: a selector that must be on the page before the phase runs (the host waits for it: the night plays out in real time) */
    function phase(name, shot, run, need) { P.push({ name: name, shot: shot, need: need || null, run: function () { run(); log.push(name + ' -> ' + at() + ' (' + day() + ')'); } }); }

    /* 1 TIME: two beats on the clock, each with GOT IT on the strip; the tape on the clock itself */
    phase('time: the clock, two beats', '01-TIME', function () {
      var n, ok;
      if (S().director.queue.length) fail('a week event is queued while the first show is walked through');
      deskSix();
      /* 2026-12-01 (user: "just the ui then the phone"): the desk's frame tour plays first and its clock cards end the clock
         lesson; the lesson's own two beats only show when the tours are off */
      cuts();
      if (cur().step !== 'TIME') {
        if (!(SB.UI.tour && SB.UI.tour.seen('desk'))) fail('the clock lesson ended without the desk tour (' + cur().step + ')');
        goesTo('REQUEST');
        return;
      }
      for (n = 1; n <= SB.Tutorial.TIME_BEATS; n++) {
        expect('TIME', 'B' + n);
        if (cur().target !== 'clock') fail('the clock lesson points at ' + cur().target);
        theTape(['#nightclock', '#nightclock *'], 'the clock lesson');
        ok = q('.sy-strip [data-fk="clock-ok"]');
        if (!ok) fail('beat ' + n + ' of the clock lesson has no GOT IT on the strip');
        if (q('.sy-strip .sy-strip-text') && q('.sy-strip .sy-strip-text').textContent.indexOf(cur().more) < 0) fail('the strip does not say beat ' + n + ': "' + q('.sy-strip').textContent + '"');
        pressed.push(at() + ' clock-ok'); ok.click(); flush();
      }
      if (SB.Tutorial.TIME_BEATS > 2) fail('the clock lesson is ' + SB.Tutorial.TIME_BEATS + ' beats, not two');
      goesTo('REQUEST');
    });
    /* 2 REQUEST: the phone opens; the band's message */
    phase('request: the phone, the band\'s message', '02-REQUEST', function () {
      var rq = cur().requestId;
      expect('REQUEST');
      if (!rq) fail('the walkthrough has no request to follow');
      follow('REQUEST', [hit('phone'), '.ph-row' + fk('c-q:' + rq)]);
      goesTo('VET');
      /* round 3 (Q5): from a new game to the first real choice (the press on the band's message) is 12 presses or fewer,
         the tour cards counted separately: another lane's tours cut those */
      (function () {
        var n = 0, tour = 0, i;
        for (i = 0; i < pressed.length; i++) { n++; if (/ tour-(next|back|skip)\//.test(pressed[i])) tour++; if (/data-tut=req-row/.test(pressed[i])) break; }
        log.push('presses to the first real choice: ' + n + ' (' + (n - tour) + ' without the tour cards, ' + tour + ' tour cards); the aim is 12 or fewer');
        if (root.process && root.process.versions && root.process.versions.node) console.log('  presses from a new game to the first real choice: ' + n + ' (' + tour + ' of them tour cards; aim 12 or fewer)');
        if (n - tour > 12) fail('the first real choice takes ' + (n - tour) + ' presses even without the tour cards');
      })();
      if (SB.UI.route() !== 'inbox') fail('reading the message left the phone');
      if (!SB.Mail.inbox(S()).some(function (m) { return m.read && m.refs && m.refs.requestId === rq; }) && !S().mail.messages.some(function (m) { return m.read && m.id === S().requests[rq].messageId; })) fail('opening the band\'s message did not mark it read');
      ['messages', 'feed'].forEach(function (t) { var e = q('#main ' + tut('tab-' + t)); if (e && e.getAttribute('aria-selected') === null) fail('the phone\'s ' + t + ' tab has no aria-selected'); });
    });
    /* 3 VET: LISTEN, THEIR PAGE, ASK AROUND, each a press that spends time; the answer comes in the morning */
    phase('vet: listen, their page, ask around', '03-VET', function () {
      var band = SB.Tutorial.cast(S()).touring, l0;
      ['LISTEN', 'PAGE', 'AROUND'].forEach(function (k) {
        expect('VET', k);
        l0 = SB.Week.tonight(S()).left;
        follow('VET', [tut('vet-' + k)], { stop: function () { return cur().stage !== k; } });
        if (q('[data-tut="vet-' + k + '"]') && !q('[data-tut="vet-' + k + '"][data-tut-ref]')) fail('vet-' + k + ' has no data-tut-ref');
        if (!(S().bands[band].vet && S().bands[band].vet[k] != null)) fail(k + ' did not check the band');
        if (SB.Week.tonight(S()).left >= l0 && !(SB.Week.tonight(S()).stay)) fail(k + ' took no time');
      });
      expect('VET', 'WAIT');
      if (!cur().wait || !/night/i.test(cur().more || '')) fail('after the three checks the guide does not say to call it a night: "' + cur().more + '"');
      taped(NIGHT, 'the vet wait');
      /* round 3 (F1): the first waiting night has something to do besides calling it a night: the to-do list is open */
      (function () {
        var o = SB.Desk.objects().filter(function (x) { return x.id === 'tonight'; })[0];
        if (!o || o.locked) fail('the to-do list is still greyed on the first waiting night');
        if (SB.Tutorial.deskOpen(S(), 'tonight') !== true || SB.Tutorial.lets(S(), 'EVENING') !== true) fail('the walkthrough does not say the to-do list is open on the first waiting night');
        if (SB.Tutorial.deskOpen(S(), 'wall') !== false) fail('the flyer board came out before the flyer');
        if (!/to-do/.test(cur().more || '')) fail('the first waiting night does not point at the to-do list: "' + cur().more + '"');
        if (SB.Tutorial.lets(S(), 'SMALL') || SB.Tutorial.lets(S(), 'REQUEST')) fail('the walkthrough lets a small text or a new request in before the room is asked / the flyer is up');
      })();
      follow('VET', []);
      goesTo('ROOM');
    });
    /* 4 ROOM: FIND A ROOM on the band's page, ask the room about the date, wait for its answer */
    phase('room: find a room, ask it', '04-ROOM', function () {
      expect('ROOM', 'ASK');
      follow('ROOM', [tut('find-room'), tut('room-ask'), tut('room-row')], { stop: function () { return cur().stage !== 'ASK'; } });
      if (!SB.Tutorial.showOf(S())) fail('asking the room made no draft show');
      /* round 3 (F1): the house host answers the same night, so the step is already on TAKE (no waiting stage) */
      if (cur().step === 'ROOM') fail('the host did not answer the same night (' + at() + ')');
      if (SB.Tutorial.hostTonight !== true) fail('SB.Tutorial.hostTonight is not true');
      if (!SB.Tutorial.lets(S(), 'SMALL')) fail('a small text is still held after the room was asked');
      goesTo('TAKE');
    });
    /* 5 TAKE: the room's answer: TAKE the night (a yes is a yes), then TELL THEM IT'S ON */
    phase('take: the room says yes, take it, tell the band', '05-TAKE', function () {
      var s;
      expect('TAKE', 'TAKE');
      follow('TAKE', [tut('offer-take'), '.ph-row', tut('tell-band')], { stop: function () { return cur().stage === 'HELD'; } });
      s = show();
      if (!s || s.status !== 'CONFIRMED') fail('TAKE did not book the night (' + (s && s.status) + ')');
      /* round 3 (Q3): the first show lands a week out: 7 to 9 days after the band wrote */
      (function () {
        var q0 = S().requests[cur().requestId || SB.Tutorial.cast(S()).requestId], n = q0 ? s.day - q0.day : -1;
        if (!q0 || n < 7 || n > 9) fail('the guided show is ' + n + ' days after the request, not 7 to 9');
        if (q0.shortNotice) fail('the guided request is flagged short notice');
        log.push('the show is ' + n + ' days after the request (day ' + s.day + ')');
      })();
      goesTo('DRAFT');
    });
    /* 6 DRAFT: the notebook's show page: the three bands from the roster into the bill, in the booker's order */
    phase('draft: the show page, the bill', '06-DRAFT', function () {
      var ids;
      expect('DRAFT');
      follow('DRAFT', [hit('notebook'), '#desk .dk-hit', tut('roster-band'), tut('bill-slot')]);
      goesTo('ASKS');
      ids = SB.Card.draft(S(), show().id);
      if (ids.length < 3) fail('the draft has ' + ids.length + ' bands');
      if (S().story.tutorial.wrong && S().story.tutorial.wrong.DRAFT) fail('the bill was drafted wrong: ' + S().story.tutorial.wrong.DRAFT);
    });
    /* 7 ASKS: ask the locals and sound, wait for every yes */
    phase('asks: the locals and sound', '07-ASKS', function () {
      expect('ASKS');
      follow('ASKS', [tut('ask-band'), tut('crew-ask'), fk('cr-sound-house'), tut('card-row'), fk('details')], { max: 80 });
      goesTo('FLYER');
      if (!(show().crew && show().crew.sound)) fail('sound did not say yes');
      if (!SB.Jobs.billDone(S(), show())) fail('the bill is not done at the flyer');
    });
    /* 8 FLYER: the craft mat: a first-timer's booking name, LAY IT OUT, then print */
    phase('flyer: the craft mat', '08-FLYER', function () {
      expect('FLYER');
      follow('FLYER', [hit('paper'), tut('layout-auto'), tut('print') + ' *', tut('print'), tut('flyer-make'), '[data-tut="name-sheet"] *'], { on: function (e) {
        var inp;
        if (!e.closest('[data-tut="name-sheet"]')) return false;
        inp = q('#main [data-tut="name-sheet"] input');
        if (!inp) fail('the name sheet has no field to type in');
        inp.value = 'Extension Cord Booking';
        /* a real browser keeps NAME IT greyed until the field hears an input event */
        if (typeof root.Event === 'function' && inp.dispatchEvent) inp.dispatchEvent(new root.Event('input', { bubbles: true }));
        press(q('#main [data-tut="name-sheet"] [data-fk="name-done"]'));
        if (S().player.bookingName !== 'Extension Cord Booking') fail('the name sheet did not save the booking name ("' + S().player.bookingName + '")');
        return true;
      } });
      goesTo('WORD');
      if (!(show().promo && show().promo.flyer)) fail('the flyer step ended with no flyer printed');
    });
    /* 9 WORD: the to-do list: jobs that get the word out, then something for yourself */
    phase('word: the to-do list', '09-WORD', function () {
      expect('WORD');
      follow('WORD', [hit('tonight'), tut('next-go'), tut('todo-do'), tut('todo-job'), tut('todo-activity'), '.ev-item', fk('ev-go'),
                      '.wo-card ' + fk('wo-done'), fk('go-word'), '[data-fk^="td-wo-"]'], { max: 80 });
      if (!S().story.tutorial.wordOut) fail('the word step went by without the get-the-word-out sheet');
      goesTo('WAIT');
    });
    /* 10 WAIT: skip ahead to the show */
    phase('wait: the days to the show', '10-WAIT', function () {
      var cl = SB.UI.story && SB.UI.story.closedLine, nx;
      expect('WAIT');
      /* round 3 (F14): the closed-evening line is public and says how far the player's next show is */
      if (typeof cl !== 'function') fail('SB.UI.story.closedLine is not exported');
      nx = cl({ stop: 'END_OF_WEEK', day: S().clock.day }, S());
      if (!nx.show || nx.show.day !== show().day || nx.show.days !== show().day - S().clock.day) fail('closedLine does not say where the next show is: ' + JSON.stringify(nx.show));
      if (!/on tonight/.test(cl({ stop: 'SHOW_NIGHT', day: show().day }, S()).t) || /on tonight/.test(cl({ stop: 'SETTLE', day: show().day }, S()).t)) fail('SHOW_NIGHT says the show is on tonight, SETTLE does not');
      if (!/over/.test(cl({ stop: 'SETTLE', day: show().day }, S()).t)) fail('SETTLE has no line of its own: "' + cl({ stop: 'SETTLE', day: show().day }, S()).t + '"');
      follow('WAIT', [tut('todo-do'), hit('tonight'), tut('next-go'), tut('nb-tab') + '[data-tut-ref="dates"]', '#nightclock .ck-skip', NIGHT], { max: 80 });
      if (!pressed.some(function (x) { return /nb-tab\/dates/.test(x); })) fail('the wait went by without the notebook\'s DATES page');
      if (SB.UI.route() !== 'night') time(function () { return SB.UI.route() === 'night'; }, 'the night of the show');
      goesTo('DOOR');
      todoAway();
      if (show().status !== 'CONFIRMED') fail('the show is ' + show().status + ' on its night');
      if (seenCuts.some(function (k) { return !/^TUT_/.test(k); })) fail('a chapter scene played before the guided show: ' + seenCuts.join(', '));
      /* round 3 (B2): once the flyer is up one new band may write; no more than that before the show is played */
      if (Object.keys(S().requests).length > 2) fail('more than one new request arrived before the guided show was played (' + Object.keys(S().requests).length + ')');
      if (Object.keys(S().requests).length === 2 && !(show().promo && show().promo.flyer)) fail('a second request arrived before the guided show\'s flyer was up');
    });
    /* 11 DOOR: you are the door */
    phase('door: open the doors', '11-DOOR', function () {
      var i, e;
      tap(fk('open'), 'the doors');
      function answerNote() { var n = q('#main .nt-note .nt-tab:not([disabled])'); if (n) { n.click(); flush(); return true; } return false; }
      /* while the night plays back the guide keeps quiet (js/ui/story.js, body.nt-playing): skip on to the pay sheet */
      for (i = 0; i < 400 && (cur().step === 'DOOR' || !q('#main ' + tut('settle-pay'))); i++) {
        if (answerNote()) continue;
        e = tapedEl() || q(fk('skip') + ':not([disabled])');
        if (!e) fail('nothing to press while the night plays');
        e.click();
        flush();
      }
      /* round 3 (B4 a): the guided night asks two or three calm things, and the walk answered each as it came up */
      i = show().night && show().night.choices ? show().night.choices.length : 0;
      if (i < 2 || i > 3) fail('the guided night asked ' + i + ' things, not two or three');
      goesTo('SETTLE');
    });
    /* 12 SETTLE: the pay sheet: PAY EVERYBODY, and the night goes straight to the ratings (no envelope keep-choice) */
    phase('settle: the pay sheet', '12-SETTLE', function () {
      var v = SB.Night.settleView(S(), cur().showId);
      if (v.gap > 0 || v.left < 0) fail('the show the texts built lost money: gap ' + v.gap + ', left ' + v.left);
      env.settle = { paid: v.door.paid, gross: v.door.gross, left: v.left };
      env.floor = show().night && show().night.floor ? show().night.floor.paid : null;
      follow('SETTLE', [tut('settle-pay'), tut('settle-step') + ' *', tut('settle-step'), tut('settle-sheet') + ' *']);
      if (show().status !== 'PLAYED') fail('the show is not played after PAY EVERYBODY');
      if (q('#main .nt-tab[data-option="custom"]') || q('#main [data-fk="opt-0"]')) fail('the old envelope keep-choice is still up after the pay sheet');
      if (SB.UI.route() !== 'ratings') fail('after PAY EVERYBODY the night went to ' + SB.UI.route() + ', not the ratings');
      goesTo('RATINGS');
    });
    /* 13 RATINGS: the rating screens */
    phase('ratings: the screens', '13-RATINGS', function () {
      follow('RATINGS', [tut('rate-next')], { max: 30 });
      goesTo('FEED');
    });
    /* 14 FEED: tap a post, keep its lesson */
    phase('feed: tap a post, keep it', '14-FEED', function () {
      follow('FEED', [tut('feed-post'), tut('feed-file'), tut('feed-done'), tut('tab-feed'), hit('phone')], { max: 30 });
      goesTo('FILES');
      if (!S().feed.posts.some(function (p) { return p.filed !== null && p.filed !== undefined; })) fail('no post was filed');
      /* the clock is still on the show's night after it was played: the line has to follow the show, not the stop */
      (function () {
        var stop = S().clock.stop, cl = SB.UI.story.closedLine, x, sid = stop && stop.showId;
        if (!stop || stop.kind !== 'SHOW_NIGHT' || !sid || S().shows[sid].status !== 'PLAYED') return;
        x = cl({ stop: 'SHOW_NIGHT', day: S().clock.day }, S());
        if (/on tonight|night screen/.test(x.t)) fail('after the show the closed-evening line still says it is on tonight: "' + x.t + '"');
        if (!/done/.test(x.t)) fail('after the show the closed-evening line does not say the show is done: "' + x.t + '"');
      })();
    });
    /* 15 FILES: the drawer, where the lessons live */
    phase('files: the drawer', '15-FILES', function () {
      follow('FILES', [hit('drawer'), tut('feed-done')], { max: 20 });
      if (SB.UI.route() !== 'files') fail('the walkthrough ended away from the folder (' + SB.UI.route() + ')');
      if (S().story.tutorial.on) fail('the walkthrough is still on after the folder was opened (' + at() + ')');
      tours();
      ['shows', 'lessons', 'patches'].forEach(function (t) {
        var b = q('#main [data-tut="fold-tab"][data-tut-ref="' + t + '"]');
        if (!b) fail('the folder has no ' + t + ' tab');
        b.click(); flush();
        if (q('#main [data-tut="fold-tab"][data-tut-ref="' + t + '"]').getAttribute('aria-selected') !== 'true') fail('the folder\'s ' + t + ' tab is not marked open after pressing it');
      });
      if (!q('#main .fl-patch')) fail('the folder\'s PATCHES tab shows no patch');
      q('#main [data-tut="fold-tab"][data-tut-ref="shows"]').click(); flush();
      if (!q('#main .fl-row')) fail('the played show is not in the folder');
    });
    /* after the walkthrough: back at the desk, the setup (spec 14, held to the end by spec 15); no recap card (retired) */
    phase('after: the setup at the desk', '16-SETUP', function () {
      var i, e, c, rs, tg, inp;
      if (!SB.Chapters.setup || !SB.Chapters.setup(S())) return;       // a game that was not made to ask later
      if (live('#overlay .sy-recap') || q('.cs-root')) fail('a recap card or the setup came up over the folder');
      e = q('#main .cu-down');
      if (!e) fail('the folder has no way back to the desk');
      e.click(); flush();
      if (SB.UI.route() !== 'desk') fail('putting the folder down did not go back to the desk');
      function up() { c = q('.cs-root') ? SB.Chapters.nextCutscene(S()) : null; return !!(c && c.key === 'GOING_AWAY_setup'); }
      for (i = 0; i < 6 && !up(); i++) flush();
      if (live('#overlay .sy-recap')) fail('the retired recap card came up at the desk');
      if (!up()) fail('the setup scene did not play at the desk after the walkthrough (setup ' + S().story.setup + ', queue: ' + S().story.cutscenes.map(function (x) { return x.key; }).join(', ') + ')');
      for (i = 0; i < 4 && !q('.cs-root .cs-reply'); i++) flush();
      rs = d.querySelectorAll('.cs-root .cs-reply'); tg = q('.cs-root .cs-toggle');
      if (rs.length !== 3 || !tg) fail('the setup does not ask how to keep going with the day job under it (' + rs.length + ' replies)');
      rs[0].click(); flush();
      inp = q('.cs-root .cs-bandcard input');
      if (!inp) fail('the setup did not go on to ask about your band');
      inp.value = 'Wet Cement';
      q('.cs-root [data-fk="band-done"]').click(); flush();
      for (i = 0; i < 8 && q('.cs-root'); i++) { q('.cs-root .cs-skip').click(); flush(); }
      if (q('.cs-root')) fail('the setup scene did not close');
      if (S().story.setup !== 'DONE') fail('the setup was not marked asked (' + S().story.setup + ')');
      seenCuts.push('GOING_AWAY_setup');
    });
    phase('after: the walkthrough is over', null, function () {
      var missed;
      flush(); tours(); noRetired();
      if (SB.UI.route() === 'desk') deskSix();
      missed = TT() ? TT().list().filter(function (x) { return !met[x.id]; }).map(function (x) { return x.id; }) : [];
      /* round 3 (Q5): a tour plays when its part first matters, so the walk need not meet every one: the door, pay and
         ratings tours come after their moment and the desk's six things one for each visit. It must meet a good few. */
      if (TT() && metOrder.length < 6) fail('the guided show met only ' + metOrder.length + ' tours (' + metOrder.join(', ') + '), not met: ' + missed.join(', '));
      if (TT() && missed.length) log.push('tours not met on the way: ' + missed.join(', '));
      if (TT() && !metOrder.some(function (id) { return met[id].skipped; })) fail('no tour was skipped with SKIP THE TOUR');
      if (TT() && !backDone) fail('no tour step was gone back over with BACK');
      log.push('tours ' + metOrder.map(function (id) { return id + ' ' + met[id].shown + '/' + met[id].steps + (met[id].skipped ? ' (skipped, then played)' : '') + (met[id].unlit.length ? ' [not on screen: ' + met[id].unlit.join('; ') + ']' : ''); }).join(', '));
      if (S().story.tutorial.done === null || S().story.tutorial.done === undefined) fail('the walkthrough did not finish');
      if (q('.sy-tape')) fail('the tape is still up after the last step');
      /* round 3 (F24): the standing reminder reads "Next:", never "Text from next" */
      Array.prototype.forEach.call(d.querySelectorAll('.sy-strip--next .sy-strip-open'), function (e) {
        var a = e.getAttribute('aria-label') || '';
        if (/text from next/i.test(a) || !/^Next: /.test(a)) fail('the reminder strip reads "' + a + '"');
      });
      if (cards.indexOf('DOORS_AT_8') >= 0 && !nearSeen) fail('the first patch card came up without its ALMOST SEWN ON list');
      if (typeof env.floor !== 'number') fail('the guided show kept no crowd floor');
      if (env.settle.paid < env.floor) fail('the guided show drew ' + env.settle.paid + ' paying, under its floor ' + env.floor);
      if (root.process && root.process.env && root.process.env.SB_WALK_DEBUG) console.log('  every press: ' + pressed.join(' / '));
      log.push('settle ' + JSON.stringify(env.settle) + ' (floor ' + env.floor + ')' + '; cutscenes ' + seenCuts.join(', ') + '; ' + pressed.length + ' presses');
    });

    return { phases: P, log: log, at: at, pressed: pressed };
  }
  root.SBTutorialWalk = SBTutorialWalk;
  /* node test/tutorial-walk.js: the walk on the fake DOM of test/uismoke.js, in this same process */
  if (typeof require === 'function' && typeof module !== 'undefined' && require.main === module) {
    process.argv.push('--only', 'tutorial');
    if (process.argv.indexOf('--verbose') < 0 && process.env.SB_WALK_VERBOSE) process.argv.push('--verbose');
    require('./uismoke.js');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
