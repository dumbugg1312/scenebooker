/* Scene Booker — content/events-card.js
 * Spec 15 sections 4 and 5: the words of the show page (SB.Card) and of the trouble that can come after a band says yes.
 * Owner: lane B1.
 *
 * The two kinds of trouble (BILL_BEEF, SOLO_INSTEAD) need things the event language cannot say (a band leaving because of
 * another band, a slot turned into a solo set), so they are not events: SB.Card posts each one as a message and the
 * player answers it through SB.Card.answerTrouble. Nothing is added to SB.Content.events here.
 * Slots: {band} {other} {dow} {date:ord} {room} {amount:money} {plays} {why} {days}. Variants: [a | b] and lists.
 */

SB.Content.eventsCard = SB.Content.card = {

  /* ---------------- a band's no, the plain reasons spec 15 adds ---------------- */
  no: {
    PLAYING_LOTS: {
      KIDS:   ['we already have {n:words} shows around then and we\'re kind of wiped. ask us again in a few weeks?',
               'we have too many shows right now, honestly. we need a break before we burn out'],
      MIDDLE: ['We\'ve been playing a lot lately and we said we\'d take a few weeks off. Ask us again next month.',
               'We already have a few shows around then, so we\'re going to sit this one out.'],
      OLD:    ['We already have {n:words} shows around then. We\'re going to rest up for a bit.',
               'Too many shows already that month. Ask us later in the year.']
    },
    ON_THE_ROAD: {
      KIDS:   ['we might be on the road around then, so we can\'t promise. sorry!'],
      MIDDLE: ['We\'re trying to keep that stretch open for a tour, so we\'ll pass on this one.'],
      OLD:    ['We\'ll probably be out on the road then. Thanks for asking, though.']
    },
    STIFFED: {
      KIDS:   ['honestly we\'re still kind of upset about last time. we\'re going to pass'],
      MIDDLE: ['We\'re going to pass. Last time we didn\'t get what we were told we\'d get, and that still bugs us.'],
      OLD:    ['I don\'t think so. We didn\'t get paid what we agreed on last time.']
    }
  },

  /* ---------------- the reasons under the roster's word (round 3, F27; SB.Bands.yesWords -> why) ----------------
   * One line each, the game's own voice. Slots: {days} (soon / soonWord when the show is tonight or tomorrow; known when
   * the band has worked with the player), {touring} the band at the top of the bill, {want} open / play the middle /
   * close, {asked} opening / in the middle / closing, {n} their shows around then. */
  read: {
    SHORT_NOTICE:  ['The show is [?soon: {soonWord} | ?!soon: {days} days out] (?!known: and they don\'t know you yet).'],
    BILL_MISMATCH: ['They don\'t mix with {touring}.'],
    SLOT:          ['They want to {want}, and you have them {asked}.'],
    PLAYING_LOTS:  ['They have {n} shows around then.'],
    PLAYED_OUT:    ['They\'ll have just played when your show comes around.'],
    STIFFED:       ['You paid them short last time.'],
    ON_THE_ROAD:   ['They\'re out of town a lot.'],
    MONEY:         ['They\'d want more than you\'re offering.'],
    ROOM:          ['They only play all-ages rooms.'],
    PAID_OVER:     ['You paid them over last time.'],
    BILL_FIT:      ['They fit well with {touring}.'],
    ROOM_GOOD:     ['They had a good night in this room.'],
    KNOWS_YOU:     ['They know you by now.']
  },

  upfrontPaid: ['You sent them {amount:money} up front, like they asked. The rest is owed at the end of the night.'],

  /* ---------------- CHECK THEIR SCHEDULE ---------------- */
  sched: {
    FREE:  ['{band} have {dow} the {date:ord} open, and they haven\'t been playing too much lately.'],
    LOTS:  ['{band} are free that night, but they already have {plays} shows around then. They might want a break.'],
    BUSY:  ['{band} already have something on {dow} the {date:ord}. Asking them would be a wasted message.'],
    ROAD:  ['{band} are free that night, but they like to keep time open for touring, so they say no more often.']
  },

  /* ---------------- bad blood ---------------- */
  beef: {
    /* one sentence on why two local bands don't get along; {a} and {b} are the two bands */
    why: [
      '{a} kicked out a member who now plays in {b}, and nobody has gotten over it.',
      '{a} say {b} still owe them for a borrowed amp that got wrecked.',
      'Somebody in {a} dated somebody in {b}, and it ended badly.',
      '{a} think {b} took their spot on a bigger show last year.',
      'There was a fight in the parking lot after a show, and {a} and {b} haven\'t talked since.',
      '{a} posted something mean about {b} online and never took it back.',
      '{a} and {b} used to share a practice space until a rent fight split them up.',
      '{b} talked over {a}\'s whole set at a house show, and {a} remember it.'
    ],
    none:  ['You asked around. Nobody on this bill has a problem with anybody else on it.'],
    found: ['You asked around. {a} and {b} don\'t get along. {why}'],
    empty: ['There\'s nobody on the bill yet to ask about.']
  },

  /* ---------------- trouble after a yes (messages; answered through SB.Card.answerTrouble) ---------------- */
  trouble: {
    BILL_BEEF: {
      subject: ['We can\'t do this one'],
      body: {
        KIDS:   ['hey so we just saw {other} is on the {dow} show. we really can\'t play with them, it\'s a whole thing. sorry, we\'re out'],
        MIDDLE: ['I just saw {other} is on the bill for {dow}. We don\'t play with them, and I should have asked who else was on it. I\'m sorry, but we have to pull out.'],
        OLD:    ['We\'re not going to play with {other}. Sorry to do this to you, but take us off the {dow} show.']
      },
      dropWhy: 'they won\'t play with {other}',
      choices: {
        UNDERSTOOD: { label: 'Tell them you understand',
                      likely: 'They leave the bill and you have a slot to fill.',
                      result: 'You told them no hard feelings. Now there\'s a slot to fill.' }
      }
    },
    SOLO_INSTEAD: {
      subject: ['Something came up for {dow}'],
      body: {
        KIDS:   ['ok so bad news, the rest of the band got called into work {dow}. i could still come play a few songs on acoustic by myself if that works?'],
        MIDDLE: ['Bad news. My bandmates both got called in to work on {dow}, and they can\'t get out of it. I could still play a solo acoustic set if you want. Up to you.'],
        OLD:    ['The rest of the band has to work {dow}. I can come play an acoustic set on my own, or you can find somebody else. Your call.']
      },
      dropWhy: 'the rest of the band had to work',
      choices: {
        TAKE_SOLO:    { label: 'Take the solo set',
                        likely: 'They still play, on their own and acoustic. Fewer of their friends will come.',
                        result: 'They\'ll play a solo acoustic set instead.' },
        FIND_ANOTHER: { label: 'Thank them and find another band',
                        likely: 'They come off the bill, no hard feelings, and you have a slot to fill.',
                        result: 'You thanked them and took them off the bill. There\'s a slot to fill.' }
      }
    },
    DROP_OUT: {
      subject: ['Bad news about {dow}', 'We can\'t make {dow}', 'Really sorry about {dow}'],
      body: {
        KIDS:   ['ugh so our drummer just told us he\'s out of town {dow}. we can\'t do it, i\'m so sorry',
                 'hey so we double booked ourselves {dow} and the other one was first. we have to drop yours, sorry'],
        MIDDLE: ['I hate doing this, but our van\'s in the shop and won\'t be out before {dow}. We have to drop off the show. Sorry.',
                 'Our bass player just quit, so we\'re not playing anywhere for a while. Sorry to leave you a slot short on {dow}.'],
        OLD:    ['Can\'t make {dow} after all. Work changed my schedule. Sorry for the late notice.',
                 'Our singer\'s sick and it isn\'t going to clear up by {dow}. We have to pull out. Sorry.']
      },
      dropWhy: 'they couldn\'t make it',
      choices: {
        UNDERSTOOD: { label: 'Tell them it\'s fine',
                      likely: 'They\'re off the bill and you have a slot to fill.',
                      result: 'You told them not to worry about it. Now there\'s a slot to fill.' }
      }
    }
  },

  /* ---------------- promises ---------------- */
  promise: {
    made:   ['You told {band} you\'d get them on a show soon.'],
    kept:   ['You kept your word to {band}. They noticed.'],
    broken: {
      KIDS:   ['hey, you said you\'d get us on a show a while ago. guess that\'s not happening. no worries i guess'],
      MIDDLE: ['A while back you said you\'d put us on something. I haven\'t heard anything since, so I guess that fell through.'],
      OLD:    ['You told us you\'d book us. That was {days} days ago. We\'ll stop waiting.']
    },
    brokenSubject: ['About that show you mentioned']
  },

  /* ---------------- the math rows: a label, and a plain reason for each way it can go ---------------- */
  factor: {
    MIX: {
      label: 'Who it reaches',
      UP:    ['This bill has something for younger kids, people in their twenties and thirties, and the older crowd.'],
      FLAT:  ['This bill mostly reaches one or two age groups. That\'s fine, but some people will skip it.'],
      DOWN:  ['Every band on this bill pulls the same age group, so everybody else has less reason to come.'],
      unknown: ['You don\'t know enough about who comes to see these bands yet. Seeing them play would tell you.']
    },
    SOUND: {
      label: 'How it sounds together',
      UP:    ['These bands sound good together. Fans of one will probably stay for the others.'],
      FLAT:  ['These bands are a bit of a mix. Some people will come for one band and leave.'],
      DOWN:  ['These bands don\'t fit together well, so a lot of people will only come for one of them.'],
      acoustic: ['An acoustic act on a loud bill feels out of place, though it hurts less when they play first.']
    },
    ORDER: {
      label: 'Running order',
      UP:    ['This is the usual order: smaller locals first, the touring band second to last, and the biggest local band closing.'],
      DOWN:  ['This isn\'t the usual order. People tend to leave after the band they came for, so a big band early loses the room.'],
      FLAT:  ['With one band there\'s no order to worry about.']
    },
    RUB: {
      label: 'Playing with a bigger band',
      UP:    ['{band} will play to a lot of people who came for someone bigger. If the room fills up, they\'ll pick up new fans fast.'],
      FLAT:  ['Nobody on this bill is much bigger than the others, so nobody gets a big boost from it.']
    },
    PROMISE: {
      label: 'Keeping your word',
      UP:    ['You told {band} you\'d book them. Putting them on this keeps that promise.'],
      FLAT:  ['You haven\'t promised anybody on this bill a show.']
    },
    UPFRONT: {
      label: 'Money up front',
      UP:    ['{band} want {amount:money} when they say yes. It comes out of what they\'re owed at the end.'],
      FLAT:  ['Nobody on this bill wants money up front.']
    },
    WORN: {
      label: 'Played out',
      DOWN:  ['{band} have played town a lot lately, so some of their fans will skip this one.'],
      FLAT:  ['Nobody on this bill has played too much lately.']
    },
    INFO: {
      label: 'What the flyer says',
      FLAT:  ['The flyer has everything people need.'],
      none:  ['There\'s no flyer yet. Make sure it has the date, the room, the price, and the times.'],
      ages:  ['The flyer doesn\'t say the age limit, so some underage kids will show up and get turned away.'],
      music: ['The flyer doesn\'t say when the music starts, so the first band will play to fewer people.'],
      doors: ['The flyer doesn\'t say when doors open, so people will drift in later.'],
      price: ['The flyer doesn\'t say the price, so a few people will skip it and a few will leave at the door.'],
      from:  ['The flyer doesn\'t say where the touring band is from, so fewer people will know who they are.'],
      bands: ['The flyer doesn\'t list the bands, so people don\'t know who\'s playing.'],
      venue: ['The flyer doesn\'t say where the show is. It will hardly bring anybody.'],
      date:  ['The flyer doesn\'t say when the show is. It will hardly bring anybody.'],
      rules: ['The flyer doesn\'t ask people to respect the space, so someone is more likely to cause trouble.']
    }
  }
};
