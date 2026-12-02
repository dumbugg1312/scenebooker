SB.Cities.register('hattiesburg-ms', {
  v: 1,
  slug: 'hattiesburg-ms',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of southern mississippi', 'southern miss', 'usm', 'golden eagles', 'camp shelby', 'forrest general', 'hattiesburg clinic', 'merit health',
           'student printz', 'hattiesburg american', 'sm2', 'sm2 media', 'sm2media', 'hub city spokes', 'festivalsouth', 'festival south', 'crawfish jam', 'hubfest',
           'live at five', 'saenger', 'saenger theater', 'hattiesburg zoo', 'kamper park', 'lake terrace', 'hattiesburg half marathon', 'avenues halloween parade',
           'empty bowls', 'forrest county', 'lamar county', 'pine belt', 'leaf river', 'bouie river', 'mississippi folklife', 'mississippi arts commission',
           'wdam', 'wlox', 'mississippi free press', 'mississippi today', 'jackson free press', 'jones county', 'hattiesburg depot',
           'amtrak', 'waffle house', 'vfw', 'american legion', 'bandsintown', 'songkick', 'reverbnation', 'new orleans saints', 'sunbelt conference', 'tornado of 2013',
           'hattiesburg public school district', 'oak grove high', 'petal high', 'sumrall high'],
  blocklist: ['southern miss*', 'camp shelby*', 'forrest general*', 'hattiesburg american*', 'student printz*', 'festivalsouth*', 'hubfest*', 'saenger*'],

  blurb: ['The biggest town for seventy minutes in any direction: pine woods, red clay, a railroad and a college, with kids driving in from every small town around.',
          'Nearly every show is in a living room or on a porch, donation box by the door. The crowd is queer-friendly, loud and cheerful, and the houses come and go as people graduate, burn out and move.'],
  hard: 'Houses burn out; bars won\'t do all ages.',
  region: 'the Deep South',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'New Orleans', state: 'LA', lat: 29.95, lon: -90.07 },
    { name: 'Mobile', state: 'AL', lat: 30.67, lon: -88.11 },
    { name: 'Jackson', state: 'MS', lat: 32.3, lon: -90.18 },
    { name: 'Birmingham', state: 'AL', lat: 33.52, lon: -86.8 },
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Hattiesburg' },
    { id: 'petal', kind: 'FEEDER', name: 'Petal', minutes: 10, bearing: 85, scene: 60, note: 'A school-sports suburb across the river, with a couple of restaurant stages.', rooms: [
      { id: 'petal-bar', kind: 'BAR', hood: 'petal-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
        standing: [45, 65, 65], note: 'A restaurant-bar stage that books roots acts and now and then a loud bill. Open to it, in no hurry to change.' }
    ] },
    { id: 'sumrall', kind: 'FEEDER', name: 'Sumrall', minutes: 20, bearing: 275, note: 'A small town and exurb. Kids drive in for shows.' },
    { id: 'purvis', kind: 'FEEDER', name: 'Purvis', minutes: 20, bearing: 215, note: 'A small town with few bands. The kids drive in.' },
    { id: 'laurel', kind: 'FEEDER', name: 'Laurel', minutes: 35, bearing: 25, scene: 60, note: 'A historic downtown with a restaurant stage that books rock. A few bands.', rooms: [
      { id: 'laurel-bar', kind: 'BAR', hood: 'laurel-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
        standing: [50, 65, 65], note: 'A downtown restaurant stage with weekly local rock. Friendly, early and 21 and up.' }
    ] },
    { id: 'lumberton', kind: 'FEEDER', name: 'Lumberton', minutes: 35, bearing: 195, note: 'A small town with little going on.' },
    { id: 'gulfport', kind: 'PEER', name: 'Gulfport', minutes: 70, bearing: 175, slug: 'gulfport-ms', note: 'The coast scene of a similar size. Bands drive up and back.' },
    { id: 'jackson', kind: 'PEER', name: 'Jackson', minutes: 90, bearing: 300, slug: 'jackson-ms', note: 'The state\'s biggest DIY scene. It shares bands with this one.' },
    { id: 'mobile', kind: 'PEER', name: 'Mobile', state: 'AL', minutes: 100, bearing: 150, slug: 'mobile-al', note: 'The bay town to the east, a long drive on the interstate.' },
    { id: 'new-orleans', kind: 'PEER', name: 'New Orleans', state: 'LA', minutes: 105, bearing: 205, slug: 'new-orleans-la', note: 'The big city to the south. Bands pass through it on the way up.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'Brick storefronts around the depot and a small park: bars, a live-music club in an old machine shop, a courtyard and an all-ages room on the main street.' },
    { id: 'hardy', name: 'Hardy Street', route: 'campus', note: 'The long strip from campus west toward the interstate: bars, chain stores, rental houses and apartment blocks. The old punk houses cluster off it.' },
    { id: 'avenues', name: 'the Avenues', route: 'old-side', note: 'Bungalows and big old houses south of downtown. Good porches, careful neighbors.' },
    { id: 'north-main', name: 'North Main and Mobile Street', route: 'old-side', note: 'Older commercial blocks, small shops and old churches. Cheap rents and cheap duplexes.' },
    { id: 'hwy-49', name: 'the Highway 49 strip', route: 'work-side', note: 'Big boxes, motels, car lots and strip-road bars with a stage. Loud is fine here, and no one lives near.' },
    { id: 'south-side', name: 'South Hattiesburg and Eastabuchie', route: 'work-side', note: 'The wooded edge toward the training base: trailers, backyards and bonfire lots.' },
    { id: 'west-side', name: 'West Hattiesburg and the interstate', route: 'work-side', note: 'Warehouses, truck lots and cheap apartments.' },
    { id: 'oak-grove', name: 'Oak Grove', route: 'campus', note: 'A suburb to the west with subdivisions and school sports. Teenagers with cars.' },
    { id: 'petal-hood', name: 'Petal', route: 'town:petal', note: 'The suburb across the river. Restaurants and school sports, ten minutes out.' },
    { id: 'laurel-hood', name: 'Laurel', route: 'town:laurel', note: 'The old downtown up the interstate, with a restaurant stage and a few bands.' }
  ],

  rooms: [
    { id: 'hardy-house', kind: 'HOUSE', hood: 'hardy', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A rental off Hardy Street near campus. Donation box, a porch, and shows that run until a neighbor calls.' },
    { id: 'avenues-house', kind: 'HOUSE', hood: 'avenues', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 55, note: 'A bungalow with a porch and a side yard. The neighbors are older and watchful.' },
    { id: 'north-main-duplex', kind: 'HOUSE', hood: 'north-main', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 55, note: 'A cheap duplex with a bedroom and a hall for a stage. The first to go when the residents move out.' },
    { id: 'south-lot', kind: 'DIY', hood: 'south-side', cap: 60, rent: 20, deposit: 0, pa: .4, curfew: 1350, ac: false, outdoor: true, sketch: 35, standing: [60, 60, 45],
      pressure: 45, note: 'A wooded back lot with a generator and a bonfire. It only works when the weather holds.' },
    { id: 'courtyard', kind: 'OUTDOOR', hood: 'downtown', cap: 120, rent: 30, pa: .5, curfew: 1320, sketch: 20, standing: [60, 60, 55],
      note: 'A courtyard stage between old storefronts. Punk on a weeknight and one all-ages bill, and a summer thunderstorm ends it.' },
    { id: 'community-hall', kind: 'HALL', hood: 'downtown', cap: 120, rent: 60, deposit: 0, pa: .5, curfew: 1350, ac: true, sketch: 5, standing: [70, 60, 55],
      owner: 'HALL_MANAGER', pressure: 40, note: 'A community-center meeting room that sometimes becomes a stage. It books around its own calendar and keeps a zine table by the door.' },
    { id: 'youth-room', kind: 'HALL', hood: 'downtown', cap: 150, rent: 80, deposit: 0, pa: .6, curfew: 1380, ac: true, sketch: 5, standing: [60, 60, 65],
      owner: 'HALL_MANAGER', note: 'An all-ages music room on the main street. It opens only when it has a staff person.' },
    { id: 'machine-shop', kind: 'CLUB', hood: 'downtown', cap: 500, houseCosts: 200, split: .8, pa: .9, ages: ['A18'], curfew: 1410, ac: true, following: .5, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A big shop-floor room in an old machine shop, with a real stage. Touring rock and now and then a loud bill.' },
    { id: 'hardy-bar', kind: 'BAR', hood: 'hardy', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1410, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'A stage bar near campus, and the room that books touring hardcore. Twenty-one and up most nights.' },
    { id: 'strip-bar', kind: 'BAR', hood: 'hwy-49', cap: 100, soundFee: 30, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 65], pressure: 55, note: 'A strip-road bar with a stage. The council has pushed other roadside bars to close at ten.' }
  ],

  contacts: ['jackson-ms', 'gulfport-ms', 'mobile-al', 'new-orleans-la', 'slidell-la'],

  calendar: [
    { id: 'june-arts', label: 'the June arts festival', tag: 'festival', month: 6, weeks: [2, 4], dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'crawfish-day', label: 'the spring crawfish day', tag: 'festival', month: 4, week: 4, dows: [5, 6], can: [.92, .88, .88] },
    { id: 'friday-series', label: 'the Friday-night music series', tag: 'festival', month: 4, weeks: [1, 4], dows: [4], can: [.90, .95, .95], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'friday-series-fall', label: 'the Friday-night music series', tag: 'festival', month: 10, weeks: [1, 3], dows: [4], can: [.90, .95, .95], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.85, .95, .95], hoods: ['hardy', 'downtown'], elsewhere: [1, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [5], can: [.85, .95, .95], hoods: ['hardy', 'downtown'], elsewhere: [1, 1, 1] },
    { id: 'halloween-parade', label: 'the Halloween parade', tag: 'parade', month: 10, week: 4, dows: [5, 6], can: [.90, .88, .90], hoods: ['avenues'], elsewhere: [1.05, 1.03, 1] },
    { id: 'holiday-walk', label: 'the downtown holiday walk', tag: 'holiday', month: 12, week: 1, dows: [4, 5], can: [.92, .90, .92], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, week: 1, dows: [4, 5, 6], can: [.90, .88, .90], hoods: ['hardy'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320, curfewMinors: { weeknight: 1380, weekend: 1380, inForce: true } },

  tilt: [
    { fan: 'hardcore', band: 'crust', d: .06, reason: 'The houses lean toward fast, catchy d-beat sets.' },
    { fan: 'crust', band: 'hardcore', d: .06, reason: 'The houses lean toward fast, catchy d-beat sets.' }
  ],

  points: [
    { name: 'New Orleans', state: 'LA', lat: 29.95, lon: -90.07, pop: 1000000 },
    { name: 'Jackson', state: 'MS', lat: 32.3, lon: -90.18, pop: 590000 },
    { name: 'Mobile', state: 'AL', lat: 30.67, lon: -88.11, pop: 430000 },
    { name: 'Birmingham', state: 'AL', lat: 33.52, lon: -86.8, pop: 1100000 }
  ],
  roads: ['I-59', 'US 49', 'US 98', 'US 11', 'Hardy Street', 'Main Street'],

  words: {
    street: ['Hardy Street', 'Main Street', 'Mobile Street', 'Highway 49', 'West Pine Street', 'Broadway Drive'],
    water: ['the river', 'the creek'],
    hood: ['Hardy Street', 'the Avenues', 'North Main', 'Oak Grove', 'Petal', 'Eastabuchie', 'West Hattiesburg', 'Sumrall'],
    thing: ['porch', 'magnolia', 'pine straw', 'depot', 'donation jar', 'cooler of water', 'pollen', 'kudzu'],
    weather: ['thunderstorm warning', 'tornado watch']
  },

  events: [
    { id: 'HATTIESBURG_MS_PORCH_STORM', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [5, 6, 7, 8, 9] },
      telegraph: 'A lightning storm is rolling in over the pines, and the show is on a porch.',
      title: 'Forty people on one porch',
      body: 'The first crack of lightning sends the whole crowd up the steps with the amps still plugged in. The porch holds forty people and a donation jar, and the rain is coming sideways.',
      options: [
        { id: 'INSIDE', label: 'Haul the gear into the living room', likely: 'Tight and loud, and the floor holds.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'You carried the amps through the front door in the rain and played the whole set against the couch.' },
        { id: 'WAIT', label: 'Wait for it to pass', likely: 'Late and damp, and some go home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The storm passed in an hour, and the ones who stayed got a steamy, happy set.' },
        { id: 'CALL', label: 'Call it and move the show a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could come back.' }
      ] },

    { id: 'HATTIESBURG_MS_TRAIN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2] },
      telegraph: 'The freight line cuts the road into town, and the van is somewhere on the wrong side of it.',
      title: 'The train at the crossing',
      body: 'A freight train has the crossing stopped, and your headliner\'s van is sitting in front of it with the doors due to open in thirty minutes.',
      options: [
        { id: 'REORDER', label: 'Open with the local band and wait', likely: 'The room stays warm, and the set list moves.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 20 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The locals played long while the van sat behind the train, and it still turned out a good night.' },
        { id: 'ACCEPT', label: 'Hold doors until they are in', likely: 'A long wait, and some leave.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 40 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'Doors opened forty minutes late, and a few friends gave up and went home.' }
      ] },

    { id: 'HATTIESBURG_MS_RAINED_OUT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [4, 5, 6, 7, 8, 9] },
      telegraph: 'The courtyard show is in the forecast for a thunderstorm.',
      title: 'Rained out in the courtyard',
      body: 'The courtyard stage is a puddle by the afternoon. A friend on the Avenues says a living room is open, and everyone knows the neighbor next door will know too.',
      options: [
        { id: 'LIVING', label: 'Move it to the living room on the Avenues', likely: 'Packed and loud, and the neighbor knows.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'A living room on the Avenues took the whole bill, with people sitting on the stairs.' },
        { id: 'ACCEPT', label: 'Run it under the awning', likely: 'A small crowd, a leaky roof.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'You squeezed the bands under the awning, and the damp room thinned out.' }
      ] },

    { id: 'HATTIESBURG_MS_SOLDIER', when: 'WEEK', tier: 'REAL', weight: 1, cooldown: 60, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'It is a pass weekend at the training base, and soldiers are in town.',
      title: 'A soldier on a weekend pass',
      body: 'A soldier in a short haircut walks into the house show alone, sits on the floor and stays for the whole set.',
      options: [
        { id: 'WELCOME', label: 'Say hello and hand him a water', likely: 'He tells his barracks.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'He stayed to the end and came back next week with three friends from his unit.' },
        { id: 'IGNORE', label: 'Leave him be', likely: 'Nothing happens.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'He listened from the back wall and slipped out before the last song.' }
      ] }
  ]
});
