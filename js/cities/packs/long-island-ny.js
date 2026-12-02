SB.Cities.register('long-island-ny', {
  v: 1,
  slug: 'long-island-ny',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['newsday', 'long island press', 'long island herald', 'greater long island', 'nassau county', 'suffolk county', 'long island rail road', 'lirr',
           'mta', 'metropolitan transportation authority', 'long island expressway', 'jones beach', 'jones beach state park', 'nassau coliseum', 'nassau veterans memorial coliseum',
           'new york islanders', 'islanders', 'new york post', 'hofstra', 'hofstra university', 'stony brook', 'stony brook university', 'suny', 'suffolk community college',
           'nassau community college', 'new york jets', 'belmont park', 'eisenhower park', 'nassau county strawberry festival', 'strawberry festival', 'long island fair',
           'northwell', 'northwell health', 'fire island', 'long island ducks', 'longisland.com', 'news12', 'cbs news', 'nysmusic', 'bandsintown', 'hypebot', 'songkick',
           'nixle', 'adelphi university', 'molloy university', 'nycb live', 'ubs arena'],
  /* The note's real institutions are in banned: research, not content. The island is written only as 'the island' in game text. */
  blocklist: ['newsday*', 'lirr*', 'jones beach*', 'nassau coliseum*', 'hofstra*', 'stony brook*', 'northwell*'],

  blurb: ['A hundred miles of suburbs east of the big city: hardcore, pop-punk and emo shows in halls and basements three exits apart.',
          'Everyone drives and nobody can park. Everyone\'s cousin is in a band, and the kid\'s mom sits in the car through the set.'],
  hard: 'Distance, parkway rules and rents with no cheap rooms.',
  region: 'the Northeast',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17 },
    { name: 'New Haven', state: 'CT', lat: 41.31, lon: -72.92 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Long Island' },
    { id: 'levittown', kind: 'FEEDER', name: 'Levittown and Wantagh', minutes: 20, bearing: 285, scene: 90, note: 'Postwar tract houses with basements and garages; kids drive in from three high schools.',
      rooms: [
        { id: 'tract-basement', kind: 'HOUSE', hood: 'levittown-hood', zone: 'levittown', cap: 50, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20,
          standing: [65, 60, 45], pressure: 45, note: 'A basement in a postwar tract house with a sump pump that runs when it rains. Out by ten, and every neighbor knows every other neighbor.' }
      ] },
    { id: 'hempstead', kind: 'FEEDER', name: 'Hempstead and Uniondale', minutes: 15, bearing: 275, scene: 100, note: 'Dense, working-class inner towns with bars on the strips, a county seat and a big arena.',
      rooms: [
        { id: 'strip-bar', kind: 'BAR', hood: 'hempstead-hood', zone: 'hempstead', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [45, 65, 70], note: 'A bar on the inner-ring strip that hosts punk and metal bills. Hard for kids to reach without a car.' }
      ] },
    { id: 'huntington', kind: 'FEEDER', name: 'Huntington', minutes: 30, bearing: 45, scene: 100, note: 'A north-shore village with a theater, bars and a college-town feel; the station side is cheaper and rougher.',
      rooms: [
        { id: 'station-house', kind: 'HOUSE', hood: 'huntington-hood', zone: 'huntington', cap: 50, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20,
          standing: [60, 60, 45], pressure: 50, note: 'An older frame home on the cheaper side of the village, with a bigger yard and mixed neighbors.' },
        { id: 'taproom', kind: 'BAR', hood: 'huntington-hood', zone: 'huntington', cap: 200, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [45, 65, 70], note: 'A brewery taproom and a few bars that host emo nights and indie bills. Twenty-one and over, and the date-night crowd drifts in.' }
      ] },
    { id: 'patchogue', kind: 'FEEDER', name: 'Patchogue', minutes: 25, bearing: 105, scene: 100, note: 'A south-shore village revived with bars, a theater and a booker network. The main street shuts for festivals.',
      rooms: [
        { id: 'village-hall', kind: 'HALL', hood: 'patchogue-hood', zone: 'patchogue', cap: 400, rent: 250, deposit: 100, pa: .7, ages: ['ALL', 'A18'], curfew: 1380, ac: true, sketch: 10,
          standing: [55, 60, 70], owner: 'HALL_MANAGER', note: 'A theater-and-bar cluster downtown with mixed ages. Several bookers rent rooms there, so the good nights go early.' },
        { id: 'metal-club', kind: 'CLUB', hood: 'patchogue-hood', zone: 'patchogue', cap: 800, houseCosts: 400, split: .8, pa: .9, ages: ['A18'], curfew: 1410, ac: true, following: .5, sketch: 10,
          standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'A mid-size club that books metal and hardcore touring bills. Some shows are twenty-one and over and a few are all ages.' }
      ] },
    { id: 'long-beach', kind: 'FEEDER', name: 'Long Beach', minutes: 25, bearing: 270, scene: 70, note: 'A barrier-island city with a boardwalk and a rail branch. A nor\'easter can flood the way out.',
      rooms: [
        { id: 'record-stage', kind: 'SHOP', hood: 'long-beach-hood', zone: 'long-beach', cap: 100, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, sketch: 5, standing: [70, 70, 80], following: .3,
          note: 'An all-ages stage attached to a record store, the most polished all-ages room on the barrier island. Everything else in town is bar shows.' },
        { id: 'beach-bar', kind: 'BAR', hood: 'long-beach-hood', zone: 'long-beach', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [45, 65, 70], note: 'A beach bar that books original bands for the summer crowd. In winter it is the locals and the wind.' }
      ] },
    { id: 'islip', kind: 'FEEDER', name: 'Islip and Ronkonkoma', minutes: 20, bearing: 80, scene: 90, note: 'Rail hubs and a long belt of south-shore suburbs with bars and basements.',
      rooms: [
        { id: 'rail-basement', kind: 'HOUSE', hood: 'islip-hood', zone: 'islip', cap: 70, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20,
          standing: [65, 60, 45], pressure: 45, note: 'A basement near the rail line. The last train east is a diesel at ten past one, and it decides how late anyone stays.' }
      ] },
    { id: 'port-jefferson', kind: 'FEEDER', name: 'Port Jefferson', minutes: 40, bearing: 60, scene: 50, note: 'A harbor village on the north shore with bars and a theater.' },
    { id: 'nyc', kind: 'PEER', name: 'New York', state: 'NY', minutes: 50, bearing: 275, slug: 'new-york', note: 'The city is both neighbor and destination, and the Brooklyn and Queens rooms are an hour away.' },
    { id: 'new-brunswick', kind: 'PEER', name: 'New Brunswick', state: 'NJ', minutes: 95, bearing: 245, slug: 'new-brunswick-nj', note: 'The basement city across the bridges, a fill date for bands going south.' },
    { id: 'new-haven', kind: 'PEER', name: 'New Haven', state: 'CT', minutes: 90, bearing: 5, slug: 'new-haven-ct', note: 'Across the Sound by ferry, or the long way around by road.' }
  ],

  hoods: [
    { id: 'amityville', name: 'Amityville and Copiague', route: 'old-side', note: 'A small south-shore village with a famous old music hall. Basements and garages everywhere, and a booker network at the center of the hardcore scene.' },
    { id: 'south-strip', name: 'the south-shore strip', route: 'downtown', note: 'Bars and a few clubs along the main drags a few exits either way. Busy on weekends, dead by Monday.' },
    { id: 'south-yards', name: 'the south-shore back streets', route: 'work-side', note: 'Auto shops, strip-mall units and light industry behind the highway. Practice rooms and places nobody looks at.' },
    { id: 'levittown-hood', name: 'Levittown and Wantagh', route: 'town:levittown', note: 'Postwar tract blocks with garages and basements. Teens with cars, and parents who wait outside.' },
    { id: 'hempstead-hood', name: 'Hempstead and Uniondale', route: 'town:hempstead', note: 'Dense inner towns of a county seat and a big arena. Black and Latino communities, bars on the strips, and a long way for kids without a ride.' },
    { id: 'huntington-hood', name: 'Huntington', route: 'town:huntington', note: 'A north-shore village with a theater and bars. The station side is cheaper, and the village side is not.' },
    { id: 'patchogue-hood', name: 'Patchogue', route: 'town:patchogue', note: 'A south-shore main street of bars and a theater where several bookers rent rooms. The street shuts for every festival.' },
    { id: 'long-beach-hood', name: 'Long Beach', route: 'town:long-beach', note: 'A barrier-island city on the sand: a boardwalk, surf shops, bar shows and a record store with a stage.' },
    { id: 'islip-hood', name: 'Islip and Ronkonkoma', route: 'town:islip', note: 'Suffolk suburbs along the rail line, with basements and bars and the last train as the clock.' }
  ],

  rooms: [
    { id: 'amityville-basement', kind: 'HOUSE', hood: 'amityville', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A finished basement in a south-shore ranch house. A sump pump, a low ceiling, and a landlord and neighbors who are the threat.' },
    { id: 'music-hall', kind: 'HALL', hood: 'amityville', cap: 500, rent: 300, deposit: 100, pa: .8, ages: ['ALL'], curfew: 1380, ac: true, following: .4, sketch: 10, standing: [55, 60, 70],
      owner: 'HALL_MANAGER', notice: 28, note: 'An old music hall at the center of the hardcore scene, with a show nearly every night. Everyone books it, so the dates fill early.' }
  ],

  contacts: ['new-york', 'new-brunswick-nj', 'new-haven-ct', 'brooklyn-ny', 'bridgeport-ct'],

  calendar: [
    { id: 'fireworks', label: 'the Fourth of July fireworks', tag: 'holiday', month: 7, week: 1, dows: [3, 4, 5, 6], can: [.88, .85, .85], hoods: ['long-beach-hood', 'patchogue-hood'], elsewhere: [.97, .95, .95] },
    { id: 'strawberry-fair', label: 'the strawberry fair', tag: 'fair', month: 6, week: 2, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['hempstead-hood', 'levittown-hood'], elsewhere: [1, 1, 1] },
    { id: 'county-fair', label: 'the big summer fair', tag: 'fair', month: 6, week: 1, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['patchogue-hood', 'islip-hood'], elsewhere: [1, 1, 1] },
    { id: 'village-fairs', label: 'the village summer fairs', tag: 'festival', month: 8, weeks: [2, 4], dows: [5, 6], can: [.92, .90, .90], hoods: ['patchogue-hood', 'long-beach-hood'], elsewhere: [1, 1, 1] },
    { id: 'game-oct', label: 'home hockey and football', tag: 'game', month: 10, weeks: [1, 3], dows: [4, 5, 6], can: [.90, .95, .95], hoods: ['hempstead-hood'], elsewhere: [1, 1, 1] },
    { id: 'game-nov', label: 'home hockey and football', tag: 'game', month: 11, weeks: [1, 3], dows: [4, 5, 6], can: [.90, .95, .95], hoods: ['hempstead-hood'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'graduation week', tag: 'graduation', month: 6, week: 3, dows: [4, 5, 6], can: [1.05, 1, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  tilt: [
    { fan: 'hardcore', band: 'hardcore', d: .08, reason: 'A south-shore hall is the center of the hardcore scene, and out-of-state bands ask for the dates.' }
  ],

  weather: { preset: 'NORTHEAST', fineMonths: [5, 9, 10], coolMonths: [10] },

  points: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01, pop: 8300000 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17, pop: 310000 },
    { name: 'Providence', state: 'RI', lat: 41.82, lon: -71.41, pop: 190000 }
  ],
  roads: ['the expressway', 'the Southern State', 'the Northern State', 'Route 25', 'Route 25A', 'the south-shore highway'],

  words: {
    street: ['Merrick Road', 'Sunrise Highway', 'Route 110', 'Broadway', 'Montauk Highway', 'West Main Street'],
    water: ['Great South Bay', 'the Sound', 'the bay', 'the Atlantic'],
    hood: ['Amityville', 'Copiague', 'Hempstead', 'Uniondale', 'Huntington Station', 'Patchogue', 'Long Beach', 'Bay Shore', 'Ronkonkoma', 'Levittown', 'Wantagh', 'Islip'],
    thing: ['parkway', 'basement', 'exit', 'bagel', 'deli', 'service road', 'sump pump', 'tract house', 'last train', 'cousin'],
    weather: ['nor\'easter', 'sea fog', 'August humidity']
  },

  events: [
    { id: 'LONG_ISLAND_NY_BOX_VAN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The touring band is in a box van, and the parkways do not let trucks on.',
      title: 'No trucks on the parkway',
      body: 'The parkways ban trucks and the low bridges on the ramps are not kind to a box van, so the band is crawling down the service road with half the island between them and the room.',
      options: [
        { id: 'LATE', label: 'Push doors back and wait', likely: 'A late start, but the whole bill plays.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'The van pulled in an hour late and the crowd, who had nowhere better to be, cheered the load-in.' },
        { id: 'CUT', label: 'Cut a set and keep it moving', likely: 'The bill gets shorter, and the crowd goes home early.',
          effects: [{ op: 'CUT_SET', who: '$touring', minutes: 10 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You cut a song from every set and the night stayed on the clock.' },
        { id: 'ACCEPT', label: 'Run it as planned and hope', likely: 'The first band plays to the bartender.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The van arrived for the third set and the first two played to a half-empty room.' }
      ] },

    { id: 'LONG_ISLAND_NY_THREE_SHOWS', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'Two other bookers have shows tonight in the next two towns, and one of your bands is on all three.',
      title: 'Three shows, three exits',
      body: 'A booker is running a basement, a hall and a bar on the same night, three exits apart, and your headliner is playing two of them. The crowd will split the way the traffic does.',
      options: [
        { id: 'EARLY', label: 'Put them on first and let them go', likely: 'A big start, then half the crowd leaves.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'They played at eight and were gone by nine, and the crowd spent the evening driving.' },
        { id: 'SPLIT', label: 'Let the crowd go and run the late slot', likely: 'A thinner room, and a good one.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'Half the list was across the parkway at another show, and the half that stayed sang every word.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and nobody else did, so the room was yours.' }
      ] },

    { id: 'LONG_ISLAND_NY_NOREASTER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [9, 10, 11] },
      telegraph: 'A nor\'easter is stalled offshore, and the south shore streets are filling with water.',
      title: 'The last mile on foot',
      body: 'The storm flooded the rail branch to the barrier island, and the headliner is walking the last mile from the bus with a guitar over their head. The doors open in an hour.',
      options: [
        { id: 'WAIT', label: 'Hold the doors until they get there', likely: 'A late start, and everyone is damp.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'They arrived soaked at nine, and the crowd gave them a towel and a round of applause.' },
        { id: 'SHORT', label: 'Run the local bands and let them close', likely: 'A thin night, but it holds together.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The locals filled the first hour, and the headliner played a short, wet, great set.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the roads were dry by then.' }
      ] },

    { id: 'LONG_ISLAND_NY_SUMP_PUMP', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN', roomKind: ['HOUSE'] },
      telegraph: 'It rained all night and the basement floor is already shining.',
      title: 'Water on the floor',
      body: 'The sump pump ran all night and lost. There is a puddle by the drum riser and the extension cord for the PA runs through it.',
      options: [
        { id: 'MOP', label: 'Mop, move the gear up and run it small', likely: 'A smaller, drier night.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .7 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You mopped, put the amps on crates and let fewer people down the stairs.' },
        { id: 'YARD', label: 'Move it out to the yard', likely: 'Fresh air, if the rain holds off.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The bands played on the patio under a tarp and the neighbors only heard half of it.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and the floor was dry by Saturday.' }
      ] }
  ]
});
