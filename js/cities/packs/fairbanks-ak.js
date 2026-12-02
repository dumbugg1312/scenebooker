SB.Cities.register('fairbanks-ak', {
  v: 1,
  slug: 'fairbanks-ak',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of alaska fairbanks', 'uaf', 'university of alaska', 'fort wainwright', 'eielson air force base', 'eielson',
           'fairbanks north star borough', 'fnsb', 'fairbanks memorial hospital', 'fairbanks daily news-miner', 'news-miner',
           'alaska landmine', 'anchorage daily news', 'kuac', 'ksua', 'krff', 'golden days', 'midnight sun festival', 'midnight sun run',
           'midnight sun baseball', 'tanana valley state fair', 'world ice art championships', 'ice alaska', 'yukon quest', 'pioneer park',
           'ester fest', 'golden heart revue', 'carlson center', 'hering auditorium', 'davis concert hall', 'wood center',
           'alaska pipeline', 'trans-alaska pipeline', 'alyeska', 'santa claus house', 'north pole winterfest', 'fairbanks folk fest',
           'fairbanks summer arts festival', 'alaska railroad', 'denali', 'alaska goldpanners', 'the northern light', 'alaska airlines',
           'fred meyer', 'safeway', 'carrs', 'walmart', 'golden heart plaza', 'chena hot springs', 'museum of the north', 'tok', 'delta junction',
           'alaska highway', 'copper river', 'chena river'],
  blocklist: ['news-miner*', 'alaska landmine*', 'fort wainwright*', 'eielson*', 'tanana valley state fair*', 'golden days*', 'santa claus house*'],

  blurb: ['Small and far from everything, on the flat Interior valley with a river through downtown. A young hardcore crowd and only a few rooms.',
          'Shows run in church halls, garages and bars. Winter lows of forty below and four hours of daylight decide who shows up, and the next real scene is a day\'s drive south.'],
  hard: 'Few all-ages rooms, -30 winters, and Anchorage is a day\'s drive away.',
  region: 'the North',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Anchorage', state: 'AK', lat: 61.22, lon: -149.90 },
    { name: 'Seattle', state: 'WA', lat: 47.61, lon: -122.33 },
    { name: 'Portland', state: 'OR', lat: 45.52, lon: -122.68 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Fairbanks' },
    { id: 'north-pole', kind: 'FEEDER', name: 'North Pole', minutes: 20, bearing: 135, scene: 80, note: 'A bedroom suburb for the air base with one bar that takes bands and karaoke. Kids drive in to Fairbanks.', rooms: [
      { id: 'north-pole-alehouse', kind: 'BAR', hood: 'north-pole-hood', cap: 100, soundFee: 30, pa: .5, ages: ['A21'], curfew: 1440, ac: true, following: .2, sketch: 10,
      standing: [45, 60, 65], note: 'A base-town alehouse that books weekly karaoke and the odd concert. Loud bills are rare.' }
    ] },
    { id: 'ester', kind: 'FEEDER', name: 'Ester', minutes: 15, bearing: 250, scene: 80, note: 'An old gold town with saloons that run summer music. Locals and tourists, thin in winter.', rooms: [
      { id: 'ester-saloon', kind: 'BAR', hood: 'ester-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: false, following: .3, sketch: 10,
      standing: [45, 60, 65], note: 'An old-town saloon with a summer music lineup. Tourists fill it in July and almost nobody comes in January.' }
    ] },
    { id: 'fox', kind: 'FEEDER', name: 'Fox and Goldstream', minutes: 20, bearing: 10, note: 'Creek-side cabins and a few friends with land. Rides required.' },
    { id: 'salcha', kind: 'FEEDER', name: 'Salcha', minutes: 40, bearing: 130, note: 'River-side homes. Kids come in for the odd show.' },
    { id: 'nenana', kind: 'FEEDER', name: 'Nenana', minutes: 60, bearing: 230, note: 'A railroad and river town with a handful of kids.' },
    { id: 'anchorage', kind: 'PEER', name: 'Anchorage', state: 'AK', minutes: 180, bearing: 205, slug: 'anchorage-ak', note: 'The bigger scene and the only real touring stop, a long day\'s drive south on the highway.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'The small grid by the river: bars, a few basement-level rooms, galleries and coffee. The only walkable night out.' },
    { id: 'college', name: 'the college hill', route: 'campus', note: 'The west-side hill around the university and the strip along College Road: a student pub, cheap food and apartments.' },
    { id: 'hamilton', name: 'Hamilton Acres and Graehl', route: 'work-side', note: 'Older frame houses and trailers south of downtown by the airport and the rail yards. Cheap rent, shops and garages.' },
    { id: 'badger', name: 'Badger Road', route: 'work-side', note: 'East toward the army post gates: military housing, strip malls, bars and pawn shops.' },
    { id: 'steese', name: 'Steese and Farmers Loop', route: 'old-side', note: 'North of downtown: log houses on big lots, heated shops and plowed dirt roads.' },
    { id: 'airport-way', name: 'Airport Way and Westgate', route: 'work-side', note: 'Big boxes, motels, free parking and empty commercial units.' },
    { id: 'ester-hood', name: 'Ester', route: 'town:ester', note: 'The old mining town west of the valley: saloons, a community hall, artists and musicians. Summer-heavy.' },
    { id: 'north-pole-hood', name: 'North Pole', route: 'town:north-pole', note: 'The base-town suburb east on the highway: strip malls and one bar that takes bands.' }
  ],

  rooms: [
    { id: 'hamilton-garage', kind: 'HOUSE', hood: 'hamilton', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A heated garage on a big lot with a woodstove and a pile of parkas by the door. A neighbor, a landlord or the cold can end it.' },
    { id: 'steese-shop', kind: 'HOUSE', hood: 'steese', cap: 70, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 40, note: 'A heated shop behind a log house, out where the road is plowed dirt. A long ride from town, and the truck has to be plugged in.' },
    { id: 'airport-warehouse', kind: 'DIY', hood: 'airport-way', cap: 120, rent: 70, deposit: 0, pa: .6, curfew: 1350, ac: false, sketch: 40, standing: [55, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'A warehouse that doubles as a practice room. Loud and cold, and the owner decides if there is a next one.' },
    { id: 'church-hall', kind: 'HALL', hood: 'hamilton', cap: 150, rent: 80, deposit: 0, pa: .5, curfew: 1320, ac: true, sketch: 5, standing: [65, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A rented church hall. All ages, no mess, no swearing, and the lights go out at ten.' },
    { id: 'main-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'The main bar stage for local bands. Door money and the age limit decide who gets in.' },
    { id: 'underground-room', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 65], note: 'A basement-level room that mixes comedy, burlesque and music. Punk is the rare night, and a few dates run all ages.' },
    { id: 'college-pub', kind: 'BAR', hood: 'college', cap: 200, soundFee: 40, pa: .7, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A student-run pub that runs live-music nights with local bands. The age rule changes by night.' },
    { id: 'coffee-bar', kind: 'SHOP', hood: 'downtown', cap: 60, pa: .4, curfew: 1290, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'A coffee bar with an all-ages open mic. Soft and acoustic, and it closes early.' }
  ],

  contacts: ['anchorage-ak', 'seattle', 'portland'],

  calendar: [
    { id: 'solstice-fest', label: 'the solstice street festival', tag: 'festival', month: 6, week: 3, dows: [5], can: [.88, .85, .85], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'gold-week', label: 'the gold-rush week', tag: 'festival', month: 7, weeks: [2, 3], dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'state-fair-jul', label: 'the state fair', tag: 'fair', month: 7, week: 5, dows: [4, 5, 6], can: [.90, .88, .88] },
    { id: 'state-fair-aug', label: 'the state fair', tag: 'fair', month: 8, weeks: [1, 2], dows: [4, 5, 6], can: [.90, .88, .88] },
    { id: 'ice-carving', label: 'the ice-carving championship', tag: 'festival', month: 2, weeks: [3, 4], dows: [5, 6], can: [.95, .90, .88] },
    { id: 'ester-summer', label: 'the summer street festival in Ester', tag: 'festival', month: 7, week: 3, dows: [5, 6], can: [.97, .93, .93], hoods: ['ester-hood'], elsewhere: [1, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1380 },

  tilt: [
    { fan: 'hardcore', band: 'hardcore', d: .08, reason: 'A new hardcore generation is filling the scene and learning to mosh.' }
  ],

  points: [
    { name: 'Anchorage', state: 'AK', lat: 61.22, lon: -149.90, pop: 290000 },
    { name: 'Whitehorse', state: 'YT', lat: 60.72, lon: -135.06, pop: 29000 },
    { name: 'Seattle', state: 'WA', lat: 47.61, lon: -122.33, pop: 4000000 }
  ],
  roads: ['the Parks Highway', 'the Richardson Highway', 'the Steese Highway', 'College Road', 'Airport Way', 'Badger Road'],

  words: {
    street: ['Cushman', 'Airport Way', 'College Road', 'Van Horn', 'Geist', 'Illinois Street'],
    water: ['the river', 'the Tanana', 'the slough'],
    hood: ['Hamilton Acres', 'Graehl', 'Badger Road', 'Steese', 'Farmers Loop', 'Ester', 'Fox', 'Goldstream', 'Westgate', 'North Pole'],
    thing: ['block heater', 'parka', 'heated shop', 'headlamp', 'mukluks', 'ice fog', 'plug-in post', 'woodstove'],
    weather: ['ice fog', 'cold snap', 'blowing snow']
  },

  events: [
    { id: 'FAIRBANKS_AK_COLD_SNAP', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'The forecast says thirty-five below by Saturday, and everyone is talking about their block heater.',
      title: 'Thirty-five below',
      body: 'Three bands, one van, and a church lot full of cars that will not start. Somebody is hunting for a dead block heater with a headlamp, and the kids who walk are not coming.',
      options: [
        { id: 'SHORT', label: 'Run a short bill and keep the stove going', likely: 'A thin, close night for the ones who made it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The ones who came packed in around the stove, and it was a small, warm night.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day when it warmed up to twenty below, and not everyone could make the new one.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The cold wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .6 }],
          result: 'Half the list stayed home with the engine off, and the rest stood by the door in their parkas.' }
      ] },

    { id: 'FAIRBANKS_AK_MIDNIGHT_SUN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [5, 6, 7] },
      telegraph: 'The sun will still be up at eleven, and the hall closes at eleven.',
      title: 'Daylight at eleven',
      body: 'The windows of the hall are taped over and it still feels like four in the afternoon. The quiet hour arrives with the sun still high, and the neighbors do not care that it is bright out.',
      options: [
        { id: 'EARLY', label: 'Start early and finish before the quiet hour', likely: 'A tight night, and nobody gets a call.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You started in the afternoon light and finished before eleven, and the street left you alone.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The late crowd comes, and the neighbors may call.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The crowd stayed out in the light until the last song, and somebody called about the noise.' }
      ] },

    { id: 'FAIRBANKS_AK_GATE_LINE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'There is a long gate line at the army post, and half your friends live on the other side of it.',
      title: 'The gate line',
      body: 'It is a base weekend and the line at the gate stretches back down the road. The soldiers on the guest list are stuck in it, and the door is short of friends.',
      options: [
        { id: 'LATE', label: 'Push doors back an hour', likely: 'They get through, but it is a late night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened doors an hour late and the soldiers rolled in still in their boots.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The room is thin at the start.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The first band played to a half-empty room while the line crept forward.' }
      ] }
  ]
});
