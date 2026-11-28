/* Scene Booker — ui/screens/people.js
 * The people screen (`people`) is retired as a place to go (design/spec/15-show-flow.md section 14.2). What is left
 * here is a person's photo, used anywhere a person is shown (the show page's crew, a room's owner):
 * SB.UI.portrait(id, w, h): a cut-out photo picked from the person's id, so the same person always looks the same.
 */
(function (SB) {
  'use strict';

  /* ---------------- portraits: cut-out photos only, picked from the person's id ---------------- */
  var FACES = ['singer-01', 'singer-02', 'singer-03', 'singer-04', 'singer-05', 'singer-06', 'singer-07', 'singer-08', 'singer-09', 'singer-10',
               'guitar-01', 'guitar-02', 'guitar-03', 'guitar-04', 'guitar-05', 'guitar-06', 'bass-01', 'bass-02', 'bass-03', 'bass-04', 'bass-05',
               'stand-01', 'stand-02', 'stand-03', 'back-01', 'back-02', 'back-03', 'back-04'];
  var PAPERS = ['canary', 'pink', 'blue', 'green', 'salmon', 'lilac', 'goldenrod'];
  function hash(str) { var n = 7, i; str = String(str); for (i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) % 1000003; return n; }
  function portrait(id, i, w, hh) {
    var n = hash(id), ids = [FACES[n % FACES.length]];
    if (!SB.UI.Kit || !SB.UI.Kit.photo) return null;
    return SB.UI.Kit.photo({ ids: ids, w: w || 170, h: hh || 112, paper: PAPERS[(n >> 3) % PAPERS.length], tape: ['top'], rot: ((n % 5) - 2) * 0.6, seed: 'pp' + id, cls: 'pp-portrait', flip: n % 2 === 1 });
  }
  /* the same person's photo anywhere else (the show card's crew, a room's owner): SB.UI.portrait(id, w, h) (user
     2026-11-24: the drawn faces there "do not fit anywhere"; people are cut-out photos) */
  SB.UI.portrait = function (id, w, hh) { return portrait(id, 0, w, hh); };
})(SB);
