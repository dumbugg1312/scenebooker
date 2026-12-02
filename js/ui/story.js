/* Scene Booker — ui/story.js (WIRING, 09-tutorial-story-patches 1, 3, 4)
 * Act I on the desk. Holds no game rule: it plays what the engine queued and shows what the engine says.
 *   pump()            called by js/ui/app.js after every act() and every mount(), and again whenever something laid over
 *                     the whole page goes (a cutscene such as the lights-out, the overnight slip, a card): plays the next
 *                     queued cutscene (SB.Chapters.nextCutscene -> SB.Cutscene.play -> markSeen, save), one at a time and
 *                     never on the night screen; then lands the next earned patch's card (at the desk only); then redraws
 *                     the guidance.
 *   opening(st, cb)   GOING_AWAY_open played on a made game (no questions), before the desk appears.
 *   openingAsk(...)   the way in: GOING_AWAY_open on a draft game, asking the booking name (and, for somebody who has
 *                     booked before, the setup); then the real game. A first-timer's setup (GOING_AWAY_setup) plays from
 *                     pump at the desk after the first show, and its replies change the game (setupScene, applySetup).
 *   phone(state)      the outgoing booker's texts for the inbox's list (the walkthrough's current step).
 *   chapters(state)   the box, as a notebook page: every opened chapter; a seen cutscene can be watched again.
 *   rewatch(key)      play one again (nothing is marked).
 * The guidance: the step's text is a text on the phone, and a small strip on the desk while the phone is down; one
 * strip of masking tape with a sharpie arrow points at the thing to press next, wherever the player is: on the desk
 * one of the six things SB.Tutorial.current(state).target names (spec 15 section 14.1), or a button on the night clock;
 * inside a close-up the row, button, sticker, slot, job or tab the step's stage needs (spot()), or "put it down" when
 * the close-up is the wrong one. The tape is one element on <body>, kept inside the window, moved after every act,
 * click, scroll and redraw; the element it points at carries data-taped. While a screen's tour plays (SB.UI.tour) the
 * strip and the tape wait, and come back by themselves when it ends.
 * The patches themselves are in the folder's PATCHES tab (js/ui/screens/files.js); the jacket route is retired.
 * UI memory only (never saved): which strip was put away, which step has been nudged.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.story = {
    texts: 'Texts from {outgoing}',
    stripOpen: 'Text from {outgoing}: {text} Open the phone.',
    stripSay: 'Text from {outgoing}: {text}',
    /* the standing reminder is not a text from anybody: its label is "Next:" (round 3, F24) */
    stripNextOpen: 'Next: {text} Open the phone.',
    stripNextGo: 'Next: {text}',
    downFirst: 'First close this, top right.',
    closeCard: 'Close the show page for {room} first, top right.',
    closeThing: 'Close {thing} first, top right.',
    closeWeek: 'Finish the week page first: START NEXT WEEK is at the top.',
    thing: { show: 'the show page', shows: 'your notebook', notebook: 'your notebook', inbox: 'the phone', feed: 'the phone',
             flyerdesk: 'the craft mat', files: 'the folder', settings: 'the settings', close: 'the close-out' },
    leaveFirst: 'First go back to the desk.',
    dismiss: 'Put this away', clockOk: 'got it', gotIt: 'got it',
    why: 'why?', whyL: 'Why, from {outgoing}', whyHide: 'Hide why',
    stripPhoneTip: 'Opens your phone.', stripGoTip: 'Takes you there.',
    skipLink: 'skip the walkthrough', skipAsk: 'Skip the walkthrough? {outgoing} stops texting steps.',
    skipYes: 'skip it', skipNo: 'keep going',
    tape: 'next',
    cardLabel: 'New for the jacket: {name}',
    sew: 'sew it on',
    almost: 'ALMOST SEWN ON',
    pin: 'pin it',
    chaptersNone: 'nothing in the box yet.',
    chapterN: '{n}. {title}',
    watchOpen: 'how it started',
    watchClose: 'how it ended',
    kept: 'kept in the box',
    week: 'week {n}',
    /* the standing reminder: what to do next once the guide has nothing to say (or its strip was put away) */
    nextFrom: 'next',
    nxPhone: '{n} {things} on the phone {need} an answer{by}. Pick up the phone.',
    nxBy: ', the soonest by {day}',
    nxThing: 'thing', nxThings: 'things',
    nxRoom: 'Your {date} show needs a room. Press FIND A ROOM on its page and text one.',
    nxBill: 'Your {date} show needs a bill. Build it on the show page in the notebook, then ask the bands.',
    nxConfirm: 'Your {date} show at {room} isn\'t booked yet. The room is waiting on something from you, so open its page.',
    nxFlyer: 'Everybody said yes for your {date} show at {room}. Make the flyer on the craft mat.',
    /* round 4 (G9): some of the bands you drafted are not on the bill: say how many are, and the no when there was one */
    nxFlyerSome: '{n} bands said yes for your {date} show at {room}. Make the flyer on the craft mat, or ask one more band first.',
    nxFlyerNo: '{n} bands said yes for your {date} show at {room}, and {band} said no. Make the flyer on the craft mat, or ask another band first.',
    nxSaidNo: 'Your {date} show: {band} said no. Ask another band on the show page.',
    nxJob: 'Your {date} show: {job}, {hours}, due {due}. It\'s on the to-do list.',
    nxJobAny: 'Your {date} show: {job}, {hours}. It\'s on the to-do list.',
    nxVet: '{band} wrote you about a show. Look into them before you answer: listen, check their page, and ask around.',
    nxAround: 'You asked around about {band}. The answer comes in the morning. Use the hours on the to-do list, or call it a night.',
    nxOffer: '{room} said yes to {night}. Take it on the phone before the offer runs out.',
    nxTell: 'Your {date} show is booked. Tell {band} it\'s on, it\'s one text on the phone.',
    nxAsk: 'Your {date} show: ask {band} on the show page. Check their schedule first if you\'re not sure.',
    nxTrouble: 'Something came up with a band on your {date} show. Answer it on the phone, then fill the hole on the show page.',
    nxFeed: 'People posted about your last show. Read them on the phone, and tap the useful ones to keep the lesson.',
    /* round 4 (Q8, G2): a night with nothing due says so, names the show and the two real choices on the clock. {show} is a
       sentence or nothing; {tail} is what the clock offers (nxTailSkip when a skip is on it, nxTailCall when only the call is) */
    nxNoFit: 'Nothing else tonight. {show} {tail}',
    nxWaitRoom: 'Waiting on {room} to answer. {show} {tail}',
    nxWaitBands: 'Waiting on {names}. {show} You can call a band from its row in the notebook, or call it a night.',
    nxWaitBandsNoCall: 'Waiting on {names}. {show} {tail}',
    nxTailSkip: 'Call it a night, or skip ahead: both are on the clock.',
    nxTailCall: 'Call it a night on the clock.',
    /* round 4 recheck (R5): a line that only names the call, said on a night when the clock also has a skip, gets this after it */
    nxAlsoSkip: 'You can also skip ahead on the clock.',
    nxShowIn: 'Your show is {showDow}, in {n} nights.', nxShowTonight: 'Your show is tonight.', nxShowTomorrow: 'Your show is tomorrow, {showDow}.',
    nxNoShowYet: 'Nothing is booked yet.',
    nxTheBands: 'the bands',
    nxNames2: '{a} and {b}', nxNames3: '{a}, {b} and {c}', nxNamesMore: '{a}, {b} and {n} more',
    nxTonight: 'Your show is tonight at {room}. Press GO TO THE SHOW on the clock, then open the doors.',
    nxReady: 'Your {date} show at {room} is set. Get the word out, or call it a night.',
    nxCloseWeek: 'close the week on the clock',
    nxBook: 'Nothing on the books. Open the shows page and press START A SHOW for a date you pick, or say yes to a band that has written you.',
    nxNight: 'Nothing else tonight. {show} {tail}',
    nxWeekDone: 'The week\'s done. Close the week on the clock.',
    nxAnswer: 'Answer the message on the phone.',
    coachFlyerDesk: 'Drag each piece from the tray onto the sheet until the list beside it is ticked off, then print it.',
    coachNameSheet: 'Type a name, or take one of the ideas. Pick the lettering you like, then press the button under it.',
    coachInbox: 'Open their message and read what they want. Everything about this band happens in that thread.',
    wbHead: 'Welcome back', wbNight: 'It is {dow} night, week {n}.', wbSaved: 'Saved {ago}.', wbNoShows: 'No show is booked yet.', wbNoRoom: 'no room yet',
    wbTonight: 'tonight', wbTomorrow: 'tomorrow', wbDays: '{n} days out', wbDone: 'Done: {list}.', wbTodo: 'Still to do: {list}.', wbNext: 'Next:', wbGo: 'back to it',
    wbRoom: 'room', wbBands: 'bands ({yes} of {n} yes)', wbBandsNone: 'bands', wbSound: 'sound', wbFlyer: 'flyer', wbPromo: 'word out ({done} of {n})',
    wbJustNow: 'just now', wbMin1: '1 minute ago', wbMin: '{n} minutes ago', wbHour1: '1 hour ago', wbHour: '{n} hours ago', wbDay1: 'yesterday', wbDay: '{n} days ago',
    nxWeekAsks:'Waiting on you: {n} to answer, the soonest by {day}.',
    nxWeekAsksNoDay: 'Waiting on you: {n} to answer.',
    nxWeekLate: 'Running late: {jobs}. A late job still counts, but it reaches fewer people the longer it waits.',
    nxAnswerHere:'Open the message at the top of the list and answer it.',
    nxShowOn: 'Your show is on tonight. Go to the night screen.',
    nxSettle: 'The show\'s over. Pay everybody, then see how it went.',
    nxAfter: 'The show\'s done and paid. Press PLAY ON on the clock to get to tomorrow.',
    nxCalled: 'Night\'s called. Tomorrow opens soon.',
    /* round 4 (G15): the clock is not on an open evening: the day, the way to your show and what to press */
    nxCalledPlay: 'It\'s {dow} night and the night is playing out. {show}',
    nxDayPlay: 'It\'s {dow} and the days are playing on to your next evening. {show}',
    nxCalledStop: 'It\'s {dow}. Press PLAY ON on the clock to get to the evening. {show}',
    nxWeekShut: 'The week is closed. Press THE WEEK IS DONE on the clock to go back to its page, where the next week starts. {show}',
    hrsHalf: 'half an hour', hrsOne: 'an hour', hrsMany: '{n} hours'
  };

  var NUDGE_MS = 75000;
  var busy = false, pumping = false;
  var mem = { step: null, key: null, dismissed: null, nudged: null, timer: null, onPhone: null, why: null, visited: {} };
  /* the route each desk thing opens on: "That's the craft mat" is for the first look, so it is not said once the thing was already opened */
  var OBJ_ROUTE = { phone: ['inbox', 'feed'], notebook: ['shows', 'show', 'bill'], paper: ['flyerdesk'], drawer: ['files'] };
  var stripEl = null, cardEl = null, cardId = null;

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function L(key, ctx) { return SB.text.label('ui.story.' + key, ctx); }
  function K() { return SB.DeskKit; }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'SB.UI.story', String(e && e.message)); return fb; } }
  function story() { return SB.Content.story || {}; }
  function doc() { return typeof document !== 'undefined' ? document : null; }
  function route() { return SB.UI.route ? SB.UI.route() : null; }
  function seen(s, key) { return !!(s && s.story && s.story.seen && s.story.seen.indexOf(key) >= 0); }
  function say(path, ctx) { return safe(function () { return !SB.text.off && SB.text.has(path) ? SB.text.line(path, ctx, null) : ''; }, ''); }
  function playingCut() { return !!(SB.Cutscene && SB.Cutscene.playing && SB.Cutscene.playing()); }
  /* a screen's tour is playing (js/ui/tour.js, another file: it may not be there) */
  function touring() { return !!(SB.UI.tour && typeof SB.UI.tour.active === 'function' && safe(function () { return SB.UI.tour.active(); }, false)); }

  /* ---------------------------------------------------------------- */
  /* cutscenes                                                        */
  /* ---------------------------------------------------------------- */

  /* cutscene(key, st): the scene to play. GOING_AWAY_open is the game's own way in: the opening it was started with
     (st.story.chapters.GOING_AWAY.refs.opening, an id in story.openings), or the carport one (CARPORT) for an older
     save. `opening` names one outright (a draft game, before it has refs). */
  var OPENING_KEY = 'GOING_AWAY_open', OPENING_BASE = 'CARPORT', OPENINGS_SEEN = 'openingsSeen';
  function openingOf(st) {
    var e = st && st.story && st.story.chapters && st.story.chapters.GOING_AWAY, id = e && e.refs && e.refs.opening;
    return typeof id === 'string' && id ? id : OPENING_BASE;
  }
  function cutscene(key, st, opening) {
    var c = (story().cutscenes && story().cutscenes[key]) || (story().coach && story().coach[key]), out, k, alt, id;
    if (key === OPENING_KEY) {
      id = opening || openingOf(st);
      alt = id !== OPENING_BASE && story().openings ? story().openings[id] : null;
      if (alt && alt.frames && alt.frames.length) c = alt;
    }
    if (!c || !c.frames || !c.frames.length || !SB.Cutscene) return null;
    out = {}; for (k in c) out[k] = c[k];
    out.key = key;
    return out;
  }
  /* pickOpening() -> { id, keep() }: a new career's way in, one this player hasn't seen lately (SB.UI.prefs keeps the ids
     played, newest last; keep() writes it down once it has played). Every one is played before any comes back, and the
     last one played never comes right back. */
  function pickOpening() {
    var all = [OPENING_BASE].concat(Object.keys(story().openings || {})), seen = [], left, id;
    safe(function () { var v = SB.UI.prefs.get(OPENINGS_SEEN); if (Array.isArray(v)) seen = v.filter(function (x) { return all.indexOf(x) >= 0; }); });
    left = all.filter(function (x) { return seen.indexOf(x) < 0; });
    if (!left.length) { left = all.filter(function (x) { return x !== seen[seen.length - 1]; }); seen = seen.slice(-1); }
    if (!left.length) left = all;
    id = left[Math.floor(Math.random() * left.length)];
    seen.push(id);
    return { id: id, keep: function () { safe(function () { SB.UI.prefs.set(OPENINGS_SEEN, seen); }); } };
  }

  /* play one over whatever is on screen (the player loads the first picture's cut-outs before it shows, the rest behind it) */
  /* the replies the player gave to the questions asked on the way in, as the game has them now (a scene watched again
     shows the one picked as a plain line) */
  function picked(s) {
    var set = (s && s.settings) || {}, t = (s && s.story && s.story.tutorial) || {};
    var how = set.fog === 'OPEN' ? 'EASY' : (set.fog === 'HARD' ? 'DIFFICULT' : 'REALISTIC');
    return { how: how, bills: !!set.bills, fog: set.fog, windows: set.windows, walk: !t.skipped, name: (s && s.player && s.player.bookingName) || '', band: (s && s.player && s.player.band) ? true : null };
  }
  /* What the played show really was, as flags a recap line can ask about (fix-list 2.4): short (somebody was not paid in
   * full), none (nobody came), flyered, floor (the band was put up), bills (the money is real). Reads only. */
  function afterFlags(s) {
    var best = null, k, x, st, night, out = { short: false, none: false, flyered: false, floor: false, bills: !!(s && s.settings && s.settings.bills) };
    for (k in ((s && s.shows) || {})) {
      x = s.shows[k];
      if (x && x.status === 'PLAYED' && (!x.by || x.by === 'player') && (!best || x.day > best.day)) best = x;
    }
    if (!best) return out;
    night = best.night || {}; st = night.settled || {};
    /* a played show keeps its night in show.result; a night still running keeps it in show.night */
    out.short = !!(st.short || (best.result && best.result.short));
    out.none = !!((night.outcome && night.outcome.heads === 0) || (best.result && best.result.heads === 0));
    out.flyered = !!(best.promo && best.promo.flyer);
    out.floor = !!((best.crew && best.crew.lodging) || (best.deal && best.deal.lodging));
    return out;
  }
  function withFlags(s, slots) { var f = afterFlags(s), k; for (k in f) if (slots[k] === undefined) slots[k] = f[k]; return slots; }

  function run(s, key, done) {
    var cs = cutscene(key, s), slots;
    if (!cs) { done({ key: key, skipped: true }); return false; }
    slots = withFlags(s, safe(function () { return /^TUT_/.test(key) && SB.Tutorial && SB.Tutorial.slots ? SB.Tutorial.slots(s) : SB.Chapters.slots(s, /^TUT_/.test(key) ? 'tutorial' : key); }, {}) || {});
    try { SB.Cutscene.play(cs, slots, done, { answers: picked(s), seen: seen(s, key) }); }
    catch (e) { SB.log('warn', 'SB.UI.story', 'cutscene ' + key + ': ' + (e && e.message)); done({ key: key, skipped: true }); return false; }
    return true;
  }

  function afterSeen(s, key) {
    SB.Chapters.markSeen(s, key);
    SB.Chapters.check(s);          // one chapter's cutscene being seen can close it and open the next
    SB.Patches.check(s);
    return { ok: true };
  }

  /* the guided first show: the outgoing booker's call for what the guide asks right now (content story.coach,
   * 'TUT_' + step + '_' + stage, else 'TUT_' + step), once each. -> { key } or null */
  /* Only the first step's call and the door's play as cutscenes with a DONE (fix list 1.19: about 35 taps and 7
   * cutscenes passed before the first yes); every other step is its one stage line on the strip (spec 14). */
  var COACH_SCENES = { TUT_REQUEST_READ: 1, TUT_DOOR: 1 };
  function coachKey(cur) {
    var key;
    if (!cur || !cur.step) return null;
    key = 'TUT_' + cur.step + (cur.stage ? '_' + cur.stage : '');
    if (!(story().coach && story().coach[key])) key = 'TUT_' + cur.step;
    return story().coach && story().coach[key] ? key : null;
  }
  function coachNext(s) {
    var cur = safe(function () { return SB.Tutorial.current(s); }, null), key = coachKey(cur);
    return key && COACH_SCENES[key] && !seen(s, key) ? { key: key } : null;
  }
  /* the show's own night, before the doors open: the one call that belongs there (the show day goes straight to the
   * night screen, where nothing else plays) */
  function doorCall(s) {
    var n = coachNext(s), cur = safe(function () { return SB.Tutorial.current(s); }, null);
    return n && n.key === 'TUT_DOOR' && cur && cur.stage !== 'DOOR' ? n : null;
  }

  /* -> true when a cutscene is now on screen. nightOnly: on the night screen, only the call before the doors open */
  function playNext(s, nightOnly) {
    var n, guard = 0;
    while (guard++ < 40) {
      n = nightOnly ? doorCall(s) : (SB.Chapters.nextCutscene(s) || coachNext(s));
      if (!n) return false;
      if (cutscene(n.key)) break;
      SB.Chapters.markSeen(s, n.key);                      // no words for it: off the queue, nothing to show
    }
    if (!n || guard >= 40) return false;
    /* the setup is asked back at the desk, never over the week's close-out (or in the moment before it comes up);
       what is queued behind it waits with it */
    if (n.key === SETUP_KEY && (route() === 'close' || (s.clock && s.clock.phase === 'CLOSE'))) return false;
    /* spec 15: the walkthrough goes on past the settle (the ratings, the feed, the folder); the setup waits for it to
       end, and is asked at the desk */
    if (n.key === SETUP_KEY && (safe(function () { return SB.Tutorial.current(s); }, null) || route() !== 'desk')) return false;
    busy = true;
    if (SB.UI.playing && SB.UI.playing()) SB.UI.fire('sb-play', { cmd: 'pause' });
    hideStrip();
    /* The setup asked after the first show (spec 14) is at the front of the queue once the walkthrough is over. The
       recap card that went in front of it is retired (spec 15 section 14): the rating screens tell the night. */
    if (n.key === SETUP_KEY) {
      setupScene(s, function (r) {
        busy = false;
        function seenIt(st) { applySetup(st, (r && r.answers) || {}, !!(r && r.skipped)); return afterSeen(st, n.key); }
        if (SB.UI.game() === s) SB.UI.act(seenIt); else seenIt(s);
      });
      return true;
    }
    run(s, n.key, function () {
      busy = false;
      if (SB.UI.game() === s) SB.UI.act(function (st) { return afterSeen(st, n.key); });
      else afterSeen(s, n.key);
    });
    return true;
  }

  /* ---------------------------------------------------------------- */
  /* the setup, asked after the first show (spec 14)                   */
  /* ---------------------------------------------------------------- */

  /* GOING_AWAY_setup at the desk: how to keep going, the day job, your band. It plays in ask mode on the game being
   * played, and the replies go in through the engine (applySetup). The same frames are asked inside the opening of
   * somebody who has booked before (openingAsk, o.setup). */
  var SETUP_KEY = 'GOING_AWAY_setup';
  /* the one "how" question -> the two settings it stands for (js/ui/screens/start.js keeps the same table for a new game) */
  function howTable() { return SB.UI.setupHow || {}; }
  function setupScene(s, done) {
    var cs = cutscene(SETUP_KEY), slots, bills = !!(s && s.settings && s.settings.bills), W, nm, ask, nameDraft, lettering = null;
    if (!cs) { done({ key: SETUP_KEY, skipped: true, answers: {} }); return false; }
    slots = withFlags(s, safe(function () { return SB.Chapters.slots(s, SETUP_KEY); }, {}) || {});
    /* `after` (a show was played) or `cold` (none was: skipped before it, or it fell through) come queued with the
       scene (SB.Chapters setupCheck); an older save's entry has neither and plays as after the show, as it always did */
    if (typeof slots.after !== 'boolean' && typeof slots.cold !== 'boolean') slots.after = true;
    if (slots.after) slots.cold = false;
    /* the tick box starts where the game is: the first show was played with the day job on */
    cs.frames = cs.frames.map(function (f) {
      var g, k;
      if (!f.ask || !f.ask.toggle) return f;
      g = {}; for (k in f) g[k] = f[k];
      g.ask = {}; for (k in f.ask) g.ask[k] = f.ask[k];
      g.ask.toggle = {}; for (k in f.ask.toggle) g.ask.toggle[k] = f.ask.toggle[k];
      g.ask.toggle.def = bills;
      return g;
    });
    /* no name on the flyers yet (a helper made the flyer, or the flyer desk was never opened): the name is asked
       here, in front of how to keep going (GOING_AWAY_name), so no later line reads with a hole where it goes */
    W = SB.UI.setupWidgets || null;
    nm = s && s.player && s.player.bookingName === '' && W && W.name ? cutscene('GOING_AWAY_name') : null;
    if (nm) {
      ask = nm.frames.filter(function (f) { return f && f.ask && f.ask.id === 'name'; });
      cs.frames = ask.concat(cs.frames);
      nameDraft = { bookingName: '', mark: s.player.mark ? JSON.parse(JSON.stringify(s.player.mark)) : null, markSeeds: null, flyerBase: null, slug: s.citySlug, spec: null };
      W = { name: function (box, ctx) { return SB.UI.setupWidgets.name(box, { draft: nameDraft, answer: function (name, mark) { lettering = mark && mark.treatment ? mark.treatment : null; ctx.answer(name); } }); },
            band: SB.UI.setupWidgets.band };
    }
    function end(r) { if (r && r.answers && lettering) r.answers.lettering = lettering; done(r); }
    try { SB.Cutscene.play(cs, slots, end, { ask: true, widgets: W, onAnswer: function (id, v, sl) { if (id === 'name') sl.bookingName = v; } }); }
    catch (e) { SB.log('warn', 'SB.UI.story', 'setup: ' + (e && e.message)); done({ key: SETUP_KEY, skipped: true, answers: {} }); return false; }
    return true;
  }
  /* the replies, into the game: how much you can see and how strict the deadlines are at once; the day job from the
     next week's turn (SB.Game.setSetting keeps it till then); your band onto the bill list. A question that was not
     answered changes nothing. */
  function applySetup(st, a, skipped) {
    var h = a && howTable()[a.how], nm;
    if (!a) return;
    if (h) {
      safe(function () { return SB.Game.setSetting(st, 'fog', h.fog); });
      safe(function () { return SB.Game.setSetting(st, 'windows', h.windows); });
    }
    if (typeof a.bills === 'boolean') safe(function () { return SB.Game.setSetting(st, 'bills', a.bills); });
    /* the booking name, when it was asked here (no name yet): the name and the lettering picked with it */
    if (typeof a.name === 'string' && a.name.trim() && st.player && st.player.bookingName === '' && SB.Game.setBookingName)
      safe(function () { return SB.Game.setBookingName(st, a.name, a.lettering ? { treatment: a.lettering } : null); });
    /* a skip sticks: the scene was skipped before the name was typed, so the flyer desk does not ask it again */
    else if (skipped && st.player && st.player.bookingName === '' && SB.Game.setBookingName) {
      nm = safe(function () { return SB.Chapters.usualName(st); }, '');
      if (nm) safe(function () { return SB.Game.setBookingName(st, nm); });
    }
    if (a.band && a.band.name && !(st.player && st.player.band)) safe(function () { return SB.Bands.addPlayerBand(st, a.band); });
  }

  /** opening(st, cb): a new career. GOING_AWAY_open plays before the desk appears; cb() sits the player down. */
  function opening(st, cb) {
    var n = safe(function () { return SB.Chapters.nextCutscene(st); }, null);
    if (!n || n.key !== 'GOING_AWAY_open' || !cutscene(n.key, st) || busy) { cb(); return; }
    busy = true;
    run(st, n.key, function () {
      busy = false;
      safe(function () { return afterSeen(st, n.key); });
      cb();
    });
  }

  /** openingAsk(draft, o, make, cb): the way in. GOING_AWAY_open plays on a first draft of the new game (so the scene
   *  has its town, room and bands) and asks nothing; with o.setup (booked before) it asks the booking name
   *  (GOING_AWAY_name) and GOING_AWAY_setup's questions (how to play, the day job, your band). Then make(answers, bill) builds the real game from the replies (bill:
   *  the going-away bands as watched, for SB.Game.newGame's goingAway), the scene is marked seen on it and cb(state)
   *  sits the player down; cb(null) if it could not be made. o: { widgets: { name: fn(box, ctx) }, back: { label, on } }:
   *  back closes the scene and nothing is made. o.opening: an id in story.openings to play (else one this player
   *  hasn't seen lately is picked); the bill carries it so the game keeps it. */
  function openingAsk(draft, o, make, cb) {
    var key = 'GOING_AWAY_open', pick = pickOpening(), way = (o && o.opening) || pick.id, cs = cutscene(key, draft, way), slots, bill, su, fr, nm;
    o = o || {};
    if (!cs || busy) { cb(null); return false; }
    /* o.setup (somebody who has booked before, spec 14): the setup's questions are asked here, right after the name,
       before the game is made. Its goodbye frame is left out: the opening has its own. */
    su = o.setup ? cutscene(SETUP_KEY) : null;
    if (su) {
      /* the name first (GOING_AWAY_name), then the setup's asks, all in front of the opening's last frame. A
         first-timer's opening asks nothing: the name is asked at the first flyer (the flyer desk's name sheet). */
      nm = cutscene('GOING_AWAY_name');
      fr = cs.frames.slice(0, -1);
      if (nm) nm.frames.forEach(function (g) { fr.push(g); });
      su.frames.forEach(function (g) { if (g && g.ask) fr.push(g); });
      fr.push(cs.frames[cs.frames.length - 1]);
      cs.frames = fr;
    }
    slots = safe(function () { return SB.Chapters.slots(draft, key); }, {}) || {};
    bill = { band1: slots.band1, band2: slots.band2, band2Home: slots.band2Home, band3: slots.band3, opening: way };
    busy = true;
    try {
      SB.Cutscene.play(cs, slots, function (r) {
        var st;
        busy = false;
        st = safe(function () { return make((r && r.answers) || {}, bill); }, null);
        if (st) { safe(function () { return afterSeen(st, key); }); if (way === pick.id) pick.keep(); }
        /* the opening was skipped (nothing in a first-timer's asks a question): the setup is not asked by itself later either */
        if (st && r && r.skipped && !o.setup) safe(function () { return SB.Chapters.skipSetup(st); }, null);
        cb(st || null);
      }, {
        ask: true, widgets: o.widgets || null,
        back: o.back ? { label: o.back.label, on: function () { busy = false; if (o.back.on) o.back.on(); } } : null,
        onAnswer: function (id, v, sl) { if (id === 'name') sl.bookingName = v; }
      });
    } catch (e) { busy = false; SB.log('warn', 'SB.UI.story', 'opening: ' + (e && e.message)); cb(null); return false; }
    return true;
  }

  function rewatch(key) {
    var s = SB.UI.game();
    if (!s || busy || playingCut()) return;
    busy = true;
    run(s, key, function () { busy = false; });
  }

  /* ---------------------------------------------------------------- */
  /* the walkthrough: what the outgoing booker is saying now           */
  /* ---------------------------------------------------------------- */

  /* the first new thing on the desk nobody has said a word about yet (fix list 4.8), one at a time -> { id, text } or null.
   * The desk has six things (spec 15 section 14.1); the tour of each says the rest. */
  var DESK_ORDER = ['phone', 'notebook', 'paper', 'tonight', 'drawer', 'pad'];
  function newOnDesk(s, sl) {
    var i, id, tx;
    if (!SB.Rungs || !SB.Rungs.isNew) return null;
    for (i = 0; i < DESK_ORDER.length; i++) {
      id = DESK_ORDER[i];
      if (!safe(function () { return SB.Rungs.isNew(s, id); }, false) || seen(s, 'DESKNEW_' + id)) continue;
      tx = say('story.deskNew.' + id, sl);
      if (tx) return { id: id, text: tx };
    }
    return null;
  }

  /* the setup scene is asked (or was) after the walkthrough: its goodbye says what to do for the next show */
  function setupAfter(s) { var u = s && s.story && s.story.setup; return u === 'LATER' || u === 'ASK' || u === 'DONE' || seen(s, SETUP_KEY); }
  /* -> { key, from, list: [{ text, kind }], why: the longer why-it-works or '', once: seen-key or null } or null.
   * While the walkthrough is on, the list is ONE line (spec 14, "Text budget"): a wrong bill's correction, else the
   * nudge, else the stage's own line. The step's text (after a wrong from the step before) is `why`, with `where`, the
   * map of the whole show, under it: one press away on that line, never pushed. */
  function withObj(cur) { var o = {}, k; for (k in cur) o[k] = cur[k]; o.obj = cur.opens; return o; }
  /* Is the sheet of ways to spread the flyer on screen right now? */
  function wordSheetUp() { return !!(SB.UI && SB.UI.wordOut && SB.UI.wordOut.isOpen && SB.UI.wordOut.isOpen()); }
  /* Does the clock offer SKIP TO tonight? (Week.skipPlan is what it draws: nothing open, nothing due, two nights or more to the next thing) */
  function skipUp(s) {
    /* the clock's own answer (round 4 recheck, R5): the strip says a skip is there only when the clock draws one */
    if (SB.NightClock && SB.NightClock.skipOffer) return !!safe(function () { return SB.NightClock.skipOffer(s); }, null);
    return !!safe(function () { return SB.Week.skipPlan(s); }, null);
  }
  /* The step's line must only point at what is on screen (round 3 verify b, 10: "These are the ways to spread the flyer... press
   * DONE" stayed up for days with no sheet open; verify a: "skip ahead on the clock" with no skip button). When the line would
   * name a sheet or a button that is not there, the step says how to get to it, or leaves it out. -> cur, or a copy with its line changed */
  function onScreen(s, cur, sl) {
    var tx = '', o, k;
    if (!cur) return cur;
    if (cur.step === 'WORD' && cur.stage === 'PICK' && !wordSheetUp()) tx = say('story.tutorial.steps.WORD.stages.PICK_SHUT', sl);
    else if (cur.step === 'WAIT' && cur.stage === 'PLAY' && cur.more === say('story.tutorial.steps.WAIT.stages.PLAY', sl) && !skipUp(s)) tx = say('story.tutorial.steps.WAIT.stages.PLAY_CALL', sl);
    /* a wait that says to call it a night, on a night the clock also has a skip: say so (round 4 recheck, R5: "nothing to do but call it a night" with SKIP TO beside it) */
    else if (cur.wait && cur.more && /call it a night/i.test(cur.more) && !/skip/i.test(cur.more) && skipUp(s)) tx = cur.more + ' ' + L('nxAlsoSkip');
    if (!tx) return cur;
    o = {}; for (k in cur) o[k] = cur[k];
    o.more = tx;
    return o;
  }
  function messages(s) {
    var t = s && s.story && s.story.tutorial, cur, sl, base, line = null, why = [], steps, i, prev, tx, day, lk, idle, where;
    if (!t) return null;
    cur = safe(function () { return SB.Tutorial.current(s); }, null);
    sl = withFlags(s, safe(function () { return SB.Tutorial.slots(s); }, {}) || {});
    cur = onScreen(s, cur, sl);
    /* the clock lesson (spec 15 section 12, step TIME): one beat at a time, each with a GOT IT on the strip (m.ok) */
    if (cur && cur.step === 'TIME' && cur.more) return { key: 'TIME:' + cur.stage, step: cur.step, cur: cur, from: sl.outgoing || '', list: [{ text: cur.more, kind: 'how' }], why: '', once: null, ok: 'TIME' };
    /* a desk object the step just brought out: its note first, once, with a GOT IT and the tape on it (at the desk only) */
    if (cur && cur.opens && route() === 'desk' && !seen(s, 'DESKNEW_' + cur.opens) && !mem.visited[cur.opens] && (tx = say('story.deskNew.' + cur.opens, sl)))
      return { key: 'DESKNEW:' + cur.opens, step: cur.step, cur: withObj(cur), from: sl.outgoing || '', list: [{ text: tx, kind: 'text' }], why: '', once: 'DESKNEW_' + cur.opens, ok: 'DESKNEW' };
    if (cur) {
      steps = SB.Tutorial.STEPS; i = steps.indexOf(cur.step); prev = i > 0 ? steps[i - 1] : null;
      base = 'story.tutorial.steps.';
      if (prev && t.wrong && t.wrong[prev]) { tx = say(base + prev + '.wrong' + (SB.text.has(base + prev + '.wrong' + t.wrong[prev]) ? t.wrong[prev] : ''), sl); if (tx) why.push(tx); }
      tx = cur.text || say(base + cur.step + '.text', sl);
      if (tx) why.push(tx);
      /* the interface's own nudges (a minute idle, or the same line a second night) are about something to do: never
         on a stage that waits on someone else, where the line already says to call it a night */
      idle = cur.target !== 'lamp';
      if (cur.wrong) { tx = cur.wrong || say(base + cur.step + '.wrong', sl); if (tx) line = { text: tx, kind: 'wrong' }; }
      /* the wait's nudge is about mail: once the phone is answered it goes, even if it was shown before (engine decides) */
      if (!line && !cur.held && (cur.nudge || (idle && mem.nudged === cur.step && cur.step !== 'WAIT'))) { tx = cur.nudgeLine || say(base + cur.step + '.nudge', sl) || cur.nudge; if (tx) line = { text: tx, kind: 'nudge' }; }
      /* the same line is never said on two nights in a row: the second night it is the nudge, in its own words (fix-list 1.13) */
      day = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0;
      lk = cur.step + ':' + (cur.stage || '');
      if (!mem.line || mem.line.key !== lk) mem.line = { key: lk, day: day, said: false };
      /* not on the wait: its nudge is about mail, and only the engine knows when mail is waiting (0.4 step 4) */
      else if (!line && idle && !cur.held && day > mem.line.day && cur.step !== 'WAIT') {
        tx = cur.nudgeLine || say(base + cur.step + '.nudge', sl) || cur.nudge;
        if (tx) line = { text: tx, kind: 'nudge' };
      }
      if (!line && cur.more) line = { text: cur.more, kind: 'how' };
      if (!line && why.length) line = { text: why.shift(), kind: 'text' };
      where = say('story.tutorial.where.' + cur.step, sl);
      return line ? { key: cur.step + (cur.stage ? ':' + cur.stage : ''), step: cur.step, cur: cur, from: sl.outgoing || '', list: [line], why: why.join(' '), where: where, once: null } : null;
    }
    if (t.skipped && !seen(s, 'TUTORIAL_SKIP')) { tx = say('story.tutorial.skip.line', sl); return tx ? { key: 'SKIP', from: sl.outgoing || '', list: [{ text: tx, kind: 'text' }], once: 'TUTORIAL_SKIP' } : null; }
    /* the walkthrough ended because its show fell through for good: it never ends silently (fix-list 0.6) */
    if (t.lapsed && !t.skipped && !seen(s, 'TUTORIAL_LAPSED')) { tx = say('story.tutorial.lapsed', sl); if (tx) return { key: 'LAPSED', from: sl.outgoing || '', list: [{ text: tx, kind: 'text' }], once: 'TUTORIAL_LAPSED' }; }
    /* a game that asks its setup afterwards hears all of this in the setup scene's goodbye (spec 14) */
    /* (held off the show night and its ratings: "for the next show" is for the desk, not while a night is being played) */
    if (t.done !== null && t.done !== undefined && !t.skipped && !t.lapsed && !seen(s, 'TUTORIAL_DONE') && !setupAfter(s) && route() !== 'night' && route() !== 'ratings') { tx = say('story.tutorial.done', sl); return tx ? { key: 'DONE', from: sl.outgoing || '', list: [{ text: tx, kind: 'text' }, { text: say('story.tutorial.doneList', sl), kind: 'how' }], once: 'TUTORIAL_DONE' } : null; }
    if (t.on) return null;                             // still walking through: the new desk things get their notes after
    tx = newOnDesk(s, sl);
    if (tx) return { key: 'DESKNEW:' + tx.id, from: sl.outgoing || '', list: [{ text: tx.text, kind: 'text' }], once: 'DESKNEW_' + tx.id };
    tx = firsts(s, sl);
    if (tx) return { key: 'FIRST:' + tx.id, from: sl.outgoing || '', list: [{ text: tx.text, kind: 'text' }], once: tx.id };
    tx = stuck(s);
    if (tx) return { key: 'STUCK:' + tx.key, from: sl.outgoing || '', list: [{ text: tx.text, kind: 'nudge' }], once: null, go: tx.go };
    return null;
  }

  /* ---------------------------------------------------------------- */
  /* after the guided show: a text the first time each hard thing happens */
  /* ---------------------------------------------------------------- */

  var ASK_NO = { BAND_PLAY: 'NO_BAND', TERMS: 'NO_BAND', CREW: 'NO_CREW', ROOM_HOLD: 'NO_ROOM', ROOM_DATES: 'NO_ROOM' };
  function nameOf(s, id) {
    var b = s.bands && s.bands[id], r = s.rooms && s.rooms[id], p = s.people && s.people[id];
    if (b) return b.name; if (r) return r.name;
    if (p) return p.nick || ((p.first || '') + (p.last ? ' ' + p.last : '')).trim();
    return '';
  }
  function dateOf(day) { return safe(function () { return SB.time.fmt(day, 'short'); }, ''); }
  /* Which "your show is coming and ..." line is true tonight (round 3 verify b, 3 and 6): "Do that tonight" only when tonight can do it.
   * A room that is too late to ask for says so; an answer that is still out, or no hours left, say that instead. -> an after.* key */
  function lateKey(s, sh, miss) {
    var day = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0, tn = safe(function () { return SB.Week.tonight(s); }, null),
        minLead = (SB.Config && SB.Config.VENUE && SB.Config.VENUE.minLead) || 6, k, a, ask = null;
    for (k in (s.asks || {})) {
      a = s.asks[k];
      if (!a || (a.status !== 'QUEUED' && a.status !== 'SENT') || (a.showId !== sh.id && !(a.payload && a.payload.showId === sh.id))) continue;
      if (miss === 'has no room' || miss === 'isn\'t confirmed' ? (a.kind === 'ROOM_DATES' || a.kind === 'ROOM_HOLD' || a.kind === 'ROOM_CONFIRM') : (a.kind === 'BAND_PLAY' || a.kind === 'TERMS')) ask = a;
    }
    if (miss === 'has no room' && !ask && sh.day - day < minLead) return 'LATE_SOON';          // asking now is "too soon": no night fixes it
    if (ask) return 'LATE_WAIT';                                                                  // somebody has to answer first
    if (tn && typeof tn.left === 'number' && tn.left <= 0 && !(tn.stay && tn.stay.left > 0)) return 'LATE_HOURS';
    return 'LATE';
  }
  /* -> { id: seen-key, text } for the most pressing first not yet seen, else null. Reads only. */
  function firsts(s, sl) {
    var day = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0, out = null, k, a, sh, id, miss, net, tn, cr, ctx;
    function ctxOf(o) { var c = {}, x; for (x in sl) c[x] = sl[x]; for (x in o) c[x] = o[x]; return c; }
    function offer(key, seenKey, o) {
      var tx;
      if (out || seen(s, seenKey)) return;
      tx = say('story.tutorial.after.' + key, ctxOf(o || {}));
      if (tx) out = { id: seenKey, text: tx };
    }
    /* a show of yours coming up soon with something big still missing (once per show) */
    for (k in (s.shows || {})) {
      sh = s.shows[k];
      if (!sh || (sh.by && sh.by !== 'player') || (sh.status !== 'DRAFT' && sh.status !== 'CONFIRMED') || sh.day < day || sh.day - day > 3) continue;
      if (!safe(function () { var w = SB.Week.tonight(s); return !!(w && w.open); }, true)) continue;        // said on an evening, when "tonight" means something
      miss = !sh.roomId ? 'has no room' : sh.status === 'DRAFT' ? 'isn\'t confirmed' : !(sh.bill && sh.bill.slots && sh.bill.slots.length) ? 'has no bands' : !(sh.promo && sh.promo.flyer) ? 'has no flyer' : '';
      if (miss) offer(lateKey(s, sh, miss), 'HELP_LATE_' + sh.id, { date: dateOf(sh.day), n: safe(function () { return SB.Week.daysTo(s, sh.day); }, sh.day - day), missing: miss,
                                                                  min: (SB.Config && SB.Config.VENUE && SB.Config.VENUE.minLead) || 6 });
    }
    /* the first night that lost money */
    for (k in (s.shows || {})) {
      sh = s.shows[k];
      net = sh && sh.night && sh.night.settled ? sh.night.settled.playerNet : null;
      if (typeof net === 'number' && net < 0) { offer('LOSS', 'HELP_LOSS', { amount: SB.text.money ? SB.text.money(-net) : '$' + (-net), date: dateOf(sh.day) }); break; }
    }
    /* the first no, counter and silence on something the player asked for, answered in the last few days */
    for (k in (s.asks || {})) {
      a = s.asks[k];
      if (!a || !ASK_NO[a.kind] || !a.answer || typeof a.answer.day !== 'number' || a.answer.day < day - 3) continue;
      if (a.status === 'NO') { id = ASK_NO[a.kind]; offer(id, 'HELP_' + id, { name: nameOf(s, a.toId) || 'They' }); }
      else if (a.status === 'COUNTER') offer('COUNTER', 'HELP_COUNTER', { name: nameOf(s, a.toId) || 'They' });
      else if (a.status === 'SILENT') offer('SILENT', 'HELP_SILENT', { name: nameOf(s, a.toId) || 'They' });
    }
    /* second in line for a room */
    for (k in (s.shows || {})) {
      sh = s.shows[k];
      if (sh && (!sh.by || sh.by === 'player') && sh.status === 'DRAFT' && sh.hold && typeof sh.hold.rank === 'number' && sh.hold.rank > 1) {
        offer('SECOND', 'HELP_SECOND', { room: nameOf(s, sh.roomId) || 'the room' }); break;
      }
    }
    cr = safe(function () { return SB.Week.crunch ? SB.Week.crunch(s) : []; }, []) || [];
    if (cr.length) offer('CRUNCH', 'HELP_CRUNCH', {});
    tn = safe(function () { return SB.Week.tonight(s); }, null);
    if (tn && tn.open && typeof tn.left === 'number' && tn.left <= 0 && !(tn.stay && tn.stay.left > 0)) offer('NO_HOURS', 'HELP_NO_HOURS', {});
    return out;
  }

  /* the standing reminder has said the same thing for two nights running: the outgoing booker says it, with a way out.
   * UI memory only: the night the reminder first said it. -> { key, text, go } or null */
  function stuck(s) {
    var day = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0, r = safe(function () { return reminder(s); }, null), tx;
    if (!r || !r.go || r.idle) { mem.stuck = null; return null; }
    if (!mem.stuck || mem.stuck.key !== r.key) { mem.stuck = { key: r.key, day: day }; return null; }
    if (day - mem.stuck.day < 2) return null;
    tx = say('story.tutorial.after.STUCK', { next: r.list[0].text });
    return tx ? { key: r.key, text: tx, go: r.go } : null;
  }

  /* the standing reminder: one line on what to do next, read off the game, whenever the walkthrough is quiet.
   * -> a strip message like messages(), plus go: [route, params] for the desk's button, and no put-away */
  var JOB_OPEN = { OPEN: true, CLOSING: true, LATE: true }, JOB_NOT = { RUN_SHOW: true, THANKS: true };
  function hrs(n) {
    var whole = Math.floor((n || 0) + 0.01), half = (n || 0) - whole > 0.25;
    if (!whole && half) return L('hrsHalf');
    if (whole === 1 && !half) return L('hrsOne');
    return L('hrsMany', { n: whole + (half ? '½' : '') });
  }
  /* an ask of one of these kinds about this show, sent and not answered yet */
  function askOut(s, kinds, showId) {
    var k, a;
    for (k in (s.asks || {})) {
      a = s.asks[k];
      if (!a || !kinds[a.kind] || (a.status !== 'QUEUED' && a.status !== 'SENT')) continue;
      if (a.showId === showId || (a.payload && a.payload.showId === showId)) return a;
    }
    return null;
  }
  /* the player's next show from today on: { day, days } (days from today), or null when none is booked or drafted */
  function nextShow(s, from) {
    var list = safe(function () { return SB.Shows.list(s, { status: ['DRAFT', 'CONFIRMED'], fromDay: from }); }, []) || [], i, sh, best = null;
    for (i = 0; i < list.length; i++) {
      sh = list[i];
      if (!sh || (sh.by && sh.by !== 'player') || typeof sh.day !== 'number' || sh.day < from) continue;
      if (!best || sh.day < best.day) best = { day: sh.day, days: sh.day - from };
    }
    return best;
  }
  /* one clean sentence out of a template whose slots may be empty (round 4: the strip's second sentences) */
  function tidy(t) { return String(t || '').replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').trim(); }
  /* where the player's show stands from `day`: "Your show is Friday, in 3 nights." ('tonight', 'tomorrow' for 0 and 1). showDay: the show's
   * day, or null: then `none` says whether to say that nothing is booked (the closed clock) or to say nothing (a night with nothing due). */
  function showSaid(showDay, day, none) {
    var n;
    if (typeof showDay !== 'number') return none ? L('nxNoShowYet') : '';
    n = showDay - day;
    if (n <= 0) return L('nxShowTonight');
    if (n === 1) return L('nxShowTomorrow', { showDow: SB.time.fmt(showDay, 'dow') });
    return L('nxShowIn', { showDow: SB.time.fmt(showDay, 'dow'), n: n });
  }
  /* what the clock offers on a night with nothing due: the call and, when the week has a quiet stretch to skip, the skip beside it */
  function clockTail(s) {
    return L(skipUp(s) ? 'nxTailSkip' : 'nxTailCall');
  }
  /* "A", "A and B", "A, B and C", "A, B and 2 more" */
  function joinNames(list) {
    if (list.length < 2) return list[0] || '';
    if (list.length === 2) return L('nxNames2', { a: list[0], b: list[1] });
    if (list.length === 3) return L('nxNames3', { a: list[0], b: list[1], c: list[2] });
    return L('nxNamesMore', { a: list[0], b: list[1], n: list.length - 2 });
  }
  /* a night with nothing due: nothing else tonight, the show, and the two choices on the clock. showDay: the show's day (null: none) */
  function quietNight(s, day, showDay) {
    return tidy(L('nxNight', { show: showSaid(showDay, day, false), tail: clockTail(s) }));
  }
  /* the bands this show has asked and not heard back from: names, and whether any of them can be called from its row */
  function waitingBands(s, showId) {
    var names = [], call = false, k, a, nm;
    for (k in (s.asks || {})) {
      a = s.asks[k];
      if (!a || (a.kind !== 'BAND_PLAY' && a.kind !== 'TERMS') || (a.status !== 'QUEUED' && a.status !== 'SENT')) continue;
      if (a.showId !== showId && !(a.payload && a.payload.showId === showId)) continue;
      nm = nameOf(s, a.toId);
      if (nm && names.indexOf(nm) < 0) names.push(nm);
      if (a.kind === 'BAND_PLAY' && !(a.payload && a.payload.call)) call = true;
    }
    return { names: names, call: call };
  }
  /* the latest BAND_PLAY ask of one show to one band that is over without a yes: NO (an answer, or a silence that ran out), SILENT,
   * WITHDRAWN. Asks carry no counter of their own, so the latest is the one answered or sent last (ids grow). */
  var ASK_OVER_NO = { NO: true, SILENT: true, WITHDRAWN: true };
  function askedNo(s, showId, bandId) {
    var k, a, last = null, at = -1, d;
    for (k in (s.asks || {})) {
      a = s.asks[k];
      if (!a || a.kind !== 'BAND_PLAY' || a.toId !== bandId || (a.showId !== showId && !(a.payload && a.payload.showId === showId))) continue;
      d = Math.max(typeof a.queuedDay === 'number' ? a.queuedDay : -1, typeof a.sentDay === 'number' ? a.sentDay : -1, a.answer && typeof a.answer.day === 'number' ? a.answer.day : -1);
      if (d >= at) { at = d; last = a; }
    }
    return !!last && !!ASK_OVER_NO[last.status];
  }
  /* The clock stays on SHOW_NIGHT after the show is played, until the next step clears it, so the stop alone cannot say whether
   * the show is still to play: look at the show it names (round 3 verify b, 8: the folder said "Your show is on tonight" once the
   * show had been played). -> the label key: nxShowOn (doors still to open), nxSettle (played, nobody paid yet), nxAfter (paid). */
  function showStopKey(g) {
    var stop = g && g.clock ? g.clock.stop : null, sh = stop && stop.kind === 'SHOW_NIGHT' && stop.showId && g.shows ? g.shows[stop.showId] : null;
    if (!sh) return 'nxShowOn';
    if (sh.status === 'PLAYED' || sh.status === 'CANCELLED') return 'nxAfter';
    if (sh.night && sh.night.ended) return 'nxSettle';        // the doors are shut and the envelope is waiting (settling plays the show in one step)
    return 'nxShowOn';
  }
  /* the evening is not open: why, as a line -> { t, go, show } (show: { day, days } for the player's next show, else null,
   * so the show page can say how far off it is). tn is SB.Week.tonight; s the game (the open one when left out). */
  function closedLine(tn, s) {
    var st = tn && tn.stop, g = s || (SB.UI && SB.UI.game ? SB.UI.game() : null), day = tn && typeof tn.day === 'number' ? tn.day : (g && g.clock ? g.clock.day || 0 : 0),
        show = g ? nextShow(g, day) : null, out, key;
    if (st === 'END_OF_WEEK') out = { t: L('nxWeekDone'), go: null };
    else if (st === 'REPLY') out = { t: L('nxAnswer'), go: ['inbox'] };
    else if (st === 'DECISION') out = { t: L('nxAnswer'), go: null };
    else if (st === 'SHOW_NIGHT') { key = showStopKey(g); out = { t: L(key), go: null, after: key === 'nxAfter' }; }
    else if (st === 'SETTLE') out = { t: L('nxSettle'), go: null };      // the show is over: pay everybody (it used to say "on tonight")
    else if (!g) out = { t: L('nxCalled'), go: null };
    else out = nightWords(tn, g, day, show);
    out.show = show;
    return out;
  }
  /* Round 4 (G15): the evening is shut with no stop to name (the night plays out after the call, the days stand still waiting for PLAY ON, the
   * week is closed and its page put away). Says the day, how far off the player's show is and which button to press, off the clock's own
   * lamp. The line already holds the show's distance (showSaid: true), so a page that adds its own should not. */
  function nightWords(tn, g, day, show) {
    var lamp = safe(function () { return SB.UI.lamp.label().key; }, ''), dow = SB.time.fmt(day, 'dow'), key, say;
    say = showSaid(show ? show.day : null, day, true);
    if (lamp === 'next') key = 'nxWeekShut';
    else if (lamp === 'pause' || (tn && tn.called && lamp !== 'resume')) key = tn && tn.called ? 'nxCalledPlay' : 'nxDayPlay';
    else key = 'nxCalledStop';
    return { t: tidy(L(key, { dow: dow, show: say })), go: null, showSaid: true };
  }
  /* a request's band: told the deal (TELL THEM IT'S ON went out), or on the bill already */
  function toldBand(s, sh) {
    var k, a, out = (s.mail && s.mail.out) || [], i, q = sh.requestId && s.requests ? s.requests[sh.requestId] : null;
    if (!q || !q.bandId) return true;
    if (((sh.bill && sh.bill.slots) || []).some(function (x) { return x.bandId === q.bandId; })) return true;
    for (i = 0; i < out.length; i++) if (out[i].requestId === q.id && out[i].action === 'OFFER') return true;
    for (k in (s.asks || {})) { a = s.asks[k]; if (a.kind === 'TERMS' && a.requestId === q.id && a.status !== 'WITHDRAWN' && a.status !== 'NO') return true; }
    return false;
  }
  /* the band's checks, read straight off band.vet (no record is made by a read) */
  function vetLeft(s, bandId) {
    var b = bandId && s.bands ? s.bands[bandId] : null, v = b && b.vet;
    if (!b || !SB.Vet) return { left: 0, waiting: false };
    if (v && v.known) return { left: 0, waiting: false };
    /* never checked: known anyway when it has played for you, or it is a local in your stack (SB.Vet's own rule) */
    if (!v) return { left: (b.shows || []).length || (b.visits || []).length || b.isPlayer || b.playerBand || (b.local && safe(function () { return SB.Bands.inStack(s, bandId); }, true)) ? 0 : 3, waiting: false };
    return { left: ['LISTEN', 'PAGE', 'AROUND'].filter(function (c) { return v[c] == null; }).length, waiting: v.AROUND != null && v.aroundDue != null };
  }
  /* a PASS on this request is waiting to go out tonight */
  function passQueued(s, requestId) {
    return ((s.mail && s.mail.out) || []).some(function (o) { return o && o.requestId === requestId && o.action === 'PASS'; });
  }
  /* the open requests whose band still has to be looked into, and the ones waiting on an answer about them */
  function vetWork(s) {
    var out = { todo: null, waiting: null }, k, q, v;
    for (k in (s.requests || {})) {
      q = s.requests[k];
      if (!q || !q.bandId || !(q.status === 'NEW' || q.status === 'REPLIED' || q.status === 'NEGOTIATING')) continue;
      if (passQueued(s, q.id)) continue;        // PASS was pressed: it goes out tonight, so the band is off the line now (round 4, G9)
      v = vetLeft(s, q.bandId);
      if (v.left && !out.todo) out.todo = q;
      else if (!v.left && v.waiting && !out.waiting) out.waiting = q;
    }
    return out;
  }
  /* the next thing for one show -> { t, go, act (something the player can do now), idle } */
  function showLine(s, sh, tn, day) {
    var v = safe(function () { return SB.Shows.view(s, sh.id); }, null), room = v && v.room ? (v.room.name || '') : '',
        date = safe(function () { return SB.time.fmt(sh.day, 'short'); }, ''), go = ['show', { showId: sh.id }],
        slots = (sh.bill && sh.bill.slots) || [], a, jobs, fit, noHours, offers, draft, q, tr, i, unasked = null, declined = null, w;
    function wait(key, ctx) { return { t: tidy(L(key, ctx)), go: null, act: false, idle: true }; }
    function act(key, ctx, where) { return { t: L(key, ctx), go: where || go, act: true }; }
    function onBill(id) { return slots.some(function (x) { return x.bandId === id; }); }
    if (sh.status === 'CONFIRMED' && sh.day === day) return { t: L('nxTonight', { room: room || 'the room' }), go: null, act: true, idle: true };
    /* trouble after a yes (spec 15 section 5): answer it, then fill the hole */
    tr = safe(function () { return SB.Card && SB.Card.troubles ? SB.Card.troubles(s, sh.id) : []; }, []) || [];
    if (tr.length) return act('nxTrouble', { date: date }, ['inbox']);
    if (!sh.roomId || sh.status === 'DRAFT') {
      a = askOut(s, { ROOM_DATES: true, ROOM_HOLD: true, ROOM_CONFIRM: true }, sh.id);
      offers = safe(function () { return SB.Rooms && SB.Rooms.offers ? SB.Rooms.offers(s, sh.id) : []; }, []) || [];
      offers = offers.filter(function (o) { return o.status === 'OPEN'; });
      if (!sh.roomId && offers.length) return act('nxOffer', { room: offers[0].room || 'The room', night: offers[0].nights || date }, ['inbox']);
      if (a && (!sh.roomId || slots.length)) return wait('nxWaitRoom', { room: nameOf(s, a.toId) || room || 'the room', show: showSaid(sh.day, day, false), tail: clockTail(s) });
      if (!sh.roomId) return act('nxRoom', { date: date });
    }
    /* booked: the touring band hears it's on before anything else */
    if (!toldBand(s, sh)) { q = s.requests[sh.requestId]; return act('nxTell', { date: date, band: nameOf(s, q.bandId) || 'the band' }, ['inbox']); }
    if (sh.status === 'DRAFT') return act('nxConfirm', { date: date, room: room });
    draft = safe(function () { return SB.Card && SB.Card.draft ? SB.Card.draft(s, sh.id) : slots.map(function (x) { return x.bandId; }); }, []) || [];
    if (draft.length < 2 && slots.length < 2) return act('nxBill', { date: date });
    /* a band that said no (or never wrote back) is not the band to ask next (round 4, G9) */
    for (i = 0; i < draft.length; i++) {
      if (onBill(draft[i]) || toldPending(s, sh.id, draft[i])) continue;
      if (askedNo(s, sh.id, draft[i])) { if (!declined) declined = draft[i]; continue; }
      if (!unasked) unasked = draft[i];
    }
    if (unasked && s.bands[unasked] && s.bands[unasked].local) return act('nxAsk', { date: date, band: nameOf(s, unasked) });
    if (!(safe(function () { return SB.Jobs.billDone(s, sh); }, true))) {
      if (askOut(s, { BAND_PLAY: true, TERMS: true }, sh.id)) {
        w = waitingBands(s, sh.id);
        return wait(w.call ? 'nxWaitBands' : 'nxWaitBandsNoCall', { names: joinNames(w.names) || L('nxTheBands'), show: showSaid(sh.day, day, false), tail: clockTail(s) });
      }
      return act('nxBill', { date: date });
    }
    /* the one band left said no and the bill is too small for a flyer: say so, and point at the show page where another is asked */
    if (declined && slots.length < 2 && !(sh.promo && sh.promo.flyer)) return act('nxSaidNo', { date: date, band: nameOf(s, declined) });
    if (!(sh.promo && sh.promo.flyer)) {
      /* "Everybody said yes" only when every band you drafted is on the bill (round 4, G9) */
      if (declined) return act('nxFlyerNo', { n: slots.length, date: date, room: room, band: nameOf(s, declined) }, ['flyerdesk', { showId: sh.id }]);
      if (draft.some(function (id) { return !onBill(id); })) return slots.length < 2 ? act('nxBill', { date: date }) : act('nxFlyerSome', { n: slots.length, date: date, room: room }, ['flyerdesk', { showId: sh.id }]);
      return act('nxFlyer', { date: date, room: room }, ['flyerdesk', { showId: sh.id }]);
    }
    /* jobs open now, soonest due first, then shortest; one that fits tonight first */
    jobs = (v && v.jobs ? v.jobs : []).filter(function (j) {
      return j.status === 'TODO' && !j.optional && !j.hidden && !j.more && !j.covered && !JOB_NOT[j.type] && j.window && JOB_OPEN[j.window.state];
    }).sort(function (x, y) {
      return ((x.due == null ? 1e9 : x.due) - (y.due == null ? 1e9 : y.due)) || ((x.hours || 0) - (y.hours || 0));
    });
    if (jobs.length) {
      noHours = !!tn && typeof tn.left === 'number' && tn.left <= 0 && !(tn.stay && tn.stay.left > 0);
      /* only a job with hours that can be done tonight: AUTO and PROMISE jobs have no button */
      fit = noHours ? null : jobs.filter(function (j) {
        var r = null;
        if (j.mode !== 'HOURS') return false;
        if (!SB.Week.canDoNow) return true;
        r = safe(function () { return SB.Week.canDoNow(s, j.id); }, null);
        return !!r && r.ok !== false;
      })[0];
      if (!fit) return wait('nxNoFit', { show: showSaid(sh.day, day, false), tail: clockTail(s) });
      return act(fit.due == null ? 'nxJobAny' : 'nxJob', { date: date, job: String(fit.label || '').toLowerCase(), hours: hrs(fit.hours),
                                                         due: fit.due == null ? '' : safe(function () { return SB.time.fmt(fit.due, 'short'); }, '') },
                 ['tonight']);
    }
    return { t: L('nxReady', { date: date, room: room }), go: ['tonight'], act: false, idle: true };
  }
  /* an ask of a band for this show that is still out (BAND_PLAY to that band) */
  function toldPending(s, showId, bandId) {
    var k, a;
    for (k in (s.asks || {})) { a = s.asks[k]; if (a && a.kind === 'BAND_PLAY' && a.toId === bandId && a.showId === showId && (a.status === 'QUEUED' || a.status === 'SENT' || a.status === 'COUNTER')) return true; }
    return false;
  }

  /* "Open: 2 messages to answer, the soonest by Thu. Late: print flyers." The open asks with their answer-by dates, and the jobs
   * already past their day; '' when there is nothing to say. Said only when it adds to the reminder: more than one thing, a
   * date, or a late job. */
  function weekLine(s, day, phoneSaid) {
    var needs = safe(function () { return SB.Mail.needsYou(s); }, []) || [], by = null, late = [], k, sh, v, parts = [];
    needs.forEach(function (x) { if (typeof x.by === 'number' && x.by >= day && (by === null || x.by < by)) by = x.by; });
    for (k in (s.shows || {})) {
      sh = s.shows[k];
      if (!sh || (sh.by && sh.by !== 'player') || (sh.status !== 'DRAFT' && sh.status !== 'CONFIRMED') || sh.day < day) continue;
      /* the jobs alone: the whole view would run the show's forecast for nothing the line says */
      v = safe(function () { return SB.Jobs.forShow(s, sh.id); }, null);
      (v || []).forEach(function (j) {
        if (j.status === 'TODO' && !j.optional && !j.hidden && !j.more && !j.covered && j.mode === 'HOURS' && j.window && j.window.state === 'LATE' && late.length < 2) late.push(String(j.label || '').toLowerCase());
      });
    }
    if (!phoneSaid && (needs.length > 1 || (needs.length && by !== null))) parts.push(by !== null ? L('nxWeekAsks', { n: needs.length, day: SB.time.fmt(by, 'dow') }) : L('nxWeekAsksNoDay', { n: needs.length }));
    if (late.length) parts.push(L('nxWeekLate', { jobs: late.join(', ') }));
    return parts.join(' ');
  }

  /* unread posts about a show from the last two days: older ones stay on the phone, but they stop being what to do next
   * (recheck B1: the strip said "people posted" for weeks while the player had hours free and nothing booked) */
  function feedNew(s, day) {
    return safe(function () {
      if (!(SB.Feed && SB.Feed.fresh && SB.Feed.fresh(s))) return false;
      return SB.Feed.list(s, { fresh: true }).some(function (p) { return p.showId && typeof p.day === 'number' && p.day >= day - 2; });
    }, false);
  }

  /* the standing reminder: one line on what to do next, read off the game, whenever the walkthrough is quiet. Never
   * empty (the owner's rule): a closed evening, a wait and a show night each say what to do.
   * -> a strip message like messages(), plus go: [route, params] for the desk's button, and no put-away */
  function reminder(s) {
    return SB.Forecast && SB.Forecast.reading ? SB.Forecast.reading(s, function () { return reminderNow(s); }) : reminderNow(s);
  }
  function reminderNow(s) {
    var tn = safe(function () { return SB.Week.tonight(s); }, null), day = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0,
        n = safe(function () { return SB.Mail.needsYou(s).length; }, 0), shows, t, go = ['inbox'], pick = null, first = null, i, x, idle = false, vw;
    vw = safe(function () { return vetWork(s); }, { todo: null, waiting: null }) || { todo: null, waiting: null };
    if (tn && !tn.open) {
      x = closedLine(tn, s); t = x.t; go = x.go; idle = true;
      /* the show is played and paid: the posts about it come first, then the clock's PLAY ON */
      if (x.after && feedNew(s, day)) { t = L('nxFeed'); go = ['inbox', { tab: 'feed' }]; idle = false; }
    }
    else if (vw.todo) t = L('nxVet', { band: nameOf(s, vw.todo.bandId) || 'A band' });
    else if (n) t = L('nxPhone', { n: n, things: L(n === 1 ? 'nxThing' : 'nxThings'), need: n === 1 ? 'needs' : 'need',
                                    by: safe(function () { var q = SB.Mail.needsYou(s)[0]; return q && typeof q.by === 'number' && q.by >= day ? L('nxBy', { day: SB.time.fmt(q.by, 'dow') }) : ''; }, '') });
    else {
      shows = safe(function () { return SB.Shows.list(s, { status: ['DRAFT', 'CONFIRMED'], fromDay: day }); }, []) || [];
      shows = shows.filter(function (y) { return !y.by || y.by === 'player'; });
      /* the soonest show with something the player can do now; else the soonest show's wait */
      for (i = 0; i < shows.length && !pick; i++) {
        x = safe(function () { return showLine(s, shows[i], tn, day); }, null);
        if (!x) continue;
        if (!first) first = x;
        if (x.act) pick = x;
      }
      pick = pick || first;
      /* nothing to do on a show tonight: the posts from the last one, else the answer about a band that comes tomorrow */
      if ((!pick || !pick.act) && feedNew(s, day)) { t = L('nxFeed'); go = ['inbox', { tab: 'feed' }]; }
      else if ((!pick || !pick.act) && vw.waiting) { t = L('nxAround', { band: nameOf(s, vw.waiting.bandId) || 'the band' }); go = null; idle = true; }
      else if (!shows.length) { t = L('nxBook'); go = ['shows']; }
      else if (pick) { t = pick.t; go = pick.go; idle = !!pick.idle; }
    }
    if (!t) { t = quietNight(s, day, (nextShow(s, day) || {}).day); go = null; idle = true; }
    /* a wait that names the call and not the skip, on a night the clock has both (round 4 recheck, R5): the strip says what the clock offers */
    if (tn && tn.open && idle && /call it a night/i.test(t) && !/skip/i.test(t) && skipUp(s)) t += ' ' + L('nxAlsoSkip');
    /* the evenings are over and the clock offers CLOSE THE WEEK, not the call (round 4 verify): the strip names that button */
    if (/call it a night/i.test(t) && safe(function () { var l = SB.UI.lamp.label(); return l ? l.key : ''; }, '') === 'close') t = t.replace(/([Cc])all it a night/, function (m, c) { var w = L('nxCloseWeek'); return c === 'C' ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    /* the week's open things, with their dates, so nothing lapses unseen (fix-list 4.7) */
    x = safe(function () { return weekLine(s, day, !!n); }, '');
    if (x && !(tn && !tn.open)) t += ' ' + x;
    return { key: 'NEXT:' + t, from: L('nextFrom'), list: [{ text: t, kind: 'next' }], once: null, go: go, fixed: true, idle: idle };
  }

  /** phone(state): the texts, for the top of the inbox's list; null when there is nothing to say. */
  function phone(s) {
    var m = messages(s);
    if (!m) return null;
    if (m.once) mem.onPhone = m.once;
    return h('div', { class: 'sy-dana', role: 'log', aria: { label: L('texts', { outgoing: m.from }) } }, [
      h('p', { class: 'sy-dana-from' }, h('span', { class: 'ph-strip', text: String(m.from || '').toUpperCase() })),
      m.list.map(function (x, i) {
        var bub = h('div', { class: 'ph-bub ph-bub--them pz-paper sy-bub sy-bub--' + x.kind }, h('p', { text: x.text }));
        if (i === m.list.length - 1) whyOn(bub, m, x, null);
        return bub;
      })
    ]);
  }

  /* "why?" on the coach line (spec 14, "Text budget"): one press unfolds the step's longer why-it-works and the map of
   * the show in place, under the line; another folds it back. Kept open while the same line stays up (mem.why).
   * where: the element the button goes in, the unfolded words go at its end; after() runs when it changes size. */
  function whyKey(m, x) { return (m && m.key) + '|' + (x && x.text); }
  function whyOn(where, m, x, after) {
    var btn, box = null, k = whyKey(m, x);
    if (!m || !m.cur || !(m.why || m.where)) return null;
    function open(on) {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      box = null;
      if (on) {
        box = h('div', { class: 'sy-why-box' }, [
          m.why ? h('p', { class: 'sy-why-text', text: m.why }) : null,
          m.where ? h('p', { class: 'sy-why-where', text: m.where }) : null
        ]);
        where.appendChild(box);
      }
      mem.why = on ? k : null;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.textContent = on ? L('whyHide').toLowerCase() : L('why');
      if (where.classList) where.classList.toggle('is-why', !!on);
      if (after) after();
    }
    btn = h('button', { type: 'button', class: 'sy-why pz-hl', data: { fk: 'tut-why' }, aria: { label: L('whyL', { outgoing: m.from || '' }), expanded: 'false' }, text: L('why'),
                        on: { click: function (e) { if (e && e.stopPropagation) e.stopPropagation(); open(!box); } } });
    where.appendChild(btn);
    if (mem.why === k) open(true);
    return btn;
  }

  /* which of the six desk things carries the tape for this step */
  function targetOf(cur) {
    var objs = safe(function () { return SB.Desk.objects(); }, []) || [], ids = {}, t = cur.target;
    objs.forEach(function (o) { ids[o.id] = o; });
    if (t === 'night') return null;                      // the night is played from the pinned clock (spot), not a desk thing
    return ids[t] ? t : null;
  }

  function tapeSvg(seed) {
    var k = K(), r = k && k.rng ? k.rng('sy-tape' + seed) : null, out = '', i, x;
    if (!k) return '';
    out += k.tape(88, 36, 156, 46, { seed: 'sy-tp' + seed, torn: true, op: 0.97 });
    /* the tape's own texture: creases across it and the paper's tooth */
    for (i = 0; i < 9; i++) {
      x = 18 + i * 17 + (r ? r.range(-5, 5) : 0);
      out += '<path d="M' + Math.round(x) + ' 15L' + Math.round(x + (r ? r.range(-3, 3) : 1)) + ' 57" stroke="#000" stroke-opacity="' + (i % 3 ? '.07' : '.13') + '" stroke-width="' + (i % 2 ? 1 : 2) + '"/>';
    }
    out += '<path d="M12 22H164M12 50H164" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>';
    out += k.arrow(34, 40, 142, 33, { seed: 'sy-ar' + seed, stroke: '#141413', sw: 7, head: 20, wob: 5 });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 72" aria-hidden="true" focusable="false">' + out + '</svg>';
  }

  /* ---- where the tape goes ---- */

  function first(root, sels) {
    var i, e;
    if (!root || !root.querySelector) return null;
    for (i = 0; i < sels.length; i++) {
      if (!sels[i]) continue;
      e = safe(function () { return root.querySelector(sels[i]); }, null);
      if (e && !e.disabled) return { el: e, key: sels[i] };
    }
    return null;
  }
  function fk(v) { return '[data-fk="' + v + '"]'; }
  /* a row of the card that is not the open one; a step of the card that is folded */
  function rowSel(key) { return '.cb-card:not([data-sel="' + key + '"]) ' + fk('row-' + key); }
  function stepSel(key) { return '.cb-card:not([data-step="' + key + '"]) ' + fk('step-' + key); }

  /* the in-screen things each step and stage points at, by the screens' data-tut names (spec 15: the phone, the show
   * page, the craft mat, the to-do list, the envelope, the ratings, the feed), most specific first */
  function tut(n, ref) { return '[data-tut="' + n + '"]' + (ref ? '[data-tut-ref="' + ref + '"]' : ''); }
  function hostRow(roomId) {
    var s = SB.UI.game ? SB.UI.game() : null, r = s && roomId && s.rooms ? s.rooms[roomId] : null;
    return r && r.ownerId != null ? '.ph-row' + fk('c-p:' + r.ownerId) : null;
  }
  function tutSels(cur) {
    var st = cur.stage, req = cur.requestId ? '.ph-row' + fk('c-q:' + cur.requestId) : null, list = [];
    switch (cur.step) {
      case 'REQUEST': list.push(tut('tab-messages') + '[aria-selected="false"]', req); break;
      case 'VET': list.push(tut('vet-' + st, cur.bandId), tut('vet-' + st, cur.requestId), tut('vet-' + st), tut('tab-messages') + '[aria-selected="false"]', req); break;
      case 'ROOM': list.push(tut('room-ask', cur.roomId), tut('room-row', cur.roomId), tut('room-ask'), tut('find-room'), tut('tab-messages') + '[aria-selected="false"]', req); break;
      case 'TAKE':
        /* the room's answer files under its host's thread (and shows on the band's page too) */
        if (st === 'TAKE') list.push(tut('offer-take', cur.roomId), tut('offer-take'), tut('tab-messages') + '[aria-selected="false"]', hostRow(cur.roomId),
                                     cur.roomId ? '.ph-row' + fk('c-r:' + cur.roomId) : null, req);
        else list.push(tut('tell-band'), tut('tab-messages') + '[aria-selected="false"]', req);
        break;
      case 'DRAFT':
        if (st === 'ORDER') list.push(tut('bill-up', cur.bandId), tut('bill-up'));
        else list.push(tut('roster-band', cur.bandId), tut('bill-slot'));
        /* still on the phone after TELL THEM IT'S ON: its OPEN THE NOTEBOOK goes straight to the show page */
        list.push(tut('open-notebook', cur.requestId), tut('open-notebook'));
        break;
      case 'ASKS':
        /* the sound row of the show page (js/ui/screens/shows.js crew rows: crew-ask per person), opened from its row */
        if (st === 'SOUND') { if (cur.lean === 'HOUSE_PA') list.push(fk('cr-sound-house')); list.push(tut('crew-ask', cur.personId), fk('cr-sound' + cur.personId), tut('crew-ask'), tut('card-row', 'sound'), fk('details')); }
        else list.push(tut('ask-band', cur.bandId), tut('ask-band'));
        break;
      case 'FLYER':
        if (st === 'NAME') list.push('[data-tut="name-sheet"] [data-fk="name-done"]', '[data-tut="name-sheet"] [data-fk="name-in"]');
        /* print: the usual effort's button (disabled while the sheet is empty, so an empty sheet gets LAY IT OUT first) */
        else if (st === 'PRINT') list.push(tut('flyer-make', cur.showId), tut('flyer-make'), tut('print') + ' button');
        else list.push(tut('flyer-make', cur.showId), tut('layout-auto'));
        break;
      case 'WORD':
        /* the sheet of ways: its DONE (the picks are made as they are pressed); shut, the show page's PICK THE WAYS */
        if (st === 'PICK') { list.push('.wo-card ' + fk('wo-done'), fk('go-word'), fk('td-wo-' + cur.showId)); break; }
        /* the first activity the player can do tonight (a greyed one, is-cant, only says why not), else any */
        if (st === 'FOR_YOU') list.push(tut('todo-activity') + ':not(.is-cant):not([disabled])', tut('todo-activity'));
        else list.push(tut('todo-do', cur.jobId), tut('todo-job', cur.jobId), tut('todo-do'));
        /* the flyer just printed, on the show page: its go-there button takes the player to the to-do list */
        if (st !== 'FOR_YOU') list.push(tut('next-go', cur.showId), tut('next-go'));
        break;
      /* the jobs still due: on the to-do list, or (from the show page) its go-there button, which opens the list */
      case 'WAIT': if (st === 'JOBS') list.push(tut('todo-do', cur.jobId), tut('todo-do'), tut('next-go', cur.showId), tut('next-go')); break;
      case 'DOOR': list.push(fk('open')); break;
      /* the pay sheet's one press (PAY EVERYBODY); short of money, the first way to cover it (its tabs) */
      case 'SETTLE': list.push(tut('settle-pay'), tut('settle-done') + ' .nt-tab', '.nt-envelope .nt-tab'); break;
      case 'RATINGS': list.push(tut('rate-next')); break;
      /* a post that carries a lesson (the paper clip), never one with nothing to keep; inside a post with no lesson, the way
         back to the list */
      case 'FEED': list.push(tut('feed-file'), '.fd-post.has-lesson:not(.is-filed)', '.fd-post.has-lesson', '[data-fk="fd-back"]', tut('feed-post'), tut('tab-feed') + '[aria-selected="false"]'); break;
    }
    return list.filter(Boolean);
  }
  /* where each step is done: on any other screen the tape goes on the put-down tag */
  var HOME = { REQUEST: 'inbox', VET: 'inbox', ROOM: 'inbox', TAKE: 'inbox', DRAFT: 'show shows bill notebook', ASKS: 'show shows bill notebook',
               FLYER: 'flyerdesk', WORD: 'desk', WAIT: 'desk show shows notebook', DOOR: 'night', SETTLE: 'night', RATINGS: 'ratings night feed', FEED: 'inbox feed', FILES: 'files' };
  /* the notebook's routes (spec 15 section 14.2): where its DATES tab is */
  var NOTEBOOK = { show: 1, shows: 1, notebook: 1, bill: 1 };
  /* the first of these that is on screen (laid out, not disabled), anywhere in the document */
  /* a copy of a screen that is going away (a close-up's ghost peeling off, a card leaving) or hidden from everyone */
  function gone(e) {
    var n;
    for (n = e; n && n.nodeType === 1; n = n.parentNode) {
      if (n.hidden || n.inert || (n.hasAttribute && n.hasAttribute('inert'))) return true;
      if (n.classList && (n.classList.contains('is-leaving') || n.classList.contains('pz-ghost'))) return true;
      if (n !== e && n.getAttribute && n.getAttribute('aria-hidden') === 'true') return true;
    }
    return false;
  }
  function seenFirst(root, sels) {
    var i, j, all, e;
    if (!root || !root.querySelectorAll) return null;
    for (i = 0; i < sels.length; i++) {
      all = safe(function () { return root.querySelectorAll(sels[i]); }, []) || [];
      for (j = 0; j < all.length; j++) {
        e = all[j];
        if (e && !e.disabled && !gone(e) && safe(function () { var b = e.getBoundingClientRect(); return b.width > 0 || b.height > 0; }, true)) return { el: e, key: sels[i] };
      }
    }
    return null;
  }
  function clockCall(d, sel) {
    var id = safe(function () { var nc = d.getElementById('nightclock'); return nc && !nc.hidden ? nc.querySelector(sel || '.ck-call') : null; }, null);
    return id ? { el: id, key: fk(id.getAttribute('data-fk')) } : null;
  }
  /* waiting for the show (WAIT): inside the notebook, its DATES page once (it counts the nights); then the clock's SKIP
   * AHEAD when it has one, else CALL IT A NIGHT */
  function waitSpot(d, cur, r) {
    var at;
    if (cur.step === 'WAIT' && NOTEBOOK[r] && mem.dates !== cur.showId) {
      if (seenFirst(d, [tut('nb-tab', 'dates') + '[aria-selected="true"]', tut('nb-tab', 'dates') + '.is-on'])) mem.dates = cur.showId;
      else if ((at = seenFirst(d, [tut('nb-tab', 'dates')]))) return at;
    }
    return (cur.step === 'WAIT' || cur.step === 'DOOR' ? clockCall(d, '.ck-skip') : null) || clockCall(d);
  }

  /* spot(cur, route): the element to point at now -> { el, key } or null */
  function spot(cur, r) {
    var d = doc(), desk = d && d.getElementById ? d.getElementById('desk') : null, main = d && d.getElementById ? d.getElementById('main') : null,
        t = cur.target, id, at, wait = t === 'lamp';
    if (!d) return null;
    /* a desk object just brought out (its note is up): the tape on it */
    if (cur.obj && r === 'desk') return first(desk, ['.dk-hit[data-obj="' + cur.obj + '"]']);
    /* the clock lesson: the pinned night clock itself (its ruler of hours), whatever is on screen */
    if (t === 'clock') {
      id = safe(function () {
        var nc = d.getElementById('nightclock'), shown = function (e) { var b = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; return !!e && (!b || b.width > 0); };
        if (!nc || nc.hidden) return null;
        return [nc.querySelector('.ck-ruler'), nc.querySelector('.ck-top'), nc.querySelector('.ck-slip'), nc].filter(shown)[0] || nc;
      }, null);
      return id ? { el: id, key: 'clock' } : null;
    }
    /* waiting is SKIP AHEAD or CALL IT A NIGHT, on the pinned clock, whatever is on screen (js/ui/nightclock.js) */
    if (wait) return waitSpot(d, cur, r);
    /* the thing to press, wherever it is drawn (a close-up, the to-do list over the desk, the night screen) */
    at = seenFirst(d, tutSels(cur));
    if (at) return at;
    if (r === 'desk') {
      if (t === 'night') return clockCall(d);                    // go play the night: the clock's button does it
      id = targetOf(cur);
      return id ? first(desk, ['.dk-hit[data-obj="' + id + '"]']) : null;
    }
    /* the door is played, not skipped: the tape goes on a choice when one is up and nowhere while the night plays itself
     * (it used to fall back to SKIP TO SETTLE, which taught a first-time player to skip their own first show) */
    if (r === 'night') return first(main, cur.step === 'DOOR' ? ['.nt-tab' + fk('opt-0')] : cur.step === 'SETTLE' ? ['.nt-tab' + fk('opt-0'), fk('skip')] : [fk('leave')]);
    /* on the screen where it is done but nothing to point at yet (drawing, or a choice of the player's): no tape */
    if ((' ' + (HOME[cur.step] || '') + ' ').indexOf(' ' + r + ' ') >= 0) return null;
    return first(main, ['.cu-down', fk('back')]);
  }

  var tapeEl = null, tapeFor = null, tapedEl = null, queued = false;
  var TW = 134, TH = 55;                    // the tape, in phone units (css/story.css .sy-tape; x SB.UI.unit() * 1.25 for px)

  function untape() {
    if (tapedEl && tapedEl.removeAttribute) tapedEl.removeAttribute('data-taped');
    tapedEl = null;
  }
  function dropTape() {
    untape();
    if (tapeEl && tapeEl.parentNode) tapeEl.parentNode.removeChild(tapeEl);
    tapeEl = null; tapeFor = null;
    coachPlace();
  }
  function scroller(el) {
    var n = el && el.parentNode, cs;
    while (n && n.nodeType === 1 && n !== doc().body) {
      cs = safe(function () { return getComputedStyle(n); }, null);
      if (cs && /(auto|scroll)/.test(String(cs.overflowY || '')) && n.scrollHeight > n.clientHeight + 4) return n;
      n = n.parentNode;
    }
    return null;
  }
  /* put the tape by the element: over its top right corner, the arrow pointing down into it; on the other corner
   * when that would leave the window; flat against the edge of a scrolling page when the element is off it */
  function position(el, fresh) {
    /* the tape is 134 x 55 phone units (css/story.css .sy-tape): every distance here is in those units, times k px */
    var k = SB.UI.unit ? SB.UI.unit() * 1.25 : 1, tw = TW * k, th = TH * k,
        W = SB.viewport.w() || 1280, H = SB.viewport.h() || 800,
        r = safe(function () { return el.getBoundingClientRect(); }, null), sc, c, x, y, rot, top = 0, bot = H, pad = 6 * k, hw = tw / 2 + 4 * k, hh = tw / 2 * 0.5 + th / 2;
    if (!r || !tapeEl) return;
    sc = scroller(el);
    c = sc ? safe(function () { return sc.getBoundingClientRect(); }, null) : null;
    if (c) { top = Math.max(0, c.top); bot = Math.min(H, c.bottom); }
    /* newly pointed at and off the page: bring it up, once */
    if (fresh && sc && (r.bottom < top + 10 * k || r.top > bot - 10 * k) && el.scrollIntoView) {
      safe(function () { el.scrollIntoView({ block: 'center', inline: 'nearest' }); }, null);
      r = safe(function () { return el.getBoundingClientRect(); }, r) || r;
    }
    x = r.left + r.width / 2;
    if (r.bottom < top + 10 * k) { y = top + 36 * k; rot = -90; hw = th / 2 + 4 * k; hh = tw / 2; }
    else if (r.top > bot - 10 * k) { y = bot - 40 * k; rot = 90; hw = th / 2 + 4 * k; hh = tw / 2; }
    else if (el.getAttribute && el.getAttribute('data-tape') === 'side') {
      /* a thing with words right above it, which the corner tape would cover: beside it, level with it, pointing straight
       * in; no room beside it, then under its right corner, pointing up into it */
      if (r.right + tw + 8 * k < W - pad) { x = r.right + tw * 0.31 + 4 * k; y = r.top + r.height / 2; rot = 180; hh = th / 2 + 4 * k; }
      else { x = r.right - 10 * k; y = r.bottom + th * 0.4; rot = 210; }
    }
    else if (el.getAttribute && el.getAttribute('data-tape') === 'left' && r.left - tw - 8 * k > pad) {
      /* words above it and to its right (a night decision's first answer): in from the left, level with its top;
       * no room there, then off the corner as usual */
      x = r.left - tw / 2 - 4 * k; y = r.top + th * 0.5; rot = 0; hh = th / 2 + 4 * k;
    }
    else {
      /* off the corner, so only the arrow's tip touches the thing and its label stays readable */
      x = r.right + tw * 0.42; y = r.top - th * 0.55; rot = 150;
      if (r.width > 260 * k) x = r.right - 40 * k;                  // a wide thing: sit on it, not past it
      if (x + hw > W - pad) { x = (r.width > 260 * k ? r.left + 40 * k : r.left - tw * 0.42); rot = 30; }
      if (y - hh < pad) { y = r.bottom + th * 0.55; rot = rot === 150 ? 210 : -30; }
    }
    x = Math.max(pad + hw, Math.min(W - pad - hw, x));
    y = Math.max(pad + hh, Math.min(H - pad - hh, y));
    tapeEl.style.left = Math.round(x - tw / 2) + 'px';
    tapeEl.style.top = Math.round(y - th / 2) + 'px';
    if (tapeEl.style.setProperty) tapeEl.style.setProperty('--tr', rot + 'deg');
    coachPlace();
  }

  /* THE COACH (user 2026-12-01: the walkthrough's words were a small strip in the corner; "create a new element that is
   * over the screen", the way games teach): a walkthrough line is a big card over the screen, set beside the thing it is
   * about, and the screen goes dark around that thing (a spotlight, the tape still pointing in). A line to read (GOT IT)
   * holds the screen until GOT IT; a line to do leaves the spotlit thing and everything else pressable. The standing
   * NEXT reminder stays the small strip in the frame's corner. */
  var dimEl = null;
  /* WALKTHROUGH as a ransom note: each letter cut from something different (css/coach.css .wt-ransom) */
  function ransom(word) {
    return h('div', { class: 'wt-ransom', aria: { hidden: 'true' } }, String(word).split('').map(function (ch, i) {
      return h('span', { class: 'wt-l wt-l' + (i % 6), text: ch });
    }));
  }
  SB.UI.ransom = ransom;
  /* the clock lesson waits for the desk's frame tour, which teaches the clock and then ends the lesson (js/ui/tour.js
   * deskDone; user 2026-12-01: "just the ui then the phone") */
  function tourFirst() {
    var s = SB.UI.game ? SB.UI.game() : null, T = SB.UI.tour;
    if (!s || !T || !T.seen || (T.off && T.off()) || T.seen('desk')) return false;
    return safe(function () { var c = SB.Tutorial.current(s); return !!c && c.step === 'TIME'; }, false);
  }
  function coachy(m, w) { return !!m && !m.fixed && !!w && w.kind !== 'next'; }
  function coachPlace() {
    var d = doc(), c = stripEl && stripEl.id === 'sy-coach' ? stripEl : null, t = c && tapedEl && tapedEl.isConnected !== false ? tapedEl : null,
        read = !!(c && c.classList.contains('sy-coach--read')), W, H, u, r, cw, ch, gap, pad, x, y, room, hole, tw;
    if (!d || !d.body) return;
    /* a card, a cutscene or a tour is over the screen: the coach waits under it, out of sight, and comes back after */
    if (c) c.classList.toggle('is-waiting', !clear_() || tourFirst());
    if (c && c.classList.contains('is-waiting')) c = null;
    if (!c || (!t && !read)) { if (dimEl && dimEl.parentNode) dimEl.parentNode.removeChild(dimEl); dimEl = null; }
    if (!c) return;
    W = SB.viewport.w() || 1280; H = SB.viewport.h() || 800; u = (SB.UI.unit && SB.UI.unit()) || 1;
    /* a part of the night clock (its ruler, its button) lights the whole clock (user 2026-12-01); the tape still points at the part */
    if (t && t.closest) t = safe(function () { return t.closest('#nightclock'); }, null) || t;
    r = t ? safe(function () { return t.getBoundingClientRect(); }, null) : null;
    if (r && !(r.width > 0 || r.height > 0)) r = null;
    if (r || read) {
      if (!dimEl || !dimEl.parentNode) { dimEl = h('div', { class: 'sy-dim', aria: { hidden: 'true' } }, [h('span', { class: 'sy-hole' })]); d.body.appendChild(dimEl); }
      dimEl.classList.toggle('is-holding', read);
      hole = dimEl.firstChild;
      if (r) { pad = 8 * u; hole.style.display = ''; hole.style.left = Math.round(r.left - pad) + 'px'; hole.style.top = Math.round(r.top - pad) + 'px'; hole.style.width = Math.round(r.width + pad * 2) + 'px'; hole.style.height = Math.round(r.height + pad * 2) + 'px'; }
      else { hole.style.display = 'block'; hole.style.left = '50%'; hole.style.top = '50%'; hole.style.width = '0px'; hole.style.height = '0px'; }
    }
    cw = c.offsetWidth || 500; ch = c.offsetHeight || 200; gap = 28 * u; pad = 14 * u; tw = TW * u * 1.25;
    /* the middle of the screen (user 2026-12-01: "what if the walkthrough thing stayed center on screen"); only when that
       would cover the thing does it slide up or down, clear of it and of the arrow on its corner, still centred across */
    x = (W - cw) / 2; y = (H - ch) / 2;
    if (r) {
      var clr = gap + tw * 0.45, l = r.left - gap, rt = r.right + tw * 0.5 + gap, tp = r.top - clr, bt = r.bottom + clr;
      if (x < rt && x + cw > l && y < bt && y + ch > tp) {
        room = { below: H - bt, above: tp };
        if (room.above >= ch + pad + 34 * u && room.above >= room.below) y = tp - ch;
        else if (room.below >= ch + pad) y = bt;
        else if (room.above >= ch + pad + 34 * u) y = tp - ch;
        else x = r.left + r.width / 2 < W / 2 ? Math.max(rt, W - cw - pad) : Math.min(l - cw, pad);   // no room over or under: the far side
      }
    }
    /* the ransom-note WALKTHROUGH sticks up above the card (css/coach.css .wt-ransom): keep it inside the window */
    x = Math.max(pad, Math.min(W - cw - pad, x)); y = Math.max(pad + 34 * u, Math.min(H - ch - pad, y));
    c.style.left = Math.round(x) + 'px'; c.style.top = Math.round(y) + 'px';
  }

  /* a card's dim that is peeling off (SB.Finish, .is-leaving) is already gone as far as the tape is concerned */
  /* the to-do list is a card over the desk, and a place the walkthrough sends the player: its scrim does not hide the tape */
  function clear_() {
    var d = doc(), sc = d && d.querySelectorAll ? d.querySelectorAll('.sb-scrim:not(.is-leaving)') : [], i;
    if (busy || playingCut() || touring()) return false;
    for (i = 0; i < sc.length; i++) if (!(sc[i].querySelector && sc[i].querySelector('.ev-card'))) return false;
    return true;
  }

  /* point the tape at what spot() finds (or take it away) */
  function placeTape(cur, r) {
    stick(cur && clear_() && !tourFirst() ? spot(cur, r) : null, cur ? cur.step : '', r);
  }
  function stick(at, step, r) {
    var d = doc(), key, fresh;
    if (!at || !d || !d.body) { dropTape(); return; }
    key = step + '|' + r + '|' + at.key;
    if (!tapeEl || tapeFor !== key || !tapeEl.parentNode) {
      dropTape();
      tapeEl = h('span', { class: 'sy-tape', aria: { hidden: 'true' }, data: { 'for': r === 'desk' ? String(at.el.getAttribute('data-obj') || '') : at.key, step: step, route: r || '' }, html: tapeSvg(at.key) });
      d.body.appendChild(tapeEl);
      tapeFor = key;
    }
    fresh = tapedEl !== at.el;
    if (fresh) { untape(); tapedEl = at.el; at.el.setAttribute('data-taped', step); }
    position(at.el, fresh);
  }

  /* the way in (js/ui/screens/start.js): no career yet, so no texts; a setup screen hands over a function that says
   * which of its own things to press next, and the same tape points at it. point(null) when the screen goes. */
  var preAt = null;
  function preSpot() {
    var el = preAt && clear_() ? safe(preAt, null) : null;
    return el && el.isConnected !== false && !el.disabled ? { el: el, key: 'setup:' + String((el.getAttribute && el.getAttribute('data-fk')) || el.className || '') } : null;
  }
  function point(fn) {
    preAt = typeof fn === 'function' ? fn : null;
    if (!preAt) dropTape(); else soon();
  }

  /* the screen under the tape changed without an act (a view inside a close-up, a scroll): look again */
  function retape() {
    var s = SB.UI.game ? SB.UI.game() : null, cur;
    queued = false;
    if (preAt) { stick(preSpot(), 'SETUP', route()); return; }
    if (!s) { dropTape(); return; }
    /* the view changed without an act (a message opened on the phone, the tape onto a put-down tag): the tape and the
     * strip's words both follow it */
    if (busy || pumping) { cur = safe(function () { return SB.Tutorial.current(s); }, null); placeTape(cur, route()); return; }
    guide(s);
  }
  function soon() {
    if (queued) return;
    queued = true;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(retape); else retape();
  }
  /* SB.UI.story.retape: a tour that has just come up takes the tape down at once (waiting a frame left it showing under
   * the tour's first card); anything else looks again on the next frame */
  function retapeSoon() { if (touring()) dropTape(); soon(); }
  function listen() {
    var d = doc(), mo;
    if (!d || !d.addEventListener) return;
    ['click', 'keyup', 'change', 'input'].forEach(function (ev) { d.addEventListener(ev, function () { queued = false; retape(); soon(); }); });
    /* a tap on the night clock while the clock lesson points at it (not on its buttons, which do what they say) */
    d.addEventListener('click', function (e) {
      var nc = d.getElementById ? d.getElementById('nightclock') : null, s = SB.UI.game ? SB.UI.game() : null, cur;
      if (!s || !nc || !e || !e.target || !nc.contains(e.target) || (e.target.closest && e.target.closest('button'))) return;
      cur = safe(function () { return SB.Tutorial.current(s); }, null);
      if (cur && cur.step === 'TIME') ackClock();
    });
    d.addEventListener('scroll', function () { if (tapeEl && tapedEl) position(tapedEl); }, true);
    /* a thing that slaps or slides into place moves out from under the tape: put it back once it lands */
    /* but not the thing's own hover lift: hovered, the YOUR SHOW GOES HERE flyer straightens and its box changes shape,
       and the tape jumped to its top corner under the mixtape (user 2026-12-01). It is put back when the lift drops. */
    ['animationend', 'transitionend'].forEach(function (ev) {
      d.addEventListener(ev, function () {
        if (!tapeEl || !tapedEl) return;
        if (safe(function () { return tapedEl.matches(':hover, :focus-visible'); }, false)) return;
        position(tapedEl);
      }, true);
    });
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', soon);
    if (typeof MutationObserver === 'function') {
      mo = new MutationObserver(function () { if (!tapedEl || !tapedEl.isConnected || !tapeEl) soon(); });
      ['main', 'desk'].forEach(function (id) { var e = d.getElementById && d.getElementById(id); if (e) safe(function () { mo.observe(e, { childList: true, subtree: true }); }, null); });
      /* Something laid over the whole page went away: a cutscene (the lights-out after CALL IT A NIGHT plays over the act,
       * so the act's own pump found it playing and hid the strip and the tape), the overnight slip, a card. Nothing else
       * would pump again until the player opened something, so the desk came back with no strip and no tape (bug,
       * 2026-11-28). Our own strip, tape and patch card do not count. */
      if (d.body) safe(function () {
        new MutationObserver(function (list) {
          var i, j, n;
          for (i = 0; i < list.length; i++) for (j = 0; j < list[i].removedNodes.length; j++) {
            n = list[i].removedNodes[j];
            if (n && n.nodeType === 1 && n !== stripEl && n !== tapeEl && n !== cardEl && !(n.classList && (n.classList.contains('sy-strip') || n.classList.contains('sy-tape') || n.classList.contains('sy-card') || n.classList.contains('sy-card-leaving')))) { pumpSoon(); return; }
          }
        }).observe(d.body, { childList: true });
      }, null);
    }
  }

  /* one beat of the clock lesson was read (GOT IT, or a tap on the clock it points at): the next beat, then the phone */
  function ackClock() {
    var s = SB.UI.game ? SB.UI.game() : null;
    if (!s) return;
    SB.UI.act(function (st) { SB.Tutorial.notify(st, 'TIME', null); return { ok: true }; });
  }
  /* GOT IT on a strip that has one: the clock's beats go on; a desk object's note is marked read */
  function ack(m) {
    if (m && m.ok === 'DESKNEW') { mem.dismissed = null; hideStrip(); if (m.once && SB.UI.game()) SB.UI.act(function (st) { SB.Chapters.markSeen(st, m.once); return { ok: true }; }); return; }
    ackClock();
  }
  function hideStrip() { if (stripEl && stripEl.parentNode) stripEl.parentNode.removeChild(stripEl); stripEl = null; cornerHide(); band(false); coachPlace(); }

  function putAway(s, m) {
    mem.dismissed = m.key + '|' + m.list.length;
    hideStrip();
    if (m.once && SB.UI.game() === s) SB.UI.act(function (st) { SB.Chapters.markSeen(st, m.once); return { ok: true }; });
  }

  /* "First put this down" says which thing: "Close the Carport's card first, top right." (fix-list 1.13) */
  function closeFirst(m) {
    var r = route(), s = SB.UI.game(), sid = (m && m.cur && m.cur.showId) || null, sh = s && sid && s.shows ? s.shows[sid] : null, room, thing;
    if (r === 'show' || r === 'bill') {
      room = sh && sh.roomId && s.rooms && s.rooms[sh.roomId] ? s.rooms[sh.roomId].name : '';
      return room ? L('closeCard', { room: room }) : L('closeThing', { thing: L('thing.show') });
    }
    if (r === 'close') return L('closeWeek');
    thing = SB.text.has('ui.story.thing.' + r) ? L('thing.' + r) : '';
    return thing ? L('closeThing', { thing: thing }) : L('downFirst');
  }

  /* what the strip says: the one line (what to do now; the why is one press away on its "why?", spec 14), with "put
   * this down first" in front when the tape is on a close-up's put-down tag */
  function stripWords(m) {
    var last = m.list[m.list.length - 1], t = last.text;
    if (tapedEl && tapedEl.classList && tapedEl.classList.contains('cu-down')) t = closeFirst(m) + ' ' + t;
    else if (tapedEl && tapedEl.getAttribute && tapedEl.getAttribute('data-fk') === 'leave' && route() === 'night') t = L('leaveFirst') + ' ' + t;
    return { text: t, kind: last.kind };
  }
  /* the strip gets its own band at the bottom: close-ups, the night and toasts make room for it (css/story.css) */
  /* The strip's height is read by a ResizeObserver, after the browser has laid the page out anyway: reading it here, on
     every look at the game, made the browser lay the whole page out again each time (the slowest thing on a phone). */
  var bandRO = null, bandFor = null;
  function bandHeight(el) {
    /* its height plus its gap from the bottom (layout sizes: the slide-in animation does not count) */
    return Math.round((el.offsetHeight || 60) + (parseFloat(safe(function () { return getComputedStyle(el).bottom; }, '14')) || 14) + 12);
  }
  function band(on) {
    var d = doc(), b = d && d.body;
    if (!b) return;
    if (on && stripEl && stripEl.id === 'sy-coach') {
      coachPlace();
      if (!cornerEl) {
        if (bandRO && bandFor) { try { bandRO.unobserve(bandFor); } catch (e) { /* fine */ } }
        bandFor = null;
        bandSet(b, false, 0);
        return;
      }
    }
    var bandEl = stripEl && stripEl.id === 'sy-coach' ? cornerEl : stripEl;
    if (!on || !stripEl) {
      if (bandRO && bandFor) { try { bandRO.unobserve(bandFor); } catch (e) { /* fine */ } }
      bandFor = null;
      bandSet(b, false, 0);
      return;
    }
    if (typeof ResizeObserver === 'function') {
      if (bandFor === bandEl) return;                       // already watched: the observer keeps the band right
      if (!bandRO) bandRO = new ResizeObserver(function () { var el = bandFor, bd = doc() && doc().body; if (el && el.isConnected && bd) bandSet(bd, true, bandHeight(el)); });
      if (bandFor) { try { bandRO.unobserve(bandFor); } catch (e) { /* fine */ } }
      bandFor = bandEl;
      bandRO.observe(bandEl);                               // reports its size once the next layout is done, before it is painted
      return;
    }
    bandSet(b, true, bandHeight(bandEl));
  }
  function bandSet(b, on, hgt) {
    if (b.classList.contains('sy-guiding') === !!on && b.getAttribute('data-sy-band') === String(hgt)) return;
    b.classList.toggle('sy-guiding', !!on);
    b.setAttribute('data-sy-band', String(hgt));
    if (b.style && b.style.setProperty) b.style.setProperty('--sy-band', 'calc(var(--u) * ' + (hgt / ((SB.UI.unit && SB.UI.unit()) || 1)).toFixed(1) + ')');
    if (typeof window !== 'undefined' && window.dispatchEvent) safe(function () { window.dispatchEvent(new Event('resize')); }, null);
  }
  /* a reminder's button: a route, or the to-do list on the desk (it is not a route: js/ui/evening.js) */
  function goTo(go) {
    if (go && go[0] === 'tonight') { if (route() !== 'desk') SB.UI.go('desk'); if (SB.UI.evening && SB.UI.evening.open) SB.UI.evening.open(); return; }
    if (go) SB.UI.go(go[0], go[1]); else SB.UI.go('inbox');
  }
  function showStrip(s, m, onDesk) {
    var d = doc(), w = stripWords(m), sig, open, x, kids, wb, tip, nextK, lblOpen, lblSay, go = m.go, tg = m.cur && m.cur.target;
    /* the button must open what the line is about, never the phone by default (round 3 recheck: "That's the craft mat. Flyers
     * get made there. Open the phone."): a note with a GOT IT is only read; a line about the to-do list opens the to-do list;
     * a line about any other desk thing is only read, its tape shows where it is */
    if (onDesk && !m.fixed) {
      if (m.ok) onDesk = false;
      else if (tg === 'tonight' && !go) go = ['tonight'];
      else if (tg && tg !== 'phone' && tg !== 'lamp') onDesk = false;
    }
    sig = m.key + '|' + m.list.length + '|' + w.text + '|' + (onDesk ? 1 : 0) + '|' + (go ? go[0] : '');
    if (!d || !d.body) return;
    if (stripEl && stripEl.getAttribute('data-sig') === sig && stripEl.parentNode) { band(true); return; }
    hideStrip();
    kids = [h('span', { class: 'sy-strip-from', text: String(m.from || '').toUpperCase() }), h('span', { class: 'sy-strip-text', text: w.text })];
    /* on the desk it is a button that picks up the phone; anywhere else it is only read */
    if (onDesk && m.fixed && !m.go) onDesk = false;
    /* the standing reminder reads "Next: ...", never "Text from next" (round 3, F24): it is nobody's text */
    nextK = w.kind === 'next';
    lblOpen = nextK ? (go && go[0] !== 'inbox' ? L('stripNextGo', { text: w.text }) : L('stripNextOpen', { text: w.text })) : (go && go[0] !== 'inbox' ? L('stripSay', { outgoing: m.from, text: w.text }) : L('stripOpen', { outgoing: m.from, text: w.text }));
    lblSay = nextK ? L('stripNextGo', { text: w.text }) : L('stripSay', { outgoing: m.from, text: w.text });
    open = onDesk ? h('button', { type: 'button', class: 'sy-strip-open pz-hl', aria: { label: lblOpen },
                                  on: { click: function () { goTo(go); } } }, kids)
                  : h('p', { class: 'sy-strip-open sy-strip-say', aria: { label: lblSay } }, kids);
    x = m.fixed ? null : h('button', { type: 'button', class: 'sy-strip-x pz-hl', aria: { label: L('dismiss') }, text: '×', on: { click: function () { putAway(s, m); } } });
    /* the clock lesson is read and then put away with its own GOT IT (or a tap on the clock it points at) */
    if (m.ok) x = h('button', { type: 'button', class: 'sy-strip-ok pz-hl', data: { fk: m.ok === 'TIME' ? 'clock-ok' : 'got-it' }, text: L('gotIt').toUpperCase(), on: { click: function () { ack(m); } } });
    /* hovered, the strip says one short thing it does not already say: what pressing it does (user 2026-11-24: not "the
       same thing in a box", and not "toooo much extra info"; the reasons stay behind "why?"). Read-only, no box. */
    tip = go ? L('stripGoTip') : L('stripPhoneTip');
    if (onDesk) open.setAttribute('data-tip', tip);
    else open.setAttribute('data-no-tip', '');
    stripEl = h('div', { class: 'sy-strip ' + (coachy(m, w) ? '' : 'pz-paper ') + 'sy-strip--' + w.kind + (onDesk ? ' sy-strip--desk' : '') + (coachy(m, w) ? ' sy-coach' + (m.ok ? ' sy-coach--read' : '') : ''), role: 'status', data: { sig: sig } }, x ? [open, x] : [open]);
    if (coachy(m, w)) { stripEl.id = 'sy-coach'; stripEl.insertBefore(ransom('WALKTHROUGH'), stripEl.firstChild); cornerShow(s); }
    /* the "why?" sits between the line and its put-away; what it unfolds goes on its own row under them */
    wb = m.cur ? whyOn(stripEl, m, m.list[m.list.length - 1], function () { band(true); }) : null;
    if (wb && x) stripEl.insertBefore(wb, x);
    d.body.appendChild(stripEl);
    if (stripEl.id !== 'sy-coach') cornerHide();
    else if (cornerEl) d.body.appendChild(cornerEl);              // after the coach: the coach is the first .sy-strip
    band(true);
  }
  /* while the coach is over the screen, the frame's corner keeps its own small strip: the standing NEXT reminder, read
   * only (it is part of the screen like the clock and the envelope, and the desk's tour introduces it) */
  var cornerEl = null;
  function cornerShow(s) {
    var n = safe(function () { return reminder(s); }, null), t = n && n.list && n.list[0] ? n.list[0].text : '';
    cornerHide();
    if (!t) return;
    cornerEl = h('div', { class: 'sy-strip pz-paper sy-strip--next sy-corner', role: 'status' }, [
      h('p', { class: 'sy-strip-open sy-strip-say', aria: { label: L('stripNextGo', { text: t }) }, data: { 'no-tip': '' } }, [
        h('span', { class: 'sy-strip-from', text: String(n.from || L('nextFrom')).toUpperCase() }), h('span', { class: 'sy-strip-text', text: t })])]);
  }
  function cornerHide() { if (cornerEl && cornerEl.parentNode) cornerEl.parentNode.removeChild(cornerEl); cornerEl = null; }

  /* stopping the walkthrough lives in Settings and the Esc menu (user 2026-11-24: "this should be in settings / esc
   * button"), not on the strip. canSkip(): the guided show is still being walked through. skipWalk(): stop it; after it
   * the strip is the plain reminder (the skip's one text is marked read). skipControl(cls): a small "skip the
   * walkthrough" that asks once in place, for the Esc menu (js/ui/pause.js). */
  function canSkip() {
    var s = SB.UI.game ? SB.UI.game() : null;
    return !!(s && safe(function () { return SB.Tutorial.current(s); }, null));
  }
  function outgoingName() {
    var s = SB.UI.game ? SB.UI.game() : null;
    return (s && safe(function () { return SB.Chapters.slots(s, 'tutorial').outgoing; }, '')) || 'Your friend';
  }
  function skipWalk() {
    if (!SB.UI.game()) return;
    SB.UI.act(function (st) {
      var r = SB.Tutorial.skip(st);
      safe(function () { SB.Chapters.markSeen(st, 'TUTORIAL_SKIP'); }, null);
      return r || { ok: true };
    });
    mem.dismissed = null; mem.nudged = null;
    dropTape(); hideStrip();
    guide(SB.UI.game());
  }
  function skipControl(cls, onDone) {
    var box = h('span', { class: 'sy-skipbox ' + (cls || '') });
    function link() {
      SB.UI.clear(box);
      box.classList.remove('is-asking');
      box.appendChild(h('button', { type: 'button', class: 'sy-skip-link pz-hl', data: { fk: 'tut-skip' }, text: L('skipLink'), on: { click: ask } }));
    }
    function ask() {
      var yes;
      SB.UI.clear(box);
      box.classList.add('is-asking');
      yes = h('button', { type: 'button', class: 'sy-skip-yes pz-hl', data: { fk: 'tut-skip-yes' }, text: L('skipYes'), on: { click: function () { skipWalk(); if (onDone) onDone(); } } });
      box.appendChild(h('span', { class: 'sy-skip-ask', text: L('skipAsk', { outgoing: outgoingName() }) }));
      box.appendChild(yes);
      box.appendChild(h('button', { type: 'button', class: 'sy-skip-no pz-hl', text: L('skipNo'), on: { click: link } }));
      if (yes.focus) safe(function () { yes.focus({ preventScroll: true }); }, null);
    }
    link();
    return box;
  }

  function armNudge(step) {
    if (mem.timer) { clearTimeout(mem.timer); mem.timer = null; }
    if (!step || typeof setTimeout !== 'function') return;
    mem.timer = setTimeout(function () {
      var s = SB.UI.game();
      mem.timer = null;
      if (!s || mem.step !== step || mem.nudged === step) return;
      mem.nudged = step; mem.dismissed = null;
      guide(s);
    }, NUDGE_MS);
  }

  /* the texts' strip on the desk and the tape on the thing to pick up next */
  /* each close-up gets a coach line about that screen itself, not about the step (fix-list 1.13): on the flyer desk, how to
   * finish the flyer; inside the phone, which button starts the show */
  function screenCoach(m, r) {
    var cur = m && m.cur, tx = '', out, list;
    if (!cur || !m.list.length || m.list[m.list.length - 1].kind !== 'how') return m;
    if (r === 'flyerdesk' && cur.stage === 'NAME') tx = L('coachNameSheet');
    else if (r === 'flyerdesk' && (cur.step === 'FLYER' || cur.stage === 'MAKE')) tx = L('coachFlyerDesk');
    else if (r === 'inbox' && cur.step === 'REQUEST') tx = L('coachInbox', { dow: cur.dow || '' });
    if (!tx) return m;
    list = m.list.slice();
    list[list.length - 1] = { text: tx, kind: 'how' };
    out = {}; Object.keys(m).forEach(function (k) { out[k] = m[k]; });
    out.list = list;
    return out;
  }

  /* a step finished by getting somewhere: the folder opened (FILES); the rating screens left for the feed or the desk
   * (RATINGS). The engine is told once; the act redraws, which guides again. -> true when it told the engine. */
  function reached(s, cur, r) {
    var ev = null;
    /* the rating screens count as read once they were up and then left (for the feed, the desk or the phone) */
    if (cur.step === 'RATINGS' && r === 'ratings') mem.rated = cur.showId;
    if (cur.step === 'FILES' && r === 'files') ev = 'FILES';
    else if (cur.step === 'RATINGS' && mem.rated === cur.showId && r !== 'ratings' && r !== 'night') ev = 'RATINGS';
    if (!ev || mem.reached === cur.step) return false;
    mem.reached = cur.step;
    SB.UI.act(function (st) { SB.Tutorial.notify(st, ev, null); return { ok: true }; });
    return true;
  }

  /* while a tour plays the strip and the tape wait; look again now and then until it is over (its own NEXT and SKIP
   * clicks already look again through listen()) */
  var tourTimer = null;
  function afterTour() {
    if (tourTimer || typeof setTimeout !== 'function') return;
    tourTimer = setTimeout(function () { tourTimer = null; if (touring()) afterTour(); else soon(); }, 400);
  }
  function guide(s) {
    /* the tape waits under a tour; the strip stays as it is (the desk's tour lights it: "what to do next") */
    if (touring()) { dropTape(); afterTour(); return; }
    var m = screenCoach(messages(s), route()), r = route(), cur = m && m.cur, d = doc(),
        /* the phone's list already shows the texts in full; inside a message it does not */
        dana = r === 'inbox' && d && d.querySelector ? d.querySelector('.sy-dana') : null,
        onPhone = !!(dana && safe(function () { var b = dana.getBoundingClientRect(); return b.height > 0 && b.bottom > 0 && b.top < (SB.viewport.h() || 800); }, false));
    if (cur && cur.opens && OBJ_ROUTE[cur.opens] && OBJ_ROUTE[cur.opens].indexOf(r) >= 0) mem.visited[cur.opens] = true;
    if (cur && reached(s, cur, r)) return;
    if (!m) { dropTape(); mem.step = null; mem.key = null; armNudge(null); standing(s, r); return; }
    if (mem.key !== m.key) { mem.key = m.key; mem.dismissed = null; }
    if (mem.step !== (m.step || m.key)) { mem.step = m.step || m.key; if (mem.nudged !== mem.step) mem.nudged = null; armNudge(cur ? mem.step : null); }
    /* the engine's own "you there?" (days left idle): show it once, and tell the engine it was shown */
    if (cur && cur.nudge && mem.nudged !== cur.step) {
      mem.nudged = cur.step; mem.dismissed = null;
      SB.UI.act(function (st) { SB.Tutorial.notify(st, 'NUDGED', null); return { ok: true }; });
    }
    /* the night is worked out at once and then played back: while it plays, settling up is not yet the next thing.
     * The strip waits (js/ui/screens/night.js marks the body while it plays back, and says when it is done) */
    if (r === 'night' && cur && (cur.step === 'SETTLE' || cur.step === 'CLOSEOUT') && d && d.body && d.body.classList.contains('nt-playing')) { dropTape(); hideStrip(); return; }
    placeTape(cur || null, r);
    /* a one-off line (the skip, the end) read on the phone is done once the phone goes down */
    if (m.once && mem.onPhone === m.once && r !== 'inbox') { mem.onPhone = null; putAway(s, m); return; }
    if (!SB.UI.game() || onPhone || busy || playingCut()) hideStrip();
    else if (mem.dismissed === m.key + '|' + m.list.length) standing(s, r);     // put away: the plain reminder stays
    else { mem.m = m; showStrip(s, m, r === 'desk'); }
  }
  /* the plain reminder, always up when nothing else is (not on the night screen, not over a cutscene) */
  function standing(s, r) {
    var n;
    if (!s || busy || playingCut() || touring() || r === 'night') { hideStrip(); return; }
    n = safe(function () { return reminder(s); }, null) || { key: 'NEXT:', from: L('nextFrom'), list: [{ text: s ? quietNight(s, typeof (s.clock || {}).day === 'number' ? s.clock.day : 0, null) : L('nxCalled'), kind: 'next' }], once: null, go: null, fixed: true, idle: true };
    /* on the card itself, "open its card" is already done */
    if (n && (r === 'show' || r === 'bill')) n.list[0].text = n.list[0].text.replace(/ Open its card( and [^.]*)?\./, function (m0, rest) { return rest ? ' ' + rest.slice(5, 6).toUpperCase() + rest.slice(6) + '.' : ''; });
    /* already on the phone: "pick up the phone" and "answer the message on the phone" would only repeat the screen (fix-list 1.13) */
    if (n && r === 'inbox') n.list[0].text = n.list[0].text.replace(/ Pick up the phone\./, '').replace(/^Answer the message on the phone\.$/, L('nxAnswerHere'));
    if (n) showStrip(s, n, r === 'desk'); else hideStrip();
  }

  /* ---------------------------------------------------------------- */
  /* patches: the card that lands on the desk                         */
  /* ---------------------------------------------------------------- */

  function patchWords(id) {
    var p = (story().patches && story().patches[id]) || {};
    return { name: p.name || String(id).replace(/_/g, ' '), card: p.card || '', hint: p.hint || '' };
  }
  function patchInfo(s, id) {
    var all = safe(function () { return SB.Patches.all(s); }, []) || [], i;
    for (i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return { id: id, kind: 'patch', hidden: false, earned: true };
  }
  /* the patch is drawn twice as large as its box: re-rastered finer on a big screen, always shown size --p wide */
  function sharp(cv, size) {
    if (cv && cv.style) { cv.style.width = 'calc(var(--p) * ' + size + ')'; cv.style.height = 'calc(var(--p) * ' + size + ')'; }
    return cv;
  }
  function patchRes() { var F = SB.Finish; return Math.max(1, F && F.res ? F.res() / 2 : 1); }
  function patchCanvas(p, w, size, flat) {
    return safe(function () { return SB.Scenes.patch(p.id, { name: w.name, kind: p.kind, earned: p.earned, hidden: p.hidden, size: Math.round(size * patchRes()), denim: flat ? false : undefined }); }, null);
  }

  var cardOff = null;
  function hideCard(peel) {
    var gone = cardEl, F = SB.Finish;
    cardEl = null; cardId = null;
    if (cardOff) { cardOff(); cardOff = null; }
    if (!gone || !gone.parentNode) return;
    if (peel && F && F.move && !(F.reduced && F.reduced())) { gone.inert = true; gone.classList.remove('sy-card'); gone.classList.add('sy-card-leaving', 'is-leaving'); F.move(gone, 'peel', { cue: 'tear', cueOpts: { gain: -12 }, done: function () { if (gone.parentNode) gone.parentNode.removeChild(gone); } }); }
    else gone.parentNode.removeChild(gone);
  }

  /* -> true when a card is on the desk */
  function showCard(s) {
    var d = doc(), id = safe(function () { return SB.Patches.nextToast(s); }, null), p, w, cv, btn, r, near = [];
    if (!id) { hideCard(); return false; }
    if (cardEl && cardId === id && cardEl.parentNode) return true;
    hideCard();
    if (!d || !d.body) return false;
    p = patchInfo(s, id); w = patchWords(id);
    p = { id: id, kind: p.kind, hidden: false, earned: true };
    cv = patchCanvas(p, w, 150); sharp(cv, 150);
    /* the hand-back after the first show: the two or three patches within reach, so there is something to aim at (round 3, F12) */
    if (id === 'DOORS_AT_8') near = (safe(function () { return SB.Patches.nearest(s, 3); }, []) || []).filter(function (x) { return x && x.text; }).slice(0, 3);
    r = SB.rng && SB.rng.make ? SB.rng.make('sy-card:' + id) : null;
    btn = h('button', { type: 'button', class: 'sy-card-go pz-paper pz-hl', text: L(p.kind === 'button' ? 'pin' : 'sew'), on: { click: function () {
      hideCard(true);
      if (SB.UI.game() === s) SB.UI.act(function (st) { return SB.Patches.toastShown(st, id); });
    } } });
    cardEl = h('div', { class: 'sy-card pz-paper', role: 'dialog', aria: { label: L('cardLabel', { name: w.name }) }, data: { patch: id } }, [
      h('span', { class: 'sy-card-pic' }, cv),
      h('div', { class: 'sy-card-words' }, [
        h('p', { class: 'sy-card-name', text: w.name }),
        w.card ? h('p', { class: 'sy-card-line', text: w.card }) : null,
        near.length ? h('div', { class: 'sy-card-near' }, [h('p', { class: 'sy-card-near-h', text: L('almost') })].concat(near.map(function (x) { return h('p', { class: 'sy-card-near-row', text: x.text }); }))) : null,
        btn
      ])
    ]);
    if (cardEl.style && cardEl.style.setProperty) {
      cardEl.style.setProperty('--tilt', (r ? r.range(-5, 5) : -3).toFixed(1) + 'deg');
      /* lands down by the jacket (where it gets sewn), clear of the phone, the shows and the money */
      cardEl.style.setProperty('--dx', 'calc(var(--u) * -416)'); cardEl.style.setProperty('--dy', 'calc(var(--u) * 220)');
    }
    cardId = id;
    d.body.appendChild(cardEl);
    /* The card is read and left behind, not waited on (round 4 recheck, R4: it stayed up all game over the to-do list). Presses go through it;
       the first press on anything else, a moment after it lands, files it on the jacket the same as its button. The press itself is not
       held: this runs after it (capture phase, then a timer). */
    (function (mine, born) {
      function away(e) {
        if (cardEl !== mine) return;
        if (Date.now() - born < 900) return;
        if (e && e.target && mine.contains && mine.contains(e.target)) return;
        if (typeof setTimeout !== 'function') return;
        setTimeout(function () {
          /* the press may have taken the player off the desk (a close-up, the phone): the pump already took the card down
             with no word, so it is filed all the same. Left in the queue it came back at every return to the desk, for days. */
          if (cardEl === mine || cardId === id) hideCard(true);
          if (SB.UI.game() === s) SB.UI.act(function (st) { return SB.Patches.toastShown(st, id); });
        }, 0);
      }
      if (d.addEventListener) { d.addEventListener('click', away, true); cardOff = function () { d.removeEventListener('click', away, true); }; }
    })(cardEl, Date.now());
    if (SB.Finish && SB.Finish.move) {
      SB.Finish.move(cardEl, 'slap', { cue: 'scrap', cueOpts: { gain: -6 } });
      SB.Finish.move(cardEl.querySelector('.sy-card-pic'), 'stamp', { delay: 260, cue: 'stamp', cueAt: 83, cueOpts: { gain: -6 } });
    }
    return true;
  }

  /* ---------------------------------------------------------------- */
  /* the box: chapters                                                 */
  /* ---------------------------------------------------------------- */

  function watchBtn(key, label) {
    var Kc = SB.UI.calKit;
    return h('button', { type: 'button', class: 'nb-open fx sy-watch', aria: { label: label }, data: { cutscene: key }, on: { click: function () { rewatch(key); } } },
             Kc && Kc.strip ? Kc.strip(label) : label);
  }

  /** chapters(state): the list for the notebook's CHAPTERS page. */
  function chapters(s) {
    var list = safe(function () { return SB.Chapters.list(s); }, []) || [], drops = safe(function () { return SB.Chapters.drops(s); }, []) || [], kids = [];
    drops = drops.filter(function (d) { return d.seen && cutscene(d.key); });
    if (!list.length && !drops.length) return h('p', { class: 'nb-pencil nb-empty', text: L('chaptersNone') });
    kids.push(h('ol', { class: 'sy-chapters' }, list.map(function (c) {
      var btns = c.cutscenes.filter(function (x) { return x.seen && cutscene(x.key); }).map(function (x) {
        return watchBtn(x.key, L(/_close$/.test(x.key) ? 'watchClose' : 'watchOpen'));
      });
      return h('li', { class: 'sy-chapter' + (c.closed !== null ? ' is-closed' : ''), data: { chapter: c.id } }, [
        h('h3', { class: 'sy-chapter-title', text: L('chapterN', { n: c.n, title: c.title || c.id.replace(/_/g, ' ').toLowerCase() }) }),
        c.line ? h('p', { class: 'sy-chapter-line', text: c.line }) : null,
        h('p', { class: 'sy-chapter-when nb-pencil', text: L('week', { n: (c.opened || 0) + 1 }) }),
        btns.length ? h('div', { class: 'sy-chapter-watch' }, btns) : null
      ]);
    })));
    if (drops.length) {
      kids.push(h('h3', { class: 'sy-chapter-title sy-kept', text: L('kept') }));
      kids.push(h('div', { class: 'sy-chapter-watch' }, drops.map(function (d) {
        var c = cutscene(d.key), sl = safe(function () { return SB.Chapters.slots(s, d.key); }, {});
        return watchBtn(d.key, safe(function () { return SB.text.render(String(c.title || d.key), sl, null); }, d.key));
      })));
    }
    return h('div', { class: 'sy-box' }, kids);
  }

  /* ---------------------------------------------------------------- */
  /* pump                                                              */
  /* ---------------------------------------------------------------- */

  /* ---------------------------------------------------------------- */
  /* welcome back: on Continue, where the game stands (fix-list 4.4)   */
  /* ---------------------------------------------------------------- */

  function agoWords(ms) {
    var m, hr, dy;
    if (typeof ms !== 'number' || !isFinite(ms)) return '';
    m = Math.floor((Date.now() - ms) / 60000);
    if (m < 1) return L('wbJustNow');
    if (m < 60) return L(m === 1 ? 'wbMin1' : 'wbMin', { n: m });
    hr = Math.floor(m / 60);
    if (hr < 24) return L(hr === 1 ? 'wbHour1' : 'wbHour', { n: hr });
    dy = Math.floor(hr / 24);
    return L(dy === 1 ? 'wbDay1' : 'wbDay', { n: dy });
  }
  /* one show, in steps: what is done, what is not (the same seven steps the booking card walks: room, deal, bands, sound, flyer, word out, night) */
  function stepsOf(s, sh) {
    var slots = (sh.bill && sh.bill.slots) || [], yes = slots.filter(function (x) { return x.confirmed; }).length, done = [], todo = [], v, tel = 0, telN = 0;
    (sh.roomId && sh.status === 'CONFIRMED' ? done : todo).push(L('wbRoom'));
    (slots.length >= 2 && yes >= slots.length ? done : todo).push(slots.length ? L('wbBands', { yes: yes, n: slots.length }) : L('wbBandsNone'));
    ((sh.crew && sh.crew.sound) ? done : todo).push(L('wbSound'));
    ((sh.promo && sh.promo.flyer) ? done : todo).push(L('wbFlyer'));
    v = safe(function () { return SB.Shows.view(s, sh.id); }, null);
    ((v && v.jobs) || []).forEach(function (j) { if (j.group === 'TELLING' && j.type !== 'MAKE_FLYER' && j.mode === 'HOURS' && !j.optional && !j.hidden && !j.covered && !j.more) { telN++; if (j.status === 'DONE') tel++; } });
    if (telN) (tel >= telN ? done : todo).push(L('wbPromo', { done: tel, n: telN }));
    return { done: done, todo: todo };
  }
  function welcomeBack(s, savedAt) {
    var day, list, kids = [], nx, close, st;
    if (!s || !s.clock || !SB.UI.card || playingCut()) return false;
    day = s.clock.day;
    list = (safe(function () { return SB.Shows.list(s, { status: ['DRAFT', 'CONFIRMED'], fromDay: day }); }, []) || [])
      .filter(function (x) { return !x.by || x.by === 'player'; }).sort(function (a, b) { return a.day - b.day; }).slice(0, 3);
    kids.push(h('h2', { class: 'sy-wb-head', text: L('wbHead') }));
    kids.push(h('p', { class: 'sy-wb-line', text: L('wbNight', { dow: SB.time.fmt(day, 'dow'), n: (s.clock.week || 0) + 1 }) + (agoWords(savedAt) ? ' ' + L('wbSaved', { ago: agoWords(savedAt) }) : '') }));
    if (!list.length) kids.push(h('p', { class: 'sy-wb-line', text: L('wbNoShows') }));
    list.forEach(function (sh) {
      var room = sh.roomId && s.rooms && s.rooms[sh.roomId] ? s.rooms[sh.roomId].name : L('wbNoRoom'), out = safe(function () { return SB.Week.daysTo(s, sh.day); }, sh.day - day);
      st = stepsOf(s, sh);
      kids.push(h('p', { class: 'sy-wb-show' }, [
        h('b', { text: SB.time.fmt(sh.day, 'short') + (sh.roomId && s.rooms && s.rooms[sh.roomId] ? ' at ' : ', ') + room + ', ' + (out <= 0 ? L('wbTonight') : out === 1 ? L('wbTomorrow') : L('wbDays', { n: out })) + '.' }),
        h('span', { text: ' ' + (st.done.length ? L('wbDone', { list: st.done.join(', ') }) : '') + (st.todo.length ? ' ' + L('wbTodo', { list: st.todo.join(', ') }) : '') })
      ]));
    });
    nx = safe(function () { return reminder(s); }, null);
    if (nx && nx.list && nx.list[0] && nx.list[0].text) kids.push(h('p', { class: 'sy-wb-next' }, [h('b', { text: L('wbNext') + ' ' }), nx.list[0].text]));
    kids.push(h('button', { type: 'button', class: 'sy-wb-go pz-paper pz-hl', text: L('wbGo'), on: { click: function () { if (close) close(); } } }));
    close = SB.UI.card(h('div', { class: 'sy-wb' }, kids), { label: L('wbHead') });
    return true;
  }

  var memGame = null;
  function clearAll() {
    dropTape(); hideStrip(); hideCard(); armNudge(null);
    mem.step = null; mem.key = null; mem.dismissed = null; mem.nudged = null; mem.stuck = null; mem.onPhone = null; mem.m = null;
    mem.reached = null; mem.rated = null; mem.visited = {};
  }

  /* pump once the page has settled (a removed overlay, the end of a tour) */
  var pumpQueued = false;
  function pumpSoon() {
    if (pumpQueued) return;
    pumpQueued = true;
    function go() { pumpQueued = false; if (!busy && !playingCut()) pump(); else soon(); }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go); else if (typeof setTimeout === 'function') setTimeout(go, 0); else go();
  }
  function pump() {
    var s = SB.UI.game(), r = route(), d = doc(), blocked;
    if (preAt) { hideStrip(); hideCard(); armNudge(null); soon(); return; }   // a setup screen is up: its own tape, nothing from a career
    if (!s) { clearAll(); return; }
    if (s !== memGame) { memGame = s; mem.reached = null; mem.rated = null; mem.visited = {}; }   // a new game or a loaded save
    if (pumping) return;
    pumping = true;
    try {
      /* never two at once, never in the middle of the night screen, never under an open card */
      blocked = busy || playingCut() || touring() || r === 'night' || !!(d && d.querySelector && d.querySelector('.sb-scrim'));
      if (!blocked && playNext(s)) return;
      if (r === 'night' && !busy && !playingCut() && !(d && d.querySelector && d.querySelector('.sb-scrim')) && playNext(s, true)) return;
      /* the patch card waits for the desk: never on the close-out's START WEEK (fix-list 0.7), the rating screens or the
         feed (spec 15 section 14), and never under a tour */
      if (r !== 'desk' || busy || playingCut() || touring()) hideCard(); else showCard(s);
      guide(s);
    } finally { pumping = false; }
  }

  listen();

  SB.UI.extend({ story: { closedLine: closedLine, reminder: reminder, quietNight: quietNight, firsts: firsts, canSkip: canSkip, skipWalk: skipWalk, skipControl: skipControl, outgoing: outgoingName, welcomeBack: welcomeBack, retape: retapeSoon, pump: pump, opening: opening, openingAsk: openingAsk, phone: phone, chapters: chapters, rewatch: rewatch, messages: messages, point: point,
                          busy: function () { return busy || playingCut(); } } });
})(SB);
