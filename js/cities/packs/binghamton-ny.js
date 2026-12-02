SB.Cities.register('binghamton-ny', {
  v: 1,
  slug: 'binghamton-ny',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['binghamton university', 'suny binghamton', 'suny broome', 'bearcats', 'pipe dream', 'press & sun-bulletin', 'press and sun-bulletin', 'whrw',
           'spiedie fest', 'spiedie fest and balloon rally', 'otsiningo park', 'visions veterans memorial arena', 'forum theatre', 'broome county',
           'broome county fair', 'binghamton upstate medical', 'bae systems', 'ibm', 'endicott johnson', 'carousel', 'blues on the bridge', 'apple fest',
           'animal adventure', 'susquehanna river', 'chenango river', 'lourdes hospital', 'upstate university hospital', 'nysmusic', 'visit binghamton',
           '98.1 the hawk', 'bandsintown', 'eventbrite', 'cityrulelookup', 'national weather service', 'chapter 292', 'chapter 211', 'syracuse orange',
           'ithaca college', 'cornell university'],
  blocklist: ['binghamton university*', 'pipe dream*', 'press & sun-bulletin*', 'spiedie fest*', 'visions veterans*', 'endicott johnson*', 'blues on the bridge*'],

  blurb: ['A river-valley city in the middle of a chain of old mill towns, with rents among the lowest in the state and winters that run long.',
          'The scene is forty years old and the same few dozen people have kept it alive. Shows live in an annex, a few basements and a drug-free DIY room while the bars say no.'],
  hard: 'Bars shy from punk and the valley floods.',
  region: 'the Southern Tier',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Syracuse', state: 'NY', lat: 43.05, lon: -76.15 },
    { name: 'Albany', state: 'NY', lat: 42.65, lon: -73.76 },
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17 },
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80.0 }
  ],

  tilt: [
    { fan: 'hardcore', band: 'hardcore', d: .08, reason: 'A forty-year memory for hardcore, and an annex that runs all-ages bills every month.' }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Binghamton' },
    { id: 'johnson-city', kind: 'FEEDER', name: 'Johnson City', minutes: 10, bearing: 265, scene: 140,
      note: 'An old shoe-mill town with a drug-free all-ages room on a numbered avenue and a few bars with bands.',
      rooms: [
        { id: 'jc-diy', kind: 'DIY', hood: 'jc-hood', cap: 120, rent: 60, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: false, sketch: 10, standing: [75, 65, 60],
          pressure: 55, needs: ['VOUCH'], note: 'A drug-free, all-ages art and music space on an avenue in Johnson City. The room for kids, with rent to cover and a move hanging over it.' },
        { id: 'jc-bar', kind: 'BAR', hood: 'jc-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10, standing: [45, 65, 65],
          note: 'A pub with a deck and an indoor stage. Cover bands first, and a local original band on a good night.' }
      ] },
    { id: 'vestal', kind: 'FEEDER', name: 'Vestal', minutes: 10, bearing: 235, beyond: 'river-bridges', note: 'A university and suburban stretch: students and little venue life.' },
    { id: 'endicott', kind: 'FEEDER', name: 'Endicott', minutes: 15, bearing: 265, scene: 100, note: 'A mill town with bar and festival listings.',
      rooms: [
        { id: 'endicott-bar', kind: 'BAR', hood: 'endicott-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .2, sketch: 10, standing: [45, 65, 65],
          note: 'A small bar on the main strip that books a rock bill now and then.' }
      ] },
    { id: 'endwell', kind: 'FEEDER', name: 'Endwell and Apalachin', minutes: 15, bearing: 270, note: 'A suburb, and a country hotel-bar a drive west.' },
    { id: 'whitney-point', kind: 'FEEDER', name: 'Whitney Point', minutes: 25, bearing: 5, note: 'A rural village up the highway.' },
    { id: 'owego', kind: 'FEEDER', name: 'Owego', minutes: 30, bearing: 270, note: 'A river town with a few small bars.' },
    { id: 'ithaca', kind: 'PEER', name: 'Ithaca', minutes: 60, bearing: 320, slug: 'ithaca-ny', note: 'The college-and-co-op scene. Kids drive between the two towns.' },
    { id: 'scranton', kind: 'PEER', name: 'Scranton', state: 'PA', minutes: 60, bearing: 140, slug: 'scranton-pa', note: 'A bigger old-industrial scene down the interstate.' },
    { id: 'elmira', kind: 'PEER', name: 'Elmira', minutes: 60, bearing: 275, scene: 600, note: 'A similar mill-valley city, a little smaller.' },
    { id: 'syracuse', kind: 'PEER', name: 'Syracuse', minutes: 80, bearing: 340, slug: 'syracuse-ny', note: 'A long hardcore tradition, a lake-effect drive north.' }
  ],

  chokepoints: [
    { id: 'river-bridges', name: 'the river bridges downtown', p: .03 }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'Court and State streets: bars, breweries and a brick main street coming back. The bars are growing, and the bars shy from punk.' },
    { id: 'west-side', name: 'the West Side', route: 'old-side', note: 'Old frame houses, corner bars and a historic block with a museum annex that holds all-ages bills. The heart of the scene.' },
    { id: 'first-ward', name: 'the First Ward', route: 'old-side', note: 'Working-class blocks near the river: small houses with basements and neighbors close at hand.' },
    { id: 'east-side', name: 'the East Side and Hawley Street', route: 'work-side', note: 'A warehouse stretch and old mill buildings. Cheap, and flood-prone.' },
    { id: 'south-side', name: 'the South Side', route: 'campus', note: 'Student apartments and old houses toward the university. The big flood reached up here.' },
    { id: 'hillcrest', name: 'Hillcrest and Port Dickinson', route: 'old-side', note: 'Hillside homes and quiet streets.' },
    { id: 'campus-vestal', name: 'the university in Vestal', route: 'campus', note: 'Dorms and plazas, student radio, student groups running small shows.' },
    { id: 'jc-hood', name: 'Johnson City', route: 'town:johnson-city', note: 'The old shoe-mill town a few minutes west: a drug-free DIY room, bars with bands and a few halls.' },
    { id: 'endicott-hood', name: 'Endicott', route: 'town:endicott', note: 'The next mill town west, with bars on the main strip.' }
  ],

  rooms: [
    { id: 'west-basement', kind: 'HOUSE', hood: 'west-side', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A basement in an old frame house, home to a house-show series that grew by word of mouth. Donations at the door, and landlords and noise calls ahead.' },
    { id: 'hawley-loft', kind: 'HOUSE', hood: 'east-side', cap: 80, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 30, standing: [65, 60, 40],
      pressure: 60, note: 'A loft in a mill block where hardcore kids ran shows for a few months once. Cheap, with a flood line and a fire code to dodge.' },
    { id: 'ward-basement', kind: 'HOUSE', hood: 'first-ward', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 45, note: 'A basement on a tight block near the river. The neighbors are close, and so are the family dinners.' },
    { id: 'annex', kind: 'DIY', hood: 'west-side', cap: 200, rent: 100, deposit: 50, pa: .6, ages: ['ALL'], curfew: 1350, ac: true, sketch: 15, standing: [65, 65, 65],
      pressure: 45, needs: ['VOUCH'], note: 'An annex theater on a historic block that holds all-ages punk, hardcore and metal bills monthly, with a bar for the twenty-ones. The biggest room that books heavy bills.' },
    { id: 'court-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15, standing: [45, 65, 70],
      pressure: 50, note: 'A downtown bar that is a go-to for local bands. The manager remembers last year\'s broken glass and says no to anything loud.' },
    { id: 'ballroom', kind: 'CLUB', hood: 'downtown', cap: 600, houseCosts: 250, split: .8, pa: .9, ages: ['A18'], curfew: 1470, ac: true, following: .5, sketch: 10,
      standing: [40, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'A mid-size downtown ballroom for a booked tour. Heavy rent, and it wants a name on the bill.' }
  ],

  contacts: ['ithaca-ny', 'scranton-pa', 'syracuse-ny', 'albany-ny', 'utica-ny'],

  calendar: [
    { id: 'balloon-weekend', label: 'the balloon and sandwich festival', tag: 'festival', month: 8, week: 1, dows: [4, 5, 6], can: [.90, .85, .85], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'blues-night', label: 'the blues festival night', tag: 'festival', month: 9, week: 2, dows: [5], can: [.92, .90, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'apple-weekend', label: 'the county apple festival', tag: 'fair', month: 9, week: 3, dows: [5, 6], can: [.95, .90, .90] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.90, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.90, .95, .95] },
    { id: 'spring-flood', label: 'spring flood weeks', tag: 'holiday', month: 3, weeks: [3, 4], dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['east-side'], elsewhere: [.98, .98, .98] },
    { id: 'graduation', label: 'the end of the school year', tag: 'graduation', month: 5, weeks: [1, 2], dows: [4, 5, 6], can: [.82, .90, 1], hoods: ['campus-vestal', 'south-side'], elsewhere: [.95, .97, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { curfewMinors: { weeknight: 1380, weekend: 1380, inForce: false } },

  points: [
    { name: 'Syracuse', state: 'NY', lat: 43.05, lon: -76.15, pop: 650000 },
    { name: 'Scranton', state: 'PA', lat: 41.41, lon: -75.66, pop: 560000 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17, pop: 6000000 },
    { name: 'Albany', state: 'NY', lat: 42.65, lon: -73.76, pop: 900000 }
  ],
  roads: ['I-81', 'NY 17', 'I-86', 'I-88', 'NY 12', 'US 11'],

  words: {
    street: ['Court Street', 'State Street', 'Main Street', 'Front Street', 'Clinton Street', 'Vestal Parkway', 'Hawley Street'],
    water: ['the Susquehanna', 'the Chenango'],
    hood: ['the West Side', 'the First Ward', 'Hawley Street', 'Hillcrest', 'Port Dickinson', 'Johnson City', 'Endicott', 'Vestal'],
    thing: ['spiedie', 'flood line', 'annex', 'shoe box', 'freight elevator', 'basement stair', 'snow shovel'],
    weather: ['lake-effect snow', 'flood watch', 'ice on the hill']
  },

  events: [
    { id: 'BINGHAMTON_NY_FLOOD_WARNING', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [3, 4, 5, 6, 9] },
      telegraph: 'The river is rising and a flood warning has closed the bridge on Court Street.',
      title: 'The bridge is closed and half the list is on the wrong side',
      body: 'The annex on the West Side is dry, but half the crowd lives on the East Side and the bridge is shut. The kids who can get across are standing in the rain.',
      options: [
        { id: 'EARLY', label: 'Open early so they can get across before the water rises', likely: 'Most of them make it, in a short night.',
          effects: [{ op: 'SHOW_MOD', key: 'zoneMul', v: .85, beyond: true }, { op: 'SHOW_MOD', key: 'lateMin', v: -60 }],
          result: 'You opened early, and people crossed in twos and threes before the water came up.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'Breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the river went down in time for most.' },
        { id: 'ACCEPT', label: 'Run it for whoever shows up', likely: 'Half the room, but a dry one.',
          effects: [{ op: 'SHOW_MOD', key: 'zoneMul', v: .4, beyond: true }],
          result: 'The people on the dry side came, and the show was warm and small.' }
      ] },

    { id: 'BINGHAMTON_NY_BALLOON_WEEKEND', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [8] },
      telegraph: 'The first weekend of August is the balloon and sandwich festival, and the whole county will be at the river park.',
      title: 'The county goes out and the underground stays in',
      body: 'Everybody in the valley is at the river park for balloons and spiedies. The annex show has the downtown to itself, and the people who come are the ones who were never going to the park.',
      options: [
        { id: 'LATE', label: 'Open late, after the fireworks are done', likely: 'A good late crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The park emptied at ten, and some of the crowd drifted over to the annex.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'A small night with the regulars.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The room was half full and everyone in it knew everyone, and it was a good night.' }
      ] },

    { id: 'BINGHAMTON_NY_SNOW_ON_81', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'Lake-effect snow is coming down on I-81 and a van from Pennsylvania is on the way.',
      title: 'The van is in a squall on the interstate',
      body: 'A band from Pennsylvania hit lake-effect snow on I-81 and is crawling toward the doors. It will arrive with half the bill.',
      options: [
        { id: 'SHORT', label: 'Run the short bill and play on', likely: 'A thin night, but the people who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was two bands and a long, loose night, and the room was half full and warm.' },
        { id: 'WAIT', label: 'Hold the doors for them', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at ten, so you started late, and nobody left.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] },

    { id: 'BINGHAMTON_NY_CODE_WARNING', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'Somebody at the code office has been looking at the house on the East Side.',
      title: 'One warning before the lease ends',
      body: 'A house full of hardcore kids on the East Side has had one warning from the code office, and the landlord has heard. Tonight\'s show is the one that decides it.',
      options: [
        { id: 'MOVE', label: 'Move the bill to the annex', likely: 'It protects the house and costs you the room.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'DIY', respect: false }],
          result: 'The bill moved to the annex, and the house kept its lease for another month.' },
        { id: 'QUIET', label: 'Keep it small and quiet', likely: 'Thin, and the landlord stays calm.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .6 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You kept the list short and the amps low, and nobody called anyone.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The house may not survive.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The night went fine, but the landlord sent a letter the next morning.' }
      ] }
  ]
});
