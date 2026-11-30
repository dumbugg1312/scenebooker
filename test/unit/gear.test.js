'use strict';
// gear.test — what the booker buys once and keeps (SB.Gear, Config.GEAR):
//   * the list, buying, refusals (already owned, not enough money, never on the overdraft, unknown id);
//   * the effect readers give the plain Config value until the piece is owned, then the gear value;
//   * an old save with no state.gear still works;
//   * SB.Money.showIncome counts door money but not wages.
// Not covered: the print price (Money.optCost is not exported; Money.weekly/plan views are covered elsewhere).
const H = require('../helpers.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Money'];
  if (!H.needs(t, NEED, 'the gear')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  if (!SB.Gear) { t.fail('SB.Gear did not load'); return; }
  const C = SB.Config;
  const game = seed => H.newGame(SB, { seed: seed, tutorial: false });
  const pot = s => (s.money.bank || 0) + (s.money.fund || 0);

  H.section(t, 'the list: one entry per piece, in order', () => {
    const s = game('gear-list');
    const L = SB.Gear.list(s);
    t.eq(L.map(v => v.id), C.GEAR.ORDER, 'one per id, in Config order');
    t.ok(L.every(v => typeof v.label === 'string' && v.label.length > 0), 'every one has a label');
    t.ok(L.every(v => typeof v.blurb === 'string' && v.blurb.length > 0), 'every one has a blurb');
    t.ok(L.every(v => v.cost === C.GEAR[v.id].cost), 'the cost is the config cost (price index 1)');
    t.ok(L.every(v => v.owned === false), 'nothing owned in a new game');
  });

  H.section(t, 'buying one', () => {
    const s = game('gear-buy');
    s.money.fund = 5000;
    const cost = C.GEAR.PA.cost, before = pot(s);
    const r = SB.Gear.buy(s, 'PA');
    t.ok(r.ok !== false, 'bought');
    t.ok(typeof r.text === 'string' && r.text.length > 0, 'it says what happened');
    t.ok(SB.Gear.has(s, 'PA'), 'has() is true');
    t.eq(before - pot(s), cost, 'bank plus fund fell by exactly the cost');
    t.ok(s.money.ledger.some(l => l.cat === 'GEAR'), 'a GEAR ledger line');
    t.eq(SB.Gear.spent(s), cost, 'spent() is the cost');
    t.eq(SB.Gear.list(s).filter(v => v.id === 'PA')[0].owned, true, 'the list says owned');
  });

  H.section(t, 'twice is refused', () => {
    const s = game('gear-twice');
    s.money.fund = 5000;
    SB.Gear.buy(s, 'FANS');
    const before = [s.money.bank, s.money.fund];
    const r = SB.Gear.buy(s, 'FANS');
    t.eq(r.code, 'ALREADY', 'refused as already owned');
    t.eq([s.money.bank, s.money.fund], before, 'money did not change');
  });

  H.section(t, 'not enough money', () => {
    const s = game('gear-poor');
    s.money.fund = 0; s.money.bank = 10;
    const r = SB.Gear.buy(s, 'PA');
    t.eq(r.code, 'NO_MONEY', 'refused');
    t.ok(!SB.Gear.has(s, 'PA'), 'not owned');
    const v = SB.Gear.list(s).filter(x => x.id === 'PA')[0];
    t.eq(v.ok, false, 'the list entry is not ok');
    t.ok(typeof v.why === 'string' && v.why.length > 0, 'and says why');
    const s2 = game('gear-overdraft');
    s2.money.fund = 0; s2.money.bank = -100;
    const r2 = SB.Gear.buy(s2, 'CASH_BOX');
    t.eq(r2.code, 'NO_MONEY', 'never bought on the overdraft');

    t.eq(s2.money.bank, -100, 'the overdraft is untouched');
    s2.settings.bills = true; s2.money.fund = 100; s2.money.bank = 5000;
    t.eq(SB.Gear.buy(s2, 'PA').code, 'NO_MONEY', 'the account does not buy gear when the box is short');
  });

  H.section(t, 'an unknown id', () => {
    const s = game('gear-bad');
    let r;
    t.ok((() => { try { r = SB.Gear.buy(s, 'NOPE'); return true; } catch (e) { return false; } })(), 'does not throw');
    t.eq(r && r.code, 'INVALID', 'refused as invalid');
    t.ok(!SB.Gear.has(s, 'NOPE'), 'not owned');
  });

  H.section(t, 'the readers: plain value, then the gear value', () => {
    const s = game('gear-read');
    t.eq(SB.Gear.heatMul(s), C.WEATHER.HEAT_NO_AC, 'heatMul plain');
    t.eq(SB.Gear.heatQ(s), C.WEATHER.HEAT_Q, 'heatQ plain');
    t.eq(SB.Gear.rainOutMul(s), C.WEATHER.RAIN_OUT, 'rainOutMul plain');
    t.eq(SB.Gear.theftMul(s), 1, 'theftMul plain');
    t.eq(SB.Gear.printMul(s), 1, 'printMul plain');
    t.eq(SB.Gear.houseguest(s), 1, 'houseguest plain');
    s.gear = { owned: { FANS: 0, TENT: 0, CASH_BOX: 0, PRINTER: 0, MATTRESS: 0 } };
    t.eq(SB.Gear.heatMul(s), C.GEAR.FANS.heat, 'heatMul with fans');
    t.eq(SB.Gear.heatQ(s), C.GEAR.FANS.heatQ, 'heatQ with fans');
    t.eq(SB.Gear.rainOutMul(s), C.GEAR.TENT.rainOut, 'rainOutMul with a tent');
    t.eq(SB.Gear.theftMul(s), C.GEAR.CASH_BOX.theftP, 'theftMul with a cash box');
    t.eq(SB.Gear.printMul(s), C.GEAR.PRINTER.print, 'printMul with a printer');
    t.eq(SB.Gear.houseguest(s), C.GEAR.MATTRESS.houseguest, 'houseguest with a mattress');
  });

  H.section(t, 'the PA and the sound', () => {
    const s = game('gear-pa');
    const house = { kind: 'HOUSE' }, club = { kind: 'CLUB' };
    const lo = C.GEAR.PA.pa / 2, hi = C.GEAR.PA.pa + 0.1;
    t.eq(SB.Gear.pa(s, house, lo), lo, 'not owned: unchanged');
    s.gear = { owned: { PA: 0 } };
    t.eq(SB.Gear.pa(s, house, lo), Math.max(lo, C.GEAR.PA.pa), 'owned at a house: raised');
    t.eq(SB.Gear.pa(s, house, hi), hi, 'owned at a house, already better: kept');
    t.eq(SB.Gear.pa(s, club, lo), lo, 'owned at a club: unchanged');
    t.eq(SB.Gear.soundAdd(s, club), 0, 'no sound added at a club');
    s.gear = { owned: { MICS: 0, MONITOR: 0 } };
    t.eq(SB.Gear.soundAdd(s, club), 0, 'no sound added at a club even with both');
    t.near(SB.Gear.soundAdd(s, house), C.GEAR.MICS.soundAdd + C.GEAR.MONITOR.soundAdd, 1e-9, 'mics plus monitor at a house');
  });

  H.section(t, 'an old save with no state.gear', () => {
    const s = game('gear-old');
    delete s.gear;
    let ok = true;
    try {
      t.ok(Array.isArray(SB.Gear.list(s)) && SB.Gear.list(s).length === C.GEAR.ORDER.length, 'list works');
      t.eq(SB.Gear.has(s, 'PA'), false, 'has works');
      SB.Gear.heatMul(s); SB.Gear.heatQ(s); SB.Gear.rainOutMul(s); SB.Gear.theftMul(s); SB.Gear.printMul(s); SB.Gear.houseguest(s);
      SB.Gear.pa(s, { kind: 'HOUSE' }, 0.1); SB.Gear.soundAdd(s, { kind: 'HOUSE' }); SB.Gear.spent(s);
    } catch (e) { ok = false; }
    t.ok(ok, 'every reader works without throwing');
    t.eq(SB.Gear.theftMul(s), 1, 'plain value back');
  });

  H.section(t, 'B6: gear comes out of the cash box only', () => {
    const s = game('gear-box');
    s.settings.bills = true;
    s.money.bank = 700; s.money.fund = 0;
    const r = SB.Gear.buy(s, 'MICS');
    t.eq(r.code, 'NO_MONEY', '$700 in the account and an empty box buys nothing');
    t.ok(/cash box/i.test(r.why) && /show money/i.test(r.why), 'and says why: ' + r.why);
    t.ok(SB.Gear.list(s).every(v => !v.ok && v.code === 'NO_MONEY' && v.why.length > 0), 'every row is shut, with a reason');
    t.eq(s.money.bank, 700, 'the account is untouched');
    s.money.fund = 120;
    const b = SB.Gear.buy(s, 'MICS');
    t.ok(b.ok !== false, '$120 in the box buys the mics');
    t.eq(s.money.fund, 0, 'the box is $120 lighter');
    t.eq(s.money.bank, 700, 'the account did not pay');
    t.ok(s.money.ledger.some(l => l.cat === 'GEAR' && l.pot === 'FUND' && l.amount === -120), 'the ledger line is a box line');
    s.money.fund = 100; s.money.bank = 700;
    const r2 = SB.Gear.buy(s, 'MONITOR');
    t.eq(r2.code, 'NO_MONEY', 'a box $50 short is refused');
    t.ok(r2.why.indexOf(SB.text.money(50)) >= 0, 'and says how short it is: ' + r2.why);
  });

  H.section(t, 'B6: with bills off there is one pot and nothing changes', () => {
    const s = game('gear-one-pot');
    s.settings.bills = false;
    s.money.fund = 300; s.money.bank = 0;
    t.ok(SB.Gear.buy(s, 'MICS').ok !== false, 'the one pot buys');
    t.eq(s.money.fund, 180, 'out of the one pot');
  });

  H.section(t, 'B6: goal, setGoal, toward', () => {
    const s = game('gear-goal');
    s.settings.bills = true; s.money.fund = 0; s.money.bank = 700;
    const cheapest = C.GEAR.ORDER.map(id => ({ id, c: C.GEAR[id].cost })).sort((a, b) => a.c - b.c)[0];
    let g = SB.Gear.goal(s);
    t.eq(g.id, cheapest.id, 'the goal is the cheapest piece not owned');
    t.eq([g.cost, g.have, g.left, g.pct, g.ready, g.picked], [cheapest.c, 0, cheapest.c, 0, false, false], 'cost, have, left, pct, ready, picked');
    t.eq(SB.Gear.list(s).filter(v => v.goal).map(v => v.id), [cheapest.id], 'the list marks the goal row');
    s.money.fund = 20;
    g = SB.Gear.goal(s);
    t.eq([g.have, g.left, g.pct], [20, cheapest.c - 20, Math.round(20 / cheapest.c * 100)], 'the box counts toward it');
    t.eq(SB.Gear.list(s).filter(v => v.id === 'PA')[0].have, 20, 'every row carries have');
    t.eq(SB.Gear.list(s).filter(v => v.id === 'PA')[0].left, C.GEAR.PA.cost - 20, 'and left');
    const sg = SB.Gear.setGoal(s, 'MICS');
    t.ok(sg.ok !== false, 'setGoal accepts a piece');
    g = SB.Gear.goal(s);
    t.eq([g.id, g.picked, g.cost], ['MICS', true, 120], 'goal follows the pick');
    t.eq(g.have, 20, 'have is what is in the box');
    s.money.fund = 500;
    g = SB.Gear.goal(s);
    t.eq([g.have, g.left, g.pct, g.ready], [120, 0, 100, true], 'have is capped at the cost and the goal is ready');
    t.eq(SB.Gear.setGoal(s, 'NOPE').code, 'INVALID', 'an unknown id is INVALID');
    SB.Gear.buy(s, 'MICS');
    t.eq(s.gear.goal, null, 'buying the goal clears it');
    t.eq(SB.Gear.setGoal(s, 'MICS').code, 'ALREADY', 'an owned piece is ALREADY');
    t.ok(SB.Gear.goal(s).id !== 'MICS', 'the goal moves on to another piece');
    C.GEAR.ORDER.forEach(id => { s.gear.owned[id] = 0; });
    t.eq(SB.Gear.goal(s), null, 'null when everything is owned');
  });

  H.section(t, 'B6: toward() says what the show made and where the box stands', () => {
    const s = game('gear-toward');
    s.money.fund = 61;
    let w = SB.Gear.toward(s, 'nope');
    t.eq([w.made, w.box], [null, 61], 'no receipt: made is null, the box is read');
    t.ok(w.goal && w.goal.id, 'and the goal rides along');
    delete s.gear;
    t.ok(SB.Gear.toward(s, 'nope').goal !== undefined, 'an old save with no state.gear reads fine');
    t.ok(SB.Gear.setGoal(s, 'PA').ok !== false && s.gear.goal === 'PA', 'state.gear is made on the first setGoal');
    const f = require('../fixtures/golden.js').build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    SB.Night.auto(f.state, 's1', { untilSettle: true, settle: 'FAIR' });
    SB.Night.settle(f.state, 's1', { shortfall: 'POCKET' });
    const rc = SB.Night.receipt(f.state, 's1');
    w = SB.Gear.toward(f.state, 's1');
    t.eq(w.made, rc.made, 'made is the receipt\'s made');
    t.eq(w.box, Math.max(0, f.state.money.fund), 'box is the cash box');
  });

  H.section(t, 'show income: door money counts, wages do not', () => {
    const s = game('gear-income');
    const a = SB.Money.showIncome(s, 3);
    t.ok(typeof a.perMonth === 'number' && typeof a.bills === 'number', 'numbers');
    t.ok(a.bills > 0, 'bills are on');
    t.eq(a.covers, false, 'a new game does not cover its bills');
    s.money.ledger.push({ day: s.clock.day, pot: 'FUND', amount: 6000, cat: 'DOOR', memo: '', showId: null });
    const b = SB.Money.showIncome(s, 3);
    t.ok(b.perMonth > a.perMonth, 'door money raised perMonth');
    t.eq(b.covers, true, 'and now it covers the bills');
    s.money.ledger.push({ day: s.clock.day, pot: 'FUND', amount: 9000, cat: 'WAGES', memo: '', showId: null });
    t.eq(SB.Money.showIncome(s, 3).perMonth, b.perMonth, 'wages change nothing');
  });
};
