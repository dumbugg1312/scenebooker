SB.Cities.register('carbondale-il', {
  v: 1,
  slug: 'carbondale-il',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['southern illinois university', 'southern illinois university carbondale', 'siu', 'siuc', 'saluki', 'salukis', 'daily egyptian', 'the southern illinoisan',
           'southern illinoisan', 'wsiu', 'wdbx', 'shawnee national forest', 'giant city state park', 'crab orchard lake', 'crab orchard',
           'crab orchard national wildlife refuge', 'lake kinkaid', 'kinkaid lake', 'john a. logan college', 'shawnee community college',
           'carbondale community high school', 'carbondale civic center', 'carbondale town square', 'big muddy film festival', 'southern illinois music festival',
           'carbondale lights fantastic parade', 'carbondale brew fest', 'big muddy river', 'big muddy', 'murphysboro apple festival', 'apple festival',
           'du quoin state fair', 'memorial hospital of carbondale', 'st. louis post-dispatch', 'southeast missouri state university', 'semo',
           'southeast missourian', 'southeast arrow', 'punktoberfest', 'bandsintown', 'songkick', 'enjoyillinois', 'eventbrite', 'amtrak',
           'union pacific', 'canadian national', 'st. louis cardinals', 'halloween riot', 'mardi gras on the strip', 'polar bear'],
  blocklist: ['southern illinois university*', 'daily egyptian*', 'southern illinoisan*', 'shawnee national forest*', 'crab orchard*', 'big muddy*', 'semo*'],

  blurb: ['A university town in the far south of Illinois, with old rentals, basements near campus and a punk house older than most of the bands who play it.',
          'Shows run on semester time. Rent is cheap, summers are empty, and everything else is hours of driving away.'],
  hard: 'Students leave in May, and no bar will take all ages.',
  region: 'southern Illinois',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'St. Louis', state: 'MO', lat: 38.63, lon: -90.20 },
    { name: 'Memphis', state: 'TN', lat: 35.15, lon: -90.05 },
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 },
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Carbondale' },
    { id: 'murphysboro', kind: 'FEEDER', name: 'Murphysboro', minutes: 15, bearing: 280, scene: 120, note: 'The county seat on the river bottoms, with a courthouse square and a brewery that books bands. Its bands play Carbondale.', rooms: [
      { id: 'river-brewery', kind: 'BAR', hood: 'murphysboro-hood', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1380, ac: true, following: .3, sketch: 5,
        standing: [50, 65, 65], note: 'A brewery stage on the north side of the county seat. Roots and rock mostly, and the taproom hours rule.' }
    ] },
    { id: 'carterville', kind: 'FEEDER', name: 'Carterville', minutes: 15, bearing: 100, note: 'A bedroom town on the way to the big lake. High-schoolers drive in.' },
    { id: 'herrin', kind: 'FEEDER', name: 'Herrin', minutes: 20, bearing: 95, scene: 90, note: 'An old coal town with bar stages for local bands and a lounge that books heavy bills.', rooms: [
      { id: 'coal-lounge', kind: 'CLUB', hood: 'herrin-hood', cap: 200, houseCosts: 100, split: .8, pa: .8, ages: ['A21'], curfew: 1500, ac: true, following: .4, sketch: 15,
        standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A lounge in a coal town that does heavy bills, stoner and doom. The season is short.' }
    ] },
    { id: 'marion', kind: 'FEEDER', name: 'Marion', minutes: 25, bearing: 105, note: 'The region\'s retail town on the interstate. Bar stages, mostly cover and country-leaning.' },
    { id: 'du-quoin', kind: 'FEEDER', name: 'Du Quoin', minutes: 30, bearing: 15, note: 'A fairground town to the north. Kids drive in on weekends.' },
    { id: 'anna', kind: 'FEEDER', name: 'Anna and Jonesboro', minutes: 25, bearing: 190, note: 'Small towns to the south. A few kids and no rooms.' },
    { id: 'cape-girardeau', kind: 'PEER', name: 'Cape Girardeau', state: 'MO', minutes: 65, bearing: 215, note: 'Across the big river. A small promoter group puts rock, punk and metal on bar stages.' },
    { id: 'paducah', kind: 'PEER', name: 'Paducah', state: 'KY', minutes: 80, bearing: 145, note: 'A river town with a small scene of its own.' },
    { id: 'evansville', kind: 'PEER', name: 'Evansville', state: 'IN', minutes: 150, bearing: 85, slug: 'evansville-in', note: 'The nearest bigger town to the east, across two state lines.' }
  ],

  hoods: [
    { id: 'strip', name: 'the Strip', route: 'downtown', note: 'The blocks along the tracks downtown: bars with stages, an old depot, and where the Friday crowd walks. A freight train can cut it in half.' },
    { id: 'near-campus', name: 'the campus rentals', route: 'campus', note: 'Student rentals and old two-story houses east of the main avenue. Many have basements, and this is where most houses host.' },
    { id: 'west-side', name: 'the old west side', route: 'old-side', note: 'Older frame-house streets west of downtown. Students and families mixed, cheap basements, and long-time neighbors who call.' },
    { id: 'northeast', name: 'the northeast side', route: 'old-side', note: 'A long-established neighborhood of small houses, churches and a community center. Not a party district.' },
    { id: 'south-side', name: 'the south road', route: 'work-side', note: 'Strip lots, motels, storage units and a few old shops. Where a band rents a practice room.' },
    { id: 'lake-road', name: 'the lake road', route: 'campus', note: 'Newer apartments and subdivisions toward the university lake. Quiet, and the noise gets reported.' },
    { id: 'east-plaza', name: 'the east plaza', route: 'work-side', note: 'Shopping and chain restaurants on the highway toward Carterville. Kids from further out come in here.' },
    { id: 'murphysboro-hood', name: 'Murphysboro', route: 'town:murphysboro', note: 'The county seat west on the river bottoms. A brewery stage and a revived outdoor stage; bands come both ways.' },
    { id: 'herrin-hood', name: 'Herrin', route: 'town:herrin', note: 'The coal town east. A lounge here books stoner and doom nights.' }
  ],

  rooms: [
    { id: 'campus-basement', kind: 'HOUSE', hood: 'near-campus', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A concrete basement near the university, open most weeks. The walls are covered in posters, nobody profits, and it weeps in spring rain.' },
    { id: 'west-side-basement', kind: 'HOUSE', hood: 'west-side', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 55, note: 'A basement and a backyard on the older streets. A bonfire and food after, and one long-time neighbor who calls early.' },
    { id: 'flagship-basement', kind: 'HOUSE', hood: 'near-campus', cap: 70, hostCut: 0, pa: .5, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [75, 60, 45],
      pressure: 50, note: 'The big one that draws the biggest crowds and hosts art too. The fire exits and the landlord\'s lease are the worry.' },
    { id: 'old-punk-house', kind: 'HOUSE', hood: 'near-campus', cap: 40, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [75, 55, 40],
      pressure: 35, note: 'A basement with shows since the eighties, about monthly, booked by message. Nothing threatens it but age and its own house rules.' },
    { id: 'hangar-bar', kind: 'BAR', hood: 'strip', cap: 200, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], pressure: 50, note: 'A bar in a rebuilt hangar with a patio and a big stage. Thursday is a punk bill with four locals, and a pit all night. It once shut for two years.' },
    { id: 'dive-bar', kind: 'BAR', hood: 'strip', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 75], note: 'An old dive with a corner stage and live music. It runs on drink sales, so the band is the side dish.' },
    { id: 'strip-bar', kind: 'BAR', hood: 'strip', cap: 120, soundFee: 40, pa: .5, ages: ['A21'], curfew: 1440, ac: true, following: .2, sketch: 10,
      standing: [45, 65, 70], note: 'A smaller bar on the Strip that takes the odd garage band. Hard on anyone under twenty-one.' }
  ],

  contacts: ['evansville-in', 'st-louis', 'memphis', 'nashville', 'champaign-il'],

  calendar: [
    { id: 'fall-term', label: 'the fall term starts', tag: 'graduation', month: 8, weeks: [3, 4], dows: [3, 4, 5, 6], can: [1.05, 1.10, 1.08], hoods: ['near-campus', 'strip'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.88, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [5], can: [.88, .95, .95] },
    { id: 'spring-break', label: 'spring break', tag: 'holiday', month: 3, week: 2, dows: [3, 4, 5, 6], can: [.72, .70, .70], hoods: ['near-campus'], elsewhere: [.9, .88, .88] },
    { id: 'beer-weekend', label: 'the downtown beer and food weekend', tag: 'festival', month: 5, week: 1, dows: [4, 5], can: [.90, .85, .85], hoods: ['strip'], elsewhere: [1, .97, .97] },
    { id: 'concert-series', label: 'the late-summer concert series', tag: 'festival', month: 9, weeks: [1, 3], dows: [4], can: [.92, .90, .92], hoods: ['strip'], elsewhere: [1, 1, 1] },
    { id: 'holiday-parade', label: 'the December holiday parade', tag: 'parade', month: 12, week: 1, dows: [5], can: [.85, .85, .85], hoods: ['strip'], elsewhere: [.97, .97, .97] },
    { id: 'december-commencement', label: 'December commencement', tag: 'graduation', month: 12, week: 2, dows: [4, 5, 6], can: [.80, .75, .75] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'St. Louis', state: 'MO', lat: 38.63, lon: -90.20, pop: 2800000 },
    { name: 'Memphis', state: 'TN', lat: 35.15, lon: -90.05, pop: 1340000 },
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78, pop: 2200000 },
    { name: 'Paducah', state: 'KY', lat: 37.08, lon: -88.60, pop: 60000 }
  ],
  roads: ['I-57', 'US 51', 'Route 13', 'Route 127', 'I-64'],

  words: {
    street: ['Illinois Avenue', 'Grand Avenue', 'Main Street', 'Walnut Street', 'Mill Street', 'Wall Street'],
    water: ['the university lake', 'the river bottoms', 'the Mississippi', 'the big lake'],
    hood: ['the Strip', 'the old west side', 'the northeast side', 'Murphysboro', 'Carterville', 'Herrin', 'Marion'],
    thing: ['basement', 'bonfire', 'freight train', 'strip', 'porch banner', 'no-bikes sign', 'tornado siren'],
    weather: ['ice storm', 'tornado watch', 'heat index']
  },

  events: [
    { id: 'CARBONDALE_IL_FREIGHT_TRAIN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'A freight line cuts the walk from the Strip to the basements, and nobody can say when the trains run.',
      title: 'The train stops the walk',
      body: 'A long freight has stopped across the crossing at eleven, and half the crowd is on the wrong side of it. The opener\'s van is behind the cars with the amp.',
      options: [
        { id: 'WAIT', label: 'Hold the set and wait for it to clear', likely: 'A late start and a restless room.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'The train crawled off after forty minutes, and the room filled back up and stayed.' },
        { id: 'GO', label: 'Start with whoever is already here', likely: 'A thin first set, but it keeps moving.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The first band played to the front row while the rest climbed over the tracks.' }
      ] },

    { id: 'CARBONDALE_IL_TORNADO_WATCH', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 2], months: [3, 4, 5, 6] },
      telegraph: 'There is a tornado watch for the county and the sky to the west is green.',
      title: 'The whole bill goes downstairs',
      body: 'The siren is going and the radio says to take cover. A concrete basement is the safest place in town, and it is already full of people from the porch.',
      options: [
        { id: 'BASEMENT', label: 'Move the bill to a basement', likely: 'It\'s smaller and louder, and everyone is safe.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'The bill played at the foot of the stairs while the storm went over, and nobody wanted to leave.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the ones who could still come did.' },
        { id: 'ACCEPT', label: 'Run it and watch the sky', likely: 'People keep one eye on their phones.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Half the list stayed home to watch the radar, and the rest never took off their shoes.' }
      ] },

    { id: 'CARBONDALE_IL_MOVE_OUT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 5], months: [5] },
      telegraph: 'It is move-out week, and half the band that plays the house is graduating.',
      title: 'The last show before the leases end',
      body: 'A band that has played the basement for four years is leaving town with the cap and gown. Everyone who ever saw them knows it is the last one.',
      options: [
        { id: 'PACK', label: 'Make it a real send-off', likely: 'The room fills with old faces.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.2 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'People who had graduated drove in, and the basement sang every word.' },
        { id: 'NORMAL', label: 'Run it like any other night', likely: 'A good night, but a quiet one.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'It was a good show, and the last chord rang out in the cinder-block walls.' }
      ] }
  ]
});
