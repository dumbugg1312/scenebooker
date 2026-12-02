SB.Cities.register('palm-bay-fl', {
  v: 1,
  slug: 'palm-bay-fl',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['florida tech', 'florida institute of technology', 'eastern florida state college', 'efsc', 'florida today', 'wfit', 'gannett', 'kennedy space center',
           'space force station', 'port canaveral', 'general development', 'hurricane irma', 'irma', 'hurricane nicole', 'hurricane milton', 'waffle house', 'publix',
           'pub subs', 'wawa', 'checkers', 'beef o\'brady\'s', 'sonny\'s bbq', 'tijuana flats', 'vfw', 'american legion', 'space coast', 
           'the lanai', 'cabbage palm hall', 'slab ranch', 'canal nine', 'the platted lot', 'sandspur room', 'port malabar social hall',
           'scrub jay annex', 'the carport annex', 'lagoon road rec', 'the retention pond', 'swale street studios',
           'spacecoast daily', 'space coast daily', 'clickorlando', 'wkmg', 'fox 35', 'orlando weekly', 'brevard live', 'harbor city local', 'black box blackout', 'punk in the park', 'thrash the 321', 'sonic waves', 'spaceport rocketry', 'fred poppe', 'palm bay multicultural festival', 'palm bay holiday light parade', 'palm bay independence day celebration', 'veterans day parade', 'puerto rican day parade', 'space coast harley-davidson', 'spacex', 'blue origin', 'new glenn', 'falcon 9', 'delta iv', 'king center', 'henegar center', 'intracoastal brewing', 'bandsintown', 'eventbrite', 'reverbnation', 'palm bay police department', 'brevard county', 'brevard', 'the compound', 'artemis', 'artemis ii', 'axiom', 'abra', 'debauchery', 'punk black', 'ckord', 'shotgun', 'songkick', 'humanitix', 'yahoo news', '518 underground', 'traditionals cuts shaves and brews', 'brevard hemp fest', 'central florida skatepark', 'the havoc', 'blast beat booking', 'hotbox', 'nights in necropolis', 'cfpublic', 'eau gallie civic center', 'pineapples'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. Real schools, press, chains and storms are written only in generic form; the region is written only as 'the coast'. */
  blocklist: ['florida today*', 'waffle house*', 'cabbage palm*', 'slab ranch*', 'sandspur room*', 'swale street*', 'port malabar social*', 'sonic waves*', 'harbor city local*', 'intracoastal brewing*'],

  blurb: ['A huge, centerless city of platted lots on Florida\'s Atlantic coast, all ranch houses, canals and strip plazas with no walkable core.',
          'Hot and flat, with a carpool and a generator deciding whether anyone plays tonight. The scene lives in garages and carports, and the next town up the coast gets the credit.'],
  hard: 'No walkable core: every kid needs a ride and the neighbors call it in.',
  region: 'Florida',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Orlando', state: 'FL', lat: 28.54, lon: -81.38 },
    { name: 'Tampa', state: 'FL', lat: 27.95, lon: -82.46 },
    { name: 'Gainesville', state: 'FL', lat: 29.65, lon: -82.32 },
    { name: 'Miami', state: 'FL', lat: 25.76, lon: -80.19 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Palm Bay' },
    { id: 'melbourne', kind: 'FEEDER', name: 'Melbourne and Eau Gallie', minutes: 15, bearing: 5, scene: 150, note: 'The next city up, with a downtown and its own scene; kids move between the two all the time.',
      rooms: [
        { id: 'melbourne-house', kind: 'HOUSE', hood: 'melbourne-town', cap: 50, curfew: 1350, pressure: 50,
          note: 'A house on the older grid up the road that takes the overflow when the carports back home are shut down.' },
        { id: 'eau-gallie-shop', kind: 'SHOP', hood: 'melbourne-town', cap: 80, curfew: 1260,
          note: 'A skate shop on the main boulevard, run by a hardcore guitarist. Afternoon bills, out by nine, and only as long as his lease and his schedule hold.' },
        { id: 'eau-gallie-bar', kind: 'BAR', hood: 'melbourne-town', cap: 250, curfew: 1500, ages: ['A18'], ac: true,
          note: 'A bar with a back-room stage that books touring hardcore, surf-punk and metal. Palm Bay kids drive north for it.' },
        { id: 'melbourne-bar', kind: 'BAR', hood: 'melbourne-town', cap: 250, curfew: 1500, ages: ['A18'], ac: true,
          note: 'A downtown bar with an upstairs stage and mostly 18-plus bills. The local bands fill the early slot.' },
        { id: 'civic-hall', kind: 'HALL', hood: 'melbourne-town', cap: 300, curfew: 1380, ages: ['ALL'], ac: true,
          note: 'A city hall on the main avenue that hosts daytime hardcore. The closest thing to an all-ages hardcore room in the county, with a deposit, city rules and an early curfew.' }

      ] },
    { id: 'west-melbourne', kind: 'FEEDER', name: 'West Melbourne', minutes: 15, bearing: 345, note: 'Chain stores and new subdivisions; little scene of its own.' },
    { id: 'malabar', kind: 'FEEDER', name: 'Malabar and Grant-Valkaria', minutes: 15, bearing: 190, note: 'Small semi-rural towns with horse property and acreage: strong yard-party potential, few kids.' },
    { id: 'barefoot-bay', kind: 'FEEDER', name: 'Barefoot Bay and Micco', minutes: 25, bearing: 205, note: 'A huge retirement mobile-home community; essentially no scene.' },
    { id: 'beach-towns', kind: 'FEEDER', name: 'Indialantic and Satellite Beach', minutes: 30, bearing: 60, note: 'Surf and skate beach towns over the causeways; crowds come across and go home early.' },
    { id: 'sebastian', kind: 'FEEDER', name: 'Sebastian', minutes: 30, bearing: 210, note: 'A small fishing and retirement town; mostly a bedroom-band town.' },
    { id: 'cocoa', kind: 'FEEDER', name: 'Cocoa and Rockledge', minutes: 40, bearing: 355, scene: 80, note: 'Older coastal towns with historic village pockets and a history of small music rooms.',
      rooms: [
        { id: 'cocoa-hall', kind: 'HALL', hood: 'cocoa-town', cap: 200, curfew: 1380, ages: ['A18'], ac: true,
          note: 'A small room by the lake that books metal and rap-metal. Whether it is all ages or 18-plus depends on the night and the promoter.' },
        { id: 'cocoa-skatepark', kind: 'OUTDOOR', hood: 'cocoa-town', cap: 200, curfew: 1140, ages: ['ALL'],
          note: 'A county skatepark that has had punk bills on May afternoons. When the park closes, the show is over.' }

      ] },
    { id: 'vero-beach', kind: 'FEEDER', name: 'Vero Beach', minutes: 45, bearing: 200, note: 'A wealthy beach town with a working-class mainland side; a few kids will drive up.' },
    { id: 'titusville', kind: 'FEEDER', name: 'Titusville', minutes: 55, bearing: 350, note: 'A working-class launch-industry city across the water from the cape.' },
    { id: 'port-st-lucie', kind: 'PEER', name: 'Port St. Lucie', minutes: 75, bearing: 190, slug: 'port-st-lucie-fl', note: 'Another platted-lot sprawl city to the south on I-95; trades crowds and bands.' },
    { id: 'lakeland', kind: 'PEER', name: 'Lakeland', minutes: 105, bearing: 295, slug: 'lakeland-fl', note: 'A comparable mid-size inland Florida city.' }
  ],

  hoods: [
    { id: 'central-grid', name: 'the old central grid on Malabar Road', route: 'work-side', note: 'Ranch houses, carports, canals and empty lots laid out in the sixties; cheap and mostly ignored, with rents creeping up.' },
    { id: 'palm-bay-road', name: 'Palm Bay Road and the interstate strip', route: 'downtown', note: 'Chain stores, plazas, car lots and pizza places; businesses open and fail in the same units, and everyone shops here.' },
    { id: 'us-1', name: 'US 1 and the lagoon side', route: 'old-side', note: 'The original settlement strip: older houses with big yards, motels, boat ramps and small commercial buildings.' },
    { id: 'bayside-lakes', name: 'Bayside Lakes and the southwest subdivisions', route: 'campus', note: 'Newer planned subdivisions with association rules and neighbors who call; teenagers here have to be driven to shows.' },
    { id: 'west-edge', name: 'the west edge and the manufactured-home parks', route: 'work-side', note: 'Low density with big yards and outbuildings; far enough out that noise is rarely a problem.' },
    { id: 'southeast', name: 'the southeast fringe toward Turkey Creek', route: 'old-side', note: 'Scrub preserve, creeks and big lots; property-party country.' },
    { id: 'north-border', name: 'the Babcock Street border with Melbourne', route: 'campus', note: 'Apartments, a commuter campus and plazas where the city line blurs.' },
    { id: 'melbourne-town', name: 'Melbourne and Eau Gallie', route: 'town:melbourne', note: 'The next city up the lagoon, with the bars, the skate shop and the civic hall that Palm Bay kids drive to.' },
    { id: 'cocoa-town', name: 'Cocoa and Rockledge', route: 'town:cocoa', note: 'Older towns up the coast with a metal room and a skatepark.' }
  ],

  rooms: [
    { id: 'grid-carport', kind: 'HOUSE', hood: 'central-grid', cap: 50, curfew: 1350, pressure: 55, start: true,
      note: 'A carport on the old grid. The whole street hears the soundcheck, and one neighbor call ends it.' },
    { id: 'lagoon-yard', kind: 'HOUSE', hood: 'us-1', cap: 70, curfew: 1380, pressure: 40,
      note: 'A backyard on a big old lot by the lagoon, with a generator. The neighbors are farther off than on the grid.' },
    { id: 'bayside-garage', kind: 'HOUSE', hood: 'bayside-lakes', cap: 40, curfew: 1290, pressure: 65,
      note: 'A garage in a planned subdivision for kids who have to be driven. The neighbors call fast, and one night may be all you get.' },
    { id: 'strip-bay', kind: 'DIY', hood: 'palm-bay-road', cap: 100, curfew: 1350, needs: ['VOUCH'], pressure: 55,
      note: 'A rented bay in a half-empty plaza that is a practice room until it is a venue. It works until the landlord or an inspector notices.' },
    { id: 'west-lot', kind: 'OUTDOOR', hood: 'west-edge', cap: 120, curfew: 1440, pressure: 55,
      note: 'A big lot out west with outbuildings and no close neighbors. Police have been clearing large crowds out of the open land nearby, so a big night here carries a trespass risk.' }
  ],

  contacts: ['port-st-lucie-fl', 'orlando', 'daytona-beach-fl', 'lakeland-fl', 'gainesville-fl'],

  calendar: [
    { id: 'veterans-parade', label: 'the veterans\' parade', tag: 'parade', month: 11, week: 2, dows: [5], can: [.95, .97, 1] },
    { id: 'light-parade', label: 'the holiday light parade', tag: 'parade', month: 12, week: 1, dows: [5], can: [.85, .88, .92] },
    { id: 'multicultural', label: 'the multicultural festival', tag: 'festival', month: 3, week: 4, dows: [5], can: [.93, .95, .97] },
    { id: 'ethnic-parade', label: 'the autumn parade and festival', tag: 'parade', month: 10, week: 4, dows: [5], can: [.97, .97, 1] },
    { id: 'fourth', label: 'the Fourth of July fireworks', tag: 'holiday', month: 7, week: 1, dows: [4, 5, 6], can: [.7, .75, .8] },
    { id: 'youth-fest', label: 'the youth punk festival', tag: 'festival', month: 6, week: 2, dows: [5], can: [.92, .90, .92], hoods: ['melbourne-town'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Orlando', state: 'FL', lat: 28.54, lon: -81.38, pop: 2700000 },
    { name: 'West Palm Beach', state: 'FL', lat: 26.72, lon: -80.05, pop: 1500000 },
    { name: 'Fort Lauderdale', state: 'FL', lat: 26.12, lon: -80.14, pop: 1900000 },
    { name: 'Jacksonville', state: 'FL', lat: 30.33, lon: -81.66, pop: 1600000 }
  ],
  roads: ['I-95', 'US 1', 'SR 507', 'SR 516', 'SR 514', 'SR 528'],

  /* events */
  words: {
    street: ['Malabar Road', 'Palm Bay Road', 'Babcock Street', 'Minton Road', 'Dixie Highway', 'Emerson Drive'],
    water: ['the Indian River Lagoon', 'Turkey Creek', 'the St. Johns marsh', 'the canal'],
    hood: ['Port Malabar', 'Bayside Lakes', 'Turkey Creek', 'Malabar', 'Grant-Valkaria', 'Micco'],
    thing: ['screened lanai', 'carport', 'canal', 'drainage swale', 'empty lot', 'generator', 'cooler', 'sweet tea', 'Cuban coffee', 'strip plaza', 'practice bay', 'subdivision'],
    weather: ['afternoon thunderstorm', 'storm watch', 'rocket launch', 'humidity']
  },

  events: [
    { id: 'PALM_BAY_FL_SUBDIVISION_NINE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The subdivision rules say the garage has to be quiet by half past nine, and the host just got a letter.',
      title: 'Out by nine thirty',
      body: 'The garage show is in a planned subdivision, and the rules are strict. The headliner is not on until nine, and the parents are waiting in their cars.',
      options: [
        { id: 'EARLY', label: 'Move the start up and finish by nine thirty', likely: 'Short sets, but everybody gets one.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: 0.95 }],
          result: 'You opened doors early and cut the sets, and everyone was home before the neighbors came out.' },
        { id: 'MOVE', label: 'Move the show to a yard on the lagoon side', likely: 'The kids need new rides, and it costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'A yard on the lagoon side took the bill, and half the rides never found it.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'The headliner plays to a half-empty yard.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The headliner played to the host and a few cars with their windows down.' }
      ] },

    { id: 'PALM_BAY_FL_POWER_OUT', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [6, 7, 8, 9, 10, 11] },
      telegraph: 'A storm is sitting offshore and the power company is already pulling trucks.',
      title: 'The whole city is dark',
      body: 'After the storm the power is out citywide. The only bill left is a carport show on a generator, and every neighbor is out on their porch.',
      options: [
        { id: 'GEN', label: 'Run it on the generator', likely: 'It is loud and hot, and everyone can hear it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The generator carried the bill, and the porches were full of people listening for free.' },
        { id: 'WAIT', label: 'Wait for the lights and start late', likely: 'Some of the kids give up and go home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: 0.85 }],
          result: 'The lights came back around ten, and the ones who waited got the whole set.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date, and the bands trust you a little less.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'PALM_BAY_FL_LOT_SWEEP', when: 'WEEK', tier: 'REAL', weight: 1, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [3, 4, 5, 6, 7, 8, 9, 10] },
      telegraph: 'Police have been clearing the big open lots on the weekends.',
      title: 'The lot sweep',
      body: 'Police sweep the open land to clear a dirt-bike crowd, and the road is closed. Your show is in the next field over, and half the crowd is stuck on the wrong side of it.',
      options: [
        { id: 'LATE', label: 'Hold doors until the road reopens', likely: 'It starts late, but the people who come stay.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: 0.85 }],
          result: 'The road reopened around nine, and a crowd came in all at once.' },
        { id: 'MOVE', label: 'Move the whole bill to a carport', likely: 'It is smaller and quieter, and the neighbors are close.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'A carport took the bill with an hour to spare, and the floor was packed.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'Half the list is stuck at the barricade.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Half the list never made it past the barricade, and the room was thin and loud.' }
      ] }
  ]
});
