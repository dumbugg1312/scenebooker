SB.Cities.register('san-marcos-tx', {
  v: 1,
  slug: 'san-marcos-tx',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['texas state university', 'texas state', 'bobcats', 'university star', 'ktsw', 'san marcos record', 'community impact', 'austin chronicle', 'kut', 'kvue',
           'kxan', 'san marcos daily record', 'wonder world', 'sights and sounds', 'mardi gras parade', 'mistick krewe of okeanos', 'lost river film fest',
           'texas water safari', 'sacred springs powwow', 'mermaid capital of texas fest', 'texas capital air show', 'san marcos river', 'spring lake',
           'aquarena', 'premium outlets', 'texas rangers', 'blanco river', 'aquarena center', 'meadows center', 'tanger outlets', 'amtrak', 'bandsintown',
           'reverbnation', 'waffle house', 'whataburger', 'schlitterbahn', 'gruene hall', 'devil\'s backbone', 'hays county', 'hays cisd'],
  blocklist: ['university star*', 'san marcos daily record*', 'austin chronicle*', 'lost river film*', 'sacred springs*', 'texas water safari*'],

  blurb: ['A clear spring river and a big state campus on the interstate between Austin and San Antonio, with a punk streak older than the apartment blocks.',
          'The house blocks by campus carry the scene, the bars hold the 21 and over, and a cruiser parks at the end of the street by eleven.'],
  hard: 'Police crackdowns on the house blocks and few small all-ages rooms.',
  region: 'Texas',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 },
    { name: 'San Antonio', state: 'TX', lat: 29.42, lon: -98.49 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'San Marcos' },
    { id: 'kyle', kind: 'FEEDER', name: 'Kyle', minutes: 15, bearing: 40, scene: 60, note: 'A fast-growing Austin-side suburb. Kids with cars, and a bar that says it welcomes punk bands.', rooms: [
      { id: 'kyle-bar', kind: 'BAR', hood: 'kyle-hood', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1410, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 65], note: 'A bar that says it welcomes punk bands. Nobody is sure about the age rule.' }
    ] },
    { id: 'buda', kind: 'FEEDER', name: 'Buda', minutes: 10, bearing: 25, note: 'A suburb up the interstate with high-school bands.' },
    { id: 'new-braunfels', kind: 'FEEDER', name: 'New Braunfels', minutes: 25, bearing: 215, note: 'A tourist river town with a big dance-hall side. Mostly country.' },
    { id: 'lockhart', kind: 'FEEDER', name: 'Lockhart', minutes: 25, bearing: 110, note: 'A small town east on the highway with a few punk listings.' },
    { id: 'wimberley', kind: 'FEEDER', name: 'Wimberley', minutes: 25, bearing: 300, scene: 50, note: 'An artist town in the hills. A brewery runs a local music series.', rooms: [
      { id: 'wimberley-brewery', kind: 'DIY', hood: 'wimberley-hood', cap: 120, rent: 60, pa: .6, ages: ['A21'], curfew: 1320, ac: false, sketch: 25, standing: [55, 60, 55],
      pressure: 45, note: 'A brewery between towns with a local music series. It ends early and pays on a tab.' }
    ] },
    { id: 'martindale', kind: 'FEEDER', name: 'Martindale and Maxwell', minutes: 15, bearing: 150, note: 'Farm kids.' },
    { id: 'austin', kind: 'PEER', name: 'Austin', minutes: 35, bearing: 40, slug: 'austin', note: 'Its kids come south for cheap shows, and bands play both ways.' },
    { id: 'san-antonio', kind: 'PEER', name: 'San Antonio', minutes: 55, bearing: 220, slug: 'san-antonio', note: 'Its own all-ages and metal scene.' }
  ],

  hoods: [
    { id: 'square', name: 'the Square', route: 'downtown', note: 'The courthouse square with bars, a club, coffee houses and the river close by.' },
    { id: 'hopkins', name: 'Hopkins Street', route: 'downtown', note: 'The main downtown strip of bars and restaurants.' },
    { id: 'sarah-street', name: 'the Sarah Street blocks', route: 'campus', note: 'Rental houses a few blocks from campus. They were the heart of the house scene until the crackdowns.' },
    { id: 'lake-side', name: 'the campus road', route: 'campus', note: 'The spring-fed lake, the campus road and the apartment complexes.' },
    { id: 'west-corridor', name: 'the west-of-interstate corridor', route: 'campus', note: 'Apartment blocks and big-box roads west of the interstate.' },
    { id: 'ranch-road-12', name: 'Old Ranch Road 12', route: 'work-side', note: 'A highway strip of shops and strip malls, with a coffee house stage.' },
    { id: 'outlet-side', name: 'the outlet mall side', route: 'work-side', note: 'Warehouse and retail strip on the south end by the interstate.' },
    { id: 'craddock', name: 'Craddock and the Blanco side', route: 'old-side', note: 'Older neighborhoods of small houses and some garages.' },
    { id: 'kyle-hood', name: 'Kyle', route: 'town:kyle', note: 'The suburb up the interstate where a bar takes punk bands.' },
    { id: 'wimberley-hood', name: 'Wimberley', route: 'town:wimberley', note: 'Hill country brewery stages on the road toward Austin.' }
  ],

  rooms: [
    { id: 'sarah-house', kind: 'HOUSE', hood: 'sarah-street', cap: 80, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 30, standing: [75, 60, 35],
      pressure: 65, start: true, note: 'A rental house on the old house-show street. The neighbors call, and the cruiser parks at the end of the block by eleven.' },
    { id: 'craddock-garage', kind: 'HOUSE', hood: 'craddock', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, note: 'A small old house with a garage on the older side. The landlord and the noise calls are the risk.' },
    { id: 'downtown-club', kind: 'CLUB', hood: 'square', cap: 450, houseCosts: 200, split: .8, pa: .9, ages: ['A18', 'A21'], curfew: 1440, ac: true, following: .5, sketch: 10,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 56, needs: ['FULL_BILL'], note: 'A big downtown club with an 18-plus policy. Mostly touring and country acts, and it wants a name.' },
    { id: 'tracks-bar', kind: 'BAR', hood: 'square', cap: 250, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'A long-running dance-hall bar by the tracks. All-ages shows are rare.' },
    { id: 'hopkins-bar', kind: 'BAR', hood: 'hopkins', cap: 150, soundFee: 50, pa: .7, ages: ['ALL', 'A21'], curfew: 1410, ac: true, following: .3, sketch: 20,
      standing: [55, 65, 65], note: 'A bar with a stage that has run an all-ages metal fest, with a parent for anyone under 18.' },
    { id: 'highway-coffee', kind: 'SHOP', hood: 'ranch-road-12', cap: 60, pa: .4, curfew: 1320, ac: true, sketch: 10, standing: [65, 65, 75], following: .2,
      note: 'A coffee house on the highway with a steady run of local and touring acts. Over by ten.' },
    { id: 'skatepark', kind: 'OUTDOOR', hood: 'lake-side', cap: 150, rent: 15, pa: .4, curfew: 1140, sketch: 35, standing: [60, 55, 55],
      note: 'The skatepark with a portable stage. A hardcore birthday bill and a rain forecast, and over before dark.' }
  ],

  contacts: ['austin', 'san-antonio', 'waco-tx', 'killeen-tx', 'houston'],

  calendar: [
    { id: 'parade', label: 'the Mardi Gras weekend', tag: 'parade', month: 2, week: 3, dows: [5], can: [.88, .85, .85], hoods: ['square', 'hopkins'], elsewhere: [1, .97, .97] },
    { id: 'spring-break', label: 'spring break', tag: 'holiday', month: 3, week: 2, dows: [3, 4, 5, 6], can: [.60, .80, .90] },
    { id: 'tubing-open', label: 'tubing season opener', tag: 'festival', month: 5, week: 4, dows: [4, 5, 6], can: [.92, .88, .88], hoods: ['square', 'hopkins'], elsewhere: [1, .97, .97] },
    { id: 'film-fest', label: 'the indie film fest weekend', tag: 'festival', month: 8, week: 2, dows: [4, 5, 6], can: [.95, .92, .92], hoods: ['square', 'hopkins'], elsewhere: [1, 1, 1] },
    { id: 'powwow', label: 'the fall powwow weekend', tag: 'festival', month: 10, week: 2, dows: [5, 6], can: [.95, .95, .95] },
    { id: 'lights-week', label: 'the holiday lights week', tag: 'festival', month: 12, week: 1, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [3, 4], dows: [5], can: [.85, .95, .95], hoods: ['sarah-street', 'lake-side'], elsewhere: [.95, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.85, .95, .95], hoods: ['sarah-street', 'lake-side'], elsewhere: [.95, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74, pop: 980000 },
    { name: 'San Antonio', state: 'TX', lat: 29.42, lon: -98.49, pop: 1500000 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37, pop: 2300000 }
  ],
  roads: ['I-35', 'Highway 80', 'Hopkins Street', 'Ranch Road 12', 'Lake Road'],

  words: {
    street: ['Hopkins Street', 'Sarah Street', 'Guadalupe Street', 'LBJ Drive', 'Lake Road', 'Hunter Road', 'Ranch Road 12'],
    water: ['the river', 'the spring-fed lake', 'Sessom Creek'],
    hood: ['the Square', 'Sarah Street', 'Craddock', 'Lake Road', 'Hopkins'],
    thing: ['tubing', 'the river', 'Sarah Street', 'the Square', 'cop cruiser', 'outlet mall', 'flood season', 'cousin at the outlet mall'],
    weather: ['flash flood', 'heat', 'norther']
  },

  events: [
    { id: 'SAN_MARCOS_TX_CRUISER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'A neighbor on the block called about noise, and a cruiser is parked at the end of the street.',
      title: 'The cruiser at the end of the block',
      body: 'It is not the first call this semester. The officer is sitting there with the lights off, and the host asks what you plan to do about the second band.',
      options: [
        { id: 'EARLY', label: 'Cut it short and finish before eleven', likely: 'A short night, and the host keeps the house.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You finished before eleven, and the cruiser pulled away with nothing to write.' },
        { id: 'MOVE', label: 'Move the show to a garage across town', likely: 'Smaller, and some people never find it.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'A garage on the old side took the bill, and the text chain found most of them.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The host might lose the house.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The cruiser stayed until the last chord, and the host got a warning in the morning.' }
      ] },

    { id: 'SAN_MARCOS_TX_FLOOD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [5, 6, 9, 10] },
      telegraph: 'The river parks are closed for a flash flood, and the tubing crowd is walking downtown instead.',
      title: 'The tubers come downtown',
      body: 'The river is up and the day-trippers have nowhere to be. The bars are slammed, the lot behind the club is full, and your crowd cannot find a place to park.',
      options: [
        { id: 'EARLY', label: 'Open early and make people park at the edge of town', likely: 'They walk, and it is a long night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened early and sent people to the far lot, and most of them walked in.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The parking wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list circled the block and went home.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the river went back down by then.' }
      ] },

    { id: 'SAN_MARCOS_TX_SKATEPARK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN' },
      telegraph: 'The skatepark bill is on, and the radar is a red smear to the west.',
      title: 'The skatepark gets rained out',
      body: 'The portable stage is wet and the afternoon is gone. Somebody has a garage three blocks off campus with a roll-up door, and the hardcore kids are already walking there.',
      options: [
        { id: 'GARAGE', label: 'Move the bill to the garage', likely: 'It is packed, loud, and a neighbor will call.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'The garage was shoulder to shoulder, and the neighbor called after the second band.' },
        { id: 'WAIT', label: 'Wait out the storm and play late', likely: 'Some of the kids have a ride at eight.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The sky cleared at seven, and half the crowd was still there.' },
        { id: 'CANCEL', label: 'Call it and move the date', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 7, respect: false }],
          result: 'You pushed it a week, and a lot of the kids said they would try to come.' }
      ] }
  ]
});
