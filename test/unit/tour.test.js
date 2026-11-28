'use strict';
// tour.test — the tours (design/spec/15-show-flow.md section 14.4): js/content/tours.js and the parts of js/ui/tour.js
// that run without a DOM.
//   * the content: the thirteen tours of the spec, in order; every tour (and every part a tour carries on into) has
//     3 to 7 steps, each with a selector, a title, a body of 35 words at most and a why; costs and whys are short too;
//     the words are plain (no banned terms, no em dash, no emoji);
//   * the desk tour teaches the frame and then the six desk things, one step each;
//   * tour.js loads in Node without a document, and its due rules, its placement and its seen check behave.
const fs = require('fs'), path = require('path');
const H = require('../helpers.js');
const load = require('../load.js');

const SPEC = ['desk', 'phone', 'thread', 'rooms', 'show', 'dates', 'mat', 'todo', 'door', 'pay', 'ratings', 'feed', 'folder'];
const SIX = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

module.exports = function (t) {
  const SB = H.fresh({});
  const TC = SB.Content.tours;
  t.ok(TC && typeof TC === 'object', 'SB.Content.tours exists');
  if (!TC) return;

  H.section(t, 'the content', () => {
    t.eq(TC.order, SPEC, 'the thirteen tours of the spec, in its order');
    const L = TC.list || {};
    const all = {};
    SPEC.forEach(id => { let x = id, guard = 0; while (x && L[x] && guard++ < 5) { all[x] = true; x = L[x].then; } });
    Object.keys(L).forEach(id => t.ok(all[id], 'tour part ' + id + ' is reached from a tour in the order'));
    const compiled = H.compile(H.bannedGeneral());
    t.ok(compiled.length > 0, 'the banned list is read (' + compiled.length + ' terms)');
    Object.keys(all).forEach(id => {
      const d = L[id];
      t.ok(d.name && typeof d.name === 'string', id + ' has a name');
      t.ok(d.where && typeof d.where === 'string', id + ' has a where line for HOW THINGS WORK');
      t.ok(d.when && typeof d.when === 'string', id + ' says when it plays');
      t.ok(Array.isArray(d.steps) && d.steps.length >= 3 && d.steps.length <= 7, id + ' has 3 to 7 steps (' + (d.steps || []).length + ')');
      (d.steps || []).forEach((s, i) => {
        const at = id + ' step ' + (i + 1);
        const sel = Array.isArray(s.sel) ? s.sel : [s.sel];
        t.ok(sel.length > 0 && sel.every(x => typeof x === 'string' && x.length > 0), at + ' has a selector');
        t.ok(typeof s.title === 'string' && s.title.length > 0 && words(s.title) <= 6, at + ' has a short title');
        t.ok(typeof s.body === 'string' && words(s.body) > 0 && words(s.body) <= 35, at + ' body is 35 words at most (' + words(s.body) + ')');
        t.ok(typeof s.why === 'string' && words(s.why) > 0 && words(s.why) <= 35, at + ' has a why of 35 words at most (' + words(s.why) + ')');
        if (s.cost !== undefined) t.ok(typeof s.cost === 'string' && words(s.cost) > 0 && words(s.cost) <= 30, at + ' cost is a short sentence');
        [s.title, s.body, s.why, s.cost || ''].forEach(x => {
          t.ok(!/—/.test(x), at + ' has no em dash');
          t.ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(x), at + ' has no emoji');
          t.eq(H.bannedHits(x, compiled), [], at + ' uses no banned term');
        });
        t.ok(/[.!?’”)]$/.test(s.body.trim()) && /[.!?’”)]$/.test(s.why.trim()), at + ' body and why are whole sentences');
      });
    });
    ['next', 'back', 'skip', 'cost', 'why', 'count', 'again', 'heading', 'play'].forEach(k => t.ok(TC.ui && TC.ui[k], 'ui.' + k + ' is there'));
    t.eq(TC.ui.skip, 'SKIP THE TOUR', 'the skip button says SKIP THE TOUR');
  });

  H.section(t, 'the desk tour', () => {
    const L = TC.list;
    const frame = L.desk.steps.map(s => [].concat(s.sel).join(' '));
    t.ok(frame.some(s => /nightclock/.test(s)), 'it lights the night clock');
    t.ok(L.desk.steps.some(s => /call it a night/i.test(s.title)), 'it teaches CALL IT A NIGHT');
    t.ok(frame.some(s => /fr-you/.test(s)), 'it lights stress and cred');
    t.ok(frame.some(s => /fr-cash/.test(s)) && L.desk.steps.some(s => /owed/i.test(s.body)), 'it lights the cash envelope and says what owed means');
    t.ok(frame.some(s => /sy-strip/.test(s)), 'it lights the advice strip');
    t.ok(L.desk.then && L[L.desk.then], 'it carries on into the six things');
    const things = L[L.desk.then].steps.map(s => ([].concat(s.sel).join(' ').match(/data-obj="([a-z]+)"/) || [])[1]);
    t.eq(things.filter(Boolean), SIX, 'the six things, one step each, in the order of the spec');
    t.ok(L[L.desk.then].steps.some(s => /data-fk="pause"/.test([].concat(s.sel).join(' '))), 'and the PAUSE button, where the settings are');
  });

  H.section(t, 'tour.js without a DOM', () => {
    const file = 'js/ui/tour.js';
    let err = null;
    try { load.run(file); } catch (e) { err = e; }
    t.ok(!err, 'tour.js loads in Node' + (err ? ': ' + err.message : ''));
    if (err) return;
    const TR = SB.UI.tour;
    ['maybe', 'run', 'active', 'seen', 'list', 'stop', 'play'].forEach(k => t.eq(typeof TR[k], 'function', 'SB.UI.tour.' + k));
    t.eq(TR.active(), false, 'nothing runs');
    t.eq(TR.run('desk'), false, 'with no document a tour does not start');
    t.eq(TR.maybe(), null, 'and nothing is due');
    t.eq(TR.list().map(x => x.id), SPEC, 'list() gives the thirteen in order');
    t.ok(TR.list().every(x => x.name && x.where && x.seen === false), 'each with its name, where, and not seen with no game');
    const U = TR.util;
    t.eq(U.chain('desk'), ['desk', 'things'], 'the desk carries on into its six things');
    t.eq(U.steps('desk').length, TC.list.desk.steps.length + TC.list.things.steps.length, 'steps() strings the parts together');
    t.eq(U.RULES.slice().sort(), SPEC.slice().sort(), 'every tour has a rule for when it is due, and no rule is for a tour that is not there');

    t.eq(U.seenIn({ story: { tours: { desk: 3 } } }, 'desk'), true, 'seen when state.story.tours has the day');
    t.eq(U.seenIn({ story: { tours: { desk: 0 } } }, 'desk'), true, 'seen on day 0 too');
    t.eq(U.seenIn({ story: {} }, 'desk'), false, 'not seen with no tours object (made the first time one is seen)');
    t.eq(U.seenIn({}, 'desk'), false, 'an old save with no story reads as not seen');

    /* due(): a fake screen */
    const env = (route, sels, extra) => Object.assign({ route: route, has: (q) => q.split(/\s*,\s*/).some(x => sels.indexOf(x) >= 0), deskReady: true }, extra || {});
    const none = () => false;
    t.eq(U.due(env('desk', []), none), 'desk', 'the desk is due on the desk');
    t.eq(U.due(env('desk', [], { deskReady: false }), none), null, 'not while the walkthrough is still on its TIME beats');
    t.eq(U.due(env('inbox', ['.ph-convs']), none), 'phone', 'the phone on the message list');
    t.eq(U.due(env('inbox', ['[data-tut="vet-LISTEN"]']), none), 'thread', 'a band’s page');
    t.eq(U.due(env('inbox', ['[data-tut="room-row"]']), none), 'rooms', 'the room list');
    t.eq(U.due(env('inbox', ['[data-tut="feed-post"]']), none), 'feed', 'the feed on the phone');
    t.eq(U.due(env('show', ['.fs-stages']), none), 'show', 'a show’s page');
    t.eq(U.due(env('show', ['.fs-stages', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-selected="true"]']), none), 'dates', 'the notebook’s DATES page');
    t.eq(U.due(env('flyerdesk', ['[data-tut="checklist"]']), none), 'mat', 'the paste-up');
    t.eq(U.due(env('flyerdesk', []), none), null, 'not the craft mat before the sheet is up');
    t.eq(U.due(env('desk', ['[data-tut="todo-job"]']), none), 'todo', 'the to-do sheet, over the desk');
    t.eq(U.due(env('night', []), none), 'door', 'the door before the settle');
    t.eq(U.due(env('night', ['[data-tut="settle-sheet"]']), none), 'pay', 'the settle sheet');
    t.eq(U.due(env('ratings', []), none), 'ratings', 'the ratings');
    t.eq(U.due(env('files', []), none), 'folder', 'the folder');
    t.eq(U.due(env('settings', []), none), null, 'nothing on settings');
    t.eq(U.due(env('inbox', ['.ph-convs']), id => id === 'phone'), null, 'a seen tour is not due again');
    t.eq(U.due(env('desk', ['[data-tut="todo-job"]']), id => id === 'todo'), 'desk', 'with the sheet seen, the desk under it can be');

    /* place(): beside the target, inside the area, never over it when there is room */
    const area = { l: 0, t: 100, r: 1600, b: 900 };
    const hit = (p, w, h, tg) => p.x < tg.r && p.x + w > tg.l && p.y < tg.b && p.y + h > tg.t;
    const inside = (p, w, h) => p.x >= area.l && p.y >= area.t && p.x + w <= area.r && p.y + h <= area.b;
    [
      { l: 40, t: 300, r: 240, b: 360 },        // near the left edge: goes right
      { l: 1400, t: 300, r: 1580, b: 360 },     // near the right edge: goes left
      { l: 700, t: 860, r: 900, b: 990 },       // the clock, down in the bottom band: goes above, inside the middle
      { l: 20, t: 10, r: 260, b: 90 },          // stress and cred, up in the top band
      { l: 600, t: 400, r: 1000, b: 600 }
    ].forEach((tg, i) => {
      const p = U.place(tg, 400, 260, area, 20);
      t.ok(inside(p, 400, 260), 'case ' + i + ': the card stays inside the area (' + JSON.stringify(p) + ')');
      t.ok(!hit(p, 400, 260, tg), 'case ' + i + ': the card does not cover the lit part');
    });
    const big = { l: 10, t: 110, r: 1590, b: 890 };
    const pb = U.place(big, 400, 260, area, 20);
    t.ok(inside(pb, 400, 260), 'a part as big as the screen still gets a card on screen');
  });

  H.section(t, 'settings lists them', () => {
    const src = fs.readFileSync(path.join(H.ROOT, 'js/ui/screens/settings.js'), 'utf8');
    t.ok(/SB\.UI\.tour/.test(src) && /\.play\(/.test(src), 'settings plays a tour through SB.UI.tour.play');
    t.ok(/'how'/.test(src), 'settings has a HOW THINGS WORK tab');
  });
};
