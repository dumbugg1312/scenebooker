SB.Cities.register('ames-ia', {
  v: 1,
  slug: 'ames-ia',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['iowa state university', 'iowa state', 'isu', 'cyclones', 'jack trice stadium', 'jack trice', 'hilton coliseum', 'iowa state daily', 'ames tribune',
           'ames365', 'ames247', 'krui', 'ksto', 'discover ames', 'maximum ames', '515 day', 'reiman gardens', 'memorial union', 'm-shop',
           'iowa state fair', 'des moines register', 'little village', 'iowa public radio', 'ames alliance', 'ames main street', 'ames chamber',
           'mary greeley', 'unitypoint', 'vamc', 'iowa department of transportation', 'veishea', 'ames city council', 'story county',
           'cy-hawk', 'cyhawk', 'hawkeyes', 'university of iowa', 'drake university', 'drake relays', 'iowa state center', 'stephens auditorium',
           'amtrak', 'waffle house', 'hy-vee', 'casey\'s', 'iowa caucus', 'iowa corn growers', 'iowa speedway', 'ames raceway', 'des moines area community college',
           'hoover presidential', 'ioc', 'bandsintown', 'reverbnation', 'songkick', 'facebook events'],
  blocklist: ['iowa state*', 'jack trice*', 'hilton coliseum*', 'reiman*', 'little village*', 'veishea*', 'hy-vee*', 'ames365*'],

  blurb: ['A college town on the Skunk River floodplain in central Iowa, thirty miles north of Des Moines, in corn and soybean country. The school is the town, and the crowd turns over every four years.',
          'A few small rooms near campus and Main Street hold the scene. Bills lean garage and indie, with punk the loud corner and the heavy stuff driving south.'],
  hard: 'Half the crowd graduates every spring and the rooms rest on volunteers.',
  region: 'the Midwest',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Des Moines', state: 'IA', lat: 41.59, lon: -93.62 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 },
    { name: 'Omaha', state: 'NE', lat: 41.26, lon: -95.93 },
    { name: 'Kansas City', state: 'MO', lat: 39.10, lon: -94.58 },
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Ames' },
    { id: 'nevada', kind: 'FEEDER', name: 'Nevada', minutes: 10, bearing: 95, note: 'A small county seat to the east. Kids ride in for school; bands almost never.' },
    { id: 'gilbert', kind: 'FEEDER', name: 'Gilbert', minutes: 10, bearing: 5, note: 'A bedroom town of subdivisions and farmland. A few kids with cars.' },
    { id: 'story-city', kind: 'FEEDER', name: 'Story City', minutes: 15, bearing: 355, note: 'A farm town on the interstate. One or two kids.' },
    { id: 'huxley', kind: 'FEEDER', name: 'Huxley', minutes: 15, bearing: 185, note: 'A commuter suburb south on the highway. Its kids come up for school.' },
    { id: 'boone', kind: 'FEEDER', name: 'Boone', minutes: 20, bearing: 280, note: 'A railroad-and-ballroom town west on the highway. Its old event hall books rock bands now and then.', scene: 60, rooms: [
      { id: 'boone-hall', kind: 'HALL', hood: 'boone-hood', cap: 500, rent: 250, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 10, standing: [50, 60, 60],
      owner: 'HALL_MANAGER', note: 'An old ballroom hall in a railroad town. Big and empty for most bills, and the rent is the whole problem.' }
    ] },
    { id: 'ankeny', kind: 'FEEDER', name: 'Ankeny', minutes: 25, bearing: 165, note: 'A big Des Moines suburb with its own punk-leaning bills. Its kids drive north for Ames.' },
    { id: 'des-moines', kind: 'FEEDER', name: 'Des Moines', state: 'IA', minutes: 40, bearing: 170, note: 'The state capital forty minutes south on I-35. The all-ages club, the house shows and the big rooms are here.', scene: 300, rooms: [
      { id: 'dm-club', kind: 'CLUB', hood: 'des-moines-hood', cap: 300, houseCosts: 120, split: .8, pa: .8, ages: ['ALL'], curfew: 1380, ac: true, following: .5, sketch: 10,
      standing: [55, 65, 65], owner: 'TALENT_BUYER', notice: 28, note: 'The long-running all-ages club forty minutes south. It is the one room, so it is booked solid.' },
      { id: 'dm-house', kind: 'HOUSE', hood: 'des-moines-hood', cap: 80, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
      pressure: 50, note: 'A house in the capital that hosts bills across every genre. The neighbors are the clock.' }
    ] },
    { id: 'marshalltown', kind: 'PEER', name: 'Marshalltown', minutes: 55, bearing: 105, note: 'A small town east on US 30, known for a melodic hardcore band that carried the state\'s name.' },
    { id: 'cedar-falls', kind: 'PEER', name: 'Cedar Falls', minutes: 100, bearing: 55, note: 'A college-town cousin on the other side of the state.' },
    { id: 'iowa-city', kind: 'PEER', name: 'Iowa City', state: 'IA', minutes: 130, bearing: 105, slug: 'iowa-city-ia', note: 'A much bigger scene, with houses and an all-ages hardcore weekend.' }
  ],

  hoods: [
    { id: 'campustown', name: 'Campustown', route: 'campus', note: 'The strip of bars, pizza and tattoo shops just south of campus on Lincoln Way. Most stages and most late nights live here.' },
    { id: 'downtown', name: 'downtown Ames', route: 'downtown', note: 'Brick storefronts, a brewery-and-bar strip and a Saturday farmers market. A few small stages and art rooms.' },
    { id: 'old-ames', name: 'Old Ames', route: 'old-side', note: 'Older frame houses split into student rentals, with basements and porches. Where a house room starts.' },
    { id: 'west-ames', name: 'West Ames', route: 'work-side', note: 'Chain bars, strip malls, apartments and highway motels. The quiet-hour calls come from here.' },
    { id: 'south-duff', name: 'South Duff', route: 'work-side', note: 'The old highway strip with auto lots, cheap storefronts and warehouse units along the railroad.' },
    { id: 'suburbs', name: 'Somerset and the apartment blocks', route: 'campus', note: 'New subdivisions where families and faculty live, and big apartment complexes with parties. No rooms, loud complaints.' },
    { id: 'river-bottoms', name: 'the river bottoms', route: 'old-side', note: 'River parks and a few warehouse lots by the water, used for summer benefit bills.' },
    { id: 'boone-hood', name: 'Boone', route: 'town:boone', note: 'The railroad town west on the highway. An old ballroom hall that rents out to rock bands.' },
    { id: 'des-moines-hood', name: 'Des Moines', route: 'town:des-moines', note: 'The capital forty minutes south. The one long-running all-ages club for punk, and a house or two.' }
  ],

  rooms: [
    { id: 'old-ames-basement', kind: 'HOUSE', hood: 'old-ames', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A student basement in an old frame house, a five-dollar door and a stack of cords by the washer. The lease turns over every spring.' },
    { id: 'campus-rental', kind: 'HOUSE', hood: 'campustown', cap: 40, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 55, note: 'A rental living room near campus with the couches stacked. Packed in term, and the neighbors know your face.' },
    { id: 'allages-space', kind: 'DIY', hood: 'campustown', cap: 150, rent: 60, deposit: 0, pa: .5, curfew: 1350, ac: true, sketch: 10, standing: [60, 60, 65],
      ages: ['ALL'], pressure: 40, note: 'A volunteer-run all-ages room on the strip, with local and touring bills. It runs on a few tired people and the rent.' },
    { id: 'main-street-storefront', kind: 'DIY', hood: 'downtown', cap: 100, rent: 70, deposit: 0, pa: .5, curfew: 1320, ac: true, sketch: 15, standing: [55, 60, 55],
      ages: ['ALL'], pressure: 40, note: 'An art storefront on Main Street with a small stage. It is a business first, so it stays quiet and early.' },
    { id: 'metal-bar', kind: 'BAR', hood: 'campustown', cap: 250, soundFee: 60, pa: .7, ages: ['A18', 'A21'], matinee: true, curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], pressure: 45, note: 'A bar with a stage that runs a monthly metal night. The fire marshal\'s limit is the number that matters.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], pressure: 50, note: 'A Main Street bar with a back-room stage for punk and horror-rock bills. The people in the lofts upstairs call about noise.' },
    { id: 'campustown-club', kind: 'CLUB', hood: 'campustown', cap: 350, houseCosts: 150, split: .8, pa: .9, ages: ['A18'], curfew: 1380, ac: true, following: .5, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A mid-size club at the edge of campus. Football weekends and the school\'s own booking come first.' },
    { id: 'campus-hall', kind: 'HALL', hood: 'campustown', cap: 400, rent: 200, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 5, standing: [55, 60, 65],
      owner: 'HALL_MANAGER', note: 'A student-union ballroom booked through a student board and a box office. Ticketed, all ages, and out by half past ten.' }
  ],

  contacts: ['des-moines-ia', 'iowa-city-ia', 'omaha', 'minneapolis', 'cedar-rapids-ia'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4, 5], can: [.88, .90, .92] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4, 5], can: [.88, .90, .92] },
    { id: 'move-in', label: 'move-in weeks', tag: 'movein', month: 8, weeks: [3, 4], dows: [3, 4, 5, 6], can: [1.10, 1, 1] },
    { id: 'local-fest', label: 'the local music festival', tag: 'festival', month: 9, weeks: [3, 4], dows: [4, 5, 6], can: [1.05, 1, 1], hoods: ['downtown', 'campustown'], elsewhere: [.95, .95, .97] },
    { id: 'thanksgiving-break', label: 'Thanksgiving break', tag: 'holiday', month: 11, week: 4, dows: [3, 4, 5, 6], can: [.70, .85, .90] },
    { id: 'finals-dec', label: 'finals and fall graduation', tag: 'graduation', month: 12, weeks: [2, 3], dows: [3, 4, 5], can: [.75, .88, .95] },
    { id: 'spring-break', label: 'spring break', tag: 'springbreak', month: 3, week: 3, dows: [0, 1, 2, 3, 4, 5, 6], can: [.85, .90, .95] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, week: 3, dows: [4, 5, 6], can: [.60, .85, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1440 },

  points: [
    { name: 'Des Moines', state: 'IA', lat: 41.59, lon: -93.62, pop: 215000 },
    { name: 'Omaha', state: 'NE', lat: 41.26, lon: -95.93, pop: 970000 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27, pop: 3600000 },
    { name: 'Kansas City', state: 'MO', lat: 39.10, lon: -94.58, pop: 2200000 }
  ],
  roads: ['I-35', 'US 30', 'Lincoln Way', 'Duff Avenue', 'Highway 69'],

  words: {
    street: ['Lincoln Way', 'Duff Avenue', 'Grand Avenue', 'Mortensen Road', 'Hyland Avenue', 'Main Street'],
    water: ['the Skunk River', 'the river bottoms', 'the creek'],
    hood: ['Campustown', 'Old Ames', 'West Ames', 'South Duff', 'Somerset', 'Northridge', 'Nevada', 'Gilbert', 'Huxley'],
    thing: ['cornfield', 'campustown', 'interstate', 'snowbank', 'basement', 'dryer', 'bike rack', 'pizza box', 'engineering major', 'grain truck'],
    weather: ['wind off the fields', 'blizzard', 'tornado watch']
  },

  events: [
    { id: 'AMES_IA_GAME_HOTELS', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game is on Saturday, and every hotel from here to Des Moines is booked.',
      title: 'The football weekend takes the town',
      body: 'Your touring band has no room to sleep, the van has to park four blocks from the door, and half of Campustown is in school colors and gone by dark.',
      options: [
        { id: 'LATE', label: 'Push doors back until the crowd thins', likely: 'The ones who want a night out show up late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened an hour late, and the crowd came in from the tailgates, loud and happy.' },
        { id: 'FLOORS', label: 'Find the band floors to sleep on and run it as planned', likely: 'It costs you an evening of calls.',
          effects: [{ op: 'HOURS', d: -2, when: 'TODAY' }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'Three couches and a basement floor later, the band made it to the stage.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'The casual crowd is at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd stayed with the game, and the regulars came.' }
      ] },

    { id: 'AMES_IA_I35_BLIZZARD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2, 3] },
      telegraph: 'The wind is up and the forecast says a blizzard on I-35 by dark.',
      title: 'The interstate is closed',
      body: 'The band from Des Moines is stuck behind a closed ramp, the wind is gusting at fifty, and the midnight limit is closer than the headliner.',
      options: [
        { id: 'SHORT', label: 'Start with the local bands and play on', likely: 'A thin night, but the people who walked are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was two local bands and a long, loose night, and the room was half full and warm.' },
        { id: 'WAIT', label: 'Hold the doors and wait for the van', likely: 'A late start with the quiet hour close.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at ten, so you started late, and nobody left.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] },

    { id: 'AMES_IA_LEASE_ENDS', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 5], months: [5] },
      telegraph: 'Graduation was last weekend, and half your regulars are packing a truck.',
      title: 'The lease ends Friday',
      body: 'The basement show is on, but the house is half boxes, the host is moving out at the end of the week, and the regulars are already gone home.',
      options: [
        { id: 'LASTCALL', label: 'Make it the last show in the basement', likely: 'A send-off. The ones left will come.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'It was a send-off, loud and sentimental, and the host cried at the end.' },
        { id: 'MOVE', label: 'Move the bill to another room', likely: 'It takes some calling around.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'DIY', respect: false }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'A storefront took the bill, and the crowd followed you across town.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The thin summer crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Most of the list had left town, and the room was mostly boxes.' }
      ] }
  ]
});
