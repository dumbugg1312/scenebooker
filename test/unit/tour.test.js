'use strict';
// tour.test — the tours (design/spec/15-show-flow.md section 14.4): js/content/tours.js and the parts of js/ui/tour.js
// that run without a DOM.
//   * the content (round 3): the thirteen tours of the spec plus one one-card tour for each of the six desk things, in
//     order; no tour has more than three steps (C.TOURS.maxCards) and none chains into another (no `then`); each step
//     has a selector, a title, a body of 35 words at most and a why; costs and whys are short too; the words are plain
//     (no banned terms, no em dash, no emoji); the door, pay and ratings tours have an `after` moment;
//   * the desk tour teaches the frame (hours, call it a night, the NEXT strip) and each desk thing has a tour of its own;
//   * tour.js loads in Node without a document, and its due rules, its placement and its seen state (per step, an old
//     save's true reads as every step seen, a step whose part is missing stays unseen, NO MORE TOURS) behave;
//   * round 4 (Q3, G5): the card docks in the advice corner (bottom left; bottom right when it would cover its part; the
//     smaller overlap when both would) and never passes the middle of the stage; no card says the screen is waiting;
//     every card's first selector still names something a screen draws;
//   * round 4, under the fake DOM of test/uismoke.js (a child process, so nothing global is left behind): the built tour
//     has no layer that takes a press; a press on the lit part reaches the control once and moves the tour on; a press
//     anywhere else reaches its control and leaves the card up; the card does not take the keyboard, Enter and the arrows
//     are the page's unless the keyboard is in the card, Escape skips; SKIP THE TOUR and NO MORE TOURS work; a part that
//     goes away (or goes under a sheet) is passed over; the seen state after finishing is as before.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const H = require('../helpers.js');
const load = require('../load.js');
const ROOT = path.join(__dirname, '..', '..');
const MARK = '@@TOUR4@@';

const SPEC = ['desk', 'thing-phone', 'thing-notebook', 'thing-mat', 'thing-todo', 'thing-board', 'thing-folder',
              'phone', 'thread', 'rooms', 'show', 'dates', 'mat', 'todo', 'aftershow', 'feed', 'folder'];
const THINGS = { 'thing-phone': 'phone', 'thing-notebook': 'notebook', 'thing-mat': 'paper', 'thing-todo': 'tonight', 'thing-board': 'wall', 'thing-folder': 'drawer' };
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

module.exports = function (t) {
  const SB = H.fresh({});
  const TC = SB.Content.tours;
  t.ok(TC && typeof TC === 'object', 'SB.Content.tours exists');
  if (!TC) return;

  H.section(t, 'the content', () => {
    t.eq(TC.order, SPEC, 'the tours of the spec (the door, the settle and the ratings are one card, aftershow) and the six desk things, in order');
    const L = TC.list || {};
    const all = {};
    const MAX = (SB.C && SB.C.TOURS && SB.C.TOURS.maxCards) || 3;
    t.eq(MAX, 3, 'C.TOURS.maxCards is 3');
    SPEC.forEach(id => { all[id] = true; });
    Object.keys(L).forEach(id => t.ok(all[id], 'tour ' + id + ' is in the order'));
    const compiled = H.compile(H.bannedGeneral());
    t.ok(compiled.length > 0, 'the banned list is read (' + compiled.length + ' terms)');
    Object.keys(all).forEach(id => {
      const d = L[id];
      t.ok(d.name && typeof d.name === 'string', id + ' has a name');
      t.ok(d.where && typeof d.where === 'string', id + ' has a where line for HOW THINGS WORK');
      t.ok(d.when && typeof d.when === 'string', id + ' says when it plays');
      t.ok(Array.isArray(d.steps) && d.steps.length >= 1 && d.steps.length <= (d.max || MAX), id + ' has 1 to ' + (d.max || MAX) + ' steps (' + (d.steps || []).length + ')');
      t.ok(d.then === undefined, id + ' does not chain into another tour');
      if (d.after !== undefined) t.ok(Array.isArray(d.after) && d.after.length > 0 && d.after.every(x => typeof x === 'string' && x), id + ' after is a list of selectors');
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
    ['next', 'back', 'skip', 'noMore', 'noMoreSay', 'cost', 'why', 'count', 'again', 'heading', 'play', 'switchLabel', 'switchOn', 'switchOff'].forEach(k => t.ok(TC.ui && TC.ui[k], 'ui.' + k + ' is there'));
    t.eq(TC.ui.skip, 'SKIP', 'the skip button says SKIP (one button, user 2026-12-01)');
    t.eq(TC.ui.noMore, 'NO MORE TOURS', 'the second button says NO MORE TOURS');
    t.eq(TC.ui.noMoreSay, 'Turn every tour off. You can turn them back on in PAUSE.', 'and says what it does');
    ['door', 'pay', 'ratings'].forEach(id => t.ok(!L[id], id + ' has no tour of its own: nothing in front of the door, the settle or the ratings'));
    t.eq(L.aftershow.steps.length, 1, 'the door, the settle and the ratings are one card at the end');
    t.ok(/dk-hit/.test([].concat(L.aftershow.steps[0].sel)[0]), 'it lights a thing on the desk, not a part of the night');
    ['turnOn', 'turnOff', 'turnOnSay', 'turnOffSay', 'stateOn', 'stateOff'].forEach(k => t.ok(TC.ui[k], 'ui.' + k + ' is there for the on/off button'));
    t.eq(TC.ui.turnOn, 'TURN TOURS BACK ON', 'the button that turns them back on says so');
    /* a tour may say its own most (max): the desk's frame has a card for each part of the screen (user 2026-12-01) */
    t.eq(Object.keys(L).filter(id => (L[id].steps || []).length > (L[id].max || MAX)), [], 'grep: at most ' + MAX + ' steps under every tour id, or its own max');
    /* round 4: the screen under a card is live, so no card (and no hint on it) may say the screen is waiting on the card */
    const WAITS = /press(ing)? (next|got it)\b|\b(next|got it) to (go on|continue)\b|\bto continue\b|\bwhen you(’|')re ready\b|\bthe screen (waits|is waiting)\b/i;
    Object.keys(L).forEach(id => (L[id].steps || []).forEach((st, i) => [st.title, st.body, st.cost || '', st.why].forEach(x => t.ok(!WAITS.test(x), id + ' step ' + (i + 1) + ' does not say the screen is waiting: "' + x + '"'))));
    t.ok(!WAITS.test(TC.ui.keys) && /screen still works/.test(TC.ui.keys) && /Escape skips/.test(TC.ui.keys), 'the hint on the card says the screen still works and that Escape skips');
    t.ok(!/Enter or the right arrow goes on, the left arrow goes back/.test(TC.ui.keys), 'and no longer promises Enter and the arrows from anywhere');
  });

  /* CHECK FIRST (round 4): wave 2 moved parts of the to-do sheet, the settle and the phone. Every card's first selector
     must still name things a screen draws: its ids, classes and data-tut / data-fk / data-obj values are looked for in
     the interface sources. A fallback selector built at run time ('vet-' + check) is only noted. */
  H.section(t, 'every card still has its part on a screen', () => {
    const dirs = ['js/ui', 'js/ui/screens', 'js/desk', 'js/art'].filter(d => fs.existsSync(path.join(H.ROOT, d)));
    const src = dirs.map(d => fs.readdirSync(path.join(H.ROOT, d)).filter(f => /\.js$/.test(f) && !(d === 'js/ui' && f === 'tour.js'))
      .map(f => fs.readFileSync(path.join(H.ROOT, d, f), 'utf8')).join('\n')).join('\n');
    if (src.length < 1000) { t.note('skipped: the interface files are not there'); return; }
    const names = (sel) => {
      const out = [];
      String(sel).replace(/\[data-(?:tut|fk|obj|tut-ref)="([^"]+)"\]/g, (m, v) => { out.push(v); return ' '; }).replace(/[#.]([A-Za-z][\w-]*)/g, (m, v) => { out.push(v); return ' '; });
      return out;
    };
    const L = TC.list, loose = [];
    Object.keys(L).forEach(id => (L[id].steps || []).forEach((st, i) => [].concat(st.sel).forEach((sel, k) => {
      const gone = names(sel).filter(x => src.indexOf(x) < 0);
      if (k === 0) t.eq(gone, [], id + ' step ' + (i + 1) + ': ' + sel + ' names things the screens still draw');
      else if (gone.length) loose.push(id + ' ' + sel);
    })));
    if (loose.length) t.note('fallback selectors whose names are built at run time: ' + loose.join(', '));
    /* the parts wave 2 moved: the flyer routes are one row that is still a to-do job, and the settle has no tour of its own */
    const evening = fs.existsSync(path.join(H.ROOT, 'js/ui/evening.js')) ? fs.readFileSync(path.join(H.ROOT, 'js/ui/evening.js'), 'utf8') : '';
    if (evening) t.ok(/td-job td-flyers[\s\S]{0,200}tut: 'todo-job'/.test(evening), 'the one flyer row is still a to-do job the to-do tour can light');
    t.ok(!Object.keys(L).some(id => (L[id].steps || []).some(st => [].concat(st.sel).some(x => /settle-|fn-counts|fn-doorsum|td-rt-/.test(x)))), 'no card points at the settle or at a single flyer route');
  });

  H.section(t, 'the desk tour', () => {
    const L = TC.list;
    const frame = L.desk.steps.map(s => [].concat(s.sel).join(' '));
    t.eq(L.desk.steps.length, 7, 'the frame has a card for each of its parts');
    ['fr-you', 'pause', 'mb', 'fr-cash'].forEach(k => t.ok(frame.some(s => s.indexOf(k) >= 0), 'it lights ' + k));
    t.ok(frame.some(s => /nightclock/.test(s)), 'it lights the night clock');
    t.ok(L.desk.steps.some(s => /call it a night/i.test(s.title)), 'it teaches CALL IT A NIGHT');
    t.ok(frame.some(s => /sy-strip/.test(s)), 'it lights the advice strip');
    t.ok(L.desk.then === undefined && L.things === undefined, 'it does not run on into the six things');
    Object.keys(THINGS).forEach(id => {
      const d = L[id];
      t.ok(d && d.steps.length === 1, id + ' is a one-card tour');
      const sel = [].concat(d.steps[0].sel);
      t.ok(sel[0] === '.dk-hit[data-obj="' + THINGS[id] + '"]:not(.is-locked)', id + ' lights the ' + THINGS[id] + ' once it is open on the desk');
    });
  });

  H.section(t, 'tour.js without a DOM', () => {
    const file = 'js/ui/tour.js';
    let err = null;
    try { load.run(file); } catch (e) { err = e; }
    t.ok(!err, 'tour.js loads in Node' + (err ? ': ' + err.message : ''));
    if (err) return;
    const TR = SB.UI.tour;
    ['maybe', 'run', 'active', 'seen', 'list', 'stop', 'play', 'off', 'setOff'].forEach(k => t.eq(typeof TR[k], 'function', 'SB.UI.tour.' + k));
    t.eq(TR.active(), false, 'nothing runs');
    t.eq(TR.run('desk'), false, 'with no document a tour does not start');
    t.eq(TR.maybe(), null, 'and nothing is due');
    t.eq(TR.list().map(x => x.id), SPEC, 'list() gives them all in order');
    t.ok(TR.list().every(x => x.name && x.where && x.seen === false), 'each with its name, where, and not seen with no game');
    const U = TR.util;
    t.eq(U.chain('desk'), ['desk'], 'the desk carries on into nothing: no chain');
    t.eq(U.steps('desk').length, 7, 'steps() gives all seven of the frame');
    t.eq(U.steps('desk').map(x => x.i), [0, 1, 2, 3, 4, 5, 6], 'each with its place in the tour');
    SPEC.forEach(id => t.ok(U.steps(id).length <= (TC.list[id].max || 3), 'steps(' + id + ') is three at most, or its own max'));
    t.eq(U.RULES.slice().sort(), SPEC.slice().sort(), 'every tour has a rule for when it is due, and no rule is for a tour that is not there');

    t.eq(U.seenIn({ story: { tours: { desk: 3 } } }, 'desk'), true, 'seen when state.story.tours has the day');
    t.eq(U.seenIn({ story: { tours: { desk: 0 } } }, 'desk'), true, 'seen on day 0 too');
    t.eq(U.seenIn({ story: {} }, 'desk'), false, 'not seen with no tours object (made the first time one is seen)');
    t.eq(U.seenIn({}, 'desk'), false, 'an old save with no story reads as not seen');

    /* seen state, per step: true (or a day) is every step; an object is the steps it names */
    t.eq(U.stepFlags(true, 3), [true, true, true], 'an old save’s true reads as every step seen');
    t.eq(U.stepFlags(5, 3), [true, true, true], 'so does a day number');
    t.eq(U.stepFlags(undefined, 3), [false, false, false], 'nothing is none');
    t.eq(U.stepFlags({ steps: { 0: true, 2: true } }, 3), [true, false, true], 'an object names its steps');
    t.eq(U.seenIn({ story: { tours: { phone: true } } }, 'phone'), true, 'an old save’s true: the tour is seen');
    t.eq(U.seenIn({ story: { tours: { phone: { steps: { 0: true, 2: true } } } } }, 'phone'), false, 'two of three steps is not seen');
    t.eq(U.seenIn({ story: { tours: { phone: { steps: { 0: true, 1: true, 2: true } } } } }, 'phone'), true, 'all three steps is seen');
    t.eq(U.seenIn({ story: { tours: { things: 4 } } }, 'thing-phone'), true, 'the old chained id things reads as the six desk things seen');
    t.eq(U.seenIn({ story: { tours: { things: 4 } } }, 'phone'), false, 'and nothing else');
    t.eq(U.seenIn({ story: { tours: { 'thing-phone': { steps: {} }, things: 4 } } }, 'thing-phone'), false, 'a thing marked unseen on purpose is not read from the old id');
    const onScreen = (have) => (step) => [].concat(step.sel).some(x => have.indexOf(x) >= 0);
    const phoneSel = TC.list.phone.steps.map(s => [].concat(s.sel)[0]);
    t.eq(U.pending(undefined, 'phone', onScreen(phoneSel)), [0, 1, 2], 'with every part on screen, every step is due');
    t.eq(U.pending(undefined, 'phone', onScreen([phoneSel[0], phoneSel[2]])), [0, 2], 'a step whose part is not on screen is not shown');
    const after1 = U.mark(undefined, 'phone', [0, 2], 7);
    t.eq(after1, { steps: { 0: true, 2: true } }, 'only the steps that were shown are marked seen');
    t.eq(U.seenIn({ story: { tours: { phone: after1 } } }, 'phone'), false, 'the tour is not seen while a step is left');
    t.eq(U.pending(after1, 'phone', onScreen(phoneSel)), [1], 'the step that was missing stays unseen and is due later');
    t.eq(U.pending(after1, 'phone', onScreen([phoneSel[0], phoneSel[2]])), [], 'but not while its part is still off screen');
    t.eq(U.mark(after1, 'phone', [1], 9), 9, 'when it is shown too the tour is seen: the day is saved, as before');
    t.eq(U.pending(true, 'phone', onScreen(phoneSel)), [], 'an old save has nothing left to show');

    /* due(): a fake screen */
    const env = (route, sels, extra) => Object.assign({ route: route, has: (q) => q.split(/\s*,\s*/).some(x => sels.indexOf(x) >= 0), deskReady: true }, extra || {});
    const none = () => false;
    t.eq(U.due(env('desk', []), none), 'desk', 'the desk is due on the desk');
    t.eq(U.due(env('desk', [], { deskReady: false }), none), null, 'not while the walkthrough is still on its TIME beats');
    t.eq(U.due(env('desk', [], { noTours: true }), none), null, 'noTours: nothing is due');
    t.eq(U.dueAll(env('inbox', ['.ph-convs'], { noTours: true }), none), [], 'noTours stops every tour, not just the first');
    t.eq(U.dueAll(env('night', ['.nc-sl-band.is-on'], { noTours: true }), none), [], 'noTours holds on the night too');
    t.eq(U.due(env('inbox', ['.ph-convs']), none), 'phone', 'the phone on the message list');
    t.eq(U.due(env('inbox', ['[data-tut="vet-LISTEN"]']), none), 'thread', 'a band’s page');
    t.eq(U.due(env('inbox', ['[data-tut="room-row"]']), none), 'rooms', 'the room list');
    t.eq(U.due(env('inbox', ['[data-tut="feed-post"]']), none), 'feed', 'the feed on the phone');
    t.eq(U.due(env('feed', ['[data-tut="feed-post"]', '[data-tut="feed-done"]']), none), null, 'nothing in front of the feed that follows a show');
    t.eq(U.due(env('inbox', ['[data-tut="feed-post"]', '[data-tut="feed-done"]']), none), null, 'nor over its DONE button');
    t.eq(U.due(env('show', ['.fs-stages']), none), 'show', 'a show’s page');
    t.eq(U.due(env('show', ['.fs-stages', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-selected="true"]']), none), 'dates', 'the notebook’s DATES page');
    t.eq(U.due(env('flyerdesk', ['[data-tut="checklist"]']), none), 'mat', 'the paste-up');
    t.eq(U.due(env('flyerdesk', []), none), null, 'not the craft mat before the sheet is up');
    t.eq(U.due(env('desk', ['[data-tut="todo-job"]']), none), 'todo', 'the to-do sheet, over the desk');
    /* nothing in front of the door, the settle or the ratings: their one card is on the desk, once a show is over */
    ['night', 'ratings'].forEach(r => [[], ['.nc-sl-band.is-on'], ['.nc-sl-band.is-done'], ['[data-tut="settle-sheet"]'], ['.nt-env', '.nt-env.is-done', '.nc-sl-band.is-done'],
      ['.rt-dots .rt-dot:last-child.is-on', '[data-tut="rate-next"]']].forEach(h => t.eq(U.due(env(r, h), none), null, 'no tour on ' + r + ' with ' + (h.join(' ') || 'nothing') + ' up')));
    t.eq(U.due(env('desk', [], { played: false }), id => id === 'desk'), null, 'no after-show card before a show has been played');
    t.eq(U.due(env('desk', [], { played: true }), id => id === 'desk'), 'aftershow', 'the one card for the night comes on the desk once a show has been played');
    t.eq(U.due(env('desk', [], { played: true }), id => id === 'desk' || id === 'aftershow'), null, 'and once only');
    t.eq(U.due(env('desk', [], { played: true, deskSlot: false }), id => id === 'desk'), null, 'one card for each visit to the desk');
    t.eq(U.due(env('desk', ['[data-tut="todo-job"]'], { played: true }), id => id === 'desk'), 'todo', 'not over the to-do sheet');
    t.ok(U.QUIET.night && U.QUIET.ratings && U.QUIET.feed, 'the night, the ratings and the after-show feed are quiet routes for every tour');
    t.eq(U.due(env('files', []), none), 'folder', 'the folder');
    t.eq(U.due(env('settings', []), none), null, 'nothing on settings');
    t.eq(U.due(env('inbox', ['.ph-convs']), id => id === 'phone'), null, 'a seen tour is not due again');
    t.eq(U.due(env('desk', ['[data-tut="todo-job"]']), id => id === 'todo'), 'desk', 'with the sheet seen, the desk under it can be');

    /* the desk things: one card for each, once open, one for each visit to the desk, after the frame */
    const openPhone = ['.dk-hit[data-obj="phone"]:not(.is-locked)'];
    t.eq(U.due(env('desk', []), id => id === 'desk'), null, 'no thing is open: no thing card');
    t.eq(U.due(env('desk', openPhone), none), 'desk', 'the frame comes first');
    t.eq(U.due(env('desk', openPhone), id => id === 'desk'), 'thing-phone', 'then the phone, the first time it is open');
    t.eq(U.due(env('desk', openPhone, { deskSlot: false }), id => id === 'desk'), null, 'not twice in one visit to the desk');
    t.eq(U.due(env('desk', openPhone), id => id === 'desk' || id === 'thing-phone'), null, 'and not once it has been seen');
    t.eq(U.dueAll(env('desk', openPhone.concat(['.dk-hit[data-obj="wall"]:not(.is-locked)'])), id => id === 'desk'), ['thing-phone', 'thing-board'], 'two open things are both due, one at a time');
    t.eq(U.due(env('desk', openPhone.concat(['[data-tut="todo-job"]'])), id => id === 'desk'), 'todo', 'not over the to-do sheet');
    /* one intro, not two: the to-do list and the folder teach themselves on their own screens, so their desk cards stay quiet */
    const openBoth = ['.dk-hit[data-obj="tonight"]:not(.is-locked)', '.dk-hit[data-obj="drawer"]:not(.is-locked)'];
    t.eq(U.dueAll(env('desk', openBoth), id => id === 'desk'), [], 'the to-do list and the folder open on the desk: no desk card for either');
    t.ok(TC.list['thing-todo'] && TC.list['thing-folder'], 'their desk cards are still there for PLAY IT');
    t.eq(TC.list.feed.steps[0].sel, ['[data-tut="feed-post"]'], 'the feed tour starts on a post, not on the paper clip alone');
    t.ok(!/paper clip/i.test(TC.list.feed.steps[0].title) && /paper clip/.test(TC.list.feed.steps[0].body), 'the clip is explained inside the post card');
    t.eq(U.due(env('desk', openPhone, { noTours: true }), id => id === 'desk'), null, 'noTours holds on the desk');

    /* place() (round 4): the card docks in the advice corner, bottom left, and grows upward; bottom right (above the cash
       envelope) when the left corner would cover its part; the smaller overlap when both would; never past the middle */
    const area = { l: 20, r: 1580, b: 988, t: 500, rb: 819 };
    const W = 400, HH = 300;
    const hit = (p, tg) => p.x < tg.r && p.x + p.w > tg.l && p.y < tg.b && p.y + p.h > tg.t;
    const inside = (p) => p.x >= area.l && p.x + p.w <= area.r && p.y >= area.t && p.y + p.h <= area.b;
    [
      ['the clock, bottom centre', { l: 700, t: 860, r: 900, b: 990 }],
      ['stress and cred, top left', { l: 20, t: 10, r: 260, b: 90 }],
      ['the mixtape, top right', { l: 1300, t: 10, r: 1580, b: 90 }],
      ['the middle of the screen', { l: 600, t: 300, r: 1000, b: 480 }],
      ['the cash envelope', { l: 1180, t: 841, r: 1580, b: 988 }],
      ['a thing low on the right of the desk', { l: 1200, t: 560, r: 1500, b: 800 }]
    ].forEach(([what, tg]) => {
      const p = U.place(tg, W, HH, area, 14);
      t.eq([p.side, p.x, p.y, p.w, p.h, p.over], ['left', 20, 688, 400, 300, 0], what + ': the card docks bottom left, standing on the bottom line');
      t.ok(inside(p) && !hit(p, tg), what + ': inside the area and not over its part');
    });
    t.eq(U.place(null, W, HH, area, 14).side, 'left', 'with no part at all it is the advice corner');
    [
      ['the NEXT strip itself', { l: 20, t: 880, r: 420, b: 988 }],
      ['the phone, tall on the left of the desk', { l: 60, t: 300, r: 330, b: 820 }],
      ['a part that only just reaches the corner', { l: 300, t: 400, r: 430, b: 700 }]
    ].forEach(([what, tg]) => {
      const p = U.place(tg, W, HH, area, 14);
      t.eq([p.side, p.x, p.y, p.over], ['right', 1180, 519, 0], what + ' overlaps the left dock: the card goes bottom right, above the cash envelope');
      t.ok(inside(p) && !hit(p, tg) && p.y + p.h === area.rb, what + ': standing on the line above the envelope');
    });
    t.eq(U.place({ l: 300, t: 700, r: 430, b: 760 }, W, HH, area, 0).side, 'right', 'the two boxes are compared: any overlap moves it');
    t.eq(U.place({ l: 430, t: 700, r: 560, b: 760 }, W, HH, area, 0).side, 'left', 'a part that only touches the dock does not');
    t.eq(U.place({ l: 430, t: 700, r: 560, b: 760 }, W, HH, area, 14).side, 'right', 'the gap keeps the ring clear of the card');
    /* both corners cover the part: the smaller overlap wins, the left on a tie */
    const wideLow = { l: 200, t: 600, r: 1580, b: 700 }, wideEven = { l: 20, t: 600, r: 1580, b: 700 };
    const pl = U.place(wideLow, W, HH, area, 0), pe = U.place(wideEven, W, HH, area, 0);
    t.ok(pl.over > 0 && pl.side === 'left', 'a part across the screen that covers less of the left corner: the card stays left (' + JSON.stringify(pl) + ')');
    t.eq(U.place({ l: 20, t: 760, r: 1300, b: 840 }, W, HH, area, 0).side, 'right', 'and goes right when that corner covers less');
    t.ok(pe.over > 0, 'a part as wide as the screen is covered a little wherever the card goes');
    const big = { l: 10, t: 110, r: 1590, b: 890 };
    const pb = U.place(big, W, HH, area, 14);
    t.ok(inside(pb) && pb.over > 0, 'a part as big as the screen still gets a card on screen (' + JSON.stringify(pb) + ')');
    /* never past the middle of the stage: a tall card is cut to what the dock holds */
    const tall = U.place({ l: 700, t: 100, r: 900, b: 200 }, W, 900, area, 14);
    t.eq([tall.side, tall.y, tall.h], ['left', 500, 488], 'a card that wants 900 is cut to the 488 between the middle and the bottom line');
    const tallR = U.place({ l: 20, t: 880, r: 420, b: 988 }, W, 900, area, 14);
    t.eq([tallR.side, tallR.y, tallR.h], ['right', 500, 319], 'and to the 319 above the envelope at the right dock');
    /* the right dock may have its own size (css makes it wider there) and its own line; with none it stands on the bottom line */
    const wideR = U.place({ l: 20, t: 880, r: 420, b: 988 }, W, HH, Object.assign({ rw: 480, rh: 260 }, area), 14);
    t.eq([wideR.side, wideR.x, wideR.y, wideR.w, wideR.h], ['right', 1100, 559, 480, 260], 'the right dock uses its own width and height');
    const noCash = U.place({ l: 20, t: 880, r: 420, b: 988 }, W, HH, { l: 20, r: 1580, b: 988, t: 500 }, 14);
    t.eq([noCash.side, noCash.y], ['right', 688], 'with no envelope (the frame is down) the right dock stands on the bottom line');
    /* round 4 recheck R1: the craft mat. The tray (the part) is bottom left, PRINT IT bottom right: the card must stand on neither
       the part's ring nor a button, so it finds room between them instead of landing on PRINT IT at the right dock */
    const tray = { l: 20, t: 300, r: 330, b: 800 }, printBtn = { l: 1250, t: 640, r: 1560, b: 800 }, matArea = Object.assign({ avoid: [printBtn] }, area);
    const noAvoid = U.place(tray, W, HH, area, 14);
    t.eq(noAvoid.side, 'right', 'with no control to keep clear of, the card still goes to the right dock when the left covers the part');
    t.ok(hit(noAvoid, printBtn), 'which is the card that sat on PRINT IT');
    const mat = U.place(tray, W, HH, matArea, 14);
    t.ok(!hit(mat, tray) && !hit(mat, printBtn) && inside(mat) && mat.hits === 0, 'with PRINT IT listed the card stands clear of the tray and of PRINT IT (' + JSON.stringify(mat) + ')');
    t.eq(mat.y + mat.h, area.rb, 'on the line above the cash envelope, not on the night clock');
    const allCovered = U.place(tray, W, HH, Object.assign({ avoid: [{ l: 20, t: 500, r: 1580, b: 819 }] }, area), 14);
    t.ok(inside(allCovered), 'when every spot has a control under it the card still lands on screen');
    t.eq(U.place({ l: 700, t: 100, r: 900, b: 200 }, W, HH, Object.assign({ avoid: [{ l: 1250, t: 640, r: 1560, b: 800 }] }, area), 14).side, 'left', 'a control far from the left corner changes nothing');
    const narrow = U.place({ l: 0, t: 0, r: 50, b: 50 }, 360, 200, { l: 8, r: 328, b: 600, t: 300 }, 10);
    t.ok(narrow.x === 8 && narrow.y === 400, 'a window narrower than the card keeps it at the left edge');
  });

  H.section(t, 'the card never eats a press or dims the page (round 4 recheck R1)', () => {
    const css = fs.readFileSync(path.join(H.ROOT, 'css/flow-tour.css'), 'utf8');
    const rule = (sel) => { const m = css.match(new RegExp('(?:^|\\n)' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}')); return m ? m[1] : ''; };
    t.ok(/pointer-events:\s*none/.test(rule('.tr-card')), 'the scrap lets a press through to what is under it');
    t.ok(/\.tr-btns[^{]*\{[^}]*pointer-events:\s*auto/.test(css), 'only its buttons (and scrolling words) take a press');
    t.ok(/\.tr-hole\.is-big\s*\{[^}]*display:\s*none/.test(css), 'a part that is most of the window is not ringed');
    const src = fs.readFileSync(path.join(H.ROOT, 'js/ui/tour.js'), 'utf8');
    t.ok(/is-big/.test(src) && /controls\(/.test(src), 'and tour.js marks the big part and keeps the card off the controls');
  });

  H.section(t, 'a tour that has been seen stays seen', () => {
    const load2 = require('../load.js');
    try { load2.run('js/ui/tour.js'); } catch (e) { /* loaded above */ }
    const TR = SB.UI.tour, U = TR.util;
    const state = { clock: { day: 4 }, story: {} };
    SB.UI.game = () => state;
    SB.UI.act = (f) => f(state);
    /* a tour played with only some of its parts up (the phone with nobody waiting) is seen whole: it does not come back to
       play its other cards one at a time */
    t.eq(TR.seen('phone'), false, 'the phone tour is not seen at first');
    U.finish('phone');
    t.eq(TR.seen('phone'), true, 'once it ends the whole phone tour is seen');
    t.eq(U.dueAll({ route: 'inbox', has: q => q.split(/\s*,\s*/).some(x => x === '.ph-convs'), deskReady: true }, TR.seen), [], 'and it is not due again');
    t.eq(U.stepFlags(state.story.tours.phone, 3), [true, true, true], 'every one of its cards is marked, shown or not');
    /* the to-do sheet: seen once, and the desk's own to-do card is not said again on top of it */
    U.finish('todo'); U.finish('todo');
    t.eq(TR.seen('todo'), true, 'the to-do tour is seen after it plays');
    t.eq(TR.seen('thing-todo'), true, 'and the desk card for the to-do list with it: the same words are not said twice');
    t.eq(TR.seen('thing-phone'), true, 'opening the phone has taught the phone on the desk too');
    t.eq(TR.seen('thing-board'), false, 'a thing nobody opened is still to come');
    t.eq(Object.keys(state.story.tours).sort(), ['phone', 'thing-phone', 'thing-todo', 'todo'], 'nothing else is written');
    /* the switch: every tour off, then back on */
    t.eq(TR.off(), false, 'tours are on at first');
    t.eq(TR.setOff(true), true, 'turning them off works');
    t.eq(TR.off(), true, 'and sticks in state.story.noTours');
    t.eq(TR.setOff(false), true, 'turning them back on works');
    t.eq(TR.off(), false, 'tours are on again');
    t.eq(state.story.noTours, false, 'in the save too');
    /* an old save: no story at all, a day number and the old chained id */
    t.eq(TR.seen('folder'), false, 'an old save with no record reads as not seen');
    state.story.tours.folder = 7;
    t.eq(TR.seen('folder'), true, 'an old save’s day number is every card seen');
    delete SB.UI.game; delete SB.UI.act;
  });

  /* round 4: the tour on a page, under the fake DOM (the child run at the foot of this file) */
  H.section(t, 'a tour beside the work: nothing blocked, a press on the part reads the card', () => {
    const smoke = path.join(ROOT, 'test', 'uismoke.js');
    if (!fs.existsSync(smoke) || !fs.existsSync(path.join(ROOT, 'js', 'ui', 'dom.js'))) { t.note('skipped: the interface files are not there'); return; }
    const r = cp.spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024, env: Object.assign({}, process.env, { TOUR4_CHILD: '1' }) });
    const line = String(r.stdout || '').split('\n').filter(l => l.indexOf(MARK) === 0).pop();
    if (!line) { t.fail('the child run gave no result: ' + String(r.stderr || r.error || '').slice(0, 600)); return; }
    const out = JSON.parse(line.slice(MARK.length));
    if (out.skipped) { t.note('skipped: ' + out.skipped); return; }
    out.checks.forEach(c => { if (c.note) t.note(c.note); else t.ok(c.ok, c.msg + (c.ok ? '' : '  [' + (c.info || '') + ']')); });
    if (out.fatal) t.fail('the child run threw: ' + out.fatal);
  });

  H.section(t, 'settings lists them', () => {
    const src = fs.readFileSync(path.join(H.ROOT, 'js/ui/screens/settings.js'), 'utf8');
    t.ok(/SB\.UI\.tour/.test(src) && /\.play\(/.test(src), 'settings plays a tour through SB.UI.tour.play');
    t.ok(/'how'/.test(src), 'settings has a HOW THINGS WORK tab');
    t.ok(/setOff/.test(src) && /turnOff/.test(src), 'HOW THINGS WORK has the tours on/off switch');
    const pause = fs.readFileSync(path.join(H.ROOT, 'js/ui/pause.js'), 'utf8');
    t.ok(/tours: 'tours'/.test(pause) && /setOff/.test(pause), 'the PAUSE menu has the tours on/off switch');
    t.ok(/data: \{ fk: 'pm-tours' \}/.test(pause) && /TURN TOURS BACK ON/.test(pause), 'PAUSE has a pressable button that turns them back on');
    t.ok(/fk: 'tours-switch'/.test(src) && /turnOn/.test(src), 'HOW THINGS WORK has the same pressable button');
  });
};

/* ================================================================================================================== */
/* the child: the tour on a page, under the fake DOM of test/uismoke.js                                               */
/* ================================================================================================================== */

function child() {
  const vm = require('vm');
  const checks = [];
  const ok = (cond, msg, info) => checks.push({ ok: !!cond, msg, info: info === undefined ? '' : String(info) });
  try {
    const smoke = fs.readFileSync(path.join(ROOT, 'test', 'uismoke.js'), 'utf8');
    const a = smoke.indexOf('const listenersOf'), b = smoke.indexOf('const results = []');
    if (a < 0 || b < 0) { process.stdout.write(MARK + JSON.stringify({ skipped: 'test/uismoke.js no longer has the fake DOM where this test looks for it', checks }) + '\n'); return; }
    vm.runInThisContext(smoke.slice(a, b), { filename: 'uismoke-dom' });
    globalThis.__html = '<!doctype html><html><head></head><body><main id="main"></main></body></html>';
    vm.runInThisContext('installGlobals(); buildBody(globalThis.__html);');
    /* only what a tour needs: the core, the tours' words, the element builder and the tour itself */
    ['js/core/sb.js', 'js/core/enums.js', 'js/core/config.js', 'js/content/tours.js', 'js/ui/dom.js', 'js/ui/tour.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f }));
    vm.runInThisContext("fakeDocument.readyState = 'interactive'; fakeDocument.dispatchEvent(new FakeEvent('DOMContentLoaded'));");
    const SB = globalThis.SB, doc = vm.runInThisContext('fakeDocument'), timers = vm.runInThisContext('timers'), lst = vm.runInThisContext('lst'), FakeEvent = vm.runInThisContext('FakeEvent');
    const TR = SB.UI.tour, TC = SB.Content.tours, F = TC.list.folder.steps.map(s => s.title);
    /* the tour's own timer (setInterval(tick, 350)); the fake DOM's timers never fire by themselves */
    const tickT = timers.filter(x => x.every && x.ms === 350 && x.fn.name === 'tick')[0];
    ok(!!tickT, 'the tour keeps up on its own timer');
    const tick = (n) => { for (let i = 0; i < (n || 1); i++) tickT.fn(); };
    const flush = () => { for (let r = 0; r < 20; r++) { const batch = timers.filter(x => !x.every); if (!batch.length) break; batch.forEach(x => timers.splice(timers.indexOf(x), 1)); batch.forEach(x => x.fn()); } };
    let state = null;
    const fresh = () => { state = { clock: { day: 4 }, story: {} }; return state; };      // a new game: nothing seen, nothing started
    SB.UI.game = () => state;
    SB.UI.act = (f) => f(state);
    SB.UI.route = () => 'files';

    /* a page with the folder's three parts (js/content/tours.js, folder) and one button that is no part of the tour */
    const q = (sel) => doc.querySelector(sel);
    const mk = (tag, attrs, kids) => { const e = doc.createElement(tag); Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k])); (kids || []).forEach(k => e.appendChild(k)); return e; };
    const main = q('#main'), hits = { tabs: 0, row: 0, other: 0, doc: 0 };
    /* (no .fl-tab class on them: the fake DOM's selector engine ignores :nth-child, so the third card's fallback would match any tab) */
    const tab1 = mk('button', { 'data-tut': 'fold-tab', 'data-tut-ref': 'shows' }), tab2 = mk('button', { 'data-tut': 'fold-tab', 'data-tut-ref': 'lessons' }),
          tab3 = mk('button', { 'data-tut': 'fold-tab', 'data-tut-ref': 'patches' });
    const tabs = mk('div', { class: 'fl-tabs' }, [tab1, tab2, tab3]), row = mk('button', { class: 'fl-row' }), other = mk('button', { id: 'elsewhere' });
    const page = () => { [tabs, row, other].forEach(e => { if (e.parentNode !== main) main.appendChild(e); }); if (tab3.parentNode !== tabs) tabs.appendChild(tab3); };
    page();
    tabs.addEventListener('click', () => { hits.tabs++; });
    row.addEventListener('click', () => { hits.row++; });
    other.addEventListener('click', () => { hits.other++; });
    doc.addEventListener('click', () => { hits.doc++; });
    const title = () => { const e = q('.tr .tr-title'); return e ? e.textContent : null; };
    const up = () => !!q('.tr') && !q('.tr').hidden;
    const key = (from, k) => { const ev = new FakeEvent('keydown', { bubbles: true, key: k }); from.dispatchEvent(ev); return ev; };
    const inCard = (e) => !!(e && q('.tr .tr-card') && q('.tr .tr-card').contains(e));

    /* ---- 1. what is built: a ring, an arrow and a card; nothing that takes a press but the card's own buttons ---- */
    fresh();
    other.focus();
    ok(TR.run('folder') === true && TR.active(), 'the folder tour starts on a page with its parts');
    ok(title() === F[0], 'its first card is up', title());
    ok(!q('.tr-block') && !q('.tr .tr-block'), 'there is no blocking layer (.tr-block)');
    ok(!!q('.tr .tr-hole') && !!q('.tr .tr-arrow') && !!q('.tr .tr-card'), 'the ring, the arrow and the card are there');
    const TAKES = ['click', 'mousedown', 'mouseup', 'pointerdown', 'touchstart', 'wheel'];
    const listening = (e) => TAKES.filter(ty => (lst(e)[ty] || []).length > 0);
    const outside = [q('.tr')].concat(Array.from(q('.tr').querySelectorAll('*'))).filter(e => !inCard(e) && listening(e).length);
    ok(outside.length === 0, 'no node of the tour outside the card listens for a press', outside.map(e => e.className + ':' + listening(e).join('/')).join(' '));
    const card = q('.tr .tr-card');
    ok(card.getAttribute('role') === 'note' && card.getAttribute('aria-modal') === null, 'the card is a note, not a modal dialog', card.getAttribute('role') + ' / ' + card.getAttribute('aria-modal'));
    ok(q('.tr .tr-text') && q('.tr .tr-text').getAttribute('aria-live') === 'polite', 'its words are announced politely');
    ok(doc.activeElement === other, 'the keyboard is not pulled into the card when it comes up');
    /* 2026-12-01 (user): an overlay; the card stands beside its part, a corner dock only when there is no room beside it */
    ok((card.getAttribute('data-side') === 'beside' && /px$/.test(String(card.style.top || ''))) || (card.getAttribute('data-side') === 'left' && /px$/.test(String(card.style.bottom || ''))), 'it stands beside its part (or docks bottom left when there is no room)', card.getAttribute('data-side') + ' ' + card.style.top + ' ' + card.style.bottom);
    ['tour-next', 'tour-back', 'tour-skip'].forEach(n => ok(!!q('.tr [data-tut="' + n + '"][data-fk="' + n + '"]'), 'the card keeps ' + n));
    ok(!q('.tr [data-tut="tour-nomore"]'), 'and one SKIP, no NO MORE TOURS (that is in PAUSE)');
    ok(/1 of 3/.test(q('.tr .tr-stamp').textContent) && !!q('.tr .tr-keys') && /\S/.test(q('.tr .tr-keys').textContent), 'and its count stamp and key hint');
    ok(q('.tr .tr-why') && !q('.tr .tr-why').hidden && q('.tr .tr-cost').hidden, 'WHY shows, and COST only when the card has one');

    /* ---- 2. a press elsewhere goes through and the card stays ---- */
    let ev = new FakeEvent('click', { bubbles: true });
    other.dispatchEvent(ev); flush();
    ok(hits.other === 1 && hits.doc === 1, 'a press elsewhere fires its own handler once and reaches the page', JSON.stringify(hits));
    ok(!ev.defaultPrevented && !ev._stop, 'and is neither prevented nor stopped');
    ok(TR.active() && up() && title() === F[0], 'the card stays up on the same step', title());
    ['mousedown', 'touchstart', 'wheel'].forEach(ty => { const e2 = new FakeEvent(ty, { bubbles: true }); other.dispatchEvent(e2); ok(!e2.defaultPrevented && !e2._stop, 'a ' + ty + ' on the page is not swallowed'); });

    /* ---- 3. a press on the lit part reaches the control once and moves the tour on ---- */
    tab1.click();
    ok(hits.tabs === 1, 'a press on the lit part reaches the control under it once', hits.tabs);
    flush();
    ok(TR.active() && title() === F[1], 'and the tour moves to its next card at once', title());
    ok(/2 of 3/.test(q('.tr .tr-stamp').textContent), 'the count moves with it');
    ok(doc.activeElement === other, 'a press on the page leaves the keyboard where it was');
    /* BACK and NEXT still turn the cards */
    q('.tr [data-tut="tour-back"]').click(); flush();
    ok(title() === F[0], 'BACK goes back a card', title());
    q('.tr [data-tut="tour-next"]').click(); flush();
    ok(title() === F[1], 'NEXT goes on', title());
    ok(hits.tabs === 1 && hits.row === 0 && hits.other === 1, 'the card\'s own buttons press nothing on the page', JSON.stringify(hits));
    row.click(); flush();
    ok(hits.row === 1 && title() === F[2], 'a press on the second part moves to the third card', hits.row + ' ' + title());
    ok(q('.tr [data-tut="tour-next"]').textContent === TC.ui.done, 'the last card says ' + TC.ui.done);
    tab3.click(); flush();
    ok(hits.tabs === 2, 'the press on the last part reaches it too', hits.tabs);
    ok(!TR.active() && !q('.tr') && !doc.body.classList.contains('tr-on'), 'and the tour ends');
    ok(TR.seen('folder') === true && state.story.tours.folder === 4, 'seen, with the day saved as before', JSON.stringify(state.story.tours));
    ok(TR.seen('thing-folder') === true, 'and the folder\'s desk card with it');
    ok(TR.run('folder') === false, 'a seen tour does not start by itself again');

    /* ---- 4. SKIP THE TOUR and NO MORE TOURS ---- */
    fresh(); page();
    ok(TR.run('folder') === true, 'in a new game it plays again');
    q('.tr [data-tut="tour-skip"]').click(); flush();
    ok(!TR.active() && TR.seen('folder') === true && TR.off() === false, 'SKIP THE TOUR ends it, seen, and leaves the tours on');
    fresh();
    TR.run('folder');
    TR.setOff(true); TR.stop(); flush();
    ok(!TR.active() && TR.off() === true && state.story.noTours === true, 'turning every tour off (PAUSE) works');
    if (state.story.tours) delete state.story.tours.folder;
    ok(TR.run('folder') === false, 'with the tours off none starts by itself');
    ok(TR.run('folder', { force: true }) === true, 'PLAY IT still plays one');
    TR.stop();
    ok(!TR.active() && TR.seen('folder') === false, 'a stopped tour is not seen');
    TR.setOff(false);

    /* ---- 5. the keys: the page's own unless the keyboard is in the card; Escape skips ---- */
    fresh(); other.focus();
    TR.run('folder');
    ['ArrowRight', 'ArrowLeft', 'Enter', ' ', 'Tab'].forEach(k => { const e2 = key(other, k); ok(!e2.defaultPrevented && !e2._stop && title() === F[0], 'with the keyboard on the page, ' + (k === ' ' ? 'Space' : k) + ' is the page\'s', title()); });
    q('.tr [data-tut="tour-next"]').focus();
    ev = key(q('.tr [data-tut="tour-next"]'), 'ArrowRight');
    ok(ev.defaultPrevented && title() === F[1], 'with the keyboard in the card the right arrow goes on', title());
    ok(inCard(doc.activeElement), 'and the keyboard stays in the card');
    ev = key(doc.activeElement, 'ArrowLeft');
    ok(title() === F[0] && inCard(doc.activeElement), 'the left arrow goes back', title());
    /* on BACK, which goes grey on the first card: the keyboard moves to NEXT instead of being dropped */
    key(doc.activeElement, 'ArrowRight');
    q('.tr [data-tut="tour-back"]').focus();
    key(doc.activeElement, 'ArrowLeft');
    ok(title() === F[0] && doc.activeElement === q('.tr [data-tut="tour-next"]'), 'a BACK that went grey hands the keyboard to NEXT', title());
    ev = key(doc.activeElement, 'Tab');
    ok(!ev.defaultPrevented, 'Tab is never held: the card is not a dialog');
    /* a click on the card itself gives it the keys (tabindex -1), and Enter then goes on */
    ok(q('.tr .tr-card').getAttribute('tabindex') === '-1', 'the card can take the keyboard from a click without being a stop on the Tab round');
    q('.tr .tr-card').focus();
    ev = key(q('.tr .tr-card'), 'Enter');
    ok(ev.defaultPrevented && title() === F[1], 'with the card itself in focus Enter goes on', title());
    ev = key(doc.activeElement, 'ArrowLeft');
    ok(title() === F[0], 'and the left arrow goes back', title());
    ev = key(doc.activeElement, 'Escape');
    ok(ev.defaultPrevented && !TR.active() && TR.seen('folder') === true, 'Escape skips');
    ok(doc.activeElement === other, 'and the keyboard goes back to where it was on the page');
    fresh(); other.focus();
    TR.run('folder');
    ev = key(other, 'Escape');
    ok(!TR.active() && TR.seen('folder') === true, 'Escape skips from the page too');

    /* ---- 6. the tour keeps up with the screen: a part that goes is passed over, a part under a sheet too ---- */
    fresh(); page();
    TR.run('folder');
    main.removeChild(tabs);                                   // the first and third parts go (a redraw, another tab)
    other.click(); flush();
    ok(TR.active() && !up(), 'when its part goes, the ring and the card are put away at once');
    tick(3);
    ok(TR.active() && !up(), 'for a moment, in case the screen is only redrawing');
    tick(1);
    ok(TR.active() && up() && title() === F[1], 'then the card is passed over for the next one whose part is up', title());
    const sheet = mk('div', { class: 'sb-scrim' }, [mk('button', { id: 'on-sheet' })]);
    doc.body.appendChild(sheet);
    tick(1);
    ok(TR.active() && !up(), 'a sheet laid over the part puts the card away');
    tick(3);
    ok(!TR.active() && TR.seen('folder') === true, 'and when it stays, the tour ends, seen, without ever blocking the sheet');
    doc.body.removeChild(sheet);
    /* the PAUSE menu only holds it */
    fresh(); page();
    TR.run('folder');
    const pause = mk('div', { class: 'sb-scrim' }, [mk('div', { class: 'pm' })]);
    doc.body.appendChild(pause);
    tick(8);
    ok(TR.active() && !up(), 'under the PAUSE menu the tour waits out of sight');
    doc.body.removeChild(pause);
    tick(1);
    ok(TR.active() && up() && title() === F[0], 'and is back on the same card after it', title());
    TR.stop();

    /* the player leaves the tour's own screen with its parts still in the page (the desk's parts are the frame's): no card lingers */
    fresh(); page();
    TR.run('folder');
    SB.UI.route = () => 'inbox';
    other.click(); flush();
    ok(TR.active() && !up(), 'leaving the tour\'s screen puts the card away at once, though its part is still in the page');
    tick(4);
    ok(!TR.active() && TR.seen('folder') === true, 'and the cards left are passed over together: the tour ends, seen');
    SB.UI.route = () => 'night';
    fresh(); page();
    ok(TR.run('folder', { force: true }) === true, 'a tour played on purpose');
    tick(2);
    ok(TR.active() && up(), 'is not put away by where it is played');
    TR.stop();
    fresh(); page();
    SB.UI.route = () => 'files';
    TR.run('folder');
    SB.UI.route = () => 'night';
    tick(1);
    ok(!TR.active() && TR.seen('folder') === false && state.story.tours === undefined, 'the show night puts a tour away unseen: nothing stands in front of the door', JSON.stringify(state.story));
    /* the cards the player had gone past stay read: the tour comes back with the rest, never from its first card again */
    SB.UI.route = () => 'files';
    ok(TR.run('folder') === true && title() === F[0], 'back on its screen it starts over, since no card was read', title());
    q('.tr [data-tut="tour-next"]').click(); flush();
    SB.UI.route = () => 'night';
    tick(1);
    ok(!TR.active() && TR.seen('folder') === false, 'taken off the screen again with one card read, it is still not seen');
    ok(JSON.stringify(state.story.tours.folder) === JSON.stringify({ steps: { 0: true } }), 'the card gone past is saved as read, in the save\'s own per-step form', JSON.stringify(state.story.tours));
    SB.UI.route = () => 'files';
    ok(TR.run('folder') === true && title() === F[1] && /1 of 2/.test(q('.tr .tr-stamp').textContent), 'and it comes back with the cards that are left', title());
    q('.tr [data-tut="tour-next"]').click(); flush();
    q('.tr [data-tut="tour-next"]').click(); flush();
    ok(!TR.active() && TR.seen('folder') === true && state.story.tours.folder === 4, 'played to the end it is seen, the day saved as before', JSON.stringify(state.story.tours));

    /* a press on the part that leaves the tour's screen: the next card is not put up over the new screen */
    fresh(); page();
    TR.run('folder');
    const leave = () => { SB.UI.route = () => 'inbox'; };
    tab1.addEventListener('click', leave);
    tab1.click(); flush();
    tab1.removeEventListener('click', leave);
    ok(TR.active() && !up(), 'pressing a part that opens another screen puts the card away, though the next part is still in the page');
    tick(4);
    ok(!TR.active() && TR.seen('folder') === true, 'and the tour ends, seen, so the new screen\'s own tour can come');
    SB.UI.route = () => 'files';

    /* ---- 7. the explainer comes with the result: the next card waits for its own part ---- */
    fresh(); page();
    main.removeChild(row); tabs.removeChild(tab3);            // only the first part is up
    TR.run('folder');
    ok(/1 of 1/.test(q('.tr .tr-stamp').textContent), 'only the cards whose parts are up are counted');
    tab1.click(); flush();
    ok(TR.active() && !up(), 'pressing the part reads the card; with no later part up yet the card goes and the tour waits a moment');
    main.appendChild(row);                                     // the press's result arrives
    tick(1);
    ok(TR.active() && up() && title() === F[1], 'the next card comes when its own part is on screen', title());
    TR.stop();
    fresh(); page();
    main.removeChild(row); tabs.removeChild(tab3);
    TR.run('folder');
    tab1.click(); flush();
    tick(4);
    ok(!TR.active() && TR.seen('folder') === true, 'and when no later part comes, the tour ends, seen');

    /* ---- 8. the card moves to the other corner when the advice corner would cover its part ---- */
    fresh(); page();
    tabs.getBoundingClientRect = () => ({ x: 8, y: 700, left: 8, top: 700, right: 300, bottom: 790, width: 292, height: 90 });
    TR.run('folder');
    ok(['beside', 'right'].indexOf(q('.tr .tr-card').getAttribute('data-side')) >= 0, 'a part in the bottom left corner puts the card beside it or in the other corner', q('.tr .tr-card').getAttribute('data-side'));
    ok(String(q('.tr .tr-hole').style.left) !== '' && /px$/.test(String(q('.tr .tr-card').style.maxHeight || '')), 'the ring is drawn round the part and the card\'s height is capped');
    if (q('.tr .tr-card').getAttribute('data-side') === 'beside') {
      const cl = parseFloat(q('.tr .tr-card').style.left), ct = parseFloat(q('.tr .tr-card').style.top);
      ok(isFinite(cl) && isFinite(ct) && !(cl < 300 && ct < 790 && ct + 50 > 700), 'and beside it, not on it', cl + ',' + ct);
    }
    TR.stop();
    delete tabs.getBoundingClientRect;

    /* ---- 9. a tour starts by itself only after the screen has settled, and never under a sheet ---- */
    fresh(); page();
    const realNow = Date.now; let shift = 0; Date.now = () => realNow() + shift;
    ok(TR.maybe() === null && !TR.active(), 'the first look only notes that the folder tour is due');
    shift += 300;
    ok(TR.maybe() === null && !TR.active(), 'it waits for the screen to settle');
    shift += 600;
    ok(TR.maybe() === 'folder' && TR.active(), 'and starts after about 0.7 seconds');
    TR.stop();
    doc.body.appendChild(sheet);
    shift += 2000; TR.maybe(); shift += 2000;
    ok(TR.maybe() === null && !TR.active(), 'no tour starts under a sheet');
    doc.body.removeChild(sheet);
    Date.now = realNow;

    /* ---- 10. a close-up that is peeling off (SB.Finish keeps it in .pz-ghost for a moment) is no part of the page ---- */
    fresh();
    [tabs, row].forEach(e => main.removeChild(e));
    const ghost = mk('div', { class: 'pz-ghost' }, [mk('div', { class: 'cu-back is-leaving' }, [tabs, row])]);
    doc.body.appendChild(ghost);
    ok(TR.run('folder') === false && !TR.active(), 'a tour does not start on a screen that has just been put down');
    doc.body.removeChild(ghost);
    page();
    ok(TR.run('folder') === true, 'and does once its parts are on the page again');
    TR.stop();
  } catch (e) {
    process.stdout.write(MARK + JSON.stringify({ fatal: String(e && e.stack || e).slice(0, 900), checks }) + '\n');
    return;
  }
  process.stdout.write(MARK + JSON.stringify({ checks }) + '\n');
}

if (process.env.TOUR4_CHILD === '1' && require.main === module) child();
