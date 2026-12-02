SB.Cities.register('brooklyn-ny', {
  v: 1,
  slug: 'brooklyn-ny',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['new york city', 'nyc', 'mta', 'metropolitan transportation authority', 'village voice', 'brooklynvegan', 'brooklyn magazine', 'bushwick daily', 'bkmag', 'gothamist',
           'amny', 'stereogum', 'pastemagazine', 'paste magazine', 'rolling out', 'bandsintown', 'songkick', 'brooklyn nets', 'barclays center', 'coney island',
           'mermaid parade', 'west indian american day carnival', 'west indian day parade', 'labor day carnival', 'celebrate brooklyn', 'prospect park', 'smorgasburg',
           'department of buildings', 'nypd', 'path train', 'new york department of environmental protection', 'bklyner', 'brownstoner', 'nyc.gov', 'central park',
           'mayor adams', 'hamptons', 'brooklyn bridge park', 'mcu park', 'citi field', 'yankee stadium', 'madison square garden', 'new york post', 'daily news',
           'wnyc', 'wfmu', 'long island rail road', 'lirr', 'nj transit', 'staten island ferry', 'hurricane sandy', 'superstorm sandy'],
  blocklist: ['brooklynvegan*', 'village voice*', 'gothamist*', 'bushwick daily*', 'celebrate brooklyn*', 'smorgasburg*', 'barclays center*'],

  blurb: ['Loft rooms, club rooms and Sunday matinees in a borough of its own, with a long hardcore memory and a train ride to everything.',
          'The scene is many scenes at once, and every room is one lease from closing.'],
  hard: 'Landlords and inspectors close rooms; the train ride decides who comes.',
  region: 'the Northeast',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Manhattan', state: 'NY', lat: 40.78, lon: -73.97 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17 },
    { name: 'Boston', state: 'MA', lat: 42.36, lon: -71.06 },
    { name: 'Montreal', state: 'QC', lat: 45.50, lon: -73.57 }
  ],

  tilt: [
    { fan: 'emo', band: 'hardcore', d: .08, reason: 'Screamo and hardcore share bills everywhere, and one crowd goes to both.' }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Brooklyn' },
    { id: 'ridgewood', kind: 'FEEDER', name: 'Ridgewood', minutes: 20, bearing: 25, note: 'Right over the Queens line on the same train. Club rooms and a record shop that does shows.' },
    { id: 'queens', kind: 'FEEDER', name: 'Long Island City and Astoria', minutes: 25, bearing: 5, note: 'Across the East River. Punk and metal club nights.' },
    { id: 'jersey-city', kind: 'FEEDER', name: 'Jersey City', state: 'NJ', minutes: 35, bearing: 300, beyond: 'hudson-tunnels', note: 'A train ride under the river. A bar, a hall and a DIY house take punk bills.', scene: 90, rooms: [
      { id: 'jc-bar', kind: 'BAR', hood: 'jersey-city-hood', cap: 250, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
        standing: [45, 65, 70], note: 'A bar room a train ride under the river. The owner likes the door and tires of the noise.' },
      { id: 'jc-house', kind: 'HOUSE', hood: 'jersey-city-hood', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
        pressure: 50, note: 'A band opened its own house across the river. The neighbors set the limit.' }
    ] },
    { id: 'staten-island', kind: 'FEEDER', name: 'Staten Island', minutes: 50, bearing: 215, note: 'Over the bridge or on the ferry. Suburban kids with their own basement scene.' },
    { id: 'newark', kind: 'FEEDER', name: 'Newark', state: 'NJ', minutes: 50, bearing: 275, beyond: 'hudson-tunnels', note: 'Heavy and hardcore bills in a few halls and bars.' },
    { id: 'new-york', kind: 'PEER', name: 'Manhattan', minutes: 25, bearing: 340, slug: 'new-york', note: 'The bigger metro across the bridge. A peer with its own rooms, not part of this borough.' },
    { id: 'long-island', kind: 'PEER', name: 'Long Island', minutes: 60, bearing: 90, slug: 'long-island-ny', note: 'Suburban hardcore with many shows a week.' },
    { id: 'new-brunswick', kind: 'PEER', name: 'New Brunswick', state: 'NJ', minutes: 60, bearing: 235, slug: 'new-brunswick-nj', note: 'A basement scene with a long history.' }
  ],

  chokepoints: [{ id: 'hudson-tunnels', name: 'the Hudson tunnels', p: .02 }],

  hoods: [
    { id: 'bushwick', name: 'Bushwick', route: 'work-side', note: 'Warehouses, lofts and walk-ups. The center of the underground, with most of the small rooms.' },
    { id: 'ridgewood-hood', name: 'Ridgewood', route: 'old-side', note: 'Brick rowhouses and old industrial blocks over the Queens line. Club rooms and a record shop.' },
    { id: 'east-williamsburg', name: 'East Williamsburg', route: 'work-side', note: 'Warehouses and industrial blocks. It held the best-known loft rooms, and the permits caught up with them.' },
    { id: 'greenpoint', name: 'Greenpoint', route: 'old-side', note: 'Polish rowhouses and new condos. A heavy bar here was shut by an inspector.' },
    { id: 'downtown', name: 'Williamsburg and downtown', route: 'downtown', note: 'Bars, tourists and towers. Rent too high for kids, big rooms and few DIY.' },
    { id: 'crown-heights', name: 'Crown Heights and Bed-Stuy', route: 'old-side', note: 'Brownstones and rowhouses, basements, community halls and roommate houses.' },
    { id: 'gowanus', name: 'Gowanus and Sunset Park', route: 'work-side', note: 'Warehouses, rehearsal studios and loading docks by the canal and the waterfront.' },
    { id: 'flatbush', name: 'Flatbush and Ditmas Park', route: 'campus', note: 'Big old houses with porches and basements, a college crowd and the park with its summer shows.' },
    { id: 'south-end', name: 'Bay Ridge and the south end', route: 'campus', note: 'Family houses and the beach. A few old halls and a seasonal boardwalk, a long ride from the scene.' },
    { id: 'jersey-city-hood', name: 'Jersey City', route: 'town:jersey-city', note: 'A bar, a hall and a house a train ride under the river.' }
  ],

  rooms: [
    { id: 'crown-heights-parlor', kind: 'HOUSE', hood: 'crown-heights', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
      pressure: 55, start: true, note: 'A brownstone basement and a roommate living room. Over by ten, and a landlord and a noise call away from done.' },
    { id: 'greenpoint-rowhouse', kind: 'HOUSE', hood: 'greenpoint', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [60, 60, 50],
      pressure: 55, note: 'An old rowhouse cellar between condo towers. The new neighbors have never heard a kick drum.' },
    { id: 'bushwick-loft', kind: 'DIY', hood: 'bushwick', cap: 200, rent: 80, deposit: 0, pa: .6, ages: ['ALL'], curfew: 1380, ac: false, sketch: 50, standing: [55, 60, 45],
      pressure: 60, needs: ['VOUCH'], note: 'An underground room in a warehouse. The middle of the scene, one permit check from gone.' },
    { id: 'ridgewood-club', kind: 'CLUB', hood: 'ridgewood-hood', cap: 250, houseCosts: 150, split: .8, pa: .85, ages: ['A18'], curfew: 1500, ac: true, following: .5, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], pressure: 50, note: 'A night room with a back stage on a side street. Punk, hardcore and screamo, and a building inspector who knows the address.' },
    { id: 'bushwick-hall', kind: 'CLUB', hood: 'bushwick', cap: 350, houseCosts: 200, split: .8, pa: .9, ages: ['A18'], curfew: 1440, ac: true, following: .5, sketch: 15,
      standing: [50, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], pressure: 50, note: 'A big hall for a hardcore bill, with Sunday matinees. Occupancy checks are the weak point.' },
    { id: 'metal-bar', kind: 'BAR', hood: 'bushwick', cap: 220, soundFee: 60, pa: .75, ages: ['A21'], curfew: 1560, ac: true, following: .4, sketch: 10,
      standing: [45, 65, 75], pressure: 50, note: 'A heavy bar that takes metal, hardcore and punk. One bad complaint call and the owner moves.' },
    { id: 'loading-dock-loft', kind: 'HALL', hood: 'east-williamsburg', cap: 150, rent: 200, deposit: 75, pa: .6, ages: ['ALL'], curfew: 1350, ac: false, sketch: 30, standing: [55, 60, 55],
      owner: 'HALL_MANAGER', pressure: 55, note: 'An all-ages loft in a warehouse building, with rented sound. The permits are the question.' },
    { id: 'record-shop', kind: 'SHOP', hood: 'ridgewood-hood', cap: 60, pa: .4, curfew: 1320, ac: true, sketch: 10, standing: [70, 70, 75], following: .2,
      note: 'A record shop with a back wall for shows. Over by ten and the owner minds the retail rules.' },
    { id: 'park-bandshell', kind: 'OUTDOOR', hood: 'flatbush', cap: 200, rent: 25, pa: .4, curfew: 1140, ac: false, sketch: 30, standing: [60, 55, 45],
      note: 'A free summer afternoon bill in the park. A permit, a generator and one rain cloud decide it.' }
  ],

  contacts: ['new-york', 'long-island-ny', 'new-brunswick-nj', 'philadelphia', 'boston'],

  calendar: [
    { id: 'beach-parade', label: 'the beach-town costume parade', tag: 'parade', month: 6, week: 4, dows: [5], can: [.92, .90, .90], hoods: ['south-end'], elsewhere: [.95, .93, .93] },
    { id: 'carnival', label: 'the Caribbean carnival weekend', tag: 'parade', month: 9, week: 1, dows: [4, 5, 6], can: [.85, .85, .85], hoods: ['crown-heights'], elsewhere: [.95, .93, .93] },
    { id: 'summer-concerts', label: 'free park concert season', tag: 'festival', month: 7, week: 3, dows: [4, 5], can: [.95, .93, .93], hoods: ['flatbush'], elsewhere: [1, .98, .98] },
    { id: 'new-years-week', label: 'the new year week', tag: 'holiday', month: 12, week: 4, dows: [4, 5, 6], can: [.92, 1, 1.05] },
    { id: 'back-to-school', label: 'back to school week', tag: 'graduation', month: 9, week: 2, dows: [4, 5], can: [1.05, 1, 1] },
    { id: 'football-fall', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [5], can: [.95, .97, .97] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17, pop: 6000000 },
    { name: 'Boston', state: 'MA', lat: 42.36, lon: -71.06, pop: 4900000 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17, pop: 300000 },
    { name: 'Montreal', state: 'QC', lat: 45.50, lon: -73.57, pop: 4300000 }
  ],
  roads: ['I-278', 'the L train', 'the J and M trains', 'I-495', 'the Williamsburg Bridge', 'the Holland Tunnel'],

  words: {
    street: ['Flushing Avenue', 'Myrtle Avenue', 'Wyckoff Avenue', 'Metropolitan Avenue', 'Manhattan Avenue', 'Troutman Street', 'Bedford Avenue'],
    water: ['the East River', 'Newtown Creek', 'the Gowanus Canal', 'Jamaica Bay'],
    hood: ['Bushwick', 'Ridgewood', 'East Williamsburg', 'Greenpoint', 'Crown Heights', 'Bed-Stuy', 'Gowanus', 'Sunset Park', 'Flatbush', 'Ditmas Park'],
    thing: ['bodega', 'L train', 'loft', 'loading dock', 'dolly', 'parking ticket', 'hand stamp', 'rooftop'],
    weather: ['nor\'easter', 'heat advisory', 'slush']
  },

  events: [
    { id: 'BROOKLYN_NY_TUNNEL_CLOSED', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], chokepoint: true },
      telegraph: 'The trains are shut under the river this weekend and the touring band has to find another way in.',
      title: 'Across the bridge on foot',
      body: 'The tunnel is closed and the headliner is carrying amps on foot over the bridge. The line is already forming at the door.',
      options: [
        { id: 'WAIT', label: 'Hold the bill and let them walk in', likely: 'A late start and a thin first half.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The band walked in sweating at nine, and the room waited for them.' },
        { id: 'OPEN', label: 'Open with the locals and fill the hour', likely: 'The locals take a longer set.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The locals played long and the headliner played short, and nobody left.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date and costs trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and the trains were back, but not everyone could make it.' }
      ] },

    { id: 'BROOKLYN_NY_INSPECTOR', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'Somebody says the city sent an inspector to a loft two blocks over last weekend.',
      title: 'The inspector counts heads',
      body: 'A man with a clipboard walked in mid-set and is counting the room. The legal cap is on a sign by the door, and you are well over it.',
      options: [
        { id: 'CUT', label: 'Stop the door and cut to the legal cap', likely: 'Kids on the sidewalk. The room stays open.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You shut the door at the number on the sign, and the line went home angry but the room stayed open.' },
        { id: 'RISK', label: 'Say nothing and keep going', likely: 'A fine, or worse, if he comes back.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'He wrote something down and left. Nobody knows what the paper says yet.' }
      ] },

    { id: 'BROOKLYN_NY_CARNIVAL_BLOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'parade' },
      telegraph: 'A parade weekend closes the streets around the room and the van cannot get near.',
      title: 'The van circles for an hour',
      body: 'The streets are shut for the parade, and the loud music from the block bleeds into soundcheck. The van has been circling for an hour looking for a place to unload.',
      options: [
        { id: 'DOLLY', label: 'Park far and carry the gear by dolly', likely: 'A long walk and a tired band.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You wheeled the amps six blocks through the crowd, and the first band started late.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The bass from the street wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'Half the list never made it through the street, and the soundcheck was drowned out.' }
      ] },

    { id: 'BROOKLYN_NY_NOREASTER', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN', months: [9, 10, 11, 12, 1, 2, 3] },
      telegraph: 'A nor\'easter is coming up the coast and the cellar rooms are already damp.',
      title: 'Water in the cellar at soundcheck',
      body: 'An inch of water is on the floor of the cellar room at soundcheck, and the amps are sitting in it. Upstairs is a living room with half the capacity.',
      options: [
        { id: 'UPSTAIRS', label: 'Move the bill upstairs', likely: 'Crowded and quiet, and the neighbors listen.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You squeezed the bill into the living room and kept the cellar closed.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and mopped, and some of the kids could not come back.' }
      ] }
  ]
});
