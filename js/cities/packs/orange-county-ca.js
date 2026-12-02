SB.Cities.register('orange-county-ca', {
  v: 1,
  slug: 'orange-county-ca',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['disneyland', 'angel stadium', 'honda center', 'anaheim ducks', 'los angeles angels', 'oc fair', 'orange county fair', 'oc fair and event center',
           'la county fair', 'fairplex', 'us open of surfing', 'pacific airshow', 'chapman university', 'cal state fullerton', 'csuf', 'fullerton college',
           'uc irvine', 'uci', 'orange coast college', 'cal poly pomona', 'oc weekly', 'orange county register', 'the oc register', 'la times', 'laist',
           'fullerton observer', 'cultureoc', 'spin magazine', 'setlist.fm', 'bandsintown', 'eventbrite', 'reverbnation', 'dice', 'caltech', 'palomar college',
           'knotts berry farm', 'knott\'s berry farm', 'south coast plaza', 'the block at orange', 'santa ana river', 'fullerton museum center',
           'punk oc exhibit', 'orange county museum', 'santa ana winds', 'huntington beach pier', 'surf city'],
  blocklist: ['disneyland*', 'honda center*', 'oc weekly*', 'orange county register*', 'us open of surfing*', 'fairplex*', 'cal state fullerton*'],

  blurb: ['Suburb sprawl from the beach to the freeway ramps, with a punk legend on its back. The kids run hardcore now, in lots, shops and backyards.',
          'Rent is steep, a permit is needed for anything loud, and the big all-ages club is gone. Everyone has a story about it, and everyone drives.'],
  hard: 'A permit for everything, rent for the rest, and no room left for kids.',
  region: 'Southern California',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24 },
    { name: 'San Diego', state: 'CA', lat: 32.72, lon: -117.16 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Orange County' },
    { id: 'santa-ana', kind: 'FEEDER', name: 'Santa Ana', minutes: 10, bearing: 180, note: 'The county seat: murals, warehouses, a large hall and the kids who ride in.' },
    { id: 'anaheim', kind: 'FEEDER', name: 'Anaheim', minutes: 15, bearing: 320, note: 'The old club strip. The all-ages club that drew from here has closed, and the crowd still comes.' },
    { id: 'fullerton', kind: 'FEEDER', name: 'Fullerton', minutes: 20, bearing: 340, note: 'A college-town strip with a shop that books bands and a few bars.' },
    { id: 'costa-mesa', kind: 'FEEDER', name: 'Costa Mesa', minutes: 20, bearing: 190, note: 'Low-rise commercial streets near the freeway and a bar that books local bands.' },
    { id: 'huntington-beach', kind: 'FEEDER', name: 'Huntington Beach', minutes: 25, bearing: 220, note: 'A beach town with a beer garden for ska and punk-adjacent bills.' },
    { id: 'pomona', kind: 'FEEDER', name: 'Pomona', minutes: 40, bearing: 25, scene: 100, note: 'An inland college and fair town with an all-ages DIY room, if it is still open.', rooms: [
      { id: 'pomona-diy', kind: 'DIY', hood: 'pomona-hood', cap: 150, rent: 70, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, sketch: 40, standing: [60, 60, 45],
        pressure: 55, needs: ['VOUCH'], note: 'An all-ages DIY room a long drive east. The listings disagree on whether it is open, so call before you load in.' }
    ] },
    { id: 'los-angeles', kind: 'PEER', name: 'Los Angeles', minutes: 45, bearing: 320, slug: 'los-angeles', note: 'The metro next door. Most bigger tours stop there instead of here.' },
    { id: 'long-beach', kind: 'PEER', name: 'Long Beach', state: 'CA', minutes: 45, bearing: 305, slug: 'long-beach-ca', note: 'A scene of about the same size, up the coast.' },
    { id: 'san-diego', kind: 'PEER', name: 'San Diego', minutes: 90, bearing: 185, slug: 'san-diego', note: 'The other end of the fill date: bands play here on the way up or down.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Santa Ana', route: 'downtown', note: 'The old county-seat core: a pedestrian strip, murals, small warehouses and a big concert hall. The all-ages rooms are here.' },
    { id: 'fullerton-strip', name: 'downtown Fullerton', route: 'downtown', note: 'A college-town strip with a few bars and a shop that books bands at night.' },
    { id: 'huntington-beach-hood', name: 'Huntington Beach', route: 'downtown', note: 'A beach town. A 21-plus beer garden and a few bars take ska and punk-adjacent bills.' },
    { id: 'costa-mesa-west', name: 'Costa Mesa Westside', route: 'old-side', note: 'Low-rise streets of small commercial units by the freeway and the fairground. A bar here books locals.' },
    { id: 'anaheim-flats', name: 'Anaheim flats', route: 'old-side', note: 'Older tract streets and shop rows by the old club strip. The best-known all-ages club here has closed.' },
    { id: 'buena-park', name: 'Buena Park and La Palma', route: 'campus', note: 'Suburb lots and alleys, where pop-up hardcore shows happen behind commercial buildings.' },
    { id: 'garden-grove', name: 'Garden Grove and Westminster', route: 'work-side', note: 'Wide stucco grids with detached garages and backyards. Where most kids actually live.' },
    { id: 'orange-tustin', name: 'Orange and Tustin', route: 'campus', note: 'Older homes near a private college and a state-college orbit.' },
    { id: 'pomona-hood', name: 'Pomona', route: 'town:pomona', note: 'An inland town east on the freeway with an all-ages DIY room. A long drive for a mixed bill.' }
  ],

  rooms: [
    { id: 'grove-garage', kind: 'HOUSE', hood: 'garden-grove', cap: 60, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 55, start: true, note: 'A detached garage with the door rolled up and a backyard behind it. A neighbor\'s call and the city\'s loud-gathering rules are the risk.' },
    { id: 'buena-yard', kind: 'HOUSE', hood: 'buena-park', cap: 80, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1350, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 45],
      pressure: 60, note: 'A backyard in a cul-de-sac suburb. The patrol car and the permit rule are never far.' },
    { id: 'bank-lot', kind: 'DIY', hood: 'buena-park', cap: 150, rent: 40, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, outdoor: true, sketch: 45, standing: [55, 60, 40],
      pressure: 65, needs: ['VOUCH'], note: 'A lot behind a bank, with a generator for power. The address goes up late and the police know it by then.' },
    { id: 'skate-shop', kind: 'SHOP', hood: 'fullerton-strip', cap: 100, pa: .4, ages: ['ALL'], curfew: 1320, ac: true, sketch: 10, standing: [70, 70, 75], following: .3,
      pressure: 45, note: 'A skate-and-music shop that clears its floor for a bill. A fold-up PA sits by the register, and the permit rule hangs over it.' },
    { id: 'santa-ana-diy', kind: 'DIY', hood: 'downtown', cap: 200, rent: 80, deposit: 0, pa: .6, ages: ['ALL'], curfew: 1350, ac: false, sketch: 35, standing: [60, 60, 50],
      pressure: 55, needs: ['VOUCH'], note: 'The kids\' room downtown for touring bills. Rent and the fire marshal decide how long it lasts.' },
    { id: 'costa-bar', kind: 'BAR', hood: 'costa-mesa-west', cap: 250, soundFee: 60, pa: .8, ages: ['A18', 'A21'], curfew: 1500, ac: true, following: .4, sketch: 15,
      standing: [50, 65, 70], note: 'A bar-venue where locals open for touring bands. Some nights are 18-plus.' },
    { id: 'beer-garden', kind: 'BAR', hood: 'huntington-beach-hood', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1440, ac: false, outdoor: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A beer garden by the beach with ska and punk-adjacent bills. The tourist season fills it and the surf crowd empties it of music.' },
    { id: 'strip-bar', kind: 'BAR', hood: 'fullerton-strip', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], pressure: 50, note: 'A bar on the downtown strip where the old heads play. The owner\'s patience is the whole risk.' },
    { id: 'concert-hall', kind: 'HALL', hood: 'downtown', cap: 1000, rent: 900, deposit: 300, pa: .9, ages: ['ALL', 'A18'], curfew: 1380, ac: true, sketch: 5, standing: [40, 65, 70],
      owner: 'HALL_MANAGER', needs: ['FULL_BILL'], note: 'A big concert hall with a smaller room for heavy bills. Hard to book from the bottom.' },
    { id: 'arena-lot', kind: 'BIG', hood: 'anaheim-flats', cap: 5000, rent: 3000, deposit: 1000, pa: 1, ages: ['ALL'], curfew: 1380, ac: true, sketch: 0, standing: [35, 65, 70],
      note: 'An arena and the amphitheaters around it. Bigger tours play here, and for you it is somewhere to watch.' }
  ],

  contacts: ['los-angeles', 'long-beach-ca', 'san-diego', 'riverside'],

  calendar: [
    { id: 'surf-week', label: 'the pro surf week and parade', tag: 'festival', month: 7, weeks: [1, 2], dows: [4, 5, 6], can: [.85, .80, .80], hoods: ['huntington-beach-hood'], elsewhere: [1, .97, .97] },
    { id: 'air-show', label: 'the air show on the sand', tag: 'festival', month: 9, week: 3, dows: [5, 6], can: [.90, .88, .88], hoods: ['huntington-beach-hood'], elsewhere: [1, 1, 1] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 7, weeks: [3, 4], dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['costa-mesa-west'], elsewhere: [1, .98, .98] },
    { id: 'big-fair', label: 'the big fair out east', tag: 'fair', month: 9, weeks: [1, 4], dows: [5, 6], can: [.90, .88, .88], hoods: ['pomona-hood'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [2, 4], dows: [5], can: [.88, .95, .95], hoods: ['fullerton-strip', 'orange-tustin'], elsewhere: [1, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.88, .95, .95], hoods: ['fullerton-strip', 'orange-tustin'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 6, week: 2, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['fullerton-strip', 'orange-tustin'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] },
    { id: 'winter-holidays', label: 'the winter holidays', tag: 'holiday', month: 12, weeks: [3, 4], dows: [3, 4, 5, 6], can: [.85, .80, .80] }
  ],

  tilt: [
    { fan: 'hardcore', band: 'hardcore', d: .08, reason: 'A fast-growing hardcore scene run by kids, with a wave of lot and backyard shows.' }
  ],

  points: [
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24, pop: 12900000 },
    { name: 'San Diego', state: 'CA', lat: 32.72, lon: -117.16, pop: 3300000 },
    { name: 'Riverside', state: 'CA', lat: 33.95, lon: -117.4, pop: 4700000 },
    { name: 'Long Beach', state: 'CA', lat: 33.77, lon: -118.19, pop: 450000 }
  ],
  roads: ['I-5', 'the 22', 'the 55', 'the 91', 'the 405', 'the 57'],

  words: {
    street: ['Harbor Blvd', 'Brookhurst St', 'Beach Blvd', 'Chapman Ave', 'Bristol St'],
    water: ['the Pacific', 'the coast', 'the river channel', 'the harbor'],
    hood: ['Garden Grove', 'Westminster', 'Buena Park', 'La Palma', 'Tustin', 'the Westside', 'the flats'],
    thing: ['parking lot', 'skate park', 'freeway', 'marine layer', 'minivan', 'freeway ramp', 'stucco', 'swap meet'],
    weather: ['marine layer', 'May gray', 'June gloom', 'hot wind']
  },

  events: [
    { id: 'ORANGE_COUNTY_CA_BANK_LOT', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The address for the lot show goes up at six, and everyone in three cities has it.',
      title: 'Behind the bank',
      body: 'The show is in a lot behind a bank, power by generator. The address dropped at six and the kids are already pulling in. A patrol car is idling at the corner by nine.',
      options: [
        { id: 'SHORT', label: 'Cut the sets short and be gone before the second pass', likely: 'A short bill, and nobody gets a ticket.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You cut each band to a few songs and loaded out before the patrol car came around again.' },
        { id: 'MOVE', label: 'Move it a day to a quieter spot', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and not everyone got the new address.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The patrol car decides.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The car stopped at the corner twice, and half the lot went home before the headliner.' }
      ] },

    { id: 'ORANGE_COUNTY_CA_PERMIT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'A city officer stopped by the shop and asked for a paper.',
      title: 'The paper that does not exist',
      body: 'An officer asked the owner for a permit for a loud concert. There is no such paper to hand over, and the owner is looking at you.',
      options: [
        { id: 'QUIET', label: 'Turn it down and run it as a quiet acoustic bill', likely: 'Thinner night. Nobody calls again.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was one guitar at a time on the shop floor, and the officer drove off.' },
        { id: 'ACCEPT', label: 'Run it loud and hope', likely: 'The owner is the one who pays.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The night went on, and the owner said afterward he could not do it again soon.' }
      ] },

    { id: 'ORANGE_COUNTY_CA_SURF_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [7] },
      telegraph: 'Surf week took every bar on the beach.',
      title: 'Every bar is full',
      body: 'The beach is packed for the surf week and the parade. Every bar is wall to wall, and nobody there is looking for a beer-garden show.',
      options: [
        { id: 'EARLY', label: 'Start early and play to the line outside', likely: 'A long night with a different crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened early to the people waiting for a table, and a few stayed for the bands.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The beach wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The street was a river of people, and the room was a trickle.' }
      ] },

    { id: 'ORANGE_COUNTY_CA_LAST_CLUB', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 60, bind: ['show'],
      if: { daysOut: [1, 6] },
      telegraph: 'The old heads keep telling the kids about the big club that closed this winter.',
      title: 'The club that closed',
      body: 'Old heads and kids from the closed club\'s crowd are looking for a room that feels like it. They heard yours might.',
      options: [
        { id: 'YES', label: 'Put it on the flyer and open the doors early', likely: 'A packed room and a crowd that talks about it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.15 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The lot filled with old heads and first-timers, and the night went long.' },
        { id: 'NO', label: 'Keep it to the usual bill', likely: 'The usual crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'You kept it small, and the story stayed at the other end of the lot.' }
      ] }
  ]
});
