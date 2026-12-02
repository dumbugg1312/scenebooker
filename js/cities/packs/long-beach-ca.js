SB.Cities.register('long-beach-ca', {
  v: 1,
  slug: 'long-beach-ca',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['california state university long beach', 'csulb', 'long beach state', 'long beach community college', 'long beach city college', 'long beach unified',
           'port of long beach', 'port of los angeles', 'the long beach post', 'long beach post', 'press-telegram', 'long beach business journal', 'la taco',
           'la weekly', 'oc weekly', 'los angeles times', 'grand prix of long beach', 'acura grand prix', 'long beach grand prix', 'long beach pride',
           'long beach marathon', 'congressional cup', 'long beach zine fest', 'cambodia town parade', 'vans warped tour', 'warped tour', 'punk in the park',
           'rms queen mary', 'queen mary', 'aquarium of the pacific', 'long beach airport', 'long beach transit', 'metro a line', 'blue line',
           'long beach police', 'los angeles county', 'naval shipyard', 'bandsintown', 'jambase', 'visit long beach', 'gerald desmond bridge',
           'desmond bridge', 'heim bridge', 'schuyler heim', 'los angeles dodgers', 'lakers', 'angel stadium', 'disneyland', 'in-n-out', 'jack in the box'],
  blocklist: ['press-telegram*', 'long beach post*', 'la taco*', 'oc weekly*', 'queen mary*', 'warped tour*', 'long beach zine*', 'aquarium of the pacific*'],

  blurb: ['A port town next to a giant. A few bars, one all-ages punk room and a long DIY memory in bungalow backyards.',
          'People say there is no single scene, only pockets, and the kids go north and south when they want more.'],
  hard: 'No single scene; the kids drive to LA and OC.',
  region: 'Southern California',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24 },
    { name: 'San Diego', state: 'CA', lat: 32.72, lon: -117.16 },
    { name: 'Riverside', state: 'CA', lat: 33.95, lon: -117.40 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Long Beach' },
    { id: 'signal-hill', kind: 'FEEDER', name: 'Signal Hill', minutes: 5, bearing: 340, scene: 20, note: 'A small hilltop enclave ringed by oil derricks. No scene of its own, but it is right there.' },
    { id: 'lakewood', kind: 'FEEDER', name: 'Lakewood', minutes: 10, bearing: 45, scene: 60, note: 'A suburban grid of garages and families. Few rooms, a lot of teenagers.', rooms: [
      { id: 'lakewood-garage', kind: 'HOUSE', hood: 'lakewood-hood', cap: 60, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
        pressure: 50, note: 'A garage in the ranch-house grid with the door up and the car in the street. One neighbor\'s call ends it.' }
    ] },
    { id: 'bellflower', kind: 'FEEDER', name: 'Bellflower', minutes: 15, bearing: 25, scene: 60, note: 'A suburban strip with some bars and garages. Kids drive over.', rooms: [
      { id: 'bellflower-bar', kind: 'BAR', hood: 'bellflower-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .2, sketch: 10,
        standing: [50, 65, 65], note: 'A strip-mall bar that takes a rock or punk bill now and then. Nobody under 21 gets in.' }
    ] },
    { id: 'seal-beach', kind: 'FEEDER', name: 'Seal Beach', minutes: 15, bearing: 120, scene: 50, note: 'A beach town on the county line with a bar scene of its own.', rooms: [
      { id: 'seal-beach-bar', kind: 'CLUB', hood: 'seal-beach-hood', cap: 150, houseCosts: 80, split: .8, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
        standing: [45, 65, 70], owner: 'TALENT_BUYER', notice: 28, needs: ['FULL_BILL'], note: 'A beach-town bar with a stage and a local crowd. Summer weekends, and the tourists are not here for the band.' }
    ] },
    { id: 'san-pedro', kind: 'FEEDER', name: 'San Pedro', minutes: 25, bearing: 215, scene: 90, note: 'A port neighborhood with a long punk history and a small independent room. Kids and old heads come up the 710.', beyond: 'port-bridges', rooms: [
      { id: 'pedro-room', kind: 'BAR', hood: 'san-pedro-hood', cap: 200, soundFee: 40, pa: .7, ages: ['ALL'], curfew: 1380, ac: true, following: .4, sketch: 10,
        standing: [55, 65, 65], note: 'A community room by the port that books surf, punk and thrash, all ages on some nights and 21+ on others. The lease is the worry.' }
    ] },
    { id: 'la', kind: 'PEER', name: 'Los Angeles', minutes: 45, bearing: 340, slug: 'los-angeles', note: 'The giant scene next door. Kids and bands go up the 710 and 405 when they want more.' },
    { id: 'oc', kind: 'PEER', name: 'Orange County', minutes: 45, bearing: 110, slug: 'orange-county-ca', note: 'An all-ages hardcore and ska tradition, though it keeps losing halls.' }
  ],

  chokepoints: [
    { id: 'port-bridges', name: 'the harbor bridges', p: .03 }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown and the East Village', route: 'downtown', note: 'High-rises, bars and an arts strip. Stages with 21+ doors and the odd all-ages bill.' },
    { id: 'retro-row', name: 'Retro Row and Fourth Street', route: 'old-side', note: 'Small shops, record stores and cafes on old bungalow blocks. The classic house-show feel.' },
    { id: 'belmont', name: 'Belmont Shore', route: 'campus', note: 'A beach strip and student-adjacent flats. Bars, and no room for noise.' },
    { id: 'north-lb', name: 'North Long Beach', route: 'work-side', note: 'Cheaper bungalows and wide streets, with garages and driveways. Where a backyard show can still happen.' },
    { id: 'wrigley', name: 'Wrigley and West Long Beach', route: 'work-side', note: 'Cheap flats by the port and the freeway. Industrial units, and the port trucks rattle the glass.' },
    { id: 'bixby', name: 'Los Altos and Bixby Knolls', route: 'campus', note: 'Suburban ranch houses and a stretch of cafes. Garages and kid shows.' },
    { id: 'san-pedro-hood', name: 'San Pedro', route: 'town:san-pedro', note: 'The port neighborhood across the water, with its own punk history and a bridge in the way.' },
    { id: 'lakewood-hood', name: 'Lakewood', route: 'town:lakewood', note: 'A suburban grid of ranch houses and garages just north.' },
    { id: 'bellflower-hood', name: 'Bellflower', route: 'town:bellflower', note: 'A suburban strip with some bars and a lot of parking.' },
    { id: 'seal-beach-hood', name: 'Seal Beach', route: 'town:seal-beach', note: 'A beach town on the county line with a bar or two.' }
  ],

  rooms: [
    { id: 'north-garage', kind: 'HOUSE', hood: 'north-lb', cap: 50, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A garage or backyard on a wide north-side lot with the door up. The marine layer cools it, and one neighbor can end it.' },
    { id: 'retro-house', kind: 'HOUSE', hood: 'retro-row', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, note: 'An old bungalow near the shops that has held free shows, art and poetry for years. Rent and the neighbors are the risk.' },
    { id: 'allages-theater', kind: 'DIY', hood: 'downtown', cap: 150, rent: 90, deposit: 0, pa: .6, curfew: 1350, ac: true, outdoor: false, sketch: 35, standing: [60, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'An all-ages, alcohol-free theater next to a record store. Punk pays the bills, and there is no bar income to fall back on.' },
    { id: 'record-shop', kind: 'SHOP', hood: 'retro-row', cap: 120, pa: .5, curfew: 1260, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'The record store takes in-store sets with the racks pushed back. Over by nine, and the lease is the worry.' },
    { id: 'punk-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], pressure: 50, note: 'The downtown bar that books punk and hardcore bills. The owner\'s patience is the limit.' },
    { id: 'village-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A bar-and-venue in the East Village that books rock, punk and metal. A mixed room with a mixed crowd.' },
    { id: 'upstairs-club', kind: 'CLUB', hood: 'downtown', cap: 250, houseCosts: 120, split: .8, pa: .8, ages: ['A18'], curfew: 1380, ac: true, following: .5, sketch: 10,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'An upstairs room above a restaurant that books a thrash band now and then. The bar downstairs is 21 only.' },
    { id: 'north-hall', kind: 'HALL', hood: 'north-lb', cap: 150, rent: 110, deposit: 50, pa: .5, curfew: 1320, ac: true, sketch: 5, standing: [60, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A church hall or an old veterans\' post on the north side. It needs a sponsor, and it is out by ten.' }
  ],

  contacts: ['los-angeles', 'orange-county-ca', 'riverside', 'san-diego'],

  calendar: [
    { id: 'car-race', label: 'the spring car race', tag: 'race', month: 4, week: 3, dows: [4, 5, 6], can: [.85, .82, .85], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'pride', label: 'the pride festival and parade', tag: 'festival', month: 5, week: 3, dows: [5, 6], can: [.90, .88, .88], hoods: ['downtown', 'retro-row'], elsewhere: [.98, .97, .97] },
    { id: 'marathon', label: 'marathon weekend', tag: 'race', month: 10, week: 2, dows: [5, 6], can: [.92, .88, .88], hoods: ['downtown', 'belmont'], elsewhere: [1, 1, 1] },
    { id: 'traveling-fest', label: 'the traveling punk festival', tag: 'festival', month: 7, week: 4, dows: [5, 6], can: [.85, .90, .95] },
    { id: 'finals', label: 'finals and graduation', tag: 'graduation', month: 5, week: 4, dows: [3, 4, 5, 6], can: [.85, .95, .97], hoods: ['belmont'], elsewhere: [1, 1, 1] },
    { id: 'fourth', label: 'the Fourth of July', tag: 'holiday', month: 7, week: 1, dows: [4, 5, 6], can: [.80, .85, .85] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24, pop: 12900000 },
    { name: 'San Diego', state: 'CA', lat: 32.72, lon: -117.16, pop: 3300000 },
    { name: 'Riverside', state: 'CA', lat: 33.95, lon: -117.40, pop: 4700000 },
    { name: 'Santa Barbara', state: 'CA', lat: 34.42, lon: -119.70, pop: 450000 }
  ],
  roads: ['I-710', 'I-405', 'CA-91', 'I-605', 'Pacific Coast Highway', 'Anaheim Street'],

  words: {
    street: ['Pacific Coast Highway', 'Anaheim Street', 'Fourth Street', 'Broadway', 'Ocean Boulevard', 'Atlantic Avenue', 'Pine Avenue'],
    water: ['the harbor', 'the channel', 'the river mouth', 'Alamitos Bay'],
    hood: ['Retro Row', 'Belmont Shore', 'Bixby Knolls', 'Wrigley', 'Alamitos Beach', 'Signal Hill', 'North Long Beach', 'East Village'],
    thing: ['marine layer', 'bungalow', 'port truck', 'derrick', 'container ship', 'back unit', 'taco truck', 'bike path'],
    weather: ['marine layer', 'June gloom']
  },

  events: [
    { id: 'LONG_BEACH_CA_PARKING_LOT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The room fell through and somebody offered a parking lot with a day\'s notice.',
      title: 'A show in a parking lot',
      body: 'A friend with a van and a generator has a lot behind a shuttered shop. It is free, it is loud, and nobody has asked anyone.',
      options: [
        { id: 'GO', label: 'Do it in the lot and tell no one but the list', likely: 'Quick, loud, gone before the cops come.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'lateMin', v: -60 }],
          result: 'The van doors opened, the generator hummed, and the lot was empty again by ten.' },
        { id: 'MOVE', label: 'Move it a day to a real room', likely: 'Breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and a few people lost the thread.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Whatever was broken stays broken.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'You ran it as planned in the smaller room, and the crowd thinned out.' }
      ] },

    { id: 'LONG_BEACH_CA_RACE_CLOSURE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'race' },
      telegraph: 'The car race is closing the streets around the all-ages room.',
      title: 'The load-in is on foot',
      body: 'The race has closed every street near downtown, and the bands have to park four blocks away and carry the amps in by hand.',
      options: [
        { id: 'EARLY', label: 'Open early so the bands can load in before the barriers', likely: 'A long day, and the room is ready.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The bands loaded in at noon and the room opened early, so the people who came saw everything.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The road closures win.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list could not get close and went home.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new date.' }
      ] },

    { id: 'LONG_BEACH_CA_MARINE_LAYER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [5, 6, 7, 8, 9] },
      telegraph: 'The marine layer is down and the backyard set feels like fifty degrees.',
      title: 'The marine layer and the derrick',
      body: 'A backyard show in the north side is cold and damp, and the oil derrick down the block hums through the quiet songs. A neighbor is leaning on the fence.',
      options: [
        { id: 'GARAGE', label: 'Move the bill into the garage', likely: 'Smaller and warmer, and the neighbor stops looking.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'The garage door came down, the amps warmed up, and the neighbor went back inside.' },
        { id: 'ACCEPT', label: 'Play on in the cold', likely: 'People huddle and leave early.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The crowd wore every layer it had and thinned out before the last band.' }
      ] },

    { id: 'LONG_BEACH_CA_BRIDGE_RIDE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'A band from San Pedro needs a ride across the bridge, and the freeway is closed.',
      title: 'The band on the wrong side of the water',
      body: 'The 710 is shut at the harbor, and the San Pedro band is parked at the bridge with a van and no good way around.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and wait for them', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van got across around nine, so you started late, and nobody left.' },
        { id: 'SHORT', label: 'Run the shorter bill', likely: 'It is thin, but the room is happy.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was a short night with one fewer band, and the people who came were glad.' }
      ] }
  ]
});
