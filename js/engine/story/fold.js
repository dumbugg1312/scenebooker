(function (SB) {
  'use strict';
  /* Scene Booker — engine/story/fold.js
   * Folds the add-on content files of spec 15 into the tables the engine already reads, once, right after the content
   * loads. A content file is one data assignment (test/unit/scope.test.js), so the adding happens here:
   *   SB.Content.eventsNight   -> appended to SB.Content.events
   *   SB.Content.flowFeedback  -> feedback.flyerFacts, feedback.comments.FLYER_INFO, feedback.posts.cause.FLYER_INFO,
   *                               notebook.cause.FLYER_INFO
   */
  var CT = SB.Content || {}, F = CT.flowFeedback, fb = CT.feedback, nb = CT.notebook, more = CT.eventsNight, have = {}, i;
  if (Array.isArray(more) && Array.isArray(CT.events)) {
    for (i = 0; i < CT.events.length; i++) have[CT.events[i].id] = true;
    CT.events = CT.events.concat(more.filter(function (e) { return e && !have[e.id]; }));
  }
  if (F && fb) {
    if (F.flyerFacts && !fb.flyerFacts) fb.flyerFacts = F.flyerFacts;
    if (F.comments && fb.comments && !fb.comments[F.cause]) fb.comments[F.cause] = F.comments;
    if (F.posts && fb.posts && fb.posts.cause && !fb.posts.cause[F.cause]) fb.posts.cause[F.cause] = F.posts;
  }
  if (F && F.notebook && nb && nb.cause && !nb.cause[F.cause]) nb.cause[F.cause] = F.notebook;
})(SB);
