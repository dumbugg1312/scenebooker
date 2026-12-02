SB.Cities.register('kent-oh', {
  v: 1,
  slug: 'kent-oh',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['kent state', 'ksu', 'kent state university', 'may 4', 'may 4 visitors center', 'portage county', 'randolph fair', 'portage county fair', 'kent stage',
           'record-courier', 'record courier', 'the portager', 'kent stater', 'kentwired', 'kentcore', 'wksu', 'ideastream', 'akron beacon journal', 'cleveland scene',
           'brimfield', 'kent heritage festival', 'art in the park', 'ohio turnpike', 'beachland', 'bandsintown', 'eventbrite', 'hypebot', 'reddit', 'gofundme',
           'the outpost', 'the repository', 'kent history center', 'agora', 'goodyear', 'firestone', 'summit county', 'cuyahoga river'],
  blocklist: ['kent state*', 'kent stage*', 'record-courier*', 'akron beacon journal*', 'cleveland scene*', 'goodyear*', 'firestone*'],

  blurb: ['A famous old punk town gone quiet. A gyro room, a few bars and the DIY houses in the next city over carry the nights.',
          'The old rooms are closed and the kids look to Akron, a short drive down the road. Lake-effect snow decides who gets to load in.'],
  hard: 'Few rooms, a noise rule, and everyone heads for Akron.',
  region: 'Northeast Ohio',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Akron', state: 'OH', lat: 41.08, lon: -81.52 },
    { name: 'Cleveland', state: 'OH', lat: 41.5, lon: -81.69 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Kent' },
    { id: 'ravenna', kind: 'FEEDER', name: 'Ravenna', minutes: 15, bearing: 80, scene: 100, note: 'A small county seat east of town with a main street and a legion hall.', rooms: [
      { id: 'legion-hall', kind: 'HALL', hood: 'ravenna-hood', cap: 100, rent: 100, deposit: 50, pa: .5, ages: ['ALL'], curfew: 1320, ac: true, sketch: 5, standing: [60, 60, 60],
        owner: 'HALL_MANAGER', note: 'A veterans\' hall or church hall. It needs a sponsor, and everything stops at ten.' }
    ] },
    { id: 'stow', kind: 'FEEDER', name: 'Stow', minutes: 15, bearing: 275, note: 'A suburb to the west, strip malls and split-levels.' },
    { id: 'streetsboro', kind: 'FEEDER', name: 'Streetsboro', minutes: 15, bearing: 340, note: 'A quiet suburb north by the highway.' },
    { id: 'cuyahoga-falls', kind: 'FEEDER', name: 'Cuyahoga Falls', minutes: 20, bearing: 245, note: 'A suburb with a river strip, on the way to the bigger town.' },
    { id: 'akron', kind: 'FEEDER', name: 'Akron', minutes: 25, bearing: 235, scene: 300, note: 'The bigger DIY town, where Kent kids really go: houses, collectives and halls.', rooms: [
      { id: 'akron-house', kind: 'DIY', hood: 'akron-hood', cap: 80, rent: 0, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, sketch: 30, standing: [65, 60, 45],
        pressure: 55, needs: ['VOUCH'], note: 'One of the most popular house rooms in the next city. A landlord and the neighbors are always one complaint away.' },
      { id: 'akron-collective', kind: 'DIY', hood: 'akron-hood', cap: 100, rent: 0, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1320, ac: true, sketch: 10, standing: [75, 65, 55],
        pressure: 45, note: 'A collective that runs sober all-ages shows on donations. No alcohol, no drugs.' },
      { id: 'akron-hub', kind: 'DIY', hood: 'akron-hood', cap: 150, rent: 90, deposit: 0, pa: .6, ages: ['ALL'], curfew: 1380, ac: false, sketch: 35, standing: [60, 60, 50],
        pressure: 50, needs: ['VOUCH'], note: 'A punk and metal shop with a room in the back. Shows are posted on a neighborhood site.' },
      { id: 'akron-club', kind: 'CLUB', hood: 'akron-hood', cap: 500, houseCosts: 200, split: .8, pa: .9, ages: ['A21'], curfew: 1500, ac: true, following: .5, sketch: 15, standing: [45, 70, 70],
        owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A club in the bigger town that books metal and punk bills. A step up, and 21-plus.' }
    ] },
    { id: 'cleveland', kind: 'PEER', name: 'Cleveland', minutes: 55, bearing: 340, slug: 'cleveland', note: 'The big city to the north, up the interstate. Bands come from there on I-480.' },
    { id: 'canton', kind: 'PEER', name: 'Canton', minutes: 55, bearing: 195, slug: 'canton-oh', note: 'A mid-size scene south on the interstate.' },
    { id: 'youngstown', kind: 'PEER', name: 'Youngstown', minutes: 60, bearing: 110, slug: 'youngstown-oh', note: 'A mid-size scene east, about an hour away.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Kent', route: 'downtown', note: 'A brick main strip along the river: bars, a gyro place that hosts shows, an old theater and a refreshment district with a noise rule.' },
    { id: 'student-streets', name: 'the student streets', route: 'campus', note: 'Wood-frame rentals with porches and basements. Packed in term, empty in the breaks.' },
    { id: 'north-end', name: 'the North End', route: 'old-side', note: 'Older workers\' houses by the rail line. Basements and landlords.' },
    { id: 'franklin', name: 'Franklin Avenue', route: 'work-side', note: 'A strip of cheap commercial units. Practice rooms and nothing else open late.' },
    { id: 'route-59', name: 'Stow Road and the Route 59 corridor', route: 'work-side', note: 'Chain strip and warehouses. Nothing is walkable.' },
    { id: 'brady-lake', name: 'Brady Lake and Ravenna Road', route: 'old-side', note: 'Lakeside cottages and farmland. Far enough out that nobody calls.' },
    { id: 'campus-edge', name: 'the campus edge', route: 'campus', note: 'Dorms, a commons and a memorial site. Solemn in May.' },
    { id: 'ravenna-hood', name: 'Ravenna', route: 'town:ravenna', note: 'The small county seat east of town, with a main street and a hall.' },
    { id: 'akron-hood', name: 'Akron', route: 'town:akron', note: 'The bigger town down the road, where the DIY houses and halls are.' }
  ],

  rooms: [
    { id: 'student-basement', kind: 'HOUSE', hood: 'student-streets', cap: 50, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 40],
      pressure: 60, start: true, note: 'A basement under a frame rental with a porch above. The last house show in town was said to have been shut down by police.' },
    { id: 'north-end-basement', kind: 'HOUSE', hood: 'north-end', cap: 40, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, note: 'A basement in an old house by the rail line. The landlord is the risk, and the trains cover some noise.' },
    { id: 'main-bar', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .4, sketch: 10, standing: [45, 65, 70],
      pressure: 50, note: 'A bar on the strip with local bills. The downtown noise rule is closing in.' },
    { id: 'gyro-room', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 20, pa: .5, ages: ['A18'], curfew: 1440, ac: true, following: .2, sketch: 10, standing: [70, 65, 65],
      note: 'A gyro room that clears its tables for a bill. Some all-ages shows and punk benefit bills, and the grill is still hot.' }
  ],

  contacts: ['akron-oh', 'cleveland', 'canton-oh', 'youngstown-oh'],

  calendar: [
    { id: 'homecoming', label: 'homecoming and home football', tag: 'game', month: 9, weeks: [1, 4], dows: [5], can: [.85, .95, .95], hoods: ['downtown', 'campus-edge'], elsewhere: [1, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.85, .95, .95], hoods: ['downtown', 'campus-edge'], elsewhere: [1, 1, 1] },
    { id: 'heritage-fest', label: 'the summer heritage festival', tag: 'festival', month: 7, week: 1, dows: [5], can: [.90, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'art-fair', label: 'the park art fair', tag: 'fair', month: 9, week: 1, dows: [5, 6], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'commemoration', label: 'the campus commemoration week', tag: 'holiday', month: 5, week: 1, dows: [3, 4, 5], can: [.70, .75, .75], hoods: ['campus-edge', 'downtown'], elsewhere: [.9, .9, .9] },
    { id: 'commencement', label: 'commencement weekend', tag: 'graduation', month: 5, week: 2, dows: [4, 5, 6], can: [.90, .88, .88] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 8, week: 2, dows: [4, 5, 6], can: [.95, .90, .90], hoods: ['brady-lake'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1380, curfewMinors: { weeknight: 1380, weekend: 1440, inForce: false } },

  points: [
    { name: 'Cleveland', state: 'OH', lat: 41.5, lon: -81.69, pop: 2165775 },
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80, pop: 2370000 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83, pop: 2242028 },
    { name: 'Erie', state: 'PA', lat: 42.12, lon: -80.07, pop: 265832 }
  ],
  roads: ['Route 59', 'Route 43', 'I-76', 'I-77', 'I-480'],

  words: {
    street: ['Main Street', 'Water Street', 'Summit Street', 'Lake Street', 'Mogadore Road'],
    water: ['the river', 'the lake', 'the reservoir'],
    hood: ['the North End', 'Franklin Avenue', 'Brady Lake', 'the campus edge'],
    thing: ['porch', 'lake-effect', 'gyro', 'commencement', 'basement stairs', 'salt truck'],
    weather: ['lake-effect snow', 'wet snow', 'humid night']
  },

  events: [
    { id: 'KENT_OH_NOISE_CLOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'Somebody says the downtown music has to stop at eleven on a Sunday.',
      title: 'The clock on the strip',
      body: 'The downtown noise rule says the music stops at eleven on a Sunday, and the bar next door got a pass. The band you booked plays last, and the clock is already running.',
      options: [
        { id: 'EARLY', label: 'Start early and finish before the cutoff', likely: 'A short night, and nobody gets a warning.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened early and the last chord rang out with ten minutes to spare.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The headliner gets cut off.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The bar owner pointed at his watch, and the headliner got three songs.' }
      ] },

    { id: 'KENT_OH_LAKE_EFFECT', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'A lake-effect band closed the highway and the Cleveland van is stuck behind it.',
      title: 'Snow on load-in',
      body: 'Lake-effect snow shut the highway and the band from the big city is two hours late. The doors are in an hour and the salt trucks are still working the street.',
      options: [
        { id: 'LOCALS', label: 'Open with the locals and slide the van in last', likely: 'A longer, thinner night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The locals played an extra song each, and the van got in with the snow on its roof.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the plows cleared the road by morning.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The snow thins the crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list stayed home, and the ones who came stomped snow all night.' }
      ] },

    { id: 'KENT_OH_GYRO_BENEFIT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 50, bind: ['show'],
      if: { daysOut: [1, 6] },
      telegraph: 'The gyro room offered to clear its tables for a benefit bill.',
      title: 'Tables in the kitchen',
      body: 'The gyro room will stack its tables in the kitchen for a benefit bill, and keep the grill hot. The owner wants a cut of the food, and an old head wants to tell the kids where the old rooms used to be.',
      options: [
        { id: 'YES', label: 'Take it and split the food money', likely: 'A warm room and a thin door.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The grill smoked all night, the old head told his story, and the kids stayed for the headliner.' },
        { id: 'NO', label: 'Keep the bill where it is', likely: 'The usual night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'You kept the bill small, and the owner said the offer stood.' }
      ] }
  ]
});
