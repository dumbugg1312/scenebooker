SB.Cities.register('asbury-park-nj', {
  v: 1,
  slug: 'asbury-park-nj',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['asbury park press', 'asbury park sun', 'asbury park chamber', 'asbury park chamber of commerce', 'monmouth county', 'jersey pride', 'new jersey pride',
           'new jersey clearwater festival', 'clearwater festival', 'garden state film festival', 'vegan food festival', 'art on the boardwalk', 'njarts.net',
           'new jersey stage', 'nj transit', 'new jersey transit', 'garden state parkway', 'nj spotlight', 'news12', 'bowery presents', 'live nation', 'stereogum',
           'rock at night', 'rolling stone', 'frontrunner nj', 'cbs news', 'ocean grove camp meeting association', 'camp meeting association', 'nixle', 'bandsintown',
           'hypebot', 'songkick', 'eventworld', 'convention hall', 'paramount theatre', 'stone pony', 'wonder bar', 'house of independents', 'asbury lanes',
           'monmouth university', 'brookdale community college', 'pnc bank arts center', 'freehold raceway', 'six flags great adventure', 'amtrak', 'atlantic city boardwalk'],
  /* The note's real venues and outlets are in banned: research, not content, unchecked. */
  blocklist: ['asbury park press*', 'stone pony*', 'wonder bar*', 'asbury lanes*', 'house of independents*', 'convention hall*', 'bowery presents*'],

  blurb: ['A beach town that fell apart and was rebuilt as a music town: stage bars on one main drag, a boardwalk, condo towers on the sand.',
          'Tourists in July, locals in January. A sound ordinance hangs over every bar with a stage, and the flood took the best club.'],
  hard: 'Condo neighbors, sound reports and summer prices.',
  region: 'the Jersey Shore',
  houseType: 'ROWHOUSE',
  whereGo: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Asbury Park' },
    { id: 'ocean-grove', kind: 'FEEDER', name: 'Ocean Grove', minutes: 5, bearing: 175, note: 'A church-founded tent-and-cottage village next door, with its own rules and quiet streets.' },
    { id: 'neptune', kind: 'FEEDER', name: 'Neptune', minutes: 10, bearing: 175, scene: 90, note: 'A working-class township next door with many houses and basements; small rooms closing in town sent shows here.',
      rooms: [
        { id: 'neptune-house', kind: 'HOUSE', hood: 'neptune-hood', zone: 'neptune', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20,
          standing: [65, 60, 45], pressure: 45, note: 'A basement in a township house a few minutes inland. Shows came back here when the small rooms in town closed.' }
      ] },
    { id: 'belmar', kind: 'FEEDER', name: 'Belmar', minutes: 15, bearing: 195, scene: 60, note: 'A beach-town bar strip with punk and hardcore nights run by local promoters.',
      rooms: [
        { id: 'belmar-bar', kind: 'BAR', hood: 'belmar-hood', zone: 'belmar', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [50, 65, 70], note: 'A beach bar that has run punk and hardcore bills since the pandemic. Twenty-one and over, and the beach crowd wanders in.' }
      ] },
    { id: 'long-branch', kind: 'FEEDER', name: 'Long Branch', minutes: 15, bearing: 30, scene: 70, note: 'A small art-and-music space and a few bar rooms that book punk.',
      rooms: [
        { id: 'branch-diy', kind: 'DIY', hood: 'long-branch-hood', zone: 'long-branch', cap: 100, rent: 60, deposit: 0, pa: .5, curfew: 1380, ac: false, sketch: 35,
          standing: [60, 60, 45], pressure: 45, needs: ['VOUCH'], note: 'A small DIY space for music and art that books punk-leaning touring bands. All ages, and a landlord who likes the rent.' }
      ] },
    { id: 'red-bank', kind: 'FEEDER', name: 'Red Bank', minutes: 20, bearing: 340, note: 'Theaters and bars with indie and rock, and not much punk.' },
    { id: 'freehold', kind: 'FEEDER', name: 'Freehold', minutes: 25, bearing: 275, note: 'A county town with a big concert ground and suburban high schools.' },
    { id: 'brick', kind: 'FEEDER', name: 'Brick and Toms River', minutes: 35, bearing: 195, note: 'Big suburban shore-county towns with many basements. Kids need a ride.' },
    { id: 'new-brunswick', kind: 'PEER', name: 'New Brunswick', state: 'NJ', minutes: 45, bearing: 305, slug: 'new-brunswick-nj', note: 'The basement city up the line and the highway.' },
    { id: 'trenton', kind: 'PEER', name: 'Trenton', state: 'NJ', minutes: 55, bearing: 270, slug: 'trenton-nj', note: 'The capital and its rooms, west across the state.' },
    { id: 'atlantic-city', kind: 'PEER', name: 'Atlantic City', state: 'NJ', minutes: 70, bearing: 190, slug: 'atlantic-city-nj', note: 'The other boardwalk, down the shore.' },
    { id: 'nyc', kind: 'PEER', name: 'New York', state: 'NY', minutes: 75, bearing: 335, slug: 'new-york', note: 'Where the touring bands come from, by the parkway or the train.' }
  ],

  hoods: [
    { id: 'boardwalk', name: 'the boardwalk and Ocean Avenue', route: 'downtown', note: 'The oceanfront strip of bars, halls and a pavilion. Loud, expensive and full of tourists in summer.' },
    { id: 'cookman', name: 'Cookman Avenue and Main Street', route: 'downtown', note: 'The main drag a few blocks inland: stage bars, record shops and restaurants. The sound ordinance is aimed here.' },
    { id: 'west-side', name: 'the West Side', route: 'old-side', note: 'Long-time residents in row houses with small yards and small churches. Families next door, so the night ends early.' },
    { id: 'springwood', name: 'Springwood Avenue', route: 'old-side', note: 'The old Black commercial strip, reviving slowly. Storefronts, church halls, and a neighborhood with its own memory.' },
    { id: 'rail-edge', name: 'the rail and Memorial Drive edge', route: 'work-side', note: 'Warehouses and light industry near the tracks. Practice spaces and one-off studio rooms.' },
    { id: 'ocean-grove-hood', name: 'Ocean Grove', route: 'old-side', note: 'Cottages and a quiet streets-and-rules village across the lake. Houses, but nobody wants a drum kit.' },
    { id: 'neptune-hood', name: 'Neptune', route: 'town:neptune', note: 'The township next door. Plenty of houses and basements, and cheaper rent than the beach blocks.' },
    { id: 'belmar-hood', name: 'Belmar', route: 'town:belmar', note: 'A beach-town bar strip fifteen minutes south, where local promoters run punk nights.' },
    { id: 'long-branch-hood', name: 'Long Branch', route: 'town:long-branch', note: 'A shore city up the coast with a small DIY space and bar rooms that book punk.' }
  ],

  rooms: [
    { id: 'west-side-house', kind: 'HOUSE', hood: 'west-side', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 50, start: true, note: 'A row house with a small yard and a front room. The neighbors are families, so it ends early and the volume stays down.' },
    { id: 'cookman-studio', kind: 'DIY', hood: 'rail-edge', cap: 120, rent: 80, deposit: 0, pa: .5, curfew: 1350, ac: false, sketch: 35, standing: [55, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'An art studio near the tracks that hosts a show now and then. A ska-punk mini fest once packed it, and the fire code watches it.' },
    { id: 'springwood-hall', kind: 'HALL', hood: 'springwood', cap: 150, rent: 100, deposit: 50, pa: .5, curfew: 1305, ac: true, sketch: 5, standing: [60, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A church or community hall on the old commercial strip. Rentable with a sponsor, and out by a quarter to ten.' },
    { id: 'record-shop', kind: 'SHOP', hood: 'cookman', cap: 50, pa: .4, curfew: 1140, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'A record or skate shop with room for a matinee. Afternoons only, over by seven, and the kids are never carded.' },
    { id: 'cookman-bar', kind: 'BAR', hood: 'cookman', cap: 180, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10, standing: [45, 65, 70],
      pressure: 60, note: 'A stage bar that books punk and hardcore. The sound ordinance hangs over every show, and a condo neighbor has an app.' },
    { id: 'boardwalk-bar', kind: 'BAR', hood: 'boardwalk', cap: 200, soundFee: 70, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10, standing: [45, 65, 70],
      note: 'A boardwalk bar with a stage that books ska-punk and punk legends in summer. The line out front is tourists, not punks.' }
  ],

  contacts: ['new-brunswick-nj', 'trenton-nj', 'atlantic-city-nj', 'new-york', 'philadelphia'],

  calendar: [
    { id: 'pride', label: 'the Pride parade weekend', tag: 'parade', month: 6, week: 1, dows: [5, 6], can: [.90, .88, .88], hoods: ['boardwalk', 'cookman'], elsewhere: [1, .97, .97] },
    { id: 'fireworks', label: 'the Fourth of July fireworks', tag: 'holiday', month: 7, week: 1, dows: [3, 4, 5, 6], can: [.88, .85, .85], hoods: ['boardwalk', 'cookman'], elsewhere: [.97, .95, .95] },
    { id: 'art-show', label: 'the boardwalk art show', tag: 'fair', month: 7, weeks: [2, 3], dows: [5, 6], can: [.92, .90, .90], hoods: ['boardwalk'], elsewhere: [1, 1, 1] },
    { id: 'music-fest', label: 'the late-summer music festival', tag: 'festival', month: 8, week: 4, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['cookman', 'boardwalk'], elsewhere: [1, .97, .97] },
    { id: 'film-fest', label: 'the spring film festival', tag: 'festival', month: 3, weeks: [3, 4], dows: [3, 4, 5, 6], can: [.92, .90, .90], hoods: ['cookman'], elsewhere: [1, 1, 1] },
    { id: 'st-pats', label: 'the St. Patrick\'s parade', tag: 'parade', month: 3, week: 1, dows: [5], can: [.90, .88, .88], hoods: ['cookman'], elsewhere: [1, 1, 1] },
    { id: 'memorial-day', label: 'Memorial Day weekend', tag: 'holiday', month: 5, week: 4, dows: [4, 5, 6], can: [.95, .92, .92], hoods: ['boardwalk', 'cookman'], elsewhere: [1, 1, 1] },
    { id: 'labor-day', label: 'Labor Day weekend', tag: 'holiday', month: 9, week: 1, dows: [4, 5, 6], can: [.95, .92, .92], hoods: ['boardwalk', 'cookman'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  weather: { preset: 'NORTHEAST', fineMonths: [5, 9, 10], coolMonths: [10] },

  points: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01, pop: 8300000 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17, pop: 310000 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17, pop: 1600000 }
  ],
  roads: ['the Parkway', 'Route 18', 'Route 35', 'Route 71', 'the shore line'],

  words: {
    street: ['Cookman Avenue', 'Main Street', 'Asbury Avenue', 'Ocean Avenue', 'Springwood Avenue', 'Memorial Drive'],
    water: ['the Atlantic', 'the lake', 'the ocean'],
    hood: ['the West Side', 'Springwood Avenue', 'Ocean Grove', 'Neptune', 'Belmar', 'Long Branch', 'Red Bank', 'Freehold', 'Brick'],
    thing: ['boardwalk', 'seagull', 'condo', 'tourist', 'tide', 'salt air', 'sea wall', 'meter', 'last train'],
    weather: ['sea fog', 'nor\'easter', 'tide in the street']
  },

  events: [
    { id: 'ASBURY_PARK_NJ_DB_APP', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['BAR'] },
      telegraph: 'A neighbor in the new tower has been filing sound complaints, and the owner is nervous.',
      title: 'A reading on a phone',
      body: 'The bar owner got a letter. A neighbor in a condo tower measures the sound with an app and files the numbers, and the owner wants the amps at half before the headliner.',
      options: [
        { id: 'HALF', label: 'Turn it down and play the quiet version', likely: 'Safe, but thin.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The band played with the amps at half, and the room leaned in close to hear.' },
        { id: 'EARLY', label: 'Start an hour early and finish before the quiet hour', likely: 'Loud, short and nobody files anything.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started at seven, so the loud part was over before the neighbor sat down with the app.' },
        { id: 'ACCEPT', label: 'Run it loud and take the risk', likely: 'The owner may not book you again.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }, { op: 'ROOM_PRESSURE', d: 10 }],
          result: 'It was loud and great, and the letter in the owner\'s drawer got a second page.' }
      ] },

    { id: 'ASBURY_PARK_NJ_NOREASTER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [9, 10, 11] },
      telegraph: 'A nor\'easter is coming, and the tide is already in the streets by the lake.',
      title: 'The tide is in the road',
      body: 'The storm pushed the tide up the low streets, and the van from the city is parked on the wrong side of a closed road. The bill has one band in town and three on the way.',
      options: [
        { id: 'SHORT', label: 'Run the short bill and play on', likely: 'A thin night, but the ones who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was one band and two acoustic sets in a dry room, and nobody went out in the water.' },
        { id: 'WAIT', label: 'Hold the doors until the water goes down', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The road opened at ten, so you started late and everybody who stayed was glad.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the water was gone by then.' }
      ] },

    { id: 'ASBURY_PARK_NJ_LAST_TRAIN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The last train north is at 11:45, and the headliner\'s ride is the train.',
      title: 'The encore or the platform',
      body: 'The band from the city is on the train, and the last one leaves at 11:45. They are on at eleven, and the crowd wants more.',
      options: [
        { id: 'CUT', label: 'Cut the set short so they make the train', likely: 'The crowd grumbles, but the band is home.',
          effects: [{ op: 'CUT_SET', who: '$touring', minutes: 15 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'They ran for the platform with the amps in a rented cart, and the crowd begged for the last song.' },
        { id: 'DRIVE', label: 'Offer them a ride home in your car', likely: 'A long drive, a loud encore, and a favor owed.',
          effects: [{ op: 'HOURS', d: -2, when: 'TODAY' }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'They played the whole set and you drove them up the highway at two in the morning.' },
        { id: 'ACCEPT', label: 'Let them decide', likely: 'The crowd gets the encore and the band sleeps on a floor.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'They played the encore and slept on a floor in town.' }
      ] }
  ]
});
