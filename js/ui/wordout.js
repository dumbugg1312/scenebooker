/* Scene Booker — js/ui/wordout.js
 * SB.UI.wordOut: the "get the word out" sheet (user 2026-11-28, C.WORD_OUT). Once every band has said yes and the flyer
 * is made, one sheet lists the ways to spread it: post it online, put flyers up around town, the zine, a radio spot,
 * flyering the address list. It comes ticked with what suits the show's size; pressing a way ticks or unticks it on
 * the spot (SB.Jobs.pickWordOut), and only what is ticked goes on the to-do, each with the day it is due. A way
 * already started stays ticked; one too late (the zine, the station) or with nobody to send to says why.
 *
 *   SB.UI.wordOut.open(showId)    the sheet for that show (it opens by itself when the flyer is made, from the craft mat or the to-do)
 *   SB.UI.wordOut.isOpen()        is it up now
 *
 * data-fk: wo-<KEY> on each way, wo-done on the button that closes it.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.wordout = {
    title: 'Get the word out', label: 'Ways to get the word out',
    sub: '{show}, {when}. Tick the ways you want. Each goes on your to-do with the day it is due.',
    ticked: 'These are ticked for a show this size. Untick what you won\'t do.',
    rule: 'Best a week or more before the night. The earlier people hear, the more of them come.',
    notReady: 'Make the flyer first. Everything here spreads it.',
    when: { today: 'tonight', one: 'tomorrow', many: '{n} days out' },
    takes: 'takes {h}', costs: 'about {cost}', started: 'started', late: 'Too late: it needs {n} days.',
    noList: 'Nobody on your list yet. The sign-up sheet at the door fills it.', suits: 'suits this show',
    done: 'done', open: 'how you get the word out',
    ways: {
      POST:    { label: 'Post it online', says: 'Your page, and the bands share it with theirs. Friends get asked, and a reminder goes up the week of.' },
      FLYERS:  { label: 'Put flyers up around town', says: 'Print a stack at the copy shop, then one walk puts them up on your routes, as far as the night goes. Record stores, coffee shops, poles.' },
      ZINE:    { label: 'Get it in the zine', says: 'The local zine’s calendar. Kids and the middle crowd read it.' },
      RADIO:   { label: 'A spot on community radio', says: 'They read it out the week of. Old heads and the night shift hear it.' },
      ADDRESS: { label: 'Flyer your address list', says: 'A flyer in the door of everyone on your list. People who feel invited come.' }
    }
  };

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function L(k, c) { return SB.text.label('ui.wordout.' + k, c); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function game() { return safe(function () { return SB.UI.game(); }, null); }
  function hrs(n) { return SB.Clock && SB.Clock.cost ? SB.Clock.cost(n) : n + 'h'; }
  function money(n) { return SB.text.money ? SB.text.money(n) : '$' + n; }

  var closeFn = null, bodyEl = null, showId = null;

  function whenOf(d) { return d <= 0 ? L('when.today') : d === 1 ? L('when.one') : L('when.many', { n: d }); }
  function titleOf(s, id) {
    var sh = s.shows && s.shows[id];
    return safe(function () { return (SB.Jobs.todo(s).filter(function (b) { return b.showId === id; })[0] || {}).title; }, null) ||
           (sh ? SB.time.fmt(sh.day, 'short') : '');
  }

  function toggle(it) {
    var s = game(), v, keys;
    if (!s || !showId) return;
    v = safe(function () { return SB.Jobs.wordOut(s, showId); }, null);
    if (!v) return;
    keys = v.items.filter(function (x) { return x.picked; }).map(function (x) { return x.key; });
    if (it.picked) keys = keys.filter(function (k) { return k !== it.key; });
    else keys.push(it.key);
    var r = SB.UI.act(function (x) { return SB.Jobs.pickWordOut(x, showId, keys); });
    if (r && r.ok !== false && SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    redraw();
  }

  function row(it) {
    var w = 'ways.' + it.key, off = !it.ok && !it.picked, lock = it.done, note = '', bits = [];
    if (it.code === 'LATE') note = L('late', { n: it.lead });
    else if (it.code === 'NOLIST') note = L('noList');
    if (it.hours) bits.push(L('takes', { h: hrs(it.hours).toLowerCase() }));
    if (it.cost) bits.push(L('costs', { cost: money(it.cost) }));
    return h('li', null, [h('button', {
      type: 'button', class: 'ev-item wo-item' + (it.picked ? ' is-on' : '') + (off ? ' is-cant' : ''), disabled: off || lock,
      aria: { pressed: it.picked ? 'true' : 'false' }, data: { fk: 'wo-' + it.key, tut: 'wordout-way', 'tut-ref': it.key },
      on: { click: function () { toggle(it); } }
    }, [
      h('span', { class: 'wo-box', aria: { hidden: 'true' }, text: it.picked ? '✓' : '' }),
      h('span', { class: 'ev-txt' }, [
        h('span', { class: 'ev-label', text: L(w + '.label') }),
        h('span', { class: 'ev-benefit', text: L(w + '.says') }),
        note ? h('span', { class: 'ev-why', text: note }) : null,
        it.done ? h('span', { class: 'ev-note', text: L('started') }) : (it.suggested && !off ? h('span', { class: 'ev-note', text: L('suits') }) : null)
      ]),
      h('span', { class: 'ev-cost', text: bits.join(', ') })
    ])]);
  }

  function body(s) {
    var v = safe(function () { return SB.Jobs.wordOut(s, showId); }, null);
    if (!v) return h('div', { class: 'ev-body' }, [h('p', { class: 'ev-left', text: L('notReady') })]);
    return h('div', { class: 'ev-body' }, [
      h('p', { class: 'ev-left', text: L('sub', { show: titleOf(s, showId), when: whenOf(v.daysOut) }) }),
      v.ready ? null : h('p', { class: 'ev-why', text: L('notReady') }),
      h('p', { class: 'wo-ticked', text: L('ticked') }),
      h('p', { class: 'wo-rule', text: L('rule') }),
      h('ul', { class: 'wo-list' }, v.items.map(row))
    ]);
  }

  function redraw() {
    var s = game(), nb, a = document.activeElement, fk = a && a.getAttribute ? a.getAttribute('data-fk') : null, again;
    if (!bodyEl || !s) return;
    nb = body(s);
    if (bodyEl.parentNode) bodyEl.parentNode.replaceChild(nb, bodyEl);
    bodyEl = nb;
    if (fk && nb.querySelector) { again = nb.querySelector('[data-fk="' + fk + '"]'); if (again && again.focus) try { again.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
  }

  function open(id) {
    var s = game();
    if (!s || !id || !s.shows || !s.shows[id] || !SB.Jobs || !SB.Jobs.wordOut) return;
    if (closeFn) closeFn();
    showId = id;
    bodyEl = body(s);
    closeFn = SB.UI.card(h('div', { class: 'ev-card wo-card' }, [
      h('h2', { class: 'ev-title', text: L('title').toUpperCase() }),
      bodyEl,
      h('div', { class: 'ev-foot' }, [
        h('button', { type: 'button', class: 'ev-done pz-hl', data: { fk: 'wo-done' }, text: L('done'), on: { click: function () { if (closeFn) closeFn(); } } })
      ])
    ]), { label: L('label'), wide: true, onClose: function () {
      closeFn = null; bodyEl = null; showId = null;
      /* the walkthrough's WORD step goes on from the sheet once it is put away */
      if (SB.Tutorial && SB.Tutorial.notify) safe(function () { SB.UI.act(function (x) { SB.Tutorial.notify(x, 'WORD_OUT'); return { ok: true }; }); });
    } });
  }

  /* after the flyer is made (js/art/flyerdesk.js): the sheet opens by itself (the walkthrough's WORD step starts on it) */
  function afterFlyer(id) { open(id); }

  /* is the sheet up now? (the walkthrough's reminder reads this: it must not say "press DONE" with nothing to press) */
  function isOpen() { return !!closeFn; }

  SB.UI.wordOut = { open: open, redraw: redraw, afterFlyer: afterFlyer, isOpen: isOpen };
})(SB);
