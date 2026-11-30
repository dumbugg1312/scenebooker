'use strict';
// lines4.test — round 4, lane w1-lines (fix list G16, G27, G29, G35, G38, G40, G41): lines that must be true of the night they
// are said about, text that must not leave a hole, and plain words at first use.
//   * "you turned people away" is never said of a night the player let everyone in (strings verdict tier PACKED_IN);
//   * the posters' down lines say the cause that is true (SB.Feedback.postersWhy: LATE or FEW) and claim no other;
//   * the touring band's arrival line names no hour; no band yes line names a fixed clock time;
//   * every request body renders with no "[", "]", "{", "}", doubled space before a comma, or " / ";
//   * every word words.js marks has a plain gloss, and the new words have theirs;
//   * "stayed up" is said as "That ran ... past your night".
const fs = require('fs'), path = require('path');
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Feedback', 'Notebook'], 'the round 4 lines')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const SBo = H.fresh({ packs: ['pensacola'] });

  /* ---- G27 (b): turned away ---- */
  function toSettle(mutate) {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    const r = f.state.rooms[f.show.roomId]; r.cap = 60; r.hid = r.hid || {}; r.hid.capReal = 60;
    if (mutate) mutate(f);
    SB.Night.auto(f.state, 's1', { untilSettle: true });
    return f;
  }
  H.section(t, 'the full room line is only for a night people were turned away', () => {
    const turned = toSettle();
    t.ok(turned.show.night.outcome.turnedAway > 0, 'a full room that is stopped at the number turns people away (' + turned.show.night.outcome.turnedAway + ')');
    SB.Night.settle(turned.state, 's1', {});
    t.ok(/turned|couldn.t get in/i.test(turned.show.result.verdictLine), 'and the verdict says so: ' + turned.show.result.verdictLine);
    /* the player chose to let everyone in (the more-in bet sets night.overCap), whatever the model counted */
    const letIn = toSettle();
    letIn.show.night.overCap = true;
    SB.Night.settle(letIn.state, 's1', {});
    t.ok(!/turned|couldn.t get in|sent home/i.test(letIn.show.result.verdictLine), 'a night everyone was let into never says people were turned away: ' + letIn.show.result.verdictLine);
    t.ok(/over full|past what the room holds/i.test(letIn.show.result.verdictLine), 'it says the room was over full');
    const tiers = SB.Content.strings.verdict.tier;
    t.ok(Array.isArray(tiers.PACKED_IN) && tiers.PACKED_IN.every(x => !/turned|couldn.t get in/i.test(x)), 'the PACKED_IN lines claim nobody was turned away');
  });

  /* ---- G27 (a): the posters ---- */
  H.section(t, 'the posters are late or in too few places, and the line says which', () => {
    const f = golden.build(SB, { notebook: true }), st = f.state, show = f.show;
    const usual = SB.Forecast.usual(st, show), ids = Object.keys(usual.runs), day = usual.runs[ids[0]].day;
    const mk = (n, d) => { const r = {}; ids.slice(0, n).forEach(id => { r[id] = { day: d, again: null, by: 'player', effect: 1 }; }); return r; };
    show.promo.runs = mk(ids.length - 1, day - 5);
    t.eq(SB.Feedback.postersWhy(st, show), 'FEW', 'a route left undone is FEW, even when the rest went up early');
    show.promo.runs = mk(ids.length, day + 4);
    t.eq(SB.Feedback.postersWhy(st, show), 'LATE', 'every route walked, but after the usual day, is LATE');
    show.promo.runs = mk(ids.length, day - 3);
    t.eq(SB.Feedback.postersWhy(st, show), null, 'every route, on time: neither');
    show.promo.runs = {};
    t.eq(SB.Feedback.postersWhy(st, show), 'FEW', 'no routes at all is FEW');
    /* the content: every down line, with the slots the engine sets for the case */
    const root = SB.Content.feedback.comments.PROMO_POSTERS, pools = [];
    Object.keys(root).forEach(v => ['NEW', 'LEARNING', 'KNOWS'].forEach(l => { const a = root[v].DOWN && root[v].DOWN[l]; if (a) a.forEach(x => pools.push({ v, l, x })); }));
    t.ok(pools.length >= 12, pools.length + ' poster down lines read');
    const say = (tpl, ctx) => { const out = new Set(); for (let i = 0; i < 80; i++) out.add(SB.text.render(tpl, Object.assign({ daysOut: 4, n: 60, old: 5 }, ctx), SB.rng.make('lines4:' + i + tpl))); return [...out]; };
    const FEW_SAYS_LATE = /went up late|too late|week of|days before|days on the wall|got (them|the posters) up|days out (is|with|and)|late\b/i, LATE_SAYS_FEW = /whole town|part of the route|every spot|every place|not at all|too few|didn't get to|only got to|never saw a poster|nowhere/i;
    const badLate = [], badFew = [];
    pools.forEach(p => {
      say(p.x, { postersLate: true }).forEach(s => { if (LATE_SAYS_FEW.test(s)) badLate.push(p.v + ' ' + p.l + ': ' + s); });
      say(p.x, { postersFew: true }).forEach(s => { if (FEW_SAYS_LATE.test(s)) badFew.push(p.v + ' ' + p.l + ': ' + s); });
    });
    t.eq(badLate, [], 'when every route was walked late, no line says routes were left undone');
    t.eq(badFew, [], 'when routes were left undone, no line says they went up late');
    const any = say(root.ANY.DOWN.LEARNING[0], { postersLate: true });
    t.ok(any.some(s => /every route/.test(s) && /four days/.test(s)), 'the late line says every route went up and how many days out: ' + any[0]);
    t.ok(say(root.ANY.DOWN.LEARNING[0], { postersFew: true }).some(s => /whole town/.test(s)), 'the few line says not the whole town');
    t.ok(say(root.ANY.DOWN.LEARNING[0], {}).every(s => !/not at all/.test(s)), 'and with no case known, nothing says "not at all"');
  });

  /* ---- G41: times that agree ---- */
  H.section(t, 'no line gives a band an hour the night does not use', () => {
    const arrive = SB.Content.feedback.ticker.loadIn;
    t.ok(arrive.every(x => !/an hour|\bat \d/.test(x.replace(/\(%\d+:/g, '('))), 'the load-in lines name no hour');
    const hours = /\b(at|by|before|around)\s+(\d{1,2}(:\d\d)?|six|seven|eight|nine|ten)\b/i;
    const bands = [].concat(SB.Content.requests.replies.YES || [], SB.Content.requests.replies.YES_IF || []);
    t.ok(bands.length > 2 && bands.every(x => !hours.test(x)), 'no band yes names a clock time');
    const tour = [];
    Object.keys(SB.Content.requests.templates).forEach(k => { const v = SB.Content.requests.templates[k]; if (v && Array.isArray(v.followup)) v.followup.forEach(x => tour.push(x)); });
    t.ok(tour.length > 2 && tour.every(x => !hours.test(x)), 'nor does any follow-up text (' + tour.length + ' read)');
    t.ok(SB.Content.people.band.AROUND.EARLY.every(x => !/\b(six|seven|eight|nine)(-thirty)?\b/i.test(x)), 'nor the early-arriving band an ask-around turns up');
    t.ok((SB.Content.people.contact.TOUR_YES || []).every(x => !hours.test(x)), 'nor a room that takes the touring band');
  });

  /* ---- G38: text holes ---- */
  H.section(t, 'a request reads as words, with no hole in it', () => {
    const R = SB.Content.requests, bad = [], seen = [];
    function walk(node, where) {
      if (typeof node === 'string') { seen.push({ where, tpl: node }); return; }
      if (Array.isArray(node)) { node.forEach(x => walk(x, where)); return; }
      if (node && typeof node === 'object') { if (typeof node.t === 'string') { seen.push({ where, tpl: node.t }); return; } Object.keys(node).forEach(k => { if (k !== 'subject') walk(node[k], where + '.' + k); }); }
    }
    walk(R.templates, 'templates'); walk(R.replies, 'replies');
    const ctx = { band: 'Some Band', member: 'Sam', home: 'Mobile', city: 'Pensacola', prev: 'Tampa', n: 4, date1: 12, of1: '', date2: 13, of2: '', day1: 'Friday', day2: 'Saturday',
                  guarantee: 150, genrePlain: 'punk', setLen: 30, region: 'the coast', local: 'Local Band', referrer: 'Jo', host: 'Pat', instrument: 'drummer', newMember: 'Lee', month: 'May',
                  daysOut: 5, you: 'Alex', amount: 100, town: 'Mobile' };
    const flags = ['doorDeal', 'lodging', 'meal', 'PROMOTES', 'shortNotice', 'hasLocal', 'DESPERATE', 'PLEASANT', 'lastGood', 'lastRough', 'lastWeird', 'host', 'lineupChanged', 'date2'];
    t.ok(seen.length >= 40, seen.length + ' request templates found');
    seen.forEach(({ where, tpl }) => {
      for (let i = 0; i < 24; i++) {
        const c = Object.assign({}, ctx); flags.forEach((f, j) => { if (((i >> (j % 5)) & 1) === (j % 2)) c[f] = true; });
        const s = SB.text.render(tpl, c, SB.rng.make('lines4:body:' + i + where + tpl.length));
        if (/[\[\]{}]/.test(s) || /  ,| ,/.test(s) || / \/ /.test(s)) { bad.push(where + ': ' + s.replace(/\n/g, ' | ').slice(0, 140)); break; }
      }
    });
    t.eq(bad.slice(0, 5), [], 'no request body leaves a bracket, a brace, a space before a comma or a slash (' + bad.length + ' bad of ' + seen.length + ')');
  });

  /* ---- G40: plain words at first use ---- */
  H.section(t, 'every word that gets an underline has plain words', () => {
    const src = fs.readFileSync(path.join(H.ROOT, 'js/ui/words.js'), 'utf8');
    const a = src.indexOf('var ALIASES = {'), b = src.indexOf('};', a);
    const ALIASES = new Function('return ' + src.slice(a + 'var ALIASES = '.length, b + 1))();
    const g = SB.Content.strings.glossary, keys = Object.keys(ALIASES);
    t.ok(keys.length >= 70, keys.length + ' marked words');
    t.eq(keys.filter(k => !g[k] || !g[k].short || !g[k].term), [], 'every marked word has a term and a short gloss');
    t.eq(keys.filter(k => g[k] && g[k].short.length > 150), [], 'and each gloss is a few plain words (150 characters or fewer)');
    ['theDoor', 'share', 'draw', 'trust', 'offTheTop', 'deposit', 'hold', 'advance', 'theUsual', 'changeover', 'runSound', 'wordInTown', 'vibe'].forEach(k => {
      t.ok(ALIASES[k] && g[k] && g[k].short, 'the word "' + k + '" is marked and explained');
    });
    t.ok(ALIASES.wordInTown.indexOf('word in town') >= 0 && ALIASES.vibe.indexOf('the vibe') >= 0, 'the YOU page words are matched as they are written');
  });

  /* ---- G29: stayed up ---- */
  H.section(t, 'a job that runs long says it ran long', () => {
    const s = SB.text.label('clock.stayedUp', { hours: 'an hour' });
    t.ok(/^That ran an hour past your night\. Tomorrow starts an hour short\.$/.test(s), 'the line is true of a long job too: ' + s);
    t.ok(!/stayed up/i.test(SB.Content.strings.clock.stayedUp), 'and does not say you stayed up');
  });
};
