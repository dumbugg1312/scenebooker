'use strict';
// story.test — the first show, the chapters, the patches and the running order (design/spec/09a-build-contract.md,
// design/spec/15-show-flow.md section 12).
//   the walkthrough goes through its fifteen steps, in order, on a guided show driven through the engine (vet, ask the
//   room, take, tell the band, draft, ask, flyer, two promo jobs, play, settle, file a lesson), the desk opening as it goes;
//   chapters open (and close) from their triggers; patches are earned; a save round-trips; a version-2 save migrates;
//   the booker's order (touring band second to last, big local draw last) is the best night and feedback names a wrong one.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

const NEED = ['Chapters', 'Tutorial', 'Patches', 'Night', 'Save', 'Game', 'Week', 'Shows', 'Mail', 'Jobs', 'Legacy', 'Model', 'Forecast', 'Feedback', 'Rooms'];

module.exports = function (t) {
  if (!H.needs(t, NEED, 'the story')) return;
  const run = require('../bots/run.js');
  const sb = H.fresh({ packs: ['pensacola'], text: false });
  const STEPS = sb.Tutorial.STEPS;
  const copy = x => JSON.parse(JSON.stringify(x));

  /* ---------------- the way in: the setup asked in the going-away scene ---------------- */
  H.section(t, 'the going-away bill is kept', () => {
    /* the scene plays on a first draft (guided, no name); the replies make the real game with the same seed */
    const first = H.newGame(sb, { seed: 'story-way-in', bookingName: '', tutorial: true });
    const a = sb.Chapters.slots(first, 'GOING_AWAY_open');
    const bill = { band1: a.band1, band2: a.band2, band2Home: a.band2Home, band3: a.band3 };
    t.ok(bill.band1 && bill.band2 && bill.band3, 'the draft has a going-away bill');
    const real = sb.Game.newGame({ seed: 'story-way-in', citySlug: 'pensacola', bookingName: 'Tin Lid', settings: { bills: false, fog: 'HARD', windows: 'FORGIVING' },
                                   tutorial: false, goingAway: bill });
    const b = sb.Chapters.slots(real, 'GOING_AWAY_open');
    t.eq([b.band1, b.band2, b.band2Home, b.band3], [bill.band1, bill.band2, bill.band2Home, bill.band3], 'the real game shows the bill that was watched');
    t.eq(b.bands, [bill.band1, bill.band2, bill.band3], 'in that order');
    t.eq([b.outgoing, b.room, b.host, b.sound, b.town], [a.outgoing, a.room, a.host, a.sound, a.town], 'and the same people and room');
    t.ok(real.story.tutorial.skipped && !real.settings.bills && real.settings.fog === 'HARD' && real.settings.windows === 'FORGIVING', 'the replies are the settings');
    const none = sb.Game.newGame({ seed: 'story-way-in', citySlug: 'pensacola', bookingName: 'Tin Lid', goingAway: { band1: 'x' } });
    t.ok(!(none.story.chapters.GOING_AWAY.refs || {}).band1, 'a half bill is not kept');
  });

  /* ---------------- a new game ---------------- */
  H.section(t, 'a new game', () => {
    const s = H.newGame(sb, { seed: 'story-new' });
    t.eq(s.v, sb.SAVE_VERSION, 'a new game is at the current save version');
    t.eq(Object.keys(s.story).sort(), ['chapters', 'counts', 'cutscenes', 'drops', 'seen', 'toasts', 'tutorial'], 'state.story has its keys');
    t.eq(s.patches, {}, 'no patches yet');
    t.ok(s.story.tutorial.on && s.story.tutorial.step === 'TIME' && !s.story.tutorial.skipped, 'the walkthrough starts on at TIME');
    const cur = sb.Tutorial.current(s);
    t.ok(cur && cur.step === 'TIME' && cur.stage === 'B1' && cur.target === 'clock' && cur.n === 1 && cur.of === 15, 'current() points at the clock, first beat');
    t.ok(sb.Tutorial.deskOpen(s, 'phone') === false && sb.Tutorial.deskOpen(s, 'notebook') === false && sb.Tutorial.deskOpen(s, 'wall') === false, 'nothing on the desk is open yet (only the clock; the settings are the PAUSE button)');
    /* the desk has six things (spec 15 section 14.1): the walkthrough knows only those, and points at nothing retired */
    const SIX = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];
    t.eq(Object.keys(sb.Tutorial.OPEN_AT).sort(), SIX.slice().sort(), 'the walkthrough opens the six desk things and nothing else');
    t.eq(SIX.map(id => sb.Tutorial.OPEN_AT[id]), ['REQUEST', 'DRAFT', 'FLYER', 'VET', 'WORD', 'FILES'], 'the phone at REQUEST, the notebook at DRAFT, the craft mat at FLYER, the to-do list at VET (the first waiting night), the flyer board at WORD, the folder at FILES');
    t.ok(Object.keys(sb.Tutorial.TARGET).every(k => SIX.concat(['clock', 'lamp', 'night', 'ratings']).indexOf(sb.Tutorial.TARGET[k]) >= 0), 'every step points at one of the six, the clock or a screen (' + JSON.stringify(sb.Tutorial.TARGET) + ')');
    t.ok(Object.keys(sb.Tutorial.OPENS).every(k => SIX.indexOf(sb.Tutorial.OPENS[k]) >= 0), 'and brings out only the six');
    t.ok(['calendar', 'clip0', 'clips', 'tin', 'mug', 'stickers', 'keys', 'map', 'book', 'flyers', 'jacket'].every(id => sb.Tutorial.deskOpen(s, id) === false), 'a retired object is never open while walking');
    t.eq(Object.keys(s.story.chapters)[0], 'GOING_AWAY', 'chapter 0 is open');
    t.eq((sb.Chapters.nextCutscene(s) || {}).key, 'GOING_AWAY_open', 'its opening scene is first on the queue');
    const sl = sb.Chapters.nextCutscene(s).slots;
    t.ok(['outgoing', 'bookingName', 'town', 'bigCity', 'sound', 'host', 'room', 'curfew'].every(k => typeof sl[k] === 'string' && sl[k].length), 'the cutscene carries the common slots (' + JSON.stringify(sl) + ')');
    // views do not write
    const before = JSON.stringify(s);
    sb.Tutorial.current(s); sb.Chapters.list(s); sb.Chapters.nextCutscene(s); sb.Patches.all(s); sb.Chapters.drops(s);
    sb.Tutorial.deskOpen(s, 'phone'); sb.Tutorial.deskWhy(s, 'phone'); sb.Tutorial.undone(s);
    t.eq(JSON.stringify(s), before, 'current / list / nextCutscene / all / deskOpen / deskWhy do not change the state');
    // seen: off the queue, into the box, and chapter 1 opens
    sb.Chapters.markSeen(s, 'GOING_AWAY_open');
    t.ok(s.story.seen.indexOf('GOING_AWAY_open') >= 0 && !s.story.cutscenes.some(c => c.key === 'GOING_AWAY_open'), 'markSeen takes it off the queue');
    const opened = sb.Chapters.check(s);
    t.ok(s.story.chapters.GOING_AWAY.closed !== null && !!s.story.chapters.DOORS_AT_8, 'chapter 0 ends and chapter 1 opens (' + opened.join(' ') + ')');
    t.eq(sb.Chapters.check(s), [], 'a second check opens nothing more');
    t.eq(sb.Patches.all(s).length, 33, 'the Act I set is 33 patches and buttons');
    t.ok(sb.Patches.all(s).every(p => (p.kind === 'patch' || p.kind === 'button') && typeof p.hidden === 'boolean' && p.earned === false && p.week === null), 'all() gives { id, kind, hidden, earned, week }');
    t.eq(H.jsonIssues(s.story, 3), [], 'state.story is JSON-safe');
  });

  /* ---------------- the skip button ---------------- */
  H.section(t, 'skipping', () => {
    const s = H.newGame(sb, { seed: 'story-skip' });
    sb.Tutorial.skip(s);
    t.ok(!s.story.tutorial.on && s.story.tutorial.skipped && sb.Tutorial.current(s) === null, 'skip turns it off');
    t.ok(sb.Tutorial.deskOpen(s, 'mug') === undefined && sb.Tutorial.deskWhy(s, 'mug') === '', 'and the desk is left to the rungs');
    t.eq(sb.Tutorial.notify(s, 'REPLY', {}), null, 'notify does nothing once it is off');
    t.ok(sb.Patches.check(s).indexOf('SKIPPED_TUTORIAL') >= 0, 'and earns the hidden button');
    t.eq(sb.Patches.nextToast(s), 'SKIPPED_TUTORIAL', 'which waits as a card');
    sb.Patches.toastShown(s, 'SKIPPED_TUTORIAL');
    t.eq(sb.Patches.nextToast(s), null, 'until it is shown');
    sb.Tutorial.start(s);
    t.ok(!s.story.tutorial.on, 'a skipped walkthrough does not start again');
    /* the strip's "skip the walkthrough" marks the skip's one text read, so the strip goes straight to the reminder */
    const s2 = H.newGame(sb, { seed: 'story-skip-strip' });
    t.ok(!!sb.Tutorial.current(s2), 'a new game is mid-walkthrough');
    sb.Tutorial.skip(s2); sb.Chapters.markSeen(s2, 'TUTORIAL_SKIP');
    t.ok(sb.Tutorial.current(s2) === null && s2.story.seen.indexOf('TUTORIAL_SKIP') >= 0, 'skipped mid-way: no step, and the skip text is read');
  });

  /* ---------------- round 3: a week out, two beats, the seal, the cast's order (w2-walk) ---------------- */
  H.section(t, 'the guided show lands a week out', () => {
    const s = H.newGame(sb, { seed: 'story-week' }), q = s.requests[s.story.tutorial.requestId];
    t.ok(q && q.dates[0] - q.day >= 7 && q.dates[0] - q.day <= 8, 'the opening band asks for nights 7 to 8 days out (' + (q && q.dates.join(',')) + ' from day ' + (q && q.day) + ')');
    t.ok(q && !q.shortNotice, 'and it is not called short notice');
    t.eq(sb.Config.LEAD.GUIDED, [7, 8], 'the lead comes from C.LEAD.GUIDED');
    const k = H.newGame(sb, { seed: 'story-week', tutorial: false }), kq = k.requests[Object.keys(k.requests)[0]];
    t.ok(kq && kq.dates[0] - kq.day >= 10, 'a player who skipped the walkthrough keeps the month-out dates (' + (kq && kq.dates.join(',')) + ')');
  });
  H.section(t, 'the clock lesson is two beats, and an old save in the middle of five does not stick', () => {
    const s = H.newGame(sb, { seed: 'story-beats' }), T = s.story.tutorial;
    t.eq(sb.Tutorial.TIME_BEATS, 2, 'two beats');
    T.time = 1; t.eq(sb.Tutorial.current(s).stage, 'B2', 'one read: the second beat');
    T.time = 4; T.step = 'TIME';
    t.ok(sb.Tutorial.current(s).step === 'REQUEST', 'a save that had read four of five goes on to the phone');
    sb.Tutorial.notify(s, 'CHECK');
    t.eq(T.step, 'REQUEST', 'and notify() writes it down');
    T.time = 0; T.step = 'TIME';
    sb.Tutorial.notify(s, 'TIME'); sb.Tutorial.notify(s, 'TIME'); sb.Tutorial.notify(s, 'TIME');
    t.eq(T.time, 2, 'and the count never goes past the beats');
  });
  H.section(t, 'lets(): the seal on the waiting nights', () => {
    const s = H.newGame(sb, { seed: 'story-lets' }), k = H.newGame(sb, { seed: 'story-lets', tutorial: false });
    ['SMALL', 'REQUEST', 'EVENING', 'ANYTHING'].forEach(w => t.ok(sb.Tutorial.lets(k, w) === true, 'lets(' + w + ') is true with the walkthrough off'));
    t.ok(['SMALL', 'REQUEST', 'EVENING'].every(w => sb.Tutorial.lets(s, w) === false), 'all three are held on day 0 of the walkthrough');
    t.ok(sb.Tutorial.lets(s, 'ANYTHING') === false, 'and an unknown thing is held while walking');
    const before = JSON.stringify(s); sb.Tutorial.lets(s, 'SMALL'); t.eq(JSON.stringify(s), before, 'lets() only reads');
    s.story.tutorial.step = 'VET'; s.story.tutorial.time = 2;
    t.ok(sb.Tutorial.lets(s, 'EVENING') === true, 'the evening opens with the first waiting night (VET)');
    s.asks = s.asks || {}; s.asks.rq = { id: 'rq', kind: 'ROOM_DATES', status: 'SENT', toId: 'r1', showId: null };
    t.ok(sb.Tutorial.lets(s, 'SMALL') === true, 'a small text may come once the room has been asked');
    t.ok(sb.Tutorial.lets(s, 'REQUEST') === false, 'a request waits for the flyer');
    s.shows = s.shows || {};
    const rid = s.story.tutorial.requestId;
    s.shows.sx = { id: 'sx', day: 7, status: 'CONFIRMED', requestId: rid, roomId: 'r1', hold: null, night: null, bill: { slots: [], times: [], locked: false }, crew: {}, promo: { flyer: { day: 3 } }, jobs: [] };
    s.story.tutorial.showId = 'sx';
    t.ok(sb.Tutorial.lets(s, 'REQUEST') === true, 'and it comes once the guided show\'s flyer is up');
  });
  H.section(t, 'the friend\'s order and the card\'s usual order agree', () => {
    let swaps = 0;
    ['story-ord-1', 'story-ord-2', 'story-ord-3', 'story-ord-4', 'story-ord-5', 'story-ord-6', 'story-ord-7', 'story-ord-8'].forEach(seed => {
      const g = H.newGame(sb, { seed: seed }); sb.Tutorial.notify(g, 'STEP');
      const c = sb.Tutorial.cast(g), room = g.rooms[c.roomId], d = id => sb.Bands.publicDraw(g, g.bands[id], 'city');
      t.ok(d(c.kids) <= d(c.closer) || d(c.kids) > room.cap * 1.9, seed + ': the band that opens is not a bigger draw than the one that closes (' + Math.round(d(c.kids)) + ' / ' + Math.round(d(c.closer)) + ')');
      if (g.story.tutorial.cast && g.story.tutorial.cast.kids !== g.director.cast.kids) t.ok(false, seed + ': the Director\'s cast and the walk\'s cast name different bands');
    });
    t.ok(/smaller locals first/.test(sb.Content.story.tutorial.steps.DRAFT.text) && /second to last/.test(sb.Content.story.tutorial.steps.DRAFT.text) && /biggest local/.test(sb.Content.story.tutorial.steps.DRAFT.text),
         'the friend says what the card\'s rule says: smaller locals first, the touring band second to last, the biggest local closing');
    t.ok(/second to last/.test(sb.Content.story.tutorial.steps.DRAFT.stages.DRAFT) && /second to last/.test(sb.Content.story.tutorial.steps.DRAFT.stages.ORDER), 'and both stage lines say it');
  });

  /* ---------------- the guided band waits for a slow offer ---------------- */
  H.section(t, 'the guided band waits', () => {
    const s = H.newGame(sb, { seed: 'story-wait' });
    const rid = s.story.tutorial.requestId, q = rid && s.requests && s.requests[rid];
    t.ok(q && q.dates && q.dates.length, 'the walkthrough follows a request with dates (' + rid + ')');
    if (!q) return;
    q.hid.raced = true; q.hid.gone = null;          // a rival booker is after them too
    const last = q.dates[0] - 1, before = copy(s);
    for (let d = q.day; d <= last; d++) { s.clock.day = d; sb.Requests.daily(s, d); }
    t.ok(['NEW', 'REPLIED', 'NEGOTIATING'].indexOf(q.status) >= 0 && q.hid.gone === null,
         'never answered, past reply-by (' + q.replyBy + '), it is still open on day ' + last + ' (' + q.status + ')');
    // the same days with the walkthrough off: the request goes, as any other does
    const o = before, oq = o.requests[rid];
    o.story.tutorial.on = false;
    for (let d = oq.day; d <= last; d++) { o.clock.day = d; sb.Requests.daily(o, d); }
    t.ok(['IGNORED', 'LAPSED'].indexOf(oq.status) >= 0, 'with the walkthrough off it lapses or goes to a rival (' + oq.status + ')');
  });

  /* ---------------- the guided show falls through after the room said yes ---------------- */
  H.section(t, 'the guided show falls through', () => {
    const s = H.newGame(sb, { seed: 'story-fall' }), T = s.story.tutorial, rid = T.requestId;
    t.ok(!Object.keys(s.shows || {}).length, 'a new game has no show yet');
    s.shows = s.shows || {};
    s.shows.fall = { id: 'fall', day: s.clock.day + 6, status: 'DRAFT', requestId: rid, roomId: null, hold: null, night: null,
                     bill: { slots: [], times: [], locked: false }, crew: {}, promo: {}, jobs: [] };
    T.step = 'WORD'; T.showId = 'fall'; T.read = true; T.time = 5;
    const cur = sb.Tutorial.current(s);
    t.ok(cur && cur.step === 'ROOM', 'the room fell through: current() goes back to asking a room (' + (cur && cur.step) + ')');
    sb.Tutorial.notify(s, 'CHECK', null);
    t.eq(T.step, 'ROOM', 'and notify() writes it down');
    s.shows.fall.status = 'CANCELLED';
    if (rid && s.requests[rid]) s.requests[rid].status = 'LAPSED';
    T.step = 'ASKS';
    t.eq(sb.Tutorial.current(s), null, 'cancelled with the request gone: nothing to walk through');
    sb.Tutorial.notify(s, 'CHECK', null);
    t.ok(!T.on && T.step === null && T.lapsed && !T.skipped, 'the walkthrough closes, not skipped');
  });

  /* ---------------- the first night is thin (spec 14) ---------------- */
  H.section(t, 'while the first show is walked through, nothing else arrives', () => {
    const kinds = st => sb.Mail.inbox(st).map(m => m.kind).sort().join(',');
    const s = H.newGame(sb, { seed: 'story-thin' });
    t.ok(sb.Tutorial.walking(s), 'a guided new game is being walked through its first show');
    t.eq(kinds(s), 'HANDOFF,REQUEST', 'night one has the handoff and the touring band\'s request, nothing else');
    t.eq(Object.keys(s.requests).length, 1, 'one request');
    t.eq(s.director.later.filter(x => x.hold).length, 2, 'the mass email and the host\'s hello wait for the show');
    t.eq(s.director.later.filter(x => !x.hold).length, 0, 'the two locals do not write in: they are drafted from the roster');
    sb.Tutorial.notify(s, 'STEP');
    const cs = sb.Tutorial.cast(s);
    t.ok(cs.closer && cs.kids && sb.Bands.inStack(s, cs.closer) && sb.Bands.inStack(s, cs.kids), 'the two locals are in the band stack');
    t.ok(sb.Vet.isVetted(s, cs.closer) && sb.Vet.isVetted(s, cs.kids), 'and known, so nobody has to vet them');
    t.ok(!sb.Vet.isVetted(s, cs.touring), 'the touring band is not: the player looks into them');
    t.eq(sb.Director.due(s, 0, 'NIGHT'), null, 'no forced decision');
    t.eq(s.director.later.filter(x => x.hold).length, 2, 'and what waits still waits');
    sb.Chapters.markSeen(s, 'GOING_AWAY_open'); sb.Chapters.check(s);
    t.ok(s.story.cutscenes.length > 0 && s.story.cutscenes.every(c => c.hold), 'a chapter scene that opens on the way is held');
    t.eq(sb.Chapters.nextCutscene(s), null, 'and does not cut in');
    s.player.showsPlayed = 1;
    t.ok(!sb.Tutorial.walking(s), 'the show played: no longer walked through');
    t.ok(sb.Chapters.nextCutscene(s) !== null, 'the held scene plays after');
    sb.Director.due(s, s.clock.day, 'DAY');
    t.eq(s.director.later.filter(x => x.hold).length, 0, 'and the held mail arrives');
    t.eq(Object.keys(s.requests).length, 2, 'the mass email among it');
    // skipped: the old first night
    const k = H.newGame(sb, { seed: 'story-thin', tutorial: false });
    t.ok(!sb.Tutorial.walking(k), 'a skipped walkthrough is not walked through');
    t.eq(kinds(k), 'BAND,HANDOFF,REQUEST,REQUEST,ROOM', 'its first night has everything, as before');
    t.ok(!k.director.later.some(x => x.hold), 'nothing is held');
  });

  /* ---------------- the walkthrough, in the order a show is booked (spec 15 section 12) ---------------- */
  H.section(t, 'the guided show, step by step, the desk opening as it goes', () => {
    const sx = H.fresh({ packs: ['pensacola'], text: true }), L2 = require('../bots/lib.js');
    const s = H.newGame(sx, { seed: 'story-walk' }), T = s.story.tutorial, Tx = sx.Content.story.tutorial;
    const seen = [], real = sx.Tutorial.notify;
    sx.Tutorial.notify = function (state, ev, data) { const r = real(state, ev, data); if (state === s && r && r.advanced) r.advanced.forEach(x => seen.push(x)); return r; };
    const tell = (ev, data) => sx.Tutorial.notify(s, ev || 'STEP', data);
    const cur = () => sx.Tutorial.current(s), at = () => { const c = cur(); return c ? c.step + ':' + c.stage : null; };
    const ok = (r, what) => { t.ok(r && r.ok !== false, what + (r && r.ok === false ? ' (' + r.code + ': ' + r.why + ')' : '')); return r; };
    /* a small text on a waiting night (round 3, B2) stops the clock as a decision: answered with its first option */
    const evening = () => { for (let g = 0; g < 80; g++) { const st = s.clock.stop; if (st && st.kind === 'DECISION') { sx.Week.decide(s, st.decision.id, st.decision.options.filter(o => o.enabled !== false)[0].id); continue; } if (st && ['EVENING', 'END_OF_WEEK', 'SHOW_NIGHT', 'SETTLE'].indexOf(st.kind) >= 0) return st; sx.Week.step(s); } return null; };
    const weekTurn = () => {
      sx.Week.close(s);
      let n = sx.Week.nextWeek(s);
      if (n && n.ok === false && n.code === 'BILLS_FIRST') { const b = sx.Money.billsView(s); sx.Week.payBills(s, { pay: b ? b.lines.map(l => l.k) : [], late: [], ladder: [] }); n = sx.Week.nextWeek(s); }
    };
    const night = () => { if (s.clock.stop && s.clock.stop.kind === 'END_OF_WEEK') weekTurn(); else sx.Week.endNight(s); evening(); tell(); };
    const open = () => ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer', 'calendar', 'clip0', 'tin', 'mug', 'stickers', 'keys', 'jacket'].filter(id => sx.Tutorial.deskOpen(s, id));
    const opened = {};
    const look = () => { const c = cur(); if (c && !opened[c.step]) opened[c.step] = open().join(' '); return c; };
    const words = x => String(x).split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    const said = [];
    const hear = () => { const c = cur(); if (c && c.more) said.push(c.step + ':' + c.stage + ' ' + c.more); return c; };
    evening();

    // TIME: the clock, two beats, nothing else open (round 3, Q5: it was five)
    t.eq(sx.Tutorial.TIME_BEATS, 2, 'the clock lesson is two beats');
    for (let i = 1; i <= 2; i++) { const c = look(); hear(); t.ok(c.step === 'TIME' && c.stage === 'B' + i && c.target === 'clock', 'beat ' + i + ' of the clock lesson (' + at() + ')'); tell('TIME'); }
    t.ok(/down here/.test(Tx.steps.TIME.stages.B1) && /costs time/.test(Tx.steps.TIME.stages.B1), 'the first beat says the clock is down here and that everything costs time');
    t.ok(/four hours/.test(Tx.steps.TIME.stages.B2) && /ten/.test(Tx.steps.TIME.stages.B2) && /overnight/.test(Tx.steps.TIME.stages.B2) && /call it a night/.test(Tx.steps.TIME.stages.B2) && /show date/.test(Tx.steps.TIME.text),
         'the beats say: everything costs time, 4 hours on a work night and 10 off, answers overnight, call it a night; the show date is in the why');
    t.ok(!Tx.steps.TIME.stages.B3 && !Tx.steps.TIME.stages.B5, 'and the old third to fifth beats are gone');
    t.eq(opened.TIME, '', 'during the clock lesson nothing on the desk is open');
    t.ok(/clock/.test(sx.Tutorial.deskWhy(s, 'notebook') + ' ') || sx.Tutorial.deskWhy(s, 'notebook').length > 0, 'a greyed object says when it opens: "' + sx.Tutorial.deskWhy(s, 'notebook') + '"');

    // REQUEST: the phone opens; reading the message is the step
    let c0 = sx.Tutorial.cast(s);
    const q = s.requests[T.requestId];
    t.ok(look().step === 'REQUEST' && cur().target === 'phone' && cur().opens === 'phone', 'then the phone, with its note');
    t.eq(opened.REQUEST, 'phone', 'and the phone is open');
    hear();
    const msg = s.mail.messages.find(m => m.refs && m.refs.requestId === q.id);
    sx.Mail.markRead(s, msg.id); tell();
    // VET: three checks, then the morning
    for (const k of ['LISTEN', 'PAGE', 'AROUND']) {
      t.eq(at(), 'VET:' + k, 'vet: ' + k);
      hear(); ok(sx.Vet.run(s, q.bandId, k, { requestId: q.id }), k + ' is done tonight'); tell();
    }
    t.ok(at() === 'VET:WAIT' && cur().target === 'lamp', 'the answer comes in the morning: call it a night');
    hear();
    // round 3 (F1): the to-do list is open on the first waiting night, and the line says so
    t.ok(sx.Tutorial.deskOpen(s, 'tonight') === true && sx.Tutorial.deskOpen(s, 'wall') === false && sx.Tutorial.deskOpen(s, 'paper') === false, 'the to-do list is open on the first waiting night, the flyer board and the craft mat are not');
    t.ok(/to-do list/.test(cur().more) && /call it a night/.test(cur().more), 'and the line points at it: "' + cur().more + '"');
    t.ok(sx.Tutorial.lets(s, 'EVENING') === true && sx.Tutorial.lets(s, 'SMALL') === false && sx.Tutorial.lets(s, 'REQUEST') === false, 'lets(): the evening yes, a small text and a new request not yet');
    t.ok(cur().opens === 'tonight', 'the desk note for the to-do list comes with the vetting (' + cur().opens + ')');
    t.ok(!s.bands[q.bandId].hid.bad && !s.bands[c0.closer].hid.bad && !s.bands[c0.kids].hid.bad, 'the guided band and the two locals carry no bad news');
    night();
    // ROOM, TAKE: the house answers the same night with the guided night open (round 3, F1)
    t.eq(at(), 'ROOM:ASK', 'looked into: ask the room');
    hear();
    t.eq(sx.Tutorial.hostTonight, true, 'a house host answers the same night in the guided show too');
    const d0 = s.clock.day;
    t.ok(sx.Tutorial.lets(s, 'SMALL') === false, 'no small text before the room is asked');
    ok(sx.Rooms.askDates(s, cur().roomId, { requestId: q.id }), 'the room is asked about the dates'); tell();
    t.ok(at() === 'TAKE:TAKE' && s.clock.day === d0 && [7, 8].indexOf(cur().day) >= 0, 'the same night the room offers a guided night, a week out (' + cur().day + ')');
    t.ok(cur().day - q.day >= 7 && cur().day - q.day <= 9 && !q.shortNotice, 'it lands 7 to 9 days after the band wrote, and the band does not call it short notice');
    t.ok(sx.Tutorial.lets(s, 'SMALL') === true, 'once the room is asked a small text may come on a waiting night');
    hear();
    ok(sx.Rooms.take(s, cur().roomId, cur().showId, cur().day), 'the night is taken'); tell();
    t.eq(at(), 'TAKE:TELL', 'then tell the band');
    T.nudgedAt = s.clock.day - 5;
    t.ok(/tell /.test(cur().nudge || '') && !/take the night/.test(cur().nudge || ''), 'its nudge is about telling the band, not about taking the night: "' + cur().nudge + '"');
    hear();
    ok(sx.Mail.tellBand(s, q.id), 'the band is told'); tell();
    const sid = cur().showId, sh = s.shows[sid];
    t.ok(sh.status === 'CONFIRMED', 'the show is booked');
    // DRAFT: the notebook opens; order is taught
    t.ok(look().step === 'DRAFT' && cur().opens === 'notebook', 'then the notebook (' + at() + ')');
    t.eq(opened.DRAFT, 'phone notebook tonight', 'the notebook is open now (the to-do list has been since the first wait)');
    t.eq(cur().target, 'notebook', 'and the tape goes on it');
    /* the cast is looked at once more as the notebook opens: a local the town has since booked for a night near this one
       gives way to one that is free (SB.Tutorial recast), so the bands are read again here */
    c0 = sx.Tutorial.cast(s);
    t.ok(typeof T.recastAt === 'number' && sx.Bands.isFree(s, c0.closer, sh.day) && sx.Bands.isFree(s, c0.kids, sh.day), 'the two locals the friend names are free that night');
    /* the friend's calls (bigger moves B4): the line at the notebook names two bands and says which the friend would ask */
    {
      const calls = sx.Tutorial.calls(s), op = calls.filter(x => x.k === 'OPENER')[0];
      t.ok(calls.length >= 1 && calls.length <= 3 && calls.every(x => x.off === null && x.gap === null && x.took === null), 'the friend has one to three calls, and none shows its answer yet (' + calls.map(x => x.k).join(' ') + ')');
      if (op) t.ok(cur().two === 'OPEN' && cur().bandId === op.says.id && cur().alt === op.other.id && cur().more.indexOf(op.other.name) >= 0 && /I'd have/.test(cur().more), 'who opens is put as two bands and an opinion: "' + cur().more + '"');
    }
    hear();
    ok(sx.Card.setDraft(s, sid, { order: [c0.touring, c0.kids, c0.closer] }), 'a bill out of order'); tell();
    t.ok(at() === 'DRAFT:ORDER' && cur().wrong && words(cur().wrong) <= 25 && words(cur().more) <= 25, 'is taught, in its line: "' + (cur() && cur().wrong) + '" / "' + (cur() && cur().more) + '"');
    hear();
    ok(sx.Card.setDraft(s, sid, { order: [c0.kids, c0.touring, c0.closer] }), 'put in order'); tell();
    // ASKS: the locals and sound, then wait for every yes
    T.nudgedAt = s.clock.day - 5;
    t.ok(cur().nudge && !cur().held, 'two idle days at ASKS with nobody asked: the friend nudges ("' + cur().nudge + '")');
    for (let g = 0; g < 5 && cur().step === 'ASKS' && cur().stage !== 'WAIT'; g++) {
      const c = hear();
      if (c.stage === 'SOUND') ok(sx.Mail.ask(s, 'CREW', c.personId, { showId: sid, role: 'sound', pay: { kind: 'CASH', amount: 0 } }), 'sound is asked');
      else ok(sx.Mail.ask(s, 'BAND_PLAY', c.bandId, { showId: sid, pay: 'FREE', fee: 0, wantSlot: c.slot || 'OPEN' }), c.stage + ' is asked');
      tell();
    }
    t.ok(at() === 'ASKS:WAIT' && sx.Tutorial.deskOpen(s, 'paper') === false, 'everybody asked: wait, the craft mat still greyed');
    T.nudgedAt = s.clock.day - 5;
    t.ok(cur().nudge === null && cur().nudgeLine === null && cur().held === true, 'everybody is asked: the nudge about asking is held, however long it has been');
    t.ok(sx.Tutorial.deskWhy(s, 'paper').length > 0, 'and it says when it opens');
    /* round 4 recheck R2: every band said yes, only the sound person is still out: the mat is open, and the strip agrees */
    {
      const k = copy(s), ks = k.shows[sid];
      k.asks && Object.keys(k.asks).forEach(a => { if (k.asks[a].kind === 'BAND_PLAY') k.asks[a].status = 'DONE'; });
      ks.bill.slots = [c0.kids, c0.touring, c0.closer].map(b => ({ bandId: b, confirmed: true }));
      ks.crew = {};
      t.ok(Object.keys(k.asks || {}).some(a => k.asks[a].kind === 'CREW' && (k.asks[a].status === 'SENT' || k.asks[a].status === 'QUEUED')), 'the sound person has not answered');
      t.ok(sx.Tutorial.deskOpen(k, 'paper') === true && sx.Tutorial.deskWhy(k, 'paper') === '', 'every band is in, sound still out: the craft mat is open');
      t.ok(sx.Tutorial.current(k).step === 'FLYER', 'and the walkthrough is at the flyer');
    }
    for (let g = 0; g < 4 && cur().step === 'ASKS'; g++) night();
    t.ok(s.clock.day - d0 <= 2 && sh.bill.slots.length === 3, 'every band and sound said yes within two days (' + sh.bill.slots.map(x => x.bandId).join(' ') + ')');
    t.ok(!sx.Card.troubles(s, sid).length, 'and no trouble comes after a yes on the guided show');
    // FLYER: the craft mat
    t.ok(look().step === 'FLYER' && cur().target === 'paper', 'then the flyer, on the craft mat (' + at() + ')');
    hear();
    ok(sx.Jobs.setFlyer(s, sid, { template: 'x' }), 'the flyer is laid out'); tell();
    t.eq(at(), 'FLYER:PRINT', 'then printed');
    hear();
    ok(sx.Week.doNow(s, cur().jobId, {}), 'printed tonight'); tell();
    // WORD: the to-do list, two jobs
    t.ok(look().step === 'WORD' && cur().target === 'tonight', 'then getting the word out, on the to-do list (' + at() + ')');
    let jobsDone = 0;
    for (let g = 0; g < 12 && cur().step === 'WORD'; g++) {
      const c = hear();
      if (c.stage === 'PICK') { t.ok(c.showId === sid, 'the word starts on the sheet of ways to spread the flyer'); tell('WORD_OUT'); }
      else if (c.stage === 'FIRST' || c.stage === 'MORE') { ok(sx.Week.doNow(s, c.jobId, {}), 'a job for the word: ' + s.jobs[c.jobId].type); jobsDone++; tell(); }
      else if (c.stage === 'FOR_YOU') tell('FOR_YOU');
      else night();
    }
    t.ok(jobsDone >= 2, 'two jobs got the word out (' + jobsDone + ')');
    // WAIT and the night: no new desk thing; the clock's skip (or CALL IT A NIGHT); more of the word only up to PROMO_MAX
    t.ok(look().step === 'WAIT' && !cur().opens && (cur().target === 'lamp' || cur().target === 'tonight'), 'then the wait, on the clock (' + at() + ' ' + cur().target + ')');
    t.eq(opened.WAIT, 'phone notebook paper tonight wall', 'nothing new comes out for the wait');
    for (let g = 0; g < 30 && (cur().step === 'WAIT' || (cur().step === 'DOOR' && cur().stage === 'PLAY')); g++) {
      const c = hear();
      if (c.stage === 'JOBS') { ok(sx.Week.doNow(s, c.jobId, {}), 'more of the word tonight'); jobsDone++; tell(); }
      else night();
    }
    t.ok(jobsDone <= sx.Tutorial.PROMO_MAX, 'the guide asks for no more than ' + sx.Tutorial.PROMO_MAX + ' jobs for the word (' + jobsDone + ')');
    t.ok(at() === 'DOOR:OPEN' && s.clock.day === sh.day, 'show night (' + at() + ', day ' + s.clock.day + ')');
    T.nudgedAt = s.clock.day - 5;
    t.ok(!cur().held && /open the doors/.test(cur().nudge || ''), 'before the doors are opened on the night, the nudge to open them stands');
    t.ok(Object.keys(s.requests).length <= 2, 'at most one new request arrived while the show was walked through (' + Object.keys(s.requests).length + ')');
    for (let g = 0; g < 4 && !(s.clock.stop && s.clock.stop.kind === 'SHOW_NIGHT'); g++) { sx.Week.endNight(s); evening(); }
    let step = sx.Night.begin(s, sid), guard = 0; tell();
    t.eq(at(), 'DOOR:DOOR', 'you are the door');
    // round 3 recheck: "it's time to open the doors" was said at 8:25 with the doors open since six
    T.nudgedAt = s.clock.day - 5;
    t.ok(cur().held === true && cur().nudge === null && cur().nudgeLine === null, 'the doors are open: no "open the doors" nudge, however long it has been');
    while (step && step.stop && step.stop.kind === 'DECISION' && guard++ < 12) { const d = step.stop.decision; step = sx.Night.next(s, sid, { decisionId: d.id, optionId: L2.firstEnabled(d) }); }
    tell();
    t.ok(at() === 'SETTLE:SETTLE' && cur().target === 'night' && !sx.Tutorial.deskOpen(s, 'tin'), 'then the envelope, on the night screen (no tin on the desk)');
    hear();
    t.eq(sx.Tutorial.payout(s).map(x => x.k), ['ROOM', 'SOUND', 'TOURING', 'LOCALS', 'YOU'], 'a line for each part of the envelope, in the order it is paid');
    const sv = sx.Night.settleView(s, sid) || {}, pay = {};
    (sv.rows || []).forEach(r => { pay[r.id] = r.pay; });
    t.ok(!(sv.gap > 0), 'the guided show is not short (its floor)');
    ok(sx.Night.settle(s, sid, { pay: pay }), 'everybody is paid'); tell('SETTLE');
    /* comfortably full, not swamped (playtest 2026-11-28: the town's top band in a 45-person carport, 88 wanted in) */
    const room = s.rooms[sh.roomId], res = sh.result || {};
    t.ok(sx.Bands.publicDraw(s, s.bands[c0.closer]) <= room.cap * 1.9 + 1e-9, 'the local draw that closes fits the room (' + s.bands[c0.closer].name + ', ' + Math.round(sx.Bands.publicDraw(s, s.bands[c0.closer])) + ' for ' + room.cap + ')');
    t.ok((res.turnedAway || 0) <= room.cap / 4 && res.heads >= room.cap / 2, 'the guided room is full without turning the town away (' + res.heads + ' in, ' + (res.turnedAway || 0) + ' turned away, holds ' + room.cap + ')');
    t.ok(!sx.Tutorial.walking(s), 'the show played: no longer walked through');
    t.eq(at(), 'RATINGS:READ', 'then the ratings');
    hear(); tell('RATINGS');
    t.eq(at(), 'FEED:TAP', 'then the feed');
    // round 3 recheck: "go read a few on the phone" was said after the feed was read
    T.nudgedAt = s.clock.day - 5;
    t.ok(sx.Feed.list(s, { showId: sid, fresh: true }).length > 0 && !cur().held && /read a few/.test(cur().nudge || ''), 'posts nobody has looked at: the friend nudges to go read them');
    sx.Feed.read(s);
    t.ok(cur().held === true && cur().nudge === null && cur().nudgeLine === null, 'the feed was opened: that nudge is held, and the line still says to tap a post');
    hear();
    const lp = sx.Feed.list(s, { showId: sid }).find(p => p.lessonKey);
    t.ok(!!lp, 'a post about the show carries a lesson');
    if (lp) ok(sx.Feed.file(s, lp.id), 'it is filed'); tell();
    t.ok(at() === 'FILES:OPEN' && sx.Tutorial.deskOpen(s, 'drawer') && cur().target === 'drawer', 'then the folder in the drawer');
    hear(); tell('FILES');
    t.eq(seen, sx.Tutorial.STEPS, 'the fifteen steps are finished once each, in order');
    t.ok(!T.on && T.step === null && typeof T.done === 'number' && !T.skipped && sx.Tutorial.current(s) === null, 'the walkthrough is done');
    sx.Tutorial.notify = real;
    t.eq(sx.Tutorial.deskOpen(s, 'mug'), undefined, 'and the desk goes back to the rungs');
    // every line the guide said is one line of 25 words or fewer, with every slot filled
    t.ok(said.length >= 25, 'the guide said a line at every stage (' + said.length + ')');
    said.forEach(x => { const tx = x.replace(/^\S+ /, ''); t.ok(words(tx) <= 25 && !/\{|\}|undefined/.test(tx), x.split(' ')[0] + ' is 25 words or fewer, filled in'); });
    // an old save in the middle of spec 14's walkthrough: the nearest new step
    const o = copy(s); o.story.tutorial = { on: true, step: 'BILL', wrong: {}, requestId: T.requestId, showId: null, nudgedAt: 0, done: null, skipped: false };
    o.shows = {}; o.player.showsPlayed = 0;
    o.shows.old = { id: 'old', day: o.clock.day + 8, status: 'CONFIRMED', requestId: T.requestId, roomId: c0.roomId, hold: null, night: null,
                    bill: { slots: [], times: [], locked: false }, crew: {}, promo: {}, jobs: [] };
    const oc = sx.Tutorial.current(o);
    t.ok(oc && ['TAKE', 'DRAFT'].indexOf(oc.step) >= 0, 'an old save at BILL reads as a new step (' + (oc && oc.step) + ')');
    sx.Tutorial.notify(o, 'STEP');
    t.ok(sx.Tutorial.STEPS.indexOf(o.story.tutorial.step) >= 0 && o.story.tutorial.time === sx.Tutorial.TIME_BEATS, 'and notify() writes the new step down, the clock lesson counted as had');
  });

  /* ---------------- the walkthrough, played ---------------- */
  let played = null;
  /* the chapters and patches of a first show played by the checklist bot (it does not read the walkthrough's lines, so the
     walkthrough itself is driven in the section above; here the first show played is the one that counts) */
  H.section(t, 'the first show, start to finish', () => {
    const r = run.runGame({ seed: 'story-3', bot: 'checklist', weeks: 12, city: 'pensacola', text: false, sb: sb });
    t.ok(r.ok, 'twelve weeks play' + (r.error ? ': ' + r.error.message : ''));
    if (!r.ok) return;
    const s = played = r.state;
    const firstId = Object.keys(s.legacy.records).sort((x, y) => s.legacy.records[x].day - s.legacy.records[y].day)[0];
    const show = firstId && s.shows[firstId];
    t.ok(show && show.status === 'PLAYED', 'a real show was played (' + firstId + ')');
    const T = { done: show ? s.legacy.records[firstId].week !== undefined ? s.legacy.records[firstId].week : Math.floor(show.day / 7) : null };
    // chapters from their triggers
    const ch = s.story.chapters;
    t.ok(ch.GOING_AWAY && ch.GOING_AWAY.closed !== null, 'chapter 0 closed');
    t.ok(ch.DOORS_AT_8 && ch.DOORS_AT_8.closed === T.done, 'Doors at 8 closed the week the first show was settled');
    t.ok(ch.ANSWER_EVERYONE && ch.ANSWER_EVERYONE.opened === ch.DOORS_AT_8.closed, 'Answer everyone opened then');
    const keys = s.story.cutscenes.map(c => c.key);
    ['GOING_AWAY_open', 'GOING_AWAY_close', 'DOORS_AT_8_open', 'DOORS_AT_8_close', 'ANSWER_EVERYONE_open'].forEach(k => t.ok(keys.indexOf(k) >= 0, k + ' is queued'));
    t.ok(keys.indexOf('DOORS_AT_8_open') < keys.indexOf('DOORS_AT_8_close'), 'oldest first');
    t.eq(keys.length, new Set(keys).size, 'no cutscene is queued twice');
    t.ok(s.patches.DOORS_AT_8 && s.patches.DOORS_AT_8.week === T.done, 'the DOORS AT 8 patch was earned that week');
    const showOnly = ['COUNT_IT_TWICE', 'OUT_OF_STATE', 'PACKED', 'ON_THE_WALL', 'FIRST_SHOW_EVER', 'RAINED_OUT', 'WEEKEND_PICK'];
    t.ok(sb.Patches.all(s).filter(p => p.earned).length === Object.keys(s.patches).length, 'all() agrees with state.patches');
    const list = sb.Chapters.list(s);
    t.ok(list.length === Object.keys(ch).length && list[0].id === 'GOING_AWAY' && list[0].cutscenes.length === 2, 'list() gives the opened chapters with their cutscenes');
    t.eq(H.jsonIssues(s.story, 3), [], 'state.story is still JSON-safe');
    t.ok(!s.story.setup && keys.indexOf('GOING_AWAY_setup') < 0, 'a game not made to ask its setup later never queues the setup scene');
    /* the same finished first show on a game that asks afterwards: the setup goes to the front, and the scenes that
       stacked up behind the show wait, one an evening from tomorrow (spec 14) */
    const s2 = copy(s);
    s2.story.setup = 'LATER';
    t.ok(sb.Chapters.check(s2).indexOf('GOING_AWAY_setup') >= 0, 'with the first show settled the setup scene is queued');
    const k2 = s2.story.cutscenes.map(c => c.key);
    t.eq(k2.indexOf('GOING_AWAY_setup'), 0, 'at the front of the queue');
    t.eq(s2.story.setup, 'ASK', 'and the setup is open');
    sb.Chapters.check(s2);
    t.eq(s2.story.cutscenes.filter(c => c.key === 'GOING_AWAY_setup').length, 1, 'it is queued once');
    const d2 = s2.clock.day, rest = s2.story.cutscenes.slice(1);
    t.ok(rest.length >= 2 && !rest.some(c => c.key === 'DOORS_AT_8_close') && s2.story.seen.indexOf('DOORS_AT_8_close') >= 0, 'the first show\'s own scene goes in the box unplayed: the rating screens tell that night');
    t.ok(s2.story.cutscenes[0].slots.after === true && s2.story.cutscenes[0].slots.cold === false, 'the setup is queued as after the show');
    t.eq(rest.map(c => c.wait), rest.map((c, i) => d2 + 1 + i), 'each scene behind it waits for its own evening, from tomorrow');
    t.eq((sb.Chapters.nextCutscene(s2) || {}).key, 'GOING_AWAY_setup', 'tonight only the setup plays');
    sb.Chapters.markSeen(s2, 'GOING_AWAY_setup');
    t.eq(sb.Chapters.nextCutscene(s2), null, 'and nothing else the same night');
    s2.clock.day = d2 + 5;                                 // days skipped: still one an evening
    const first = sb.Chapters.nextCutscene(s2).key;
    t.eq(first, rest[0].key, 'the oldest scene plays first on a later evening');
    sb.Chapters.markSeen(s2, first);
    t.eq(sb.Chapters.nextCutscene(s2), null, 'the next one is not before the evening after');
    s2.clock.day += 1;
    t.eq((sb.Chapters.nextCutscene(s2) || {}).key, rest[1].key, 'then the next');
    t.ok(!s.story.cutscenes.some(c => 'wait' in c) && sb.Chapters.nextCutscene(s), 'a game that does not ask later keeps its scenes as they were');
  });

  /* ---------------- the name sheet at the first flyer (spec 14, night "5 Fri") ---------------- */
  H.section(t, 'the booking name is asked at the first flyer', () => {
    const s = sb.Game.newGame({ seed: 'story-name', citySlug: 'pensacola', bookingName: '', mark: { v: 1, seed: 'nm' }, tutorial: true, setupLater: true });
    t.eq(s.player.bookingName, '', 'a first-timer starts with no booking name');
    const T = s.story.tutorial, spec = () => { try { return sb.Jobs.flyerSpec(s, 'nm'); } catch (e) { return null; } };
    s.shows.nm = { id: 'nm', day: s.clock.day + 11, status: 'CONFIRMED', requestId: T.requestId, roomId: s.director.cast.roomId, hold: null, night: null,
                   bill: { slots: [], times: [], locked: false }, crew: {}, promo: {}, jobs: [], door: {} };
    T.step = 'FLYER'; T.showId = 'nm'; T.read = true;                       // put straight on the flyer
    const c = sb.Tutorial.current(s);
    t.ok(c && c.step === 'FLYER' && c.stage === 'NAME' && c.target === 'paper', 'the flyer step starts on the name, at the craft mat (' + (c && c.step + ':' + c.stage + ' ' + c.target) + ')');
    t.ok(sb.text.off || (c.more && c.more.split(/\s+/).length <= 25), 'in 25 words or fewer');
    const sp = spec();
    if (sp) t.eq(sp.presenter, '', 'the flyer has nobody presenting it yet');
    if (sp && sb.Flyer && sb.Flyer.text) t.ok(!/presents/.test(sb.Flyer.text(sp)), 'and it does not say a bare "presents"');
    t.eq(sb.Game.setBookingName(s, '   '), { ok: false, why: 'EMPTY' }, 'an empty name is refused');
    t.eq(s.player.bookingName, '', 'and nothing is saved');
    const r = sb.Game.setBookingName(s, '  Tin  Lid ', { treatment: 'stencil' });
    t.ok(r.ok && r.name === 'Tin Lid' && s.player.bookingName === 'Tin Lid', 'the name is saved, tidied');
    t.ok(s.player.mark.treatment === 'stencil' && s.player.mark.seed === 'nm', 'the lettering is the mark\'s treatment, and the rest of the mark is kept');
    const c2 = sb.Tutorial.current(s);
    t.ok(c2 && c2.step === 'FLYER' && c2.stage === 'MAKE', 'named, the flyer step goes on to laying it out (' + (c2 && c2.step + ':' + c2.stage) + ')');
    if (spec()) t.eq(spec().presenter, 'Tin Lid', 'and the flyer is presented by the name');
    const old = H.newGame(sb, { seed: 'story-name-old', tutorial: true });
    old.story.tutorial.step = 'FLYER';
    t.ok(sb.Tutorial.current(old) === null || sb.Tutorial.current(old).stage !== 'NAME', 'a game that has a name is never asked');
  });

  /* ---------------- the walkthrough's words: one line at a time, 25 words, the why under it ---------------- */
  H.section(t, 'the walkthrough lines fit the text budget', () => {
    const T = sb.Content.story.tutorial, C = sb.Content.story.coach, N = sb.Content.story.deskNew;
    /* a slot counts as two words (a band or a person with two names) */
    const words = x => String(x).replace(/\{[^}]+\}/g, 'Aa Bb').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    const lines = [['stayUp', T.stayUp]];
    t.ok(/stay up/.test(T.stayUp), 'staying up has its line');
    ['FIRST_OFF', 'MORE_OFF'].forEach(g => t.ok(/ten hours/.test(T.steps.WORD.stages[g] || ''), 'WORD:' + g + ' says a day off has ten hours'));
    t.ok(/ten hours/.test(T.steps.WAIT.stages.PLAY_OFF || '') && /mail/.test(T.steps.WAIT.stages.PLAY_OFF) && /to-do list/.test(T.steps.WAIT.stages.PLAY) && /call it a night/.test(T.steps.WAIT.stages.PLAY), 'the wait: the to-do list for the evening, or call it a night; a day off has ten hours and the mail');
    t.eq(Object.keys(T.steps.SETTLE.tabs || {}), ['ROOM', 'SOUND', 'TOURING', 'LOCALS', 'YOU'], 'paying out has a line for each part of the envelope, in the order it is paid');
    Object.keys(T.steps.SETTLE.tabs || {}).forEach(k => lines.push(['SETTLE.tabs.' + k, T.steps.SETTLE.tabs[k]]));
    const want = { TIME: ['B1', 'B2'], REQUEST: ['READ'], VET: ['LISTEN', 'PAGE', 'AROUND', 'WAIT'], ROOM: ['ASK', 'WAIT'], TAKE: ['TAKE', 'TELL', 'HELD'],
                   DRAFT: ['DRAFT', 'ORDER'], ASKS: ['LOCAL', 'KIDS', 'BAND', 'SOUND', 'WAIT'], FLYER: ['NAME', 'MAKE', 'PRINT', 'WAIT'], WORD: ['FIRST', 'MORE', 'FOR_YOU', 'WAIT'],
                   WAIT: ['JOBS', 'PLAY', 'EVE'], DOOR: ['PLAY', 'OPEN', 'DOOR'], SETTLE: ['SETTLE'], RATINGS: ['READ'], FEED: ['TAP'], FILES: ['OPEN'] };
    t.eq(Object.keys(want), sb.Tutorial.STEPS, 'every step of the walkthrough is checked');
    Object.keys(want).forEach(k => {
      const st = T.steps[k] || {};
      t.ok(st.text && T.where && T.where[k], k + ' has its why and its place on the map');
      t.ok(k === 'TIME' || k === 'RATINGS' || k === 'FILES' || st.nudge, k + ' has its nudge');
      want[k].forEach(g => t.ok(st.stages && st.stages[g], k + ':' + g + ' has its one line'));
      ['text', 'nudge', 'wrong', 'wrongSHORT', 'wrongNONE'].forEach(f => { if (st[f]) lines.push([k + '.' + f, st[f]]); });
      Object.keys(st.stages || {}).forEach(g => lines.push([k + ':' + g, st.stages[g]]));
      /* the two-option forms of a stage's line and of its nudge (the friend's calls, bigger moves B4) */
      Object.keys(st.two || {}).forEach(g => lines.push([k + '.two.' + g, st.two[g]]));
      Object.keys(st.twoNudges || {}).forEach(g => lines.push([k + '.twoNudges.' + g, st.twoNudges[g]]));
    });
    /* the friend's calls: two options and an opinion at the notebook and at the asks, and the house PA at the settle */
    t.eq([Object.keys(T.steps.DRAFT.two || {}), Object.keys(T.steps.ASKS.two || {}), Object.keys(T.steps.SETTLE.two || {})],
         [['OPEN', 'CLOSE'], ['LOCAL', 'KIDS', 'SOUND', 'SOUND_PA'], ['SETTLE_PA']], 'the two-option lines are the notebook\'s two, the asks\' four and the settle\'s one');
    Object.keys(T.steps).forEach(k => Object.keys(T.steps[k].two || {}).forEach(g => {
      const stage = g.replace(/_PA$/, ''), has = T.steps[k].stages[stage] || (k === 'DRAFT' && T.steps[k].stages.DRAFT);
      t.ok(!!has, k + '.two.' + g + ' is said through a stage the screens already know');
    }));
    ['OPEN', 'CLOSE'].forEach(g => t.ok(/I'd have/.test(T.steps.DRAFT.two[g]) && /your call/.test(T.steps.DRAFT.two[g]), 'DRAFT.two.' + g + ' is the friend\'s opinion, and the call is yours'));
    t.ok(!/\{sound\}/.test(T.steps.SETTLE.two.SETTLE_PA) && /\{touring\}/.test(T.steps.SETTLE.two.SETTLE_PA), 'the settle line for the house PA names nobody to pay for sound');
    t.ok(!/text \{sound\}$/.test(T.steps.ASKS.twoNudges.SOUND) && /house PA/.test(T.steps.ASKS.twoNudges.SOUND), 'the two-option sound nudge pushes neither way');
    t.ok(T.undone.ASKS_SOUND_TWO && !/\{sound\}/.test(T.undone.ASKS_SOUND_TWO), 'and "you still haven\'t ..." names no one when sound has two ways');
    /* the sentences the ratings say about each call: what the friend said first, three sentences at most, no "X, not Y" */
    ['CLOSER', 'OPENER', 'SOUND'].forEach(k => Object.keys(T.calls[k]).forEach(c => {
      const v = T.calls[k][c];
      t.ok(v.indexOf('{friend} said to ') === 0 && v.split(/\.\s/).length <= 3 && !/, not /.test(v) && words(v) <= 30, 'calls.' + k + '.' + c + ' is short and starts with the friend (' + words(v) + ' words)');
    }));
    /* what the spec says each part has to teach */
    t.ok(/every band, every time/.test(T.steps.VET.text), 'VET says everybody gets looked into, every time');
    t.ok(['bands', 'from', 'room', 'date', 'doors', 'music', 'price'].every(w => T.steps.FLYER.text.indexOf(w) >= 0), 'FLYER names the facts that have to be on it');
    t.ok(/early/.test(T.steps.WORD.stages.FIRST) && /earlier/.test(T.steps.WORD.text), 'WORD talks about getting it up early');
    t.ok(/calendar/.test(T.steps.ROOM.text) && /text the person/.test(T.steps.ROOM.text), 'ROOM: some rooms have a calendar, some you text a person');
    Object.keys(T.undone).forEach(k => lines.push(['undone.' + k, T.undone[k]]));
    Object.keys(T.deskWhy).forEach(k => lines.push(['deskWhy.' + k, T.deskWhy[k]]));
    sb.Tutorial.STEPS.forEach(k => { const o = sb.Tutorial.OPENS[k]; if (o) t.ok(!!N[o], o + ' has its note for when it opens'); });
    /* the desk has six things: a note for each, a few words on what it is for (the tour does the explaining) */
    t.eq(Object.keys(N).sort(), ['drawer', 'notebook', 'paper', 'phone', 'tonight', 'wall'], 'a desk note for each of the six things and nothing else');
    Object.keys(N).forEach(k => t.ok(words(N[k]) <= 12, 'deskNew.' + k + ' is a few words (' + words(N[k]) + ')'));
    t.ok(Object.keys(T.deskWhy).every(k => ['phone', 'notebook', 'paper', 'tonight', 'drawer', 'later'].indexOf(k) >= 0), 'the greyed lines are for the six things only');
    t.ok(!T.recap, 'the recap card is retired: the rating screens tell the night');
    /* the map of the show is its six parts (user 2026-11-28); looking into the band is part of the touring band */
    t.ok(/TOURING BAND > venue > locals > flyer > word out > show/.test(T.where.VET) && /TOURING BAND > venue > locals > flyer > word out > show/.test(C.TUT_REQUEST_READ.frames[0].caption), 'the map of the show is touring band > venue > locals > flyer > word out > show, and looking into them is the touring band');
    t.ok(!/\bcard\b/i.test(JSON.stringify(T.steps) + JSON.stringify(N)), 'no line calls the show page a card');
    t.ok(!/calendar/i.test(T.steps.WAIT.text) && /DATES/.test(T.steps.WAIT.text), 'the wait points at the notebook\'s DATES page, not a calendar');
    Object.keys(C).forEach(k => C[k].frames.forEach(f => f.lines.forEach(l => lines.push([k, l.say]))));
    lines.forEach(([k, v]) => t.ok(words(v) <= 25, k + ' is 25 words or fewer (' + words(v) + ')'));
    t.eq(Object.keys(C).sort(), ['TUT_DOOR', 'TUT_REQUEST_READ'], 'only the first message and the door are calls; every other step is its one line');
  });

  /* ---------------- the setup asked after the first show (spec 14) ---------------- */
  H.section(t, 'the setup is asked after the first show', () => {
    const cs = sb.Content.story.cutscenes, asks = c => c.frames.filter(f => f.ask).map(f => f.ask.id);
    t.eq(asks(cs.GOING_AWAY_open), [], 'the opening asks nothing');
    const op = cs.GOING_AWAY_open.frames, opWords = op.map(f => [f.caption].concat(f.lines.map(l => l.say)).join(' ')).join(' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    t.ok(op.length === 8 && opWords < 150, 'the opening is 8 frames and under 150 words (' + op.length + ', ' + opWords + ')');
    t.eq(op.slice(0, 5).map(f => f.art), ['CARPORT_NIGHT', 'STAGE_BAND', 'STAGE_BAND', 'CROWD_FRONT', 'CARPORT_EMPTY'], 'the five going-away show frames first');
    t.ok(op.some(f => f.art === 'KITCHEN_FLOOR') && op.some(f => f.art === 'HANDS_TIN' && f.lines.some(l => /yours if you want it/.test(l.say))), 'then the kitchen floor and the cash tin');
    /* the other ways in (story.openings): each hits the same beats as the carport one, and none repeats another's words */
    const ways = sb.Content.story.openings || {}, ids = Object.keys(ways);
    t.ok(ids.length >= 4 && ids.indexOf('CARPORT') < 0, 'there are other ways in besides the carport (' + ids.length + ')');
    const seenLines = {};
    ids.forEach(id => {
      const w = ways[id], fr = w.frames, text = JSON.stringify(w);
      const n = fr.map(f => [f.caption].concat(f.lines.map(l => l.say)).join(' ')).join(' ').split(/\s+/).filter(x => /[A-Za-z0-9]/.test(x)).length;
      t.eq(asks(w), [], id + ' asks nothing');
      t.ok(fr.length >= 6 && fr.length <= 9 && n < 150, id + ' is 6-9 frames and under 150 words (' + fr.length + ', ' + n + ')');
      t.ok(['band1', 'band2', 'band3'].every(b => fr.some(f => f.art !== 'POLICE_LIGHTS' && f.lines.some(l => l.who === b))), id + ': all three bands get a line on stage');
      t.ok(/\{band2Home\}/.test(text) && /\{town\}/.test(text) && /\{room\}/.test(text) && /\{bigCity\}/.test(text), id + ' names the town, the room, where the touring band is from and where {outgoing} is going');
      t.ok(fr.some(f => f.art === 'KITCHEN_FLOOR' && /\{sound\}/.test(f.caption)), id + ' splits the door on a kitchen floor');
      t.ok(fr.some(f => f.art === 'HANDS_TIN' && /dent in the lid/.test(f.caption) && f.lines.some(l => /yours if you want it/.test(l.say))), id + ' hands over the dented tin');
      const last = fr[fr.length - 1];
      t.ok(last.lines.some(l => l.who === 'outgoing' && /phone/.test(l.say)), id + ' ends on the goodbye that sends you to your phone');
      t.ok(!/\{bookingName\}/.test(text) && !/four songs/.test(text), id + ' never says a name nobody gave, or the carport\'s four songs');
      fr.forEach(f => f.lines.filter(l => l.say.split(/\s+/).length > 6).forEach(l => { t.ok(!seenLines[l.say], id + ': a line of its own (' + l.say.slice(0, 30) + ')'); seenLines[l.say] = 1; }));
    });
    const g = sb.Game.newGame({ seed: 'story-way', citySlug: 'pensacola', bookingName: '', tutorial: true, setupLater: true, goingAway: { band1: 'A', band2: 'B', band2Home: 'C', band3: 'D', opening: ids[0] } });
    t.eq(g.story.chapters.GOING_AWAY.refs.opening, ids[0], 'the game keeps which way in it was started with');
    t.eq(asks(cs.GOING_AWAY_name), ['name'], 'the booking name has its own frame, for somebody who has booked before');
    t.ok(!/\{bookingName\}/.test(JSON.stringify(cs.GOING_AWAY_open)), 'and the opening never says a name nobody has given yet');
    t.eq(asks(cs.GOING_AWAY_setup), ['how', 'band'], 'the setup scene asks how to play and your band');
    const how = cs.GOING_AWAY_setup.frames[0].ask;
    t.eq(how.options.map(o => o.v), ['EASY', 'REALISTIC', 'DIFFICULT'], 'three ways to play');
    t.ok(how.options.every(o => o.level === o.v && o.note) && how.options[1].def && how.toggle && how.toggle.id === 'bills', 'each stamped, with a note, the middle one usual, and the day job tick box');
    const words = x => String(x).replace(/\[\?[^:\]]*:/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    cs.GOING_AWAY_setup.frames.forEach(f => f.lines.forEach(l => String(l.say).replace(/^\[\?[^:]*:|\]$/g, '').split('|').forEach(v =>
      t.ok(words(v) <= 25, 'a setup line is 25 words or fewer (' + words(v) + ')'))));

    const opts = { seed: 'story-setup', citySlug: 'pensacola', bookingName: 'Tin Lid', settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tutorial: true };
    const s = sb.Game.newGame(Object.assign({ setupLater: true }, opts));
    t.eq([s.story.setup, sb.Chapters.setup(s)], ['LATER', 'LATER'], 'a first-timer\'s game asks its setup later');
    t.ok(s.story.tutorial.on && s.settings.bills && s.settings.fog === 'NORMAL' && s.player.dayJob !== 'NONE', 'the first show is guided, realistic, with the day job on');
    t.ok(!s.story.cutscenes.some(c => c.key === 'GOING_AWAY_setup'), 'nothing is queued while the walkthrough is on');
    sb.Chapters.check(s);
    t.eq(s.story.setup, 'LATER', 'and looking again changes nothing');
    t.eq(sb.Game.newGame(Object.assign({ setupLater: true }, opts, { tutorial: false })).story.setup, undefined, 'somebody who booked before was asked already');
    s.clock.opened = 0;                                   // the first morning has been played
    t.ok(!sb.Game.setSetting(s, 'bills', false).ok && s.settings.bills, 'the day job cannot change during the first show');
    /* the walkthrough ends (here: skipped mid-game): the setup scene is waiting at once */
    sb.Tutorial.skip(s);
    t.eq((sb.Chapters.nextCutscene(s) || {}).key, 'GOING_AWAY_setup', 'when the walkthrough is over the setup scene is on the queue');
    t.eq(s.story.setup, 'ASK', 'and open');
    const sl = sb.Chapters.slots(s, 'GOING_AWAY_setup');
    t.ok(sl.cold === true && sl.after === false, 'skipped before the show: the setup is queued cold, not as after a show');
    const f0 = cs.GOING_AWAY_setup.frames[0], said = sb.text.render(f0.caption, sl, null) + ' ' + sb.text.render(f0.lines[0].say, sl, null);
    t.ok(!/You did one|kitchen again/.test(said) && /packed/.test(said), 'and its words do not say a show was played (' + said + ')');
    t.ok(sl.outgoing && sl.rent, 'its slots are filled (' + sl.outgoing + ', ' + sl.rent + ')');
    const fund0 = s.money.fund, job0 = s.player.dayJob, shifts0 = copy(s.week.shifts);
    t.ok(sb.Game.setSetting(s, 'fog', 'OPEN').ok && sb.Game.setSetting(s, 'windows', 'FORGIVING').ok && s.settings.fog === 'OPEN', 'how to play changes at once');
    const r = sb.Game.setSetting(s, 'bills', false);
    t.ok(r.ok && s.settings.bills === true && s.settings.billsNext === false, 'the day job off is kept for the next week');
    t.eq([s.player.dayJob, s.week.shifts, s.money.fund], [job0, shifts0, fund0], 'nothing changes in the middle of the week');
    sb.Game.setSetting(s, 'bills', true);
    t.ok(!('billsNext' in s.settings), 'picking how it is now takes the change back');
    sb.Game.setSetting(s, 'bills', false);
    sb.Chapters.markSeen(s, 'GOING_AWAY_setup');
    t.eq(s.story.setup, 'DONE', 'once the scene has played the setup is done');
    t.ok(!sb.Game.setSetting(s, 'bills', true).next && s.settings.billsNext === false, 'and the day job is not asked again');
    t.ok(sb.Game.turnBills(s), 'the week turns');
    t.ok(s.settings.bills === false && !('billsNext' in s.settings) && s.player.dayJob === 'NONE' && s.money.bank === null, 'and the day job and the rent are gone');
    t.eq(s.money.fund, fund0 + sb.Config.MONEY.BILLS_OFF.fund, 'the cash box keeps its show money and gets the float');
    sb.Week.resetShape(s);
    t.eq(s.week.shifts.map((x, i) => x ? i : -1).filter(i => i >= 0), sb.Config.BILLS_OFF_BUSY, 'the week has the hours of a life without a day job');
    t.ok(!sb.Game.turnBills(s), 'a second turn changes nothing');
    const old = sb.Game.newGame(opts);
    t.ok(!sb.Game.turnBills(old) && old.settings.bills, 'a game with nothing waiting is left alone');
    t.eq(H.jsonIssues(s.story, 3), [], 'state.story is still JSON-safe');
  });

  /* ---------------- chapters and patches from what the engine records ---------------- */
  H.section(t, 'triggers', () => {
    if (!played) { t.note('story: no played game, triggers skipped'); return; }
    const s = copy(played);
    const open = id => !!s.story.chapters[id];
    const check = () => sb.Chapters.check(s).concat(sb.Patches.check(s));
    let got;

    // the touring band of a confirmed show: Out of state
    if (!open('OUT_OF_STATE')) {
      const id = Object.keys(s.shows).filter(k => s.shows[k].status === 'PLAYED')[0];
      s.shows[id].bill.slots[0].role = 'TOURING';
      got = check();
      t.ok(got.indexOf('OUT_OF_STATE') >= 0, 'a touring band on a show opens Out of state');
    } else t.ok(true, 'Out of state opened in play');

    // a thin night
    const recs = Object.keys(s.legacy.records).map(k => s.legacy.records[k]).sort((a, b) => a.day - b.day);
    if (!open('THIN')) { recs[recs.length - 1].verdict = 'THIN'; got = check(); t.ok(got.indexOf('THIN') >= 0, 'a thin show opens Thin'); }
    else t.ok(true, 'Thin opened in play');

    // word of mouth
    if (!open('ASK_FOR_YOU')) {
      s.requests.q900 = { id: 'q900', kind: 'REFERRAL', referrerId: 'someone-else', bandId: null, day: s.clock.day - 1, status: 'NEW', dates: [] };
      got = check();
      t.ok(got.indexOf('ASK_FOR_YOU') >= 0 && s.patches.ASK_FOR_YOU, 'a referral that is not from the outgoing booker opens Say to ask for you and earns its patch');
      t.ok(s.legacy.firsts.some(f => f.k === 'WORD_OF_MOUTH'), 'and marks FIRST.WORD_OF_MOUTH');
    } else t.ok(true, 'Say to ask for you opened in play');

    // the name
    s.player.stage = 3; got = check();
    t.ok(got.indexOf('ALL_AGES') >= 0, 'stage 3 opens the all-ages chapter');
    s.player.stage = 4; got = check();
    t.ok(got.indexOf('WATCHING') >= 0, 'stage 4 opens Somebody\'s watching');
    s.legacy.firsts.push({ k: 'ROOM_KEPT', week: s.clock.week, text: '', refs: {} }); got = check();
    t.ok(got.indexOf('ALL_AGES:closed') >= 0 && got.indexOf('ROOM_TOWN_DIDNT_HAVE') >= 0, 'a room kept a year closes it and earns the patch');
    t.ok(s.story.cutscenes.some(c => c.key === 'ALL_AGES_close'), 'with its closing cutscene');

    // the most-used room closes
    const top = recs[0].roomId;
    recs.forEach(r => { r.roomId = top; });
    s.rooms[top].open = false; s.rooms[top].closedWeek = s.clock.week; s.rooms[top].closedWhy = 'SOLD';
    got = check();
    t.ok(got.indexOf('LAST_CALL') >= 0 && got.indexOf('ROOM_GONE') >= 0 && got.indexOf('CONDOS') >= 0, 'the most-used room sold: Last call, the room-gone drop, CONDOS (' + got.join(' ') + ')');
    t.ok(s.story.cutscenes.some(c => c.key === 'ROOM_GONE' && c.slots.gone === s.rooms[top].name), 'the drop names the room');

    // the money ladder
    s.player.couch = true; got = check();
    t.ok(got.indexOf('COUCH') >= 0 && s.patches.COUCH && s.story.drops.COUCH !== undefined, 'the couch: the drop and the button');

    // shows played, the clock
    s.player.showsPlayed = 50; got = check();
    t.ok(got.indexOf('SHOWS_50') >= 0 && got.indexOf('YOU_ARE_THE_DOOR') >= 0 && got.indexOf('DANA_TUESDAY') >= 0, '50 shows: the patch, the door button, Dana\'s Tuesday');
    t.ok(!s.patches.SHOWS_100, 'not yet 100');
    s.clock.week = 520; got = check();
    t.ok(got.indexOf('TEN_YEARS') >= 0, 'ten years');

    // the small counters
    const c = s.story.counts;
    c.secondToLast = 10; c.flyerSameDay = 5; c.doneBy = 10; c.fourPeople = 1; c.swaps = 1; c.copsCame = 1;
    got = check();
    ['SECOND_TO_LAST', 'FLYER_SAME_DAY', 'DONE_BY_1030', 'FOUR_PEOPLE', 'SWAP', 'COPS_CAME'].forEach(id => t.ok(got.indexOf(id) >= 0 || ((id === 'SWAP' || id === 'FOUR_PEOPLE') && !!s.patches[id]), id + ' from its counter'));   // the swap of week 5, or a four-person night, may already have been played
    t.ok(got.indexOf('SWAP:closed') >= 0 || open('SWAP'), 'a swap played opens (and closes) The swap');
    t.eq(check(), [], 'nothing is earned or opened twice');
    Object.keys(s.patches).forEach(id => t.ok(typeof s.patches[id].week === 'number' && s.patches[id].refs && typeof s.patches[id].refs === 'object', id + ' is { week, refs }'));

    // answering everyone: eight clean weeks with replies; one ignored request breaks the run
    // (the twelve played weeks may have left a request unanswered in their last week: these eight start clean)
    const clean = st => Object.keys(st.requests).forEach(k => { if (st.requests[k].status === 'IGNORED') st.requests[k].closedDay = -1; });
    const a = copy(played); a.patches = {}; a.story.counts = {}; clean(a);
    for (let i = 0; i < 8; i++) { sb.Patches.replied(a); sb.Patches.weekly(a); }
    t.ok(sb.Patches.check(a).indexOf('ANSWER_EVERYONE') >= 0, 'eight weeks of answering everyone earns the patch');
    const b = copy(played); b.patches = {}; b.story.counts = {}; clean(b);
    for (let i = 0; i < 7; i++) { sb.Patches.replied(b); sb.Patches.weekly(b); }
    b.requests.q901 = { id: 'q901', kind: 'COLD', status: 'IGNORED', closedDay: (b.clock.week - 1) * 7 + 2, dates: [] };
    sb.Patches.weekly(b);
    t.ok(b.story.counts.answerRun === 0 && sb.Patches.check(b).indexOf('ANSWER_EVERYONE') < 0, 'a request left unanswered starts the run over');
  });

  /* ---------------- save and load ---------------- */
  H.section(t, 'save and load', () => {
    if (!played) { t.note('story: no played game, save round-trip skipped'); return; }
    const text = sb.Save.exportText(played);
    const r = sb.Save.importText(text);
    t.ok(r && r.ok && r.state.v === sb.SAVE_VERSION, 'the save loads');
    if (!r || !r.ok) return;
    t.eq(r.state.story, played.story, 'state.story round-trips');
    t.eq(r.state.patches, played.patches, 'state.patches round-trips');
    t.eq(sb.Chapters.check(r.state).concat(sb.Patches.check(r.state)), [], 'and nothing new opens on load');
    // a version-2 save: no story, no patches
    const old = copy(played); delete old.story; delete old.patches; old.v = 2;
    let m = null;
    try { m = sb.Save.importText(JSON.stringify({ v: 2, state: old })); } catch (e) { t.fail('a version-2 save threw: ' + e.message); return; }
    t.ok(m && m.ok && m.state.v === 3 && sb.SAVE_VERSION === 3, 'a version-2 save is brought up to version 3');
    if (!m || !m.ok) return;
    const st = m.state.story;
    t.ok(st && st.tutorial.on === false && st.tutorial.skipped === false && st.tutorial.step === null, 'its walkthrough is off, not skipped');
    t.eq(st.cutscenes, [], 'no cutscenes wait');
    t.eq(st.toasts, [], 'no patch cards wait');
    t.ok(st.chapters.DOORS_AT_8 && st.seen.indexOf('DOORS_AT_8_open') >= 0, 'the chapters already lived are in the box');
    t.ok(m.state.patches.DOORS_AT_8 && !m.state.patches.SKIPPED_TUTORIAL, 'the patches already earned are on the jacket');
    // a fixture with no story at all still works
    const f = golden.build(sb, { notebook: true });
    delete f.state.story; delete f.state.patches;
    t.eq(sb.Tutorial.current(f.state), null, 'current() on a state with no story is null');
    t.ok(Array.isArray(sb.Chapters.check(f.state)) && f.state.story && f.state.patches, 'check() fills the defaults in');
  });

  /* ---------------- the running order ---------------- */
  H.section(t, 'the running order', () => {
    const f = golden.build(sb, { notebook: true });
    const ids = f.show.bill.slots.map(x => x.bandId);
    const perms = a => a.length < 2 ? [a] : a.reduce((o, x, i) => o.concat(perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p))), []);
    const rows = perms(ids).map(order => {
      const st = copy(f.state), sh = st.shows[f.show.id];
      sh.bill.slots = order.map(id => sh.bill.slots.filter(x => x.bandId === id)[0]);
      const n = sb.Model.resolve(st, sh, sb.Forecast.lens(st, 'TRUTH', { stale: false }), {}).night;
      return { order: order, state: st, show: sh, q: n.q, ok: sb.Chapters.billOrder(st, sh), peak: n.sets.filter(x => x.peak)[0] };
    });
    const right = rows.filter(r => r.ok.ok);
    t.eq(right.length, 1, 'one order of the golden bill is the booker\'s');
    if (right.length !== 1) return;
    const R = right[0], sl = R.show.bill.slots;
    t.ok(sl[sl.length - 2].role === 'TOURING' && sl[sl.length - 1].bandId === R.ok.closer, 'touring band second to last, the biggest local draw last');
    rows.filter(r => r !== R).forEach(r => {
      t.ok(R.q > r.q, 'that order beats ' + r.order.join(' ') + ' (' + R.q + ' against ' + r.q + ')');
      t.ok(R.peak.present >= r.peak.present, 'and the touring band plays to as full a room or fuller (' + R.peak.present + ' against ' + r.peak.present + ')');
      t.ok(r.ok.why === 'TOURING_SLOT' || r.ok.why === 'CLOSER', 'billOrder says why ' + r.order.join(' ') + ' is wrong (' + r.ok.why + ')');
    });
    // feedback names it: the wrong order shows as a loss under ORDER, the right one does not
    const lossOf = r => {
      const c = sb.Feedback.causes(r.state, r.show.id).filter(x => x.cause === 'ORDER')[0];
      return c ? c.d : 0;
    };
    const worst = rows.slice().sort((a, b) => a.q - b.q)[0];
    t.ok(lossOf(worst) < -0.5, 'feedback counts the worst order as a loss under ORDER (' + lossOf(worst) + ')');
    t.ok(Math.abs(lossOf(R)) < 0.5, 'and the booker\'s order as none (' + lossOf(R) + ')');
    const C = sb.Content.feedback;
    const hasOrderText = JSON.stringify(C || {}).indexOf('second to last') >= 0;
    t.ok(hasOrderText, 'the feedback content has a line that says second to last');
  });
  /* ---------------- what the friend and the reminder say is true (round 3, verify runs a and b) ---------------- */
  H.section(t, 'the friend and the reminder: one name for the host, the stop that says what is left, no sheet that is not there', () => {
    const load = require('../load.js');
    const SB = H.fresh({ packs: ['pensacola'], text: true });
    try { load.run('js/ui/components.js'); load.run('js/ui/story.js'); } catch (e) { t.fail('the story screen file loads in Node: ' + e.message); return; }
    const S = SB.UI.story, C = SB.Content.story.tutorial, A = C.after;
    function toEvening(g) {
      for (let k = 0; k < 80; k++) {
        const st = g.clock.stop;
        if (st && st.kind === 'EVENING') return st;
        const r = SB.Week.step(g);
        if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(g, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      }
      return null;
    }

    // 1. the clock stays on SHOW_NIGHT after the show: the line follows the show, not the stop
    const g = H.newGame(SB, { seed: 'fix-clock-1', tutorial: false });
    toEvening(g);
    const room = Object.keys(g.rooms)[0], day = g.clock.day;
    g.shows.f1 = { id: 'f1', status: 'CONFIRMED', by: 'player', day: day, roomId: room, zoneId: g.rooms[room].zoneId, bill: { slots: [], locked: false }, jobs: [] };
    g.clock.stop = { kind: 'SHOW_NIGHT', showId: 'f1' };
    const tn = { stop: 'SHOW_NIGHT', day: day };
    t.ok(/on tonight/.test(S.closedLine(tn, g).t), 'before the doors the line says the show is on tonight');
    g.shows.f1.night = { ended: true };
    t.ok(/over/.test(S.closedLine(tn, g).t) && !/on tonight/.test(S.closedLine(tn, g).t), 'with the doors shut it says the show is over and the envelope is waiting');
    g.shows.f1.status = 'PLAYED'; g.shows.f1.night = null;
    const after = S.closedLine(tn, g);
    t.ok(!/on tonight/.test(after.t) && !/Go to the night screen/.test(after.t), 'once the show is played it does not say it is on tonight ("' + after.t + '")');
    t.ok(/done/.test(after.t) && /PLAY ON/.test(after.t), 'it says the show is done and what moves the day on');
    t.eq(after.after, true, 'and says it is the after');
    const rem = S.reminder(g);
    t.ok(!/on tonight|night screen/.test(rem.list[0].text), 'the standing NEXT line after the show does not send you back to the night screen ("' + rem.list[0].text + '")');

    // 2. "it still has no room", and "do that tonight" only when tonight can do it
    const f = H.newGame(SB, { seed: 'fix-clock-2', tutorial: false });
    toEvening(f);
    const r2 = Object.keys(f.rooms)[0], d2 = f.clock.day, b2 = Object.keys(f.bands)[0];
    Object.keys(f.requests || {}).forEach(k => { f.requests[k].status = 'PASSED'; });
    f.shows.l1 = { id: 'l1', status: 'CONFIRMED', by: 'player', day: d2 + 2, roomId: r2, zoneId: f.rooms[r2].zoneId, bill: { slots: [], locked: false }, jobs: [] };
    let one = S.firsts(f, {});
    t.ok(one && /it still has no bands\./.test(one.text) && /Do that tonight before anything else/.test(one.text), 'a show with no bands says it still has none, and to do that tonight');
    t.ok(!/it's still has|still has no bands\. Do that tonight.*still has/.test(one.text), 'with no "it\'s still has" in it');
    [ 'LATE', 'LATE_WAIT', 'LATE_HOURS', 'LATE_SOON' ].forEach(k => t.ok(A[k] && !/it's still/.test(A[k]) && /\{n\} days out/.test(A[k]), 'after.' + k + ' reads right'));
    t.ok(!/Do that tonight/.test(A.LATE_WAIT) && !/Do that tonight/.test(A.LATE_SOON) && !/Do that tonight/.test(A.LATE_HOURS), 'only LATE says to do it tonight');
    // an ask for the bands is already out: nobody can fix it tonight
    f.asks.l1a = { id: 'l1a', kind: 'BAND_PLAY', toId: b2, showId: 'l1', status: 'SENT', payload: {}, answer: null };
    delete f.seenKeys;
    one = S.firsts(f, {});
    t.ok(one && /still has no bands/.test(one.text) && !/Do that tonight/.test(one.text) && /morning/.test(one.text), 'with an answer on its way it says to wait for the phone');
    delete f.asks.l1a;
    // no hours left
    const tn2 = SB.Week.tonight(f);
    SB.Week.spend(f, tn2.left + 1);
    one = S.firsts(f, {});
    t.ok(one && !/Do that tonight/.test(one.text) && /first thing tomorrow/.test(one.text), 'with no hours left it says tomorrow');
    // a room that is too late to ask for
    const h = H.newGame(SB, { seed: 'fix-clock-3', tutorial: false });
    toEvening(h);
    Object.keys(h.requests || {}).forEach(k => { h.requests[k].status = 'PASSED'; });
    h.shows.l2 = { id: 'l2', status: 'DRAFT', by: 'player', day: h.clock.day + 3, roomId: null, zoneId: null, bill: { slots: [], locked: false }, jobs: [] };
    one = S.firsts(h, {});
    t.ok(one && /still has no room/.test(one.text) && !/Do that tonight/.test(one.text) && /at least \d+ days/.test(one.text), 'a show three days out with no room is too late to ask for one, and says so');

    // 3. the friend never points at a sheet that is not open, or a skip button that is not there
    const real = SB.Tutorial.current;
    const T = C.steps;
    try {
      const mk = (step, stage, more) => ({ step: step, n: 9, of: 15, target: 'tonight', stage: stage, wait: false, bandId: null, showId: 'f1', jobId: null, text: T[step].text, more: more, held: false, nudge: null, nudgeLine: null, wrong: null, opens: null });
      const w = H.newGame(SB, { seed: 'fix-clock-4', tutorial: true });
      SB.Tutorial.current = () => mk('WORD', 'PICK', T.WORD.stages.PICK);
      SB.UI.wordOut = { isOpen: () => false };
      let m = S.messages(w);
      t.ok(m && /to-do list/.test(m.list[0].text) && !/press DONE/.test(m.list[0].text), 'the sheet is shut: the friend says how to open it, not "press DONE" ("' + (m && m.list[0].text) + '")');
      SB.UI.wordOut = { isOpen: () => true };
      m = S.messages(w);
      t.ok(m && /press DONE/.test(m.list[0].text), 'the sheet is open: the friend talks about the sheet');
      SB.Tutorial.current = () => mk('WAIT', 'PLAY', T.WAIT.stages.PLAY);
      const sp = SB.Week.skipPlan;
      SB.Week.skipPlan = () => null;
      m = S.messages(w);
      t.ok(m && /call it a night/.test(m.list[0].text) && !/skip/.test(m.list[0].text), 'no skip on the clock tonight: the friend does not say to skip ("' + (m && m.list[0].text) + '")');
      SB.Week.skipPlan = () => ({ day: 9, stopDay: 9, why: 'SHOW', showDay: 9, nights: 3 });
      m = S.messages(w);
      t.ok(m && /skip ahead/.test(m.list[0].text), 'with a skip on the clock the friend says so');
      SB.Week.skipPlan = sp;
    } finally { SB.Tutorial.current = real; delete SB.UI.wordOut; }

    // 4. one name for the host: the nickname the room card and the phone use
    const n = H.newGame(SB, { seed: 'fix-clock-5', tutorial: true });
    const host = n.director.cast.host || (n.rooms[n.director.cast.roomId] || {}).ownerId, p = n.people[host];
    if (!p) { t.fail('the guided show has a host person'); return; }
    p.first = 'Brittany'; p.last = 'Whitfield'; p.nick = 'Cowbell';
    t.eq(SB.Tutorial.slots(n).host, 'Cowbell', 'the friend names the host by the nickname the room card uses');
    p.nick = null;
    t.eq(SB.Tutorial.slots(n).host, 'Brittany Whitfield', 'with no nickname, by the full name the card uses');
  });
};
