'use strict';
// evening.test — things to do with the rest of the night (design/spec/12-day-activities.md), through SB.Evening only:
//   * every evening offers the eleven: six at home, five out (a show, or the open mic when none is on), each with its
//     hours, plain words and the benefit it gives;
//   * pressing one does it on the spot: its hours come off tonight's clock and its benefit lands at once;
//   * refusals: not enough time (nothing changes), once a night, once a week, a shift on a work night, the night called;
//   * the same thing again inside a week gives half, then a quarter, and the list says so before the tap;
//   * going to bed early ends the night and tomorrow has an extra hour; a run makes tomorrow's work a zone steadier.
const H = require('../helpers.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Jobs', 'Mail', 'Money', 'Stress', 'Rooms', 'Bands', 'People', 'Notebook', 'Crowd', 'Territory', 'Evening'];
  if (!H.needs(t, NEED, 'the evening activities')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config;
  const tonight = s => SB.Week.tonight(s);
  const item = (s, id) => SB.Evening.list(s).filter(v => v.id === id)[0];
  const ofType = (s, type) => SB.Evening.list(s).filter(v => v.type === type);
  function toEvening(s) {
    for (let g = 0; g < 80; g++) {
      const st = s.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(s);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      else if (r.stop && r.stop.kind === 'SHOW_NIGHT') SB.Night.auto(s, r.stop.showId, { settle: 'FAIR' });
      else if (r.stop && r.stop.kind === 'END_OF_WEEK') { SB.Week.close(s); const rep = s.week.report; if (rep && rep.bills) SB.Week.payBills(s, {}); SB.Week.nextWeek(s); }
    }
    return null;
  }
  const next = s => { SB.Week.endNight(s); return toEvening(s); };
  const game = seed => { const s = H.newGame(SB, { seed: seed, tutorial: false }); toEvening(s); return s; };

  H.section(t, 'the list: eleven things, at home and out', () => {
    const s = game('eve-list');
    const L = SB.Evening.list(s);
    const types = Array.from(new Set(L.map(v => v.type)));
    t.eq(types.filter(x => ['JOURNAL', 'WORKOUT', 'BED_EARLY', 'POST_PAGE', 'DIG_BANDS', 'STICKERS'].indexOf(x) >= 0).length, 6, 'six at home');
    t.ok(types.indexOf('SHOW') >= 0 || types.indexOf('OPEN_MIC') >= 0, 'a show to go to, or the open mic when nothing is on');
    ['DROP_BY', 'MARKET', 'FRIENDS', 'SHIFT'].forEach(x => t.ok(types.indexOf(x) >= 0, x + ' is offered'));
    t.ok(L.every(v => v.label && v.benefit), 'every one has a button label and a benefit line');
    t.ok(L.every(v => !/[A-Z]{2,}_/.test(v.label + v.benefit)), 'no game ids in the words');
    t.eq(L.filter(v => v.where === 'HOME').length, 6, 'six at home');
    const firstOut = L.findIndex(v => v.where === 'OUT');
    t.ok(L.slice(firstOut).every(v => v.where === 'OUT'), 'at home first, then out');
    t.eq(item(s, 'JOURNAL').hours, 0.5, 'the journal is half an hour');
    t.eq(item(s, 'WORKOUT').hours, 1, 'a run is an hour');
    t.eq(item(s, 'STICKERS').hours, 2, 'stickers are two hours');
    t.eq(item(s, 'SHIFT').hours, 6, 'a shift is six');
  });

  H.section(t, 'doing one takes its hours and gives its benefit', () => {
    const s = game('eve-do');
    const left = tonight(s).left, st = s.player.stress;
    const r = SB.Evening.doIt(s, 'JOURNAL');
    t.ok(r.ok !== false, 'journal: done');
    t.eq(tonight(s).left, left - 0.5, 'half an hour off tonight');
    t.ok(s.player.stress < st, 'stress is down');
    t.ok(typeof r.text === 'string' && r.text.length > 0, 'it says what happened');
    t.ok((s.week.log || []).some(x => x.t === 'EVENING' && x.act === 'JOURNAL'), 'the day log has it');
    const again = SB.Evening.doIt(s, 'JOURNAL');
    t.eq(again.code, 'ALREADY', 'once a night');

    const f = s.player.followers;
    t.ok(SB.Evening.doIt(s, 'POST_PAGE').ok !== false, 'a post: done');
    t.eq(s.player.followers, f + C.EVENING.POST_PAGE.followers, 'followers up');

    const nbKey = Object.keys(s.notebook.est).filter(k => /^draw:/.test(k));
    const before = nbKey.filter(k => s.notebook.est[k].n).length;
    t.ok(SB.Evening.doIt(s, 'DIG_BANDS').ok !== false, 'digging: done');
    t.ok(nbKey.filter(k => s.notebook.est[k].n).length > before, 'a local band is in the notebook now');
  });

  H.section(t, 'not enough time: refused, nothing changes', () => {
    const s = game('eve-time');
    SB.Week.spend(s, tonight(s).left);
    const st = s.player.stress, left = tonight(s).left;
    const r = SB.Evening.doIt(s, 'FRIENDS');
    t.eq(r.code, 'NO_TIME', 'two hours do not fit an hour of staying up');
    t.ok(/time/i.test(r.why), 'and it says why');
    t.eq([s.player.stress, tonight(s).left], [st, left], 'nothing was spent or eased');
    t.eq(item(s, 'FRIENDS').ok, false, 'the list says so before the tap');
  });

  H.section(t, 'again inside a week: half, then a quarter', () => {
    const s = game('eve-repeat');
    const f0 = s.player.followers;
    SB.Evening.doIt(s, 'POST_PAGE');
    const one = s.player.followers - f0;
    next(s);
    t.ok(item(s, 'POST_PAGE').factor === 0.5 && item(s, 'POST_PAGE').note, 'the next night it says half as much');
    const f1 = s.player.followers;
    SB.Evening.doIt(s, 'POST_PAGE');
    t.eq(s.player.followers - f1, Math.round(one / 2), 'and gives half');
    next(s);
    t.eq(item(s, 'POST_PAGE').factor, 0.25, 'a third time: a quarter');
  });

  H.section(t, 'the art market and the record store are different places', () => {
    const s = game('eve-places');
    const m = item(s, 'MARKET'), other = m.key === 'ART' ? 'SHOP' : 'ART', day = SB.Week.tonight(s).day != null ? SB.Week.tonight(s).day : s.clock.day;
    s.evening = { log: [{ t: 'MARKET', k: other, day: s.clock.day }] };
    t.eq(item(s, 'MARKET').factor, 1, 'an outing to the other place does not cut this one');
    s.evening.log.push({ t: 'MARKET', k: m.key, day: s.clock.day });
    t.eq(item(s, 'MARKET').factor, 0.5, 'the same place again: half');
  });

  H.section(t, 'a show keeps one name when its bill locks', () => {
    const golden = require('../fixtures/golden.js');
    const f = golden.build(SB, { notebook: true });
    delete f.show.bill.billing;
    f.show.bill.locked = false;
    const before = SB.Jobs.showName(f.state, f.show), titleBefore = SB.Jobs.todo(f.state).filter(b => b.showId === 's1')[0];
    SB.Shows.lock(f.state, 's1');
    t.eq(SB.Jobs.showName(f.state, f.show), before, 'the name is the same after the bill locks');
    t.eq(SB.Jobs.flyerSpec(f.state, 's1').billing[0].name, before, 'and it is the flyer headline');
    const titleAfter = SB.Jobs.todo(f.state).filter(b => b.showId === 's1')[0];
    t.ok(!titleBefore || !titleAfter || titleBefore.title === titleAfter.title, 'and the to-do title');
  });

  H.section(t, 'once a week: stickers and dropping by', () => {
    const s = game('eve-week');
    const money = s.money.fund + (s.money.bank || 0), word = s.town.word, regs = s.regulars.total || 0;
    t.ok(SB.Evening.doIt(s, 'STICKERS').ok !== false, 'stickers: done');
    t.eq(s.money.fund + (s.money.bank || 0), money - item(s, 'STICKERS').cost, 'they cost about $15');
    t.ok(s.town.word > word, 'word of mouth up');
    t.ok((s.regulars.total || 0) > regs, 'a few regulars');
    next(s);
    t.eq(SB.Evening.doIt(s, 'STICKERS').code, 'ALREADY', 'not again this week');
    const drop = ofType(s, 'DROP_BY')[0];
    if (!drop) { t.note('no known room to drop by'); return; }
    const room = s.rooms[drop.id.split(':')[1]], rel = room.ownerRel;
    const r = SB.Evening.doIt(s, drop.id);
    t.ok(r.ok !== false, 'dropping by: done');
    t.eq(room.ownerRel, rel + C.EVENING.DROP_BY.ownerRel, 'the owner likes you more');
    t.eq(SB.Evening.doIt(s, drop.id).code, 'ALREADY', 'once a week per room');
  });

  H.section(t, 'bed early: the night ends, tomorrow has an extra hour', () => {
    const s = game('eve-bed');
    const capTomorrow = SB.Week.view(s).days[1].cap;
    const st = s.player.stress;
    const r = SB.Evening.doIt(s, 'BED_EARLY');
    t.ok(r.ok !== false && r.callNight === true, 'done, and it asks for the night to be called');
    t.ok(s.player.stress < st, 'a little less stress');
    t.eq(s.player.rested, { day: tonight(s).day + 1, hours: 1 }, 'rested for tomorrow');
    next(s);
    const n = tonight(s);
    t.eq(n.cap, capTomorrow.DAY + capTomorrow.NIGHT + 1, 'tomorrow has an extra hour');
  });

  H.section(t, 'a run: tomorrow is a zone steadier', () => {
    const s = game('eve-run');
    SB.Evening.doIt(s, 'WORKOUT');
    t.eq(SB.Evening.steadier(s, 'STRETCHED'), 'STRETCHED', 'not tonight');
    next(s);
    t.eq(SB.Evening.steadier(s, 'STRETCHED'), 'STEADY', 'tomorrow a stretched booker works like a steady one');
    t.eq(SB.Evening.steadier(s, 'FRIED'), 'STRETCHED', 'and a fried one like a stretched one');
  });

  H.section(t, 'out: friends, the market, the open mic or a show', () => {
    const s = game('eve-out');
    const HELP = ['SOUND', 'SECURITY', 'FLOOR', 'RUNNER', 'ARTIST', 'LODGING'];
    const circle = Object.keys(s.people).filter(k => s.people[k].rel != null && (s.people[k].roles || []).some(r => HELP.indexOf(r) >= 0));
    t.ok(circle.length > 0, 'there are friends who help (sound, security...) at the start');
    const rels = circle.map(id => s.people[id].rel), st = s.player.stress;
    t.ok(SB.Evening.doIt(s, 'FRIENDS').ok !== false, 'friends: done');
    t.ok(s.player.stress < st, 'stress down');
    t.ok(circle.every((id, i) => s.people[id].rel > rels[i]), 'friends like you more, so they say yes more');
    next(s);
    const met = Object.keys(s.people).filter(k => s.people[k].rel != null).length;
    const regs = s.regulars.total || 0;
    t.ok(SB.Evening.doIt(s, 'MARKET').ok !== false, 'the market: done');
    t.ok(Object.keys(s.people).filter(k => s.people[k].rel != null).length > met || (s.regulars.total || 0) > regs, 'someone new, or regulars');
    next(s);
    const show = ofType(s, 'SHOW')[0], mic = item(s, 'OPEN_MIC');
    t.ok(!!show !== !!mic, 'a show when one is on, else the open mic');
    const st2 = s.player.stress, left = tonight(s).left;
    const r = SB.Evening.doIt(s, show ? show.id : 'OPEN_MIC');
    t.ok(r.ok !== false, (show ? 'the show' : 'the open mic') + ': done');
    t.eq(tonight(s).left, left - (show ? 3 : 2), 'it takes its hours');
    t.ok(s.player.stress < st2, 'and eases stress');
  });

  H.section(t, 'an evening out comes back as a postcard', () => {
    const s = game('eve-card');
    const home = SB.Evening.doIt(s, 'JOURNAL');
    t.ok(home.card && home.card.type === 'JOURNAL' && home.card.where === 'HOME', 'an evening at home carries a card with its type and where');
    t.eq([home.card.met, home.card.nights, home.card.regulars], [null, [], 0], 'and nothing met, learned or won');
    t.ok(typeof home.text === 'string' && home.text.length > 0, 'the text is still there');
    next(s);
    const s2 = game('eve-card-market');
    const peopleBefore = Object.keys(s2.people).filter(k => s2.people[k].rel != null);
    const regsBefore = s2.regulars.total || 0;
    const r = SB.Evening.doIt(s2, 'MARKET');
    t.ok(r.card && r.card.type === 'MARKET' && r.card.where === 'OUT', 'the market card names the evening and says out');
    const metNow = Object.keys(s2.people).filter(k => s2.people[k].rel != null && peopleBefore.indexOf(k) < 0);
    if (metNow.length) {
      t.ok(r.card.met && r.card.met.personId === metNow[0], 'someone was met: met names them');
      t.ok(typeof r.card.met.name === 'string' && r.card.met.name.length > 0 && typeof r.card.met.role === 'string', 'with a name and a role');
    } else t.note('nobody new to meet on this seed');
    t.ok(r.card.regulars >= 0 && r.card.regulars <= Math.max(10, (s2.regulars.total || 0) - regsBefore + 1), 'regulars is the number won (' + r.card.regulars + ')');
    const s3 = game('eve-card-mic');
    let met = null, tries = 0, rr;
    for (let i = 0; i < 6 && !met; i++) {
      const s4 = game('eve-card-mic' + i);
      rr = item(s4, 'OPEN_MIC') ? SB.Evening.doIt(s4, 'OPEN_MIC') : SB.Evening.doIt(s4, 'MARKET');
      tries++;
      if (rr && rr.card && rr.card.met) met = rr.card.met;
    }
    t.ok(met, 'the open mic met someone on one of ' + tries + ' seeds, and the card says who');
    if (met) t.ok(met.personId && met.name && typeof met.role === 'string', 'a met person has an id, a name and a role');
    const drop = ofType(s3, 'DROP_BY')[0];
    if (drop) {
      const rd = SB.Evening.doIt(s3, drop.id), room = s3.rooms[drop.id.split(':')[1]];
      t.ok(rd.card && rd.card.type === 'DROP_BY', 'dropping by carries a card');
      t.ok(rd.card.nights.every(n => n.roomId === room.id && n.name === room.name && typeof n.day === 'number' && [3, 4, 5].indexOf(SB.time.dow(n.day)) >= 0), 'open nights are { roomId, name, day } on Thursday to Saturday');
      t.ok(rd.card.nights.every(n => rd.text.indexOf(SB.time.fmt(n.day, 'short')) >= 0), 'every night on the card is in the sentence too');
    }
  });

  H.section(t, 'a show in town: the old GO_TO_SHOW, done tonight', () => {
    const s = game('eve-show');
    let show = null, g = 0;
    while (!(show = ofType(s, 'SHOW')[0]) && g++ < 28) next(s);
    if (!show) { t.note('no show in town in four weeks on this seed'); return; }
    t.eq(item(s, 'OPEN_MIC'), undefined, 'no open mic on a night with a show');
    const left = tonight(s).left, n = Object.keys(s.jobs).length;
    const r = SB.Evening.doIt(s, show.id);
    t.ok(r.ok !== false, 'going: done');
    t.eq(tonight(s).left, Math.max(0, left - 3), 'three hours');
    const j = Object.keys(s.jobs).map(k => s.jobs[k]).filter(x => x.type === 'GO_TO_SHOW');
    t.ok(j.length === 1 && j[0].status === 'DONE', 'it is the GO_TO_SHOW job, done');
    t.ok(Object.keys(s.jobs).length === n + 1, 'one job made');
    t.ok(!/at a show in town|undefined/.test(r.text), 'it says where you went in plain words');
  });

  /* a show in town tonight, put in by hand (the town has few): three local bands at a room that is open, run by a booker.
   * The game is left standing on tonight with it on the list. */
  function showNight(seed) {
    const s = game(seed);
    const bands = Object.keys(s.bands).filter(k => s.bands[k].local && s.bands[k].hid && !s.bands[k].isPlayer).sort().slice(0, 3);
    const room = Object.keys(s.rooms).map(k => s.rooms[k]).filter(r => r.open !== false && r.name).sort((a, b) => a.id < b.id ? -1 : 1)[0];
    const booker = Object.keys(s.bookers).sort()[0] || null;
    const os = { id: 'oT-' + seed, bookerId: booker, roomId: room.id, zoneId: 'city', day: s.clock.day, slot: 'EVENING', bands: bands,
                 genres: bands.map(id => s.bands[id].genre), ages: 'ALL', price: 7, status: 'CONFIRMED', heads: null, q: null, tier: 2, touring: false,
                 hostScore: null, hid: { firm: true, firmDay: s.clock.day } };
    (s.otherShows = s.otherShows || []).push(os);
    const row = ofType(s, 'SHOW').filter(v => v.id === 'SHOW:' + os.id)[0];
    return row ? { s: s, row: row, os: os } : null;
  }

  H.section(t, 'a show in town names a band and leads on a quiet night (B1)', () => {
    const found = showNight('eve-lead');
    t.ok(found, 'a show in town tonight');
    if (!found) return;
    const s = found.s, row = found.row, os = found.os;
    const last = s.bands[os.bands[os.bands.length - 1]];
    const named = os.headliner ? (s.bands[os.headliner] ? s.bands[os.headliner].name : os.headliner) : last.name;
    t.ok(row.label.indexOf(named) >= 0 && /^Go see /.test(row.label), 'the row reads "Go see ' + named + ' at ..." : ' + row.label);
    const room = os.roomId && s.rooms[os.roomId];
    if (room && room.name) t.ok(row.label.indexOf(room.name) >= 0, 'and names the room');
    t.ok(row.benefit.indexOf(named) >= 0 && !/[{}]/.test(row.benefit), 'the benefit names them too');
    t.eq(row.lead, true, 'the row carries lead');
    t.ok(SB.Evening.list(s).filter(v => v.type !== 'SHOW').every(v => !v.lead), 'and nothing else does');
    const quiet = SB.Week.quiet;
    try {
      SB.Week.quiet = () => null;
      t.ok(SB.Evening.list(s)[0].type !== 'SHOW', 'a night with something due keeps the old order');
      SB.Week.quiet = () => ({ night: true });
      const L = SB.Evening.list(s);
      t.eq(L[0].type, 'SHOW', 'on a quiet night it comes first');
      t.ok(L.slice(0, L.filter(v => v.type === 'SHOW').length).every(v => v.type === 'SHOW'), 'before everything at home');
      t.eq(L.length, SB.Evening.list(s).length, 'and nothing is lost');
    } finally { SB.Week.quiet = quiet; }
    const r = SB.Evening.doIt(s, row.id);
    t.ok(r.ok !== false && r.text.indexOf(named) >= 0, 'the result line names them too: ' + r.text);
  });

  H.section(t, 'going marks the bands you watched seen, and sometimes turns up a person or a spare night (B1)', () => {
    const found = showNight('eve-seen');
    t.ok(found, 'a show in town tonight');
    if (!found) return;
    const s = found.s, os = found.os, day = s.clock.day;
    t.ok(os.bands.length > 0, 'there are bands to watch');
    os.bands.forEach(id => t.eq(SB.Evening.seen(s, id), null, id + ' is not seen yet'));
    const n0 = {};
    os.bands.forEach(id => { const e = s.notebook.est['draw:' + id + ':city']; n0[id] = e ? (e.n || 0) : 0; });
    const r = SB.Evening.doIt(s, found.row.id);
    t.ok(r.ok !== false, 'going: done');
    os.bands.forEach(id => {
      t.eq(SB.Evening.seen(s, id), day, 'every band on the bill is marked seen today');
      const e = s.notebook.est['draw:' + id + ':city'];
      t.ok(e && (e.n || 0) > n0[id], 'and the guess at ' + s.bands[id].name + '\'s draw is closer');
    });
    t.eq(r.card.seen.map(x => x.bandId), os.bands, 'the card lists them');
    t.ok(r.card.seen.every(x => typeof x.name === 'string' && x.name.length > 0), 'by name');
    t.eq(s.evening.seen[os.bands[0]], day, 'saved in state.evening.seen');
    t.eq(SB.Evening.seen(s, 'nobody'), null, 'a band never watched: null');
    // an old save has no seen map
    const old = game('eve-seen-old');
    delete old.evening;
    t.eq(SB.Evening.seen(old, 'b1'), null, 'a save with no evening book reads fine');
  });

  H.section(t, 'after a show: a person at the door with an offer, or the booker\'s spare night (B1)', () => {
    let metOne = null, spare = null, plain = 0, tries = 0;
    const stub = SB.Rooms.spareFrom, sentinel = { id: 'sp1', bookerId: 'x', booker: 'Someone', roomId: 'r21', room: 'The Lodge', day: 999 };
    SB.Rooms.spareFrom = () => sentinel;
    try {
      for (let i = 0; i < 14 && tries < 14; i++) {
        const f = showNight('eve-door' + i);
        if (!f) continue;
        tries++;
        const r = SB.Evening.doIt(f.s, f.row.id);
        if (r.card.met) { metOne = metOne || { r: r, s: f.s }; }
        else if (r.card.spare) spare = spare || r.card.spare;
        else plain++;
      }
    } finally { if (stub) SB.Rooms.spareFrom = stub; else delete SB.Rooms.spareFrom; }
    t.ok(tries >= 6, 'enough shows to look at (' + tries + ')');
    t.ok(metOne, 'a person at the door turned up on one of ' + tries + ' nights');
    if (metOne) {
      const m = metOne.r.card.met, p = metOne.s.people[m.personId];
      t.ok(m.name && m.offer && m.offer.kind && m.offer.line.length > 10, 'with their one offer: ' + (m.offer && m.offer.kind));
      t.eq(p.offer.kind, m.offer.kind, 'saved on the person');
      t.ok(p.rel !== null && p.rel !== undefined, 'and they are met');
    }
    t.ok(spare === sentinel, 'the booker\'s spare night turned up on another');
    t.ok(plain > 0, 'and some nights give neither (' + plain + ')');
    // spareFrom does not exist yet (another build): nothing breaks
    const g = showNight('eve-nospare');
    if (g) {
      const keep = SB.Rooms.spareFrom; delete SB.Rooms.spareFrom;
      try { const r = SB.Evening.doIt(g.s, g.row.id); t.ok(r.ok !== false && r.card.spare === null, 'no spareFrom: no spare night, no error'); }
      finally { if (keep) SB.Rooms.spareFrom = keep; }
    }
  });

  H.section(t, 'a person met out makes their one offer (B2)', () => {
    let met = null, s = null, tries = 0;
    for (let i = 0; i < 14 && !met; i++) {
      const s2 = game('eve-offer' + i);
      const r = item(s2, 'OPEN_MIC') ? SB.Evening.doIt(s2, 'OPEN_MIC') : SB.Evening.doIt(s2, 'MARKET');
      tries++;
      if (r && r.card && r.card.met) { met = r.card.met; s = s2; }
    }
    t.ok(met, 'someone was met on one of ' + tries + ' seeds');
    if (!met) return;
    t.ok(met.offer && ['DOOR', 'SOUND', 'FLOOR', 'BAND'].indexOf(met.offer.kind) >= 0 && met.offer.line.length > 10, 'the postcard carries their offer: ' + met.offer.kind);
    const p = s.people[met.personId];
    t.eq([p.offer.kind, p.offer.state, p.offer.showId], [met.offer.kind, 'OPEN', null], 'it is saved on them, open');
    t.eq(SB.People.offers(s).filter(o => o.personId === met.personId)[0].line, met.offer.line, 'and the same sentence is on the people page');
  });

  H.section(t, 'the same seed gives the same evening (B1)', () => {
    const run = seed => {
      const f = showNight(seed);
      if (!f) return null;
      const r = SB.Evening.doIt(f.s, f.row.id);
      return JSON.stringify({ day: f.s.clock.day, card: r.card, text: r.text, seen: f.s.evening.seen, est: Object.keys(f.s.notebook.est).filter(k => /^draw:/.test(k)).map(k => f.s.notebook.est[k].lo + ':' + f.s.notebook.est[k].hi) });
    };
    const a = run('eve-det'), b = run('eve-det');
    t.ok(a !== null, 'a show to go to');
    t.eq(a, b, 'the same seed, the same night, the same card');
  });

  H.section(t, 'a shift: days off only, a day\'s pay', () => {
    const s = game('eve-shift');
    t.eq(SB.Evening.doIt(s, 'SHIFT').code, 'WINDOW', 'not on a work night');
    let g = 0;
    while (!tonight(s).off && g++ < 8) next(s);
    if (!tonight(s).off) { t.fail('no day off came'); return; }
    const money = s.money.fund + (s.money.bank || 0), left = tonight(s).left;
    const r = SB.Evening.doIt(s, 'SHIFT');
    t.ok(r.ok !== false, 'a shift on a day off: done');
    t.eq(s.money.fund + (s.money.bank || 0), money + 88, 'Pensacola pays $88');
    t.eq(tonight(s).left, left - 6, 'six hours');
  });

  H.section(t, 'every evening has its own postcard words (round 3 fix)', () => {
    // the postcard line for each kind of evening lives in js/ui/evening.js; read it as text so this runs without a browser
    const src = require('fs').readFileSync(require('path').join(__dirname, '../../js/ui/evening.js'), 'utf8');
    const card = src.slice(src.indexOf('card: {'), src.indexOf('leadMet:'));
    const s = game('eve-cards');
    const L = SB.Evening.list(s);
    const keys = Array.from(new Set(L.filter(v => !v.opens).map(v => v.type === 'MARKET' ? 'MARKET_' + v.key : v.type)));
    keys.forEach(k => t.ok(new RegExp('\\b' + k + ':').test(card), 'the postcard has a line for ' + k));
    t.ok(L.filter(v => v.type === 'MARKET').every(v => v.key === 'ART' || v.key === 'SHOP'), 'the market view says which face it has (' + L.filter(v => v.type === 'MARKET').map(v => v.key) + ')');
    const m = L.filter(v => v.type === 'MARKET')[0];
    const left = tonight(s).left;
    const r = SB.Evening.doIt(s, 'MARKET');
    if (r.ok !== false && left >= m.hours) t.eq(r.card.key, m.key, 'the postcard carries the same face as the button');
    const art = /MARKET_ART: '([^']*)'/.exec(card), shop = /MARKET_SHOP: '([^']*)'/.exec(card);
    t.ok(art && shop && !/record store/.test(art[1]) && /record store/.test(shop[1]), 'the record store postcard is about the record store, the art market one about the art market');
  });

  H.section(t, 'each job says what it did (the print run is not the flyer line)', () => {
    const src = require('fs').readFileSync(require('path').join(__dirname, '../../js/ui/evening.js'), 'utf8');
    t.ok(!/same:\s*'Done\. That one keeps/.test(src), 'the old catch-all "keeps the people you already had coming" is gone');
    t.ok(/x\.t === 'JOB_DONE'/.test(src), 'the ticked line is the job\'s own result record');
  });

  H.section(t, 'the night called: nothing more tonight', () => {
    const s = game('eve-called');
    SB.Week.endNight(s);
    t.eq(SB.Evening.doIt(s, 'JOURNAL').code, 'PHASE', 'refused once the night is called');
  });
};
