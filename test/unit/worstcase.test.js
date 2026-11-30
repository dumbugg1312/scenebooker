'use strict';
// worstcase.test — B3: the worst case worked out for the offer. Forecast.breakEven carries few: { at, cover } (half the low end of the
// crowd guess, to the nearest 5, never under 5; cover is what the player pays out of their own pocket when only that many pay), the
// same figure Night.figureAt works for guess.you. Forecast.worstCase gives it with the door price; dealOptions rows carry it too.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Notebook'], 'the worst case')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const scene = mut => { const f = golden.build(SB, { notebook: true }); f.withLuck(); if (mut) mut(f); return f; };
  const deal = (f, o) => { f.show.deal = Object.assign({}, f.show.deal, o); };
  const nearest5 = x => Math.max(5, Math.round(x / 5) * 5);

  H.section(t, 'the count: half the low guess, to the nearest 5', () => {
    const f = scene();
    const b = SB.Forecast.breakEven(f.state, 's1');
    t.ok(b.few && typeof b.few.at === 'number' && typeof b.few.cover === 'number', 'breakEven carries few { at, cover }');
    t.eq(b.few.at, nearest5(b.lo / 2), 'few.at is half the low end of the guess (' + b.lo + '), to the nearest 5');
    t.eq(b.few.at % 5, 0, 'a multiple of 5');
    const w = SB.Forecast.worstCase(f.state, 's1');
    t.eq(w, { at: b.few.at, cover: b.few.cover, price: b.price }, 'worstCase is few with the door price');
  });

  H.section(t, 'a small crowd is halved and kept at 1 or more', () => {
    const f = scene(g => { g.state.rooms.r21.cap = 12; });
    const b = SB.Forecast.breakEven(f.state, 's1');
    if (b.lo < 10) t.eq(b.few.at, Math.max(1, Math.round(b.lo / 2)), 'under 10: half, rounded');
    else t.ok(b.few.at >= 5, 'not under 5');
    t.ok(b.few.at >= 1, 'never under 1');
  });

  H.section(t, 'a guarantee: cover = what is promised and spent, less the door at that count', () => {
    const f = scene(g => deal(g, { shape: 'GUARANTEE', guarantee: 200 }));
    const b = SB.Forecast.breakEven(f.state, 's1'), x = SB.Night.figureAt(f.state, f.show, b.few.at);
    const want = Math.max(0, x.offTop + x.touring + x.locals + x.costs + b.extras.reduce((s, e) => s + e.amount, 0) - x.door);
    t.eq(b.few.cover, want, 'cover is the guarantee plus costs less the door at ' + b.few.at);
    t.ok(b.few.cover > 0, 'and with a $200 guarantee it is more than nothing');
    t.ok(b.few.cover <= -b.nobody, 'never more than the nobody-comes figure');
  });

  H.section(t, 'it falls as the guarantee falls', () => {
    const cover = g => SB.Forecast.breakEven(scene(f => deal(f, { shape: 'GUARANTEE', guarantee: g })).state, 's1').few.cover;
    const a = cover(300), b = cover(200), c = cover(100), d = cover(0);
    t.ok(a > b && b > c && c >= d, 'cover at $300, $200, $100, $0: ' + [a, b, c, d].join(', '));
    t.eq(a - b, 100, 'a hundred dollars of guarantee is a hundred dollars of cover');
  });

  H.section(t, 'a door deal with nothing promised covers nothing extra', () => {
    const f = scene(g => { const r = g.state.rooms.r21; r.kind = 'HOUSE'; r.rent = 0; r.soundFee = 0; r.hostCut = 0; g.show.crew.sound = null; deal(g, { shape: 'DOOR', guarantee: 0, pct: .6 }); });
    const b = SB.Forecast.breakEven(f.state, 's1');
    t.eq(b.few.cover, 0, 'a door deal in a free room: the door covers it even when few come');
  });

  H.section(t, 'a hat door: a few, with nobody promised a number', () => {
    const f = scene(g => deal(g, { shape: 'HAT', guarantee: 0, pct: 1 }));
    const b = SB.Forecast.breakEven(f.state, 's1');
    t.ok(b.hat, 'it is a hat');
    t.ok(b.few && b.few.at >= 1 && typeof b.few.cover === 'number', 'there is still a few with a number');
    t.ok(b.few.cover >= 0, 'cover is never negative');
  });

  H.section(t, 'the deal rows carry it', () => {
    const f = scene(g => deal(g, { shape: 'GUARANTEE', guarantee: 200 }));
    const rows = SB.Forecast.dealOptions(f.state, 's1', { shape: 'GUARANTEE', guarantee: 200, pct: 0 });
    t.ok(rows.length >= 2, 'several deals are offered');
    t.ok(rows.every(r => r.few && typeof r.few.at === 'number' && typeof r.few.cover === 'number'), 'every row has few { at, cover }');
    const ask = rows[0], b = SB.Forecast.breakEven(f.state, 's1', { shape: 'GUARANTEE', guarantee: 200, share: 0 });
    t.eq(ask.few, b.few, 'the asked row is the same few breakEven gives');
  });

  H.section(t, 'nothing to work out: few is null where guess is null', () => {
    const f = scene(g => { g.show.roomId = null; g.show.bill = null; });
    const b = SB.Forecast.breakEven(f.state, 's1');
    if (b.guess === null) { t.eq(b.few, null, 'few is null'); t.eq(SB.Forecast.worstCase(f.state, 's1'), null, 'worstCase is null'); }
    else t.note('this state still had a guess; null case not reached');
  });
};
