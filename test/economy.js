'use strict';
// test/economy.js — the money report. `node test/economy.js [--seeds 8] [--years 3] [--city pensacola] [--bots a,b] [--jobs 3] [--tune '{"json":1}'] [--out file.json]`
//
// Plays bot games with bills on and reports what the money does: the two pots over time, how often a run hits the overdraft and the
// ladder, where each year's dollars come from and go, and what one show nets. It reads the engine's own ledger, so nothing is
// estimated. A second line per measure under --tune shows the same seeds with Config overrides (H.newGame's `tune`).
const cp = require('child_process'), path = require('path'), fs = require('fs');
const H = require('./helpers.js');

function playOne(job) {
  const run = require('./bots/run.js');
  const seen = new WeakSet();
  const stageAt = {}; const acc = { led: {}, ladder: {}, minBank: Infinity, overWeeks: 0, showCost: {}, did: {}, nameBy: {}, freeNet: 0, freeWeeks: 0, quitWeek: null, pots: {}, dayJob: {}, couchWeeks: 0, stress: [] };
  // "learner+out" also spends what is left of each night out in the scene; "+shift" picks up the extra shift whenever it is offered
  const parts = String(job.bot).split('+'), base = require('./bots/' + parts[0].replace(/-.*/, '') + '.js'), flags = parts.slice(1);
  const WANT = [].concat(flags.indexOf('shift') >= 0 ? ['SHIFT'] : [], flags.indexOf('out') >= 0 ? ['STICKERS', 'SHOW', 'OPEN_MIC', 'DROP_BY', 'MARKET', 'POST_PAGE'] : []);
  // "+pro": from stage 4, with three months of bills saved, quits the day job, runs up to five shows at once and turns job offers down
  const CL = require('./bots/checklist.js'), pro = flags.indexOf('pro') >= 0;
  CL.liveFor = pro ? (state => (state.player.stage >= 4 ? 5 : (state.player.stage >= 3 ? 3 : 2))) : null;
  CL.dayJobFor = pro ? ((state, SB) => {
    const P = state.player, have = Math.max(0, state.money.fund || 0) + (state.money.bank || 0), month = 1450;
    let want = P.dayJob;
    if (P.stage >= 4 && have >= 3 * month) want = 'NONE'; else if (P.dayJob === 'NONE' && have < month) want = 'PART';
    else if (P.dayJob === 'PART' && have < month) want = 'FULL';
    if (want !== P.dayJob) SB.Week.setDayJob(state, want);
  }) : null;
  const bot = !flags.length ? job.bot : Object.assign({}, base, { name: job.bot,
    onStop: function (state, SB, st) {
      const d = st && st.decision;
      if (pro && d && d.kind === 'OFFER') { const os = (d.options || []).filter(o => o.enabled !== false); const n = os.filter(o => /NO|DECLINE|PASS|STAY|KEEP/i.test(o.id))[0] || os[os.length - 1]; acc.offers = (acc.offers || 0) + 1; return { optionId: n ? n.id : 'FIRST' }; }
      return base.onStop ? base.onStop(state, SB, st) : { optionId: 'FIRST' };
    },
    evening: function (state, SB, st) {
    base.evening(state, SB, st);
    for (let g = 0; g < 6; g++) {
      const list = (SB.Evening.list(state) || []).filter(v => v.ok && v.factor >= .5 && WANT.indexOf(v.type) >= 0).sort((a, b) => WANT.indexOf(a.type) - WANT.indexOf(b.type));
      if (!list.length) break;
      const d = SB.Evening.doIt(state, list[0].id); if (!d || d.ok === false) break;
      acc.did[list[0].type] = (acc.did[list[0].type] || 0) + 1;
    }
  } });
  // --tune '{"EVENING.STICKERS.name":0.05}': Config paths set before the game starts, to try numbers without editing config.js
  let sb;
  if (job.tune) {
    sb = H.load({ stubs: true, text: false, packs: [job.city] });
    Object.keys(job.tune).forEach(k => { const ps = k.split('.'); let o = sb.Config; for (let i = 0; i < ps.length - 1; i++) o = o[ps[i]]; o[ps[ps.length - 1]] = job.tune[k]; });
  }
  const r = run.runGame({
    seed: job.seed, bot: bot, weeks: job.weeks, city: job.city, bills: true, text: false, sb: sb,
    hooks: {
      afterWeek: (state, SB, row) => {
        // "+gear": once a week, buys the next piece of gear it can pay for and still keep $600 back (SB.Gear is not in the bots' API, so it is bought here)
        if (flags.indexOf('gear') >= 0 && SB.Gear) {
          const g = (SB.Gear.list(state) || []).filter(v => v.ok && v.cost + 600 <= Math.max(0, state.money.fund || 0) + Math.max(0, state.money.bank || 0))[0];
          if (g) { const b = SB.Gear.buy(state, g.id); if (b && b.ok !== false) acc.did['GEAR:' + g.id] = 1; }
        }
        const yr = Math.floor(row.week / 52);
        (state.money.ledger || []).forEach(l => {
          if (l.summed || seen.has(l)) return; seen.add(l);
          if (l.cat === 'MOVE') return;
          if (state.player.dayJob === 'NONE' && ['WAGES', 'BILLS', 'FEE', 'LOAN', 'GEAR'].indexOf(l.cat) < 0) acc.freeNet += l.amount;
          const k = yr + '|' + l.cat; acc.led[k] = (acc.led[k] || 0) + l.amount;
          if (l.showId) { const c = acc.showCost[l.showId] = acc.showCost[l.showId] || {}; c[l.cat] = (c[l.cat] || 0) + l.amount; }
        });
        (state.week.log || []).forEach(rec => { if (rec.t === 'NAME') acc.nameBy[rec.k] = (acc.nameBy[rec.k] || 0) + (rec.to - rec.from); if (rec.t === 'LADDER') { const k = yr + '|' + rec.k; acc.ladder[k] = (acc.ladder[k] || 0) + 1; } });
        stageAt[row.week] = row.stage; const bank = state.money.bank || 0, fund = state.money.fund || 0;
        if (bank < acc.minBank) acc.minBank = bank;
        if (bank < 0) acc.overWeeks++;
        if (row.couch) acc.couchWeeks++;
        if (state.player.dayJob === 'NONE') { acc.freeWeeks++; if (acc.quitWeek === null) acc.quitWeek = row.week; }
        if ([3, 7, 12, 25, 51, 103, 155, 207, 259, 311].indexOf(row.week) >= 0) acc.pots[row.week] = { bank: bank, fund: fund, name: row.name, regulars: row.regulars, word: row.word, followers: row.followers, stage: row.stage, stress: row.stress };
        acc.dayJob[row.dayJob] = (acc.dayJob[row.dayJob] || 0) + 1;
      }
    }
  });
  // lines written after the last afterWeek (the close of the last week) are left out: every run loses the same sliver
  const shows = r.shows.map(s => {
    const c = acc.showCost[s.id] || {}; let net = 0; Object.keys(c).forEach(k => { net += c[k]; });
    return { stage: stageAt[s.week] || null, week: s.week, kind: s.roomKind, cap: s.cap, heads: s.heads, par: s.par, price: s.price, deal: s.deal, door: s.door, playerNet: s.playerNet, ledNet: net, cats: c, label: s.label, nBands: s.nBands };
  });
  return { bot: String(job.bot), seed: job.seed, ok: r.ok, error: r.error ? r.error.message : null, weeks: r.weeks, led: acc.led, ladder: acc.ladder,
           minBank: acc.minBank, overWeeks: acc.overWeeks, couchWeeks: acc.couchWeeks, pots: acc.pots, did: acc.did, nameBy: acc.nameBy, freeNet: acc.freeNet, freeWeeks: acc.freeWeeks, quitWeek: acc.quitWeek, offers: acc.offers || 0, dayJob: acc.dayJob, shows: shows, tuned: !!job.tune };
}

if (process.argv[2] === '--worker') {
  process.on('message', m => { if (m.stop) process.exit(0); let res; try { res = playOne(m.job); } catch (e) { res = { bot: m.job.bot, seed: m.job.seed, ok: false, error: String(e && e.message), shows: [], led: {}, ladder: {}, pots: {}, dayJob: {} }; } process.send({ i: m.i, result: res }); });
  return;
}

function runAll(jobs, n) {
  return new Promise(resolve => {
    const out = new Array(jobs.length); let next = 0, done = 0; const ws = [];
    const feed = w => { if (next >= jobs.length) { w.send({ stop: true }); return; } const i = next++; w.send({ i: i, job: jobs[i] }); };
    for (let k = 0; k < Math.min(n, jobs.length); k++) {
      const w = cp.fork(__filename, ['--worker']); ws.push(w);
      w.on('message', m => { out[m.i] = m.result; done++; process.stderr.write('\r  ' + done + ' of ' + jobs.length + ' games  '); if (done === jobs.length) { process.stderr.write('\n'); resolve(out); } else feed(w); });
      feed(w);
    }
  });
}

const med = xs => H.median(xs), p = (xs, q) => H.pct(xs, q);
const $ = n => (n === null || n === undefined || !isFinite(n)) ? '-' : (n < 0 ? '-$' : '$') + Math.abs(Math.round(n));
const fmt3 = xs => xs.length ? $(med(xs)) + ' (' + $(p(xs, .1)) + ' to ' + $(p(xs, .9)) + ')' : '-';

function report(results, years) {
  const out = [];
  const bots = Array.from(new Set(results.map(r => r.bot)));
  const variants = [false, true].filter(t => results.some(r => r.tuned === t));
  bots.forEach(bot => variants.forEach(tuned => {
    const rs = results.filter(r => r.bot === bot && r.tuned === tuned && r.ok);
    const bad = results.filter(r => r.bot === bot && r.tuned === tuned && !r.ok);
    out.push('', '## ' + bot + (tuned ? ' (tuned)' : '') + ' — ' + rs.length + ' games' + (bad.length ? ', ' + bad.length + ' THREW: ' + bad[0].error : ''));
    if (!rs.length) return;
    out.push('money on hand, bank + show fund, median (10th to 90th):');
    [3, 12, 25, 51, 103, 155, 207, 259, 311].forEach(w => { const xs = rs.filter(r => r.pots[w]).map(r => r.pots[w].bank + r.pots[w].fund); if (xs.length) out.push('  week ' + (w + 1) + ': ' + fmt3(xs) + '   fund alone ' + $(med(rs.filter(r => r.pots[w]).map(r => r.pots[w].fund)))); });
    out.push('standing, median: ' + [51, 103, 155].filter(w => rs.some(r => r.pots[w])).map(w => { const x = k => med(rs.filter(r => r.pots[w]).map(r => r.pots[w][k])); return 'week ' + (w + 1) + ' Name ' + x('name').toFixed(1) + ', regulars ' + Math.round(x('regulars')) + ', Word ' + Math.round(x('word')) + ', followers ' + Math.round(x('followers')) + ', stage ' + x('stage') + ', stress ' + Math.round(x('stress')); }).join('; '));
    const nb = {}, dd = {}; rs.forEach(r => { Object.keys(r.nameBy || {}).forEach(k => { nb[k] = (nb[k] || 0) + r.nameBy[k] / rs.length; }); Object.keys(r.did || {}).forEach(k => { dd[k] = (dd[k] || 0) + r.did[k] / rs.length; }); });
    out.push('Name gained by source, whole run: ' + Object.keys(nb).map(k => k + ' ' + nb[k].toFixed(1)).join(', ') + (Object.keys(dd).length ? '; evenings out: ' + Object.keys(dd).map(k => k + ' ' + Math.round(dd[k])).join(', ') : ''));
    out.push('lowest bank in the run: ' + fmt3(rs.map(r => r.minBank)) + '; runs ever overdrawn ' + Math.round(100 * rs.filter(r => r.overWeeks > 0).length / rs.length) + '%; weeks overdrawn per run ' + med(rs.map(r => r.overWeeks)) + '; runs on the couch ' + Math.round(100 * rs.filter(r => r.couchWeeks > 0).length / rs.length) + '%');
    for (let y = 0; y < years; y++) {
      const cats = {}; rs.forEach(r => Object.keys(r.led).forEach(k => { const a = k.split('|'); if (Number(a[0]) === y) cats[a[1]] = (cats[a[1]] || 0) + r.led[k] / rs.length; }));
      const lad = {}; rs.forEach(r => Object.keys(r.ladder).forEach(k => { const a = k.split('|'); if (Number(a[0]) === y) lad[a[1]] = (lad[a[1]] || 0) + r.ladder[k] / rs.length; }));
      const ks = Object.keys(cats).sort((a, b) => cats[b] - cats[a]);
      const life = (cats.WAGES || 0) + (cats.BILLS || 0), showSide = ks.filter(k => k !== 'WAGES' && k !== 'BILLS' && k !== 'FEE' && k !== 'LOAN').reduce((s, k) => s + cats[k], 0);
      const sh = [].concat.apply([], rs.map(r => r.shows.filter(s => Math.floor(s.week / 52) === y)));
      out.push('year ' + (y + 1) + ': job less bills ' + $(life) + ' (wages ' + $(cats.WAGES) + ', bills ' + $(cats.BILLS) + '); shows net ' + $(showSide) + ' over ' + (sh.length / rs.length).toFixed(1) + ' shows; fees ' + $(cats.FEE) + '; ladder ' + (Object.keys(lad).map(k => k + ' ' + lad[k].toFixed(1)).join(', ') || 'none'));
      out.push('  by category: ' + ks.filter(k => k !== 'WAGES' && k !== 'BILLS').map(k => k + ' ' + $(cats[k])).join(', '));
      if (sh.length) {
        const nets = sh.map(s => s.ledNet);
        out.push('  one show: net ' + fmt3(nets) + '; lost money ' + Math.round(100 * nets.filter(n => n < 0).length / nets.length) + '%; heads ' + Math.round(med(sh.map(s => s.heads))) + ' (' + Math.round(p(sh.map(s => s.heads), .1)) + ' to ' + Math.round(p(sh.map(s => s.heads), .9)) + '); door price ' + $(med(sh.map(s => s.price || 0))) + '; door take ' + fmt3(sh.map(s => s.door || 0)));
        const kinds = {}; sh.forEach(s => { (kinds[s.kind] = kinds[s.kind] || []).push(s); });
        out.push('  by room: ' + Object.keys(kinds).sort((a, b) => kinds[b].length - kinds[a].length).map(k => k + ' x' + (kinds[k].length / rs.length).toFixed(1) + ' net ' + $(med(kinds[k].map(s => s.ledNet))) + ' heads ' + Math.round(med(kinds[k].map(s => s.heads)))).join('; '));
        const avg = {}; sh.forEach(s => Object.keys(s.cats).forEach(k => { avg[k] = (avg[k] || 0) + s.cats[k] / sh.length; }));
        out.push('  average show: ' + Object.keys(avg).sort((a, b) => avg[b] - avg[a]).map(k => k + ' ' + $(avg[k])).join(', '));
      }
    }
    const all = [].concat.apply([], rs.map(r => r.shows)), st = {}; all.forEach(s => { (st[s.stage] = st[s.stage] || []).push(s); });
    Object.keys(st).sort().forEach(k => { const nets = st[k].map(s => s.ledNet); out.push('stage ' + k + ': ' + (st[k].length / rs.length).toFixed(1) + ' shows a run; one show nets ' + fmt3(nets) + '; worst ' + $(Math.min.apply(null, nets)) + ', best ' + $(Math.max.apply(null, nets)) + '; lost money ' + Math.round(100 * nets.filter(n => n < 0).length / nets.length) + '%; lost $100 or more ' + Math.round(100 * nets.filter(n => n <= -100).length / nets.length) + '%'); });
    const fr = rs.filter(r => r.freeWeeks >= 8);
    if (fr.length) out.push('without a day job: ' + fr.length + ' of ' + rs.length + ' runs; quit at week ' + med(fr.map(r => r.quitWeek)) + '; ' + med(fr.map(r => r.freeWeeks)) + ' weeks without one; booking paid ' + fmt3(fr.map(r => r.freeNet / r.freeWeeks * 52 / 12)) + ' a month in those weeks (bills are $1450)');
    const dj = {}; rs.forEach(r => Object.keys(r.dayJob).forEach(k => { dj[k] = (dj[k] || 0) + r.dayJob[k]; })); const tot = Object.keys(dj).reduce((s, k) => s + dj[k], 0);
    out.push('day job, share of weeks: ' + Object.keys(dj).map(k => k + ' ' + Math.round(100 * dj[k] / tot) + '%').join(', '));
  }));
  return out.join('\n');
}

function main(argv) {
  const a = H.parseArgs ? H.parseArgs(argv) : {};
  const get = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : (a[k] !== undefined && a[k] !== true ? a[k] : d); };
  const seeds = Number(get('seeds', 8)), years = Number(get('years', 3)), city = get('city', 'pensacola'), nJobs = Number(get('jobs', 3));
  const bots = String(get('bots', 'learner,checklist,late,gambler')).split(',');
  const tune = get('tune', null) ? JSON.parse(get('tune', null)) : null, only = argv.indexOf('--only-tuned') >= 0;
  const jobs = [];
  bots.forEach(bot => { for (let i = 0; i < seeds; i++) { const j = { bot: bot, seed: 'econ-' + city + '-' + i, city: city, weeks: Math.round(years * 52) }; if (!only || !tune) jobs.push(j); if (tune) jobs.push(Object.assign({}, j, { tune: tune })); } });
  console.error('economy: ' + jobs.length + ' games, ' + nJobs + ' workers.');
  return runAll(jobs, nJobs).then(results => {
    const text = '# Economy report — ' + city + ', ' + seeds + ' seeds x ' + years + ' years, bills on' + (tune ? '\ntune: ' + JSON.stringify(tune) : '') + '\n' + report(results, years);
    console.log(text);
    const outFile = get('out', null);
    if (outFile) fs.writeFileSync(outFile, JSON.stringify({ results: results }, null, 0));
    return 0;
  });
}

if (require.main === module) main(process.argv.slice(2)).then(c => process.exit(c || 0), e => { console.error(e); process.exit(1); });
module.exports = { main: main, playOne: playOne };
