'use strict';
// pasteup.test — the paste-up flyer sheet's model (design/spec/15-show-flow.md section 6, js/art/pasteup.js):
//   * needs / scraps: only the facts this show needs (ages at a 21+ bar, where they're from with a touring band, a
//     house line at a house show), each worded and ready for the tray;
//   * info: a fact counts when a readable piece carries it (big enough, on the sheet, not buried), free words included;
//   * autoLayout: every needed fact lands on the sheet, readable, and no text box touches another, for every arrangement;
//   * hitTest finds the top piece.
const fs = require('fs'), path = require('path'), vm = require('vm');
const H = require('../helpers.js');

module.exports = function (t) {
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  if (typeof global.SB === 'undefined') global.SB = SB;
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../js/art/pasteup.js'), 'utf8'), { filename: 'js/art/pasteup.js' });
  const P = global.SB.Pasteup;
  t.ok(!!P, 'SB.Pasteup loads');
  if (!P) return;

  const bar = {
    seed: 'pu-bar', presenter: 'Back Gate Shows',
    billing: [{ name: 'Slow Death', home: 'Atlanta, GA', touring: true, genre: 'hardcore', family: 'FAST' },
              { name: 'Gulf Rot', home: 'Pensacola', touring: false, genre: 'punk', family: 'FAST' },
              { name: 'The Mullet Kings', home: 'Pensacola', touring: false, genre: 'garage', family: 'GARAGE' }],
    date: { dow: 'FRI', mon: 'NOV', d: 14 }, doors: '7', times: ['7:30', '8:15', '9'],
    room: { name: 'The Handlebar', kind: 'BAR', address: null }, price: { text: '$10' }, ages: '21', agesText: '21+',
    families: { FAST: 0.75, GARAGE: 0.25 }
  };
  const house = {
    seed: 'pu-house', presenter: 'Back Gate Shows',
    billing: [{ name: 'Gulf Rot', home: 'Pensacola', touring: false, genre: 'punk', family: 'FAST' },
              { name: 'Porch Light', home: 'Pensacola', touring: false, genre: 'emo', family: 'EMO' }],
    date: { dow: 'SAT', mon: 'DEC', d: 6 }, doors: '7', times: ['8', '8:45'],
    room: { name: 'The Yellow House', kind: 'HOUSE', address: 'ask a punk for the address' },
    price: { text: '$5–10', noOneTurned: true }, ages: 'ALL', agesText: 'ALL AGES', families: { FAST: 0.5, EMO: 0.5 }
  };

  /* ---- the sheet the craft mat opens on (round 4 recheck R3) ---- */
  {
    const fresh = P.openSheet(null, false, bar, 'goldenrod', 'toner');
    t.ok(fresh.pieces.length === 0 && fresh.paper === 'goldenrod', 'no flyer made yet: the mat opens on an empty sheet');
    const made = P.openSheet(null, true, bar, 'goldenrod', 'toner'), inf = P.info(made, null, bar);
    t.ok(made.pieces.length > 0 && P.needs(bar).every(k => inf[k]), 'a flyer made from the to-do list (no saved sheet): the mat opens on the laid-out sheet, every fact on it');
    const kept = P.openSheet(P.autoLayout(P.empty('copyWhite', 'toner'), bar, 1), true, bar, 'goldenrod', 'toner');
    t.eq(kept.paper, 'copyWhite', 'a saved sheet is kept as it was');
  }

  /* ---- what each show needs ---- */
  t.eq(P.needs(bar), ['bands', 'from', 'venue', 'date', 'doors', 'music', 'price', 'ages'], 'a touring show at a 21+ bar: from and ages, no house line');
  t.eq(P.needs(house), ['bands', 'venue', 'date', 'doors', 'music', 'price', 'rules'], 'a local house show: the house line, no ages, no from');

  const sb = P.scraps(bar, null), byKey = k => sb.filter(s => s.key === k)[0];
  t.ok(byKey('bands') && byKey('bands').text === 'SLOW DEATH\nGULF ROT\nTHE MULLET KINGS', 'the bill as one stack, headliner first');
  t.ok(byKey('band0') && byKey('band2') && byKey('band1').band === 1, 'one scrap per band too');
  t.eq(byKey('from0') && byKey('from0').text, 'SLOW DEATH, FROM ATLANTA, GA', 'the touring band is named, then where it is from');
  t.eq(byKey('ages') && byKey('ages').text, '21+', 'the ages scrap at a 21+ room');
  t.ok(byKey('ages').needed, 'ages needed at the bar');
  t.eq(byKey('doors').text, 'DOORS 7', 'doors worded');
  t.eq(byKey('music').text, 'MUSIC 7:30', 'music at the first set');
  t.eq(byKey('date').text, 'FRI NOV 14', 'the date');
  t.ok(!sb.some(s => s.role === 'rules' && s.needed), 'no house line needed at a bar');

  const sh = P.scraps(house, null), hk = k => sh.filter(s => s.key === k)[0];
  t.ok(hk('rules0') && hk('rules0').needed && hk('rules0').text === 'RESPECT THE SPACE', 'a house line, needed, "respect the space" first');
  t.ok(sh.filter(s => s.role === 'rules').length >= 4, 'three or four stock house lines to pick from');
  t.ok(!sh.some(s => s.role === 'from'), 'no from scrap without a touring band');
  t.ok(hk('allAges') && !hk('allAges').needed, 'ALL AGES offered, not needed');
  t.ok(/NO ONE TURNED AWAY/.test(hk('price').text), 'a sliding price says no one is turned away');
  t.ok(/ASK A PUNK/.test(hk('venue').text), 'the house address line rides with the venue');

  /* ---- info ---- */
  const none = P.info(P.empty(), null, bar);
  t.ok(P.FACTS.every(k => none[k] === false), 'an empty sheet carries nothing');

  function noTouch(paste) {
    const T = paste.pieces.filter(p => p.type === 'text').map(p => ({ p, a: P.aabb(p) }));
    const bad = [];
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i].a, b = T[j].a;
      if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) bad.push(T[i].p.text + ' / ' + T[j].p.text);
    }
    return bad;
  }
  function fullyCovered(paste) {
    const out = [];
    paste.pieces.forEach((p, i) => { if (p.type === 'text' && P.coverage(paste, i).covered >= 1) out.push(p.text); });
    return out;
  }
  [bar, house].forEach(spec => {
    for (let n = 0; n < 8; n++) {
      const lay = P.autoLayout(P.empty('goldenrod', 'toner'), spec, n), inf = P.info(lay, null, spec), what = spec.room.kind + ' layout ' + n;
      t.eq(P.needs(spec).filter(k => !inf[k]), [], what + ': every needed fact is on it and readable');
      t.eq(noTouch(lay), [], what + ': no text box touches another');
      t.eq(fullyCovered(lay), [], what + ': no text fully covers another');
      t.ok(lay.pieces.filter(p => p.type === 'text').every(p => { const a = P.aabb(p); return a.x0 >= 0 && a.y0 >= 0 && a.x1 <= P.W && a.y1 <= P.H; }), what + ': all of it on the sheet');
      t.eq(lay.paper, 'goldenrod', what + ': keeps the paper');
    }
  });
  /* G38: LAY IT OUT FOR ME never prints a sheet its own checklist faults: over 40 seeds, every paper, and an ink that does not show
     on the paper, every needed fact is on it and can be read (a long "from" line wraps instead of shrinking; a bad ink is swapped) */
  {
    const papers = ['copyWhite', 'newsprint', 'goldenrod', 'pastelPink', 'pastelBlue', 'pastelGreen', 'kraft', 'cardboard', 'blackStock'];
    const nm = ['Slow Death', 'Hollow Pine Revival', 'X', 'Mildred And The Lost Weekend', 'Gulf', 'Four Hundred Hungry Ghosts Of The Gulf Coast'];
    const hm = ['Atlanta, GA', 'Mobile, AL', 'New Orleans, LA', 'Gainesville, FL', 'Tuscaloosa, AL', 'Winston-Salem, North Carolina'];
    const bad = [];
    let ran = 0;
    papers.forEach(paper => ['toner', 'fluorYellow', 'copyGray'].forEach(ink => {
      for (let i = 0; i < 40; i++) {
        const sp = JSON.parse(JSON.stringify(bar));
        sp.seed = 'pu-' + i; sp.billing[0].name = nm[i % 6]; sp.billing[0].home = hm[(i * 7) % 6];
        if (i % 3 === 0) sp.billing.push({ name: 'Fourth Slot Band', home: 'Pensacola', touring: false, genre: 'punk', family: 'FAST' });
        if (i % 4 === 0) { sp.room = { name: 'The Yellow House', kind: 'HOUSE', address: 'ask a punk for the address' }; sp.ages = 'ALL'; sp.agesText = 'ALL AGES'; }
        const l2 = P.autoLayout(P.empty(paper, ink), sp, i % 3), inf2 = P.info(l2, null, sp), miss = P.needs(sp).filter(k => !inf2[k]);
        ran++;
        if (miss.length) bad.push(paper + '/' + ink + '/' + i + ': ' + miss.join(','));
        if (!P.inks(l2).ok) bad.push(paper + '/' + ink + '/' + i + ': ink does not show');
      }
    }));
    t.eq(bad.slice(0, 5), [], 'LAY IT OUT FOR ME: no fact missing or unreadable over ' + ran + ' sheets (every paper, 40 seeds, three inks)');
    const longFrom = Object.assign({}, bar, { billing: [Object.assign({}, bar.billing[0], { name: nm[5], home: hm[5] })].concat(bar.billing.slice(1)) });
    const lf = P.autoLayout(P.empty('copyWhite', 'toner'), longFrom, 0).pieces.filter(p => p.role === 'from')[0];
    t.ok(lf && lf.size >= P.MIN_READ && /\n/.test(lf.text), 'a long "from" line goes onto two lines and stays readable (size ' + (lf && lf.size) + ')');
    t.eq(P.autoLayout(P.empty('copyWhite', 'fluorYellow'), bar, 0).ink, 'toner', 'an ink that does not show on the paper is swapped for one that does');
    t.eq(P.autoLayout(P.empty('copyWhite', 'ballpointBlue'), bar, 0).ink, 'ballpointBlue', 'an ink that shows is kept');
  }
  const a0 = JSON.stringify(P.autoLayout(P.empty(), bar, 0).pieces.map(p => [p.x, p.y, p.size])), a1 = JSON.stringify(P.autoLayout(P.empty(), bar, 1).pieces.map(p => [p.x, p.y, p.size]));
  t.ok(a0 !== a1, 'pressing again gives another arrangement');

  /* the player's own words survive a re-layout */
  const mine = P.empty();
  P.add(mine, P.piece({ role: 'free', text: 'BRING A FRIEND' }, bar), null);
  t.ok(P.autoLayout(mine, bar, 2).pieces.some(p => p.role === 'free' && p.text === 'BRING A FRIEND'), 'free words kept by LAY IT OUT FOR ME');

  /* taking a fact off, burying it, or making it tiny loses it */
  const lay = P.autoLayout(P.empty(), bar, 0);
  const noDate = JSON.parse(JSON.stringify(lay)); noDate.pieces = noDate.pieces.filter(p => p.role !== 'date');
  t.eq(P.info(noDate, null, bar).date, false, 'no date piece: date missing');
  const buried = JSON.parse(JSON.stringify(lay)), d = buried.pieces.filter(p => p.role === 'date')[0];
  buried.pieces.push({ id: 'zz', type: 'shape', style: 'block', size: 900, x: d.x, y: d.y, rot: 0 });
  t.eq(P.info(buried, null, bar).date, false, 'a block pasted over the date: date missing');
  const tiny = JSON.parse(JSON.stringify(lay)); tiny.pieces.filter(p => p.role === 'price')[0].size = 8;
  t.eq(P.info(tiny, null, bar).price, false, 'price lettered too small to read: missing');
  const off = JSON.parse(JSON.stringify(lay)); off.pieces.filter(p => p.role === 'venue')[0].x = -400;
  t.eq(P.info(off, null, bar).venue, false, 'venue slid off the sheet: missing');
  const taped = JSON.parse(JSON.stringify(lay)), v = taped.pieces.filter(p => p.role === 'venue')[0];
  taped.pieces.push({ id: 'tt', type: 'tape', w: 900, size: 160, x: v.x, y: v.y, rot: 0 });
  t.eq(P.info(taped, null, bar).venue, true, 'tape is see-through: venue still reads');

  /* bands one scrap each: all of them, or the fact is not there */
  const per = P.empty();
  [0, 1].forEach(i => P.add(per, P.piece(sb.filter(s => s.key === 'band' + i)[0], bar), null));
  t.eq(P.info(per, null, bar).bands, false, 'two of three bands: the bands fact is not there');
  P.add(per, P.piece(sb.filter(s => s.key === 'band2')[0], bar), null);
  t.eq(P.info(per, null, bar).bands, true, 'all three bands: there');

  /* free words that say the fact count */
  const fw = P.empty();
  P.add(fw, P.piece({ role: 'free', text: 'doors at 7, music at 8' }, bar), null);
  const fi = P.info(fw, null, bar);
  t.ok(fi.doors && fi.music, 'a free scrap that says doors and music carries both');

  /* black stock with toner prints in white ink, and still reads */
  t.ok(P.inks({ paper: 'blackStock', ink: 'toner' }).ok, 'black stock: a dark ink becomes white and reads');
  t.ok(!P.inkOk('fluorYellow', 'copyWhite'), 'highlighter on white copy paper does not read');

  /* hitTest: the top piece */
  const ht = P.empty();
  const pa = P.add(ht, P.piece({ role: 'free', text: 'UNDER' }, bar), { x: 400, y: 500 });
  const pb = P.add(ht, P.piece({ role: 'free', text: 'OVER' }, bar), { x: 400, y: 500 });
  t.eq(P.hitTest(ht, 400, 500), pb.id, 'hitTest finds the top piece');
  t.eq(P.hitTest(ht, 10, 10), null, 'nothing at an empty corner');
  t.ok(pa.id !== pb.id, 'every piece its own id');

  /* clean keeps a sheet in bounds */
  const cl = P.clean({ paper: 'nope', ink: 'toner', pieces: [{ type: 'text', text: 'X', size: 9999, x: 1e6, y: 3, rot: 5000, style: 'weird' }, { type: 'bad' }] });
  t.eq(cl.paper, 'copyWhite', 'clean: an unknown paper becomes copy white');
  t.eq(cl.pieces.length, 1, 'clean: an unknown piece is dropped');
  t.ok(cl.pieces[0].size <= 420 && cl.pieces[0].x <= P.W + 200 && cl.pieces[0].style === 'marker', 'clean: numbers held in range, look known');

  /* ---- the engine side: Jobs.setFlyer keeps the sheet and its facts, Jobs.flyerSpec carries the sheet ---- */
  if (!H.needs(t, ['Game', 'Shows', 'Jobs', 'Bands', 'Rooms', 'Week'], 'the sheet in the engine')) return;
  H.section(t, 'setFlyer stores the sheet and its facts', () => {
    const s = H.newGame(SB, { seed: 'pu-engine', tutorial: false });
    const r = SB.Shows.create(s, { own: true, day: s.clock.day + 14 });
    const show = s.shows[r.showId];
    const rooms = Object.keys(s.rooms).map(k => s.rooms[k]);
    show.roomId = (rooms.filter(x => x.kind === 'BAR')[0] || rooms[0]).id; show.status = 'CONFIRMED'; show.confirmedDay = s.clock.day;
    show.bill.slots = SB.Bands.list(s, { local: true, active: true }).slice(0, 2).map(b => ({ bandId: typeof b === 'string' ? b : b.id, role: 'LOCAL', minutes: 30, pay: 'FREE', fee: 0, askId: null, confirmed: true }));
    SB.Jobs.ensure(s, show.id);
    const spec = SB.Jobs.flyerSpec(s, show.id);
    t.eq(spec.paste, null, 'no sheet yet: the spec has none');
    const sheet = P.autoLayout(P.empty('pastelPink', 'toner'), spec, 0);
    const inf = P.info(sheet, show, spec); inf.price = false;
    const ok = SB.Jobs.setFlyer(s, show.id, null, null, { paste: sheet, info: inf });
    t.ok(ok && ok.ok !== false, 'setFlyer takes the sheet');
    t.eq(show.flyer.paste.paper, 'pastelPink', 'the sheet is kept on the show');
    t.eq(show.flyer.info.price, false, 'and its facts');
    t.eq(SB.Jobs.flyerSpec(s, show.id).paste.pieces.length, sheet.pieces.length, 'flyerSpec carries the sheet, so every flyer drawing shows it');
    if (SB.Card && SB.Card.info) t.ok(SB.Card.info(s, show.id).missing.indexOf('price') >= 0, 'Card.info reads the missing price');
    SB.Jobs.setFlyer(s, show.id, null, null, { paste: null, info: { bands: true, doors: false } });
    t.ok(!show.flyer.paste, 'a rolled flyer takes the sheet off');
    t.eq(show.flyer.info.doors, false, 'and keeps what its switches turned off');
    t.eq(show.flyer.info.venue, true, 'everything else counts as on it');
    SB.Jobs.setFlyer(s, show.id, null, null);
    t.eq(show.flyer.info.doors, false, 'an old caller without extra leaves the facts alone');
  });

  H.section(t, 'loose ends: one PRESENTS, the show\'s doors time, the touring band by name', () => {
    const pres = sp => P.scraps(sp, null).filter(x => x.key === 'presenter')[0];
    t.eq(pres(bar).text, 'BACK GATE SHOWS PRESENTS', 'a plain booking name gets PRESENTS');
    const already = pres(Object.assign({}, bar, { presenter: 'Back Gate Presents' }));
    t.eq(already.text, 'BACK GATE PRESENTS', 'a booking name that already ends in Presents gets one PRESENTS');
    t.eq(pres(Object.assign({}, bar, { presenter: 'Back Gate presents' })).text.match(/PRESENTS/g).length, 1, 'any case, still one');
    // the doors time is the show's own (the field the night reads)
    const noDoors = Object.assign({}, bar, { doors: null });
    t.eq(P.scraps(noDoors, null).filter(x => x.key === 'doors')[0].text, 'DOORS 7', 'no show and no doors: the plain fallback');
    const show6 = { bill: { doors: 18 * 60 } };
    t.eq(P.scraps(noDoors, show6).filter(x => x.key === 'doors')[0].text, 'DOORS ' + SB.time.clock(18 * 60), 'the doors time comes from the show');
    t.eq(P.scraps(bar, show6).filter(x => x.key === 'doors')[0].text, 'DOORS ' + SB.time.clock(18 * 60), 'and wins over the spec');
    // one touring band: the piece names it
    const one = P.scraps(bar, null).filter(x => x.role === 'from');
    t.eq(one.length, 1, 'one from piece for one touring band');
    t.ok(/^SLOW DEATH, FROM ATLANTA, GA$/.test(one[0].text), 'it reads "{band}, FROM {home}"');
  });
};

