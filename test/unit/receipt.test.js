'use strict';
// receipt.test — round 4, lane w1-night (Q4, G8, G7): the receipt names the count the player is paid from.
//   receipt.heads { paid, price, sale, comps, came, clicker, peak, donation } before and after the settle, null for a show kept
//   before the count was; receipt.went (every pay-out and spent line, biggest first); and "made" already holds the pocket money.
// On the golden show (test/fixtures/golden.js).
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Director', 'Effects', 'Notebook'], 'the receipt')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  function build(mutate) {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    if (mutate) mutate(f);
    return f;
  }
  function toSettle(mutate) {
    const f = build(mutate);
    SB.Night.auto(f.state, 's1', { untilSettle: true });
    return f;
  }
  const sum = xs => xs.reduce((a, x) => a + x.amount, 0);
  const NUM = v => v === null || (typeof v === 'number' && isFinite(v));

  H.section(t, 'the count the money is paid from, before and after the settle', () => {
    const f = toSettle();
    const v = SB.Night.settleView(f.state, 's1'), r = SB.Night.receipt(f.state, 's1');
    t.ok(r && r.heads, 'a receipt before the settle names its heads');
    t.eq(r.heads.paid, v.door.paid, 'before the settle: paid is the settle view\'s paid at the door');
    t.eq(r.heads.paid, v.paidHeads, 'and the settle view\'s paidHeads');
    t.eq(r.heads.price, f.show.door.price, 'the door price');
    t.eq(r.heads.sale, r.heads.paid * r.heads.price, 'sale is paid x price');
    t.eq(r.heads.sale, v.door.sale, 'the settle\'s own door line has the same sale');
    t.eq(r.heads.came, r.heads.paid + r.heads.comps, 'came is paid + comps');
    t.eq(r.heads.clicker, v.clicker.n, 'the clicker is the settle view\'s clicker');
    t.eq(r.heads.peak, v.roomPeak, 'the peak is the settle view\'s room peak');
    t.eq(r.heads.donation, false, 'not a donation door');
    t.ok(Object.keys(r.heads).every(k => k === 'donation' || NUM(r.heads[k])), 'every count is a number or null');
    t.ok(SB.Night.settle(f.state, 's1', {}).ok, 'the settle goes through');
    const a = SB.Night.receipt(f.state, 's1'), res = f.show.result;
    t.eq(a.heads.paid, res.paidHeads, 'after the settle: paid is result.paidHeads');
    t.eq(a.heads.sale, a.heads.paid * a.heads.price, 'sale is paid x price after it too');
    t.eq(a.heads.came, a.heads.paid + a.heads.comps, 'came is paid + comps after it too');
    t.eq(a.heads, r.heads, 'the same heads before and after');
    t.eq(a.went, r.went, 'the same went before and after');
    t.eq(a.heads.clicker, res.clicker.n, 'the clicker the result kept');
    t.eq(a.heads.peak, res.roomPeak, 'the peak the result kept');
  });

  H.section(t, 'a donation door has no price and no sale', () => {
    const f = toSettle(g => { g.show.door.donation = true; g.show.door.suggested = 7; });
    const r = SB.Night.receipt(f.state, 's1');
    t.eq(r.heads.donation, true, 'donation is true');
    t.eq([r.heads.price, r.heads.sale], [null, null], 'no price and no sale on a donation door');
    t.ok(typeof r.heads.paid === 'number', 'paid is still a count');
    SB.Night.settle(f.state, 's1', {});
    const a = SB.Night.receipt(f.state, 's1');
    t.eq([a.heads.donation, a.heads.price, a.heads.sale], [true, null, null], 'the same after the settle');
  });

  H.section(t, 'where the money went', () => {
    const f = toSettle(), r = SB.Night.receipt(f.state, 's1');
    t.ok(r.went.length >= r.parts.length, 'went lists every pay-out');
    t.ok(r.went.every((x, i) => i === 0 || r.went[i - 1].amount >= x.amount), 'went is biggest first');
    t.ok(r.went.every(x => x.label && x.amount > 0 && x.who), 'each has a label, an amount and a who');
    t.eq(sum(r.went), r.paidOut + r.spentBefore, 'the amounts add up to paid out + spent before');
    t.ok(r.spent.length === 0 || r.went.some(x => x.who === 'SPENT'), 'spent lines are in it as SPENT');
    /* a losing night: printing, money up front and a gap covered from the pocket (the pocket money is in the parts already) */
    const g = toSettle(h => {
      h.state.money.ledger.push({ day: h.day - 5, cat: 'PRINT', amount: -30, showId: 's1', memo: '' });
      h.show.bill.slots[2].upfront = 20; h.show.door.price = 2; h.state.money.fund = 900;
    });
    const gr = SB.Night.receipt(g.state, 's1');
    t.ok(gr.pocket > 0, 'the gap comes from the pocket');
    t.eq(sum(gr.went), gr.paidOut + gr.spentBefore, 'a loss: the amounts still add up, with the pocket counted once');
    t.ok(gr.went.every((x, i) => i === 0 || gr.went[i - 1].amount >= x.amount), 'a loss: biggest first');
    SB.Night.settle(g.state, 's1', {});
    const ga = SB.Night.receipt(g.state, 's1');
    t.eq(ga.went, gr.went, 'a loss reads the same after the settle');
    t.eq(sum(ga.went), ga.paidOut + ga.spentBefore, 'and adds up after it');
  });

  H.section(t, 'an old settled show', () => {
    const f = toSettle();
    SB.Night.settle(f.state, 's1', {});
    const kept = SB.Night.receipt(f.state, 's1');
    delete f.show.result.paidHeads;
    const old = SB.Night.receipt(f.state, 's1');
    t.eq(old.heads, null, 'with no paidHeads kept, heads is null');
    t.eq([old.door, old.paidOut, old.share, old.spentBefore, old.made, old.parts, old.spent, old.pocket], [kept.door, kept.paidOut, kept.share, kept.spentBefore, kept.made, kept.parts, kept.spent, kept.pocket], 'and everything else is as before');
    t.eq(old.went, kept.went, 'went does not need the heads');
  });

  H.section(t, '"you made" already holds the pocket money', () => {
    const g = toSettle(h => { h.show.door.price = 2; h.state.money.fund = 900; });
    const v = SB.Night.settleView(g.state, 's1'), before = SB.Night.receipt(g.state, 's1');
    t.ok(v.gap > 0 && before.pocket > 0, 'a $2 door leaves a gap the pocket covers (' + before.pocket + ')');
    t.eq(before.made, before.share - before.spentBefore, 'made is share less spent before');
    t.ok(before.spent.some(x => x.amount === before.pocket), 'and spent before holds the pocket money');
    SB.Night.settle(g.state, 's1', {});
    const after = SB.Night.receipt(g.state, 's1'), res = g.show.result;
    t.eq(after.made, res.playerNet, 'after the settle made is the result\'s playerNet');
    t.eq(after.made, before.made, 'and the same as before it');
    t.ok(after.made < 0, 'it is a loss');
    t.eq(after.share - after.spentBefore, after.made, 'the pocket is inside spent before');
    /* a night with nothing from the pocket reports no pocket */
    const h = toSettle(), hr = SB.Night.receipt(h.state, 's1');
    t.eq(hr.pocket, 0, 'a night that pays for itself covers nothing from the pocket');
    t.ok(!hr.spent.some(x => /pocket/i.test(x.label)), 'and has no pocket line in what was spent');
  });
};
