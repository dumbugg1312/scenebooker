/* Scene Booker — content/flow-feedback.js   (design/spec/15-show-flow.md sections 4 and 6)
 * The words for the FLYER_INFO cause: a flyer that left off something people needed to know. Loads after feedback.js,
 * irl.js and notebook.js and adds to what they made, so it is a handful of assignments and no functions.
 *
 *   feedback.comments.FLYER_INFO.<VOICE | ANY>.<UP | DOWN>.<NEW | LEARNING | KNOWS>   as the other causes
 *   feedback.posts.cause.FLYER_INFO                                                    what the town says online
 *   feedback.flyerFacts.<fact>          how each fact is named inside a sentence ("The flyer didn't say {fact}.")
 *   irl.cause.FLYER_INFO, irl.step.FLYER_INFO                                          the lesson, about real life
 *   notebook.cause.FLYER_INFO                                                          the rule as a note
 *
 * Slots (SB.Feedback): fact (the fact the comment is about), facts (everything left off, as a list in words),
 * ages (the room's limit, "18+" or "21+"), price, and the usual ones. Flags, one per fact, for the fact the comment
 * is about: noVenue, noDate, noAges, noMusic, noPrice, noDoors, noFrom, noRules, noBands.
 * The measured effect is never above zero (the reference is a flyer that says everything), so UP is what the note
 * and a carried comment say when the flyer was complete.
 */
SB.Content.flowFeedback = {
  flyerFacts: {
    venue: 'where the show was',
    date: 'what night it was',
    ages: 'the age limit',
    music: 'what time the music started',
    price: 'what it cost',
    doors: 'what time doors were',
    from: 'where the touring band is from',
    rules: 'the house rules',
    bands: 'who was playing'
  },

  comments: {
    ANY: {
      DOWN: {
        NEW: ["People kept asking things the flyer should have told them."],
        LEARNING: ["The flyer didn't say {fact|everything it needed to}, and people had to guess."],
        KNOWS: ["The flyer left off {facts|something people needed}. Check it for the place, the date, the times, the price and the ages before you print it."]
      },
      UP: {
        NEW: ["Nobody had to ask anything about the show tonight."],
        LEARNING: ["The flyer said everything people needed, so nobody had to guess."],
        KNOWS: ["The place, the date, the times, the price and the ages were all on the flyer. People showed up on time with the right money."]
      }
    },
    DOOR: {
      DOWN: {
        NEW: ["[?noAges: I had to turn some kids around at the door. | ?noPrice: A few people got to the door without the money on them. | ?noMusic: Hardly anybody was in when the first band started. | ?noDoors: People drifted in late all night. | People at the door kept asking me things the flyer should have said.]"],
        LEARNING: ["[?noAges: The flyer didn't give the age limit, so kids came out and I had to send them home. | ?noPrice: The flyer didn't say what it cost, and a few people left when I told them. | ?noMusic: The flyer didn't say when the music started, so the first band played while people were still on their way. | ?noDoors: The flyer didn't say when doors were, and people came in late all night. | ?noFrom: The flyer didn't say where {touring|the touring band} is from, and people at the door had no idea they were on tour. | The flyer didn't say {fact|everything}, and I spent the night answering for it.]"],
        KNOWS: ["[?noAges: I sent kids home tonight because the flyer never said {ages|the age limit}. Put the ages on it every time the room has a limit. | ?noPrice: The price wasn't on the flyer, and a few people walked when they heard it. People bring the right money when the flyer gives them the number. | ?noMusic: With no music time on the flyer, the first band played to a thin room. Print doors and music both, so people know what they'll miss. | ?noDoors: With no door time on the flyer, people came when they felt like it and every band started to a half-empty room. Print the door time. | ?noRules: The flyer for a house show needs one line about respecting the space. This one didn't have it, and I was the one saying it at the door. | The flyer left off {facts|something people needed}. Check it against the list before it goes to print.]"]
      },
      UP: {
        NEW: ["Nobody at the door had questions tonight."],
        LEARNING: ["People came in knowing the price and the times, so the door was easy."],
        KNOWS: ["Everybody had the right money ready and nobody asked when the bands were on. A flyer that says everything does that."]
      }
    },
    KID: {
      DOWN: {
        NEW: ["[?noAges: we got all the way there and couldn't get in | ?noMusic: we missed the first band | i didn't really know what the deal was with this one]"],
        LEARNING: ["[?noAges: the flyer didn't say it was {ages|18 and up}, so we found out at the door | ?noPrice: the flyer didn't say how much, and i only had five bucks on me | ?noMusic: the flyer didn't say when the bands started, so we missed the first one | the flyer didn't say {fact|much}, so we kind of had to guess]"],
        KNOWS: ["[?noAges: put the ages on the flyer. four of us got a ride out there and got turned around at the door | ?noPrice: put the price on the flyer, because we have to ask our parents for the exact amount | ?noMusic: if the flyer says when the music starts we'll be there for the first band. it didn't, so we weren't | if the flyer doesn't say {fact|the basics}, half my friends just don't come]"]
      },
      UP: {
        NEW: ["everything we needed was on the flyer"],
        LEARNING: ["the flyer said the price and the ages, so i knew i could go before i asked for a ride"],
        KNOWS: ["when the flyer says the ages and the price, my friends can ask their parents that same day. that's how you get all of us"]
      }
    },
    REGULAR: {
      DOWN: {
        NEW: ["[?noVenue: I had to ask around to find out where this one was. | ?noDate: I almost came on the wrong night. | I wasn't sure when to show up for this one.]"],
        LEARNING: ["[?noMusic: The flyer didn't say when the music started, so I got there after the first band. | ?noDoors: The flyer didn't say when doors were, so I came whenever. | ?noVenue: The flyer didn't say where it was, and I had to text three people to find out. | ?noDate: The flyer didn't say what night, and I almost came on the wrong one. | ?noPrice: The flyer didn't say what it cost, so I had to go find a cash machine first. | The flyer didn't say {fact|enough}, and I had to ask around.]"],
        KNOWS: ["[?noMusic: Put doors and music both on the flyer. I came at nine because nothing told me the first band was on before that. | ?noVenue: A flyer with no place on it only works on people who already know. Everybody else gives up. | ?noDate: Without the date on the flyer nobody can put it on a calendar, and that's most of who'd come. | ?noDoors: Put the door time on the flyer. Without it people show up an hour apart and the early bands lose out. | I shouldn't have to message you for {fact|the basics}. When it's on the flyer, people plan around it.]"]
      },
      UP: {
        NEW: ["I knew right when to show up tonight."],
        LEARNING: ["The flyer had the times on it, so I was there for the first band."],
        KNOWS: ["Doors and music were both on the flyer, so I caught every band. Keep printing both times."]
      }
    },
    POSTS: {
      DOWN: {
        NEW: ["[?noVenue: where even was this | ?noDate: wait, what night was this | does anyone know the details for this one]"],
        LEARNING: ["[?noPrice: how much was it? the flyer didn't say | ?noAges: was this all ages? the flyer didn't say | ?noMusic: what time did the bands start? the flyer only had the date | ?noVenue: where was this? the flyer didn't have a place on it | the flyer didn't say {fact|much}, i had to ask in the comments]"],
        KNOWS: ["[?noAges: please put the ages on the flyer, people shouldn't have to find out at the door | ?noPrice: please put the price on the flyer so people show up with the right money | ?noMusic: please put the music time on the flyer, i'd have been there for the first band | please put {fact|the details} on the flyer, i had to ask three people]"]
      },
      UP: {
        NEW: ["good flyer, it had everything on it"],
        LEARNING: ["thank you for putting the price and the times on the flyer"],
        KNOWS: ["the flyer had doors, music, price and ages right on it. more of these please"]
      }
    }
  },

  posts: {
    DOWN: ["does anybody know what time this one actually started", "would've come if the flyer had told me anything"],
    UP: ["the flyer had everything on it, so there was no excuse not to go"]
  },

  /* the lesson for this cause lives in js/content/irl.js (cause.FLYER_INFO, step.FLYER_INFO) */

  notebook: {
    title: 'What the flyer says',
    UP: 'A flyer with the place, the date, the times, the price and the ages on it gets people there on time with the right money.',
    DOWN: 'Whatever the flyer leaves off, people have to ask about. Some don\'t ask, and some find out at the door.'
  },
  cause: 'FLYER_INFO'
};
