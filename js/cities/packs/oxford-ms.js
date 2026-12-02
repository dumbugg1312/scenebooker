SB.Cities.register('oxford-ms', {
  v: 1,
  slug: 'oxford-ms',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of mississippi', 'ole miss', 'the grove', 'grove bowl', 'vaught-hemingway stadium', 'vaught hemingway', 'oxford eagle', 'hottytoddy', 'hotty toddy',
           'daily mississippian', 'thacker mountain radio', 'double decker', 'double decker arts festival', 'oxford film festival', 'oxford blues festival',
           'southern punk archive', 'oxford conference for the book', 'faulkner conference', 'yoknapatawpha', 'lafayette county', 'north mississippi health',
           'baptist memorial', 'ford center', 'powerhouse', 'powerhouse community arts center', 'sardis lake', 'wlbt', 'wapt', 'mississippi state', 'msu',
           'bulldogs', 'rebel radio', 'wuom', 'summer sunset series', 'oxford arts council', 'mississippi arts commission', 'bancorpsouth arena',
           'cadence bank arena', 'indieonthemove', 'bandsintown', 'songkick', 'reverbnation', 'faulkner', 'square books', 'southeastern conference',
           'waffle house', 'vfw', 'american legion'],
  blocklist: ['ole miss*', 'oxford eagle*', 'hottytoddy*', 'daily mississippian*', 'thacker mountain*', 'double decker*', 'southern punk archive*', 'powerhouse*'],

  blurb: ['A courthouse-square college town in the north Mississippi hills, where the bar money goes to cover bands and touring roots acts and rents run high.',
          'Students keep house shows and an arts-center stage alive for a few years at a time, and then the booker graduates. Metal and punk are small and stubborn.'],
  hard: 'Student bookers graduate, football eats Saturdays, and a code officer watches.',
  region: 'the Deep South',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Memphis', state: 'TN', lat: 35.15, lon: -90.05 },
    { name: 'Jackson', state: 'MS', lat: 32.3, lon: -90.18 },
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78 },
    { name: 'Birmingham', state: 'AL', lat: 33.52, lon: -86.8 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Oxford' },
    { id: 'water-valley', kind: 'FEEDER', name: 'Water Valley', minutes: 25, bearing: 165, scene: 70, note: 'A small railroad town with an arts-minded revival. A back stage at a restaurant sometimes goes all ages.', rooms: [
      { id: 'valley-bar', kind: 'BAR', hood: 'water-valley-hood', cap: 50, soundFee: 20, pa: .5, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
        standing: [50, 65, 65], note: 'A back stage behind a restaurant, open Friday and Saturday after dinner. Twenty-one and up, and sometimes all ages.' },
      { id: 'valley-hall', kind: 'HALL', hood: 'water-valley-hood', cap: 250, rent: 120, deposit: 50, pa: .6, curfew: 1320, ac: true, sketch: 5, standing: [55, 60, 70],
        owner: 'HALL_MANAGER', note: 'A school auditorium restored for seated shows. It would take a quieter bill, out by ten.' }
    ] },
    { id: 'batesville', kind: 'FEEDER', name: 'Batesville', minutes: 30, bearing: 275, note: 'A civic-center and chain-restaurant town on the interstate. The kids drive east for shows.' },
    { id: 'pontotoc', kind: 'FEEDER', name: 'Pontotoc', minutes: 35, bearing: 120, note: 'A rural county seat. A few kids come in for shows.' },
    { id: 'holly-springs', kind: 'FEEDER', name: 'Holly Springs', minutes: 40, bearing: 20, note: 'A small old-house town with few bands and a few kids.' },
    { id: 'tupelo', kind: 'FEEDER', name: 'Tupelo', minutes: 55, bearing: 115, scene: 80, note: 'The bigger regional town, with a small music hall that books touring bands. Some local metal bands.', rooms: [
      { id: 'tupelo-hall', kind: 'BAR', hood: 'tupelo-hood', cap: 100, soundFee: 40, pa: .7, ages: ['A18'], curfew: 1380, ac: true, following: .3, sketch: 10,
        standing: [50, 65, 70], note: 'A small music hall for touring and local bands. Eighteen and up, and metal gets a hearing.' }
    ] },
    { id: 'memphis', kind: 'PEER', name: 'Memphis', state: 'TN', minutes: 75, bearing: 335, slug: 'memphis', note: 'The big river city up the highway. Tours drop a weeknight stop here on the way through.' },
    { id: 'starkville', kind: 'PEER', name: 'Starkville', minutes: 110, bearing: 130, note: 'Another state-university town with a scene of a similar size.' },
    { id: 'jackson', kind: 'PEER', name: 'Jackson', minutes: 150, bearing: 195, slug: 'jackson-ms', note: 'The state\'s biggest scene, with house shows, zines and all-ages rooms.' },
    { id: 'birmingham', kind: 'PEER', name: 'Birmingham', state: 'AL', minutes: 165, bearing: 105, slug: 'birmingham', note: 'The bigger town east on the highways. Bands come from here for a night.' }
  ],

  hoods: [
    { id: 'square', name: 'the Square', route: 'downtown', note: 'A courthouse square ringed with bars, restaurants and shops. The loudest nights are here, and the biggest game-day crowds.' },
    { id: 'old-taylor', name: 'Old Taylor', route: 'old-side', note: 'Older wood-frame houses, students and townies mixed. Where the older house shows were.' },
    { id: 'north-lamar', name: 'North Lamar', route: 'old-side', note: 'The old main road north of the Square, with big old houses and rental conversions. A long-running house room here was sold.' },
    { id: 'south-14th', name: 'South 14th Street', route: 'work-side', note: 'Old industrial and utility buildings made over. A community arts center holds all-ages bills here.' },
    { id: 'campus', name: 'campus and the edge', route: 'campus', note: 'Dorms, fraternity rows and the stadium. Shut down for football Saturdays.' },
    { id: 'molly-barr', name: 'Molly Barr and the apartment belt', route: 'campus', note: 'Chain stores and apartment complexes west and south, mostly students. Garages and living rooms.' },
    { id: 'hwy-6', name: 'the Highway 6 strip', route: 'work-side', note: 'Big boxes, motels, storage units and industrial lots. Cheap to rent and nobody lives close.' },
    { id: 'lake-road', name: 'the lake road', route: 'work-side', note: 'The rural edge to the northwest: cabins, trailers, a lake crowd and the odd bonfire show.' },
    { id: 'water-valley-hood', name: 'Water Valley', route: 'town:water-valley', note: 'The railroad town to the south, with a restaurant back stage and a restored school auditorium.' },
    { id: 'tupelo-hood', name: 'Tupelo', route: 'town:tupelo', note: 'The bigger town an hour east, with a small music hall that books touring bands.' }
  ],

  rooms: [
    { id: 'taylor-house', kind: 'HOUSE', hood: 'old-taylor', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [75, 55, 40],
      pressure: 55, start: true, note: 'A rental with a back room. Shows last until the booker graduates or a neighbor calls the code officer.' },
    { id: 'lamar-house', kind: 'HOUSE', hood: 'north-lamar', cap: 70, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [70, 55, 45],
      pressure: 55, note: 'A big old wood-frame house. The long-running one on this road was sold, so a newer one stands in.' },
    { id: 'molly-garage', kind: 'HOUSE', hood: 'molly-barr', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [70, 55, 40],
      pressure: 60, note: 'A garage or living room in apartment land. One noise complaint from the end.' },
    { id: 'lake-lot', kind: 'DIY', hood: 'lake-road', cap: 50, rent: 20, deposit: 0, pa: .4, curfew: 1350, ac: false, outdoor: true, sketch: 35, standing: [60, 60, 40],
      pressure: 45, note: 'A barn or bonfire lot with a generator, out past the lake. It only works when the weather holds.' },
    { id: 'arts-center', kind: 'HALL', hood: 'south-14th', cap: 250, rent: 120, deposit: 50, pa: .6, curfew: 1350, ac: true, sketch: 5, standing: [70, 60, 65],
      owner: 'HALL_MANAGER', pressure: 40, note: 'A community arts center in a former industrial building. A quarterly punk flea market, a free all-ages bill, and a calendar that comes first.' },
    { id: 'square-bar', kind: 'BAR', hood: 'square', cap: 200, soundFee: 60, pa: .8, ages: ['A21'], curfew: 1410, ac: true, following: .4, sketch: 15,
      standing: [45, 65, 75], note: 'A courthouse-square bar with a real stage and a sound system. Touring roots and rock, and punk or metal on a slow night.' },
    { id: 'square-club', kind: 'CLUB', hood: 'square', cap: 150, houseCosts: 100, split: .8, pa: .8, ages: ['A18'], curfew: 1380, ac: true, following: .4, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 28, note: 'A club with a stage, mostly indie and Americana. It takes a local metal or punk bill, eighteen and up.' },
    { id: 'blues-bar', kind: 'BAR', hood: 'square', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A blues-bar stage on the square with the occasional loud night.' },
    { id: 'old-theater', kind: 'BIG', hood: 'campus', cap: 1000, houseCosts: 400, split: .8, pa: 1, curfew: 1350, ac: true, following: .6, sketch: 5,
      standing: [40, 70, 75], owner: 'TALENT_BUYER', notice: 56, needs: ['FULL_BILL'], note: 'A converted theater near the Square. Touring indie and rock, and almost never a local punk bill.' }
  ],

  contacts: ['memphis', 'jackson-ms', 'birmingham', 'nashville'],

  calendar: [
    { id: 'arts-weekend', label: 'the spring arts weekend', tag: 'festival', month: 4, week: 3, dows: [4, 5], can: [.75, .72, .80], hoods: ['square'], elsewhere: [.95, .92, .95] },
    { id: 'film-festival', label: 'the film festival', tag: 'festival', month: 2, week: 4, dows: [3, 4, 5, 6], can: [.90, .88, .90], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5, 6], can: [.80, .70, .85], hoods: ['square', 'campus'], elsewhere: [.95, .85, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5, 6], can: [.80, .70, .85], hoods: ['square', 'campus'], elsewhere: [.95, .85, .95] },
    { id: 'homecoming', label: 'the homecoming weekend', tag: 'parade', month: 10, week: 2, dows: [4, 5, 6], can: [.85, .80, .85], hoods: ['square'], elsewhere: [.97, .92, .95] },
    { id: 'blues-weekend', label: 'the blues weekend', tag: 'festival', month: 10, week: 3, dows: [4, 5], can: [.88, .85, .90], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, week: 2, dows: [4, 5, 6], can: [.85, .80, .85], hoods: ['campus', 'square'], elsewhere: [.95, .92, .95] },
    { id: 'christmas-break', label: 'the holiday break', tag: 'holiday', month: 12, weeks: [1, 3], dows: [4, 5, 6], can: [.80, .78, .80] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320, curfewMinors: { weeknight: 1320, weekend: 1320, inForce: false } },

  points: [
    { name: 'Memphis', state: 'TN', lat: 35.15, lon: -90.05, pop: 1340000 },
    { name: 'Jackson', state: 'MS', lat: 32.3, lon: -90.18, pop: 590000 },
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78, pop: 2000000 },
    { name: 'Birmingham', state: 'AL', lat: 33.52, lon: -86.8, pop: 1100000 }
  ],
  roads: ['Highway 6', 'Highway 7', 'I-22', 'I-55', 'University Avenue', 'North Lamar Boulevard'],

  words: {
    street: ['University Avenue', 'Jackson Avenue', 'North Lamar Boulevard', 'South Lamar', 'Molly Barr Road', 'Highway 6'],
    water: ['the creek', 'the lake', 'the river bottoms'],
    hood: ['the Square', 'Old Taylor', 'North Lamar', 'South 14th', 'Molly Barr', 'Water Valley'],
    thing: ['magnolia', 'kudzu', 'tailgate', 'Highway 6', 'carport', 'code officer', 'rules binder', 'hot parking lot'],
    weather: ['thunderstorm warning', 'tornado watch']
  },

  events: [
    { id: 'OXFORD_MS_KICKOFF', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'The kickoff is at eleven in the morning, and the whole town will be up at six.',
      title: 'Kickoff at eleven',
      body: 'Tailgate traffic fills Highway 6 by noon on Saturday, and half the bill is stuck in it. Nobody on the Square wants to hear a hardcore band tonight.',
      options: [
        { id: 'FRIDAY', label: 'Move the show to Friday', likely: 'Breaks the date, but the town is still sober.',
          effects: [{ op: 'MOVE_SHOW', dayShift: -1, respect: false }],
          result: 'You moved it to Friday, and the people who stay out of football came to the show.' },
        { id: 'LATE', label: 'Push doors back and wait out the traffic', likely: 'A late start and a thin first set.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The first band played to a half-empty room, and the rest came in as the game let out.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The tailgates win.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The stadium kept most of your list.' }
      ] },

    { id: 'OXFORD_MS_BOOKER_GRADUATES', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 60, bind: ['show'],
      if: { daysOut: [0, 6], months: [4, 5] },
      telegraph: 'The senior who ran the house is graduating in two weeks and handing the keys to a sophomore.',
      title: 'The binder of rules',
      body: 'The booker is graduating, and the house goes to a sophomore who has a binder of rules and has never run a sound system. The show on the calendar is the handoff.',
      options: [
        { id: 'MENTOR', label: 'Run the sound yourself and show them how', likely: 'A long night, and the house keeps going.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 20 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'You ran the board, the sophomore took notes, and the house stayed open for another year.' },
        { id: 'LEAVE', label: 'Let them figure it out', likely: 'Rough, and a few noise complaints.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The sound was muddy and the second band blew a speaker, but the room stayed warm.' }
      ] },

    { id: 'OXFORD_MS_LOADING_DOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [3, 4, 5, 6, 7, 8, 9] },
      telegraph: 'A thunderstorm warning is up while the bands are loading in at the arts center.',
      title: 'Everybody on the loading dock',
      body: 'The warning siren goes off during load-in at the arts center, and the whole bill is crowded under the dock overhang with the amps.',
      options: [
        { id: 'WAIT', label: 'Wait it out and start late', likely: 'A late start, a damp crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The storm passed in forty minutes, and the show started late but full.' },
        { id: 'ACOUSTIC', label: 'Play an acoustic set on the dock', likely: 'Short and strange, and memorable.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The first band played acoustic on the dock, and the crowd sat on the concrete and loved it.' }
      ] },

    { id: 'OXFORD_MS_CODE_OFFICER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'A truck has been idling on the old-side streets on Friday nights.',
      title: 'The truck in front of the house',
      body: 'At nine forty-five a code officer\'s truck pulls up and idles at the curb in front of the house. Nobody knocks, and the second band is about to start.',
      options: [
        { id: 'EARLY', label: 'Finish early and keep it down', likely: 'A short night, and no citation.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You cut the last set short and the truck pulled away at ten.' },
        { id: 'TALK', label: 'Go out and talk to the officer', likely: 'He wants to see the list of rules.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 0 }],
          result: 'You showed him the binder and the quiet hours, and he nodded and drove on.' },
        { id: 'ACCEPT', label: 'Play on as planned', likely: 'A warning, or worse.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The truck sat there all night, and half the room slipped out the back before the last song.' }
      ] }
  ]
});
