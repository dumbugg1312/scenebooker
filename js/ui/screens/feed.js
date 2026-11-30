/* Scene Booker — ui/screens/feed.js
 * THE FEED (design/spec/15-show-flow.md section 11): what people in the scene posted, newest first, each a small torn
 * scrap of paper with the handle, the post and its likes. A post that carries a lesson has a paper clip on it. Pressing
 * a post opens it: the post, the lesson it teaches in plain words (SB.Content.irl) and KEEP THIS, which files the
 * lesson in the folder's cheat sheets (SB.Feed.file) and stamps the post FILED. A post about one of your shows can be
 * reposted (SB.Feed.repost, a quarter hour). Filter: THIS SHOW / EVERYTHING. Opening the feed marks it read (SB.Feed.read).
 * Route 'feed' ({ showId, after }): after the ratings run, with a DONE button back to the desk. SB.UI.feedView(host,
 * params) mounts the same view anywhere (the phone's THE FEED tab) and returns { update, unmount }.
 * Looks: css/flow-feed.css (prefix fd-). Holds no game rule.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.feed = {
    title: 'The feed',
    filter: 'Which posts',
    tabs: { show: 'this show', all: 'everything' },
    none: 'Nobody has posted anything yet. After a show, the people who were there post about it here.',
    noneShow: 'Nobody has posted about this show yet.',
    likes: '{n} likes', like1: '1 like',
    today: 'today', yesterday: 'yesterday', showNight: '{dow} night',
    kind: { OLDHEAD: 'been around a while', OUTOFTOWN: 'from out of town', BAND: 'in a band on the bill', TOWN: '', SHOW: '' },
    fresh: 'NEW',
    clipSay: 'This post teaches something.',
    filedSay: 'Kept in the folder.',
    postSay: '{handle}, {when}: {body} {likes}.',
    open: 'Open this post',
    back: 'BACK TO THE FEED',
    teaches: 'What this teaches',
    keep: 'KEEP THIS',
    keepSay: 'Keep this lesson in the folder’s cheat sheets',
    kept: 'Kept. It’s in the folder, under {step}.',
    keptBefore: 'You kept this one already. It’s in the folder, under {step}.',
    noLesson: 'This one is just somebody talking. There’s nothing to keep.',
    repost: 'REPOST',
    repostSay: 'Reposting gets the word around: a few more people follow you, and your next show reaches a little further.',
    reposted: 'You reposted this {when}.',
    repostToast: 'Reposted. {n} more people follow you now.',
    repostToastShow: 'Reposted. {n} more people follow you now, and your next show reaches a little further.',
    filed: 'FILED',
    repostedTag: 'REPOSTED',
    regular: 'regular',
    regularSay: '{name} is one of your regulars.',
    done: 'DONE · BACK TO THE DESK',
    doneSay: 'Done with the feed. Go back to the desk'
  };

  var EMPTY = [];
  var PAPERS = ['white', 'bone', 'canary', 'white', 'blue', 'bone', 'pink', 'green'];

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function Kt() { return SB.UI.Kit; }
  function cal() { return SB.UI.calKit || null; }
  function L(key, ctx) { return SB.text.label('ui.feed.' + key, ctx); }
  function hasL(key) { try { return SB.text.has('ui.feed.' + key); } catch (e) { return false; } }
  function has(key) { try { return SB.text.has('strings.' + key) || SB.text.has(key); } catch (e) { return false; } }
  function word(key, fb) { return has(key) ? SB.text.label(key) : (fb === undefined ? '' : fb); }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'feed', String(e && e.message)); return fb; } }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function feedOk() { return !!(SB.Feed && typeof SB.Feed.list === 'function'); }
  function today(s) { return s && s.clock && num(s.clock.day) ? s.clock.day : 0; }
  /* when a post went up. The posts written on the night of a show carry that night's name ("Thursday night") for as long as it is
   * today or yesterday, so the feed after the show and the phone the next morning say the same word for the same posts
   * (round 3 verify c: "today" on one, "yesterday" on the other). Anything else is today, yesterday or a date. */
  function showNightOf(s, x) {
    var sh = x && x.showId && s && s.shows ? s.shows[x.showId] : null;
    return !!sh && num(sh.day) && sh.day === x.day;
  }
  function whenOf(s, day, x) {
    var d = today(s) - day;
    if (!num(day)) return '';
    if (d <= 1 && showNightOf(s, x)) return L('showNight', { dow: safe(function () { return SB.time.fmt(day, 'dow'); }, '') }).replace(/^\s+/, '');
    if (d <= 0) return L('today');
    if (d === 1) return L('yesterday');
    return safe(function () { return SB.time.fmt(day, 'short'); }, '');
  }
  function likesOf(n) { n = num(n) ? Math.max(0, Math.round(n)) : 0; return n === 1 ? L('like1') : L('likes', { n: n }); }
  /* a quarter hour reads as ¼ HR; the clock's own helper rounds to the half hour */
  function costOf(hours) {
    if (!num(hours) || hours <= 0) return '';
    if (hours < 0.5) return '¼ ' + (SB.Clock && SB.Clock.cost ? String(SB.Clock.cost(1)).replace(/^\S+\s*/, '') : 'HR');
    return SB.Clock && SB.Clock.cost ? SB.Clock.cost(hours) : hours + ' HR';
  }
  function whyOf(r) { return (r && r.why) || (r && r.code ? word('refuse.' + r.code, '') : ''); }
  /* the lesson a key teaches, in plain words (SB.Content.irl; jobs keep theirs in SB.Content.jobs) */
  function lessonText(key) {
    var i = String(key || '').indexOf(':'), kind = String(key).slice(0, i), id = String(key).slice(i + 1), I = SB.Content && SB.Content.irl, c = SB.Content;
    if (i < 0) return '';
    if (kind === 'cause') return I && I.cause && I.cause[id] ? I.cause[id].line || '' : '';
    if (kind === 'settle') return I && I.settle && I.settle[id] ? I.settle[id].line || '' : '';
    if (kind === 'job') return c && c.jobs && c.jobs[id] ? c.jobs[id].why || '' : '';
    return '';
  }
  function stepName(key) {
    var I = SB.Content && SB.Content.irl, st = SB.IRL && SB.IRL.step ? safe(function () { return SB.IRL.step(key); }, null) : null;
    return String((st && I && I.stepLabel && I.stepLabel[st]) || st || '').toUpperCase();
  }
  /* a named regular (SB.Crowd.named, round 3 B6): their entry, or null */
  function regularOf(s, x) {
    if (!x || !x.byId || !s || !SB.Crowd || typeof SB.Crowd.namedOf !== 'function') return null;
    return safe(function () { return SB.Crowd.namedOf(s, x.byId); }, null);
  }
  /* their cut-out from the existing crowd pools, the same one every time (kept on the entry, or the same seeded pick) */
  function regularPic(s, reg, w, ht) {
    var id = reg.cut || (SB.Crowd.cutOf ? safe(function () { return SB.Crowd.cutOf(s, reg.personId); }, null) : null);
    if (!id || !Kt().photo) return null;
    return safe(function () { return Kt().photo({ id: id, w: w, h: ht, paper: 'bone', seed: 'reg:' + reg.personId, cls: 'fd-regpic' }); }, null);
  }
  function clipArt() {
    return h('span', { class: 'fd-clip', aria: { hidden: 'true' },
      html: '<svg viewBox="0 0 16 40" width="16" height="40"><path d="M5 36V9a4.6 4.6 0 0 1 9.2 0v23a3.3 3.3 0 0 1-6.6 0V12" fill="none" stroke="#5b5a55" stroke-width="2.2" stroke-linecap="round"/></svg>' });
  }
  function filedStamp(id) {
    var kt = cal(), t = L('filed');
    return h('span', { class: 'fd-filed', role: 'img', aria: { label: t } },
      kt && kt.stampArt ? kt.pic(140, 52, kt.stampArt(t, 140, 52, 'fd' + id, kt.TONER)) : h('span', { class: 'fd-filed-t', text: t }));
  }

  function feedView(host, params) {
    var p = params || {}, alive = true, openId = null, justFiled = null, readN0 = null, filter = null, showId = p.showId || null, el, timer = null;
    var S0 = SB.UI.game();

    if (S0 && feedOk()) {
      safe(function () { var f = SB.Feed.ensure ? SB.Feed.ensure(S0) : S0.feed; readN0 = f && num(f.readN) ? f.readN : 0; }, null);
      if (!showId) showId = safe(function () { var l = SB.Feed.list(S0, {}).filter(function (x) { return x.showId; }); return l.length ? l[0].showId : null; }, null);
    }
    filter = p.showId ? 'show' : 'all';
    el = h('div', { class: 'fd' + (p.after ? ' is-after' : '') });
    host.appendChild(el);

    /* opening the feed reads it: done once the view is up, through act so it saves */
    if (S0 && feedOk() && typeof SB.Feed.read === 'function' && typeof setTimeout === 'function') {
      timer = setTimeout(function () { timer = null; if (alive) safe(function () { SB.UI.act(function (s) { SB.Feed.read(s); return null; }); }, null); }, 0);
    }

    function posts(s) {
      if (!s || !feedOk()) return [];
      return safe(function () { return SB.Feed.list(s, filter === 'show' && showId ? { showId: showId } : {}) || []; }, []);
    }

    function render() {
      var s = SB.UI.game(), list, kids = [], open = null;
      if (!alive) return;
      SB.UI.clear(el);
      if (openId && s && feedOk()) open = safe(function () { return SB.Feed.get(s, openId); }, null);
      if (!open) openId = null;

      kids.push(h('div', { class: 'fd-top' + (p.phone ? ' is-phone' : '') }, [
        /* inside the phone the tab above already says THE FEED */
        p.phone ? null : Kt().headline(L('title'), { size: 34, tag: 'h2', cls: 'fd-title' }),
        !open && showId ? Kt().tabs({ list: ['show', 'all'].map(function (t) { return { id: t, label: L('tabs.' + t) }; }), value: filter, label: L('filter'),
                                      idPrefix: 'fd-tab-', panel: 'fd-panel', cls: 'fd-tabs', on: function (t) { filter = t; render(); } }) : null
      ]));
      if (open) kids.push(openView(s, open));
      else {
        list = posts(s);
        kids.push(h('div', { class: 'fd-panel', id: 'fd-panel', role: showId ? 'tabpanel' : null, aria: showId ? { labelledby: 'fd-tab-' + filter } : null },
          list.length ? h('ol', { class: 'fd-list' }, list.map(function (x, i) { return h('li', { class: 'fd-li' }, postButton(s, x, i)); }))
                      : Kt().card({ paper: 'white', tape: ['tl'], cls: 'fd-none' }, [h('p', { class: 'kt-type', text: L(filter === 'show' && showId ? 'noneShow' : 'none') })])));
      }
      if (p.after) kids.push(h('div', { class: 'fd-foot' }, [Kt().button({ label: L('done'), say: L('doneSay'), kind: 'primary', fk: 'feed-done', data: { tut: 'feed-done' },
                                                                            on: function () { SB.UI.go('desk'); } })]));
      kids.forEach(function (k) { if (k) el.appendChild(k); });
    }

    /* a post in the list: a torn scrap, pressed to open */
    function postButton(s, x, i) {
      var reg = regularOf(s, x), who = whoMark(s, x, reg), kind = x.kind && hasL('kind.' + x.kind) ? L('kind.' + x.kind) : '', when = whenOf(s, x.day, x), isNew = readN0 !== null && num(x.n) && x.n > readN0,
          filed = x.filed !== null && x.filed !== undefined, say;
      say = L('postSay', { handle: '@' + (x.handle || ''), when: when, body: x.body || '', likes: likesOf(x.likes) }) +
            (reg ? ' ' + L('regularSay', { name: nameOf(s, reg.personId) }) : '') +
            (x.lessonKey ? ' ' + (filed ? L('filedSay') : L('clipSay')) : '');
      return h('button', { type: 'button', class: 'fd-post pz-hl fd-paper--' + PAPERS[i % PAPERS.length] + (x.lessonKey ? ' has-lesson' : '') + (filed ? ' is-filed' : '') + (x.showId ? ' is-show' : ''),
                           style: { '--fd-rot': ((i % 3) - 1) * 0.6 + 'deg' }, aria: { label: say }, data: { fk: 'feed-post-' + x.id, tut: 'feed-post', 'tut-ref': String(x.id) },
                           on: { click: function () { openId = x.id; justFiled = null; render(); focusFirst(); } } }, [
        x.lessonKey ? clipArt() : null,
        h('span', { class: 'fd-head', aria: { hidden: 'true' } }, [
          who,
          h('span', { class: 'fd-handle', text: '@' + (x.handle || '') }),
          reg ? h('span', { class: 'fd-reg', text: L('regular') }) : null,
          kind ? h('span', { class: 'fd-kind', text: kind }) : null,
          h('span', { class: 'fd-when', text: when }),
          isNew ? h('span', { class: 'fd-new', text: L('fresh') }) : null
        ]),
        h('span', { class: 'fd-body', aria: { hidden: 'true' }, text: x.body || '' }),
        h('span', { class: 'fd-meta', aria: { hidden: 'true' } }, [
          h('span', { class: 'fd-likes', text: likesOf(x.likes) }),
          x.reposted !== null && x.reposted !== undefined ? h('span', { class: 'fd-rp', text: L('repostedTag') }) : null,
          filed ? h('span', { class: 'fd-filedtag', text: L('filed') }) : null
        ])
      ]);
    }
    function nameOf(s, pid) { var q = s && s.people ? s.people[pid] : null; return (q && (q.first || q.nick)) || ''; }
    function whoMark(s, x, reg) {
      var C = SB.UI.C, person = x.byId && s && s.people ? s.people[x.byId] : null, band = !person && x.byId && s && s.bands ? s.bands[x.byId] : null, pic;
      if (reg === undefined) reg = regularOf(s, x);
      if (reg && (pic = regularPic(s, reg, 34, 40))) return h('span', { class: 'fd-who fd-who--reg' }, [pic]);
      if (person && C && C.PersonStamp) return h('span', { class: 'fd-who' }, safe(function () { return C.PersonStamp({ person: person, size: 30 }); }, null));
      if (band && C && C.BandMark) return h('span', { class: 'fd-who' }, safe(function () { return C.BandMark({ band: band, size: 30 }); }, null));
      return h('span', { class: 'fd-who fd-ini', text: String(x.handle || '?').charAt(0).toUpperCase() });
    }

    /* an opened post: the post, the lesson and KEEP THIS, the repost */
    function openView(s, x) {
      var filed = x.filed !== null && x.filed !== undefined, lesson = x.lessonKey ? lessonText(x.lessonKey) : '', step = x.lessonKey ? stepName(x.lessonKey) : '', parts = [], can, rp, stamp = null;
      parts.push(Kt().button({ label: L('back'), fk: 'fd-back', cls: 'fd-back', on: function () { openId = null; justFiled = null; render(); focusPost(x.id); } }));
      if (filed) { stamp = filedStamp(x.id); if (justFiled === x.id && SB.Finish) safe(function () { SB.Finish.move(stamp, 'stamp', { cue: 'stamp', cueAt: 83 }); }, null); }
      parts.push(h('article', { class: 'fd-big fd-paper--white' + (x.lessonKey ? ' has-lesson' : '') }, [
        x.lessonKey ? clipArt() : null,
        h('header', { class: 'fd-head' }, [whoMark(s, x), h('span', { class: 'fd-handle', text: '@' + (x.handle || '') }),
          regularOf(s, x) ? h('span', { class: 'fd-reg', text: L('regular') }) : null,
          x.kind && hasL('kind.' + x.kind) && L('kind.' + x.kind) ? h('span', { class: 'fd-kind', text: L('kind.' + x.kind) }) : null,
          h('span', { class: 'fd-when', text: whenOf(s, x.day, x) })]),
        h('p', { class: 'fd-body', text: x.body || '' }),
        h('p', { class: 'fd-meta' }, [h('span', { class: 'fd-likes', text: likesOf(x.likes) })]),
        stamp
      ]));
      if (x.lessonKey) {
        parts.push(Kt().card({ paper: 'kraft', tape: ['tl', 'tr'], rot: -.8, cls: 'fd-lesson', seed: 'fl' + x.id }, [
          Kt().label(L('teaches')),
          h('p', { class: 'fd-lesson-t', text: lesson || L('noLesson') }),
          filed ? h('p', { class: 'fd-where', text: L(justFiled === x.id ? 'kept' : 'keptBefore', { step: step }) })
                : Kt().button({ label: L('keep'), say: L('keepSay'), kind: 'primary', big: 24, fk: 'feed-file', data: { tut: 'feed-file' }, on: function () { keep(x); } })
        ]));
      } else parts.push(h('p', { class: 'kt-pencil fd-nolesson', text: L('noLesson') }));
      if (x.showId && feedOk() && typeof SB.Feed.repost === 'function') {
        if (x.reposted !== null && x.reposted !== undefined) rp = h('p', { class: 'fd-where', text: L('reposted', { when: whenOf(s, x.reposted) }) });
        else {
          can = typeof SB.Feed.canRepost === 'function' ? safe(function () { return SB.Feed.canRepost(s, x.id); }, { ok: true }) : { ok: true };
          rp = h('div', { class: 'fd-rpbox' }, [
            Kt().button({ label: L('repost') + ' · ' + costOf((SB.Config && SB.Config.FEED && SB.Config.FEED.repostHours) || 0.25), fk: 'feed-repost', data: { tut: 'feed-repost' },
                          disabled: !(can && can.ok), why: can && !can.ok ? whyOf(can) : null, on: function () { repost(x); } }),
            can && !can.ok && whyOf(can) ? h('p', { class: 'fd-why', text: whyOf(can) }) : null
          ]);
        }
        parts.push(Kt().card({ paper: 'white', torn: true, rot: .6, cls: 'fd-rp-card', seed: 'rp' + x.id }, [h('p', { class: 'kt-type', text: L('repostSay') }), rp]));
      }
      return h('div', { class: 'fd-open' }, parts);
    }

    function keep(x) {
      var r = SB.UI.act(function (s) { return SB.Feed.file(s, x.id); });
      if (r && r.ok !== false) justFiled = x.id;
      render(); refocus('fd-back');
    }
    function repost(x) {
      var r = SB.UI.act(function (s) { return SB.Feed.repost(s, x.id); }, { say: function (res) {
        var n = res && num(res.followers) ? res.followers : 0;
        return L(res && res.hype > 0 ? 'repostToastShow' : 'repostToast', { n: n });
      } });
      render(); if (r && r.ok === false) refocus('feed-repost'); else refocus('fd-back');
    }
    function refocus(fk) { safe(function () { var b = el.querySelector('[data-fk="' + fk + '"]'); if (b && b.focus) b.focus({ preventScroll: true }); }, null); }
    function focusFirst() { refocus('fd-back'); }
    function focusPost(id) { refocus('feed-post-' + id); }

    render();
    return {
      update: render,
      unmount: function () { alive = false; if (timer) { clearTimeout(timer); timer = null; } }
    };
  }

  SB.UI.feedView = feedView;
  SB.UI.feedWhen = whenOf;                                 // the day word of a post, for the tests
  /* the route is held in the phone: it is the phone's own screen on THE FEED tab (header band, MESSAGES and THE FEED tabs),
     not a bare column. The phone is js/ui/screens/inbox.js; MESSAGES there goes to the inbox route. */
  SB.UI.screen('feed', { rail: null, title: 'ui.feed.title', full: false, mount: function (root, params) {
    var ph = SB.UI.screens && SB.UI.screens.inbox;
    if (ph && typeof ph.mount === 'function') {
      return ph.mount(root, { tab: 'feed', showId: params && params.showId, after: !!(params && params.after), via: 'feed' });
    }
    return feedView(root, params);
  } });
})(SB);
