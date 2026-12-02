SB.Cities.register('boone-nc', {
  v: 1,
  slug: 'boone-nc',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['appalachian state university', 'appalachian state', 'app state', 'appstate', 'the appalachian', 'appalachian online', 'watauga democrat', 'high country press',
           'mountain times', 'high country magazine', 'wasu', 'kidd brewer stadium', 'holmes convocation center', 'schaefer center', 'boonerang',
           'blue ridge parkway', 'grandfather mountain', 'beech mountain resort', 'sugar mountain', 'appalachian ski mountain', 'lees-mcrae college', 'lees mcrae',
           'watauga county', 'hurricane helene', 'blue ridge conservancy', 'high country host', 'explore boone', 'wilkes community college',
           'blowing rock chamber', 'visit johnson city', 'east tennessee state university', 'etsu', 'johnson city press', 'bandsintown', 'eventbrite', 'songkick',
           'nc arts council', 'watauga river', 'appalachian theatre', 'mast general store', 'tweetsie railroad', 'hound ears', 'moses cone', 'linville caverns',
           'new river', 'ashe county', 'avery county', 'caldwell community college', 'lenoir-rhyne'],
  blocklist: ['app state*', 'boonerang*', 'watauga democrat*', 'high country press*', 'grandfather mountain*', 'lees-mcrae*'],

  blurb: ['A mountain college town in the northern Blue Ridge, wrapped around one university and one long main street. Bar stages, rotating houses and a handful of metal and hardcore bands.',
          'The same forty people show up to everything. The hills keep the crowd local, and half the town leaves at every break.'],
  hard: 'Few all-ages rooms, 21+ bars, and landlords with noise calls on speed dial.',
  region: 'the mountains',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Asheville', state: 'NC', lat: 35.57, lon: -82.55 },
    { name: 'Charlotte', state: 'NC', lat: 35.23, lon: -80.84 },
    { name: 'Greensboro', state: 'NC', lat: 36.07, lon: -79.79 },
    { name: 'Raleigh', state: 'NC', lat: 35.78, lon: -78.64 }
  ],

  chokepoints: [{ id: 'grade-321', name: 'the 321 grade', p: .025 }],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Boone' },
    { id: 'blowing-rock', kind: 'FEEDER', name: 'Blowing Rock', minutes: 15, bearing: 150, scene: 60, note: 'A resort village down the road. Acoustic rooms and listening bars; heavy music is rare.' },
    { id: 'banner-elk', kind: 'FEEDER', name: 'Banner Elk', minutes: 25, bearing: 235, note: 'A ski village and a small college. A taproom and a college hall host rock and folk bills.' },
    { id: 'west-jefferson', kind: 'FEEDER', name: 'West Jefferson', minutes: 35, bearing: 5, note: 'A small folk and bluegrass town to the north. Few heavy rooms.' },
    { id: 'newland', kind: 'FEEDER', name: 'Elk Park and Newland', minutes: 40, bearing: 235, note: 'Hamlets in the hills. Kids come to Boone, not the other way.' },
    { id: 'lenoir', kind: 'FEEDER', name: 'Lenoir', minutes: 50, bearing: 140, beyond: 'grade-321', note: 'A mill town down the mountain. The Piedmont\'s metalcore bands come up from here.' },
    { id: 'johnson-city', kind: 'FEEDER', name: 'Johnson City', state: 'TN', minutes: 65, bearing: 260, scene: 250, note: 'A college town over the line, with two side-by-side Main Street bars that book the real punk and metal bills.', rooms: [
      { id: 'jc-punk-bar', kind: 'BAR', hood: 'johnson-city-hood', cap: 250, soundFee: 50, pa: .7, ages: ['A18'], curfew: 1380, ac: true, following: .3, sketch: 10,
        standing: [45, 65, 70], note: 'A Main Street bar plastered in posters and skate decks. The real punk bills happen here, an hour west.' }
    ] },
    { id: 'winston-salem', kind: 'PEER', name: 'Winston-Salem', minutes: 90, bearing: 105, slug: 'winston-salem-nc', note: 'Regular hardcore bills at brewery stages, down 421.' },
    { id: 'asheville', kind: 'PEER', name: 'Asheville', minutes: 100, bearing: 215, slug: 'asheville-nc', note: 'The bigger scene. Touring bands route through it.' },
    { id: 'charlotte', kind: 'PEER', name: 'Charlotte', minutes: 150, bearing: 150, slug: 'charlotte', note: 'The big city down the mountain, where the metal tours stop.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown and King Street', route: 'downtown', note: 'The bar strip, a couple of stages and a record shop. Every cop in town parks here.' },
    { id: 'west-king', name: 'West King toward campus', route: 'campus', note: 'Chain food, student apartments and big-room territory by the quad.' },
    { id: 'campus', name: 'campus and the apartment belts', route: 'campus', note: 'Dorms and student complexes on the hills. The audience lives here and nobody tolerates live music.' },
    { id: 'strip-321', name: 'Blowing Rock Road', route: 'work-side', note: 'Motels, big boxes and bar stages on the highway south. Cheap and loud-tolerant.' },
    { id: 'howard', name: 'Howard Street and Faculty Street', route: 'old-side', note: 'Old frame houses cut into rentals. Porches, shallow basements and rotating shows.' },
    { id: 'meadowview', name: 'Meadowview and Hardin Park', route: 'old-side', note: 'Family streets and landlords who answer the phone. Quiet, and a house band in one basement.' },
    { id: 'industrial', name: 'the industrial park on 105', route: 'work-side', note: 'Warehouses and body shops south of town. The only place with no neighbors.' },
    { id: 'blowing-rock-hood', name: 'Blowing Rock', route: 'town:blowing-rock', note: 'The resort village a few minutes south. Acoustic bars, with a block party now and then.' },
    { id: 'johnson-city-hood', name: 'Johnson City', route: 'town:johnson-city', note: 'The Tennessee college town an hour west, where the punk and metal bills happen.' }
  ],

  rooms: [
    { id: 'howard-porch', kind: 'HOUSE', hood: 'howard', cap: 60, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A porch-and-living-room house on a hill street. The group moves every few months to stay ahead of the landlord and the noise calls.' },
    { id: 'meadowview-basement', kind: 'HOUSE', hood: 'meadowview', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 55, note: 'A half-underground basement where a local hardcore band lives. One eviction notice from gone.' },
    { id: 'record-shop', kind: 'SHOP', hood: 'downtown', cap: 50, pa: .4, ages: ['ALL'], curfew: 1260, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'The record shop on the strip. In-stores in the afternoon, the odd metal bill, over by nine.' },
    { id: 'industrial-bay', kind: 'DIY', hood: 'industrial', cap: 70, rent: 60, deposit: 0, pa: .5, curfew: 1320, ac: false, sketch: 40, standing: [55, 60, 45],
      pressure: 50, needs: ['VOUCH'], note: 'A rented bay in the warehouses. No neighbors, no heat, and a bill every few weeks.' },
    { id: 'king-bar', kind: 'BAR', hood: 'downtown', cap: 250, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], pressure: 50, note: 'A bar on King Street with a stage and metal and hardcore bills. The owners have a long history of noise fights.' },
    { id: 'strip-bar', kind: 'BAR', hood: 'strip-321', cap: 200, soundFee: 40, pa: .6, ages: ['A18'], curfew: 1380, ac: true, following: .3, sketch: 15,
      standing: [55, 65, 65], note: 'An older bar on the highway strip, where the first metal bills played. Eighteen and up, out by eleven.' },
    { id: 'taproom', kind: 'BAR', hood: 'strip-321', cap: 300, soundFee: 60, pa: .7, ages: ['A18'], curfew: 1350, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A highway taproom that rents to the student show group for early Saturdays. Doors at six, done by half past ten.' },
    { id: 'lawn', kind: 'OUTDOOR', hood: 'downtown', cap: 300, rent: 0, pa: .5, ages: ['ALL'], curfew: 1290, sketch: 5, standing: [65, 65, 70],
      note: 'The cultural center\'s lawn. Summer Friday concerts, folk and indie, all ages, not heavy.' }
  ],

  contacts: ['asheville-nc', 'winston-salem-nc', 'johnson-city-tn', 'charlotte', 'greensboro-nc'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 4], dows: [5], can: [.75, .90, .90] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.75, .90, .90] },
    { id: 'football-nov', label: 'home football', tag: 'game', month: 11, weeks: [1, 2], dows: [5], can: [.75, .90, .90] },
    { id: 'leaf-week', label: 'peak leaf week', tag: 'leaf', month: 10, week: 3, dows: [3, 4, 5, 6], can: [.88, .85, .85], hoods: ['downtown', 'strip-321'], elsewhere: [.95, .93, .93] },
    { id: 'mountain-festival', label: 'the mountain music festival', tag: 'festival', month: 6, week: 3, dows: [5], can: [.92, .88, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'spring-break', label: 'spring break', tag: 'holiday', month: 3, week: 2, dows: [3, 4, 5, 6], can: [.55, .70, .90] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, week: 1, dows: [4, 5, 6], can: [.85, .90, .90] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [.60, .75, .85] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'Lenoir', state: 'NC', lat: 35.91, lon: -81.54, pop: 18000 },
    { name: 'Wilkesboro', state: 'NC', lat: 36.14, lon: -81.16, pop: 3500 },
    { name: 'Greensboro', state: 'NC', lat: 36.07, lon: -79.79, pop: 300000 },
    { name: 'Knoxville', state: 'TN', lat: 35.96, lon: -83.92, pop: 190000 }
  ],
  roads: ['US 321', 'US 421', 'NC 105', 'NC 194'],

  words: {
    street: ['King Street', 'Rivers Street', 'Blowing Rock Road', 'Hardin Street', 'Howard Street', 'Poplar Grove Road'],
    water: ['the Watauga', 'the forks'],
    hood: ['Howard Street', 'Faculty Street', 'Meadowview', 'Hardin Park', 'West King', 'Brookshire', 'Deerfield'],
    thing: ['leaf-peeper', 'switchback', 'the grade', 'lift ticket', 'porch rail', 'cabin rental', 'chain-up', 'thin air'],
    weather: ['black ice', 'wind', 'fog on the grade', 'first snow']
  },

  events: [
    { id: 'BOONE_NC_GRADE_SNOW', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [11, 12, 1, 2, 3], chokepoint: true },
      telegraph: 'Snow is coming in on the grade, and the plows are three towns behind.',
      title: 'Snow on the grade',
      body: 'The road down the mountain is white and the touring van is parked at the bottom of it. Everyone from the low country is stuck behind a plow, and the headliner is one of them.',
      options: [
        { id: 'PORCH', label: 'Play the local bands and open the floor to whoever shows up', likely: 'A short, loose night for the ones who live up here.',
          effects: [{ op: 'SHOW_MOD', key: 'zoneMul', v: .5, beyond: true }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'REGULARS', pct: .02 }],
          result: 'The locals played to the ones who walked in, and the snow made the room feel like a secret.' },
        { id: 'EARLIER', label: 'Move doors up so the road people can beat the dark', likely: 'Most of them make it, but the night starts thin.',
          effects: [{ op: 'SHOW_MOD', key: 'zoneMul', v: .8, beyond: true }, { op: 'SHOW_MOD', key: 'lateMin', v: -90 }],
          result: 'You opened early, and the ones who left work at noon got up the grade just ahead of the plow.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the road was clear but not everyone could make the new date.' }
      ] },

    { id: 'BOONE_NC_LEAF_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 5], calendar: 'leaf' },
      telegraph: 'Leaf week is on and the one light on King Street has a line of cars to the Parkway.',
      title: 'The leaf-peepers have the lot',
      body: 'Every cabin rental in three counties has sent its car to town, and the only lot near the room is full of out-of-state plates. The bands are circling the block with the amps in the back.',
      options: [
        { id: 'EARLY', label: 'Tell everyone to park at the edge of town and walk', likely: 'Most of them walk in, and it is a long night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You sent people to the far lot, and they came in on foot with cold hands and good jackets.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The parking wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list circled the block, gave up, and went to the next porch.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'BOONE_NC_TEN_OCLOCK_CALL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], roomKind: ['HOUSE', 'DIY'] },
      telegraph: 'A neighbor on the hill street says he has the number for the police on his phone.',
      title: 'The call comes at ten',
      body: 'The neighbor downhill has the number ready, and at ten o\'clock sharp the phone is in his hand. The second band is just starting and the porch is full.',
      options: [
        { id: 'QUIET', label: 'Go acoustic when the clock hits ten', likely: 'A softer end to the night. Nobody calls.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'ROOM_PRESSURE', d: -10 }],
          result: 'The drummer switched to brushes, the amps went off, and the neighbor put the phone down.' },
        { id: 'EARLY', label: 'Cut the last band and be out by ten', likely: 'A shorter bill, and nobody comes to the door.',
          effects: [{ op: 'SHOW_MOD', key: 'endEarly', v: 1 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The last band loaded out early, and the porch emptied before the call could land.' },
        { id: 'ACCEPT', label: 'Keep going and hope', likely: 'The warning comes, then the notice.',
          effects: [{ op: 'ROOM_PRESSURE', d: 15 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The warning came before the encore, and the landlord heard about it by morning.' }
      ] },

    { id: 'BOONE_NC_GAME_SATURDAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game on Saturday, and every bar on King Street will be wall to wall.',
      title: 'The game fills the strip',
      body: 'The stadium lets out and the whole town moves downtown at once. Your bill is the only one that is not about the score.',
      options: [
        { id: 'LATE', label: 'Push doors back until the bars have emptied out', likely: 'A late crowd comes in, loud and happy.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened an hour late, and the people who wanted something loud found you.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The casual crowd stays at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd stayed in the stands, and the regulars made a good room.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] }
  ]
});
