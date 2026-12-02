/* Scene Booker — js/content/tours.js
 * SB.Content.tours: the words of the tours (design/spec/15-show-flow.md section 14.4, cut down in round 3), read by
 * js/ui/tour.js. A tour is at most three cards (C.TOURS.maxCards). A tour starts the first time one of its parts is on
 * screen, plays the cards whose parts are up, and then the whole tour is seen: it never comes back by itself (PLAY IT in
 * HOW THINGS WORK plays every card again). Nothing comes up in front of the night, the settle or the ratings: their one
 * card (aftershow) plays on the desk once the show is over. One part at a time is ringed in highlighter, with a card in
 * the advice corner: what it is and how you use it (body, 35 words at most), what it costs in time or money (cost, only
 * when it costs something) and why it matters when you book a real show (why). The screen under a card stays live (round
 * 4): nothing here may say the screen is waiting on NEXT, and a press on the ringed part moves the tour on by itself.
 *   order   the tours, in the order HOW THINGS WORK lists them
 *   list    each tour: name, where (the settings line), when (said when it can't be played from settings right now),
 *           go (where PLAY IT takes you: a desk object id, or a route with params), after (optional: a list of selectors,
 *           the tour is not due until one of them is on screen), steps
 *   step    sel (a CSS selector, or a list tried in order: the first one on screen is lit), title, body, cost, why
 * The desk has one tour for its frame (hours, call it a night, the NEXT strip) and one one-card tour for each thing on
 * it (thing-phone, thing-notebook, thing-mat, thing-todo, thing-board, thing-folder): each plays the first time that
 * thing is open on the desk, one for each visit to the desk. The to-do list and the folder have their own tours on the
 * screen, so their desk cards do not come up by themselves (PLAY IT still plays them): one intro, not two.
 * Hours said here follow js/core/config.js (texts and checks half an hour, a repost a quarter hour, the settle's
 * steppers five dollars). Data only.
 */
SB.Content.tours = {
  ui: {
    next: 'NEXT',
    done: 'GOT IT',
    back: 'BACK',
    skip: 'SKIP',                                 // one button (user 2026-12-01); every tour off is in PAUSE
    noMore: 'NO MORE TOURS',
    noMoreSay: 'Turn every tour off. You can turn them back on in PAUSE.',
    nextSay: 'Next part',
    doneSay: 'That’s the last part. Close the tour',
    backSay: 'The part before',
    skipSay: 'Skip the rest of this tour. You can play it again from settings, under how things work',
    cost: 'WHAT IT COSTS',
    why: 'WHY IT MATTERS',
    count: '{n} of {of}',
    label: 'How this works: {name}',
    again: '?',
    againSay: 'How this works: play the tour of this again',
    keys: 'The screen still works while this card is up. Escape skips it. Click the card and the arrow keys go on and back.',
    heading: 'How things work',
    intro: 'Each part explains itself the first time it matters, in three cards at most. Play any of them again here.',
    switchLabel: 'tours',
    switchOn: 'on',
    switchOff: 'off',
    switchHint: 'Off, no tour comes up by itself. PLAY IT below still works.',
    play: 'PLAY IT',
    playSay: 'Play the tour of {name}',
    fresh: 'not seen yet',
    later: 'It will play by itself the next time it’s on screen.',
    turnOn: 'TURN TOURS BACK ON',
    turnOff: 'TURN TOURS OFF',
    turnOnSay: 'Turn the tours back on. Each one comes up by itself again, the first time its part matters',
    turnOffSay: 'Turn every tour off. No tour comes up by itself, and PLAY IT still works',
    stateOn: 'Tours are on.',
    stateOff: 'Tours are off.'
  },

  order: ['desk', 'thing-phone', 'thing-notebook', 'thing-mat', 'thing-todo', 'thing-board', 'thing-folder',
          'phone', 'thread', 'rooms', 'show', 'dates', 'mat', 'todo', 'aftershow', 'feed', 'folder'],

  list: {

    /* ---------------- the desk: the frame ---------------- */
    desk: {
      name: 'The desk',
      where: 'Every part of the screen: stress and cred, pause, the mixtape, the strip, tonight’s hours, calling it a night and your money.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      max: 7,                                       // the whole frame, one card for each part (user 2026-12-01)
      steps: [
        { sel: ['.fr-you'],
          title: 'Stress and cred',
          body: 'Stress is how worn down you are. A packed week pushes it up and a quiet night pulls it down. Cred is how much bands, rooms and regulars trust your shows.',
          why: 'Stressed out, you make mistakes, like the wrong date on a flyer or a short answer to someone who didn’t deserve it. Cred is what gets better bands to say yes.' },
        { sel: ['.dk-pause', '[data-fk="pause"]'],
          title: 'Pause',
          body: 'Stops the game. Saving, loading, the text size, sound and these tours are all in here.',
          why: 'Step away whenever you need to. Nothing moves while it’s paused.' },
        { sel: ['.mb'],
          title: 'The mixtape',
          body: 'Music while you work. Press it for the song, the tape deck’s keys and the volume.',
          why: 'It plays on every screen. If you’d rather work quiet, turn it down here or in PAUSE.' },
        { sel: ['#nightclock'],
          title: 'Tonight’s hours',
          body: 'This is tonight. After a work shift you get four hours, and on a day off you get ten. Every box is an hour, and every press that does something fills some.',
          cost: 'A text takes half an hour, each check on a band takes half an hour, and a flyer run takes an hour and a half.',
          why: 'You have a job and a life. Booking happens after work, never before, so spend tonight on whatever gets the show closer. The SCHEDULE tab on the clock shows which days you work.' },
        { sel: ['#nightclock [data-fk="callnight"]', '#nightclock .ck-call', '#nightclock'],
          title: 'Call it a night',
          body: 'When the hours are gone or there’s nothing left to do tonight, press it. People answer your texts overnight, and the next evening starts with whatever came back.',
          cost: 'You can stay up one more hour, but tomorrow starts more tired.',
          why: 'Nobody answers while you stare at the phone. Calling it a night is how the days move toward the show.' },
        { sel: ['.sy-strip:not(.sy-coach)'],
          title: 'What to do next',
          body: 'This strip always says the next thing to do. On your first show the walkthrough cards show you each press, and this strip keeps the next thing in the corner.',
          why: 'Booking is a lot of small things due on different days. When you lose the thread, look here first.' },
        { sel: ['.fr-cash'],
          title: 'Your money',
          body: 'The cash you have. Press it to see where it went and what you still owe. Show money is kept apart from your own.',
          why: 'Nobody gets paid until the end of the night, so know what you can cover before you promise it.' }
      ]
    },

    /* ---------------- the desk: one card for each thing, the first time it is open ---------------- */
    'thing-phone': {
      name: 'The phone on the desk',
      where: 'The phone, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="phone"]:not(.is-locked)', '.dk-hit[data-obj="phone"]'],
          title: 'The phone',
          body: 'Bands asking for dates, rooms answering, locals saying yes or no. You look into bands here, ask rooms about nights and read the feed. The number on it is how many messages need you.',
          why: 'Almost every show starts with a text. Answer a band inside a day or two or they find somebody else.' }
      ]
    },
    'thing-notebook': {
      name: 'The notebook on the desk',
      where: 'The notebook, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="notebook"]:not(.is-locked)', '.dk-hit[data-obj="notebook"]'],
          title: 'The notebook',
          body: 'Your shows live here: the bill, the asks to the locals and the math. DATES has the whole month, and WHAT YOU KNOW keeps what you learn about crowds, bands and rooms.',
          why: 'Writing it down is the job. Booking from memory is how two bands get told the same night.' }
      ]
    },
    'thing-mat': {
      name: 'The craft mat on the desk',
      where: 'The craft mat, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="paper"]:not(.is-locked)', '.dk-hit[data-obj="paper"]'],
          title: 'The craft mat',
          body: 'Where you paste up the flyer: words, cut-out pictures, paper and ink. A checklist beside the sheet says which facts still have to go on it.',
          why: 'A flyer missing the date, the room or the price loses people. A good one gets passed around and pinned up.' }
      ]
    },
    'thing-todo': {
      name: 'The to-do list on the desk',
      where: 'The to-do list, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="tonight"]:not(.is-locked)', '.dk-hit[data-obj="tonight"]'],
          title: 'The to-do list',
          body: 'What to do with tonight’s hours. The jobs for your shows come first, each with the day it’s due. Under them are things for yourself, like going to a show or resting.',
          why: 'Getting the word out runs on a calendar. A post the night before reaches far fewer people than a flyer run a week out.' }
      ]
    },
    'thing-board': {
      name: 'The flyer board',
      where: 'The flyer board, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="wall"]:not(.is-locked)', '.dk-hit[data-obj="wall"]'],
          title: 'The flyer board',
          body: 'Every show you have coming up. The flyer goes up once it’s printed; until then a card says the night and the band. Press it for the list of shows.',
          why: 'One look tells you what’s coming and which shows still need a flyer.' }
      ]
    },
    'thing-folder': {
      name: 'The manila folder on the desk',
      where: 'The manila folder, the first time it’s open.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="drawer"]:not(.is-locked)', '.dk-hit[data-obj="drawer"]'],
          title: 'The manila folder',
          body: 'Every show you’ve played, with its flyer, the numbers and where the money went. The lessons you kept from the feed and the patches you’ve earned are in here too.',
          why: 'Your last show is the best guide to the next one. Look back before you guess a crowd.' }
      ]
    },

    /* ---------------- the phone ---------------- */
    phone: {
      name: 'The phone',
      where: 'Your messages, who needs an answer, and the two tabs.',
      when: 'Pick up the phone and it plays.',
      go: { obj: 'phone', route: 'inbox' },
      steps: [
        { sel: ['.ph-hero-need'],
          title: 'Who needs you',
          body: 'This is how many people are waiting on an answer from you. Press it to see only them, and press it again to see everything.',
          why: 'A band asking about a date is usually asking three bookers at once. The one who answers first usually gets the show.' },
        { sel: ['[data-tut="req-row"]', '.ph-row'],
          title: 'A message',
          body: 'Each row is one band, room or person. A band asking for a date shows what they asked. Open it to read the whole thing and look into them.',
          cost: 'Reading is free. Every text you send back is half an hour of tonight.',
          why: 'Read the whole ask. Their nights, what they want paid and how far they’re driving decide whether it can work here.' },
        { sel: ['.fp-panes', '[data-tut="tab-messages"]'],
          title: 'Messages and the feed',
          body: 'MESSAGES is where the booking happens. THE FEED is what people post about shows, yours and everybody else’s. A dot on it means there are new posts.',
          why: 'The feed is where you hear how your show really went, from the people who paid to get in.' }
      ]
    },

    thread: {
      name: 'A band’s page',
      where: 'What a band is asking, looking into them, and the buttons at the bottom.',
      when: 'Open a band’s message on the phone and it plays.',
      go: { obj: 'phone', route: 'inbox' },
      steps: [
        { sel: ['.ph-hero', '.ph-page', '.ph-thread'],
          title: 'What they’re asking',
          body: 'Who they are, where they’re from, the nights they can play and what they want paid. Read the ask before you press anything.',
          why: 'Their nights and their ask decide which rooms make sense. A band wanting two hundred dollars doesn’t fit a basement that holds forty.' },
        { sel: ['[data-tut="vet"]', '.fp-vet', '[data-tut="vet-LISTEN"]', '[data-tut="vet-PAGE"]', '[data-tut="vet-AROUND"]', '.fp-check-go'],
          title: 'Look into them',
          body: 'Every band gets looked into before you book them. LISTEN puts their record on, LOOK AT THEIR PAGE goes through their posts, and ASK AROUND texts people who booked them. That answer comes tomorrow.',
          cost: 'Each check is half an hour of tonight.',
          why: 'Ask around every time. It’s how you keep somebody dangerous out of your room and away from the people who trust your shows.' },
        { sel: ['.fp-dock', '.ph-dock'],
          title: 'Your answer',
          body: 'The buttons at the bottom are what you can do next: find a room, tell them it’s on, open the notebook or pass. They change as the booking moves along.',
          cost: 'Every text is half an hour of tonight.',
          why: 'Passing is fine. A kind no today keeps the door open for their next tour. Leaving them hanging doesn’t.' }
      ]
    },

    rooms: {
      name: 'The room list',
      where: 'How big a room is, what it costs, asking about nights and waiting for an offer.',
      when: 'Press FIND A ROOM on a band’s page and it plays.',
      go: { obj: 'phone', route: 'inbox' },
      steps: [
        { sel: ['.fp-room-meta'],
          title: 'Size and cost',
          body: 'How many people it holds, and what it costs: a flat rent, a cut of the door or nothing at all. Sound and a door person can be extra.',
          cost: 'What the room takes comes out at the end of the night, before the bands get paid.',
          why: 'A half-empty room feels dead and a packed one feels like an event. Forty people in a basement beats forty in a hall.' },
        { sel: ['[data-tut="room-ask"]', '.fp-ask'],
          title: 'Asking about the nights',
          body: 'Sends the room the nights you picked. They answer overnight or in a couple of days. If they offer a night and you take it, the night is yours.',
          cost: 'Half an hour of tonight.',
          why: 'A yes is a yes. Once you take the night, tell the band right away so they can route the rest of the tour.' },
        { sel: ['[data-tut="offer"]', '.fp-waiting'],
          title: 'Waiting, and offers',
          body: 'While a room thinks it over, you see who you’re waiting on. When it answers, its offer shows here with the nights it can do. An offer holds about three days.',
          why: 'A room that hears nothing back gives the night to somebody else.' }
      ]
    },

    /* ---------------- the notebook ---------------- */
    show: {
      name: 'A show’s page',
      where: 'The roster, the bill and the math.',
      when: 'Open a show in the notebook and it plays.',
      go: { obj: 'notebook', route: 'shows' },
      steps: [
        { sel: ['[data-tut="roster-band"]', '.fs-roster'],
          title: 'The roster',
          body: 'Every band you could put on. A sticker shows the kind of music, about how many people they pull, what they want paid, and any warning you should read first.',
          why: 'The pull is a guess from what you know. A band you’ve seen play is guessed better than one you’ve only read about.' },
        { sel: ['.fs-slots', '[data-tut="bill-slot"]'],
          title: 'The bill',
          body: 'Drop bands into the slots and use the arrows to set the order. The touring band usually plays second to last and the local who draws the most plays last.',
          why: 'Order is a favor. The local who brings the most people keeps the room full for the touring band if they play after them.' },
        { sel: ['.fs-math'],
          title: 'The math',
          body: 'What each choice does to the night: how the bands sound together, the room, the order. Up arrows help and down arrows hurt. It also shows what’s owed and what you have.',
          why: 'This is where you catch a bad pairing, before the asks go out and long before the door.' }
      ]
    },

    dates: {
      name: 'The notebook’s dates',
      where: 'The month, the days things are due, work nights and days off.',
      when: 'Open DATES in the notebook and it plays.',
      go: { route: 'notebook', params: { tab: 'dates' } },
      steps: [
        { sel: ['[data-tut="dates-month"]', '.nb-dates', '[data-tut="nb-tab"][data-tut-ref="dates"]'],
          title: 'The month',
          body: 'One month on a page. It’s for reading, not doing. The jobs themselves are done from the to-do list.',
          why: 'Seeing the month keeps you from booking two shows the same weekend, or a show the night after a double shift.' },
        { sel: ['[data-tut="dates-due"]'],
          title: 'Due days',
          body: 'The days things are due: the flyer, the posts, the flyer run. Each one is the last good day to do it.',
          why: 'Getting the word out runs on lead time. A job done late still helps, but it reaches fewer people.' },
        { sel: ['[data-tut="dates-off"]'],
          title: 'Work nights and days off',
          body: 'A work night gives you four hours and a day off gives you ten. The nights your phone is off are crossed out.',
          why: 'Save the big jobs, like a flyer run, for a day off.' }
      ]
    },

    /* ---------------- the craft mat ---------------- */
    mat: {
      name: 'The craft mat',
      where: 'The tray and the sheet, the checklist and LAY IT OUT FOR ME.',
      when: 'Pick up the craft mat once a show has its bill and it plays.',
      go: { obj: 'paper', route: 'flyerdesk' },
      steps: [
        { sel: ['[data-tut="paste-tray"]', '.pu-tray', '[data-tut="paste-sheet"]', '.pu-sheet'],
          title: 'The tray and the sheet',
          body: 'The tray holds everything you can put on the flyer: words, cut-out pictures, tape, paper and ink. Drag a piece onto the sheet, drag it to move it, and press it to work on it.',
          why: 'People read a flyer from across the room for two seconds. The bands and the date should be the biggest things on it.' },
        { sel: ['[data-tut="checklist"]', '.pu-check'],
          title: 'The checklist',
          body: 'The facts this flyer still needs: the bands, the date, the room, the price, doors and ages. A tick means it’s on the sheet.',
          why: 'Every missing fact costs you people. Leave off the address and half the town never finds the house.' },
        { sel: ['[data-tut="layout-auto"]', '.pu-auto'],
          title: 'Lay it out',
          body: 'Puts everything on the checklist onto the sheet in a plain layout, so you can fix it up by hand after.',
          why: 'A plain flyer with every fact beats a beautiful one with the date missing.' }
      ]
    },

    /* ---------------- the to-do list ---------------- */
    todo: {
      name: 'The to-do list',
      where: 'A job for a show, the day it’s due and things for yourself.',
      when: 'Open the to-do list on the desk and it plays.',
      go: { todo: true, route: 'desk' },
      steps: [
        { sel: ['[data-tut="todo-job"]', '.td-job'],
          title: 'A job for the show',
          body: 'Each row is one way of getting the word out for a show: a post, a flyer run, a listing in the zine, a spot on the radio.',
          why: 'No one thing fills a room. It’s the posts, the flyers and people telling their friends, stacked up.' },
        { sel: ['.td-by'],
          title: 'The day it’s due',
          body: 'The last good day to do it. LATE means the best window has passed. It still helps, just less.',
          why: 'Lead time is everything. A zine needs about two weeks, the radio about five days, and a post works the week of.' },
        { sel: ['[data-tut="todo-activity"]', '.ev-item'],
          title: 'Things for yourself',
          body: 'Going to someone else’s show, practicing, resting, seeing friends. Each one takes hours and gives something back, like less stress, more cred or new people who know you.',
          why: 'Go to other people’s shows and they come to yours. Rest, or you burn out.' }
      ]
    },

    /* ---------------- after a show: nothing in front of the door, the settle or the ratings ----------------
     * The night, the settle and the ratings have no tour of their own. One card comes at the end, on the desk, once the
     * show is over and the player is back (design/playtest/round3/build-calls.md, Tours). It lights the manila folder,
     * where every played show ends up. */
    aftershow: {
      name: 'After a show',
      where: 'The door, the settle and the ratings, in one card. It plays on the desk once a show is over.',
      when: 'Go back to the desk and it plays.',
      go: { route: 'desk' },
      steps: [
        { sel: ['.dk-hit[data-obj="drawer"]:not(.is-locked)', '.dk-hit[data-obj="drawer"]'],
          title: 'After a show',
          body: 'The clicker counts the door and the cash box holds what it took. You pay everybody out of it, then a few screens say how the night went and the feed shows what people posted.',
          why: 'Every show ends up in the manila folder. Look back at it before you guess your next crowd.' }
      ]
    },

    feed: {
      name: 'The feed',
      where: 'A post, KEEP THIS and REPOST.',
      when: 'Open THE FEED on the phone once people have posted, and it plays. It never comes up in front of the feed that follows a show.',
      go: { obj: 'phone', route: 'inbox', params: { tab: 'feed' } },
      steps: [
        { sel: ['[data-tut="feed-post"]'],
          title: 'A post',
          body: 'What people said about your shows, in their own words. A post with a paper clip on it teaches something about booking. Press one to open it.',
          why: 'The scene tells you what you got wrong, if you listen.' },
        { sel: ['[data-tut="feed-file"]'],
          title: 'Keep this',
          body: 'Files the lesson in the manila folder, under the part of booking it belongs to.',
          why: 'You’ll forget it by the next show. The folder won’t.' },
        { sel: ['[data-tut="feed-repost"]'],
          title: 'Repost',
          body: 'Shares a post about your show. A few more people follow you, and your next show reaches a little further.',
          cost: 'A quarter of an hour of tonight.',
          why: 'People trust what somebody else said about your show more than anything you say yourself.' }
      ]
    },

    /* ---------------- the manila folder ---------------- */
    folder: {
      name: 'The manila folder',
      where: 'Your played shows, the lessons you kept and the patches.',
      when: 'Pick up the folder and it plays.',
      go: { obj: 'drawer', route: 'files' },
      steps: [
        { sel: ['.fl-tabs', '[data-tut="fold-tab"]'],
          title: 'Three tabs',
          body: 'SHOWS, LESSONS and PATCHES. Everything that came out of the shows you played ends up in one of them.',
          why: 'This is your own record of the scene. Nobody else is keeping it for you.' },
        { sel: ['.fl-row'],
          title: 'A played show',
          body: 'Its flyer, how many came, what the door took and the verdict. Press it for the whole record and where the money went.',
          why: 'Before you guess a crowd, find the last show like it and look at what really happened.' },
        { sel: ['[data-tut="fold-tab"][data-tut-ref="patches"]', '.fl-tab:nth-child(3)'],
          title: 'Patches',
          body: 'The patches on your jacket and what earns the ones you don’t have yet.',
          why: 'They mark the things a good booker does. The outlines show you what to try next.' }
      ]
    }
  }
};
