SB.Cities.register('marquette-mi', {
  v: 1,
  slug: 'marquette-mi',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['northern michigan university', 'nmu', 'wildcats', 'superior dome', 'the dome', 'michigan technological university', 'michigan tech', 'huskies',
           'lake superior state university', 'the mining journal', 'mining journal', 'mining gazette', 'north wind', 'upword', 'marquette monthly', 'wnmu', 'wrup', 'wzmq', 'wmtu',
           'up health system', 'uphs', 'marquette general', 'cleveland-cliffs', 'tilden mine', 'empire mine', 'hiawatha music festival', 'blueberry festival',
           'up 200', 'marquette marathon', 'fresh coast film festival', 'up fall beer fest', 'art week', 'ore to shore', 'presque isle',
           'ore dock brewing', 'blackrocks', 'blackrocks brewery', 'kognisjon', 'kognisjon bryggeri', 'upper peninsula state fair', 'yoop it up',
           'kitschy spirit records', 'the fire station', 'orpheum', 'pasty', 'mackinac bridge', 'soo locks', 'bandsintown', 'reverbnation'],
  blocklist: ['northern michigan university*', 'michigan tech*', 'mining journal*', 'hiawatha music festival*', 'up 200*', 'kitschy spirit*', 'blackrocks*'],

  blurb: ['A lake city on the south shore of Lake Superior, the biggest town in the Upper Peninsula, with a university and a few hundred inches of lake snow every winter.',
          'The scene is small and loyal: the same twenty people are in the bands and in the basement. Winter shuts the roads, and the nearest other scene is a two-hour drive.'],
  hard: 'Winter shuts the roads; the house that works gets closed.',
  region: 'the Upper Peninsula',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Green Bay', state: 'WI', lat: 44.52, lon: -88.02 },
    { name: 'Duluth', state: 'MN', lat: 46.79, lon: -92.1 },
    { name: 'Milwaukee', state: 'WI', lat: 43.04, lon: -87.91 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Marquette' },
    { id: 'township', kind: 'FEEDER', name: 'Marquette Township', minutes: 5, bearing: 270, scene: 90, note: 'The commercial strip along the highway: a hospital, breweries and a small all-ages room behind a shop.',
      rooms: [
        { id: 'township-diy', kind: 'DIY', hood: 'township-hood', zone: 'township', cap: 120, rent: 70, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, sketch: 30,
          standing: [60, 60, 45], pressure: 50, needs: ['VOUCH'], note: 'An all-ages, substance-free room behind a shop on the highway. It opened big, and whether it is still open is the question.' },
        { id: 'township-brewery', kind: 'BAR', hood: 'township-hood', zone: 'township', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
          standing: [50, 65, 70], note: 'A brewery that gives a metal day and a hardcore band\'s local gigs a stage. The taproom license is what it answers to.' }
      ] },
    { id: 'ishpeming', kind: 'FEEDER', name: 'Ishpeming', minutes: 15, bearing: 260, scene: 70, note: 'An old iron town up the hill. A few bars with a cover charge and original bands.',
      rooms: [
        { id: 'ishpeming-bar', kind: 'BAR', hood: 'ishpeming-hood', zone: 'ishpeming', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [50, 60, 65], note: 'A mining-town bar with a stage in the corner. The cover-band crowd comes first, and the originals get the late slot.' }
      ] },
    { id: 'negaunee', kind: 'FEEDER', name: 'Negaunee', minutes: 15, bearing: 255, note: 'The same iron-range kind of town next door, with bars that have stages and a brewery.' },
    { id: 'gwinn', kind: 'FEEDER', name: 'Gwinn', minutes: 35, bearing: 205, note: 'An old base town south on US-41. A few kids drive in.' },
    { id: 'munising', kind: 'FEEDER', name: 'Munising', minutes: 50, bearing: 80, note: 'A tourist town on the lakeshore east. Closed to Marquette in a whiteout.' },
    { id: 'escanaba', kind: 'PEER', name: 'Escanaba and Gladstone', minutes: 80, bearing: 190, note: 'Small bar towns on Lake Michigan to the south.' },
    { id: 'keweenaw', kind: 'PEER', name: 'Houghton and Hancock', minutes: 105, bearing: 295, note: 'The Keweenaw college towns. A DIY booker, a punk record shop and a hardcore fest in an old theater; bands go both ways.' },
    { id: 'sault', kind: 'PEER', name: 'Sault Ste. Marie', minutes: 165, bearing: 100, note: 'The border-bridge college town to the east.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown on Front Street', route: 'downtown', note: 'A brick storefront strip along the lake: bars, breweries, a coffeehouse and a park for summer shows.' },
    { id: 'third-street', name: 'Third Street', route: 'downtown', note: 'The main drag up the hill: shops and a coffeehouse that has hosted shows.' },
    { id: 'campus-side', name: 'the campus side', route: 'campus', note: 'Student rentals around the university. Most house shows live here, and so do the noise calls.' },
    { id: 'the-hill', name: 'the old houses on the hill', route: 'old-side', note: 'Big frame houses cut into apartments, with stone basements and six-foot ceilings.' },
    { id: 'lakeshore', name: 'Lakeshore and the harbor', route: 'old-side', note: 'The harbor park, the ore dock and the lighthouse. A crowd in summer and nobody in winter.' },
    { id: 'sugarloaf', name: 'Sugarloaf and the south side', route: 'work-side', note: 'Cheaper rentals. A basement venue lived here and left.' },
    { id: 'township-hood', name: 'Marquette Township', route: 'town:township', note: 'The highway strip west of town: breweries, big boxes and a room behind a shop.' },
    { id: 'ishpeming-hood', name: 'Ishpeming', route: 'town:ishpeming', note: 'The old iron town up the hill, with a few bars and a cover-charge crowd.' }
  ],

  rooms: [
    { id: 'campus-basement', kind: 'HOUSE', hood: 'campus-side', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [70, 60, 40],
      pressure: 55, start: true, note: 'A stone basement with a six-foot ceiling near the university. Packed shows, and the fire marshal and the police are never far.' },
    { id: 'hill-basement', kind: 'HOUSE', hood: 'the-hill', cap: 35, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 55, 40],
      pressure: 55, note: 'A dirt-wall basement under a big old house on the hill. Bands every weekend, and a landlord and neighbors who are watching.' },
    { id: 'coffeehouse', kind: 'SHOP', hood: 'third-street', cap: 80, pa: .5, ages: ['ALL'], curfew: 1380, ac: true, following: .2, sketch: 10, standing: [70, 65, 70],
      note: 'A coffeehouse stage on Third Street that takes hardcore and ska-punk on Fridays. The owner and the lease decide how long it lasts.' },
    { id: 'brewery-stage', kind: 'BAR', hood: 'downtown', cap: 250, soundFee: 60, pa: .7, ages: ['ALL'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 75], note: 'A downtown brewery with an all-ages stage. It is mostly folk and indie, so a punk bill is a rental and depends on the calendar.' },
    { id: 'campus-hall', kind: 'HALL', hood: 'campus-side', cap: 200, rent: 120, deposit: 50, pa: .6, curfew: 1350, ac: true, sketch: 10, standing: [60, 60, 60],
      owner: 'HALL_MANAGER', note: 'A room in a student hall that has held punk bills and a benefit. It lives and dies with the school year.' },
    { id: 'harbor-lot', kind: 'OUTDOOR', hood: 'downtown', cap: 300, rent: 20, pa: .5, curfew: 1260, ac: false, outdoor: true, sketch: 15, standing: [60, 55, 55],
      note: 'A downtown commons that hosts free summer shows. It needs a permit and a dry evening.' }
  ],

  contacts: ['green-bay-wi', 'duluth-mn', 'milwaukee', 'minneapolis', 'madison-wi'],

  tilt: [
    { fan: 'hardcore', band: 'crust', d: .08, reason: 'A local hardcore band mixes crust, sludge and death metal, and the basement crowd follows it.' }
  ],

  calendar: [
    { id: 'lake-music-fest', label: 'the lakeside music festival', tag: 'festival', month: 7, week: 3, dows: [4, 5, 6], can: [.90, .85, .85], hoods: ['downtown', 'lakeshore'], elsewhere: [1, .97, .97] },
    { id: 'berry-fest', label: 'the July berry festival', tag: 'festival', month: 7, week: 4, dows: [4], can: [.92, .95, .95], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'marathon', label: 'the marathon', tag: 'race', month: 8, week: 4, dows: [5, 6], can: [.92, .88, .88], hoods: ['downtown', 'lakeshore'], elsewhere: [1, 1, 1] },
    { id: 'beer-fest', label: 'the fall beer festival', tag: 'festival', month: 9, week: 3, dows: [4, 5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'sled-race', label: 'the sled-dog race', tag: 'race', month: 2, week: 3, dows: [4, 5, 6], can: [.85, .80, .85], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'june-art', label: 'the June arts festival', tag: 'festival', month: 6, week: 2, dows: [4, 5], can: [.95, .92, .92], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'hockey-oct', label: 'home hockey', tag: 'game', month: 10, weeks: [1, 3], dows: [4, 5], can: [.90, .92, .95], hoods: ['third-street', 'downtown'], elsewhere: [1, 1, 1] },
    { id: 'move-in', label: 'move-in week', tag: 'holiday', month: 8, week: 4, dows: [3, 4, 5], can: [1.08, 1.08, 1.05], hoods: ['campus-side'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Green Bay', state: 'WI', lat: 44.52, lon: -88.02, pop: 107000 },
    { name: 'Duluth', state: 'MN', lat: 46.79, lon: -92.1, pop: 86000 },
    { name: 'Milwaukee', state: 'WI', lat: 43.04, lon: -87.91, pop: 570000 },
    { name: 'Escanaba', state: 'MI', lat: 45.75, lon: -87.06, pop: 12000 }
  ],
  roads: ['US-41', 'M-28', 'M-553'],

  words: {
    street: ['Front', 'Third', 'Washington', 'Lakeshore', 'Sugarloaf'],
    water: ['Lake Superior', 'the Lower Harbor', 'the lake'],
    hood: ['the campus side', 'the hill', 'Sugarloaf', 'Lakeshore', 'the harbor', 'Third Street', 'Front Street'],
    thing: ['snowbank', 'ore dock', 'plow', 'lake effect', 'stone basement', 'red sandstone'],
    weather: ['lake-effect squall', 'whiteout', 'lake fog']
  },

  events: [
    { id: 'MARQUETTE_MI_SQUALL', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'The forecast said dry, and then a lake-effect squall closed the highway.',
      title: 'The squall',
      body: 'A band is stuck in a gas station down the highway with the road shut behind them, and a full basement is waiting for them.',
      options: [
        { id: 'LOCALS', label: 'Fill the slot with a local band', likely: 'Less pull, but the basement stays warm.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'A local band stepped in on one practice, and nobody left the basement.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the plow got there before the van did.' },
        { id: 'ACCEPT', label: 'Run it and wait', likely: 'A slow first hour.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The openers stretched their sets while the road stayed shut.' }
      ] },

    { id: 'MARQUETTE_MI_HOCKEY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [10, 11, 12, 1, 2, 3] },
      telegraph: 'The hockey crowd is filling Third Street for the home game.',
      title: 'The game is across the street',
      body: 'The home hockey game fills every parking spot on Third Street. The coffeehouse show is nearly empty at nine.',
      options: [
        { id: 'LATE', label: 'Start late and catch the crowd after the game', likely: 'A late night, and some of them wander in.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You started after the game, and the street spilled in around ten.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'A thin early room.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The first band played to the barista and the door.' }
      ] },

    { id: 'MARQUETTE_MI_FIRE_MARSHAL', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 50, bind: ['show'],
      if: { daysOut: [0, 2] },
      telegraph: 'The basement is packed, and someone says the fire marshal has been asking around.',
      title: 'The count at the stairs',
      body: 'The basement is past its limit and the stairs are the only way out. Someone on the porch says the fire marshal has been asking about the house.',
      options: [
        { id: 'CAP', label: 'Cap the door and send the rest home', likely: 'A smaller night, and no knock on the door.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'You held the count at the stairs, and the line on the porch went to the next house.' },
        { id: 'OUTSIDE', label: 'Move the last bands to the yard in the snow', likely: 'Cold and strange, but nobody is counting.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The last two bands played in the snow with the amp on an extension cord, and everyone remembered it.' },
        { id: 'ACCEPT', label: 'Run it full', likely: 'The house may be done after this.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'It was packed and loud and nobody came to the door, this time.' }
      ] }
  ]
});
