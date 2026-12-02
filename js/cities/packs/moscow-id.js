SB.Cities.register('moscow-id', {
  v: 1,
  slug: 'moscow-id',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of idaho', 'uidaho', 'u of i', 'vandals', 'washington state university', 'wsu', 'cougars', 'cougs', 'uiargonaut', 'the argonaut', 'argonaut',
           'daily evergreen', 'moscow-pullman daily news', 'spokesman-review', 'spokesman', 'inlander', 'kuoi', 'krfp', 'wmtu', 'nwpb',
           'rendezvous in the park', 'lentil festival', 'national lentil festival', 'punk palouse fest', 'lionel hampton jazz festival', 'renaissance fair',
           'palouse empire mall', 'kenworthy', 'nuart', 'clearwater river casino', 'boomers garden', 'idaho transportation department',
           'schweitzer', 'pullman regional hospital', 'gritman', 'gritman medical center', 'schweitzer engineering laboratories',
           'avista', 'paradise creek', 'bsu', 'boise state', 'greyhound', 'amtrak', 'walmart', 'costco', 'safeway', 'bandsintown', 'reverbnation'],
  blocklist: ['university of idaho*', 'washington state*', 'daily evergreen*', 'spokesman-review*', 'lentil festival*', 'rendezvous in the park*', 'kenworthy*'],

  blurb: ['A college town on the wheat hills of the Palouse, with a twin college town eight miles over the state line. About five blocks of downtown, a long bar and a few old basements.',
          'Everyone knows everyone on the bill. One basement carried the scene for most of a decade and then the residents moved out. Spokane, an hour and a half north, is where the bigger shows go.'],
  hard: 'Few all-ages rooms; a house dies when the students graduate.',
  region: 'the Palouse',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Spokane', state: 'WA', lat: 47.66, lon: -117.43 },
    { name: 'Missoula', state: 'MT', lat: 46.87, lon: -113.99 },
    { name: 'Boise', state: 'ID', lat: 43.62, lon: -116.2 },
    { name: 'Seattle', state: 'WA', lat: 47.61, lon: -122.33 },
    { name: 'Tri-Cities', state: 'WA', lat: 46.23, lon: -119.2 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Moscow' },
    { id: 'pullman', kind: 'FEEDER', name: 'Pullman', state: 'WA', minutes: 15, bearing: 265, scene: 90, note: 'The twin college town over the state line. A student crowd, bars, and house shows on the steep college hill. Bands and kids cross freely.',
      rooms: [
        { id: 'pullman-house', kind: 'HOUSE', hood: 'pullman-hood', zone: 'pullman', cap: 60, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25,
          standing: [60, 60, 45], pressure: 50, note: 'A student house on the steep college hill with a living room cleared out for bands. It runs on the school year and the roommates.' },
        { id: 'pullman-bar', kind: 'BAR', hood: 'pullman-hood', zone: 'pullman', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
          standing: [45, 65, 70], note: 'A campus-side bar with a stage that takes local bands. On a football Saturday the whole street belongs to the game.' }
      ] },
    { id: 'troy', kind: 'FEEDER', name: 'Troy', minutes: 20, bearing: 75, note: 'A farm village east of the wheat. A few kids drive in.' },
    { id: 'palouse', kind: 'FEEDER', name: 'Palouse', state: 'WA', minutes: 20, bearing: 335, note: 'A tiny farm town on the river.' },
    { id: 'genesee', kind: 'FEEDER', name: 'Genesee', minutes: 25, bearing: 165, note: 'A grain town south of the college pair.' },
    { id: 'potlatch', kind: 'FEEDER', name: 'Potlatch', minutes: 25, bearing: 40, note: 'A mill village in the timber. Mill kids with a ride.' },
    { id: 'colfax', kind: 'FEEDER', name: 'Colfax', state: 'WA', minutes: 40, bearing: 305, note: 'A small county seat on the river to the northwest.' },
    { id: 'lewiston', kind: 'FEEDER', name: 'Lewiston', minutes: 40, bearing: 195, scene: 70, note: 'Down the long grade to the river valley. A town of its own with a casino, a few bars and a summer stage.',
      rooms: [
        { id: 'lewiston-stage', kind: 'OUTDOOR', hood: 'lewiston-hood', zone: 'lewiston', cap: 800, rent: 300, pa: .7, ages: ['ALL'], curfew: 1320, ac: false, outdoor: true, sketch: 5,
          standing: [50, 55, 70], note: 'A covered outdoor stage downtown, summers only. It is mostly country and jam bands, so a punk bill is a long shot.' }
      ] },
    { id: 'spokane', kind: 'PEER', name: 'Spokane', state: 'WA', minutes: 100, bearing: 350, slug: 'spokane-wa', note: 'The region\'s real scene, an hour and a half north. All-ages rooms and a hardcore fest.' },
    { id: 'coeur-d-alene', kind: 'PEER', name: 'Coeur d\'Alene', minutes: 105, bearing: 15, note: 'A resort town up US-95. Not a scene.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown on Main', route: 'downtown', note: 'The five-block spine: bars, a restored theater, restaurants with stages. The only place in town with a real door.' },
    { id: 'the-hill', name: 'the Hill and Greek row', route: 'campus', note: 'Big houses on the slope above the university. Loud, but not punk, and the source of the noise calls.' },
    { id: 'old-moscow', name: 'Old Moscow, west of Main', route: 'old-side', note: 'Old frame houses with basements, rented to students and locals. Where the one famous basement lived for most of a decade.' },
    { id: 'south-main', name: 'South Main and Styner', route: 'work-side', note: 'Apartment blocks, auto shops and storage lots. Cheap and ignored.' },
    { id: 'mountain-view', name: 'Mountain View and the north end', route: 'work-side', note: 'Newer duplexes, church lots and the big-box edge.' },
    { id: 'east-park', name: 'East City Park', route: 'old-side', note: 'A pavilion and ballfields where the summer music festival sets up.' },
    { id: 'sixth-street', name: 'Sixth Street and the campus edge', route: 'campus', note: 'Rental houses packed with students. The likeliest place for a new house show.' },
    { id: 'pullman-hood', name: 'Pullman, the college hill', route: 'town:pullman', note: 'Steeper and denser than Moscow, and the other half of the same scene.' },
    { id: 'lewiston-hood', name: 'Lewiston', route: 'town:lewiston', note: 'The river town at the bottom of the grade: a casino, a few bars and a summer stage.' }
  ],

  rooms: [
    { id: 'old-side-basement', kind: 'HOUSE', hood: 'old-moscow', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A basement under an old frame house on the west side. Local bands, free at the door, and a graduation date on everyone\'s mind.' },
    { id: 'sixth-house', kind: 'HOUSE', hood: 'sixth-street', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 55, 40],
      pressure: 55, note: 'A student rental with a living room and a porch. The roommates and the noise calls are the risk.' },
    { id: 'stage-restaurant', kind: 'SHOP', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['ALL'], curfew: 1380, ac: true, following: .2, sketch: 10,
      standing: [65, 65, 70], note: 'A restaurant on Main with a stage that goes all ages late on big nights. It has hit capacity once, and it depends on the owner\'s patience.' },
    { id: 'long-bar', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 75], note: 'A long bar with a stage that books touring and local bands. Twenty-one and over, so the kids stay outside.' },
    { id: 'old-theater', kind: 'HALL', hood: 'downtown', cap: 400, rent: 350, deposit: 100, pa: .8, curfew: 1380, ac: true, sketch: 5, standing: [55, 60, 65],
      owner: 'HALL_MANAGER', note: 'A restored old theater, rented and not run. A big room that costs more than a punk bill pulls.' },
    { id: 'park-pavilion', kind: 'OUTDOOR', hood: 'east-park', cap: 600, rent: 60, pa: .5, curfew: 1320, ac: false, outdoor: true, sketch: 10, standing: [60, 55, 50],
      note: 'A pavilion and field in the park, summer only. The city permit and the heat decide it.' }
  ],

  contacts: ['spokane-wa', 'missoula-mt', 'boise-id', 'seattle'],

  calendar: [
    { id: 'summer-fest', label: 'the summer music festival', tag: 'festival', month: 7, week: 3, dows: [4, 5], can: [.90, .85, .85], hoods: ['east-park'], elsewhere: [1, .97, .97] },
    { id: 'harvest-fest', label: 'the harvest festival in Pullman', tag: 'festival', month: 8, week: 3, dows: [4, 5, 6], can: [.90, .88, .88], elsewhere: [.95, .93, .93] },
    { id: 'jazz-fest', label: 'the jazz festival', tag: 'festival', month: 4, week: 4, dows: [3, 4, 5, 6], can: [.92, .88, .88], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'costume-fair', label: 'the spring costume fair', tag: 'fair', month: 5, week: 1, dows: [5, 6], can: [.95, .92, .92], hoods: ['downtown', 'east-park'], elsewhere: [1, 1, 1] },
    { id: 'punk-fest', label: 'the volunteer punk fest', tag: 'festival', month: 5, week: 3, dows: [4, 5], can: [1.12, 1.15, 1.10], hoods: ['downtown'], elsewhere: [1.02, 1.03, 1.03] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, week: 2, dows: [4, 5, 6], can: [.80, .75, .75] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.88, .95, .95] },
    { id: 'move-in', label: 'move-in week', tag: 'holiday', month: 8, week: 4, dows: [3, 4, 5], can: [1.08, 1.08, 1.05] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Spokane', state: 'WA', lat: 47.66, lon: -117.43, pop: 230000 },
    { name: 'Coeur d\'Alene', state: 'ID', lat: 47.68, lon: -116.78, pop: 55000 },
    { name: 'Missoula', state: 'MT', lat: 46.87, lon: -113.99, pop: 75000 },
    { name: 'Boise', state: 'ID', lat: 43.62, lon: -116.2, pop: 235000 }
  ],
  roads: ['US-95', 'ID-8', 'WA-270', 'US-195', 'Troy Road'],

  words: {
    street: ['Main', 'Sixth', 'Jackson', 'Deakin', 'Troy Road'],
    water: ['the Palouse River', 'the creek through town'],
    hood: ['Old Moscow', 'the Hill', 'Greek row', 'Sixth Street', 'South Main', 'Styner', 'Mountain View', 'the college hill'],
    thing: ['wheat', 'grade', 'lentils', 'Hill', 'harvest dust', 'state line'],
    weather: ['fog off the wheat', 'ice on the grade', 'drifting snow']
  },

  events: [
    { id: 'MOSCOW_ID_HARVEST_FEST', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [8] },
      telegraph: 'The harvest festival over the line in Pullman is pulling half the college crowd away this weekend.',
      title: 'Half your crowd went across the line',
      body: 'The festival in Pullman is on and everybody who has a ride is over there. The house show is three people and a dog.',
      options: [
        { id: 'LATE', label: 'Push the start late and catch them on the way back', likely: 'Some of them come back, tired.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started late and the festival crowd drifted back across the line after dark.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'A thin room.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .65 }],
          result: 'It was the bands, the host and one dog.' },
        { id: 'MOVE', label: 'Move it a week', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 7, respect: false }],
          result: 'You moved it a week, and not everyone could make the new date.' }
      ] },

    { id: 'MOSCOW_ID_GRADE_ICE', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'Ice and drifting snow are closing the grades, and the road bands drive in on.',
      title: 'The grade is closed',
      body: 'A van is due on the road from the river valley and the grade has been shut since noon. The band is sitting at the bottom with a full tank and no way up.',
      options: [
        { id: 'LOCALS', label: 'Fill the slot with a local band', likely: 'Less pull, but there is a show.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'A local band stepped in with one practice behind them, and the room stayed warm.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the plow got there first.' },
        { id: 'ACCEPT', label: 'Run it short and wait', likely: 'A thin first hour.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The openers played twice as long while the van sat at the bottom of the hill.' }
      ] },

    { id: 'MOSCOW_ID_TWO_SHIFTS', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 5], months: [5, 7] },
      telegraph: 'The bill is split in two: an early 21+ shift and a late all-ages one.',
      title: 'Two shifts on one night',
      body: 'The room wants a 21+ bill early and an all-ages bill late. The kids with a curfew get one set before they have to go.',
      options: [
        { id: 'KIDS', label: 'Put the best bands in the early all-ages slot', likely: 'The kids see everything. The bar crowd arrives late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The kids saw the bands they came for and the bar crowd caught the tail.' },
        { id: 'ACCEPT', label: 'Run the two shifts as planned', likely: 'The kids leave before the headliner.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The kids left at ten and the headliner played to the bar.' }
      ] }
  ]
});
