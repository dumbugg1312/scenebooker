SB.Cities.register('grand-forks-nd', {
  v: 1,
  slug: 'grand-forks-nd',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of north dakota', 'und', 'grand forks air force base', 'grand forks herald', 'dakota student', 'kvsc', 'kvrr', 'wknc',
           'the forum', 'high plains reader', 'hpr', 'alerus center', 'ralph engelstad arena', 'betty engelstad sioux center', 'fighting hawks',
           'north dakota museum of art', 'potato bowl', 'sertoma', 'greater grand forks fair', 'town square', 'myra museum',
           'grand forks public library', 'sanford health', 'altru', 'red river valley fair', '1997 flood', 'red river greenway',
           'northland community college', 'north dakota state university', 'ndsu', 'minnesota twins', 'ebb and flow',
           'hockey fighting hawks', 'empire arts center', 'dakota harvest', 'canad inns', 'ramada', 'walmart', 'menards', 'columbia mall',
           'amtrak', 'minnkota', 'winnipeg jets', 'red river', 'red lake river', 'dakota science center', 'lincoln park golf course'],
  blocklist: ['grand forks herald*', 'grand forks air force base*', 'high plains reader*', 'ralph engelstad*', 'university of north dakota*', 'potato bowl*', 'alerus center*'],

  blurb: ['A flat river city on the North Dakota side of the valley, built around a university and an air base. A campus night out with a punk streak and a few stage rooms.',
          'The old riverside blocks became a greenway after the flood, and the levees still draw the map. The real heavy scene is up to a long drive south.'],
  hard: 'State law keeps kids out of bars; students leave in May.',
  region: 'the Plains',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Fargo', state: 'ND', lat: 46.88, lon: -96.79 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 },
    { name: 'Winnipeg', state: 'MB', lat: 49.90, lon: -97.14 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Grand Forks' },
    { id: 'east-grand-forks', kind: 'FEEDER', name: 'East Grand Forks', state: 'MN', minutes: 5, bearing: 95, scene: 90, note: 'Across the bridge: a legion hall, a community club and small bars, with cheaper rent.', rooms: [
      { id: 'legion-hall', kind: 'HALL', hood: 'egf-hood', cap: 300, rent: 150, deposit: 75, pa: .6, ages: ['A21'], curfew: 1470, ac: true, sketch: 10, standing: [55, 60, 65],
        owner: 'HALL_MANAGER', note: 'A veterans\' hall with a full bar and a restaurant that books the odd band. The post decides, and the owner has rules.' }
    ] },
    { id: 'thompson', kind: 'FEEDER', name: 'Thompson', minutes: 15, bearing: 190, note: 'A bedroom town just south on the interstate.' },
    { id: 'larimore', kind: 'FEEDER', name: 'Larimore', minutes: 25, bearing: 250, note: 'A small farm town where the kids come in for shows.' },
    { id: 'crookston', kind: 'FEEDER', name: 'Crookston', state: 'MN', minutes: 35, bearing: 105, note: 'A small college town with the occasional all-ages bill.' },
    { id: 'grafton', kind: 'FEEDER', name: 'Grafton', minutes: 40, bearing: 340, note: 'A small farm town to the north. A few kids drive in.' },
    { id: 'warren', kind: 'FEEDER', name: 'Warren', state: 'MN', minutes: 50, bearing: 25, note: 'A small farm town across the border.' },
    { id: 'fargo', kind: 'PEER', name: 'Fargo', state: 'ND', minutes: 75, bearing: 185, slug: 'fargo-nd', note: 'The real scene of the valley: house shows, hardcore and bars with stages, an hour and a quarter south on the interstate.' },
    { id: 'winnipeg', kind: 'PEER', name: 'Winnipeg', state: 'MB', minutes: 150, bearing: 5, note: 'A border crossing away: a much bigger touring stop.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'A small grid rebuilt after the flood: a historic theater, a few taprooms and bars, a summer square and a record shop.' },
    { id: 'near-southside', name: 'the Near Southside', route: 'old-side', note: 'Older frame houses near the edge of the university, rented by students. The likeliest basements for a house show.' },
    { id: 'campus', name: 'the campus edge', route: 'campus', note: 'Dorms, apartments and student bars on the border, with a college radio station. Packed in term, empty in May.' },
    { id: 'southend', name: 'the Southend and Columbia Road', route: 'work-side', note: 'Big boxes, strip malls, casino lounges and neighborhood bars with a stage.' },
    { id: 'northend', name: 'the Northend', route: 'work-side', note: 'Older working-class blocks and industrial units north of downtown.' },
    { id: 'lincoln-park', name: 'Lincoln Park and the greenway', route: 'old-side', note: 'Older streets along the flood greenway. Low-lying, and the river decides the spring.' },
    { id: 'westside', name: 'the Westside', route: 'work-side', note: 'Newer subdivisions with finished basements and big garages. Parents and neighbors are the risk.' },
    { id: 'egf-hood', name: 'East Grand Forks', route: 'town:east-grand-forks', note: 'Across the river in Minnesota: a legion hall, small bars and cheaper rent. A bridge closing cuts it off.' }
  ],

  rooms: [
    { id: 'southside-basement', kind: 'HOUSE', hood: 'near-southside', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A basement under an old student rental. One stairway, a low ceiling, and a noise call or May move-out can end it.' },
    { id: 'westside-garage', kind: 'HOUSE', hood: 'westside', cap: 80, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [60, 60, 45],
      pressure: 45, note: 'A big garage or a finished basement in a newer subdivision. Roomier, and the parents and neighbors are watching.' },
    { id: 'theater', kind: 'CLUB', hood: 'downtown', cap: 300, houseCosts: 150, split: .8, pa: .9, ages: ['ALL'], curfew: 1320, ac: true, following: .5, sketch: 5,
      standing: [50, 65, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A historic theater with a series of local bills for three acts at a time. A seated arts room run by a nonprofit, and out by ten.' },
    { id: 'punk-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'The usual stage for punk bills, 21 and over. A college radio night has filled it with local bands.' },
    { id: 'taproom', kind: 'BAR', hood: 'downtown', cap: 100, soundFee: 30, pa: .5, ages: ['A21'], curfew: 1440, ac: true, following: .2, sketch: 10,
      standing: [50, 65, 65], note: 'A taproom with a small stage and a patio. Loud bills strain the neighbors.' },
    { id: 'casino-lounge', kind: 'BAR', hood: 'southend', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A casino-lounge room on the south side. Cover bands come first, and 21 and over after nine.' },
    { id: 'record-shop', kind: 'SHOP', hood: 'downtown', cap: 50, pa: .4, curfew: 1290, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'The record shop that hosts talks and can do an in-store. All ages, and it closes early.' },
    { id: 'summer-square', kind: 'OUTDOOR', hood: 'downtown', cap: 400, rent: 0, pa: .6, curfew: 1320, sketch: 5, standing: [60, 60, 70],
      note: 'A free summer square with a market and concerts. Folk and country sets and families, not a heavy bill, and empty by September.' }
  ],

  contacts: ['fargo-nd', 'duluth-mn', 'minneapolis'],

  calendar: [
    { id: 'potato-week-aug', label: 'the potato festival week', tag: 'festival', month: 8, week: 5, dows: [4, 5, 6], can: [.88, .85, .85], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'potato-week-sep', label: 'the potato festival week', tag: 'festival', month: 9, week: 1, dows: [4, 5, 6], can: [.88, .85, .85], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'homecoming', label: 'homecoming', tag: 'game', month: 9, week: 3, dows: [4, 5], can: [.88, .85, .88], hoods: ['campus', 'downtown'], elsewhere: [.97, .95, .97] },
    { id: 'july-fourth', label: 'the Fourth of July festival', tag: 'fair', month: 7, week: 1, dows: [4, 5, 6], can: [.90, .88, .88] },
    { id: 'square-series', label: 'the summer concert series', tag: 'festival', month: 7, weeks: [2, 4], dows: [4], can: [.92, 1, 1], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'flood-watch', label: 'spring flood watch', tag: 'holiday', month: 4, weeks: [1, 2], dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['lincoln-park', 'egf-hood'], elsewhere: [.97, .95, .95] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [2, 4], dows: [5], can: [.88, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.88, .95, .95] },
    { id: 'hockey', label: 'hockey night', tag: 'game', month: 1, weeks: [2, 4], dows: [4, 5], can: [.90, .88, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'Fargo', state: 'ND', lat: 46.88, lon: -96.79, pop: 260000 },
    { name: 'Winnipeg', state: 'MB', lat: 49.90, lon: -97.14, pop: 780000 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27, pop: 3700000 }
  ],
  roads: ['I-29', 'US 2', 'DeMers Avenue', 'Washington Street', 'Gateway Drive', 'Columbia Road'],

  words: {
    street: ['DeMers Avenue', 'Washington Street', 'Gateway Drive', '42nd Street', 'Columbia Road', 'University Avenue'],
    water: ['the river', 'the levee', 'the greenway'],
    hood: ['the Near Southside', 'the Southend', 'the Northend', 'Lincoln Park', 'the Westside', 'East Grand Forks'],
    thing: ['levee', 'sandbag', 'hotdish', 'block heater', 'basement', 'ground blizzard', 'flood outlook'],
    weather: ['ground blizzard', 'blowing snow', 'spring thaw']
  },

  events: [
    { id: 'GRAND_FORKS_ND_GROUND_BLIZZARD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'The wind is up and the interstate is closing in the south, with the band stuck at an exit.',
      title: 'The interstate is closed',
      body: 'A ground blizzard shut the road. The band from the south is parked at the Thompson exit with a heater and a full tank, and the room is already filling.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and start late', likely: 'A midnight start, and the room is restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 120 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The van crept in near eleven, and the people who stayed got a long, loud night.' },
        { id: 'LOCALS', label: 'Run it with the local bands only', likely: 'A thin night, but nobody waits.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The locals played longer sets, and the room went home early with the wind.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day when the road opened, and not everyone could come.' }
      ] },

    { id: 'GRAND_FORKS_ND_BRIDGE_CLOSED', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [3, 4, 5] },
      telegraph: 'The flood outlook is bad, and the city says the bridge to the other side may close.',
      title: 'The bridge is closed',
      body: 'The river is up and the bridge to East Grand Forks is shut. Half your crowd lives on the other side, and the nearest way around is an hour out of the way.',
      options: [
        { id: 'EARLY', label: 'Open early so people can get across before dark', likely: 'A shorter night and a tighter crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'You opened early and the people from the other side made it in before the road closed.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The river wins half the list.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Half the list stayed on the wrong side of the river.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the bridge was open again for the ones who could make it.' }
      ] },

    { id: 'GRAND_FORKS_ND_MAY_MOVE_OUT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [5] },
      telegraph: 'It is graduation weekend and the student blocks are boxes and trailers.',
      title: 'The house is empty',
      body: 'Three bands are booked and everyone who lives on the block has moved out. The basement is half boxes, and the people who would have come are on the highway home.',
      options: [
        { id: 'SHORT', label: 'Run it small for whoever is left', likely: 'A thin, loose night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The ones who stayed filled the floor between the boxes, and it felt like a goodbye.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'A mostly empty room.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .6 }],
          result: 'The bands played to the bands, and the basement echoed.' }
      ] }
  ]
});
