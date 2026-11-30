'use strict';
// pot.test — B6: show money is its own pot. After a played show the door money and the player's share are in state.money.fund (the
// cash box); wages are in state.money.bank (the account); payBills takes nothing from the box. Gear reads from the box only
// (gear.test.js covers that).
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Notebook', 'Week'], 'the cash box')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const E = SB.Enums;

  H.section(t, 'a played show puts the door money in the box', () => {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.state.settings = Object.assign({}, f.state.settings, { bills: true });
    f.show.night = null;
    SB.Night.auto(f.state, 's1', { untilSettle: true, settle: 'FAIR' });
    const m = f.state.money, fund0 = m.fund || 0, bank0 = m.bank || 0, n0 = m.ledger.length;
    const r = SB.Night.settle(f.state, 's1', { shortfall: 'POCKET' });
    t.ok(r && r.ok !== false, 'the show settles');
    t.eq(f.state.shows.s1.status, 'PLAYED', 'played');
    const fresh = m.ledger.slice(n0).filter(l => l.showId === 's1');
    const door = fresh.filter(l => l.cat === 'DOOR' || l.cat === 'HAT');
    t.ok(door.length > 0 && door.every(l => l.pot === E.POT.FUND && l.amount > 0), 'the door money was written to the box (' + door.map(l => l.pot + ' ' + l.amount).join(', ') + ')');
    t.ok(fresh.every(l => l.pot === E.POT.FUND), 'every line of the night is a box line, none are account lines');
    t.eq(m.bank, bank0, 'the account did not move');
    const rc = SB.Night.receipt(f.state, 's1');
    t.ok(rc && typeof rc.made === 'number', 'the receipt says what the show made');
    t.eq((m.fund || 0) - fund0, fresh.reduce((s, l) => s + l.amount, 0), 'the box moved by exactly what the night wrote');
    t.ok(fresh.some(l => l.amount > 0 && l.pot === E.POT.FUND), 'and the player\'s share is in it');
  });

  H.section(t, 'wages go to the account', () => {
    const s = H.newGame(SB, { seed: 'pot-wages', tutorial: false });
    s.settings.bills = true;
    const fund0 = s.money.fund, bank0 = s.money.bank;
    SB.Money.earn(s, 300, 'WAGES', 'job', null);
    t.eq(s.money.bank, bank0 + 300, 'wages are in the account');
    t.eq(s.money.fund, fund0, 'and not in the box');
    t.eq(s.money.ledger[s.money.ledger.length - 1].pot, E.POT.BANK, 'the ledger line is an account line');
  });

  H.section(t, 'paying the bills takes nothing from the box', () => {
    const s = H.newGame(SB, { seed: 'pot-bills', tutorial: false });
    s.settings.bills = true;
    s.money.fund = 250; s.money.bank = 3000; s.money.billsMonth = null;
    if (s.rungs) s.rungs = {};
    const n0 = s.money.ledger.length;
    const r = SB.Money.payBills(s, {});
    t.ok(r && r.ok !== false, 'the bills were paid' + (r && r.ok === false ? ' (' + r.code + ')' : ''));
    t.eq(s.money.fund, 250, 'the box is untouched');
    t.ok(s.money.bank < 3000, 'the account paid');
    const lines = s.money.ledger.slice(n0).filter(l => l.cat === 'BILLS' || l.cat === 'FEE');
    t.ok(lines.length > 0 && lines.every(l => l.pot === E.POT.BANK), 'every bill line is an account line');
  });
};
