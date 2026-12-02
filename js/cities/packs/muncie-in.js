SB.Cities.register('muncie-in', {
  v: 1,
  slug: 'muncie-in',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['ball state university', 'ball state', 'bsu', 'ball state daily', 'ball brothers', 'ball corporation', 'ball memorial', 'indiana university health',
           'ivy tech', 'muncie community schools', 'delaware county fairgrounds', 'delaware county fair', 'muncie star press', 'star press', 'muncie journal',
           'the muncie free press', 'indiana public radio', 'wlbc', 'wmdh', 'destination muncie', 'muncie events', 'muncie musicfest', 'cornstock',
           'first thursday', 'old washington street festival', 'muncie air show', 'muncie gras', 'pruis hall', 'worthen arena', 'scheumann stadium',
           'cornerstone center for the arts', 'minnetrista', 'muncie children\'s museum', 'indiana pacers', 'indianapolis colts', 'indy 500',
           'indianapolis motor speedway', 'white river', 'general motors', 'borg warner', 'bsu football', 'mid-american conference',
           'ball state university health center', 'muncie sanitary district', 'delaware county sheriff', 'muncie police department', 'muncie city court',
           'midwest twin fests', 'bandsintown', 'songkick', 'eventbrite', 'wfyi', 'wish-tv', 'mirror indy', 'indianapolis business journal',
           'concordia college'],
  blocklist: ['ball state*', 'cornstock*', 'star press*', 'muncie gras*', 'muncie musicfest*', 'borg warner*'],

  blurb: ['A small college and old-factory town in flat east-central Indiana, where heavy bills share basements and a DIY beer bar.',
          'The students fill it in the fall and leave in May. Everyone at a show knows everyone, and Indianapolis is an hour down the highway.'],
  hard: 'Few rooms, a sound law with no clock, and a town that empties each summer.',
  region: 'the Midwest',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Indianapolis', state: 'IN', lat: 39.77, lon: -86.16 },
    { name: 'Fort Wayne', state: 'IN', lat: 41.08, lon: -85.14 },
    { name: 'Cincinnati', state: 'OH', lat: 39.10, lon: -84.51 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.00 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Muncie' },
    { id: 'yorktown', kind: 'FEEDER', name: 'Yorktown', minutes: 15, bearing: 300, note: 'A commuter suburb to the northwest; kids drive in, and nothing plays out there.' },
    { id: 'daleville', kind: 'FEEDER', name: 'Daleville', minutes: 20, bearing: 295, note: 'A small town west of Yorktown with a brewery that now and then lists a punk night.' },
    { id: 'selma', kind: 'FEEDER', name: 'Selma', minutes: 15, bearing: 80, scene: 100, note: 'A small town on the east side where a lodge hall has held all-ages metalcore bills.', rooms: [
      { id: 'selma-lodge', kind: 'HALL', hood: 'selma-hood', cap: 120, rent: 100, deposit: 50, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, sketch: 5, standing: [60, 60, 60],
        owner: 'HALL_MANAGER', note: 'A lodge hall out in the county. The closest thing to a metal room outside town, and out by half past ten.' }
    ] },
    { id: 'gaston', kind: 'FEEDER', name: 'Gaston', minutes: 20, bearing: 5, note: 'A farm town and a fairground; a stop for one week a year.' },
    { id: 'eaton', kind: 'FEEDER', name: 'Eaton', minutes: 15, bearing: 340, note: 'A small crossroads town.' },
    { id: 'anderson', kind: 'FEEDER', name: 'Anderson', minutes: 35, bearing: 270, note: 'A bigger old-industrial town with a larger rock and metal listing than here, and no all-ages punk room.' },
    { id: 'richmond-in', kind: 'PEER', name: 'Richmond', state: 'IN', minutes: 50, bearing: 105, note: 'A comparable factory town on the Ohio line.' },
    { id: 'marion', kind: 'PEER', name: 'Marion', minutes: 55, bearing: 335, note: 'A small city with a small scene.' },
    { id: 'indianapolis', kind: 'PEER', name: 'Indianapolis', minutes: 70, bearing: 235, slug: 'indianapolis', note: 'The big city: 18-plus rooms and all-ages punk bills.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Muncie', route: 'downtown', note: 'Taprooms, a few bars with a stage, an arts center and a monthly art night. Where the all-ages and 21-plus bills happen.' },
    { id: 'village', name: 'the Village', route: 'campus', note: 'The student strip by the university gate: bars, food, loud weekends and almost no DIY.' },
    { id: 'whitely', name: 'Whitely', route: 'old-side', note: 'Worn old houses and porches north of downtown, rented by musicians and artists on a budget. House-show country.' },
    { id: 'normal-city', name: 'Normal City', route: 'old-side', note: 'Old frame houses with basements near the river. Quiet streets and neighbors close.' },
    { id: 'avondale', name: 'Avondale', route: 'old-side', note: 'Older south-side blocks of small houses and corner shops.' },
    { id: 'east-central', name: 'East Central', route: 'work-side', note: 'Cheap rents, old factory ground and small garages. Fewer noise calls and fewer reasons to be there.' },
    { id: 'southside', name: 'the south side', route: 'work-side', note: 'Industrial edge: big sheds, parts yards and former plant buildings.' },
    { id: 'riverside', name: 'Riverside', route: 'old-side', note: 'The calm older stretch along the river, rentals and owners mixed.' },
    { id: 'northwest-edge', name: 'the northwest edge', route: 'campus', note: 'Apartment complexes and newer subdivisions where students and staff live.' },
    { id: 'selma-hood', name: 'Selma', route: 'town:selma', note: 'The small town east of Muncie with a lodge hall that takes all-ages bills.' }
  ],

  rooms: [
    { id: 'whitely-basement', kind: 'HOUSE', hood: 'whitely', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'An old frame house with a basement near campus. Low ceiling, close neighbors, and a furnace in the corner.' },
    { id: 'normal-city-basement', kind: 'HOUSE', hood: 'normal-city', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, note: 'A basement with a bat problem and a sump pump. The sound law hits at forty feet, and the next porch is closer than that.' },
    { id: 'whitely-house', kind: 'HOUSE', hood: 'whitely', cap: 45, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 50],
      pressure: 50, note: 'A regular rented house that posts its bills on the community calendar and takes local bands.' },
    { id: 'diy-bar', kind: 'DIY', hood: 'downtown', cap: 120, rent: 0, deposit: 0, pa: .5, ages: ['A21'], curfew: 1380, ac: true, sketch: 25, standing: [60, 65, 55],
      pressure: 50, note: 'A DIY bar room with a small stage and craft beer. Twenty-one most nights, and the sort of place that gets rebuilt and rebooked.' },
    { id: 'stage-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1410, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A downtown bar with a side-room stage and open mics. More cover band than punk, but it will take a local bill.' },
    { id: 'taproom', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 40, pa: .6, ages: ['ALL'], curfew: 1380, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A taproom with an outdoor stage. Its all-ages music day is the one night the heavy bands get a real bill.' },
    { id: 'studio-shop', kind: 'SHOP', hood: 'downtown', cap: 40, pa: .4, curfew: 1320, ac: true, sketch: 5, standing: [70, 70, 75], following: .2,
      note: 'A community studio and shop room for noise and electronic bills. Small, pay what you can, and over by ten.' }
  ],

  contacts: ['indianapolis', 'fort-wayne-in', 'dayton-oh', 'lafayette-in'],

  calendar: [
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 7, weeks: [2, 3], dows: [4, 5, 6], can: [.90, .88, .90] },
    { id: 'music-day', label: 'the free all-ages music day', tag: 'festival', month: 8, week: 3, dows: [5], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'fall-street-fest', label: 'the fall street music festival', tag: 'festival', month: 10, week: 2, dows: [5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'move-in', label: 'move-in week', tag: 'holiday', month: 8, week: 3, dows: [3, 4, 5, 6], can: [1.05, 1.0, 1.0], hoods: ['village', 'whitely', 'northwest-edge'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 3], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { curfewMinors: { weeknight: 1380, weekend: 1500, inForce: false } },

  points: [
    { name: 'Indianapolis', state: 'IN', lat: 39.77, lon: -86.16, pop: 2200000 },
    { name: 'Fort Wayne', state: 'IN', lat: 41.08, lon: -85.14, pop: 420000 },
    { name: 'Dayton', state: 'OH', lat: 39.76, lon: -84.19, pop: 800000 }
  ],
  roads: ['I-69', 'State Road 3', 'State Road 67', 'State Road 32', 'McGalliard Road'],

  words: {
    street: ['Jackson Street', 'Walnut Street', 'Madison Street', 'Tillotson Avenue', 'McGalliard Road', 'University Avenue'],
    water: ['the river'],
    hood: ['Whitely', 'Normal City', 'Avondale', 'East Central', 'Riverside', 'the Village'],
    thing: ['furnace', 'sump pump', 'canning jar', 'porch light', 'corn field', 'old plant'],
    weather: ['ice storm', 'tornado watch', 'humid thunderstorm']
  },

  events: [
    { id: 'MUNCIE_IN_FORTY_FEET', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['HOUSE'] },
      telegraph: 'The basement ceiling is low, the furnace is kicking on, and a neighbor three doors down is out on the porch.',
      title: 'Heard from three doors down',
      body: 'The town does not have a quiet hour. It has a rule that sound audible at forty feet is a problem at any hour, and the neighbor on the porch can hear the second band from a lot farther than that.',
      options: [
        { id: 'DOWN', label: 'Turn it down and keep the doors shut', likely: 'A flatter sound, and the porch goes quiet.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The bands played it low with the furnace ticking, and the neighbor went back inside.' },
        { id: 'EARLY', label: 'Start early and finish before dark', likely: 'A short night, and the crowd still gets in.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened doors early and finished before the street got quiet, so the call never came.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Someone calls, and the host hears about it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The neighbor called after the second band, and the room was thin by the last set.' }
      ] },

    { id: 'MUNCIE_IN_TAPROOM_CLOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], calendar: 'festival' },
      telegraph: 'The all-ages day downtown is set to end at eleven, and one more band got added late.',
      title: 'One band too many',
      body: 'The taproom bill runs until eleven, and a late addition bumped every slot back. The under-fifteen crowd has a curfew of its own, and a parent is watching the clock by the door.',
      options: [
        { id: 'CUT', label: 'Cut every set short and end on time', likely: 'Everyone plays, and nobody gets a full set.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The sets ran short and the room stayed full, and the last band thanked you for the ten minutes.' },
        { id: 'EARLY', label: 'Open earlier and keep the full sets', likely: 'A long afternoon, and the kids get home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }],
          result: 'You opened an hour early and kept every set, so the kids were out the door before the clock mattered.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The young ones leave mid-set.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The youngest kids were pulled out in the middle of the headliner, and the room felt it.' }
      ] },

    { id: 'MUNCIE_IN_MOVE_IN_FLOOR', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'holiday', months: [8] },
      telegraph: 'A touring band wrote from the highway: Thursday night between Indianapolis and Fort Wayne, and could they sleep on a floor.',
      title: 'Every floor is taken',
      body: 'It is move-in week, and every rented house in Whitely has a freshman asleep on the couch. The band is already on the highway and has nowhere to be after the set.',
      options: [
        { id: 'YES', label: 'Put them up in your own place', likely: 'A crowded night, but they are in a good mood.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'Four people slept in your front room, and the set the next night was better for it.' },
        { id: 'NO', label: 'Tell them to find a motel', likely: 'They play tired and leave early.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'They drove on to a motel after the set and played it like they were already in the van.' }
      ] },

    { id: 'MUNCIE_IN_ART_NIGHT', when: 'WEEK', tier: 'REAL', weight: 1, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['DIY', 'BAR'] },
      telegraph: 'The monthly art night is on, and a singer-songwriter set is on the corner down the street.',
      title: 'The art night crowd',
      body: 'Downtown is full of people walking from stop to stop, and none of them want a heavy bill. The DIY bar has to fight a quiet set a block away for every head that passes the door.',
      options: [
        { id: 'LATE', label: 'Push the start back until the walkers are gone', likely: 'A late start, but the right crowd shows up.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You held the doors until the art walkers thinned out, and the ones who stayed were the ones who wanted it loud.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Some wander in, most keep walking.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'A few walkers wandered in for a song and left, and the regulars carried the night.' }
      ] }
  ]
});
