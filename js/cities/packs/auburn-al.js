SB.Cities.register('auburn-al', {
  v: 1,
  slug: 'auburn-al',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['aubfest', 'auburn university', 'jordan-hare stadium', 'toomer\'s corner', 'toomers corner', 'the plainsman', 'the bama buzz', 'bamabuzz', 'wegl',
           'the auburn villager', 'opelika-auburn news', 'ot news', 'lee county', 'auburn-opelika tourism', 'aotourism', 'tiger walk', 'cheers on the corner',
           'summernight art walk', 'on the tracks', 'opelika songwriters festival', 'opelika\'s very merry christmas', 'ag heritage park', 'boggin on the plains',
           'auburn police division', 'auburn city schools', 'tuskegee university', 'troy university', 'auburn montgomery', 'jay and susie gogue performing arts center',
           'auburn arena', 'columbus civic center', 'liberty theatre', 'alabama public radio', 'wbhm', 'experience montgomery', 'alabama music hall of fame',
           'war eagle', 'auburn tigers', 'bandsintown', 'eventbrite', 'songkick', 'iron bowl', 'kiesel park', 'lake martin', 'callaway gardens'],
  blocklist: ['aubfest*', 'the plainsman*', 'toomer*', 'the bama buzz*', 'opelika-auburn news*', 'boggin on the plains*'],

  blurb: ['A football-town campus in east Alabama with a small, student-run scene of indie, emo and folk-punk. A townhouse venue and a handful of rotating houses carry it.',
          'The crowd graduates and leaves every year, so the rooms are always about to change hands, and the best nights are in somebody\'s yard.'],
  hard: 'Game weekends, graduation and 21+ bars squeeze out the all-ages crowd.',
  region: 'the Deep South',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39 },
    { name: 'Birmingham', state: 'AL', lat: 33.52, lon: -86.8 },
    { name: 'Montgomery', state: 'AL', lat: 32.38, lon: -86.3 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Auburn' },
    { id: 'opelika', kind: 'FEEDER', name: 'Opelika', minutes: 10, bearing: 45, scene: 100, note: 'The twin city and its old railroad downtown. Bars, a theater and a music hall with local bills.', rooms: [
      { id: 'rail-theater', kind: 'CLUB', hood: 'opelika-hood', cap: 200, houseCosts: 100, split: .8, pa: .7, ages: ['ALL'], curfew: 1350, ac: true, following: .3, sketch: 15,
        standing: [55, 65, 70], owner: 'TALENT_BUYER', notice: 21, needs: ['FULL_BILL'], note: 'A theater and bar in the railroad district. Folk and emo-punk soloists play it, and a few touring bills.' },
      { id: 'music-hall', kind: 'CLUB', hood: 'opelika-hood', cap: 300, houseCosts: 120, split: .8, pa: .8, ages: ['A18'], curfew: 1440, ac: true, following: .4, sketch: 15,
        standing: [50, 65, 70], owner: 'TALENT_BUYER', notice: 28, needs: ['FULL_BILL'], note: 'A music hall on the main avenue that books local bands. Eighteen and up, out by eleven.' }
    ] },
    { id: 'tuskegee', kind: 'FEEDER', name: 'Tuskegee', minutes: 25, bearing: 200, note: 'A small, historic college town. Little punk, a lot of history.' },
    { id: 'alexander-city', kind: 'FEEDER', name: 'Alexander City and Dadeville', minutes: 40, bearing: 320, note: 'Lake towns that mostly want classic rock.' },
    { id: 'lagrange', kind: 'FEEDER', name: 'LaGrange', state: 'GA', minutes: 45, bearing: 70, note: 'A small college town across the state line with a few shows of its own.' },
    { id: 'phenix-city', kind: 'FEEDER', name: 'Phenix City', minutes: 50, bearing: 100, note: 'Across the river from the bigger town. Kids come over for the shows.' },
    { id: 'columbus', kind: 'FEEDER', name: 'Columbus', state: 'GA', minutes: 55, bearing: 105, scene: 250, note: 'The nearest bigger town, with brewery metal and punk bills and a civic center for tours.', rooms: [
      { id: 'columbus-bar', kind: 'BAR', hood: 'columbus-hood', cap: 250, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
        standing: [45, 65, 70], note: 'A brewery and bar stage that books metal and punk. Twenty-one and up after eight, and the nearest real bill for an hour in any direction.' }
    ] },
    { id: 'montgomery', kind: 'PEER', name: 'Montgomery', minutes: 55, bearing: 245, slug: 'montgomery-al', note: 'The state capital. Bars with live music, but few punk rooms.' },
    { id: 'atlanta', kind: 'PEER', name: 'Atlanta', minutes: 110, bearing: 80, slug: 'atlanta', note: 'The metro up I-85, where the big tours stop.' },
    { id: 'birmingham', kind: 'PEER', name: 'Birmingham', minutes: 120, bearing: 320, slug: 'birmingham', note: 'The state\'s real punk and hardcore scene.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown by the campus corner', route: 'downtown', note: 'The bar block beside the campus. Twenty-one and up, and the football crowd\'s home.' },
    { id: 'the-hill', name: 'the Hill and Magnolia Avenue', route: 'campus', note: 'Greek houses, dorms and the campus edge. Nobody tolerates a loud house on a game weekend.' },
    { id: 'mary-lane', name: 'Mary Lane and the townhouse belt', route: 'campus', note: 'Student townhouses and duplexes, with a show house in one. The closest thing to a hub.' },
    { id: 'college-st', name: 'College Street south and Gay Street', route: 'old-side', note: 'Older houses and cheap rentals with porches. Front-porch shows and rotating addresses.' },
    { id: 'dean-wire', name: 'Dean Road and Wire Road', route: 'work-side', note: 'Apartments, strip malls and auto-parts shops. Cheap and loud-tolerant.' },
    { id: 'opelika-road', name: 'Opelika Road', route: 'work-side', note: 'The highway strip toward the twin city, with bars, motels and a back room or two.' },
    { id: 'moores-mill', name: 'Moores Mill and Kinney Road', route: 'campus', note: 'Subdivisions and garages on the suburban fringe.' },
    { id: 'ag-woods', name: 'the pines off Shug Jordan Parkway', route: 'work-side', note: 'Rural land with woods and an ATV park, where the outdoor shows go.' },
    { id: 'opelika-hood', name: 'downtown Opelika', route: 'town:opelika', note: 'The old railroad district ten minutes up the road, with a theater and a music hall.' },
    { id: 'columbus-hood', name: 'Columbus', route: 'town:columbus', note: 'The bigger town to the east, where the brewery bills happen.' }
  ],

  rooms: [
    { id: 'college-st-porch', kind: 'HOUSE', hood: 'college-st', cap: 60, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A porch-and-living-room house on an old street. The collective moves addresses when the lease runs out.' },
    { id: 'townhouse-venue', kind: 'DIY', hood: 'mary-lane', cap: 100, rent: 0, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, outdoor: false, sketch: 35, standing: [65, 60, 50],
      pressure: 55, needs: ['VOUCH'], note: 'A student-run venue in a townhouse, a community center for live music since 2022. It lives at the mercy of the landlord and graduation.' },
    { id: 'moores-garage', kind: 'HOUSE', hood: 'moores-mill', cap: 50, hostCut: 0, pa: .4, ages: ['A18'], curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 45],
      pressure: 50, note: 'A garage show in a roommate\'s driveway out in the subdivisions. A fan in the window, and the neighbors have flags out.' },
    { id: 'pines', kind: 'OUTDOOR', hood: 'ag-woods', cap: 400, rent: 80, pa: .5, ages: ['ALL'], curfew: 1320, sketch: 30, standing: [60, 60, 50],
      note: 'A clearing in the pines and an ATV park, with mosquitoes and a generator. The one big weekend each spring and fall.' },
    { id: 'campus-bar', kind: 'BAR', hood: 'downtown', cap: 250, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A downtown bar that rents out the back room. Jammed on game days and twenty-one and up all year.' },
    { id: 'pub', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A pub on the plaza with a small stage. The cover band calendar is full, but now and then it takes an original bill.' }
  ],

  contacts: ['columbus-ga', 'montgomery-al', 'birmingham', 'atlanta', 'tuscaloosa-al'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 4], dows: [5], can: [.70, .85, .85] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.70, .85, .85] },
    { id: 'football-nov', label: 'home football', tag: 'game', month: 11, weeks: [1, 3], dows: [5], can: [.70, .85, .85] },
    { id: 'spring-game', label: 'the spring game week', tag: 'game', month: 4, weeks: [2, 3], dows: [4, 5, 6], can: [.88, .90, .90], hoods: ['downtown', 'the-hill'], elsewhere: [.97, .95, .95] },
    { id: 'diy-fest', label: 'the student DIY festival', tag: 'diyfest', month: 3, week: 3, dows: [5, 6], can: [1.05, 1, 1], hoods: ['ag-woods'], elsewhere: [.9, .95, .95] },
    { id: 'homecoming', label: 'homecoming weekend', tag: 'parade', month: 10, week: 3, dows: [4, 5, 6], can: [.88, .88, .90], hoods: ['downtown'], elsewhere: [.95, .95, .95] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, weeks: [1, 2], dows: [4, 5, 6], can: [.80, .88, .90] },
    { id: 'july-night', label: 'the summer downtown night', tag: 'festival', month: 7, week: 3, dows: [3], can: [.92, .92, .92], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [.60, .75, .85] }
  ],

  points: [
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39, pop: 6400000 },
    { name: 'Tuscaloosa', state: 'AL', lat: 33.21, lon: -87.57, pop: 100000 },
    { name: 'Mobile', state: 'AL', lat: 30.69, lon: -88.04, pop: 190000 }
  ],
  roads: ['I-85', 'US 280', 'US 29', 'US 431'],

  words: {
    street: ['College Street', 'Gay Street', 'Magnolia Avenue', 'Wire Road', 'Dean Road', 'Glenn Avenue', 'Shug Jordan Parkway', 'Donahue Drive'],
    water: ['Saugahatchee Creek', 'Yates Lake', 'Chewacla Creek'],
    hood: ['the Hill', 'Mary Lane', 'Moores Mill', 'Kinney Road', 'Opelika Road', 'Dean Road'],
    thing: ['game day', 'townhouse', 'kudzu', 'red clay', 'pine straw', 'tailgate tent', 'orange and blue', 'Greek flag'],
    weather: ['pop-up thunderstorm', 'tornado watch', 'humid', 'pollen']
  },

  events: [
    { id: 'AUBURN_AL_GAME_SATURDAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'It is a home game this Saturday, and every lot in town is going to fill by noon.',
      title: 'No parking, no road',
      body: 'The stadium has pulled in a city\'s worth of cars. The touring van is stuck on the highway behind a wall of tailgates, and the show house is on the wrong side of the traffic.',
      options: [
        { id: 'LATE', label: 'Push doors to ten and let the traffic clear', likely: 'A late night and a thinner room.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at nine, and the room filled up after the game let out.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Anyone who can park walks in.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list could not park, and the rest walked a mile in the heat.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'AUBURN_AL_PINES_RAIN', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', roomKind: ['OUTDOOR'] },
      telegraph: 'The radar shows a line of storms over the pines by Saturday afternoon.',
      title: 'The mud bowl',
      body: 'The ATV park is a brown soup and the generator is sitting in a puddle. Someone says there is a barn a mile down the road with a dry floor.',
      options: [
        { id: 'BARN', label: 'Move the stage to the barn', likely: 'Smaller, dryer and louder.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .5 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'MONEY', amount: -30 }],
          result: 'Two hundred people crammed into the barn, and the rain on the tin roof was louder than the amps.' },
        { id: 'MUD', label: 'Play on in the mud', likely: 'A mess, and half the crowd leaves.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .6 }, { op: 'STRESS', d: 3 }],
          result: 'The band played in rubber boots, and the people who stayed will not forget it.' },
        { id: 'MOVE', label: 'Call it and move it a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the pines dried out, but not everyone could come.' }
      ] },

    { id: 'AUBURN_AL_LEASE_LAPSE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [4, 5, 7, 8, 12], roomKind: ['HOUSE', 'DIY'] },
      telegraph: 'One of the roommates is graduating and the lease is up at the end of the month.',
      title: 'The roommate leaves at midnight',
      body: 'The house is being packed into a truck, and the landlord wants the keys back. The show is tonight, and the one person who knew the neighbors is headed to another state.',
      options: [
        { id: 'MOVE', label: 'Move the show to the next house on the list', likely: 'A different floor and a smaller room, but it happens.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'The collective found a porch with an hour to spare, and the amps went in the truck bed.' },
        { id: 'LAST', label: 'Make it the last show and let it be loud', likely: 'A good night, and the room is gone after.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'ROOM_PRESSURE', d: 20 }],
          result: 'The whole scene came to say goodbye to the floor, and the landlord found out about it in the morning.' },
        { id: 'CANCEL', label: 'Call it off and find a new room', likely: 'It costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 3, respect: false }],
          result: 'You pushed it three days, and found a new place by Sunday.' }
      ] },

    { id: 'AUBURN_AL_BAR_DOOR', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], roomKind: ['BAR'] },
      telegraph: 'The twenty-one-and-up door at the downtown bar turned away half your list last time.',
      title: 'The door stops the kids',
      body: 'The bar checks every ID at the door, and half the people on the list are eighteen. They are standing on the sidewalk with their phones out, asking where else there is to go.',
      options: [
        { id: 'TOWNHOUSE', label: 'Send them to the townhouse belt for an early set', likely: 'The kids get a show, and the bar gets a thinner room.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'REGULARS', pct: .02 }],
          result: 'The kids walked six blocks to a living room, and they were loud the whole night.' },
        { id: 'ACCEPT', label: 'Play the 21+ room as it is', likely: 'A smaller room of older people.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The kids went home, and the room was the grown-ups and a bartender.' },
        { id: 'MOVE', label: 'Move the bill to a house', likely: 'Everyone gets in. The bar owner is not thrilled.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'A porch took the bill, and the floor was packed.' }
      ] }
  ]
});
