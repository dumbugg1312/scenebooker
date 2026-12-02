SB.Cities.register('hilo-hi', {
  v: 1,
  slug: 'hilo-hi',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['hawaii island', 'big island', 'hawaii county', 'hawaii tribune-herald', 'west hawaii today', 'big island now', 'big island video news', 'big island pulse',
           'hawaii public radio', 'hpr', 'star-advertiser', 'honolulu star-advertiser', 'hawaii news now', 'university of hawaii at hilo', 'uh hilo', 'merrie monarch festival',
           'merrie monarch', 'ironman world championship', 'ironman', 'hawaiian international billfish tournament', 'hilo pride festival', 'kilauea volcano', 'mauna kea',
           'mauna loa', 'volcanoes national park', 'hawaiian volcano observatory', 'usgs', 'gohawaii', 'hawaii tourism authority', 'bandsintown', 'songkick', 'bandcamp daily',
           'the hard times', 'maximum rocknroll', 'hawaii punk museum', 'hawaii department of health', 'hawaiian airlines', 'mokulele', 'kona brewing', 'lyman museum',
           'kamehameha schools', 'hilo farmers market', 'palace theater', 'hawaii volcanoes', 'rainbow falls', 'liliuokalani gardens', 'mauna kea observatories', 'suisan'],
  blocklist: ['hawaii tribune-herald*', 'west hawaii today*', 'big island now*', 'merrie monarch*', 'ironman*', 'hawaiian airlines*', 'hawaii punk museum*'],

  blurb: ['All-ages punk nights in a market hall, a tavern and a record store on a rainy volcanic island.',
          'A small crew of bands, one promoter, and every touring band is a big night.'],
  hard: 'Rain, vog and a flight to anywhere; the crowd is whoever you know.',
  region: 'the islands',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Honolulu', state: 'HI', lat: 21.31, lon: -157.86 },
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24 },
    { name: 'San Francisco', state: 'CA', lat: 37.77, lon: -122.42 }
  ],

  weather: { preset: 'CALIFORNIA', rain: [.50, .48, .46, .42, .38, .34, .38, .38, .38, .42, .48, .50], cold: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },

  tilt: [
    { fan: 'pop-punk', band: 'hardcore', d: .06, reason: 'A hardcore band and a punk-metal band lead the local bills, and the pop-punk crowd comes for them.' }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Hilo' },
    { id: 'keaau', kind: 'FEEDER', name: 'Keaau', minutes: 15, bearing: 195, note: 'A suburban strip south of town with a lot of rented houses and a few bars.' },
    { id: 'pahoa', kind: 'FEEDER', name: 'Pahoa', minutes: 40, bearing: 165, note: 'The rural main street of Puna. Bars with live music and an outdoor stage in lava country.' },
    { id: 'honokaa', kind: 'FEEDER', name: 'Honokaa', minutes: 55, bearing: 320, note: 'A sleepy sugar town on the cliffs. Kids ride in with whoever has a truck.' },
    { id: 'waimea', kind: 'FEEDER', name: 'Waimea', minutes: 65, bearing: 330, scene: 80, note: 'A cool ranch town on the high ground with a record store that has weekly shows.', rooms: [
      { id: 'waimea-records', kind: 'SHOP', hood: 'waimea-hood', cap: 100, pa: .5, ages: ['ALL'], curfew: 1290, ac: false, following: .3, sketch: 10, standing: [70, 70, 75],
        note: 'A record store with a stage and weekly shows, ten dollars at the door. The cold and the hill road keep some people home.' }
    ] },
    { id: 'kona', kind: 'FEEDER', name: 'Kailua-Kona', minutes: 90, bearing: 270, beyond: 'saddle-road', scene: 110, note: 'The dry tourist side across the island. Bars, a lodge and parking-lot patios with punk nights.', rooms: [
      { id: 'kona-patio', kind: 'BAR', hood: 'kona-hood', cap: 150, pa: .5, ages: ['ALL'], curfew: 1320, ac: false, outdoor: true, following: .3, sketch: 10, standing: [55, 65, 65],
        note: 'A parking-lot patio with free all-ages punk nights. It stays at the owner\'s mercy.' },
      { id: 'kona-lodge', kind: 'HALL', hood: 'kona-hood', cap: 300, rent: 150, deposit: 75, pa: .6, ages: ['ALL'], curfew: 1320, ac: true, sketch: 10, standing: [55, 60, 65],
        owner: 'HALL_MANAGER', note: 'A lodge hall that has hosted ska-punk and punk, all-ages early. The bar is 21 and over, and the lodge keeps the keys.' },
      { id: 'kona-sports-bar', kind: 'BAR', hood: 'kona-hood', cap: 200, soundFee: 40, pa: .6, ages: ['ALL'], curfew: 1380, ac: false, outdoor: true, following: .3, sketch: 10, standing: [50, 65, 65],
        note: 'A sports bar patio with free punk nights, all ages before nine. The owner decides how long.' }
    ] },
    { id: 'honolulu', kind: 'PEER', name: 'Honolulu', minutes: 50, bearing: 305, slug: 'honolulu-hi', note: 'Fifty minutes by plane. The state\'s real DIY scene, and bands fly over for island weekends.' }
  ],

  chokepoints: [{ id: 'saddle-road', name: 'the Saddle Road', p: .03 }],

  hoods: [
    { id: 'downtown', name: 'downtown Hilo', route: 'downtown', note: 'Historic storefronts on the bay: a market hall, a tavern and an arts space. Most shows are here.' },
    { id: 'waiakea', name: 'Waiakea and Kaumana', route: 'old-side', note: 'Older wooden houses on the hill above downtown. Rainy and quiet, with lanais.' },
    { id: 'keaukaha', name: 'Keaukaha and Panaewa', route: 'work-side', note: 'The airport, the harbor, industrial lots and farm lots.' },
    { id: 'puna', name: 'Puna', route: 'work-side', note: 'Rural lots, off-grid homes and cheap rent south of town. A long dark drive home.' },
    { id: 'hamakua', name: 'the Hamakua coast', route: 'old-side', note: 'Sugar towns on cliffs. Quiet, and the road is narrow.' },
    { id: 'waimea-hood', name: 'Waimea', route: 'town:waimea', note: 'A cool ranch town on the high ground with a record store that hosts shows.' },
    { id: 'kona-hood', name: 'Kailua-Kona', route: 'town:kona', note: 'The dry side across the island. Patios and a lodge, an hour and a half away.' }
  ],

  rooms: [
    { id: 'waiakea-lanai', kind: 'HOUSE', hood: 'waiakea', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 50],
      pressure: 55, start: true, note: 'An old wooden house with a covered lanai. Shoes off at the door, and the rain decides whether it is inside or out.' },
    { id: 'market-hall', kind: 'HALL', hood: 'downtown', cap: 250, rent: 150, deposit: 50, pa: .6, ages: ['ALL'], curfew: 1320, ac: false, sketch: 10, standing: [60, 60, 65],
      owner: 'HALL_MANAGER', note: 'A town market hall that holds punk nights and a punk prom. Ten to fifteen dollars at the door, and the market has first claim.' },
    { id: 'tavern', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: false, following: .3, sketch: 10,
      standing: [50, 65, 70], pressure: 50, note: 'A downtown tavern that books punk nights and touring bills. Twenty-one and over, and the neighbors listen.' },
    { id: 'day-lounge', kind: 'BAR', hood: 'downtown', cap: 100, soundFee: 30, pa: .5, ages: ['ALL'], matinee: true, curfew: 1350, ac: false, following: .2, sketch: 10,
      standing: [55, 65, 65], note: 'A small lounge that opens its doors at five for all-ages punk. Bring your own if you are 21, and drink soda if not.' },
    { id: 'arts-space', kind: 'DIY', hood: 'downtown', cap: 120, rent: 70, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, sketch: 35, standing: [55, 60, 45],
      pressure: 50, needs: ['VOUCH'], note: 'A collective\'s arts space that has held a Pride punk fest with aerial acts. The rent is the threat.' }
  ],

  contacts: ['honolulu-hi', 'los-angeles', 'san-diego', 'oakland'],

  calendar: [
    { id: 'hula-week', label: 'the week-long hula festival', tag: 'festival', month: 4, week: 1, dows: [3, 4, 5, 6], can: [.85, .82, .82], hoods: ['downtown'], elsewhere: [.95, .93, .93] },
    { id: 'pride-weekend', label: 'the Pride weekend', tag: 'festival', month: 6, week: 4, dows: [4, 5, 6], can: [1, 1, .95], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'billfish', label: 'the big fishing tournament', tag: 'festival', month: 8, week: 2, dows: [3, 4, 5, 6], can: [.92, .90, .88], hoods: ['kona-hood'], elsewhere: [1, 1, 1] },
    { id: 'endurance-race', label: 'the big endurance race', tag: 'race', month: 10, week: 2, dows: [5], can: [.80, .80, .85], hoods: ['kona-hood'], elsewhere: [.92, .90, .90] },
    { id: 'football-fall', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [5], can: [.92, .96, .96] },
    { id: 'finals', label: 'university finals', tag: 'graduation', month: 12, week: 2, dows: [3, 4, 5], can: [.88, .95, .98], hoods: ['downtown'], elsewhere: [.95, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Honolulu', state: 'HI', lat: 21.31, lon: -157.86, pop: 988703 },
    { name: 'Los Angeles', state: 'CA', lat: 34.05, lon: -118.24, pop: 3900000 },
    { name: 'Kahului', state: 'HI', lat: 20.89, lon: -156.47, pop: 27000 }
  ],
  roads: ['the Saddle Road', 'the Hamakua coast road', 'the Kona belt road', 'Highway 11', 'Highway 19'],

  words: {
    street: ['Kilauea Avenue', 'Waianuenue Avenue', 'Keawe Street', 'Kamehameha Avenue', 'Mamo Street'],
    water: ['Hilo Bay', 'the Wailuku River', 'the Pacific'],
    hood: ['Waiakea', 'Kaumana', 'Keaukaha', 'Panaewa', 'Puna', 'Pahoa', 'Keaau', 'Honokaa', 'Waimea'],
    thing: ['plate lunch', 'slippers', 'vog', 'shave ice', 'lanai', 'cane truck', 'surfboard bag', 'ohana unit'],
    weather: ['rain squall', 'vog', 'flood watch']
  },

  events: [
    { id: 'HILO_HI_SQUALL', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN' },
      telegraph: 'A squall is sitting on the bay and the lot show has no roof.',
      title: 'The lot show and the squall',
      body: 'The rain came sideways off the bay and the drum kit is sliding across the stage. The hall is next door and the doors are open.',
      options: [
        { id: 'HALL', label: 'Move the bill into the hall', likely: 'Dry and crowded.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You hauled everything inside through the downpour, and the kids came in shaking off the water.' },
        { id: 'WAIT', label: 'Wait for it to pass', likely: 'Late and soaked.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The squall passed after an hour, and half the crowd waited it out under a truck bed.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'HILO_HI_VOG', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The vog is hanging low over the harbor and everyone is coughing.',
      title: 'Vog over the harbor',
      body: 'The air has a haze and an ash advisory is on the radio. The singer is hoarse before the first song, and the lot show is outdoors.',
      options: [
        { id: 'INSIDE', label: 'Move it inside and close the doors', likely: 'Stuffier, and a smaller crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You closed the doors and ran the fans, and the set went short but the room stayed full.' },
        { id: 'ACCEPT', label: 'Run it outside as planned', likely: 'Hoarse and thin.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The band played in the haze, and a few people left coughing before the last set.' }
      ] },

    { id: 'HILO_HI_FLIGHT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [6, 7, 8, 9, 10, 11] },
      telegraph: 'A storm cancelled the flights, and the band from Honolulu is stuck at the gate.',
      title: 'The band that never landed',
      body: 'The touring band\'s flight is cancelled for the storm. The nearest PA is across the island, and the promoter says she can drive it over.',
      options: [
        { id: 'DRIVE', label: 'Fetch the PA and open with the locals', likely: 'A long night, and a smaller bill.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The promoter drove the island with a borrowed PA, and the locals played until the headliner got there.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date, but the band lands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the band landed with the weather.' }
      ] },

    { id: 'HILO_HI_SADDLE_ROAD', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], chokepoint: true },
      telegraph: 'A flash flood has the Saddle Road closed, and the Kona crowd cannot cross.',
      title: 'The road is shut',
      body: 'The road across the island is closed for the flood, and every kid from the Kona side is stuck on the wrong coast.',
      options: [
        { id: 'GO', label: 'Run it for whoever can walk in', likely: 'A thin crowd, a tight night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The Hilo kids came out and the Kona kids stayed home, and the room was half full.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the road opened for the ones who could make it.' }
      ] }
  ]
});
