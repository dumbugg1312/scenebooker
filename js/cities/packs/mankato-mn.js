SB.Cities.register('mankato-mn', {
  v: 1,
  slug: 'mankato-mn',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['minnesota state university mankato', 'msu mankato', 'mavericks', 'bethany lutheran college', 'gustavus adolphus college', 'gustavus',
           'mankato free press', 'kato ballroom', 'mayo clinic health system', 'mayo clinic', 'mahkato pow-wow', 'mahkato', 'mankato craft beer expo',
           'hubbard house', 'sibley park', 'land of memories park', 'land of memories', 'riverfront park', 'greater mankato growth', 'minnesota twins',
           'mankato mallards', 'first avenue', 'minnesota state', 'mankato brewing', 'bandsintown', 'reverbnation', 'gigsalad'],
  blocklist: ['kato ballroom*', 'mankato brewing*', 'mankato free press*', 'first avenue*', 'mahkato*'],

  blurb: ['A river-bend college town with a long punk memory and a thin present. Bars, taprooms and the odd living room carry it.',
          'The record-store days are over, and the hub that held it together closed in 2016. Students leave in May and the houses go quiet.'],
  hard: 'No central room, and the students leave every May.',
  region: 'southern Minnesota',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 },
    { name: 'Sioux Falls', state: 'SD', lat: 43.54, lon: -96.73 },
    { name: 'Des Moines', state: 'IA', lat: 41.59, lon: -93.62 },
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Mankato' },
    { id: 'north-mankato', kind: 'FEEDER', name: 'North Mankato', minutes: 5, bearing: 5, scene: 70, beyond: 'river-bridge',
      note: 'Across the river with a small downtown and strip malls. A rock bar there has live music.', rooms: [
      { id: 'north-bar', kind: 'BAR', hood: 'north-mankato-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .2, sketch: 10,
        standing: [50, 65, 65], note: 'A rock bar across the river. Weekend bands, a pool table in the way and a crowd that wants covers.' }
    ] },
    { id: 'st-peter', kind: 'FEEDER', name: 'St. Peter', minutes: 15, bearing: 25, scene: 80, note: 'A small college town north on the highway. Its bars book live music on weekends.', rooms: [
      { id: 'st-peter-bar', kind: 'BAR', hood: 'st-peter-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .2, sketch: 10,
        standing: [50, 65, 65], note: 'A bar on the main street with weekend bands. The college kids come out for it, and the town closes early.' }
    ] },
    { id: 'le-sueur', kind: 'FEEDER', name: 'Le Sueur', minutes: 25, bearing: 50, scene: 30, note: 'A farm town. A few kids drive in whenever a show is on.' },
    { id: 'new-ulm', kind: 'FEEDER', name: 'New Ulm', minutes: 30, bearing: 295, scene: 50, note: 'A German-heritage town with a few bars and a pair of garage bands.' },
    { id: 'minneapolis', kind: 'PEER', name: 'Minneapolis and St. Paul', minutes: 85, bearing: 50, slug: 'minneapolis', note: 'The big scene up the highway. Most good bands live there, and they pass through only as a fill date.' },
    { id: 'rochester', kind: 'PEER', name: 'Rochester', minutes: 85, bearing: 105, scene: 900, note: 'A medical city east on the highway, much bigger and not much like you.' },
    { id: 'st-cloud', kind: 'PEER', name: 'St. Cloud', minutes: 100, bearing: 5, scene: 700, note: 'A college town of about your size and a long drive north.' }
  ],

  chokepoints: [{ id: 'river-bridge', name: 'the bridge to North Mankato', p: .02 }],

  hoods: [
    { id: 'old-town', name: 'Old Town', note: 'Brick storefronts, bars, coffee shops and the old river district. Most of what is left of the scene is here.', route: 'downtown' },
    { id: 'downtown', name: 'downtown and the riverfront', note: 'A bar strip and the river trail. The trail floods every April.', route: 'downtown' },
    { id: 'campus-hill', name: 'the university hill', note: 'Student rentals and big old houses. Where basement shows land, until May.', route: 'campus' },
    { id: 'lower-north', name: 'Lower North', note: 'Older houses near the river, north of downtown. Basements, and neighbors who talk.', route: 'old-side' },
    { id: 'washington-park', name: 'Washington Park', note: 'An old-house neighborhood near downtown. Porches, and some quiet streets.', route: 'old-side' },
    { id: 'east-mankato', name: 'East Mankato and Lime Valley', note: 'Plain houses and small industry. Garages, and nobody is close.', route: 'work-side' },
    { id: 'madison-avenue', name: 'Madison Avenue', note: 'The retail strip and malls on the west side. Everything is a car ride.', route: 'campus' },
    { id: 'north-mankato-hood', name: 'North Mankato', note: 'Across the river with its own small downtown and strip malls.', route: 'town:north-mankato' },
    { id: 'st-peter-hood', name: 'St. Peter', note: 'A small college town fifteen minutes up the highway.', route: 'town:st-peter' }
  ],

  rooms: [
    { id: 'lower-north-basement', kind: 'HOUSE', hood: 'lower-north', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A basement in an old house near the river. The neighbors know the noise by heart and call early.' },
    { id: 'living-room-venue', kind: 'HOUSE', hood: 'campus-hill', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [70, 55, 45],
      pressure: 50, note: 'A living room that a local band turned into a venue. Small, friendly, and the neighbors have not complained yet.' },
    { id: 'storefront', kind: 'DIY', hood: 'old-town', cap: 100, rent: 70, deposit: 0, pa: .5, curfew: 1350, ac: false, sketch: 40, standing: [55, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'A rented storefront for all-ages bills, the kind the town had in the nineties. The rent is the risk.' },
    { id: 'old-town-bar', kind: 'BAR', hood: 'old-town', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'A long-running bar with local bands and a stage in the back. Cover bands pay better, and the owner knows it.' },
    { id: 'saloon-stage', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A saloon with a stage that lists shows well ahead. A patio with a space heater out front, and the river is close.' },
    { id: 'taproom', kind: 'SHOP', hood: 'old-town', cap: 80, rent: 40, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, sketch: 10, standing: [65, 65, 70], following: .3,
      note: 'A brewery taproom with a small stage. It takes punk bills early, and it wants the room empty by ten thirty.' },
    { id: 'ballroom', kind: 'HALL', hood: 'downtown', cap: 600, rent: 450, deposit: 200, pa: .8, curfew: 1380, ac: true, sketch: 10, standing: [50, 60, 60],
      owner: 'HALL_MANAGER', pressure: 45, note: 'A ballroom and event center. Punk is rare here, and the rent is for people who can fill it.' }
  ],

  contacts: ['minneapolis', 'sioux-falls-sd', 'des-moines-ia'],

  calendar: [
    { id: 'powwow', label: 'the pow-wow weekend', tag: 'festival', month: 9, week: 3, dows: [4, 5, 6], can: [.90, .85, .85], hoods: ['downtown', 'old-town'], elsewhere: [.97, .95, .95] },
    { id: 'harvest-fest', label: 'the harvest festival', tag: 'festival', month: 10, week: 2, dows: [5, 6], can: [.95, .92, .92] },
    { id: 'art-fair', label: 'the holiday art fair', tag: 'festival', month: 11, week: 4, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['downtown', 'old-town'], elsewhere: [1, .97, .97] },
    { id: 'beer-expo', label: 'the winter beer expo', tag: 'festival', month: 1, week: 3, dows: [5], can: [.95, .90, .90] },
    { id: 'hockey-nov', label: 'home hockey', tag: 'game', month: 11, weeks: [1, 4], dows: [4, 5], can: [.88, .97, .97], hoods: ['campus-hill'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27, pop: 3700000 },
    { name: 'Sioux Falls', state: 'SD', lat: 43.54, lon: -96.73, pop: 314000 },
    { name: 'Rochester', state: 'MN', lat: 44.02, lon: -92.47, pop: 120000 }
  ],
  roads: ['US 169', 'US 14', 'Highway 22', 'Highway 60', 'Highway 68'],

  words: {
    street: ['Front Street', 'Riverfront Drive', 'Madison Avenue', 'Stoltzman Road', 'Hubbard Avenue', 'US 169'],
    water: ['the Minnesota River', 'the Blue Earth River', 'the river trail'],
    hood: ['Old Town', 'Lower North', 'Lime Valley', 'East Mankato', 'North Mankato', 'Washington Park', 'Madison Avenue'],
    thing: ['bluff', 'river', 'tractor', 'hotdish', 'space heater', 'roundabout', 'snow day', 'farm kid'],
    weather: ['snow day', 'spring flood', 'ground blizzard']
  },

  events: [
    { id: 'MANKATO_MN_SNOW_169', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'A ground blizzard is closing the highway from the Cities.',
      title: 'The band from the Cities is stuck',
      body: 'US 169 is shut at the county line, and the Minneapolis band is sitting in a gas station with a dead phone and a half-eaten hotdish.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and wait for the plows', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van crawled in at ten and the room was still there, warm and loud.' },
        { id: 'LOCALS', label: 'Run the locals and play on', likely: 'A thin night, but the people who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The local bands played long and loose and the storm outside kept everyone in.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the plows had cleared the road by then.' }
      ] },

    { id: 'MANKATO_MN_POWWOW_WEEKEND', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival' },
      telegraph: 'A big weekend is on the river, and every room and parking lot is booked.',
      title: 'Every room is full, but not with punks',
      body: 'The festival has filled the hotels, the bars and the lots near downtown, and the crowd that came to town is not the one you wanted.',
      options: [
        { id: 'LATE', label: 'Push doors back until the crowds thin', likely: 'The ones who want more come late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened late and the regulars found you after the crowds went home.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The festival wins most of the crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd went to the festival, and only the regulars came.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and a few people could not make the new night.' }
      ] },

    { id: 'MANKATO_MN_RIVER_TRAIL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [3, 4, 5] },
      telegraph: 'The river is over the trail, and the bar on the bend has water in the lot.',
      title: 'The river is in the parking lot',
      body: 'The spring melt has the river up to the lot behind the bar, and the street is an ankle-deep creek with a sign that says the road is closed.',
      options: [
        { id: 'EARLY', label: 'Open early and send people to the high lot', likely: 'They walk, and it is a damp night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You sent everyone to the high lot, and they walked in with wet shoes.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The water keeps people away.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list stayed home to watch the water, and the room was quiet.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the water was down a little.' }
      ] }
  ]
});
