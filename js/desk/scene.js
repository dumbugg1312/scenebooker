/* Scene Booker — js/desk/scene.js
 * SB.Desk: the desk, looked straight down on: a black table under one hard lamp with six things on it, and nothing else
 * (design/spec/15-show-flow.md section 14.1). User 2026-11-28: every thing on the desk distinct and showing what you need
 * to know, laid out in the order a show is booked (left to right, top row then bottom row), and the settings a PAUSE
 * button at the top, not a thing on the desk:
 *   phone     (route inbox)      messages, rooms and dates, the feed. Its screen shows how many things need you.
 *   notebook  (route show/shows) a closed composition book; its label names the show being built and what it needs next.
 *   paper     (route flyerdesk)  the craft mat: the show's flyer when there is one, else a blank sheet saying what it waits on.
 *   tonight   (the to-do sheet)  four sticky notes: the jobs due next with their days, then things for yourself.
 *   wall      (route shows)      a corkboard: the shows coming up, each with its flyer pinned up once it is made.
 *   drawer    (route files)      the manila folder: how many shows and lessons are filed in it.
 * PAUSE (top centre, SB.Pause) holds sound, saves and the settings.
 * The cash envelope is the frame's (js/ui/frame.js, bottom right): it is kept here as a hidden object so the frame can
 * draw it the desk's way (art('tin', true)) and so its route has an object to be greyed by.
 * Every object is its own <button> holding its own drawing: SVG from SB.DeskKit, rasterised onto a canvas and run
 * through the copier (SB.DeskKit.photocopy, the flyer's toner pass). Hover and focus straighten and lift the object
 * (css/desk-scene.css). The table is one background canvas. The SVG stays as the fallback (and is what the Node smoke
 * test sees). A guided start greys what is not open yet (SB.Rungs.locked, css/flow-desk.css).
 * Reads the game only through engine views (Game.strip, Mail, Rooms, Shows, Jobs, Money, IRL, Cities) and
 * state.clock / state.player / state.seed.
 * Calling it a night is the pinned clock's alone (js/ui/nightclock.js).
 * Also registers the 'desk' route: the home of a running game. It shows nothing in #main except a hidden week screen that
 * keeps the play loop (js/ui/screens/week.js) running while you sit at the desk; the week is not a place to go any more.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.desk = {
    title: 'Your desk',
    names: { phone: 'Phone', notebook: 'Notebook', paper: 'Craft mat', tonight: 'To-do list', wall: 'Flyer board', drawer: 'Manila folder', tin: 'Cash envelope' },
    /* the label-maker strips, and the shortcut strip over a close-up */
    strip: { phone: 'PHONE', notebook: 'NOTEBOOK', paper: 'CRAFT MAT', tonight: 'TO-DO', wall: 'FLYER BOARD', drawer: 'FOLDER', tin: 'MONEY' },
    pause: 'PAUSE', pauseSay: 'Pause: sound, saves and settings',
    state: {
      phoneNone: 'QUIET', phone: '{n} NEED YOU', tonight: '{left} LEFT TONIGHT', new: 'NEW',
      tin: '{total}', tinBank: 'CASH {bank}', tinDue: '{what} IN {n} DAYS', tinToday: '{what} DUE TODAY'
    },
    /* the first line of each thing's hover slip and its spoken name */
    tag: {
      new: 'new on the desk. {what}',
      phoneNone: 'nothing needs you right now', phone: '{n} things need an answer', phoneOne: 'one thing needs an answer',
      notebookNone: 'no show is being built yet', yourShow: 'your show', notebook: '{band}, {when}. Next: {next}',
      paperNone: 'no show to make a flyer for yet', paperWait: 'the flyer for {when} waits on a room saying yes',
      paperTodo: 'the flyer for {when} is not made yet', paperDone: 'the flyer for {when} is made',
      tonightNone: 'nothing is due', tonightNext: 'next due: {what}', tonightLeft: '{left} left tonight. Next due: {what}',
      drawer: '{shows} played [?oneShow: show | shows] and {lessons} [?oneLesson: lesson | lessons] filed',
      wallNone: 'no shows coming up yet', wall: '{n} [?one: show | shows] coming up, the next {when}',
      tin: 'fund {fund}, bank {bank}', tinBank: 'You have {bank} in the cash box and the bank.', tinDue: 'fund {fund}, {what} due {when}'
    },
    /* the hover slip (js/ui/tooltip.js): what each thing on the desk is for */
    tip: {
      phone: 'Bands and rooms write here. Answer them, look into a band before you book them, and read what people post after a show.',
      notebook: 'The show you are building: the bands, the room, the money, and the one thing it needs next. Dates and what you know are in here too.',
      paper: 'Cut and paste the show’s flyer. Nobody comes to a show they never heard about.',
      tonight: 'What to do with tonight’s hours: the jobs that get the word out, then things for yourself.',
      drawer: 'Every show you played, the lessons you kept, and the patches on your jacket.',
      wall: 'Every show you have coming up, with its flyer pinned up once it is made. Press it for the list of shows.',
      tin: 'Your money: the scene fund, your bank, and what is due.'
    },
    zone: { STEADY: 'steady', STRETCHED: 'stretched', FRIED: 'fried', BURNING_OUT: 'burning out', BURNT_OUT: 'burnt out' },
    words: {
      needYou: 'NEED YOU', needsYou: 'NEEDS YOU', quiet: 'QUIET', quietSub: 'nobody is waiting on you',
      /* the phone's lock screen: what each waiting thing is, in a few words */
      nk: { REQUEST: 'WANTS A NIGHT', COUNTER: 'WROTE BACK', NEED_BY: 'NO ANSWER YET', DATES: 'ROOM OFFERED DATES', CHALLENGE: 'HOLD CHALLENGED',
            OFFER: 'AN OFFER', HARM: 'SOMETHING HAPPENED', TROUBLE: 'BILL TROUBLE', FEED: 'THE FEED' },
      feedNew: 'People posted about your show.', answerBy: 'BY {day}', answerToday: 'TODAY', answerLate: 'LATE', recent: 'EARLIER', datesOffer: 'A room has dates for you.',
      theShow: 'THE SHOW', next: 'NEXT', noShow: 'NO SHOW YET', noRoom: 'no room yet', tonight: 'TONIGHT', tomorrow: 'TOMORROW', daysOut: '{n} DAYS OUT',
      noShowNext: 'When a band writes asking for a night, answer them on the phone. That starts a show.',
      book: 'COMPOSITION BOOK', bookSub: '100 SHEETS · WIDE RULED', shows: 'SHOWS', noShowLabel: 'Answer a band on the phone to start one.',
      board: 'COMING UP', boardNone: 'Flyers go up here once they are printed.', noFlyer: 'no flyer yet', more: '+{n} more',
      nx: {
        tonight: 'The show is tonight. Get to the room before the doors.',
        room: 'Get a room to say yes to a date. The offers come in on the phone.',
        bands: 'Line up the bands. Ask a local band or two to play.',
        flyer: 'Make the flyer on the craft mat.',
        job: '{job}, by {when}.',
        jobNow: '{job}.',
        wait: 'Everything is done. Now you wait for the night.'
      },
      matNone: 'Nothing to make a flyer for yet.', matWait: 'Waiting on a room to say yes to {when}.', matTodo: 'Not made yet. The show is {when}.',
      glue: 'GLUE STICK', perm: 'PERMANENT',
      todoHead: 'TO DO', todoNone: 'nothing due', todoNoneSub: 'Spend tonight on yourself.', by: 'by {when}', now: 'now',
      moreJobs: '{n} more jobs', forYou: 'FOR YOURSELF', forYouList: 'Go to a show in town|Write in your journal|Go for a run|Dig up local bands',
      folder: 'FILES', folderShows: '{n} [?one: SHOW | SHOWS]', folderLessons: '{n} [?one: LESSON | LESSONS]',
      deposit: 'DEPOSIT', due: 'DUE {when}', pastDue: 'PAST DUE'
    }
  };

  SB.module('Desk', function () {
    var W = 1600, H = 1000, M = 30;
    /* each thing's drawing box: [x, y, w, h, crooked degrees] in drawing units (the cash envelope keeps the box the frame
       has always drawn it in) */
    var BOX = {
      phone: [40, 40, 240, 534, 0], notebook: [40, 40, 380, 490, 0], paper: [40, 40, 862, 386, 0],
      tonight: [40, 40, 250, 379, 0], wall: [40, 40, 400, 339, 0], drawer: [40, 40, 420, 331, 0],
      tin: [1276, 668, 284, 160, -2]
    };
    /* Where each thing lies on the table: [centre x, centre y, zoom, crooked degrees] in stage units (1600 x 1000).
       The frame (js/ui/frame.js) holds a band at the top (to about 82) and one at the bottom (from about 852); the six
       fill what is between, AREA, in the order a show is booked (user 2026-11-28): the phone stands tall down the left
       edge; beside it two rows of the same height (user 2026-11-28: not 60/40, an even break, no dead space): along the
       back, the composition book and the craft mat, the mat long and running to the table edge; along the front, the
       sticky notes, the flyer board and the folder. Each row's things are sized to fill the row (about 345 tall, with
       34 above for the label strip). Nothing touches anything else, so no two things read as one; a degree or two of
       tilt. (A true-to-life scale was tried the same day and taken back: the user liked the full desk better.) */
    var AREA = { x: 50, y: 82, w: 1500, h: 770 };
    var LAYOUT = {
      /* placed by the user in the desk edit mode (js/desk/edit.js, ?deskedit), 2026-11-28 */
      phone: [217, 480, 1.353, 0],   /* a hair lower than placed, so its label clears STRESS and CRED */
      notebook: [554, 267, 0.70, -1.8],
      paper: [1134, 277, 0.96, 0.8],
      tonight: [552, 662, 1.0, 1.0],
      wall: [922, 675, 1.109, -1.0],
      drawer: [1363, 659, 0.92, 1.2],
      /* the cash envelope is the frame's, pinned in the bottom band (hidden here) */
      tin: [1362, 930, 0.74, -1.5]
    };
    var TABLE = { x: 34, y: 20, w: 1532, h: 920, lip: 34 };          // the table top; its front edge drops lip units to the floor
    var LIGHT = { x: 760, y: 420 };                                   // the lamp's pool on the table
    /* each object's place on the stage: disp = { x0, y0, scale, rot }, the top left of its drawing box (with its margin of
       bare table) in stage units, and stage units per drawing unit */
    function fit(list) {
      list.forEach(function (o) {
        var l = LAYOUT[o.id] || [o.box[0] + o.box[2] / 2, o.box[1] + o.box[3] / 2, 1, o.box[4] || 0], z = l[2];
        o.disp = { x0: l[0] - (o.box[2] / 2 + M) * z, y0: l[1] - (o.box[3] / 2 + M) * z, scale: z, rot: l[3] };
      });
      return list;
    }
    var host = null, stage = null, bgCv = null, bgArt = null, hits = null, memo = {}, built = {}, hitKey = '', lastV = null,
        resizeOn = false, resizeT = null, drawnAt = "", gens = {};
    var thumbs = {};

    function K() { return SB.DeskKit; }
    function L(key, ctx) { return SB.text.label('ui.desk.' + key, ctx); }
    function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { return fb; } }
    function f(n) { return Math.round(n * 10) / 10; }
    function money(n) { n = Math.round(n || 0); return (n < 0 ? '-$' : '$') + Math.abs(n); }
    function dowShort(day) { return SB.time.fmt(day, 'dow3'); }
    function md(day) { var d = SB.time.date(day); return d.m + '/' + d.d; }
    function when(day) { return dowShort(day).toUpperCase() + ' ' + md(day); }
    /* too long for its line: cut at a word with ' ...' (goesOn), never mid-word with a dot ("cicadas louder than th.") */
    function short(s, n) { s = String(s || ''); return s.length > n ? goesOn(s, n) : s; }
    /* a line that goes on: whole words dropped until ' ...' fits, so it never ends on a lone dot or half a word */
    function goesOn(s, n) {
      s = String(s || '').replace(/[\s.,;:]+$/, '');
      while ((s + ' ...').length > n && s.indexOf(' ') > 0) s = s.slice(0, s.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '');
      if ((s + ' ...').length > n) s = s.slice(0, Math.max(1, n - 4));
      return s + ' ...';
    }
    /* words to lines of at most n characters (hand lettering has no measure of its own) */
    function wrap(text, n, most) {
      var words = String(text || '').split(/\s+/).filter(Boolean), out = [], cur = '';
      words.forEach(function (w) {
        if (cur && (cur + ' ' + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      });
      if (cur) out.push(cur);
      if (most && out.length > most) { out = out.slice(0, most); out[most - 1] = goesOn(out[most - 1], n); }
      return out;
    }
    var HOT = ['fluorPink', 'fireRed', 'fluorOrange', 'fluorYellow'];
    var T = '#141413', PAPER = '#f4f2ea';

    /* ---------------------------------------------------------------- */
    /* what the desk shows: engine views only                           */
    /* ---------------------------------------------------------------- */

    /* the show being built: the one the walkthrough is drafting, else the soonest show not yet played */
    function buildingShow(s, upcoming) {
      var id = safe(function () { var c = SB.Tutorial && SB.Tutorial.current ? SB.Tutorial.current(s) : null; return c && c.showId ? c.showId : null; }, null), i;
      for (i = 0; id && i < upcoming.length; i++) if (upcoming[i].id === id) return upcoming[i];
      return upcoming[0] || null;
    }
    function bandOfShow(s, sh, spec) {
      var bl = (spec && spec.billing) || [], tour = bl.filter(function (b) { return b.touring; })[0], req, b;
      if (tour && tour.name) return tour.name;
      if (bl[0] && bl[0].name) return bl[0].name;
      req = sh.requestId && s.requests ? s.requests[sh.requestId] : null;
      b = req && req.bandId && s.bands ? s.bands[req.bandId] : null;
      return b ? b.name : '';
    }
    /* the one thing the show being built needs next, in a plain sentence */
    function nextNeed(s, v, sh) {
      var slots = (sh.bill && sh.bill.slots) || [], jobs = [], g;
      if (v.daysTo(sh.day) <= 0) return L('words.nx.tonight');
      if (sh.status !== 'CONFIRMED' || !sh.roomId) return L('words.nx.room');
      if (slots.length < 2) return L('words.nx.bands');
      if (!(sh.promo && sh.promo.flyer)) return L('words.nx.flyer');
      v.todo.forEach(function (x) { if (x.showId === sh.id) jobs.push(x); });
      if (jobs.length) {
        g = jobs[0];
        return g.dueLabel ? L('words.nx.job', { job: g.label, when: g.dueLabel }) : L('words.nx.jobNow', { job: g.label });
      }
      return L('words.nx.wait');
    }

    function gather(s) {
      var v = { s: s, seed: String(s.seed || 'desk'), clock: s.clock || {}, player: s.player || {} }, today, pack, hot, needs, askIds = {}, all, sh, sp, msgs, byId;
      today = v.clock.day || 0;
      v.st = safe(function () { return SB.Game.strip(s); }, null) || { week: 0, from: today, to: today + 6, phase: 'PLAN', fund: 0, bank: 0, stress: { value: 0, zone: 'STEADY' }, badges: {} };
      v.today = today;
      v.daysTo = function (day) { return safe(function () { return SB.Week.daysTo(s, day); }, day - today); };   // the one count (2.11)
      v.moneyEarly = !!(s.settings && s.settings.ladder && SB.Rungs && SB.Rungs.rung(s) < 3);
      v.cursor = v.clock.cursor || { dayIdx: 0, half: 'DAY' };
      pack = safe(function () { return SB.Cities.pack(s); }, null);
      v.inks = (pack && pack.style && pack.style.cityInks) || ['fireRed'];
      hot = v.inks.filter(function (n) { return HOT.indexOf(n) >= 0; })[0] || 'fireRed';
      v.hot = K().ink(hot);
      v.hotText = '#470b04';   // hot words on white paper (a city's accent can be unreadable there); deep, as the copier lightens it
      all = safe(function () { return SB.Shows.list(s); }, []) || [];
      v.upcoming = all.filter(function (x) { return x.day >= today && x.status !== 'PLAYED' && x.status !== 'CANCELLED'; }).sort(function (a, b) { return a.day - b.day; });
      v.played = all.filter(function (x) { return x.status === 'PLAYED'; }).length;
      /* the folder: the last show played, its flyer sticking out of the top */
      v.last = all.filter(function (x) { return x.status === 'PLAYED' && x.promo && x.promo.flyer; }).sort(function (a, b) { return b.day - a.day; })[0] || null;
      v.lessons = safe(function () { return SB.IRL.learned(s).length; }, 0) || 0;
      /* the phone: what needs you, and any room's open offer of dates the inbox has not already counted */
      needs = safe(function () { return SB.Mail.needsYou(s); }, []) || [];
      needs.forEach(function (x) { if (x.k === 'DATES') askIds[x.id] = true; });
      v.needs = needs.length;
      /* each with who wrote, what they said and when it wants an answer, for the lock screen's cards */
      msgs = (s.mail && s.mail.messages) || [];
      byId = {};
      msgs.forEach(function (m) { byId[m.id] = m; });
      v.notes = needs.map(function (x) {
        var m = x.msgId ? byId[x.msgId] : null;
        return { k: x.k, id: x.id, text: x.text || '', from: m ? m.fromName || '' : '', body: m && m.body !== x.text ? m.body || '' : '', by: x.by == null ? null : x.by };
      });
      if (SB.Rooms && typeof SB.Rooms.offers === 'function') v.upcoming.forEach(function (x) {
        (safe(function () { return SB.Rooms.offers(s, x.id); }, []) || []).forEach(function (o) {
          if (o.status === 'OPEN' && !askIds[o.askId]) { askIds[o.askId] = true; v.needs++; v.notes.push({ k: 'DATES', id: o.askId, text: L('words.datesOffer') }); }
        });
      });
      /* bill trouble (a band pulling out, a solo offer) waits on the phone too */
      (s.mail && s.mail.messages || []).forEach(function (m) {
        if (m.needs && m.kind === 'BAND' && safe(function () { var t = SB.Card.trouble(s, m.id); return t && t.open; }, false)) { v.needs++; v.notes.push({ k: 'TROUBLE', id: m.id, text: m.subject || '', from: m.fromName || '', body: m.body || '', by: null }); }
      });
      v.feedNew = !!safe(function () { return SB.Feed && SB.Feed.fresh && SB.Feed.fresh(s); }, false);
      v.recent = msgs.slice(-5).reverse().map(function (m) { return { id: m.id, from: m.fromName || '', text: m.subject || '', body: m.body || '' }; });
      /* the to-do list: every job with hours on it, soonest due first */
      v.todo = [];
      (safe(function () { return SB.Jobs.todo(s); }, []) || []).forEach(function (g) {
        /* nothing is listed as due before it is possible: a job still waiting on another (the flyer on the bill) stays off the notes */
        (g.jobs || []).forEach(function (j) { if (j.waiting) return; v.todo.push({ id: j.id, showId: g.showId, label: j.label || '', due: j.due, dueLabel: j.dueLabel || '' }); });
      });
      v.todo.sort(function (a, b) { var da = a.due == null ? 1e9 : a.due, db = b.due == null ? 1e9 : b.due; return da - db || (a.id < b.id ? -1 : 1); });
      /* things for yourself tonight, for the to-do's spare notes */
      v.eve = (safe(function () { return SB.Evening.list(s); }, []) || []).filter(function (o) { return o && o.ok && o.label; }).map(function (o) { return o.label; });
      v.owed = safe(function () { return SB.Money.owedAhead(s); }, null);
      v.due = v.owed && v.owed.lines && v.owed.lines[0] ? v.owed.lines[0] : null;
      v.lamp = safe(function () { return SB.UI.lamp.label(); }, null);
      v.tonight = v.st && v.st.tonight ? v.st.tonight : null;
      /* the notebook: the show being built */
      sh = buildingShow(s, v.upcoming);
      v.build = null;
      v.specs = {};
      /* the flyer board: the next three shows coming up */
      v.board = v.upcoming.slice(0, 3).map(function (x) {
        var spx = safe(function () { return SB.Jobs.flyerSpec(s, x.id); }, null);
        return { show: x, band: bandOfShow(s, x, spx), flyer: !!(x.promo && x.promo.flyer) };
      });
      if (sh) {
        sp = safe(function () { return SB.Jobs.flyerSpec(s, sh.id); }, null);
        v.specs[sh.id] = sp;
        v.build = { show: sh, band: bandOfShow(s, sh, sp), room: sp && sp.room ? sp.room.name : '', next: nextNeed(s, v, sh) };
      }
      return v;
    }


    /* A flyer thumbnail as a data URL, drawn once per flyer by SB.Flyer. null where there is no canvas. */
    function flyerUrl(key, recipe, spec) {
      var c, url;
      if (thumbs[key] !== undefined) return thumbs[key];
      url = null;
      try {
        if (spec && SB.Flyer && typeof document !== 'undefined' && document.createElement) {
          c = SB.Flyer.thumb(recipe || null, spec, 240);
          if (c && typeof c.toDataURL === 'function') url = c.toDataURL('image/png');
        }
      } catch (e) { url = null; }
      thumbs[key] = url || null;
      return thumbs[key];
    }
    function showFlyer(s, show) {
      var spec = safe(function () { return SB.Jobs.flyerSpec(s, show.id); }, null), rec = show.flyer && show.flyer.recipe;
      if (!spec) return null;
      return flyerUrl(show.id + '|' + SB.rng.hash(JSON.stringify(spec)) + '|' + JSON.stringify(rec || null), rec, spec);
    }
    function img(url, x, y, w, h) { return '<image href="' + url + '" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" preserveAspectRatio="xMidYMid slice"/>'; }

    /* ---------------------------------------------------------------- */
    /* the table: black, scratched, a few gray scraps at the edges      */
    /* ---------------------------------------------------------------- */

    /* the table runs out to the window's edges (user 2026-11-23: "no big black bars"): the objects stay on the 16:10
       stage, the table and floor are drawn bigger by the bleed, in desk units past each side of the stage */
    function bleed() {
      var u, ex = 0, ey = 0;
      if (typeof window !== 'undefined' && stage && stageW()) {
        u = stageW() / W;
        ex = Math.max(0, Math.ceil(((SB.viewport.w() || 0) / u - W) / 2) + 2);
        ey = Math.max(0, Math.ceil(((SB.viewport.h() || 0) / u - H) / 2) + 2);
      }
      return [-ex, -ey, W + 2 * ex, H + 2 * ey];
    }
    function drawTable(v, vb) {
      vb = vb || [0, 0, W, H];
      var k = K(), out = '', r = k.rng(v.seed + 'table'), i, x, y, t = TABLE, bx = t.x + vb[0], by = t.y + vb[1], bw = t.w + vb[2] - W, bh = t.h + vb[3] - H, front = by + bh,
          top = '#1e1c19', grain = '#272520', dark = '#121110', floor = '#050505';
      /* the floor, and the table's shadow on it */
      out += '<rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="' + floor + '"/>';
      out += '<defs><radialGradient id="dkPool" cx="' + f(LIGHT.x) + '" cy="' + f(LIGHT.y) + '" r="900" gradientUnits="userSpaceOnUse">' +
             '<stop offset="0" stop-color="#fff4d6" stop-opacity=".17"/><stop offset=".45" stop-color="#fff4d6" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
             '<linearGradient id="dkLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3833"/><stop offset=".18" stop-color="#151412"/><stop offset="1" stop-color="#0d0c0b"/></linearGradient>' +
             '<linearGradient id="dkDrop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
             /* the copier's speckle, light flecks and dark, the same grain the old black table had */
             '<filter id="dkSpeck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="7"/>' +
             '<feColorMatrix values="0 0 0 0 .93  0 0 0 0 .91  0 0 0 0 .86  0 0 0 9 -7.4"/></filter>' +
             '<filter id="dkSoot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/>' +
             '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -3"/></filter></defs>';
      out += '<rect x="' + (bx + 10) + '" y="' + (front + t.lip) + '" width="' + (bw - 20) + '" height="' + Math.max(0, vb[1] + vb[3] - front - t.lip) + '" fill="url(#dkLip)" opacity="0"/>';
      out += '<rect x="' + bx + '" y="' + (front + t.lip - 4) + '" width="' + bw + '" height="44" fill="url(#dkDrop)"/>';
      /* the top: a scuffed, xeroxed wood grain */
      out += '<path d="M' + bx + ' ' + (by + 6) + 'L' + (bx + 6) + ' ' + by + 'H' + (bx + bw - 6) + 'L' + (bx + bw) + ' ' + (by + 6) + 'V' + front + 'H' + bx + 'Z" fill="' + top + '"/>';
      for (i = 0; i < 46; i++) {
        y = by + 10 + i * (bh - 20) / 46 + r.range(-6, 6);
        x = bx + r.range(0, 120);
        out += '<path d="M' + f(x) + ' ' + f(y) + 'C' + f(x + 380) + ' ' + f(y + r.range(-14, 14)) + ' ' + f(x + 760) + ' ' + f(y + r.range(-10, 10)) + ' ' + f(bx + bw - r.range(0, 120)) + ' ' + f(y + r.range(-12, 12)) +
               '" stroke="' + (i % 3 ? grain : dark) + '" stroke-width="' + f(r.range(1.2, 3.6)) + '" fill="none" stroke-opacity="' + f(r.range(0.4, 0.9)) + '"/>';
      }
      for (i = 0; i < 18; i++) {
        x = r.range(bx + 40, bx + bw - 40); y = r.range(by + 30, front - 30);
        out += '<path d="M' + f(x) + ' ' + f(y) + 'l' + f(r.range(-160, 160)) + ' ' + f(r.range(-40, 40)) + '" stroke="#3a3833" stroke-opacity=".5" stroke-width="' + f(r.range(0.8, 1.8)) + '"/>';
      }
      /* toner soot and flecks, then the lamp's pool, falling off to the edges */
      out += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" filter="url(#dkSoot)" opacity=".55"/>';
      out += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="url(#dkPool)"/>';
      out += '<rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" filter="url(#dkSpeck)" opacity=".7"/>';
      /* the edges: the near edge catches the light and drops to the floor; the sides are a lit line */
      out += '<rect x="' + bx + '" y="' + front + '" width="' + bw + '" height="' + t.lip + '" fill="url(#dkLip)"/>';
      out += '<path d="M' + bx + ' ' + front + 'H' + (bx + bw) + '" stroke="#8a857a" stroke-width="3" stroke-opacity=".7"/>';
      out += '<path d="M' + (bx + 1) + ' ' + (by + 6) + 'V' + front + 'M' + (bx + bw - 1) + ' ' + (by + 6) + 'V' + front + '" stroke="#55524b" stroke-width="2" stroke-opacity=".6"/>';
      /* offcuts and a typed scrap, left lying about on the top */
      [[60, 496, 26, 6, -4], [420, 30, 40, 5, 20], [1066, 520, 30, 6, -60], [1540, 340, 6, 30, 4], [770, 900, 60, 6, 3], [396, 700, 30, 5, -12]].forEach(function (q) {
        out += '<path d="M' + q[0] + ' ' + q[1] + 'h' + q[2] + 'v' + q[3] + 'h-' + q[2] + 'Z" fill="#4a4944" transform="rotate(' + q[4] + ' ' + q[0] + ' ' + q[1] + ')"/>';
      });
      out += k.tape(bx + 18, by + 22, 40, 12, { seed: 'tt1', rot: -40, op: 0.35 }) + k.tape(bx + bw - 22, front - 18, 40, 12, { seed: 'tt2', rot: 30, op: 0.35 });
      /* (the typed "get home safe" scrap at the front left is gone: the guide's strip sat on it, a grey sliver showing, 2026-11-22) */
      return out;
    }

    /* ---------------------------------------------------------------- */
    /* the six, each drawn inside its own box                            */
    /* ---------------------------------------------------------------- */

    /* the phone: a xeroxed cut-out standing tall; its screen lit with how many things need you, or dark and QUIET */
    function phoneScreen(b) { return [b[0] + 16, b[1] + 58, b[2] - 32, b[3] - 136]; }
    function drawPhone(v, b) {
      /* a lock screen (user 2026-11-28: show what you need to know): the day, then each thing waiting on you as a
         notification: what it is and when it wants an answer, who wrote, what they asked, and as much of what they said
         as the screen holds. The cards share the screen between them (user 2026-11-28: messages cut off at two lines
         and left the rest of the phone empty), so one card fills it and five still fit; nothing waiting, QUIET, the
         feed if people posted, and the last few messages greyed. */
      var k = K(), x = b[0], y = b[1], w = b[2], h = b[3], n = v.needs, sc = phoneScreen(b), sx = sc[0], sy = sc[1], sw = sc[2], sh = sc[3], inner = '',
          at, res, items;
      inner += '<rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" fill="#1b1b1a"/>';
      inner += k.dots('M' + sx + ' ' + (sy + sh - 120) + 'L' + (sx + sw) + ' ' + (sy + sh - 200) + 'V' + (sy + sh) + 'H' + sx + 'Z', 1, { white: true });
      inner += k.type(dowShort(v.today).toUpperCase() + ' ' + md(v.today), sx + sw / 2, sy + 30, 17, { anchor: 'middle', bold: true, fill: PAPER });
      if (n > 0) {
        inner += k.marker(String(n > 9 ? '9+' : n) + ' ' + (n === 1 ? L('words.needsYou') : L('words.needYou')), sx + sw / 2, sy + 74, 30, { anchor: 'middle', maxWidth: sw - 16, seed: 'pn' + n, fill: v.hot });
        items = v.notes.map(function (x) {
          return { head: L('words.nk.' + x.k), tag: byTag(x.by, v.today), from: x.from, text: x.text, body: x.body, lit: true, hot: true };
        });
        if (v.feedNew) items.push({ head: L('words.nk.FEED'), text: L('words.feedNew'), lit: true, hot: false });
        res = phoneCards(k, v, sx, sw, sy + 92, sy + sh - 24, items);
        inner += res.svg;
        if (res.more) inner += k.type(L('words.more', { n: res.more }), sx + sw - 12, sy + sh - 8, 12, { anchor: 'end', bold: true, fill: PAPER });
      } else {
        inner += k.type(L('words.quiet'), sx + sw / 2, sy + 78, 30, { anchor: 'middle', bold: true, fill: PAPER });
        inner += k.type(L('words.quietSub'), sx + sw / 2, sy + 100, 11, { anchor: 'middle', fill: '#9a978e' });
        at = sy + 120;
        if (v.feedNew) { res = phoneCards(k, v, sx, sw, at, at + 70, [{ head: L('words.nk.FEED'), text: L('words.feedNew'), lit: true, hot: true }]); inner += res.svg; at = res.at + 6; }
        if (v.recent.length) {
          inner += k.type(L('words.recent'), sx + 12, at + 12, 11, { bold: true, fill: '#9a978e' }); at += 20;
          items = v.recent.map(function (m) { return { head: String(m.from || '').toUpperCase(), text: m.text, body: m.body, lit: false, hot: false }; });
          inner += phoneCards(k, v, sx, sw, at, sy + sh - 10, items).svg;
        }
      }
      inner += '<rect x="' + (x + w / 2 - 28) + '" y="' + (y + 24) + '" width="56" height="8" fill="#555"/>';
      inner += '<rect x="' + (x + w / 2 - 18) + '" y="' + (y + h - 56) + '" width="36" height="28" fill="none" stroke="#666" stroke-width="4"/>';
      return k.cutout([[x + 16, y], [x + w - 16, y], [x + w, y + 16], [x + w, y + h - 16], [x + w - 16, y + h], [x + 16, y + h], [x, y + h - 16], [x, y + 16]], inner, { seed: 'phone', edge: 8 });
    }
    /* when a waiting thing wants its answer, in a few letters for the corner of its card */
    function byTag(by, today) {
      if (by == null || today == null) return '';
      if (by < today) return L('words.answerLate');
      if (by === today) return L('words.answerToday');
      return L('words.answerBy', { day: by - today < 7 ? dowShort(by).toUpperCase() : md(by) });
    }
    /* a message's words for a card: the greeting and the links left off, the paragraphs run together */
    function gist(body) {
      var parts = String(body || '').replace(/\[link\]/gi, '').split(/\n+/).map(function (t) { return t.trim(); }).filter(Boolean);
      if (parts.length > 1 && parts[0].length <= 24 && /^(hi|hey|hello|yo|sup|dear|howdy|good (morning|afternoon|evening))\b/i.test(parts[0])) parts.shift();
      return parts.join(' ');
    }
    /* the notification cards, from y = top down to bottom: every card gets its head, who and a line of what they asked;
       the room left over goes round the cards a line at a time, the rest of what they asked first, then what they said.
       Cards that will not fit even at one line are counted, not drawn. Returns { svg, at, more }. */
    function phoneCards(k, v, sx, sw, top, bottom, items) {
      var LH = 16, BH = 15, GAP = 8, TN = 23, BN = 25, cards = [], room = bottom - top, more = 0, grew, svg = '', at = top;
      items.forEach(function (it) {
        var c = { it: it, text: wrap(it.text, TN), body: wrap(gist(it.body), BN), nt: 1, nb: 0, who: it.from && String(it.text || '').indexOf(it.from) !== 0 ? 1 : 0 };
        if (!c.text.length) c.text = [''];
        c.h = 26 + c.who * LH + LH;
        if (c.h + (cards.length ? GAP : 0) > room) { more++; return; }
        room -= c.h + (cards.length ? GAP : 0);
        cards.push(c);
      });
      do {
        grew = false;
        cards.forEach(function (c) {
          if (c.nt < c.text.length) { if (room >= LH) { c.nt++; c.h += LH; room -= LH; grew = true; } }
          else if (c.nb < c.body.length && c.nb < 14) { if (room >= BH + (c.nb ? 0 : 4)) { room -= BH + (c.nb ? 0 : 4); c.h += BH + (c.nb ? 0 : 4); c.nb++; grew = true; } }
        });
      } while (grew);
      cards.forEach(function (c) {
        var it = c.it, cy = at, ly = cy + 35, fill = it.lit ? T : PAPER, soft = it.lit ? T : '#d8d4c9',
            head = it.tag ? short(it.head, 26 - it.tag.length) : short(it.head, 26), lines = c.text.slice(0, c.nt), body = c.body.slice(0, c.nb);
        if (c.nt < c.text.length) lines[c.nt - 1] = goesOn(lines[c.nt - 1], TN);
        if (c.nb && c.nb < c.body.length) body[c.nb - 1] = goesOn(body[c.nb - 1], BN);
        svg += '<rect x="' + (sx + 8) + '" y="' + cy + '" width="' + (sw - 16) + '" height="' + c.h + '" rx="9" fill="' + (it.lit ? PAPER : '#0f0f0e') + '"' + (it.lit ? '' : ' stroke="#8a877e" stroke-width="1.5"') + '/>';
        if (it.hot) svg += '<rect x="' + (sx + 8) + '" y="' + cy + '" width="7" height="' + c.h + '" rx="3" fill="' + v.hot + '"/>';
        svg += k.type(head, sx + 20, cy + 17, 11, { bold: true, fill: it.lit ? (it.hot ? v.hotText : T) : '#c9c5ba' });
        if (it.tag) svg += k.type(it.tag, sx + sw - 14, cy + 17, 11, { anchor: 'end', bold: true, fill: it.lit ? T : '#c9c5ba' });
        if (c.who) { svg += k.type(short(it.from, TN), sx + 20, ly, 13, { bold: true, fill: fill }); ly += LH; }
        lines.forEach(function (t) { svg += k.type(t, sx + 20, ly, 13, { fill: fill }); ly += LH; });
        if (body.length) ly += 4 - LH + BH;
        body.forEach(function (t) { svg += k.type(t, sx + 20, ly, 12, { fill: soft }); ly += BH; });
        at += c.h + GAP;
      });
      return { svg: svg, at: at, more: more };
    }

    /* the notebook: a composition book lying shut (user 2026-11-28: open, it did not read as one). The black and white
       marbled cover, the black cloth spine down the left, and the white label: SHOWS, the band and the night in marker,
       what it needs next in ballpoint; how many days out on a strip of tape under it. */
    function drawNotebook(v, b) {
      var k = K(), x = b[0], y = b[1], w = b[2], h = b[3], r = k.rng(v.seed + 'marble'), blue = k.ink('ballpointBlue'), marble = '', i, j, n, cx, cy, rad, a0, pts,
          bd = v.build, sh = bd ? bd.show : null, sp = 46, lx = x + sp + 28, lw = w - sp - 56, ly = y + 58, lh = 226, inner = '', days, out = '';
      /* the marble: white cells with black veins between them, the way the real cover looks */
      for (cy = y + 4; cy < y + h; cy += 15) {
        for (cx = x + sp + 2; cx < x + w; cx += 15) {
          if (r.chance(0.22)) continue;
          rad = r.range(4, 9.5); n = 5 + Math.floor(r.range(0, 3)); a0 = r.range(0, 6.28); pts = [];
          for (j = 0; j < n; j++) pts.push(f(cx + r.range(-4, 4) + Math.cos(a0 + j * 6.28 / n) * rad * r.range(0.6, 1.3)) + ' ' + f(cy + r.range(-4, 4) + Math.sin(a0 + j * 6.28 / n) * rad * r.range(0.6, 1.3)));
          marble += '<path d="M' + pts.join('L') + 'Z" fill="' + PAPER + '"/>';
        }
      }
      /* the cloth spine, its weave, and the stitching where it meets the cover */
      marble += '<rect x="' + x + '" y="' + y + '" width="' + sp + '" height="' + h + '" fill="#0b0b0a"/>';
      for (i = 0; i < 9; i++) marble += '<path d="M' + (x + 4 + i * 5) + ' ' + y + 'V' + (y + h) + '" stroke="#2a2925" stroke-width="1.2"/>';
      for (i = 0; i < h / 22; i++) marble += '<rect x="' + (x + sp - 2) + '" y="' + (y + 8 + i * 22) + '" width="3" height="10" fill="#6d6a62"/>';
      out += k.paper(x, y, w, h, { seed: 'nbc', stock: T, inner: marble, burn: 0, cut: 1.2 });
      /* the label: a black frame round a white plate, the way the printed ones are */
      out += '<rect x="' + (lx - 8) + '" y="' + (ly - 8) + '" width="' + (lw + 16) + '" height="' + (lh + 16) + '" rx="22" fill="' + T + '"/>';
      inner += '<rect x="' + lx + '" y="' + ly + '" width="' + lw + '" height="' + lh + '" rx="16" fill="' + PAPER + '"/>';
      inner += k.type(L('words.book'), lx + lw / 2, ly + 22, 12, { anchor: 'middle', bold: true });
      inner += '<path d="M' + (lx + 14) + ' ' + (ly + 32) + 'H' + (lx + lw - 14) + '" stroke="' + T + '" stroke-width="2"/>';
      inner += k.type(L('words.shows'), lx + 16, ly + 56, 15, { bold: true });
      if (sh) {
        days = v.daysTo(sh.day);
        inner += k.marker(short(String(bd.band || '???').toUpperCase(), 18), lx + lw / 2, ly + 98, 30, { anchor: 'middle', maxWidth: lw - 24, seed: 'nbb' + sh.id });
        inner += k.marker(when(sh.day), lx + lw / 2, ly + 136, 26, { anchor: 'middle', maxWidth: lw - 40, seed: 'nbd' + sh.id, fill: v.hotText });
        inner += k.type(L('words.next') + ':', lx + 16, ly + 166, 13, { bold: true });
        wrap(bd.next, 24, 2).forEach(function (t, q) { inner += k.letter(t, lx + 16, ly + 190 + q * 24, 16, { stroke: blue, rot: -1 + (q % 2), seed: 'nbx' + q, maxWidth: lw - 28 }); });
      } else {
        inner += k.marker(L('words.noShow'), lx + lw / 2, ly + 108, 30, { anchor: 'middle', maxWidth: lw - 24, seed: 'nbns' });
        wrap(L('words.noShowLabel'), 22, 3).forEach(function (t, q) { inner += k.letter(t, lx + 16, ly + 152 + q * 26, 17, { stroke: blue, rot: -1 + (q % 2), seed: 'nby' + q, maxWidth: lw - 28 }); });
      }
      out += inner;
      if (sh) {
        out += k.paper(lx + 20, ly + lh + 34, lw - 40, 40, { stock: 'white', seed: 'nbdays', rot: -2, burn: 0.2,
                         inner: k.type(days <= 0 ? L('words.tonight') : days === 1 ? L('words.tomorrow') : L('words.daysOut', { n: days }), lx + lw / 2, ly + lh + 61, 18, { anchor: 'middle', bold: true }) });
        out += k.tape(lx + 14, ly + lh + 36, 40, 14, { seed: 'nbt', rot: -30 });
      }
      out += k.type(L('words.bookSub'), x + sp + (w - sp) / 2, y + h - 18, 11, { anchor: 'middle', bold: true, fill: PAPER });
      return out;
    }

    /* the craft mat: the show's flyer laid on the cutting mat with scissors, a glue stick and markers; no flyer yet, a
       blank sheet with a note saying what it waits on. A long mat (the back row is as tall as the front, 2026-11-28):
       the sheet as tall as the mat allows at the left, the tools spread along the rest */
    function drawPaper(v, s, b) {
      var k = K(), out = '', mx = b[0], my = b[1], mw = b[2], mh = b[3], i, inner = '', bd = v.build, sh = bd ? bd.show : null, url = null,
          x = mx + 26, y = my + 24, h = mh - 50, w = Math.round(h * 0.767), blue = k.ink('ballpointBlue'), msg;
      for (i = 1; i < mw / 30; i++) inner += '<path d="M' + (mx + i * 30) + ' ' + my + 'V' + (my + mh) + '" stroke="#9a9a5a" stroke-opacity="' + (i % 5 ? 0.35 : 0.8) + '" stroke-width="' + (i % 5 ? 1 : 2) + '"/>';
      for (i = 1; i < mh / 30; i++) inner += '<path d="M' + mx + ' ' + (my + i * 30) + 'H' + (mx + mw) + '" stroke="#9a9a5a" stroke-opacity="' + (i % 5 ? 0.35 : 0.8) + '" stroke-width="' + (i % 5 ? 1 : 2) + '"/>';
      for (i = 1; i < mw / 150; i++) inner += k.type(String(i * 5), mx + i * 150 + 4, my + mh - 8, 10, { fill: '#c9c98a' });
      out += k.paper(mx, my, mw, mh, { seed: 'mat', stock: 'olive', inner: inner, burn: 0.4, cut: 1.2 });
      out += k.regmark(mx + mw - 24, my + 24, 12);
      if (sh && sh.promo && sh.promo.flyer) url = showFlyer(s, sh);
      if (url) inner = img(url, x, y, w, h);
      else {
        inner = '<path d="M' + (x + 14) + ' ' + (y + 14) + 'H' + (x + w - 14) + 'V' + (y + h - 14) + 'H' + (x + 14) + 'Z" fill="none" stroke="#7fb6d9" stroke-width="1.5" stroke-dasharray="7 5"/>';
        if (sh) inner += k.marker(when(sh.day), x + w / 2, y + 86, 40, { anchor: 'middle', seed: 'pd' + sh.id, maxWidth: w - 50 }) + k.under3(x + 50, y + 98, w - 100, { seed: 'pdu', sw: 3 });
        msg = !sh ? L('words.matNone') : (sh.status !== 'CONFIRMED' ? L('words.matWait', { when: when(sh.day) }) : (sh.promo && sh.promo.flyer ? '' : L('words.matTodo', { when: when(sh.day) })));
        wrap(msg, 16, 5).forEach(function (t, j) { inner += k.letter(t, x + w / 2, y + 150 + j * 30, 21, { anchor: 'middle', stroke: blue, rot: -1.5 + (j % 2) * 2, seed: 'pm' + j, maxWidth: w - 40 }); });
      }
      out += k.paper(x, y, w, h, { seed: 'pusheet', stock: 'white', rot: -1.5, inner: inner, burn: 0.45 });
      out += k.tape(x + 6, y + 4, 54, 18, { seed: 'put1', rot: -35 }) + k.tape(x + w - 4, y + 6, 54, 18, { seed: 'put2', rot: 30 });
      /* on the mat, spread over all of it right of the sheet (user 2026-11-28: fill the space): markers down the left, the
         scissors across the top right, the glue stick standing at the right edge, letters cut out of old flyers in the
         middle waiting to be glued down, the X-Acto knife and a roll of tape low down, a steel ruler along the front */
      [[mx + 300, my + 56, 8], [mx + 292, my + 122, 2], [mx + 304, my + 188, -5]].forEach(function (m, n) {
        out += k.pen(m[0], m[1], 196, m[2], { label: L('words.perm'), seed: 'mk' + n });
      });
      out += k.scissors(mx + 660, my + 78, 290, -12, { seed: 'sc' });
      out += k.glueStick(mx + 808, my + 168, 160, 4, { label: L('words.glue'), seed: 'glue' });
      [['S', 540, 200, -6, 'white'], ['H', 582, 214, 5, '#141413'], ['O', 624, 196, -3, 'white'], ['W', 668, 212, 7, '#141413']].forEach(function (q, n) {
        out += k.ransom(q[0], mx + q[1], my + q[2], 34, { rot: q[3], seed: 'mat-cut' + n, fill: q[4] === 'white' ? '#f4f2ea' : '#141413', ink: q[4] === 'white' ? '#141413' : '#f4f2ea' });
      });
      out += k.xacto(mx + 300, my + 272, 220, -6, {});
      out += k.tapeRoll(mx + 650, my + 288, 54, {});
      out += k.steelRule(mx + 296, my + 340, 460, -1, {});
      return out;
    }

    /* the to-do list: sticky notes (user 2026-11-28: not a clipboard; a plain sheet had read as a page of the notebook).
       Always four notes in a staggered two by two (user, same day: always three if not four, it fills the space): the
       jobs due next first, the day each is due on its glue strip and the job in marker; then things for yourself
       tonight (SB.Evening's list, else a few standing ones), FOR YOURSELF on the strip. More than four jobs: three
       jobs and a fourth note saying how many more. Nothing due: the first note says so. */
    var NOTE_STOCK = ['#fff06a', '#ff8cc6', '#ffb057', '#9ef08a'];
    function drawTonight(v, b) {
      var k = K(), x = b[0], y = b[1], out = '', s = 120, bh = b[3], blue = '#233a8f', notes = [], jobs = v.todo, i,   // ballpoint, darker: it is written on pink and orange
          spots = [[x + 2, y + 40, -4], [x + 128, y + 68, 4], [x + 4, y + bh - 170, 3], [x + 126, y + bh - 136, -3]];
      function note(n, nx, ny, rot, body) {
        var col = NOTE_STOCK[n % NOTE_STOCK.length], cx = nx + s / 2, cy = ny + s / 2, inner = '';
        inner += '<rect x="' + nx + '" y="' + ny + '" width="' + s + '" height="24" fill="#000" fill-opacity=".08"/>';
        /* the lifted corner: a fold of the note's own colour, shaded, over a sliver of its shadow */
        inner += '<path d="M' + (nx + s) + ' ' + (ny + s - 22) + 'L' + (nx + s - 22) + ' ' + (ny + s) + 'L' + (nx + s) + ' ' + (ny + s) + 'Z" fill="#141413" fill-opacity=".55"/>';
        inner += '<path d="M' + (nx + s) + ' ' + (ny + s - 22) + 'L' + (nx + s - 22) + ' ' + (ny + s) + 'L' + (nx + s - 17) + ' ' + (ny + s - 17) + 'Z" fill="' + col + '" stroke="#141413" stroke-opacity=".35" stroke-width="1"/>';
        inner += body;
        return '<g transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')">' +
               k.paper(nx, ny, s, s, { stock: col, burn: 0.15, seed: 'tn-note' + n, cut: 0.6, inner: inner }) + '</g>';
      }
      /* strip: what goes on the glue strip (and its ink); text: the note in marker */
      if (!jobs.length) notes.push({ strip: '', text: L('words.todoNone'), sub: L('words.todoNoneSub') });
      jobs.slice(0, jobs.length > 4 ? 3 : 4).forEach(function (job) {
        notes.push({ strip: job.dueLabel ? L('words.by', { when: job.dueLabel }).toUpperCase() : L('words.now').toUpperCase(), hot: !job.dueLabel, text: job.label });
      });
      if (jobs.length > 4) notes.push({ strip: '', text: L('words.moreJobs', { n: jobs.length - 3 }), big: true });
      (v.eve.length ? v.eve : L('words.forYouList').split('|')).forEach(function (t) { if (notes.length < 4) notes.push({ strip: L('words.forYou'), text: t, mine: true }); });
      for (i = 0; notes.length < 4 && i < 4; i++) notes.push({ strip: L('words.forYou'), text: L('words.forYouList').split('|')[i], mine: true });
      notes.slice(0, 4).forEach(function (it, n) {
        var p = spots[n], nx = p[0], ny = p[1], body = '', lines = wrap(it.text, it.big ? 8 : 10, it.sub ? 2 : 4);
        if (it.strip) body += k.type(it.strip, nx + 10, ny + 16, 11, { bold: true, fill: T, maxWidth: s - 20 });
        lines.forEach(function (t, j) { body += k.letter(t, nx + 10, ny + (it.big ? 56 : 44) + j * (it.big ? 26 : 20), it.big ? 22 : 16, { stroke: it.mine ? blue : T, rot: -1 + ((n + j) % 2), seed: 'tn' + n + j, maxWidth: s - 20 }); });
        if (it.sub) wrap(it.sub, 13, 2).forEach(function (t, j) { body += k.letter(t, nx + 10, ny + 44 + lines.length * 20 + 6 + j * 18, 13, { stroke: blue, seed: 'tn-s' + j, maxWidth: s - 20 }); });
        out += note(n, nx, ny, p[2], body);
      });
      return out;
    }

    /* the flyer board: a corkboard in a wood frame, COMING UP on a label-maker strip, and the next three shows pinned up:
       the flyer once it is made, else an index card with the night and the band. Pressed, the list of shows. */
    function drawWall(v, s, b) {
      var k = K(), x = b[0], y = b[1], w = b[2], h = b[3], r = k.rng(v.seed + 'cork'), out = '', cork = '', i, blue = k.ink('ballpointBlue'),
          PINS = ['#E03A2F', '#E8C73A', '#2F4FB5', '#f4f2ea'], cw = 104, ch = 136;
      function pin(px, py, col) {
        return '<circle cx="' + f(px + 3) + '" cy="' + f(py + 4) + '" r="10" fill="#000" fill-opacity=".5"/><circle cx="' + f(px) + '" cy="' + f(py) + '" r="10" fill="' + col + '" stroke="' + T + '" stroke-width="2"/>' +
               '<circle cx="' + f(px - 3) + '" cy="' + f(py - 3) + '" r="3" fill="#fff" fill-opacity=".7"/>';
      }
      for (i = 0; i < 420; i++) cork += '<circle cx="' + f(r.range(x + 14, x + w - 14)) + '" cy="' + f(r.range(y + 14, y + h - 14)) + '" r="' + f(r.range(0.8, 2.6)) + '" fill="' + (i % 3 ? '#7d5428' : '#e0b27a') + '" fill-opacity=".8"/>';
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#2b1d10" stroke="' + T + '" stroke-width="3"/>';
      out += '<rect x="' + (x + 14) + '" y="' + (y + 14) + '" width="' + (w - 28) + '" height="' + (h - 28) + '" fill="#b5844c"/>' + cork;
      out += '<rect x="' + (x + 14) + '" y="' + (y + 14) + '" width="' + (w - 28) + '" height="6" fill="#000" fill-opacity=".3"/>';
      /* the label-maker strip */
      out += '<g transform="rotate(-2 ' + (x + 30) + ' ' + (y + 34) + ')"><rect x="' + (x + 26) + '" y="' + (y + 22) + '" width="128" height="26" fill="' + T + '"/>' +
             k.type(L('words.board'), x + 90, y + 41, 15, { anchor: 'middle', bold: true, fill: PAPER }) + '</g>';
      if (!v.board.length) {
        out += k.paper(x + w / 2 - 110, y + 92, 220, 120, { stock: 'white', seed: 'wall-none', rot: 2,
                         inner: wrap(L('words.boardNone'), 20, 3).map(function (t, j) { return k.letter(t, x + w / 2 - 92, y + 132 + j * 28, 18, { stroke: blue, seed: 'wn' + j, maxWidth: 190 }); }).join('') });
        out += pin(x + w / 2, y + 100, PINS[0]);
        return out;
      }
      v.board.forEach(function (it, n) {
        var px = x + 30 + n * 122, py = y + 66, rot = [-3, 2, -1.5][n], sh = it.show, url = it.flyer ? showFlyer(s, sh) : null, inner;
        if (url) inner = img(url, px, py, cw, ch);
        else inner = k.marker(when(sh.day), px + cw / 2, py + 40, 19, { anchor: 'middle', maxWidth: cw - 12, seed: 'wd' + sh.id }) +
                     k.under3(px + 14, py + 48, cw - 28, { seed: 'wu' + n, sw: 2 }) +
                     wrap(short(it.band || '', 26), 12, 2).map(function (t, j) { return k.type(t.toUpperCase(), px + cw / 2, py + 72 + j * 15, 11, { anchor: 'middle', bold: true }); }).join('') +
                     k.letter(L('words.noFlyer'), px + 10, py + ch - 16, 14, { stroke: blue, seed: 'wnf' + n, maxWidth: cw - 16 });
        out += k.paper(px, py, cw, ch, { stock: url ? 'white' : 'bone', seed: 'wall' + n, rot: rot, inner: inner, burn: 0.3 });
        out += pin(px + cw / 2, py + 8, PINS[n % PINS.length]);
      });
      if (v.upcoming.length > 3) out += k.type(L('words.more', { n: v.upcoming.length - 3 }), x + w - 26, y + h - 24, 13, { anchor: 'end', bold: true, fill: PAPER });
      return out;
    }

    /* the manila folder lying shut: the back cover with its tab, two sheets showing past the top edge, the front cover a
       little shorter, and a typed label on it counting what is filed */
    function drawDrawer(v, s, b) {
      var k = K(), x = b[0], y = b[1], w = b[2], h = b[3], tabW = Math.round(w * 0.42), fy = y + 46, out = '', url = v.last ? showFlyer(s, v.last) : null;
      out += k.paper(0, 0, 0, 0, { pts: [[x, y + 24], [x + 12, y + 2], [x + tabW, y], [x + tabW + 12, y + 22], [x + w, y + 22], [x + w, y + h], [x, y + h]],
                                   stock: 'manila', burn: 0.7, inner: k.type(L('words.folder'), x + 22, y + 17, 15, { bold: true }) });
      /* the last show's flyer, filed and sticking out of the top (user 2026-11-28: the desk shows what you need) */
      out += k.paper(x + w * 0.46, y + 26, w * 0.46, 40, { stock: 'white', burn: 0.3, seed: 'fold-s1' });
      out += k.paper(x + w * 0.3, y + 34, w * 0.4, 30, { stock: 'bone', burn: 0.3, seed: 'fold-s2' });
      out += k.paper(0, 0, 0, 0, { pts: [[x - 2, fy], [x + w + 2, fy + 4], [x + w, y + h + 2], [x, y + h]], stock: 'manila', burn: 0.5,
                                   inner: k.dotsRect(x, y + h - 46, w, 46, 1) +
                                          '<path d="M' + (x + 4) + ' ' + (fy + 10) + 'H' + (x + w - 4) + '" stroke="#8c7f60" stroke-width="1.5"/>' });
      /* the last show's flyer, paper-clipped to the front (user 2026-11-28: the desk shows what you need) */
      /* (user 2026-11-28: the flyer bigger, the count smaller) */
      var lx = url ? x + 214 : x + w * 0.22, lw = url ? w - 232 : w * 0.56;
      if (url) {
        out += k.paper(x + 18, fy + 12, 172, 222, { stock: 'white', burn: 0.2, seed: 'fold-fly', rot: -3, inner: img(url, x + 18, fy + 12, 172, 222) });
        out += '<path d="M' + (x + 80) + ' ' + (fy - 2) + 'v40a9 9 0 0 0 18 0v-33a6 6 0 0 0-12 0v29" fill="none" stroke="#8d8a82" stroke-width="3.6"/>';
      }
      out += k.paper(lx, fy + 62, lw, 86, { stock: 'white', burn: 0.2, seed: 'fold-lbl',
                                   inner: k.marker(L('words.folderShows', { n: v.played, one: v.played === 1 }), lx + lw / 2, fy + 98, 24, { anchor: 'middle', seed: 'fls', maxWidth: lw - 20 }) +
                                          k.marker(L('words.folderLessons', { n: v.lessons, one: v.lessons === 1 }), lx + lw / 2, fy + 132, 24, { anchor: 'middle', seed: 'fll', maxWidth: lw - 20 }) });
      return out;
    }

    /* the cash envelope: a figure crossed out and rewritten, bills showing; stamped when bills are due */
    function billsNear(v) { return !!(v.due && v.due.day - v.today <= 7); }
    function drawTin(v, b) {
      var k = K(), out = '', x = b[0], y = b[1] + 26, w = b[2], h = b[3] - 26, fund = v.st.fund || 0, bank = v.st.bank || 0, total = fund + bank, bills = Math.max(0, Math.min(3, Math.ceil(Math.max(0, total) / 150))), i, inner,
          due = v.due, near = billsNear(v), past = due && due.day < v.today;
      for (i = 0; i < bills; i++) {
        inner = '<ellipse cx="' + (x + 76 + i * 56) + '" cy="' + (y - 4) + '" rx="14" ry="17" fill="none" stroke="#3d3d38" stroke-width="2"/>' + k.dotsRect(x + 66 + i * 56, y - 20, 20, 30, 2) + k.type('20', x + 44 + i * 56, y - 14, 11, { bold: true });
        out += k.paper(x + 36 + i * 56, y - 26, 84, 46, { seed: 'bill' + i, stock: '#c4c8b8', rot: -6 + i * 5, inner: inner, burn: 0.3 });
      }
      inner = '<path d="M' + x + ' ' + y + 'L' + (x + w / 2) + ' ' + (y + h * 0.5) + 'L' + (x + w) + ' ' + y + '" fill="none" stroke="#8c7f60" stroke-width="2.5"/>' + k.type(L('words.deposit'), x + 16, y + 26, 11, { bold: true });
      if (near) {
        inner += k.marker(money(total), x + 22, y + 70, 24, { seed: 'm1', fill: '#555', maxWidth: 120 }) + k.line(x + 16, y + 61, x + 128, y + 59, { seed: 'mx', sw: 4 });
        inner += k.marker(money(total - (due.amount || 0)), x + w / 2, y + h - 14, 36, { anchor: 'middle', seed: 'm2' });
        /* the stamp sits in the top-right corner, clear of both figures (no number under the stamp) */
        inner += '<g transform="rotate(-7 ' + (x + w - 62) + ' ' + (y + 28) + ')"><rect x="' + (x + w - 114) + '" y="' + (y + 10) + '" width="104" height="34" fill="none" stroke="' + v.hotText + '" stroke-width="4"/>' +
                 k.marker(past ? L('words.pastDue') : L('words.due', { when: md(due.day) }), x + w - 62, y + 36, 18, { anchor: 'middle', fill: v.hotText, maxWidth: 94, seed: 'due' }) + '</g>';
      } else {
        inner += k.marker(money(total), x + w / 2, y + h - 20, 46, { anchor: 'middle', seed: 'm3' });
      }
      out += k.paper(x, y, w, h, { seed: 'env', stock: 'bone', inner: inner, burn: 0.6 });
      return out;
    }

    /* the frame's bottom right (js/ui/frame.js): two plain envelopes fanned out behind the money one, nothing written
       on them; only the money envelope carries a number (user 2026-11-24) */
    function drawTinStack(b) {
      var k = K(), x = b[0], y = b[1] + 26, h = b[3] - 26, w = 250, out = '';
      function env(ex, ey, rot, stock, seed) {
        var inner = '<path d="M' + ex + ' ' + ey + 'L' + (ex + w / 2) + ' ' + (ey + h * 0.45) + 'L' + (ex + w) + ' ' + ey + '" fill="none" stroke="#8c7f60" stroke-width="2.5"/>';
        return k.paper(ex, ey, w, h, { seed: seed, stock: stock, rot: rot, inner: inner, burn: 0.6 });
      }
      out += env(x - 236, y + 10, -5, 'manila', 'env-a');
      out += env(x - 124, y - 2, 3, 'bone', 'env-b');
      return out;
    }

    /* ---------------------------------------------------------------- */
    /* the objects: boxes, names, strips                                 */
    /* ---------------------------------------------------------------- */

    function objects(v) {
      var st = v.st, list = [], bd = v.build, sh = bd ? bd.show : null, due = v.due, dd = due ? due.day - v.today : 0, what = due ? String(due.label || 'bills').toUpperCase() : '',
          next = v.todo[0], eve, left;
      function add(id, tag, state, hotNow, route, params, extra) {
        list.push({ id: id, box: BOX[id], name: L('names.' + id), tag: tag, strip: L('strip.' + id), state: state || '', hot: !!hotNow, route: route, params: params || {},
                    cls: extra && extra.cls, hidden: !!(extra && extra.hidden) });
      }
      /* first in the list lies underneath: the mat under the notebook's edge, the to-do list over the notebook's foot */
      add('paper', !sh ? L('tag.paperNone') : sh.status !== 'CONFIRMED' ? L('tag.paperWait', { when: when(sh.day) }) : L(sh.promo && sh.promo.flyer ? 'tag.paperDone' : 'tag.paperTodo', { when: when(sh.day) }),
          '', false,
          /* the flyer desk opens once the room says yes: until then the mat opens the show's page */
          !sh ? 'shows' : (sh.status === 'CONFIRMED' ? 'flyerdesk' : 'show'), sh ? { showId: sh.id } : {});
      add('notebook', sh ? L('tag.notebook', { band: bd.band || bd.room || L('tag.yourShow'), when: when(sh.day), next: bd.next }) : L('tag.notebookNone'), '', false,
          sh ? 'show' : 'shows', sh ? { showId: sh.id } : {});
      add('phone', v.needs === 1 ? L('tag.phoneOne') : v.needs ? L('tag.phone', { n: v.needs }) : L('tag.phoneNone'),
          v.needs ? L('state.phone', { n: v.needs }) : L('state.phoneNone'), v.needs > 0, 'inbox');
      add('drawer', L('tag.drawer', { shows: v.played, oneShow: v.played === 1, lessons: v.lessons, oneLesson: v.lessons === 1 }), '', false, 'files');
      add('wall', v.board.length ? L('tag.wall', { n: v.upcoming.length, one: v.upcoming.length === 1, when: when(v.board[0].show.day) }) : L('tag.wallNone'), '', false, 'shows');
      /* the to-do list (spec 12, spec 15 section 7): pressed, the to-do sheet (js/ui/evening.js). Lit while an evening has
         hours left to spend */
      eve = !!(v.tonight && v.tonight.left > 0 && v.lamp && v.lamp.key === 'night' && SB.UI.evening);
      left = eve ? (SB.Clock && SB.Clock.cost ? String(SB.Clock.cost(v.tonight.left)) : v.tonight.left + 'h') : '';
      add('tonight', !next ? L('tag.tonightNone') : eve ? L('tag.tonightLeft', { left: left, what: next.label }) : L('tag.tonightNext', { what: next.label }),
          eve ? L('state.tonight', { left: left.toUpperCase() }) : '', eve, null);
      /* the bank is shown from night one (1.17); the fund and the bills grow in at rung 3. Drawn by the frame, bottom right */
      add('tin', v.moneyEarly ? L('tag.tinBank', { bank: money((st.bank || 0) + (st.fund || 0)) }) : billsNear(v) ? L('tag.tinDue', { fund: money(st.fund), what: due.label || 'bills', when: md(due.day) }) : L('tag.tin', { fund: money(st.fund), bank: money(st.bank || 0) }),
          v.moneyEarly ? L('state.tinBank', { bank: money((st.bank || 0) + (st.fund || 0)) }) : billsNear(v) ? (dd <= 0 ? L('state.tinToday', { what: what }) : L('state.tinDue', { what: what, n: dd })) : L('state.tin', { total: money((st.fund || 0) + (st.bank || 0)) }),
          !v.moneyEarly && billsNear(v), 'money', {}, { hidden: true });
      return fit(quiet(ladder(list, v.s)));
    }

    /* each face shows its own state: the strip under a thing is kept only for what is hot (needs you, or just came out) */
    function quiet(list) {
      list.forEach(function (o) { if (!o.hot) o.state = ''; });
      return list;
    }

    /* A guided start greys what is not open yet (SB.Rungs.locked: the walkthrough decides while it is on), and what just
     * opened says NEW and wears the hot ink until it is picked up. */
    var wasLocked = {}, fresh = {}, whyTimers = {};
    function ladder(list, s) {
      if (!s || !SB.Rungs) return list;
      return list.map(function (o) {
        var lk = SB.Rungs.locked ? SB.Rungs.locked(s, o.id) : null, id = o.id;
        /* greyed, not gone: drawn where it always sits, washed out, no hot state, it says why when pressed */
        if (lk && lk.locked) {
          wasLocked[id] = true; o.locked = true; o.why = lk.why || ''; o.hot = false; o.state = '';
          return o;
        }
        if (wasLocked[id]) { delete wasLocked[id]; fresh[id] = true; }   // just opened: NEW once
        if (!fresh[id] && !SB.Rungs.isNew(s, id)) return o;
        o.state = L('state.new'); o.tag = L('tag.new', { what: o.tag }); o.hot = true;
        return o;
      });
    }

    function layerHtml(id, v, s, b) {
      switch (id) {
        case 'paper': return drawPaper(v, s, b);
        case 'notebook': return drawNotebook(v, b);
        case 'phone': return drawPhone(v, b);
        case 'tin': return drawTin(v, b);
        case 'drawer': return drawDrawer(v, s, b);
        case 'wall': return drawWall(v, s, b);
        case 'tonight': return drawTonight(v, b);
        default: return '';
      }
    }

    /* What each drawing depends on: when its key is unchanged it is not redrawn or recopied. */
    function layerKey(id, v) {
      var st = v.st, bd = v.build, sh = bd ? bd.show : null;
      switch (id) {
        case 'table': return v.seed;
        case 'wall': return v.board.map(function (it) { var sh = it.show; return [sh.id, sh.day, it.band, it.flyer ? 'f' + JSON.stringify(sh.flyer || null).length + SB.rng.hash(JSON.stringify(v.specs[sh.id] ? v.specs[sh.id].billing : null)) : ''].join(':'); }).join(',') + '|' + v.upcoming.length;
        case 'drawer': return v.played + '|' + v.lessons + '|' + (v.last ? v.last.id + JSON.stringify(v.last.flyer || null).length : '');
        case 'paper': return sh ? sh.id + sh.status + (sh.promo && sh.promo.flyer ? 'f' : '') + JSON.stringify(sh.flyer || null) + sh.day + JSON.stringify(v.specs[sh.id] ? v.specs[sh.id].billing : null) : 'none';
        case 'notebook': return sh ? [sh.id, sh.day, v.daysTo(sh.day), bd.band, bd.room, bd.next, v.hot].join('|') : 'none';
        case 'phone': return [v.needs, v.today, v.hot, v.feedNew ? 'f' : '', v.notes.map(function (x) { return x.k + x.id + x.text + x.from + x.by; }).join(','), v.recent.map(function (m) { return m.id; }).join(',')].join('|');
        case 'tonight': return v.todo.length + '|' + v.todo.slice(0, 4).map(function (j) { return j.id + ':' + j.label + ':' + j.dueLabel; }).join(',') + '|' + v.eve.slice(0, 4).join(',');
        case 'tin': return [st.fund, st.bank, v.moneyEarly ? 'e' : '', v.today, v.due ? v.due.day + ':' + v.due.amount : ''].join('|');
        default: return '';
      }
    }

    /* ---------------------------------------------------------------- */
    /* DOM and the copier                                               */
    /* ---------------------------------------------------------------- */

    function h(t, a, c) { return SB.UI.h(t, a, c); }
    function canvasEl(cls) {
      var c = typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null;
      if (c) { c.className = cls; c.setAttribute('aria-hidden', 'true'); }
      return c;
    }
    function svgDoc(vb, body) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '" width="' + f(vb[2]) + '" height="' + f(vb[3]) + '" preserveAspectRatio="xMidYMid meet" focusable="false">' + K().defs() + body + '</svg>';
    }
    function vbOf(box) { return [box[0] - M, box[1] - M, box[2] + 2 * M, box[3] + 2 * M]; }

    function build(container) {
      host = container;
      SB.UI.clear(host);
      bgArt = h('div', { class: 'dk-art', aria: { hidden: 'true' } });
      bgCv = canvasEl('dk-copy');
      hits = h('div', { class: 'dk-hits', role: 'group', aria: { label: L('title') } });
      stage = h('div', { class: 'dk-stage' }, bgCv ? [bgArt, bgCv, hits] : [bgArt, hits]);
      host.appendChild(stage);
      memo = {}; built = {}; hitKey = ''; stageWv = 0;
      drawnAt = stage.clientWidth + 'x' + stage.clientHeight + '@' + ((typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      if (!resizeOn && typeof window !== 'undefined' && window.addEventListener) {
        resizeOn = true;
        window.addEventListener('resize', function () {
          stageWv = 0;
          if (resizeT) clearTimeout(resizeT);
          resizeT = setTimeout(function () {
            /* the strip's band and other layout changes send a resize too: the desk's art is drawn again only when the
               stage's own size or the screen's pixel density changed (redrawing it all is the slowest thing on a phone) */
            var sz = (stage ? stage.clientWidth + 'x' + stage.clientHeight : '') + '@' + ((typeof window !== 'undefined' && window.devicePixelRatio) || 1);
            sizeUnit();
            if (sz === drawnAt) return;
            drawnAt = sz; memo = {};
            if (lastV && SB.UI.game()) render(SB.UI.game(), { closeup: !!(document.body && document.body.classList.contains('is-closeup')) });
          }, 180);
        });
      }
    }
    /* the stage's width, read once and kept until the window is resized (reading it while the page has changed makes the
       browser lay everything out again: this ran on every press) */
    var stageWv = 0;
    function stageW() { if (!stageWv && stage) stageWv = stage.clientWidth || 0; return stageWv; }
    function sizeUnit() { if (stage && stage.style && stage.style.setProperty) stage.style.setProperty('--u', ((stageW() || W) / W) + 'px'); }

    /* draw svg onto canvas cv at the stage's scale, run the copier and the lamp; vb is the drawing's place on the desk */
    function raster(key, cv, svg, vb, seed, done, disp, grey) {
      var gen, url, im, cw, ch, scale, wd, pxu;
      if (!cv || !stage || typeof Image === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return;
      wd = stageW() || 0;
      if (wd < 10) return;
      disp = disp || { x0: vb[0], y0: vb[1], scale: 1 };
      pxu = wd / W * Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);   // canvas px per desk unit
      scale = pxu * disp.scale;                                                                     // canvas px per drawing unit
      cw = Math.max(2, Math.round(vb[2] * scale)); ch = Math.max(2, Math.round(vb[3] * scale));
      gen = gens[key] = (gens[key] || 0) + 1;
      try { url = URL.createObjectURL(new Blob([SB.Finish && SB.Finish.withFonts ? SB.Finish.withFonts(svg) : svg], { type: 'image/svg+xml' })); } catch (e) { return; }
      im = new Image();
      im.onload = function () {
        var off = null;
        /* copied on a canvas of its own, a slice at a time (SB.DeskKit.photocopyAsync), and put on the desk when done */
        function show() {
          var ctx, g, lx, ly;
          try {
            if (gen !== gens[key]) return;
            if (cv.width !== cw) cv.width = cw;
            if (cv.height !== ch) cv.height = ch;
            ctx = cv.getContext('2d');
            ctx.clearRect(0, 0, cw, ch);
            ctx.drawImage(off.cv, 0, 0);
            lx = (LIGHT.x - disp.x0) * pxu; ly = (LIGHT.y - disp.y0) * pxu;
            g = ctx.createRadialGradient(lx, ly, H * 0.3 * pxu, lx, ly, H * 1.02 * pxu);
            g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
            /* a locked thing is washed out: a pale grey over its toner, lower contrast, nothing hot */
            if (grey) { ctx.fillStyle = 'rgba(150,148,142,0.5)'; ctx.fillRect(0, 0, cw, ch); }
            ctx.globalCompositeOperation = 'source-over';
            if (done) done();
          } catch (e) { SB.log('warn', 'SB.Desk', 'copier: ' + (e && e.message)); }
        }
        try {
          if (gen !== gens[key]) return;
          off = K().copyCanvas(cw, ch);
          off.ctx.drawImage(im, 0, 0, cw, ch);
        } catch (e) { off = null; SB.log('warn', 'SB.Desk', 'copier: ' + (e && e.message)); }
        finally { URL.revokeObjectURL(url); }
        if (!off) return;
        /* the table is not put through the copier (it would crush its lit wood to toner black): it carries its own speckle */
        if (key === 'table') show(); else K().photocopyAsync(off.ctx, cw, ch, seed, { px: pxu, floor: 0 }, show);
      };
      im.onerror = function () { URL.revokeObjectURL(url); };
      im.src = url;
    }

    function hexA(hex, a) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')' : 'rgba(255,232,0,' + a + ')'; }
    function pct(n, of) { return (n / of * 100) + '%'; }
    function makeButton(o) {
      var vb = vbOf(o.box), art = h('div', { class: 'dk-ink', aria: { hidden: 'true' } }), cv = canvasEl('dk-cut'), live = h('div', { class: 'dk-live', aria: { hidden: 'true' } }),
          name = h('span', { class: 'dk-strip', text: o.strip }), state = h('span', { class: 'dk-state' }),
          strips = h('span', { class: 'dk-strips', aria: { hidden: 'true' } }, [name, state]),
          why = h('span', { class: 'dk-why', role: 'status' }),
          obj = h('span', { class: 'dk-obj' }, cv ? [art, cv, live, strips, why] : [art, live, strips, why]),
          pad = h('span', { class: 'dk-pad', aria: { hidden: 'true' } }),
          b = h('button', { type: 'button', class: 'dk-hit ' + (o.cls || ''), data: { obj: o.id }, on: { click: function () { open(o.id); } } }, [pad, obj]);
      pad.style.left = pct(M, vb[2]); pad.style.top = pct(M, vb[3]); pad.style.width = pct(o.box[2], vb[2]); pad.style.height = pct(o.box[3], vb[3]);
      built[o.id] = { b: b, art: art, cv: cv, live: live, state: state, obj: obj, why: why, strips: strips };
      put(b, o);
      return b;
    }
    /* where a thing sits and how big it is shown (fit): its button covers its drawing box, scaled */
    function put(b, o) {
      var vb = vbOf(o.box), d = o.disp || { x0: vb[0], y0: vb[1], scale: 1, rot: o.box[4] || 0 }, obj = b.querySelector ? b.querySelector('.dk-obj') : null;
      b.style.left = pct(d.x0, W); b.style.top = pct(d.y0, H); b.style.width = pct(vb[2] * d.scale, W); b.style.height = pct(vb[3] * d.scale, H);
      /* the label strips sit the same distance off every thing's corner on the stage, whatever its zoom */
      var p = built[o.id], z = d.scale || 1;
      if (p && p.strips) { p.strips.style.left = pct(M - 12 / z, vb[2]); p.strips.style.top = pct(M - 27 / z, vb[3]); }
      if (p && p.why) { p.why.style.left = pct(M - 12 / z, vb[2]); p.why.style.top = pct(M + 6 / z, vb[3]); }
      if (obj && obj.style && obj.style.setProperty) obj.style.setProperty('--r', (d.rot || 0) + 'deg');
    }

    var current = [];
    function placeHits(list, v, s) {
      var key = list.map(function (o) { return o.id; }).join(','), focusId = null, act;
      if (key !== hitKey) {
        act = typeof document !== 'undefined' ? document.activeElement : null;
        if (act && act.getAttribute && hits.contains && hits.contains(act)) focusId = act.getAttribute('data-obj');
        SB.UI.clear(hits); built = {}; memo = {};
        list.forEach(function (o) { hits.appendChild(makeButton(o)); });
        hitKey = key;
        if (focusId) { var again = hits.querySelector('[data-obj="' + focusId + '"]'); if (again && again.focus) { try { again.focus(); } catch (e) { /* fine */ } } }
      }
      current = list;
      list.forEach(function (o) {
        var p = built[o.id], k2, svg, vb;
        if (!p) return;
        p.b.setAttribute('aria-label', o.name + (o.locked ? ': ' + o.why : o.tag ? ': ' + o.tag : ''));
        if (o.locked) p.b.setAttribute('aria-disabled', 'true'); else p.b.removeAttribute('aria-disabled');
        p.b.classList.toggle('is-locked', !!o.locked);
        if (!o.locked && p.b.classList.contains('is-asking')) p.b.classList.remove('is-asking');
        k2 = SB.Content.ui.desk && SB.Content.ui.desk.tip ? SB.Content.ui.desk.tip[o.id] : '';
        p.b.setAttribute('data-tip-head', o.name);
        p.b.setAttribute('data-tip', o.locked ? o.why : (o.tag ? o.tag.charAt(0).toUpperCase() + o.tag.slice(1) + '.' : '') + (k2 ? '\n' + k2 : ''));
        k2 = undefined;
        if (p.state.textContent !== o.state) p.state.textContent = o.state;
        p.state.hidden = !o.state;
        p.b.classList.toggle('is-hot', o.hot);
        p.b.hidden = !!o.hidden;
        if (p.b.style && p.b.style.setProperty) p.b.style.setProperty('--hl', hexA(v.hot, 0.72));
        put(p.b, o);
        k2 = layerKey(o.id, v) + '|' + o.box.join(',') + '|' + (o.disp ? o.disp.scale.toFixed(3) + ',' + Math.round(o.disp.x0) + ',' + Math.round(o.disp.y0) : '') + (o.locked ? '|grey' : '');
        if (memo[o.id] !== k2) {
          memo[o.id] = k2;
          vb = vbOf(o.box);
          svg = svgDoc(vb, layerHtml(o.id, v, s, o.box));
          p.art.innerHTML = svg;
          p.obj.classList.remove('is-copied');
          /* once the copy is on its canvas the drawing it was made from leaves the page: hundreds of svg parts per thing
             that the browser would otherwise keep in its page and look over on every change (slow on a phone) */
          raster(o.id, p.cv, svg, vb, v.seed + o.id, (function (obj, art) { return function () { obj.classList.add('is-copied'); art.innerHTML = ''; }; })(p.obj, p.art), o.disp, !!o.locked);
        }
        if (o.id === 'phone') {
          vb = phoneScreen(o.box);
          p.live.innerHTML = v.needs > 0 && !o.locked ? '<svg viewBox="' + vbOf(o.box).join(' ') + '"><rect class="dk-glow" x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="#fffbe0" fill-opacity=".16"/></svg>' : '';
        }
      });
    }

    /* ---------------------------------------------------------------- */
    /* render                                                           */
    /* ---------------------------------------------------------------- */

    /** render(state, info): draw the desk for this state into #desk (info: { closeup: bool, full: bool }). */
    function render(s, info) {
      var el = typeof document !== 'undefined' && document.getElementById ? document.getElementById('desk') : null, v, k2, svg, tb;
      if (!el) return;
      if (!s || (info && info.full)) { el.hidden = true; topBar(false, false); return; }
      el.hidden = false;
      if (host !== el || !stage) build(el);
      sizeUnit();
      v = gather(s);
      tb = bleed();
      k2 = layerKey('table', v) + '|' + (stageW() || 0) + '|' + tb.join(',');
      if (memo.table !== k2) {
        memo.table = k2;
        svg = svgDoc(tb, drawTable(v, tb));
        bgArt.innerHTML = svg;
        [bgArt, bgCv].forEach(function (e) {
          if (!e || !e.style) return;
          e.style.left = pct(tb[0], W); e.style.top = pct(tb[1], H); e.style.width = pct(tb[2], W); e.style.height = pct(tb[3], H);
        });
        raster('table', bgCv, svg, tb, v.seed + 'table', function () { stage.classList.add('is-copied'); bgArt.innerHTML = ''; });
      }
      lastV = v;
      placeHits(objects(v), v, s);
      el.classList.toggle('is-playing', !!v.playing);
      el.classList.toggle('is-under', !!(info && info.closeup));
      if (hits) { if (info && info.closeup) hits.setAttribute('inert', ''); else hits.removeAttribute('inert'); }
      topBar(!!(info && info.closeup), true);
    }

    /* The top bar: PAUSE (sound, saves and the settings) sits in the middle of the frame's top band on the desk and on
     * every close-up (user 2026-11-28). While a close-up covers the desk, the six things stay one press away beside it,
     * so nobody goes back to the desk to find the phone. The one on screen now and the greyed ones are left off; the
     * flyer board is left off too (its list of shows is the notebook's). */
    var SIX = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];
    var barEl = null, barKey = '';
    function topBar(on, shown) {
      var d = typeof document !== 'undefined' ? document : null, list = [], here, k, kids;
      if (!d || !d.body) return;
      if (!shown) { if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl); barEl = null; barKey = ''; return; }
      here = SB.UI.route ? SB.UI.route() : null;
      if (on) SIX.forEach(function (id) {
        var o = null, i;
        if (id === 'wall') return;
        for (i = 0; i < current.length; i++) if (current[i].id === id) o = current[i];
        if (!o || o.hidden || o.locked || (o.route && o.route === here)) return;
        if (!o.route && id !== 'tonight') return;
        list.push(o);
      });
      k = here + '|' + list.map(function (o) { return o.id + ':' + (o.tag || '') + ':' + (o.state || ''); }).join(',');
      if (barEl && barKey === k && barEl.isConnected !== false) return;
      barKey = k;
      if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl);
      kids = list.map(function (o) {
          return h('button', { type: 'button', class: 'dk-bar-b pz-hl' + (o.hot ? ' is-hot' : ''), data: { fk: 'bar-' + o.id },
                               aria: { label: o.name + (o.tag ? ': ' + o.tag : ''), keyshortcuts: String(SIX.indexOf(o.id) + 1) },
                               text: o.strip + (o.id === 'phone' && o.state ? ' · ' + o.state : ''),
                               on: { click: function () { open(o.id); } } });
        });
      kids.push(h('button', { type: 'button', class: 'dk-bar-b dk-pause pz-hl', data: { fk: 'pause' }, aria: { label: L('pauseSay') }, text: L('pause'),
                              on: { click: function () { if (SB.Pause && SB.Pause.open) SB.Pause.open(); } } }));
      barEl = h('nav', { class: 'dk-bar' + (list.length ? '' : ' is-alone'), aria: { label: 'Desk shortcuts' } }, kids);   // top centre of the frame (css/desk-scene.css)
      /* first in the document, so it is the first Tab stop on every page (keyboard play, 0.9), not the last after the whole page */
      if (d.body.firstChild) d.body.insertBefore(barEl, d.body.firstChild); else d.body.appendChild(barEl);
    }


    /* a locked thing says in one line when it opens, near the thing, for a couple of seconds */
    function whyNow(o) {
      var p = built[o.id];
      if (!p || !p.why) return;
      p.why.textContent = o.why || '';
      p.b.classList.add('is-asking');
      if (whyTimers[o.id]) clearTimeout(whyTimers[o.id]);
      whyTimers[o.id] = setTimeout(function () { whyTimers[o.id] = null; p.b.classList.remove('is-asking'); }, 2600);
    }
    /** locked(id): does the desk have this object greyed right now (for the shortcuts), { locked, why } */
    function lockOf(id) {
      var o = null, i;
      for (i = 0; i < current.length; i++) if (current[i].id === id) o = current[i];
      return o && o.locked ? { locked: true, why: o.why } : { locked: false, why: '' };
    }

    /** open(id): pick up a thing on the desk: its route opens as a close-up; the to-do list opens the to-do sheet. */
    function open(id) {
      var o = null, i;
      for (i = 0; i < current.length; i++) if (current[i].id === id) o = current[i];
      if (!o) return;
      if (o.locked) { whyNow(o); return; }
      delete fresh[id];
      if (SB.Rungs && SB.UI.game && SB.UI.game() && SB.Rungs.isNew(SB.UI.game(), id)) SB.UI.act(function (st) { SB.Rungs.opened(st, id); });
      /* picking up the thing the walkthrough just brought out reads its "new on your desk" note (js/ui/story.js) */
      safe(function () {
        var g = SB.UI.game ? SB.UI.game() : null, c = g && SB.Tutorial && SB.Tutorial.current ? SB.Tutorial.current(g) : null;
        if (c && c.opens === id && SB.Chapters && SB.Chapters.markSeen && !(g.story && g.story.seen && g.story.seen.indexOf('DESKNEW_' + id) >= 0))
          SB.UI.act(function (st) { SB.Chapters.markSeen(st, 'DESKNEW_' + id); return { ok: true }; });
      }, null);
      if (id === 'tonight') { if (SB.UI.evening) SB.UI.evening.open(); return; }
      if (o.route) SB.UI.go(o.route, o.params);
    }


    /* The 'desk' route: nothing in #main but a hidden week screen, so the play loop runs while you sit here. */
    SB.UI.screen('desk', { rail: null, title: 'ui.desk.title', full: false, desk: true, mount: function (root) {
      var box = h('div', { class: 'dk-loop', hidden: true, aria: { hidden: 'true' } }), hooks = null;
      root.appendChild(box);
      if (SB.UI.screens.week) {
        try { hooks = SB.UI.screens.week.mount(box, {}) || null; } catch (e) { SB.log('warn', 'SB.Desk', 'loop host: ' + (e && e.message)); hooks = null; }
      }
      return {
        update: function () { if (hooks && hooks.update) hooks.update(); },
        unmount: function () { if (hooks && hooks.unmount) hooks.unmount(); hooks = null; }
      };
    } });

    /** art(id): a thing's drawing as the desk draws it, for the frame (js/ui/frame.js): { svg, key, name, tag, state,
     *  hot, route, params } or null before the desk has drawn */
    function art(id, stack) {
      var o = null, i, vb, g = SB.UI.game();
      if (!lastV || !g) return null;
      for (i = 0; i < current.length; i++) if (current[i].id === id) o = current[i];
      if (!o) return null;
      vb = [o.box[0] - 10, o.box[1] - 10, o.box[2] + 20, o.box[3] + 20];   // a thin margin: the frame shows the thing, not the table round it
      if (stack && id === 'tin') vb = [o.box[0] - 252, o.box[1] - 10, o.box[2] + 262, o.box[3] + 30];
      return { svg: svgDoc(vb, (stack && id === 'tin' ? drawTinStack(o.box) : '') + layerHtml(id, lastV, g, o.box)), key: layerKey(id, lastV) + '|' + o.box.join(',') + (stack ? '|stack' : '') + (o.locked ? '|grey' : ''), w: vb[2], h: vb[3],
               name: o.name, tag: o.tag, state: o.state, hot: o.hot, route: o.route, params: o.params };
    }
    return { render: render, open: open, art: art, locked: lockOf, objects: function () { return current.slice(); },
             /* the six and where they lie, for tests */
             SIX: SIX.slice(), AREA: AREA, LAYOUT: LAYOUT, BOX: BOX, M: M };
  });
})(SB);
