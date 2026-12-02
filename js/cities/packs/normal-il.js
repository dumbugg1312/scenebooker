SB.Cities.register('normal-il', {
  v: 1,
  slug: 'normal-il',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['illinois state university', 'the vidette', 'the pantagraph', 'wglt', 'wjbc', 'wmbd', 'wcbu', 'nprillinois', 'state farm', 'rivian',
           'mitsubishi motors', 'mclean county fair', 'mclean county', 'illinois wesleyan university', 'the argus', 'normal live', 'make music normal',
           'homecoming parade', 'hancock stadium', 'redbird arena', 'grossinger motors arena', 'bloomington-normal', 'uptown normal', 'route 66',
           'illinois high school association', 'ihsa', 'university of illinois', 'illini', 'the news-gazette', 'smile politely', 'daily illini',
           'bradley university', 'peoria chiefs', 'midwest punk fest', 'midwest punkfest', 'peoria public radio', 'illinois public media', 'bandsintown',
           'songkick', 'audiofemme', 'jambase', 'visit bloomington-normal', 'visitbn', 'uptown circle'],
  blocklist: ['illinois state*', 'the pantagraph*', 'state farm*', 'rivian*', 'illinois wesleyan*', 'make music normal*', 'mitsubishi motors*'],

  blurb: ['A twin city on the flat prairie where a print studio, a brewery and a few houses carry the punk shows while the bars stick to covers.',
          'The two towns share one scene and the same bands play every room. Chicago is two hours up the interstate.'],
  hard: 'Few bars book heavy music, and the town sits between three bigger scenes.',
  region: 'the Midwest',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 },
    { name: 'St. Louis', state: 'MO', lat: 38.63, lon: -90.20 },
    { name: 'Indianapolis', state: 'IN', lat: 39.77, lon: -86.16 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Normal' },
    { id: 'peoria', kind: 'FEEDER', name: 'Peoria', minutes: 40, bearing: 275, scene: 150, note: 'A larger river city with its own DIY houses and 21-plus punk fests, and no lasting all-ages hall.', rooms: [
      { id: 'peoria-house', kind: 'HOUSE', hood: 'peoria-hood', cap: 70, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
        pressure: 50, note: 'A house venue across the river that became a common DIY stage. Worth a drive on a Saturday.' }
    ] },
    { id: 'lexington', kind: 'FEEDER', name: 'Lexington', minutes: 20, bearing: 215, note: 'A village on the old highway.' },
    { id: 'le-roy', kind: 'FEEDER', name: 'Le Roy', minutes: 20, bearing: 130, note: 'A small farm town.' },
    { id: 'heyworth', kind: 'FEEDER', name: 'Heyworth', minutes: 20, bearing: 170, note: 'A village that shows up now and then in punk listings.' },
    { id: 'downs', kind: 'FEEDER', name: 'Downs', minutes: 20, bearing: 130, note: 'A village with a few punk-tagged listings.' },
    { id: 'el-paso', kind: 'FEEDER', name: 'El Paso and Hudson', minutes: 15, bearing: 5, note: 'Farm towns to the north.' },
    { id: 'champaign', kind: 'PEER', name: 'Champaign and Urbana', minutes: 55, bearing: 140, slug: 'champaign-il', note: 'A bigger college scene with house venues and a downtown room for touring punk.' },
    { id: 'springfield', kind: 'PEER', name: 'Springfield', minutes: 60, bearing: 215, note: 'A cafe scene that leans all ages.' },
    { id: 'kankakee', kind: 'PEER', name: 'Kankakee and Danville', minutes: 90, bearing: 80, note: 'Small scenes out east.' }
  ],

  hoods: [
    { id: 'uptown', name: 'uptown', route: 'downtown', note: 'A traffic-circle district of restaurants, a brewery beer hall and a pizza place. Summer concerts play on the circle.' },
    { id: 'campus', name: 'campus and the west side', route: 'campus', note: 'Dorms, the quad, student rentals and Greek houses. House parties and loud weekends.' },
    { id: 'downtown-bloomington', name: 'downtown Bloomington', route: 'downtown', note: 'The old courthouse square with a historic theater and a few clubs. A music restaurant that took all-ages bills closed in 2024.' },
    { id: 'near-east-side', name: 'the near east side', route: 'old-side', note: 'Older frame houses and corner shops. Cheap rentals, artists and musicians.' },
    { id: 'west-bloomington', name: 'West Bloomington', route: 'old-side', note: 'Older homes on a grid west of downtown. Low rents and front porches.' },
    { id: 'empire-street', name: 'Empire Street', route: 'work-side', note: 'Shops, a print studio that hosts bands, and light industry. The room that fills the gap.' },
    { id: 'veterans-parkway', name: 'the Veterans Parkway strip', route: 'work-side', note: 'Chain stores and apartment blocks. Nowhere to play.' },
    { id: 'towanda', name: 'Towanda Avenue', route: 'work-side', note: 'Warehouses and plants on the north edge.' },
    { id: 'peoria-hood', name: 'Peoria', route: 'town:peoria', note: 'The bigger river city west on the interstate, with its own house spaces and 21-plus fests.' }
  ],

  rooms: [
    { id: 'campus-basement', kind: 'HOUSE', hood: 'campus', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A basement in a rented house near campus. The landlords watch the noise, and they are not shy about it.' },
    { id: 'west-bloomington-house', kind: 'HOUSE', hood: 'west-bloomington', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
      pressure: 50, note: 'An older house with a basement and a front porch. Cheap rent, and the neighbors are used to it.' },
    { id: 'east-side-house', kind: 'HOUSE', hood: 'near-east-side', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
      pressure: 55, note: 'A small shared house on the east side. One noise call ends it.' },
    { id: 'print-shop', kind: 'DIY', hood: 'empire-street', cap: 200, rent: 0, deposit: 0, pa: .6, ages: ['A21'], curfew: 1410, ac: false, sketch: 40, standing: [65, 65, 50],
      pressure: 45, note: 'A screen-print shop with a roll-up door that hosts a yearly punk fest. It fills the hole the old club left.' },
    { id: 'downtown-club', kind: 'BAR', hood: 'downtown-bloomington', cap: 300, soundFee: 70, pa: .8, ages: ['A21'], curfew: 1440, ac: true, following: .4, sketch: 10,
      standing: [45, 65, 70], note: 'A downtown club with a real stage and the best sound in the twin city. Twenty-one most nights, and an all-ages show now and then.' },
    { id: 'old-club', kind: 'HALL', hood: 'downtown-bloomington', cap: 120, rent: 120, deposit: 50, pa: .5, ages: ['ALL'], curfew: 1320, ac: true, sketch: 10, standing: [60, 60, 60],
      owner: 'HALL_MANAGER', note: 'An all-ages club in the old downtown, more roots than punk. The nights end early.' },
    { id: 'old-theater', kind: 'BIG', hood: 'downtown-bloomington', cap: 800, pa: .9, ages: ['A18'], curfew: 1380, ac: true, sketch: 5, standing: [45, 65, 70],
      owner: 'TALENT_BUYER', note: 'A restored theater on the square for touring bills. The ticket price decides who comes.' },
    { id: 'brewery', kind: 'BAR', hood: 'uptown', cap: 250, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1410, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A brewery beer hall with a weekend stage. Mostly singer-songwriters and an occasional louder bill.' }
  ],

  contacts: ['champaign-il', 'peoria-il', 'chicago', 'st-louis', 'indianapolis'],

  calendar: [
    { id: 'welcome-week', label: 'welcome week', tag: 'holiday', month: 8, week: 3, dows: [3, 4, 5, 6], can: [1.05, 1, 1], hoods: ['campus'], elsewhere: [1, 1, 1] },
    { id: 'homecoming', label: 'the fall parade weekend', tag: 'parade', month: 10, week: 4, dows: [4, 5, 6], can: [.85, .85, .85], hoods: ['uptown'], elsewhere: [.95, .95, .95] },
    { id: 'music-day', label: 'the seven-stage music day', tag: 'festival', month: 7, week: 3, dows: [5], can: [.90, .88, .88], hoods: ['uptown'], elsewhere: [1, 1, 1] },
    { id: 'punk-fest', label: 'the two-day punk fest', tag: 'festival', month: 5, week: 5, dows: [4, 5], can: [1.08, 1.05, 1], hoods: ['empire-street'], elsewhere: [.95, .95, 1] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 7, week: 3, dows: [4, 5, 6], can: [.92, .90, .92] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 3], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { curfewMinors: { weeknight: 1440, weekend: 1440, inForce: false } },

  points: [
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63, pop: 9400000 },
    { name: 'St. Louis', state: 'MO', lat: 38.63, lon: -90.20, pop: 2800000 },
    { name: 'Springfield', state: 'IL', lat: 39.80, lon: -89.64, pop: 210000 }
  ],
  roads: ['I-55', 'I-74', 'US 51', 'Route 9'],

  words: {
    street: ['Main Street', 'Veterans Parkway', 'College Avenue', 'Linden Street', 'Empire Street', 'Market Street'],
    water: ['Sugar Creek'],
    hood: ['Empire Street', 'West Bloomington', 'Towanda Avenue'],
    thing: ['print shop', 'traffic circle', 'corn dust', 'interstate exit', 'roll-up door', 'cover band'],
    weather: ['ice on the ramps', 'tornado watch', 'prairie wind']
  },

  events: [
    { id: 'NORMAL_IL_ROLL_UP_DOOR', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['DIY'] },
      telegraph: 'The roll-up door is open to the street at nine, and a pickup is parked in the middle of the load-out.',
      title: 'The truck in the load-out',
      body: 'The print shop opens onto the street, and a neighbor\'s truck is parked right across the door. The last band has an amp stack and a long walk around.',
      options: [
        { id: 'KNOCK', label: 'Go knock on the neighbor\'s door', likely: 'A slow start, and the neighbor will remember.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 30 }],
          result: 'The neighbor came out in slippers and moved the truck, and said it would be the last time.' },
        { id: 'CARRY', label: 'Carry everything around the block', likely: 'Tired bands, and a short set.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The bands hauled the gear around the block and played the set a little tired.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The set starts late and the crowd waits.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'You waited for the truck to leave, and a few people gave up and went home.' }
      ] },

    { id: 'NORMAL_IL_HOMECOMING_DETOUR', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], calendar: 'parade' },
      telegraph: 'The parade weekend is closing the streets around the circle, and the van is coming in on the interstate.',
      title: 'The van in the detour',
      body: 'The streets are closed for the parade and a detour sends everyone in a loop. The touring band is stuck in it for an hour, and the doors open in thirty minutes.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and wait', likely: 'A late start, and the room stays patient.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'The van made it in an hour late, and the room cheered when the first amp came through the door.' },
        { id: 'SHORT', label: 'Start with the locals and give them more time', likely: 'The locals love it, and the headliner plays a shorter set.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The locals played long sets while the van crawled in, and the headliner got half an hour.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'A rough night, and a few people leave.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The detour ate the crowd and the van both, and the night ran thin.' }
      ] },

    { id: 'NORMAL_IL_TRAILER', when: 'WEEK', tier: 'REAL', weight: 1, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'A band from Peoria offered to split the gas and said they were bringing a trailer.',
      title: 'A band from across the interstate',
      body: 'A Peoria band wants a slot and will split the gas. The trailer behind their van will not fit in the alley, and nobody knows it yet.',
      options: [
        { id: 'YES', label: 'Put them on and sort out the trailer', likely: 'A better bill, and a headache in the alley.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'SHOW_MOD', key: 'lateMin', v: 20 }],
          result: 'The trailer stayed on the street and the gear went in by hand, and the Peoria friends filled the room.' },
        { id: 'NO', label: 'Tell them the bill is full', likely: 'They remember it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'You said the bill was full, and they said maybe next time.' }
      ] }
  ]
});
