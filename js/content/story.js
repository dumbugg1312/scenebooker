/* Scene Booker — content/story.js   (role WRITER)
 * Act I in words: the first-show walkthrough (Dana's texts), the chapter cutscenes, Dana's desk-drops, the bad-month drops,
 * the chapter list and the patch cards. Shape and ids: design/spec/09a-build-contract.md. Beats: 09-tutorial-story-patches.md.
 * Voice: design/story.md section 1 and 1.2a. People talk in ordinary full sentences, no clipped lines or tidy morals.
 * Data only: one assignment, no functions.
 *
 * Slots everywhere: outgoing, bookingName, town, bigCity, sound, host, room, curfew.
 * Per-item slots (the engine fills them; an empty slot renders as nothing):
 *   tutorial.*            touring (the touring band), touringHome (where they're from), local (the big local draw),
 *                         kids (the kids' band that opens), date ("Feb 14"), dow ("Saturday"), soundRate (number),
 *                         sender (the name on the touring band's message, as the phone lists it)
 *                         alt, altKids: the other band the friend names for who closes and for who opens (the two-option
 *                         lines, `two`). Once the player drafts either band, local and kids are the ones they drafted.
 *   tutorial.calls.*      friend, pick (the option the friend said), other (the one they did not), n (people, or dollars
 *                         for sound), person (the sound person)
 *                         A step may have `stages`: one more text for what to do right now inside the step
 *                         (the engine picks the stage; SB.Tutorial.current(state).stage).
 *   GOING_AWAY_open       band1 (the young local band, opens), band2 (the touring band, second to last), band2Home,
 *                         band3 (the big local draw, last). These three names are also `who` values in that scene.
 *   DOORS_AT_8_close      paid (number paid at the door)
 *   OUT_OF_STATE_*        touring, touringHome
 *   THIN_open             paid
 *   FACES_open            regular (a regular's name)
 *   ASK_FOR_YOU_open      band (the band that wrote), referrer (the band that told them)
 *   POSTCARD_open         local (the band you might send)
 *   SWAP_open             peer (the other booker), peerTown, band (their band), local (yours)
 *   YOUR_BAND_open        band
 *   LAST_CALL_*           newRoom (close only); flags SOLD | POLICE | BEHAVIOR, one set, the reason the room closed
 *   ALL_AGES_*            newRoom (the all-ages room); close: flag kept (it lasted the year), else one of SOLD | POLICE | BEHAVIOR
 *   ROOM_GONE             flags SOLD | POLICE | BEHAVIOR as for LAST_CALL
 * Every cause-flagged pick also has an unguarded option, which renders when no flag is set.
 */
SB.Content.story = {

  tutorial: {
    /* Spec 14 "Text budget": every line {outgoing} sends during the walkthrough (a stage line, a nudge, a wrong line,
     * the clock lesson) is 25 words at most and says one thing. The phone and the strip show one line at a time: the
     * stage's own (`stages.*`), else the nudge or the wrong line. A step's `text` is the longer why-it-works, folded under
     * a "why?" on that line (js/ui/story.js), with `where` (the map of the whole show) under it. Never pushed. */
    intro: "Okay, you've got a show to book. I'll text you through this first one, and after that you're on your own, because I won't be here.",
    /* Staying up, the first time the hours run out with something still to do tonight (stage OUT). The choice is the player's. */
    stayUp: "You're out of hours. You can stay up one more, but tomorrow starts a little tired. Calling it a night is fine too.",
    skip: {
      label: "I've done this before",
      line: "Okay, then I'll leave you alone. You know where the tin is. Call me if the room falls through or something, I'll still pick up."
    },
    /* the map of the whole show under each step's "why?", the part you're on in capitals (spec 15, the order a show goes) */
    where: {
      TIME: "Where you are: the clock, before any of it: touring band > venue > locals > flyer > word out > show.",
      REQUEST: "Where you are: TOURING BAND > venue > locals > flyer > word out > show.",
      VET: "Where you are: TOURING BAND > venue > locals > flyer > word out > show.",
      ROOM: "Where you are: touring band > VENUE > locals > flyer > word out > show.",
      TAKE: "Where you are: touring band > VENUE > locals > flyer > word out > show.",
      DRAFT: "Where you are: touring band > venue > LOCALS > flyer > word out > show.",
      ASKS: "Where you are: touring band > venue > LOCALS > flyer > word out > show.",
      FLYER: "Where you are: touring band > venue > locals > FLYER > word out > show.",
      WORD: "Where you are: touring band > venue > locals > flyer > WORD OUT > show.",
      WAIT: "Where you are: touring band > venue > locals > flyer > word out > SHOW.",
      DOOR: "Where you are: touring band > venue > locals > flyer > word out > SHOW.",
      SETTLE: "Where you are: touring band > venue > locals > flyer > word out > SHOW.",
      RATINGS: "Where you are: past the whole map, looking back at how it went.",
      FEED: "Where you are: past the whole map, reading what people said.",
      FILES: "Where you are: past the whole map, at your notes for next time."
    },
    /* One step at a time (spec 15 section 12). Each step: `text`, the why under the line's "why?"; `nudge`, the "you there?"
     * after two idle days; `wrong` when a mistake is likely; `stages`, the one line for what to do right now. Every line is
     * 25 words at most. '<stage>_OFF' is said in place of the stage's line on the first day off (the ten hours). */
    steps: {
      TIME: {
        text: "Booking is mostly waiting on people and finding the hours to do your part. The clock shows both, and the show date keeps coming.",
        stages: {
          B1: "Look at the clock down here. You play one night at a time, after work, and everything you do costs time.",
          /* names both ways out of the lesson (round 4, G3): GOT IT, or calling the night (SB.Week.endNight tells SB.Tutorial) */
          B2: "Work nights are four hours and days off are ten. Bands answer overnight, so send things early. Press GOT IT, or call it a night."
        }
      },
      REQUEST: {
        text: "Most shows start with a band asking you for a night. {touring} are from {touringHome}, and a week out is enough time.",
        nudge: "hey, you there? {touring} wrote you about {dow}. pick up the phone and read it",
        stages: {
          READ: "{touring} wrote you asking for {dow}, {date}. Pick up the phone and open their message."
        }
      },
      VET: {
        text: "Look into every band, every time, even the nice ones. One bad band can hurt the people who trust your shows.",
        nudge: "did you finish looking into {touring}? listen, check their page, and ask around before you text any rooms",
        stages: {
          LISTEN: "Before you say anything back, listen to {touring}. You should know what you're putting your name on.",
          PAGE: "Now look at their page and their old flyers. You're checking how they talk about people, not only where they've played.",
          AROUND: "Ask around about {touring}. Somebody in {touringHome} knows them and will tell you straight. The answer comes in the morning.",
          WAIT: "The answer comes in the morning. Use your hours on the to-do list, or call it a night."
        }
      },
      ROOM: {
        text: "Get the room before you tell a band yes. Bars and clubs post a calendar you can read. With a house, you text the person.",
        nudge: "still no room? text {host} about {dow} before you tell {touring} anything",
        stages: {
          ASK: "They came back clean. Text {host} and ask if {room} is free {dow}, since a house has no calendar.",
          WAIT: "{host} hasn't answered yet. There's nothing else to do for the show tonight, so call it a night."
        }
      },
      TAKE: {
        text: "Once the room says yes, tell the band right away. Then you're done hitting people up for now, and the rest happens in the notebook.",
        nudge: "{host} said yes. take the night and tell {touring} before somebody else grabs it",
        nudges: { TELL: "the night's yours. tell {touring} it's on before they book somewhere else" },
        stages: {
          TAKE: "{host} says {dow} is open. Take it. When the room says yes, the night is yours, no more back and forth.",
          TELL: "The night's yours. Now tell {touring} it's on. Send their own ask as the deal, it's a fair one.",
          HELD: "{host} is keeping {dow} for you until you have what they asked for. It's booked once you do, so call it a night."
        }
      },
      DRAFT: {
        text: "Build the bill before you ask anybody. The usual order is smaller locals first, the touring band second to last and the biggest local closing.",
        nudge: "how's the bill? {kids} first, {touring} second to last, {local} closing, in your notebook",
        wrong: "That order sends half the room home early. Play {kids}, then {touring}, then {local}.",
        wrongSHORT: "Three bands make a night. With two, people show up late and leave early. Put a third band on the bill next time.",
        stages: {
          DRAFT: "In your notebook, put {kids} first, {touring} second to last and {local} closing, the usual order.",
          ORDER: "Fix the order: smaller local first, {touring} second to last, biggest local closing. Moving bands costs nothing."
        },
        /* The friend's calls (bigger moves B4): where two bands could do it, the stage's line names both and says which one
         * the friend would ask, as an opinion. Said in place of the DRAFT line while neither band is on the bill
         * (SB.Tutorial.current(state).two). Either band works, and once in a while the friend's pick is the slightly
         * weaker one. 25 words at most, like every line here, and each band is named once so two long names still fit. */
        two: {
          OPEN: "I'd have {kids} open, because their friends show up early. {altKids} would work too, so it's your call.",
          CLOSE: "I'd have {local} close, since their people come out any night. {alt} would work too, so it's your call."
        }
      },
      ASKS: {
        text: "Ask the locals once the bill makes sense. Checking their schedule first saves you an ask on a band that's already busy.",
        nudge: "did you ask {local} and {kids} yet? and somebody still has to run sound",
        nudges: { SOUND: "the bands are asked. somebody still has to run sound, so text {sound}" },
        stages: {
          LOCAL: "Ask {local} to close. People come out for them any night, and they're happy with a cut of the door.",
          KIDS: "Ask {kids} to open. Their friends come early, so the room's already full for {touring}.",
          BAND: "Ask the rest of the bill. Every band you put on the page has to say yes before the flyer goes up.",
          SOUND: "Somebody has to bring the PA and run it. Text {sound}. It's {soundRate:money} a night, and {sound} has never missed a show.",
          WAIT: "Everybody's asked. Answers come tomorrow or the day after, so call it a night."
        },
        /* the two-option forms (see DRAFT.two). LOCAL and KIDS are said when neither band of the call is on the bill yet.
         * SOUND is the friend leaning to the paid person, SOUND_PA to the house PA. */
        two: {
          LOCAL: "I'd ask {local} to close, but {alt} would too. Either one is happy with a cut of the door.",
          KIDS: "I'd ask {kids} to open, but {altKids} would too. Either one brings friends who come early.",
          SOUND: "You can pay {sound} {soundRate:money} for sound, or use the house PA for nothing. I'd pay {sound}, because it sounds better.",
          SOUND_PA: "You can pay {sound} {soundRate:money} for sound, or use the house PA for nothing. In a room this small I'd use the PA."
        },
        /* the nudge for a stage with two options: it pushes neither one */
        twoNudges: { SOUND: "the bands are asked. somebody still has to run sound, so text {sound} or put the house PA on it" }
      },
      FLYER: {
        text: "A flyer needs the bands, where {touring} are from, the room, the date, doors, music and price. Leave one off and fewer people come.",
        nudge: "everybody said yes. make the flyer tonight if you can, it's what gets people to come",
        wrong: "That flyer left something off, so a few people didn't come or came late. It still worked. Check the list beside the sheet next time.",
        wrongNONE: "That show went up without a flyer, so the only people who came were the ones who heard. Make one first next time.",
        stages: {
          NAME: "Every flyer says who's putting it on. Open the craft mat and give your shows a name.",
          MAKE: "Everybody said yes, so make the flyer. The list beside the sheet ticks off each thing it needs as you put it on.",
          PRINT: "That looks right. Print it tonight, because every other way of getting the word out waits on the flyer.",
          WAIT: "The flyer's laid out. There's no time left to print it tonight, so call it a night and print it tomorrow."
        }
      },
      WORD: {
        text: "Tick the ways to spread the flyer, and each goes on your to-do. The earlier people hear, the more of them keep the night free.",
        nudge: "the flyer won't do anything sitting on your desk. get the word out early, people make plans",
        stages: {
          PICK: "These are the ways to spread the flyer. The ones that fit this show are ticked, so untick any you won't do, then press DONE.",
          /* the same step while that sheet is not on screen: say how to open it, never "press DONE" at nothing */
          PICK_SHUT: "The flyer's made. Open the to-do list and press HOW YOU GET THE WORD OUT to pick the ways to spread it.",
          FIRST: "Open the to-do list and get the word out early, because people make plans. Do whatever's due soonest tonight.",
          MORE: "Do one more tonight if it fits. Every job says how long it takes and the day it should be done by.",
          FOR_YOU: "That's the show taken care of for tonight. If you've got hours left, pick something for yourself off the list.",
          WAIT: "That's all the hours you've got tonight. The rest of the word can go out on other nights, so call it a night.",
          FIRST_OFF: "It's your day off, so you've got ten hours. Get the word out first, then the rest of the night is yours.",
          MORE_OFF: "It's your day off, so you've got ten hours. Do one more job for the show, then the night is yours."
        }
      },
      WAIT: {
        text: "Answer the bands that write you while you wait, even if the answer's no. The DATES page in your notebook counts the nights left.",
        nudge: "you've still got mail you haven't answered. even a no is better than nothing",
        stages: {
          JOBS: "There's still word to get out, and it fits tonight. Open the to-do list and do what's due soonest.",
          PLAY: "Nothing's left to book yet. Use the evening on the to-do list, or skip ahead on the clock or call it a night.",
          /* the same stage when the clock has no skip button tonight (something is still open or on its way) */
          PLAY_CALL: "Nothing's left to book yet. Use the evening on the to-do list, or call it a night.",
          PLAY_OFF: "You've got ten hours today. Answer any mail that came in, and use the rest on the to-do list.",
          EVE: "The show's tomorrow. Do whatever's still open tonight, then call it a night."
        }
      },
      DOOR: {
        text: "Working the door is the booker's job at most house shows. Stamp hands, count the money twice, and don't let all your friends in free.",
        nudge: "it's time to open the doors. grab the tin and the stamp",
        stages: {
          PLAY: "Do whatever's still open tonight, then call it a night. The show is {dow}.",
          OPEN: "It's show night. Press GO TO THE SHOW on the clock, then open the doors.",
          DOOR: "You're the door. Count everybody who comes in, because that count is what everybody gets paid from."
        }
      },
      SETTLE: {
        text: "Everybody gets paid out of the door at the end of the night. {touring} go before the locals because they drive tomorrow.",
        nudge: "pay everybody before they load out. {touring} have to drive tomorrow",
        stages: {
          SETTLE: "It's all in the envelope. Pay the room, {sound} and {touring} what you agreed, then decide what each local gets."
        },
        /* the same line when the house PA ran the sound and nobody is paid for it */
        two: {
          SETTLE_PA: "It's all in the envelope. Pay the room and {touring} what you agreed, then decide what each local gets."
        },
        /* one line for each part of the envelope, in the order it is paid (SB.Tutorial.payout): who, and why then */
        tabs: {
          ROOM: "Pay {room} first. A room that gets paid on the night says yes the next time you ask.",
          SOUND: "Then {sound}, who carried the PA in and ran it all night.",
          TOURING: "Then {touring}. They drive tomorrow, and the door money is their gas.",
          LOCALS: "Then the locals. Give them what they expected if you can, because they remember who paid them.",
          YOU: "Whatever's left in the envelope is yours. It's usually not much, and that's normal."
        }
      },
      RATINGS: {
        text: "Every show teaches you something. These screens say which part of the booking got you people and which part cost you some.",
        stages: {
          READ: "Read through how it went. Nobody grades you here, it just shows what helped and what to change next time."
        }
      },
      FEED: {
        text: "People talk after a show. When somebody's post has a lesson in it, tap it and it gets filed with the rest of your notes.",
        nudge: "people are posting about your show. go read a few on the phone",
        stages: {
          TAP: "Here's what people posted about the show. Tap a post that says something useful, and it goes in your notes."
        }
      },
      FILES: {
        text: "The folder keeps every lesson you've filed. When a show goes sideways, look there before you book the next one.",
        stages: {
          OPEN: "Everything you filed goes in the manila folder on the desk. Open it and have a look, and that's the whole show."
        }
      }
    },
    /* What finishes "You still haven't ..." when CALL IT A NIGHT is pressed with tonight's step undone (SB.Tutorial.undone;
     * js/ui/nightclock.js). Only the stages where there is something to do tonight. */
    undone: {
      REQUEST_READ: "read what {touring} wrote you",
      VET_LISTEN: "listened to {touring}",
      VET_PAGE: "looked at {touring}'s page",
      VET_AROUND: "asked around about {touring}",
      ROOM_ASK: "asked {host} about {dow} at {room}",
      TAKE_TAKE: "taken the night {host} offered you",
      TAKE_TELL: "told {touring} the show is on",
      DRAFT_DRAFT: "put the bill together in the notebook",
      DRAFT_ORDER: "put the bill in order",
      ASKS_LOCAL: "asked {local} to close",
      ASKS_KIDS: "asked {kids} to open",
      ASKS_BAND: "asked the rest of the bill",
      ASKS_SOUND: "asked {sound} about running sound",
      /* the same when the house PA is the other way to do it */
      ASKS_SOUND_TWO: "sorted out who runs sound",
      FLYER_NAME: "made the flyer",
      FLYER_MAKE: "made the flyer",
      FLYER_PRINT: "printed the flyer",
      WORD_FIRST: "done tonight's job for getting the word out",
      WORD_MORE: "done tonight's job for getting the word out",
      WAIT_JOBS: "done tonight's job for getting the word out"
    },
    /* The one line on a greyed desk object during the walkthrough (SB.Tutorial.deskWhy): when it opens, and what to press
     * to open it (round 4, Q2: a lock names its key). `later` is for everything that comes out after the first show. */
    deskWhy: {
      phone: "Opens when you press GOT IT on the clock note, or when you call it a night.",
      notebook: "Opens once a room has said yes and you've told the band it's on. Both happen on the phone.",
      paper: "Opens once every band on the bill has said yes. You ask them in the notebook.",
      tonight: "Opens once you've started looking into the band. Open their message on the phone.",
      drawer: "Opens after your first show, once you keep a lesson from the feed or the ratings.",
      later: "Comes out after your first show."
    },
    /* The friend's calls, named on the first rating screen after the guided show (SB.Ratings.build(...).calls; bigger
     * moves B4). One sentence or two for each call: what {friend} said, what you did, and what the other option would have
     * done, in people (who closes, who opens) or in dollars (sound). {pick} is the option the friend said, {other} the
     * one they did not. SAID: you did what they said. OTHER: you took the other option. GOOD: the one you took was the
     * better one. OFF: the one you did not take was a little better. SAME: no real difference (a gap of one or two
     * people, or under five dollars). NEITHER: you did something else. Sound has each case twice, for the friend leaning
     * to the house PA (PA_) and to the paid person (PERSON_). No moral on the end of any of them. */
    calls: {
      housePa: "the house PA",
      CLOSER: {
        SAID_GOOD: "{friend} said to ask {pick} to close, and you did. {other} would have brought about {n} fewer people.",
        SAID_OFF: "{friend} said to ask {pick} to close. {other} would have brought about {n} more people.",
        OTHER_GOOD: "{friend} said to ask {pick} to close. You asked {other}, and that brought about {n} more people.",
        OTHER_OFF: "{friend} said to ask {pick} to close. You asked {other}, and {pick} would have brought about {n} more people.",
        SAID_SAME: "{friend} said to ask {pick} to close, and you did. {other} would have brought about the same crowd.",
        OTHER_SAME: "{friend} said to ask {pick} to close and you asked {other}. Either one would have brought about the same crowd.",
        NEITHER: "{friend} said to ask {pick} to close. You went with somebody else, so there's nothing to compare it to."
      },
      OPENER: {
        SAID_GOOD: "{friend} said to ask {pick} to open, and you did. {other} would have brought about {n} fewer people.",
        SAID_OFF: "{friend} said to ask {pick} to open. {other} would have brought about {n} more people.",
        OTHER_GOOD: "{friend} said to ask {pick} to open. You asked {other}, and that brought about {n} more people.",
        OTHER_OFF: "{friend} said to ask {pick} to open. You asked {other}, and {pick} would have brought about {n} more people.",
        SAID_SAME: "{friend} said to ask {pick} to open, and you did. {other} would have brought about the same crowd.",
        OTHER_SAME: "{friend} said to ask {pick} to open and you asked {other}. Either one would have brought about the same crowd.",
        NEITHER: "{friend} said to ask {pick} to open. You went with somebody else, so there's nothing to compare it to."
      },
      SOUND: {
        PA_SAID_GOOD: "{friend} said to use the house PA, and you did. That left you about {n:money} more than paying {person} would have.",
        PA_SAID_OFF: "{friend} said to use the house PA. Paying {person} would have left you about {n:money} more.",
        PA_OTHER_GOOD: "{friend} said to use the house PA. You paid {person}, and that left you about {n:money} more.",
        PA_OTHER_OFF: "{friend} said to use the house PA. You paid {person}, and the house PA would have left you about {n:money} more.",
        PA_SAID_SAME: "{friend} said to use the house PA, and you did. Paying {person} would have come out about the same.",
        PA_OTHER_SAME: "{friend} said to use the house PA and you paid {person}. The money came out about the same either way.",
        PA_NEITHER: "{friend} said to use the house PA. You went another way on sound, so there's nothing to compare it to.",
        PERSON_SAID_GOOD: "{friend} said to pay {person}, and you did. That left you about {n:money} more than the house PA would have.",
        PERSON_SAID_OFF: "{friend} said to pay {person}. The house PA would have left you about {n:money} more.",
        PERSON_OTHER_GOOD: "{friend} said to pay {person}. You used the house PA, and that left you about {n:money} more.",
        PERSON_OTHER_OFF: "{friend} said to pay {person}. You used the house PA, and paying {person} would have left you about {n:money} more.",
        PERSON_SAID_SAME: "{friend} said to pay {person}, and you did. The house PA would have come out about the same.",
        PERSON_OTHER_SAME: "{friend} said to pay {person} and you used the house PA. The money came out about the same either way.",
        PERSON_NEITHER: "{friend} said to pay {person}. You went another way on sound, so there's nothing to compare it to."
      }
    },
    /* After the guided show (or a skipped one): one text from {outgoing} the first time each hard thing happens, so a
     * new player (a twelve-year-old, say) hears what happened, why, and what to try. Shown once each, by js/ui/story.js
     * (firsts()). First line says what to do; the color comes after. Asked for 2026-11-21. */
    after: {
      LATE: "Your {date} show is {n} days out and it still {missing}. Do that tonight before anything else. When you let a show slide like that, fewer people come.",
      /* the same warning when tonight cannot fix it: an answer is out, the hours are gone, or a room is too late to ask */
      LATE_WAIT: "Your {date} show is {n} days out and it still {missing}. Somebody has to answer you first, so there's nothing to do about it tonight. Call it a night and check your phone in the morning.",
      LATE_HOURS: "Your {date} show is {n} days out and it still {missing}. You're out of hours tonight, so do that first thing tomorrow before anything else.",
      LATE_SOON: "Your {date} show is {n} days out and it still has no room. That's too late to ask for one, because a show needs at least {min} days to come together. Pick a later night for the next one.",
      LOSS: "You lost {amount} on {date}. That happens to everybody, I promise. Not enough people came to cover what the night cost. Next time you could try a door deal instead of a guarantee, add a band people here already like, or spend a few more nights getting the word out.",
      NO_ROOM: "{name} said no to the room. You can ask a different room, or ask {name} about another night. Places usually say no because they're already booked or they don't know you yet.",
      NO_BAND: "{name} said no. That happens a lot, so don't take it personally. Their text usually says why: they're busy that night, it's too soon, the money's too low, or they just don't know you yet. Ask another band tonight.",
      NO_CREW: "{name} can't do it. Everybody's got a day job and stuff comes up. Ask somebody else tonight.",
      COUNTER: "{name} wrote back asking for a different deal, which is called a counter. It's on your phone. You can take their deal, offer something else, or pass.",
      SILENT: "{name} never wrote back. If somebody doesn't answer, take it as a no and ask somebody else. Don't sit around waiting on them.",
      SECOND: "Somebody else asked {room} for that night before you did. You're second in line, so you only get it if they drop it. It's probably safer to ask another room.",
      CRUNCH: "You've got more due than you have nights to do it. Do whatever's due soonest first. You get more hours on your days off, so save the big stuff for those.",
      NO_HOURS: "You're out of hours for tonight, so everything else will have to wait. Call it a night.",
      STUCK: "Still stuck on this one? {next} If you can't get to it tonight, call it a night and try again tomorrow."
    },
    /* what the player really did: flyered, how many came, who got paid (flags from ui/story.js afterFlags) */
    done: "That's a whole show: you booked it, [?flyered: flyered it, | ]counted the door and [?short: paid who you could, which is the part to fix next time. | paid everybody.] The next one is yours to start, and I'm going to bed, so I won't be texting you through it.",
    lapsed: "Looks like you've got it from here. The show I was walking you through fell through, and that happens to everybody. The next one is yours to start, and I'll pick up if you call.",
    doneList: "For the next show: 1. Look into the band that writes you. 2. Ask a room, take the night and tell the band. 3. Build the bill in the notebook and ask everybody."
  },

  /* Once each, from {outgoing}, the first time one of the six desk things comes out (SB.Tutorial OPENS during the
   * walkthrough, SB.Rungs.isNew after it; js/ui/story.js messages()). A few words on what it is for: the thing's own tour
   * (SB.UI.tour) does the explaining. */
  deskNew: {
    phone: "That's your phone. Bands and rooms write you there.",
    notebook: "That's my notebook. Every show you build lives in it.",
    paper: "That's the craft mat. Flyers get made there.",
    tonight: "That's tonight's to-do list. It's how you spend your hours.",
    drawer: "That's the manila folder. Past shows and your lessons go in it.",
    wall: "That's the flyer board. Your shows coming up go there."
  },

  /* Dana on the phone, as a short call, at the two moments a call is worth it in the guided first show (user, 2026-11-21:
   * "add little cut scenes of the person who left talking to you about what to do"): the first message, and the night of
   * the show. Played by js/ui/story.js (COACH_SCENES) when SB.Tutorial.current(state) first shows that step and stage: key
   * 'TUT_' + step + '_' + stage, else 'TUT_' + step; marked seen after. Every other step is taught by its one stage line
   * (tutorial.steps.*.stages), with the why one press away (spec 14, "Text budget": 25 words a line, one thing a line).
   * The caption is the map of the whole show, the part you're on in capitals. */
  coach: {
    TUT_REQUEST_READ: { kind: "SCENE", title: "A band wants a night", mood: "warm", frames: [
      { art: "INBOX_STACK", caption: "{outgoing} calls. Each part of a show opens the next: TOURING BAND > venue > locals > flyer > word out > show.", lines: [
        { who: "outgoing", say: "Hey, it's me. {touring} wrote asking for {dow}, {date}. Most shows start like that, with a band asking you for a night." },
        { who: "outgoing", say: "I'll text you through this first one, one thing at a time. Read what they wrote, then we'll look into them." } ] }
    ] },

    /* the whole door step (its stages PLAY on the desk, OPEN on the night screen): once, before the doors open.
       Pay out is here too: it happens on the night screen, where no other call plays. */
    TUT_DOOR: { kind: "SCENE", title: "You're the door", mood: "warm", frames: [
      { art: "DOOR_TABLE", caption: "Where you are: touring band > venue > locals > flyer > word out > SHOW.", lines: [
        { who: "outgoing", say: "The show's how you find out how all of that went. The people who heard about it are the ones who'll come." },
        { who: "outgoing", say: "You're the door. Count everybody who comes in, because that count is what everybody gets paid from." } ] },
      { art: "HANDS_TIN", caption: "Still: touring band > venue > locals > flyer > word out > SHOW.", lines: [
        { who: "outgoing", say: "At the end of the night you do the envelope. Pay the room, then {soundThen}{touring}, then decide what the locals get." },
        { who: "outgoing", say: "Whatever's left over is yours. {touring} get paid before the locals because they drive tomorrow. Open the doors on {dow}." } ] }
    ] }
  },

  /* Other ways in (user 2026-11-28: "create variations so when you replay the game from the start there are like 5-10
   * entrance stories"). A new career plays one of these, or cutscenes.GOING_AWAY_open (id CARPORT), in its place:
   * js/ui/story.js picks one the player hasn't seen lately and the game keeps it (state.story.chapters.GOING_AWAY.refs.opening),
   * so watching it again from the folder plays the same one. Each hits the same beats as GOING_AWAY_open, in the same
   * slots: {outgoing}'s last show in {town} at {room}; {band1} (the kids), {band2} from {band2Home}, {band3} last, each
   * on stage; the door split on a kitchen floor (the room, {sound}, the bands); the cash tin with the dent in the lid and
   * "It's yours if you want it"; and a last frame that is the goodbye and sends you to your phone (the setup's asks go in
   * front of it for somebody who has booked before). {outgoing} ends up working a bar door in {bigCity} (DANA_BAR_DOOR).
   * The opening asks nothing, never says {bookingName}, and stays under 150 words. */
  openings: {

    RAIN: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "RAIN_CARPORT", caption: "{room}, a Saturday. It poured, so {outgoing}'s last show in {town} happened under the carport.", lines: [] },
      { art: "STAGE_BAND", caption: "{band1} opened with a tarp over the amps.", lines: [
        { who: "band1", say: "If we get electrocuted, it was worth it. We love you, {outgoing}." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "{outgoing} is the reason we stop here every tour." } ] },
      { art: "CROWD_FRONT", caption: "Nobody cared about the rain by the time {band3} went on.", lines: [
        { who: "band3", say: "This is the last song {outgoing} ever has to work the door for." } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The money's damp, so it dries in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "I took a door job at a bar in {bigCity}. It pays every week, which this never did." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "It's yours if you want it." },
        { who: "you", say: "I mean, somebody has to." } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb, keys out.", lines: [
        { who: "outgoing", say: "A band already wrote asking for a night, so check your phone. Tomorrow, though." } ] }
    ] },

    DOOR: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "DOOR_TABLE", caption: "{room}, a Saturday, {outgoing}'s last show in {town}. You're on the door so {outgoing} can watch.", lines: [
        { who: "outgoing", say: "Stamp a hand, click the clicker, and don't turn anybody away for money." } ] },
      { art: "STAGE_BAND", caption: "{band1} played too fast.", lines: [
        { who: "band1", say: "{outgoing} booked every show we've ever played. All three of them." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "Are you booking here now? We'll be writing you, then." } ] },
      { art: "CROWD_FRONT", caption: "{band3} went last, and the clicker passed what the carport holds.", lines: [
        { who: "band3", say: "{outgoing}, get up here." } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The door, split in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "My sister had a baby in {bigCity}. I'm going to be the free babysitter." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "So, it's yours if you want it." },
        { who: "you", say: "I figured that's why you put me on the door." } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb.", lines: [
        { who: "outgoing", say: "A band wrote asking for a night. I said you'd write back, so check your phone." } ] }
    ] },

    FLYER: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "FLYER_POLE", caption: "A flyer on the laundromat pole: {outgoing}'s last show in {town}, at {room}.", lines: [] },
      { art: "CARPORT_NIGHT", caption: "Everybody heard it was the last one.", lines: [
        { who: "outgoing", say: "I told {host} sixty people, tops. That is not sixty people." } ] },
      { art: "STAGE_BAND", caption: "{band1} opened.", lines: [
        { who: "band1", say: "This is the song {outgoing} always asks for, even though it's our worst one." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home} and back that night.", lines: [
        { who: "band2", say: "Eight hours for a twenty-minute set. That's how much we like {outgoing}." } ] },
      { art: "CROWD_FRONT", caption: "{band3} went last.", lines: [
        { who: "band3", say: "Everybody say bye to {outgoing}." },
        { who: "crowd", say: "BYE, {outgoing:upper}!" } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The door, split in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "I got into grad school in {bigCity}, so I'm going to be broke on purpose now." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "It's yours if you want it. Sleep on it." },
        { who: "you", say: "Yeah. I do." } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb, keys out.", lines: [
        { who: "outgoing", say: "A band wrote asking for a night, so check your phone in the morning." } ] }
    ] },

    MATTRESS: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "VAN_CURB", caption: "{room}, a Saturday, in {town}. A mattress is tied to {outgoing}'s van. {outgoing} leaves for {bigCity} after the last band.", lines: [] },
      { art: "STAGE_BAND", caption: "{band1} opened in matching thrift store shirts.", lines: [
        { who: "band1", say: "We made these today. They say {outgoing} on the back." } ] },
      { art: "STAGE_BAND", caption: "{band2} came from {band2Home}.", lines: [
        { who: "band2", say: "{outgoing} let us sleep on that mattress twice. Now it's moving to {bigCity}." } ] },
      { art: "CROWD_FRONT", caption: "{band3} played last, and long.", lines: [
        { who: "band3", say: "{host} says one more, so we're playing three more." } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor at 1 a.m. The door in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "My lease was up and I didn't sign the new one. That's really the whole reason." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "I'm not driving this to {bigCity}. It's yours if you want it." },
        { who: "you", say: "Okay. Yeah." } ] },
      { art: "VAN_CURB", caption: "{outgoing} at the wheel, window down.", lines: [
        { who: "outgoing", say: "A band already wrote asking for a night, so check your phone. I'll text you from a gas station." } ] }
    ] },

    COPS: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "CARPORT_NIGHT", caption: "{room}, a Saturday. {outgoing}'s last show in {town}, and the neighbors know it.", lines: [] },
      { art: "STAGE_BAND", caption: "{band1} opened. The singer's mom wore earplugs.", lines: [
        { who: "band1", say: "This one's for {outgoing}, and for our mom, who drove." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "We'd drive a lot farther for {outgoing}. Who's booking here now?" } ] },
      { art: "POLICE_LIGHTS", caption: "Two songs into {band3}, a cop car pulled up.", lines: [
        { who: "outgoing", say: "Let me talk to them. Turn it down." } ] },
      { art: "CROWD_FRONT", caption: "{band3} finished quiet, the whole carport singing along.", lines: [
        { who: "band3", say: "That's the quietest we've ever played. Bye, {outgoing}." },
        { who: "crowd", say: "Shhh!" } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The door, split in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "My partner got a job in {bigCity} and I said I'd go. I'm going to miss this." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "It's yours if you want it." },
        { who: "you", say: "Even after that?" } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb, keys out.", lines: [
        { who: "outgoing", say: "Especially after that. A band wrote asking for a night, so check your phone." } ] }
    ] },

    ONE_SONG: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "CARPORT_NIGHT", caption: "{room}, Saturday, {outgoing}'s last show in {town}. The door sign says NO CRYING.", lines: [] },
      { art: "STAGE_BAND", caption: "{band1} opened.", lines: [
        { who: "band1", say: "Our bass player learned all of these on Thursday, so be nice." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "{outgoing} made us pancakes last time. We'll miss the pancakes." } ] },
      { art: "SOLO_SET", caption: "Between bands, somebody pushed {outgoing} up with a borrowed guitar.", lines: [
        { who: "outgoing", say: "I know one song. I'm going to play it badly, and then I'm moving to {bigCity}." } ] },
      { art: "CROWD_FRONT", caption: "{band3} went last.", lines: [
        { who: "band3", say: "How are we supposed to follow that? This one's for {outgoing}." } ] },
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The door, split in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "I wasn't going to take the job up there, and then I did." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "It's yours if you want it." },
        { who: "you", say: "Can I have the guitar too?" } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb.", lines: [
        { who: "outgoing", say: "No. A band wrote asking for a night, so check your phone." } ] }
    ] },

    MORNING: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "FLOOR_BOXES", caption: "Sunday, 9 a.m., on {outgoing}'s floor after {outgoing}'s last show in {town}. Half the place is in boxes.", lines: [] },
      { art: "STAGE_BAND", caption: "Last night at {room}, {band1} opened.", lines: [
        { who: "band1", say: "We wrote this one in {outgoing}'s kitchen, so it's kind of about {outgoing}." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "Whoever's booking here next, we're back through in the spring." } ] },
      { art: "CROWD_FRONT", caption: "{band3} went last, and the whole place sang the words back.", lines: [
        { who: "band3", say: "{outgoing}, get up here for this last one." } ] },
      { art: "KITCHEN_FLOOR", caption: "Last night you split the door on {outgoing}'s kitchen floor: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "I start in {bigCity} tomorrow. It's a real job with dental, so don't make fun of me." } ] },
      { art: "HANDS_TIN", caption: "The cash tin, with a dent in the lid.", lines: [
        { who: "outgoing", say: "Here. It's yours if you want it." },
        { who: "you", say: "Can I wake up first?" } ] },
      { art: "VAN_CURB", caption: "{outgoing}'s van out front, packed to the roof.", lines: [
        { who: "outgoing", say: "Too late, you're up. A band already wrote asking for a night, so check your phone." } ] }
    ] }
  },

  cutscenes: {

    /* ch. 0: Dana's going-away show. Dana's favorite bands, in the order Dana taught: kids open, touring second to last, the draw last. */
    /* ch. 0: the handoff. Cut down 2026-11-22 (user: "cut the opening down to the handoff"); the show itself was put
       back in front of the kitchen floor 2026-11-23 (user: "put the show back in front of the kitchen floor scene").
       Dana leaving (GOING_AWAY_close) and Monday's mail (DOORS_AT_8_open) still do not play. Those keys still queue
       and close their chapters; with no words here they are skipped (js/ui/story.js playNext). Each part of booking is
       taught when it comes up, in story.coach. Cut to 8 frames and under 150 words for spec 14 (the notebook and the
       flyer wall went: the notebook has its deskNew note, the flyer is taught at the FLYER step). */
    GOING_AWAY_open: { kind: "SCENE", title: "It's yours if you want it", frames: [
      { art: "CARPORT_NIGHT", caption: "{room}. A Saturday. Doors at 8. {outgoing}'s last show in {town}.", lines: [] },
      { art: "STAGE_BAND", caption: "{band1} opened. {outgoing} gave them their first show when they knew four songs.", lines: [
        { who: "band1", say: "We know six now. This one's for {outgoing}." } ] },
      { art: "STAGE_BAND", caption: "{band2} drove in from {band2Home}.", lines: [
        { who: "band2", say: "{outgoing} put us on every time we asked. Good luck, and answer your phone." } ] },
      { art: "CROWD_FRONT", caption: "{band3} went last, so nobody left early.", lines: [
        { who: "band3", say: "Last song of the last show {outgoing} booked here." },
        { who: "crowd", say: "{outgoing:upper}." } ] },
      { art: "CARPORT_EMPTY", caption: "After. {host} hosing down the concrete, {sound} coiling cable.", lines: [
        { who: "outgoing", say: "Count it with me." } ] },
      /* The opening asks nothing (spec 14). A first-timer names their shows at the first flyer (the name sheet on the
         flyer desk); how to play, the day job and your band are asked in GOING_AWAY_setup, below. Somebody who has
         booked before is asked all of it here: GOING_AWAY_name and the setup's asks go in before the last frame
         (SB.UI.story.openingAsk). */
      { art: "KITCHEN_FLOOR", caption: "Your kitchen floor. The door money in stacks: the room, sound ({sound}), the bands.", lines: [
        { who: "outgoing", say: "Fair warning, this doesn't pay rent. I did it for six years anyway." } ] },
      { art: "HANDS_TIN", caption: "The cash tin. A dent in the lid, a stamp pad, a clicker, a pen.", lines: [
        { who: "outgoing", say: "It's yours if you want it." },
        { who: "you", say: "Okay." } ] },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb, keys out.", lines: [
        { who: "outgoing", say: "There's already a band asking for a night, so check your phone." } ] }
    ] },

    /* The booking name, asked in the opening of somebody who has booked before (js/ui/story.js openingAsk puts these
       frames in before the opening's last one). A first-timer is asked at the first flyer instead, on the flyer desk
       (ui.flyerdesk.nameSay). The `ask` waits for the reply; its widget is the name sheet (js/ui/screens/start.js). */
    GOING_AWAY_name: { kind: "SCENE", title: "A name for the flyers", frames: [
      { art: "FLYER_WALL", amb: "kitchen", caption: "{outgoing}'s name is on every flyer on that wall.", lines: [
        { who: "outgoing", say: "You'll need a name to put on the flyers. Don't use mine, people will think I'm still here." } ],
        ask: { id: "name", kind: "name", q: "What name goes on the flyers?", say: "{bookingName}." } }
    ] },

    /* The setup, asked once the player knows what the words mean (spec 14, "After the show"; the recap card went in
       spec 15 section 14: the rating screens tell the night). A first-timer gets this scene back at the desk once the
       walkthrough is over (the ratings, the feed and the folder seen), and the replies
       change the game they are already playing (js/ui/story.js). Somebody who has booked before is asked the same
       frames inside the opening, right after the name (the last frame, the goodbye, is left out there). `after` is on
       when it plays after the first show; `cold` is on when it plays with no show played (the walkthrough was skipped
       before it, or the show fell through), and the scene then says neither. Each reply's `level` is stamped on its `note`, which says what the reply
       does; the tick box under them is the day job; `foot` sits under it all.
       how -> fog and windows: EASY is OPEN and FORGIVING, REALISTIC is NORMAL and NORMAL, DIFFICULT is HARD and NORMAL.
       The day job, changed after the first show, starts or stops when the next week does (SB.Game.setSetting). */
    GOING_AWAY_setup: { kind: "SCENE", title: "How it goes from here", frames: [
      { art: "KITCHEN_FLOOR", amb: "kitchen", caption: "[?after: Your kitchen again. {outgoing}'s car is packed and parked out front. | ?cold: Your kitchen. {outgoing}'s car is packed and parked out front. | Your kitchen, and the last of {outgoing}'s coffee.]", lines: [
        { who: "outgoing", say: "[?after: You did one, and that's how it really goes. Do you want it like that from here? | ?cold: Before I go, do you want it how it really goes, or a little easier while you learn? | You know how it really goes. Do you want it like that?]" } ],
        ask: { id: "how", q: "[?after: How do you want to keep going? | How do you want to play?]",
          foot: "[?after: You can change how it plays in Settings any time. If you change the day job here, the change starts next week, and this is the last time you can. | ?cold: You can change how it plays in Settings any time. If you change the day job here, the change starts next week, and this is the last time you can. | You can change how it plays in Settings any time. The day job can't be changed once you sit down at the desk.]",
          toggle: { id: "bills", def: true, label: "Rent and a day job",
            on: "On: rent is {rent|most of a paycheck} on the 1st, and a day job pays it. Work nights are short.",
            off: "Off: no rent and no day job, only the show money in the cash box." },
          options: [
          { v: "EASY", level: "EASY", say: "Give me more to go on.", note: "You know more about the bands and the rooms from the start, and jobs like flyering stay open a little longer." },
          { v: "REALISTIC", level: "REALISTIC", def: true, say: "Like that.", note: "Your guesses start wide and get sharper as you book shows, and jobs close when they really would." },
          { v: "DIFFICULT", level: "DIFFICULT", say: "Make me earn it.", note: "How many people a band will bring never gets better than a rough guess." } ] } },
      { art: "STAGE_BAND", amb: "kitchen", caption: "A band practicing through the wall, somewhere on your street.", lines: [
        { who: "outgoing", say: "One more thing. Are you in a band yourself? Most people who book shows are, and nobody minds you putting yourself on a bill." } ],
        ask: { id: "band", kind: "band", q: "Are you in a band?", options: [
          { v: null, def: true, say: "No, I only book.", note: "No band. You can still add one later." },
          { v: true, say: "Yeah, I play in one.", note: "Your band gets a name and a sound, and it shows up in the bill list as a free local act: it plays for nothing and brings some friends." } ] } },
      { art: "CARPORT_EMPTY", caption: "{outgoing} at the curb, keys out, for real this time.", lines: [
        { who: "outgoing", say: "[?cold: The first one's yours to start. | The next one's yours to start.] Say yes to a band or pick your own date, get the room, and make the flyer that night." },
        { who: "outgoing", say: "That's everything I've got. Call me when it goes wrong, and call me when it goes right too." } ] }
    ] },

    /* ch. 1: the guided first show */
    DOORS_AT_8_close: { kind: "SCENE", title: "Doors at 8", frames: [
      { art: "CARPORT_EMPTY", caption: "11:40. Everybody's gone. {host} is hosing down the concrete.", lines: [
        { who: "host", say: "Same time next month?" } ] },
      { art: "HANDS_TIN", caption: "You count it a second time. It comes out the same.", lines: [] },
      { art: "KITCHEN_FLOOR", caption: "The money on your kitchen floor in stacks: the room, sound ({sound}), the band, the locals, you.", lines: [] },
      { art: "PHONE_SCREEN", caption: "12:15.", lines: [
        { who: "outgoing", say: "well?" },
        { who: "you", say: "[?none: Nobody came. | {paid} paid.] [?short: I couldn't pay everybody all of it tonight, and I owe a couple of people. | ?none: I still paid what I owed. | Everybody got paid.]" },
        { who: "outgoing", say: "That's pretty much the whole job. Go to bed." } ] }
    ] },

    /* ch. 2 */
    ANSWER_EVERYONE_open: { kind: "PANELS", title: "Answer everyone", frames: [
      { art: "INBOX_STACK", caption: "Forty messages by Thursday. Bands you've never heard of, from towns you've never been to.", lines: [] },
      { art: "PHONE_SCREEN", caption: "Some of them wrote to every booker in the South at once. You can tell.", lines: [
        { who: "stranger", say: "Hello Promoter, we would love to play your city, we are flexible on dates." } ] },
      { art: "PHONE_SCREEN", caption: "Some of them read your flyers first. You can tell that too.", lines: [
        { who: "stranger2", say: "We're coming from the west and could do a Wednesday or Thursday. A door deal is fine with us. Thanks for reading this." } ] },
      { art: "KITCHEN_FLOOR", caption: "A no takes a minute. Not answering costs a band a whole week of waiting.", lines: [
        { who: "you", say: "Can't do it this time, but write me again in the fall." } ] }
    ] },

    /* ch. 3 */
    OUT_OF_STATE_open: { kind: "PANELS", title: "Out of state", frames: [
      { art: "VAN_CURB", caption: "Here's how show night is going to go. {touring} will pull up around 6:10 with a cracked windshield and a cooler with no ice in it.", lines: [
        { who: "band", say: "Hey, where do we load in? And where's your bathroom?" } ] },
      { art: "MAP_ROUTE", caption: "They came in from {touringHome}, and tomorrow they're back on the interstate.", lines: [] },
      { art: "KITCHEN_FLOOR", caption: "Somebody's making rice. Nobody in the van has eaten since a gas station this morning.", lines: [] },
      { art: "HANDS_TIN", caption: "You pay the band that drove here before you pay yourself. That's the rule, and it's a good one.", lines: [] }
    ] },

    OUT_OF_STATE_close: { kind: "PANELS", title: "Out of state", frames: [
      { art: "FLOOR_SLEEP", caption: "[?floor: {touring|The band} on your floor. Somebody brought a box fan. Somebody snores. | The van pulled out after load-out, headed for the next town.]", lines: [] },
      { art: "CARPORT_EMPTY", caption: "[?floor: In the morning they swept the carport before they left. | Before they left they swept the carport.] Nobody asked them to.", lines: [] },
      { art: "PHONE_SCREEN", caption: "That night, from the road.", lines: [
        { who: "band", say: "[?floor: made it home. thanks again for the floor and the rice, we'd love to come back | made it to the next town. thanks again for having us, we'd love to come back]" } ] }
    ] },

    /* ch. 4 */
    THIN_open: { kind: "PANELS", title: "Thin", frames: [
      { art: "DOOR_TABLE", caption: "{paid} paid. You checked the clicker twice. It was right both times.", lines: [] },
      { art: "HANDS_TIN", caption: "The night cost more than the tin had in it. [?bills: You made up the difference out of your wallet. | The fund covered what was left.]", lines: [] },
      { art: "EMPTY_ROOM", caption: "The close-out says why. It usually comes down to when people heard, and what else was on that night.", lines: [] },
      { art: "PHONE_SCREEN", caption: "", lines: [
        { who: "outgoing", say: "Everybody has one. Mine was eight people and a dog. What did the close-out say?" } ] }
    ] },

    /* ch. 5 */
    FACES_open: { kind: "PANELS", title: "Faces", frames: [
      { art: "DOOR_TABLE", caption: "Same faces at the door. You stopped asking names a month ago because you know them.", lines: [
        { who: "regular", say: "What's next week?" } ] },
      { art: "CROWD_FRONT", caption: "{regular} hasn't missed one. Stands in the same spot, left of the PA.", lines: [] },
      { art: "CROWD_FRONT", caption: "They don't come because they know the bands. They come because it's yours.", lines: [
        { who: "crowd", say: "Is the next one all ages? My cousin won't shut up about it." } ] }
    ] },

    /* ch. 6 */
    ASK_FOR_YOU_open: { kind: "PANELS", title: "Say to ask for you", frames: [
      { art: "INBOX_STACK", caption: "A message from {band}. You've never heard of them.", lines: [
        { who: "band", say: "{referrer} told us to ask for you and said you'd actually write back." } ] },
      { art: "PHONE_SCREEN", caption: "Nobody mentioned {outgoing}.", lines: [
        { who: "you", say: "a band found me on their own." },
        { who: "outgoing", say: "Good. They're not asking for me anymore, which is how it's supposed to go." } ] },
      { art: "FLYER_WALL", caption: "{bookingName} is on enough flyers now that people know what it means.", lines: [] }
    ] },

    /* ch. 7 */
    POSTCARD_open: { kind: "PANELS", title: "Postcard from {bigCity}", frames: [
      { art: "POSTCARD_FRONT", caption: "A postcard from {bigCity}, on the desk with the bills.", lines: [
        { who: "outgoing", say: "They gave me a night here, a real one, on the calendar every month. Send me one of your bands." } ] },
      { art: "MAP_ROUTE", caption: "{town} to {bigCity}. A tank of gas each way, if the van's good.", lines: [] },
      { art: "VAN_CURB", caption: "{local} have never played out of town. They'd go tomorrow.", lines: [
        { who: "band", say: "Wait, for real? Are they paying gas?" } ] }
    ] },

    /* ch. 8 */
    SWAP_open: { kind: "PANELS", title: "The swap", frames: [
      { art: "PHONE_SCREEN", caption: "A message from {peer}, who books in {peerTown}.", lines: [
        { who: "peer", say: "Put {band} on your Friday and I'll put {local} on my Saturday. Same deal both ways." } ] },
      { art: "MAP_ROUTE", caption: "Two towns, one road between them, and two bookers who answer their mail.", lines: [] },
      { art: "VAN_CURB", caption: "Your band in their van. Their band at your curb. Nobody gets a guarantee and everybody gets a room.", lines: [] }
    ] },

    /* ch. 9 */
    YOUR_BAND_open: { kind: "PANELS", title: "Your band", frames: [
      { art: "STAGE_BAND", caption: "{band} played their first show on your bill. Fourteen people, and you were one of them.", lines: [] },
      { art: "FLYER_WALL", caption: "Their name got bigger on every flyer. Now they're at the bottom, where the closer goes.", lines: [] },
      { art: "CROWD_FRONT", caption: "People sing along to the second song now. You didn't know it had words.", lines: [
        { who: "crowd", say: "When's {band} again?" } ] },
      { art: "DOOR_TABLE", caption: "The band you'd put your name next to.", lines: [] }
    ] },

    /* ch. 10: the room closes. One of SOLD, POLICE, BEHAVIOR is set. */
    LAST_CALL_open: { kind: "PANELS", title: "Last call", frames: [
      { art: "PHONE_SCREEN", caption: "A message from {host}. It isn't about a date.", lines: [
        { who: "host", say: "[?SOLD: They sold the place. I found out when the sign went up. I'm sorry. | ?POLICE: That's the third noise call. The city sent a letter about a permit. I can't do it anymore. | ?BEHAVIOR: After last weekend I'm done. The window, the yard, all of it. I'm sorry. | I can't host anymore. I'm sorry.]" } ] },
      { art: { SOLD: "FOR_SALE", POLICE: "POLICE_LIGHTS", BEHAVIOR: "BROKEN_GLASS", _: "EMPTY_ROOM" }, caption: "[?SOLD: The rent on the block doubled in two years. Somebody bought the lot next door first. | ?POLICE: Nobody was hurt. The neighbor has a baby and a job at 6. Both of those are real. | ?BEHAVIOR: Two people you didn't know, a fight, a broken window. One night undoes thirty. | {room} is done.]", lines: [] },
      { art: "FLYER_WALL", caption: "Every flyer on the wall says {room}. Three shows on the calendar say it too.", lines: [] },
      { art: "MAP_ROUTE", caption: "Where do you go now?", lines: [] }
    ] },

    LAST_CALL_close: { kind: "PANELS", title: "Last call", frames: [
      { art: "STOREFRONT", caption: "{newRoom}. Different floor, different outlets, different neighbors.", lines: [
        { who: "you", say: "Done by {curfew}?" },
        { who: "host", say: "We'll see how the first one goes." } ] },
      { art: "FLYER_WALL", caption: "A new address on the flyer. Ask a punk for it.", lines: [] },
      { art: "CROWD_FRONT", caption: "Most of them found it. A few didn't, and you'll hear about it.", lines: [] }
    ] },

    /* ch. 11: the all-ages room */
    ALL_AGES_open: { kind: "PANELS", title: "The room the town doesn't have", frames: [
      { art: "STOREFRONT", caption: "{newRoom}. Empty for two years. The landlord said yes to a year if you sweep.", lines: [] },
      { art: "EMPTY_ROOM", caption: "Two weekends of mopping. Somebody found a couch on the curb. Somebody else knows a guy with a PA.", lines: [] },
      { art: "DOOR_TABLE", caption: "ALL AGES. $7. Doors at 7, last band by 10. It's a school night.", lines: [] },
      { art: "CROWD_FRONT", caption: "Kids who've never been to a show, because there was never a show they could get into.", lines: [
        { who: "crowd", say: "Is it always going to be here?" } ] }
    ] },

    ALL_AGES_close: { kind: "PANELS", title: "The room the town doesn't have", frames: [
      { art: { kept: "STOREFRONT", SOLD: "FOR_SALE", POLICE: "POLICE_LIGHTS", BEHAVIOR: "BROKEN_GLASS", _: "EMPTY_ROOM" }, caption: "[?kept: A year to the day. The landlord sent the new lease without being asked. | ?SOLD: The block got bought. The new rent is three times the old one, and the new owner wants a coffee bar. | ?POLICE: Officers at the door twice in a month. Then a letter about occupancy, then a letter about permits. | ?BEHAVIOR: A fight in the lot, then drinking in the alley. The landlord stopped answering. | It closed.]", lines: [] },
      { art: "EMPTY_ROOM", caption: "[?kept: The couch is still terrible. The kids from the first show are a year older and two of them have a band. | The last night, everybody stayed to help carry the couch out.]", lines: [] },
      { art: "FLYER_WALL", caption: "[?kept: {newRoom}. Doors at 7. Another year. | Somebody took the door sign home. It's on a bedroom wall somewhere.]", lines: [] }
    ] },

    /* ch. 12 */
    WATCHING_open: { kind: "PANELS", title: "Somebody's watching", frames: [
      { art: "INBOX_STACK", caption: "Bigger bands. Bigger bookers. A message with an agency signature at the bottom.", lines: [] },
      { art: "BAR_DOOR", caption: "A bar owner who never answered {outgoing} wants a word.", lines: [
        { who: "host", say: "You could do Thursdays here. There's money in it. I'd want a cut of the door." } ] },
      { art: "PHONE_SCREEN", caption: "", lines: [
        { who: "outgoing", say: "Now everybody's going to want something from you. Some of it's good, but don't say yes to anything the same day they ask." } ] },
      { art: "MAP_ROUTE", caption: "{town} is on the map for bands that used to drive past it.", lines: [] }
    ] },

    /* Dana's desk-drops */
    DANA_BRIDGE: { kind: "DROP", title: "A postcard", frames: [
      { art: "BRIDGE", obj: "postcard", caption: "The I-10 bridge at sunrise, in colors that were never real.", lines: [
        { who: "outgoing", say: "Crossed the bridge at 6 this morning and the water was totally flat. I almost turned around. Tell {sound} I still have the cable." } ] }
    ] },

    DANA_BAR_DOOR: { kind: "DROP", title: "A photo", frames: [
      { art: "BAR_DOOR", obj: "polaroid", caption: "{outgoing} on a stool at a bar door in {bigCity}, holding a stamp.", lines: [
        { who: "outgoing", say: "My new office. They pay me $80 a night and give me a stool. Nobody here has heard of a door deal yet." } ] }
    ] },

    DANA_TUESDAY: { kind: "DROP", title: "A text", frames: [
      { art: "PHONE_SCREEN", obj: "text", caption: "", lines: [
        { who: "outgoing", say: "They finally let me book a Tuesday." },
        { who: "outgoing", say: "Nine people came and I paid the band out of my own pocket." },
        { who: "outgoing", say: "It felt like being back home, honestly." } ] }
    ] },

    DANA_BAD_MONTH: { kind: "DROP", title: "A late text", frames: [
      { art: "PHONE_SCREEN", obj: "text", caption: "12:48 a.m. A missed call, then this.", lines: [
        { who: "outgoing", say: "I saw your close-outs. That was a bad month." },
        { who: "outgoing", say: "I had a whole year of them. The year before you started forwarding." },
        { who: "outgoing", say: "Pay yourself last, but make sure you pay yourself something. Call me back, I'm still up." } ] }
    ] },

    /* the bad months */
    ROOM_GONE: { kind: "DROP", title: "A note on the door", frames: [
      { art: { SOLD: "FOR_SALE", POLICE: "POLICE_LIGHTS", BEHAVIOR: "BROKEN_GLASS", _: "EMPTY_ROOM" }, obj: "note", caption: "Taped to the door of {room}, in {host}'s handwriting.", lines: [
        { who: "host", say: "[?SOLD: Closing day is the 30th. The new owners want it empty. Get your stuff by Sunday. | ?POLICE: No more shows here. The city says it's about a permit, I think it's the same three neighbors, but it doesn't really matter which. | ?BEHAVIOR: I can't have it here after that night. Your stuff is in the shed. | Sorry. No more shows here. Your stuff is in the shed.]" } ] }
    ] },

    COUCH: { kind: "DROP", title: "A couch", frames: [
      { art: "FLOOR_SLEEP", obj: "polaroid", caption: "A friend's couch. Your records in their hall closet. The tin under the cushion.", lines: [] },
      { art: "PHONE_SCREEN", obj: "note", caption: "Written on the back.", lines: [
        { who: "you", say: "Lost my place on the 1st. I still booked the Thursday show." } ] }
    ] },

    /* Show-night moments (design/cutscenes-draft.md). One may play after the night screen, before the close-out.
     * The engine rotates through every _N key of a family. Slots: the common ones, plus band (last band), opener,
     * paid, heads; touring and touringHome only in the touring-band scenes (VAN_LATE, KNOCK_END, PA_BORROW). */
    M_LINE_IN_1: { kind: "PANELS", title: "Line down the block", frames: [
      { art: "SIDEWALK_LINE", caption: "Doors at 8. By 8:20 the line went past the mailbox two houses down.", lines: [
        { who: "regular", say: "Is it worth waiting?" },
        { who: "you", say: "Everybody's getting in." } ] },
      { art: "CROWD_FRONT", caption: "Wall to wall by the second band. Somebody propped the door with a cinderblock for air.", lines: [] },
      { art: "CARPORT_EMPTY", caption: "After. Nobody knows whose cinderblock it is.", lines: [
        { who: "host", say: "It lives here now." } ] }
    ] },

    M_LINE_IN_2: { kind: "PANELS", title: "Line down the block", frames: [
      { art: "CARPORT_NIGHT", caption: "Full by 9 and still filling. People stood on the cooler to see.", lines: [
        { who: "host", say: "How many is that?" },
        { who: "you", say: "Don't ask me yet." } ] },
      { art: "STAGE_DIVE", caption: "{band} played the last song from the floor because the stage was full of people.", lines: [] }
    ] },

    M_LINE_CAP_1: { kind: "PANELS", title: "Full", frames: [
      { art: "DOOR_TABLE", caption: "The clicker hit the number at 9:10. You stood up from the table and stayed standing.", lines: [] },
      { art: "SIDEWALK_LINE", caption: "You turned away thirty people at the door. Some of them will come early next time. Some of them won't come back.", lines: [
        { who: "crowd", say: "We drove from across the bridge." },
        { who: "you", say: "I know, I'm sorry. Come at 8 next time." } ] },
      { art: "CROWD_FRONT", caption: "Inside there was room to stand. {host} could see the floor.", lines: [
        { who: "host", say: "Thank you." } ] }
    ] },

    M_LINE_OUT_1: { kind: "PANELS", title: "The yard", frames: [
      { art: "SIDEWALK_LINE", caption: "The line went to the corner. You moved the merch table to the yard and half the line went with it.", lines: [] },
      { art: "YARD_NIGHT", caption: "Half the show happened in the yard. The neighbors came out to see what it was.", lines: [
        { who: "host", say: "That's the guy from the blue house. He's never once come over." },
        { who: "regular", say: "You can hear it fine from the mailbox." } ] }
    ] },

    M_KNOCK_TALK_1: { kind: "PANELS", title: "A knock at the door", frames: [
      { art: "POLICE_LIGHTS", caption: "Two officers on the steps. You told the neighbors last week. It helped.", lines: [
        { who: "you", say: "We're done by {curfew}. The lady next door has my number." } ] },
      { art: "STAGE_BAND", caption: "{band} waited with their hands off the strings until the car pulled away.", lines: [
        { who: "band", say: "Are we good?" },
        { who: "you", say: "Yeah, we're good. Go ahead." } ] }
    ] },

    M_KNOCK_TALK_2: { kind: "PANELS", title: "A knock at the door", frames: [
      { art: "DOOR_TABLE", caption: "10:15. Somebody at the door who didn't want a stamp.", lines: [] },
      { art: "POLICE_LIGHTS", caption: "They asked who's in charge. Everybody looked at you.", lines: [
        { who: "you", say: "That's me. We'll be done at {curfew}." } ] },
      { art: "CROWD_FRONT", caption: "You walked back in and nodded at {sound}. The next band went on.", lines: [
        { who: "sound", say: "Quieter?" },
        { who: "you", say: "A little." } ] }
    ] },

    M_KNOCK_DOWN_1: { kind: "PANELS", title: "Amps on 3", frames: [
      { art: "STAGE_BAND", caption: "{band} was three songs in when {host} came to get you.", lines: [] },
      { art: "POLICE_LIGHTS", caption: "One car, one officer, one complaint. Turn it down or they come back.", lines: [
        { who: "you", say: "We have to turn everything way down." },
        { who: "sound", say: "It's a punk show, man. It's going to be loud." } ] },
      { art: "CROWD_FRONT", caption: "{band} played the rest with the amps on 3. It was still loud.", lines: [
        { who: "band", say: "This next one's a slow one, we promise." } ] }
    ] },

    M_KNOCK_END_1: { kind: "PANELS", title: "Lights on", frames: [
      { art: "POLICE_LIGHTS", caption: "Second visit. You didn't wait for a third.", lines: [
        { who: "you", say: "That's it for tonight, sorry. Thank you all for coming, and please be quiet on the way to your cars." } ] },
      { art: "YARD_NIGHT", caption: "Lights on at 10:40. {touring} sold three shirts in the yard by headlight.", lines: [
        { who: "band", say: "Can we still sleep here?" },
        { who: "host", say: "Quietly." } ] }
    ] },

    M_FIGHT_1: { kind: "PANELS", title: "A fight", frames: [
      { art: "STAGE_BAND", caption: "Halfway into {band}'s set, a shove that turned into something else.", lines: [] },
      { art: "CROWD_FRONT", caption: "Two people nobody knew. It was over in a minute and it was all anybody talked about.", lines: [
        { who: "regular", say: "Did you see who started it?" },
        { who: "you", say: "It doesn't matter, they're both outside now." } ] },
      { art: "YARD_NIGHT", caption: "One of them left. The other sat on the curb until a ride came.", lines: [
        { who: "host", say: "They're not coming back in." },
        { who: "you", say: "I wasn't going to let them." } ] }
    ] },

    M_FIGHT_CALL_1: { kind: "PANELS", title: "You called it", frames: [
      { art: "CROWD_FRONT", caption: "The same two, again, closer to the front this time.", lines: [
        { who: "you", say: "That's it, lights on. Everybody out, I'm sorry." } ] },
      { art: "YARD_NIGHT", caption: "You called it. Some people were mad at you. Nobody got hurt, so that's the right kind of mad.", lines: [
        { who: "crowd", say: "Two bands didn't even play." } ] },
      { art: "STACK_CHAIRS", caption: "{band} never went on. They stayed and stacked chairs.", lines: [
        { who: "band", say: "We'd have done the same thing." } ] }
    ] },

    M_PA_THROUGH_1: { kind: "PANELS", title: "No vocals", frames: [
      { art: "CARPORT_NIGHT", caption: "The PA made a sound like a soda can and quit.", lines: [
        { who: "sound", say: "It's not coming back tonight." } ] },
      { art: "CROWD_FRONT", caption: "No vocals for the last two bands. The room sang the parts it knew.", lines: [
        { who: "band", say: "You all know this one. Sing it for us." } ] }
    ] },

    M_PA_BORROW_1: { kind: "PANELS", title: "The practice amp", frames: [
      { art: "CROWD_FRONT", caption: "The PA quit during {opener}.", lines: [
        { who: "sound", say: "Does anybody have a vocal amp? Anything with an input, I don't care." },
        { who: "band", say: "There's a little one in the van." } ] },
      { art: "VAN_CURB", caption: "They dug it out from under the merch bins.", lines: [] },
      { art: "STAGE_BAND", caption: "{touring}'s little practice amp ran the vocals for the rest of the night. It sounded like a phone call.", lines: [] }
    ] },

    M_ROOMMATE_1: { kind: "PANELS", title: "Four songs", frames: [
      { art: "PHONE_SCREEN", caption: "7:45. A text from the opener.", lines: [
        { who: "band", say: "our drummer's car won't start and we're not going to make it. i'm so sorry" } ] },
      { art: "SOLO_SET", caption: "Somebody's roommate played four songs on a borrowed guitar. People still ask about it.", lines: [
        { who: "regular", say: "Who was that?" },
        { who: "host", say: "That's my cousin's roommate. He works at the copy place." } ] }
    ] },

    M_VAN_LATE_1: { kind: "PANELS", title: "10:50", frames: [
      { art: "PHONE_SCREEN", caption: "9:30. Nothing from {touring} since noon.", lines: [
        { who: "you", say: "where are you" },
        { who: "band", say: "Hey, we blew a tire about an hour out. Changing it now. We'll be late but we're still coming. Is it alright if we play last?" } ] },
      { art: "VAN_CURB", caption: "{touring} pulled up at 10:50, loaded straight onto the floor and played like they'd been waiting all day. They had.", lines: [
        { who: "host", say: "You've got until {curfew}. Not a minute after, I mean it." } ] },
      { art: "STAGE_BAND", caption: "Twenty-five minutes, no breaks between songs.", lines: [] }
    ] },

    M_RAIN_1: { kind: "PANELS", title: "Storm watch", frames: [
      { art: "PHONE_SCREEN", caption: "Storm watch until midnight. Four people asked if it was still on.", lines: [
        { who: "you", say: "still on. bring a jacket" } ] },
      { art: "RAIN_CARPORT", caption: "Rain on the carport roof so loud you could hear it between songs. Forty people stayed dry under one roof.", lines: [
        { who: "sound", say: "Keep the cables off the low side." } ] }
    ] },

    M_HURT_1: { kind: "PANELS", title: "Stop and check", frames: [
      { art: "CROWD_FRONT", caption: "Somebody went down hard near the front. You waved at {sound} and the music stopped.", lines: [
        { who: "you", say: "Give them some room." } ] },
      { art: "YARD_NIGHT", caption: "A sprained wrist and a ride home. The band waited. Nobody minded.", lines: [
        { who: "regular", say: "I'll drive. I'm going that way." } ] },
      { art: "STAGE_BAND", caption: "Ten minutes later {band} started the song over from the top.", lines: [] }
    ] },

    M_TIN_SHORT_1: { kind: "PANELS", title: "Forty light", frames: [
      { art: "DOOR_TABLE", caption: "Around 9:30 you left the table for a few minutes. Somebody said they'd watch it.", lines: [] },
      { art: "HANDS_TIN", caption: "The tin was forty dollars light. You know about when it happened. You don't know who.", lines: [] },
      { art: "KITCHEN_FLOOR", caption: "You counted it a third time on the kitchen floor. Same number.", lines: [
        { who: "you", say: "From now on the tin goes wherever I go." } ] }
    ] },

    M_GOOD_1: { kind: "PANELS", title: "A good night", frames: [
      { art: "STAGE_DIVE", caption: "Somebody went off the stage during the second song and the room caught them.", lines: [] },
      { art: "CARPORT_EMPTY", caption: "After, somebody found a shoe on top of the PA.", lines: [
        { who: "host", say: "Whose is this?" } ] }
    ] },

    M_GOOD_2: { kind: "PANELS", title: "A good night", frames: [
      { art: "STAGE_BAND", caption: "{band} played an extra song nobody asked for and everybody wanted.", lines: [
        { who: "band", say: "One more. Then we'll go. Sorry, {host}." } ] },
      { art: "YARD_NIGHT", caption: "People stood around in the yard until {host} turned the porch light off.", lines: [] }
    ] },

    M_GOOD_3: { kind: "PANELS", title: "A good night", frames: [
      { art: "CROWD_FRONT", caption: "Nobody left between bands.", lines: [
        { who: "regular", say: "Who's next?" } ] },
      { art: "HANDS_TIN", caption: "{paid} paid at the door. Every one of them was still there at the end.", lines: [] }
    ] },

    M_ROUGH_1: { kind: "PANELS", title: "A quiet one", frames: [
      { art: "DOOR_TABLE", caption: "{paid} paid. Most of them left after the band they came for.", lines: [] },
      { art: "STACK_CHAIRS", caption: "You stacked the chairs yourself. {sound} coiled the cable. Neither of you said much.", lines: [
        { who: "sound", say: "I'll take the cable home. Get some sleep." } ] }
    ] },

    M_ROUGH_2: { kind: "PANELS", title: "A quiet one", frames: [
      { art: "STAGE_BAND", caption: "{band} played like there were a hundred people there. There were {heads:words}.", lines: [
        { who: "band", say: "Thanks for coming out. All of you." } ] },
      { art: "VAN_CURB", caption: "They loaded out like it was any other night.", lines: [
        { who: "band", say: "Seriously, book us again sometime." } ] }
    ] },

    /* Milestones: once each, kept in the chapter box to watch again. Slots as for the moments; kids in MS_KIDS_BAND,
     * touring in MS_BACK_THROUGH. */
    MS_TEN: { kind: "PANELS", title: "Ten", frames: [
      { art: "FLYER_WALL", caption: "Ten flyers on the wall. The first one is already sun-faded.", lines: [] },
      { art: "PHONE_SCREEN", caption: "", lines: [
        { who: "outgoing", say: "That's ten shows! Who closed it?" },
        { who: "you", say: "{band}." },
        { who: "outgoing", say: "I'd have picked them too." } ] }
    ] },

    MS_KIDS_BAND: { kind: "PANELS", title: "The kids' band", frames: [
      { art: "DOOR_TABLE", caption: "Half the line asked for {kids} by name.", lines: [
        { who: "crowd", say: "Are {kids} on yet?" } ] },
      { art: "STAGE_BAND", caption: "They knew four songs at your first show. Tonight they went on last.", lines: [
        { who: "band", say: "We opened the very first show {bookingName} ever did. Thanks for sticking with us." } ] },
      { art: "CROWD_FRONT", caption: "Kids in the front row who weren't going to shows yet when {kids} played their first one.", lines: [] }
    ] },

    MS_BACK_THROUGH: { kind: "PANELS", title: "Back through", frames: [
      { art: "VAN_CURB", caption: "{touring} again. Same van, new windshield. They remembered which outlet works.", lines: [
        { who: "band", say: "Same outlet?" },
        { who: "you", say: "Same outlet." } ] },
      { art: "CROWD_FRONT", caption: "More people came for them this time. Some of them were here the last time.", lines: [
        { who: "regular", say: "These are the ones from last time?" } ] },
      { art: "FLOOR_SLEEP", caption: "Same floor too. One of them brought a pillow this time.", lines: [] }
    ] },

    MS_A_YEAR: { kind: "PANELS", title: "A year", frames: [
      { art: "POSTCARD_FRONT", caption: "A postcard from {bigCity}, a year to the week.", lines: [
        { who: "outgoing", say: "It's been a year. I still look at the {town} flyers every Monday. Tell {sound} I'm keeping the cable." } ] },
      { art: "HANDS_TIN", caption: "Fifty-some Saturdays. The tin has a second dent now.", lines: [] }
    ] },

    MS_FIRST_PACKED: { kind: "PANELS", title: "Sorry, we're full", frames: [
      { art: "DOOR_TABLE", caption: "9:05. The clicker said what {room} holds, and the line kept going.", lines: [] },
      { art: "SIDEWALK_LINE", caption: "The first time you had to say 'sorry, we're full.' It felt bad and it felt good.", lines: [
        { who: "crowd", say: "Can I just stand in the doorway?" },
        { who: "you", say: "That's where the people who got in are standing." } ] },
      { art: "CROWD_FRONT", caption: "{heads} inside. The windows fogged by the second band.", lines: [] }
    ] },

    MS_FIFTY: { kind: "PANELS", title: "Fifty", frames: [
      { art: "DOOR_TABLE", caption: "Fifty. Somebody made you a shirt with the cash tin on it.", lines: [
        { who: "regular", say: "It's screen-printed. Don't put it in the dryer." } ] },
      { art: "PHONE_SCREEN", caption: "", lines: [
        { who: "outgoing", say: "Fifty shows! Send me a picture of the shirt." } ] },
      { art: "STACK_CHAIRS", caption: "Then the chairs, the cable, the floor. Same as the first one.", lines: [] }
    ] }
  },

  chapters: {
    GOING_AWAY:      { title: "It's yours if you want it", line: "{outgoing}'s last show in {town}, and a cash tin with a dent in the lid." },
    DOORS_AT_8:      { title: "Doors at 8", line: "Your first show, start to finish. It counts." },
    ANSWER_EVERYONE: { title: "Answer everyone", line: "Bands you've never heard of, and an answer for each one." },
    OUT_OF_STATE:    { title: "Out of state", line: "A van at the curb, four people on your floor, and who gets paid first." },
    THIN:            { title: "Thin", line: "A night that cost more than it made, and what the close-out says about it." },
    FACES:           { title: "Faces", line: "The same people at the door, because it's yours." },
    ASK_FOR_YOU:     { title: "Say to ask for you", line: "Bands find you without {outgoing}." },
    POSTCARD:        { title: "Postcard from {bigCity}", line: "{outgoing} has a night and wants one of your bands." },
    SWAP:            { title: "The swap", line: "Their band on your bill, your band on theirs." },
    YOUR_BAND:       { title: "Your band", line: "The band you'd put your name next to." },
    LAST_CALL:       { title: "Last call", line: "Your room closes. Where do you go now?" },
    ALL_AGES:        { title: "The room the town doesn't have", line: "An all-ages room. It lasts a year or it closes." },
    WATCHING:        { title: "Somebody's watching", line: "Bigger bookers, bigger bands and a bar owner all want something." }
  },

  patches: {
    DOORS_AT_8:           { name: "DOORS AT 8", card: "Your first show, start to finish. It's in the record now.", hint: "Play your first show." },
    SKIPPED_TUTORIAL:     { name: "SKIPPED THE TUTORIAL", card: "You said you'd done this before. Hope so.", hint: "Some people don't need the texts." },
    YOU_ARE_THE_DOOR:     { name: "YOU ARE THE DOOR", card: "Ten nights on the door. There's a stamp-pad stain on your thumb that doesn't wash out.", hint: "Work the door at 10 shows." },
    COUNT_IT_TWICE:       { name: "COUNT IT TWICE", card: "Your count and the tin matched to the dollar.", hint: "Make the count and the tin agree." },
    ANSWER_EVERYONE:      { name: "ANSWER EVERYONE", card: "Eight weeks and every band got an answer. Most of them were no.", hint: "Answer every request, yes or no, eight weeks running." },
    FLYER_SAME_DAY:       { name: "FLYER THE DAY YOU CONFIRM", card: "Five shows flyered the day they were confirmed. That's most of the trick.", hint: "Flyer the day you confirm, five times." },
    WEEK_OF_FLYER:        { name: "WEEK-OF FLYER", card: "Flyer up three days before the show. The people who plan ahead already had plans.", hint: "Late is a lesson too." },
    SECOND_TO_LAST:       { name: "SECOND TO LAST", card: "Ten bills with the touring band second to last and your draw closing. The room stayed full.", hint: "Touring band second to last, your draw last. Ten times." },
    OUT_OF_STATE:         { name: "OUT OF STATE", card: "A band crossed a state line to play your show.", hint: "Put on a touring band." },
    THEY_CAME_BACK:       { name: "THEY CAME BACK", card: "A touring band played for you a second time. They didn't have to.", hint: "Get a touring band to come back." },
    ASK_FOR_YOU:          { name: "SAY TO ASK FOR YOU", card: "A band wrote because somebody told them to ask for you by name. Not for the last booker. You.", hint: "Get a band to find you on their own." },
    PACKED:               { name: "PACKED", card: "The room was full and you turned people away at the door. You wrote down how many.", hint: "Fill a room to the walls." },
    ON_THE_WALL:          { name: "ON THE WALL", card: "People tell this one to people who weren't there. They get the count wrong.", hint: "Have a night people keep telling." },
    FOUR_PEOPLE:          { name: "FOUR PEOPLE AND THE BAND", card: "Five paid or fewer. The band played the whole set anyway.", hint: "Not every night is full." },
    OUT_OF_POCKET:        { name: "OUT OF POCKET", card: "You paid the guarantee out of your own money. You were told not to promise one you couldn't.", hint: "A promise is a promise." },
    DONE_BY_1030:         { name: "DONE BY 10:30", card: "Ten carport shows and none of them ran past curfew. The host noticed.", hint: "Ten carport shows, none over curfew." },
    MONDAY_NIGHT:         { name: "MONDAY NIGHT", card: "A good show on a Monday. Nobody believes you.", hint: "Have a good night on a Monday." },
    WEEKEND_PICK:         { name: "WEEKEND PICK", card: "A band picked your Saturday over another booker's.", hint: "Get picked for a Saturday." },
    SWAP:                 { name: "SWAP", card: "Your band on their bill, their band on yours. Two towns, one handshake.", hint: "Trade shows with another town's booker." },
    FIRST_SHOW_EVER:      { name: "FIRST SHOW EVER", card: "A band played its first show ever on your bill. They'll say so for years.", hint: "Give a new band its first show." },
    PIT_TO_STAGE:         { name: "PIT TO STAGE", card: "A kid who stood up front at your shows has a band now.", hint: "Watch somebody from the crowd start a band." },
    THEY_WENT_ON_TOUR:    { name: "THEY WENT ON TOUR", card: "A band you put on got in a van and left town to play. They'll come back different.", hint: "See a local band you put on go on tour." },
    SAME_ROOM_25:         { name: "SAME ROOM, 25 TIMES", card: "Twenty-five shows in one room. You know which outlet trips the breaker.", hint: "Book 25 shows in one room." },
    LAST_SHOW_IN_ROOM:    { name: "LAST SHOW IN THE ROOM", card: "You booked the last show in a room before it closed. Somebody took the door sign home.", hint: "Rooms don't last forever." },
    CONDOS:               { name: "CONDOS", card: "The room sold. There'll be something with a gym where the stage was.", hint: "Rooms get sold." },
    COPS_CAME:            { name: "COPS CAME", card: "A show ended with lights in the driveway. Everybody went home. Nobody got hurt.", hint: "Not every night ends on the last song." },
    RAINED_OUT:           { name: "RAINED OUT", card: "It rained on an outdoor show and people stayed. The drum kit played under a tarp.", hint: "Outdoor shows have weather." },
    COUCH:                { name: "COUCH", card: "You lost your place. The tin lives under somebody else's cushion now. You still booked the Thursday.", hint: "Some months are worse than others." },
    ROOM_TOWN_DIDNT_HAVE: { name: "THE ROOM THE TOWN DIDN'T HAVE", card: "The all-ages room lasted a year. Kids who were fifteen at the first show are sixteen now.", hint: "Keep an all-ages room open for a year." },
    SHOWS_50:             { name: "50 SHOWS", card: "Fifty shows. You've stopped counting them, except at the door.", hint: "Play 50 shows." },
    SHOWS_100:            { name: "100 SHOWS", card: "A hundred shows. You still owe the sound person for a cable.", hint: "Play 100 shows." },
    SHOWS_250:            { name: "250 SHOWS", card: "Two hundred and fifty. Somebody asked how you started, and you told them about the tin.", hint: "Play 250 shows." },
    TEN_YEARS:            { name: "TEN YEARS", card: "Ten years of answering bands. You've written the letter in your head a few times.", hint: "Book for ten years." }
  }
};
