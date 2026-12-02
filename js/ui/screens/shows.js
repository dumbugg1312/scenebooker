/* Scene Booker — ui/screens/shows.js (UI-A2, redrawn for the desk; the show page rebuilt for spec 15)
 * shows: the clipboards of the shows on the way, a blank one to start a local show (a night or two, then the phone's
 * room list), a shoebox of past ones. show: one show's page, held open in the notebook (design/spec/15-show-flow.md
 * sections 4 and 5): where it stands (a stamp per stage) and NEXT across the top; THE ROSTER on the left page; THE
 * BILL, THE MATH, THE ASKS, where the room, flyer and word stand, and THE DETAILS (deal, door, crew) on the right.
 * Drafting the bill is free (SB.Card.setDraft); everything that takes time says what it takes and is crossed out with
 * the reason when tonight cannot take it. Tonight's clock and CALL IT A NIGHT are the pinned clock's (js/ui/nightclock.js).
 * A played or cancelled show is the night's record instead. bill: the old route; it opens the same page.
 * Also defines SB.UI.cuDraw (the drawing helpers the clipboard, sticker sheet and key hooks share), SB.UI.bandRead
 * and SB.UI.offerLines. Reads Shows, Card, Vet, Jobs, Forecast, Bands, Rooms, Money and Week views; changes state
 * only through SB.UI.act.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.shows = {
    title: 'Shows',
    none: 'No shows on the way. Press START A SHOW, or answer a band\'s message on the phone.',
    newOwn: 'Start a show of your own',
    blank: 'NEW SHOW',
    create: 'START IT',
    earlier: 'An earlier night',
    later: 'A later night',
    quick: 'Start a show for one of these nights',
    quickL: 'Start a show for {d}',
    q: { thisFri: 'this Fri', thisSat: 'this Sat', nextFri: 'next Fri', nextSat: 'next Sat' },
    startShow: 'START A SHOW',
    wrote: '{band} wrote about {d}. Their message is on the phone.',
    openPhone: 'OPEN THE PHONE',
    openPhoneL: 'Open the phone and read what {band} wrote',
    noTour: 'Touring bands write to you first, and none is waiting right now. A show with local bands can start any night.',
    startShowFor: 'START A SHOW FOR {d}',
    also: 'ALSO ASK ABOUT {d}',
    alsoL: 'Ask the rooms about {d} as well',
    alsoOnL: 'Stop asking the rooms about {d}',
    startShowL: 'Start a show for {d}, then open the phone to ask rooms about it',
    or: ' or ',
    alsoAsk: 'You\'ll ask the rooms about {d} as well.',
    past: 'Past shows',
    pastBox: 'PLAYED',
    hidePast: 'Put the box away',
    noRoom: 'no room yet',
    gone: 'That show is not on the list any more.',
    asks: '{yes} yes, {wait} waiting, {no} no',
    reach: 'Who has heard',
    open: 'Open the show on {d}',
    status: { DRAFT: 'DRAFT', CONFIRMED: 'CONFIRMED', PLAYED: 'PLAYED', CANCELLED: 'CANCELLED' },
    pace: { OK: 'ON PACE', TIGHT: 'TIGHT', SHORT: 'SHORT' }
  };
  SB.Content.ui.show = {
    title: 'The show',
    back: 'All the shows',
    noRoom: 'NO ROOM YET',
    room: 'The room',
    holdRoom: 'ASK THEM TO HOLD IT',
    holdRoomL: 'Message {room} and ask them to hold {d}',
    holdOther: 'Try another night',
    pickRoom: 'Pick {room}',
    needs: 'It\'s yours once they have',
    needsMet: 'They have everything they asked for. It\'s yours in the morning.',
    release: 'LET THE NIGHT GO',
    releaseL: 'Tell the room you do not need the night anymore',
    rank: '#{n} IN LINE',
    jobs: 'TO DO',
    advance: 'On the advance',
    night: 'On the night',
    ifYouWant: 'If you want',
    covered: '{name} has these',
    coveredL: '{name} is doing these for you this time: {list}.',
    /* 2.12: what a rider press did, said once in a toast */
    riderOn: 'Promised: {what}.', riderOff: 'Taken back: {what}.', foodOn: 'You\'ll {what}.', foodOff: 'No food promised now.',
    planIn: 'Pencil it in: {d} {half}',
    waived: 'Not needed here.',
    bill: 'THE BILL',
    deal: 'The deal',
    written: 'written down',
    handshake: 'a handshake',
    exposure: 'What you owe if nobody comes',
    par: 'MOST NIGHTS THERE DRAW',
    call: 'YOU GUESSED',
    withThem: 'WITH THEM',
    full: 'FULL',
    even: 'EVEN',
    each: 'EACH = {n}',
    unknownL: 'You do not know yet: {what}. Open the notebook.',
    price: 'Door price',
    priceL: 'Door price {p}. Tap to change it.',
    cheaper: 'A dollar less',
    dearer: 'A dollar more',
    donation: 'DONATION',
    donationL: 'Donation at the door',
    ages: 'Ages: {a}',
    address: 'The address',
    label: 'How big: {l}',
    normal: 'REGULAR',
    flyerDesk: 'Open the flyer desk',
    flyerDeskT: 'FLYER DESK',
    crew: 'CREW',
    sound: 'SOUND',
    security: 'SECURITY',
    noSecurity: 'NONE',
    noSecurityL: 'Take security off this show',
    insurance: 'INSURANCE',
    insureL: 'Buy event insurance, {cost}',
    insureDropL: 'Drop the insurance. Nothing has been charged yet.',
    insureDrop: 'Drop the insurance',
    insured: 'Insured, {cost}',
    insureHaveL: 'Event insurance, {cost}, paid when the date was confirmed. It can\'t be taken back now.',
    floor: 'FLOOR',
    nobody: 'nobody yet',
    you: 'You',
    youWork: 'You work the door',
    ask: 'Ask {name} ({rate} a night)',
    put: 'Put {name} on',
    on: '{name} is on it',
    busy: '{name} is busy',
    asked: 'Asked {name}. Waiting to hear back.',
    dayOfNeeds: 'It can\'t go up until the show is announced.',
    queued: 'Asking {name}: the message goes out tonight.',
    askedShort: 'asked, waiting',
    queuedShort: 'goes out tonight',
    saidNo: '{name} said no to this one. Ask again?',
    noSound: 'no sound yet',
    noSecurity2: 'no security yet',
    cancel: 'CANCEL IT',
    cancelL: 'Cancel the show',
    cancelSure: 'Cancel this show? The bands and the room will remember.',
    cancelYes: 'Cancel it',
    cancelHead: 'THE SHOW IS OFF',
    cancelWho: 'Booked bands that this reaches: {list}.',
    cancelNobody: 'No band had said yes yet, so nobody else was counting on this night.',
    cancelCost: 'They will remember how far ahead you told them. {room} remembers too, and the next week page shows what it did to your standing.',
    cancelFree: 'Nobody had been told about this one yet, so it costs you nothing.',
    tellOff: 'TELL EVERYONE IT IS OFF',
    tellOffL: 'Text every booked band tonight that the show is off',
    cancelTold: 'You told them yourself, tonight. Their answers are in your messages.',
    houseHead: 'HOUSE RULES',
    houseRead: 'These go on the flyer and at the door. The host and the neighbors both expect them.',
    housePick: 'Pick the rules for this night. Each one says what it does.',
    houseRule: {
      ALL_AGES: 'All ages. Kids can come, and nobody gets served at the door.',
      NO_STREET_DRINKS: 'No drinking in the street, so the neighbors have nothing to complain about.',
      PARK_ON_STREET: 'Park on the street and leave the driveway clear, so nobody blocks the neighbor in.',
      MUSIC_OFF: 'Music off by {t}, so the night ends when you told the neighbors it would.',
      GIVE_AT_DOOR: 'Give what you can at the door. Somebody asks people for a few extra for the bands\' gas.',
      NO_GLASS: 'No glass bottles, because somebody always steps on one in the dark on the concrete.',
      NO_SMOKING: 'No smoking inside, which keeps the air clear and keeps the host happy to lend you the house.'
    },
    neighborHead: 'THE NEIGHBORS',
    firstHouse: 'Heads up, a house show is not a bar. Your sound person brings the PA, there is no guard on the door, and the bands will sleep on the floor.',
    lockOffer: '{name} has not answered yet. Lock the bill without them?',
    lockOfferYes: 'Lock it without them',
    lockOfferNo: 'Wait for them',
    penciled: 'offered, waiting',
    whySecondLast: 'Second to last: the touring band plays while the room is fullest.',
    whyTop: 'Top of a two-band bill: the touring band is the reason people come.',
    whyOpen: 'First on: the room fills up while they play.',
    whyClose: 'Last on: the people who stay come to the end.',
    roomsLater: 'ROOMS YOU CAN REACH LATER',
    roomsLaterNone: '',
    keep: 'Keep it',
    evenMoved: 'That puts your break-even at {n} paid. Crowd guess is {lo} to {hi}.',
    guessMoved: 'Crowd guess is now {lo} to {hi} (it was {lo0} to {hi0}).',
    paBet: 'The house PA is free, and {often} it squeals at the worst moment. Paid sound doesn\'t.',
    paOften: 'about one night in {n}',
    soundHouse: 'HOUSE PA, $0',
    soundHouseL: 'The house PA, or a friend on sound: no pay, no ask',
    soundHouseOn: 'The house PA, or a friend on sound',
    soundHouseNote: 'Nobody is paid for sound. The PA the room has, or a friend who knows a board, runs it. It sounds a bit rougher than a person who does this every week.',
    soundEats: 'Sound and the host together come to {off}, which is over half of the {door} you could take at the door at your guess ({n} paying). The band is paid after that, so a slow night leaves the band little.',
    doorYou: 'You work the door. That is the booker\'s job at most house shows.',
    doorWhat: 'You take the money, count who comes in, and stop letting people in when the room is full.',
    doorNobody: 'Nobody is on the door yet. At most house shows that is you.',
    crowdPar: 'Most nights like this one draw about {n}.',
    crowdCall: 'You guessed {lo} to {hi}.',
    crowdCap: 'The room holds about {n}.',
    crowdEven: 'You break even at {n} paying.',
    crowdNobody: 'If you tell nobody more, about {lo} to {hi}.',
    lookHead: 'About {lo} to {hi} people. You break even at {n}.',
    lookHeadNoEven: 'About {lo} to {hi} people.',
    effect: { FLYER: 'Your flyer: about {n} more {who}.', ANNOUNCE: 'The announcement: about {n} more {who}.', POSTERS: 'Flyers up around town: about {n} more {who}.',
              LISTINGS: 'The listings: about {n} more {who}.', AD: 'The ad: about {n} more {who}.', MAIL: 'Your mailing list: about {n} more {who}.',
              INVITES: 'Texts and DMs to people: about {n} more {who}.', PUSH: 'The push in the last days: about {n} more {who}.', DAYOF: 'Posting the day of: about {n} more {who}.',
              ROOM: 'The room posting it: about {n} more {who}.', SHARES: 'The bands sharing it: about {n} more {who}.', HANDOUTS: 'Flyers handed out: about {n} more {who}.' },
    effectPlan: 'planned',
    who0: 'kids', who1: 'people in the middle', who2: 'old heads', whoX: 'people',
    effortGain: '{k}: about {n} more people than a standard flyer, {h}.',
    effortLoss: '{k}: about {n} fewer people than a standard flyer, {h}.',
    effortSame: '{k}: the usual, {h}.',
    locked: 'The bill is locked. Changing it now costs trust with the bands.',
    result: 'How it went',
    unknown: '?'
  };
  SB.Content.ui.card = {
    rows: 'The show, part by part',
    picker: 'The part you picked',
    forecast: 'How it looks',
    hint: 'This is your read on the night as it stands. The steps on the left are how you book it.',
    night: 'NIGHT', room: 'ROOM', sound: 'SOUND', door: 'DOOR', security: 'SECURITY', flyer: 'FLYER', promo: 'PROMO', prep: 'PREP', price: 'PRICE', deal: 'DEAL',
    blank: 'nothing yet',
    noJobs: 'Nothing to do here yet. It fills in as the show comes together.',
    inDays: 'IN {n} DAYS', inDay: 'TOMORROW', tonight: 'TONIGHT',
    st: { EMPTY: 'TO DO', OPT: 'IF YOU WANT', TONIGHT: 'GOES OUT TONIGHT', WAITING: 'WAITING', YES: 'YES', NO: 'SAID NO', COUNTER: 'COUNTERED', HELD: 'ON HOLD · FIRST IN LINE', HELDN: 'ON HOLD · #{n} IN LINE', CONFIRMED: 'CONFIRMED', OFFER: 'NO OFFER YET', DONE: 'DONE' },
    flyerV: { MADE: 'made', PASTED: 'pasted up' },
    flyerNone: 'No flyer yet. Paste one up at the flyer desk.',
    flyerPasted: 'Pasted up. Now make it: pick how sharp, then DO IT TONIGHT.',
    flyerMade: 'Made. Change it at the flyer desk if you want.',
    promoV: '{n} of {of} done',
    owe: '{amount} if nobody comes',
    out0: 'no messages go out tonight', out1: '1 message goes out tonight', outN: '{n} messages go out tonight',
    theirNights: 'THE NIGHTS THEY ASKED FOR',
    holdAsked: 'You asked {room} to hold {d}.',
    holdQueued: 'The message goes out tonight.', holdSent: 'Asked on {day}. They usually answer within {n} days.',
    theyAsk: 'They asked for {deal}.',
    toOffer: 'THE OFFER', toOfferL: 'Open the offer to the touring band',
    page: 'PAGE', bandPage: 'Open {name}\'s page',
    order: 'RUNNING ORDER', earlier: 'EARLIER', later: 'LATER', earlierL: 'Move {name} earlier in the night', laterL: 'Move {name} later in the night',
    booked: 'BOOKED',
    billPlaying: 'PLAYING, IN THIS ORDER: DRAG ONE OR USE THE ARROWS', billPlaying1: 'PLAYING', billAsked: 'ASKED, WAITING TO HEAR BACK', billOpen: 'STILL OPEN',
    moneyHave: 'You have {have} in the cash box and the bank.', moneyFund: 'The show fund has {have}.', moneyOwe: 'Promised so far for this show: {owe}.',
    droppedL: '{band} dropped: {why}.', putBack: 'PUT THEM BACK', putBackL: 'Put {band} back on the bill, on the same terms',
    bigger: 'BIGGER', smaller: 'SMALLER',
    another: '+ ANOTHER BAND', anotherL: 'Ask another band for the {slot} slot',
    peel: 'TAKE THEM OFF',
    takeIt: 'TAKE IT', takeItL: 'Take what they came back with',
    takeBack: 'TAKE IT BACK', takeBackL: 'Take back the ask',
    takeBackFree: 'TAKE IT BACK, NO HARD FEELINGS', takeBackFreeL: 'Take back the ask. They have had their time, so it costs you nothing with them.',
    /* the seven steps (design/spec/11-booking-pipeline.md): one stamp each, the current one unfolded */
    steps: 'The show, step by step',
    step: { DATE: 'DATE', ROOM: 'ROOM', DEAL: 'THE DEAL', BILL: 'BILL', CREW: 'CREW', ANNOUNCE: 'ANNOUNCE', NIGHT: 'SHOW NIGHT' },
    /* the "?" on each step's header: why the step is there, two lines, shown in place */
    whyBtn: '?', whyL: 'Why is there a step for {step}?',
    why: { DATE: 'A show starts with a day. Pick one that suits the band you want, and one you have the evenings to get ready for.',
           ROOM: 'A band needs somewhere to play. Ask early, because a room can say no, or hold your date and give it to someone else.',
           DEAL: 'This is what you promise the band before they say yes. Everybody gets paid out of the door at the end of the night, so only promise what the door can cover.',
           BILL: 'Who plays, and in what order. People leave after the band they came for, so the band they came for goes near the end.',
           CREW: 'Somebody has to run the sound, and somebody has to take money at the door. Ask early. The door is usually you.',
           ANNOUNCE: 'A show nobody has heard of has no crowd. Make a flyer, then put it up, post it and hand it around.',
           NIGHT: 'On the night you open the doors, count everybody who comes in, and pay people out of the door at the end.' },
    stepSt: { DONE: 'DONE', TODO: 'TO DO', WAITING: 'WAITING ON {name}', WAITING0: 'WAITING', LOCKED: 'NOT YET', BANG: 'somebody said no or countered' },
    opens: { ROOM: 'opens when the room is confirmed', BILL: 'opens when the bands have said yes' },
    stepL: 'Step {n}, {step}, {stamp}: {line}',
    lock: 'LOCK IT', lockV: 'locked', lockNo: 'NOT LOCKED',
    sum: { date: '{d} · {when}', bill0: 'nobody yet', asked: '{n} asked', booked0: 'nobody booked', crew: 'sound {sound} · door {door}', flyer: 'flyer made', flyerNo: 'no flyer yet',
           ready: 'ready for the night', soon: 'nothing to do till the night', wants: 'they want: {need}', yours: 'yours in the morning' },
    offerRow: 'OFFER', soon: 'IN {n} DAYS', soon1: 'TOMORROW', soon0: 'TONIGHT',
    asked: 'ASKED {day}', tonightWord: 'TONIGHT',
    askedSince: 'Asked {name} on {day}. If they\'re going to answer, it\'s by {due}.',
    askedSinceNoDue: 'Asked {name} on {day}.',
    queuedCall: 'Call them and you hear tonight.',
    next: 'NEXT',
    nextL: 'What to do next',
    nx: {
      room: 'Pick a room and ask them to hold {d}.',
      roomNo: '{room} said no: ask another room, or another night.',
      roomWants: '{room} is holding the night and wants this first: {need}.',
      pickRoom: 'PICK A ROOM', holdGo: 'ASK THEM', offerGo: 'SEND IT', jobGo: 'DO IT',
      offer: 'Send {band} your offer.',
      offerNo: '{band} said no to the offer: change it and send it again.',
      counter: '{band} came back with their own number: take it, or take back the ask.',
      seeOffer: 'THE OFFER', see: 'SEE IT',
      band: 'Ask a band {role}: press their sticker.',
      bandNamed: 'Ask {band} {role}: press their sticker.',
      bandNo: '{band} said no: ask another band for the {slot} slot.',
      bandOrLock: 'Ask a band for the {slot} slot, or lock the bill as it stands.',
      pickBand: 'PICK A BAND',
      order: 'Set the running order: drag a band up or down the bill, or use its arrows.',
      pickOrder: 'RUNNING ORDER',
      crew: 'Ask someone to run {role}.',
      crewNamed: 'Ask {name} to run {role}.',
      crewNo: '{name} said no: ask someone else to run {role}.',
      pickCrew: 'PICK SOMEONE',
      door: 'Say who works the door. At most house shows that is you: you take the money, count who comes in, and stop letting people in when the room is full.',
      doorMe: 'I WILL',
      flyer: 'Paste up the flyer at the flyer desk.',
      flyerName: 'Open the flyer desk and give your shows a name.',
      flyerMake: 'Make the flyer: pick how sharp, then do it tonight.',
      job: 'Do this tonight: {job}{due}.',
      jobDue: ', {due}',
      seeJobs: 'SEE THE JOBS',
      noTime: '{job}. {why} Call it a night.',
      stayJob: '{job} means staying up {n}: your call, or call it a night.',
      stayMsg: 'Another message means staying up {n}: your call, or call it a night.',
      noMsg: '{why} Call it a night.',
      early: 'Nothing on this show can be done yet. {job}. {why}',
      jobTomorrow: '{job} waits for tomorrow night: call it a night.',
      waiting: 'Waiting on {names}. Call one of them from their row, or call it a night.',
      waitingDue: 'Waiting on {names}. Their answers come by {due}.',
      waitingPlain: 'Waiting on {names}. Call it a night to hear what they say.',
      heldYours: '{room} has what it asked for, so the night is yours in the morning.',
      held2: '{room} has you #{n} in line: you hear if it opens up.',
      nothing: 'Nothing more to do on this show tonight. Call it a night.',
      nothingPhone: 'Nothing more to do on this show tonight. {n} on your phone need an answer, or call it a night.',
      keepOn: 'Everything is in hand: call it a night till the show.',
      showIn: 'Your show is {dow}, in {n} days.',
      showTomorrow: 'Your show is {dow}, tomorrow.',
      showToday: 'Your show is tonight.',
      showNight: 'It\'s show night: press GO TO THE SHOW on the clock, then open the doors.'
    },
    look: 'HOW IT LOOKS', lookL: 'How the night looks: the crowd you can expect', lookBack: 'BACK TO {row}', lookBackL: 'Back to {row}',
    toClock: 'then call it a night, on the clock ↘', toClockShort: 'on the clock ↘',
    callOff: 'cancel the show',
    laterLoss: '{day} instead of tonight: about {n} fewer{gen}{money}.', laterGenKids: ', mostly kids', laterGenOld: ', mostly old heads', laterMoney: ' (about {m} at the door)',
    priced: 'How many, and what it costs',
    moreWays: 'More ways to get the word out ({n})',
    printTba: 'PRINT NOW, BANDS TBA', doNow: 'DO IT TONIGHT', doNowL: 'Do it tonight: {job}', stillYours: 'Still yours on this show:',
    effort: 'HOW SHARP', effortWord: { ROUGH: 'ROUGH', STANDARD: 'STANDARD', SHARP: 'SHARP' },
    hasIt: '{name} has it',
    stayUp: 'means staying up {n}: +{s} stress, and tomorrow starts that much more tired',
    msgCost: 'Each ask is a message: {cost} of tonight.',
    theShow: 'this show'
  };
  SB.Content.ui.bill = {
    title: 'The bill',
    back: 'Back to the show',
    cands: 'LOCAL BANDS',
    listen: 'listen',
    listenStop: 'stop',
    listenL: 'Hear what {name} sound like',
    hearBill: 'hear the bill',
    hearBillL: 'Hear the bill in order, one band after another',
    freeOnly: 'ONLY FREE THAT NIGHT',
    freeOnlyL: 'Only bands free that night',
    pileL: 'Only {g} bands',
    allPiles: 'Every kind of band',
    noCands: 'No local band fits that.',
    pick: 'Ask {name} {role}: {fee}, answers in {lo} to {hi} days',
    withThem: '',
    /* the slot an ask is for, in the verb the row uses, and on the sticker's tab */
    role: { OPEN: 'to open', MIDDLE: 'to play second to last or in the middle', CLOSE: 'to headline' },
    askStrip: { OPEN: 'ASK TO OPEN', MIDDLE: 'ASK FOR MIDDLE', CLOSE: 'ASK TO HEADLINE' },
    filling: 'You are filling the {slot} slot. Every ask below is for it.',
    firstEmpty: 'You had no slot picked, so this ask is for the {slot} slot.',
    normalBill: 'Two or three bands is a normal bill. More than that and the night runs long.',
    /* what a band wants, in words, and when it is paid (fix list 1.7) */
    pay: { FREE: 'plays for free', GAS: 'wants gas money ({n})', FLAT: 'wants {n} for the night', SHARE: 'wants a share of the door', DOOR: 'wants a share of the door' },
    payShort: { FREE: 'FREE', GAS: 'GAS {n}', FLAT: '{n}', SHARE: 'A SHARE', DOOR: 'A SHARE' },
    payWhen: { GAS: 'Paid from the door at the end of the night.', FLAT: 'Paid from the door at the end of the night.', SHARE: 'Plays for a share of what is left after the room and sound.', DOOR: 'Plays for a share of what is left after the room and sound.' },
    ownPay: 'your band, plays for nothing',
    running: 'The local bands on this bill want {n} in all, paid from the door at the end of the night.',
    /* what a yes looks like, in words (fix list 2.19) */
    yesWord: { LIKELY: 'They usually say yes to a night like this.', GOOD: 'Good odds of a yes.', EVEN: 'Could go either way.', LONG: 'A long shot.', BOOKED: 'They are already booked that night.', OWN: 'Your own band.' },
    answerLate: 'May not answer before the show.',
    answerNever: 'Cannot answer before the show.',
    callIt: 'CALL THEM',
    callItL: 'Call {name} and hear the answer tonight, an hour of tonight',
    callCost: 'Call them: an hour tonight, and you hear back tonight.',
    several: 'You can ask two or three locals for the {slot} slot at once. The first yes takes it and the rest get a kind text.',
    severalFull: 'That is three asks out for this slot. Wait for one of them.',
    oneAtATime: 'Headliners and touring bands are asked one at a time.',
    ownGo: 'PUT US ON',
    ownGoL: 'Put {name}, your band, on the bill for this slot',
    ownTaken: '{name} are on the bill.',
    picksHead: 'WHO I WOULD ASK',
    seeAll: 'See every band in town ({n})',
    seeAllL: 'Show all {n} local bands',
    fewer: 'Just the best picks',
    why: { free: 'They are free that night. ', pull: 'They bring about {n} here. ' },
    gloss: {
      'hardcore': 'fast, tight, loud, with a lot of shouting along',
      'pop-punk': 'catchy and fast, with a crowd that sings every word',
      'emo': 'emotional and loud, with lots of kids who know the words',
      'crust': 'fast, loud and political, mostly older punks',
      'garage': 'loose, noisy rock and roll in the garage style',
      'post-punk': 'dark, cold and rhythmic, for the people in black',
      'indie': 'quieter and softer, the bedroom-and-friends crowd',
      'metal': 'slow, heavy and loud, with people who love it',
      'ska': 'upbeat with horns, and a crowd that dances',
      'folk-punk': 'acoustic and loud, with everyone singing together',
      'noise': 'extremely short, extremely loud, not for everyone',
      'street-punk': 'rough old-school punk with a patched-jacket crowd'
    },
    glossHead: 'WHAT {g} MEANS',
    fit: { FIT: 'FITS THIS BILL', STRETCH: 'A STRETCH', WRONG: 'WRONG BILL' },
    fitL: { FIT: 'their sound fits this bill', STRETCH: 'their sound is a stretch for this bill', WRONG: 'wrong bill for their sound' },
    peeled: '{name}: {state}',
    picked: 'Now tap a gap in the set list to stick {name} there, or press Escape.',
    asked: 'asked',
    yes: 'said yes',
    no: 'said no',
    counter: 'came back with a number',
    onBill: 'on the bill',
    listed: 'Someone in this band is on your list',
    gap: { OPEN: 'OPENER', MIDDLE: 'MIDDLE', CLOSE: 'HEADLINER' },
    gapL: 'Stick a band here to ask them to play as the {slot}',
    stickHere: 'STICK IT HERE',
    listedTitle: 'Before you ask',
    listedGo: 'Ask anyway',
    listedNo: 'Don\'t ask',
    setL: '{n}. {name}, {state}, on at {t}, {m} minutes. Arrow keys move it, Delete peels it off.',
    shorter: 'Five minutes shorter',
    longer: 'Five minutes longer',
    drop: 'Take {name} off the bill',
    minutes: '{n} MIN',
    starts: 'ON AT {t}',
    stop: 'The music has to stop by {t}.',
    billing: 'ON THE FLYER',
    billUp: 'Move {name} up the flyer',
    billDown: 'Move {name} down the flyer',
    pace: 'GUARANTEE {w}',
    arrive: 'in by {t}',
    leave: 'gone by {t}',
    unknownPairs: 'You don\'t know yet how these sounds go together: {list}',
    lockedWarn: 'The bill is locked. This costs trust with the band. Go ahead?',
    yesGo: 'Go ahead',
    noGo: 'Leave it',
    noWord: 'NO',
    /* what a band's sticker says about them (SB.UI.bandRead): their pull, then what helps and what holds them back */
    pull: 'PULLS {n}', pullGuess: 'PULLS {n}?', pullL: 'they pull {n} people', pullGuessL: 'word is they pull {n} people (not seen yet)',
    showWith: 'show with them: {lo}-{hi}', answers: 'answers in {lo}-{hi} days', crowd: 'their crowd: {who}', crowdL: 'Their crowd: {who}',
    plusL: 'Good: {list}', minusL: 'Holds them back: {list}',
    read: {
      fit: 'fits this bill', wrong: 'wrong bill', stretch: 'a stretch for this bill', slot: 'wants this slot', headline: 'wants to headline',
      busy: 'busy that night', no21: 'won\'t play a 21+ room', weekend: 'Fri/Sat only', justPlayed: 'just played',
      out: 'lineup change', playedOut: 'played out', listed: 'someone\'s on your list', trusts: 'trusts you', sour: 'sour on you',
      liveGood: 'great live', liveBad: 'shaky live', relGood: 'always shows up', relBad: 'flaky', promoGood: 'shares the flyer', promoBad: 'won\'t promote',
      crossGood: 'pulls other scenes', crossBad: 'only their own crowd', fun: 'in it for fun', grow: 'wants to grow', money: 'in it for the money',
      buzz: 'people are talking', fading: 'fading', hot: 'their sound is hot', cooling: 'their sound is cooling', brandNew: 'brand new band',
      fast: 'answers fast', slow: 'slow to answer', comingUp: 'coming up', playOften: 'can play often', wearsFast: 'plays out fast', worn: 'people have seen them a lot',
      needPAID: 'must get paid', needCROWD: 'wants a real crowd', needSLOT: 'picky about slots', needSOUND: 'picky about sound', needFLOOR: 'needs a floor',
      needMEAL: 'needs a meal', needON_TIME: 'hates a late night', needALL_AGES: 'all-ages rooms only', needBILL: 'picky about the bill', needNAME_RIGHT: 'spell their name right'
    }
  };
  /* the show page in the notebook (design/spec/15-show-flow.md sections 4 and 5) */
  SB.Content.ui.spread = {
    stages: 'Where the show stands',
    stage: { BAND: 'TOURING BAND', VENUE: 'VENUE', LOCALS: 'LOCALS', FLYER: 'FLYER', WORD: 'WORD OUT', SHOW: 'SHOW' },
    st: { DONE: 'DONE', TODO: 'TO DO', WAIT: 'WAITING ON {name}', WAIT0: 'WAITING', NOT: 'NOT YET' },
    stageL: 'Step {n}, {stage}: {stamp}.',
    whoWord: 'word',
    noTour: 'There\'s no touring band on this one.',
    nx: {
      vet: 'Look into {band} before you book anything. Listen to them, look at their page, and ask around.',
      vetWait: 'You asked around about {band}. The answer comes in the morning.',
      room: 'Ask a room or two about a date. You do that on the phone.',
      roomOffer: '{room} has nights open for you. Take one on the phone.',
      told: 'The room is booked. Tell {band} the show is on.',
      trouble: '{band} sent you a message about the show. You can answer it right here.',
      gone: '{band} {what}. Take them off the bill and put another band in their slot.',
      goneWhat: { NO: 'said no', GONE: 'pulled out' },
      goWith: '{n} bands said yes and the night is {d} days out. Go with them: the flyer needs making now.',
      draft: 'Put the bill together. Drag local bands from the roster onto it. Drafting is free, and asking costs time.',
      vetLocal: 'Look into {band} before you ask them to play.',
      ask: 'Ask {band} to play.',
      counter: '{band} came back with their own number. Take it, or take back the ask.',
      sound: 'Ask someone to run sound.',
      door: 'Say who works the door. At most house shows that\'s you.',
      flyer: 'Make the flyer on the craft mat.',
      word: 'Get the word out. The jobs for it are on tonight\'s to-do list.',
      waiting: 'Waiting on {names}. Call one of them from their row, or call it a night.',
      waitingDue: 'Waiting on {names}. Their answers come by {due}.',
      waitingPlain: 'Waiting on {names}. Call it a night to hear what they say.'
    },
    go: { phone: 'OPEN THE PHONE', mat: 'OPEN THE CRAFT MAT', todo: 'OPEN THE TO-DO LIST', word: 'PICK THE WAYS', roster: 'GO TO THE ROSTER', crew: 'GO TO THE CREW', see: 'GO TO WHAT HAPPENED', fill: 'FILL THE SLOT', doorMe: 'I WILL', goWith: 'GO WITH THEM' },
    goL: { word: 'Pick how you get the word out', goWith: 'Take the bands who said no off the bill and open the craft mat', phone: 'Open the phone', mat: 'Open the craft mat to make the flyer', todo: 'Open tonight\'s to-do list', roster: 'Go to the roster and pick a band',
           crew: 'Open the details at the sound and door crew', see: 'Go to what happened on the bill', fill: 'Take {band} off the bill and pick another band from the roster' },
    roster: 'THE ROSTER',
    rosterL: 'The roster: every local band you know',
    rosterHint: 'Drag a band onto the bill, or press them to put them in the next open slot.',
    rosterNone: 'You don\'t know any local bands yet. Answer bands on the phone, or go see a show.',
    rosterNoFit: 'No band you know fits that.',
    noAnswer: 'NO ANSWER',
    neverWrote: '{band} never wrote back.',
    askElse: 'ASK SOMEONE ELSE', askElseL: 'Take {band} off the bill and pick another band, the ones free that night first',
    askOther: 'ASK ANOTHER BAND', askOtherL: 'Take {band} off the bill and pick another band, the ones free that night first',
    freeFirst: 'The bands free that night are at the top.',
    genres: 'What they play', allGenres: 'EVERY KIND', genreL: 'Only {g} bands',
    crowds: 'Who comes', allCrowds: 'EVERY CROWD', crowdL: 'Only bands with a lot of {g} in their crowd',
    crowdChip: { KIDS: 'YOUNG', MIDDLE: 'MID', OLD: 'OLDHEADS' },
    crowdWord: { KIDS: 'young kids', MIDDLE: 'people in their twenties and thirties', OLD: 'old heads, who have been going to shows for years' },
    crowdSay: 'Their crowd: {who}.', crowdGuess: 'Their crowd, as far as you can tell: {who}.', crowdMixed: 'a bit of everybody',
    sort: 'Sort', sortBy: { pull: 'BY PULL', name: 'BY NAME' }, sortL: 'Sort the roster {by}',
    acoustic: 'ACOUSTIC', acousticL: 'They play acoustic.',
    pulls: 'PULLS {n}', pullsL: 'They bring about {n} people.', pullsNone: 'PULL ?', pullsNoneL: 'You don\'t know yet how many they bring.',
    asks: 'ASKS {pay}', asksL: 'They ask {pay}.', upfront: 'wants {n} up front', upfrontL: 'They want {n} of it up front when they say yes.',
    withYou: 'With you: {stage}.',
    promised: 'YOU SAID YOU\'D BOOK THEM', promisedL: 'You told them you\'d get them on a show. {n} days left to keep your word.',
    notVetted: 'NOT VETTED', notVettedL: 'You haven\'t looked into them yet.',
    vetGo: { LISTEN: 'LISTEN TO THEM', PAGE: 'LOOK AT THEIR PAGE', AROUND: 'ASK AROUND' },
    vetGoL: { LISTEN: 'Listen to {band} and hear what they sound like', PAGE: 'Look at {band}\'s page and old flyers', AROUND: 'Ask around about {band}' },
    vetWait: 'You asked around about them. The answer comes in the morning.',
    vetFlag: 'BAD NEWS',
    playing: 'PLAYING THAT WEEK', playingL: 'They already have something that night.',
    playingLots: 'PLAYING A LOT', playingLotsL: 'They\'re free that night, but they\'ve been playing a lot.',
    freeThen: 'FREE THAT NIGHT', freeThenL: 'They\'re free that night.',
    beefWith: 'BAD BLOOD WITH {name}', beefWithL: 'They don\'t get along with {name}, who\'s on the bill.',
    onBill: 'ON THE BILL', onBillL: 'They\'re on the bill already.', putL: 'Press to put them in the next open slot.',
    bill: 'THE BILL', billL: 'The bill, in running order',
    free: 'Drafting is free. Asking costs time.',
    slot3L: 'Slot 3 is open. Three bands is usual, and two can play the night.',
    slot4: 'Optional: drag a band here', slot4L: 'A fourth band is optional. Drag one here if you want one.',
    slot: 'SLOT {n}', slotName: { OPEN: 'OPENS', MIDDLE: 'MIDDLE', CLOSE: 'CLOSES' },
    slotEmpty: 'Drag a band here', slotEmptyL: 'Slot {n} is empty. Go to the roster and pick a band for it.',
    slotL: 'Slot {n}: {band}, {state}{time}. Opens their page.',
    touring: 'TOURING',
    state: { PENCIL: 'NOT ASKED YET', WAIT: 'WAITING ON {name}', YES: 'SAID YES', COUNTER: 'CAME BACK WITH A NUMBER', NO: 'SAID NO', GONE: 'PULLED OUT', TOLD0: 'NOT TOLD YET' },
    solo: 'SOLO SET',
    onAt: 'ON AT {t}',
    up: 'Move {band} earlier', down: 'Move {band} later',
    takeOff: 'TAKE OFF', takeOffL: 'Take {band} off the bill',
    offSure: '{band} said yes. Taking them off now costs you trust with them. Go ahead?', offYes: 'Take them off', offNo: 'Keep them',
    full: 'The bill is full at four bands. Take one off first.',
    math: 'THE MATH', mathL: 'What this bill does to the night',
    mathNone: 'Put a band on the bill and the notebook works out what it does.',
    order: { UP: 'USUAL', DOWN: 'NOT USUAL', FLAT: '-' }, kept: 'KEPT', none: '-',
    dir: { UP: 'helps', DOWN: 'hurts', FLAT: 'about even', Q: 'you don\'t know yet' },
    fewer: 'about {n} fewer', more: 'about {n} more', same: 'no real change',
    togetherMore: 'All together, this bill brings about {n} more people.', togetherFewer: 'All together, this bill brings about {n} fewer people.',
    togetherSame: 'All together, this bill makes no real change to the crowd.',
    night: 'THE NIGHT AS IT LOOKS',
    heads: 'Crowd guess: {lo} to {hi} people', headsOne: 'Crowd guess: about {lo} people',
    guessCount: 'Counting {names}.', guessCountIf: 'Counting {names}, if they all say yes.',
    guessOver: 'More than the room holds: expect a line.',
    guessUnder: { SHORT_NOTICE: 'Short notice is costing you about {n} people.', WEEKNIGHT: 'A weeknight is costing you about {n} people.',
                  NO_FLYER: 'No flyer up yet is costing you about {n} people.', BILL: 'This bill doesn\'t pull together: about {n} fewer people.' },
    door: 'At {price} a head, that\'s about {lo} to {hi} at the door.',
    doorDonation: 'It\'s a donation at the door, so the money is anybody\'s guess.',
    owed: 'You owe {n} at the end of the night even if nobody comes.',
    owedAll: 'If everyone you\'ve drafted says yes: {n}.',
    oweGloss: 'These are your promised costs: what you\'ve promised to pay whatever the door does.',
    oweTerms: { ROOM: 'what the room asks for the night', SOUND: 'what the room asks for sound', HOST: 'the host\'s share' }, oweMeal: 'a meal for the touring band',
    heads0: 'Crowd guess: not enough out there yet to guess.', heads0L: 'Nobody would hear about this show yet. Make the flyer and pick the ways to get the word out, and the guess fills in.',
    oweIf: 'if they say yes', oweDone: 'already paid', oweParts: 'What it is made of', oweL: 'Press to see what makes up this number',
    upfrontTotal: '{n} of that goes out up front, when the bands say yes.',
    noRoomYet: 'Once a room has given you the night, the notebook can guess the crowd.',
    asksHead: 'THE ASKS',
    asksNone: 'There\'s nobody to ask yet. Put local bands on the bill first.',
    asksEarly: 'Most bookers wait until the room is booked before they ask the bands.',
    check: 'CHECK THEIR SCHEDULE', checkL: 'Check whether {band} are free that night',
    ask: 'ASK THEM', askL: 'Ask {band} to play',
    shortNote: '{n} days is short notice for a band that doesn\'t know you.', shortNote1: 'Tomorrow is short notice for a band that doesn\'t know you.', shortNoteWell: '{n} days is short notice for a band that doesn\'t know you well.', shortNoteWell1: 'Tomorrow is short notice for a band that doesn\'t know you well.',
    askAgain: 'ASK AGAIN', askAgainL: 'Ask {band} again', askAgainLater: 'There isn\'t time left tonight to ask {band} again.',
    sched: { FREE: 'Free that night.', LOTS: 'Free that night, but they\'ve been playing a lot.', BUSY: 'They already have something that night.' },
    badBlood: 'ASK ABOUT BAD BLOOD', badBloodL: 'Ask around whether anybody on this bill has a problem with anybody else on it',
    beefKnown: '{a} and {b} don\'t get along. {why}',
    hole: 'A HOLE IN THE BILL',
    troubleWhat: { BILL_BEEF: '{band} pulled out. They won\'t play with {other}.', SOLO_INSTEAD: 'The rest of {band} got called in to work. They offered to play a solo acoustic set.' },
    droppedWhat: '{band} pulled out: {why}.',
    room: 'THE ROOM', flyer: 'THE FLYER', word: 'THE WORD',
    roomNone: 'No room yet.', roomBooked: 'Booked at {room} for {d}.', roomHeld: '{room} is keeping {d} for you until they have this: {need}.',
    roomYours: '{room} has what it asked for, so {d} is yours in the morning.',
    roomOffer: '{room} has offered {nights}.', roomWait: 'You asked {rooms} about a date. Answers come in the morning.',
    flyerMade: 'The flyer is made.', flyerPasted: 'The flyer is pasted up but not made yet.', flyerNone: 'No flyer yet.',
    flyerWait: 'It gets made once every band on the bill has said yes.',
    wordLine: '{n} of {of} ways of getting the word out are done.', wordNone: 'There\'s nothing to do about it until the flyer is made.',
    details: 'THE DETAILS', detailsL: 'The deal, the door price, and who runs sound and the door'
  };

  /* bigger moves (B1, B2, B3, B5): the town's week by name, bands you have watched, who offered what, the worst case at the offer,
   * and the two ways to start the next show. Added to the tables above so every label is read the usual way (SB.text.label). */
  Object.assign(SB.Content.ui.shows, {
    townHead: 'THIS WEEK IN TOWN',
    townL: 'The shows in town over the next two weeks',
    townRow: '{d} · {band} at {room}',
    townRowNoBand: '{d} · a show at {room}',
    townTonight: 'Tonight · {band} at {room}, and it\'s on your to-do list.',
    townTonightNoBand: 'Tonight · a show at {room}, and it\'s on your to-do list.',
    townTonightPlain: 'Tonight · {band} at {room}.',
    townTonightPlainNoBand: 'Tonight · a show at {room}.',
    townNone: 'Nothing is on in town for the next two weeks.',
    nextBand: '{band} wrote about {dow} the {d:ord}.',
    nextBandBtn: 'OPEN THEIR MESSAGE',
    nextBandL: 'Open the phone and read what {band} wrote',
    nextNight: '{room} has {dow} the {d:ord} open, and they\'d have you back.',
    nextNightBtn: 'TAKE THAT NIGHT',
    nextNightL: 'Book {room} for {dow} the {d:ord}',
    nextL: 'Two ways to start the next show'
  });
  Object.assign(SB.Content.ui.show, {
    sameNight: 'Same night: {band} at {room}.',
    sameNightNoBand: 'Same night: a show at {room}.',
    offersHead: 'WHO OFFERED',
    offersL: 'People who offered to help with this show',
    offerBack: 'They\'ll ask you for something back later.',
    offerNo: 'Not right now.',
    offerTake: {
      DOOR: 'LET {name:upper} SIT THE DOOR', SOUND: 'USE {name:upper}\'S PA', FLOOR: '{name:upper}\'S FLOOR FOR THE BAND', BAND: 'PUT {name:upper}\'S BAND ON FIRST'
    },
    offerTakeL: {
      DOOR: 'Let {name} sit the door at this show', SOUND: 'Use {name}\'s PA and let {name} run sound at this show',
      FLOOR: 'Put the touring band on {name}\'s floor for this show', BAND: 'Put {name}\'s band first on this bill'
    },
    offerTaken: {
      DOOR: '{name} is on your door. You owe {name} one.', SOUND: '{name} is running sound. You owe {name} one.',
      FLOOR: '{name} has the touring band\'s floor. You owe {name} one.', BAND: '{name}\'s band opens. You owe {name} one.'
    },
    soundFavour: '{name} · $0, a favour',
    fewCover: 'If only {n} come, you cover {amount:money} yourself.',
    fewDoor: 'Even if only {n} come, the door covers it.'
  });
  SB.Content.ui.bill.read.watched = 'you\'ve watched them play';
  Object.assign(SB.Content.ui.spread, {
    seen: 'seen them {when}',
    seenToday: 'tonight', seenYesterday: 'yesterday', seenWeek: 'a week ago', seenWeeks: '{n} weeks ago', seenMonths: '{n} months ago'
  });

  /* ================================================================ */
  /* SB.UI.cuDraw: the paste-up pieces the clipboard, the sticker      */
  /* sheet and the key hooks share (design/spec/07-desk.md 2 and 2b)   */
  /* ================================================================ */
  /* One sign per kind of action, the same everywhere:
   *   a label-maker strip (black tape, white capitals) = open it or do it      -> strip(), thing({ strip })
   *   a tear-off tab along the foot of a slip          = pick one of these     -> tabs()
   *   a drawn box                                      = tick it               -> tickThing()
   *   a sticker or note with a lifted corner           = drag it (or tap it, then tap where it goes)
   * Reading matter (typed slips, heads, stamps already inked) carries none of them.
   * Every drawn piece goes through the copier: its SVG is rasterised, run through SB.DeskKit.photocopy (the desk's
   * and the flyers' toner pass) and swapped in as an image, cached by its markup, so the close-ups and the desk come
   * out of one machine. Without a canvas (Node) the SVG stays inline. */

  SB.UI.cuDraw = (function () {
    var TONER = '#141413', PAPER = '#f4f2ea', BONE = '#e7ddc4', GRAY = '#77756f';
    function K() { return SB.DeskKit; }
    function h(t, a, k) { return SB.UI.h(t, a, k); }
    function f(n) { return Math.round(n * 10) / 10; }
    function num(v) { return typeof v === 'number' && isFinite(v); }
    /* drawings are made in stage-scaled units (--p, one px of the old 1280 x 800 layout) and shown at w by h of them whatever the window;
       the copier rasters them as finely as the screen shows them */
    function pxPerP() { return (SB.UI.unit ? SB.UI.unit() : 0.8) * 1.25; }
    function res() { return SB.Finish && SB.Finish.res ? SB.Finish.res() : Math.max(1, Math.min(4, pxPerP() * ((typeof window !== 'undefined' && window.devicePixelRatio) || 1))); }
    function pu(n) { return 'calc(var(--p) * ' + f(n) + ')'; }
    function fonts(m) { return SB.Finish && SB.Finish.withFonts ? SB.Finish.withFonts(m) : m; }
    var DEFS = null;
    function defs() { if (DEFS === null) { try { DEFS = K().defs(); } catch (e) { DEFS = ''; } } return DEFS; }
    function svg(inner, w, ht) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(w) + ' ' + f(ht) + '" width="' + f(w) + '" height="' + f(ht) + '" aria-hidden="true" focusable="false">' + defs() + inner + '</svg>';
    }

    /* ---- the copier ---- */
    var cache = {}, cacheKeys = [], queue = [], waiting = {}, busy = false;
    function hash(s) { var a = 5381, b = 52711, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = ((a << 5) + a + c) | 0; b = ((b << 5) + b ^ c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length; }
    function canCopy() {
      return typeof document !== 'undefined' && document.createElement && typeof Image !== 'undefined' && typeof Blob !== 'undefined' &&
             typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && !!(SB.DeskKit && SB.DeskKit.photocopy) && !!(document.body && document.body.getBoundingClientRect);
    }
    /* the kit numbers its clip paths from a running count, so the same drawing differs between renders; the cache key
       renumbers them so a redraw of the same piece finds its copy */
    function norm(m) { var map = {}, n = 0; return m.replace(/\b(pc|ph|dk)(\d+)\b/g, function (all) { if (!map[all]) { map[all] = 'z' + n; n += 1; } return map[all]; }); }
    function imgHtml(url, w, ht) { return '<img alt="" draggable="false" src="' + url + '" width="' + f(w) + '" height="' + f(ht) + '">'; }
    function remember(key, url) {
      cache[key] = url; cacheKeys.push(key);
      if (cacheKeys.length > 600) { var old = cacheKeys.shift(); K().dropUrl(cache[old]); delete cache[old]; }
    }
    function pump() {
      if (busy || !queue.length) return;
      var job = queue.shift(), url, im, scale = job.res;
      busy = true;
      function done(dataUrl) {
        var list = waiting[job.key] || [];
        delete waiting[job.key];
        if (dataUrl) remember(job.key, dataUrl);
        list.forEach(function (el) { if (dataUrl && el.getAttribute('data-copy') === job.key) { el.innerHTML = imgHtml(dataUrl, job.w, job.ht); el.classList.add('is-copied'); } });
        busy = false;
        setTimeout(pump, 0);
      }
      try { url = URL.createObjectURL(new Blob([fonts(job.markup)], { type: 'image/svg+xml' })); } catch (e) { done(null); return; }
      im = new Image();
      im.onload = function () {
        var c, cw = Math.max(2, Math.round(job.w * scale)), ch = Math.max(2, Math.round(job.ht * scale));
        try {
          c = K().copyCanvas(cw, ch);
          c.ctx.drawImage(im, 0, 0, cw, ch);
        } catch (e) { c = null; }
        URL.revokeObjectURL(url);
        if (!c) { done(null); return; }
        K().photocopyAsync(c.ctx, cw, ch, job.key, { px: scale, streaks: Math.max(1, Math.round(cw / 400)), amp: 0.14 }, function (ok) {
          if (ok) K().copyUrl(c.cv, done); else done(null);
        });
      };
      im.onerror = function () { URL.revokeObjectURL(url); done(null); };
      im.src = url;
    }
    /** art(inner, w, ht, cls): a drawn piece, w by ht px, as a span; it is photocopied when it can be. */
    function art(inner, w, ht, cls) {
      var markup = svg(inner, w, ht), key, r = res(), el = h('span', { class: 'cb-art' + (cls ? ' ' + cls : ''), aria: { hidden: 'true' }, style: { width: pu(w), height: pu(ht), aspectRatio: f(w) + ' / ' + f(ht) } });
      if (!canCopy()) { el.innerHTML = markup; return el; }
      key = hash(norm(markup)) + '@' + r;
      el.setAttribute('data-copy', key);
      if (cache[key]) { el.innerHTML = imgHtml(cache[key], w, ht); el.classList.add('is-copied'); return el; }
      el.innerHTML = markup;
      if (!waiting[key]) { waiting[key] = []; queue.push({ key: key, markup: markup, w: w, ht: ht, res: r }); }
      waiting[key].push(el);
      pump();
      return el;
    }
    /** thumb(flyer, wP, flat): the flyer thumbnail part, rastered as finely as the screen shows it and shown wP units wide (its tilt unless flat) */
    function thumb(flyer, wP, flat) {
      var el = SB.UI.parts.flyerThumb(flyer, Math.max(wP, Math.round(wP * res()))), bl;
      if (!el) return el;
      el.style.width = pu(wP);
      /* drawn finer than it shows: the drawing fills the wP-wide thumbnail (left at its drawn width it came out twice as
         wide and lay over the clipboard's notes) */
      var cv = el.querySelector ? el.querySelector('canvas') : null;
      if (cv) cv.style.width = '100%';
      if (flat) el.style.transform = 'none';
      bl = el.querySelector ? el.querySelector('.sb-flyer-blank') : null;
      if (bl) bl.style.height = pu(wP * 1.3);
      return el;
    }
    function strip0(m) { return String(m || '').replace(/<title>[\s\S]*?<\/title>/g, '').replace(/ role="img"/, '').replace(/ aria-label="[^"]*"/, ''); }
    /** place(markup, x, y): put a whole <svg> string inside another at x, y. */
    function place(m, x, y) { return strip0(m).replace('<svg', '<svg x="' + f(x) + '" y="' + f(y) + '"'); }
    function cityInk() {
      var s = SB.UI.game ? SB.UI.game() : null, p = null;
      try { p = s ? SB.Cities.pack(s) : null; } catch (e) { p = null; }
      var inks = p && p.style && p.style.cityInks ? p.style.cityInks : ['fireRed', 'bayouTeal'];
      return [K().ink(inks[0]), K().ink(inks[1] || inks[0])];
    }
    /** hot(): what needs the player is marked in toner with a highlighter swipe behind it (swipe()), never a red */
    function hot() { return TONER; }
    /** swipe(x, y, w, s): one real highlighter swipe across something that needs the player, centred on y */
    function swipe(x, y, w, s) { s = s || 14; return '<path d="M' + f(x) + ' ' + f(y + 1) + 'L' + f(x + w) + ' ' + f(y - 1) + '" stroke="' + K().ink('fluorYellow') + '" stroke-opacity=".62" stroke-width="' + f(s) + '" stroke-linecap="butt"/>'; }
    function blue() { return K().ink('ballpointBlue'); }

    /* ---- lettering ---- */
    function marker(t, x, y, s, o) { return K().marker(String(t), x, y, s, o || {}); }
    function mw(t, s, o) { return K().markerWidth(String(t), s, o); }
    function type(t, x, y, s, o) { return K().type(String(t), x, y, s, o || {}); }
    function tw(t, s) { return K().typeWidth(String(t), s); }
    function letter(t, x, y, s, o) { return K().letter(String(t), x, y, s, o || {}); }
    function lw(t, s) { return K().letterWidth(String(t), s); }
    /** word(t, s, o): a heading in marker capitals, sized to its own piece (reading matter: it is not a control) */
    function word(t, s, o) {
      o = o || {};
      t = String(t).toUpperCase();
      var w = mw(t, s) + 12;
      return art(marker(t, 5, s + 4, s, { fill: o.ink || TONER, seed: 'w' + t, rot: o.rot || 0, halo: o.halo }), w, s + 12, 'cb-word' + (o.cls ? ' ' + o.cls : ''));
    }
    /** typed(t, s): a short typed line as a drawn piece */
    function typed(t, s, o) { o = o || {}; var w = tw(t, s) + 8; return art(type(t, 4, s + 2, s, { fill: o.ink, bold: o.bold }), w, s + 7, o.cls); }

    /* ---- the label-maker strip: black tape, white embossed capitals, a white edge: open it, or do it ---- */
    function stripW(t, s) { return tw(String(t).toUpperCase(), s) + s * 1.5 + 6; }
    function strip(t, x, y, s, o) {
      o = o || {};
      t = String(t).toUpperCase();
      var w = stripW(t, s), ht = s * 1.75 + 4, ground = o.ground || TONER, ink = o.ink || PAPER;
      return '<g transform="rotate(' + f(o.rot || 0) + ' ' + f(x + w / 2) + ' ' + f(y + ht / 2) + ')">' +
        '<path d="M' + f(x + 3) + ' ' + f(y + 4) + 'h' + f(w) + 'v' + f(ht) + 'h' + f(-w) + 'Z" fill="#000" fill-opacity=".6"/>' +
        '<path d="M' + f(x) + ' ' + f(y) + 'h' + f(w) + 'l-2 ' + f(ht / 2) + 'l2 ' + f(ht / 2) + 'h' + f(-w) + 'l2 ' + f(-ht / 2) + 'Z" fill="' + ground + '"/>' +
        '<path d="M' + f(x + 3) + ' ' + f(y + 2.5) + 'h' + f(w - 6) + 'M' + f(x + 3) + ' ' + f(y + ht - 2.5) + 'h' + f(w - 6) + '" stroke="' + ink + '" stroke-width="1.1" stroke-opacity=".75"/>' +
        type(t, x + s * 0.75 + 3, y + ht / 2 + s * 0.36, s, { fill: ink, bold: true }) + '</g>';
    }
    /** stripArt(t, s, o): a strip as its own piece (inverts on hover and focus, through CSS). */
    function stripArt(t, s, o) { s = s || 13; return art(strip(t, 2, 2, s, o), stripW(t, s) + 8, s * 1.75 + 12, 'cb-strip'); }

    /** thing(o): a drawn thing you tap. o = { cls, label, svg, w, h, kids, onClick, fk, pressed, disabled, drop, on, strip, stripSize }
     *  o.strip puts the label-maker strip on the thing's top-left corner (or makes the strip the whole thing when there is no svg). */
    function thing(o) {
      var kids = [];
      if (o.svg) kids.push(art(o.svg, o.w, o.h));
      else if (o.el) kids.push(o.el);
      if (o.strip) kids.push(stripArt(o.strip, o.stripSize || (o.svg || o.el ? 11 : 13), o.stripOpts));
      if (o.kids) kids = kids.concat(o.kids);
      return h('button', { type: 'button', class: 'cb-thing pz-hl' + ((o.svg || o.el) && o.strip ? ' has-strip' : '') + (!o.svg && !o.el && o.strip ? ' is-strip' : '') + (o.cls ? ' ' + o.cls : ''), title: o.title || null,
        aria: { label: o.label, pressed: o.pressed === undefined ? null : String(!!o.pressed) },
        data: { fk: o.fk || null, drop: o.drop || null, tut: o.tut || null, 'tut-ref': o.tutRef || null }, disabled: !!o.disabled,
        on: o.on || (typeof o.onClick === 'function' ? { click: o.onClick } : null) }, kids);
    }
    /** listen(o): a small typed control that plays a loop (SB.Audio) and reads "stop" while it plays; null when there is
     *  nothing to hear. o = { band } for one band's loop, or { bill: [bands] } for the bill in order; o.text, o.stopText, o.label, o.fk */
    function listen(o) {
      var A = SB.Audio, band = o.band, bill = o.bill, box, off, any;
      if (!A) return null;
      any = band ? A.has(band) : (bill || []).some(function (b) { return A.has(b); });
      if (!any) return null;
      box = h('span', { class: 'cb-listen' });
      function draw() {
        var n = A.now(), on = band ? (n.kind === 'band' && n.bandId === band.id) : n.kind === 'bill', t = on ? (o.stopText || 'stop') : (o.text || 'listen'),
            icon = on ? '<path d="M2 3H12V13H2Z" fill="' + TONER + '"/>' : '<path d="M2 2L13 8L2 14Z" fill="' + TONER + '"/>',
            doc = typeof document !== 'undefined' ? document : null, had = !!(doc && doc.activeElement && box.contains && box.contains(doc.activeElement)), el;
        SB.UI.clear(box);
        el = thing({ cls: 'cb-listenbtn' + (on ? ' is-on' : ''), label: (o.label || t) + (on ? ' (' + (o.stopText || 'stop') + ')' : ''), pressed: on, fk: o.fk,
          svg: icon + type(t, 18, 13, 12, { bold: true }), w: tw(t, 12) + 24, h: 18,
          onClick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (band) A.playBand(band); else A.playBill(bill); } });
        box.appendChild(el);
        if (had && el.focus) try { el.focus(); } catch (e2) { /* fine */ }
      }
      draw();
      off = A.watch(function () { if (box.isConnected === false) { off(); return; } draw(); });
      return box;
    }
    /** act(text, label, fk, onClick, o): a strip that does something (the commonest control) */
    function act(text, label, fk, onClick, o) { o = o || {}; return thing({ cls: 'cb-act' + (o.cls ? ' ' + o.cls : ''), strip: text, stripSize: o.size || 14, stripOpts: o.hot ? { ground: hot() } : null, label: label, fk: fk, onClick: onClick, disabled: o.disabled, tut: o.tut, tutRef: o.tutRef }); }

    /** tabs(o): a slip of paper with tear-off tabs along its foot: pick one. o = { label, title, items: [{ text, on, label, fk, onClick, art, w, disabled }], stock, size }
     *  The picked tab is torn off: inked solid and hanging loose. */
    function tabs(o) {
      var s = o.size || 12, items = (o.items || []).map(function (it, i) {
        var t = String(it.text || '').toUpperCase(), aw = it.w || 0, w = Math.max(aw + 12, tw(t, s) + 16, 34), th = (it.ah || 0) + s * 2 + 8, out = '', r = K().rng('tab' + t + i);
        out += '<path d="' + K().polyD(K().cutPts(2, 2, w - 4, th - 4, { rng: r, cut: 1.1, torn: it.on ? 't' : '' })) + '" fill="' + (it.on ? TONER : PAPER) + '"/>';
        if (!it.on) out += '<path d="M3 2.5H' + f(w - 3) + '" stroke="' + TONER + '" stroke-width="1.6" stroke-dasharray="3 3"/>' + '<path d="M2 3V' + f(th - 2) + 'M' + f(w - 2) + ' 3V' + f(th - 2) + '" stroke="' + TONER + '" stroke-width="1.2" stroke-opacity=".5"/>';
        if (it.art) out += '<g transform="translate(' + f((w - aw) / 2) + ' 6)">' + it.art + '</g>';
        out += type(t, w / 2, th - s * 0.75 - 1, s, { anchor: 'middle', bold: true, fill: it.on ? PAPER : TONER, maxWidth: w - 8 });
        if (it.no) out += K().line(5, th - s * 0.75 - 4, w - 5, th - s * 0.75 - 7, { seed: 'tno' + i, sw: 2.2 });      // crossed out: it will not fit tonight
        return thing({ cls: 'cb-tab' + (it.on ? ' is-on' : '') + (it.no ? ' cb-nofit' : ''), label: it.label || t, pressed: !!it.on, fk: it.fk, disabled: it.disabled, tut: it.tut, tutRef: it.tutRef, svg: out, w: w, h: th, onClick: it.onClick });
      });
      return h('div', { class: 'cb-tabslip cb-stock-' + (o.stock || 'white') + (o.cls ? ' ' + o.cls : ''), role: 'group', aria: { label: o.label || o.title || '' } }, [
        o.title ? h('span', { class: 'cb-tabtitle', aria: { hidden: 'true' } }, typed(String(o.title).toUpperCase(), 11, { bold: true })) : null,
        h('div', { class: 'cb-tabrow' }, items)
      ]);
    }

    /* ---- marks ---- */
    /** tick(st, s): a drawn box: ticked (DONE, PROMISED, PLANNED), crossed (MISSED), struck (WAIVED), empty (TODO) */
    function tick(st, s) {
      var out = '<path d="M3 3H' + f(s - 3) + 'V' + f(s - 3) + 'H3Z" fill="' + PAPER + '"/>' + K().rect(3, 3, s - 6, s - 6, { seed: 'tk' + s, sw: Math.max(2, s / 9), wob: 0.5, over: 1.2 });
      if (st === 'DONE' || st === 'PROMISED' || st === 'PLANNED') out += K().path([[s * 0.2, s * 0.5], [s * 0.42, s * 0.78], [s * 0.92, s * 0.02]], { seed: 'tkk', sw: Math.max(2.6, s / 7), wob: 0.4, cap: 'square' });
      else if (st === 'MISSED') out += K().xout(s * 0.2, s * 0.2, s * 0.6, s * 0.6, { seed: 'tx', sw: Math.max(2.4, s / 8) });
      else if (st === 'WAIVED') out += K().line(s * 0.1, s * 0.5, s * 0.9, s * 0.5, { seed: 'tw', sw: 2.4 });
      return out;
    }
    /** tickThing(o): a box you tick with its typed words beside it. o = { on, text, label, fk, onClick, size, disabled } */
    function tickThing(o) {
      var s = o.size || 22, t = String(o.text || '');
      return thing({ cls: 'cb-tick' + (o.on ? ' is-on' : ''), label: o.label || t, pressed: !!o.on, fk: o.fk, disabled: o.disabled,
        svg: tick(o.on ? 'DONE' : 'TODO', s) + (t ? type(t, s + 6, s * 0.72, 12, { bold: true }) : ''), w: s + (t ? tw(t, 12) + 12 : 0), h: s, onClick: o.onClick });
    }
    /** mark(st, s): how a job stands, as a mark that is not a box (it is not a control): a check, a cross, a dash, an arrow */
    function mark(st, s) {
      if (st === 'DONE' || st === 'PROMISED' || st === 'PLANNED') return K().path([[s * 0.1, s * 0.5], [s * 0.38, s * 0.85], [s * 0.95, s * 0.05]], { seed: 'mk', sw: s / 6, cap: 'square' });
      if (st === 'MISSED') return K().xout(s * 0.15, s * 0.15, s * 0.7, s * 0.7, { seed: 'mx', sw: s / 7 });
      if (st === 'WAIVED') return K().line(s * 0.1, s * 0.5, s * 0.9, s * 0.5, { seed: 'mw', sw: s / 7 });
      return K().arrow(s * 0.05, s * 0.5, s * 0.9, s * 0.5, { seed: 'ma', sw: s / 8, head: s * 0.35, wob: 1 });
    }
    /** stamp(text, x, y, s, o): an inked rubber stamp: a box and marker capitals, a little rotated; o.on false: barely there */
    function stamp(t, x, y, s, o) {
      o = o || {};
      t = String(t).toUpperCase();
      var w = stampW(t, s), ht = s * 1.9, col = o.ink || TONER, op = o.on === false ? 0.22 : 0.95;
      return '<g opacity="' + op + '" transform="rotate(' + f(o.rot || 0) + ' ' + f(x + w / 2) + ' ' + f(y + ht / 2) + ')" filter="url(#dk-toner)">' +
        K().rect(x + 1, y + 1, w - 2, ht - 2, { seed: 'stp' + t, sw: Math.max(2, s / 5), stroke: col, wob: 0.8, over: 0.5 }) +
        marker(t, x + s * 0.55, y + ht / 2 + s / 2, s, { fill: col, seed: 'sp' + t, vary: 0.06, tilt: 2, rough: false }) + '</g>';
    }
    /** bang(x, y, s, ink): a marker "!!" (needs you now), baseline at y */
    function bang(x, y, s, ink) {
      var c = ink || hot(), out = swipe(x - s * 0.2, y - s * 0.45, s * 1.1, s * 0.9), i;
      for (i = 0; i < 2; i++) out += '<path d="M' + f(x + i * s * 0.42) + ' ' + f(y - s) + 'h' + f(s * 0.26) + 'l' + f(-s * 0.06) + ' ' + f(s * 0.68) + 'h' + f(-s * 0.14) + 'Z M' + f(x + i * s * 0.42 + s * 0.02) + ' ' + f(y - s * 0.18) + 'h' + f(s * 0.2) + 'v' + f(s * 0.18) + 'h' + f(-s * 0.2) + 'Z" fill="' + c + '"/>';
      return out;
    }
    function stampW(t, s) { return mw(String(t).toUpperCase(), s) + s * 1.1 + 4; }

    /* ---- heads: angular silhouettes cut from a copy ---- */
    function headPts(cx, by, s) {
      var hy = by - s * 0.66, r = s * 0.24;
      return {
        head: [[cx - r * 0.85, hy - r * 0.55], [cx - r * 0.35, hy - r], [cx + r * 0.45, hy - r * 0.95], [cx + r * 0.9, hy - r * 0.4], [cx + r * 0.8, hy + r * 0.55], [cx + r * 0.25, hy + r], [cx - r * 0.45, hy + r * 0.9], [cx - r * 0.95, hy + r * 0.3]],
        body: [[cx - s * 0.42, by], [cx - s * 0.36, by - s * 0.3], [cx - s * 0.12, by - s * 0.4], [cx + s * 0.12, by - s * 0.4], [cx + s * 0.36, by - s * 0.3], [cx + s * 0.42, by]]
      };
    }
    /** head(cx, by, s, o): o.mode 'solid' (toner), 'open' (white cut paper, toner edge), 'dots' (halftone), 'ink' (o.ink); o.op */
    function head(cx, by, s, o) {
      o = o || {};
      var p = headPts(cx, by, s), d = K().polyD(p.head) + K().polyD(p.body), mode = o.mode || 'solid', op = o.op === undefined ? 1 : o.op, out;
      if (mode === 'open') out = '<path d="' + d + '" fill="' + PAPER + '" stroke="' + (o.ink || TONER) + '" stroke-width="1.5" stroke-linejoin="miter"' + (o.dash ? ' stroke-dasharray="2 2"' : '') + '/>';
      else if (mode === 'dots') out = '<path d="' + d + '" fill="url(#dk-ht3)"/>';
      else out = '<path d="' + d + '" fill="' + (mode === 'ink' ? (o.ink || hot()) : TONER) + '"/>';
      return '<g opacity="' + f(op) + '">' + out + '</g>';
    }
    function niceUnit(max, per) {
      var raw = Math.max(1, max / per), steps = [1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100, 200, 250, 500, 1000], i;
      for (i = 0; i < steps.length; i++) if (steps[i] >= raw) return steps[i];
      return Math.ceil(raw);
    }
    /** crowd(o): rows of heads, the figure hand-lettered beside each row.
     *  o = { par, lo, hi, cap, even, add: { lo, hi }, w } -> element. Your call is a solid row fading into a range. */
    function crowd(o) {
      var L = function (k, c) { return SB.text.label('ui.show.' + k, c); }, per = o.per || 22, step = 17, x0 = 8, rows = [], out = '', y = 58,
          max = Math.max(1, o.par || 0, o.hi || 0, o.cap || 0, o.add ? o.add.hi || 0 : 0), unit = niceUnit(max, per), i, n, a, b, r, W = x0 + per * step + 96;
      per = Math.min(per, Math.max(8, Math.ceil(max / unit) + 1)); W = x0 + per * step + 96;   // no empty yards of paper to the right of a small crowd
      function xAt(v) { return x0 + Math.min(per + 0.5, v / unit) * step; }
      if (num(o.par)) rows.push({ k: 'par', label: L('par'), fig: String(Math.round(o.par)), draw: function (yy) {
        var s = ''; n = Math.max(1, Math.round(o.par / unit));
        for (i = 0; i < Math.min(per, n); i++) s += head(x0 + i * step + 5, yy, 24, { mode: 'open' });
        return s; } });
      if (num(o.lo) && num(o.hi) && o.hi > 0) rows.push({ k: 'call', label: L('call'), fig: Math.round(o.lo) + '-' + Math.round(o.hi), draw: function (yy) {
        var s = ''; a = Math.round(o.lo / unit); b = Math.max(a, Math.round(o.hi / unit));
        for (i = 0; i < Math.min(per, b); i++) s += head(x0 + i * step + 5, yy, 24, i < a ? { mode: 'solid' } : { mode: 'dots', op: Math.max(0.25, 1 - (i - a + 1) / (b - a + 2)) });
        return s; } });
      else rows.push({ k: 'call', label: L('call'), fig: '?', draw: function () { return ''; } });
      if (o.add && num(o.add.hi) && o.add.hi > 0) rows.push({ k: 'add', label: L('withThem'), fig: Math.round(o.add.lo) + '-' + Math.round(o.add.hi), draw: function (yy) {
        var s = ''; a = Math.round(o.add.lo / unit); b = Math.max(a, Math.round(o.add.hi / unit));
        for (i = 0; i < Math.min(per, b); i++) s += head(x0 + i * step + 5, yy, 24, i < a ? { mode: 'ink', ink: blue() } : { mode: 'open', ink: blue(), dash: true });
        return s; } });
      rows.forEach(function (row, k) {
        r = y + k * 56;
        out += type(row.label, 4, r - 30, 12, { bold: true, fill: row.k === 'add' ? blue() : TONER });
        out += row.draw(r);
        if (!(o.noCallFig && row.k === 'call' && row.fig !== '?')) out += marker(row.fig, x0 + per * step + 12, r, 22, { fill: row.k === 'add' ? blue() : TONER, seed: 'cf' + row.k + row.fig });
      });
      var bot = y + rows.length * 56 - 34;
      if (num(o.cap) && o.cap > 0) {
        out += K().line(xAt(o.cap), 22, xAt(o.cap), bot, { seed: 'cap', sw: 3, dash: '6 4', over: 0 });
        out += type(L('full') + ' ' + o.cap, xAt(o.cap) - 6, bot + 15, 12, { bold: true, anchor: 'end' });
      }
      if (num(o.even) && o.even > 0) {
        out += K().line(xAt(o.even), 22, xAt(o.even), bot, { seed: 'even', sw: 2, over: 0 });
        out += type('$ ' + L('even') + ' ' + o.even, xAt(o.even) + 4, 14, 12, { bold: true });
      }
      if (unit > 1) out += head(10, bot + 18, 16) + type('= ' + unit, 22, bot + 15, 12, { bold: true });
      rows.forEach(function (row) { W = Math.max(W, x0 + per * step + 30 + mw(row.fig, 22)); });   // the widest figure fits
      var lab = rows.map(function (row) { return row.k === 'par' ? L('crowdPar', { n: row.fig }) : (row.k === 'call' && row.fig !== '?' ? L('crowdCall', { lo: row.fig.split('-')[0], hi: row.fig.split('-')[1] }) : row.label + ' ' + row.fig); }).join(' ') + (num(o.cap) ? ', ' + L('full') + ' ' + o.cap : '') + (num(o.even) ? ', ' + L('even') + ' ' + o.even : '');
      return h('div', { class: 'cb-crowd', role: 'img', aria: { label: lab } }, [art(out, W, bot + 22)]);
    }
    /** unknowns(list): question-mark scraps; each opens its notebook page (so it carries a strip) */
    function unknowns(list) {
      if (!list || !list.length) return null;
      return h('div', { class: 'cb-scraps' }, list.slice(0, 3).map(function (u, i) {
        var t = String(u.label || u.key || '?'), w = Math.min(230, Math.max(96, tw(t, 12) + 50)), out = '';
        out += K().paper(4, 6, w - 10, 50, { seed: 'uq' + i, stock: 'white', torn: 'tr', rot: i % 2 ? 2 : -2, sx: 3, sy: 4, burn: 0.4,
          inner: marker('?', 12, 46, 34, { seed: 'uqm' + i }) + type(t, 40, 34, 12, { bold: true, maxWidth: w - 54 }) });
        return thing({ cls: 'cb-scrap', label: SB.text.label('ui.show.unknownL', { what: t }), svg: out, w: w, h: 60, strip: '?', stripSize: 12,
          onClick: function () { SB.UI.go('notebook', { key: u.key }); } });
      }));
    }
    /** face(id, s, o): a stamped face, like a xeroxed photo-booth frame: a toner square, a head cut in its own ink. o.past fades it. */
    function face(id, s, o) {
      o = o || {};
      var r = K().rng('face:' + id), inkA = TONER, out = '', hair = Math.floor(r.next() * 4), p, k = s / 40;
      try { inkA = SB.Identity.inks(id).a; } catch (e) { inkA = GRAY; }
      out += '<path d="M2 2H' + f(s - 2) + 'V' + f(s - 2) + 'H2Z" fill="' + PAPER + '" stroke="' + TONER + '" stroke-width="2"/>';
      out += K().dotsRect(2, 2, s - 4, s - 4, 1);
      p = headPts(s / 2, s - 2, s * 1.15);
      out += '<path d="' + K().polyD(p.body) + '" fill="' + inkA + '"/>';
      out += '<path d="' + K().polyD(p.head) + '" fill="' + TONER + '"/>';
      if (hair === 0) out += '<path d="M' + f(s * 0.3) + ' ' + f(s * 0.3) + 'L' + f(s * 0.5) + ' ' + f(s * 0.08) + 'L' + f(s * 0.7) + ' ' + f(s * 0.3) + 'Z" fill="' + TONER + '"/>';
      else if (hair === 1) { var i; for (i = 0; i < 5; i++) out += '<path d="M' + f(s * (0.33 + i * 0.085)) + ' ' + f(s * 0.3) + 'L' + f(s * (0.3 + i * 0.1)) + ' ' + f(s * 0.06) + '" stroke="' + TONER + '" stroke-width="' + f(2.6 * k + 0.6) + '"/>'; }
      else if (hair === 2) out += '<path d="M' + f(s * 0.24) + ' ' + f(s * 0.78) + 'L' + f(s * 0.26) + ' ' + f(s * 0.28) + 'L' + f(s * 0.5) + ' ' + f(s * 0.16) + 'L' + f(s * 0.74) + ' ' + f(s * 0.28) + 'L' + f(s * 0.76) + ' ' + f(s * 0.78) + 'L' + f(s * 0.66) + ' ' + f(s * 0.5) + 'L' + f(s * 0.34) + ' ' + f(s * 0.5) + 'Z" fill="' + TONER + '"/>';
      out += K().dots(K().polyD(p.head.slice(0, 5)), 2, { white: true });
      out += '<path d="M' + f(s * 0.4) + ' ' + f(s * 0.44) + 'h' + f(s * 0.07) + 'M' + f(s * 0.54) + ' ' + f(s * 0.44) + 'h' + f(s * 0.07) + '" stroke="' + PAPER + '" stroke-width="' + f(1.6 * k + 0.6) + '"/>';
      return '<g' + (o.past ? ' opacity=".4"' : '') + '>' + out + '</g>';
    }
    /** heartMeter(v, cx, cy, s, id): a sharpie heart outline, hatched in as far as the value 0..100 goes */
    function heartMeter(v, cx, cy, s, id) {
      var top = cy - s / 2, fillH = s * Math.max(0, Math.min(100, v || 0)) / 100, cid = 'hm' + String(id).replace(/[^a-z0-9]/gi, '');
      return '<defs><clipPath id="' + cid + '"><rect x="' + f(cx - s) + '" y="' + f(top + s - fillH) + '" width="' + f(s * 2) + '" height="' + f(fillH + 2) + '"/></clipPath></defs>' +
        K().heart(cx, cy, s, { seed: cid + 'o', fill: PAPER }) + '<g clip-path="url(#' + cid + ')">' + K().heart(cx, cy, s, { seed: cid + 'o', fill: TONER }) + '</g>';
    }
    /** highlighter(window, today, planned, w): the job's window as highlighter streaks on a ruler of days */
    function highlighter(win, today, planned, w) {
      win = win || {};
      var pts = [win.opens, win.idealUntil, win.lateFrom, win.missedAt, today, planned].filter(num), a, b, span, out = '', ht = 18;
      if (!pts.length) return '';
      a = Math.min.apply(null, pts); b = Math.max.apply(null, pts) + 1; span = Math.max(1, b - a);
      function X(d) { return 4 + (d - a) / span * (w - 8); }
      function streak(from, to, col, op) { if (!num(from) || !num(to) || to < from) return ''; return '<path d="M' + f(X(from)) + ' 9H' + f(X(to + 1)) + '" stroke="' + col + '" stroke-opacity="' + (op || 0.75) + '" stroke-width="12" stroke-linecap="butt"/>'; }
      out += streak(num(win.opens) ? win.opens : a, num(win.idealUntil) ? win.idealUntil : (num(win.lateFrom) ? win.lateFrom - 1 : b - 1), K().ink('fluorYellow'));
      if (num(win.idealUntil) && num(win.lateFrom)) out += streak(win.idealUntil + 1, win.lateFrom - 1, K().ink('fluorYellow'), 0.35);
      if (num(win.lateFrom)) out += K().hatch(X(win.lateFrom), 4, Math.max(2, X(num(win.missedAt) ? win.missedAt : b) - X(win.lateFrom)), 10, { seed: 'hlt', gap: 4, sw: 1.4 });
      if (num(win.missedAt)) out += '<path d="M' + f(X(win.missedAt)) + ' 9H' + f(X(b)) + '" stroke="' + TONER + '" stroke-width="2" stroke-dasharray="3 3"/>';
      out += '<path d="M4 17H' + f(w - 4) + '" stroke="' + TONER + '" stroke-width="1.2"/>';
      if (num(today)) out += K().line(X(today + 0.5), 0, X(today + 0.5), ht, { seed: 'tdy', sw: 3, over: 0 });
      if (num(planned)) out += '<path d="M' + f(X(planned + 0.5)) + ' 2l5 7-5 7-5-7z" fill="' + TONER + '"/>';
      return out;
    }
    /* ---- the clipboard as a thing: masonite, sheets, a steel clip ---- */
    function rrD(x, y, w, ht, rad, r) {
      function jj(a) { return r ? (r.next() * 2 - 1) * a : 0; }
      var x2 = x + w, y2 = y + ht, k = rad;
      return 'M' + f(x + k) + ' ' + f(y + jj(0.6)) + 'L' + f(x2 - k) + ' ' + f(y + jj(0.6)) + 'Q' + f(x2) + ' ' + f(y) + ' ' + f(x2 + jj(0.6)) + ' ' + f(y + k) +
        'L' + f(x2 + jj(0.6)) + ' ' + f(y2 - k) + 'Q' + f(x2) + ' ' + f(y2) + ' ' + f(x2 - k) + ' ' + f(y2 + jj(0.6)) + 'L' + f(x + k) + ' ' + f(y2 + jj(0.6)) +
        'Q' + f(x) + ' ' + f(y2) + ' ' + f(x + jj(0.6)) + ' ' + f(y2 - k) + 'L' + f(x + jj(0.6)) + ' ' + f(y + k) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x + k) + ' ' + f(y) + 'Z';
    }
    /** masonite(x, y, w, h, seed, o): a hardboard clipboard's board: brown masonite with rounded corners, a dark pressed
     *  edge, a mottle and fibre flecks, pale worn scuffs at the corners, scratches. o.s scale (1 = a 230px clipboard). */
    function masonite(x, y, w, ht, seed, o) {
      o = o || {};
      var r = K().rng('mz' + seed), s = o.s || 1, rad = Math.max(3, 10 * s), d = rrD(x, y, w, ht, rad, r), out = '', inner = '', i, n, px, py, a, l,
          dark = '', light = '', scr = '', cid = K().id('pc');
      out += '<path d="' + d + '" transform="translate(' + f(2 + 4 * s) + ' ' + f(3 + 5 * s) + ')" fill="#000" fill-opacity=".64"/>';
      out += '<path d="' + d + '" fill="#7e5c38"/>';
      /* the mottle: big soft patches a shade darker and lighter */
      n = Math.max(4, Math.round(w * ht / 9000));
      for (i = 0; i < n; i++) {
        inner += '<ellipse cx="' + f(x + r.next() * w) + '" cy="' + f(y + r.next() * ht) + '" rx="' + f((18 + r.next() * 60) * Math.max(0.4, s)) + '" ry="' + f((10 + r.next() * 30) * Math.max(0.4, s)) +
          '" fill="' + (r.next() < 0.55 ? '#5c4127' : '#a07a4b') + '" fill-opacity="' + f(0.24 + r.next() * 0.26) + '" transform="rotate(' + f(r.range(-25, 25)) + ' ' + f(x + w / 2) + ' ' + f(y + ht / 2) + ')"/>';
      }
      /* fibre flecks, mostly lying one way */
      n = Math.min(2600, Math.round(w * ht / (o.detail === false ? 600 : 210)));
      for (i = 0; i < n; i++) {
        px = x + r.next() * w; py = y + r.next() * ht; l = (1.5 + r.next() * 5) * Math.max(0.5, s); a = r.range(-0.35, 0.35);
        if (r.next() < 0.7) dark += 'M' + f(px) + ' ' + f(py) + 'l' + f(Math.cos(a) * l) + ' ' + f(Math.sin(a) * l);
        else light += 'M' + f(px) + ' ' + f(py) + 'l' + f(Math.cos(a) * l) + ' ' + f(Math.sin(a) * l);
      }
      inner += '<path d="' + dark + '" stroke="#3e2a17" stroke-opacity=".55" stroke-width="' + f(Math.max(0.6, 0.9 * s)) + '" stroke-linecap="round"/>';
      inner += '<path d="' + light + '" stroke="#b8925f" stroke-opacity=".5" stroke-width="' + f(Math.max(0.5, 0.8 * s)) + '" stroke-linecap="round"/>';
      inner += K().dotsRect(x, y, w, ht, 1, { op: 0.22 });
      /* worn corners and edges: pale scuffs where hands and table wore the face off, a chipped corner */
      [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + ht, -1, -1], [x, y + ht, 1, -1]].forEach(function (c) {
        var sz = (14 + r.next() * 22) * Math.max(0.45, s), pts = [], k, t, rr;
        for (k = 0; k <= 8; k++) { t = (k / 8) * Math.PI / 2; rr = sz * (0.55 + r.next() * 0.6); pts.push([c[0] + c[2] * Math.cos(t) * rr, c[1] + c[3] * Math.sin(t) * rr]); }
        pts.push([c[0], c[1]]);
        inner += '<path d="' + K().polyD(pts) + '" fill="#c7a476" fill-opacity="' + f(0.35 + r.next() * 0.3) + '"/>';
      });
      n = Math.round(8 + 10 * s);
      for (i = 0; i < n; i++) {
        var edge = r.int(0, 3), along = r.next();
        px = edge === 0 || edge === 2 ? x + along * w : (edge === 1 ? x + w - r.next() * 18 * s : x + r.next() * 18 * s);
        py = edge === 1 || edge === 3 ? y + along * ht : (edge === 2 ? y + ht - r.next() * 18 * s : y + r.next() * 18 * s);
        l = (5 + r.next() * 16) * Math.max(0.5, s); a = r.range(-0.6, 0.6) + (edge % 2 ? Math.PI / 2 : 0);
        scr += 'M' + f(px) + ' ' + f(py) + 'l' + f(Math.cos(a) * l) + ' ' + f(Math.sin(a) * l);
      }
      inner += '<path d="' + scr + '" stroke="#ead8b5" stroke-opacity=".6" stroke-width="' + f(Math.max(0.6, 1 * s)) + '" stroke-linecap="round"/>';
      inner += '<path d="' + d + '" fill="none" stroke="#2c1d0f" stroke-opacity=".8" stroke-width="' + f(Math.max(2, 6 * s)) + '"/>';
      inner += '<path d="' + rrD(x + 3 * s + 1, y + 3 * s + 1, w - 6 * s - 2, ht - 6 * s - 2, Math.max(2, rad - 3 * s)) + '" fill="none" stroke="#b28c5c" stroke-opacity=".45" stroke-width="' + f(Math.max(0.6, 1.2 * s)) + '"/>';
      if (o.chip !== false) { px = x + w * (0.2 + r.next() * 0.6); inner += '<path d="M' + f(px) + ' ' + f(y + ht) + 'l' + f(4 * s) + ' ' + f(-5 * s) + 'l' + f(7 * s) + ' ' + f(1 * s) + 'l' + f(3 * s) + ' ' + f(4 * s) + 'Z" fill="#2c1d0f"/>'; }
      out += '<clipPath id="' + cid + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + cid + ')">' + inner + '</g>';
      return out;
    }
    /** typedLines(x, y, w, h, seed, s): rows of typing on a sheet, seen as toner bars (on a page you see only the edge of) */
    function typedLines(x, y, w, ht, seed, s) {
      var r = K().rng('tl' + seed), out = '', yy = y + 16 * s, step = 9 * s;
      for (; yy < y + ht - 10 * s; yy += step) { if (r.next() < 0.15) { yy += step; continue; } out += 'M' + f(x + 10 * s) + ' ' + f(yy) + 'h' + f((w - 20 * s) * (0.45 + r.next() * 0.55)); }
      return '<path d="' + out + '" stroke="#262624" stroke-width="' + f(Math.max(0.8, 2.2 * s)) + '" stroke-dasharray="' + f(5 * s) + ' ' + f(1.2 * s) + '"/>';
    }
    /** topSheet(x, y, w, h, seed, o): the top sheet of copy paper, its bottom right corner curled up; flat paper (words go
     *  on it). o.stock, o.back (the curl's underside), o.curl px, o.burn. */
    function topSheet(x, y, w, ht, seed, o) {
      o = o || {};
      var r = K().rng('ts' + seed), c = o.curl || 0, out = '', pts;
      function jj(a) { return (r.next() * 2 - 1) * a; }
      pts = [[x + jj(0.8), y + jj(0.8)], [x + w * 0.5 + jj(1), y + jj(1)], [x + w + jj(0.8), y + jj(0.8)], [x + w + jj(1), y + ht * 0.5]];
      if (c) pts.push([x + w + jj(0.5), y + ht - c], [x + w - c, y + ht + jj(0.5)]); else pts.push([x + w + jj(0.8), y + ht + jj(0.8)]);
      pts.push([x + w * 0.5 + jj(1), y + ht + jj(1)], [x + jj(0.8), y + ht + jj(0.8)], [x + jj(1), y + ht * 0.5]);
      out += K().paper(0, 0, 0, 0, { pts: pts, seed: seed, stock: o.stock || 'white', burn: o.burn === undefined ? 0.3 : o.burn, sx: o.sx || 3, sy: o.sy || 4, sop: 0.55, shadow: o.shadow });
      if (c) {
        var ax = x + w, ay = y + ht - c, bx = x + w - c, by = y + ht, fx = x + w - c * 0.95, fy = y + ht - c * 0.95,
            flap = 'M' + f(ax) + ' ' + f(ay) + 'Q' + f(fx + c * 0.42) + ' ' + f(fy + c * 0.12) + ' ' + f(fx) + ' ' + f(fy) + 'Q' + f(fx + c * 0.12) + ' ' + f(fy + c * 0.42) + ' ' + f(bx) + ' ' + f(by) + 'Z';
        out += '<path d="' + flap + '" transform="translate(' + f(c * 0.12 + 1) + ' ' + f(c * 0.16 + 1) + ')" fill="#000" fill-opacity=".38"/>';
        out += '<path d="' + flap + '" fill="' + (o.back || '#d6ceb6') + '" stroke="#141413" stroke-opacity=".55" stroke-width="1"/>';
        out += '<path d="M' + f(ax - c * 0.08) + ' ' + f(ay + c * 0.12) + 'L' + f(bx + c * 0.12) + ' ' + f(by - c * 0.08) + '" stroke="#fff" stroke-opacity=".55" stroke-width="' + f(Math.max(1, c * 0.08)) + '"/>';
      }
      return out;
    }
    /** steelClip(x, y, W, seed): a lever clip, xeroxed and cut out: the lever with its slot, the riveted plate, the jaw,
     *  a shine down it, dents and scratches. Drawn in grays so the copier gives it toner grit. W wide, W*0.34 tall. */
    function steelClip(x, y, W, seed) {
      var H = W * 0.34, r = K().rng('stc' + seed), e = Math.max(1.6, W * 0.022), out = '', sil, i, dx, dy;
      function P(pts) { return K().polyD(pts.map(function (p) { return [x + p[0] * W, y + p[1] * H]; })); }
      sil = P([[0.2, 0], [0.8, 0], [0.83, 0.33], [0.99, 0.35], [0.95, 1], [0.05, 1], [0.01, 0.35], [0.17, 0.33]]);
      out += '<defs><linearGradient id="cbsteelA" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#ececE7"/><stop offset=".38" stop-color="#b4b6b1"/>' +
        '<stop offset=".74" stop-color="#6e706c"/><stop offset="1" stop-color="#363734"/></linearGradient>' +
        '<linearGradient id="cbsteelB" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="#9c9e99"/><stop offset=".22" stop-color="#dcded9"/><stop offset=".46" stop-color="#5b5d59"/>' +
        '<stop offset="1" stop-color="#2f302d"/></linearGradient></defs>';
      out += '<path d="' + sil + '" transform="translate(' + f(e + 2) + ' ' + f(e + 3) + ')" fill="#000" fill-opacity=".66" stroke="#000" stroke-opacity=".66" stroke-width="' + f(e * 2) + '" stroke-linejoin="bevel"/>';
      out += '<path d="' + sil + '" fill="#f4f2ea" stroke="#f4f2ea" stroke-width="' + f(e * 2) + '" stroke-linejoin="bevel"/>';
      /* the lever, its slot */
      function Q(pts) { return pts.map(function (p, i) { return (p.length > 2 ? 'Q' + f(x + p[2] * W) + ' ' + f(y + p[3] * H) + ' ' : (i ? 'L' : 'M')) + f(x + p[0] * W) + ' ' + f(y + p[1] * H); }).join('') + 'Z'; }
      out += '<path d="' + Q([[0.2, 0.42], [0.2, 0.2], [0.36, 0.02, 0.2, 0.02], [0.64, 0.02], [0.8, 0.2, 0.8, 0.02], [0.8, 0.42]]) + '" fill="url(#cbsteelB)" stroke="#141413" stroke-width="' + f(Math.max(1, W * 0.006)) + '"/>';
      out += '<path d="' + Q([[0.38, 0.27], [0.38, 0.2], [0.42, 0.11, 0.38, 0.11], [0.58, 0.11], [0.62, 0.2, 0.62, 0.11], [0.62, 0.27]]) + '" fill="#141413"/>';
      /* the plate, riveted to the board, and the rolled jaw over the paper */
      out += '<path d="' + P([[0.03, 0.37], [0.97, 0.37], [0.935, 0.8], [0.065, 0.8]]) + '" fill="url(#cbsteelA)" stroke="#141413" stroke-width="' + f(Math.max(1, W * 0.006)) + '"/>';
      out += '<path d="' + P([[0.065, 0.78], [0.935, 0.78], [0.915, 0.97], [0.085, 0.97]]) + '" fill="#4b4c49" stroke="#141413" stroke-width="' + f(Math.max(1, W * 0.005)) + '"/>';
      out += '<path d="M' + f(x + 0.08 * W) + ' ' + f(y + 0.83 * H) + 'H' + f(x + 0.92 * W) + '" stroke="#e8e8e3" stroke-opacity=".8" stroke-width="' + f(Math.max(0.8, H * 0.035)) + '"/>';
      /* a shine down it, a thinner one after */
      out += '<path d="' + P([[0.29, 0.39], [0.35, 0.39], [0.32, 0.78], [0.26, 0.78]]) + '" fill="#fff" fill-opacity=".66"/>';
      out += '<path d="' + P([[0.385, 0.39], [0.405, 0.39], [0.375, 0.78], [0.355, 0.78]]) + '" fill="#fff" fill-opacity=".45"/>';
      /* rivets */
      [0.075, 0.925].forEach(function (cx) {
        out += '<circle cx="' + f(x + cx * W) + '" cy="' + f(y + 0.6 * H) + '" r="' + f(W * 0.02) + '" fill="#6a6c68" stroke="#141413" stroke-width="' + f(Math.max(0.8, W * 0.005)) + '"/>' +
          '<circle cx="' + f(x + (cx - 0.005) * W) + '" cy="' + f(y + 0.57 * H) + '" r="' + f(W * 0.007) + '" fill="#fff" fill-opacity=".85"/>';
      });
      /* dents: a dull smudge pushed into the steel with a lit lip on one side, off centre; scratches */
      for (i = 0; i < 1; i++) {
        dx = x + (0.6 + r.next() * 0.2) * W; dy = y + 0.7 * H;
        out += '<ellipse cx="' + f(dx) + '" cy="' + f(dy) + '" rx="' + f(W * 0.04) + '" ry="' + f(H * 0.035) + '" transform="rotate(' + f(r.range(-30, 30)) + ' ' + f(dx) + ' ' + f(dy) + ')" fill="#2f302d" fill-opacity=".35"/>' +
          '<path d="M' + f(dx + W * 0.012) + ' ' + f(dy + H * 0.07) + 'l' + f(W * 0.022) + ' ' + f(-H * 0.09) + '" stroke="#fff" stroke-opacity=".75" stroke-width="' + f(Math.max(0.7, W * 0.006)) + '" stroke-linecap="round"/>';
      }
      for (i = 0; i < 6; i++) {
        dx = x + (0.08 + r.next() * 0.84) * W; dy = y + (0.4 + r.next() * 0.36) * H;
        out += '<path d="M' + f(dx) + ' ' + f(dy) + 'l' + f(r.range(4, 14) * W / 230) + ' ' + f(r.range(-2, 2) * W / 230) + '" stroke="' + (i % 2 ? '#fff' : '#2a2b29') + '" stroke-opacity=".6" stroke-width="' + f(Math.max(0.5, W * 0.003)) + '"/>';
      }
      return out;
    }
    /** clipboard(w, h, seed, o): a small clipboard: a masonite board, an older sheet or two under a typed top sheet with a
     *  curled corner, a xeroxed steel clip. The top sheet is the box (12, 24, w - 26, h - 40). o.paper top sheet stock, o.under. */
    function clipboard(w, ht, seed, o) {
      o = o || {};
      var s = w / 230, big = w >= 120, r = K().rng('cbu' + seed), sx = 12, sy = 24, sw = w - 26, sh = ht - 40, out = '';
      out += masonite(4, 10, w - 10, ht - 16, seed + 'b', { s: s, detail: big, chip: big });
      if (big) {
        out += K().paper(sx + 4 * s, sy + 4 * s, sw, sh, { seed: seed + 'u1', stock: o.under || ['goldenrod', 'pink', 'blue', 'mint'][r.int(0, 3)], rot: 1.3, sx: 2, sy: 3, sop: 0.5, burn: 0.5, cut: 1,
          inner: typedLines(sx + 4 * s, sy + 4 * s, sw, sh, seed + 'u1', s) });
      }
      out += topSheet(sx, sy, sw, sh, seed + 'p', { stock: o.paper || 'white', curl: big ? Math.round(16 * s) : 0, sx: 2, sy: 3, back: o.paper === 'bone' ? '#cbbf9f' : '#d6d1c1' });
      out += steelClip(w / 2 - w * 0.23, 1, w * 0.46, seed + 'c');
      return out;
    }
    /** peel(x, y, s): the lifted corner (you can drag this): the corner folded up, the backing showing under it */
    function peel(x, y, s) {
      return '<path d="M' + f(x) + ' ' + f(y - s) + 'L' + f(x) + ' ' + f(y) + 'L' + f(x - s) + ' ' + f(y) + 'Z" fill="' + TONER + '"/>' +
        '<path d="M' + f(x) + ' ' + f(y - s) + 'L' + f(x - s * 0.95) + ' ' + f(y - s * 1.05) + 'L' + f(x - s) + ' ' + f(y) + 'Z" fill="' + PAPER + '" stroke="' + TONER + '" stroke-width="1.6"/>' +
        '<path d="M' + f(x - s * 0.15) + ' ' + f(y - s * 0.95) + 'L' + f(x - s * 0.9) + ' ' + f(y - s * 0.2) + '" stroke="' + TONER + '" stroke-opacity=".35" stroke-width="1"/>';
    }
    /** draggable(el, payload, onDrop(target, payload)): pointer drag with a ghost; drop targets carry data-drop. */
    function draggable(el, payload, onDrop) {
      if (!el || typeof el.addEventListener !== 'function') return;
      var st = null, ghost = null, over = null, swallow = false;
      function finish() {
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (over) over.classList.remove('is-over');
        el.classList.remove('is-lifted');
        if (typeof document !== 'undefined' && document.body) document.body.classList.remove('cb-dragging');
        ghost = null; over = null;
      }
      function targetAt(x, y) {
        var t = typeof document !== 'undefined' && document.elementFromPoint ? document.elementFromPoint(x, y) : null;
        while (t && t.getAttribute && !t.getAttribute('data-drop')) t = t.parentNode;
        return t && t.getAttribute ? t : null;
      }
      el.addEventListener('pointerdown', function (e) { if (e.button !== undefined && e.button !== 0) return; st = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
      el.addEventListener('pointermove', function (e) {
        if (!st || e.pointerId !== st.id) return;
        if (!st.on && Math.abs(e.clientX - st.x) + Math.abs(e.clientY - st.y) > 7) {
          st.on = true;
          try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
          var r = el.getBoundingClientRect();
          ghost = el.cloneNode(true); ghost.className += ' cb-ghost'; ghost.removeAttribute('data-drop');
          ghost.style.width = pu(r.width / pxPerP()); ghost.style.height = pu(r.height / pxPerP());
          st.dx = st.x - r.left; st.dy = st.y - r.top;
          document.body.appendChild(ghost); document.body.classList.add('cb-dragging');
          el.classList.add('is-lifted');
        }
        if (st.on && ghost) {
          ghost.style.left = pu((e.clientX - st.dx) / pxPerP()); ghost.style.top = pu((e.clientY - st.dy) / pxPerP());
          var t = targetAt(e.clientX, e.clientY);
          if (t === el) t = null;
          if (t !== over) { if (over) over.classList.remove('is-over'); over = t; if (over) over.classList.add('is-over'); }
          e.preventDefault();
        }
      });
      el.addEventListener('pointerup', function (e) {
        if (!st) return;
        var was = st.on, t = was ? targetAt(e.clientX, e.clientY) : null;
        st = null;
        if (!was) return;
        swallow = true;
        finish();
        if (t && t !== el) onDrop(t.getAttribute('data-drop'), payload);
      });
      el.addEventListener('pointercancel', function () { st = null; finish(); });
      el.addEventListener('click', function (e) { if (swallow) { swallow = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    }
    /** bandSticker(card, w): the band's own sticker (SB.Stickers: a photocopy, black vinyl, a HELLO tag, a bumper
     *  sticker...), as an element w by w*0.42 stage units. Drawn once per band and size and kept as an image; when its
     *  photo lands later, every copy of it on the page is swapped for the finished one. */
    var STK = {}, STK_KEYS = [];
    function stkUrl(c, w, key) {
      if (STK[key]) return STK[key];
      var done = false, url;
      function draw() {
        var cv = SB.Stickers.make({ id: c.id, name: c.name, genre: c.genre }, { w: w, scale: Math.max(2, Math.min(3, res())), onload: function () {
          if (done) return;
          done = true; delete STK[key];
          var u2 = stkUrl(c, w, key), list = typeof document !== 'undefined' ? document.querySelectorAll('img[data-stk]') : [];
          for (var i = 0; i < list.length; i++) if (list[i].getAttribute('data-stk') === key) list[i].src = u2;
        } });
        return cv.toDataURL('image/png');
      }
      try { url = draw(); } catch (e) { return null; }
      STK[key] = url; STK_KEYS.push(key);
      if (STK_KEYS.length > 300) delete STK[STK_KEYS.shift()];
      return url;
    }
    function bandSticker(c, w) {
      w = w || 200;
      var ht = Math.round(w * 0.42), key = [c.id, c.name, c.genre, w].join('|'), url = null;
      var el = h('span', { class: 'cb-stkart', aria: { hidden: 'true' }, style: { width: pu(w), height: pu(ht) } });
      if (SB.Stickers && typeof document !== 'undefined' && document.createElement) url = stkUrl(c, w, key);
      if (url) el.appendChild(h('img', { src: url, alt: '', draggable: 'false', data: { stk: key } }));
      else el.textContent = String(c.name || '');
      return el;
    }

    return { svg: svg, art: art, strip: strip, stripW: stripW, stripArt: stripArt, place: place, thing: thing, act: act, tabs: tabs, tickThing: tickThing, mark: mark,
             marker: marker, mw: mw, type: type, tw: tw, letter: letter, lw: lw, word: word, typed: typed, head: head, crowd: crowd,
             unknowns: unknowns, face: face, stamp: stamp, bang: bang, swipe: swipe, stampW: stampW, heartMeter: heartMeter, tick: tick, highlighter: highlighter,
             clipboard: clipboard, masonite: masonite, topSheet: topSheet, steelClip: steelClip, typedLines: typedLines, peel: peel, draggable: draggable, listen: listen, bandSticker: bandSticker, cityInk: cityInk, hot: hot, blue: blue, f: f, pu: pu, pxPerP: pxPerP, res: res, thumb: thumb,
             TONER: TONER, PAPER: PAPER, BONE: BONE, GRAY: GRAY };
  })();

  var LIVE = { DRAFT: 1, CONFIRMED: 1 };
  var D = SB.UI.cuDraw;

  function K() { return SB.DeskKit; }
  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function C() { return SB.UI.C; }
  function T(route, key, ctx) { return SB.text.label('ui.' + route + '.' + key, ctx); }
  function has(key) { try { return SB.text.has('strings.' + key) || SB.text.has(key); } catch (e) { return false; } }
  function word(key, fb, ctx) { return has(key) ? SB.text.label(key, ctx) : (fb === undefined ? '' : fb); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'shows', String(e && e.message)); return fb; } }
  function act(f) { return SB.UI.act(f); }
  /* the one day count every screen uses (fix-list 2.11): SB.Week.daysTo, which counts from the closed week's last night */
  function daysTo(s, day) { return safe(function () { return SB.Week.daysTo(s, day); }, day - s.clock.day); }
  function st() { return SB.UI.game(); }
  function lower(k) { return String(k || '').toLowerCase().replace(/_/g, ' '); }
  /* a band named in lowercase ("we were weather") is quoted inside a sentence, so "Ask we were weather..." reads as a name (fix-list 3.8) */
  function bandWord(n) { n = String(n || ''); return /^[a-z]/.test(n) ? '“' + n + '”' : n; }
  function money(n) { return SB.text.money ? SB.text.money(n || 0) : '$' + Math.round(n || 0); }
  function md(day) { var d = SB.time.date(day); return d.m + '/' + d.d; }

  /* The money of an offer in sentences (fix list 1.3): what they asked for, what the guess pays each side, where you stop losing.
   * b = SB.Forecast.breakEven(...); o = { band, shape, guarantee, pct, says }; room = the room card (for the big-room warning). Terse numbers stay on the stamps. */
  /* B3: the deals that promise money whatever the door does */
  var GUARANTEED = { GUARANTEE: 1, GUARANTEE_PLUS: 1, VERSUS: 1 };
  /* the bad night in one sentence: few = { at, cover } (Forecast.breakEven's few). '' when there is nothing to say. */
  function fewSay(few) {
    if (!few || !num(few.at) || !num(few.cover)) return '';
    return few.cover > 0 ? T('show', 'fewCover', { n: Math.round(few.at), amount: Math.round(few.cover) }) : T('show', 'fewDoor', { n: Math.round(few.at) });
  }
  function offerSentences(b, o, room) {
    var out = [], g = b && b.guess, deal, outcome, cap = room && num(room.cap) ? room.cap : 0, big;
    o = o || {};
    deal = word('deal.' + (o.shape || 'DOOR') + '.words', '', { amount: o.guarantee || 0, pct: Math.round((o.pct == null ? 1 : o.pct) * 100) });
    if (o.band) out.push(word('offer.ask', '', { band: o.band, deal: deal }) + (o.shape === 'DOOR' || !o.shape ? ' ' + word('offer.doorAfter', '') : ''));
    if (g) {
      if (b.hat) out.push(word('offer.guessHat', ''));
      else {
        outcome = g.you > 0 ? word('offer.keep', '', { you: g.you }) : (g.you < 0 ? word('offer.lose', '', { lose: -g.you }) : word('offer.zero', ''));
        out.push(word('offer.guess', '', { n: g.at, price: b.price, band: g.band, outcome: outcome }));
        out.push(b.even != null && b.price > 0 ? word('offer.even', '', { n: b.even }) : word('offer.evenNever', ''));
        /* before the locals are on, the guess is the touring band's own crowd: say so, so a fair deal does not read as a loss */
        if (typeof o.billN === 'number' && o.billN < 2) out.push(word('offer.thin', ''));
      }
      /* B3: a deal that promises money whatever the door does says what the player covers on a bad night; the nobody figure stays on the phone's stamp */
      if (o.shape && GUARANTEED[o.shape] && b.few && fewSay(b.few)) out.push(fewSay(b.few));
      else if (o.shape && o.shape !== 'DOOR' && num(b.nobody) && b.nobody < 0) out.push(word('offer.nobody', '', { lose: -b.nobody }));
    }
    if (o.says && cap && o.says >= 100 && o.says > cap * 2.5) {
      big = o.says >= 1000 ? Math.round(o.says / 100) * 100 : Math.round(o.says / 50) * 50;
      out.push(word('offer.bigRoom', '', { says: big, room: (room && room.name) || 'The room', cap: cap }));
    }
    return out;
  }
  /* the same sentences for another screen (the inbox message): o = { band, shape, guarantee, pct, says } */
  SB.UI.offerLines = function (state, sid, o) {
    var b = safe(function () { return SB.Forecast.breakEven(state, sid, { shape: o.shape, guarantee: o.guarantee || 0, share: o.pct == null ? 1 : o.pct }); }, null),
        sh = state.shows && state.shows[sid], room = sh && sh.roomId && state.rooms ? state.rooms[sh.roomId] : null;
    return offerSentences(b, Object.assign({ billN: sh && sh.bill ? (sh.bill.slots || []).length : 0 }, o), room);
  };

  /* the day the player last watched a band play (SB.Evening.seen), or null */
  function seenDay(s, id) {
    var d = SB.Evening && typeof SB.Evening.seen === 'function' ? safe(function () { return SB.Evening.seen(s, id); }, null) : null;
    return num(d) ? d : null;
  }
  /* "seen them Friday" inside a week, then "seen them 3 weeks ago": the words for how long ago, or '' when never seen */
  function seenWhen(s, id) {
    var d = seenDay(s, id), n, k;
    if (d === null) return '';
    n = Math.max(0, s.clock.day - d);
    if (n < 7) return SB.time.fmt(d, 'dow');      // the day's name, even tonight (recheck B3: "seen them tonight" read wrong the morning after)
    k = Math.round(n / 7);
    if (k <= 1) return T('spread', 'seenWeek');
    if (n >= 60) return T('spread', 'seenMonths', { n: Math.floor(n / 30) });
    return T('spread', 'seenWeeks', { n: k });
  }

  /* ---- SB.UI.bandRead: what a band brings and what holds them back, read off what the player could know ---- */
  /** bandRead(state, card, o): { pull: { text, sure }, plus: [words], minus: [words], crowd: words }. Only public facts and
   *  what the notebook has learned: the draw range (word of mouth until seen), trust, the band's known needs and why they
   *  play, their buzz, how their sound is doing, and (with o.showId / o.slot / o.fit) how they sit with this show: the
   *  fit, the slot they would want, the night, the room's door. Each list leads with what matters for this show. */
  SB.UI.bandRead = function (s, c, o) {
    var E = SB.Enums, Cf = SB.Config, plus = [], minus = [], show, b, d, tp, want, rank = { OPEN: 0, MIDDLE: 1, CLOSE: 2 }, dow, crowd = [], gk = ['KIDS', 'MIDDLE', 'OLD'], seen = {};
    o = o || {};
    if (!s || !c) return { pull: null, plus: plus, minus: minus, crowd: '' };
    function R(k) { return SB.text.label('ui.bill.read.' + k); }
    function add(list, k) { if (!seen[k]) { seen[k] = true; list.push(R(k)); } }
    function mid(v) { return v && num(v.conf) && v.conf >= E.CONF.HEARD ? (v.lo50 + v.hi50) / 2 : null; }
    show = o.showId && s.shows ? s.shows[o.showId] : null;
    b = s.bands ? s.bands[c.id] : null;
    d = c.draw && c.draw.text && c.draw.text !== '—' ? { text: c.draw.text, sure: c.draw.conf >= E.CONF.SEEN } : null;
    /* this show first: how their sound sits with the bill, the slot they would want, the night and the room */
    if (o.fit === 'FIT') add(plus, 'fit'); else if (o.fit === 'WRONG') add(minus, 'wrong'); else if (o.fit === 'STRETCH') add(minus, 'stretch');
    tp = num(c.tierPublic) ? c.tierPublic : 0; want = tp >= 2 ? 'CLOSE' : (tp === 1 ? 'MIDDLE' : 'OPEN');
    if (o.slot && o.slot === want) add(plus, 'slot');
    else if (o.slot && tp >= 2 && rank[o.slot] < rank[want]) add(minus, 'headline');
    if (show && o.free === false) add(minus, 'busy');
    if (show && (c.needs || []).indexOf('ALL_AGES') >= 0 && show.door && show.door.ages === 'A21') add(minus, 'no21');
    dow = show ? SB.time.dow(show.day) : null;
    if (show && (c.needs || []).indexOf('WEEKEND') >= 0 && dow !== 4 && dow !== 5) add(minus, 'weekend');
    if (b && (b.plays || []).some(function (p) { return p <= s.clock.day && s.clock.day - p <= ((Cf.YES && Cf.YES.wornDays) || 14); })) add(minus, 'justPlayed');
    /* B1: going to their show counts for them (SB.Evening.seen) */
    if (seenDay(s, c.id) !== null) add(plus, 'watched');
    /* the band itself */
    if (c.out) add(minus, 'out');
    if (c.playedOut) add(minus, 'playedOut');
    if (c.listedMembers) add(minus, 'listed');
    if (c.trust && (c.trust.stage === 'TRUSTED' || c.trust.stage === 'ALLY')) add(plus, 'trusts');
    else if (c.trust && c.trust.stage === 'SOUR') add(minus, 'sour');
    if (num(mid(c.live))) { if (mid(c.live) >= 70) add(plus, 'liveGood'); else if (mid(c.live) <= 48) add(minus, 'liveBad'); }
    if (num(mid(c.rel))) { if (mid(c.rel) >= 0.8) add(plus, 'relGood'); else if (mid(c.rel) <= 0.55) add(minus, 'relBad'); }
    if (num(mid(c.promo))) { if (mid(c.promo) >= 0.7) add(plus, 'promoGood'); else if (mid(c.promo) <= 0.4) add(minus, 'promoBad'); }
    if (num(mid(c.cross))) { if (mid(c.cross) >= 0.5) add(plus, 'crossGood'); else if (mid(c.cross) <= 0.15) add(minus, 'crossBad'); }
    (c.needs || []).forEach(function (n) {
      if (show && (n === 'WEEKEND' || n === 'ALL_AGES')) return;                // said above when this show breaks it
      if (n === 'WEEKEND') add(minus, 'weekend');
      else if (SB.text.has('ui.bill.read.need' + n)) add(minus, 'need' + n);
    });
    if (c.motive === 'FUN') add(plus, 'fun'); else if (c.motive === 'GROW') add(plus, 'grow'); else if (c.motive === 'MONEY') add(minus, 'money');
    if (c.buzzWord === 'rising') add(plus, 'buzz'); else if (c.buzzWord === 'fading' || c.stage === 'FADING') add(minus, 'fading');
    if (c.trend === 'UP') add(plus, 'hot'); else if (c.trend === 'DOWN') add(minus, 'cooling');
    if (c.stage === 'COMING_UP') add(plus, 'comingUp');
    /* how fast the town tires of them (Bands.fresh, C.WEAR): new bands can play often, old heads play out fast */
    if (c.gens && num(c.gens[2]) && c.gens[2] >= 0.99) add(minus, 'wearsFast');                         // an old-head band (the engine checks this first)
    else if (c.stage === 'FORMING' || c.stage === 'NEW') add(plus, 'playOften');
    if (c.stage === 'FORMING' || c.stage === 'NEW') add(minus, 'brandNew');
    if (b && !c.playedOut && !seen.justPlayed && safe(function () { return SB.Bands.fresh(s, b, show ? show.day : s.clock.day); }, 1) < 0.8) add(minus, 'worn');
    if (o.rw && o.rw.hi <= 3) add(plus, 'fast'); else if (o.rw && o.rw.lo >= 4) add(minus, 'slow');
    /* who comes to see them (the band's crowd, public: it is on their sticker) */
    (c.gens || []).forEach(function (g, i) { if (num(g) && g >= 0.6) crowd.push(word('gen.' + gk[i] + '.short', lower(gk[i]))); });
    return { pull: d, plus: plus, minus: minus, crowd: crowd.join(', ') };
  };

  /** piece(cls, stock, kids, o): one self-contained piece of paper on the board (CSS cuts it and casts its paste-up shadow) */
  function piece(cls, stock, kids, o) {
    o = o || {};
    return h(o.tag || 'section', { class: 'cb-piece cb-stock-' + (stock || 'white') + (cls ? ' ' + cls : ''), role: o.role || null, aria: o.aria || (o.label ? { label: o.label } : null), data: o.data || null }, kids);
  }

  /* the scrolled things a redraw rebuilds: their scroll is put back after it, so a press never makes the page jump */
  var SCROLLERS = ['.fs-spread', '.fs-left', '.fs-right', '.fs-after', '.fs-pages', '.nb-hub-body'];
  function scrollsOf(root) {
    var out = [], hold = root && root.closest ? root.closest('.cu-in') : null;
    if (hold) out.push({ el: hold, top: hold.scrollTop });
    SCROLLERS.forEach(function (sel) { var el = root && root.querySelector ? root.querySelector(sel) : null; if (el && el.scrollTop) out.push({ sel: sel, top: el.scrollTop }); });
    return out;
  }
  function putScrolls(root, list) {
    list.forEach(function (x) { var el = x.el || (root.querySelector ? root.querySelector(x.sel) : null); if (el) safe(function () { el.scrollTop = x.top; }, null); });
  }
  function keepFocus(root, fn) {
    var a = (typeof document !== 'undefined') ? document.activeElement : null, key = a && a.getAttribute ? a.getAttribute('data-fk') : null, el, lab = a && a.getAttribute ? a.getAttribute('aria-label') : null, had = !!(a && a !== document.body && root && root.contains && root.contains(a)),
        scr = safe(function () { return scrollsOf(root); }, []) || [];
    fn();
    putScrolls(root, scr);
    if (key) { el = safe(function () { return root.querySelector('[data-fk="' + key + '"]'); }, null); if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { /* fine */ } } }
    /* the control it was on is gone (the press used it up): land on the page's main button, not on the page (fix list 0.9) */
    if (had && (!document.activeElement || document.activeElement === document.body) && lab) {   // a word or a control with no key: the same label
      safe(function () { var l = root.querySelectorAll('[aria-label]'), i; for (i = 0; i < l.length; i++) if (l[i].getAttribute('aria-label') === lab) { l[i].focus({ preventScroll: true }); return; } }, null);
    }
    if (had && (!document.activeElement || document.activeElement === document.body)) {
      el = safe(function () { return root.querySelector('[data-fk="next"]:not([disabled])') || root.querySelector('.cb-stephead.is-on') || root.querySelector('.cb-act:not([disabled]), button:not([disabled])'); }, null);
      if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
    }
  }

  /* the moves (js/ui/finish.js): a screen's papers slap down one after another when it first shows or its list really changes */
  function slap(root, sel, sig, from) {
    var F = SB.Finish, key, els;
    if (!F || !root || !root.querySelectorAll) return;
    key = root.getAttribute ? root.getAttribute('data-mv-sig') : null;
    if (key === sig) return;
    if (root.setAttribute) root.setAttribute('data-mv-sig', sig);
    els = Array.prototype.slice.call(root.querySelectorAll(sel));
    F.stagger(els, from || 3);
    els.forEach(function (el) { el.classList.add('mv-slap'); });
  }

  /* 13-real-booking: the lesson for calling a show off, by how far out it is (more than 28 days, 14 to 28, under 14) */
  function cancelLesson(s, id) {
    var sh = s.shows && s.shows[id], irl = SB.Content && SB.Content.irl, days, key, e;
    if (!sh || !irl || !irl.cancel || !SB.UI.parts || !SB.UI.parts.irl) return null;
    days = sh.day - s.clock.day; key = days > 28 ? 'EARLY' : (days >= 14 ? 'MID' : 'LATE'); e = irl.cancel[key];
    return e && e.line ? SB.UI.parts.irl(e.line) : null;
  }

  /* does this extra control come out yet (SB.Rungs.SHOWS): unguided games and games without the rung table get everything */
  var DOOR_SET = {}, DOOR_GAME = null;   // shows whose door was set to you once; taking yourself off it sticks (per game: show ids restart at s1)
  function rungShows(s, feature) { try { return SB.Rungs && SB.Rungs.shows ? SB.Rungs.shows(s, feature) : true; } catch (e) { return true; } }
  /* the craft mat's own rule, for every button here that opens it: it opens once every band on the bill has said yes (Jobs.billDone) and the desk
   * lets it open (the walkthrough greys it first). -> '' when it is open, else the one line saying why not. */
  function matWhy(s, show) {
    var r = null, done = safe(function () { return SB.Jobs.billDone(s, show); }, false);
    try { r = SB.Rungs && SB.Rungs.locked ? SB.Rungs.locked(s, 'paper') : null; } catch (e) { r = null; }
    if (r && r.locked) return r.why || FS('flyerWait');
    return done ? '' : FS('flyerWait');
  }
  function confirmCard(text, yes, no, onYes, extra) {
    var close = SB.UI.card(h('div', { class: 'sb-confirm cb-confirm' }, [
      h('p', { class: 'cb-typed', text: text }),
      extra || null,
      h('div', { class: 'cb-row' }, [
        D.act(yes, yes, 'cf-yes', function () { close(); onYes(); }),
        D.act(no, no, 'cf-no', function () { close(); })
      ])
    ]), { label: text });
  }

  function asksFor(s, showId) {
    var out = [], k, a;
    for (k in (s.asks || {})) { a = s.asks[k]; if (a.showId === showId) out.push(a); }
    return out;
  }
  function bandAsks(s, showId) {
    var by = {};
    var on = {}, sh = s.shows && s.shows[showId];
    ((sh && sh.bill && sh.bill.slots) || []).forEach(function (x) { if (x && x.bandId) on[x.bandId] = true; });
    /* a taken-back ask, or a yes whose band was peeled off the bill, is not an open ask: the band can be asked again */
    asksFor(s, showId).forEach(function (a) {
      if (a.kind !== 'BAND_PLAY' || a.status === 'WITHDRAWN' || (a.status === 'YES' && !on[a.toId])) return;
      by[a.toId] = a;
    });
    return by;
  }
  function roomName(s, id) { return id && s.rooms && s.rooms[id] ? s.rooms[id].name : ''; }

  /* a tear-off date page: the day in jagged marker, black band on top */
  function datePage(day, w) {
    var t = SB.time.date(day), ht = w * 1.1, out = '';
    out += K().paper(4, 4, w - 10, ht - 8, { seed: 'dp' + day, stock: 'white', torn: 't', sx: 3, sy: 4, burn: 0.5,
      inner: '<path d="M0 0H' + f(w) + 'V' + f(w * 0.3) + 'H0Z" fill="' + D.TONER + '"/>' +
        D.type(SB.time.fmt(day, 'dow3').toUpperCase(), w / 2 - 1, w * 0.23, w * 0.15, { anchor: 'middle', bold: true, fill: D.PAPER }) +
        D.marker(String(t.d), w / 2 - 1, w * 0.84, w * 0.42, { anchor: 'middle', seed: 'dpd' + day }) +
        D.type(SB.time.fmt(day, 'month').slice(0, 3).toUpperCase(), w / 2 - 1, ht - 14, w * 0.12, { anchor: 'middle', bold: true }) });
    return out;
  }
  function f(n) { return D.f(n); }
  /* the notebook's one tab strip across the top of the page (js/ui/screens/notebook.js; guarded: it may be absent) */
  function hubTabs() { return typeof SB.UI.notebookTabs === 'function' ? safe(function () { return SB.UI.notebookTabs('shows'); }, null) : null; }

  /* ================================================================ */
  /* shows: the clipboards                                            */
  /* ================================================================ */

  function mountShows(root) {
    var showPast = false, ownDay = null, ownDay2 = null, ownPicked = false, lastSig = null, firstDraw = true;
    if (root && root.removeAttribute) root.removeAttribute('data-mv-sig');
    function render() { keepFocus(root, function () { draw(); settle(); }); }   /* a press that redraws keeps the keyboard on its control (fix list 0.9) */
    /* the clipboards slap down when the table is new or its list really changes; the next show's is stamped on, hardest */
    function settle() {
      var F = SB.Finish, s = st(), sig, hero = root.querySelector('.cb-clipwrap.is-next');
      if (!F || !s) return;
      sig = (s.shows ? Object.keys(s.shows).length : 0) + ':' + (hero ? hero.getAttribute('data-show') : '') + ':' + showPast;
      slap(root, '.cb-clips > .cb-clipwrap:not(.is-next), .cb-shelf .cb-clipwrap, .cb-pastrow > *', sig, 2);
      if (hero && sig !== lastSig) F.move(hero, 'stamp', { delay: firstDraw ? 220 : 0, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5, el: hero } });
      lastSig = sig; firstDraw = false;
    }
    function draw() {
      var s = st(), live, past, tomorrow, kids = [], ns = null;
      SB.UI.clear(root);
      if (!s) { root.appendChild(C().Empty({})); return; }
      live = safe(function () { return SB.Shows.list(s, { status: ['DRAFT', 'CONFIRMED'] }); }, []);
      ns = live.length ? null : nextStartsOf(s);
      past = safe(function () { return SB.Shows.list(s, { status: ['PLAYED', 'CANCELLED'] }); }, []).reverse();
      tomorrow = SB.Requests && SB.Requests.earliest ? Math.max(s.clock.day + 1, SB.Requests.earliest(s, null)) : s.clock.day + 1;   // the first night the rooms will take (today + minLead), not tomorrow
      /* the own-show date opens on the first Friday with two weeks of lead (fix-list 4.3: the scene books Thursday to Saturday) */
      if (ownDay == null || ownDay < tomorrow) { ownDay = friOnOrAfter(tomorrow + 13); ownPicked = false; }
      if (ownDay2 != null && ownDay2 < tomorrow) ownDay2 = null;
      live.forEach(function (x, i) { kids.push(clip(s, x, i)); });
      kids.push(blank(s, tomorrow));
      /* the clipboards fill the table: bigger when there are fewer of them; the shoebox and the last few played
         flyers lie along the foot (every played one with the box open) */
      root.appendChild(h('div', { class: 'nb-hub is-shows' }, [hubTabs(), h('div', { class: 'nb-hub-body' }, h('div', { class: 'cb-shows', style: { '--cb-zoom': kids.length <= 2 ? '1.15' : kids.length === 3 ? '1.05' : '.95', '--cb-zoom-next': kids.length <= 2 ? '1.9' : '1.6' } }, [
        h('h1', { class: 'cb-sr', text: T('shows', 'title') }),
        !live.length ? piece('cb-hintslip', 'white', [h('p', { class: 'cb-typed', text: T('shows', 'none') })].concat(touringHint(s, ns && ns.band ? ns.band.requestId : null))) : null,
        ns ? piece('cb-startnext', 'white', startRows(s, ns), { label: T('shows', 'nextL') }) : null,
        safe(function () { return townPiece(s); }, null),
        h('div', { class: 'cb-clips' }, kids),
        past.length ? h('div', { class: 'cb-shelf' + (showPast ? ' is-open' : '') }, [shoebox(s, past), h('div', { class: 'cb-pastrow' }, (showPast ? past : past.slice(0, 5)).map(function (x, i) {
          var out = K().paper(4, 4, 92, 74, { seed: 'pf' + x.id, stock: x.status === 'CANCELLED' ? 'newsprint' : 'white', rot: i % 2 ? 3 : -3, sx: 3, sy: 4,
            inner: D.marker(md(x.day), 50, 40, 20, { anchor: 'middle', seed: 'pfd' + x.id }) + (x.status === 'CANCELLED' ? K().xout(14, 14, 72, 56, { seed: 'pfx' + x.id, sw: 3 })
              : D.type((x.result && x.result.vsPar ? String(x.result.vsPar) : '').slice(0, 9).toUpperCase(), 50, 64, 11, { anchor: 'middle', bold: true, maxWidth: 84 })) });
          return D.thing({ cls: 'cb-pastflyer', label: SB.time.fmt(x.day, 'short') + ', ' + (x.roomId && roomName(s, x.roomId) ? roomName(s, x.roomId) + ', ' : '') + (x.result && x.result.verdictLine ? x.result.verdictLine : T('shows', 'status.' + x.status)),
            svg: out, w: 100, h: 84, onClick: function () { SB.UI.go('show', { showId: x.id }); } });
        }))]) : null
      ]))]));
    }
    function clip(s, x, i) {
      var a = asksFor(s, x.id).filter(function (q) { return q.kind === 'BAND_PLAY'; }), yes = 0, wait = 0, no = 0, counter = 0, out, thumb = null, nj, fc = null, rs, w = 230, ht = 300, k, late;
      a.forEach(function (q) { if (q.status === 'YES') yes++; else if (q.status === 'COUNTER') { counter++; wait++; } else if (q.status === 'QUEUED' || q.status === 'SENT') wait++; else if (q.status === 'NO' || q.status === 'SILENT') no++; });
      out = D.clipboard(w, ht, 'cl' + x.id);
      out += D.marker(SB.time.fmt(x.day, 'dow3').toUpperCase() + ' ' + md(x.day), 22, 66, 24, { seed: 'cld' + x.id, maxWidth: 120 });
      out += D.type(x.roomId ? roomName(s, x.roomId).toUpperCase() : T('shows', 'noRoom').toUpperCase(), 24, 88, 12, { bold: true, maxWidth: 124 });
      /* the asks: a yes stuck flat (solid), a wait taped with a ?, a no torn */
      for (k = 0; k < Math.min(6, yes); k++) out += '<path d="M' + (24 + k * 20) + ' 196h16v12h-16z" fill="#141413"/>';
      for (k = 0; k < Math.min(6, wait); k++) out += '<path d="M' + (24 + (yes + k) * 20) + ' 196h16v12h-16z" fill="#f4f2ea" stroke="#141413" stroke-width="1.6"/>' + D.type('?', 32 + (yes + k) * 20, 206, 10, { anchor: 'middle', bold: true }) + K().tape(32 + (yes + k) * 20, 195, 14, 5, { seed: 'wt' + k, rot: -20 });
      for (k = 0; k < Math.min(4, no); k++) out += '<path d="M' + (24 + (yes + wait + k) * 20) + ' 196h12l-4 6 6 6h-14z" fill="#9a9890"/>';
      out += D.stamp(T('shows', 'status.' + x.status), 26, 238, 13, { rot: -6, on: true });
      if (x.deal && x.deal.guarantee > 0) { fc = safe(function () { return SB.Forecast.card(s, x.id); }, null); if (fc && fc.guaranteePace) out += D.type(T('shows', 'pace.' + fc.guaranteePace), 26, 226, 11, { bold: true, fill: fc.guaranteePace === 'OK' ? '#141413' : D.hot() }); }
      rs = safe(function () { return SB.Forecast.reachStrip(s, x.id); }, null);
      if (rs && rs.gens) rs.gens.forEach(function (g, gi) {
        var hi = g && g.heard ? Math.max(0, Math.min(1, g.heard.hi || 0)) : 0, lo = g && g.heard ? Math.max(0, Math.min(1, g.heard.lo || 0)) : 0;
        out += '<path d="M24 ' + (110 + gi * 12) + 'h70v7h-70z" fill="none" stroke="#141413" stroke-width="1.2"/><path d="M24 ' + (110 + gi * 12) + 'h' + f(70 * hi) + 'v7h' + f(-70 * hi) + 'z" fill="url(#dk-ht2)"/><path d="M24 ' + (110 + gi * 12) + 'h' + f(70 * lo) + 'v7h' + f(-70 * lo) + 'z" fill="#141413"/>';
      });
      nj = nextJob(s, x);
      late = nj && nj.late;
      if (nj) {
        out += '<path d="M24 ' + 164 + 'H' + f(24 + 180 * nj.frac) + '" stroke="' + K().ink('fluorYellow') + '" stroke-width="13" stroke-opacity=".8"/>';
        out += D.type(String(nj.label).slice(0, 26), 26, 169, 12, { bold: true, maxWidth: 178 });
        if (late) out += D.bang(198, 178, 22);
      }
      if (counter) out += D.swipe(190, 202, 36, 16) + D.marker('$?', 196, 210, 18, { seed: 'ctr' + x.id });
      if (SB.UI.parts.flyerThumb) thumb = safe(function () { return D.thumb({ recipe: (x.flyer && x.flyer.recipe) || null, spec: SB.Jobs.flyerSpec(s, x.id) }, 70); }, null);
      var label = T('shows', 'open', { d: SB.time.fmt(x.day, 'short') }) + ', ' + (x.roomId ? roomName(s, x.roomId) : T('shows', 'noRoom')) + ', ' + T('shows', 'status.' + x.status).toLowerCase() +
        (a.length ? ', ' + T('shows', 'asks', { yes: yes, wait: wait, no: no }) : '') + (nj ? ', ' + nj.label : '') + (fc && fc.guaranteePace ? ', ' + T('shows', 'pace.' + fc.guaranteePace).toLowerCase() : '');
      return h('div', { class: 'cb-clipwrap' + (i === 0 ? ' is-next' : ''), data: { show: x.id }, style: i === 0 ? null : { transform: 'rotate(' + ((i % 3) - 1) * 1.4 + 'deg)' } }, [
        D.thing({ cls: 'cb-clip', label: label, svg: out, w: w, h: ht, fk: 'clip-' + x.id,
          onClick: function () { SB.UI.go('show', { showId: x.id }); } }),
        thumb ? h('div', { class: 'cb-clip-flyer', aria: { hidden: 'true' } }, thumb) : null
      ]);
    }
    /* where the next touring band comes from (round 4, G4): they write to you. A request waiting on the phone is named with a way to it; with none
       waiting, the page says so. Requests arrive at the start of a week (Requests.weekly), so nothing here promises a day. */
    function touringHint(s, skipReq) {
      var q = null, b, d;
      safe(function () { return SB.Requests.list(s, { status: ['NEW', 'REPLIED', 'NEGOTIATING'] }); }, []).forEach(function (id) {
        var x = s.requests[id];
        if (!x || x.kind === 'LOCAL_ASK' || !x.bandId || !s.bands[x.bandId] || !x.dates || !x.dates.length) return;
        if (!q || (num(x.replyBy) && (!num(q.replyBy) || x.replyBy < q.replyBy))) q = x;
      });
      if (q && skipReq && q.id === skipReq) return [];                                       // the band row above already says it
      if (!q) return skipReq ? [] : [h('p', { class: 'cb-typed cb-small', data: { fk: 'no-tour' }, text: T('shows', 'noTour') })];
      b = s.bands[q.bandId].name; d = SB.time.fmt(q.dates[0], 'short');
      return [h('p', { class: 'cb-typed cb-small', data: { fk: 'tour-waiting' }, text: T('shows', 'wrote', { band: b, d: d }) }),
              D.act(T('shows', 'openPhone'), T('shows', 'openPhoneL', { band: b }), 'tour-phone', function () { SB.UI.go('inbox', { requestId: q.id }); }, { size: 13 })];
    }
    /* B1: the next 14 days in town, a line a show, by name. Nights with nothing on are not listed; no buttons (going is done from the to-do list). */
    function townWeekOf(s) {
      return SB.Rooms && typeof SB.Rooms.townWeek === 'function' ? (safe(function () { return SB.Rooms.townWeek(s); }, []) || []) : [];
    }
    function townPiece(s) {
      var rows = townWeekOf(s), listed = false, day0 = s.clock.day;
      try { listed = (SB.Evening.list(s) || []).some(function (r) { return r && r.type === 'SHOW'; }); } catch (e) { listed = false; }
      return piece('cb-town', 'white', [
        h('h2', { class: 'cb-typed cb-townhead', aria: { label: T('shows', 'townL') }, text: T('shows', 'townHead') }),
        rows.length ? h('ul', { class: 'cb-townlist', data: { fk: 'town-week' } }, rows.map(function (r) {
          var ctx = { d: SB.time.fmt(r.day, 'dow3') + ' ' + SB.time.date(r.day).d, band: r.headliner, room: r.room }, key;
          if (r.day === day0) key = 'townTonight' + (listed ? '' : 'Plain') + (r.headliner ? '' : 'NoBand');
          else key = r.headliner ? 'townRow' : 'townRowNoBand';
          return h('li', { class: 'cb-typed cb-small cb-townrow' + (r.day === day0 ? ' is-tonight' : ''), data: { day: String(r.day) }, text: T('shows', key, ctx) });
        })) : h('p', { class: 'cb-typed cb-small cb-townnone', data: { fk: 'town-none' }, text: T('shows', 'townNone') })
      ], { label: T('shows', 'townHead'), data: { fk: 'town' } });
    }
    /* B5: after a show, the band that wrote and the room that would have you back, ahead of the date chips. The last played show's id is what
       SB.Rooms.nextStarts reads; the id the town itself last wrote (state.town.next) is the fallback. */
    function nextStartsOf(s) {
      var ids = [], best = null, k, x, r;
      if (!SB.Rooms || typeof SB.Rooms.nextStarts !== 'function') return null;
      for (k in (s.shows || {})) { x = s.shows[k]; if (x && x.status === 'PLAYED' && (!best || x.day > best.day)) best = x; }
      if (best) ids.push(best.id);
      if (s.town && s.town.next && s.town.next.showId && ids.indexOf(s.town.next.showId) < 0) ids.push(s.town.next.showId);
      for (k = 0; k < ids.length; k++) {
        r = safe(function () { return SB.Rooms.nextStarts(s, ids[k]); }, null);
        if (r && (r.night || r.band)) return { showId: ids[k], night: r.night || null, band: r.band || null };
      }
      return null;
    }
    function startRows(s, ns) {
      var out = [];
      if (!ns) return out;
      function when(d) { return { dow: SB.time.fmt(d, 'dow'), d: SB.time.date(d).d }; }
      if (ns.band) {
        out.push(h('div', { class: 'cb-startrow', data: { fk: 'next-band-row' } }, [
          h('p', { class: 'cb-typed', text: T('shows', 'nextBand', Object.assign({ band: ns.band.band }, when(ns.band.day))) }),
          D.act(T('shows', 'nextBandBtn'), T('shows', 'nextBandL', { band: ns.band.band }), 'next-band', function () { SB.UI.go('inbox', { requestId: ns.band.requestId }); }, { size: 13 })
        ]));
      }
      if (ns.night) {
        out.push(h('div', { class: 'cb-startrow', data: { fk: 'next-night-row' } }, [
          h('p', { class: 'cb-typed', text: T('shows', 'nextNight', Object.assign({ room: ns.night.room }, when(ns.night.day))) }),
          D.act(T('shows', 'nextNightBtn'), T('shows', 'nextNightL', Object.assign({ room: ns.night.room }, when(ns.night.day))), 'next-night', function () {
            /* books the night on the spot; when the room wants something first the night is held and the words say what */
            var r = SB.UI.act(function (x) { return SB.Rooms.takeNext(x, ns.showId); }, { say: function (res) { return res && res.text ? res.text : ''; } });
            if (r && r.ok !== false && r.showId) SB.UI.go('show', { showId: r.showId });
          }, { size: 13 })
        ]));
      }
      return out;
    }
    function friOnOrAfter(d) { return d + ((4 - SB.time.dow(d)) + 7) % 7; }   // dow 0 is Monday, 4 Friday
    /* this Fri / this Sat / next Fri / next Sat: one press each (fix-list 4.3) */
    function quickDays(tomorrow) {
      var f = friOnOrAfter(tomorrow), sat = SB.time.dow(tomorrow) === 5 ? tomorrow : f + 1;   // tomorrow a Saturday: this Sat is tomorrow
      return [{ k: 'thisFri', day: f }, { k: 'thisSat', day: sat }, { k: 'nextFri', day: f + 7 }, { k: 'nextSat', day: sat + 7 }];
    }
    function blank(s, tomorrow) {
      var w = 230, ht = 440, out = D.clipboard(w, ht, 'blank', { paper: 'bone' }), day2 = ownDay + 1;   // taller since 4.3 put the weekend-night tabs on it
      out += D.marker(T('shows', 'blank'), w / 2, 70, 22, { anchor: 'middle', seed: 'blank' });
      out += '<g transform="translate(68 88)">' + datePage(ownDay, 96) + '</g>';
      function mdUp(d) { return SB.time.fmt(d, 'md').toUpperCase(); }
      /* the arrows pick the night on the page; a second night, when the toggle is on, stays the night after it */
      function move(d) { ownPicked = true; ownDay = Math.max(tomorrow, Math.min(tomorrow + 83, ownDay + d)); if (ownDay2 != null) ownDay2 = ownDay + 1; render(); }
      /* a local show starts here (spec 15 section 0): the night, then the phone's room list to ask about them. One press: the show is made (or the
         draft for that night is picked up again) and the phone opens on its rooms. Round 4 (Q2 part 4, G10): the date chips do this on the spot. */
      function startOn(days) {
        var day = days[0], dup = null, k, o, r;
        for (k in (st().shows || {})) { o = st().shows[k]; if (!o.requestId && !o.roomId && o.day === day && o.status === 'DRAFT') { dup = o; break; } }
        if (dup) { SB.UI.go('inbox', { rooms: dup.id, days: days }); return; }
        r = act(function (x) { return SB.Shows.create(x, { own: true, day: day, tags: [], benefitFor: null }); });
        if (r && r.ok !== false && r.showId) SB.UI.go('inbox', { rooms: r.showId, days: days });
      }
      function also() { ownPicked = true; ownDay2 = ownDay2 != null ? null : ownDay + 1; render(); }
      var days = [ownDay].concat(ownDay2 != null ? [ownDay2] : []).sort(function (a, b) { return a - b; });
      return h('div', { class: 'cb-clipwrap cb-blank' }, [
        D.art(out, w, ht),
        h('div', { class: 'cb-blank-ctl' }, [
          D.tabs({ label: SB.time.fmt(ownDay, 'short'), items: [
            { text: '<', label: T('shows', 'earlier'), fk: 'own-prev', onClick: function () { move(-1); } },
            { text: '>', label: T('shows', 'later'), fk: 'own-next', onClick: function () { move(1); } }] }),
          /* the four weekend nights: each starts the show for that night at once */
          D.tabs({ label: T('shows', 'quick'), items: quickDays(tomorrow).map(function (q) {
            return { text: T('shows', 'q.' + q.k) + ' · ' + mdUp(q.day), label: T('shows', 'quickL', { d: SB.time.fmt(q.day, 'short') }), fk: 'own-' + q.k, onClick: function () { startOn([q.day]); } };
          }) }),
          D.tickThing({ on: ownDay2 != null, text: T('shows', 'also', { d: SB.time.fmt(day2, 'dow3').toUpperCase() }), size: 18, fk: 'own-also',
                        label: ownDay2 != null ? T('shows', 'alsoOnL', { d: SB.time.fmt(day2, 'short') }) : T('shows', 'alsoL', { d: SB.time.fmt(day2, 'short') }), onClick: also }),
          D.act(T('shows', 'startShowFor', { d: mdUp(ownDay) }), T('shows', 'startShowL', { d: days.map(function (d) { return SB.time.fmt(d, 'short'); }).join(T('shows', 'or')) }), 'own-go', function () { startOn(days); }, { size: 13, tut: 'start-show' })
        ])
      ]);
    }
    function shoebox(s, past) {
      var w = 230, ht = 180, out = '';
      /* a kraft shoebox, its lid lifted when it is open, a typed label taped on its end (words on plain paper) */
      out += K().cutout([[10, 60], [w - 10, 60], [w - 14, ht - 8], [14, ht - 8]], K().dotsRect(14, ht - 30, w - 28, 22, 2, { op: 0.5 }) +
        '<path d="M14 66H' + (w - 14) + '" stroke="#5c4127" stroke-width="3"/>', { seed: 'sbx', edge: 5, fill: '#a77d4b' });
      out += K().paper(4, showPast ? 30 : 44, w - 8, 30, { seed: 'sbl', stock: '#8d6a3e', rot: showPast ? -8 : 0, inner: K().dotsRect(0, 0, w, 80, 1, { op: 0.4 }) });
      out += K().paper(w / 2 - 72, 84, 144, 76, { seed: 'sblab', stock: 'white', rot: -2, sx: 3, sy: 4, burn: 0.4 });
      out += K().tape(w / 2 - 70, 88, 34, 12, { seed: 'sbt1', rot: -30 }) + K().tape(w / 2 + 70, 154, 34, 12, { seed: 'sbt2', rot: -30 });
      out += D.marker(T('shows', 'pastBox'), w / 2, 120, 26, { anchor: 'middle', seed: 'pb', maxWidth: 128 });
      out += D.marker(String(past.length), w / 2, 152, 22, { anchor: 'middle', seed: 'pbn' });
      return h('div', { class: 'cb-clipwrap cb-box' }, D.thing({ cls: 'cb-shoebox', label: showPast ? T('shows', 'hidePast') : T('shows', 'past') + ' (' + past.length + ')', pressed: showPast, fk: 'box', svg: out, w: w, h: ht,
        onClick: function () { showPast = !showPast; render(); } }));
    }
    render();
    return { update: function () { keepFocus(root, render); }, unmount: function () {} };
  }

  function nextJob(s, x) {
    var jobs = safe(function () { return SB.Jobs.forShow(s, x.id); }, []), next = null, w, span;
    jobs.forEach(function (j) {
      if (j.status !== 'TODO' || j.optional || !j.window || !num(j.window.lateFrom)) return;
      if (!next || j.window.lateFrom < next.window.lateFrom) next = j;
    });
    if (!next) return null;
    w = next.window; span = Math.max(1, w.lateFrom - (num(w.opens) ? w.opens : s.clock.day));
    return { label: next.label, frac: Math.max(0.05, Math.min(1, 1 - (w.lateFrom - s.clock.day) / span)), late: s.clock.day >= w.lateFrom };
  }

  /* CALL IT A NIGHT while the card is up (the pinned clock's, js/ui/nightclock.js: SB.UI.lamp.pull: Week.endNight, then the desk plays the
   * night out, with its stage cards, decisions and show nights). The card only asks to be picked up again at the next
   * evening: when the play-out stops at an evening one day on and nothing else took the screen. */
  var backTo = null, backHooked = false, backWatch = null;
  function backDrop() { backTo = null; if (backWatch) { clearInterval(backWatch); backWatch = null; } }
  function backTook() {
    var d = typeof document !== 'undefined' ? document : null;
    if (!backTo) return true;
    if (safe(function () { return SB.UI.route(); }, null) !== 'desk') return true;                    // the night screen, the week's close, the phone
    if (SB.Cutscene && SB.Cutscene.playing && safe(function () { return SB.Cutscene.playing(); }, false)) return true;
    return !!(d && d.querySelector && d.querySelector('#overlay .sb-scrim:not(.is-leaving) .sb-decision'));                       // a decision is the player's now
  }
  function backCheck() {
    var s = st(), stop, id, x;
    if (!backTo) return;
    if (!s || backTook()) { backDrop(); return; }
    stop = s.clock.stop;
    if (!stop || stop.kind !== 'EVENING') { if (stop && stop.kind === 'END_OF_WEEK') backDrop(); return; }
    id = backTo.showId; x = s.shows && s.shows[id];
    if (s.clock.day !== backTo.day + 1 || !x || !LIVE[x.status]) { backDrop(); return; }
    backDrop();
    SB.UI.go('show', { showId: id });
  }
  function comeBack(showId, day) {
    backDrop();
    backTo = { showId: showId, day: day };
    if (!backHooked && typeof document !== 'undefined') {
      backHooked = true;
      SB.UI.on(document, 'sb-play', function (e) {
        var d = e && e.detail;
        if (!backTo || !d || d.cmd !== 'pause') return;
        if (d.by === 'player') { backDrop(); return; }
        setTimeout(backCheck, 0);
      });
    }
    if (typeof setInterval === 'function') backWatch = setInterval(function () { if (backTo && backTook()) backDrop(); }, 400);
  }

  function lockSvg() { return K().rect(4, 12, 18, 14, { seed: 'lk', fill: '#141413', sw: 2.2 }) + K().path([[8, 12], [8, 6], [13, 2], [18, 6], [18, 12]], { seed: 'lks', sw: 2.4 }); }
  function guard(locked, fn) { if (locked) confirmCard(T('bill', 'lockedWarn'), T('bill', 'yesGo'), T('bill', 'noGo'), fn); else fn(); }

  /* the header of a clipboard: the date in jagged marker, the room typed under it, the status stamped */
  function showHead(s, show, room, backLabel, backFn, title, big) {
    var tt = (title || SB.time.fmt(show.day, 'long')).toUpperCase(), stt = T('shows', 'status.' + show.status), sx = Math.min(412, D.mw(tt, 34) + 26), w = Math.ceil(sx + D.stampW(stt, 16) + 20), out = '', sw = 0;
    out += D.marker(tt, 4, 40, 34, { maxWidth: 400, seed: 'hd' + show.id });
    if (room) out += D.type(String(room.name).toUpperCase(), 6, 65, 14, { bold: true, maxWidth: 400 });
    /* the one loud thing on a show: its status, stamped big across the date line, a long way off level */
    var ss = typeof big === 'number' ? big : 32;                    // the card stamps it a size smaller, so it stays on its own column
    if (big) { w = Math.ceil(sx) + 10; sw = Math.ceil(D.stampW(stt, ss)) + 34; }
    else out += D.stamp(stt, sx, 10, 16, { rot: -7 });
    return h('header', { class: 'cb-showhead' + (big ? ' cb-showhead--big' : '') }, [
      D.act('<', backLabel, 'back', backFn, { size: 14 }),
      h('h1', { class: 'cb-showtitle', aria: { label: SB.time.fmt(show.day, 'long') + (room ? ', ' + room.name : '') + ', ' + T('shows', 'status.' + show.status).toLowerCase() } },
        [D.art(out, w, 76), big ? D.art(D.stamp(stt, 16, typeof big === 'number' ? 8 : 18, ss, { rot: typeof big === 'number' ? -3 : -8 }), sw, typeof big === 'number' ? ss * 2.7 : ss * 3, 'cb-statstamp mv-stamp') : null])
    ]);
  }

  /* ================================================================ */
  /* show: the show page in the notebook (spec 15 sections 4 and 5)   */
  /* ================================================================ */
  /* The route show is a notebook spread (js/desk/closeup.js holds it in the notebook). Across the top: where the show
   * stands, one stamp per stage (VETTED, ROOM, BAND TOLD, BILL, ASKS, FLYER, WORD OUT, SHOW NIGHT), then NEXT with its one
   * button; when the next thing happens elsewhere the button goes there and says so. Left page: THE ROSTER (SB.Card.roster),
   * one sticker per local band, dragged onto the bill or pressed into the next open slot. Right page: THE BILL (the draft,
   * SB.Card.setDraft, which costs no time), THE MATH (SB.Card.factors for the bill as drafted, then the night as it looks),
   * THE ASKS (check their schedule, ask them, bad blood, and the holes trouble leaves), where the room, the flyer and the
   * word stand (each with its go-there button), and THE DETAILS folded: the deal, the door price, sound and door crew, the
   * rows and pickers the clipboard card had. Every call into a module another lane owns is guarded, and a render never
   * throws. A played or cancelled show is the night's record instead. */
  var STAGES = ['VET', 'ROOM', 'TOLD', 'BILL', 'ASKS', 'FLYER', 'WORD', 'NIGHT'], MAX_BILL = 4, GK = ['KIDS', 'MIDDLE', 'OLD'];
  function FS(key, ctx) { return T('spread', key, ctx); }
  /* the bill page's cause lines (round 4, Q6): a change of fewer than this many people is "no real change"; a band whose crowd is at
   * least NEW_SHARE new to the bill "brings their own"; one that overlaps another band's crowd by at least SHARED_SHARE "shares" it; a
   * pair whose sound fit is under PAIR_HURTS does not pull the same people. All 'move to config'. */
  var BILL_SMALL = 3, NEW_SHARE = 0.55, SHARED_SHARE = 0.75, PAIR_HURTS = 0.36;
  function BW(key, ctx) { return SB.text.label('notebook.billWhy.' + key, ctx); }
  /* a long name cut at a word, never in the middle of one ("DAD LEARNED TO T.."): the whole name wraps up to `max` letters, then whole words and a dot dot */
  function shortWords(t, max) {
    var w, out = '', i;
    t = String(t || '');
    if (t.length <= max) return t;
    w = t.split(/\s+/);
    for (i = 0; i < w.length; i++) { if ((out ? out + ' ' + w[i] : w[i]).length > max - 2) break; out = out ? out + ' ' + w[i] : w[i]; }
    return (out || t.slice(0, max - 2)) + '..';
  }

  function mountShow(root, params) {
    var showId = params && params.showId, row0 = params && params.row && params.row !== 'bill' ? String(params.row) : null,
        ui = { noTime: null, bwhy: null, editPrice: false, deal: null, effort: null, genre: '', crowd: '', sort: 'pull', details: !!row0, focus: null },
        sel = row0,                                                    // the detail row whose picker is open (THE DETAILS)
        cur = [],                                                      // the bill as last drawn: what a drop or an arrow works on
        selDay = null, tonightV = null, canMsg = null, confirmedLock = false, firstDraw = true, lastStat = null, mode = 'show';
    if (root && root.removeAttribute) root.removeAttribute('data-mv-sig');
    function pick(k) { sel = sel === k ? null : k; ui.details = true; keepFocus(root, render); }
    function render() {
      keepFocus(root, function () { draw(); settle(); });   /* a press that redraws keeps the keyboard on its control (fix list 0.9) */
      if (ui.focus) { var f0 = ui.focus; ui.focus = null; land(f0); }
    }
    function focusOn(where) { ui.focus = where; if (where === 'details') ui.details = true; render(); }
    /* a button that only goes somewhere on this page: the keyboard and the page's scroll land there */
    function land(where) {
      var el = safe(function () {
        if (where === 'roster') return root.querySelector('.fs-left .fs-stk:not([disabled])') || root.querySelector('.fs-left button');
        if (where === 'asks') return root.querySelector('.fs-asks .fs-hole button') || root.querySelector('.fs-asks button');
        return root.querySelector('.fs-details .cb-cardrow.is-on') || root.querySelector('.fs-details summary');
      }, null);
      if (!el) return;
      safe(function () { if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); if (el.focus) el.focus({ preventScroll: true }); }, null);
    }
    /* the pages slap down when the page first shows; the status is stamped on whenever it changes (and sounds like it) */
    function settle() {
      var Fn = SB.Finish, el = root.querySelector('.cb-statstamp'), s = st(), sh = s && s.shows ? s.shows[showId] : null, ph;
      slap(root, '.fs-top, .fs-page > .cb-piece, .rc-sheet .rc-piece:not(.rc-polaroid):not(.rc-tape)', 'show:' + showId, 2);
      if (Fn && Fn.scrollbar) Array.prototype.forEach.call(root.querySelectorAll('.fs-page, .fs-after'), function (p) { safe(function () { Fn.scrollbar(p); }, null); });
      /* a played show: the night's photo is stamped on, and the ledger's figures count up */
      ph = root.querySelector('.rc-polaroid');
      if (Fn && ph && firstDraw) {
        Fn.move(ph, 'stamp', { delay: 260, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5, el: ph } });
        Array.prototype.forEach.call(root.querySelectorAll('.rc-lg-d'), function (d) {
          var t = d.textContent, m = /^([+−-]?)(\d+)$/.exec(t), sg;
          if (!m) return;
          sg = m[1];
          Fn.countUp(d, parseInt(m[2], 10), { from: 0, delay: 420, fmt: function (n) { return sg + n; } });
        });
      }
      if (Fn && el && sh && lastStat !== sh.status) { Fn.move(el, 'stamp', { delay: firstDraw ? 220 : 0, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5, el: el } }); }
      if (sh) lastStat = sh.status;
      firstDraw = false;
    }
    function draw() {
      var s = st(), v, show, bill, stages, nx, ink;
      SB.UI.clear(root);
      if (!s || !showId || !s.shows || !s.shows[showId]) { root.appendChild(h('div', { class: 'nb-hub is-show' }, [hubTabs(), gone()])); return; }
      v = safe(function () { return SB.Shows.view(s, showId); }, null);
      if (!v) { root.appendChild(h('div', { class: 'nb-hub is-show' }, [hubTabs(), gone()])); return; }
      show = v.show;
      if (!LIVE[show.status]) { root.appendChild(h('div', { class: 'nb-hub is-show' }, [hubTabs(), h('div', { class: 'fs-after' }, [safe(function () { return after(s, v); }, null)])])); return; }
      /* a new evening: last night's "no time" is gone */
      if (selDay !== s.clock.day) { ui.noTime = null; selDay = s.clock.day; }
      tonightV = safe(function () { return SB.Week.tonight(s); }, null);
      canMsg = fitsNow(s, mailH());
      bill = safe(function () { return billNow(s, v); }, []) || [];
      cur = bill;
      stages = safe(function () { return stagesOf(s, v, bill); }, []) || [];
      nx = safe(function () { return nextOf(s, v, bill, stages); }, null) || { text: '', night: true };
      ink = hotInk(s);
      function part(f) { return safe(f, null); }
      root.appendChild(h('div', { class: 'nb-hub is-show' }, [hubTabs(), h('div', { class: 'fs-spread cb-show', data: { show: showId }, style: ink ? { '--hot': ink, '--ck-hot': ink } : null }, [
        h('header', { class: 'fs-top' }, [
          h('div', { class: 'fs-headcol' }, [
            showHead(s, show, v.room, T('show', 'back'), function () { SB.UI.go('shows'); }, SB.time.fmt(show.day, 'dow3') + ' ' + md(show.day), 13),
            part(function () { return sameNightEl(s, show); })
          ]),
          h('div', { class: 'fs-topright' }, [stageStrip(stages), nextLine(s, nx)])
        ]),
        h('div', { class: 'fs-pages' }, [
          h('section', { class: 'fs-page fs-left', data: { drop: 'roster' }, aria: { label: FS('rosterL') } }, part(function () { return rosterPage(s, v, bill); })),
          h('div', { class: 'fs-gutter', aria: { hidden: 'true' } }),
          h('section', { class: 'fs-page fs-right', aria: { label: FS('billL') } }, [
            part(function () { return billPiece(s, v, bill); }),
            part(function () { return mathPiece(s, v, bill); }),
            part(function () { return asksPiece(s, v, bill); }),
            part(function () { return standsPiece(s, v); }),
            part(function () { return detailsPiece(s, v); }),
            part(function () { return foot(s, v, queuedN(s)); })
          ])
        ])
      ])]));
    }

    /* B1: another booker's show on the same night, one line under the date */
    function sameNightEl(s, show) {
      var list = SB.Rooms && typeof SB.Rooms.townWeek === 'function' ? (safe(function () { return SB.Rooms.townWeek(s, show.day, show.day); }, []) || []) : [], r = list[0];
      if (!r) return null;
      return h('p', { class: 'cb-typed cb-small fs-same', data: { fk: 'same-night' }, text: r.headliner ? T('show', 'sameNight', { band: r.headliner, room: r.room }) : T('show', 'sameNightNoBand', { room: r.room }) });
    }

    /* ---------------- WHO OFFERED (B2): the favours people offered, one press each ---------------- */
    function firstOf(s, id, full) { var p = s.people && s.people[id]; return p && p.first ? p.first : String(full || '').split(' ')[0]; }
    function takeOffer(o) {
      var r = SB.UI.act(function (x) { return SB.People.takeUp(x, o.personId, showId); }, { say: function (res) { return res && res.text ? res.text : ''; } });
      if (r && r.ok === false) { ui.offerNo = ui.offerNo || {}; ui.offerNo[o.personId] = r.why || T('show', 'offerNo'); render(); }
      else if (ui.offerNo) { delete ui.offerNo[o.personId]; }
      return r;
    }
    function offersEl(s, v) {
      var list = SB.People && typeof SB.People.offers === 'function' ? (safe(function () { return SB.People.offers(s, showId); }, []) || []) : [];
      if (!list.length) return null;
      return h('div', { class: 'cb-piece cb-stock-white fs-offers', role: 'group', aria: { label: T('show', 'offersL') }, data: { fk: 'offers' } }, [
        h('h2', { class: 'fs-head', aria: { label: T('show', 'offersHead') } }, D.word(T('show', 'offersHead'), 16)),
        h('ul', { class: 'fs-offerlist' }, list.map(function (o) {
          var nm = firstOf(s, o.personId, o.name), no = ui.offerNo && ui.offerNo[o.personId], kind = o.kind;
          if (o.state === 'TAKEN') {
            return h('li', { class: 'fs-offer is-taken', data: { fk: 'offer-' + o.personId } }, [
              h('p', { class: 'cb-typed fs-offerwho', text: T('show', 'offerTaken.' + kind, { name: nm }) })
            ]);
          }
          return h('li', { class: 'fs-offer ' + (o.can ? 'is-open' : 'is-no'), data: { fk: 'offer-' + o.personId } }, [
            h('p', { class: 'cb-typed fs-offerwho', text: o.name }),
            h('p', { class: 'cb-typed cb-small fs-offerline', text: '\u201c' + o.line + '\u201d' }),
            costAct({ text: T('show', 'offerTake.' + kind, { name: nm }), label: T('show', 'offerTakeL.' + kind, { name: nm }), fk: 'take-offer-' + o.personId, hours: 0, size: 12,
                      refusal: o.can ? null : { ok: false, why: o.why || T('show', 'offerNo') }, fn: function () { takeOffer(o); } }),
            no && o.can ? h('p', { class: 'cb-typed cb-small cb-whynot', role: 'alert', text: no }) : null,
            h('p', { class: 'cb-typed cb-small fs-offerback', text: T('show', 'offerBack') })
          ]);
        }))
      ]);
    }

    /* ---------------- the bill as it stands: the draft, the bands that said yes, the asks still out ---------------- */
    function reqOf(s, show) { return show.requestId && s.requests ? s.requests[show.requestId] || null : null; }
    function tourIdOf(s, show) {
      var q = reqOf(s, show), id = null;
      ((show.bill && show.bill.slots) || []).forEach(function (sl) { if (!id && sl.role === 'TOURING') id = sl.bandId; });
      if (!id && q && q.bandId && s.bands && s.bands[q.bandId]) id = q.bandId;
      return id;
    }
    /* -> [{ id, band, slot, confirmed, touring, state, ask, start, solo, dropped }] in running order. state: PENCIL (drafted,
     *    not asked), WAIT, COUNTER, YES, NO, GONE (said yes, then pulled out), TOLD0 (the touring band, not told yet) */
    function billNow(s, v) {
      var show = v.show, slots = (show.bill && show.bill.slots) || [], ids = safe(function () { return SB.Card.draft(s, showId); }, null),
          asks = asksFor(s, showId), tour = tourIdOf(s, show), bySlot = {}, times = {}, gone = {}, out = [];
      if (!Array.isArray(ids)) ids = slots.map(function (x) { return x.bandId; });
      ids = ids.filter(function (id, i) { return s.bands && s.bands[id] && ids.indexOf(id) === i; });
      slots.forEach(function (sl) { bySlot[sl.bandId] = sl; if (ids.indexOf(sl.bandId) < 0 && s.bands[sl.bandId]) ids.push(sl.bandId); });
      (v.bands || []).forEach(function (b) { if (b && b.band) times[b.band.id] = b; });
      asks.forEach(function (a) { if (a.kind === 'BAND_PLAY' && OPEN_ASK[a.status] && ids.indexOf(a.toId) < 0 && s.bands[a.toId]) ids.push(a.toId); });
      if (tour && ids.indexOf(tour) < 0) ids.splice(Math.max(0, ids.length - 1), 0, tour);
      ((show.bill && show.bill.dropped) || []).forEach(function (d) { if (d && d.bandId && !bySlot[d.bandId]) gone[d.bandId] = d; });
      ids.forEach(function (id) {
        var sl = bySlot[id] || null, a = askOf(asks, function (x) { return x.kind === 'BAND_PLAY' && x.toId === id; }),
            terms = id === tour ? askOf(asks, function (x) { return x.kind === 'TERMS'; }) : null, state;
        if (sl) state = 'YES';
        else if (id === tour) state = terms && OPEN_ASK[terms.status] ? (terms.status === 'COUNTER' ? 'COUNTER' : 'WAIT') : 'TOLD0';
        else if (a && a.status === 'COUNTER') state = 'COUNTER';
        else if (a && OPEN_ASK[a.status]) state = 'WAIT';
        else if (gone[id] && (!a || a.status === 'YES')) state = 'GONE';
        else if (a && (a.status === 'NO' || a.status === 'SILENT')) state = 'NO';
        else state = 'PENCIL';
        out.push({ id: id, band: s.bands[id], slot: sl, confirmed: !!sl, touring: id === tour || !!(sl && sl.role === 'TOURING'), state: state, ask: id === tour ? terms : a,
                   start: times[id] && num(times[id].start) ? times[id].start : null, solo: !!(sl && sl.solo), dropped: gone[id] || null });
      });
      return out;
    }
    function idsOf(bill) { return bill.map(function (e) { return e.id; }); }
    function liveIds(bill) { return bill.filter(function (e) { return e.state !== 'GONE' && e.state !== 'NO'; }).map(function (e) { return e.id; }); }
    /* the slot an ask is for, from where the band sits in the running order */
    function slotKey(bill, e) { var i = bill.indexOf(e), n = bill.length; return n < 2 ? 'CLOSE' : (i === 0 ? 'OPEN' : (i === n - 1 ? 'CLOSE' : 'MIDDLE')); }
    function slotKeyAt(i, n) { return n < 2 ? 'CLOSE' : (i === 0 ? 'OPEN' : (i === n - 1 ? 'CLOSE' : 'MIDDLE')); }

    /* ---------------- why the guess moved (round 4, Q6) ---------------- */
    /* the bands counted in the guess for state x: the bill as drawn, minus bands that said no or pulled out */
    function liveNow(x) {
      var v = safe(function () { return SB.Shows.view(x, showId); }, null);
      return v ? liveIds(safe(function () { return billNow(x, v); }, []) || []) : [];
    }
    function midOf(g) { return Math.round((g.lo + g.hi) / 2); }
    function signed(d) { return (d > 0 ? '+' : (d < 0 ? '-' : '')) + Math.abs(d); }
    /* how much of band `id`'s crowd the other bands do not already reach, and which one it overlaps most: from the public crowd on the
       roster stickers (what the player can know), only when both sides are known; null when the page cannot tell */
    function crowdOf(x, id, others) {
      var rows = safe(function () { return SB.Card.roster(x, showId, {}); }, []) || [], by = {}, me, miss = [1, 1, 1], tot = 0, fresh = 0, best = null, bestN = -1, any = false;
      rows.forEach(function (r) { by[r.id] = r; });
      me = by[id];
      if (!me || !me.crowdKnown) return null;
      others.forEach(function (o) {
        var r = by[o], g, sh = 0;
        if (!r || !r.crowdKnown) return;
        any = true;
        for (g = 0; g < 3; g++) { miss[g] *= 1 - Math.max(0, Math.min(1, r.crowd[g])); sh += Math.min(me.crowd[g], r.crowd[g]); }
        if (sh > bestN) { bestN = sh; best = o; }
      });
      if (!any) return null;
      me.crowd.forEach(function (c, g) { tot += c; fresh += c * miss[g]; });
      if (!(tot > 0)) return null;
      return { fresh: fresh / tot, other: best, shared: bestN / tot };
    }
    /* the one line under the new guess: the change at the middle of the range and the cause the page's own numbers back, or just the change.
       ids0/g0 are the bands and guess from before, ids1/g1 from after. -> { key, text } or null */
    function billWhy(x, ids0, g0, ids1, g1) {
      var added = ids1.filter(function (i) { return ids0.indexOf(i) < 0; }), gone = ids0.filter(function (i) { return ids1.indexOf(i) < 0; }),
          d, band, other, small, c, worst, name, key = ids1.join('|'), room, ctx;
      if (!g0 || !g1 || !x.bands) return null;
      d = midOf(g1) - midOf(g0); small = Math.abs(d) < BILL_SMALL;
      name = function (id) { return x.bands[id] ? bandWord(x.bands[id].name) : ''; };
      room = x.rooms && x.shows[showId] && x.rooms[x.shows[showId].roomId] ? x.rooms[x.shows[showId].roomId].name : '';
      ctx = { d: signed(d), n: Math.abs(d) };
      if (added.length === 1 && !gone.length) {
        band = added[0]; ctx.band = name(band);
        if (small) return { key: key, text: BW(g0.over && g1.over ? 'onFull' : 'onSmall', Object.assign({ room: room }, ctx)) };
        if (g1.over && !g0.over) return { key: key, text: BW('over', Object.assign({ room: room }, ctx)) };
        c = d > 0 ? crowdOf(x, band, ids1.filter(function (i) { return i !== band; })) : null;
        if (c && c.fresh >= NEW_SHARE) return { key: key, text: BW('newCrowd', ctx) };
        if (c && c.other && c.shared >= SHARED_SHARE) return { key: key, text: BW('shared', Object.assign({ other: name(c.other) }, ctx)) };
        if (d < 0) {
          worst = null;
          ids1.forEach(function (i) {
            var p = i === band ? null : safe(function () { return SB.Card.pair(x, band, i); }, null);
            if (p && (p.clash || p.fit < PAIR_HURTS) && (!worst || p.fit < worst.fit)) worst = { id: i, fit: p.fit };
          });
          if (worst) return { key: key, text: BW('mixHurts', Object.assign({ other: name(worst.id) }, ctx)) };
        }
        return { key: key, text: BW('plain', ctx) };
      }
      if (gone.length === 1 && !added.length) {
        ctx.band = name(gone[0]);
        return { key: key, text: small ? BW(g0.over && g1.over ? 'offFull' : 'offSmall', Object.assign({ room: room }, ctx)) : BW('off', ctx) };
      }
      if (!added.length && !gone.length) {
        if (ids0.join('|') === key) return null;
        return { key: key, text: small ? BW('orderSmall', ctx) : BW('order', ctx) };
      }
      ctx.band = name(added[0] || gone[0]);
      return { key: key, text: small ? BW('orderSmall', ctx) : BW('plain', ctx) };
    }
    /* act() for a press that puts a band on the draft or takes one off: the guess from before is kept, and the line saying why it moved
       is made against the guess from after. It stays until the draft changes again (no timer). */
    function actBill(f) {
      return act(function (x) {
        var ids0 = liveNow(x), g0 = ids0.length ? guessOf(x, ids0) : null, r = f(x), ids1, g1;
        if (r && r.ok === false) return r;
        ids1 = liveNow(x); g1 = ids1.length ? guessOf(x, ids1) : null;
        ui.bwhy = safe(function () { return billWhy(x, ids0, g0, ids1, g1); }, null);
        return r;
      });
    }

    /* drafting costs no time: SB.Card.setDraft writes show.bill.draft; bands that said yes keep the same running order */
    function writeDraft(ids, o) {
      var s = st(), show = s && s.shows ? s.shows[showId] : null, conf, want, moved;
      if (!show || !SB.Card || !SB.Card.setDraft) return;
      conf = ((show.bill && show.bill.slots) || []).map(function (x) { return x.bandId; });
      want = ids.filter(function (id) { return conf.indexOf(id) >= 0; });
      conf.forEach(function (id) { if (want.indexOf(id) < 0) want.push(id); });
      moved = want.join('|') !== conf.join('|');
      function go() {
        var r = actBill(function (x) {
          var r1 = SB.Card.setDraft(x, showId, { order: ids }), r2;
          if (r1 && r1.ok === false) return r1;
          if (moved && SB.Shows.setBill) { r2 = SB.Shows.setBill(x, showId, { order: want }); if (r2 && r2.ok === false) return r2; }
          return r1;
        });
        if (o && o.focus && r && r.ok !== false) focusOn(o.focus);
      }
      guard(!!(show.bill && show.bill.locked) && moved, go);
    }
    /* pressed (not dragged) while the walkthrough names this band and its slot: it goes in that slot, the opener first
       and the headliner last (SB.Tutorial stage DRAFT), so doing what the line says builds the bill in order */
    function guidedAt(s, id) {
      var c = SB.Tutorial && SB.Tutorial.current ? safe(function () { return SB.Tutorial.current(s); }, null) : null;
      if (!c || c.step !== 'DRAFT' || c.bandId !== id || c.showId !== showId) return undefined;
      if (c.slot === 'OPEN') return 0;
      if (c.slot === 'CLOSE') return idsOf(cur).length;
      return undefined;
    }
    /* pressed (not dragged) onto the bill: in the walkthrough, the slot its line names; otherwise the usual order by
       itself: the local bands in the order pressed, the touring band second to last once there are three or more acts
       and last with two */
    function pressOn(s, id) {
      var g = guidedAt(s, id), ids, tour, locals, at;
      if (g !== undefined) { addAt(id, g); return; }
      if (liveIds(cur).length >= MAX_BILL && idsOf(cur).indexOf(id) < 0) { SB.UI.toast(FS('full'), 'no'); return; }
      tour = (cur.filter(function (e) { return e.touring; })[0] || {}).id || null;
      locals = idsOf(cur).filter(function (x) { return x !== tour && x !== id; });
      locals.push(id);
      ids = locals.slice();
      if (tour) { at = ids.length + 1 >= 3 ? ids.length - 1 : ids.length; ids.splice(at, 0, tour); }
      writeDraft(ids);
    }
    function addAt(id, i) {
      var ids = idsOf(cur), at = ids.indexOf(id);
      if (at < 0 && liveIds(cur).length >= MAX_BILL) { SB.UI.toast(FS('full'), 'no'); return; }
      if (at >= 0) ids.splice(at, 1);
      i = num(i) ? Math.max(0, Math.min(ids.length, i)) : ids.length;
      ids.splice(i, 0, id);
      writeDraft(ids);
    }
    function takeOff(e, o) {
      var ids = idsOf(cur).filter(function (x) { return x !== e.id; }), a = e.ask;
      if (!e || e.touring) return;
      if (e.confirmed) {
        confirmCard(FS('offSure', { band: e.band.name }), FS('offYes'), FS('offNo'), function () {
          actBill(function (x) { var r = SB.Shows.dropBand(x, showId, e.id, 'PLAYER'); if (r && r.ok === false) return r; SB.Card.setDraft(x, showId, { order: ids }); return r; });
        });
        return;
      }
      if (a && OPEN_ASK[a.status] && SB.Mail && SB.Mail.withdraw) {
        actBill(function (x) { var r = SB.Mail.withdraw(x, a.id); if (r && r.ok === false) return r; return SB.Card.setDraft(x, showId, { order: ids }); });
        if (o && o.focus) focusOn(o.focus);
        return;
      }
      writeDraft(ids, o);
    }
    function fillSlot(e) { takeOff(e, { focus: 'roster' }); }
    /* where a sticker was dropped: a slot of the bill (put them there), or back on the roster (take a pencilled one off) */
    function dropOn(t, p) {
      var e;
      if (!t || !p) return;
      if (t.indexOf('slot:') === 0) { addAt(p.id, parseInt(t.slice(5), 10)); return; }
      if (t === 'roster' && p.from === 'bill') { e = cur.filter(function (x) { return x.id === p.id; })[0]; if (e && !e.confirmed && !e.touring) takeOff(e); }
    }

    /* ---------------- vetting and the half-hour checks, run in place ---------------- */
    function vetOf(s, id) { return SB.Vet && SB.Vet.status ? safe(function () { return SB.Vet.status(s, id); }, null) : null; }
    function vetH() { return SB.Config.VETTING && num(SB.Config.VETTING.hours) ? SB.Config.VETTING.hours : 0.5; }
    function checkH() { return SB.Config.CARD && SB.Config.CARD.CHECK && num(SB.Config.CARD.CHECK.hours) ? SB.Config.CARD.CHECK.hours : 0.5; }
    function runVet(id, c) {
      var r = doAct(function (x) { return SB.Vet.run(x, id, c, {}); });
      if (r && r.ok !== false && r.text) SB.UI.toast(r.text, r.flag ? 'no' : 'info');
    }
    function vetBtn(band, vs) {
      var c = vs && vs.left && vs.left[0];
      if (!c) return null;
      return { text: FS('vetGo.' + c), label: FS('vetGoL.' + c, { band: band.name }), hours: vetH(), fn: function () { runVet(band.id, c); } };
    }
    /* NOT VETTED, with the next check as a button (½ hr, tonight), or the wait for the answer from asking around */
    function vetEl(band, vs, fk) {
      var b;
      if (!vs || vs.vetted) return vs && vs.flag ? h('p', { class: 'cb-typed cb-small fs-flag' }, [h('span', { class: 'fs-mark is-hot', text: FS('vetFlag') }), ' ' + (vs.flag.text || '')]) : null;
      b = vetBtn(band, vs);
      return h('div', { class: 'fs-vet' }, [
        h('span', { class: 'fs-mark is-hot', text: FS('notVetted') }),
        b ? costAct({ text: b.text, label: b.label, fk: (fk || 'vet-') + band.id, hours: b.hours, fn: b.fn, size: 11 }) : null,
        vs.waiting ? h('span', { class: 'cb-typed cb-small', text: FS('vetWait') }) : null
      ]);
    }
    function runCheck(id) {
      var r = doAct(function (x) { return SB.Card.checkSchedule(x, id, showId); });
      if (r && r.ok !== false && r.text) SB.UI.toast(r.text, r.free === false ? 'no' : 'info');
    }
    function runBeef() {
      var r = doAct(function (x) { return SB.Card.askBadBlood(x, showId); });
      if (r && r.ok !== false && r.text) SB.UI.toast(r.text, r.found && r.found.length ? 'no' : 'info');
    }
    function schedOf(s, id) { return SB.Notebook && SB.Notebook.sched ? safe(function () { return SB.Notebook.sched(s, id, showId); }, null) : null; }
    function troublesOf(s) { return SB.Card && SB.Card.troubles ? (safe(function () { return SB.Card.troubles(s, showId); }, []) || []) : []; }
    function nameOf(s, id) { return id && s.bands && s.bands[id] ? s.bands[id].name : ''; }
    function payWords(fee) {
      var k = fee && fee.pay && ['FREE', 'GAS', 'FLAT', 'SHARE', 'DOOR'].indexOf(fee.pay) >= 0 ? fee.pay : (fee && fee.amount > 0 ? 'FLAT' : 'FREE');
      return { k: k, short: T('bill', 'payShort.' + k, { n: fee && fee.amount ? money(fee.amount) : '' }), long: T('bill', 'pay.' + k, { n: fee && fee.amount ? money(fee.amount) : '' }) };
    }
    function openTodo() {
      if (SB.UI.evening && typeof SB.UI.evening.open === 'function') { safe(function () { SB.UI.evening.open(); }, null); return; }
      SB.UI.go('desk');
    }

    /* ---------------- where it stands: one stamp per stage ---------------- */
    function roomInfo(s, v) {
      var show = v.show, offers = SB.Rooms && SB.Rooms.offers ? (safe(function () { return SB.Rooms.offers(s, showId); }, []) || []) : [],
          list = SB.Rooms && SB.Rooms.askable ? (safe(function () { return SB.Rooms.askable(s, showId); }, []) || []) : [],
          old = askOf(asksFor(s, showId), function (a) { return a.kind === 'ROOM_HOLD' || a.kind === 'ROOM_CONFIRM'; }),
          open = offers.filter(function (o) { return o.status === 'OPEN'; }), waiting = list.filter(function (r) { return r.asked === 'WAITING'; }).map(function (r) { return r.name; }),
          unmet = (v.needsToConfirm || []).filter(function (x) { return !x.met; });
      if (old && OPEN_ASK[old.status] && s.rooms && s.rooms[old.toId] && waiting.indexOf(s.rooms[old.toId].name) < 0) waiting.push(s.rooms[old.toId].name);
      if (show.status === 'CONFIRMED') return { st: 'DONE', k: 'booked', room: v.room };
      if (show.roomId) return { st: 'WAIT', k: 'held', room: v.room, need: unmet.map(function (x) { return x.text; }).join('; ') };
      if (open.length) return { st: 'TODO', k: 'offer', offer: open[0] };
      if (waiting.length) return { st: 'WAIT', k: 'wait', names: waiting };
      return { st: 'TODO', k: 'none' };
    }
    function bare(n) { return String(n || '').replace(/^the\s+/i, ''); }
    function stagesOf(s, v, bill) {
      var show = v.show, tour = tourIdOf(s, show), tb = tour ? s.bands[tour] : null, out = {}, ri = roomInfo(s, v), vs, booked = show.status === 'CONFIRMED' || !!show.roomId,
          te = bill.filter(function (e) { return e.id === tour; })[0], locals = bill.filter(function (e) { return e.id !== tour; }), waits = [], days = daysTo(s, show.day),
          flyer = show.promo && show.promo.flyer ? 'MADE' : (show.flyer && show.flyer.recipe ? 'PASTED' : ''), done = safe(function () { return SB.Jobs.billDone(s, show); }, false), pj, js;
      function put(k, stt, who, line) { out[k] = { key: k, st: stt, who: who || '', line: line || '' }; }
      if (!tb) put('VET', 'DONE', '', FS('noTour'));
      else { vs = vetOf(s, tour); put('VET', !vs || vs.vetted ? 'DONE' : (vs.waiting && !vs.left.length ? 'WAIT' : 'TODO'), vs && vs.waiting ? FS('whoWord') : '', tb.name); }
      put('ROOM', ri.st, ri.k === 'held' ? bare(ri.room && ri.room.name) : (ri.k === 'wait' ? bare(ri.names[0]) : ''), ri.room ? ri.room.name : '');
      if (!tb) put('TOLD', 'DONE', '', FS('noTour'));
      else if (te && te.confirmed) put('TOLD', 'DONE', '', tb.name);
      else if (te && te.state === 'WAIT') put('TOLD', 'WAIT', tb.name);
      else if (!booked) put('TOLD', 'NOT');
      else put('TOLD', 'TODO', '', tb.name);
      put('BILL', liveIds(bill).length >= 2 ? 'DONE' : 'TODO');
      locals.forEach(function (e) { if (e.state === 'WAIT') waits.push(e.band.name); });
      if (!locals.length) put('ASKS', 'NOT');
      else if (troublesOf(s).length || locals.some(function (e) { return e.state === 'GONE' || e.state === 'NO' || e.state === 'COUNTER'; })) put('ASKS', 'TODO');
      else if (locals.every(function (e) { return e.state === 'YES'; })) put('ASKS', 'DONE');
      else if (waits.length && !locals.some(function (e) { return e.state === 'PENCIL'; })) put('ASKS', 'WAIT', waits[0]);
      else put('ASKS', booked ? 'TODO' : 'NOT');
      if (flyer === 'MADE') put('FLYER', 'DONE'); else if (flyer || done) put('FLYER', 'TODO'); else put('FLYER', 'NOT');
      pj = promoJobs(v); js = jobsState(pj);
      if (flyer !== 'MADE' || !pj.length) put('WORD', pj.length && flyer === 'MADE' && jobsDone(pj) ? 'DONE' : 'NOT');
      else put('WORD', js.state === 'DONE' ? 'DONE' : (js.state === 'WAIT' ? 'WAIT' : 'TODO'), js.who);
      put('NIGHT', days <= 0 ? 'TODO' : 'NOT', '', days > 0 ? T('card', days === 1 ? 'inDay' : 'inDays', { n: days }) : T('card', 'tonight'));
      return STAGES.map(function (k) { return out[k]; });
    }
    function stampText(sg) { return sg.st === 'WAIT' ? (sg.who ? FS('st.WAIT', { name: shortWords(sg.who, 30).toUpperCase() }) : FS('st.WAIT0')) : FS('st.' + sg.st); }
    /* the strip shows the six parts of a show (user 2026-11-28: touring band > venue > locals > flyer > word out > show);
     * each part stamps from the steps inside it: looking into the band and telling them it's on are the touring band,
     * the bill and the asks are the locals */
    var GROUPS = [['BAND', ['VET', 'TOLD']], ['VENUE', ['ROOM']], ['LOCALS', ['BILL', 'ASKS']], ['FLYER', ['FLYER']], ['WORD', ['WORD']], ['SHOW', ['NIGHT']]];
    function grouped(stages) {
      var by = {};
      stages.forEach(function (sg) { by[sg.key] = sg; });
      return GROUPS.map(function (g) {
        var parts = g[1].map(function (k) { return by[k]; }).filter(Boolean), st, who = '', i;
        function any(x) { return parts.some(function (p) { return p.st === x; }); }
        if (parts.every(function (p) { return p.st === 'DONE'; })) st = 'DONE';
        else if (any('TODO')) st = 'TODO';
        else if (any('WAIT') || any('DONE')) st = 'WAIT';
        else st = 'NOT';
        for (i = 0; i < parts.length; i++) if (parts[i].st === st && parts[i].who) { who = parts[i].who; break; }
        return { key: g[0], st: st, who: st === 'WAIT' ? who : '', line: parts.map(function (p) { return p.line; }).filter(Boolean)[0] || '' };
      });
    }
    function stageStrip(stages) {
      stages = grouped(stages);
      return h('ol', { class: 'fs-stages', aria: { label: FS('stages') } }, stages.map(function (sg, i) {
        var t = stampText(sg);
        return h('li', { class: 'fs-stage is-' + sg.st.toLowerCase(), data: { tut: 'stage', 'tut-ref': sg.key },
                         aria: { label: FS('stageL', { n: i + 1, stage: FS('stage.' + sg.key).toLowerCase(), stamp: t.toLowerCase() }) + (sg.line ? ' ' + sg.line : '') } }, [
          h('span', { class: 'fs-stagename', aria: { hidden: 'true' }, text: (i + 1) + ' ' + FS('stage.' + sg.key) }),
          h('span', { class: 'fs-stamp', aria: { hidden: 'true' }, text: t })
        ]);
      }));
    }

    /* what you owe if nobody comes: the notebook's own number (Forecast.owe, promised parts only), the same one the phone prints */
    function oweNow(s, ex) {
      var o = safe(function () { return SB.Forecast.owe(s, showId); }, null);
      return o && num(o.promised) ? o.promised : (ex && num(ex.total) ? ex.total : 0);
    }
    /* the evening is shut: the strip's own reason (the week is done, a message needs an answer first...) and how far off this show is.
     * Never the bare "this evening is over", which read as "your show is gone". Once the night is called it is the page's own line. */
    function closedText(s, show) {
      var tn = tonightV, x, t, n;
      if (!tn || tn.called) return T('card', 'nx.nothing');
      x = safe(function () { return SB.UI.story.closedLine(tn, s); }, null);
      t = x && x.t ? x.t : T('card', 'nx.nothing');
      if (tn.stop === 'SHOW_NIGHT' || tn.stop === 'SETTLE' || (x && x.showSaid)) return t;     // those lines already speak about the show
      n = daysTo(s, show.day);
      if (n <= 0) return t + ' ' + T('card', 'nx.showToday');
      return t + ' ' + (n === 1 ? T('card', 'nx.showTomorrow', { dow: SB.time.fmt(show.day, 'dow') }) : T('card', 'nx.showIn', { dow: SB.time.fmt(show.day, 'dow'), n: n }));
    }
    /* ---------------- NEXT: the one thing to do now, with its one button ---------------- */
    function nextOf(s, v, bill, stages) {
      var by = {}, show = v.show, tour = tourIdOf(s, show), tb = tour ? s.bands[tour] : null, q = reqOf(s, show), names = [], ri, e, tr, vs, sa, i, ws, due,
          N = function (k, c) { return FS('nx.' + k, c); }, booked = show.status === 'CONFIRMED' || !!show.roomId, asks = asksFor(s, showId);
      stages.forEach(function (sg) { by[sg.key] = sg; });
      function night(t) { return { text: t, night: true }; }
      function phone(t, p) { return { text: t, btn: { text: FS('go.phone'), label: FS('goL.phone'), fn: function () { SB.UI.go('inbox', p || {}); } } }; }
      function thread() { return q && q.messageId ? { messageId: q.messageId } : {}; }
      if (tonightV && !tonightV.open) return night(closedText(s, show));
      if (daysTo(s, show.day) <= 0) return night(T('card', 'nx.showNight'));
      if (by.VET && by.VET.st === 'TODO' && tb) return phone(N('vet', { band: bandWord(tb.name) }), thread());
      if (by.ROOM && by.ROOM.st === 'TODO' && (!by.VET || by.VET.st === 'DONE')) {
        ri = roomInfo(s, v);
        return phone(ri.k === 'offer' ? N('roomOffer', { room: ri.offer.room }) : N('room'), { rooms: showId });
      }
      if (by.TOLD && by.TOLD.st === 'TODO' && tb) return phone(N('told', { band: bandWord(tb.name) }), thread());
      tr = troublesOf(s)[0];
      if (tr) return { text: N('trouble', { band: bandWord(nameOf(s, tr.bandId)) }), btn: { text: FS('go.see'), label: FS('goL.see'), fn: function () { focusOn('asks'); } } };
      e = bill.filter(function (x) { return x.state === 'GONE' || x.state === 'NO'; })[0];
      /* close to the night, a bill with two bands who said yes goes ahead with them (user 2026-11-28): the empty slots come
       * off and the flyer gets made, instead of chasing one more band until it is too late for the flyer */
      var yesN = bill.filter(function (x) { return x.state === 'YES'; }).length, late = (SB.Config.JOBS.MAKE_FLYER.ideal || 10) + 2;
      if (e && booked && yesN >= 2 && daysTo(s, show.day) <= late && by.FLYER && by.FLYER.st !== 'DONE' &&
          !bill.some(function (x) { return x.state === 'WAIT' || x.state === 'COUNTER'; }))
        return { text: N('goWith', { n: yesN, d: daysTo(s, show.day) }), btn: { text: FS('go.goWith'), label: FS('goL.goWith'), fn: function () {
          writeDraft(idsOf(cur).filter(function (id) { return !bill.some(function (x) { return x.id === id && (x.state === 'GONE' || x.state === 'NO' || x.state === 'PENCIL'); }); }));
          SB.UI.go('flyerdesk', { showId: showId });
        } } };
      if (e) return { text: N('gone', { band: bandWord(e.band.name), what: FS('nx.goneWhat.' + e.state) }), btn: { text: FS('go.fill'), label: FS('goL.fill', { band: e.band.name }), fn: function () { fillSlot(e); } } };
      if (liveIds(bill).length < 2) return { text: N('draft'), btn: { text: FS('go.roster'), label: FS('goL.roster'), fn: function () { focusOn('roster'); } } };
      e = bill.filter(function (x) { return x.state === 'COUNTER'; })[0];
      if (e) return { text: N('counter', { band: bandWord(e.band.name) }), btn: { text: FS('go.see'), label: FS('goL.see'), fn: function () { focusOn('asks'); } } };
      if (booked) {
        e = bill.filter(function (x) { return x.state === 'PENCIL' && !x.touring; })[0];
        if (e) {
          vs = vetOf(s, e.id);
          if (vs && !vs.vetted) {
            if (vetBtn(e.band, vs)) return { text: N('vetLocal', { band: bandWord(e.band.name) }), btn: vetBtn(e.band, vs) };
          } else if (canMsg && canMsg.ok === false) return night(T('card', 'nx.noMsg', { why: whyT(canMsg) }));
          else return { text: N('ask', { band: bandWord(e.band.name) }), btn: { text: FS('ask'), label: FS('askL', { band: e.band.name }), hours: mailH(), fn: function () { askBand(st(), e.id, slotKey(cur, e)); } } };
        }
      }
      if (show.status === 'CONFIRMED' && show.crew && !show.crew.sound) {
        sa = askOf(asks, function (a) { return a.kind === 'CREW' && a.payload && a.payload.role === 'sound'; });
        if (sa && OPEN_ASK[sa.status]) names.push(first(s, sa.toId));
        else return { text: N('sound'), btn: { text: FS('go.crew'), label: FS('goL.crew'), fn: function () { sel = 'sound'; focusOn('details'); } } };
      }
      if (show.status === 'CONFIRMED' && show.crew && !show.crew.floor) return { text: N('door'), btn: { text: FS('go.doorMe'), label: T('show', 'youWork'), fn: function () { act(function (x) { return SB.Shows.setCrew(x, showId, 'floor', 'player'); }); } } };
      if (by.FLYER && by.FLYER.st === 'TODO' && !matWhy(s, show)) return { text: N('flyer'), btn: { text: FS('go.mat'), label: FS('goL.mat'), fn: function () { SB.UI.go('flyerdesk', { showId: showId }); } } };
      if (by.WORD && by.WORD.st === 'TODO') return { text: N('word'), btn: { text: FS('go.todo'), label: FS('goL.todo'), fn: openTodo } };
      if (by.VET && by.VET.st === 'WAIT' && tb) return night(N('vetWait', { band: bandWord(tb.name) }));
      stages.forEach(function (sg) { if (sg.st === 'WAIT' && sg.who && sg.key !== 'VET' && names.indexOf(sg.who) < 0) names.push(sg.who); });
      bill.forEach(function (x) { if (x.state === 'WAIT' && names.indexOf(x.band.name) < 0) names.push(x.band.name); });
      names = names.filter(Boolean);
      if (names.length) {
        /* the promise is true (round 4, Q1): a band that can be called from its row is named as such; otherwise the last day an answer can come */
        ws = bill.filter(function (x) { return x.state === 'WAIT' && x.ask && !x.band.isPlayer; }).map(function (x) { return waitOf(s, x.ask); });
        due = ws.reduce(function (m, w) { return num(w.dueDay) && (m === null || w.dueDay > m) ? w.dueDay : m; }, null);
        if (ws.some(function (w) { return w.canCall; })) return night(N('waiting', { names: names.slice(0, 3).join(', ') }));
        if (due !== null) return night(N('waitingDue', { names: names.slice(0, 3).join(', '), due: dueWord(s, due) }));
        return night(N('waitingPlain', { names: names.slice(0, 3).join(', ') }));
      }
      i = safe(function () { return SB.Mail.needsYou(s).length; }, 0);
      return night(i ? T('card', 'nx.nothingPhone', { n: i }) : T('card', 'nx.nothing'));
    }
    function nextLine(s, nx) {
      var b = nx.btn, btn = null, w = D.mw(T('card', 'next'), 20);
      /* waiting is calling it a night, and that is the pinned clock's button: the line points at it */
      if (nx.night) btn = tonightV && tonightV.open ? h('span', { class: 'cb-typed cb-small cb-nexthint', text: T('card', /call it a night|go to the show/i.test(nx.text || '') ? 'toClockShort' : 'toClock') }) : null;
      else if (b && b.hours > 0) btn = costAct({ text: b.text, label: b.label, fk: 'next', hours: b.hours, fn: b.fn, refusal: b.refusal, size: 12, tut: 'next-go', tutRef: showId });
      else if (b) btn = D.act(b.text, b.label || b.text, 'next', b.fn, { size: 12, tut: 'next-go', tutRef: showId });
      return h('div', { class: 'cb-next fs-next' + (nx.night ? ' is-night' : ''), role: 'group', aria: { label: T('card', 'nextL') } }, [
        h('span', { class: 'cb-nextword', aria: { hidden: 'true' } }, D.art(D.swipe(2, 17, w + 8, 20) + D.marker(T('card', 'next'), 5, 24, 20, { seed: 'nx' }), w + 14, 32)),
        h('p', { class: 'cb-typed cb-nexttext', role: 'status', text: nx.text || '' }),
        btn
      ]);
    }

    /* ---------------- left page: THE ROSTER ---------------- */
    function rosterPage(s, v, bill) {
      var all = SB.Card && SB.Card.roster ? (safe(function () { return SB.Card.roster(s, showId, { sort: ui.sort }); }, []) || []) : [], rows, genres = [], onIds = liveIds(bill),
          beefs = SB.Card && SB.Card.knownBeefs ? (safe(function () { return SB.Card.knownBeefs(s, showId); }, []) || []) : [];
      all.forEach(function (r) { if (genres.indexOf(r.genre) < 0) genres.push(r.genre); });
      if (ui.genre && genres.indexOf(ui.genre) < 0) ui.genre = '';
      rows = all.filter(function (r) {
        if (ui.genre && r.genre !== ui.genre && r.genre2 !== ui.genre) return false;
        if (ui.crowd && GK.indexOf(ui.crowd) >= 0 && !((r.crowd || [])[GK.indexOf(ui.crowd)] >= 0.6)) return false;
        return true;
      });
      if (ui.freeFirst) {
        var day = v.show.day, freeNow = function (r) { return !!safe(function () { return SB.Bands.isFree(s, r.id, day); }, true); };
        rows = rows.filter(freeNow).concat(rows.filter(function (r) { return !freeNow(r); }));
      }
      return [
        h('h2', { class: 'fs-head', aria: { label: FS('roster') } }, D.word(FS('roster'), 22)),
        h('p', { class: 'cb-typed cb-small fs-note', text: FS('rosterHint') }),
        ui.freeFirst ? h('p', { class: 'cb-typed cb-small fs-note fs-freefirst', role: 'status', text: FS('freeFirst') }) : null,
        all.length ? h('div', { class: 'fs-filters' }, [
          genres.length > 1 ? D.tabs({ label: FS('genres'), size: 11, items: [{ text: FS('allGenres'), label: FS('allGenres'), on: !ui.genre, fk: 'g-all', onClick: function () { ui.genre = ''; render(); } }].concat(genres.sort().map(function (g) {
            var nm = word('genre.' + g + '.name', g);
            return { text: String(nm).toUpperCase(), label: FS('genreL', { g: nm }), on: ui.genre === g, fk: 'g-' + g, onClick: function () { ui.genre = ui.genre === g ? '' : g; render(); } };
          })) }) : null,
          D.tabs({ label: FS('crowds'), size: 11, items: [{ text: FS('allCrowds'), label: FS('allCrowds'), on: !ui.crowd, fk: 'c-all', onClick: function () { ui.crowd = ''; render(); } }].concat(GK.map(function (g) {
            return { text: FS('crowdChip.' + g), label: FS('crowdL', { g: FS('crowdWord.' + g) }), on: ui.crowd === g, fk: 'c-' + g, onClick: function () { ui.crowd = ui.crowd === g ? '' : g; render(); } };
          })) }),
          D.tabs({ label: FS('sort'), size: 11, items: ['pull', 'name'].map(function (k) {
            return { text: FS('sortBy.' + k), label: FS('sortL', { by: FS('sortBy.' + k).toLowerCase() }), on: ui.sort === k, fk: 'sort-' + k, onClick: function () { ui.sort = k; ui.freeFirst = false; render(); } };
          }) })
        ]) : null,
        !all.length ? h('p', { class: 'cb-typed fs-empty', text: FS('rosterNone') }) : (!rows.length ? h('p', { class: 'cb-typed fs-empty', text: FS('rosterNoFit') }) : null),
        rows.length ? h('ul', { class: 'fs-roster' }, rows.map(function (r, i) { return safe(function () { return sticker(s, r, i, onIds, beefs); }, null); })) : null
      ];
    }
    function crowdBars(r) {
      return h('span', { class: 'fs-crowd' + (r.crowdKnown ? '' : ' is-guess'), aria: { hidden: 'true' } }, GK.map(function (g, k) {
        var x = Math.max(0, Math.min(1, (r.crowd || [])[k] || 0));
        return h('span', { class: 'fs-bar' }, [h('span', { class: 'fs-bar-l', text: FS('crowdChip.' + g) }), h('span', { class: 'fs-bar-t' }, h('span', { class: 'fs-bar-f', style: { width: Math.round(x * 100) + '%' } }))]);
      }));
    }
    function crowdSay(r) {
      var who = GK.filter(function (g, k) { return ((r.crowd || [])[k] || 0) >= 0.6; }).map(function (g) { return FS('crowdWord.' + g); });
      return FS(r.crowdKnown ? 'crowdSay' : 'crowdGuess', { who: who.length ? who.join(', ') : FS('crowdMixed') });
    }
    /* the slot a band would be asked for: where they sit on the bill now, else where pressing them would put them (pressOn) */
    function slotFor(id) {
      var e = cur.filter(function (x) { return x.id === id; })[0], live = liveIds(cur), n, locals, hasTour, idx;
      if (e) return slotKey(cur, e);
      n = live.length + 1; hasTour = cur.some(function (x) { return x.touring && live.indexOf(x.id) >= 0; });
      locals = live.length - (hasTour ? 1 : 0);
      idx = hasTour && n < 3 ? locals : n - 1;
      return slotKeyAt(idx, n);
    }
    /* the roster's word for how an ask would go, and the one or two real reasons under it (SB.Bands.yesWords). The number is never shown. */
    function yesOf(s, id) { return SB.Bands && SB.Bands.yesWords ? safe(function () { return SB.Bands.yesWords(s, id, showId, slotFor(id)); }, null) : null; }
    function yesLines(w) { return w && w.k && SB.text.has('ui.bill.yesWord.' + w.k) ? { word: T('bill', 'yesWord.' + w.k), why: (w.why || []).slice(0, 2).map(function (x) { return x && x.text; }).filter(Boolean) } : null; }
    function yesEl(w, cls) {
      var y = yesLines(w);
      if (!y) return null;
      return h('span', { class: 'fs-yes ' + (cls || '') + ' is-' + String(w.k).toLowerCase() }, [
        h('span', { class: 'fs-yesword', text: y.word }),
        y.why.length ? h('span', { class: 'fs-yeswhy' }, y.why.map(function (t, i) { return h('span', { class: 'fs-yesline' + (w.why[i] && w.why[i].dir > 0 ? ' is-help' : ''), text: t }); })) : null
      ]);
    }
    /* the roster's reasons without the short-notice one, when the row says it on a line of its own */
    function sansShort(w, sn) {
      return w && sn && w.why ? { k: w.k, yes: w.yes, why: w.why.filter(function (x) { return !x || x.k !== 'SHORT_NOTICE'; }) } : w;
    }
    function yesSay(w) { var y = yesLines(w); return y ? [y.word].concat(y.why).join(' ') : ''; }
    /* an ask that went out and was not answered in the time a band takes: taking it back costs nothing */
    function overdueOf(s, a) { return !!a && a.status === 'SENT' && safe(function () { return !!(SB.Mail.waiting(s).filter(function (x) { return x.id === a.id; })[0] || {}).overdue; }, false); }
    /* ASK ANOTHER BAND: off the bill, and the roster opens with the bands free that night first */
    function askOther(e) { ui.freeFirst = true; fillSlot(e); }

    /* one band on the roster: a sticker that drags onto the bill (or is pressed into the next open slot), then the
       half-hour check that vetting still wants, under it */
    function sticker(s, r, i, onIds, beefs) {
      var on = onIds.indexOf(r.id) >= 0, vs = r.vetted ? null : vetOf(s, r.id), pay = r.own ? payWords({ pay: 'FREE' }) : payWords(r.ask), stage = r.trust && r.trust.stage ? word('stage.' + r.trust.stage, lower(r.trust.stage)) : '',
          bf = beefs.filter(function (b) { return (b.a === r.id && onIds.indexOf(b.b) >= 0) || (b.b === r.id && onIds.indexOf(b.a) >= 0); })[0], other = bf ? nameOf(s, bf.a === r.id ? bf.b : bf.a) : '',
          g = word('genre.' + r.genre + '.name', r.genre) + (r.genre2 ? ' / ' + word('genre.' + r.genre2 + '.name', r.genre2) : ''), marks = [], says = [], el, flag = vetOf(s, r.id),
          yw = on || r.own ? null : yesOf(s, r.id), seenW = r.own ? '' : seenWhen(s, r.id), seenSay = seenW ? FS('seen', { when: seenW }) : '';
      if (r.acoustic) { marks.push(FS('acoustic')); says.push(FS('acousticL')); }
      if (r.promised) { marks.push(FS('promised')); says.push(FS('promisedL', { n: Math.max(0, (r.promiseBy || 0) - s.clock.day) })); }
      if (!r.vetted) { marks.push(FS('notVetted')); says.push(FS('notVettedL')); }
      if (r.checked && r.playingThatWeek) { marks.push(FS('playing')); says.push(FS('playingL')); }
      else if (r.checked && r.playingLots) { marks.push(FS('playingLots')); says.push(FS('playingLotsL')); }
      else if (r.checked) { marks.push(FS('freeThen')); says.push(FS('freeThenL')); }
      if (bf) { marks.push(FS('beefWith', { name: String(other).toUpperCase() })); says.push(FS('beefWithL', { name: other })); }
      if (flag && flag.flag) marks.push(FS('vetFlag'));
      el = h('button', { type: 'button', class: 'fs-stk pz-hl' + (on ? ' is-on' : '') + (i % 3 === 1 ? ' is-tilt1' : (i % 3 === 2 ? ' is-tilt2' : '')), disabled: on,
                         aria: { label: [r.name, g, crowdSay(r), r.pull ? FS('pullsL', { n: r.pull.text }) : FS('pullsNoneL'), seenSay ? seenSay + '.' : '', FS('asksL', { pay: pay.long }),
                                         r.upfront > 0 ? FS('upfrontL', { n: money(r.upfront) }) : '', stage ? FS('withYou', { stage: stage }) : '', yesSay(yw)].concat(says).concat([on ? FS('onBillL') : FS('putL')]).filter(Boolean).join(' ').replace(/\.\s*\./g, '.') },
                         data: { fk: 'stk-' + r.id, tut: 'roster-band', 'tut-ref': r.id }, on: { click: function () { if (!on) { ui.freeFirst = false; pressOn(s, r.id); } } } }, [
        D.bandSticker({ id: r.id, name: r.name, genre: r.genre }, 200),
        h('span', { class: 'fs-stk-name sb-vh', text: r.name }),
        h('span', { class: 'fs-stk-genre', text: String(g).toUpperCase() }),
        crowdBars(r),
        h('span', { class: 'fs-stk-facts' }, [
          h('span', { class: 'fs-stk-pull', text: r.pull ? FS('pulls', { n: r.pull.text }) : FS('pullsNone') }),
          seenSay ? h('span', { class: 'fs-stk-seen', data: { fk: 'seen-' + r.id }, text: seenSay }) : null,
          h('span', { class: 'fs-stk-ask', text: FS('asks', { pay: pay.short }) + (r.upfront > 0 ? ', ' + FS('upfront', { n: money(r.upfront) }) : '') }),
          stage ? h('span', { class: 'fs-stk-with', text: stage }) : null
        ]),
        yesEl(yw, 'fs-stk-yes'),
        marks.length ? h('span', { class: 'fs-stk-marks' }, marks.map(function (m) { return h('span', { class: 'fs-mark' + (m === FS('notVetted') || m === FS('vetFlag') || m === FS('playing') || (bf && m.indexOf(String(other).toUpperCase()) >= 0) ? ' is-hot' : ''), text: m }); })) : null,
        on ? h('span', { class: 'fs-stk-on', text: FS('onBill') }) : null
      ]);
      if (!on) D.draggable(el, { id: r.id, from: 'roster' }, dropOn);
      return h('li', { class: 'fs-rosterrow' }, [el, !r.vetted && !r.own ? vetEl(s.bands[r.id], vs, 'rvet-') : null]);
    }

    /* ---------------- right page: THE BILL ---------------- */
    function arrowSvg(up) { return '<path d="' + (up ? 'M11 3L19 15H3Z' : 'M11 15L19 3H3Z') + '" fill="' + D.TONER + '" stroke="' + D.TONER + '" stroke-width="1.6" stroke-linejoin="round"/>'; }
    /* a no that was a silence which ran out (mail.js writes answer.why NO_ANSWER) */
    function noAnswerOf(a) { return !!(a && a.answer && a.answer.why === 'NO_ANSWER'); }
    function stateWord(e) { if (e.state === 'NO' && noAnswerOf(e.ask)) return FS('noAnswer'); return FS('state.' + e.state, { name: shortWords(String(e.band.name || '').toUpperCase(), 30) }); }
    function billPiece(s, v, bill) {
      var n = bill.length >= 3 ? Math.max(MAX_BILL, bill.length) : 3, locked = !!(v.show.bill && v.show.bill.locked), slots = [], i, bands = liveIds(bill).map(function (id) { return s.bands[id]; }).filter(Boolean);
      for (i = 0; i < n; i++) slots.push(slotEl(s, v, bill, i, locked));
      return piece('fs-billpiece', 'white', [
        h('div', { class: 'fs-headrow' }, [h('h2', { class: 'fs-head', aria: { label: FS('bill') } }, D.word(FS('bill'), 22)),
          bands.length ? D.listen({ bill: bands, text: T('bill', 'hearBill'), stopText: T('bill', 'listenStop'), label: T('bill', 'hearBillL'), fk: 'hear-bill' }) : null]),
        /* "drafting is free" only while it is: once the bill is locked the locked line says what a change costs */
        locked ? null : h('p', { class: 'cb-typed cb-small fs-note', text: FS('free') }),
        locked ? h('p', { class: 'cb-typed cb-small cb-locked', text: T('show', 'locked') }) : null,
        h('ol', { class: 'fs-slots', aria: { label: FS('billL') } }, slots)
      ], { label: FS('bill') });
    }
    function slotEl(s, v, bill, i, locked) {
      var e = bill[i] || null, n = bill.length, key = slotKeyAt(i, Math.max(n, i + 1)), head = FS('slot', { n: i + 1 }) + (e ? ' · ' + FS('slotName.' + slotKeyAt(i, n)) : ''), card, time = '', st0, ink;
      if (!e) {
        return h('li', { class: 'fs-slot is-empty', data: { drop: 'slot:' + i, tut: 'bill-slot', 'tut-ref': String(i) } }, [
          h('span', { class: 'fs-slothead', aria: { hidden: 'true' }, text: FS('slot', { n: i + 1 }) }),
          h('button', { type: 'button', class: 'fs-slotempty pz-hl' + (i === 3 ? ' is-optional' : ''), data: { fk: 'slot-' + i },
                        aria: { label: i === 3 ? FS('slot4L') : (i === 2 && n === 2 ? FS('slot3L') : FS('slotEmptyL', { n: i + 1 })) },
                        text: i === 3 ? FS('slot4') : FS('slotEmpty'), on: { click: function () { focusOn('roster'); } } })
        ]);
      }
      if (num(e.start)) time = FS('onAt', { t: SB.time.clock(e.start) });
      st0 = stateWord(e);
      ink = e.state === 'YES' ? 'is-ink' : (e.state === 'PENCIL' || e.state === 'TOLD0' ? 'is-pencil' : (e.state === 'NO' || e.state === 'GONE' ? 'is-struck' : 'is-wait'));
      card = h('div', { class: 'fs-slotband ' + ink, role: 'group', data: { fk: 'band-' + e.id },
                        aria: { label: FS('slotL', { n: i + 1, band: e.band.name, state: st0.toLowerCase(), time: time ? ', ' + time.toLowerCase() : '' }) + (e.touring ? ' ' + FS('touring').toLowerCase() + '.' : '') } }, [
        h('span', { class: 'fs-slotname', text: e.band.name }),
        h('span', { class: 'fs-slotstate', text: st0 }),
        e.solo ? h('span', { class: 'fs-mark', text: FS('solo') }) : null,
        e.touring ? h('span', { class: 'fs-mark', text: FS('touring') }) : null,
        time ? h('span', { class: 'fs-slottime', text: time }) : null
      ]);
      if (n > 1 && e.state !== 'GONE') D.draggable(card, { id: e.id, from: 'bill' }, dropOn);
      return h('li', { class: 'fs-slot is-' + e.state.toLowerCase(), data: { drop: 'slot:' + i, tut: 'bill-slot', 'tut-ref': String(i) } }, [
        h('span', { class: 'fs-slothead', aria: { hidden: 'true' }, text: head }),
        card,
        h('span', { class: 'fs-slotctl', role: 'group', aria: { label: T('card', 'order') + ': ' + e.band.name } }, [
          n > 1 ? D.thing({ cls: 'cb-mvbtn', label: FS('up', { band: e.band.name }), fk: 'up-' + e.id, tut: 'bill-up', tutRef: e.id, svg: arrowSvg(true), w: 22, h: 18, disabled: i <= 0, onClick: function () { addAt(e.id, i - 1); } }) : null,
          n > 1 ? D.thing({ cls: 'cb-mvbtn', label: FS('down', { band: e.band.name }), fk: 'dn-' + e.id, tut: 'bill-down', tutRef: e.id, svg: arrowSvg(false), w: 22, h: 18, disabled: i >= n - 1, onClick: function () { addAt(e.id, i + 1); } }) : null,
          !e.touring ? D.act(FS('takeOff'), FS('takeOffL', { band: e.band.name }), 'off-' + e.id, function () { takeOff(e); }, { size: 10 }) : null
        ])
      ]);
    }

    /* ---------------- THE MATH: the multipliers of the bill as drafted, then the night as it looks ---------------- */
    function quietText(s, fn) {
      var sts = s.rng && s.rng.streams, key = SB.Enums.STREAM && SB.Enums.STREAM.TEXT, was = sts && key && Array.isArray(sts[key]) ? sts[key].slice() : null, had = !!(sts && key && sts[key]);
      try { return fn(); } finally { if (sts && key) { if (was) sts[key] = was; else if (!had) delete sts[key]; } }
    }
    function mathOf(s, v, ids) {
      var sh = v.show, key = JSON.stringify([ids, s.clock.day, sh.door, sh.roomId, sh.status, ((sh.bill && sh.bill.slots) || []).map(function (x) { return x.bandId + (x.solo ? '*' : ''); }),
                                             sh.promo || 0, sh.crew || 0, sh.flyer && sh.flyer.info ? sh.flyer.info : null, s.notebook && s.notebook.beefs ? s.notebook.beefs.length : 0]);
      if (ui.mathKey !== key) {
        ui.mathKey = key;
        ui.fx = ids.length && SB.Card && SB.Card.factors ? safe(function () { return quietText(s, function () { return SB.Card.factors(s, showId, { bill: ids }); }); }, null) : null;
        /* the one crowd guess: the same call the toast reads, over the same bill */
        ui.gs = ids.length && sh.roomId ? guessOf(s, ids) : null;
        ui.night = ui.gs ? { lo: ui.gs.lo, hi: ui.gs.hi } : null;
      }
      return { fx: ui.fx, night: ui.night, gs: ui.gs };
    }
    /* SB.Forecast.guess over these band ids, or null when it cannot say (no room yet) */
    function guessOf(s, ids) {
      return safe(function () {
        var g = quietText(s, function () { return SB.Forecast.guess(s, showId, { bill: ids }); });
        return g && num(g.lo) && num(g.hi) && s.shows[showId].roomId ? g : null;
      }, null);
    }
    /* a multiplier said in people, from the middle of the crowd guess: what it adds to (mul over 1) or takes off (under 1) that middle */
    function peopleOf(mul, gs) {
      var mid = gs ? (gs.lo + gs.hi) / 2 : 0;
      if (!num(mul) || !(mid > 0) || !(mul > 0)) return null;
      return Math.round(Math.abs(mid - mid / mul));
    }
    function bigOf(f, gs) {
      var n, say;
      if (f.id === 'ORDER') return FS('order.' + (f.dir || 'FLAT'));
      if (f.id === 'UPFRONT') return f.amount > 0 ? money(f.amount) : FS('none');
      if (f.id === 'PROMISE') return f.bandId ? FS('kept') : FS('none');
      n = peopleOf(f.mul, gs);
      if (n === null) return FS('dir.' + (f.dir || 'FLAT'));            // no crowd guess yet: helps, hurts, about even
      if (n < BILL_SMALL) return FS('same');            // a change of one or two people is not news
      say = FS(f.mul < 1 ? 'fewer' : 'more', { n: n });
      return say;
    }
    function togetherLine(fx, gs) {
      var n = fx && fx.shown ? peopleOf(fx.shown.headsMul, gs) : null;
      if (n === null) return null;
      return FS(n < BILL_SMALL ? 'togetherSame' : (fx.shown.headsMul < 1 ? 'togetherFewer' : 'togetherMore'), { n: n });
    }
    function dirSvg(d) {
      if (d === 'UP') return '<path d="M8 2L15 13H1Z" fill="' + D.TONER + '"/>';
      if (d === 'DOWN') return '<path d="M8 14L15 3H1Z" fill="' + D.TONER + '"/>';
      return '<path d="M2 8H14" stroke="' + D.TONER + '" stroke-width="2.4"/>';
    }
    /* "A, B and C" */
    function nameList(names) {
      return names.length < 2 ? (names[0] || '') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    }
    /* what the crowd guess says under its number: which bands it counts, a line when it is over the room, the top reason when it is far under */
    function guessNotes(s, gs, bill) {
      var out = [], yes = {}, names, pending;
      if (!gs) return out;
      bill.forEach(function (e) { if (e.confirmed) yes[e.id] = true; });
      names = (gs.bands || []).filter(function (id) { return s.bands && s.bands[id]; });
      pending = names.some(function (id) { return !yes[id]; });
      if (names.length) out.push(h('p', { class: 'cb-typed cb-small fs-guessnote', data: { fk: 'guess-counts' }, text: FS(pending ? 'guessCountIf' : 'guessCount', { names: nameList(names.map(function (id) { return bandWord(s.bands[id].name); })) }) }));
      if (gs.over) out.push(h('p', { class: 'cb-typed cb-small fs-guessnote is-over', data: { fk: 'guess-over' }, text: FS('guessOver') }));
      if (gs.under && gs.under.k && num(gs.under.n)) out.push(h('p', { class: 'cb-typed cb-small fs-guessnote is-under', data: { fk: 'guess-under' }, text: FS('guessUnder.' + gs.under.k, { n: gs.under.n }) }));
      return out;
    }
    /* a line of what is owed, named for where it comes from: the room's own terms, or the meal promised to a touring band */
    function partLabel(p) {
      if (p.why === 'TERMS' && (p.cat === 'ROOM' || p.cat === 'SOUND' || p.cat === 'HOST')) return FS('oweTerms.' + p.cat);
      if (p.cat === 'FOOD') return FS('oweMeal');
      return String(p.label || '');
    }
    /* what the player owes, split: promised for sure, and what it would be if every drafted band says yes. A press on either lists the parts. */
    function oweEls(s, ids) {
      var ow = safe(function () { return SB.Forecast.owe(s, showId, { bill: ids }); }, null), out = [], parts, rows, wc;
      if (!ow) return out;
      function flatPromised(x) {
        var sh = x.shows && x.shows[showId];
        return !!sh && ((sh.bill && sh.bill.slots) || []).some(function (sl) { return sl && sl.pay === 'FLAT' && (sl.fee || 0) > 0; });
      }
      function line(k, text, fk) {
        return h('button', { type: 'button', class: 'cb-link pz-hl cb-typed fs-owebtn' + (ui.owe === k ? ' is-on' : ''), data: { fk: fk }, aria: { expanded: ui.owe === k ? 'true' : 'false', label: text + ' ' + FS('oweL') }, text: text,
                             on: { click: function () { ui.owe = ui.owe === k ? null : k; render(); } } });
      }
      if (ow.promised > 0) out.push(line('now', FS('owed', { n: money(ow.promised) }), 'owe'));
      if (ow.ifAll > ow.promised) out.push(line('all', FS('owedAll', { n: money(ow.ifAll) }), 'owe-all'));
      /* B3: a flat fee promised to a band is money whatever the door does: say what the player covers on a bad night */
      if (flatPromised(s)) {
        wc = SB.Forecast && typeof SB.Forecast.worstCase === 'function' ? safe(function () { return SB.Forecast.worstCase(s, showId, { bill: ids }); }, null) : null;
        if (wc && fewSay(wc)) out.push(h('p', { class: 'cb-typed cb-small fs-fewline', data: { fk: 'owe-few' }, text: fewSay(wc) }));
      }
      if (ui.owe && out.length) {
        parts = (ow.parts || []).filter(function (p) { return ui.owe === 'all' || p.promised || p.paid; });
        rows = parts.filter(function (p) { return p.promised; }).concat(parts.filter(function (p) { return p.paid; }), parts.filter(function (p) { return !p.promised && !p.paid; }));
        if (rows.length) out.push(h('div', { class: 'fs-oweparts', role: 'group', aria: { label: FS('oweParts') } }, [
          h('p', { class: 'cb-typed cb-small fs-owegloss', text: FS('oweGloss') }),
          h('ul', { class: 'fs-owelist' }, rows.map(function (p) {
            return h('li', { class: 'cb-typed cb-small' + (p.promised || p.paid ? '' : ' is-maybe') }, [h('span', { class: 'fs-owelabel', text: partLabel(p) + (p.promised ? '' : ' (' + FS(p.paid ? 'oweDone' : 'oweIf') + ')') }), h('span', { class: 'fs-oweamt', text: money(p.amount) })]);
          }))
        ]));
      }
      return out;
    }
    /* the show as the break-even reads it: a touring band whose offer is still open is assumed on the bill (Forecast.assumeBill does the same) */
    function assumedShow(s, show) {
      var q = reqOf(s, show), band = q && q.bandId && s.bands ? s.bands[q.bandId] : null, slots = (show.bill && show.bill.slots) || [], c, k;
      if (!band || slots.some(function (x) { return x.bandId === band.id; })) return show;
      if (show.status !== 'DRAFT' && q.status !== 'NEW' && q.status !== 'REPLIED' && q.status !== 'NEGOTIATING') return show;
      c = {}; for (k in show) if (Object.prototype.hasOwnProperty.call(show, k)) c[k] = show[k];
      c.bill = {}; for (k in (show.bill || {})) if (Object.prototype.hasOwnProperty.call(show.bill, k)) c.bill[k] = show.bill[k];
      c.bill.slots = slots.slice(); c.bill.slots.splice(slots.length ? slots.length - 1 : 0, 0, { bandId: band.id, role: band.local ? 'LOCAL' : 'TOURING', minutes: 30, pay: band.local ? 'FREE' : null, fee: 0, askId: null, confirmed: false });
      c.bill.times = null; c.bill.ends = null;
      return c;
    }
    /* what would come from the player's pocket if `paid` people paid at the door: the settle's own sums (Night.figureAt) with what is still
       to come (Forecast.breakEven's extras) counted the way the break-even counts it. 0 when the door covers it; null when it cannot be worked out. */
    function shortAt(s, show, extras, paid) {
      var sh = assumedShow(s, show), st1 = s, snd = 0, extra = 0, f, k, c;
      (extras || []).forEach(function (x) { if (x.k === 'SOUND') snd = x.amount; else extra += x.amount; });
      if (snd > 0) {
        try {
          st1 = Object.create(s); st1.people = Object.assign({}, s.people || {});
          st1.people.__usualSound = { id: '__usualSound', first: '', rate: snd, state: 'ACTIVE', roles: ['SOUND'] };
          c = {}; for (k in sh) if (Object.prototype.hasOwnProperty.call(sh, k)) c[k] = sh[k];
          c.crew = Object.assign({}, sh.crew || {}); c.crew.sound = '__usualSound';
          if (!SB.Night.figureAt(st1, c, 0)) throw new Error('no figure');
          sh = c;
        } catch (e) { st1 = s; extra += snd; }
      }
      f = safe(function () { return SB.Night.figureAt(st1, sh, paid); }, null);
      return f && num(f.net) ? Math.max(0, Math.round(extra - f.net)) : null;
    }
    /* the break-even beside the guess (Q6, G11): people who pay, then the money when the low guess falls short */
    function evenEls(s, v, night) {
      var show = v.show, out = [], b = safe(function () { return SB.Forecast.breakEven(s, showId, { bill: liveIds(cur) }); }, null), comps, lo, hi, gLo, gHi, say;
      if (!b || b.hat || !(b.price > 0) || !num(b.even) || (show.door && show.door.donation)) return out;
      comps = Math.max(0, Math.round(num(show.door && show.door.comps) ? show.door.comps : 0));
      lo = Math.max(0, Math.round(night.lo) - comps); hi = Math.max(0, Math.round(night.hi) - comps);
      say = [b.even > 0 ? BW('need', { n: b.even }) : BW('needNone')];
      if (b.even > 0) {
        gLo = lo < b.even ? shortAt(s, show, b.extras, lo) : 0;
        if (gLo > 0) {
          say.push(BW('lowShort', { gap: money(gLo) }));
          gHi = hi < b.even ? shortAt(s, show, b.extras, hi) : 0;
          if (gHi > 0) say.push(BW('highShort', { gap: money(gHi) }));
        } else say.push(BW('covers'));
      }
      out.push(h('p', { class: 'cb-typed cb-small fs-evenline' + (gLo > 0 ? ' is-short' : ''), data: { fk: 'even-guess' }, text: say.join(' ') }));
      return out;
    }
    function mathPiece(s, v, bill) {
      var ids = liveIds(bill), m = mathOf(s, v, ids), fx = m.fx, night = m.night, gs = m.gs, show = v.show,
          price = show.door && !show.door.donation ? (show.door.price || 0) : 0, lines = [], head = [], tail = [], together, none = false;
      if (!show.roomId) lines.push(FS('noRoomYet'));
      else if (night) {
        /* a guess of nobody is not a guess: say what is missing instead of "about 0 people" and "$0 to $0 at the door" */
        none = !(Math.round(night.hi) > 0);
        head.push(h('p', { class: 'cb-typed fs-guess', role: 'status', data: { fk: 'guess' }, text: none ? FS('heads0') : FS(Math.round(night.hi) > Math.round(night.lo) ? 'heads' : 'headsOne', { lo: Math.round(night.lo), hi: Math.round(night.hi) }) }));
        /* why it moved: said once under the guess, and kept until the draft changes again */
        if (!none && ui.bwhy && ui.bwhy.key === ids.join('|') && ui.bwhy.text) head.push(h('p', { class: 'cb-typed cb-small fs-guessnote fs-guesswhy', role: 'status', data: { fk: 'guess-why' }, text: ui.bwhy.text }));
        if (none) head.push(h('p', { class: 'cb-typed cb-small fs-guessnote', data: { fk: 'guess-none' }, text: FS('heads0L') }));
        guessNotes(s, gs, bill).forEach(function (e) { head.push(e); });
        /* the break-even beside the guess, in people who pay and in money */
        if (!none) evenEls(s, v, night).forEach(function (e) { head.push(e); });
        if (none) { /* no door money to work out from nobody */ }
        else if (show.door && show.door.donation) lines.push(FS('doorDonation'));
        else if (price > 0) lines.push(FS('door', { price: money(price), lo: money(Math.round(night.lo * price)), hi: money(Math.round(night.hi * price)) }));
      }
      if (fx && fx.upfront && fx.upfront.total > 0) tail.push(FS('upfrontTotal', { n: money(fx.upfront.total) }));
      if (s.money && (num(s.money.bank) || num(s.money.fund))) tail.push(T('card', 'moneyHave', { have: money((s.money.bank || 0) + (s.money.fund || 0)) }));
      together = fx && fx.shown && ids.length ? togetherLine(fx, gs) : null;
      return piece('fs-math', 'bone', [
        h('h2', { class: 'fs-head', aria: { label: FS('math') } }, D.word(FS('math'), 20)),
        !fx || !fx.list || !fx.list.length ? h('p', { class: 'cb-typed cb-small', text: FS('mathNone') }) : h('ul', { class: 'fs-fx', aria: { label: FS('mathL') } }, fx.list.map(function (f) {
          var known = f.known !== false, d = known ? (f.dir || 'FLAT') : 'Q', big = known ? bigOf(f, gs) : '?';
          return h('li', { class: 'fs-fxrow is-' + d.toLowerCase() }, [
            h('span', { class: 'fs-fxmul' + (big.length > 9 ? ' is-words' : ''), text: big }),
            h('span', { class: 'fs-fxdir', aria: { hidden: 'true' } }, known ? D.art(dirSvg(d), 16, 16) : null),
            h('span', { class: 'fs-fxlabel', text: f.label }),
            h('span', { class: 'cb-sr', text: ', ' + FS('dir.' + d) + '. ' }),
            h('p', { class: 'cb-typed cb-small fs-fxwhy', text: f.why || '' })
          ]);
        })),
        together ? h('p', { class: 'cb-typed cb-small fs-together', text: together }) : null,
        h('h3', { class: 'fs-subhead', text: FS('night') }),
        head.length ? h('div', { class: 'fs-guessblock', data: { fk: 'guess-block' } }, head) : null,
        lines.length ? h('p', { class: 'cb-typed fs-nightline', text: lines.join(' ') }) : null,
        h('div', { class: 'fs-owe' }, oweEls(s, ids)),
        tail.length ? h('p', { class: 'cb-typed cb-small fs-nightline', text: tail.join(' ') }) : null
      ], { label: FS('math') });
    }

    /* ---------------- THE ASKS ---------------- */
    function asksPiece(s, v, bill) {
      var show = v.show, booked = show.status === 'CONFIRMED' || !!show.roomId, trs = troublesOf(s), rows = [], known = SB.Card && SB.Card.knownBeefs ? (safe(function () { return SB.Card.knownBeefs(s, showId); }, []) || []) : [];
      bill.forEach(function (e) { if (!e.touring) rows.push(safe(function () { return askRow(s, v, e); }, null)); });
      return piece('fs-asks', 'white', [
        h('h2', { class: 'fs-head', aria: { label: FS('asksHead') } }, D.word(FS('asksHead'), 20)),
        !booked && rows.length ? h('p', { class: 'cb-typed cb-small fs-note', text: FS('asksEarly') }) : null,
        h('p', { class: 'cb-typed cb-small cb-msgcost' + (canMsg && canMsg.ok === false ? ' cb-whynot' : ''), text: canMsg && canMsg.ok === false ? whyT(canMsg) : T('card', 'msgCost', { cost: costT(mailH()).toLowerCase() }) }),
        trs.map(function (t) { return safe(function () { return holeEl(s, t); }, null); }),
        rows.length ? h('ul', { class: 'fs-asklist' }, rows) : h('p', { class: 'cb-typed cb-small', text: FS('asksNone') }),
        liveIds(bill).length >= 2 ? h('div', { class: 'cb-row fs-beefrow' }, [
          costAct({ text: FS('badBlood'), label: FS('badBloodL'), fk: 'bad-blood', hours: checkH(), size: 11, tut: 'bad-blood', tutRef: showId, fn: runBeef })
        ]) : null,
        known.length ? h('ul', { class: 'fs-beefs' }, known.map(function (b) {
          return h('li', { class: 'cb-typed cb-small' + (b.both ? ' is-hot' : ''), text: FS('beefKnown', { a: nameOf(s, b.a), b: nameOf(s, b.b), why: b.why || '' }) });
        })) : null,
        ui.noTime ? h('p', { class: 'cb-typed cb-small cb-whynot', role: 'alert', text: ui.noTime }) : null
      ], { label: FS('asksHead') });
    }
    /* a piece of trouble after a yes: a hole in the bill, what happened, and its answers right here */
    function holeEl(s, t) {
      return piece('fs-hole', 'newsprint', [
        h('p', { class: 'fs-holehead', text: FS('hole') }),
        h('p', { class: 'cb-typed', text: FS('troubleWhat.' + t.kind, { band: nameOf(s, t.bandId), other: nameOf(s, t.otherId) }) }),
        h('div', { class: 'fs-choices' }, (t.choices || []).map(function (c) {
          return h('div', { class: 'fs-choice' }, [
            D.act(String(c.label).toUpperCase(), c.label + (c.likely ? '. ' + c.likely : ''), 'tr-' + t.messageId + '-' + c.id, function () {
              act(function (x) { return SB.Card.answerTrouble(x, t.messageId, c.id); }, { say: function (r) { return r && r.text ? r.text : ''; } });
            }, { size: 11 }),
            c.likely ? h('p', { class: 'cb-typed cb-small', text: c.likely }) : null
          ]);
        }))
      ], { label: FS('hole') });
    }
    /* CALL THEM: the same ask by phone, an hour tonight, and the answer comes back tonight */
    function callBtn(e, name, acts) {
      acts.push(costAct({ text: T('bill', 'callIt'), label: T('bill', 'callItL', { name: name }), fk: 'call-' + e.id, hours: 1, size: 11, fn: function () { askBand(st(), e.id, slotKey(cur, e), false, true); } }));
    }
    /* CALL THEM on an ask that is already out (or written, not sent): Mail.callNow, one hour tonight, the answer tonight. A written ask gives its half hour
       back, so the button is crossed out only when the hour does not fit even with that half hour returned */
    function callWaitAct(s, e, a) {
      var back = a.status === 'QUEUED' && a.paid && a.paid.day === s.clock.day && num(a.paid.hours) ? a.paid.hours : 0;
      return costAct({ text: T('bill', 'callIt'), label: T('bill', 'callItL', { name: e.band.name }), fk: 'callwait-' + e.id, hours: 1, size: 11,
        refusal: back ? fitsNow(s, Math.max(0.001, 1 - back)) : undefined, fn: function () { callWaiting(a.id); } });
    }
    function callWaiting(askId) {
      var r = act(function (x) { return SB.Mail.callNow(x, askId); }), ca;
      if (r && r.ok === false) { if (r.code === 'NO_TIME' || r.code === 'BURNT_OUT' || r.code === 'PHASE') ui.noTime = whyT(r); render(); }
      else if (r) {
        ui.noTime = null;
        ca = safe(function () { return st().asks[askId]; }, null);
        if (ca && ca.answer && ca.answer.text) SB.UI.toast(ca.answer.text, ca.status === 'YES' ? 'info' : 'no');
      }
    }
    /* a band that does not know you, asked for a night under a week away: the row says it is short notice (a slope in Bands.judge, not a wall). Read from the
       same numbers the odds use, so it shows whether or not the roster's reasons had room for it. Never on the guided first show, where the texts rig the yes. */
    function shortNoteOf(s, id) {
      var show = s.shows && s.shows[showId], sn;
      if (!show || !SB.Forecast || !SB.Forecast.shortNotice || show.status === 'PLAYED' || show.status === 'CANCELLED') return null;
      if (safe(function () { return SB.Tutorial && SB.Tutorial.guiding && SB.Tutorial.guiding(s, showId); }, false)) return null;
      sn = safe(function () { return SB.Forecast.shortNotice(s, showId, id); }, null);
      if (!sn || !sn.short) return null;
      return FS('shortNote' + (sn.stranger ? '' : 'Well') + (sn.days <= 1 ? '1' : ''), { n: Math.max(2, sn.days) });
    }
    function askRow(s, v, e) {
      var b = e.band, name = b.name, vs = e.state === 'PENCIL' ? vetOf(s, e.id) : null, kids = [], sc, fee, pw, a = e.ask, acts = [], called = false, yw, sn, cw;
      kids.push(h('span', { class: 'fs-askname', text: name }));
      kids.push(h('span', { class: 'fs-askstate is-' + e.state.toLowerCase(), text: stateWord(e) }));
      sn = !b.isPlayer && (e.state === 'PENCIL' || e.state === 'WAIT') ? shortNoteOf(s, e.id) : null;
      if (e.state === 'WAIT' || e.state === 'COUNTER') {
        if (a) {
          /* CALL THEM on a row that is still waiting (round 4, Q1): the hour tonight, the answer tonight; TAKE IT BACK stays beside it */
          cw = !b.isPlayer && waitOf(s, a).canCall ? callWaitAct(s, e, a) : null;
          kids.push(askStatus(s, a, name)); if (sn) kids.push(h('p', { class: 'cb-typed cb-small fs-shortnote', data: { fk: 'short-' + e.id }, text: sn })); kids.push(askActs(a, null, cw));
          if (cw) called = true;
        }
      }
      else if (e.state === 'NO') {
        if (noAnswerOf(a)) {
          kids.push(h('p', { class: 'cb-typed cb-small', text: FS('neverWrote', { band: name }) }));
          acts.push(D.act(FS('askElse'), FS('askElseL', { band: name }), 'fill-' + e.id, function () { askOther(e); }, { size: 12 }));
        } else {
          if (a && a.answer && a.answer.text) kids.push(h('p', { class: 'cb-typed cb-small', text: '“' + a.answer.text + '”' }));
          acts.push(D.act(FS('askOther'), FS('askOtherL', { band: name }), 'fill-' + e.id, function () { askOther(e); }, { size: 12 }));
          /* a band that answered is not called: the call is for a band that has not been asked. ASK AGAIN shows only when tonight has the time
             for it, so no button on an answered row ever says "not enough time" */
          if (!a || !a.answer || a.answer.again !== false) {
            if (fitsNow(s, mailH()).ok !== false) acts.push(costAct({ text: FS('askAgain'), label: FS('askAgainL', { band: name }), fk: 'again-' + e.id, hours: mailH(), size: 11, fn: function () { askBand(st(), e.id, slotKey(cur, e)); } }));
            else kids.push(h('p', { class: 'cb-typed cb-small', text: FS('askAgainLater', { band: name }) }));
          }
        }
      } else if (e.state === 'GONE') {
        kids.push(h('p', { class: 'cb-typed cb-small', text: FS('droppedWhat', { band: name, why: (e.dropped && e.dropped.why) || '' }).replace(/:\s*\./, '.') }));
        if (e.dropped && e.dropped.willing && SB.Shows.putBack) acts.push(D.act(T('card', 'putBack'), T('card', 'putBackL', { band: name }), 'putback-' + e.id, function () { act(function (x) { return SB.Shows.putBack(x, showId, e.id); }); }, { size: 11 }));
        acts.push(D.act(FS('go.fill'), FS('goL.fill', { band: name }), 'fill-' + e.id, function () { fillSlot(e); }, { size: 11 }));
      } else if (e.state === 'PENCIL') {
        if (sn) kids.push(h('p', { class: 'cb-typed cb-small fs-shortnote', data: { fk: 'short-' + e.id }, text: sn }));
        if (vs && !vs.vetted) kids.push(vetEl(b, vs, 'avet-'));
        else {
          sc = schedOf(s, e.id);
          if (sc) kids.push(h('p', { class: 'cb-typed cb-small fs-sched' + (sc.free === false ? ' is-hot' : ''), text: FS('sched.' + (sc.free === false ? 'BUSY' : (sc.lots ? 'LOTS' : 'FREE'))) }));
          fee = safe(function () { return SB.Bands.fee(s, e.id, showId); }, null); pw = payWords(fee);
          if (!b.isPlayer) kids.push(h('p', { class: 'cb-typed cb-small cb-paywords', text: name + ' ' + pw.long + (pw.k !== 'FREE' && SB.text.has('ui.bill.payWhen.' + pw.k) ? '. ' + T('bill', 'payWhen.' + pw.k) : '.') }));
          if (!sc) acts.push(costAct({ text: FS('check'), label: FS('checkL', { band: name }), fk: 'sched-' + e.id, hours: checkH(), size: 11, tut: 'check-sched', tutRef: e.id, fn: function () { runCheck(e.id); } }));
          yw = b.isPlayer ? null : yesEl(sansShort(yesOf(s, e.id), sn), 'fs-askyes');
          if (yw) kids.push(yw);
          acts.push(costAct({ text: FS('ask'), label: FS('askL', { band: name }), fk: 'ask-' + e.id, hours: mailH(), size: 11, tut: 'ask-band', tutRef: e.id, fn: function () { askBand(st(), e.id, slotKey(cur, e)); } }));
          if (!b.isPlayer) { callBtn(e, name, acts); called = true; }
        }
      }
      if (acts.length) kids.push(h('div', { class: 'cb-row fs-askacts' }, acts));
      if (called) kids.push(h('p', { class: 'cb-typed cb-small fs-callcost', text: T('bill', 'callCost') }));
      return h('li', { class: 'fs-ask is-' + e.state.toLowerCase(), data: { band: e.id } }, kids);
    }

    /* ---------------- the room, the flyer and the word: where they stand, and the button that goes there ---------------- */
    function standsPiece(s, v) {
      var show = v.show, ri = roomInfo(s, v), d = SB.time.fmt(show.day, 'short'), pj = promoJobs(v), np = pj.filter(function (j) { return j.status === 'DONE'; }).length,
          flyer = show.promo && show.promo.flyer ? 'Made' : (show.flyer && show.flyer.recipe ? 'Pasted' : 'None'), mw, rt, ft, wt;
      if (ri.k === 'booked') rt = FS('roomBooked', { room: ri.room ? ri.room.name : '', d: d });
      else if (ri.k === 'held') rt = ri.need ? FS('roomHeld', { room: ri.room ? ri.room.name : '', d: d, need: ri.need }) : FS('roomYours', { room: ri.room ? ri.room.name : '', d: d });
      else if (ri.k === 'offer') rt = FS('roomOffer', { room: ri.offer.room, nights: ri.offer.nights || '' });
      else if (ri.k === 'wait') rt = FS('roomWait', { rooms: ri.names.join(', ') });
      else rt = FS('roomNone');
      mw = matWhy(s, show);
      ft = FS('flyer' + flyer) + (flyer !== 'Made' && mw ? ' ' + mw : '');
      wt = flyer !== 'Made' || !pj.length ? FS('wordNone') : FS('wordLine', { n: np, of: pj.length });
      function line(head, text, btn) {
        return h('div', { class: 'fs-stand' }, [h('span', { class: 'fs-standhead', text: head }), h('p', { class: 'cb-typed cb-small', text: text }), btn]);
      }
      return piece('fs-stands', 'white', [
        line(FS('room'), rt, D.act(FS('go.phone'), FS('goL.phone'), 'go-phone', function () { SB.UI.go('inbox', { rooms: showId }); }, { size: 11 })),
        line(FS('flyer'), ft, flyer !== 'Made' && mw ? null : D.act(FS('go.mat'), FS('goL.mat'), 'go-mat', function () { SB.UI.go('flyerdesk', { showId: showId }); }, { size: 11 })),
        line(FS('word'), wt, flyer === 'Made' && SB.UI.wordOut
          ? h('span', { class: 'fs-btns' }, [D.act(FS('go.word'), FS('goL.word'), 'go-word', function () { SB.UI.wordOut.open(showId); }, { size: 11 }),
                                             D.act(FS('go.todo'), FS('goL.todo'), 'go-todo', openTodo, { size: 11 })])
          : D.act(FS('go.todo'), FS('goL.todo'), 'go-todo', openTodo, { size: 11 }))
      ]);
    }

    /* ---------------- THE DETAILS (folded): the deal and door price, sound and door crew ---------------- */
    /* B2: sound that a person offered and the player took up for this show costs nothing, and the row says so */
    function favourSound(s, pid) {
      var o = s.people && s.people[pid] ? s.people[pid].offer : null;
      return !!(o && o.kind === 'SOUND' && o.state === 'TAKEN' && o.showId === showId);
    }
    function detailRows(s, v) {
      var show = v.show, rows = [], asks = asksFor(s, showId), q = reqOf(s, show), tourId = q && q.bandId && s.bands && s.bands[q.bandId] ? q.bandId : null,
          terms = askOf(asks, function (a) { return a.kind === 'TERMS'; }), d = v.deal || {}, sec = v.security, onBill = {}, c, st0, paid, ex;
      function waitState(k) { return k === 'TONIGHT' || k === 'WAITING' ? 'WAIT' : (k === 'NO' || k === 'COUNTER' ? 'BAD' : null); }
      function asked(a) { return a.status === 'QUEUED' ? null : T('card', 'asked', { day: sinceOf(s, a) }); }
      function crew(role, key, need) {
        var cr = show.crew[role], a = askOf(asks, function (x) { return x.kind === 'CREW' && x.payload && x.payload.role === role; }), stc = cr ? 'YES' : (a && a.status !== 'YES' ? askState(a) : 'EMPTY'),
            who = a ? first(s, a.toId) : '', wt = waitState(stc);
        if (stc === 'EMPTY' && !need) stc = 'OPT';
        rows.push({ key: key, label: T('card', key), value: cr ? (cr === 'player' ? T('show', 'you') : (role === 'sound' && favourSound(s, cr) ? T('show', 'soundFavour', { name: first(s, cr) }) : first(s, cr))) : (a && a.status !== 'YES' ? who : ''), struck: !cr && stc === 'NO',
                    st: stc, stText: wt === 'WAIT' ? asked(a) : null, hot: stc === 'NO' || (need && stc === 'EMPTY' && show.status === 'CONFIRMED') });
      }
      ((show.bill && show.bill.slots) || []).forEach(function (x) { onBill[x.bandId] = true; });
      /* a request's touring band: the offer (change the deal and send it) until they take it */
      if (tourId && !onBill[tourId] && ((terms && OPEN_ASK[terms.status]) || q.status === 'NEW' || q.status === 'REPLIED' || q.status === 'NEGOTIATING')) {
        c = bandCard(s, tourId);
        st0 = terms && terms.status !== 'YES' ? askState(terms) : 'OFFER';
        if (c) rows.push({ key: 'offer', kind: 'offer', label: T('card', 'offerRow'), band: c, ask: terms, req: q, value: c.name, st: st0, stText: terms && terms.status === 'SENT' ? asked(terms) : null,
                           hot: !!terms && (terms.status === 'COUNTER' || terms.status === 'NO' || terms.status === 'SILENT') });
      }
      paid = ((show.bill && show.bill.slots) || []).some(function (x) { return (x.fee || 0) > 0; });
      if (tourId || paid || (d.guarantee || 0) > 0) {
        ex = safe(function () { return SB.Money.exposure(s, showId); }, null);
        rows.push({ key: 'deal', label: T('card', 'deal'), value: tourId || (d.guarantee || 0) > 0 ? word('deal.' + (d.shape || 'DOOR') + '.name', lower(d.shape || 'DOOR')) + ((d.guarantee || 0) > 0 ? ' ' + money(d.guarantee) : '') : T('card', 'owe', { amount: money(oweNow(s, ex)) }),
                    st: d.agreedDay != null ? 'YES' : null });
      }
      rows.push({ key: 'price', label: T('card', 'price'), value: (show.door.donation ? T('show', 'donation') : '$' + (show.door.price || 0)) + ' · ' + word('ages.' + show.door.ages, show.door.ages) });
      crew('sound', 'sound', true);
      rows.push({ key: 'door', label: T('card', 'door'), value: show.crew.floor ? (show.crew.floor === 'player' ? T('show', 'you') : first(s, show.crew.floor)) : '', st: show.crew.floor ? 'YES' : 'EMPTY' });
      if (sec && (sec.required || sec.recommended || show.crew.security || asks.some(function (a) { return a.kind === 'CREW' && a.payload && a.payload.role === 'security' && OPEN_ASK[a.status]; }))) crew('security', 'security', !!sec.required);
      return rows;
    }
    function detailPicker(s, v, r, rows) {
      switch (r.kind || r.key) {
        case 'offer': return offerPicker(s, v, r);
        case 'deal': return [dealSection(s, v), rows.some(function (x) { return x.key === 'offer'; }) ? h('div', { class: 'cb-under' }, [D.act(T('card', 'toOffer'), T('card', 'toOfferL'), 'to-offer', function () { pick('offer'); }, { size: 12 })]) : null];
        case 'price': return doorSection(s, v);
        case 'sound': return piece('cb-crew', 'white', [crewRow(s, v, 'sound', 'sound')], { label: T('show', 'sound') });
        case 'security': return piece('cb-crew', 'white', [crewRow(s, v, 'security', 'security'), securityNote(s, v)], { label: T('show', 'security') });
        case 'door': return floorPicker(s, v, rows);
      }
      return null;
    }
    function detailsPiece(s, v) {
      var rows = detailRows(s, v), r, det, adv = [], nightR = [];
      if (sel && !rows.some(function (x) { return x.key === sel; })) sel = null;
      r = sel ? rows.filter(function (x) { return x.key === sel; })[0] : null;
      (v.jobs || []).forEach(function (j) { if (j.covered || j.hidden) return; (j.riders || []).forEach(function (x) { (j.type === 'ADVANCE' ? adv : nightR).push(x); }); });
      det = h('details', { class: 'fs-details', open: !!ui.details }, [
        h('summary', { class: 'pz-hl', data: { fk: 'details' } }, [D.stripArt(FS('details'), 12), h('span', { class: 'cb-typed cb-small', text: ' ' + FS('detailsL') })]),
        h('ol', { class: 'cb-cardrows fs-detailrows', aria: { label: FS('details') } }, rows.map(function (x, j) { return h('li', null, rowThing(x, j, 30, { W: 420 })); })),
        r ? h('div', { class: 'fs-detailpick', role: 'region', aria: { label: r.label, live: 'polite' } }, [pickHead(r.label + (r.value ? ': ' + r.value : '')), safe(function () { return detailPicker(s, v, r, rows); }, null)]) : null,
        v.room ? safe(function () { return houseRulesEl(s, v, v.room); }, null) : null,
        safe(function () { return insuranceRow(s, v); }, null),
        adv.length ? riders(adv, 'advance', false) : null,
        nightR.length ? riders(nightR, 'night', false) : null
      ]);
      if (det.addEventListener) det.addEventListener('toggle', function () { ui.details = !!det.open; });
      return h('div', { class: 'cb-piece cb-stock-bone fs-detailspiece' }, [safe(function () { return offersEl(s, v); }, null), det]);
    }
    function gone() {
      return h('div', { class: 'cb-gone' }, [C().Empty({ text: T('shows', 'gone') }),
        D.act(T('show', 'back'), T('show', 'back'), 'gone-back', function () { SB.UI.go('shows'); }, { size: 14 })]);
    }

    /* ---- tonight's clock on the card (js/ui/clock.js draws it; SB.Week says what fits) ---- */
    function CK() { return SB.Clock || null; }
    function mailH() { return SB.Config.MAIL && num(SB.Config.MAIL.hours) ? SB.Config.MAIL.hours : 0.5; }
    function fitsNow(s, hours) { return safe(function () { return SB.Week.fits(s, hours); }, null) || { ok: true }; }
    function canNow(s, id, o) { return safe(function () { return SB.Week.canDoNow(s, id, o || {}); }, null) || { ok: false, why: '' }; }
    function tag(label, hours) { return CK() ? CK().tag(label, hours) : String(label); }
    function costT(hours) { return CK() ? CK().cost(hours) : ''; }
    function whyT(r) { return (CK() ? CK().why(r) : (r && r.why)) || ''; }
    /* an action that takes time: a refusal for want of hours stays on the card (the foot), not only in a toast */
    /* a hire or a print run that moves the break-even says so (fix list 1.5): the new number and the guess it sits against */
    function evenNow(ids) {
      var b = safe(function () { return SB.Forecast.breakEven(st(), showId, ids && ids.length ? { bill: ids } : undefined); }, null);
      return b && !b.hat && num(b.even) ? b : null;
    }
    /* the crowd guess as { lo, hi } in whole people, over the bill on the card (the same call the math piece reads), or null */
    function guessNow(ids) {
      var g = ids && ids.length ? guessOf(st(), ids) : null;
      return g ? { lo: Math.round(g.lo), hi: Math.round(g.hi) } : null;
    }
    function movedAct(f) {
      var ids = liveIds(cur || []), a = evenNow(ids), g0 = guessNow(ids), r = act(f), b, g1;
      if (r && r.ok !== false) {
        b = evenNow(ids); g1 = guessNow(ids);
        if (a && b && b.even !== a.even) SB.UI.toast(T('show', 'evenMoved', { n: b.even, lo: g1 ? g1.lo : Math.round(b.lo), hi: g1 ? g1.hi : Math.round(b.hi) }), 'info');
        /* a job that tells people moves the guess, and the move is said (fix-list 2.7): by the same name the card uses */
        else if (g0 && g1 && (g1.lo !== g0.lo || g1.hi !== g0.hi)) SB.UI.toast(T('show', 'guessMoved', { lo: g1.lo, hi: g1.hi, lo0: g0.lo, hi0: g0.hi }), 'info');
      }
      return r;
    }
    function doAct(f) {
      var r = movedAct(f);
      if (r && r.ok === false && (r.code === 'NO_TIME' || r.code === 'BURNT_OUT' || r.code === 'PHASE')) { ui.noTime = whyT(r); render(); }
      else if (r && r.ok !== false && ui.noTime) { ui.noTime = null; render(); }
      return r;
    }
    /* the top sheet is yellow copy paper: a city whose hot ink is the yellow gets the red here, so it can be read */
    function hotInk(s) { var c = CK() ? CK().hot(s) : null; return c && c === safe(function () { return K().ink('fluorYellow'); }, '') ? safe(function () { return K().ink('fireRed'); }, c) : c; }
    /* while a button that takes time is pointed at, its hours are hatched on the pinned clock's ruler */
    function preview(el, hours) {
      function show(x) { if (SB.NightClock) SB.NightClock.preview(x, el); }
      if (!el || !el.addEventListener || !(hours > 0)) return el;
      el.addEventListener('mouseenter', function () { show(hours); });
      el.addEventListener('focus', function () { show(hours); });
      el.addEventListener('mouseleave', function () { show(0); });
      el.addEventListener('blur', function () { show(0); });
      return el;
    }
    /** costAct(o): a strip that does something and takes time: its words carry what it costs; when it will not fit even
     *  staying up it is crossed out with the reason and does nothing. o = { text, label, fk, hours, fn, refusal, size, tut, tutRef, cls } */
    function costAct(o) {
      var r = o.refusal === undefined ? (o.hours > 0 ? fitsNow(st(), o.hours) : { ok: true }) : (o.refusal || { ok: true }), ok = r.ok !== false, why = ok ? '' : whyT(r), el;
      el = D.thing({ cls: 'cb-act' + (ok ? '' : ' cb-nofit') + (o.cls ? ' ' + o.cls : ''), strip: tag(o.text, o.hours), stripSize: o.size || 14, fk: o.fk, disabled: !ok, tut: o.tut, tutRef: o.tutRef,
        label: (o.label || o.text) + (costT(o.hours) ? ', ' + costT(o.hours).toLowerCase() : '') + (ok ? '' : '. ' + why), onClick: ok ? o.fn : function () {} });
      if (ok) return preview(el, o.hours);
      return h('span', { class: 'cb-nofitwrap' }, [el, why ? h('span', { class: 'cb-typed cb-small cb-whynot', text: why }) : null]);
    }
    function dayWordOf(s, day) { return !num(day) || day >= s.clock.day ? T('card', 'tonightWord') : SB.time.fmt(day, 'dow3').toUpperCase(); }
    function sinceOf(s, a) { return dayWordOf(s, a && num(a.queuedDay) ? a.queuedDay : (a ? a.sentDay : null)); }
    /* round 4 (Q1, G1): an ask that is out: the last day an answer can come, and whether CALL THEM is on offer. SB.Mail.waiting and SB.Mail.outbox carry
       both (dueDay, canCall); read with a fallback from the ask's own window, in case a row has neither */
    function waitOf(s, a) {
      var rows = safe(function () { return SB.Mail.waiting(s).concat(SB.Mail.outbox(s)); }, []), r = null, i, hi, band;
      for (i = 0; i < rows.length; i++) if (rows[i] && rows[i].id === a.id) { r = rows[i]; break; }
      band = s.bands ? s.bands[a.toId] : null;
      hi = a.window && num(a.window.hi) ? a.window.hi : (r && r.window && num(r.window.hi) ? r.window.hi : null);
      return {
        canCall: r && typeof r.canCall === 'boolean' ? r.canCall
          : (a.kind === 'BAND_PLAY' && (a.status === 'QUEUED' || a.status === 'SENT') && !(a.payload && a.payload.call) && !(band && (band.isPlayer || band.playerBand))),
        dueDay: r && num(r.dueDay) ? r.dueDay : (a.status === 'SENT' && num(a.sentDay) && hi != null ? a.sentDay + Math.ceil(hi) : null)
      };
    }
    /* "Friday", or "tonight" when the last chance is the night that is on now */
    function dueWord(s, day) { return day <= s.clock.day ? T('card', 'tonightWord').toLowerCase() : SB.time.fmt(day, 'dow'); }

    /* the foot: what will not fit before it is due (this show's), the asks going out tonight; calling the show off is a small link.
       Tonight's clock and CALL IT A NIGHT are the pinned clock's (js/ui/nightclock.js). */
    function foot(s, v, n) {
      var ours = {}, cr, today = s.clock.day, ink = hotInk(s);
      (v.jobs || []).forEach(function (j) { ours[j.id] = true; });
      /* only warn about work the player can start: a crunch made of jobs still waiting on the room or the bill is noise */
      function startable(id) { var r = safe(function () { return SB.Week.canDoNow(s, id); }, null); return !!r && (r.ok !== false || r.code === 'NO_TIME'); }
      cr = CK() ? (safe(function () { return SB.Week.crunch(s); }, []) || []).filter(function (c) { return (c.jobs || []).some(function (id) { return ours[id] && startable(id); }); }) : [];
      return h('footer', { class: 'cb-cardfoot cb-nightfoot', data: { tut: 'card-foot', 'tut-ref': showId }, style: ink ? { '--ck-hot': ink } : null }, [
        ui.noTime ? h('p', { class: 'cb-typed cb-small cb-notime', role: 'alert' }, [h('span', { class: 'ck-bang', aria: { hidden: 'true' }, text: '!!' }), ' ' + ui.noTime]) : null,
        cr.length ? h('ul', { class: 'ck-crunch cb-crunch', role: 'note' }, cr.slice(0, 1).map(function (c) {
          return h('li', null, [h('span', { class: 'ck-bang', aria: { hidden: 'true' }, text: '!!' }), CK().crunchLine(c, { today: today })]);
        })) : null,
        h('div', { class: 'cb-footrow' }, [
          h('span', { class: 'cb-asksout cb-typed cb-small', role: 'status', data: { n: String(n) }, text: T('card', n === 1 ? 'out1' : (n ? 'outN' : 'out0'), { n: n }) }),
          h('button', { type: 'button', class: 'cb-link pz-hl', data: { fk: 'cancel' }, aria: { label: T('show', 'cancelL') }, text: T('card', 'callOff'), on: { click: function () {
            confirmCard(T('show', 'cancelSure'), T('show', 'cancelYes'), T('show', 'keep'), function () { act(function (x) { return SB.Shows.cancel(x, showId, 'PLAYER'); }); }, cancelLesson(s, showId));
          } } })
        ])
      ]);
    }

    /* ================= the card: one row per part of the show (left), the picked row's picker (right) ================= */
    var OPEN_ASK = { QUEUED: 1, SENT: 1, COUNTER: 1 };
    function askState(a) {
      if (!a) return null;
      return a.status === 'QUEUED' ? 'TONIGHT' : (a.status === 'SENT' ? 'WAITING' : (a.status === 'COUNTER' ? 'COUNTER' : (a.status === 'YES' ? 'YES' : (a.status === 'NO' || a.status === 'SILENT' ? 'NO' : null))));
    }
    /* the ask that matters among these: the one still open, else the last one answered */
    function askOf(list, test) {
      var open = null, last = null;
      list.forEach(function (a) { if (a.status === 'WITHDRAWN' || !test(a)) return; if (OPEN_ASK[a.status]) open = a; last = a; });
      return open || last;
    }
    /* asks are queued by SB.Mail.ask and go out with the evening's send: how many of this show's are waiting to go */
    function queuedN(s) { return asksFor(s, showId).filter(function (a) { return a.status === 'QUEUED'; }).length; }
    function bandCard(s, id) { return safe(function () { return SB.Bands.card(s, id); }, null); }
    function first(s, id) { return s.people && s.people[id] ? (s.people[id].first || '') : ''; }
    /* the jobs that get the word out, once the flyer is made (making the flyer is the FLYER row's own job) */
    function promoJobs(v) { return (v.jobs || []).filter(function (j) { return j.group === 'TELLING' && j.type !== 'MAKE_FLYER' && j.mode === 'HOURS' && !j.covered && !j.hidden && !j.more && !j.optional && !j.waived; }); }
    /* the rest of the work that takes hours (the advance, the neighbours, the house rules, the thanks, the debrief): not promo, not booking */
    function prepJobs(v) { return (v.jobs || []).filter(function (j) { return j.group !== 'TELLING' && j.type !== 'LOCK_BILL' && j.mode === 'HOURS' && !j.covered && !j.hidden && !j.optional && !j.waived; }); }
    function jobOf(v, type) { return (v.jobs || []).filter(function (j) { return j.type === type && !j.covered && !j.hidden && !j.waived; })[0] || null; }
    function late(s, j) { return mine(j) && j.window && (j.window.state === 'LATE' || (num(j.window.lateFrom) && s.clock.day >= j.window.lateFrom)); }
    function byOther(j) { return j.planned && j.planned.by && j.planned.by !== 'player' ? j.planned.by : null; }
    function mine(j) { return (j.status === 'TODO' || j.status === 'PLANNED') && !byOther(j); }                                      // still the player's to do
    function jobsDone(list) { return list.every(function (j) { return j.status !== 'TODO' && j.status !== 'PLANNED' && j.status !== 'WAITING'; }); }      // done, or missed: nothing left to do about it
    function jobsState(list) {
      var w;
      if (jobsDone(list)) return { state: 'DONE' };
      if (list.some(mine)) return { state: 'TODO' };
      w = list.filter(byOther)[0];
      return { state: 'WAIT', who: w ? (w.planned.byName || '') : '' };                                                              // somebody else has what is left
    }

    function sortJobs(s, list) {
      function k(j) { var d = !mine(j) ? (byOther(j) ? 8.5e6 : 9e6) : (late(s, j) ? -1 : (num(j.due) ? j.due : (j.window && num(j.window.idealUntil) ? j.window.idealUntil : 8e6))); return d; }
      return list.map(function (j, i) { return { j: j, k: k(j), i: i }; }).sort(function (a, b) { return (a.k - b.k) || (a.i - b.i); }).map(function (x) { return x.j; });
    }
    function effortOf() { return ui.effort || (SB.Config.USUAL && SB.Config.USUAL.effort) || 'STANDARD'; }
    /* 1.22: the priced sizes (print run, local ad) are buttons with their price; the one picked is what the press does */
    function pricedOpt(j) { return j.opt && j.opt.choices && (j.type === 'PRINT' || j.type === 'LOCAL_AD') ? j.opt : null; }
    function optOf(j) { var o = pricedOpt(j); return o ? ((ui.opts && ui.opts[j.id]) || o.chosen || (j.type === 'PRINT' ? 'USUAL' : 'PAPER')) : null; }
    function jobOpts(j) { return j.type === 'MAKE_FLYER' ? { effort: effortOf() } : (pricedOpt(j) ? { opt: optOf(j) } : {}); }

    /* the touring band who was offered the night and has not answered: locking the bill leaves them off it (fix list 1.9) */
    function openOfferName(s) {
      var show = s.shows && s.shows[showId], q = show && show.requestId && s.requests ? s.requests[show.requestId] : null, on = {}, nm = null;
      if (!show || !q || !q.bandId || !s.bands || !s.bands[q.bandId]) return null;
      show.bill.slots.forEach(function (x) { on[x.bandId] = true; });
      if (on[q.bandId]) return null;
      if (q.status === 'NEW' || q.status === 'REPLIED' || q.status === 'NEGOTIATING') nm = s.bands[q.bandId].name;
      return nm;
    }
    function doJob(j) {
      var id = j.id, o = jobOpts(j), r, who;
      if (j.type === 'LOCK_BILL' && !confirmedLock) {
        who = openOfferName(st());
        if (who) { confirmCard(T('show', 'lockOffer', { name: who }), T('show', 'lockOfferYes'), T('show', 'lockOfferNo'), function () { confirmedLock = true; try { doJob(j); } finally { confirmedLock = false; } }); return null; }
      }
      r = doAct(function (x) { return SB.Week.doNow(x, id, o); });
      if (!r || r.ok === false) return r;
      if (j.type === 'MAKE_FLYER' && showId && SB.UI.wordOut && SB.UI.wordOut.afterFlyer) SB.UI.wordOut.afterFlyer(showId);   // the sheet of ways to spread it opens on top
      if (r.answer && r.answer.text) SB.UI.toast(r.answer.text, r.answer.status === 'NO' ? 'no' : 'info');
      (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
      return r;
    }

    function sendOffer(q, show) {
      var d = ui.deal, withG, deal, day = show.day, res;
      if (!d || !q) return null;
      withG = d.shape === 'GUARANTEE' || d.shape === 'GUARANTEE_PLUS' || d.shape === 'VERSUS';
      deal = { shape: d.shape, guarantee: withG ? d.guarantee : 0, pct: d.pct, lodging: !!d.lodging, meal: !!d.meal };
      res = doAct(function (x) { return SB.Mail.reply(x, q.id, 'OFFER', { showId: showId, deal: deal, date: day }); });
      if (res && res.ok !== false) ui.deal = null;
      return res;
    }

    /* a typed rubber stamp (o.dashed: a pencilled box, nothing inked yet), right-aligned at xr; returns { svg, w } */
    function stampBox(t, xr, cy, o) {
      o = o || {};
      var sw, out;
      if (o.dashed) {
        sw = D.tw(t, 12) + 16;
        out = '<path d="M' + f(xr - sw) + ' ' + f(cy - 10) + 'h' + f(sw) + 'v20h' + f(-sw) + 'Z" fill="none" stroke="' + (o.ink || D.GRAY) + '" stroke-width="1.4" stroke-dasharray="4 3"/>' + D.type(t, xr - sw / 2, cy + 4.5, 12, { anchor: 'middle', bold: true, fill: o.ink || D.GRAY });
        return { svg: out, w: sw };
      }
      sw = D.tw(t, 12) + 28;                                        // the letters start well inside the box and end well inside it
      out = '<g transform="rotate(' + (o.rot || 0) + ' ' + f(xr - 1 - sw / 2) + ' ' + f(cy) + ')">' + K().rect(xr - sw, cy - 10.5, sw - 2, 21, { seed: 'rst' + t, sw: 2.2, wob: 0.5, over: 0.3 }) +
        D.type(t, xr - sw + 12, cy + 4.5, 12, { bold: true }) + D.type(t, xr - sw + 12.5, cy + 4.5, 12, { bold: true }) + '</g>';   // struck twice: a stamp inks heavy
      return { svg: out, w: sw + 4 };
    }
    function fitType(t, s, max) { t = String(t || ''); if (D.tw(t, s) <= max) return t; while (t.length > 1 && D.tw(t.replace(/\s+$/, '') + '..', s) > max) t = t.slice(0, -1); return t.replace(/\s+$/, '') + '..'; }

    /* one row: its name on a label-maker strip (it opens), what is written in by hand, how it stands as a stamp */
    function rowThing(r, i, ht, o) {
      o = o || {};
      var W = o.W || 420, on = sel === r.key, out = '', lx = 98, stT = r.st ? (r.stText || T('card', 'st.' + r.st)) : '', sw = 0, vx = lx + 6, maxV, val = String(r.value || '').toUpperCase(), vw, sb;
      if (on) out += '<path d="M2 2H' + (W - 3) + 'L' + (W - 2) + ' ' + (ht - 3) + 'H3Z" fill="' + D.PAPER + '" stroke="' + D.TONER + '" stroke-width="2.4"/>';
      else out += '<path d="M' + lx + ' ' + (ht - 2.5) + 'H' + (W - 6) + '" stroke="' + D.TONER + '" stroke-opacity=".4" stroke-width="1.2"/>';
      out += D.strip(r.label, 5, (ht - 25) / 2 - 1, 12, o.pencil ? { rot: ((i % 3) - 1) * 0.7, ground: D.GRAY } : { rot: ((i % 3) - 1) * 0.7 });
      if (o.tick) { out += '<g transform="translate(' + f(W - 26) + ' ' + f(ht / 2 - 8) + ')">' + D.mark('DONE', 16) + '</g>'; sw = 22; }   // booked: the PLAYING heading says it, a tick is enough
      else if (r.st) { sb = stampBox(stT, W - 8, ht / 2, { dashed: r.st === 'EMPTY' || r.st === 'OPT', ink: r.st === 'EMPTY' ? D.TONER : null, rot: i % 2 ? 1.5 : -1.5 }); out += sb.svg; sw = sb.w; }
      else if (r.note) { sw = D.tw(r.note, 12) + 4; out += D.type(r.note, W - 8 - sw, ht / 2 + 4.5, 12, { bold: true }); }
      if (r.hot) { out += D.bang(W - 8 - sw - 22, ht / 2 + 8, 17); sw += 26; }
      if (o.time) { out += D.type(o.time, W - 8 - sw - 6, ht / 2 + 4.5, 12, { anchor: 'end', bold: true }); sw += D.tw(o.time, 12) + 10; }   // when they go on
      maxV = Math.max(40, W - 8 - sw - 6 - vx);
      var vs = ht >= 30 ? 17 : (ht >= 27 ? 15 : 13);                // a long step packs its rows tighter: the hand shrinks with them
      if (o.pencil) vs -= 3;                                         // asked, not booked: typed small in pencil, not written in marker
      function vW(t) { return o.pencil ? D.tw(t, vs) : D.mw(t, vs, { seed: 'rv' + r.key }); }
      if (val) {
        /* what is written in keeps its size: a long name is cut short, never squeezed under the stamp */
        if (vW(val) > maxV) val = val.replace(/^THE\s+/, '');
        if (vW(val) > maxV) { while (val.length > 1 && vW(val.replace(/\s+$/, '') + '..') > maxV) val = val.slice(0, -1); val = val.replace(/\s+$/, '') + '..'; }
        vw = vW(val);
        out += (o.pencil ? D.type(val, vx, ht / 2 + vs * 0.36, vs, { bold: true, fill: '#5a5953' }) : D.marker(val, vx, ht / 2 + vs * 0.38, vs, { seed: 'rv' + r.key })) +
               (r.struck ? K().line(vx - 2, ht / 2 + 1, vx + vw + 2, ht / 2 - 1, { seed: 'rs' + r.key, sw: 2.6 }) : '');
      } else out += '<path d="M' + vx + ' ' + (ht - 8) + 'h' + f(maxV * 0.7) + '" stroke="' + D.TONER + '" stroke-width="1.4" stroke-dasharray="2 4"/>';
      return D.thing({ cls: 'cb-cardrow' + (on ? ' is-on' : ''), pressed: on, fk: 'row-' + r.key, tut: 'card-row', tutRef: r.kind || r.key, svg: out, w: W, h: ht, drop: o.drop || null,
        label: r.label + ': ' + (r.value || T('card', 'blank')) + (stT ? ', ' + stT.toLowerCase() : '') + (o.time ? ', ' + T('bill', 'starts', { t: o.time }).toLowerCase() : '') + (r.note ? ', ' + r.note.toLowerCase() : '') + (r.hot ? ' (!!)' : ''),
        onClick: function () { pick(r.key); } });
    }

    function pickHead(t) { return h('h2', { class: 'cb-pickhead', aria: { label: t } }, D.word(String(t).slice(0, 34), 22)); }

    /* sound and the host come off the top before the band is paid: when they eat over half the door at the guess, say so before the night (fix list 2.16) */
    function payOrderWarn(s, be) {
      var ex = safe(function () { return SB.Money.exposure(s, showId); }, null), off = 0, door;
      if (!be || !be.guess || be.hat) return null;
      ((ex && ex.lines) || []).forEach(function (l) { if (l.cat === 'SOUND' || l.cat === 'HOST') off += l.amount || 0; });
      (be.extras || []).forEach(function (l) { if (l.k === 'SOUND') off += l.amount || 0; });
      door = be.guess.door;
      if (!(door > 0) || off <= door / 2) return null;
      return h('p', { class: 'cb-typed cb-small cb-eats', role: 'note', data: { fk: 'sound-eats' }, text: T('show', 'soundEats', { off: money(off), door: money(door), n: be.guess.at }) });
    }


    /* an ask that is out (or about to go): how it stands; take what they came back with, or take the ask back */
    function askStatus(s, a, name) {
      var w = a.status === 'QUEUED' || a.status === 'SENT' ? waitOf(s, a) : null,
          sentOn = SB.time.fmt(num(a.queuedDay) ? a.queuedDay : a.sentDay, 'dow'),
          t = a.status === 'QUEUED' ? T('show', 'queued', { name: name }) + (w && w.canCall ? ' ' + T('card', 'queuedCall') : '') : (a.status === 'SENT' ? (w && num(w.dueDay) ? T('card', 'askedSince', { name: name, day: sentOn, due: dueWord(s, w.dueDay) }) : T('card', 'askedSinceNoDue', { name: name, day: sentOn })) : (a.status === 'COUNTER' ? name + ': ' + T('bill', 'counter') + '.' : (a.status === 'YES' ? name + ' ' + T('bill', 'yes') + '.' : name + ' ' + T('bill', 'no') + '.')));
      return h('p', { class: 'cb-typed', text: t + (a.answer && a.answer.text && a.status !== 'QUEUED' && a.status !== 'SENT' ? ' “' + a.answer.text + '”' : '') });
    }
    function askActs(a, r, call) {
      var od = overdueOf(st(), a);
      return h('div', { class: 'cb-row' }, [
        call || null,
        a.status === 'COUNTER' ? costAct({ text: T('card', 'takeIt'), label: T('card', 'takeItL'), fk: 'take-it', hours: mailH(), fn: function () {
          var p = Object.assign({}, a.payload || {}, { acceptCounter: a.id });
          delete p.inPerson;
          doAct(function (x) { return SB.Mail.ask(x, a.kind, a.toId, p); });
        } }) : null,
        r && r.kind === 'ask' ? D.act(T('card', 'another'), T('card', 'anotherL', { slot: r.label.toLowerCase() }), 'another', function () { pick('slot-' + r.slot); }, { size: 12 }) : null,
        OPEN_ASK[a.status] ? D.act(T('card', od ? 'takeBackFree' : 'takeBack'), T('card', od ? 'takeBackFreeL' : 'takeBackL'), 'take-back', function () { act(function (x) { return SB.Mail.withdraw(x, a.id); }); }, { size: 11 }) : null
      ]);
    }
    function bandTop(c) {
      return h('div', { class: 'cb-row' }, [
        h('span', { class: 'cb-bandstk', role: 'img', aria: { label: c.name } }, D.bandSticker(c, 200)),
        D.listen({ band: c, text: T('bill', 'listen'), stopText: T('bill', 'listenStop'), label: T('bill', 'listenL', { name: c.name }), fk: 'hear-' + c.id }),
        /* what it sounds like in words, beside the play button (fix-list 3.8) */
        SB.text.has('strings.genreSound.' + c.genre) ? h('span', { class: 'cb-typed cb-small', text: SB.text.label('genreSound.' + c.genre) }) : null
      ]);
    }

    /* the touring band of a request: the offer slip (what they asked for, changed if you like), sent as the reply to their request */
    function offerPicker(s, v, r) {
      var q = r.req, a = r.ask, show = v.show, rv = safe(function () { return SB.Requests.view(s, q.id); }, null), ask = (rv && rv.ask) || {}, d, withG, askNow, many, opts, cur, over, dealText, mealCost, gFloor, I = function (k, c) { return SB.text.label('ui.inbox.' + k, c); };
      if (a && OPEN_ASK[a.status]) return piece('cb-bandpick', 'manila', [bandTop(r.band), askStatus(s, a, r.band.name),
        h('p', { class: 'cb-typed cb-small', text: word('deal.' + ((a.payload && a.payload.deal && a.payload.deal.shape) || 'DOOR') + '.words', '', { amount: (a.payload && a.payload.deal && a.payload.deal.guarantee) || 0, pct: Math.round((((a.payload && a.payload.deal) || {}).pct == null ? 1 : a.payload.deal.pct) * 100) }) }),
        askActs(a, r)], { label: r.band.name });
      askNow = { shape: ask.shape || 'DOOR', guarantee: ask.guarantee || 0, pct: ask.pct == null ? 1 : ask.pct };
      if (!ui.deal) ui.deal = { shape: askNow.shape, guarantee: askNow.guarantee, pct: askNow.pct, lodging: !!ask.lodging, meal: !!ask.meal };
      d = ui.deal;
      /* fix list 1.4: show one sends what they asked for and nothing else. From show two each kind of deal is a button with its own dollars,
         and a deal that would pay the band less than they asked at the guess is not offered (design call D2). */
      many = rungShows(s, 'dealTypes');
      opts = many ? dealOpts(show, askNow, d) : [];
      if (!many || !opts.some(function (o) { return o.shape === d.shape; })) { d.shape = askNow.shape; d.guarantee = askNow.guarantee; d.pct = askNow.pct; }
      cur = opts.filter(function (o) { return o.shape === d.shape; })[0] || null;
      withG = d.shape === 'GUARANTEE' || d.shape === 'GUARANTEE_PLUS' || d.shape === 'VERSUS';
      over = { shape: d.shape, guarantee: withG ? (d.guarantee || 0) : 0, share: d.pct == null ? 1 : d.pct, meal: !!d.meal };
      dealText = word('deal.' + d.shape + '.words', lower(d.shape), { amount: d.guarantee || 0, pct: Math.round((d.pct == null ? 1 : d.pct) * 100) }) + (d.meal ? ', ' + I('meal') : '') + (d.lodging ? ', ' + I('lodging') : '');
      mealCost = safe(function () { var l = SB.Forecast.plannedCosts(s, show, { meal: true }).list.filter(function (x) { return x.k === 'FOOD'; })[0]; return l ? l.amount : 0; }, 0);
      function outcomeOf(you) { return you > 0 ? word('offer.keep', '', { you: you }) : (you < 0 ? word('offer.lose', '', { lose: -you }) : word('offer.zero', '')); }
      function pickKind(o) { d.shape = o.shape; d.guarantee = o.guarantee; d.pct = o.pct == null ? 1 : o.pct; render(); }
      function optLine(o) {
        var t = word('deal.' + o.shape + '.line', '', { amount: o.guarantee || 0, pct: Math.round((o.pct == null ? 1 : o.pct) * 100) });
        if (o.hat) return t + ' ' + word('offer.optLine', '', { line: '', n: o.at, band: o.band, outcome: outcomeOf(o.you) }).trim();
        return word('offer.optLine', '', { line: t, n: o.at, band: o.band, outcome: outcomeOf(o.you) }) +
          (GUARANTEED[o.shape] && fewSay(o.few) ? ' ' + fewSay(o.few) : (o.shape !== 'DOOR' && o.nobody < 0 ? ' ' + word('offer.optNobody', '', { lose: -o.nobody }) : ''));
      }
      gFloor = cur && withG ? cur.guarantee : 0;
      return piece('cb-offer', 'manila', [
        bandTop(r.band),
        a && (a.status === 'NO' || a.status === 'SILENT') ? askStatus(s, a, r.band.name) : null,
        h('p', { class: 'cb-typed', text: T('card', 'theyAsk', { deal: word('deal.' + (ask.shape || 'DOOR') + '.words', lower(ask.shape || 'DOOR'), { amount: ask.guarantee || 0, pct: Math.round((ask.pct == null ? 1 : ask.pct) * 100) }) }) }),
        payOrderWarn(s, safe(function () { return SB.Forecast.breakEven(s, showId, { shape: askNow.shape, guarantee: askNow.guarantee, share: askNow.pct }); }, null)),
        evenLine({ shape: askNow.shape, guarantee: askNow.guarantee, share: askNow.pct, meal: !!ask.meal }, { band: r.band.name, shape: askNow.shape, guarantee: askNow.guarantee, pct: askNow.pct, says: rv && num(rv.says) ? rv.says : 0 }),
        many ? h('div', { class: 'cb-dealopts', role: 'group', aria: { label: I('deal') } }, opts.map(function (o) {
          var on = d.shape === o.shape, nm = word('deal.' + o.shape + '.name', lower(o.shape)), line = optLine(o);
          return h('div', { class: 'cb-dealopt' + (on ? ' is-on' : '') }, [
            D.tickThing({ on: on, text: nm.toUpperCase() + (on ? ' · ' + word('offer.pick', 'PICKED') : ''), label: nm + (on ? ', ' + word('offer.pick', 'picked').toLowerCase() : '') + '. ' + line, fk: 'shape-' + o.shape, onClick: function () { pickKind(o); } }),
            h('p', { class: 'cb-typed cb-small', text: line })
          ]);
        })) : null,
        many && withG ? h('div', { class: 'cb-row cb-offerrow' }, [
          D.tabs({ label: I('guarantee') + ' ' + money(d.guarantee || 0), title: I('guarantee') + ' ' + money(d.guarantee || 0), items: [
            { text: '-$5', label: I('guarantee') + ' -5', fk: 'g-less', disabled: (d.guarantee || 0) - 5 < gFloor, onClick: function () { d.guarantee = Math.max(gFloor, (d.guarantee || 0) - 5); render(); } },
            { text: '+$5', label: I('guarantee') + ' +5', fk: 'g-more', onClick: function () { d.guarantee = (d.guarantee || 0) + 5; render(); } }] }),
          h('p', { class: 'cb-typed cb-small', text: word('offer.guaranteeLess', '') })
        ]) : null,
        h('div', { class: 'cb-row cb-offerrow' }, [
          D.tickThing({ on: !!d.meal, text: I('meal').toUpperCase() + (mealCost ? ' ~' + money(mealCost) : ''), label: I('meal') + (mealCost ? ', about ' + money(mealCost) : ''), fk: 'meal', onClick: function () { d.meal = !d.meal; render(); } }),
          D.tickThing({ on: !!d.lodging, text: I('lodging').toUpperCase(), label: I('lodging'), fk: 'lodging', onClick: function () { d.lodging = !d.lodging; render(); } })
        ]),
        d.shape !== askNow.shape || d.meal !== !!ask.meal ? evenLine(over, { shape: d.shape, guarantee: over.guarantee, pct: over.share }) : null,
        h('p', { class: 'cb-typed cb-small cb-sum', role: 'note', data: { fk: 'offer-sum' }, text: word('offer.summary', '', { band: r.band.name, deal: dealText }) + '.' }),
        h('div', { class: 'cb-row' }, [costAct({ text: many ? I('sendOffer') : word('offer.askShow1', I('sendOffer'), { deal: dealText }), label: I('sendOffer') + ': ' + r.band.name + ', ' + dealText, fk: 'send-offer', hours: mailH(), size: 15, tut: 'card-offer', tutRef: showId,
          fn: function () { sendOffer(q, show); } })]),
        !many ? h('p', { class: 'cb-typed cb-small cb-grey', text: word('offer.later', '') }) : null
      ], { label: I('slip') });
    }

    /* the deals worth offering (Forecast.dealOptions is a hundred runs of the settle, so it is kept until something it reads changes) */
    function dealOpts(show, askNow, d) {
      var s = st(), key = JSON.stringify([askNow, !!d.meal, show.door && show.door.price, show.crew, show.bill && show.bill.slots.length, show.hold && show.hold.rank, s.money && s.money.ledger ? s.money.ledger.length : 0, s.clock.day]);
      if (ui.dealKey !== key) { ui.dealKey = key; ui.dealVal = safe(function () { return SB.Forecast.dealOptions(s, showId, askNow, { meal: !!d.meal }); }, []); }
      return ui.dealVal || [];
    }

    /* the door and the floor: you (or nobody yet); security sits here when the room does not ask for it by name */
    function floorPicker(s, v, rows) {
      var floor = v.show.crew.floor, own = rows.some(function (x) { return x.key === 'security'; }), extra = rungShows(s, 'security');
      return piece('cb-crew', 'white', [
        h('div', { class: 'cb-crewrow' }, [D.word(T('show', 'floor'), 13),
          D.tickThing({ on: floor === 'player', text: T('show', 'you'), label: T('show', 'youWork'), fk: 'floor', onClick: function () { var on = floor !== 'player'; act(function (x) { return SB.Shows.setCrew(x, showId, 'floor', on ? 'player' : null); }); } })]),
        h('p', { class: 'cb-typed cb-small', text: (floor === 'player' ? T('show', 'doorYou') : T('show', 'doorNobody')) + ' ' + T('show', 'doorWhat') }),
        !own && extra && v.security ? crewRow(s, v, 'security', 'security') : null,
        !own && extra ? securityNote(s, v) : null
      ], { label: T('card', 'door') });
    }

    /* what is still yours on a played show (the debrief, the thanks): the record only lists what is done, and the night's
       own page with these buttons is gone once you leave it, so they are here too */
    function afterTodo(s, v) {
      var open = (v.jobs || []).filter(function (j) { return mine(j) && j.mode !== 'PROMISE' && !(j.window && (j.window.state === 'EARLY' || j.window.state === 'MISSED')); });
      if (!open.length) return null;
      return h('div', { class: 'cb-aftertodo', role: 'group', aria: { label: T('card', 'stillYours') } }, [
        h('p', { class: 'cb-typed cb-aftertodo-h', text: T('card', 'stillYours') })
      ].concat(open.map(function (j) {
        var can = canNow(s, j.id, jobOpts(j));
        return h('div', { class: 'cb-aftertodo-row' }, [
          h('span', { class: 'cb-typed', text: j.label }),
          costAct({ text: T('card', 'doNow'), label: T('card', 'doNowL', { job: j.label }), fk: 'after-' + j.id, hours: can.hours || j.hours || 0, refusal: can, size: 12, fn: function () { doJob(j); } })
        ]);
      })));
    }
    /* a cancelled show's receipt: who it reaches and what they will remember, and the one press that tells them tonight (fix list 2.13) */
    function cancelReceipt(s, show) {
      var c = show.cancelled, names, kids = [];
      if (!c) return null;
      names = (c.affected || []).map(function (a) { return a.name; });
      kids.push(D.word(T('show', 'cancelHead'), 18));
      kids.push(h('p', { class: 'cb-typed', text: names.length ? T('show', 'cancelWho', { list: names.join(', ') }) : T('show', 'cancelNobody') }));
      kids.push(h('p', { class: 'cb-typed cb-small', text: c.costs ? T('show', 'cancelCost', { room: c.room || 'The room' }) : T('show', 'cancelFree') }));
      if (names.length && !c.told) kids.push(costAct({ text: T('show', 'tellOff'), label: T('show', 'tellOffL'), fk: 'tell-off', hours: mailH(), size: 13, fn: function () { act(function (x) { return SB.Shows.tellOff(x, show.id); }); } }));
      else if (c.told) kids.push(h('p', { class: 'cb-typed', text: T('show', 'cancelTold') }));
      return piece('cb-cancelled', 'manila', kids, { label: T('show', 'cancelHead') });
    }
    function after(s, v) {
      var show = v.show, onNote = function (key) { SB.UI.go('notebook', { key: key }); };
      /* the night's record, pasted up (js/ui/screens/showrecord.js); the ruled ledger below if that file is missing */
      if (show.result && typeof SB.UI.showRecord === 'function') return h('div', { class: 'cb-show is-after' }, [
        showHead(s, show, v.room, T('show', 'back'), function () { SB.UI.go('shows'); }),
        afterTodo(s, v),
        SB.UI.showRecord(s, v, { onNote: onNote, jobs: v.jobs || [] })
      ]);
      return h('div', { class: 'cb-show is-after' }, [
        showHead(s, show, v.room, T('show', 'back'), function () { SB.UI.go('shows'); }),
        cancelReceipt(s, show),
        h('h2', { class: 'cb-sr', text: T('show', 'result') }),
        piece('cb-result', 'white', [show.result ? C().ShowResult({ show: show, onNote: function (key) { SB.UI.go('notebook', { key: key }); } }) : C().Empty({})]),
        h('ul', { class: 'cb-notes' }, (v.jobs || []).filter(function (j) { return j.status === 'DONE'; }).map(function (j, i) {
          return piece('cb-note', i % 2 ? 'bone' : 'white', [D.art(D.mark('DONE', 20), 22, 22), h('span', { class: 'cb-typed', text: j.label + (j.text ? ': ' + j.text : '') })], { tag: 'li' });
        }))
      ]);
    }

    /* the house rules on the table (fix list 2.18): read on show one, picked from a short list from show two */
    var RULE_DEFAULT = ['ALL_AGES', 'NO_STREET_DRINKS', 'PARK_ON_STREET', 'MUSIC_OFF', 'GIVE_AT_DOOR'], RULE_ALL = RULE_DEFAULT.concat(['NO_GLASS', 'NO_SMOKING']);
    function houseRulesEl(s, v, room) {
      var show = v.show, keys, pick = rungShows(s, 'houseRulesPick') && LIVE[show.status] && !show.bill.locked, t = num(room.curfew) ? SB.time.clock(room.curfew) : '', allAges = (room.ages || []).indexOf('ALL') >= 0, avail;
      if (room.kind !== 'HOUSE' && room.kind !== 'OUTDOOR') return null;
      avail = RULE_ALL.filter(function (k) { return k !== 'ALL_AGES' || allAges; });
      keys = (show.houseRules || RULE_DEFAULT).filter(function (k) { return avail.indexOf(k) >= 0; });
      if (!pick) return h('div', { class: 'cb-houserules' }, [
        D.typed(T('show', 'houseHead'), 12, { bold: true }),
        h('p', { class: 'cb-typed cb-small', text: T('show', 'houseRead') }),
        h('ul', { class: 'cb-needs' }, keys.map(function (k) { return h('li', null, h('span', { class: 'cb-typed cb-small', text: T('show', 'houseRule.' + k, { t: t }) })); }))
      ]);
      return h('div', { class: 'cb-houserules' }, [
        D.typed(T('show', 'houseHead'), 12, { bold: true }),
        h('p', { class: 'cb-typed cb-small', text: T('show', 'housePick') }),
        h('div', { class: 'cb-hrpick' }, avail.map(function (k) {
          var on = keys.indexOf(k) >= 0, line = T('show', 'houseRule.' + k, { t: t });
          return h('div', { class: 'cb-dealopt' + (on ? ' is-on' : '') }, [
            D.tickThing({ on: on, text: line.split('.')[0].toUpperCase(), label: line, fk: 'hr-' + k, onClick: function () {
              var nk = on ? keys.filter(function (x) { return x !== k; }) : keys.concat([k]);
              act(function (x) { return SB.Shows.setHouseRules(x, showId, nk); });
            } }),
            h('p', { class: 'cb-typed cb-small', text: line })
          ]);
        }))
      ]);
    }

    function v0Room() { var sh = st().shows && st().shows[showId]; return sh && sh.roomId && st().rooms ? st().rooms[sh.roomId] : null; }

    /* 13-real-booking part 3: what the night has to draw before you are even, at the deal and price as they stand (over: unsaved choices) */
    function evenLine(over, o) {
      var b = safe(function () { return SB.Forecast.breakEven(st(), showId, over); }, null), lines;
      if (!b || !b.guess) return null;
      lines = offerSentences(b, Object.assign({ shape: b.shape, guarantee: (over && over.guarantee) || 0, pct: over && over.share,
        billN: safe(function () { return (st().shows[showId].bill.slots || []).length; }, 0) }, o || {}), v0Room());
      if (!lines.length) return null;
      return h('p', { class: 'cb-typed cb-small cb-even' + (!b.hat && !b.split && b.even > b.hi ? ' is-late' : ''), role: 'note', data: { fk: 'even' }, text: lines.join(' ') });
    }

    function doorSection(s, v) {
      var show = v.show, door = show.door, room = v.room, ages = room && room.ages && room.ages.length ? room.ages : Object.keys(SB.Enums.AGES), kids = [], price = door.price || 0, pt;
      function setPrice(p) { p = Math.max(0, Math.min(100, Math.round(Number(p) || 0))); act(function (x) { return SB.Shows.setDoor(x, showId, { price: p }); }); }
      pt = money(price);
      var tagSvg = K().paper(0, 0, 0, 0, { pts: [[16, 30], [40, 6], [150, 8], [148, 74], [40, 76]], stock: 'manila', burn: 0.6, sx: 4, sy: 6,
          inner: '<circle cx="36" cy="40" r="5" fill="#141413"/>' + D.marker(pt, 98, 62, 40, { anchor: 'middle', seed: 'price' + price, maxWidth: 96 }) }) +
        K().path([[0, 4], [18, 26], [34, 40]], { seed: 'ps', sw: 1.6, stroke: '#141413' });
      kids.push(D.word(T('show', 'price'), 14));
      kids.push(h('div', { class: 'cb-pricerow' }, [
        ui.editPrice ? h('input', { type: 'number', class: 'cb-priceedit', min: '0', max: '100', step: '1', value: String(price), aria: { label: T('show', 'price') }, data: { fk: 'price' },
          on: { change: function (e) { ui.editPrice = false; setPrice(e.target.value); }, blur: function () { if (ui.editPrice) { ui.editPrice = false; render(); } },
                keydown: function (e) { if (e.key === 'Escape') { ui.editPrice = false; render(); } } } })
          : D.thing({ cls: 'cb-pricetag', label: T('show', 'priceL', { p: money(price) }), fk: 'price', svg: tagSvg, w: 156, h: 84, strip: '$', stripSize: 11,
              onClick: function () { ui.editPrice = true; render(); var el = root.querySelector('.cb-priceedit'); if (el) { try { el.focus(); el.select(); } catch (e) { /* fine */ } } } }),
        D.tabs({ label: T('show', 'price'), items: [
          { text: '-$1', label: T('show', 'cheaper'), fk: 'p-', onClick: function () { setPrice(price - 1); } },
          { text: '+$1', label: T('show', 'dearer'), fk: 'p+', onClick: function () { setPrice(price + 1); } }] }),
        D.tickThing({ on: !!door.donation, text: T('show', 'donation'), label: T('show', 'donationL'), fk: 'don', onClick: function () { var on = !door.donation; act(function (x) { return SB.Shows.setDoor(x, showId, { donation: on }); }); } })
      ]));
      kids.push(evenLine(null));
      /* the ages as a stamp inked on the sheet; the choices torn off below it */
      kids.push(h('div', { class: 'cb-agesrow' }, [
        /* the ALL AGES stamp opens its note on the first press (fix-list 1.2 step 7) */
        door.ages === 'ALL' ? h('span', { class: 'cb-agesterm', tabindex: '0', data: { term: 'allAges', termNote: '1' }, aria: { label: word('ages.ALL', 'all ages') } },
          D.art(D.stamp(word('ages.' + door.ages, door.ages), 6, 6, 18, { rot: -6 }), D.stampW(word('ages.' + door.ages, door.ages), 18) + 20, 52))
          : D.art(D.stamp(word('ages.' + door.ages, door.ages), 6, 6, 18, { rot: -6 }), D.stampW(word('ages.' + door.ages, door.ages), 18) + 20, 52),
        D.tabs({ label: T('show', 'ages', { a: word('ages.' + door.ages, door.ages) }), items: ages.map(function (k) {
          return { text: word('ages.' + k, k), label: word('ages.' + k, k), on: door.ages === k, fk: 'age-' + k, onClick: function () { act(function (y) { return SB.Shows.setDoor(y, showId, { ages: k }); }); } };
        }) })
      ]));
      kids.push(D.tabs({ label: T('show', 'label', { l: word('label.' + show.label, lower(show.label)) || T('show', 'normal') }), items: Object.keys(SB.Enums.LABEL).map(function (k) {
        var t = (word('label.' + k, lower(k)) || T('show', 'normal'));
        return { text: t, label: t.toLowerCase(), on: show.label === k, fk: 'lab-' + k, onClick: function () { act(function (y) { return SB.Shows.setLabel(y, showId, k, null); }); } };
      }) }));
      if (door.address != null) kids.push(D.tabs({ label: T('show', 'address'), title: T('show', 'address'), items: Object.keys(SB.Enums.ADDRESS).map(function (k) {
        return { text: word('address.' + k + '.name', lower(k)), label: word('address.' + k + '.name', lower(k)) + '. ' + word('address.' + k + '.says', ''), on: door.address === k, fk: 'addr-' + k,
                 onClick: function () { act(function (x) { return SB.Shows.setDoor(x, showId, { address: k }); }); } };
      }) }));
      return piece('cb-door', 'white', kids, { label: T('show', 'price') });
    }

    /* what you have spent or planned on telling people and feeding the band, and the sound nobody is hired for yet (fix list 1.5): the break-even counts all of it */
    function costNote(ex) {
      var parts = [], be = safe(function () { return SB.Forecast.breakEven(st(), showId); }, null), spent = { PRINT: 1, PROMO: 1, FOOD: 1, HELPER: 1, FLYER: 1, MOTEL: 1 }, t = [];
      ((ex && ex.lines) || []).forEach(function (l) { if (spent[l.cat]) parts.push((l.label || lower(l.cat)) + ' ' + money(l.amount || 0)); });
      if (parts.length) t.push(word('offer.extrasHead', '', { list: parts.join(', ') }) + '.');
      ((be && be.extras) || []).forEach(function (l) { if (l.k === 'SOUND' && l.guess) t.push(word('offer.extraSound', '', { amount: l.amount }).replace(/^./, function (c) { return c.toUpperCase(); }) + ', not hired yet.'); });
      return t.length ? h('p', { class: 'cb-typed cb-small cb-spent', data: { fk: 'spent' }, text: t.join(' ') }) : null;
    }
    function dealSection(s, v) {
      var d = v.deal || {}, ex = safe(function () { return SB.Money.exposure(s, showId); }, null), t = word('deal.' + (d.shape || 'DOOR') + '.words', lower(d.shape), { amount: d.guarantee || 0, pct: Math.round((d.pct || 0) * 100) }),
          owed = oweNow(s, ex), bills = ex ? Math.max(0, Math.min(8, Math.ceil(owed / 40))) : 0, out = '', i;
      for (i = 0; i < bills; i++) out += K().paper(6 + i * 8, 8 + (i % 2) * 3, 56, 28, { seed: 'eb' + i, stock: '#b9c4a6', rot: -6 + i * 2, sx: 2, sy: 3, burn: 0.3, inner: '<path d="M' + (20 + i * 8) + ' 22h28" stroke="#141413" stroke-opacity=".4" stroke-width="5"/>' });
      if (ex && owed) out += D.marker(money(owed), 80 + bills * 8, 34, 22, { seed: 'ex' });
      return piece('cb-deal', 'manila', [
        h('div', { class: 'cb-dealslip' }, [
          D.art(d.written ? K().path([[4, 24], [26, 4], [32, 10], [10, 30]], { seed: 'pen', sw: 2.4 }) + K().scrawl(6, 32, 36, { seed: 'sig', sw: 1.6 }) : K().heart(20, 18, 22, { seed: 'hs', fill: 'none' }), 46, 38),
          h('p', { class: 'cb-typed', text: t + ', ' + (d.written ? T('show', 'written') : T('show', 'handshake')) })
        ]),
        evenLine(null),
        ex ? h('div', { class: 'cb-iou', role: 'img', aria: { label: T('show', 'exposure') + ': ' + money(owed) } }, [D.art(out, 220, 48),
          h('p', { class: 'cb-typed cb-small', aria: { hidden: 'true' }, text: (ex.lines || []).map(function (l) { return (l.label || lower(l.cat)) + ' ' + money(l.amount || 0); }).join(' / ') })]) : null,
        costNote(ex)
      ], { label: T('show', 'deal') });
    }

    function riders(list, labelKey, played) {
      if (!list || !list.length) return null;
      return piece('cb-riders', 'white', [D.word(T('show', labelKey), 13)].concat(list.map(function (r) {
        var on = r.status === 'PROMISED' || r.status === 'DONE' || !!r.planned, dof = null, needsNote = '', tk;
        /* the post on the day (round 4, G34): ticked only when it will really go up. Until the show is announced it cannot, and the row says so */
        if (r.type === 'DAY_OF_POST') {
          dof = safe(function () { return SB.Jobs.dayOf(st(), showId); }, null);
          if (dof) { on = !!dof.done; if (dof.why === 'NEEDS') needsNote = T('show', 'dayOfNeeds'); }
        }
        /* 1.22: the food is two buttons, each with its price; pressing the one that is on takes it back */
        if (r.type === 'FOOD' && r.opt && r.opt.choices) return h('span', { class: 'cb-foodpair', role: 'group', aria: { label: r.label } }, r.opt.choices.map(function (c) {
          var mine = on && r.opt.chosen === c.key;
          return D.tickThing({ on: mine, disabled: r.status === 'DONE' || (!c.enabled && !mine), fk: 'rd-' + r.id + '-' + c.key, text: c.label, label: c.label + (c.why ? '. ' + c.why : ''),
            onClick: function () { SB.UI.act(function (x) { return SB.Jobs.promise(x, r.id, !mine, c.key); },
              { say: !mine ? T('show', 'foodOn', { what: String(c.label).charAt(0).toLowerCase() + String(c.label).slice(1) }) : T('show', 'foodOff') }); } });
        }));
        tk = D.tickThing({ on: on, disabled: r.status === 'DONE' || !!(dof && !dof.can), fk: 'rd-' + r.id, text: r.label + (r.cost ? ' ' + money(r.cost.lo) : ''),
          label: r.label + (r.cost ? ' (' + money(r.cost.lo) + (r.cost.hi !== r.cost.lo ? '-' + money(r.cost.hi) : '') + ')' : '') + (r.text && played ? '. ' + r.text : '') + (needsNote ? '. ' + needsNote : ''),     // how it went is told after the night, not while the promise still stands
          onClick: function () { SB.UI.act(function (x) { return SB.Jobs.promise(x, r.id, !on); }, { say: T('show', on ? 'riderOff' : 'riderOn', { what: r.label }) }); } });
        return needsNote ? h('span', { class: 'cb-riderwrap' }, [tk, h('span', { class: 'cb-typed cb-small cb-whynot', data: { fk: 'dayof-needs' }, text: needsNote })]) : tk;
      })), { role: 'group', label: T('show', labelKey) });
    }

    function crewRow(s, v, role, labelKey) {
      var list = safe(function () { return SB.People.crew(s, role, showId); }, []), cur = v.show.crew[role], yes = {}, out = {}, said = {}, curName, flag, noMsg = !!canMsg && canMsg.ok === false, anyAsk = false, houseOpt = false, items;
      asksFor(s, showId).forEach(function (a) {
        if (a.kind !== 'CREW' || (a.payload && a.payload.role && a.payload.role !== role)) return;
        if (a.status === 'YES') yes[a.toId] = true;
        else if (a.status === 'QUEUED' || a.status === 'SENT') out[a.toId] = a.status;
        else if (a.status === 'NO' || a.status === 'SILENT') said[a.toId] = true;
      });
      curName = cur ? (cur === 'player' ? T('show', role === 'sound' ? 'soundHouseOn' : 'you') : (s.people[cur] ? (s.people[cur].first || '') : '')) : T('show', 'nobody');
      /* a house or a DIY room with no PA fee: the house PA, or a friend who knows a board, for nothing (design call D2.16) */
      houseOpt = role === 'sound' && safe(function () { var t = SB.Rooms.terms(s, v.show.roomId, showId); return !!v.show.roomId && !(t && t.soundFee > 0); }, false);
      /* nobody on sound yet: the highlighter and "!!" until somebody says yes (security only where the room requires it) */
      if (!cur && (role === 'sound' || (v.security && v.security.required))) {
        flag = T('show', role === 'sound' ? 'noSound' : 'noSecurity2').toUpperCase();
        flag = h('span', { class: 'cb-noflag', role: 'img', aria: { label: flag } }, D.art(D.swipe(0, 16, D.mw(flag, 15) + 34, 20) + D.marker(flag + ' !!', 4, 22, 15, { fill: D.hot() }), D.mw(flag + ' !!', 15) + 14, 32));
      }
      return h('div', { class: 'cb-crewrow', role: 'group', aria: { label: T('show', labelKey) + ': ' + curName }, data: role === 'sound' ? { tut: 'crew-sound', 'tut-ref': showId } : null }, [
        /* who is on it: their photo, the one the people book shows (SB.UI.portrait); nobody yet, a dashed empty frame */
        h('span', { class: 'cb-crewcur' }, [D.word(T('show', labelKey), 13),
          (cur && cur !== 'player' && SB.UI.portrait ? SB.UI.portrait(cur, 56, 44) : null) || D.art('<path d="M3 3h34v34h-34z" fill="none" stroke="#141413" stroke-width="1.6" stroke-dasharray="4 3"/>', 40, 40),
          h('span', { class: 'cb-typed cb-small', text: curName })]),
        flag || null,
        list.length || houseOpt ? D.tabs({ label: T('show', labelKey), items: list.map(function (p) {
          var isOn = cur === p.personId, canPut = !!yes[p.personId], waiting = out[p.personId], lab, asks, tooLate;
          lab = isOn ? T('show', 'on', { name: p.name }) : (canPut ? T('show', 'put', { name: p.name }) : (waiting ? T('show', waiting === 'SENT' ? 'asked' : 'queued', { name: p.name }) :
                (said[p.personId] ? T('show', 'saidNo', { name: p.name }) : (p.busy ? T('show', 'busy', { name: p.name }) : T('show', 'ask', { name: p.name, rate: money(p.rate || 0) })))));
          if (waiting) return { text: String(p.name || '').split(' ')[0] + ' · ' + T('show', waiting === 'SENT' ? 'askedShort' : 'queuedShort'), label: lab, on: false, disabled: true, fk: 'cr-' + role + p.personId,
                                onClick: function () {} };
          asks = !isOn && !canPut && !p.busy;                    // pressing it writes a message: half an hour of tonight
          if (asks) anyAsk = true;
          /* a message goes out tonight and is answered the next day: for tonight's show it can never be answered in time (fix list 1.8) */
          tooLate = asks && v.show.day - s.clock.day < 1;
          return { text: (canPut && !isOn ? '+ ' : '') + String(p.name || '').split(' ')[0] + ' ' + money(p.rate || 0) + (asks && costT(mailH()) ? ' · ' + costT(mailH()) : ''),
                   label: lab + (asks && costT(mailH()) ? ', ' + costT(mailH()).toLowerCase() : '') + (asks && noMsg ? '. ' + whyT(canMsg) : '') + (tooLate ? '. ' + T('bill', 'answerNever') : ''), on: isOn, disabled: isOn || (!canPut && !!p.busy) || (asks && noMsg) || tooLate, no: (asks && noMsg) || tooLate,
                   fk: 'cr-' + role + p.personId, tut: asks ? 'crew-ask' : null, tutRef: asks ? p.personId : null,   // words only, like HOUSE PA beside it
                   onClick: function () {
                     if (canPut) movedAct(function (x) { return SB.Shows.setCrew(x, showId, role, p.personId); });
                     else doAct(function (x) { return SB.Mail.ask(x, 'CREW', p.personId, { showId: showId, role: role, pay: { kind: 'CASH', amount: p.rate || 0 } }); });
                   } };
        }).concat(houseOpt ? [{ text: T('show', 'soundHouse'), label: T('show', 'soundHouseL'), on: cur === 'player', fk: 'cr-sound-house', disabled: cur === 'player',
                                onClick: function () { movedAct(function (x) { return SB.Shows.setCrew(x, showId, 'sound', 'player'); }); } }] : []), size: 12 }) : null,
        houseOpt ? h('p', { class: 'cb-typed cb-small', text: T('show', 'soundHouseNote') }) : null,
        houseOpt && role === 'sound' ? paBet(s) : null,
        anyAsk && noMsg ? h('p', { class: 'cb-typed cb-small cb-whynot', text: whyT(canMsg) }) : null
      ]);
    }

    /* the free house PA is a bet: about one night in five it squeals at the worst moment, and paid sound does not. Not on the guided show. */
    function paBet(s) {
      var r = safe(function () { return SB.Director.paRisk(s, showId); }, null), n, say;
      if (!r || !r.risk || !(r.chance > 0)) return null;
      if (safe(function () { return SB.Tutorial && SB.Tutorial.guiding && SB.Tutorial.guiding(s, showId); }, null)) return null;
      n = Math.max(2, Math.round(1 / r.chance));
      say = T('show', 'paOften', { n: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n) });
      return h('p', { class: 'cb-typed cb-small fs-pabet', role: 'note', data: { fk: 'pa-bet' }, text: T('show', 'paBet', { often: say }) });
    }

    /* security: what the room says (required, recommended, or your call), what it is for, and the cost at a house */
    function securityNote(s, v) {
      var R = v.security, room = v.room ? v.room.name || '' : '', out = [];
      if (!R) return null;
      out.push(R.required ? word('security.required', '', { room: room }) : (R.recommended ? word('security.recommended', '', { why: R.why.map(function (k) { return word('security.why.' + k, lower(k)); }).join(', ') }) : word('security.optional', '')));
      out.push(word('security.what', ''));
      if (!R.required) out.push(word('security.worth', ''));
      if (R.chill) out.push(word('security.chill', ''));
      if (!R.personId) out.push(word('security.none', ''));
      return h('div', { class: 'cb-crewrow' }, [
        h('p', { class: 'cb-typed cb-small', text: out.filter(Boolean).join(' ') }),
        v.show.crew.security ? D.tickThing({ on: false, text: T('show', 'noSecurity'), label: T('show', 'noSecurityL'), fk: 'sec-none', onClick: function () { act(function (x) { return SB.Shows.setCrew(x, showId, 'security', null); }); } }) : null
      ]);
    }
    /* event insurance (fix list 1.22, 1.20): one button with the price on it. Before the room confirms it is only a plan, and the same button takes it back
       for free; once the date is confirmed and it is paid for, it stays, and the row says so. Shown from show two unless the room insists. */
    function insuranceRow(s, v) {
      var I = v.insurance, room = v.room ? v.room.name || '' : '', show = v.show, confirmed = show.status === 'CONFIRMED', bought = I && I.bought > 0, lines, btn = null;
      if (!I || !show.roomId) return null;
      if (!I.required && !rungShows(s, 'insurance')) return null;
      lines = [I.required ? word('insurance.required', '', { room: room }) : word('insurance.optional', ''), word('insurance.what', ''), I.required ? '' : word('insurance.worth', ''),
               bought ? word('insurance.bought', '', { cost: I.bought }) + ' ' + word('insurance.locked', '') : word(confirmed ? 'insurance.costNow' : 'insurance.cost', '', { cost: I.cost })];
      if (!bought && !I.required) {
        btn = I.on ? D.act(word('insurance.drop', '', { cost: I.cost }), word('insurance.drop', '', { cost: I.cost }), 'insure', function () { act(function (x) { return SB.Shows.setInsurance(x, showId, false); }); }, { size: 12 })
                   : D.act(word('insurance.buy', '', { cost: I.cost }), word('insurance.buy', '', { cost: I.cost }), 'insure', function () { movedAct(function (x) { return SB.Shows.setInsurance(x, showId, true); }); }, { size: 12 });
      }
      return h('div', { class: 'cb-crewrow', role: 'group', aria: { label: T('show', 'insurance') } }, [D.word(T('show', 'insurance'), 13), btn,
        h('p', { class: 'cb-typed cb-small', text: lines.filter(Boolean).join(' ') })]);
    }

    function askBand(s, bandId, slot, confirmList, call) {
      var fee = safe(function () { return SB.Bands.fee(s, bandId, showId); }, { pay: 'FREE', amount: 0 }) || { pay: 'FREE', amount: 0 }, r;
      var payload = { showId: showId, pay: fee.pay || 'FREE', fee: fee.amount || 0, wantSlot: slot || 'MIDDLE' };
      if (confirmList) payload.confirmList = true;
      if (call) payload.call = true;
      r = act(function (x) { return SB.Mail.ask(x, 'BAND_PLAY', bandId, payload); });
      if (r && r.ok === false && r.code === 'CONFIRM_LIST') {
        var flags = safe(function () { return SB.Harm.flags(s, bandId); }, null);
        var close = SB.UI.card(h('div', { class: 'sb-confirm cb-confirm' }, [
          h('h2', { text: T('bill', 'listedTitle') }),
          h('p', { class: 'cb-typed', text: (flags && flags.text) || r.why || '' }),
          h('div', { class: 'cb-row' }, [
            D.act(T('bill', 'listedNo'), T('bill', 'listedNo'), 'ls-no', function () { close(); }),
            D.act(T('bill', 'listedGo'), T('bill', 'listedGo'), 'ls-go', function () { close(); askBand(st(), bandId, slot, true, call); })
          ])
        ]), { label: T('bill', 'listedTitle') });
      } else if (!r || r.ok === false) { if (r && (r.code === 'NO_TIME' || r.code === 'BURNT_OUT' || r.code === 'PHASE')) ui.noTime = whyT(r); render(); }
      else {
        ui.noTime = null;
        if (call && r.askId) { var ca = safe(function () { return st().asks[r.askId]; }, null); if (ca && ca.answer && ca.answer.text) SB.UI.toast(ca.answer.text, ca.status === 'YES' ? 'info' : 'no'); }
      }
    }

    mode = safe(function () { var x = st().shows[showId]; return x && LIVE[x.status] ? 'card' : 'show'; }, 'show');
    /* show one: you work the door, as the booker does at most house shows (fix list 1.14); it can be taken off in the crew picker */
    if (mode === 'card') safe(function () {
      var x = st().shows[showId];
      if (DOOR_GAME !== st()) { DOOR_GAME = st(); DOOR_SET = {}; }
      if (x && x.crew && !x.crew.floor && !DOOR_SET[showId] && LIVE[x.status] && !rungShows(st(), 'dealTypes')) { DOOR_SET[showId] = true; act(function (y) { return SB.Shows.setCrew(y, showId, 'floor', 'player'); }); }
    }, null);
    /* a night called on the pinned clock while this page is up: the page asks to be picked up again next evening
       (and lets that go when the night was not called after all: the page is still up) */
    var offNight = typeof document === 'undefined' ? null : SB.UI.on(document, 'sb-callnight', function (e) {
      var at = e && e.detail && e.detail.at, s = st();
      if (!s || mode !== 'card') return;
      if (at === 'before') comeBack(showId, s.clock.day);
      else if (at === 'after' && safe(function () { return SB.UI.route(); }, null) === 'show') backDrop();
    });
    render();
    if (row0) focusOn('details');
    return { update: function () { render(); }, unmount: function () { if (offNight) offNight(); if (SB.NightClock) SB.NightClock.preview(0); if (SB.Audio) SB.Audio.stop(); } };
  }
  /* the old bill route: the same card, opened on the bill (the first open slot, else the first band) */
  function mountBill(root, params) { return mountShow(root, { showId: params && params.showId, row: (params && params.row) || 'bill' }); }

  SB.UI.screen('shows', { rail: 'shows', title: 'ui.shows.title', full: false, mount: mountShows });
  SB.UI.screen('show', { rail: 'shows', title: 'ui.show.title', full: false, mount: mountShow });
  SB.UI.screen('bill', { rail: 'shows', title: 'ui.bill.title', full: false, mount: mountBill });
})(SB);