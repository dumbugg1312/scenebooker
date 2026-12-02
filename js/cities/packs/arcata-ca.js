SB.Cities.register('arcata-ca', {
  v: 1,
  slug: 'arcata-ca',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['visit humboldt', 'visitredwoods', 'redwood acres', 'humboldt county fair', 'arcata bay oyster festival', 'redwood coast music festival',
           'north country fair', 'kmud', 'krfh', 'khum', 'lost coast outpost', 'north coast journal', 'the lumberjack', 'humboldt state', 'cal poly humboldt', 'hsu',
           'humboldt county fairgrounds', 'richardson grove', 'last chance grade', 'arts alive', 'arcata lantern floating ceremony', 'arcata lantern ceremony',
           'arcata oyster festival', 'kinetic sculpture race', 'humboldt redwoods', 'arcata community forest', 'arcata plaza', 'redwood national park',
           'humboldt bay', 'bandsintown', 'eventbrite', 'reddit', 'dodiy', 'humboldt', 'redwood coast', 'mad river'],
  blocklist: ['humboldt*', 'cal poly humboldt*', 'north coast journal*', 'lost coast outpost*', 'kinetic sculpture*', 'redwood coast music*'],

  blurb: ['Fog, redwoods and a small, kind crowd on a bay six hours from anywhere. A sober all-ages room and a skate park keep the shows going.',
          'Folk-punk outdraws hardcore, everyone knows everyone, and the rooms keep closing under the same few landlords.'],
  hard: 'Six hours from anywhere, and the rooms keep closing.',
  region: 'the North Coast',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Santa Rosa', state: 'CA', lat: 38.45, lon: -122.71 },
    { name: 'San Francisco', state: 'CA', lat: 37.77, lon: -122.42 },
    { name: 'Portland', state: 'OR', lat: 45.52, lon: -122.68 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Arcata' },
    { id: 'mckinleyville', kind: 'FEEDER', name: 'McKinleyville', minutes: 10, bearing: 5, scene: 100, note: 'A suburb up the road: kids with garages and sheds.', rooms: [
      { id: 'mck-garage', kind: 'HOUSE', hood: 'mckinleyville-hood', cap: 50, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
        pressure: 50, note: 'A garage or a shed in the suburb north of town. The neighbors are close and the fog hides the noise less than you hope.' }
    ] },
    { id: 'blue-lake', kind: 'FEEDER', name: 'Blue Lake', minutes: 15, bearing: 80, scene: 100, note: 'A small riverside town with a veterans\' hall.', rooms: [
      { id: 'memorial-hall', kind: 'HALL', hood: 'blue-lake-hood', cap: 200, rent: 100, deposit: 50, pa: .5, ages: ['ALL'], curfew: 1320, ac: true, sketch: 5, standing: [60, 60, 60],
        owner: 'HALL_MANAGER', note: 'A veterans\' memorial hall. It needs a sponsor, and everything stops at ten.' }
    ] },
    { id: 'trinidad', kind: 'FEEDER', name: 'Trinidad', minutes: 20, bearing: 5, note: 'A coastal village up the highway.' },
    { id: 'eureka', kind: 'FEEDER', name: 'Eureka', minutes: 20, bearing: 170, scene: 100, note: 'The county seat. Older bars, a veterans\' hall and an old waterfront district that keeps losing rooms.', rooms: [
      { id: 'vets-hall', kind: 'HALL', hood: 'eureka-hood', cap: 250, rent: 150, deposit: 75, pa: .6, ages: ['ALL'], curfew: 1350, ac: false, sketch: 15, standing: [60, 60, 65],
        owner: 'HALL_MANAGER', pressure: 45, note: 'A veterans\' hall that hosts all-ages metal and rock. Cash only, and the hall board decides.' },
      { id: 'eureka-bar', kind: 'BAR', hood: 'eureka-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10, standing: [45, 65, 70],
        pressure: 50, note: 'A comedy club that gives slow weeknights to metal. A tavern nearby took punk shows until its lease ended.' }
    ] },
    { id: 'fortuna', kind: 'FEEDER', name: 'Fortuna', minutes: 35, bearing: 165, note: 'A small valley town south of the bay.' },
    { id: 'chico', kind: 'PEER', name: 'Chico', minutes: 215, bearing: 130, slug: 'chico-ca', beyond: 'slide-roads', note: 'A bigger college-town scene over the mountains on a road that a slide can close.' },
    { id: 'santa-rosa', kind: 'PEER', name: 'Santa Rosa', minutes: 215, bearing: 170, slug: 'santa-rosa-ca', beyond: 'slide-roads', note: 'The nearest big metro scene, down a highway that slides close.' }
  ],

  chokepoints: [{ id: 'slide-roads', name: 'the slides on the mountain highway and the coast road', p: .05 }],

  hoods: [
    { id: 'plaza', name: 'the Plaza and downtown', route: 'downtown', note: 'A green square ringed by bars, a cinema-lounge, cafes and shops. A noise cap keeps it quiet after ten.' },
    { id: 'northtown', name: 'Northtown', route: 'old-side', note: 'Older houses and shops by the college. Student rentals, with porches and garages.' },
    { id: 'sunny-brae', name: 'Sunny Brae', route: 'campus', note: 'Hillside streets of small houses toward the college. House-show country.' },
    { id: 'valley-west', name: 'Valley West', route: 'campus', note: 'Tract houses on the north edge. Quiet and far from everything.' },
    { id: 'samoa-boulevard', name: 'Samoa Boulevard', route: 'work-side', note: 'A cheap commercial strip toward the bay: old industrial units and a skate park.' },
    { id: 'bayside', name: 'Bayside and Jacoby Creek', route: 'old-side', note: 'Green, rural streets east of town. Far from the neighbors, and from the kids.' },
    { id: 'marsh-trail', name: 'the marsh and the bay trail', route: 'old-side', note: 'The wastewater marsh and trails on the south edge. Where the lantern night lets out.' },
    { id: 'mckinleyville-hood', name: 'McKinleyville', route: 'town:mckinleyville', note: 'A suburb north up the highway, mostly garages and sheds.' },
    { id: 'blue-lake-hood', name: 'Blue Lake', route: 'town:blue-lake', note: 'A small riverside town with a hall east of the bay.' },
    { id: 'eureka-hood', name: 'Eureka', route: 'town:eureka', note: 'The county seat down the bay: older bars, a veterans\' hall and an old waterfront district.' }
  ],

  rooms: [
    { id: 'brae-living-room', kind: 'HOUSE', hood: 'sunny-brae', cap: 40, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [70, 60, 40],
      pressure: 50, start: true, note: 'A hillside student house with the couch pushed out of the front room. The landlord and the neighbors are the risk.' },
    { id: 'northtown-garage', kind: 'HOUSE', hood: 'northtown', cap: 50, hostCut: 0, pa: .4, ages: ['ALL'], curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 55, note: 'A garage and yard in the older streets by the college. A noise call ends it.' },
    { id: 'sober-room', kind: 'DIY', hood: 'plaza', cap: 100, rent: 60, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1320, ac: false, sketch: 15, standing: [75, 65, 50],
      pressure: 50, needs: ['VOUCH'], note: 'The sober all-ages room at the center of the scene. No alcohol, a table of free tea and a landlord who could change his mind.' },
    { id: 'skate-park', kind: 'DIY', hood: 'samoa-boulevard', cap: 150, rent: 0, deposit: 0, pa: .4, ages: ['ALL'], curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [60, 60, 45],
      pressure: 55, note: 'A skate park on the bay road. Fog, a generator and the city decide whether the bill happens.' },
    { id: 'cinema-bar', kind: 'BAR', hood: 'plaza', cap: 200, soundFee: 50, pa: .7, ages: ['ALL', 'A21'], curfew: 1500, ac: true, following: .4, sketch: 10,
      standing: [50, 65, 70], note: 'A cinema-lounge and a brewpub that take local and touring bills, some all ages. The owners\' patience is the whole risk.' }
  ],

  contacts: ['chico-ca', 'santa-rosa-ca', 'eugene-or'],

  calendar: [
    { id: 'oyster-fest', label: 'the oyster festival', tag: 'festival', month: 4, week: 3, dows: [5, 6], can: [.90, .88, .88], hoods: ['plaza'], elsewhere: [1, 1, 1] },
    { id: 'lantern-night', label: 'the lantern night on the marsh', tag: 'festival', month: 8, week: 2, dows: [5], can: [.92, .90, .90], hoods: ['marsh-trail'], elsewhere: [1, 1, 1] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 8, weeks: [3, 4], dows: [4, 5, 6], can: [.95, .90, .90], hoods: ['eureka-hood'], elsewhere: [1, 1, 1] },
    { id: 'music-fest', label: 'the big summer music festival', tag: 'festival', month: 9, week: 1, dows: [4, 5, 6], can: [.92, .88, .88], hoods: ['eureka-hood'], elsewhere: [1, .97, .97] },
    { id: 'first-saturday', label: 'first Saturday art night', tag: 'festival', month: 10, week: 1, dows: [5], can: [.92, .95, .95], hoods: ['plaza'], elsewhere: [1, 1, 1] },
    { id: 'spring-break', label: 'finals and spring break', tag: 'graduation', month: 5, week: 2, dows: [4, 5, 6], can: [.80, .75, .75] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [5], can: [.90, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  tilt: [
    { fan: 'folk-punk', band: 'folk-punk', d: .08, reason: 'A folk-punk show drew a notably large crowd of kids and older heads.' }
  ],

  points: [
    { name: 'Santa Rosa', state: 'CA', lat: 38.45, lon: -122.71, pop: 486000 },
    { name: 'San Francisco', state: 'CA', lat: 37.77, lon: -122.42, pop: 4700000 },
    { name: 'Portland', state: 'OR', lat: 45.52, lon: -122.68, pop: 2500000 },
    { name: 'Redding', state: 'CA', lat: 40.59, lon: -122.39, pop: 180000 }
  ],
  roads: ['US 101', 'Highway 299', 'Highway 36'],

  words: {
    street: ['G Street', 'H Street', '7th Street', 'Samoa Boulevard', 'Sunset Avenue'],
    water: ['the bay', 'the slough', 'the river', 'the marsh'],
    hood: ['Northtown', 'Sunny Brae', 'Valley West', 'Bayside', 'Jacoby Creek'],
    thing: ['fog', 'redwood', 'skate park', 'slide', 'tea table', 'rain gear', 'bike rack'],
    weather: ['thick fog', 'steady rain', 'slide watch']
  },

  events: [
    { id: 'ARCATA_CA_SLIDE', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [11, 12, 1, 2, 3], chokepoint: true },
      telegraph: 'A slide shut the mountain highway and the touring band is somewhere on the wrong side of it.',
      title: 'The road is closed',
      body: 'A slide took out the highway and the band that was due at four is still in the van. They will be here at eleven, and the room has to close at ten.',
      options: [
        { id: 'MOVE', label: 'Move it a day so they can sleep', likely: 'Breaks the date. Costs trust with the locals.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the van rolled in at dawn to a floor and a pot of coffee.' },
        { id: 'LOCALS', label: 'Run the locals first and the late band last', likely: 'A long, thin night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The locals filled the early hours, and the van made the last slot with ten minutes to play.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The band misses most of it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The headliner pulled in with the last song of the night, and the floor was nearly empty.' }
      ] },

    { id: 'ARCATA_CA_TEA_TABLE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'An old head from the bar heard there is no beer at the sober room.',
      title: 'Only tea on the table',
      body: 'The sober room has a no-alcohol rule and a table of free tea. An old head from the bar shows up, sees it, and says out loud what he thinks.',
      options: [
        { id: 'TEA', label: 'Hand him a cup and keep the rule', likely: 'The kids love it, and he leaves.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'He drank the tea, stayed for one band, and told the bar the kids were better than he expected.' },
        { id: 'LET', label: 'Let him take it outside', likely: 'Trouble for the rule, and a bad feel in the room.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'A few of the older heads followed him out, and the room felt thinner without them.' }
      ] },

    { id: 'ARCATA_CA_FOG', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN' },
      telegraph: 'The fog came in off the bay and the rain behind it.',
      title: 'The generator coughs',
      body: 'The fog is so thick the lot lights glow, and the rain is on top of it. The kids are on bikes in rain gear, and the generator at the skate park is coughing.',
      options: [
        { id: 'INSIDE', label: 'Move the bill to the sober room', likely: 'Fewer people fit, and the neighbors get a say.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'You squeezed in under a roof and the crowd steamed up the windows.' },
        { id: 'ACCEPT', label: 'Run it outside under a tarp', likely: 'Wet, and thinner by the end.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The tarp sagged and the generator quit twice, and the ones who stayed sang the last song unplugged.' }
      ] }
  ]
});
