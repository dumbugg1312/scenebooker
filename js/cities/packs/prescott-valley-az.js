SB.Cities.register('prescott-valley-az', {
  v: 1,
  slug: 'prescott-valley-az',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['findlay toyota center', 'northern arizona suns', 'suns', 'embry-riddle', 'embry riddle', 'prescott college', 'yavapai college', 'yavaline',
           'ernest a. love field', 'love field', 'prescott daily courier', 'daily courier', 'frontier days', 'whiskey row', 'whiskey off-road',
           'courthouse plaza', 'walmart', 'costco', 'taco bell', 'jack in the box', 'sonic', 'circle k', 'dutch bros', 'northern arizona university', 'nau',
           'bradshaw mountain high school', 'prescott high', 'humboldt unified', 'vfw', 'american legion', 'elks', 'national guard', 'wickenburg',
           'the heliograph room', 'glassford annex', 'lynx creek social hall', 'cordes junction rec hall', 'the caliche', 'black canyon carport',
           'dewey feed & grain', 'dewey feed and grain', 'fain road unit 9', 'the windsong garage', 'the bradshaw basement', 'mingus grade rest stop', 'long look lanes',
           'red white and boom', 'red, white & boom', 'prescott valley days', 'fandomania', 'prescott frontier days', 'world\'s oldest rodeo', 'rodeo parade',
           'whiskey row boot race', 'rodeo days fine arts', 'cowboy poets gathering', 'cowboy poets', 'yavapai county courthouse', 'experience prescott',
           'prescott now', 'prescott living', 'prescott visitors guide', 'phoenix new times', '5enses', 'state press', 'azfamily', 'review-journal',
           'arizona highways', 'aarp', 'eventbrite', 'bandsintown', 'festivalnet', 'issuu', 'talking glass media', 'raxx direct', 'bear nation',
           'town of prescott valley', 'prescott valley chamber of commerce', 'department of liquor licenses and control', 'dllc',
           'queen b vinyl cafe', 'queen b vinyl café', 'puscifer', 'old town center for the arts', 'belfry brewery', 'old town activity park',
           'whiskey river tavern', 'yucca north', 'ground zero studios', 'trunk space', 'club red', 'dodiy', 'knau', 'gigsalad', 'arizona daily sun'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. */
  blocklist: ['findlay toyota*', 'frontier days*', 'whiskey row*', 'whiskey off-road*', 'prescott daily*', 'yavaline*', 'embry*', 'dutch bros*'],

  blurb: ['Subdivision sprawl at five thousand feet, with a scene that lives in carports and big yards and borrows its bars from the older town ten minutes west.',
          'Everyone drives to the show, nobody has a basement, and the older neighbors have the HOA ear.'],
  hard: 'No real rooms of its own: you load in to a yard and hope the neighbors are out.',
  region: 'the Southwest',
  houseType: 'CARPORT',
  whereGo: [
    { name: 'Phoenix', state: 'AZ', lat: 33.45, lon: -112.07 },
    { name: 'Tucson', state: 'AZ', lat: 32.22, lon: -110.97 },
    { name: 'Las Vegas', state: 'NV', lat: 36.17, lon: -115.14 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Prescott Valley' },
    { id: 'dewey', kind: 'FEEDER', name: 'Dewey-Humboldt', minutes: 10, bearing: 120, note: 'A tiny rural former mining town with big lots. No known scene.' },
    { id: 'prescott', kind: 'FEEDER', name: 'Prescott', minutes: 15, bearing: 265, note: 'The older, prettier twin ten minutes west, with the bars, the colleges and the real scene. The gravity well.', scene: 120,
      rooms: [
      { id: 'prescott-house', kind: 'HOUSE', hood: 'prescott-hood', zone: 'prescott', cap: 60, ages: ['ALL'], curfew: 1320, ac: false,
      note: 'The nearest real house circuit, fifteen minutes west. People there have been doing this for years.' },
      { id: 'tattoo-lounge', kind: 'DIY', hood: 'prescott-hood', zone: 'prescott', cap: 100, ages: ['A21'], curfew: 1410, ac: true,
      note: 'A lounge and patio that is a tattoo shop by day. Pricey, touristy, and closed to minors by license.' },
      { id: 'plaza-bar', kind: 'BAR', hood: 'prescott-hood', zone: 'prescott', cap: 200, ages: ['A21'], curfew: 1470, ac: true,
      note: 'A bar by the square that has bands on holiday weekends. A step up for a band, with a cover-band crowd.' }
      ] },
    { id: 'chino-valley', kind: 'FEEDER', name: 'Chino Valley', minutes: 25, bearing: 340, note: 'A farm and ranch town to the north. A small scene is possible.' },
    { id: 'mayer', kind: 'FEEDER', name: 'Mayer', minutes: 25, bearing: 150, note: 'A rural old mining town with big lots and cheap rent.' },
    { id: 'cordes-lakes', kind: 'FEEDER', name: 'Cordes Lakes', minutes: 30, bearing: 140, note: 'Trailer and RV communities by the interstate, and a travel stop.' },
    { id: 'black-canyon', kind: 'FEEDER', name: 'Black Canyon City', minutes: 45, bearing: 170, note: 'A small desert town down the interstate.' },
    { id: 'jerome', kind: 'FEEDER', name: 'Jerome and Clarkdale', minutes: 50, bearing: 70, note: 'A cliffside ex-mining town turned gallery town, and its neighbor. Tiny.' },
    { id: 'camp-verde', kind: 'FEEDER', name: 'Camp Verde', minutes: 50, bearing: 95, note: 'A rural valley town on the interstate.' },
    { id: 'cottonwood', kind: 'FEEDER', name: 'Cottonwood', minutes: 55, bearing: 70, note: 'The Verde Valley hub, with a likely high-school scene.', scene: 60,
      rooms: [
      { id: 'cottonwood-shop', kind: 'SHOP', hood: 'cottonwood-town', zone: 'cottonwood', cap: 120, ages: ['ALL'], curfew: 1350, ac: true,
      note: 'A record and coffee shop that runs all-ages punk and hardcore bills. It is a long drive down the hill and back.' },
      { id: 'cottonwood-hall', kind: 'HALL', hood: 'cottonwood-town', zone: 'cottonwood', cap: 200, ages: ['ALL'], curfew: 1290, ac: true,
      note: 'A nonprofit arts room with a house sound system. A punk bill gets in only on the director\'s say.' }
      ] },
    { id: 'sedona', kind: 'FEEDER', name: 'Sedona', minutes: 75, bearing: 50, note: 'A tourist and wealth town with a few creatives and almost no scene.' },
    { id: 'flagstaff', kind: 'PEER', name: 'Flagstaff', minutes: 90, bearing: 30, slug: 'flagstaff-az', note: 'The bigger college town to the north, and the nearest real regional scene.' },
    { id: 'kingman', kind: 'PEER', name: 'Kingman', minutes: 135, bearing: 310, note: 'A railroad and old-highway town on the interstate with a small, hard-luck scene.' },
    { id: 'lake-havasu', kind: 'PEER', name: 'Lake Havasu City', minutes: 180, bearing: 275, note: 'A boating-and-retiree desert town with a spring-break crowd. Bands occasionally pass through.' }
  ],

  hoods: [
    { id: 'town-center', name: 'Town Center and the entertainment district', route: 'downtown', note: 'The arena, chain restaurants and big-box retail. Nothing DIY, but parking lots and after-show food.' },
    { id: 'old-grid', name: 'the old grid along the west side', route: 'old-side', note: 'The oldest subdivisions: modest ranches, manufactured homes and big flat lots with carports and sheds. Backyard shows.' },
    { id: 'fain-road', name: 'the Fain Road industrial corridor', route: 'work-side', note: 'Warehouses and unit bays; the one place a loud band does not anger neighbors. Contested as the land gets developed.' },
    { id: 'glassford-hill', name: 'Glassford Hill and the east-side subdivisions', route: 'campus', note: 'Newer stucco tract homes with HOAs and neighbors who call about noise. Retirees and commuters.' },
    { id: 'southeast-lots', name: 'the southeast lots toward Dewey', route: 'work-side', note: 'Semi-rural lots with horses and long driveways, far from neighbors. The likeliest house-show geography.' },
    { id: 'lynx-creek', name: 'Lynx Creek and the northeast edge', route: 'old-side', note: 'Old mining remnants and a lake: a hangout and outdoor gathering spot, not a show space.' },
    { id: 'prescott-hood', name: 'downtown Prescott', route: 'town:prescott', note: 'The old courthouse square and its historic bars, ten minutes west. All-ages afternoons and back rooms, tourist-heavy and pricey.' },
    { id: 'cottonwood-town', name: 'Cottonwood', route: 'town:cottonwood', note: 'The Verde Valley hub, about an hour down the hill. A record-and-coffee shop and an arts-center room take all-ages bills.' }
  ],

  contacts: ['flagstaff-az', 'phoenix', 'tucson'],

  rooms: [
    { id: 'old-grid-carport', kind: 'HOUSE', hood: 'old-grid', cap: 50, ages: ['ALL'], curfew: 1290, ac: false, pressure: 50, start: true,
      note: 'A carport and a flat yard on the west side. The slab house has no basement, and a neighbor knows when ten o\'clock hits.' },
    { id: 'southeast-yard', kind: 'HOUSE', hood: 'southeast-lots', cap: 80, ages: ['ALL'], curfew: 1380, ac: false, pressure: 40,
      note: 'A long driveway and a big yard far from neighbors. The best spot in town, until monsoon rain or fire restrictions say otherwise.' },
    { id: 'glassford-garage', kind: 'HOUSE', hood: 'glassford-hill', cap: 30, ages: ['ALL'], curfew: 1260, ac: false, pressure: 60,
      note: 'A garage in a tract with an HOA. A neighbor ends it early.' },
    { id: 'fain-bay', kind: 'DIY', hood: 'fain-road', cap: 100, ages: ['ALL'], curfew: 1350, pressure: 55, needs: ['VOUCH'],
      note: 'A unit bay in the warehouse corridor, where noise bothers no one. Redevelopment and the landlord are the threat.' },
    { id: 'valley-tavern', kind: 'BAR', hood: 'town-center', cap: 120, ages: ['A21'], curfew: 1380, ac: true,
      note: 'A roadhouse stage out by the arena. One local night a month at best.' },
    { id: 'lynx-pavilion', kind: 'OUTDOOR', hood: 'lynx-creek', cap: 60, ages: ['ALL'], curfew: 1260,
      note: 'A pavilion or dirt lot by the lake. Fire restrictions and ranger patrols are the problem.' },
    { id: 'arena', kind: 'BIG', hood: 'town-center', cap: 6000, ages: ['ALL'], curfew: 1380, ac: true,
      note: 'The town arena, far above any DIY bill. Mostly a parking-lot backdrop to your night.' }
  ],

  calendar: [
    { id: 'july-fourth', label: 'the Fourth of July show', tag: 'holiday', month: 7, week: 1, dows: [0, 1, 2, 3, 4, 5, 6], can: [.85, .80, .80], hoods: ['town-center', 'glassford-hill'], elsewhere: [.97, .95, .95] },
    { id: 'rodeo-week', label: 'the rodeo and parade', tag: 'parade', month: 7, week: 1, dows: [4, 5, 6], can: [.92, .88, .85], hoods: ['prescott-hood'], elsewhere: [1, .98, .98] },
    { id: 'bike-race', label: 'the mountain-bike race weekend', tag: 'race', month: 4, weeks: [3, 4], dows: [5, 6], can: [.95, .92, .92], hoods: ['prescott-hood'], elsewhere: [1, 1, 1] },
    { id: 'football-9', label: 'home football', tag: 'game', month: 9, weeks: [1, 4], dows: [4], can: [.88, .95, .95] },
    { id: 'football-10', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [4], can: [.88, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320, curfewMinors: { weeknight: 1320, weekend: 1320, inForce: false } },

  points: [
    { name: 'Phoenix', state: 'AZ', lat: 33.45, lon: -112.07, pop: 1650000 },
    { name: 'Flagstaff', state: 'AZ', lat: 35.2, lon: -111.65, pop: 77000 },
    { name: 'Kingman', state: 'AZ', lat: 35.19, lon: -114.05, pop: 33000 },
    { name: 'Albuquerque', state: 'NM', lat: 35.08, lon: -106.65, pop: 560000 }
  ],
  roads: ['SR 69', 'SR 89A', 'SR 89', 'I-17', 'I-40', 'Fain Road'],

  words: {
    street: ['Highway 69', 'Highway 89A', 'Fain Road', 'Glassford Hill Road', 'Robert Road', 'Lakeshore Drive'],
    water: ['Lynx Creek', 'Lynx Lake', 'Agua Fria River'],
    hood: ['Glassford Hill', 'Dewey', 'Humboldt', 'Mayer', 'Cordes Junction', 'Lynx Creek', 'Bradshaw Mountains'],
    thing: ['carport', 'swamp cooler', 'dirt lot', 'generator', 'caliche', 'monsoon wash', 'HOA letter', 'strip mall', 'parking lot', 'yard show', 'load-in', 'mountain view'],
    weather: ['monsoon storm', 'hailstorm', 'wildfire smoke', 'fire restrictions', 'freeze']
  }
,

  events: [
    { id: 'PRESCOTT_VALLEY_AZ_MONSOON_YARD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [7, 8, 9] },
      telegraph: 'A monsoon storm is building over the mountains to the west.',
      title: 'The wash is filling',
      body: 'A monsoon storm has rolled off the mountains halfway through the evening, and the wash across the lot is running. The amps are getting wet.',
      options: [
        { id: 'GARAGE', label: 'Move the amps into the neighbor\'s garage', likely: 'It\'s tight and loud, but dry.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'The neighbor opened the garage, and the whole bill fit with the door half down.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date, which costs you trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the ground was dry by then.' },
        { id: 'PLAYON', label: 'Play on under the tarp', likely: 'Most of the crowd goes home.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The set went on under a tarp, and half the crowd left.' }
      ] },

    { id: 'PRESCOTT_VALLEY_AZ_HOA_CALL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'A neighbor in the tract has been watching the garage since the first soundcheck.',
      title: 'Ten o\'clock on the dot',
      body: 'A neighbor in the tract calls the noise in at ten sharp. The ride home for the youngest kids leaves early too, because their curfew starts the same hour.',
      options: [
        { id: 'QUIET', label: 'Turn it down and finish acoustic', likely: 'Everyone stays, and the neighbor goes inside.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The last bands played quiet, and the street went dark.' },
        { id: 'END', label: 'End it early', likely: 'A short night, and nobody is hurt.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You cut the set list, and everyone was home on time.' },
        { id: 'ACCEPT', label: 'Play on', likely: 'It stays loud, and someone will call again.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'MONEY', amount: -25 }],
          result: 'A cruiser rolled up at the last song, and the crowd scattered.' }
      ] }
  ]
});
