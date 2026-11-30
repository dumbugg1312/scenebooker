/* test/flowpaths.js — six game paths played through the real screens, after the guided first show (spec 15, sections 3,
 * 5, 10, 11, 13 and 14):
 *   1. vetting turns up a bad band: PASS on it from the phone; another one booked anyway carries the risk (SB.Vet.anywayRisk)
 *   2. bill trouble on the phone: bad blood pulls a band, a solo acoustic offer (taken, and turned down), a band drops
 *   3. reposting from THE FEED the day after a show
 *   4. a second show booked by the player with the walkthrough off: request, vet, room dates, take, tell the band, the
 *      notebook's show page, the asks, the flyer, the to-do list, the night, the pay sheet, the ratings, the feed; PLAYED
 *   5. the end of the week: CLOSE THE WEEK on the clock, the week's page, the next week
 *   6. nothing comes up in front of the night, the pay sheet or the ratings (js/ui/tour.js: the door, the settle and the
 *      ratings have one card, 'aftershow' in js/content/tours.js, on the desk after the show), by the tour's own timer
 *      (js/ui/tour.js tick), the way it does in a browser
 *   7. round 4 (Q3, G5): the tours block nothing. Paths 1 to 5 are played with whatever tour card is due left up: no path
 *      presses NEXT or SKIP THE TOUR, every press is checked to reach its control exactly once, and the end of the last
 *      path checks that presses really were made under a card and that every tour left up ended by itself (toursCheck)
 * Engine calls only set up states that are hard to reach (a band's hidden bad news, a planted trouble, a fresh request);
 * every step under test is a press on the screen's own button (data-fk / data-tut).
 *
 *   node test/flowpaths.js          runs on the fake DOM of test/uismoke.js (it loads uismoke with --only flowpaths)
 *   SB_FLOW_DEBUG=1 node test/flowpaths.js   prints what is on the page when a phase fails
 *
 *   SBFlowPaths(env) -> { phases: [{ name, run }] }    env: { flush(), later(ms), tick() } (tick: the tour timer once)
 */
(function (root) {
  'use strict';
  function SBFlowPaths(env) {
    var SB = root.SB, d = root.document, P = [], pressed = [], ctx = {};
    function S() { return SB.UI.game(); }
    function q(sel, inEl) { return (inEl || d).querySelector(sel); }
    function all(sel, inEl) { return Array.prototype.slice.call((inEl || d).querySelectorAll(sel)); }
    function flush() { if (env.flush) env.flush(); }
    function route() { return SB.UI.route(); }
    function day() { var c = S() && S().clock; return c ? 'day ' + c.day + ' ' + c.phase + (c.stop && c.stop.kind ? '/' + c.stop.kind : '') : 'no clock'; }
    function debugDump() {
      if (!(root.process && root.process.env && root.process.env.SB_FLOW_DEBUG)) return;
      console.log('  pressed: ' + pressed.slice(-30).join(' / '));
      console.log('  on the page: ' + all('#main [data-tut], #main [data-fk], #overlay [data-fk], #nightclock [data-fk], .sb-scrim [data-fk]').map(function (e) {
        return (e.getAttribute('data-tut') ? 't=' + e.getAttribute('data-tut') : 'f=' + e.getAttribute('data-fk')) + (e.disabled ? '(off)' : ''); }).join(' '));
      if (ctx.sid && S()) console.log('  asks: ' + Object.keys(S().asks || {}).map(function (k) { return S().asks[k]; }).filter(function (a) { return a.showId === ctx.sid || (a.payload && a.payload.showId === ctx.sid); }).map(function (a) { return a.kind + ' ' + a.toId + ' ' + a.status + ' fee=' + (a.payload && a.payload.fee) + ' slot=' + (a.payload && a.payload.wantSlot) + ' ' + JSON.stringify(a.answer || a.why || a.reason || a.result || null).slice(0, 200); }).join(' | '));
      console.log('  main text: ' + String((q('#main') || { textContent: '' }).textContent).replace(/\s+/g, ' ').slice(0, 600));
    }
    function fail(msg) { debugDump(); throw new Error('[' + route() + ', ' + day() + '] ' + msg); }
    /* shown: connected, nothing hidden or inert above it */
    function shown(e) {
      var n;
      if (!e || e.isConnected === false) return false;
      for (n = e; n && n.nodeType === 1; n = n.parentNode) {
        if (n.hidden || (n.hasAttribute && n.hasAttribute('inert'))) return false;
        if (n.classList && n.classList.contains('is-leaving')) return false;
        if (n.style && n.style.display === 'none') return false;
      }
      return true;
    }
    function live(sel, inEl) { return all(sel, inEl).filter(shown)[0] || null; }
    function describe(e) {
      return e ? ((e.getAttribute('data-tut') ? 't=' + e.getAttribute('data-tut') + (e.getAttribute('data-tut-ref') ? '/' + e.getAttribute('data-tut-ref') : '') : '') ||
                  (e.getAttribute('data-fk') ? 'f=' + e.getAttribute('data-fk') : '') || (e.getAttribute('data-obj') ? 'desk ' + e.getAttribute('data-obj') : '') || String(e.className)) : 'nothing';
    }
    /* press a real, enabled, shown control. Round 4: a tour card may be up when it is pressed (tours() below leaves it up):
       the press must reach the control all the same, so every press is watched on its way to the page */
    function press(x, what) {
      var e = typeof x === 'string' ? live(x) : x, under = cardUp(), got = 0, hear = function () { got++; };
      if (!e) fail('nothing to press for ' + (what || x));
      if (e.disabled) fail(describe(e) + ' is disabled (' + (what || '') + ')' + (e.textContent ? ': "' + String(e.textContent).replace(/\s+/g, ' ').trim().slice(0, 120) + '"' : ''));
      if (!shown(e)) fail(describe(e) + ' is not shown (' + (what || '') + ')');
      if (e.closest && e.closest('.tr')) fail(describe(e) + ' is part of a tour card (' + (what || '') + '): the paths press the page, never the card');
      e.addEventListener('click', hear);
      pressed.push(describe(e)); e.click();
      e.removeEventListener('click', hear);
      if (got !== 1) fail('the press on ' + describe(e) + ' reached it ' + got + ' times' + (under ? ' with the tour card "' + under + '" up' : ''));
      if (under) { ctx.underCard = (ctx.underCard || 0) + 1; if (underSeen.indexOf(under) < 0) underSeen.push(under); }
      flush(); tours();
      return e;
    }
    function fk(v) { return '[data-fk="' + v + '"]'; }
    function tut(n, ref) { return '[data-tut="' + n + '"]' + (ref ? '[data-tut-ref="' + ref + '"]' : ''); }
    function hit(id) { return '#desk .dk-hit[data-obj="' + id + '"]'; }

    /* The cutscenes that come up on the way are let through. The tours (round 4, Q3 and G5) are no longer put away: a tour
       card sits beside the work and blocks nothing, so the paths play straight on with it up, the way a player in a hurry
       does. Nothing here presses NEXT or SKIP THE TOUR. The tour's own timer runs, as in a browser (a tick with the clock
       moved on after every press), so a tour that is due comes up, a card whose part was pressed moves on, and one whose
       part has gone is passed over. The cards themselves are read by the walkthrough test; path 6 watches that none comes
       up in front of the show night, and toursCheck() at the end that no press was lost. */
    var tourSeen = [], underSeen = [];
    function T() { return SB.UI.tour; }
    function cardUp() { var r = q('.tr'); return T().active() && r && !r.hidden ? (r.getAttribute('aria-label') || '?') : null; }
    function cuts() { for (var i = 0; i < 12 && q('.cs-root'); i++) { var b = q('.cs-root .cs-skip'); if (!b) fail('a cutscene with no skip'); b.click(); flush(); } }
    function tours() {
      var i, id;
      cuts();
      if (T().active() && env.tick) { if (env.later) env.later(400); env.tick(); }       // the tour keeps up with the screen
      if (!T().active()) { T().maybe(); if (env.later) env.later(900); T().maybe(); }      // one that is due settles and starts
      id = cardUp();
      if (id && tourSeen[tourSeen.length - 1] !== id) tourSeen.push(id);
      /* a card never blocks: no layer over the page, and the keyboard stays where it was */
      if (q('.tr-block')) fail('a tour put a blocking layer over the page');
      if (id && d.activeElement && d.activeElement.closest && d.activeElement.closest('.tr')) fail('the tour card "' + id + '" took the keyboard');
      if (id && (route() === 'night' || route() === 'ratings' || route() === 'feed')) ctx.inFront2 = (ctx.inFront2 || []).concat([route() + ': ' + id]);
    }
    /* round 4, at the end of the last path (it is not a phase of its own, so the count of phases stays what it was): the
       paths were played with tour cards up, no press was lost, and a tour left up ends by itself once its screen has gone */
    function toursCheck() {
      var i, left;
      if (!tourSeen.length) fail('tours: no tour came up on the paths, so nothing was played under a card');
      if (!(ctx.underCard > 0)) fail('tours: no press was made with a tour card up (tours met: ' + tourSeen.join(', ') + ')');
      if (ctx.inFront2 && ctx.inFront2.length) fail('tours: a card was up in front of the show night: ' + ctx.inFront2.join('; '));
      toDesk();
      for (i = 0; i < 40 && T().active(); i++) { if (cardUp()) { SB.UI.go('settings'); flush(); } if (env.later) env.later(400); env.tick(); }
      left = T().active() ? ((q('.tr') && q('.tr').getAttribute('aria-label')) || '?') : null;
      if (left) fail('tours: "' + left + '" never ended by itself after its screen had gone');
      if (q('.tr') || d.body.classList.contains('tr-on')) fail('tours: a card was left on the page');
      ctx.toursLine = tourSeen.length + ' tour cards met on the paths, ' + ctx.underCard + ' presses made with a card up (' + underSeen.length + ' different cards), none lost';
      if (root.process && root.process.versions && root.process.versions.node) console.log('  ' + ctx.toursLine);
    }
    /* cards that come up over the screen: a decision note is the player's (path 2 answers BAND_DROPS on its own) */
    function cards() {
      var e, bs, n = 0;
      for (; n < 20; n++) {
        cuts();
        if (q('.sy-card')) { q('.sy-card .sy-card-go').click(); flush(); continue; }
        e = live('#overlay .sb-check');
        if (e) { bs = e.querySelectorAll('button'); bs[bs.length - 1].click(); flush(); continue; }
        e = live('#overlay .cc-slap--stage') || live('#overlay .sb-stage-card');
        if (e) { bs = all('button', e).filter(function (b) { return !b.disabled; }); if (bs.length) { bs[bs.length - 1].click(); flush(); continue; } }
        e = live('#overlay .sb-decision') || live('#overlay .cc-slap');
        if (e && ctx.onDecision && ctx.onDecision(e)) { flush(); continue; }
        if (e) {
          bs = all('button', e).filter(function (b) { return !b.disabled; });
          if (!bs.length) fail('a card with nothing to press: ' + e.textContent.slice(0, 80));
          (bs.filter(function (b) { return /^\s*\d*\s*(later|keep waiting|close)\b/i.test(b.textContent); })[0] || bs[0]).click(); flush(); continue;
        }
        return;
      }
    }

    /* ---------------- getting about: the desk, the phone, the notebook ---------------- */
    function toDesk() {
      var i, e;
      for (i = 0; i < 6 && route() !== 'desk'; i++) {
        cards();
        if (route() === 'night' || route() === 'ratings') fail('toDesk from ' + route());
        e = live('#main .cu-down') || live('#main ' + fk('back'));
        if (e) press(e, 'put it down'); else { SB.UI.go('desk'); flush(); }
      }
      if (route() !== 'desk') fail('could not get back to the desk');
      cards();
    }
    function phone() { if (route() !== 'inbox') { toDesk(); press(hit('phone'), 'the phone'); } if (route() !== 'inbox') fail('the phone did not open'); }
    function phoneTab(t) { phone(); var e = live('#main ' + tut('tab-' + t)); if (e && e.getAttribute('aria-selected') !== 'true') press(e, 'the ' + t + ' tab'); }
    function phoneList() { phoneTab('messages'); var i, b; for (i = 0; i < 4 && !live('#main .ph-convs'); i++) { b = live('#main ' + fk('back')) || live('#main .ph-back'); if (!b) break; press(b, 'back to the list'); } }
    function thread(key) {
      phoneList();
      var row = live('#main .ph-row' + fk('c-' + key));
      if (!row) fail('no row ' + key + ' in the phone (rows: ' + all('#main .ph-row').map(function (r) { return r.getAttribute('data-fk'); }).join(', ') + ')');
      press(row, 'the thread ' + key);
    }
    /* the night clock: CALL IT A NIGHT (asked once while something is undone), then the night played to the next stop */
    function nightOnce() {
      var nc = q('#nightclock'), b, a;
      cards();
      b = live('#nightclock ' + fk('closeweek')) || live('#nightclock .ck-call');
      if (!b) fail('no button on the night clock');
      press(b, 'the night clock');
      a = nc && live('.ck-ask', nc);
      if (a) press(q('[data-fk="callnight"]', a), 'call it a night anyway');
    }
    /* let time pass through the interface until done(): evenings are called, the play loop is run to its next stop,
       the week is closed and the next one started (path 5 does that by hand) */
    function until(done, what, o) {
      var i, s, e;
      o = o || {};
      for (i = 0; i < (o.max || 300); i++) {
        s = S(); flush(); cards(); tours();
        if (done()) return;
        if (route() === 'night') { if (o.night) { o.night(); continue; } fail('the show night came while waiting for ' + what); }
        if (route() === 'ratings') { if (o.night) { o.night(); continue; } fail('the ratings came while waiting for ' + what); }
        if (s.clock.phase === 'CLOSE') {
          if (o.close) { o.close(); continue; }
          if (route() !== 'close') { e = live('#nightclock ' + fk('toclose')); if (e) press(e, 'back to the week'); else { SB.UI.go('close'); flush(); } }
          e = live('#main .cc-tab--big.is-hot') || live('#main .cc-tab--big');
          if (!e) fail('the week\'s page has no button to go on');
          press(e, 'the next week'); continue;
        }
        if (s.clock.stop && s.clock.stop.kind === 'END_OF_WEEK') { if (o.endWeek) { o.endWeek(); continue; } if (route() !== 'desk') toDesk(); nightOnce(); continue; }
        if (s.clock.stop && s.clock.stop.kind === 'EVENING') { if (route() !== 'desk' && !live('#nightclock .ck-call')) toDesk(); nightOnce(); if (SB.UI.playing()) SB.UI.fire('sb-play', { cmd: 'pause', by: 'player' }); continue; }
        SB.UI.fire('sb-play', { cmd: 'next' }); flush();
      }
      fail('time ran out waiting for ' + what);
    }
    function tomorrow(what) { var d0 = S().clock.day; until(function () { var c = S().clock; return c.day > d0 && c.stop && c.stop.kind === 'EVENING'; }, what || 'the next evening'); }

    var Pn = function (name, run, needed) { P.push({ name: name, run: run, needed: !!needed }); };

    /* ======================= the walkthrough first (test/tutorial-walk.js), path 6 watched inside it ======================= */
    Pn('the guided first show, played by the tape (path 6 watches its night, settle and ratings)', function () {
      var walk = root.SBTutorialWalk(env), i, ph, n, k, goOrig = null, wasLabel;
      function up() { return T().active() ? ((q('.tr') && q('.tr').getAttribute('aria-label')) || '?') : null; }
      ctx.inFront = [];
      for (i = 0; i < walk.phases.length; i++) {
        ph = walk.phases[i];
        if (/^settle/.test(ph.name)) {
          /* path 6: the pay sheet is up. Nothing comes up in front of it (the tour's own timer runs, as in a browser, with the
             clock moving 350 ms a tick), and nothing comes up once everybody is paid, nor in front of the ratings the night
             goes on to. The one card for the night is on the desk, after the show */
          if (!q('#main ' + tut('settle-sheet'))) fail('the pay sheet is not up at the settle');
          ctx.payFocus = !!(d.activeElement && d.activeElement.matches && d.activeElement.matches(tut('settle-pay')));
          for (n = 0; n < 4; n++) { if (env.later) env.later(900); env.tick(); }
          if (up()) { ctx.inFront.push('settle sheet: ' + up()); q('.tr [data-tut="tour-skip"]').click(); }
          flush();
          goOrig = SB.UI.go;
          SB.UI.go = function (to) {
            if ((to === 'ratings' || to === 'feed') && q('#main .nt-env.is-done') && !ctx.paidChecked) {
              ctx.paidChecked = true;
              for (k = 0; k < 6; k++) { if (env.later) env.later(900); env.tick(); }
              if (up()) { ctx.inFront.push('paid sheet: ' + up()); q('.tr [data-tut="tour-skip"]').click(); flush(); }
            }
            return goOrig.apply(this, arguments);
          };
        }
        flush(); ph.run();
        if (goOrig) { SB.UI.go = goOrig; goOrig = null; }
      }
      ctx.walkLog = walk.log;
    }, true);
    Pn('path 6: no tour comes up in front of the night, the settle or the ratings', function () {
      if (!ctx.paidChecked) fail('the walkthrough never paid the settle on a pay sheet');
      if (ctx.inFront.length) fail('a tour came up in front of the show night: ' + ctx.inFront.join('; '));
      if (ctx.payFocus) fail('PAY EVERYBODY has the keyboard the moment the pay sheet shows');
      ['door', 'pay', 'ratings'].forEach(function (id) { if (SB.Content.tours.list[id]) fail('the ' + id + ' tour is back: its card belongs after the show'); });
      /* round 4 (Q3, G5): the walkthrough read every tour it met. For the paths below every tour is made new again (the
         save's record and the session's own memory), so each screen's tour comes up a second time and the paths are
         played with its card up: nothing below presses NEXT or SKIP THE TOUR */
      if (T().active()) T().stop();
      SB.UI.act(function (s) { if (s.story) { s.story.tours = {}; s.story.noTours = false; } return { ok: true }; });
      if (T().util.forget) T().util.forget(); else fail('SB.UI.tour.util.forget is gone: the paths cannot be played under the tours again');
      ctx.toursReset = true;
    });

    /* ======================= path 4: a second show, the walkthrough over ======================= */
    function req() { return S().requests[ctx.rq]; }
    function band() { return S().bands[req().bandId]; }
    function show2() { return ctx.sid ? S().shows[ctx.sid] : null; }
    /* a new request from a touring band, its nights two weeks out, and nothing bad to find about them */
    function newRequest(bad) {
      var d0 = S().clock.day, r = SB.UI.act(function (s) {
        var x = SB.Requests.create(s, { kind: 'COLD', dates: [d0 + 13] }), b = s.bands[s.requests[x.requestId].bandId];
        b.hid = b.hid || {}; b.hid.bad = bad || null;
        /* no rival booker takes them first (the race of Requests.daily is luck, not what is tested here) */
        if (s.requests[x.requestId].hid) s.requests[x.requestId].hid.raced = false;
        return x;
      });
      if (!r || !r.requestId) fail('no request was made');
      return r.requestId;
    }
    /* the three checks on the band's page, each pressed; a check that the night has no time for waits for tomorrow */
    function vetAll(rq) {
      ['LISTEN', 'PAGE', 'AROUND'].forEach(function (k) {
        var e, i;
        for (i = 0; i < 4; i++) {
          thread('q:' + rq);
          e = live('#main ' + tut('vet-' + k, rq));
          if (!e) fail('the band\'s page has no ' + k + ' check');
          if (!e.disabled) break;
          tomorrow('time for the ' + k + ' check');
        }
        press(e, 'the ' + k + ' check');
        if (S().bands[S().requests[rq].bandId].vet[k] == null) fail('pressing ' + k + ' did not check the band');
      });
      /* the ask-around answer comes the next morning */
      tomorrow('the ask-around answer');
      if (!SB.Vet.status(S(), S().requests[rq].bandId).vetted) fail('the band is not vetted the morning after asking around');
    }

    Pn('path 4: a band asks, and is looked into on the phone', function () {
      if (S().story.tutorial.on) fail('the walkthrough is still on');
      toDesk();
      ctx.rq = newRequest(null);
      thread('q:' + ctx.rq);
      if (!q('#main ' + tut('vet', ctx.rq))) fail('the band\'s page has no LOOK INTO THEM');
      vetAll(ctx.rq);
    }, true);

    Pn('path 4: a room asked about the date, the night taken, the band told', function () {
      var e, i, rooms;
      thread('q:' + ctx.rq);
      press('#main ' + tut('find-room', ctx.rq), 'FIND A ROOM');
      rooms = all('#main ' + tut('room-ask')).filter(function (x) { return !x.disabled && shown(x); });
      if (!rooms.length) fail('the room list has nothing to ask');
      press(rooms[0], 'ask the first room');
      ctx.room = rooms[0].getAttribute('data-tut-ref');
      ctx.sid = (Object.keys(S().shows).map(function (k) { return S().shows[k]; }).filter(function (x) { return x.requestId === ctx.rq && x.status !== 'CANCELLED'; })[0] || {}).id;
      if (!ctx.sid) fail('asking a room made no draft show');
      for (i = 0; i < 4; i++) {
        tomorrow('the room\'s answer');
        thread('q:' + ctx.rq);
        e = live('#main ' + tut('offer-take'));
        if (e) break;
        if (!live('#main ' + tut('find-room', ctx.rq))) fail('no offer and nothing to do on the thread');
      }
      if (!e) fail('the room never answered with a night to take');
      press(e, 'TAKE the night');
      if (show2().status !== 'CONFIRMED') fail('taking the night did not book it (' + show2().status + ') - a yes books the night');
      thread('q:' + ctx.rq);
      press('#main ' + tut('tell-band', ctx.rq), 'TELL THEM IT\'S ON');
      if (!live('#main ' + tut('open-notebook', ctx.rq))) fail('after TELL THEM IT\'S ON the thread does not lead to the notebook');
      for (i = 0; i < 3 && req().status !== 'ACCEPTED'; i++) { tomorrow('the band\'s answer'); thread('q:' + ctx.rq); }
      if (req().status !== 'ACCEPTED') fail('the band never said yes to the date (request ' + req().status + ')');
    }, true);

    /* the notebook's page for the second show: from the band's thread (OPEN THE NOTEBOOK), or the notebook on the desk */
    function showPage() {
      var e;
      if (route() === 'show' && q('#main ' + tut('next-go', ctx.sid) + ', #main .fs-next')) return;
      toDesk();
      press(hit('notebook'), 'the notebook');
      if (route() !== 'show') { e = live('#main [data-fk="own-' + ctx.sid + '"]') || live('#main ' + tut('nb-tab', 'shows')); if (e) press(e, 'the show in the notebook'); }
      if (route() !== 'show') fail('the notebook did not open the show page');
    }
    /* the strip's six parts (touring band, venue, locals, flyer, word out, show): the bill and the asks are LOCALS */
    function stageOf(key) { var e = q('#main ' + tut('stage', key)); return e ? String(e.className).replace(/.*is-(\w+).*/, '$1').toUpperCase() : null; }
    function nextText() { var e = q('#main .cb-nexttext'); return e ? e.textContent : ''; }
    /* the flyer on the craft mat: LAY IT OUT FOR ME, then the usual run */
    function flyer() {
      if (route() !== 'flyerdesk') fail('the flyer step did not open the craft mat');
      var e = live('#main ' + tut('layout-auto'));
      if (e && !e.disabled) press(e, 'LAY IT OUT FOR ME');
      e = live('#main ' + tut('flyer-make', ctx.sid)) || live('#main ' + tut('flyer-make'));
      if (!e) fail('the craft mat has no button to print');
      press(e, 'print the flyer');
      if (show2().promo && show2().promo.flyer) return true;
      /* no time left tonight: the craft mat keeps the layout and says why; the flyer is made another night */
      if (SB.Week.tonight(S()).left >= 2) fail('printing made no flyer, with ' + SB.Week.tonight(S()).left + ' hours left tonight (the mat says: "' + ((q('#main .pu-banner') || {}).textContent || '') + '"; job ' +
        JSON.stringify(SB.Jobs.forShow(S(), ctx.sid).filter(function (j) { return j.type === 'MAKE_FLYER'; }).map(function (j) { return { st: j.status, w: j.window && j.window.state, can: SB.Week.canDoNow(S(), j.id) }; })) + ')');
      tomorrow('time to print the flyer');
      return false;
    }
    /* the to-do list: this show's jobs, each DO IT pressed while tonight has time; then it is put away */
    /* the "get the word out" sheet (js/ui/wordout.js): it opens by itself once the flyer is made. Five ways, some ticked
       for the show's size; one is unticked and ticked again to see the to-do follow, then it is put away */
    function wordOut() {
      var card = live('.sb-scrim .wo-card'), ways, on, z, b, has;
      if (!card) return false;
      ways = all(tut('wordout-way'), card);
      if (ways.length !== 5) fail('the word-out sheet shows ' + ways.length + ' ways, not 5');
      on = ways.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; });
      if (!on.length) fail('nothing is ticked on the word-out sheet');
      if (!ctx.wordSheet) {
        ctx.wordSheet = true;
        z = on.filter(function (x) { return !x.disabled && x.getAttribute('data-tut-ref') === 'POST'; })[0];
        if (z) {
          has = function () { return SB.Jobs.forShow(S(), ctx.sid).some(function (j) { return j.type === 'ANNOUNCE' && j.status !== 'MOOT'; }); };
          press(z, 'untick: post it online');
          if (has()) fail('unticking the post left the post job on the show');
          press(live('.sb-scrim ' + fk('wo-POST')), 'tick: post it online again');
          if (!has()) fail('ticking the post again did not put it back');
        }
      }
      b = live('.sb-scrim ' + fk('wo-done'));
      if (!b) fail('the word-out sheet has no done button');
      press(b, 'done with the word-out sheet');
      return true;
    }
    function todo() {
      var i, b, did = 0;
      if (wordOut()) return 0;
      if (!live('.sb-scrim .ev-card')) fail('the to-do list is not open');
      for (i = 0; i < 12; i++) {
        b = all('.sb-scrim ' + tut('todo-do')).filter(function (x) { var j = S().jobs && S().jobs[x.getAttribute('data-tut-ref')]; return !x.disabled && shown(x) && (!j || j.showId === ctx.sid); })[0];
        if (!b) break;
        press(b, 'DO IT'); did++;
      }
      b = live('.sb-scrim ' + fk('ev-close')) || live('.sb-scrim ' + fk('ev-close-top'));
      if (b) press(b, 'put the to-do list away');
      return did;
    }
    /* follow NEXT on the show page until all that is left is the night itself */
    var tried = [];
    function fit(id) { var t = req().bandId; return SB.Card.pair ? SB.Card.pair(S(), t, id).fit : 0; }
    /* a band not asked for this show before (one that said no stays on the roster), already looked into, the best fit */
    function addLocal() {
      var ros = all('#main ' + tut('roster-band')).filter(function (x) { return !x.disabled && shown(x) && tried.indexOf(x.getAttribute('data-tut-ref')) < 0 && SB.Vet.status(S(), x.getAttribute('data-tut-ref')).vetted; });
      if (!ros.length) return false;
      ros.sort(function (a, b) { return fit(b.getAttribute('data-tut-ref')) - fit(a.getAttribute('data-tut-ref')); });
      tried.push(ros[0].getAttribute('data-tut-ref'));
      press(ros[0], 'a band from the roster onto the bill');
      return true;
    }
    function liveOnBill() { return all('#main .fs-slot').filter(function (x) { return !/is-empty|is-no|is-gone/.test(x.className); }).length; }
    function flyerReady() { return SB.Jobs.forShow(S(), ctx.sid).some(function (j) { return j.type === 'MAKE_FLYER' && SB.Week.canDoNow(S(), j.id).ok; }); }
    function daysLeft() { return show2().day - S().clock.day; }
    function buildShow() {
      var i, nx, t, last = '', same = 0, e;
      for (i = 0; i < 80; i++) {
        cards();
        if (show2().status !== 'CONFIRMED') fail('the show went ' + show2().status + ' while it was being built');
        showPage();
        if (['LOCALS', 'FLYER'].every(function (k) { return stageOf(k) === 'DONE'; }) && /DONE|WAIT/.test(stageOf('WORD') || '') && show2().crew && show2().crew.sound) return;
        /* the locals say no often enough that a booker does not leave the flyer and the word to the end: with the show a
           week off, the show page's own links to the craft mat and the to-do list (FLYER, WORD) are pressed whatever NEXT says */
        if (daysLeft() <= 7 && !(show2().promo && show2().promo.flyer) && flyerReady() && (e = live('#main ' + fk('go-mat')))) { press(e, 'the flyer: GO TO THE CRAFT MAT'); flyer(); continue; }
        if (daysLeft() <= 6 && show2().promo && show2().promo.flyer && stageOf('WORD') === 'TODO' && !ctx.wordTried && (e = live('#main ' + fk('go-todo')))) { ctx.wordTried = S().clock.day; press(e, 'the word: the to-do list'); todo(); continue; }
        if (ctx.wordTried && ctx.wordTried !== S().clock.day) ctx.wordTried = 0;
        if (daysLeft() <= 1) {
          if (!(show2().promo && show2().promo.flyer)) fail('the show is tomorrow and no flyer was made');
          return;
        }
        /* the bill filled to three from the roster, the way a booker drafts it: two locals beside the touring band; after
           the first draft only when the bill is down to one band */
        if (liveOnBill() < (ctx.drafted ? 2 : 3) && (daysLeft() > 7 || liveOnBill() < 2)) {
          if (daysLeft() > 2 && addLocal()) continue;
          if (liveOnBill() < 2) { tomorrow('the night, with the bill as it is'); continue; }
        }
        ctx.drafted = true;
        t = nextText(); nx = live('#main ' + tut('next-go', ctx.sid)) || live('#main ' + tut('next-go'));
        if (t + '|' + day() === last) { if (++same > 3) fail('NEXT stays on "' + t + '"'); } else same = 0;
        last = t + '|' + day();
        if (!nx) { tomorrow('NEXT on the show page: "' + t + '"'); continue; }
        press(nx, 'NEXT: ' + t);
        if (route() === 'flyerdesk') { flyer(); continue; }
        if (wordOut()) continue;
        if (live('.sb-scrim .ev-card')) { if (!todo()) tomorrow('time for the word jobs'); continue; }
        if (route() === 'show' && live('#main ' + tut('crew-ask'))) { press(live('#main ' + tut('crew-ask')), 'ask the sound person'); continue; }
        if (route() === 'inbox') pressed.push('(NEXT went to the phone: ' + t + ')');
      }
      fail('the show page never got to its night (NEXT: "' + nextText() + '")');
    }

    /* ======================= path 2: trouble after a yes, answered on the phone ======================= */
    function slotOf(bid) { return ((show2().bill && show2().bill.slots) || []).filter(function (x) { return x.bandId === bid; })[0] || null; }
    function onBill(bid) { return !!slotOf(bid); }
    /* a local band put on the bill as said yes (the set-up for a trouble that takes a band off: the real bill keeps its bands) */
    function plantLocal() {
      var s = S(), ids = (SB.Bands.list(s, { local: true, active: true }) || []).filter(function (id) {
        var b = s.bands[id]; return b && !b.isPlayer && !b.playerBand && !onBill(id) && !SB.Card.isAcoustic(s, id) && (ctx.planted || []).indexOf(id) < 0;
      });
      if (!ids.length) fail('no local band left to plant on the bill');
      SB.UI.act(function (x) { SB.Shows.addBand(x, ctx.sid, ids[0], { fee: 0, pay: 'FREE', confirmed: true }); SB.Vet.markKnown(x, ids[0]); return { ok: true }; });
      (ctx.planted = ctx.planted || []).push(ids[0]);
      return ids[0];
    }
    /* the trouble arrives the way Card.daily delivers it: a message from the band */
    function plantTrouble(kind, bid, other) {
      var before = Object.keys(SB.Card.ensure(S()).trouble), mid;
      SB.UI.act(function (x) {
        var c = SB.Card.ensure(x), r = c.shows[ctx.sid] = c.shows[ctx.sid] || { rolled: {} };
        if (other) SB.Card.addBeef(x, bid, other);
        r.done = null; r.plan = { kind: kind, bandId: bid, otherId: other || null, day: x.clock.day };
        return { ok: true, records: SB.Card.daily(x) };
      });
      mid = Object.keys(SB.Card.ensure(S()).trouble).filter(function (k) { return before.indexOf(k) < 0; })[0];
      if (!mid) fail('the ' + kind + ' trouble was not delivered');
      return mid;
    }
    /* the band's message on the phone: its thread, found from the list, with the trouble's buttons on it */
    function troubleThread(mid) {
      var rows, i, k;
      phoneList();
      rows = all('#main .ph-row').map(function (r) { return r.getAttribute('data-fk'); });
      for (i = 0; i < rows.length; i++) {
        thread(rows[i].slice(2));
        if (live('#main [data-fk^="tab-tr-' + mid + '-"]')) return;
        k = live('#main ' + fk('tab-seg-chat'));
        if (k) { press(k, 'the chat'); if (live('#main [data-fk^="tab-tr-' + mid + '-"]')) return; }
        phoneList();
      }
      fail('no thread on the phone shows the trouble ' + mid + ' with its buttons');
    }
    function answer(mid, choice) {
      troubleThread(mid);
      press('#main ' + fk('tab-tr-' + mid + '-' + choice), choice);
      if (SB.Card.trouble(S(), mid).open) fail('pressing ' + choice + ' left the trouble open');
    }

    Pn('path 2: a solo acoustic offer, taken on the phone', function () {
      var loc = (show2().bill.slots || []).filter(function (x) { return x.role !== 'TOURING' && x.confirmed && !x.solo && !SB.Card.isAcoustic(S(), x.bandId); })[0], mid;
      if (!loc) { plantLocal(); loc = slotOf(ctx.planted[ctx.planted.length - 1]); ctx.planted.pop(); }   /* every local said no: one that said yes */
      ctx.solo = loc.bandId;
      mid = plantTrouble('SOLO_INSTEAD', loc.bandId);
      showPage();
      if (!/answer|see|solo|said|trouble/i.test(nextText()) && stageOf('LOCALS') !== 'TODO') fail('the show page does not point at the solo offer (NEXT: "' + nextText() + '")');
      answer(mid, 'TAKE_SOLO');
      if (!slotOf(loc.bandId) || slotOf(loc.bandId).solo !== true) fail('TAKE_SOLO did not make their slot a solo set');
    });
    Pn('path 2: a solo acoustic offer, turned down on the phone', function () {
      var x = plantLocal(), mid = plantTrouble('SOLO_INSTEAD', x);
      answer(mid, 'FIND_ANOTHER');
      if (onBill(x)) fail('FIND_ANOTHER left the band on the bill');
      if (!(show2().bill.dropped || []).some(function (d) { return d.bandId === x; })) fail('the band that went is not kept as dropped');
    });
    Pn('path 2: bad blood pulls a band off the bill, answered on the phone', function () {
      var y = plantLocal(), mid = plantTrouble('BILL_BEEF', y, ctx.solo);
      if (onBill(y)) fail('the band that will not play with the other is still on the bill');
      showPage();
      if (stageOf('LOCALS') !== 'TODO') fail('the show page does not show the trouble (LOCALS is ' + stageOf('LOCALS') + ', NEXT: "' + nextText() + '")');
      answer(mid, 'UNDERSTOOD');
      if (SB.Card.troubles(S(), ctx.sid).length) fail('a trouble is still open on the show');
    });
    Pn('path 2: a band that said yes texts that it can\'t make it (DROP_OUT), answered on the phone', function () {
      var w = plantLocal(), mid = plantTrouble('DROP_OUT', w);
      if (onBill(w)) fail('the band that dropped out is still on the bill');
      if (!(show2().bill.dropped || []).some(function (d) { return d.bandId === w; })) fail('the band that dropped is not kept as dropped');
      showPage();
      if (stageOf('LOCALS') !== 'TODO') fail('the show page does not show the drop-out (LOCALS is ' + stageOf('LOCALS') + ', NEXT: "' + nextText() + '")');
      answer(mid, 'UNDERSTOOD');
      if (SB.Card.troubles(S(), ctx.sid).length) fail('a trouble is still open on the show');
    });
    Pn('path 2: a band drops out, and the choice is made on the spot', function () {
      var z = plantLocal(), picked = null;
      SB.UI.act(function (x) {
        x.director.queue.push({ id: 'd-flow-drop', eventId: 'BAND_DROPS', day: x.clock.day + 1, half: 'DAY', bind: { show: ctx.sid, band: z }, showId: ctx.sid });
        return { ok: true };
      });
      ctx.onDecision = function (card) {
        var b = live('[data-option="RUN_SHORT"]', card);
        if (!b) return false;
        picked = card.textContent; press(b, 'run it with one fewer band');
        return true;
      };
      try { tomorrow('the band dropping out'); } finally { ctx.onDecision = null; }
      if (!picked) fail('the band dropping out never came up as a choice (queue ' + JSON.stringify(S().director.queue) + ', live ' + JSON.stringify(Object.keys(S().director.live || {})) + ', on the bill ' + onBill(z) + ')');
      if (onBill(z)) fail('"run it with one fewer band" left the band on the bill');
    });

    Pn('path 4: the notebook\'s show page: the bill, the asks, the flyer, the word', function () {
      thread('q:' + ctx.rq);
      press('#main ' + tut('open-notebook', ctx.rq), 'OPEN THE NOTEBOOK');
      if (route() !== 'show') fail('OPEN THE NOTEBOOK went to ' + route());
      buildShow();
      if (!ctx.wordSheet) fail('the get-the-word-out sheet never came up once the flyer was made');
    }, true);

    /* ======================= path 4, on: the night, the pay sheet, the ratings, the feed ======================= */
    function theNight() {
      var i, e;
      if (route() !== 'night') fail('not at the night');
      press('#main ' + fk('open'), 'OPEN THE DOORS');
      /* a short door (the town's own shows thin the crowd) puts the three ways to cover it where the PAY EVERYBODY button would be */
      for (i = 0; i < 200 && !live('#main ' + tut('settle-pay')) && !live('#main ' + tut('settle-done') + ' .nt-tab:not([disabled])'); i++) {
        e = live('#main .nt-note .nt-tab:not([disabled])');
        if (e) { press(e, 'a call at the door'); continue; }
        e = live('#main ' + fk('skip') + ':not([disabled])');
        if (!e) fail('nothing to press while the night plays');
        press(e, 'skip to the pay sheet');
      }
      if (!live('#main ' + tut('settle-pay')) && !live('#main ' + tut('settle-done') + ' .nt-tab:not([disabled])')) fail('the pay sheet never came');
    }
    Pn('path 4: the show night, the door and the pay sheet', function () {
      toDesk();
      until(function () { return route() === 'night'; }, 'the night of the second show', { night: function () {} });
      if (show2().status !== 'CONFIRMED') fail('the show is ' + show2().status + ' on its night');
      theNight();
      ctx.settle = SB.Night.settleView(S(), ctx.sid);
      if (live('#main ' + tut('settle-pay'))) press('#main ' + tut('settle-pay'), 'PAY EVERYBODY');
      else press('#main ' + tut('settle-done') + ' .nt-tab:not([disabled])', 'a way to cover the short door');
      if (show2().status !== 'PLAYED') fail('PAY EVERYBODY did not settle the night (' + show2().status + ')');
      if (!show2().result || typeof show2().result.heads !== 'number') fail('the played show has no result');
    }, true);
    Pn('path 4: the ratings, then the feed', function () {
      var i;
      flush();
      for (i = 0; i < 6 && route() === 'night'; i++) { if (live('#main ' + fk('leave'))) press('#main ' + fk('leave'), 'on to the ratings'); flush(); }
      if (route() !== 'ratings') fail('after the pay sheet the night went to ' + route() + ', not the ratings');
      for (i = 0; i < 12 && route() === 'ratings'; i++) press('#main ' + tut('rate-next'), 'the next rating');
      if (route() !== 'inbox' && route() !== 'feed') fail('the ratings ended on ' + route() + ', not the feed');
      if (!live('#main ' + tut('feed-post'))) fail('the feed shows no post after the show');
      if (!SB.Feed.list(S(), { showId: ctx.sid }).length) fail('no post about the second show');
      if (live('#main ' + tut('feed-done'))) press('#main ' + tut('feed-done'), 'DONE');
      if (show2().status !== 'PLAYED' || !show2().result) fail('the second show is not PLAYED with a result');
    }, true);

    /* ======================= path 3: the morning after, see what people posted, repost one ======================= */
    Pn('path 3: the day after the show, a post about it reposted from the feed', function () {
      var dShow = show2().day, act, post, before, left0, f0, i, posts;
      toDesk();
      until(function () { var c = S().clock; return c.day > dShow && c.stop && c.stop.kind === 'EVENING'; }, 'the evening after the show');
      if (S().clock.day !== dShow + 1) fail('the day after the show was skipped (day ' + S().clock.day + ', show ' + dShow + ')');
      /* the to-do list offers SEE WHAT PEOPLE POSTED (spec 15 section 11); it opens the feed in the phone */
      press(hit('tonight'), 'the to-do list');
      act = all('.sb-scrim ' + tut('todo-activity')).filter(function (x) { return /what people posted/i.test(x.textContent); })[0];
      if (!act) fail('the to-do list the day after a show does not offer SEE WHAT PEOPLE POSTED (it has: ' + all('.sb-scrim ' + tut('todo-activity')).map(function (x) { return (x.querySelector('.ev-label') || x).textContent; }).join(', ') + ')');
      press(act, 'SEE WHAT PEOPLE POSTED');
      if (route() !== 'inbox' && route() !== 'feed') fail('SEE WHAT PEOPLE POSTED opened ' + route() + ', not the feed');
      posts = all('#main ' + tut('feed-post')).filter(function (x) { var p = SB.Feed.get(S(), x.getAttribute('data-tut-ref')); return p && p.showId === ctx.sid && (p.reposted === null || p.reposted === undefined); });
      if (!posts.length) {
        /* THIS SHOW / EVERYTHING: the show's posts may be under the other filter */
        for (i = 0; i < 2 && !posts.length; i++) {
          var tabB = all('#main .fd-tabs [role="tab"], #main .fd-tabs button').filter(function (x) { return x.getAttribute('aria-selected') !== 'true'; })[0];
          if (tabB) press(tabB, 'the other filter');
          posts = all('#main ' + tut('feed-post')).filter(function (x) { var p = SB.Feed.get(S(), x.getAttribute('data-tut-ref')); return p && p.showId === ctx.sid; });
        }
      }
      if (!posts.length) fail('the feed shows no post about the second show');
      post = posts[0].getAttribute('data-tut-ref');
      press(posts[0], 'a post about the show');
      if (!SB.Feed.canRepost(S(), post).ok) fail('the post cannot be reposted: ' + JSON.stringify(SB.Feed.canRepost(S(), post)));
      left0 = SB.Week.tonight(S()).left; f0 = S().player.followers || 0; before = SB.Feed.get(S(), post).reposted;
      press('#main ' + tut('feed-repost'), 'REPOST');
      if (before !== null && before !== undefined) fail('the post was reposted before');
      if (SB.Feed.get(S(), post).reposted !== S().clock.day) fail('REPOST did not repost the post today');
      if (!(SB.Week.tonight(S()).left < left0)) fail('REPOST took no time tonight');
      if (!((S().player.followers || 0) > f0)) fail('REPOST added no followers (' + f0 + ' -> ' + S().player.followers + ')');
      if (live('#main ' + tut('feed-repost'))) fail('the REPOST button is still up after reposting');
    });

    /* ======================= path 5: the end of the week ======================= */
    Pn('path 5: the week closed from the clock, its page read, the next week started', function () {
      var w0 = S().clock.week, e, i, playedThisWeek = Math.floor(show2().day / 7) === w0;
      toDesk();
      until(function () { var c = S().clock; return c.stop && c.stop.kind === 'END_OF_WEEK'; }, 'the end of the week', { endWeek: function () {} });
      if (S().clock.week !== w0) fail('the week turned over before its end');
      e = live('#nightclock ' + fk('closeweek'));
      if (!e) fail('the night clock does not offer to close the week at its end');
      press(e, 'CLOSE THE WEEK');
      if (S().clock.phase !== 'CLOSE') fail('CLOSE THE WEEK did not close it (' + S().clock.phase + ')');
      if (route() !== 'close') fail('closing the week went to ' + route());
      if (!q('#main .cc-close-head') && !q('#main .cc-close')) fail('the week\'s page is empty');
      if (/\{|\}|undefined|NaN/.test(q('#main').textContent)) fail('the week\'s page has a hole in it');
      if (playedThisWeek && !(S().week.report.shows || []).some(function (x) { return (x.showId || x.id || x) === ctx.sid; })) fail('the week\'s page does not list the show played this week');
      for (i = 0; i < 4 && S().clock.phase === 'CLOSE'; i++) {
        e = live('#main .cc-tab--big.is-hot') || live('#main .cc-tab--big');
        if (!e) fail('the week\'s page has no button to go on');
        press(e, 'pay the bills or start the next week');
      }
      if (S().clock.week !== w0 + 1) fail('the next week did not start (week ' + S().clock.week + ')');
      if (route() !== 'desk') fail('the new week landed on ' + route() + ', not the desk');
    });

    /* ======================= path 1: vetting turns up bad news ======================= */
    Pn('path 1: a band with bad news found, passed on from the phone', function () {
      var rq = newRequest({ kind: 'THIEF', via: 'PAGE' }), b, e, txt;
      ctx.badA = rq;
      vetAll(rq);
      b = S().bands[S().requests[rq].bandId];
      if (!b.vet.flag) fail('the vet did not find the bad news');
      thread('q:' + rq);
      e = live('#main .fp-found');
      if (!e || !/\S/.test(e.textContent)) fail('the band\'s page does not say what was found');
      txt = e.textContent;
      if (/\{|\}|undefined/.test(txt)) fail('what was found has a hole in it: "' + txt + '"');
      if (live('#main ' + tut('find-room', rq))) fail('FIND A ROOM is offered for a flagged band before the player decides');
      press('#main ' + tut('req-pass', rq), 'PASS');
      /* the no is written on the spot and goes out with the night's messages, like every message */
      if (!(S().mail.out || []).some(function (o) { return o.kind === 'REPLY' && o.action === 'PASS' && o.requestId === rq; }) && S().requests[rq].status !== 'PASSED') fail('PASS wrote no answer to them');
      thread('q:' + rq);
      if (live('#main ' + tut('find-room', rq))) fail('FIND A ROOM is offered after passing');
      tomorrow('the no going out');
      if (S().requests[rq].status !== 'PASSED') fail('the band was not passed on after the night (' + S().requests[rq].status + ')');
      thread('q:' + rq);
      if (live('#main ' + tut('find-room', rq)) || live('#main ' + fk('anyway')) || live('#main ' + tut('tell-band', rq))) fail('the thread still offers to book them after passing');
    });
    Pn('path 1: a band with bad news booked anyway carries the risk', function () {
      var rq = newRequest({ kind: 'CREEP', via: 'AROUND' }), bid, e, i, sh;
      vetAll(rq);
      bid = S().requests[rq].bandId;
      if (!SB.Vet.flagOf(S(), bid)) fail('the ask-around did not find the bad news');
      thread('q:' + rq);
      press('#main ' + fk('anyway'), 'book them anyway');
      if (S().bands[bid].vet.anyway != null) fail('"book them anyway" booked them without asking if you are sure');
      if (!live('#main ' + fk('tab-anyway-no'))) fail('no way to back out of booking them anyway');
      press('#main ' + fk('tab-anyway-yes'), 'yes, book them');
      if (S().bands[bid].vet.anyway == null) fail('"yes, book them" was not remembered');
      press('#main ' + tut('find-room', rq), 'FIND A ROOM');
      e = all('#main ' + tut('room-ask')).filter(function (x) { return !x.disabled && shown(x); })[0];
      if (!e) fail('no room to ask for the flagged band');
      press(e, 'ask a room');
      for (i = 0; i < 4 && !live('#main ' + tut('offer-take')); i++) { tomorrow('the room\'s answer'); thread('q:' + rq); }
      press('#main ' + tut('offer-take'), 'TAKE the night');
      thread('q:' + rq);
      press('#main ' + tut('tell-band', rq), 'TELL THEM IT\'S ON');
      for (i = 0; i < 3 && S().requests[rq].status !== 'ACCEPTED'; i++) { tomorrow('the band\'s answer'); thread('q:' + rq); }
      sh = Object.keys(S().shows).map(function (k) { return S().shows[k]; }).filter(function (x) { return x.requestId === rq && x.status === 'CONFIRMED'; })[0];
      if (!sh) fail('the flagged band\'s show was not booked');
      if (!(sh.bill.slots || []).some(function (x) { return x.bandId === bid; })) fail('the flagged band is not on its bill (request ' + S().requests[rq].status + ')');
      if (!(SB.Vet.anywayRisk(S(), sh.id) > 0)) fail('the show with the flagged band carries no added risk');
      if (!(SB.Vet.weight(S(), bid) >= 2)) fail('the flagged band weighs nothing for the harm it could do');
      /* round 4 (Q3, G5): all of the above was played with tour cards left up */
      toursCheck();
    });

    return { phases: P, pressed: pressed, ctx: ctx };
  }
  root.SBFlowPaths = SBFlowPaths;
  if (typeof require === 'function' && typeof module !== 'undefined' && require.main === module) {
    process.argv.push('--only', 'flowpaths');
    require('./uismoke.js');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
