SB.Cities.register('bowling-green-oh', {
  v: 1,
  slug: 'bowling-green-oh',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['bowling green state university', 'bgsu', 'bg news', 'bg independent media', 'bg falcon media', 'bowling green daily news', 'sentinel-tribune',
           'toledo blade', 'toledo free press', 'toledo city paper', 'black swamp arts festival', 'wood county fair', 'bg porchfest', 'firefly nights',
           'fauxchella', 'rat fest', 'aeg presents', 'live nation', 'toledo mud hens', 'toledo walleye', 'toledo rockets', 'university of toledo',
           'owens corning', 'owens-illinois', 'stranahan theater', 'huntington center', 'ohio state', 'detroit lions', 'bgsu music industry club',
           'band bash', 'wtol', 'bandsintown', 'eventbrite', 'swim into the sound', 'paste magazine', 'people\'s world', 'ohio university', 'acrn'],
  blocklist: ['bgsu*', 'black swamp arts*', 'toledo blade*', 'toledo free press*', 'sentinel-tribune*', 'stranahan*', 'toledo mud hens*'],

  blurb: ['A flat northwest-Ohio college town where an emo-and-punk festival grew out of one house and a church hosts the heavy bills.',
          'Everyone plays in two bands and the same sixty people show up. Toledo is half an hour north, and the town empties each summer.'],
  hard: 'One big bar, a few basements, and everyone goes home for the summer.',
  region: 'the Midwest',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Toledo', state: 'OH', lat: 41.66, lon: -83.58 },
    { name: 'Detroit', state: 'MI', lat: 42.33, lon: -83.05 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.00 },
    { name: 'Cleveland', state: 'OH', lat: 41.50, lon: -81.69 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Bowling Green' },
    { id: 'perrysburg', kind: 'FEEDER', name: 'Perrysburg', minutes: 20, bearing: 25, note: 'A well-off suburb; kids come down by car, and the bands there are mostly covers and metal.' },
    { id: 'rossford', kind: 'FEEDER', name: 'Rossford', minutes: 20, bearing: 30, note: 'An industrial suburb along the river with some metal bills.' },
    { id: 'bloomdale', kind: 'FEEDER', name: 'Bloomdale and North Baltimore', minutes: 15, bearing: 220, note: 'Farm villages down the county roads.' },
    { id: 'toledo', kind: 'FEEDER', name: 'Toledo', minutes: 30, bearing: 20, scene: 160, note: 'The real city up I-75, with punk bills, house spaces and a small all-ages scene. Its bands drive down for the 18-plus nights.', rooms: [
      { id: 'toledo-house', kind: 'HOUSE', hood: 'toledo-hood', cap: 60, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
        pressure: 50, note: 'A Toledo house show space that bands trade dates with. A long drive for a Tuesday, and a good one for a Saturday.' }
    ] },
    { id: 'findlay', kind: 'FEEDER', name: 'Findlay', minutes: 30, bearing: 195, note: 'A small city south on the interstate with bars that list metal and rock.' },
    { id: 'fostoria', kind: 'FEEDER', name: 'Fostoria', minutes: 30, bearing: 170, note: 'A small plant town.' },
    { id: 'ann-arbor', kind: 'PEER', name: 'Ann Arbor and Ypsilanti', state: 'MI', minutes: 70, bearing: 340, slug: 'ann-arbor-mi', note: 'College-town DIY scenes just over the state line.' },
    { id: 'fort-wayne', kind: 'PEER', name: 'Fort Wayne', state: 'IN', minutes: 110, bearing: 235, slug: 'fort-wayne-in', note: 'A larger Midwest scene to the southwest.' },
    { id: 'kent', kind: 'PEER', name: 'Kent', minutes: 150, bearing: 105, slug: 'kent-oh', note: 'The other big state-college punk town in the north.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'Main Street bars, a ballroom-style theater and restaurants. Where shows have a stage and a bar.' },
    { id: 'campus', name: 'campus', route: 'campus', note: 'Dorms, the union and the rec center. Students.' },
    { id: 'east-wooster', name: 'East Wooster and the student strip', route: 'campus', note: 'Apartment complexes and bars by the east gate. Loud weekends and little DIY.' },
    { id: 'westside', name: 'the west side', route: 'old-side', note: 'Old frame houses west of downtown that host an open-air porch music day. House-show ground.' },
    { id: 'fourth-street', name: 'Fourth Street and Summit Street', route: 'old-side', note: 'Blocks of rentals near campus where a well-known house venue ran for years.' },
    { id: 'southside', name: 'the south side', route: 'work-side', note: 'Grain elevators, rail lines, a plant or two and cheap rents.' },
    { id: 'northwest-edge', name: 'the northwest edge', route: 'work-side', note: 'Warehouse and big-box land by the interstate.' },
    { id: 'haskins', name: 'Haskins Road', route: 'campus', note: 'Newer student apartments and subdivisions west of campus.' },
    { id: 'toledo-hood', name: 'Toledo', route: 'town:toledo', note: 'The city half an hour north, with its own house spaces and bars.' }
  ],

  rooms: [
    { id: 'westside-basement', kind: 'HOUSE', hood: 'westside', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A rented house on the west side whose basement holds a bill. The neighbors come out on the porch.' },
    { id: 'fourth-street-house', kind: 'HOUSE', hood: 'fourth-street', cap: 70, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [75, 60, 40],
      pressure: 55, note: 'The cheap rental near campus where emo and punk bands play. People still talk about the years it ran the festival.' },
    { id: 'east-wooster-basement', kind: 'HOUSE', hood: 'east-wooster', cap: 45, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 60, note: 'The next house along. One noise complaint can end it, and everyone knows what happened to the one before.' },
    { id: 'big-bar', kind: 'BAR', hood: 'downtown', cap: 500, soundFee: 60, pa: .8, ages: ['A18', 'ALL'], curfew: 1440, ac: true, following: .4, sketch: 10,
      standing: [50, 65, 70], note: 'The big downtown bar with a back stage and an 18-plus night. All ages when a band asks. The one big room in town.' },
    { id: 'church-hall', kind: 'HALL', hood: 'downtown', cap: 120, rent: 80, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1320, ac: true, sketch: 5, standing: [65, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A church-run hall that takes heavy bills. Load in through the side door and be out by ten.' },
    { id: 'skate-shop', kind: 'SHOP', hood: 'downtown', cap: 50, pa: .4, curfew: 1320, ac: true, sketch: 10, standing: [70, 70, 75], following: .2,
      note: 'The back room of a skate shop. Punk and folk-punk bands play in it, and the owner puts them up.' },
    { id: 'taproom', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A taproom with a stage and local bands. Heavier bills are an occasional night.' },
    { id: 'old-theater', kind: 'BAR', hood: 'downtown', cap: 300, soundFee: 80, pa: .8, ages: ['A21'], curfew: 1440, ac: true, following: .4, sketch: 10,
      standing: [45, 65, 70], note: 'An old theater on Main Street rebuilt for shows. The nicest stage in town and the priciest.' }
  ],

  contacts: ['ann-arbor-mi', 'toledo-oh', 'fort-wayne-in', 'kent-oh', 'detroit'],

  tilt: [
    { fan: 'emo', band: 'pop-punk', d: .08, reason: 'An emo house festival is the center of the scene, and the pop-punk kids come with it.' }
  ],

  calendar: [
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 8, week: 1, dows: [4, 5, 6], can: [.92, .90, .92] },
    { id: 'arts-festival', label: 'the downtown arts festival', tag: 'festival', month: 9, week: 2, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'porch-day', label: 'the porch music day', tag: 'festival', month: 5, week: 5, dows: [5], can: [.92, .90, .90], hoods: ['westside'], elsewhere: [1, 1, 1] },
    { id: 'emo-fest', label: 'the emo-punk festival', tag: 'festival', month: 6, week: 2, dows: [4, 5], can: [1.08, 1.05, 1], hoods: ['downtown'], elsewhere: [.95, .95, 1] },
    { id: 'move-in', label: 'move-in week', tag: 'holiday', month: 8, week: 3, dows: [3, 4, 5, 6], can: [1.05, 1, 1], hoods: ['campus', 'east-wooster', 'haskins'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 3], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Toledo', state: 'OH', lat: 41.66, lon: -83.58, pop: 600000 },
    { name: 'Detroit', state: 'MI', lat: 42.33, lon: -83.05, pop: 4400000 },
    { name: 'Findlay', state: 'OH', lat: 41.04, lon: -83.65, pop: 40000 }
  ],
  roads: ['I-75', 'US 6', 'State Route 25', 'State Route 199'],

  words: {
    street: ['Main Street', 'Wooster Street', 'Mercer Road', 'Thurstin Avenue', 'Poe Road', 'Napoleon Road'],
    water: ['the Portage River'],
    hood: ['Fourth Street', 'Summit Street', 'East Wooster', 'Haskins Road'],
    thing: ['porch', 'basement', 'church side door', 'festival lanyard', 'grain elevator', 'drainage ditch'],
    weather: ['lake-effect snow', 'spring mud', 'humid night']
  },

  events: [
    { id: 'BOWLING_GREEN_OH_SIDE_DOOR', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['HALL'] },
      telegraph: 'The church hall is yours until ten, and the opener has a habit of running long.',
      title: 'Out by ten',
      body: 'The pastor is waiting by the side door with the keys, and the opener is still on their ninth song. The hall lets heavy bills in on one rule, and the rule is the clock.',
      options: [
        { id: 'CUT', label: 'Cut the last band down to a short set', likely: 'Everyone plays, and the headliner is mad.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The last band got twenty minutes and a thank-you, and you were out of the building at five to ten.' },
        { id: 'EARLY', label: 'Start an hour earlier', likely: 'A short evening, and school-night kids can make it.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'You opened early and the hall was loud by seven, so everyone got a full set and a ride home.' },
        { id: 'ACCEPT', label: 'Let it run and talk to the pastor', likely: 'The hall may not take the next bill.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }, { op: 'ROOM_PRESSURE', d: 10 }],
          result: 'The set ran ten minutes past, and the pastor was nice about it in a way that meant next time.' }
      ] },

    { id: 'BOWLING_GREEN_OH_MOVE_IN', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'holiday', months: [8] },
      telegraph: 'Move-in week has every rental on the west side stuffed with boxes and parents.',
      title: 'The floor is full',
      body: 'A touring band was going to sleep on a floor near campus. The floor is taken by a freshman and a freshman\'s family, and the van has nowhere to park.',
      options: [
        { id: 'YES', label: 'Put them up in your own place', likely: 'A crowded night, but they play better for it.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'Four people slept in your front room, and the set was loose and happy.' },
        { id: 'NO', label: 'Tell them to find a motel by the interstate', likely: 'They play tired and leave early.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'They left for a motel on the highway as soon as the set ended, and the room felt the loss.' }
      ] },

    { id: 'BOWLING_GREEN_OH_I75_SNOW', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2, 3] },
      telegraph: 'A Toledo band is driving down, and a snow band is sitting right on the interstate.',
      title: 'The snow on the interstate',
      body: 'The lake-effect band came across the highway an hour before the show, and the band from Toledo is crawling behind a plow. The bill has two bands in the room and one on the road.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and wait for them', likely: 'A late start, and the crowd stays warm.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at nine with ice on the mirrors, and nobody had left.' },
        { id: 'SHORT', label: 'Run the short bill and play on', likely: 'A thinner night, and the ones who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'Two bands played long, loose sets to a half-full room, and the snow piled up outside.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the roads were clear for the people who could make it.' }
      ] }
  ]
});
