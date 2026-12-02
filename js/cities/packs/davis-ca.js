SB.Cities.register('davis-ca', {
  v: 1,
  slug: 'davis-ca',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of california davis', 'uc davis', 'ucd', 'the california aggie', 'california aggie', 'aggie', 'aggies', 'kdvs', 'picnic day', 'whole earth festival',
           'mondavi center', 'freeborn hall', 'davis farmers market', 'davis double century', 'burning bike festival', 'blues harvest', 'turkey trot',
           'davis police', 'city of davis', 'yolo county', 'yolo causeway', 'davis enterprise', 'sacramento bee', 'sacramento news and review', 'newsreview',
           'capradio', 'localwiki', 'davis wiki', 'amtrak', 'capitol corridor', 'unitrans', 'sacramento kings', 'bandsintown', 'davis joint unified', 'woodland opera house', 'delta of venus', 'sudwerk', 'dos coyotes', 'in-n-out', 'tower records'],
  blocklist: ['kdvs*', 'california aggie*', 'picnic day*', 'whole earth festival*', 'davis enterprise*', 'mondavi*', 'unitrans*'],

  blurb: ['A campus town where shows live in rented living rooms and the donation jar pays. The houses come and go with the lease year.',
          'Bikes are the vehicle, the bar scene is thin, and half the undergraduates can only get into a house.'],
  hard: 'One noise complaint ends the night, and the hosts graduate.',
  region: 'the Valley',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Sacramento', state: 'CA', lat: 38.58, lon: -121.49 },
    { name: 'San Francisco', state: 'CA', lat: 37.77, lon: -122.42 },
    { name: 'Oakland', state: 'CA', lat: 37.80, lon: -122.27 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Davis' },
    { id: 'woodland', kind: 'FEEDER', name: 'Woodland', minutes: 15, bearing: 335, scene: 60, note: 'A farm town with a downtown dive bar that books punk. A few kids drive down.', rooms: [
      { id: 'woodland-bar', kind: 'BAR', hood: 'woodland-hood', cap: 100, soundFee: 30, pa: .5, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
        standing: [50, 65, 65], note: 'A downtown dive bar that books punk, rock and rockabilly, 21 and over. The owner\'s patience is the limit.' }
    ] },
    { id: 'dixon', kind: 'FEEDER', name: 'Dixon', minutes: 15, bearing: 245, scene: 25, note: 'A small farm town on the interstate. No scene known, but a few kids with cars.' },
    { id: 'winters', kind: 'FEEDER', name: 'Winters', minutes: 20, bearing: 300, scene: 20, note: 'A tiny orchard town: a theater and a few bars.' },
    { id: 'west-sacramento', kind: 'FEEDER', name: 'West Sacramento', minutes: 15, bearing: 80, scene: 80, beyond: 'causeway', note: 'An industrial riverside city with an all-ages pizza room, on the far side of the causeway.', rooms: [
      { id: 'pizza-room', kind: 'DIY', hood: 'west-sac-hood', cap: 100, rent: 60, pa: .5, curfew: 1320, ac: true, outdoor: false, sketch: 30, standing: [60, 60, 45],
        pressure: 50, note: 'An all-ages pizza place with a stage for rock, punk and rockabilly. The owner decides, and nobody is sure it is still open.' }
    ] },
    { id: 'sacramento', kind: 'PEER', name: 'Sacramento', minutes: 25, bearing: 80, slug: 'sacramento', beyond: 'causeway', note: 'The metro\'s all-ages halls and Midtown rooms: an older, bigger scene.' },
    { id: 'vallejo', kind: 'PEER', name: 'Vallejo and the North Bay', minutes: 50, bearing: 215, slug: 'vallejo-ca', note: 'A small hardcore and punk scene a drive down the interstate.' }
  ],

  chokepoints: [
    { id: 'causeway', name: 'the causeway', p: .03 }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Davis', route: 'downtown', note: 'Cafes, a few bars and the train depot by the campus edge. 21 and over, mostly.' },
    { id: 'old-north', name: 'Old North Davis', route: 'old-side', note: 'Older bungalows on shaded streets: rented houses with front rooms.' },
    { id: 'east-davis', name: 'East Davis', route: 'old-side', note: 'Newer ranch houses and student rentals. Garages and backyards.' },
    { id: 'south-davis', name: 'South Davis', route: 'campus', note: 'Apartment complexes and bike paths, with hundreds of renters and a management office.' },
    { id: 'west-davis', name: 'West Davis', route: 'campus', note: 'Newer suburban blocks, families and orchards. Quiet streets and early bedtimes.' },
    { id: 'north-davis', name: 'North Davis', route: 'work-side', note: 'Warehouses, storage units and the rail line. Cheap units on the edge of town.' },
    { id: 'woodland-hood', name: 'Woodland', route: 'town:woodland', note: 'A farm-town downtown with a dive bar, a short drive up the highway.' },
    { id: 'west-sac-hood', name: 'West Sacramento', route: 'town:west-sacramento', note: 'An industrial riverside city across the causeway.' }
  ],

  rooms: [
    { id: 'old-north-house', kind: 'HOUSE', hood: 'old-north', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [75, 55, 40],
      pressure: 55, start: true, note: 'A rented bungalow front room, free with donations. One noise complaint and a landlord are all that stand in the way.' },
    { id: 'east-house', kind: 'HOUSE', hood: 'east-davis', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 55, 40],
      pressure: 55, note: 'A student house with a garage that lets bands play loud and late. The noise code is the risk, and the neighbors know the schedule.' },
    { id: 'south-court', kind: 'HOUSE', hood: 'south-davis', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [70, 55, 40],
      pressure: 55, note: 'An apartment-block courtyard or backyard. Management and the neighbors upstairs decide how long it lasts.' },
    { id: 'open-house-yard', kind: 'HOUSE', hood: 'downtown', cap: 150, hostCut: 0, pa: .5, curfew: 1140, ac: false, outdoor: true, sketch: 30, standing: [70, 60, 40],
      pressure: 50, note: 'A downtown backyard that holds a nine-band day once a year. Out by seven, and nobody has the permit.' },
    { id: 'radio-yard', kind: 'DIY', hood: 'west-davis', cap: 60, rent: 0, deposit: 0, pa: .5, curfew: 1320, ac: false, outdoor: true, sketch: 30, standing: [70, 60, 40],
      pressure: 45, needs: ['VOUCH'], note: 'The campus radio station\'s backyard series: free in, donations for the bands. It lasts as long as the hosts stay in school.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A downtown bar that hosts a few shows. Half the undergraduates cannot get through the door.' },
    { id: 'teen-center', kind: 'HALL', hood: 'east-davis', cap: 200, rent: 80, deposit: 50, pa: .5, curfew: 1320, ac: true, sketch: 5, standing: [60, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A city teen center. It needs an adult sponsor and the paperwork, and it is out by ten.' }
  ],

  contacts: ['sacramento', 'vallejo-ca', 'oakland', 'chico-ca', 'stockton-ca'],

  calendar: [
    { id: 'move-in', label: 'fall move-in week', tag: 'graduation', month: 9, week: 4, dows: [3, 4, 5, 6], can: [1.05, 1, 1] },
    { id: 'winter-break', label: 'winter break', tag: 'holiday', month: 12, weeks: [3, 4], dows: [3, 4, 5, 6], can: [.60, .90, .95] },
    { id: 'open-house', label: 'the spring open-house weekend', tag: 'festival', month: 4, week: 3, dows: [5], can: [.85, .90, .92], hoods: ['downtown'], elsewhere: [1.05, 1, 1] },
    { id: 'arts-fest', label: 'the student arts festival', tag: 'festival', month: 5, week: 2, dows: [4, 5, 6], can: [.88, .95, .97] },
    { id: 'move-out', label: 'graduation and move-out', tag: 'graduation', month: 6, weeks: [2, 3], dows: [3, 4, 5, 6], can: [.60, .90, .95] },
    { id: 'football', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [5], can: [.92, .97, .97] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Sacramento', state: 'CA', lat: 38.58, lon: -121.49, pop: 2400000 },
    { name: 'San Francisco', state: 'CA', lat: 37.77, lon: -122.42, pop: 4700000 },
    { name: 'Oakland', state: 'CA', lat: 37.80, lon: -122.27, pop: 2800000 },
    { name: 'Chico', state: 'CA', lat: 39.73, lon: -121.84, pop: 100000 }
  ],
  roads: ['I-80', 'Highway 113', 'Highway 128', 'Covell Boulevard', 'Pole Line Road'],

  words: {
    street: ['B Street', 'Russell Boulevard', 'Covell Boulevard', 'Fifth Street', 'Anderson Road', 'Pole Line Road', 'Mace Boulevard'],
    water: ['the bypass', 'Putah Creek', 'the arboretum waterway'],
    hood: ['Old North', 'East Davis', 'South Davis', 'West Davis', 'North Davis', 'Covell'],
    thing: ['donation jar', 'bike light', 'tule fog', 'causeway', 'swamp cooler', 'bike path', 'couch concert', 'move-out curb'],
    weather: ['tule fog', 'valley heat']
  },

  events: [
    { id: 'DAVIS_CA_FOG_RIDE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2] },
      telegraph: 'Tule fog is down thick, and half the crowd is coming by bike.',
      title: 'The ride home in the fog',
      body: 'The fog is so thick that you cannot see the next streetlight, and the bike lights are mostly dead. The basement show is on, and so is the first knock at the door.',
      options: [
        { id: 'EARLY', label: 'Finish early so people can ride home before the worst', likely: 'A short night, and everybody gets home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started on time and shut it down by ten, and a line of dim bike lights wobbled home.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The fog keeps the casual crowd home.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The fog kept half the list home, and the ones who came stayed close to the front.' }
      ] },

    { id: 'DAVIS_CA_MOVE_OUT', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [6, 12] },
      telegraph: 'It is move-out week and the couches are on the curb.',
      title: 'The couch concert is on the curb',
      body: 'The roommates have gone home and the couch from the show is out on the curb. The landlord is at the door with a clipboard.',
      options: [
        { id: 'MOVE', label: 'Move the show to another house', likely: 'Smaller, and a scramble.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .7 }],
          result: 'A friend with a bare living room took the bill, and everyone sat on the floor.' },
        { id: 'QUIET', label: 'Keep it low and finish early', likely: 'A short set, and the landlord leaves.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'You played the whole bill on the floor with the amps turned down, and the landlord drove by twice.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The landlord is not a joke.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The landlord stayed on the porch until the second band, and the host said it was the last one.' }
      ] },

    { id: 'DAVIS_CA_OPEN_HOUSE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 6], months: [4] },
      telegraph: 'The open-house weekend is bringing tens of thousands of visitors, and a downtown backyard wants nine bands.',
      title: 'Nine bands and no permit',
      body: 'A downtown house has nine bands lined up for the open-house day, and nobody has pulled a permit. The crowd is already on the sidewalk.',
      options: [
        { id: 'GO', label: 'Run it short and loud and keep an eye on the street', likely: 'A packed yard, and a visit from the city.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.2 }, { op: 'SHOW_MOD', key: 'lateMin', v: -60 }],
          result: 'The yard was wall to wall by noon, and the music stopped when the first official walked up the drive.' },
        { id: 'PASS', label: 'Cut the bill to five and keep it low', likely: 'Safer, and thinner.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .95 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'Five bands played to a polite yard, and nobody called.' }
      ] },

    { id: 'DAVIS_CA_CAUSEWAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'A crash on the causeway has the Sacramento band stuck on the wrong side.',
      title: 'The band behind the crash',
      body: 'The Sacramento band is sitting behind a wreck on the long bridge over the bypass. The room is filling, and the headliner is not here.',
      options: [
        { id: 'SWAP', label: 'Flip the bill and let them go on last', likely: 'A late start for them, and the crowd waits.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The van pulled up at nine thirty, and the band plugged in with the doors still open.' },
        { id: 'SHORT', label: 'Run the short bill and let them go', likely: 'Thin, but nobody is waiting.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The local bands carried the night and the room emptied out early.' }
      ] }
  ]
});
