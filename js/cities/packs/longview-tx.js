SB.Cities.register('longview-tx', {
  v: 1,
  slug: 'longview-tx',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['kilgore college', 'letourneau university', 'letourneau', 'ut tyler', 'university of texas at tyler', 'tyler junior college', 'wiley university',
           'wiley college', 'east texas baptist university', 'etbu', 'stephen f. austin', 'stephen f. austin state university', 'sfa', 'eastman',
           'komatsu', 'aaon', 'trinity rail', 'kito-crosby', 'gap distribution', 'whataburger', 'waffle house', 'dairy queen', 'taco bell',
           'dr pepper', 'big red', 'topo chico', 'longview news-journal', 'news-journal', 'kltv', 'ketk', 'great texas balloon race',
           'balloon race capital', 'balloon race', 'lobos', 'lobo', 'texas eagle', 'amtrak', 'yamboree', 'tabc', 'vfw', 'american legion',
           'moose lodge', 'elks', 'east texas state fair', 'pine tree high', 'spring hill isd', 'pine tree isd', 'longview isd', 'hallsville isd',
           'the loop annex', 'greggton hall', 'the fellowship room', 'piney woods lodge', 'the big inch', 'fredonia pit', 'the pipeline room',
           'spring hill barn', 'the derrick', 'highway 80 social club', 'the dogwood basement', 'balloon field garage',
           'longview lobos', 'lobo stadium', 'maude cobb', 'maude cobb convention complex', 'longview convention complex', 'belcher center',
           'great texas balloon race', 'juneteenth parade', 'james hooper memorial juneteenth rodeo', 'broughton park', 'broughton recreation center',
           'teague park', 'longview ambucs', 'ambucs christmas parade', 'gregg county fair', 'longview pro rodeo', 'longview rodeo arena',
           'longview symphony orchestra', 'heritage plaza', 'cbs19', 'longview cvb', 'maxpreps', 'bandsintown', 'shazam', 'yelp',
           'texas rose horse park', 'mlk celebration',
           'ktre', 'back porch stage', 'kokomo theatre', 'memorial city hall', 'choose marshall', '516 soundstage', 'media star', 'the missing link',
           '710 keel', 'songkick', 'allevents', 'texas highways', 'downtown live'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. */
  blocklist: ['whataburger*', 'news-journal*', 'kltv*', 'ketk*', 'letourneau*', 'balloon race*', 'waffle house*', 'dr pepper*'],

  blurb: ['Garages and fellowship halls in the pines, built by a few stubborn kids. Friday football eats the crowd and graduation eats the band.',
          'Church, family and neighbors set the schedule, and every room is borrowed.'],
  hard: 'Church, football and no basements; every room is borrowed and the neighbors know you.',
  region: 'East Texas',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Shreveport', state: 'LA', lat: 32.53, lon: -93.75 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37 },
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Longview' },
    { id: 'white-oak', kind: 'FEEDER', name: 'White Oak', minutes: 10, bearing: 270, note: 'A bedroom town next door with no scene of its own; kids go to Longview.' },
    { id: 'kilgore', kind: 'FEEDER', name: 'Kilgore', minutes: 15, bearing: 255, note: 'A junior-college town with a small youth scene; the first name a local says.', bands: 2, scene: 70,
      rooms: [
        { id: 'kilgore-big-stage', kind: 'BAR', hood: 'kilgore-hood', zone: 'kilgore', cap: 400, ages: ['A21'], curfew: 1500, ac: true, following: .4, soundFee: 60,
          note: 'The biggest stage near Longview, on Kilgore\'s main street with live music most nights. Country and Texas music, and an opening rock slot is the closest thing to a fit.' }
      ] },
    { id: 'hallsville', kind: 'FEEDER', name: 'Hallsville', minutes: 15, bearing: 85, note: 'A football-first town to the east; teens come in for everything.' },
    { id: 'gladewater', kind: 'FEEDER', name: 'Gladewater', minutes: 20, bearing: 285, note: 'An antiques-and-small-town stop; a tiny scene at most.' },
    { id: 'marshall', kind: 'FEEDER', name: 'Marshall', minutes: 30, bearing: 80, note: 'The old rival to the east, with its own tiny scene; the natural town over.', bands: 1, scene: 60,
      rooms: [
        { id: 'marshall-brewery', kind: 'BAR', hood: 'marshall-hood', zone: 'marshall', cap: 100, ages: ['A21'], curfew: 1410, ac: true, following: .2,
          note: 'A downtown bar and brewery with a small stage in a social district. Country, Americana and blues, so punk is a stretch.' }
      ] },
    { id: 'henderson', kind: 'FEEDER', name: 'Henderson', minutes: 40, bearing: 195, note: 'Oil-and-timber county seat; church and bar bands.' },
    { id: 'gilmer', kind: 'FEEDER', name: 'Gilmer', minutes: 40, bearing: 320, note: 'Farm and timber country to the northwest.' },
    { id: 'mount-pleasant', kind: 'FEEDER', name: 'Mount Pleasant', minutes: 60, bearing: 10, note: 'A growing poultry-and-county-seat town to the north.' },
    { id: 'carthage', kind: 'FEEDER', name: 'Carthage', minutes: 60, bearing: 150, note: 'A small oil-and-gas county seat to the southeast.' },
    { id: 'tyler', kind: 'PEER', name: 'Tyler', minutes: 55, bearing: 255, slug: 'tyler-tx', note: 'The fellow regional hub: a bit bigger and snootier, and the closest trade partner.' },
    { id: 'nacogdoches', kind: 'PEER', name: 'Nacogdoches', minutes: 90, bearing: 195, scene: 1500, note: 'A college town to the south with more scene than its size.' },
    { id: 'texarkana', kind: 'PEER', name: 'Texarkana', state: 'AR', minutes: 100, bearing: 20, scene: 1500, note: 'A twin city on the state line; an occasional trade.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'A compact brick grid by the rail line with storefronts and a few weekend bars; civic money is arriving, so a room is tolerated until the building sells.' },
    { id: 'greggton', name: 'Greggton and the old US 80 side', route: 'work-side', note: 'Older ranch houses, shop bays and a tired commercial strip; carports and garages, cheap and ignored.' },
    { id: 'spring-hill', name: 'Spring Hill', route: 'old-side', note: 'Semi-rural north side with bigger lots, pole barns and backyards; the best yards in town and a long drive for kids without cars.' },
    { id: 'loop-belt', name: 'the Loop 281 retail belt', route: 'campus', note: 'Mall, big boxes and strip centers; empty bays can be rented on a handshake and an insurance rider.' },
    { id: 'south-side', name: 'south Longview', route: 'campus', note: 'Older rentals near the small private university and interstate motels; house shows and churn.' },
    { id: 'northeast', name: 'northeast Longview', route: 'work-side', note: 'Plant-family and older neighborhoods; church halls and community centers more than punk rooms.' },
    { id: 'kilgore-hood', name: 'Kilgore', route: 'town:kilgore', note: 'The junior-college town fifteen minutes west, with a big stage on its main street.' },
    { id: 'marshall-hood', name: 'Marshall', route: 'town:marshall', note: 'The old rival to the east, with a downtown social district and a brewery with live music.' }
  ],

  rooms: [
    { id: 'greggton-garage', kind: 'HOUSE', hood: 'greggton', zone: 'city', cap: 50, curfew: 1320, ac: false, pressure: 55, start: true,
      note: 'A garage or carport on the old highway side, with box fans and an extension cord from next door. The first noise call or a landlord ends it.' },
    { id: 'north-pole-barn', kind: 'HOUSE', hood: 'spring-hill', zone: 'city', cap: 80, curfew: 1320, ac: false, outdoor: true, pressure: 35,
      note: 'A backyard or pole barn on a big lot on the north side. The best space in town, and a long drive for kids without cars.' },
    { id: 'fellowship-hall', kind: 'HALL', hood: 'northeast', zone: 'city', cap: 120, curfew: 1320, ac: true, pressure: 50,
      note: 'A rented fellowship or lodge hall on a handshake. A deacon who reads the flyer can cancel it.' },
    { id: 'loop-bay', kind: 'SHOP', hood: 'loop-belt', zone: 'city', cap: 60, curfew: 1260, ac: true,
      note: 'An empty bay or store on the retail belt for an afternoon set. It needs a lease and an insurance rider.' },
    { id: 'rail-storefront', kind: 'DIY', hood: 'downtown', zone: 'city', cap: 100, curfew: 1320, ac: false, pressure: 55,
      note: 'A storefront or upper-floor room by the rail line. Tolerated until the building sells.' },
    { id: 'south-skatepark', kind: 'OUTDOOR', hood: 'south-side', zone: 'city', cap: 70, curfew: 1230,
      note: 'A lot or a skatepark on the south side for a daytime set, over before dark.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', zone: 'city', cap: 150, ages: ['A21'], curfew: 1500, ac: true, following: .3,
      note: 'A bar with a stage that hosts country and cover bands. Genre is whatever the booker allows.' },
    { id: 'family-theater', kind: 'CLUB', hood: 'loop-belt', zone: 'city', cap: 300, ages: ['A18'], curfew: 1470, ac: true, following: .4, owner: 'TALENT_BUYER',
      note: 'An outdoor theater room on the west side with Western swing and classic rock shows. A family crowd, but it books rock.' },
    { id: 'university-center', kind: 'BIG', hood: 'south-side', zone: 'city', cap: 1500, curfew: 1350, ac: true, owner: 'TALENT_BUYER',
      note: 'A university events center with a ticketed season. Not a punk room, and it costs real money.' }
  ],

  contacts: ['tyler-tx', 'shreveport-la', 'dallas'],

  calendar: [
    { id: 'mlk-weekend', label: 'the MLK weekend', tag: 'holiday', month: 1, week: 3, dows: [5, 6, 0], can: [.92, .90, .90], hoods: ['northeast', 'downtown'], elsewhere: [1, .97, .97] },
    { id: 'hot-air-weekend', label: 'the big hot-air weekend', tag: 'festival', month: 6, week: 2, dows: [4, 5, 6], can: [.90, .88, .88] },
    { id: 'juneteenth', label: 'Juneteenth', tag: 'holiday', month: 6, week: 3, dows: [5], can: [.85, .85, .85], hoods: ['northeast'], elsewhere: [.95, .95, .95] },
    { id: 'july-fourth', label: 'the Fourth of July', tag: 'holiday', month: 7, week: 1, dows: [4, 5, 6], can: [.90, .90, .90] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.80, .92, .92] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.80, .92, .92] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 9, weeks: [2, 3], dows: [4, 5, 6], can: [.92, .90, .90] },
    { id: 'christmas-parade', label: 'the downtown Christmas parade', tag: 'parade', month: 12, week: 1, dows: [3], can: [.88, .90, .90], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Shreveport', state: 'LA', lat: 32.53, lon: -93.75, pop: 390000 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8, pop: 7500000 },
    { name: 'Jackson', state: 'MS', lat: 32.3, lon: -90.18, pop: 590000 },
    { name: 'Denton', state: 'TX', lat: 33.21, lon: -97.13, pop: 140000 }
  ],
  roads: ['I-20', 'US 80', 'US 259', 'SH 31', 'Loop 281', 'I-30'],

  words: {
    street: ['Judson Road', 'Mobberly Avenue', 'Fredonia Street', 'Highway 80', 'Loop 281'],
    water: ['the Sabine', 'Lake Cherokee'],
    hood: ['Greggton', 'Spring Hill', 'Lakeport', 'White Oak', 'Hallsville'],
    thing: ['pumpjack', 'pole barn', 'pickup', 'catfish', 'pine tree', 'box fan', 'storage row', 'fellowship hall', 'extension cord', 'stadium lights', 'chain breakfast', 'fellowship hall', 'extension cord', 'stadium lights', 'chain breakfast'],
    weather: ['severe thunderstorm', 'ice storm', 'heat index']
  },

  events: [
    { id: 'LONGVIEW_TX_FRIDAY_GAME', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'The home team is playing Friday night, and the whole town and the playoff run are going to the stadium.',
      title: 'The kids go to the stadium',
      body: 'Football has a home game and the stadium lights are on across town. You have a half-empty garage and a decision about how to start the night.',
      options: [
        { id: 'LATE', label: 'Push doors back until the game is over', likely: 'The kids come in loud after the final whistle.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened doors an hour late and the kids came in straight from the stadium, hoarse and happy.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'It is a small night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The stadium took the crowd, and the dozen who came made a good night out of it.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'LONGVIEW_TX_HOT_AIR_VAN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival' },
      telegraph: 'The hot-air weekend has the convention grounds gridlocked and every motel in the county full.',
      title: 'The van with no bed',
      body: 'A hundred thousand people have taken the hotels and the roads, and the touring band has nowhere to sleep. They are due tonight and cannot cancel.',
      options: [
        { id: 'FLOOR', label: 'Put them on a garage floor in Greggton', likely: 'It is free, and it is a story they will tell.',
          effects: [{ op: 'REGULARS', pct: .02 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'They slept on a garage floor with a box fan and played like they owed somebody.' },
        { id: 'LATE', label: 'Let them find a bed and start late', likely: 'The crowd is patient.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van crawled in at nine through the traffic and doors went late.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'They get there, tired.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'They drove four hours in traffic and the set came out flat.' }
      ] },

    { id: 'LONGVIEW_TX_JUNETEENTH_HALL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 50, bind: ['show'],
      if: { daysOut: [0, 4], months: [6] },
      telegraph: 'The parade, the park festival and the evening rodeo are taking the whole of northeast Longview.',
      title: 'The hall collapses',
      body: 'The church halls on the northeast side are booked for the festival, and the hall you rented has let you know it needs the room for a cleanup crew.',
      options: [
        { id: 'BARN', label: 'Move the show to a barn in Spring Hill after dark', likely: 'It is a long drive, but the lot is free.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'A barn in Spring Hill took the bill with an hour to spare, and the kids found it by text.' },
        { id: 'ACCEPT', label: 'Run it small in what is left', likely: 'It is a short night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The festival took the kids and the families, and you ran a quiet night for the stubborn few.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] }
  ]
});
