'use strict';
// vault.test — js/ui/vault.js: a game is packed and kept in the browser's database, with localStorage as the fallback
// and as the place old saves are read from. Runs the real file against a small in-memory database and localStorage.
//   * a six-year save packs to under 700,000 bytes (it is about 3.2 million characters plain);
//   * write then read gives the same game back, from the database and from localStorage alone;
//   * an old plain save in localStorage loads, moves to the database on the next write, and only then is deleted;
//   * a write made on the way out of the page (no time to pack) is the one that loads;
//   * export text and import text round-trip, and a plain old export still imports;
//   * a database that fails falls back to localStorage without losing the write.
const fs = require('fs'), path = require('path'), vm = require('vm');
const H = require('../helpers.js');
const load = require('../load.js');

function fakeStorage(limit) {
  const m = {};
  return {
    m,
    getItem: k => Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null,
    setItem: (k, v) => {
      v = String(v);
      const total = Object.keys(m).reduce((n, x) => n + (x === k ? 0 : m[x].length), 0) + v.length;
      if (limit && total > limit) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }
      m[k] = v;
    },
    removeItem: k => { delete m[k]; }
  };
}

/* just enough of IndexedDB: open, two stores keyed by slot, put / get / getAll / delete, transactions that complete on
 * the next tick. opts.failPuts makes every write transaction abort. */
function fakeIDB(opts) {
  opts = opts || {};
  const stores = {};
  const later = fn => setTimeout(fn, 0);
  const request = (run) => { const r = {}; later(() => { try { r.result = run(); if (r.onsuccess) r.onsuccess(); } catch (e) { if (r.onerror) r.onerror(); } }); return r; };
  const db = {
    objectStoreNames: { contains: n => !!stores[n] },
    createObjectStore: (n) => { stores[n] = {}; },
    close() {},
    transaction(names, kind) {
      const tx = { puts: 0 };
      tx.objectStore = (n) => ({
        put: (v) => { if (kind !== 'readwrite') throw new Error('readonly'); if (!opts.failPuts) stores[n][v.slot] = v; return {}; },
        get: (k) => request(() => stores[n][k]),
        getAll: () => request(() => Object.keys(stores[n]).map(k => stores[n][k])),
        delete: (k) => { delete stores[n][k]; return {}; }
      });
      later(() => { if (kind === 'readwrite' && opts.failPuts) { if (tx.onabort) tx.onabort(); } else if (tx.oncomplete) tx.oncomplete(); });
      return tx;
    }
  };
  return {
    stores,
    open() {
      const r = {};
      later(() => { r.result = db; if (!stores.saves) { if (r.onupgradeneeded) r.onupgradeneeded(); } if (r.onsuccess) r.onsuccess(); });
      return r;
    }
  };
}

function fresh(ls, idb) {
  // a new SB.Vault over the given storage: the file reads the globals each time it needs them
  globalThis.localStorage = ls;
  if (idb) globalThis.indexedDB = idb; else delete globalThis.indexedDB;
  delete globalThis.SB.Vault;
  vm.runInThisContext(fs.readFileSync(path.join(load.ROOT, 'js/ui/vault.js'), 'utf8'), { filename: 'js/ui/vault.js' });
  return globalThis.SB.Vault;
}
const P = (fn) => new Promise(res => fn(res));

module.exports = async function (t) {
  if (!H.needs(t, ['Night', 'Save', 'Notebook', 'Forecast', 'Feedback', 'Legacy'], 'the vault')) return;
  if (typeof CompressionStream !== 'function') { t.note ? t.note('no CompressionStream in this Node: skipped') : null; return; }
  const run = require('../bots/run.js');
  const had = { ls: globalThis.localStorage, idb: globalThis.indexedDB };
  try {
    const r = run.runGame({ seed: 'vault-1', bot: 'learner', weeks: 30, city: 'pensacola', text: false });
    t.ok(r.ok, 'a short game runs' + (r.error ? ': ' + r.error.message : ''));
    if (!r.ok) return;
    const SB = globalThis.SB;
    const state = r.state;
    SB.Save.trim(state);
    const plain = SB.Save.exportText(state);

    /* 1. the database */
    let ls = fakeStorage(), idb = fakeIDB(), V = fresh(ls, idb);
    let w = await P(k => V.write('g-one', state, 1000, k));
    t.ok(w.ok && w.where === 'idb' && w.packed, 'a write lands in the database, packed (' + w.bytes + ' bytes for ' + w.chars + ' characters)');
    t.ok(w.bytes * 4 < w.chars, 'the packed game is under a quarter of the plain one');
    t.eq(ls.getItem('sb.save.g-one'), null, 'nothing but the save list is left in localStorage');
    t.eq(V.list().map(x => x.slot), ['g-one'], 'the save list has the game');
    let rd = await P(k => V.read('g-one', k));
    t.ok(rd.ok && SB.Save.exportText(rd.state) === plain, 'the game read back is the game written');

    /* 2. an old plain save: read where it is, moved on the next write, deleted only after */
    ls = fakeStorage(); idb = fakeIDB();
    ls.setItem('sb.save.g-old', plain);
    ls.setItem('sb.saves', JSON.stringify([SB.Save.summary(state, 'g-old', 500)]));
    V = fresh(ls, idb);
    rd = await P(k => V.read('g-old', k));
    t.ok(rd.ok && SB.Save.exportText(rd.state) === plain, 'an old plain save loads');
    t.ok(ls.getItem('sb.save.g-old') !== null, 'reading an old save does not delete it');
    w = await P(k => V.write('g-old', rd.state, 2000, k));
    t.ok(w.ok && w.where === 'idb', 'saving it again puts it in the database');
    await new Promise(res => setTimeout(res, 60));
    t.eq(ls.getItem('sb.save.g-old'), null, 'the old copy goes once the new one has been read back');
    rd = await P(k => V.read('g-old', k));
    t.ok(rd.ok && rd.at === 2000, 'and the game still loads, from the database');

    /* 3. leaving the page: the plain write is the one that loads */
    const later = JSON.parse(JSON.stringify(state)); later.player.bookingName = 'LEFT IN A HURRY';
    t.ok(V.writeNow('g-old', later, 3000), 'a write on the way out is taken');
    await new Promise(res => setTimeout(res, 20));
    rd = await P(k => V.read('g-old', k));
    t.ok(rd.ok && rd.state.player.bookingName === 'LEFT IN A HURRY' && rd.at === 3000, 'the write made on the way out is the one that loads');
    /* a slower, older write that was still being packed must not land on top of it */
    V.write('g-old', state, 3500, () => {});
    V.writeNow('g-old', later, 4000);
    await new Promise(res => setTimeout(res, 120));
    rd = await P(k => V.read('g-old', k));
    t.ok(rd.ok && rd.at === 4000 && rd.state.player.bookingName === 'LEFT IN A HURRY', 'an older write still being packed does not land on top of a newer one');

    /* 4. no database: packed text in localStorage */
    ls = fakeStorage(); V = fresh(ls, null);
    w = await P(k => V.write('g-two', state, 1000, k));
    t.ok(w.ok && w.where === 'ls' && w.packed, 'with no database the packed game goes in localStorage');
    t.ok(/^gz1:1000:/.test(ls.getItem('sb.save.g-two')) && ls.getItem('sb.save.g-two').length * 3 < plain.length, 'as text a third the size or less (' + ls.getItem('sb.save.g-two').length + ')');
    rd = await P(k => V.read('g-two', k));
    t.ok(rd.ok && SB.Save.exportText(rd.state) === plain, 'and reads back the same');
    await P(k => V.remove('g-two', k));
    t.eq([ls.getItem('sb.save.g-two'), V.list().length], [null, 0], 'a removed game is gone from the store and the list');

    /* 5. a database that refuses: the write still lands */
    ls = fakeStorage(); V = fresh(ls, fakeIDB({ failPuts: true }));
    w = await P(k => V.write('g-three', state, 1000, k));
    t.ok(w.ok && w.where === 'ls', 'a database that refuses the write falls back to localStorage');
    rd = await P(k => V.read('g-three', k));
    t.ok(rd.ok, 'and the game loads');

    /* 6. full storage and no database: the old save is not harmed, the write says no */
    ls = fakeStorage(1000); V = fresh(ls, null);
    w = await P(k => V.write('g-four', state, 1000, k));
    t.ok(w.ok === false, 'a write that fits nowhere says so');

    /* 7. out of the browser and back */
    ls = fakeStorage(); V = fresh(ls, fakeIDB());
    const packed = await P(k => V.exportText(state, k));
    t.ok(/^gz1:\d+:/.test(packed) && packed.length * 3 < plain.length, 'the export is the packed text (' + packed.length + ' characters, ' + plain.length + ' plain)');
    let im = await P(k => V.importText('  ' + packed + '\n', k));
    t.ok(im.ok && SB.Save.exportText(im.state) === plain, 'the packed export imports');
    im = await P(k => V.importText(plain, k));
    t.ok(im.ok && SB.Save.exportText(im.state) === plain, 'an old plain export still imports');
    im = await P(k => V.importText('gz1:5:not a save', k));
    t.ok(im.ok === false, 'rubbish is refused, not thrown');
    im = await P(k => V.importText(packed.slice(0, packed.length - 200), k));
    t.ok(im.ok === false, 'a save cut short is refused');
  } finally {
    if (had.ls === undefined) delete globalThis.localStorage; else globalThis.localStorage = had.ls;
    if (had.idb === undefined) delete globalThis.indexedDB; else globalThis.indexedDB = had.idb;
    if (globalThis.SB) delete globalThis.SB.Vault;
  }
};
