/* Scene Booker — content/events-night.js
 * More night events, added to SB.Content.events (spec 15 section 8). Owner: lane D.
 * The calls you make while you sit at the door: the night running long, bands late or difficult, people short on the door,
 * somebody not respecting the space. Same shape as js/content/events.js. An option's `vibe` (CALL_OUT, QUIET, LET_GO) is
 * read by SB.Director.resolve and moves state.player.vibe (C.NIGHT_FLOW.vibe).
 * `calm: true` marks the easy ones (round 3, B4 a): the walked-through first show draws its two or three calls from these
 * and from the calm stops the director raises itself (DOORS, DOORS_FULL, COUNT). Nothing with cops, theft or a fight is calm.
 * TURNED_AWAY only comes up when the flyer left the ages off on an 18+ or 21+ night, and DISRESPECT is likelier when a
 * house or DIY room's flyer had no house line: both rules live in SB.Director (nightAllowed, nightChance).
 */
SB.Content.eventsNight = [

  {
    id: 'FIVE_MINUTES',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0, calm: true,
    bind: ['show', 'closer'],
    if: {},
    at: 'CHANGEOVER',
    risk: { base: 0.3 },
    telegraph: null, replaces: null,
    title: 'Five minutes',
    body: '{t}. The last band is off and their gear is still on the floor. The next band is out by the van, and nobody has told them they\'re up.',
    options: [
      { id: 'TELL_THEM', label: 'Go out and tell them they\'re on in five', likely: 'They hustle, the night stays on time, and somebody grumbles about not finishing their cigarette.',
        effects: [{ op: 'NOTHING' }],
        result: 'You told them five minutes. They were plugged in and playing in about eight, which is on time for a show like this.' },
      { id: 'HELP_CARRY', label: 'Help carry gear so it goes faster', likely: 'You\'re off the door for a few minutes, but the band sees you pitch in.',
        effects: [{ op: 'SHOW_MOD', key: 'doorLeak', v: 0.02 }, { op: 'TRUST', who: '$closer', d: 1 }],
        result: 'You grabbed a cab and a snare and the changeover took no time at all. A couple of people walked in while the door was empty.' },
      { id: 'LET_IT_RIDE', label: 'Let it take as long as it takes', likely: 'Nobody gets rushed, and everything after this runs about ten minutes late.',
        effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 10 }],
        result: 'You let them take their time. The next band started ten minutes late and the rest of the night slid with it.' }
    ]
  },

  {
    id: 'RUNNING_LONG',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0, calm: true,
    bind: ['show', 'opener', 'closer'],
    if: { bands: [2, 9] },
    at: 'SET:PEAK',
    risk: { base: 0.15 },
    telegraph: null, replaces: null,
    title: 'Past their time',
    body: '{t}. {opener} was supposed to be done ten minutes ago and they just started another song. {closer} is standing by the side of the stage with their guitar on.',
    options: [
      { id: 'GIVE_SIGN', label: 'Catch their eye and give them the last-song sign', likely: 'They wrap it up, the night stays on track, and they might be a little sore about it.',
        effects: [{ op: 'TRUST', who: '$opener', d: -1 }],
        result: 'You held up one finger from the back. They nodded, played one more, and got off.' },
      { id: 'LET_THEM', label: 'Let them play it out', likely: 'The room is into it, but the rest of the night runs late.',
        effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 12 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
        result: 'You let them go. They played three more and the room loved it. Everything after that ran late.' },
      { id: 'TRIM_LAST', label: 'Let them finish and ask {closer} to drop a song', likely: 'The opener gets their moment, and {closer} isn\'t thrilled about playing shorter.',
        effects: [{ op: 'CUT_SET', who: '$closer', minutes: 5 }, { op: 'TRUST', who: '$closer', d: -1 }],
        result: '{closer} said fine and cut a song from the set list. They didn\'t look happy about it.' }
    ]
  },

  {
    id: 'BAND_LATE',
    when: 'NIGHT', tier: 'REAL', weight: 1, cooldown: 0,
    bind: ['show', 'band'],
    if: {},
    at: 'DOORS',
    risk: { base: 0.08 },
    telegraph: null, replaces: null,
    title: 'A band isn\'t here yet',
    body: '{t}. Doors are open and {band} still isn\'t here. You\'ve texted twice. The last thing they sent was "on our way" about an hour ago.',
    options: [
      { id: 'MOVE_THEM_LATER', label: 'Start with whoever is here and slide them later', likely: 'The night starts on time. If they show up, they play later than they wanted to.',
        effects: [{ op: 'TRUST', who: '$band', d: -1 }],
        result: 'You started with who was there. {band} rolled in during the second set, apologizing to everybody.' },
      { id: 'HOLD', label: 'Hold the start until they get here', likely: 'The room fills in while you wait, but every set after runs about fifteen minutes late.',
        effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 15 }, { op: 'SHOW_MOD', key: 'set1Presence', v: true }],
        result: 'You held it. {band} showed up twenty minutes later and went straight to loading in.' },
      { id: 'CALL_AROUND', label: 'Call around and find out what happened', likely: 'It\'s stressful and you\'re off the door, but you\'ll know what you\'re dealing with.',
        effects: [{ op: 'STRESS', d: 3 },
                  { op: 'CHANCE', p: 0.7,
                    then: [{ op: 'SHOW_MOD', key: 'lateMin', v: 5 }],
                    else: [{ op: 'SHOW_MOD', key: 'lateMin', v: 5 }, { op: 'SHOW_MOD', key: 'qAdd', v: -2 }],
                    thenText: 'Their drummer picked up. They got lost and were five minutes out. Everything ran a little late.',
                    elseText: 'Nobody picked up. They made it for the last half of their set time and the night felt off after that.' }],
        result: 'You got on the phone.' }
    ]
  },

  {
    id: 'CREW_IN_FREE',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0,
    bind: ['show', 'closer'],
    if: {},
    at: 'DOORS',
    risk: { base: 0.15 },
    telegraph: null, replaces: null,
    title: 'Six friends on the list',
    body: '{t}. The singer from {closer} walks up with six friends behind them. "They\'re with us, can they get in free?"',
    options: [
      { id: 'TWO_ON_LIST', label: 'Two can go on the list, the rest pay', likely: 'That\'s about what people expect. A couple of them roll their eyes, but they pay.',
        effects: [{ op: 'SHOW_MOD', key: 'comps', v: 2 }],
        result: 'You put two names down and the other four paid. Nobody made a thing of it.' },
      { id: 'ALL_IN', label: 'Let all six in', likely: 'The band is happy and the room fills up a little, but that\'s six people not paying the bands.',
        effects: [{ op: 'SHOW_MOD', key: 'comps', v: 6 }, { op: 'TRUST', who: '$closer', d: 1 }],
        result: 'You waved them all in. The singer gave you a hug on the way past.' },
      { id: 'EVERYBODY_PAYS', label: 'Explain that the door is what pays the bands', likely: 'It\'s fair and people hear you say it, but the singer is a little embarrassed.',
        vibe: 'QUIET',
        effects: [{ op: 'TRUST', who: '$closer', d: -1 }],
        result: 'You told them the door goes to the bands, including theirs. They paid, a little sheepish about it.' }
    ]
  },

  {
    id: 'LET_ME_IN',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0, calm: true,
    bind: ['show'],
    if: {},
    at: 'SET:1',
    risk: { base: 0.15 },
    telegraph: null, replaces: null,
    title: 'Short on the door',
    body: '{t}. A kid at the door holds out a few crumpled ones. "This is all I have. Is that cool?"',
    options: [
      { id: 'COME_IN', label: 'Let them in for what they have', likely: 'A little less in the box. People notice that nobody gets turned away for money here.',
        effects: [{ op: 'SHOW_MOD', key: 'comps', v: 1 }, { op: 'REGULARS', pct: 0.003 }],
        result: 'You took what they had and stamped their hand. They went straight to the front.' },
      { id: 'NEXT_TIME', label: 'Let them in and tell them to get you next time', likely: 'Same as letting them in, and most people really do pay you back next time.',
        effects: [{ op: 'SHOW_MOD', key: 'comps', v: 1 }],
        result: 'You told them to catch you next time. They said they would, and they meant it.' },
      { id: 'FULL_PRICE', label: 'Tell them it\'s the full price tonight', likely: 'The box stays whole for the bands, and the kid probably goes home.',
        effects: [{ op: 'WORD', d: -0.1 }],
        result: 'You told them sorry, it\'s the full price tonight. They stood outside for a while, then left.' }
    ]
  },

  {
    id: 'DISRESPECT',
    when: 'NIGHT', tier: 'REAL', weight: 1, cooldown: 0,
    bind: ['show'],
    if: {},
    at: 'SET:PEAK',
    risk: { base: 0.08 },
    telegraph: null, replaces: null,
    title: 'Somebody\'s trashing the place',
    body: '{t}. A guy you don\'t know is writing on the bathroom wall in marker, and his friends are throwing empty cans at the ceiling. Some regulars keep looking over at you.',
    options: [
      { id: 'CALL_IT_OUT', label: 'Stop between songs and call it out in front of everybody', likely: 'The room gets awkward for a minute, but everybody knows how this place works now.',
        vibe: 'CALL_OUT',
        effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -2 }, { op: 'ROOM_REL', d: 2 }],
        result: 'You got on the mic between songs and said this is somebody\'s space and to respect it or leave. They left. The room clapped, a little stiffly.' },
      { id: 'QUIET_WORD', label: 'Pull them aside for a quiet word', likely: 'It takes you off the door for a few minutes, and they might start up again when you\'re not looking.',
        vibe: 'QUIET',
        effects: [{ op: 'SHOW_MOD', key: 'doorLeak', v: 0.02 },
                  { op: 'CHANCE', p: 0.7,
                    then: [{ op: 'ROOM_REL', d: 1 }],
                    else: [{ op: 'ROOM_REL', d: -2 }],
                    thenText: 'You told them that\'s not how it goes here. They put the marker away and stayed out of trouble.',
                    elseText: 'They said sorry to your face, and an hour later there was more marker on the wall.' }],
        result: 'You found them by the bathroom.' },
      { id: 'LET_IT_GO', label: 'Let it go and keep the night moving', likely: 'Nothing stops tonight. {owner|The host} finds the mess in the morning, and people learn they can get away with it.',
        vibe: 'LET_GO',
        effects: [{ op: 'ROOM_REL', d: -3 }],
        result: 'You let it go. In the morning there was marker all over the bathroom, and {owner|the host} wanted to know who did it.' }
    ]
  },

  {
    id: 'HARD_CASE',
    when: 'NIGHT', tier: 'REAL', weight: 1, cooldown: 0,
    bind: ['show', 'closer'],
    if: {},
    at: 'CHANGEOVER',
    risk: { base: 0.07 },
    telegraph: null, replaces: null,
    title: 'Somebody\'s being difficult',
    body: '{t}. The guitar player from {closer} is in your face about the night. He thinks they should have gone on earlier and he wants his amp louder than the room can take.',
    options: [
      { id: 'HOLD_THE_LINE', label: 'Tell him kindly that the order and the volume stay where they are', likely: 'The night runs the way you planned it. He might sulk through the set.',
        vibe: 'QUIET',
        effects: [{ op: 'TRUST', who: '$closer', d: -2 }],
        result: 'You told him you heard him, and that the order stays. He sulked, then played a good set anyway.' },
      { id: 'GIVE_HIM_IT', label: 'Let him turn up', likely: 'He\'s happy, the band is happy, and the sound in the room gets worse.',
        effects: [{ op: 'SHOW_MOD', key: 'soundAdd', v: -0.06 }, { op: 'TRUST', who: '$closer', d: 1 }],
        result: 'He cranked it. You couldn\'t hear the vocals for the whole set.' },
      { id: 'SOUND_HANDLES_IT', label: 'Let {sound|the sound person} talk to him', likely: 'Sound people deal with this every week. It takes a few minutes and usually settles it.',
        needs: { hasCrew: 'sound' },
        effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 5 }],
        result: '{sound|The sound person} walked him through it at the board. He turned down a little and they started five minutes late.' }
    ]
  },

  {
    id: 'TURN_IT_DOWN',
    when: 'NIGHT', tier: 'REAL', weight: 1, cooldown: 0,
    bind: ['show'],
    if: { roomKind: ['HOUSE', 'DIY'] },
    at: 'LATE',
    risk: { base: 0.12, mul: [{ if: { jobNotDone: 'NEIGHBORS' }, x: 2 }] },
    telegraph: null, replaces: null,
    title: 'Turn it down',
    body: '{t}. {owner|The host} comes over to the door. The neighbor just texted them asking how much longer this is going to go.',
    options: [
      { id: 'TURN_DOWN', label: 'Get the band to turn down for the rest of the night', likely: 'The neighbor calms down and {owner|the host} is grateful. The last set loses some punch.',
        effects: [{ op: 'SHOW_MOD', key: 'soundAdd', v: -0.04 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'ROOM_REL', d: 2 }],
        result: 'You went up between songs and asked them to bring it down. They did, mostly.' },
      { id: 'TWENTY_MINUTES', label: 'Say it\'ll be done in twenty minutes and mean it', likely: 'Usually that\'s enough, as long as the night really does end when you said.',
        effects: [{ op: 'CHANCE', p: 0.65,
                    then: [{ op: 'ROOM_REL', d: 1 }],
                    else: [{ op: 'ROOM_REL', d: -3 }, { op: 'SHOW_MOD', key: 'endEarly', v: true }],
                    thenText: 'The neighbor said okay. The last song ended right on time and everybody cleared out.',
                    elseText: 'The neighbor texted again ten minutes later. You had to stop the band mid-set.' }],
        result: 'You told {owner|the host} twenty minutes.' },
      { id: 'KEEP_IT', label: 'Leave it where it is', likely: 'The room keeps its energy and {owner|the host} is the one who has to deal with the neighbor tomorrow.',
        effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'ROOM_REL', d: -4 }],
        result: 'You kept it going. {owner|The host} spent the last set texting the neighbor back.' }
    ]
  },

  {
    id: 'TURNED_AWAY',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0,
    bind: ['show'],
    if: {},
    at: 'DOORS',
    risk: { base: 0.6 },
    telegraph: null, replaces: null,
    title: 'Too young to get in',
    body: '{t}. Four kids who can\'t be older than sixteen are at the door with cash in hand. Nothing on the flyer said you had to be old enough for this one.',
    options: [
      { id: 'SAY_SORRY', label: 'Tell them sorry and why', likely: 'They go home, and they\'ll remember the flyer didn\'t say.',
        effects: [{ op: 'WORD', d: -0.1 }],
        result: 'You told them it was an age thing at this room and that it should have been on the flyer. They took it okay.' },
      { id: 'NEXT_ALL_AGES', label: 'Tell them about the next all-ages show and write their names down', likely: 'They still go home tonight, but a couple of them will come next time.',
        effects: [{ op: 'REGULARS', pct: 0.004 }],
        result: 'You told them about the next all-ages show and took their names. One of them said they\'d bring friends.' }
    ]
  },

  {
    id: 'WATCH_THE_DOOR',
    when: 'NIGHT', tier: 'GENTLE', weight: 1, cooldown: 0, calm: true,
    bind: ['show'],
    if: {},
    at: 'SET:PEAK',
    risk: { base: 0.12 },
    telegraph: null, replaces: null,
    title: 'Go watch a set',
    body: '{t}. A regular you trust leans over the table. "Go watch this one, I\'ll sit the door for you."',
    options: [
      { id: 'GO_WATCH', label: 'Hand over the cash box and go watch', likely: 'You get to see the band you booked. The count might come out a little loose.',
        effects: [{ op: 'STRESS', d: -3 }, { op: 'SHOW_MOD', key: 'doorLeak', v: 0.03 }],
        result: 'You watched the whole set from the side of the stage. It was the best part of your week.' },
      { id: 'STAY_PUT', label: 'Thank them and stay on the door', likely: 'The count stays tight, and you hear the set through the wall.',
        effects: [{ op: 'NOTHING' }],
        result: 'You thanked them and stayed put. You could hear most of it from the door.' }
    ]
  }

];
