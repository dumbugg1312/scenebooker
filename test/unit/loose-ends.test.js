'use strict';
// loose-ends.test — engine loose ends found by playing (design/spec/15-show-flow.md section 14, lane P6b):
//   * a post about ROOM_FIT on a packed night never says the room was too big, and the other way round;
//   * a FLYER_INFO post names the fact the flyer left out;
//   * SOUND: neighbouring punk-family bills read x0.96 to x1.05, only a real clash goes under x0.90;
//   * a rating part says which causes moved it, PAY and HOSPITALITY in terms of the bands;
//   * the Call says how many want in when it runs over what the room holds.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Notebook', 'Week', 'Game'], 'the loose ends')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const F = SB.Content.feed.cause;

  function played(turned, heads, causes) {
    const f = golden.build(SB, { notebook: true }), st = f.state, show = f.show, room = st.rooms[show.roomId];
    show.status = 'PLAYED'; show.night = null;
    show.result = { heads: heads, verdict: 'HELD', vsPar: 'ABOUT', par: { heads: 50, q: 50 }, door: { gross: 100, price: 7 }, turnedAway: turned,
                    hostScores: {}, comments: [], causes: causes, irl: { lessons: [], whatIf: [], settle: null }, luck: [] };
    st.clock.day = show.day;
    return { st, show, room };
  }
  const bodies = (st, id) => SB.Feed.list(st, { showId: id }).map(p => p.body);

  H.section(t, 'a post is true of its night', () => {
    let tooBig = 0, packed = 0;
    for (let i = 0; i < 6; i++) {
      const a = played(30, 60, [{ cause: 'ROOM_FIT', d: -9, hidden: false, ctx: '' }]);
      SB.Feed.afterShow(a.st, a.show.id);
      bodies(a.st, a.show.id).forEach(b => { if (F.ROOM_FIT.DOWN.some(x => b === x.replace('{room}', a.room.name))) tooBig++; });
      const b = played(0, 8, [{ cause: 'ROOM_FIT', d: -9, hidden: false, ctx: '' }]);
      SB.Feed.afterShow(b.st, b.show.id);
      bodies(b.st, b.show.id).forEach(x => { if (F.ROOM_FIT.DOWN_FULL.some(y => x === y.replace('{room}', b.room.name))) packed++; });
    }
    t.eq(tooBig, 0, 'a night that turned people away is never called too big for the crowd');
    t.eq(packed, 0, 'a near-empty night is never called packed');
    const c = played(0, 30, [{ cause: 'FLYER_INFO', d: -6, hidden: false, ctx: 'doors' }]);
    SB.Feed.afterShow(c.st, c.show.id);
    const fl = SB.Feed.list(c.st, { showId: c.show.id }).filter(p => p.cause === 'FLYER_INFO');
    t.ok(fl.length && fl.every(p => F.FLYER_INFO.DOWN_DOORS.indexOf(p.body) >= 0), 'a flyer with no door time is talked about as the door time');
  });

  H.section(t, 'SOUND: neighbours stay close, a clash is a clash', () => {
    const f = golden.build(SB, { notebook: true }), st = f.state, tmpl = Object.values(st.bands).find(b => b.members && b.members.length > 1);
    let n = 0;
    const band = (g, g2, ac) => { const b = JSON.parse(JSON.stringify(tmpl)); b.id = 'zz' + (n++); b.genre = g; b.genre2 = g2 || null; b.acoustic = !!ac; st.bands[b.id] = b; return b.id; };
    const mul = ids => {
      f.show.bill.slots = ids.map(id => ({ bandId: id, role: 'LOCAL', confirmed: true })); f.show.bill.draft = ids.slice();
      return SB.Card.factors(st, f.show.id).list.find(x => x.id === 'SOUND');
    };
    const near = mul([band('pop-punk', 'emo'), band('post-punk'), band('indie', 'post-punk')]);
    t.ok(near.mul >= 0.96 && near.mul <= 1.05, 'pop-punk/emo, post-punk, indie/post-punk reads x' + near.mul);
    t.ok(/close enough/.test(near.text || near.why || ''), 'and says they are close enough: "' + (near.text || near.why) + '"');
    const fam = mul([band('hardcore'), band('crust'), band('street-punk')]);
    t.ok(fam.mul >= 0.96 && fam.mul <= 1.05, 'hardcore, crust, street-punk reads x' + fam.mul);
    const clash = mul([band('hardcore'), band('hardcore'), band('folk-punk')]);
    t.ok(clash.mul < 0.90, 'hardcore beside folk-punk is a clash, x' + clash.mul);
    const ac = mul([band('pop-punk'), band('indie'), band('emo', null, true)]);
    t.ok(ac.mul < 0.90, 'an acoustic act closing a loud bill is a clash, x' + ac.mul);
    const acFirst = mul([band('emo', null, true), band('pop-punk'), band('indie')]);
    t.ok(acFirst.mul >= 0.90 && acFirst.mul < 0.96, 'opening, it is only a stretch, x' + acFirst.mul);
  });

  H.section(t, 'a rating part speaks in its own terms', () => {
    const a = played(0, 40, [{ cause: 'PAY', d: -8, hidden: false }, { cause: 'HOSPITALITY', d: -5, hidden: false }, { cause: 'PROMO_FLYER', d: -6, hidden: false }]);
    const marks = SB.Ratings.build(a.st, a.show.id).screens.find(s => s.id === 'BOOKED').marks;
    const all = [].concat.apply([], marks.map(m => m.moved));
    t.ok(all.filter(x => x.cause === 'PAY' || x.cause === 'HOSPITALITY').every(x => x.kind === 'bands' && x.heads === null), 'PAY and HOSPITALITY move a part as bands, with no head count');
    t.ok(all.some(x => x.cause === 'PROMO_FLYER' && x.kind === 'heads' && x.heads === -6), 'the flyer moves it in people');
    marks.forEach(m => t.ok(Array.isArray(m.moved) && (m.kind === 'heads' || m.kind === 'bands'), m.part + ' lists what moved it (' + m.kind + ')'));
  });

  H.section(t, 'a job a show was booked too late for is set aside from the start', () => {
    const f = golden.build(SB, { notebook: true }), st = f.state, show = f.show;
    show.status = 'CONFIRMED'; show.confirmedDay = show.day - 5; st.clock.day = show.day - 5;
    SB.Jobs.ensure(st, show.id);
    const of = type => (show.jobs || []).map(id => st.jobs[id]).filter(j => j && j.type === type);
    t.ok(of('ZINE').length + of('LISTINGS').length > 0 && of('ZINE').every(j => j.status === 'MOOT' && j.mootWhy === 'NEVER'), 'the zine (12 days) on a show 5 days out is set aside, never TODO');
    t.ok(of('LISTINGS').every(j => j.status === 'MOOT' && j.mootWhy === 'NEVER'), 'and the listings (8 days)');
  });

  H.section(t, 'the Call says how many want in', () => {
    const f = golden.build(SB, { notebook: true }), c = SB.Forecast.call(f.state, f.show.id);
    t.ok(c.wanted && c.wanted.lo <= c.wanted.mid && c.wanted.mid <= c.wanted.hi, 'the Call carries who wants in (' + JSON.stringify(c.wanted) + ')');
    t.ok(c.wanted.mid >= c.mid - 0.01, 'never fewer than it lets in');
    t.ok(c.full === (c.cap != null && c.wanted.mid > c.cap + 0.5), 'full when more want in than the room lets in');
  });
};
