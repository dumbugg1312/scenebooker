'use strict';
// todo4.test — round 4, the to-do sheet (js/ui/evening.js): one PUT UP FLYERS row with a tick for each route and one walk
// (Q5), a flyer row whose two buttons say what they do (G6), a warning before a job that runs past your night (G29), and
// people met on an evening who do not all say the same thing (G16).
//
// The sheet is interface code, so it runs under the fake DOM test/uismoke.js builds (the way test/unit/phone4.test.js does):
// the fake DOM is lifted into one child node process, the game's files are loaded in index.html order, a game is started
// (it sits down at its first evening) and the cases run in turn. The child prints one line of JSON; the assertions are here.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const H = require('../helpers.js');

/* ---- the cases, run inside the child (they see SB, the fake document and nothing else) ---- */
function cases(env) {
  var SB = env.SB, doc = env.doc, out = {};
  function S() { return SB.UI.game(); }
  /* the newest sheet only: a card that has been put away stays in the page while it peels off */
  function root() { var l = doc.querySelectorAll('.sb-scrim'); return l.length ? l[l.length - 1] : doc; }
  function all(sel) { return Array.prototype.slice.call(root().querySelectorAll(sel)); }
  function one(sel) { return root().querySelector(sel); }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : null; }
  function press(el) { el.click(); }
  function sheet() { SB.UI.evening.open(); }
  function shut() { var b = one('[data-fk="ev-close"]'); if (b) b.click(); }
  var U = SB.UI.evening.util;

  /* the pure picks */
  out.plan = {
    two: U.walkPlan([{ id: 'a', hours: 2 }, { id: 'b', hours: 2 }, { id: 'c', hours: 2 }, { id: 'd', hours: 2 }], 4),
    all: U.walkPlan([{ id: 'a', hours: 2 }, { id: 'b', hours: 2 }, { id: 'c', hours: 2 }, { id: 'd', hours: 2 }], 10),
    none: U.walkPlan([{ id: 'a', hours: 2 }, { id: 'b', hours: 2 }], 1),
    skipBad: U.walkPlan([{ id: 'a', hours: 2, ok: false }, { id: 'b', hours: 2 }, { id: 'c', hours: 2 }], 4),
    check: [U.walkCheck(4, 4, 1), U.walkCheck(5, 4, 1), U.walkCheck(6, 4, 1), U.walkCheck(2, 1, 1)],
    name: [U.routeName('Put up flyers around Palafox'), U.routeName('Put up flyers again around Palafox')]
  };

  /* a show of ours, twenty days out unless said, with a bill of two and the room settled; `made`: the flyer is made, printed, and the walk picked */
  function setup(out2, made) {
    var s = S(), r = SB.Shows.create(s, { own: true, day: s.clock.day + out2 }), show = s.shows[r.showId], rooms = Object.keys(s.rooms).map(function (k) { return s.rooms[k]; }),
        room = rooms.filter(function (x) { return x.kind === 'HALL' || x.kind === 'BAR'; })[0] || rooms[0], bands = SB.Bands.list(s, { local: true, active: true }).sort(function (a, b) { return (s.bands[b.id || b].followers || 0) - (s.bands[a.id || a].followers || 0); }).slice(0, 2);   // the two biggest locals: the town's own shows thin the crowd, and the biggest names still leave the walk a whole person to add
    show.roomId = room.id; show.status = 'CONFIRMED'; show.confirmedDay = s.clock.day; show.label = 'NORMAL';
    show.bill.slots = bands.map(function (b) { return { bandId: typeof b === 'string' ? b : b.id, role: 'LOCAL', minutes: 30, pay: 'FREE', fee: 0, askId: null, confirmed: true }; });
    SB.Jobs.ensure(s, show.id);
    SB.Jobs.forShow(s, show.id).filter(function (j) { return j.type === 'HOLD_ROOM' || j.type === 'CONFIRM_ROOM'; }).forEach(function (j) { var jj = s.jobs[j.id]; jj.status = 'DONE'; jj.doneDay = s.clock.day; jj.timing = 'ON_TIME'; });
    if (made) {
      show.promo = show.promo || {}; show.promo.flyer = { day: s.clock.day, quality: 1, by: 'player', tba: false };
      SB.Jobs.pickWordOut(s, show.id, ['POST', 'FLYERS']);
      SB.Jobs.ensure(s, show.id);
      /* the print run is done (what every flyer route waits for) */
      SB.Jobs.forShow(s, show.id).filter(function (j) { return j.type === 'PRINT'; }).forEach(function (j) { var jj = s.jobs[j.id]; jj.status = 'DONE'; jj.doneDay = s.clock.day; jj.timing = 'ON_TIME'; });
      show.promo.printed = s.clock.day; show.promo.print = SB.Config.USUAL.print;
    }
    SB.Jobs.ensure(s, show.id);
    return show;
  }
  function runIds(show) { return SB.Jobs.forShow(S(), show.id).filter(function (j) { return j.type === 'FLYER_RUN' && j.status === 'TODO'; }).map(function (j) { return j.id; }); }
  function boxes(list) { return list.map(function (id) { var b = one('[data-fk="td-rt-' + id + '"]'); return b ? b.getAttribute('aria-checked') : null; }); }
  function walkOf(show) { return one('[data-fk="td-walk-' + show.id + '"]'); }
  function jobLine(id) { return txt(one('.td-job[data-tut-ref="' + id + '"] .td-over')); }

  /* ---- game one: four hours tonight, four open routes ---- */
  var show = setup(14, true), show2 = setup(20, false), ids = runIds(show), st, fj = SB.Jobs.forShow(S(), show2.id).filter(function (j) { return j.type === 'MAKE_FLYER'; })[0];
  out.runsCount = ids.length;
  out.left0 = SB.Week.tonight(S()).left;
  sheet();
  /* the flyer row: the craft mat first, then the quick layout */
  var mat = one('[data-fk="td-mat-' + fj.id + '"]'), lay = one('[data-fk="td-do-' + fj.id + '"]'), kids = mat ? Array.prototype.slice.call(mat.parentNode.children) : [];
  out.flyer = { mat: txt(mat), matOff: !!(mat && mat.disabled), lay: txt(lay), layOff: !!(lay && lay.disabled), matFirst: kids.indexOf(mat) >= 0 && kids.indexOf(mat) < kids.indexOf(lay),
                matTut: mat && mat.getAttribute('data-tut'), layTut: lay && lay.getAttribute('data-tut'), layRef: !!lay && lay.getAttribute('data-tut-ref') === fj.id, doOnce: all('[data-fk="td-do-' + fj.id + '"]').length };
  /* one row for the walk, no DO IT on any route */
  out.rows = all('.td-flyers').length;
  out.rowName = txt(one('.td-flyers .td-name'));
  out.routeBtns = all('[data-fk^="td-rt-"]').length;
  out.perRouteDo = ids.filter(function (id) { return !!one('[data-fk="td-do-' + id + '"]'); }).length;
  out.ticked0 = boxes(ids);
  out.walkText = txt(walkOf(show)); out.walkOff = !!walkOf(show).disabled; out.walkTut = [walkOf(show).getAttribute('data-tut'), ids.indexOf(walkOf(show).getAttribute('data-tut-ref')) >= 0];
  out.routeText = txt(one('[data-fk="td-rt-' + ids[0] + '"]'));
  out.reach = txt(one('.td-flyers .td-reach'));
  out.over0 = txt(one('.td-flyers .td-over'));
  /* untick everything: the button is greyed and says what to do */
  ids.forEach(function (id) { var b = one('[data-fk="td-rt-' + id + '"]'); if (b && b.getAttribute('aria-checked') === 'true') b.click(); });
  out.noneOff = !!walkOf(show).disabled;
  out.noneWhy = txt(one('.td-flyers .td-act .td-why'));
  /* the player's own pick: the last route, then the first: the walk does those two, in list order, not the default two */
  one('[data-fk="td-rt-' + ids[3] + '"]').click(); one('[data-fk="td-rt-' + ids[0] + '"]').click();
  out.reticked = boxes(ids);
  var leftBefore = SB.Week.tonight(S()).left, g0 = SB.Forecast.guess(S(), show.id);
  press(walkOf(show));
  st = S();
  out.afterWalk = ids.map(function (id) { return st.jobs[id].status; });
  out.spent = Math.round((leftBefore - SB.Week.tonight(st).left) * 100) / 100;
  out.cards = all('.td-walked').length;
  out.cardName = txt(one('.td-walked .td-name'));
  out.cardLines = all('.td-walked .td-line').map(txt);
  var done = (st.week.log || []).filter(function (x) { return x.t === 'JOB_DONE' && ids.indexOf(x.jobId) >= 0; });
  out.logTexts = done.map(function (x) { return x.text; });
  out.logIds = done.map(function (x) { return ids.indexOf(x.jobId); });
  out.guess = [g0.lo + g0.hi, SB.Forecast.guess(st, show.id).lo + SB.Forecast.guess(st, show.id).hi];
  /* what is left: two routes, no hours and an hour of stay-up. Nothing ticked by default (the stay-up hour is not counted until it is started) */
  var rest = runIds(show);
  out.restCount = rest.length;
  out.restBoxes = boxes(rest);
  out.tonightAfter = { left: SB.Week.tonight(st).left, stay: SB.Week.tonight(st).stay };
  one('[data-fk="td-rt-' + rest[0] + '"]').click();
  out.tooLong = { off: !!walkOf(show).disabled, why: txt(one('.td-flyers .td-act .td-why')), over: !!one('.td-flyers .td-over') };
  one('[data-fk="td-rt-' + rest[0] + '"]').click();
  /* the craft mat button goes to the mat and puts the sheet away */
  mat = one('[data-fk="td-mat-' + fj.id + '"]');
  press(mat);
  var sc = doc.querySelectorAll('.sb-scrim'); out.matRoute = { route: SB.UI.route(), gone: sc.length === 0 || String(sc[sc.length - 1].className).indexOf('is-leaving') >= 0 };

  /* ---- game two: one hour is spent already, so the walk of two routes and the sharp flyer run past the night ---- */
  var s2 = SB.Game.newGame({ seed: 'todo4-b', citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 't4b' },
                             settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
  SB.UI.start(s2);
  show = setup(14, true); show2 = setup(20, false); ids = runIds(show);
  fj = SB.Jobs.forShow(S(), show2.id).filter(function (j) { return j.type === 'MAKE_FLYER'; })[0];
  SB.Evening.doIt(S(), 'WORKOUT');
  out.left1 = SB.Week.tonight(S()).left;
  sheet();
  out.ticked1 = boxes(ids);
  out.over1 = jobLine('x') || txt(one('.td-flyers .td-over'));
  one('[data-fk="td-rt-' + ids[1] + '"]').click();
  out.reticked1 = boxes(ids);
  out.over2 = txt(one('.td-flyers .td-over'));
  out.walk2 = { off: !!walkOf(show).disabled, text: txt(walkOf(show)) };
  var sharp = one('[data-fk="td-o-' + fj.id + '-SHARP"]');
  if (sharp) sharp.click();
  out.sharp = { has: !!sharp, line: jobLine(fj.id), btn: txt(one('[data-fk="td-do-' + fj.id + '"]')) };
  var rough = one('[data-fk="td-o-' + fj.id + '-ROUGH"]');
  if (rough) rough.click();
  out.rough = { line: jobLine(fj.id), btn: txt(one('[data-fk="td-do-' + fj.id + '"]')) };
  press(walkOf(show));
  st = S();
  out.stayedUp = { statuses: ids.map(function (id) { return st.jobs[id].status; }), tonight: SB.Week.tonight(st).stay, tired: st.player.tired };
  shut();

  /* ---- the people an evening turns up ---- */
  function lead(name, role, day) { return U.leadOf({ met: { name: name, role: role } }, day); }
  var names = ['Dana Reyes', 'Marcus Webb', 'Priya Nair', 'Tom Okafor', 'June Castillo', 'Lee Hart', 'Sam Duarte', 'Ines Ward', 'Cole Barrett', 'Mina Sato', 'Gus Pella', 'Rae Lindqvist'];
  out.lead = {
    band: [lead('Dana Reyes', 'musician', 3), lead('Dana Reyes', 'musician', 3)],
    met: [lead('Dana Reyes', 'sound', 3), lead('Dana Reyes', 'sound', 3)],
    plain: [lead('Dana Reyes', null, 3), lead('Dana Reyes', null, 3)],
    bandNames: names.map(function (n) { return lead(n, 'musician', 3); }),
    metNames: names.map(function (n) { return lead(n, 'sound', 3); }),
    plainNames: names.map(function (n) { return lead(n, null, 3); }),
    bandDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (d) { return lead('Dana Reyes', 'musician', d); })
  };
  return out;
}

/* ---- the child process ---- */
function program() {
  const src = fs.readFileSync(path.join(H.ROOT, 'test/uismoke.js'), 'utf8'), cut = src.indexOf('const results = [];');
  if (cut < 0) return null;
  const pre = src.slice(0, cut).replace("const ROOT = path.join(__dirname, '..');", 'const ROOT = ' + JSON.stringify(H.ROOT) + ';');
  return pre + `
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
installGlobals(); buildBody(html);
(function () {
  const list = []; const re = /<script\\b[^>]*\\bsrc\\s*=\\s*["']([^"']+)["']/gi; let m;
  while ((m = re.exec(html))) list.push(m[1].replace(/^\\.\\//, '').split('?')[0]);
  for (const rel of list) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    vm.runInThisContext(fs.readFileSync(abs, 'utf8'), { filename: rel });
    if (rel === 'js/core/sb.js' && globalThis.SB && globalThis.SB.log) globalThis.SB.log.echo = false;
  }
})();
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js/cities/packs/pensacola.js'), 'utf8'), { filename: 'pensacola.js' });
const SB = globalThis.SB; SB.log.echo = false;
fakeDocument.readyState = 'interactive'; fakeDocument.dispatchEvent(new FakeEvent('DOMContentLoaded'));
SB.Cities.load('pensacola', function (err) { if (err) throw err; });
const state = SB.Game.newGame({ seed: 'todo4-a', citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 't4' },
                                settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
SB.UI.start(state);
let out;
try { out = (${cases.toString()})({ SB: SB, doc: fakeDocument }); } catch (e) { out = { crash: String(e && e.stack || e) }; }
console.log('@@RESULT@@' + JSON.stringify(out));
process.exit(0);
`;
}

module.exports = function (t) {
  const prog = program();
  if (!prog) { t.note('skipped: test/uismoke.js has no "const results" marker to cut the fake DOM at'); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo4-')), file = path.join(dir, 'run.js');
  fs.writeFileSync(file, prog);
  const run = cp.spawnSync(process.execPath, [file], { cwd: H.ROOT, encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* fine */ }
  const m = /@@RESULT@@(.*)/.exec(run.stdout || '');
  if (!m) { t.fail('the to-do sheet could not be drawn under the fake DOM: ' + String(run.stderr || run.stdout || run.error || '').split('\n').filter(l => !/^\s+at /.test(l)).slice(0, 8).join(' | ')); return; }
  const o = JSON.parse(m[1]);
  if (process.env.TODO4_DEBUG) fs.writeFileSync(process.env.TODO4_DEBUG, JSON.stringify(o, null, 1));
  if (o.crash) { t.fail('the cases crashed: ' + o.crash.split('\n').slice(0, 4).join(' | ')); return; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), uniq = (l) => Array.from(new Set(l));

  /* the pure pick: as many routes as the hours hold, in list order */
  t.eq(o.plan.two, ['a', 'b'], 'four hours left: two of four two-hour routes are ticked');
  t.eq(o.plan.all, ['a', 'b', 'c', 'd'], 'ten hours left: all four are ticked');
  t.eq(o.plan.none, [], 'one hour left: none is ticked');
  t.eq(o.plan.skipBad, ['b', 'c'], 'a route that cannot be done for another reason is never ticked');
  t.eq(o.plan.check[0], { fits: true, overtime: 0 }, 'four hours in a four-hour night fits with no overtime');
  t.eq(o.plan.check[1], { fits: true, overtime: 1 }, 'five hours with the stay-up hour fits, an hour past the night');
  t.eq(o.plan.check[2].fits, false, 'six hours does not fit');
  t.eq(o.plan.name, ['Around Palafox', 'Again around Palafox'], 'a route is named without the verb');

  /* the flyer row's two buttons */
  t.eq(o.flyer.mat, 'OPEN THE CRAFT MAT', 'the flyer row opens the craft mat');
  t.ok(o.flyer.matFirst && !o.flyer.matOff, 'the craft mat button comes first and works');
  t.ok(/^LAY IT OUT FOR ME/.test(o.flyer.lay) && /HRS?$/.test(o.flyer.lay), 'the quick layout says what it is and its hours');
  t.ok(o.flyer.layRef && o.flyer.layTut === 'todo-do' && o.flyer.doOnce === 1, 'LAY IT OUT keeps data-fk td-do-<jobId> and the walkthrough hook, once');
  t.eq(o.matRoute.route, 'flyerdesk', 'the craft mat button goes to the craft mat');
  t.ok(o.matRoute.gone, 'and puts the sheet away');

  /* one row for the walk */
  t.eq(o.runsCount, 4, 'the test show has four open flyer routes');
  t.eq(o.rows, 1, 'four routes are drawn as one row');
  t.eq(o.rowName, 'PUT UP FLYERS', 'the row is named PUT UP FLYERS');
  t.eq(o.routeBtns, 4, 'one tick for each route');
  t.eq(o.perRouteDo, 0, 'no route has its own DO IT');
  t.eq(o.ticked0, ['true', 'true', 'false', 'false'], 'four hours tonight: the first two routes come ticked');
  t.eq(o.walkText, 'WALK THEM \u00b7 4 HRS', 'the walk button names the hours of what is ticked');
  t.ok(!o.walkOff && o.walkTut[0] === 'todo-do' && o.walkTut[1], 'the walk button works and the tour can point at it');
  t.ok(/Downtown/.test(o.routeText) && /2 HRS/.test(o.routeText), 'a tick shows the route name and its hours');
  t.ok(o.reach && o.reach.length > 10, 'the row keeps the reach line');
  t.eq(o.over0, null, 'a walk that fits tonight has no overtime line');
  t.ok(o.noneOff && o.noneWhy === 'Tick a route first.', 'nothing ticked: the button is off and says to tick a route');
  t.eq(o.reticked, ['true', 'false', 'false', 'true'], 'the ticks are the player\'s own pick');

  /* the walk does exactly the ticked routes */
  t.eq(o.afterWalk, ['DONE', 'TODO', 'TODO', 'DONE'], 'the ticked routes are done and the others are not');
  t.eq(o.spent, 4, 'the walk spent the sum of the ticked routes\' hours');
  t.eq(o.cards, 1, 'one card for the walk');
  t.eq(o.cardName, 'The walk', 'the card is called The walk');
  t.eq(o.cardLines.slice(0, 2), o.logTexts, 'the card lists each route\'s own line, in the order walked');
  t.eq(o.logIds, [0, 3], 'the routes went in list order');
  t.ok(o.cardLines.length === 3 && /^About \d+ more people/.test(o.cardLines[2]), 'a last line says what the whole walk did to the crowd guess');
  t.ok(o.guess[1] > o.guess[0], 'and the crowd guess did move');
  t.eq(o.restCount, 2, 'two routes stay in the row');
  t.eq(o.restBoxes, ['false', 'false'], 'with no hours left, nothing is ticked by default');
  t.ok(o.tooLong.off && /Not enough time/.test(o.tooLong.why), 'a tick that does not fit greys the button with the not-enough-time line');

  /* a job that runs past the night says so before the press */
  t.eq(o.ticked1, ['true', 'false', 'false', 'false'], 'three hours left: only the first route is ticked');
  t.eq(o.over1, null, 'a walk that fits has no warning');
  t.eq(o.over2, 'This runs 1 hr past your night. Tomorrow starts that much short.', 'two routes over three hours say so under the walk button');
  t.ok(!o.walk2.off, 'and the walk is still allowed with the stay-up hour');
  t.eq(o.sharp.line, 'This runs 1 hr past your night. Tomorrow starts that much short.', 'a sharp flyer that runs over says so under its row');
  t.eq(o.rough.line, null, 'a rough one that fits does not');
  t.eq(o.stayedUp.statuses, ['DONE', 'DONE', 'TODO', 'TODO'], 'the walk of two routes was done');
  t.eq(o.stayedUp.tonight.used, 1, 'and the stay-up hour was taken');

  /* people met do not all say the same thing */
  t.ok(same(o.lead.band[0], o.lead.band[1]) && same(o.lead.met[0], o.lead.met[1]) && same(o.lead.plain[0], o.lead.plain[1]), 'the same person on the same day reads the same every time');
  t.ok(uniq(o.lead.bandNames.map((l) => l.replace(/Dana Reyes|Marcus Webb|Priya Nair|Tom Okafor|June Castillo|Lee Hart|Sam Duarte|Ines Ward|Cole Barrett|Mina Sato|Gus Pella|Rae Lindqvist/g, 'X'))).length >= 3, 'musicians do not all get one sentence');
  t.ok(uniq(o.lead.metNames.map((l) => l.replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, 'X'))).length >= 3, 'people who help do not all get one sentence');
  t.ok(uniq(o.lead.plainNames.map((l) => l.replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, 'X'))).length >= 3, 'plain leads do not all get one sentence');
  t.ok(uniq(o.lead.bandDays).length >= 3, 'the same person on other days is said more than one way');
  const all = [].concat(o.lead.bandNames, o.lead.metNames, o.lead.plainNames, o.lead.bandDays);
  t.ok(all.every((l) => /text/i.test(l)) && !all.some((l) => /\b(PA|opening|favou?r|lend)\b/i.test(l)), 'every lead is still somebody to text, with no promise of a favour');
};
