/* Scene Booker — content/feed.js   (role CONTENT)
 * THE FEED: what people in the scene post after a show, the morning after, and on a day with no show at all
 * (design/spec/15-show-flow.md section 11). Read by SB.Feed (js/engine/show/feed.js); never by a screen.
 *
 * Every body is a list of variants (one is picked with the TEXT stream) written like a real post from a small-town
 * punk scene: short, lowercase is fine, specific, funny or sore, never corporate, never hateful, no real band, venue
 * or person. Slots, all optional: {band} a band on the bill, {room} the room, {town} the town, {n} how many came,
 * {dow} the night of the week in lower case, {price} the door price. Variants inside a line work too: [a | b].
 *
 * handle.a / handle.b    made-up handle parts, joined as a + b (or a + '_' + b). Lowercase, no real accounts.
 * tier.<VERDICT>         SHOW posts about the night as a whole, by how it went (ROUGH THIN HELD GOOD TALKED).
 * cause.<CAUSE>.UP|DOWN  SHOW posts about one thing that helped or hurt. These carry that cause's lesson.
 *                        A list must only hold lines true of every night that cause fires on. Where two opposite
 *                        nights share a cause it splits: ROOM_FIT.DOWN (the room was too big for the crowd) and
 *                        DOWN_FULL (too small: people turned away, or 90 percent full or more); FLYER_INFO.DOWN_<FACT>
 *                        (DOORS VENUE AGES PRICE: the first fact the flyer left out), else the plain DOWN.
 *                        HOSPITALITY.UP_FED / DOWN_NOFOOD: the food lines, only on a night the show fed the bands / did not (slots.fed).
 * any.UP|DOWN            the fallback for a cause with no lines of its own.
 * band.THANKS|SORE       BAND posts from a band on the bill, by how they were looked after. THANKS_FED: the thanks that
 *                        mention food, used only when the show really fed the bands (show.prep.food).
 * job.ANY                a post noticing a job done late or skipped (carries that job's lesson).
 * settle.ANY             a post noticing how the money was settled (carries the settle lesson).
 * morning.STORY          the morning after: a story from the night.
 * morning.COMPLAINT      the morning after: somebody sore about something with no cause behind it.
 * oldhead.UP|DOWN|TOWN   OLDHEAD posts comparing the scene to what it was, after a good or bad night, or any day.
 * outoftown.SHOW|TOWN    OUTOFTOWN posts from somebody who isn't from here, about the show or the town.
 * town                   TOWN posts with no show behind them.
 * regulars               the four named regulars (SB.Crowd.named, round 3 B6). Slots: {name} the regular's first name,
 *                        {room} the room ({room} in DOOR.LIST is the room that filled up the night they wrote their name
 *                        down), {band} the top band on the bill, {town}, {dow}, {n} how many came.
 *   DOOR.<FIRST|BACK|LONG_TIME|NEW|LIST>  a ticker line as the doors open (the game's own voice, a full sentence):
 *                        FIRST came last time too, BACK missed one, LONG_TIME missed more or a long while, NEW the first
 *                        time they come (you meet them), LIST the one from the notebook passed down a full door's line.
 *   POST.<GOOD|ROUGH|FULL> the regular's post after a show they came to, in the feed's lowercase post register.
 *   GONE.<MOVED|TURNED_AWAY|NOT_MY_BANDS|BUSY> the one text a regular sends when they stop coming, in their own words.
 *   SUBJECT              the subject of that text.
 * Data only: one assignment, no functions. A later writer grows this into the full catalogue.
 */
SB.Content.feed = {
  handle: {
    a: [
      "basement",
      "damp",
      "gutter",
      "rust",
      "possum",
      "static",
      "feral",
      "busted",
      "sweaty",
      "swamp",
      "cheap",
      "sad",
      "loud",
      "dented",
      "humid",
      "flat",
      "gravel",
      "crusty",
      "soggy",
      "tired",
      "burnt",
      "broke",
      "grim",
      "moldy",
      "damp",
      "sticky",
      "skate",
      "van",
      "parking",
      "porch",
      "garage",
      "copyshop",
      "staple",
      "tape"
    ],
    b: [
      "rat",
      "kid",
      "goblin",
      "witch",
      "ghost",
      "dad",
      "grrl",
      "punk",
      "tapes",
      "zine",
      "possum",
      "gremlin",
      "boy",
      "creep",
      "pit",
      "moth",
      "roach",
      "slug",
      "crow",
      "hound",
      "mess",
      "nerd",
      "lizard",
      "freak",
      "gutterball",
      "spider",
      "frog",
      "wolf",
      "teeth",
      "bones",
      "sludge",
      "fuzz"
    ]
  },
  tier: {
    TALKED: [
      "still can't hear out of my left ear and i regret nothing. {room} last night was the one",
      "if you missed {band} last night i'm sorry for you specifically",
      "{n} people in {room} on a {dow} in {town}. who are you people. where have you been. come back",
      "that was the best night in {town} in a long time and i will not be taking questions",
      "somebody in the pit lost a shoe and the whole room helped look for it. scene is healing",
      "my ribs hurt and my voice is gone and my mom thinks i have a cold. best {dow} of my year",
      "i watched a kid who's never been to a show cry at the end of {band}'s set and then buy two shirts. that's the whole thing right there",
      "people were standing on the speaker cabinets. {room} has a low ceiling. nobody cared",
      "{n} of us in a room that holds maybe that many and everybody sang the last one. i'm still hoarse",
      "somebody asked me this morning if there was a show last night, because they heard it from three people. yes. there was",
      "the line for the bathroom at {room} was longer than most of my shows last year and i have never been happier to wait"
    ],
    GOOD: [
      "good night at {room}. good bands, good people, nobody being weird. that's all i want",
      "{band} were so good last night i bought a shirt i can't afford",
      "solid {dow}. {room} was full enough to feel like something was happening",
      "went for one band and stayed for all of them. that never happens",
      "got home at midnight with my ears ringing and a flyer in my pocket. a good {dow}",
      "{band} played like they had something to prove and then everybody else did too",
      "full enough that you had to turn sideways to get to the merch table. that's my favorite kind of full",
      "nobody checked their phone during the sets, which is basically a miracle now",
      "it started on time, it ended on time, and i still got to see every band. i didn't know that was allowed",
      "a good crowd at {room} and a lot of faces i didn't know. somebody's been spreading the word",
      "ran into three people i hadn't seen since the old house closed. {dow} nights are for that"
    ],
    HELD: [
      "decent turnout at {room} last night. not packed, not dead. bands were tight",
      "fine show. {band} had a couple songs that stuck in my head all morning",
      "regular old {dow} show, which honestly is what keeps a town going",
      "a {dow} show that happened and was fine. i'll take fine, fine is how you keep a place open",
      "about {n} people, a couple of great sets, one band i could've skipped. that's a normal night and i like normal",
      "not the biggest crowd but the ones who came were into it. {band} got a real singalong going on the second song",
      "went by myself and talked to nobody and had a nice time anyway. {room} is easy like that",
      "couldn't tell you it was a big night. couldn't tell you it wasn't worth going either",
      "the kind of show you won't remember in a year but you'll remember going to a hundred of them"
    ],
    THIN: [
      "maybe {n} of us at {room} last night. the bands played like it was a hundred though, respect",
      "where was everybody last night. {band} deserved a bigger room",
      "kind of a quiet one. good sets, just not a lot of bodies",
      "counted {n} heads at {room} and then stopped counting because it felt rude",
      "the openers played to the door person and one dog. the dog stayed for the whole set though",
      "i keep thinking about how hard {band} tried last night for a room that big and that empty",
      "stood in the back so the bands wouldn't see how few of us there were. they saw",
      "somebody said it's a school night. somebody else said it's always a school night. they're both right",
      "nobody's fault exactly. the show was good, the {dow} was bad, and the rest is just how it goes"
    ],
    ROUGH: [
      "that one was rough. you could hear the ice machine between songs",
      "felt bad for {band} last night. maybe {n} people and one of them was running sound",
      "not every show is the show. still glad i went. somebody had to",
      "the singer apologized to the room twice. nobody in the room was mad. that's the sad part",
      "{n} people, one working fan, and a band that had driven all day. i bought a shirt out of guilt",
      "i've been to worse but i can't think of when. the bands were good and it still felt like a waiting room",
      "{band} thanked us for coming and you could hear the whole room wishing we were more of us",
      "left early and felt bad about it. i'm saying that so somebody else tells me they felt the same",
      "someone's grandma could've sold more tickets than whatever happened with this one"
    ]
  },
  cause: {
    GENRE_MIX: {
      UP: [
        "the whole bill made sense together. nobody went outside during a set, that's how you know",
        "went in not knowing half the bands and every one of them sat right next to the one before it. whoever put that bill together listens to a lot of records",
        "the loud band and the weird band and the sad band all fit in one night somehow. nobody left to smoke between sets",
        "bill made sense start to finish. i danced to something i'd never heard because the band before it had me warmed up",
        "everybody on the bill was a different kind of fast and it still felt like one show"
      ],
      DOWN: [
        "half the room went to the parking lot every other band. weird bill. good bands, just not together",
        "the kids who came for one band stood at the back for the next one. nobody was wrong, the bill just split the room",
        "a bill where the bands don't sound anything alike means little crowds that never overlap. i watched it happen",
        "the pit opened for one band and closed for the next. you could see people checking the time",
        "love every band on that bill on their own. together it was like a mixtape made by someone who hadn't heard the songs"
      ]
    },
    GEN_MIX: {
      UP: [
        "love a show where a fifteen year old and somebody's dad are in the same pit",
        "a nine year old on her dad's shoulders next to a guy who's been going since the eighties. that's a show",
        "all the ages in one room and nobody being weird about it. the kids got the front and the old guys held the back",
        "my mom came for the first time and stayed for the whole thing. she bought a button"
      ],
      DOWN: [
        "kids left before the last band and the older crowd showed up after the first. nobody saw the whole show",
        "the younger crowd cleared out right after the early bands and the late crowd showed up for the last two. it was like two different shows",
        "the younger crowd and the older crowd stood on opposite sides of {room} all night and never really mixed",
        "half the people who'd normally come wanted an early night and the other half wanted a late one. the bill didn't pick a side",
        "the room felt like it was waiting for a different crowd the whole time"
      ]
    },
    ORDER: {
      UP: [
        "they got the order right last night. built up the whole time and ended loud",
        "opener got everybody in the door early, the middle band got us loud, and the last one wrecked us. if i built it myself i couldn't do better",
        "first band played to a half full room and people kept coming in, and by the closer you couldn't move. that's the shape you want",
        "they saved the best one for last and nobody left before it. you could feel everyone staying",
        "whoever set the order thought about it. you could tell",
        "we got to play second and the room was already warm and the last band had everybody for it. nobody got buried"
      ],
      DOWN: [
        "why was the biggest band on second. half the room left after them and the closer played to the walls",
        "the band everyone came for went on first to nobody. by the time the people showed up they'd missed it",
        "put the quiet band last after the loud ones. it was a lovely set to whoever was left",
        "everybody left after the second band and then the last two played to the sound guy. it was all there in the order",
        "i came late on purpose because the flyer said who was headlining and then they played first. i missed it and i'm still mad",
        "the middle band was the weakest one and they went on right when the room was full. wasted it"
      ]
    },
    RUNTIME: {
      UP: [
        "in and out by midnight, every band played a real set. that's a good night",
        "every band played a real set and it was done before midnight. everybody got home and nobody was grumpy at work today",
        "changeovers took five minutes and nobody was standing around holding a cable. that's what makes a night",
        "last bus was still running when it ended. i can't remember the last time that happened"
      ],
      DOWN: [
        "last band went on way past midnight. i have work. i love you but i have work",
        "we sat through forty minutes of sound check in the middle of the show. i know the drummer's kit was a pain but still",
        "the last band started so late that by then half the room had driven home. they played to the people who were too tired to leave",
        "my ride left at eleven. i missed the band i came for. nobody told us the middle ones would run that long",
        "one band played way past their time and everybody after them paid for it. a clock on the wall would have saved everybody",
        "someone's mom was waiting in the parking lot with the engine running for over an hour. that's on the bill, not the kid"
      ]
    },
    ROOM_FIT: {
      UP: [
        "{room} was the perfect size for that. packed but you could still breathe",
        "room was right for the crowd. you could see the stage from anywhere and still be close",
        "everybody fit and nobody was against the wall. the band was in the middle of us, not above us",
        "small enough that the quiet parts mattered and big enough that the loud parts didn't hurt. whoever picked that room did it right"
      ],
      DOWN: [
        "{room} was way too big for that bill. felt like a show in a gym",
        "the room felt way too big for the crowd we had. you could hear every footstep",
        "empty spots everywhere. it looked sadder than it was because the room was too big for us",
        "{room} swallowed the crowd. the band was great and it still looked like nobody came"
      ],
      DOWN_FULL: [
        "{room} was so packed i watched the whole set through somebody's armpit and i'm not even tall",
        "the line outside went down the block and a lot of them never got in. the fire guy would've had a heart attack",
        "had to leave my spot at the front to find the bathroom and couldn't get back. {room} is too small for a night like that",
        "you couldn't move in {room}. that bill needed a bigger room"
      ]
    },
    AGE_GATE: {
      UP: [
        "all ages and the kids came out. that's the future of this town right there",
        "there were kids with x's on their hands in the front and they were the best part of the room. let them in",
        "my sister's first show and she's sixteen and she got in. she's been talking about it since",
        "the all ages sign on the door means half the people were under eighteen and the energy showed it"
      ],
      DOWN: [
        "my little brother got turned away at the door. that show should've been all ages",
        "there was a girl crying at the door because she'd saved up for the ticket and was a year too young. that's a bad way to start a night",
        "21 and up for a show with three bands that have teenagers in them. the teenagers couldn't see their own band",
        "the kids that make half of this scene were standing outside the whole night. just so you know",
        "a bunch of us can't get into bar shows. it's a small town. we need somewhere to go"
      ]
    },
    NIGHT: {
      UP: [
        "{dow} was the right night for that one. everybody was out anyway",
        "{dow} night, nothing else going on, nobody had to be anywhere. it showed",
        "a {dow} was the right call. people had cash and nowhere to be",
        "got the day off so the {dow} show worked. a lot of people did, i could tell from who was there",
        "people go out on {dow}s. who knew"
      ],
      DOWN: [
        "who books a show like that on a {dow}. i wanted to go so bad and i had a 6am",
        "it was a {dow} and half my friends had work at six. they told me they were coming, they did not come",
        "the show was good and half the town was in bed by ten. a {dow} is rough",
        "my whole shift runs late on {dow} and i missed everything but the last two bands. i'd have gone on any other night",
        "{dow} again. the people who can't go on {dow} are the same people who always can't go on {dow}",
        "not a {dow} kind of crowd. good bands, wrong day, nobody to blame but the calendar"
      ]
    },
    PROMO_ANNOUNCE: {
      UP: [
        "saw this announced weeks ago and had it on my calendar the whole time",
        "i saw the announcement weeks out and cleared the night. that's how you get my money",
        "the date was out early enough that my friend drove up from the coast. she'd never have made it on a week's notice",
        "heard about this one a month ago and every time i forgot someone reminded me. good lead time"
      ],
      DOWN: [
        "wait that show was last night? when did they even post about it",
        "it got announced so close to the night that i'd already made plans and couldn't move them",
        "the bill went up a few days before the show. who has time to plan around that",
        "found out about the show too late to go. i would've skipped a lot of things for it",
        "if you tell people a month ahead they come, if you tell them a week ahead some of them come, if you tell them the day of it's your cousin and a stranger. i've seen it"
      ]
    },
    PROMO_FLYER: {
      UP: [
        "that flyer was on every pole downtown. you could not avoid knowing about it",
        "the flyer was in the window at every place i go. someone walked all over town with a stapler",
        "i've seen that flyer so many times it was in my dreams. i went",
        "someone made a really good flyer and put it up early. i can't believe how much that matters",
        "found the flyer on a bulletin board at the laundromat. went to the show because of it"
      ],
      DOWN: [
        "didn't see a single flyer for that show. found out from my roommate after",
        "i only saw one flyer for it and i walked past it twice thinking it was last month's",
        "nobody put it up anywhere i go. i heard about it from a guy at the bus stop",
        "i found the flyer two days after the show on a pole. that's the whole story",
        "the flyer wasn't anywhere i go. not the record store, not the coffee place, nowhere",
        "a flyer on the pole for a week, covered by something else for another show. what's the point"
      ]
    },
    PROMO_POSTERS: {
      UP: [
        "the flyer at the record store is the only reason i knew. old ways still work",
        "there's one up at the coffee place, the vinyl shop, the laundromat, the skate shop. i could walk the whole town and not miss it",
        "you can't walk into a record store here without seeing a flyer for a show. that's the old way and it's still the way",
        "somebody put a poster in the window of the bar next door and i walked in and read it for ten minutes"
      ],
      DOWN: [
        "nobody put anything up at the record store or the coffee place. that's where i find out about shows",
        "i checked the corkboard at the record store and there was nothing. i checked again. nothing. no wonder",
        "the usual places didn't have the flyer and the usual crowd didn't show. i'm not saying it's the only reason",
        "nothing at the skate shop, nothing at the laundromat. the people who go to those places never found out"
      ]
    },
    PROMO_SHARES: {
      UP: [
        "every band on the bill shared it and it showed. friends of friends everywhere",
        "every band posted it. every band's friends posted it. i saw it ten times and finally went",
        "three of the four bands put it on their pages, and it spread to places i wouldn't have seen it",
        "a bunch of locals reposted the bill and the crowd looked like it"
      ],
      DOWN: [
        "none of the bands even posted about their own show. come on",
        "one band posted it once, at midnight. that's not telling anybody",
        "nobody on the bill posted the show except the one who made the flyer. the bands could've done more",
        "i follow all four bands and none of them said a word about this show on their pages"
      ]
    },
    PROMO_DMS: {
      UP: [
        "somebody texted me personally to come and that's why i went. it works",
        "somebody sent me a personal message about it. i don't go to everything but i went to that",
        "my friend texted me the night before saying i had to come. she was right",
        "i got a personal invite to this one and i felt bad not going. so i went. so glad i did"
      ],
      DOWN: [
        "i didn't even know about it and my friends who did never told me. nobody sent anything my way",
        "i only found out because i ran into someone at the grocery store. a text would've helped",
        "if somebody had messaged me i would have come. i'm not hard to reach"
      ]
    },
    PROMO_PUSH: {
      UP: [
        "the reminder the day of got me off the couch. thank you whoever posted that",
        "got a reminder that morning and i'd forgotten the show was that night. made it by the second band",
        "the day-of post saying doors at eight saved me. i'd been guessing",
        "somebody reposted the bill at five o'clock and i left work early because of it"
      ],
      DOWN: [
        "forgot it was even happening until i saw stories from inside. a reminder would've been nice",
        "i meant to go and forgot. nobody said anything that day. that's a lot of my friends",
        "no post, no reminder, nothing the day of. we all just assumed it wasn't happening",
        "i went to bed thinking it was next week. a reminder would have fixed that"
      ]
    },
    DOOR_PRICE: {
      UP: [
        "cheap door, good bands. this is the way",
        "{price} at the door and a whole bill of bands. i left with a lot of music",
        "the door was easy and nobody got weird about it. i gave a little extra",
        "cheapest night out in {town} and the best one",
        "the door was low enough that i brought a friend who'd never been. she'd have skipped it if it cost more"
      ],
      DOWN: [
        "kind of a lot at the door for a local {dow} show. i went but my friends bailed",
        "{price} at the door for local bands. i went but i didn't buy anything after that",
        "the door was {price} and i didn't have it. a lot of us stood outside and listened through the wall",
        "the price scared off half my group. we're all broke. i went home and played records",
        "that's a lot for a {dow} show. i get it, bands need gas, but you'll lose the people who can't afford it"
      ]
    },
    SOUND: {
      UP: [
        "sound at {room} was actually good last night. could hear the vocals and everything",
        "the guitars sat in the mix and the vocals came through. i didn't have to read lips",
        "somebody who knew what they were doing was behind the board. the bass didn't take over the room for once",
        "i could hear every word and i'm not even close. you can't fake that",
        "monitors worked, nobody was yelling about it, and the whole night felt calm because of it"
      ],
      DOWN: [
        "sound was mud. i know the songs and i couldn't tell which one they were playing",
        "the PA cut out in the middle of the second song and took six minutes to fix. the band handled it better than the room did",
        "feedback so bad i went outside to get away from it and could still hear it",
        "the vocals were buried the whole night. you could tell the singer was great, you just couldn't hear him",
        "bass was so loud it shook my fillings and the singer was a whisper under it. somebody should've turned a knob",
        "one mic for the whole night and it was held together with duct tape. i love it but i couldn't understand a word"
      ]
    },
    COMPETITION: {
      UP: [
        "nothing else going on last night so everybody ended up at {room}",
        "nothing else on in the whole county that night. everybody was there",
        "the only show in town on a night when everybody was bored. the room filled itself"
      ],
      DOWN: [
        "two shows on the same night in a town this size. we split the crowd in half again",
        "there were two good shows at once and i went to the other one. i felt bad. i missed the one i'd been waiting for",
        "somebody booked the same night across town and we all had to pick. the room was half what it should've been",
        "my friends split up, half went to one show and half to the other. every band in town lost a little",
        "i saw both flyers on the same pole. two good bills, one night, one body"
      ]
    },
    TOWN_EVENT: {
      UP: [
        "there was a street fair the same night and a lot of people wandered in from it with nothing to do after",
        "the game let out and people were looking for something. found us"
      ],
      DOWN: [
        "the festival downtown ate the whole town last night. rough timing",
        "the parade took the whole downtown and nobody could park. we got to the show an hour late",
        "game night, a concert at the big venue, and our show. guess which one won",
        "road closed for the fair and half the town just didn't come out. no one's fault, wrong weekend",
        "there was a big thing at the stadium and everyone I know went. the show was a casualty"
      ]
    },
    REGULARS: {
      UP: [
        "same faces as always at {room} and i mean that as a compliment. this is a family",
        "all the regulars were in the same spots they always are and it felt like walking into my living room",
        "a bunch of the old gang came out and brought new people with them. that's how a scene grows",
        "the front row was all people who've been to every show since last year. i'd know them anywhere",
        "somebody brought a casserole to the show. it was great"
      ],
      DOWN: [
        "didn't see a lot of the usual crowd last night. hope everybody's ok",
        "the usual crowd was gone and the new people didn't know the songs. it felt like a stranger's show",
        "i looked around and didn't see anybody i knew. i didn't realize how much i rely on the regulars",
        "a bunch of the regulars skipped it and the room felt flat without them"
      ]
    },
    /* HOSPITALITY fires on food and on a floor, so the lists split on what the show really did (fix list F30, G35):
     * UP and DOWN say nothing about food; UP_FED only on a night the show fed the bands (show.prep.food set);
     * DOWN_NOFOOD only on a night it did not. */
    HOSPITALITY: {
      UP: [
        "the touring band got a floor to sleep on and a place to shower. that's how you get them to come back",
        "the van parked in front of the house all night and nobody had to worry about it. whoever hosted them got it right",
        "the touring band had a floor waiting for them before they'd even loaded in. they're talking about it online"
      ],
      UP_FED: [
        "the touring band got fed before they played. that's how you get them to come back",
        "the touring band got a hot meal before their set and nobody had to ask for it. they're talking about it online",
        "somebody made pasta for the whole bill in the back of the room. that's what gets bands to come back",
        "we'd driven all day and somebody handed us a plate before we had our gear in. i'd drive back for that"
      ],
      DOWN: [
        "heard the touring band slept in their van. we're better than that",
        "the touring band asked three people where to sleep and nobody had an answer",
        "someone from the band was asking me for a charger and a place to park. nobody was looking out for them"
      ],
      DOWN_NOFOOD: [
        "heard the touring band slept in their van. we're better than that",
        "the touring band asked three people where to sleep and nobody had an answer",
        "no food, no water, no place to crash. the touring band got a good set in and a long drive home",
        "someone from the band was asking me for a charger and a place to park. nobody was looking out for them",
        "we ate gas station burritos in the parking lot. the show was great, though"
      ]
    },
    PAY: {
      UP: [
        "bands got paid real money last night. the door went to the people who played",
        "the bands got paid at the end of the night and everybody counted it in front of each other. no mystery",
        "someone ran the door honestly and gave every band their cut. that's the whole thing",
        "the band said it was the best pay on the whole tour. that gets repeated",
        "we got paid in cash before we left the building. we'll be back"
      ],
      DOWN: [
        "heard the bands barely got gas money. that's how towns get skipped",
        "heard the bands split hardly anything between them. that doesn't cover the van, let alone the drive",
        "the touring band looked at what they got at the end of the night and didn't say anything. that says enough",
        "the bands drove home with less than the night was worth. nobody did it on purpose, it still stinks",
        "the band played their hearts out and went home with gas money. they'll remember that when they plan the next tour"
      ]
    },
    SAFETY: {
      UP: [
        "somebody got too rowdy and got walked out quick and nobody made it a thing. good door",
        "somebody was bothering a girl near the front and three people stepped in before she even said anything. i love this town for that",
        "there was a fight brewing and someone with a calm voice talked it down. nobody got hurt",
        "the door person checked everyone's bags and nobody got mad about it. it was fine"
      ],
      DOWN: [
        "there was a guy being a creep all night and nobody did anything about it. not ok",
        "a guy was grabbing people in the pit and it took forever for anyone to say something. the girls near me left",
        "someone got hurt in the pit and there was no first aid kit. we used a shirt",
        "a drunk guy wandered in with a bottle and made everyone nervous. nobody at the door stopped him"
      ]
    },
    FLYER_INFO: {
      UP: [
        "flyer had everything on it. time, place, price, all ages. no guessing",
        "flyer said doors at seven, music at eight, five bucks, all ages. i showed up at ten to eight and it was right",
        "the flyer had the address, the price, who's playing and what time. i've seen a hundred flyers without that",
        "everything i needed was on the flyer. no guessing, no messaging someone to ask"
      ],
      DOWN: [
        "the flyer left out something you need to know to go. i had to ask around to find out",
        "the flyer looked great and didn't tell me what i needed. i had to message somebody to ask",
        "pretty flyer, missing the basics. half my friends gave up before they figured it out"
      ],
      DOWN_DOORS: [
        "the flyer didn't say what time doors were so i showed up after the first band",
        "flyer said nothing about the time. i showed up late and they'd already played two sets"
      ],
      DOWN_VENUE: [
        "the address wasn't on the flyer. i had to ask three people. i almost gave up",
        "flyer had the bands but not where. i drove around for twenty minutes"
      ],
      DOWN_AGES: [
        "nobody knew if it was all ages. i brought my little cousin and had to take her home",
        "the flyer didn't say if it was all ages, so half my friends assumed it wasn't and stayed home"
      ],
      DOWN_PRICE: [
        "flyer had the bands and the date but no price. when i got to the door it was more than i had on me",
        "nobody knew what it cost to get in. a couple of my friends didn't risk it"
      ]
    },
    VENUE_REP: {
      UP: [
        "{room} always treats people right. i'll go to anything there",
        "people say {room} is the nice one in town and now i get it. they treat the bands and the kids well",
        "everybody who goes to {room} says the same thing: it's good people. it showed",
        "the owner came out and shook everyone's hand. i like a place that remembers who i am"
      ],
      DOWN: [
        "i don't love going to {room} and i know i'm not the only one",
        "{room} has a reputation and last night didn't help. a lot of people stay away on principle",
        "i heard from two different bands that they don't like playing {room}. i didn't want to believe them",
        "i left {room} last night feeling like i'd been in a place nobody cared about. no one looked up when i came in"
      ]
    },
    PROMO_EXIT: {
      UP: [
        "i got a flyer handed to me at the last show downtown and here i am. the guy even told me which band to watch for",
        "somebody was working the line outside the show last week with a stack of flyers. i came because of that",
        "they handed me a flyer after a show i was already at, so i knew i liked the kind of thing. made sense to come"
      ],
      DOWN: [
        "nobody was handing out flyers at the other shows this month. the people already out on a friday never heard about this one",
        "the crowd that goes to every other show in town mostly missed this one. nobody had told them at the doors that week"
      ]
    },
    DOOR_COUNT: {
      UP: [
        "whoever was at the door kept count by hand and got the number right. i like seeing it done",
        "tallied the door on a notepad all night. that's how it should be run"
      ],
      DOWN: [
        "the door guy lost count somewhere around forty and just started guessing. bands deserve a real number",
        "no one was keeping track at the door. a lot of people slipped in and the bands got shorted for it",
        "i paid and didn't get a stamp. i watched about ten people walk in who hadn't paid. that's how a door falls apart"
      ]
    },
    TREND: {
      UP: [
        "the kids are all starting bands that sound like this one and the room was full of them. good timing",
        "everybody under twenty was here. that sound is what's coming up and it showed"
      ],
      DOWN: [
        "the sound the bill was built on has gone out of style around here. the old fans came and the kids stayed home",
        "nobody under twenty-five was in the room and that told me something. the band was tight, it's just not the thing right now"
      ]
    },
    DRAW_AWAY: {
      UP: [
        "the touring band had done their homework and brought a couple of locals who'd seen them somewhere else. the crowd was real",
        "a band from out of town and the room actually knew who they were. word travels"
      ],
      DOWN: [
        "the band said they pull two hundred at home. that was not the number we saw. nobody knows a band the first time through",
        "a touring band nobody here had heard of, and the crowd was whatever the locals brought. they were great and the room didn't care yet",
        "heard they drew a hundred in the last town and maybe a dozen here. it doesn't carry"
      ]
    },
    LOCAL_DRAW: {
      UP: [
        "a local band on the bill brought their whole crew. the room was full of their cousins and coworkers and i loved it",
        "had a hometown band on the bill and they packed the place. you want a few of those on every night",
        "somebody's whole high school class showed up for their friend's band. they stayed for all of it"
      ],
      DOWN: [
        "the local band went on early and half the room left right after. nobody stayed for the rest",
        "the people who came for the hometown band didn't stay for the touring act. that's a hard thing to watch"
      ]
    },
    OVERUSE: {
      UP: [
        "a band that hadn't played here in a few months came back and everybody who loves them showed up",
        "it had been a while since that band played in {town} and people had been missing them. you could feel it"
      ],
      DOWN: [
        "this is the fourth time in six weeks the same band has played here. i love them but i've seen it",
        "same bands, same room, same people. we're all getting tired of each other",
        "i skipped this one because i saw the same bill last month. someone should've mixed it up"
      ]
    },
    REPEAT: {
      UP: [
        "a band came back to play to a crowd that remembered them. that's what you want",
        "they played here before and half the room knew every word. it paid off"
      ],
      DOWN: [
        "same band, same set, same room. i heard it all last time and it was the same",
        "i saw the same two bands play together twice in a month. i like them but i know their order now"
      ]
    },
    ADVANCE: {
      UP: [
        "the touring band said everything was set up before they got here, and honestly you could tell. the show started on time",
        "somebody called the band the day before and went over everything. the load in was easy"
      ],
      DOWN: [
        "the band showed up and nobody knew they were coming. no one had their name, nobody knew where they were sleeping",
        "load in was a mess because nobody had asked what gear they needed. we hunted for a bass cabinet for twenty minutes"
      ]
    }
  },
  any: {
    UP: [
      "whoever put this one together knew what they were doing",
      "little things went right last night and you could feel it",
      "something clicked last night. nobody could say what but everybody felt it",
      "it was one of those nights where the small stuff all went right"
    ],
    DOWN: [
      "something was off last night and i can't put my finger on it",
      "good bands, but the show around them could've been better put together",
      "it wasn't a bad show, there were just a few things that bugged me all night",
      "i'd go again, but a few of the details could've been better"
    ]
  },
  band: {
    THANKS: [
      "thank you {town}! {room} was so good to us. we'll be back",
      "one of the best nights of this run. thank you to everybody who came out and bought a shirt",
      "{band}, {town}, {room}. what a night. we'll be sore tomorrow and happy about it",
      "best crowd we've had on this run. you made us feel like we were home",
      "every person that bought a shirt, we saw you. we're going to spend it on gas and eat well tonight",
      "wow. the promoter told us what to expect and it was even better. {town} knows how to do this"
    ],
    /* only on a night the show really fed the bands (show.prep.food set) */
    THANKS_FED: [
      "got fed, got paid, got treated right. {town} you are the real deal",
      "thanks for looking after us and thanks for the snacks. we're coming back",
      "somebody made us a real dinner before load in and we haven't stopped talking about it. thank you {town}",
      "{room} had food waiting for us when we pulled in, and after six hours in the van that meant a lot. thank you"
    ],
    SORE: [
      "kind of a weird night in {town}. thanks to the few who came out",
      "love the people, didn't love how that one was run. we'll see",
      "drove a long way for that one. not mad, just tired",
      "not going to say who, but we showed up and nobody knew where to put us. long night",
      "nobody really looked after us. we love a lot of people here but that one stung",
      "we drove a long way for a small room. you do what you can",
      "played the whole set into a mic that didn't work. still did it. don't know what else to say",
      "nobody told us when load in was, so we sat in the van for two hours. next time, let's talk first"
    ]
  },
  job: {
    ANY: [
      "felt like this show came together last minute. you could tell",
      "would've brought more people if i'd known about it sooner",
      "the whole night seemed like it was patched together an hour before. that's fine for friends, tough for strangers",
      "a lot of little things got sorted at the last minute. you could see it from the floor",
      "you can tell when the details were taken care of earlier in the week. last night you could tell they weren't",
      "some of it felt like a rush job. the bands made up for it, mostly"
    ]
  },
  settle: {
    ANY: [
      "heard the money at the end got a little weird. pay the bands first, always",
      "whoever ran the door last night, square up with the bands. that's the whole job",
      "i overheard the bands doing math in the parking lot at the end of the night. nobody should have to do that",
      "the door money got split on a napkin and not everyone agreed. that's avoidable",
      "bands should be paid before the person running things goes home. that's all",
      "no hat got passed, but nobody told the bands what they got either. a number would've been nice",
      "it's nobody's fault but the end of the night was a mess when it came to the cash. a plan would've fixed it"
    ]
  },
  morning: {
    STORY: [
      "somebody's dog got into {room} during the last band and just sat by the stage the whole set",
      "ended up at the waffle place at 2am with half of {band}. great people",
      "the bass player broke a string on the first song and just kept going. punk",
      "i lost my keys at {room} and a stranger found them and drove them to my house this morning. this town",
      "the singer of {band} jumped off the stage and landed on my friend and they're best friends now",
      "the drummer from {band} got a flat on the way home and four strangers from the show stopped to help",
      "there was a power cut in the middle of the third song and the whole room finished it with no amps. it was the best part of the night",
      "someone's grandma showed up and requested a song. the band didn't know it but they tried",
      "a kid i've never seen before was selling hand sewn patches out of a shoebox and i bought six",
      "after the show we all stood in the parking lot for an hour. nobody wanted to go home",
      "the bass player's little sister was on merch and sold out of shirts before the last band",
      "ended up giving a stranger a ride and he turned out to be in the next band on the bill. small town",
      "they ran out of ice at {room} and somebody from the audience ran to the gas station and came back with six bags. no one asked",
      "a dog ran across the stage during the quiet song. the singer said hi to the dog and kept going"
    ],
    COMPLAINT: [
      "the bathroom at {room} is a crime scene and somebody should know",
      "can we stop parking in front of the neighbor's driveway. we're going to lose another spot",
      "whoever took my jacket off the back of the chair, it's not even a good jacket, bring it back",
      "please stop talking through the quiet songs. we can hear you",
      "whoever left the back door propped open all night, the neighbors are going to call. just close it",
      "somebody threw up in the bushes at {room} and then somebody else did too. bring a bucket next time",
      "can we please not leave beer cans on the neighbor's lawn. it's what ends a show space",
      "my ears are still ringing and i didn't bring plugs. i'm learning that lesson again",
      "the door guy wouldn't take a five when i was fifty cents short. i know it's the rules but it made me feel small",
      "the merch table was on the only walkway to the bathroom. i got stuck with a stack of zines for ten minutes",
      "it was so hot in there i thought i'd pass out. someone open a window or a door or something",
      "the dude who talked through the whole set, we all heard you, we all hated it"
    ]
  },
  oldhead: {
    UP: [
      "been going to shows in {town} for twenty years and last night felt like the good old days. maybe better",
      "used to be we had to drive two hours for a night like that. glad the kids don't have to",
      "haven't seen a room that lit up since the old house shows in the nineties. i'm not ashamed to say i teared up",
      "kids today can walk to a good show and it won't cost them a day's pay. we had to hitchhike to see anything like that",
      "i stood in the back and watched kids do exactly what we used to do and it made me glad nobody ruined it",
      "twenty years ago the bands were worse and the sound was worse and the people were just as good. that hasn't changed"
    ],
    DOWN: [
      "in my day we'd have packed that place out. go to shows, people",
      "remember when the whole town came out for anything with a guitar in it. what happened",
      "we used to do a show on a tuesday and fill the room. now a saturday doesn't do it. i don't have the answer",
      "the old spot would have booked that bill in a heartbeat and nobody would have complained about the door. i'm just saying",
      "i've been in this town long enough to see what happens when people stop showing up. it doesn't come back easy",
      "everybody was on their phone. in my day you had to look at the band because there was nothing else to look at"
    ],
    TOWN: [
      "there used to be a show every weekend in a different garage on this side of town. bring it back",
      "the old spot that closed in the 2000s still had the best sound this town ever had. no notes",
      "kids keep asking where the scene is. you're standing in it. book something",
      "we used to put flyers on telephone poles with a staple gun and a prayer. people actually came",
      "somebody ought to write down every house show that ever happened in this town. the stories alone",
      "the old record store had a corkboard that was the whole scene. you walked in and learned what was happening that week",
      "when i was a kid the scene was a few kids, a garage and a borrowed PA. it's still that, it just has better flyers",
      "i miss the ones that ran until four in the morning and ended with somebody's dad making eggs. different times"
    ]
  },
  outoftown: {
    SHOW: [
      "drove in from two towns over for that show and it was worth every mile",
      "didn't expect much from {town} and {town} proved me wrong. good crowd, good bands",
      "we came from three hours away and the room felt like family from the first song. had to say it",
      "first time in {town}. got lost twice. best show i've seen in a month",
      "we passed through {town} on the way to somewhere else and stayed for the show. it was the right call",
      "my friend dragged me out of town for this and i get it now. good bands, and nobody standing around posing",
      "we play small rooms everywhere. this one felt different, in a good way. thank you"
    ],
    TOWN: [
      "hearing good things about the shows in {town} lately. might have to make the drive",
      "our band is trying to route through {town} next tour. who books there these days",
      "{town} has a scene now? since when. tell me more",
      "we're booking a short run and someone told me to hit {town}. who do i talk to",
      "heard {town} has a place where touring bands can crash. is that real",
      "a band i love played {town} last month and now i'm trying to find the date. any tips",
      "never been to {town} but everyone says it's worth the drive. putting it on the list",
      "if anyone in {town} has a floor and a hot meal for a van of four, tell me. we'll make it worth your while"
    ]
  },
  town: [
    "anybody got a practice space for rent. we are loud but we are polite",
    "looking for a drummer. must own a car. must like bands nobody's heard of",
    "who's going to the show this weekend. need a ride from the west side",
    "the record store got a new box of used tapes and i am going to be broke",
    "reminder that we need more all ages shows in {town}. kids got nowhere to go",
    "made a zine about every show i went to this year. it's six pages. it's free. find me",
    "does anybody have a working PA they'd lend for a house show. we'll feed you",
    "somebody start a band that sounds like the stuff on that tape i keep talking about",
    "found a flyer from a show in 2009 stuck inside a book at the library. the lineup is all bands i've never heard of. i love it",
    "looking for somebody to split a van to the next town over for a show on the weekend. gas money and snacks",
    "the guy at the copy place knows my name now. that's how many flyers i've made",
    "lost my drumsticks at the last show. they have tape on them. if you found them, i need them back",
    "does anybody know a good place to get patches made cheap",
    "can the next show be somewhere i can park. asking for everybody with a bad knee",
    "someone left a bag of tapes outside the record store. if they're yours, i'm holding them for you",
    "i've been going to shows for a year and still don't know half the bands. introduce yourself",
    "tried to book a show at my cousin's place but his landlord said no. anybody have a garage",
    "going to be at the next show with a cardboard sign that says free hugs for anyone who lost their voice",
    "the bus doesn't run late enough for the shows. someone should start a ride share list",
    "anybody who plays an instrument and wants to jam on sunday afternoons, hit me up. no pressure to be good",
    "all ages, pay what you can at the door, and somebody is making a big pot of beans. come hungry",
    "my band's name changed again. we're going to stop doing that",
    "i made a flyer for a show that doesn't exist yet. if anyone wants to make it real, i'm available",
    "tuesday night's practice got so loud the neighbor brought us cookies and asked us to play something fast",
    "somebody cut their hand on the fence behind the venue. fix the fence, please",
    "who has an extra extension cord. we have a show on friday and the outlet's across the lot",
    "the carport at the end of my street would hold forty people. someone should talk to the guy who owns it",
    "the free show in the park was surprisingly good. why isn't there more of it"
  ],
  regulars: {
    DOOR: {
      FIRST: [
        "{name} is first in line again, with exact change.",
        "{name} is already out front when you set up the table, and holds the cash box lid down so it doesn't blow shut.",
        "{name} pays, gets a stamp, and goes straight to the same spot by the wall as last time.",
        "{name} is out front before doors again, and asks who's playing first so they can tell the people behind them.",
        "{name} hands over the money folded in half, the way they always do, and asks if you need a hand with anything."
      ],
      BACK: [
        "{name} is back, and brought two people from work.",
        "{name} is back after missing the last one, and says it was a double shift and they were sick about it.",
        "{name} is back in line, with a friend who has never been to a show here.",
        "{name} is back, pays, and asks if {band} is the band their cousin keeps talking about.",
        "{name} shows up again and says they weren't going to miss two in a row."
      ],
      LONG_TIME: [
        "{name} is in line. You haven't seen them in a while, and they say work has been eating their nights.",
        "{name} is here for the first time in weeks, and says somebody sent them a picture of the flyer.",
        "{name} turns up after a long time away and asks if you still do the door yourself.",
        "{name} is back after a long stretch, and says they almost forgot how loud {room} gets.",
        "{name} walks up to the door like they never left and asks what they missed."
      ],
      NEW: [
        "Somebody named {name} pays with exact change and asks if you do these every month.",
        "{name} is first in line, says a friend told them about {band}, and asks your name.",
        "{name} introduces themself at the door and says they live a few streets over and heard it from the porch last time.",
        "{name} pays, then waits by the door to ask when the next one is so they can ask for the night off.",
        "{name} gets here early, helps you move the table so the door can swing, and says they'll be back."
      ],
      LIST: [
        "{name} was on your list from the night {room} filled up.",
        "{name} wrote their name in the notebook the night {room} was full, and tonight they're first through the door.",
        "{name} says they were the one outside {room} who wrote their name down twice to be sure.",
        "{name} is here. They were in that line outside {room}, and they say they've been waiting for the next one since.",
        "{name} shows you the picture they took of your notebook page the night {room} filled up."
      ]
    },
    POST: {
      GOOD: [
        "i've been to most of these now and last night was one of the best. {band} was worth leaving work early for",
        "same spot by the wall as always and i didn't move all night. {room} sounded great",
        "brought my roommate to her first one last night and now she wants to know when the next one is",
        "went home with my ears ringing and a flyer for the next one in my pocket. good {dow}",
        "{n} people at {room} and i think i knew half of them by the end of the night"
      ],
      ROUGH: [
        "not the best one i've been to. it dragged in the middle and a lot of people left early, but i'll be at the next one",
        "kind of a quiet night at {room}. i stayed for all of it anyway because i like the people who put these on",
        "last night didn't really come together, but the ones before it were good, so i'm not worried",
        "i mostly stood around waiting for it to get going and it never really did. {band} tried hard though",
        "small crowd last night and you could tell the bands felt it, so i clapped extra loud to make up for it"
      ],
      FULL: [
        "got there early and good thing, because by the second band there was a line out past the mailbox at {room}",
        "{room} was packed so tight last night i couldn't get to the back for my jacket until it was over",
        "never seen that many people at one of these. i felt bad for everybody stuck outside",
        "it was so full at {room} last night that people were watching through the window. glad i always get there early",
        "packed in like that it was hot as anything, and i'd do it again tomorrow"
      ]
    },
    GONE: {
      MOVED: [
        "I moved in with my sister across the bay, so I won't make many more. {room} was the best part of my week.",
        "I got a job two hours north and I start Monday, so this is me saying thanks. I'll come down when I can, but it won't be often.",
        "We're moving at the end of the month because the rent went up again. I wanted you to know I wasn't just skipping your shows."
      ],
      TURNED_AWAY: [
        "I've come twice now and both times the door was already shut by the time I got to the front. I get it, but I'm not going to keep driving over to stand outside.",
        "Two times in a row I got to the front of the line and it was full. I'll probably wait and see if you get a bigger room.",
        "I know it's not your fault the place is small, but I've been left on the sidewalk twice and my friends have stopped wanting to come with me."
      ],
      NOT_MY_BANDS: [
        "The last few shows haven't really been my kind of thing, so I've been staying home. If you book something like the first one I came to, I'm there.",
        "I'm not mad about anything, the bands just haven't been ones I'd go out for lately. Text me when there's a louder one.",
        "I looked at the last few flyers and none of them were really for me, so I've been skipping. I still tell people about your shows."
      ],
      BUSY: [
        "Sorry I keep missing them. I picked up nights at the warehouse and I'm asleep by the time the doors open.",
        "My kid started school and the weekends are all practices and birthday parties now, so I don't know when I'll make it out again.",
        "I haven't been because I'm taking night classes, and they run late on the nights you do shows. I miss it."
      ]
    },
    SUBJECT: ["A text from {name}"]
  }
};
