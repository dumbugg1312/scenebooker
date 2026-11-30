'use strict';
// odds.test — how a local band answers an ask (round 3, lane w1-odds: F3, F4, F27, Q2, B1). On the golden show.
//   * the roster word comes with its one or two real reasons (yesWords -> why), and reads the short-notice slope;
//   * short notice is a slope from 7 days down to 2, never a wall and never zero;
//   * "played lately" is counted back from the show day, not from tonight;
//   * under a touring band the bill term is genre fit alone;
//   * on a call nobody goes silent, and the in-person bonus is not for a phone call;
//   * a no carries its true reason (why) and whether asking again could change it (again);
//   * "that weekend" is only said about a Friday, Saturday or Sunday show;
//   * paying over the promise: PAID_SHARE through the normal share, PAID_MORE only when the player chose to (accounts.overBy).
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Bands', 'Shows', 'Mail', 'Notebook'], 'the odds of a yes')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config, Y = C.YES;
  const READ = ['SHORT_NOTICE', 'BILL_MISMATCH', 'SLOT', 'PLAYING_LOTS', 'PLAYED_OUT', 'STIFFED', 'ON_THE_ROAD', 'MONEY', 'ROOM', 'PAID_OVER', 'BILL_FIT', 'ROOM_GOOD', 'KNOWS_YOU'];
  const NOS = ['ASK_NO_BUSY', 'ASK_NO_ROOM', 'ASK_NO_PLAYED_OUT', 'PLAYING_LOTS', 'ASK_NO_BILL', 'ASK_NO_SHORT', 'STIFFED', 'ON_THE_ROAD', 'ASK_NO_SLOT', 'ASK_NO_MONEY', 'ASK_NO_PLAIN'];
  const RANK = { LIKELY: 0, GOOD: 1, EVEN: 2, LONG: 3 };

  /* the golden show with only the touring band (crust) on the bill, `days` out, and b14 (street-punk, an old-head band
   * that wants to close) a stranger at trust 30 */
  function build(days, trust) {
    const f = golden.build(SB, { notebook: true }), s = f.state;
    f.show.bill.locked = false;
    f.show.bill.slots = f.show.bill.slots.filter(sl => sl.role === 'TOURING');
    f.show.day = s.clock.day + (days === undefined ? 20 : days);
    ['b11', 'b13', 'b14', 'b17'].forEach(id => { s.bands[id].trust = { base: trust === undefined ? 30 : trust, events: [] }; s.bands[id].plays = []; });
    return { f: f, s: s, show: f.show, b: s.bands.b14 };
  }
  const days = (g, d) => { g.show.day = g.s.clock.day + d; };
  function ask(g, extra, bandId) {
    const id = bandId || 'b14', want = SB.Bands.judge(g.s, { toId: id, payload: { showId: 's1' } }).want;
    const fee = SB.Bands.fee(g.s, id, 's1');
    return { id: 'aX', kind: 'BAND_PLAY', toId: id, showId: 's1', hid: {}, payload: Object.assign({ showId: 's1', wantSlot: want, fee: fee.amount, pay: fee.pay }, extra || {}) };
  }
  const judge = (g, extra, bandId) => SB.Bands.judge(g.s, ask(g, extra, bandId));
  const no = (g, extra, bandId) => { const a = ask(g, extra, bandId); a.hid.will = 'NO'; return SB.Bands.answerAsk(g.s, a, 'DELIVER'); };

  H.section(t, 'the word and its reasons', () => {
    const g = build(), want = judge(g).want;
    const w = SB.Bands.yesWords(g.s, 'b14', 's1');
    t.ok(RANK[w.k] !== undefined && typeof w.yes === 'number', 'the word and the number are still there (' + w.k + ')');
    t.ok(Array.isArray(w.why) && w.why.length <= 2, 'why is a list of at most two');
    /* pile the reasons on: short notice, the wrong slot, a band paid short */
    days(g, 4); g.b.hid.stiffed = g.s.clock.week;
    const low = SB.Bands.yesWords(g.s, 'b14', 's1', want === 'OPEN' ? 'CLOSE' : 'OPEN');
    t.eq(low.why.length, 2, 'with three things against it, the two biggest are shown');
    t.ok(low.why.every(x => READ.indexOf(x.k) >= 0 && typeof x.text === 'string' && x.text.length > 8 && x.dir === -1), 'each is a known key, a sentence, and marked as hurting: ' + JSON.stringify(low.why));
    t.ok(!/[{}\[\]|]/.test(low.why.map(x => x.text).join(' ')), 'no template marks are left in the lines');
    t.eq(low.why[0].k, 'SHORT_NOTICE', 'the biggest comes first (4 days out for a stranger)');
    t.ok(/4 days out/.test(low.why[0].text) && /don't know you/.test(low.why[0].text), 'and says the days and that they do not know you: ' + low.why[0].text);
    t.ok(RANK[low.k] > RANK[w.k] || w.k === 'LONG', 'the word reads the short notice (' + w.k + ' at 20 days, ' + low.k + ' at 4)');
    /* the slot reason follows the slot */
    const g2 = build();
    const wrong = SB.Bands.yesWords(g2.s, 'b14', 's1', want === 'OPEN' ? 'CLOSE' : 'OPEN'), right = SB.Bands.yesWords(g2.s, 'b14', 's1', want);
    t.ok(wrong.why.some(x => x.k === 'SLOT') && !right.why.some(x => x.k === 'SLOT'), 'moving them to the slot they want takes the slot reason away');
    t.ok(right.yes > wrong.yes, 'and the yes goes up (' + wrong.yes + ' -> ' + right.yes + ')');
    /* nothing hurts: the one strongest help */
    const g3 = build(20, 65);
    g3.s.bands.b12.genre = 'street-punk';
    const good = SB.Bands.yesWords(g3.s, 'b14', 's1', want);
    t.eq(good.why.map(x => [x.k, x.dir]), [['BILL_FIT', 1]], 'when nothing hurts, the single strongest help');
    t.ok(good.why[0].text.indexOf(g3.s.bands.b12.name) >= 0, 'which names the touring band');
    /* a room they will not play */
    const g4 = build();
    g4.b.hid.needs = ['ALL_AGES']; g4.show.door.ages = 'A21';
    const room = SB.Bands.yesWords(g4.s, 'b14', 's1');
    t.eq([room.k, room.why.map(x => x.k)], ['LONG', ['ROOM']], 'a 21 and over door for an all-ages band is a long shot, and says why');
    /* a band not free that night, the player's own band */
    const g5 = build();
    g5.b.outUntil = g5.show.day + 1;
    t.eq(SB.Bands.yesWords(g5.s, 'b14', 's1'), { k: 'BOOKED', yes: 0, why: [] }, 'a band that is out that night is BOOKED with no reasons');
  });

  H.section(t, 'paying over is a line on the roster, never a bigger yes', () => {
    const g = build(), before = SB.Bands.yesWords(g.s, 'b14', 's1');
    g.b.hid.paidOver = { week: g.s.clock.week - 2, showId: 'sOld' };
    const after = SB.Bands.yesWords(g.s, 'b14', 's1');
    t.ok(after.why.some(x => x.k === 'PAID_OVER' && x.dir === 1), 'the roster says you paid them over last time');
    t.eq([after.k, after.yes], [before.k, before.yes], 'and the yes is what it was');
    g.b.hid.paidOver = { week: g.s.clock.week - 30, showId: 'sOld' };
    t.ok(!SB.Bands.yesWords(g.s, 'b14', 's1').why.some(x => x.k === 'PAID_OVER'), 'after half a year the line is gone');
    delete g.b.hid.paidOver;
    t.ok(!SB.Bands.yesWords(g.s, 'b14', 's1').why.some(x => x.k === 'PAID_OVER'), 'an old save without the field reads as never paid over');
  });

  H.section(t, 'a rigged guided ask reads LIKELY with no reasons', () => {
    const g = build(3), rig = SB.Tutorial && SB.Tutorial.rig;
    if (!SB.Tutorial) { t.note('skipped: no Tutorial'); return; }
    SB.Tutorial.rig = function () { return { will: 'YES', days: 1 }; };
    try { t.eq(SB.Bands.yesWords(g.s, 'b14', 's1'), { k: 'LIKELY', yes: 1, why: [] }, 'three days out and a stranger, but the texts named them'); }
    finally { SB.Tutorial.rig = rig; }
  });

  H.section(t, 'short notice is a slope', () => {
    const g = build(), far = judge(g).yes, ys = {};
    for (let d = 8; d >= 0; d--) { days(g, d); ys[d] = judge(g).yes; }
    t.near(ys[8], far, 1e-9, '8 days out is not short notice');
    t.near(ys[7], far, 1e-9, 'nor is 7');
    for (let d = 6; d >= 2; d--) t.ok(ys[d] < ys[d + 1], 'the yes is lower at ' + d + ' days than at ' + (d + 1) + ' (' + ys[d].toFixed(3) + ' < ' + ys[d + 1].toFixed(3) + ')');
    t.near(ys[2], far * Y.shortFloor, 1e-9, 'at 2 days it is the floor share of normal');
    t.near(ys[1], ys[2], 1e-9, 'and no lower at 1 day');
    t.ok(ys[0] > 0 && ys[1] > 0 && ys[2] > 0, 'it never reaches zero');
    days(g, 4);
    const j = judge(g);
    t.eq([j.short, j.shortMul < 1, j.parts.short < 0], [true, true, true], 'judge says so: short, shortMul, parts.short');
    /* a band that knows the player */
    const k = build(4, C.TRUST_AT.shortNotice);
    t.eq([judge(k).short, judge(k).shortMul], [false, 1], 'a band at the short-notice trust is not slowed at 4 days');
    days(k, 1);
    t.eq(judge(k).short, true, 'inside the last days it still is, under the solid trust');
    const so = build(1, C.TRUST_AT.solid);
    t.eq(judge(so).short, false, 'a solid band is never slowed');
    /* and it is a real chance by text: no wall of NO-or-silence */
    const w = build(5); let yes = 0;
    for (let i = 0; i < 300; i++) if (SB.Bands.answerAsk(w.s, ask(w), 'SEND').will === 'YES') yes++;
    t.ok(yes > 60 && yes < 240, 'a stranger asked 5 days out by text says yes some of the time (' + yes + ' of 300)');
  });

  H.section(t, 'played lately is judged from the show day', () => {
    const g = build(49), today = g.s.clock.day;
    g.b.plays = [today - 7];
    t.eq(judge(g).worn, false, 'a band that played last week is not worn for a show seven weeks away');
    t.eq(judge(g).parts.worn, 0, 'and nothing is taken off its yes');
    days(g, 5);
    t.eq(judge(g).worn, true, 'for a show five days out it is');
    t.ok(judge(g).parts.worn < 0, 'and that costs');
    g.b.plays = [today - 3, today - 10, today - 20];
    days(g, 49);
    t.eq(SB.Bands.playsLately(g.s, 'b14', 's1'), 0, 'three shows last month do not count against a night seven weeks off');
    t.eq(judge(g).busy, false, 'so the band is not "playing a lot"');
    days(g, 3);
    t.eq(SB.Bands.playsLately(g.s, 'b14', 's1'), 3, 'against a night this week they do');
    t.eq(SB.Bands.playsLately(g.s, 'b14'), 3, 'with no show, it counts back from today');
  });

  H.section(t, 'under a touring band the bill is genre fit alone', () => {
    const g = build(), j = judge(g);
    t.eq(j.topRole, 'TOURING', 'the top other band is the touring band');
    t.eq(j.topName, g.s.bands.b12.name, 'by name');
    const a = (j.bill + 1) / 2;
    g.s.bands.b12.hid.draw.city = 900; g.s.bands.b12.tierPublic = 4;
    t.near(judge(g).bill, j.bill, 1e-9, 'a bigger or smaller touring band changes nothing');
    t.near(j.parts.bill, Y.billTouring * (2 * a - 1), 1e-3, 'the term is billTouring x (2 x affinity - 1)');
    /* a local on top keeps the size part */
    const l = build();
    l.show.bill.slots = [{ bandId: 'b13', role: 'LOCAL', minutes: 25, pay: 'FLAT', fee: 60, askId: null, confirmed: true }];
    const jl = judge(l), small = jl.bill;
    t.eq(jl.topRole, 'LOCAL', 'a local on top is read as a local');
    l.s.bands.b13.hid.draw.city = 900;
    t.ok(judge(l).bill > small, 'and a bigger local on top still pulls a smaller band on');
  });

  H.section(t, 'a call is never silent, and is not a face', () => {
    const g = build(), plain = judge(g).yes;
    t.near(judge(g, { inPerson: true }).yes, Math.min(Y.max, plain + C.WAIT.LOCAL_BAND.inPersonYes), 1e-9, 'asked to their face, the bonus');
    t.near(judge(g, { inPerson: true, call: true }).yes, plain, 1e-9, 'asked by phone, none');
    const seen = {}, text = {};
    for (let i = 0; i < 400; i++) {
      const c = SB.Bands.answerAsk(g.s, ask(g, { inPerson: true, call: true }), 'SEND').will; seen[c] = (seen[c] || 0) + 1;
      const x = SB.Bands.answerAsk(g.s, ask(g), 'SEND').will; text[x] = (text[x] || 0) + 1;
    }
    t.eq(seen.SILENT || 0, 0, 'a call never comes back silent (' + JSON.stringify(seen) + ')');
    t.ok((text.SILENT || 0) > 0, 'a text sometimes does (' + JSON.stringify(text) + ')');
    t.ok((seen.YES || 0) > 0 && (seen.NO || 0) > 0, 'the roll decides a call');
    /* a band that has soured on the player ignores a text, and answers a call */
    const sour = build(20, C.TRUST_AT.noAnswer - 5); const s2 = {}; let quiet = 0;
    for (let i = 0; i < 100; i++) {
      if (SB.Bands.answerAsk(sour.s, ask(sour), 'SEND').will === 'SILENT') quiet++;
      const c = SB.Bands.answerAsk(sour.s, ask(sour, { inPerson: true, call: true }), 'SEND').will; s2[c] = 1;
    }
    t.eq(quiet, 100, 'a soured band never answers a text');
    t.ok(!s2.SILENT, 'but answers the phone');
  });

  H.section(t, 'a no carries its true reason', () => {
    const cases = [];
    const add = (name, want, again, g, extra) => { const r = no(g, extra); cases.push({ name: name, want: want, again: again, r: r }); return r; };
    add('nothing against it', 'ASK_NO_PLAIN', true, build());
    let g = build(); g.s.bands.b12.genre = 'indie';
    add('a bill that does not fit', 'ASK_NO_BILL', true, g);
    add('three days out', 'ASK_NO_SHORT', true, build(3));
    g = build(); g.b.hid.stiffed = g.s.clock.week;
    add('paid short last time', 'STIFFED', true, g);
    g = build(); g.b.hid.draw.city = 60;                 // a bigger draw: they close now, and take opening as a step down
    t.eq([SB.Bands.tier(g.s, 'b14') >= 2, judge(g).want], [true, 'CLOSE'], 'a tier 2 band wants to close');
    const slotNo = add('asked to open when they want to close', 'ASK_NO_SLOT', true, g, { wantSlot: 'OPEN' });
    g = build();
    if (SB.Bands.fee(g.s, 'b14', 's1').amount > 0) add('offered nothing', 'ASK_NO_MONEY', true, g, { fee: 0 });
    g = build(); g.b.plays = [g.show.day - 20, g.show.day - 22, g.show.day - 25].filter(d => d <= g.s.clock.day);
    if (g.b.plays.length < 3) { g = build(28); g.b.plays = [g.s.clock.day - 1, g.s.clock.day, g.s.clock.day - 2]; days(g, 17); }
    add('three shows around then', 'PLAYING_LOTS', true, g);
    g = build(5); g.b.plays = [g.s.clock.day - 4];
    add('just played', 'ASK_NO_PLAYED_OUT', true, g);
    g = build(); g.b.tours = true;
    add('a band that tours', 'ON_THE_ROAD', true, g);
    g = build(); g.b.outUntil = g.show.day + 1;
    add('not free that night', 'ASK_NO_BUSY', false, g);
    g = build(); g.b.hid.needs = ['ALL_AGES']; g.show.door.ages = 'A21';
    add('a room they will not play', 'ASK_NO_ROOM', false, g);
    cases.forEach(c => {
      t.eq([c.r.status, c.r.why, c.r.again], ['NO', c.want, c.again], c.name + ': why ' + c.want + ', again ' + c.again);
      t.ok(typeof c.r.text === 'string' && c.r.text.length > 8 && !/[{}\[\]|]/.test(c.r.text), c.name + ' is said in a sentence: ' + c.r.text);
      t.ok(NOS.indexOf(c.r.why) >= 0, c.name + ': a known key');
    });
    t.eq(cases.filter(c => c.r.why === 'ASK_NO_BUSY').map(c => c.name), ['not free that night'], 'only a band that is not free says it is busy');
    t.ok(/later|early|close/.test(slotNo.text), 'the slot no is about playing later: ' + slotNo.text);
    /* a yes carries neither */
    const y = build(), a = ask(y); a.hid.will = 'YES';
    const ry = SB.Bands.answerAsk(y.s, a, 'DELIVER');
    t.eq([ry.status, ry.why, ry.again], ['YES', undefined, undefined], 'a yes has no why and no again');
    /* the count a band gives is the true one */
    const lots = cases.find(c => c.want === 'PLAYING_LOTS');
    t.ok(!/\b(four|five|six|every weekend)\b/.test(lots.r.text), 'a band with three shows does not claim more: ' + lots.r.text);
  });

  H.section(t, 'that weekend is only said about a weekend', () => {
    const dowOf = g => SB.time.dow(g.show.day);
    /* every no a band can give, said many times, for a band of each generation: b11 kids, b17 middle, b14 old heads */
    function sayAll(dow) {
      const out = [];
      ['b11', 'b17', 'b14'].forEach(id => {
        const setups = [
          g => { g.s.bands[id].outUntil = g.show.day + 1; },                                   // not free
          () => {},                                                                            // plain
          g => { g.s.bands.b12.genre = id === 'b14' ? 'indie' : 'ska'; },                      // bill
          g => { g.s.bands[id].hid.stiffed = g.s.clock.week; },                                // stiffed
          g => { g.s.bands[id].tours = true; },                                                // on the road
          g => { g.s.bands[id].plays = [g.s.clock.day, g.s.clock.day - 1, g.s.clock.day - 2]; },   // playing a lot / just played
          g => { g.s.bands[id].hid.needs = ['ALL_AGES']; g.show.door.ages = 'A21'; }           // the room
        ];
        setups.forEach(set => {
          [20, 4].forEach(d => {
            const g = build(d); g.s.otherShows = [];
            while (SB.time.dow(g.show.day) !== dow) g.show.day++;
            set(g);
            for (let i = 0; i < 40; i++) out.push({ dow: dowOf(g), text: no(g, null, id).text, id: id });
          });
        });
      });
      return out;
    }
    [['Monday', 0], ['Thursday', 3]].forEach(p => {
      const lines = sayAll(p[1]);
      t.ok(lines.length > 0 && lines.every(l => l.dow === p[1]), 'the show is on a ' + p[0]);
      const bad = lines.filter(l => /weekend/i.test(l.text));
      t.eq(bad.slice(0, 2), [], 'no band says "that weekend" about a ' + p[0] + ' show (' + lines.length + ' lines)');
      t.ok(lines.some(l => /that night/.test(l.text)), 'they say "that night"');
    });
    [['Friday', 4], ['Saturday', 5], ['Sunday', 6]].forEach(p => {
      const lines = sayAll(p[1]);
      t.ok(lines.every(l => l.dow === p[1]), 'the show is on a ' + p[0]);
      t.ok(lines.some(l => /that weekend/.test(l.text)), 'about a ' + p[0] + ' show a band may say "that weekend"');
    });
  });

  H.section(t, 'paying over: the share, or the player\'s choice', () => {
    function settle(overBy, closerGot) {
      const f = golden.build(SB, { notebook: true }), s = f.state;
      const acc = { guarantee: 150, touringShare: 0, locals: [{ bandId: 'b11', amount: 20 }, { bandId: 'b13', amount: closerGot }] };
      if (overBy !== undefined) acc.overBy = overBy;
      f.show.night = { accounts: acc };
      SB.Bands.afterShow(s, f.show, { heads: 80, q: 55, sets: [], posts: 0 }, {});
      const ks = id => s.bands[id].trust.events.filter(e => e.showId === 's1').map(e => e.k);
      return { s: s, opener: ks('b11'), closer: ks('b13') };
    }
    const share = settle(0, 110);                       // promised 60, got 110 through the split
    t.ok(share.closer.indexOf('PAID_SHARE') >= 0 && share.closer.indexOf('PAID_MORE') < 0, 'over the promise through the normal share is PAID_SHARE');
    t.ok(!share.s.bands.b13.hid.paidOver, 'and leaves no paid-over mark');
    const old = settle(undefined, 110);                 // an old save: no overBy at all
    t.ok(old.closer.indexOf('PAID_SHARE') >= 0, 'accounts without overBy read as 0');
    const more = settle(30, 110);
    t.ok(more.closer.indexOf('PAID_MORE') >= 0 && more.closer.indexOf('PAID_SHARE') < 0, 'when the player chose to give more, it is PAID_MORE');
    t.eq(more.s.bands.b13.hid.paidOver, { week: more.s.clock.week, showId: 's1' }, 'and the band remembers which show');
    t.ok(more.opener.indexOf('PAID_AGREED') >= 0 && more.opener.indexOf('PAID_MORE') < 0, 'a band paid exactly what was agreed that night is PAID_AGREED');
    t.ok(!more.s.bands.b11.hid.paidOver, 'with no mark');
    const even = settle(0, 60);
    t.ok(even.closer.indexOf('PAID_AGREED') >= 0, 'paid as agreed is PAID_AGREED');
    const short = settle(0, 20);
    t.ok(short.closer.indexOf('PAID_SHORT') >= 0, 'paid short is PAID_SHORT');
    t.eq(C.TRUST_EVENTS.PAID_SHARE, C.TRUST_EVENTS.PAID_AGREED, 'PAID_SHARE is worth what PAID_AGREED is');
    t.ok(C.TRUST_EVENTS.PAID_MORE.size > C.TRUST_EVENTS.PAID_SHARE.size, 'and PAID_MORE a little more');
  });
};
