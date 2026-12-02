SB.Cities.register('stillwater-ok', {
  v: 1,
  slug: 'stillwater-ok',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['oklahoma state university', 'osu', 'cowboys', 'cowgirls', 'boone pickens stadium', 'gallagher-iba arena', 'mcknight center', 'americas greatest homecoming',
           'homecoming walkaround', 'walkaround', 'sea of orange', 'orange friday', 'stillwater news press', 'stillwegian', 'o\'colly', 'ocolly',
           'stillwater medical center', 'visit stillwater', 'red dirt', 'red dirt music festival', 'calf fry', 'tumbleweed', 'tumbleweed dancehall', 'eskimo joe\'s',
           'stillystock', 'block 34', 'stokd', 'lake mcmurtry', 'boomer lake', 'tulsa state fair', 'payne county', 'cimarron turnpike', 'oklahoma state fair',
           'midwest city', 'oklahoma statesman', 'university of oklahoma', 'sooners', 'ou', 'bedlam', 'oklahoma city thunder', 'turnpike authority',
           'bandsintown', 'reverbnation', 'songkick', 'waffle house', 'amtrak', 'love\'s travel', 'braum\'s', 'sonic drive-in', 'tulsa world', 'the oklahoman'],
  blocklist: ['eskimo joe*', 'stillystock*', 'block 34*', 'tumbleweed*', 'o\'colly*', 'stillwater news*', 'red dirt*'],

  blurb: ['A tiny student scene in a country-music town in north-central Oklahoma, where orange takes over every Friday in the fall. A show is a bill in the back of a shop, with the racks pushed to the wall.',
          'The bars next door are all boots and 21 and over. Real punk and the heavy bills are an hour off in Tulsa and Oklahoma City.'],
  hard: 'Few rooms, one orange-shirt season, and the big bills skip town.',
  region: 'the Plains',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Tulsa', state: 'OK', lat: 36.15, lon: -95.99 },
    { name: 'Oklahoma City', state: 'OK', lat: 35.47, lon: -97.52 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.80 },
    { name: 'Wichita', state: 'KS', lat: 37.69, lon: -97.34 },
    { name: 'Kansas City', state: 'MO', lat: 39.10, lon: -94.58 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Stillwater' },
    { id: 'perkins', kind: 'FEEDER', name: 'Perkins', minutes: 15, bearing: 185, note: 'A small town south with a dancehall feel. Kids drive up for school.' },
    { id: 'glencoe', kind: 'FEEDER', name: 'Glencoe, Ripley and Coyle', minutes: 20, bearing: 80, note: 'Farm and highway towns to the east. A few kids.' },
    { id: 'yale', kind: 'FEEDER', name: 'Yale', minutes: 25, bearing: 95, note: 'A small town on the road to Tulsa. Rare.' },
    { id: 'cushing', kind: 'FEEDER', name: 'Cushing', minutes: 30, bearing: 125, note: 'A pipeline-and-refinery town with a restored 1926 theater that books live music.', scene: 50, rooms: [
      { id: 'old-theater', kind: 'HALL', hood: 'cushing-hood', cap: 500, rent: 220, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 10, standing: [50, 60, 60],
        ages: ['ALL'], owner: 'HALL_MANAGER', note: 'A restored movie house with a real stage. Who rents it matters more than the sound.' }
    ] },
    { id: 'perry', kind: 'FEEDER', name: 'Perry', minutes: 35, bearing: 320, note: 'A farm town on I-35. Rare.' },
    { id: 'tulsa', kind: 'PEER', name: 'Tulsa', state: 'OK', minutes: 65, bearing: 95, slug: 'tulsa', note: 'The closest real punk scene, with all-ages halls and houses.' },
    { id: 'oklahoma-city', kind: 'PEER', name: 'Oklahoma City', state: 'OK', minutes: 70, bearing: 195, slug: 'oklahoma-city', note: 'Bigger metal and hardcore rooms.' },
    { id: 'norman', kind: 'PEER', name: 'Norman', state: 'OK', minutes: 95, bearing: 195, note: 'A college-town cousin south of the capital.' }
  ],

  hoods: [
    { id: 'the-strip', name: 'the Strip', route: 'campus', note: 'The bar-and-restaurant row beside campus. Most late nights and most stages.' },
    { id: 'downtown', name: 'downtown Main Street', route: 'downtown', note: 'Brick storefronts, a brewery, galleries and shops that now host a show or two. The place for all ages, and it goes dark at ten.' },
    { id: 'midtown', name: 'Midtown and Cantwell', route: 'old-side', note: 'Old bungalows and rentals with garages and a few cellars. Where house shows would be.' },
    { id: 'campus-corner', name: 'campus corner', route: 'campus', note: 'Apartments and Greek houses beside campus. Parties, not shows.' },
    { id: 'duck-street', name: 'Duck Street and the airport side', route: 'work-side', note: 'Warehouses, auto shops and storage units. Practice-space country.' },
    { id: 'lake-road', name: 'the lake and Perkins Road', route: 'old-side', note: 'A lake and its trail, with ranch-house neighborhoods around it. Noise calls.' },
    { id: 'sangre-road', name: 'Sangre Road and Highway 51 west', route: 'work-side', note: 'Chain stores and a huge dancehall off the highway.' },
    { id: 'cushing-hood', name: 'Cushing', route: 'town:cushing', note: 'The pipeline town a half hour east with an old theater that books live music.' }
  ],

  rooms: [
    { id: 'midtown-garage', kind: 'HOUSE', hood: 'midtown', cap: 40, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 55, start: true, note: 'A garage behind a shared bungalow. The lease turns over every spring, and the wind is a bigger problem than the owner next door.' },
    { id: 'campus-rental', kind: 'HOUSE', hood: 'campus-corner', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 60, note: 'A rental living room with the couches pushed to the wall. Graduation and the neighbors decide how long it lasts.' },
    { id: 'skate-shop', kind: 'SHOP', hood: 'downtown', cap: 100, pa: .5, curfew: 1320, ac: true, sketch: 10, standing: [70, 65, 75], following: .2,
      ages: ['ALL'], note: 'A skate shop on Main Street with the racks pushed to the wall. The one regular punk door in town, and retail hours come first.' },
    { id: 'strip-complex', kind: 'BAR', hood: 'the-strip', cap: 550, soundFee: 80, pa: .8, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [45, 65, 70], pressure: 45, note: 'A big bar-and-restaurant complex with a real stage and local shows. Game days and the owner\'s taste decide who plays.' },
    { id: 'strip-bar', kind: 'BAR', hood: 'the-strip', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], pressure: 50, note: 'A small bar with local-act nights, mostly country. A loud band is a surprise to the neighbors.' },
    { id: 'brewery', kind: 'DIY', hood: 'downtown', cap: 120, rent: 50, deposit: 0, pa: .5, curfew: 1320, ac: true, sketch: 10, standing: [60, 60, 60],
      ages: ['ALL'], pressure: 40, note: 'A brewery taproom with a corner stage and weekly music nights. All ages, and it closes when the brewery does.' },
    { id: 'main-block', kind: 'OUTDOOR', hood: 'downtown', cap: 400, rent: 120, pa: .6, curfew: 1320, sketch: 10, standing: [55, 60, 55],
      ages: ['ALL'], note: 'A closed downtown block with a stage for the spring battle of the bands. The one big all-ages day, and the wind decides it.' },
    { id: 'dancehall', kind: 'CLUB', hood: 'sangre-road', cap: 1500, houseCosts: 300, split: .8, pa: .9, ages: ['A21'], curfew: 1500, ac: true, following: .5, sketch: 15,
      standing: [40, 70, 65], owner: 'TALENT_BUYER', notice: 56, needs: ['FULL_BILL'], note: 'A huge dancehall that books touring country acts. Its status is never clear, and a punk bill would rattle the rafters.' }
  ],

  contacts: ['tulsa', 'oklahoma-city', 'wichita-ks', 'dallas', 'kansas-city'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4, 5], can: [.85, .88, .92], hoods: ['the-strip'], elsewhere: [.92, .95, .97] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4, 5], can: [.85, .88, .92], hoods: ['the-strip'], elsewhere: [.92, .95, .97] },
    { id: 'homecoming', label: 'homecoming week', tag: 'parade', month: 10, weeks: [3, 4], dows: [3, 4, 5], can: [.75, .72, .78], elsewhere: [.85, .85, .88] },
    { id: 'battle-bands', label: 'the battle of the bands', tag: 'festival', month: 4, week: 3, dows: [5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'country-fest', label: 'the spring country festival', tag: 'festival', month: 5, week: 1, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['sangre-road'], elsewhere: [.97, .95, .95] },
    { id: 'finals-dec', label: 'finals and fall graduation', tag: 'graduation', month: 12, weeks: [2, 3], dows: [0, 1, 2, 3, 4], can: [.78, .90, .98] },
    { id: 'spring-break', label: 'spring break', tag: 'springbreak', month: 3, weeks: [2, 3], dows: [0, 1, 2, 3, 4, 5, 6], can: [.85, .90, .95] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, weeks: [2, 3], dows: [4, 5, 6], can: [.65, .85, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Tulsa', state: 'OK', lat: 36.15, lon: -95.99, pop: 410000 },
    { name: 'Oklahoma City', state: 'OK', lat: 35.47, lon: -97.52, pop: 700000 },
    { name: 'Wichita', state: 'KS', lat: 37.69, lon: -97.34, pop: 400000 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.80, pop: 1300000 }
  ],
  roads: ['US 177', 'Highway 51', 'Highway 33', 'I-35', 'the turnpike'],

  words: {
    street: ['Washington Street', 'Hall of Fame Avenue', 'Main Street', 'Duck Street', 'Perkins Road', 'Sangre Road'],
    water: ['the lake', 'Stillwater Creek'],
    hood: ['the Strip', 'Midtown', 'Cantwell', 'Duck Street', 'Sangre Road', 'Perkins', 'Cushing', 'Yale'],
    thing: ['orange', 'tornado', 'pickup', 'dancehall', 'skate shop', 'garage', 'wind', 'boots', 'siren test'],
    weather: ['ice storm', 'tornado watch', 'wind']
  },

  events: [
    { id: 'STILLWATER_OK_SHOP_GAME_NIGHT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game is on Saturday, and the whole town will be wearing orange.',
      title: 'The street is orange and the racks are against the wall',
      body: 'Your show is in the back of the shop on Main Street, the street is full of people in orange, and half your list is at the game.',
      options: [
        { id: 'LATE', label: 'Push doors back until the game is over', likely: 'The ones who want something else show up late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened an hour late, and the crowd drifted in from the bars, loud and happy.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The casual crowd is at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd stayed with the game, and the regulars came.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'STILLWATER_OK_TORNADO_WATCH', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [4, 5, 6] },
      telegraph: 'There is a tornado watch for the afternoon, and the sirens are being tested at noon.',
      title: 'The wind picks up',
      body: 'The opener\'s van is stuck in turnpike traffic, the wind is rattling the garage door, and the whole garage show may have to move indoors.',
      options: [
        { id: 'INSIDE', label: 'Move the bill into the living room', likely: 'It is smaller and louder, and the couches are in the way.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .6 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The drums went in the corner of the living room, and the floor was packed to the wall.' },
        { id: 'WAIT', label: 'Hold the doors and wait for the van', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at nine, soaked, and nobody left.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] },

    { id: 'STILLWATER_OK_HOMECOMING', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [10] },
      telegraph: 'Homecoming is this week, and the parade route runs right past your street.',
      title: 'The whole street is closed to everything else',
      body: 'The Friday walk takes the street and the parade takes the Saturday, and a show that starts at nine has to get past barricades to reach the door.',
      options: [
        { id: 'LATE', label: 'Start at nine, after the street clears', likely: 'The ones who stay downtown find you.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The barricades came down at eight, and a late crowd came through the back door.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Half the town is somewhere else.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The street was full of orange, and your door got the people who wanted to get away from it.' }
      ] }
  ]
});
