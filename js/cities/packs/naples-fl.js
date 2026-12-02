SB.Cities.register('naples-fl', {
  v: 1,
  slug: 'naples-fl',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['florida gulf coast university', 'fgcu', 'dunk city', 'ave maria university', 'florida southwestern state college', 'hodges university', 'keiser university',
           'naples daily news', 'wgcu', 'beasley', 'beasley broadcast group', 'publix', 'pub sub', 'pub subs', 'waffle house', 'hurricane ian', 'hurricane irma', 'hurricane donna',
           'swamp buggy', 'swamp buggy races', 'lpga', 'naples half marathon', 'pickleball championship', 'swamp cabbage festival', 'collier area transit',
           'paradise coast', 'seminole casino', 'macdill', 'american legion', 'vfw', 'elks',
           'the estates annex', 'estates annex', 'pine ridge carport', 'cypress knee hall', 'the lanai', 'lely flex unit 9', 'bayshore back lot',
           'tamiami tire and hall', 'the retention pond', 'gate grid garage', 'camp keais barn', 'the sawgrass room', 'airport road unit c',
           'collier county fair', 'collier county fairgrounds', 'swamp buggy days', 'terry langford memorial fall classic', 'florida sports park', 'the edge skate park',
           'johnny nocera', 'wheels skate and bmx park', 'golden gate community center', 'late night skate', 'retro skate naples', 'dimension event center',
           'seminole casino hotel', 'naples press', 'gulfshore life', 'fox 4', 'wink news', 'collier county sheriff', 'collier sheriff',
           'collier county code enforcement', 'mercato', 'mercato nights', 'fleischmann park', 'visit florida', 'cape coral yacht club', 'ave maria town center',
           '305 fest', 'sound and fury', 'collier county sheriff\'s office', 'ranch concert hall', 'nice guys pizza', 'sound garden kava bar', 'kava culture', 'stet\'s bar', 'ollie\'s pub', 'beach records', '239 fest', 'babefest', 'love your rebellion', 'old soul brewing', 'crashland presents', 'voodoo brewing', 'fort myers brewing company', 'howl tattoo', 'hoople house', 'school of rock', 'news-press', 'bandsintown', 'eventbrite', 'gigsalad', 'substack'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. Storms are written only as 'the storm' in game text. */
  blocklist: ['naples daily news*', 'fgcu*', 'florida gulf coast*', 'publix*', 'waffle house*', 'estates annex*', 'cypress knee hall*', 'sawgrass room*'],

  blurb: ['Shows are in garages and backyards in the heat, since nobody here has a basement.',
          'The neighbors are rich, retired and quick to call the sheriff, and the bus stops running before the last band does.'],
  hard: 'No basements, rich retiree neighbors, and nowhere to go after the bus stops.',
  region: 'the Gulf coast',
  houseType: 'CARPORT',
  whereGo: [
    { name: 'Miami', state: 'FL', lat: 25.76, lon: -80.19 },
    { name: 'Tampa', state: 'FL', lat: 27.95, lon: -82.46 },
    { name: 'Orlando', state: 'FL', lat: 28.54, lon: -81.38 },
    { name: 'Gainesville', state: 'FL', lat: 29.65, lon: -82.32 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Naples' },
    { id: 'golden-gate', kind: 'FEEDER', name: 'Golden Gate and the Estates', minutes: 20, bearing: 55, pop: 25300, note: 'A young, working-class grid and a huge rural subdivision of acre lots and dirt roads: where the backyard show actually lives.' },
    { id: 'bonita-estero', kind: 'FEEDER', name: 'Bonita Springs and Estero', minutes: 30, bearing: 350, scene: 80, note: 'Retiree and suburb belts with a university at the edge. Not cheap.',
      rooms: [
        { id: 'bonita-bar', kind: 'BAR', hood: 'bonita-town', cap: 150, curfew: 1500, ages: ['A21'], ac: true,
          note: 'A restaurant-bar that lists punk and hardcore bills, one of them an early start. The age is not posted, so the door decides.' }

      ] },
    { id: 'marco', kind: 'FEEDER', name: 'Marco Island', minutes: 35, bearing: 170, pop: 15800, note: 'An older island town behind two bridges. A few kids and almost no scene.' },
    { id: 'ave-maria', kind: 'FEEDER', name: 'Ave Maria', minutes: 45, bearing: 40, pop: 6200, note: 'A planned, quiet new town with a small university. A handful of students drive in.' },
    { id: 'immokalee', kind: 'FEEDER', name: 'Immokalee', minutes: 55, bearing: 25, pop: 24600, scene: 90, note: 'A young farmworker town far inland with its own music and youth culture, and a long drive from anywhere.',
      rooms: [
        { id: 'immokalee-hall', kind: 'HALL', hood: 'immokalee-hood', cap: 150, curfew: 1320, ages: ['ALL'], ac: true,
          note: 'A church hall or community room. One loud set and the pastor or the board can say no.' },
        { id: 'casino-hall', kind: 'BIG', hood: 'immokalee-hood', cap: 1800, curfew: 1380, ages: ['A21'], ac: true,
          note: 'A casino-hotel hall that books tribute and classic-rock acts. Not a punk room, a fantasy bill at best.' }

      ] },
    { id: 'everglades-city', kind: 'FEEDER', name: 'Everglades City', minutes: 55, bearing: 130, pop: 350, note: 'A fishing village at the end of the road. A few kids come up for a show.' },
    { id: 'lehigh-acres', kind: 'FEEDER', name: 'Lehigh Acres', minutes: 60, bearing: 15, pop: 114300, scene: 80, note: 'A huge young exurb of cheap lots and vacant land. Backyard shows and a lot of kids.',
      rooms: [
        { id: 'lehigh-yard', kind: 'HOUSE', hood: 'lehigh-town', cap: 60, curfew: 1380, pressure: 30,
          note: 'A backyard on a cheap lot with vacant land all around. It is an hour\'s drive from Naples, so the kids come in cars or not at all.' }

      ] },
    { id: 'fort-myers', kind: 'PEER', name: 'Fort Myers and Cape Coral', state: 'FL', minutes: 45, bearing: 345, slug: 'cape-coral-fl', note: 'Bigger and scruffier with more rooms. Crowds go both ways, mostly south to north.' },
    { id: 'sarasota', kind: 'PEER', name: 'Sarasota', slug: 'sarasota-fl', state: 'FL', minutes: 135, bearing: 345, scene: 400, note: 'A pricier arts town up the coast with a small, separate scene.' }
  ],

  hoods: [
    { id: 'old-naples', name: 'Old Naples and Fifth Avenue', route: 'downtown', note: 'Canal mansions and boutique streets. No shows are possible: it is where the kids work and where flyers are never allowed.' },
    { id: 'east-naples', name: 'East Naples and Bayshore', route: 'work-side', note: 'Block-and-stucco ranches, mobile home parks and old strip commercial. Bayshore is being priced up, but the lots between US 41 and Collier Boulevard are still cheap.' },
    { id: 'golden-gate-hood', name: 'Golden Gate City', route: 'work-side', note: 'A dense, young, mostly Hispanic grid northeast of town. Garages and yards, and the best taquerias.' },
    { id: 'estates', name: 'the Estates', route: 'work-side', note: 'Acre lots, canals, dirt roads and sheds, with no close neighbors and a stretched-thin sheriff. Generator shows live here.' },
    { id: 'naples-park', name: 'Naples Park and North Naples', route: 'old-side', note: 'Small 1950s ranches with carports, being torn down one by one for big new houses. The likeliest carport show.' },
    { id: 'industrial', name: 'the Airport Road industrial strip', route: 'work-side', note: 'Light-industrial bays rented for a few hundred a month. Practice rooms and the odd Friday show, until an inspector comes.' },
    { id: 'pine-ridge', name: 'Pine Ridge and the gated suburbs', route: 'campus', note: 'Golf and gated money. Suburban kids with a garage and a parent who tolerates it, and the HOA that does not.' },
    { id: 'immokalee-hood', name: 'Immokalee', route: 'town:immokalee', note: 'A young farm town with church halls, backyards and community rooms.' },
    { id: 'bonita-town', name: 'Bonita Springs and Estero', route: 'town:bonita-estero', note: 'The suburb belt up the coast, with a restaurant-bar that lists punk and hardcore bills.' },
    { id: 'lehigh-town', name: 'Lehigh Acres', route: 'town:lehigh-acres', note: 'A huge exurb of cheap lots and vacant land, an hour out. Backyard shows and a lot of kids.' }
  ],

  rooms: [
    { id: 'golden-gate-garage', kind: 'HOUSE', hood: 'golden-gate-hood', cap: 40, curfew: 1320, pressure: 55, start: true,
      note: 'A garage in the young grid of small block houses, with the door rolled up for the stage. A neighbor calling the sheriff and the summer heat are the threats.' },
    { id: 'estates-yard', kind: 'HOUSE', hood: 'estates', cap: 80, curfew: 1440, pressure: 30,
      note: 'An acre lot with a shed and long cords, where distance is the shield. Deputies still come, the dirt roads wash out, and a storm kills the cord run.' },
    { id: 'park-carport', kind: 'HOUSE', hood: 'naples-park', cap: 30, curfew: 1320, pressure: 65,
      note: 'A 1950s ranch with a carport, one of the few not yet torn down. The retirees next door are home all day.' },
    { id: 'skate-night', kind: 'OUTDOOR', hood: 'golden-gate-hood', cap: 150, curfew: 1320, ages: ['ALL'],
      note: 'The county skatepark runs all-ages evenings on a few autumn Saturdays, with music and food. Helmets are required, and the bands have to fit a family frame.' },
    { id: 'airport-bay', kind: 'DIY', hood: 'industrial', cap: 100, curfew: 1380, needs: ['VOUCH'], pressure: 55,
      note: 'A light-industrial bay rented for a few hundred a month. The landlord, an inspector and the fire marshal are the threats.' }
  ],

  contacts: ['cape-coral-fl', 'sarasota-fl', 'miami', 'tampa'],

  calendar: [
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 3, weeks: [3, 4], dows: [3, 4, 5, 6], can: [.90, .85, .85], hoods: ['golden-gate-hood', 'estates'], elsewhere: [1, .97, .97] },
    { id: 'mud-truck-spring', label: 'the mud-truck race weekend', tag: 'race', month: 3, week: 2, dows: [5, 6], can: [.95, .90, .90] },
    { id: 'mud-truck-fall', label: 'the mud-truck race weekend', tag: 'race', month: 11, week: 1, dows: [5, 6], can: [.95, .90, .90] },
    { id: 'half-marathon', label: 'the half marathon', tag: 'race', month: 1, weeks: [1, 2], dows: [6], can: [.95, .92, .90], hoods: ['old-naples'], elsewhere: [1, 1, 1] },
    { id: 'golf-finale', label: 'the golf finale and big pickleball week', tag: 'race', month: 11, weeks: [2, 4], dows: [3, 4, 5, 6], can: [.92, .90, .88], hoods: ['industrial', 'east-naples'], elsewhere: [1, .97, .97] },
    { id: 'skate-night-cal', label: 'the evening skate session', tag: 'festival', month: 11, week: 3, dows: [6], can: [.92, .90, .92], hoods: ['golden-gate-hood'], elsewhere: [1, 1, 1] },
    { id: 'football-fall', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Fort Lauderdale', state: 'FL', lat: 26.12, lon: -80.14, pop: 185000 },
    { name: 'Sarasota', state: 'FL', lat: 27.34, lon: -82.53, pop: 58000 },
    { name: 'Port Charlotte', state: 'FL', lat: 26.98, lon: -82.09, pop: 60600 },
    { name: 'Fort Pierce', state: 'FL', lat: 27.45, lon: -80.33, pop: 49000 }
  ],
  roads: ['I-75', 'US 41', 'the Alley', 'Highway 29', 'Highway 951', 'Immokalee Road'],

  words: {
    street: ['the Tamiami Trail', 'Immokalee Road', 'Golden Gate Parkway', 'Pine Ridge Road', 'Airport-Pulling Road', 'Collier Boulevard', 'Bayshore Drive', 'US 41'],
    water: ['the Gordon River', 'Naples Bay', 'Big Cypress', 'the Ten Thousand Islands'],
    hood: ['Naples Park', 'East Naples', 'Golden Gate', 'Golden Gate Estates', 'Pelican Bay', 'Port Royal', 'Lely', 'Vineyards', 'Immokalee', 'Marco Island'],
    thing: ['generator', 'pole barn', 'gator', 'screened porch', 'canal', 'taco truck', 'shuffleboard', 'early-bird special', 'sawgrass', 'mosquito', 'garage door', 'sheriff car', 'bug spray', 'extension cord'],
    weather: ['afternoon thunderstorm', 'humidity', 'storm cone', 'season']
  },

  events: [
    { id: 'NAPLES_FL_STORM_CORD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [6, 7, 8, 9, 10] },
      telegraph: 'Afternoon thunderstorms are building over the Gulf every day this week.',
      title: 'Storm on the extension cord',
      body: 'The yard show runs off a long cord from the shed, and the afternoon storm has soaked the whole run. Nobody wants to stand in a wet yard with a live amp.',
      options: [
        { id: 'GARAGE', label: 'Roll it into the garage and open the door', likely: 'It\'s smaller and louder, with a dry floor and the neighbors close.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'The band played with the door up, and the crowd stood in the driveway under the eaves.' },
        { id: 'WAIT', label: 'Wait out the storm and start late', likely: 'Some of the kids give up and go home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The rain stopped around ten, and the people who waited got the whole set.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date, and the bands trust you a little less.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'NAPLES_FL_SEASON_LOTS', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 5], calendar: 'race' },
      telegraph: 'The big week is on, and every hotel and parking lot in town has a sign out front.',
      title: 'No place to park on the strip',
      body: 'The finale week has taken every lot on the industrial strip. A van of kids from up the coast circles for an hour, and the bill is short on bodies.',
      options: [
        { id: 'LATE', label: 'Hold doors until the lots clear out', likely: 'It starts late, but the people who come stay.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened doors an hour late, and the lots emptied out and the van finally got in.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Half the list gives up on parking.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list never found a spot, and the room was thin and friendly.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date, and the bands trust you a little less.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'NAPLES_FL_FAIR_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'fair' },
      telegraph: 'The midway lights are up east of town, and the kids are talking about nothing else.',
      title: 'The midway takes the kids',
      body: 'Fair week has pulled the east-side kids to the carnival rides, and the only other show in town is a bar night that\'s 21 and over.',
      options: [
        { id: 'LATE', label: 'Start late, after the midway closes', likely: 'The kids who still have energy come over.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The midway closed, and a crowd drifted in smelling of fried dough.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'The midway wins the night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Most of the list was on the Ferris wheel, and the people who came got the floor to themselves.' }
      ] },

    { id: 'NAPLES_FL_SKATE_NIGHT', when: 'WEEK', tier: 'REAL', weight: 1, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [9, 10, 11, 12] },
      telegraph: 'The rec center put out its evening skate dates, and a staffer says bands are welcome.',
      title: 'Helmets at the skate night',
      body: 'A rec-center staffer says bands may play the quarter-pipe stage if the set ends by half past nine and the helmet rule holds. The singer will not wear one.',
      options: [
        { id: 'RULES', label: 'Take the deal and wear the helmets', likely: 'It is a family crowd, and a short set.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The singer wore a helmet two sizes small, and the set ended at nine twenty-five to cheers.' },
        { id: 'YARD', label: 'Move the bill to a yard in the Estates', likely: 'It is louder and freer, and the kids have to find it.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'A yard in the Estates took the bill, and the singer went helmetless under the stars.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The staffer keeps an eye on the singer.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The staffer watched the singer all night, and the crowd got a short, tight set.' }
      ] }
  ]
});
