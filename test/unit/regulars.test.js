'use strict';
// regulars.test — round 3, B6 and F30 (lane w3-regulars).
//   * SB.Crowd.named: four named regulars, the same across calls and across a save round trip, built on an old save;
//   * doorLines: at most two, the same however often it is asked, the same handle at the door and in the feed;
//   * three missed shows in a row: gone, and exactly one text to the phone; the four are made up again;
//   * a full door: a regular left outside counts it, unless the notebook went down the line (show.night.listTaken),
//     and somebody from that list comes to the next show;
//   * F30: a band's thanks mentions food only on a night the show fed the bands, over 200 seeded feeds.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Crowd', 'Night', 'Week'], 'named regulars')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config, N = (C.REGULARS_NAMED && C.REGULARS_NAMED.n) || 4, MISS = (C.REGULARS_NAMED && C.REGULARS_NAMED.missToLeave) || 3;
  t.ok(SB.Crowd && typeof SB.Crowd.named === 'function' && typeof SB.Crowd.doorLines === 'function', 'SB.Crowd.named and doorLines exist');

  function game(seed) { return H.newGame(SB, { seed: seed || 'regs-1', tutorial: false }); }
  function aBand(st, i) { const ids = Object.keys(st.bands).filter(id => st.bands[id].local); return ids[i % ids.length]; }
  function aRoom(st) { return Object.keys(st.rooms)[0]; }
  let nShow = 0;
  /* one of the player's shows, put straight into the save: a local band or two, a room, a day */
  function makeShow(st, opts) {
    opts = opts || {};
    const id = 'sreg' + (++nShow), day = (st.clock.day || 0) + nShow;
    st.shows[id] = { id: id, day: day, status: 'CONFIRMED', roomId: aRoom(st), zoneId: 'city', label: 'NORMAL',
                     bill: { slots: (opts.bands || [aBand(st, nShow), aBand(st, nShow + 3)]).map(b => ({ bandId: b, role: 'LOCAL', pay: 'FREE', fee: 0 })) },
                     door: { price: 5 }, night: opts.listTaken ? { listTaken: true } : null };
    return st.shows[id];
  }
  function play(st, show, out, verdict) {
    SB.Crowd.afterShow(st, show, Object.assign({ heads: 40, turnedAway: 0 }, out || {}), verdict || 'GOOD');
    show.status = 'PLAYED'; show.night = null;
  }
  /* make every named regular love the bill's genre at the band's generation, so they nearly always want to come */
  function lovers(st, show) {
    const b = st.bands[show.bill.slots[0].bandId];
    SB.Crowd.named(st).forEach(e => { const p = st.people[e.personId]; p.taste = { loves: [b.genre, b.genre], wont: null }; p.regularType = 'EVERYTHING'; });
  }

  H.section(t, 'four named regulars', () => {
    const st = game();
    const a = SB.Crowd.named(st), b = SB.Crowd.named(st);
    t.eq(a.length, N, N + ' named regulars');
    t.eq(JSON.stringify(a), JSON.stringify(b), 'the same across calls');
    t.eq(new Set(a.map(e => e.personId)).size, N, 'four different people');
    t.ok(a.every(e => st.people[e.personId] && /^[a-z0-9_]+$/.test(e.handle)), 'each is a person with a lowercase handle');
    t.eq(new Set(a.map(e => e.handle)).size, N, 'four different handles');
    t.ok(a.every(e => e.shows === 0 && e.since === null && e.gone === null), 'nobody is known before a show');
    t.eq(SB.Crowd.known(st), [], 'and the folder has nobody yet');
    const back = SB.Save.importText(SB.Save.exportText(st));
    t.ok(back.ok, 'the save round trip loads');
    t.eq(JSON.stringify(SB.Crowd.named(back.state)), JSON.stringify(a), 'the same four after a save round trip');
    const old = JSON.parse(JSON.stringify(st)); delete old.regulars.named; delete old.regulars.listed;
    t.eq(JSON.stringify(SB.Crowd.named(old)), JSON.stringify(a), 'an old save builds the same list on its first call');
    t.eq(SB.Crowd.doorLines(st, 'nope'), [], 'no show, no door lines');
  });

  H.section(t, 'at the door and in the feed', () => {
    const st = game('regs-2');
    let most = 0, found = null;
    for (let i = 0; i < 12; i++) {
      const show = makeShow(st), lines = SB.Crowd.doorLines(st, show.id);
      most = Math.max(most, lines.length);
      t.eq(JSON.stringify(SB.Crowd.doorLines(st, show.id)), JSON.stringify(lines), 'the same lines however often asked (' + show.id + ')');
      if (lines.length && !found) found = { show, lines };
      play(st, show);
    }
    t.ok(most <= 2, 'at most two door lines (' + most + ')');
    t.ok(found, 'some regular came to one of twelve shows');
    if (!found) return;
    t.ok(found.lines.every(l => l.text && !/[{}]/.test(l.text) && st.people[l.personId]), 'each line is filled in and names a person: ' + found.lines[0].text);
    t.ok(SB.Crowd.known(st).length >= 1, 'the ones who came are known in the folder');
    const k = SB.Crowd.known(st)[0];
    t.ok(k.shows >= 1 && typeof k.since === 'number' && typeof k.last === 'number', 'known: shows, since and last are kept');

    /* the feed: a regular who came writes a post under the same handle */
    const show = makeShow(st); lovers(st, show);
    const lines = SB.Crowd.doorLines(st, show.id);
    t.ok(lines.length >= 1, 'a regular who loves the bill comes');
    play(st, show);
    show.result = { heads: 40, verdict: 'GOOD', vsPar: 'ON', par: { heads: 40, q: 60 }, door: { gross: 200, price: 5 }, playerNet: 20, turnedAway: 0,
                    hostScores: {}, comments: [], causes: [], irl: { lessons: [] } };
    const posts = SB.Feed.afterShow(st, show.id), reg = posts.filter(p => p.regular);
    t.eq(reg.length, 1, 'one post from a named regular');
    if (reg.length) {
      const e = SB.Crowd.namedOf(st, reg[0].byId);
      t.ok(e && e.lastShow === show.id, 'written by a regular who came');
      t.eq(reg[0].handle, e.handle, 'under the regular\'s own handle');
      t.eq(SB.Feed.handleOf(st, reg[0].byId), e.handle, 'the feed gives that person the same handle');
      const at = lines.filter(l => l.personId === reg[0].byId)[0];
      if (at) t.eq(SB.Crowd.namedOf(st, at.personId).handle, reg[0].handle, 'the same person keeps one handle at the door and in the feed');
      t.ok(/^[a-z0-9]/.test(reg[0].body) && !/[{}]/.test(reg[0].body), 'the post is in the feed\'s register: ' + reg[0].body);
    }
  });

  H.section(t, 'met at the door is met: the folder, the ratings and the feed agree', () => {
    const st = game('regs-met');
    let got = null;
    for (let i = 0; i < 20 && !got; i++) {
      const show = makeShow(st); show.night = {}; lovers(st, show);
      const lines = SB.Crowd.doorLines(st, show.id);
      if (lines.length) got = { show, lines }; else play(st, show);
    }
    t.ok(got, 'somebody stood at the door of a night that was going');
    if (!got) return;
    const { show, lines } = got, ids = lines.map(l => l.personId), before = SB.Crowd.tally(st, show.id);
    t.eq(show.night.regDoor, ids, 'the night keeps who was at the door');
    t.ok(ids.every(id => SB.Crowd.known(st).some(k => k.personId === id)), 'the folder lists them while the night is still going');
    t.ok(SB.Crowd.known(st).filter(k => ids.indexOf(k.personId) >= 0).every(k => k.shows === 0 && typeof k.met === 'number'), 'met, not yet counted as a show');
    /* the draw would now say something else: nobody wants this bill */
    SB.Crowd.named(st).forEach(e => { const p = st.people[e.personId]; p.taste = { loves: [], wont: st.bands[show.bill.slots[0].bandId].genre }; p.regularType = null; });
    t.eq(JSON.stringify(SB.Crowd.doorLines(st, show.id)), JSON.stringify(lines), 'the door lines are the same however late they are asked');
    play(st, show);
    ids.forEach(id => { const e = SB.Crowd.namedOf(st, id); t.ok(e.shows >= 1 && e.lastShow === show.id, 'they came, whatever the draw says afterwards: ' + id); });
    const tally = SB.Crowd.tally(st, show.id), listed = SB.Crowd.known(st).filter(k => !k.gone).length;
    t.eq(tally.after, listed, 'the ratings count is the folder count (' + tally.after + ')');
    t.ok(tally.after > tally.before, 'it went up by the people met tonight (' + tally.before + ' to ' + tally.after + ')');
    t.eq(tally.came.slice().sort(), ids.slice().sort(), 'and names the people who came');
    const posts = (() => { show.result = { heads: 40, verdict: 'GOOD', vsPar: 'ON', par: { heads: 40, q: 60 }, door: { gross: 200, price: 5 }, playerNet: 20, turnedAway: 0,
                    hostScores: {}, comments: [], causes: [], irl: { lessons: [] } }; return SB.Feed.afterShow(st, show.id); })();
    const reg = posts.filter(p => p.regular);
    t.ok(reg.every(p => ids.indexOf(p.byId) >= 0), 'a regular who writes in the feed is one of the people at the door');
    /* the YOU screen reads the same */
    show.result.deltas = { you: { regulars: [0, 9], name: [1, 1] }, bands: [], room: { rel: [0, 0] } };
    const bar = SB.Ratings.build(st, show.id).screens.filter(x => x.id === 'YOU')[0].bars.filter(b => b.k === 'regulars')[0];
    t.eq([bar.from, bar.to], [tally.before, tally.after], 'the YOU bar shows the folder count, not the crowd head count');
  });

  H.section(t, 'three missed shows', () => {
    const st = game('regs-3');
    let show = makeShow(st); lovers(st, show); play(st, show);
    const k = SB.Crowd.known(st);
    t.ok(k.length >= 1, 'somebody came to the first show');
    if (!k.length) return;
    const pid = k[0].personId, msgs = () => ((st.mail && st.mail.messages) || []).filter(m => m.kind === 'REGULAR' && m.fromId === pid);
    st.people[pid].taste = { loves: [], wont: null }; st.people[pid].regularType = null;
    const saveState = st.people[pid].state;
    st.people[pid].state = 'AWAY';                               // stands in for "doesn't want to come": never comes
    for (let i = 0; i < MISS - 1; i++) { show = makeShow(st); play(st, show); }
    t.eq(SB.Crowd.namedOf(st, pid).gone, null, (MISS - 1) + ' missed: still a regular');
    t.eq(msgs().length, 0, 'and no text yet');
    show = makeShow(st); play(st, show);
    const e = SB.Crowd.namedOf(st, pid);
    t.ok(e.gone && ['MOVED', 'TURNED_AWAY', 'NOT_MY_BANDS', 'BUSY'].indexOf(e.gone.why) >= 0, MISS + ' missed in a row: gone (' + (e.gone && e.gone.why) + ')');
    t.eq(msgs().length, 1, 'exactly one text to the phone');
    if (msgs().length) t.ok(msgs()[0].body && msgs()[0].fromName === st.people[pid].first && !/[{}]/.test(msgs()[0].body), 'in their own words: ' + msgs()[0].body);
    st.people[pid].state = saveState;
    for (let i = 0; i < 3; i++) { show = makeShow(st); play(st, show); }
    t.eq(msgs().length, 1, 'still one text, shows later');
    t.eq(SB.Crowd.named(st).length, N, 'four regulars again (somebody new can be met)');
    t.ok(SB.Crowd.named(st).every(x => x.personId !== pid), 'the one who left is not among them');
    t.ok(SB.Crowd.known(st).some(x => x.personId === pid && x.gone), 'the folder keeps the one who left');
  });

  H.section(t, 'a full door and the notebook', () => {
    const base = game('regs-4');
    const s0 = makeShow(base); lovers(base, s0); play(base, s0);
    /* the same full night twice: once turned away plain, once with the notebook passed down the line */
    function fullNight(listTaken) {
      const st = JSON.parse(JSON.stringify(base));
      const show = makeShow(st, { listTaken, bands: s0.bill.slots.map(x => x.bandId) });
      const before = SB.Crowd.named(st).reduce((a, e) => a + e.turned, 0);
      play(st, show, { heads: 2, turnedAway: 400 });
      return { st, show, turned: SB.Crowd.named(st, { all: true }).reduce((a, e) => a + e.turned, 0) - before };
    }
    const plain = fullNight(false), list = fullNight(true);
    t.ok(plain.turned >= 1, 'a regular left outside a full door counts it (' + plain.turned + ')');
    t.eq(list.turned, 0, 'not when the notebook went down the line');
    t.ok(!plain.st.regulars.listed, 'no list, nobody waiting to be met');
    const L = list.st.regulars.listed;
    t.ok(L && L.personId && L.showId === list.show.id && L.room, 'somebody from the list is remembered');
    if (!L) return;
    t.ok(SB.Crowd.named(list.st, { all: true }).every(e => e.personId !== L.personId), 'and is not named yet');
    const next = makeShow(list.st), lines = SB.Crowd.doorLines(list.st, next.id);
    t.ok(lines.length && lines[0].personId === L.personId, 'they come to the next show: ' + (lines[0] && lines[0].text));
    if (lines.length) t.ok(lines[0].text.indexOf(L.room) >= 0, 'and the line names the room that filled up');
    play(list.st, next);
    const e = SB.Crowd.namedOf(list.st, L.personId);
    t.ok(e && e.shows === 1 && e.fromList === list.show.id, 'they are a known regular now, from the list');
    t.ok(SB.Crowd.named(list.st).length <= N + 1, 'the list can add one past the ' + N + ' (' + SB.Crowd.named(list.st).length + ')');
    t.ok(!list.st.regulars.listed, 'and the list is used up');
    /* the effect the door choice uses marks the night */
    const st = JSON.parse(JSON.stringify(base)), sh = makeShow(st); sh.night = { mods: {} };
    SB.Effects.apply(st, [{ op: 'FLAG', key: 'listTaken', v: true, on: 'NIGHT' }], { show: sh.id });
    t.eq(sh.night.listTaken, true, 'FLAG on NIGHT sets show.night.listTaken');
    t.ok(!st.flags || st.flags.listTaken === undefined, 'and leaves the game\'s flags alone');
    const ev = (SB.Content.events || []).filter(x => x.id === 'DOORS_FULL')[0], opt = ev && ev.options.filter(o => o.id === 'START_A_LIST')[0];
    t.ok(opt && opt.effects.some(f => f.op === 'FLAG' && f.key === 'listTaken' && f.on === 'NIGHT'), 'the notebook option at a full door marks the list');
  });

  H.section(t, 'thanks for food only when fed (F30)', () => {
    const FOOD = /\b(fed|snacks?|dinner|food)\b/;
    t.ok(SB.Content.feed.band.THANKS.every(x => !FOOD.test(x)), 'THANKS has no food in it');
    t.ok(SB.Content.feed.band.THANKS_FED.every(x => FOOD.test(x)), 'THANKS_FED is the food lines');
    const f = golden.build(SB, { notebook: true }), id = f.show.id;
    f.show.status = 'PLAYED'; f.show.night = null;
    f.show.result = { heads: 80, verdict: 'GOOD', vsPar: 'OVER', par: { heads: 70, q: 60 }, door: { gross: 800, price: 10 }, playerNet: 40, turnedAway: 0,
                      hostScores: {}, comments: [], causes: [], irl: { lessons: [] } };
    f.show.bill.slots.forEach(s => { f.show.result.hostScores[s.bandId] = 0.5; });
    f.state.clock.day = f.show.day;
    const base = JSON.stringify(f.state);
    let wrong = 0, fedFood = 0, thanks = 0;
    for (let i = 0; i < 200; i++) {
      const st = JSON.parse(base), fed = i % 2 === 0, show = st.shows[id];
      st.seed = 'food-' + i; st.rng = { streams: {} };
      show.prep = show.prep || {}; show.prep.food = fed ? show.day - 1 : null;
      SB.Feed.afterShow(st, id).filter(p => p.kind === 'BAND' && p.dir > 0).forEach(p => {
        thanks++;
        if (FOOD.test(p.body)) { if (fed) fedFood++; else wrong++; }
      });
    }
    t.ok(thanks >= 100, thanks + ' band thanks over 200 feeds');
    t.eq(wrong, 0, 'no food line on a night nobody fed the bands');
    t.ok(fedFood >= 10, 'food lines on the nights they were fed (' + fedFood + ')');
  });
};
