SB.Cities.register('murfreesboro-tn', {
  v: 1,
  slug: 'murfreesboro-tn',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['middle tennessee state university', 'mtsu', 'blue raiders', 'mtsu sidelines', 'sidelines', 'boropulse', 'the daily news journal', 'wgns', 'nashville scene',
           'nashville banner', 'wnxp', 'rutherford source', 'uncle dave macon days', 'roots rendezvous', 'friday night live', 'cannonsburgh village',
           'stones river national battlefield', 'nissan', 'ascension saint thomas rutherford', 'tennessee titans', 'nashville predators', 'notes live',
           'murfreesboro city schools', 'rutherford county schools', 'tennessee state fair', 'middle tennessee medical center', 'rutherford county',
           'stones river mall', 'avenue murfreesboro', 'grand ole opry', 'ryman', 'bandsintown', 'reverbnation', 'waffle house', 'cracker barrel',
           'amtrak', 'tennessee titans', 'vanderbilt', 'lipscomb'],
  blocklist: ['mtsu*', 'boropulse*', 'sidelines*', 'rutherford source*', 'daily news journal*', 'uncle dave macon*', 'roots rendezvous*'],

  blurb: ['A fast-growing college town thirty-five minutes down the interstate from Nashville, where house shows are a rite of passage.',
          'Students host in basements and living rooms, word moves through one group chat, and the music hall out on the highway takes the all-ages hardcore bills.'],
  hard: 'Venues come and go, and the best rooms are houses a landlord can end.',
  region: 'Middle Tennessee',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78 },
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Murfreesboro' },
    { id: 'smyrna', kind: 'FEEDER', name: 'Smyrna', minutes: 15, bearing: 320, scene: 70, note: 'A big suburb on the interstate. A gallery-style space has held pop-punk and post-hardcore bills.', rooms: [
      { id: 'smyrna-gallery', kind: 'SHOP', hood: 'smyrna-hood', cap: 80, pa: .5, curfew: 1320, ac: true, sketch: 20, standing: [65, 65, 70], following: .2,
      note: 'A gallery-style space that has held a local pop-punk and post-hardcore bill. All ages, and out by ten.' }
    ] },
    { id: 'la-vergne', kind: 'FEEDER', name: 'La Vergne', minutes: 20, bearing: 330, note: 'A suburb toward Nashville. A listening room, and no punk found.' },
    { id: 'shelbyville', kind: 'FEEDER', name: 'Shelbyville', minutes: 35, bearing: 195, note: 'A small county seat south. The listings are country.' },
    { id: 'eagleville', kind: 'FEEDER', name: 'Eagleville and Christiana', minutes: 20, bearing: 235, note: 'Small farm villages. A few kids.' },
    { id: 'lebanon', kind: 'FEEDER', name: 'Lebanon', minutes: 40, bearing: 35, note: 'A county seat with some punk listings.' },
    { id: 'nashville', kind: 'PEER', name: 'Nashville', minutes: 45, bearing: 320, slug: 'nashville', note: 'The big metro. The DIY crowd goes both ways.' },
    { id: 'tullahoma', kind: 'PEER', name: 'Tullahoma', minutes: 55, bearing: 170, scene: 300, note: 'A small town with punk listings.' },
    { id: 'chattanooga', kind: 'PEER', name: 'Chattanooga', minutes: 105, bearing: 140, slug: 'chattanooga-tn', note: 'The next stop down the road.' }
  ],

  hoods: [
    { id: 'square', name: 'the Square', route: 'downtown', note: 'The courthouse square with bars and shops, a Friday-night concert crowd, and the old-time and roots side of town.' },
    { id: 'campus-blocks', name: 'the campus blocks', route: 'campus', note: 'Rental houses near the university where students host in basements, living rooms and backyards.' },
    { id: 'greenland', name: 'Greenland Drive and Old Fort Parkway', route: 'campus', note: 'Student apartments and the roads out to the highway.' },
    { id: 'mercury', name: 'Mercury Boulevard and the mall strip', route: 'work-side', note: 'Shopping strip, cheap apartments, big-box and chain bars.' },
    { id: 'john-bragg', name: 'John Bragg Highway', route: 'work-side', note: 'An out-of-town road with a music hall that books all-ages punk and hardcore bills.' },
    { id: 'salem-road', name: 'Salem Road', route: 'old-side', note: 'Older subdivisions with garages and finished basements.' },
    { id: 'west-main', name: 'West Main', route: 'old-side', note: 'An older commercial strip with a music and gear shop.' },
    { id: 'rockvale', name: 'Siegel and Rockvale', route: 'work-side', note: 'The rural edge: barns and warehouses.' },
    { id: 'smyrna-hood', name: 'Smyrna', route: 'town:smyrna', note: 'The suburb up the interstate where a gallery space has held bills.' }
  ],

  rooms: [
    { id: 'grad-house', kind: 'HOUSE', hood: 'campus-blocks', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [75, 60, 40],
      pressure: 50, start: true, note: 'A basement under a house near campus, opened by graduate students. The neighbors and the police end these.' },
    { id: 'hardcore-house', kind: 'HOUSE', hood: 'campus-blocks', cap: 80, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 30, standing: [75, 55, 40],
      pressure: 60, note: 'A long-known hardcore house. One booking group runs it, and it fills.' },
    { id: 'salem-basement', kind: 'HOUSE', hood: 'salem-road', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 45, note: 'A finished basement in an older subdivision. The landlord lives in Florida and the neighbors do not.' },
    { id: 'apartment-duplex', kind: 'HOUSE', hood: 'greenland', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: true, outdoor: false, sketch: 25, standing: [70, 60, 35],
      pressure: 55, note: 'An apartment and duplex living room by the highway. The manager ends it the first time somebody complains.' },
    { id: 'highway-hall', kind: 'DIY', hood: 'john-bragg', cap: 300, rent: 80, deposit: 0, pa: .7, ages: ['ALL'], curfew: 1380, ac: true, sketch: 40, standing: [60, 60, 55],
      pressure: 45, needs: ['VOUCH'], note: 'A music hall out on the highway that books flea markets and all-ages punk and hardcore bills. Big, cheap and far from town.' },
    { id: 'west-main-shop', kind: 'SHOP', hood: 'west-main', cap: 60, pa: .4, curfew: 1110, ac: true, sketch: 5, standing: [70, 70, 75], following: .2,
      note: 'A music and gear shop with free in-stores. Nobody is sure it still does them.' },
    { id: 'square-bar', kind: 'BAR', hood: 'square', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 65], note: 'A bar on the Square with local bands and karaoke. The old student bar next door closed.' },
    { id: 'square-stage', kind: 'OUTDOOR', hood: 'square', cap: 500, rent: 25, pa: .5, curfew: 1290, sketch: 20, standing: [55, 55, 60],
      note: 'The free Friday-night concerts on the Square, June to October. Folk and cover bands, and families in the front row.' }
  ],

  contacts: ['nashville', 'chattanooga-tn', 'huntsville-al', 'clarksville-tn', 'knoxville-tn'],

  calendar: [
    { id: 'roots-fest', label: 'the old-time music festival', tag: 'festival', month: 9, week: 2, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['square'], elsewhere: [1, .97, .97] },
    { id: 'hot-rod', label: 'the hot-rod weekend', tag: 'race', month: 9, week: 1, dows: [4, 5], can: [.95, .92, .92] },
    { id: 'concerts-jun', label: 'the Friday-night concerts on the Square', tag: 'festival', month: 6, weeks: [1, 4], dows: [4], can: [.92, .88, .88], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'concerts-jul', label: 'the Friday-night concerts on the Square', tag: 'festival', month: 7, weeks: [1, 4], dows: [4], can: [.92, .88, .88], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'concerts-aug', label: 'the Friday-night concerts on the Square', tag: 'festival', month: 8, weeks: [1, 4], dows: [4], can: [.92, .88, .88], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [3, 4], dows: [5], can: [.85, .95, .95], hoods: ['campus-blocks', 'greenland'], elsewhere: [.95, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.85, .95, .95], hoods: ['campus-blocks', 'greenland'], elsewhere: [.95, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78, pop: 700000 },
    { name: 'Chattanooga', state: 'TN', lat: 35.05, lon: -85.31, pop: 180000 },
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39, pop: 500000 }
  ],
  roads: ['I-24', 'Old Fort Parkway', 'Memorial Boulevard', 'Broad Street', 'Mercury Boulevard', 'John Bragg Highway'],

  words: {
    street: ['Old Fort Parkway', 'Memorial Boulevard', 'Broad Street', 'Mercury Boulevard', 'Greenland Drive', 'John Bragg Highway', 'Salem Road', 'West Main Street'],
    water: ['the Stones River', 'the west fork', 'Percy Priest'],
    hood: ['the Square', 'Greenland Drive', 'Salem Road', 'West Main', 'Rockvale'],
    thing: ['the Boro', 'house show', 'flea market', 'the Square', 'finished basement', 'group chat', 'banjo contest'],
    weather: ['ice storm', 'tornado day', 'river flood']
  },

  events: [
    { id: 'MURFREESBORO_TN_FLOOD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [2, 3, 4, 5, 12] },
      telegraph: 'The west fork is over a low road, and half the town takes that road to the show.',
      title: 'The low road is under water',
      body: 'The river rose in an afternoon and covered the road people take in from the highway. Half the crowd is turning around in a parking lot with their hazards on.',
      options: [
        { id: 'LATE', label: 'Push doors back and wait for the water to drop', likely: 'A late start, and some give up.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The water dropped by nine, and the people who waited were glad.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The room is thin.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .65 }],
          result: 'Half the list never got past the water.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the road was open again.' }
      ] },

    { id: 'MURFREESBORO_TN_FRIDAY_CONCERT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival', months: [6, 7, 8, 9, 10] },
      telegraph: 'The Square is full of folding chairs for the free Friday-night concert.',
      title: 'Families in the load-in',
      body: 'The Square is packed with strollers and lawn chairs, and the band has been sitting at the corner for forty minutes trying to get to the back door.',
      options: [
        { id: 'LATE', label: 'Hold load-in until the free show lets out', likely: 'A late start, and the crowd is cheerful.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The concert ended at nine, and the band unloaded into a room already filling up.' },
        { id: 'ACCEPT', label: 'Carry the gear in by hand', likely: 'Everyone is sweating, and it sets the mood.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .9 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You carried the amps three blocks, and the show started forty minutes late.' }
      ] },

    { id: 'MURFREESBORO_TN_GROUP_CHAT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 35, bind: ['show'],
      if: { daysOut: [0, 5] },
      telegraph: 'Somebody posted your house show in the big local group chat.',
      title: 'It fills in an hour',
      body: 'The post went up at noon and by one every student in the campus blocks had it. The host is looking at the stairs and counting.',
      options: [
        { id: 'DOORMAN', label: 'Hold the line at the door and cap the room', likely: 'Safer, and some kids go home mad.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .9 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'You held the line at the stairs, and the people inside could actually see the band.' },
        { id: 'LET', label: 'Let it fill', likely: 'A big night and a loud one.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.2 }],
          result: 'The basement was shoulder to shoulder, and the neighbors noticed by ten.' }
      ] }
  ]
});
