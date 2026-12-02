SB.Cities.register('tempe-az', {
  v: 1,
  slug: 'tempe-az',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['arizona state university', 'asu', 'state press', 'phoenix new times', 'new times', 'sun devils', 'sun devil stadium', 'sun devil',
           'tempe town lake', 'tempe beach park', 'tempe marketplace', 'tempe center for the arts', 'tempe tardeada', 'four peaks oktoberfest',
           'tempe fall festival of the arts', 'innings festival', 'tempe noise takeover', 'mess fest', 'arizona punk festival', 'punk in the park',
           'punk rock christmas', 'wild horse pass', 'sky harbor', 'phoenix sky harbor', 'salt river project', 'valley metro', 'maricopa county',
           'tempe police', 'tempe city council', 'one n ten', 'arizona republic', 'azcentral', 'ktar', 'azfamily', 'bandsintown',
           'mill avenue', 'desert botanical garden', 'arizona cardinals', 'phoenix suns', 'arizona diamondbacks', 'phoenix mercury', 'kexp', 'kjzz',
           'circle k', 'waffle house', 'in-n-out', 'fry\'s', 'tempe diablo stadium', 'big surf', 'the 101', 'ghost ranch'],
  blocklist: ['phoenix new times*', 'state press*', 'sun devil*', 'tempe town lake*', 'mill avenue*', 'four peaks*', 'innings*'],

  blurb: ['A campus town of rental houses, carports and a south-side strip of dive bars. The scene lives in houses and moves with the lease year.',
          'Summer empties it, the landlord has the last word, and the all-ages halls are in the next town over.'],
  hard: 'Heat, rent and a lease year that empties the houses.',
  region: 'the Valley',
  houseType: 'CARPORT',
  whereGo: [
    { name: 'Phoenix', state: 'AZ', lat: 33.45, lon: -112.07 },
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24 },
    { name: 'San Diego', state: 'CA', lat: 32.72, lon: -117.16 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Tempe' },
    { id: 'scottsdale', kind: 'FEEDER', name: 'Scottsdale', minutes: 15, bearing: 25, scene: 60, note: 'Bars and money. Few punk rooms, but a few kids with a car.' },
    { id: 'mesa', kind: 'FEEDER', name: 'Mesa', minutes: 15, bearing: 100, scene: 140, note: 'An old downtown with a below-street room and a historic stage. Real hardcore history, and kids come both ways.', lean: ['hardcore'], rooms: [
      { id: 'mesa-cellar', kind: 'DIY', hood: 'mesa-hood', cap: 150, rent: 70, pa: .5, curfew: 1350, ac: true, outdoor: false, sketch: 35, standing: [60, 60, 45],
        pressure: 55, needs: ['VOUCH'], note: 'A below-street room under an old downtown building, with decades of flyers on the walls. The building owner decides how long it lasts.' },
      { id: 'mesa-theater', kind: 'CLUB', hood: 'mesa-hood', cap: 700, houseCosts: 200, split: .8, pa: .9, ages: ['A18'], curfew: 1380, ac: true, following: .5, sketch: 10,
        standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'A historic theater on Main Street, the Valley\'s punk stage. It wants a name and a month\'s notice.' }
    ] },
    { id: 'phoenix-downtown', kind: 'FEEDER', name: 'downtown Phoenix', minutes: 20, bearing: 295, scene: 200, note: 'The other pole of the Valley scene. Its all-ages halls open and close with the rent.' },
    { id: 'chandler', kind: 'FEEDER', name: 'Chandler', minutes: 20, bearing: 150, scene: 70, note: 'Suburban, with a few brewery stages. Some bands, few kids on a weeknight.', rooms: [
      { id: 'chandler-patio', kind: 'BAR', hood: 'chandler-hood', cap: 100, soundFee: 30, pa: .5, ages: ['ALL'], curfew: 1320, ac: false, outdoor: true, following: .2, sketch: 10,
        standing: [55, 65, 65], note: 'A brewery garden with a patio stage and a monthly all-ages night. The weather decides it, and from June on nobody sits outside.' }
    ] },
    { id: 'gilbert', kind: 'FEEDER', name: 'Gilbert', minutes: 25, bearing: 115, scene: 60, note: 'Suburban sprawl. The one punk-friendly bar closed, so the kids drive in.' },
    { id: 'tucson', kind: 'PEER', name: 'Tucson', minutes: 110, bearing: 140, slug: 'tucson', note: 'An older, smaller DIY scene down I-10, and a touring stop on the way to the east.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Tempe', route: 'downtown', note: 'The bar strip by campus: a big theater, stages with 21+ doors and a few 18+ nights.' },
    { id: 'old-tempe', name: 'Old Tempe and Maple-Ash', route: 'old-side', note: 'Small mid-century houses and cheap rentals just west of campus. The classic house-show blocks, and every landlord knows it.' },
    { id: 'southern', name: 'Southern and Rural', route: 'work-side', note: 'A strip-mall corridor of dive bars, tire shops and cheap units. Bar stages and a rehearsal-room venue.' },
    { id: 'south-tempe', name: 'South Tempe', route: 'campus', note: 'Ranch-house grids with garages and carports. Families, and a few drummers\' houses.' },
    { id: 'alameda', name: 'Alameda and Hohokam', route: 'work-side', note: 'Industrial units by the freeway: rehearsal rooms and warehouses, and nobody sleeping nearby.' },
    { id: 'apache', name: 'Apache Boulevard', route: 'old-side', note: 'An old motel and apartment strip by the train line. Cheap rooms and loud neighbors.' },
    { id: 'papago', name: 'the Papago side', route: 'work-side', note: 'Rocky buttes and a park. Quiet at night, and nobody lives close.' },
    { id: 'mesa-hood', name: 'downtown Mesa', route: 'town:mesa', note: 'An old main street with a below-street room and a historic theater. A short drive, and the same faces.' },
    { id: 'chandler-hood', name: 'Chandler', route: 'town:chandler', note: 'Suburban strip centers with a brewery patio. A few bands and a lot of parking.' }
  ],

  rooms: [
    { id: 'old-tempe-house', kind: 'HOUSE', hood: 'old-tempe', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A rental west of campus with a living-room set. The landlord, the lease year and the noise calls are all one knock away.' },
    { id: 'south-tempe-garage', kind: 'HOUSE', hood: 'south-tempe', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 45],
      pressure: 50, note: 'A ranch-house garage and carport run by a local drummer. The neighbors and the lease decide, and it is an oven by June.' },
    { id: 'rehearsal-room', kind: 'DIY', hood: 'southern', cap: 150, rent: 80, deposit: 0, pa: .6, curfew: 1320, ac: true, outdoor: false, sketch: 40, standing: [55, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'An all-ages practice-room venue on the south side. The lease terms and the fire inspector are the risk, and it is out by ten.' },
    { id: 'southern-bar', kind: 'BAR', hood: 'southern', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], pressure: 50, note: 'The long-running dive bar of the south side. Punk, metal and tribute nights, and the owner\'s patience is the limit.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A bar near campus that welcomes local punk bands. Drinks come first, and half the students cannot get in.' },
    { id: 'theater-club', kind: 'CLUB', hood: 'downtown', cap: 800, houseCosts: 250, split: .8, pa: .9, ages: ['A18'], curfew: 1380, ac: true, following: .6, sketch: 10,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 45, needs: ['FULL_BILL'], note: 'The big theater on the strip, with metal and rock bills. A step up that wants touring names.' }
  ],

  contacts: ['phoenix', 'tucson', 'flagstaff-az', 'san-diego'],

  calendar: [
    { id: 'spring-training-fest', label: 'the spring training music weekend', tag: 'festival', month: 3, weeks: [2, 3], dows: [5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'spring-break', label: 'spring break', tag: 'holiday', month: 3, week: 2, dows: [3, 4, 5, 6], can: [.75, .90, .95] },
    { id: 'beer-fest', label: 'the beer festival', tag: 'festival', month: 10, week: 3, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'homecoming', label: 'homecoming weekend', tag: 'game', month: 11, week: 3, dows: [4, 5], can: [.85, .92, .95], hoods: ['downtown', 'old-tempe'], elsewhere: [.97, .97, .97] },
    { id: 'arts-fair', label: 'the December arts fair', tag: 'fair', month: 12, week: 1, dows: [4, 5, 6], can: [.90, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'finals', label: 'finals week', tag: 'graduation', month: 12, week: 2, dows: [3, 4, 5, 6], can: [.70, .92, .97] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [2, 4], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Phoenix', state: 'AZ', lat: 33.45, lon: -112.07, pop: 5000000 },
    { name: 'Tucson', state: 'AZ', lat: 32.22, lon: -110.97, pop: 1000000 },
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24, pop: 12900000 },
    { name: 'Flagstaff', state: 'AZ', lat: 35.2, lon: -111.65, pop: 145000 }
  ],
  roads: ['I-10', 'US 60', 'Loop 101', 'Loop 202', 'Rural Road', 'Southern Avenue'],

  words: {
    street: ['Southern Avenue', 'Rural Road', 'Apache Boulevard', 'University Drive', 'Rio Salado Parkway', 'McClintock Drive', 'Priest Drive'],
    water: ['the river bed', 'the Salt', 'the canal', 'the town lake'],
    hood: ['Maple-Ash', 'Alameda', 'Hohokam', 'Kiwanis', 'Papago', 'Lakeshore', 'Old Tempe', 'Apache'],
    thing: ['swamp cooler', 'carport', 'monsoon', 'dust storm', 'tire shop', 'hose bib', 'ramada', 'last train', 'light bill'],
    weather: ['monsoon', 'dust storm', '114 degrees']
  },

  events: [
    { id: 'TEMPE_AZ_MONSOON_POWER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [7, 8, 9] },
      telegraph: 'A monsoon wall is coming over the south mountains and the power is already flickering.',
      title: 'The monsoon takes the power',
      body: 'The storm hit an hour before doors and the lights are out across old Tempe. A garage in south Tempe has a generator and a drummer who says come over.',
      options: [
        { id: 'GARAGE', label: 'Move the whole bill to the south Tempe garage', likely: 'Smaller, hotter and louder, and the power holds.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'The garage door went up, the generator hummed, and the crowd squeezed in with the rain on the slab.' },
        { id: 'WAIT', label: 'Hold the doors until the lights come back', likely: 'A late start, and some people go home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The power came back around ten, so you started late, and the die-hards stayed.' },
        { id: 'ACCEPT', label: 'Play it dark and acoustic', likely: 'Thin, but nobody calls.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was one flashlight and a borrowed guitar, and half the list went home early.' }
      ] },

    { id: 'TEMPE_AZ_SUMMER_LULL', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [6, 7, 8] },
      telegraph: 'The bar stage went dark for the summer and the carport thermometer says 114.',
      title: 'Too hot to stand outside',
      body: 'The students are gone, the bar has shut its stage until September, and the carport is still 114 degrees at nine at night.',
      options: [
        { id: 'LATE', label: 'Push doors to midnight and play after the heat breaks', likely: 'A late crowd, and the neighbors are asleep.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The heat let go a little after midnight, and the ones who waited got a loose, sweaty set.' },
        { id: 'ACCEPT', label: 'Run it as planned with fans and ice', likely: 'People come in and out all night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The crowd kept going out to the car for the air conditioning, and the room never filled.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could make it came.' }
      ] },

    { id: 'TEMPE_AZ_FINALS_LOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [5, 12] },
      telegraph: 'Finals are over, the house is half packed, and the landlord was seen on the porch.',
      title: 'The landlord changes the lock',
      body: 'The roommates moved out this week and your host is the last one left. The landlord left a note on the door about the lease and the show tonight.',
      options: [
        { id: 'MOVE', label: 'Move the bill to another house', likely: 'Smaller, and a scramble.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'A friend two blocks over took the bill, and the show happened in a smaller front room.' },
        { id: 'QUIET', label: 'Keep it low and finish early', likely: 'A short set, and no one at the door.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'You kept the amps low and finished before the landlord drove by.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The note is not a joke.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The landlord came by during the second band, and the host said it was the last one.' }
      ] },

    { id: 'TEMPE_AZ_LAST_TRAIN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'Half the kids on the list rely on the last train, and it leaves before the headliner.',
      title: 'The last train',
      body: 'The kids without cars have to be on the platform before the last train leaves, which is long before the headliner would go on.',
      options: [
        { id: 'EARLY', label: 'Flip the bill so the headliner goes on early', likely: 'Everyone sees the set, and the late bands play to fewer.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The headliner played second, and the kids ran for the platform with their ears ringing.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The kids leave mid-set.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'A wave of kids left to catch the last train, and the headliner played to the grown-ups.' }
      ] }
  ]
});
