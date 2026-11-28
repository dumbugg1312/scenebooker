/* Scene Booker — content/vet.js
 * SB.Content.vet (spec 15 sections 2 and 3): the words for vetting a band, for what it finds, and for asking rooms
 * about dates on the phone. Owner: lane A. Data only: one assignment, no functions.
 *
 * buttons.<CHECK>       the phone's button for each check (LISTEN, PAGE, AROUND) and for the choices after bad news.
 * result.<CHECK>        what a check turned up when there was nothing wrong. Slots: band, home, genrePlain.
 * truth.<KEY>           the honest truth about a clean band, added after a result. Slots: band, says, home.
 * flags.<KIND>          what was found about a bad band, one or two plain sentences. Slots: band, home.
 * around.*              the ask-around text going out, and the answer that comes back the next morning.
 * refuse.*              the sentences for the gate. Slots: band.
 * warned                after telling the other bookers. Slots: band.
 * rooms.*               asking rooms about dates (section 3). Slots: room, host, nights, terms, needs, night.
 */
SB.Content.vet = {
  buttons: {
    LISTEN: 'LISTEN · ½ HR',
    PAGE: 'LOOK AT THEIR PAGE · ½ HR',
    AROUND: 'ASK AROUND · ½ HR',
    PASS: 'PASS',
    WARN: 'TELL THE OTHER BOOKERS · ½ HR',
    ANYWAY: 'BOOK THEM ANYWAY'
  },

  result: {
    LISTEN: [
      'You put their record on. It\'s {genrePlain}, and nothing in the words gave you pause.',
      'You listened to a few songs. It\'s {genrePlain}, and the lyrics are about the usual things.'
    ],
    PAGE: [
      'You went through their page and their old flyers. They play with decent bands, and the way they talk to people is fine.',
      'Their page is mostly flyers and van photos. The bands they\'ve played with are ones you\'d book.'
    ],
    AROUND: [
      'Nobody you asked had anything bad to say about {band}.',
      'The people you asked either liked {band} or had never heard of them. Nobody had a story.'
    ]
  },

  truth: {
    DRAWS_LESS: 'From the photos, they draw less than they say. Plan on a smaller crowd than {says}.',
    SLOW: 'Someone mentioned they\'re slow to answer messages, so give yourself extra time.',
    KNOWN_HERE: 'A few people here know their songs.'
  },

  flags: {
    HATE: [
      'Their old flyers have symbols on them that people here know as white power signs. The singer\'s posts say the rest.',
      'Two of their songs make fun of gay people, and the comments under them are worse. They mean it.'
    ],
    CREEP: [
      'Two people from {home} say their singer goes after girls at shows who are way too young. One of them booked them last year.',
      'A friend in {home} says the guitarist won\'t leave young girls alone at shows, and the band knows it.'
    ],
    VIOLENT: [
      'Their last show in {home} ended with the singer punching a kid in the crowd. There\'s video of it.',
      'A booker in {home} says their drummer started a fight with the door person and broke someone\'s nose.'
    ],
    THIEF: [
      'A house in {home} says they left with the money box and a borrowed amp, and never answered after.',
      'Two bookers say they took the door money before the other bands got paid.'
    ]
  },

  found: 'You found something about {band}.',

  around: {
    sent: [
      'You texted a few people who\'d know about {band}. Somebody will get back to you by morning.',
      'You asked around about {band}. The answers should come in by tomorrow morning.'
    ],
    subject: 'About {band}',
    from: 'A friend'
  },

  refuse: {
    NOT_VETTED: 'You haven\'t checked out {band} yet. Listen to them, look at their page and ask around first.',
    WAITING: 'You\'re still waiting to hear back about {band}.',
    FLAGGED: 'You found something bad about {band}. Pass, or say you\'ll book them anyway.',
    KNOWN: 'You already know {band}.',
    DONE: 'You already did that.',
    NO_FLAG: 'There\'s nothing to tell anyone about {band}.',
    WARNED: 'You already told the other bookers about {band}.'
  },

  warned: [
    'You told the other bookers in town what you found about {band}. They won\'t be booking them either.',
    'You passed the word about {band} to the people who book shows here. Nobody\'s putting them on.'
  ],

  rooms: {
    compose: 'Do you have any of these nights open: {nights}?',
    offer: [
      'I\'ve got {nights} open. It\'s {terms}.(?needs:  Before it\'s yours I need {needs}.) Let me know in the next few days.',
      'I have {nights} open. Here\'s what it costs: {terms}.(?needs:  I\'ll need {needs} first.) Tell me soon, I can\'t hold it forever.'
    ],
    free: 'it doesn\'t cost anything',
    none: [
      'Sorry, those nights are all taken here.',
      'We\'re booked on all of those. Try me with other dates.'
    ],
    took: 'You took {night} at {room}. It\'s booked.',
    held: 'You took {night} at {room}. They\'re keeping it for you until you have what they asked for.',
    gone: 'Somebody else took {night} at {room} before you got back to them.',
    passed: 'You told {room} you\'ll pass on those dates.',
    cal: { OPEN: 'open', TAKEN: 'taken', YOURS: 'yours' },
    warning: {
      INCIDENTS: 'There was trouble at a show here not long ago. The owner hasn\'t forgotten it.',
      STANDING: 'People in town don\'t think much of this place right now.'
    },
    refuse: {
      CLOSED: '{room} has closed.',
      SOON: 'That\'s too soon. A show needs at least {days} days to come together.',
      NO_DAYS: 'Pick at least one night to ask about.',
      ASKED: 'You already asked {room} about this show.',
      NO_OFFER: 'That night isn\'t on offer from {room} anymore.',
      BOOKED: 'This show already has a room.',
      NO_ROOM: 'Book a room first. Then you can tell the band it\'s on.'
    }
  }
};
