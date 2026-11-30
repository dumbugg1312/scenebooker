/* Scene Booker — js/ui/nightclock.js
 * SB.NightClock: tonight's clock, pinned to the same corner of every screen while a week is played (the desk and every
 * close-up), with the game's one CALL IT A NIGHT (user, 2026-11-21: "you should only be able to call it a night in one
 * place"). The tape deck, the calendar and the show card no longer call it a night: the deck, pressed at an evening,
 * nudges this clock. Close-ups make room for it at the stage's foot (css/clock.css, body.nc-on).
 *
 *   SB.NightClock.render(state, info)  redraw when what it says has changed. info: { full } (js/ui/app.js renderShell)
 *   SB.NightClock.preview(hours, el)   hatch on the ruler what a pointed-at button would take; 0 clears. el: that
 *                                      button, so a preview is dropped once its button is gone
 *   SB.NightClock.nudge()              shake it, say where a night is called, and put the keyboard on its button
 *                                      (the tape deck pressed at an evening)
 *   SB.NightClock.schedule(on)         open / close the work schedule card (the clock's SCHEDULE tab); no arg toggles
 * Calling it a night is SB.UI.lamp.pull() (js/ui/app.js), with 'sb-callnight' fired on the document just before and
 * just after it ({ at: 'before' | 'after' }), so the show card can ask to be picked up again next evening.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.nightclock = {
    region: 'Tonight', callNight: 'call it a night', toShow: 'go to the show',
    toShowSay: 'Go to the show: tonight is your show night, the doors are next',
    dayPost: 'post "tonight" first', dayPostSay: 'Post "tonight" for the show before you go: it takes {n}',
    callNightSay: 'Call it a night: the night plays out, answers come overnight, and the next evening is yours',
    playOn: 'play on', playOnSay: 'Play on: let the days run to the next evening', pause: 'pause', pauseSay: 'Pause the days running',
    closeWeek: 'close the week', toClose: 'the week is done', toCloseSay: 'The week is done: back to its page, where the next week starts', closeWeekSay: 'Close the week: see how it went and start the next one',
    overnight: 'Overnight', gotIt: 'got it', quiet: 'Nobody has answered yet. They answer when they answer.',
    stayUp: 'stay up 1 hr', stayUpSay: 'Stay up one more hour: you can do more tonight, and tomorrow starts a little more tired',
    stayUpHint: 'a little more tired', things: 'Open the list of things to do tonight',
    skipTo: 'Skip to {day}', skipSay: 'Skip ahead to {day}: nothing is due until then, and the nights in between play out right now',
    skipShow: 'Your show is {dow} {the}', skipWeekEnd: 'Skip to the end of the week',
    skipSayEnd: 'Skip to the end of the week: the nights in between play out right now and the week closes',
    callNightTip: 'Call it a night: you are done for today. Answers to your texts come in overnight and the next evening is yours.',
    weekDay: '{day}',
    still: 'Quiet night.', quietPools: 'quiet', flyerFilled: 'The bill is full, so you wrote the bands in on the flyer where it said TBA. Anything you print from now on has them.', onClock: 'Call it a night is on the clock.',
    YES: '{who} said yes.', NO: '{who} said no.', COUNTER: '{who} wrote back with a change. Answer them on the phone.',
    said: '{who}: “{text}”',
    /* a booker's word about a band you asked after: the sheet says which band it is about */
    saidAbout: '{who}, about {band}: “{text}”', aboutNone: '{who} wrote back about {band}.',
    /* the morning mail, one sheet for each answer (round 3, Q4, F2) */
    tally: '{n} of {of} in', neverWrote: '{who} never wrote back.', stampYes: 'yes', stampNo: 'no',
    guessNow: 'Crowd guess {lo0} to {hi0}, now {lo} to {hi}. Break-even {n0} paid, now {n}.',
    /* the card after a skip: a line for each night skipped, then where the show stands */
    recapHead: 'While you skipped', recapNothing: '{day}: a quiet night.', recapDay: '{day}: {lines}',
    recapStopped: 'It stopped on {dow}, before {stop}, because something came up.',
    recapShow: 'Your show is {dow}, in {n} {days}.', recapShowToday: 'Your show is tonight.', recapNoShow: 'No show on the books.',
    gone: 'The request from {who} is gone. They booked somewhere else.',
    goneUnseen: '{who} wrote you about a show and the message sat unopened. They booked somewhere else.', confirmed: '{date} at {room} is confirmed. The show is real.',
    more: '+{n} more on the phone',
    stillNot: 'You still haven\'t {thing}. Call it a night anyway?', stillYes: 'call it a night', stillNo: 'not yet',
    /* the work schedule, opened from the clock (user 2026-11-28): which days you work, so you know about tomorrow */
    sched: 'schedule', schedSay: 'Your work schedule for the week ahead', schedHead: 'work schedule',
    work: 'work {from}-{to}', off: 'off', today: 'today', tomorrow: 'tomorrow', show: 'show',
    tmrWork: 'Tomorrow you work {from} to {to}.', tmrOff: 'Tomorrow is a day off.',
    after: 'Booking waits till you\'re home from work.', close: 'close'
  };

  /* What a quiet night says instead of "nothing changed" (2.1): somebody you know, in their own words. Who is named in {who}:
   * the mentor, a room, or a band from this town. Twelve for each. A line is a string, or { text, needs } when it only makes
   * sense in some state of the game: needs 'ASK_OUT' = an ask of the player's is out and not answered (fix-list F14). */
  SB.Content.ui.nightclock.quietLines = {
    mentor: [
      '{who} texted: "A slow week is normal. My first month of booking I mostly sat around watching my phone not ring."',
      '{who} texted: "Go eat something that did not come out of a vending machine. The flyers will still be there tomorrow."',
      '{who} sent a photo of an old flyer taped inside their closet door and wrote: "I kept the flyer from every show I ever booked, and the first ones went up on nights when nothing was happening."',
      '{who} texted: "I always did my best thinking on the bus home from work. Anything you want to rework before tomorrow?"',
      { text: '{who} texted: "Nobody\'s written back yet? They\'re probably just busy, so I\'d give it a day or two before you follow up."', needs: 'ASK_OUT' },
      '{who} wrote: "I\'m at practice, so if you text me I won\'t see it until eleven. You\'re doing fine."',
      '{who} texted: "My first show had nine people and one of them was the sound guy, and I still wanted to do another."',
      '{who} wrote: "Put a pen next to your phone. Half of what I\'ve learned about booking I wrote on the back of a receipt."',
      '{who} texted: "Listen to a band you have not booked yet tonight. Pick one that has an actual recording out."',
      '{who} texted: "If a night is quiet, check that your flyer is hanging somewhere people actually walk past."',
      '{who} wrote: "Tuesdays are slow for everybody, so I always used mine to answer the messages I\'d been putting off."',
      '{who} texted: "Quick tip from my van days: always have a phone charger in the glove box. Other than that, I got nothing tonight."'
    ],
    host: [
      '{who} left a note on the door: "Took the trash out and swept up. The room is in decent shape if you need it."',
      '{who} sent a picture of the stage, freshly mopped, with no caption.',
      '{who} texted: "We had a band here last night who left their cables behind, so now we have a spare set if you need one."',
      '{who} posted that the heat is finally fixed, so the room will not be freezing for the next show.',
      '{who} wrote: "The neighbor stopped by to say hi, and it was a nice talk. No complaints so far."',
      '{who} texted: "Somebody dropped off a box of stickers for the merch table. They are actually kind of good."',
      '{who} left word at the bar: "Tell the booker we are not doing anything this weekend, so call if you want to ask about dates."',
      '{who} sent a text: "Got the new lock installed, so I will have a spare key cut for you this week."',
      '{who} wrote: "Quiet in here tonight. I fixed the loose wire on the PA while it was empty."',
      '{who} texted a thumbs up and a picture of the lights they replaced.',
      '{who} wrote: "Rain has been coming in by the back door, so I put down a rug and some buckets."',
      '{who} texted: "Slow night. Come by sometime and I will show you where the extension cords live."'
    ],
    band: [
      '{who} posted a clip from practice. The bass is way too loud in it, and they seem happy about that.',
      '{who} sent a text: "Sorry, the van is making a noise again. We are getting it looked at on Friday."',
      '{who} sent a photo of their new merch shirts, which are green and a little crooked.',
      '{who} wrote: "We wrote a new song on the porch tonight. It has three chords and a lot of yelling."',
      '{who} texted: "We have a day off from our jobs on Thursday, in case you hear about a spot."',
      '{who} posted a picture of the setlist, scratched out and rewritten twice.',
      '{who} sent a voice memo of someone laughing and a drum fill, and no explanation.',
      '{who} wrote: "Our singer lost their voice, so practice was mostly pizza."',
      '{who} texted: "Got the demo back from our friend. It sounds like a band, which is a relief."',
      '{who} sent a text: "Thanks for keeping us in mind. We are around if anything opens up."',
      '{who} wrote: "Somebody gave us a free amp and now we cannot get it up the stairs."',
      '{who} posted a photo from the thrift store. Somebody in the band bought a tambourine and nothing else.'
    ]
  };

  var el = null, key = null, info0 = {}, pv = { hours: 0, el: null }, nudging = null, sayEl = null, saying = null;
  var schedOpen = false, schedEl = null;

  /* ---- the work schedule: a SCHEDULE tab on the clock opens a small card with the week ahead's shifts ---- */
  function schedRows(s) { return safe(function () { return SB.Week.schedule(s, 7); }, []) || []; }
  function workWords() {
    var w = (SB.Config && SB.Config.WORK_HOURS) || { start: 9, end: 17 };
    return { from: SB.Clock.at(w.start), to: SB.Clock.at(w.end) };
  }
  function schedCard(s) {
    var rows = schedRows(s), ww = workWords(), tmr = rows[1];
    if (!rows.length) return null;
    return h('section', { class: 'nc-sched', id: 'nc-sched', role: 'dialog', aria: { label: L('schedHead') } }, [
      h('div', { class: 'nc-sched-top' }, [
        h('h2', { class: 'nc-sched-head', text: L('schedHead').toUpperCase() }),
        h('button', { type: 'button', class: 'nc-sched-x', aria: { label: L('close') }, text: '×', on: { click: function () { toggleSched(false); } } })
      ]),
      tmr ? h('p', { class: 'nc-sched-tmr', text: tmr.work ? L('tmrWork', ww) : L('tmrOff') }) : null,
      h('ol', { class: 'nc-sched-days' }, rows.map(function (r, i) {
        return h('li', { class: (r.today ? 'is-today' : '') + (r.work ? ' is-work' : ' is-off') }, [
          h('span', { class: 'nc-sched-day', text: SB.time.fmt(r.day, 'short').toUpperCase() }),
          h('span', { class: 'nc-sched-what', text: (r.work ? L('work', ww) : L('off')).toUpperCase() }),
          r.today || i === 1 || r.show ? h('span', { class: 'nc-sched-tag' + (r.show ? ' is-show' : ''),
                                                    text: (r.show ? L('show') : L(r.today ? 'today' : 'tomorrow')).toUpperCase() }) : null
        ]);
      })),
      h('p', { class: 'nc-sched-note', text: L('after') })
    ]);
  }
  function schedButton() {
    return h('button', { type: 'button', class: 'ck-schedbtn pz-hl' + (schedOpen ? ' is-on' : ''), data: { fk: 'schedule' },
                         aria: { label: L('schedSay'), expanded: schedOpen ? 'true' : 'false', controls: 'nc-sched' },
                         text: L('sched').toUpperCase(), on: { click: function () { toggleSched(); } } });
  }
  function dropSched() { if (schedEl && schedEl.parentNode) schedEl.parentNode.removeChild(schedEl); schedEl = null; }
  function putSched() {
    var s;
    dropSched();
    if (!schedOpen || !el || el.hidden) return;
    s = safe(function () { return SB.UI.game(); }, null);
    schedEl = s ? schedCard(s) : null;
    if (!schedEl) return;
    el.appendChild(schedEl);
    /* above the clock when it sits low on the screen, below it when it sits high (beside the phone) */
    safe(function () { var r = el.getBoundingClientRect(); schedEl.classList.toggle('is-below', r.top + r.height / 2 < (window.innerHeight || 0) / 2); }, null);
  }
  function toggleSched(on) {
    var b;
    schedOpen = on === undefined ? !schedOpen : !!on;
    putSched();
    b = el && el.querySelector ? el.querySelector('.ck-schedbtn') : null;
    if (b) { b.classList.toggle('is-on', schedOpen); b.setAttribute('aria-expanded', schedOpen ? 'true' : 'false'); if (!schedOpen && on === false && b.focus) b.focus(); }
  }

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function L(k, c) { return SB.text.label('ui.nightclock.' + k, c); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function doc() { return typeof document !== 'undefined' ? document : null; }
  function lampKey() { var l = safe(function () { return SB.UI.lamp.label(); }, null); return l ? l.key : ''; }
  function gone(e) { return !!e && e.isConnected === false; }

  function ensure() {
    var d = doc();
    if (el) return el;
    if (!d || !d.body || !SB.UI || !SB.UI.h) return null;
    el = h('section', { class: 'nc', id: 'nightclock', role: 'region', aria: { label: L('region') } });
    el.hidden = true;
    /* the folded clock opens on a tap of its strip (touch has no hover); the button inside still just presses */
    el.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      el.classList.toggle('is-open');
    });
    d.addEventListener('click', function (e) { if (el && !el.contains(e.target)) { el.classList.remove('is-open'); if (schedOpen) toggleSched(false); } }, true);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && schedOpen) { e.preventDefault(); e.stopPropagation(); toggleSched(false); } }, true);
    d.body.appendChild(el);
    return el;
  }

  /* ---- the morning mail: what came back while you slept, one torn sheet for each answer, shown once at the next evening ---- */
  var snap = null, slipEl = null, skipping = false;   // skipping: SKIP TO is mid-run; the slip waits for its last night
  var lander = null;                                   // the sheets still landing one after another (landing(), below)
  var GAP = 700;                                       // ms between one sheet landing and the next (move to config)
  var MAX = 6;                                         // sheets for answers on one card; the rest are counted (move to config)
  var EARLY = 450;                                     // ms after a card goes up that a press does not yet put it away (move to config)
  var STALE = 7;                                       // days a called night is still waiting for its evening before the snapshot is dropped
  var holdTimer = null;                                // looks again while something else (the lights-out) is over the screen
  function nameOf(s, id) {
    var m = [s.bands, s.people, s.rooms], i;
    /* a band that writes its name in lowercase is quoted, so "houses we left said yes" reads as a sentence; a room
     * ("the Fairfield Carport") is not */
    if (id && s.people && s.people[id] && s.people[id].first) return s.people[id].first;
    for (i = 0; i < m.length; i++) if (m[i] && id && m[i][id] && m[i][id].name) return i === 0 && /^[a-z]/.test(m[i][id].name) ? '“' + m[i][id].name + '”' : m[i][id].name;
    return '';
  }
  /* a show of the player's own that is still to come (or on tonight) */
  function ownLive(x, today) { return !!x && (!x.by || x.by === 'player') && (x.status === 'CONFIRMED' || x.status === 'DRAFT') && x.day >= today; }
  /* what the crowd guess and the break-even say about one show right now; null when the game cannot say.
   * hat: the door is by donation (or the band's share is the hat), where there is no break-even to move. */
  function readOf(s, id) {
    var x = s.shows && s.shows[id], g = safe(function () { return SB.Forecast.guess(s, id); }, null), b = safe(function () { return SB.Forecast.breakEven(s, id); }, null);
    if (!x || !g || !b || typeof g.lo !== 'number' || typeof g.hi !== 'number') return null;
    return { lo: Math.round(g.lo), hi: Math.round(g.hi), even: typeof b.even === 'number' ? Math.round(b.even) : null,
             hat: !!(b.hat || (x.door && x.door.donation)), day: x.day };
  }
  function readsOf(s) {
    var out = {};
    Object.keys(s.shows || {}).forEach(function (id) { var r = ownLive(s.shows[id], s.clock.day) ? readOf(s, id) : null; if (r) out[id] = r; });
    return out;
  }
  function takeSnap(s) {
    var shows = {};
    if (!s || !s.clock) return;
    Object.keys(s.shows || {}).forEach(function (k) { shows[k] = s.shows[k].status; });
    snap = { seed: s.seed, game: s, day: s.clock.day, shows: shows, reads: safe(function () { return readsOf(s); }, {}) || {},
             waiting: Object.keys(s.asks || {}).some(function (k) { var a = s.asks[k]; return !a.answer && a.status !== 'WITHDRAWN'; }) };
  }
  /* "Sierra: \"Sure, park on the street.\"": the first two sentences of what they wrote, at most 150 characters; '' when nothing was written */
  function quoteOf(who, text, band) {
    var t = String(text || '').replace(/\s+/g, ' ').trim(), m;
    if (!t || /^\(/.test(t)) return '';
    m = t.match(/^(.+?[.!?])(\s+.+?[.!?])?(\s|$)/);
    t = m ? (m[1] + (m[2] || '')).trim() : t;
    if (t.length > 150) t = t.slice(0, 147).replace(/\s+\S*$/, '') + '...';
    return band ? L('saidAbout', { who: who, band: band, text: t }) : L('said', { who: who, text: t });
  }
  /* the band a booker's answer is about (the ask-around of a request): its name, '' when the game cannot say */
  function aboutOf(s, a) {
    var id = a.requestId || (a.payload && a.payload.requestId), q = id && s.requests ? s.requests[id] : null;
    return a.kind === 'CONTACT_VET' && q && q.bandId ? nameOf(s, q.bandId) : '';
  }
  /* the band asks of one show: how many were asked (anything not taken back) and how many of those had said yes by the end of `day`.
   * The touring band's terms are a band ask too: it is on the bill when it says yes (verify a, 15: a tally that only counted the
   * local asks showed up on a no and on nothing else) */
  var BILL_ASK = { BAND_PLAY: true, TERMS: true };
  function tallyBase(s, showId, day) {
    var of = 0, yes = 0;
    Object.keys(s.asks || {}).forEach(function (k) {
      var a = s.asks[k];
      if (!a || !BILL_ASK[a.kind] || a.showId !== showId || a.status === 'WITHDRAWN') return;
      of++;
      if (a.answer && a.answer.status === 'YES' && a.answer.day != null && a.answer.day <= day) yes++;
    });
    return { yes: yes, of: of };
  }
  /* The sheets of the morning, in the order they land. Each is { k, t, stamp, tally, hot }:
   *   k 'said' (a reply in the sender's words), 'never' (a silence that ran out), 'note' (the room confirmed, the flyer filled, a
   *   request gone) or 'change' (the crowd guess and the break-even moved); t the words; stamp 'YES' | 'NO' | null; tally the
   *   running "2 of 3 in" of that show's band asks (the locals and the touring band's terms), on every sheet that is about a show
   *   with a band ask out; hot true when it is not good news.
   * The tally counts up as the sheets land: a yes is counted on its own sheet, a no is not. Every morning since the night was
   * called is here, earliest first (a lead of the weekday goes on each when they come from more than one morning). */
  function sheetsOf(s, sn) {
    var out = [], tallies = {}, today = s.clock.day, list = [], days = {}, many;
    Object.keys(s.asks || {}).forEach(function (k, i) {
      var a = s.asks[k], st = a.answer && a.answer.status;
      if (!a.answer || a.answer.day == null || a.answer.day <= sn.day || !(st === 'YES' || st === 'NO' || st === 'COUNTER')) return;
      list.push({ a: a, st: st, i: i });
    });
    /* every morning since the night was called, the earliest first (a show night or a skip can sit between the two evenings) */
    list.sort(function (x, y) { return (x.a.answer.day - y.a.answer.day) || (x.i - y.i); });
    list.forEach(function (x) { days[x.a.answer.day] = true; });
    many = Object.keys(days).length > 1;
    list.forEach(function (x) {
      var a = x.a, st = x.st, who = nameOf(s, a.toId), sheet, tl, lead = many ? SB.time.fmt(a.answer.day, 'dow') + ': ' : '', about = aboutOf(s, a);
      if (!who) return;
      /* a silence that ran out is its own line, with no stamp (F2); it still counts against the bill's tally */
      if (st === 'NO' && a.answer.why === 'NO_ANSWER') { sheet = { k: 'never', t: lead + L('neverWrote', { who: who }), stamp: null, tally: null, hot: true }; }
      /* the answer in the sender's own words, one or two sentences (fix-list 2.5); "X said yes." only when they wrote nothing.
       * What a booker on the route says about a band is news, not a yes or a no: no stamp (verify b, 14) */
      else sheet = { k: 'said', t: lead + (quoteOf(who, a.answer.text, about) || (about ? L('aboutNone', { who: who, band: about }) : L(st, { who: who }))), stamp: st === 'COUNTER' || a.kind === 'CONTACT_VET' ? null : st, tally: null, hot: st !== 'YES' && a.kind !== 'CONTACT_VET' };
      /* the running tally of the show's band asks goes on every sheet that is about that show: a yes counts on its own sheet, a no does not
       * (it used to sit only on the replies of the local bands, so the touring band's yes and the sound person's yes had none) */
      if (a.showId) {
        tl = tallies[a.showId] = tallies[a.showId] || tallyBase(s, a.showId, sn.day);
        if (st === 'YES' && BILL_ASK[a.kind] && sheet.k === 'said') tl.yes++;
        if (tl.of > 0) sheet.tally = L('tally', { n: Math.min(tl.yes, tl.of), of: tl.of });
      }
      out.push(sheet);
    });
    Object.keys(s.shows || {}).forEach(function (k) {
      var x = s.shows[k];
      if (x.status === 'CONFIRMED' && sn.shows[k] !== 'CONFIRMED')
        out.push({ k: 'note', t: L('confirmed', { date: SB.time.fmt(x.day, 'short'), room: nameOf(s, x.roomId) || '?' }), stamp: null, tally: null, hot: false });
      if (x.promo && x.promo.flyer && x.promo.flyer.filledDay != null && x.promo.flyer.filledDay > sn.day) out.push({ k: 'note', t: L('flyerFilled'), stamp: null, tally: null, hot: false });
    });
    Object.keys(s.requests || {}).forEach(function (k) {
      var q = s.requests[k], who;
      if (q.closedDay == null || q.closedDay <= sn.day || !(q.status === 'LAPSED' || q.status === 'IGNORED' || q.status === 'WITHDRAWN')) return;
      who = nameOf(s, q.bandId);
      if (who) out.push({ k: 'note', t: L(unopened(s, q) ? 'goneUnseen' : 'gone', { who: who }), stamp: null, tally: null, hot: true });
    });
    return out.concat(changeSheets(s, sn, today));
  }
  /* a request whose message was never opened: the phone holds a message about it and none of them was read (round 4, G30).
   * No message at all is not "unseen": the old line stands. */
  function unopened(s, q) {
    var list = ((s.mail && s.mail.messages) || []).filter(function (m) { return m && ((m.refs && m.refs.requestId === q.id) || (q.messageId && m.id === q.messageId)); });
    return list.length > 0 && !list.some(function (m) { return !!m.read; });
  }
  /* The last sheet: the crowd guess and the break-even of each of the player's live shows, when either moved while they slept.
   * Nothing for a show whose door is by donation (no break-even to move) or when both read the same as when the night was called. */
  function changeSheets(s, sn, today) {
    var ids = Object.keys(sn.reads || {}).filter(function (id) { return ownLive(s.shows && s.shows[id], today); }), out = [];
    ids.sort(function (x, y) { return sn.reads[x].day - sn.reads[y].day; });
    ids.forEach(function (id) {
      var a = sn.reads[id], b = readOf(s, id), t;
      if (!b || a.hat || b.hat || a.even === null || b.even === null) return;
      if (a.lo === b.lo && a.hi === b.hi && a.even === b.even) return;
      t = L('guessNow', { lo0: a.lo, hi0: a.hi, lo: b.lo, hi: b.hi, n0: a.even, n: b.even });
      if (ids.length > 1) t = SB.time.fmt(b.day, 'short') + ': ' + t;
      out.push({ k: 'change', t: t, stamp: null, tally: null, hot: false });
    });
    return out;
  }
  /* The sheets landing one at a time. n sheets; reveal(i, quick) puts sheet i on the card (quick: no move, no sound). The first lands
   * now, the rest every `gap` ms. press() puts every sheet that is still to come on the card at once; stop() drops the timer.
   * o: { gap, later(fn, ms) -> handle, cancel(handle) } (a test passes its own clock). -> { press, stop, left } */
  function landing(n, reveal, o) {
    var gap, later, cancel, at = 0, handle = null;
    o = o || {};
    gap = o.gap == null ? GAP : o.gap;
    later = o.later || function (fn, ms) { return setTimeout(fn, ms); };
    cancel = o.cancel || function (hd) { clearTimeout(hd); };
    function next() { handle = null; if (at >= n) return; reveal(at++, false); if (at < n) handle = later(next, gap); }
    function stop() { if (handle !== null) cancel(handle); handle = null; }
    function press() { stop(); while (at < n) reveal(at++, true); }
    next();
    return { press: press, stop: stop, left: function () { return n - at; } };
  }
  function dropSlip() {
    if (lander) { lander.stop(); lander = null; }
    if (slipEl && slipEl.parentNode) slipEl.parentNode.removeChild(slipEl);
    slipEl = null;
  }
  /* put a card first in the Tab order, not after the whole page (keyboard play, 0.9). The first press anywhere puts it away and still
   * does its own thing (fix-list 1.19), except while the sheets are landing: then the first press puts every sheet down at once. */
  function mountCard(card) {
    var d = doc(), born = Date.now();
    if (!d || !d.body) return;
    if (d.body.firstChild) d.body.insertBefore(card, d.body.firstChild); else d.body.appendChild(card);
    function away(e) {
      if (slipEl !== card) { d.removeEventListener('pointerdown', away, true); return; }
      if (Date.now() - born < EARLY) return;                  // the press that closed the lights-out or the last card is not for this one
      if (lander && lander.left() > 0) { lander.press(); return; }
      if (e && e.target && card.contains && card.contains(e.target)) return;
      d.removeEventListener('pointerdown', away, true);
      dropSlip();
    }
    if (d.addEventListener) d.addEventListener('pointerdown', away, true);
    /* Escape puts the card away first, before it opens the quick menu (while sheets land, it puts them all down first) */
    function esc(e) {
      if (slipEl !== card) { d.removeEventListener('keydown', esc, true); return; }
      if (e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation();
      if (lander && lander.left() > 0) { lander.press(); return; }
      d.removeEventListener('keydown', esc, true);
      dropSlip();
    }
    if (d.addEventListener) d.addEventListener('keydown', esc, true);
  }
  function sheetEl(x, i) {
    var kids = [h('p', { class: 'on-said', text: x.t })], el;
    if (x.stamp || x.tally) kids.push(h('div', { class: 'on-side' }, [
      x.stamp ? h('span', { class: 'on-stamp is-' + x.stamp.toLowerCase() + ' is-wait', text: L(x.stamp === 'YES' ? 'stampYes' : 'stampNo').toUpperCase() }) : null,
      x.tally ? h('span', { class: 'on-tally', text: x.tally }) : null]));
    el = h('li', { class: 'on-sheet pz-paper is-wait is-' + x.k + (x.hot ? ' is-hot' : '') }, kids);
    safe(function () { el.style.setProperty('--tilt', (i % 2 ? .7 : -.6) + 'deg'); }, null);
    return el;
  }
  function showSlip(sheets, waiting) {
    var d = doc(), list, main, more, ok, rest, els, quick;
    dropSlip();
    if (!d || !d.body) return;
    main = sheets.filter(function (x) { return x.k !== 'change'; });
    more = Math.max(0, main.length - MAX);
    sheets = main.slice(0, MAX).concat(sheets.filter(function (x) { return x.k === 'change'; }));
    if (!sheets.length) sheets = [{ k: 'note', t: L(waiting ? 'quiet' : 'still'), stamp: null, tally: null, hot: false }];
    els = sheets.map(sheetEl);
    rest = more ? h('li', { class: 'on-more is-wait', text: L('more', { n: more }) }) : null;
    ok = h('button', { type: 'button', class: 'on-ok pz-hl is-wait', text: L('gotIt').toUpperCase(), on: { click: dropSlip } });
    list = h('ol', { class: 'on-sheets' }, els.concat(rest ? [rest] : []));
    slipEl = h('section', { class: 'on-slip pz-paper', role: 'status', aria: { label: L('overnight') } }, [
      h('h2', { class: 'on-head', text: L('overnight') }), list, ok ]);
    quick = !SB.Finish || !SB.Finish.move || (SB.Finish.reduced && SB.Finish.reduced());
    lander = null;
    mountCard(slipEl);
    lander = landing(els.length, function (i, fast) {
      var el = els[i], st = el.querySelector ? el.querySelector('.on-stamp') : null, move = SB.Finish && SB.Finish.move;
      el.classList.remove('is-wait');
      if (st) st.classList.remove('is-wait');
      if (i === els.length - 1) { if (rest) rest.classList.remove('is-wait'); ok.classList.remove('is-wait'); }
      if (fast || quick || !move) return;
      /* the slap and the stamp the other screens use, with their own cues (js/audio/sfx.js: scrap, stamp) */
      move(el, 'slap', { cue: 'scrap', cueOpts: { gain: -6 } });
      if (st) move(st, 'stamp', { delay: 260, cue: 'stamp', cueAt: 83, cueOpts: { gain: -8 } });
    }, { gap: quick ? 0 : GAP });
    if (quick && lander) lander.press();                    // reduced motion: all of it at once, nothing slapped
    safe(function () { if (SB.Sfx && SB.Sfx.play && quick) SB.Sfx.play('scrap', { gain: -6 }); }, null);
  }
  /* Where the morning's mail stands, for the snapshot taken when the night was called (pure, for the tests):
   *   'none'   nothing was called, or the game is not the one that called it
   *   'stale'  a different game, or more than STALE days ago: it is dropped
   *   'early'  the evening it was taken on, or a screen with no evening on it: it waits
   *   'wait'   the evening is here but something is laid over the screen (the lights-out): it waits for that to go
   *   'ready'  the evening is open and clear: the sheets go up
   * o: { night: the evening is open and the clock is showing it, cutscene: something is playing over the screen } */
  function slipState(s, sn, o) {
    o = o || {};
    if (!sn || !s || !s.clock) return 'none';
    if (sn.seed !== s.seed || (sn.game && sn.game !== s)) return 'stale';
    if (s.clock.day - sn.day > STALE) return 'stale';
    if (s.clock.day <= sn.day || !o.night) return 'early';
    return o.cutscene ? 'wait' : 'ready';
  }
  function dropHold() { if (holdTimer && typeof clearTimeout === 'function') clearTimeout(holdTimer); holdTimer = null; }
  function cutUp() { return !!safe(function () { return SB.Cutscene && SB.Cutscene.playing && SB.Cutscene.playing(); }, false); }
  /* look again in a moment: the lights-out plays over the screen the evening opens on, and a slip put up under it would be gone
   * (or put away by the press that skips it) before anyone saw it (verify b: mornings with answers and no sheet) */
  function holdSlip() {
    if (holdTimer || typeof setTimeout !== 'function') return;
    holdTimer = setTimeout(function () {
      var g = safe(function () { return SB.UI.game(); }, null), t = null;
      holdTimer = null;
      if (!snap || !g) return;
      if (g.clock && g.clock.phase === 'PLAY' && !info0.full && SB.Clock && SB.Week) t = safe(function () { return SB.Week.tonight(g); }, null);
      checkSlip(g, t);
    }, 300);
  }
  function checkSlip(s, t) {
    var sn, sheets, st;
    if (skipping || !snap) return;
    st = slipState(s, snap, { night: !!t && lampKey() === 'night', cutscene: cutUp() });
    if (st === 'stale' || st === 'none') { snap = null; dropHold(); return; }
    if (st === 'wait') { holdSlip(); return; }
    if (st !== 'ready') return;
    dropHold();
    sn = snap; snap = null;
    sheets = safe(function () { return sheetsOf(s, sn); }, []) || [];
    if (!sheets.length) { sayOn(quietLine(s)); return; }  // nothing came back: one line on the clock, no card to click through (2.1)
    showSlip(sheets, sn.waiting);
  }

  /* an ask of the player's is out and has no answer yet */
  function asksOut(s) {
    return Object.keys((s && s.asks) || {}).some(function (k) { var a = s.asks[k]; return a && !a.answer && a.status !== 'WITHDRAWN'; });
  }
  /* the lines of one pool the game can say right now: a line tagged for a state the game is not in is left out */
  function quietPool(list, s) {
    var out = [], i, x, text, anyOut = asksOut(s);
    for (i = 0; i < list.length; i++) {
      x = list[i]; text = typeof x === 'string' ? x : (x && x.text) || '';
      if (!text || (x && x.needs === 'ASK_OUT' && !anyOut)) continue;
      out.push(text);
    }
    return out;
  }

  /* a quiet night: one line from the mentor, a room or a band from this town, picked by the seed and the day */
  function quietLine(s) {
    var pools = SB.Content.ui.nightclock.quietLines || {}, r = SB.rng.make('quiet:' + s.seed + ':' + s.clock.day), roles = [], who, k, list, men;
    men = safe(function () { return SB.Rungs.mentor(s); }, null);
    if (men && s.people && s.people[men] && s.people[men].first) roles.push(['mentor', s.people[men].first]);
    k = Object.keys(s.rooms || {}).filter(function (i) { return s.rooms[i] && s.rooms[i].name; });
    if (k.length) roles.push(['host', s.rooms[k[r.int(0, k.length - 1)]].name]);
    k = safe(function () { return SB.Bands.list(s, { local: true, active: true }); }, []) || [];
    if (k.length) { who = nameOf(s, typeof k[0] === 'string' ? k[r.int(0, k.length - 1)] : k[r.int(0, k.length - 1)].id); if (who) roles.push(['band', who]); }
    if (!roles.length) return L('still');
    k = roles[r.int(0, roles.length - 1)];
    list = quietPool(pools[k[0]] || [], s);
    return list.length ? list[r.int(0, list.length - 1)].replace(/\{who\}/g, k[1]) : L('still');
  }

  /* While the walkthrough is on and tonight's step has something to do tonight, CALL IT A NIGHT asks once per step: the clock
   * swaps the button for the question, with CALL IT A NIGHT and NOT YET. Never when the step waits on someone else, or the
   * hours are spent. */
  var asking = null, askedFor = null, askGame = null;
  function undone(s) {
    var u = s && s.story && s.story.tutorial && s.story.tutorial.on && SB.Tutorial && SB.Tutorial.undone ? safe(function () { return SB.Tutorial.undone(s); }, null) : null;
    return u && u.thing ? u : null;
  }
  function press() {
    var s = safe(function () { return SB.UI.game(); }, null), t = s ? safe(function () { return SB.Week.tonight(s); }, null) : null, u, k;
    if (s !== askGame) { askGame = s; asking = null; askedFor = null; }   // a new game asks afresh
    if (lampKey() === 'night' && t && t.left > 0 && !showTonight()) {
      u = undone(s); k = u ? u.step + ':' + u.stage : null;
      if (u && askedFor !== k) { askedFor = k; asking = u.thing; render(s, info0); focusAsk(); return; }
    }
    asking = null;
    call();
  }
  function focusAsk() {
    var b = el && el.querySelector ? el.querySelector('[data-fk="callnight"]') : null;
    if (b && b.focus) { try { b.focus({ preventScroll: true }); } catch (x) { b.focus(); } }
  }
  function notYet() { asking = null; render(safe(function () { return SB.UI.game(); }, null), info0); }
  function askGroup() {
    return h('div', { class: 'ck-group ck-ask', role: 'group', aria: { label: L('stillNot', { thing: asking }) }, style: { display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'stretch' } }, [
      h('p', { class: 'ck-asktext', text: L('stillNot', { thing: asking }) }),
      h('button', { type: 'button', class: 'ck-call pz-hl', data: { fk: 'callnight' }, text: L('stillYes').toUpperCase(), on: { click: function () { asking = null; call(); } } }),
      h('button', { type: 'button', class: 'ck-call ck-stay pz-hl is-hot', data: { fk: 'notyet', tut: 'night' }, text: L('stillNo').toUpperCase(), on: { click: notYet } })
    ]);
  }

  function call() {
    if (lampKey() !== 'night') return;
    dropSlip();
    takeSnap(safe(function () { return SB.UI.game(); }, null));
    SB.UI.fire('sb-callnight', { at: 'before' });
    SB.UI.lamp.pull();
    SB.UI.fire('sb-callnight', { at: 'after' });
  }

  function showTonight() {
    return safe(function () {
      var s = SB.UI.game(), k, sh;
      if (!s || !s.shows || !s.clock) return false;
      for (k in s.shows) { sh = s.shows[k]; if (sh && sh.status === 'CONFIRMED' && sh.day === s.clock.day) return true; }
      return false;
    }, false);
  }
  /* The post on the show's own day (F21): when tonight is the player's show night, the day-of post is not done and can be done now,
   * -> { showId, jobId, hours } or null. The clock offers it above GO TO THE SHOW. */
  function dayPost(s) {
    return safe(function () {
      var k, sh, d, c;
      if (!s || !s.shows || !s.clock || !SB.Jobs || !SB.Jobs.dayOf || !SB.Week || !SB.Week.canDoNow) return null;
      for (k in s.shows) {
        sh = s.shows[k];
        if (!sh || sh.status !== 'CONFIRMED' || sh.day !== s.clock.day) continue;
        d = SB.Jobs.dayOf(s, k);
        if (!d || d.done || !d.can) continue;
        c = SB.Week.canDoNow(s, d.jobId, {});
        if (!c || c.ok === false) continue;
        return { showId: k, jobId: d.jobId, hours: typeof c.hours === 'number' ? c.hours : (d.hours || 0) };
      }
      return null;
    }, null);
  }
  function dayPostButton(p) {
    var n = SB.Clock && SB.Clock.cost ? SB.Clock.cost(p.hours) : p.hours + 'h';
    return h('button', { type: 'button', class: 'ck-call ck-daypost pz-hl', data: { fk: 'daypost', tut: 'daypost' },
                         aria: { label: L('dayPostSay', { n: n }) }, title: L('dayPostSay', { n: n }),
                         text: L('dayPost').toUpperCase() + (p.hours > 0 ? ' · ' + n.toUpperCase() : ''),
                         on: { click: function () {
                           var r = SB.UI.act(function (x) { return SB.Week.doNow(x, p.jobId, {}); });
                           if (r && r.ok !== false && SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
                           key = null; render(safe(function () { return SB.UI.game(); }, null), info0);
                         } } });
  }
  function button(t) {
    /* the week is over: the same corner holds the way on, so nobody has to hunt the tape deck for it */
    /* the week is closed but its page was put away: the clock leads back to it, where the next week starts */
    if (lampKey() === 'next') return h('button', { type: 'button', class: 'ck-call pz-hl is-hot', data: { fk: 'toclose' },
                         aria: { label: L('toCloseSay') }, text: L('toClose').toUpperCase(), on: { click: function () { dropSlip(); SB.UI.go('close'); } } });
    if (lampKey() === 'close') return h('button', { type: 'button', class: 'ck-call pz-hl is-hot', data: { fk: 'closeweek', tut: 'night' },
                         aria: { label: L('closeWeekSay') }, text: L('closeWeek').toUpperCase(), on: { click: function () { dropSlip(); SB.UI.lamp.pull(); } } });
    /* on a show's own night the same press heads to the door (the night plays to the show), so it says so */
    var show = showTonight();
    return h('button', { type: 'button', class: 'ck-call pz-hl' + (t.left <= 0 || show ? ' is-hot' : ''), data: { fk: 'callnight', tut: 'night' },
                         title: show ? L('toShowSay') : L('callNightTip'),
                         aria: { label: L(show ? 'toShowSay' : 'callNightSay') }, text: L(show ? 'toShow' : 'callNight').toUpperCase(), on: { click: press } });
  }

  /* the extras beside the one press (0.8, 2.1, 2.6): STAY UP 1 HR, SKIP TO <day>, and on an open night the top two things to do.
   * Each acts on the spot; CALL IT A NIGHT stays one press and is always the first button. */
  /* what the stay-up hour costs, in the one sentence strings.stay.cost keeps (1.22 step 5) */
  function stayCost() {
    return safe(function () { return SB.text.label('stay.cost', { n: SB.Config.STRESS.UP.OVERTIME }); }, L('stayUpSay'));
  }
  /* What the clock offers beside CALL IT A NIGHT right now: the skip plan, or null. The one answer for the button below and for the
   * NEXT strip's words (js/ui/story.js), so the strip never promises a skip the clock does not draw or leaves out one it does
   * (round 4 recheck, R5). The skip is drawn only on an open evening, never on a show's own night, never while the clock is asking
   * "still not done?". A lamp that cannot be read yet (no game shell) does not count against it. */
  function skipOffer(s) {
    var k = lampKey(), u;
    if (!s || (k && k !== 'night') || showTonight()) return null;
    if (asking && s === askGame) { u = undone(s); if (u && u.thing === asking) return null; }
    return safe(function () { return SB.Week.skipPlan(s); }, null);
  }
  function group(t) {
    var main = button(t), extra = [], s, q, st, qk, dp, skip = null;
    if (lampKey() !== 'night' || !t) return main;
    s = safe(function () { return SB.UI.game(); }, null);
    if (asking) {
      /* the question goes when the thing it names has been done (or the game changed) */
      qk = undone(s);
      if (s === askGame && qk && qk.thing === asking) return askGroup();
      asking = null;
    }
    st = t.stay || {};
    if (!showTonight()) {
      if (t.left <= 0 && st.left > 0 && SB.UI.evening)
        extra.push(h('button', { type: 'button', class: 'ck-call ck-stay pz-hl', data: { fk: 'stayup' }, aria: { label: L('stayUpSay') + '. ' + stayCost() },
                                 title: stayCost(), text: L('stayUp').toUpperCase() + ', ' + L('stayUpHint'),
                                 on: { click: function () { SB.UI.evening.open(); } } }));
      q = skipOffer(s);
      if (q) {
        qk = skipWords(q);
        skip = h('button', { type: 'button', class: 'ck-call ck-skip pz-hl', data: { fk: 'skip' }, aria: { label: qk.say },
                             on: { click: function () { skipTo(q); } } },
                 [h('span', { class: 'ck-skip-l', text: qk.label.toUpperCase() }), qk.sub ? h('span', { class: 'ck-skip-s', text: qk.sub.toUpperCase() }) : null]);
      }
      /* the two evening activities that used to sit under CALL IT A NIGHT were taken off 2026-11-24 (user: "call it a
         night is enough"); they are still on the TONIGHT list on the desk */
    }
    dp = lampKey() === 'night' ? dayPost(s) : null;
    /* round 4 (Q8, G2): when a skip is on offer it sits beside CALL IT A NIGHT, the call first, in one row (css/clock.css .ck-pair);
       the day-of post and STAY UP keep their places above the row */
    if (skip) main = h('div', { class: 'ck-pair' }, [main, skip]);
    if (dp) return h('div', { class: 'ck-group', style: { display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'stretch' } }, [dayPostButton(dp)].concat(extra, [main]));
    if (!extra.length) return main;
    return h('div', { class: 'ck-group', style: { display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'stretch' } }, [main].concat(extra));
  }

  /* What the skip button says for a plan (Week.skipPlan): { label, sub, say }. The label names where the skip really stops; sub names
   * the player's own next show when there is one. */
  function skipWords(plan) {
    var end = plan.why === 'WEEK_END', day = SB.time.fmt(plan.stopDay, 'dow'), sub = null, say;
    if (plan.showDay != null) sub = L('skipShow', { dow: SB.time.fmt(plan.showDay, 'dow'), the: SB.time.fmt(plan.showDay, 'the') });
    say = end ? L('skipSayEnd') : L('skipSay', { day: day });
    return { label: end ? L('skipWeekEnd') : L('skipTo', { day: day }), sub: sub, say: say + (sub ? '. ' + sub : '') };
  }
  /* the day of the player's next show, from `today` on; null when none is on the books */
  function nextShowDay(s, today) {
    var best = null;
    Object.keys(s.shows || {}).forEach(function (k) { var x = s.shows[k]; if (ownLive(x, today) && (best === null || x.day < best)) best = x.day; });
    return best;
  }
  /* The card after a skip: a line for each night skipped (the weekday, then what came in, or "nothing"), then where the show stands.
   * -> [{ t, k }] with k 'night' or 'show'; from is the day the skip began, to the day it ended on. */
  function recapOf(s, from, to, plan) {
    var out = [], day, lines, sd, n;
    for (day = from + 1; day <= to; day++) {
      lines = safe(function () { return SB.Week.nightLines(s, day); }, []) || [];
      out.push({ k: 'night', t: lines.length ? L('recapDay', { day: SB.time.fmt(day, 'dow'), lines: lines.join(' ') }) : L('recapNothing', { day: SB.time.fmt(day, 'dow') }) });
    }
    /* the button named a day; when something came up first, the card says where it really stopped */
    if (plan && typeof plan.stopDay === 'number' && to < plan.stopDay) out.push({ k: 'stop', t: L('recapStopped', { dow: SB.time.fmt(to, 'dow'), stop: SB.time.fmt(plan.stopDay, 'dow') }) });
    sd = nextShowDay(s, to);
    n = sd === null ? null : sd - to;
    out.push({ k: 'show', t: sd === null ? L('recapNoShow') : (n <= 0 ? L('recapShowToday') : L('recapShow', { dow: SB.time.fmt(sd, 'dow'), n: n, days: n === 1 ? 'day' : 'days' })) });
    return out;
  }
  /* put a card up once the lights-out is gone: the press that skips it would put the card away before it was read */
  function afterCut(fn, tries) {
    if (!cutUp() || typeof setTimeout !== 'function' || (tries || 0) > 40) { fn(); return; }
    setTimeout(function () { afterCut(fn, (tries || 0) + 1); }, 300);
  }
  function showRecap(s, from, plan) {
    var d = doc(), rows, ok;
    dropSlip();
    if (!d || !d.body) return;
    rows = recapOf(s, from, s.clock.day, plan);
    ok = h('button', { type: 'button', class: 'on-ok pz-hl', text: L('gotIt').toUpperCase(), on: { click: dropSlip } });
    slipEl = h('section', { class: 'on-slip on-recap pz-paper', role: 'status', aria: { label: L('recapHead') } }, [
      h('h2', { class: 'on-head', text: L('recapHead') }),
      h('ul', { class: 'on-list' }, rows.map(function (r) { return h('li', { class: 'is-' + r.k, text: r.t }); })),
      ok ]);
    mountCard(slipEl);
    if (SB.Finish && SB.Finish.move) SB.Finish.move(slipEl, 'slap', { cue: 'scrap', cueOpts: { gain: -6 } });
  }

  /* SKIP TO <day>: the nights between play out right now, up to the day the plan names (Week.skipPlan: the next thing that lands, the
   * evening a job opens, or the week's close); one recap card says what each night held and where the show stands. Never routes to
   * the calendar. On the week's last evening the skip plays that night too and the week closes. */
  /* Nothing for the player tonight, except that the thing the skip is going to lands tomorrow: no message to answer and no job of
   * theirs open. Week.quiet says "nothing known, two nights or more away", so on the last evening before the named day it is
   * null by its own rule, and that is not news (the label said "Skip to Wed" and the nights stopped on Tuesday). */
  function nothingDue(s) {
    var open = false;
    if (safe(function () { return SB.Mail.needsYou(s).length; }, 1)) return false;
    Object.keys(s.shows || {}).forEach(function (k) {
      var x = s.shows[k];
      if (open || !ownLive(x, s.clock.day)) return;
      (safe(function () { return SB.Jobs.forShow(s, k); }, []) || []).forEach(function (v) {
        var w = v && v.window && v.window.state;
        if (v && v.mode === 'HOURS' && !v.optional && !v.hidden && !v.covered && v.status === 'TODO' && !v.planned && (w === 'OPEN' || w === 'CLOSING' || w === 'LATE')) open = true;
      });
    });
    return !open;
  }
  /* The nights themselves: call the night and play it out, again and again, up to the evening the plan names (the day the next thing
   * lands, the evening a job opens, or the week's last night, which closes the week), halting early on the evening something lands.
   * -> the day it stopped on. s is the game; every press goes through SB.UI.act when the interface is there (a test passes none). */
  function playSkip(s, plan) {
    var g = 0, n, c, r, day = plan.stopDay, last = plan.why === 'WEEK_END',
        act = SB.UI && typeof SB.UI.act === 'function' ? SB.UI.act : function (fn) { return fn(s); };
    skipping = true;
    try {
      while (g++ < 21) {
        c = s.clock;
        if (!c.stop || c.stop.kind !== 'EVENING' || c.day > day || (c.day === day && !last)) break;
        /* after the first night: stop on the evening something lands (a reply that needs you, a job whose window opens) */
        if (g > 1 && !(last && c.day === day) && !safe(function () { return SB.Week.quiet(s); }, null) &&
            !(c.day === day - 1 && (plan.why === 'SHOW' || plan.why === 'ANSWER') && nothingDue(s))) break;
        r = act(function (x) { return SB.Week.endNight(x); });
        if (!r || r.ok === false) break;
        n = 0;                                               // the night's own steps, counted apart from the nights
        while (n++ < 60 && s.clock.phase === 'PLAY' && !s.clock.stop) {
          r = act(function (x) { return SB.Week.step(x); });
          if (!r || r.ok === false) break;
        }
      }
    } finally { skipping = false; }
    return s.clock.day;
  }
  function skipTo(plan) {
    var s = safe(function () { return SB.UI.game(); }, null), day, last, from;
    if (!s || !plan) return;
    day = plan.stopDay; last = plan.why === 'WEEK_END'; from = s.clock.day;
    dropSlip();
    takeSnap(s);
    /* the nightfall names the last night the skip plays */
    SB.UI.fire('sb-callnight', { at: 'before', skip: true, last: last ? day : day - 1 });
    playSkip(s, plan);
    SB.UI.fire('sb-callnight', { at: 'after' });
    snap = null;                                           // the recap says it all; no second card for the same nights
    afterCut(function () { if (SB.UI.game() === s) showRecap(s, from, plan); });
    /* a stop that needs the player (a reply, a decision, the doors) is the play loop's to open */
    if (s.clock.stop && s.clock.stop.kind !== 'EVENING') SB.UI.fire('sb-play', { cmd: 'resume' });
    render(s, info0);
  }
  /* the rest of tonight (js/ui/evening.js): beside CALL IT A NIGHT while the evening is up */
  /* (the THINGS TO DO button came off the clock 2026-11-22: the to-do list on the desk opens them, js/desk/scene.js) */
  function things(t) {
    if (lampKey() !== 'night' || !SB.UI.evening) return null;
    return h('button', { type: 'button', class: 'ck-things pz-hl' + (t.left > 0 ? ' is-on' : ''), data: { fk: 'things' },
                         aria: { label: SB.text.label('ui.evening.openSay') }, text: SB.text.label('ui.evening.open').toUpperCase(),
                         on: { click: function () { SB.UI.evening.open(); } } });
  }

  /* between evenings: PLAY ON when the nights are stopped, PAUSE while they run (the tape deck's job until 2026-11-22,
     when the user had it taken off the desk: the clock is the one place time is moved) */
  function playButton() {
    var k = lampKey();
    if (k !== 'resume' && k !== 'pause') return null;
    return h('button', { type: 'button', class: 'ck-call pz-hl', data: { fk: k === 'resume' ? 'playon' : 'pause', tut: 'night' },
                         aria: { label: L(k === 'resume' ? 'playOnSay' : 'pauseSay') }, text: L(k === 'resume' ? 'playOn' : 'pause').toUpperCase(),
                         on: { click: function () { SB.UI.lamp.pull(); } } });
  }

  /** render(state, info): shown while a week is played on the desk or a close-up; hidden on a full screen. */
  function render(s, info) {
    var e = ensure(), d = doc(), t = null, cr, ink, btnOn, k;
    info0 = info || {};
    if (!e) return;
    if (s && s.clock && s.clock.phase === 'PLAY' && !info0.full && SB.Clock && SB.Week) t = safe(function () { return SB.Week.tonight(s); }, null);
    if (d && d.body && d.body.classList) d.body.classList.toggle('nc-on', !!t);
    if (!t) {
      /* no evening to show, but the week is playing: the clock is just its PLAY ON / PAUSE button */
      /* or, once the evenings are over, CLOSE THE WEEK (and after that, the way back to the week's page): with no evening
         left these used to be drawn nowhere, so the NEXT strip pointed at a button that was not there (playtests 2 and 4) */
      var lk = lampKey(), pb = s && s.clock && (s.clock.phase === 'PLAY' || s.clock.phase === 'CLOSE') && !info0.full
        ? (playButton() || (lk === 'close' || (lk === 'next' && safe(function () { return SB.UI.route(); }, '') !== 'close') ? button(null) : null)) : null;
      if (pb) {
        e.hidden = false;
        if (d && d.body && d.body.classList) d.body.classList.add('nc-on');
        var dw = s && s.clock && s.clock.day != null ? safe(function () { return SB.time.fmt(s.clock.day, 'dow').toUpperCase(); }, '') : '';
        k = 'play|' + lampKey() + '|' + dw;
        if (k === key) return;
        key = k; SB.UI.clear(e);
        e.appendChild(h('div', { class: 'ck-slip nc-slip nc-slip--play' }, [
          dw ? h('div', { class: 'ck-top' }, [h('span', { class: 'ck-line', text: dw })]) : null,
          s.week ? schedButton() : null,
          h('div', { class: 'ck-foot' }, [pb])]));
        putSched();
        retape();
        return;
      }
      /* a closed week is not a lost morning: the snapshot waits through the close page and the next week's first night (verify a/b:
         Monday's answers had no sheet because the close wiped it); only no game, or the end of the game, drops it */
      e.hidden = true; key = null; schedOpen = false; dropSched();
      if (!s || !s.clock || s.clock.phase !== 'PLAY') dropSlip();
      if (!s || !s.clock || s.clock.phase === 'OVER') { snap = null; dropHold(); }
      return;
    }
    e.hidden = false;
    checkSlip(s, t);
    if (pv.el && gone(pv.el)) pv = { hours: 0, el: null };
    cr = safe(function () { return SB.Week.crunch(s); }, []) || [];
    ink = SB.Clock.hot(s);
    btnOn = lampKey() === 'night' || lampKey() === 'close' || lampKey() === 'next' || lampKey() === 'resume' || lampKey() === 'pause';
    k = JSON.stringify([t, cr.slice(0, 1), ink, btnOn && lampKey(), asking, asking ? !!undone(s) : 0, pv.hours, skipOffer(s), (dayPost(s) || {}).jobId || 0]);
    if (k === key) return;
    key = k;
    SB.UI.clear(e);
    void things;
    var sl = SB.Clock.slip(s, { tonight: t, list: cr, crunch: 1, short: true, hot: ink, extra: pv.hours, cls: 'nc-slip', foot: btnOn ? (playButton() || group(t)) : null }), top;
    /* SCHEDULE sits right after the weekday, outside the words' aria-hidden row */
    top = sl && sl.querySelector ? sl.querySelector('.ck-top') : null;
    if (top && top.parentNode) top.parentNode.insertBefore(schedButton(), top.nextSibling);
    e.appendChild(sl);
    putSched();
    if (sayEl) e.appendChild(sayEl);                             // a redraw keeps the line that is up
    retape();
  }
  /* the button was rebuilt: the walkthrough's tape, if it was on it, finds the new one */
  function retape() { if (SB.UI.story && typeof SB.UI.story.retape === 'function') safe(function () { SB.UI.story.retape(); }, null); }

  /** preview(hours, el): what a button would take, hatched from now on; preview(0, el) takes that button's off again. */
  function preview(hours, src) {
    var n = hours > 0 ? hours : 0;
    if (!n && src && pv.el && pv.el !== src) return;            // another button's preview is up: leave it
    pv = { hours: n, el: n ? (src || null) : null };
    render(safe(function () { return SB.UI.game(); }, null), info0);
  }

  /* a line on the clock for a few seconds (role status, so it is read out too) */
  function dropSay() { if (saying) clearTimeout(saying); saying = null; if (sayEl && sayEl.parentNode) sayEl.parentNode.removeChild(sayEl); sayEl = null; }
  function sayOn(text) {
    if (!el) return;
    dropSay();
    sayEl = h('p', { class: 'nc-say', role: 'status', text: text });
    el.appendChild(sayEl);
    if (typeof setTimeout === 'function') saying = setTimeout(dropSay, 3200);
  }

  /** nudge(): the clock jumps, so the eye finds it, says where a night is called, and the keyboard is put on CALL IT A NIGHT. */
  function nudge() {
    var b = el && el.querySelector ? el.querySelector('.ck-call') : null;
    if (!el || el.hidden) return;
    el.classList.remove('is-nudged');
    if (nudging) clearTimeout(nudging);
    void el.offsetWidth;                                         // restart the jump if it is already running
    el.classList.add('is-nudged');
    nudging = setTimeout(function () { nudging = null; if (el) el.classList.remove('is-nudged'); }, 700);
    sayOn(L('onClock'));
    if (b && b.focus) { try { b.focus({ preventScroll: true }); } catch (x) { b.focus(); } }
  }

  SB.NightClock = { render: render, preview: preview, nudge: nudge, callNight: call, press: press, schedule: toggleSched,
                    /* pure parts, for the tests: the morning's sheets, how they land, the skip button's words, the recap lines, a quiet night's line */
                    sheets: sheetsOf, slipState: slipState, playSkip: playSkip, landing: landing, skipWords: skipWords, recap: recapOf, quietLine: quietLine, quietPool: quietPool, asksOut: asksOut, dayPost: dayPost, group: group, skipOffer: skipOffer };
})(SB);
