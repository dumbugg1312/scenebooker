SB.Cities.register('athens-oh', {
  v: 1,
  slug: 'athens-oh',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['ohio university', 'bobcats', 'ohio state', 'ohio state university', 'the athens news', 'athens independent', 'woub', 'acrn', 'wxtq',
           'halloween block party', 'athens halloween block party', 'nelsonville music festival', 'stuart\'s opera house', 'athens county fair',
           'athens county fairgrounds', 'snow fork event center', 'hocking hills', 'hocking river', 'hocking college', 'athens messenger', 'athens county',
           'athens city ordinance', 'ohio department of commerce', 'ohio health', 'o\'bleness', 'templeton-blackburn', 'memorial auditorium', 'bird arena',
           'peden stadium', 'ohio magazine', 'hockinghills.com', 'bandsintown', 'songkick', 'eventbrite', 'jambase', 'wvu', 'marshall university',
           'ohio valley', 'cincinnati reds', 'cleveland browns', 'pittsburgh steelers'],
  blocklist: ['nelsonville music festival*', 'stuart\'s opera house*', 'athens halloween block party*', 'hocking hills*', 'ohio university*', 'athens independent*'],

  blurb: ['A hill-ringed river town in the Ohio foothills where half the people are students and the rest work for the university, the hospital or the county.',
          'Shows live in old frame houses on the student blocks, a few uptown bars have a stage, and the same four bands play for everyone. The scene turns over every four years.'],
  hard: 'Everyone leaves in May and the cops listen for the cover charge.',
  region: 'the Ohio hills',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.0 },
    { name: 'Cincinnati', state: 'OH', lat: 39.1, lon: -84.51 },
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80.0 },
    { name: 'Cleveland', state: 'OH', lat: 41.5, lon: -81.69 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Athens' },
    { id: 'the-plains', kind: 'FEEDER', name: 'The Plains', minutes: 10, bearing: 340, note: 'Tiny and close. Students live there for the rent.' },
    { id: 'albany', kind: 'FEEDER', name: 'Albany', minutes: 15, bearing: 225, note: 'A farm village. Kids come in for shows only by car.' },
    { id: 'nelsonville', kind: 'FEEDER', name: 'Nelsonville', minutes: 15, bearing: 320, scene: 100, season: { months: [6, 7], mul: 1.3 },
      note: 'An old brick coal town on the highway with an opera house and a big festival field. Arts people and some bands.', rooms: [
  { id: 'opera-hall', kind: 'HALL', hood: 'nelsonville-hood', cap: 400, rent: 200, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 5,
      standing: [55, 60, 65], owner: 'HALL_MANAGER', note: 'A historic opera house run by a nonprofit. It rents for a festival or a good cause, and is thin on punk.' }
    ] },
    { id: 'logan', kind: 'FEEDER', name: 'Logan', minutes: 35, bearing: 315, note: 'A gateway town to the hill parks. Country and roots bars; punk is a rare night.' },
    { id: 'marietta', kind: 'FEEDER', name: 'Marietta', minutes: 45, bearing: 115, note: 'A river town on the Ohio, cousin to Parkersburg across the water.' },
    { id: 'parkersburg', kind: 'FEEDER', name: 'Parkersburg', state: 'WV', minutes: 60, bearing: 110, note: 'The biggest town in reach to the east. Hall and bar shows, some metal. A drive, not a commute.' },
    { id: 'columbus', kind: 'PEER', name: 'Columbus', minutes: 75, bearing: 315, slug: 'columbus', note: 'The big scene, where Athens kids go for bigger bills.' },
    { id: 'huntington', kind: 'PEER', name: 'Huntington', state: 'WV', minutes: 85, bearing: 195, slug: 'huntington-wv', note: 'An all-ages DIY room and house shows over the river.' },
    { id: 'chillicothe', kind: 'PEER', name: 'Chillicothe', minutes: 55, bearing: 270, scene: 500, note: 'A small river city with a few bar shows.' }
  ],

  hoods: [
    { id: 'uptown', name: 'Uptown', route: 'downtown', note: 'The brick bar strip and its cross streets. Every live-music bar in town is here, plus a co-op restaurant and the coffee shops.' },
    { id: 'east-state', name: 'East State', route: 'campus', note: 'The strip east of the university: student apartments, chain stores and cheap food. No room for a show.' },
    { id: 'court-blocks', name: 'the Court Street student blocks', route: 'campus', note: 'Old frame houses cut up for students on both sides of the strip. Most house shows live here, with the basements and the noise calls.' },
    { id: 'stimson', name: 'Stimson and the south end', route: 'campus', note: 'Student houses and apartment blocks. Loud, crowded and turning over every year.' },
    { id: 'west-side', name: 'the West Side', route: 'old-side', note: 'Older working-class houses across the river. Quieter, cheaper, easier landlords, and the river decides.' },
    { id: 'plains-chauncey', name: 'The Plains and Chauncey', route: 'old-side', note: 'Hill villages a few minutes out: trailers and farmhouses.' },
    { id: 'richland', name: 'Richland Avenue', route: 'work-side', note: 'The commuter road out toward the old hospital grounds: warehouses, auto shops and a plaza strip.' },
    { id: 'bottoms', name: 'Eclipse and the river bottoms', route: 'work-side', note: 'Low ground by the river and the rail line, with a few industrial units. Cheap, and it floods.' },
    { id: 'nelsonville-hood', name: 'Nelsonville', route: 'town:nelsonville', note: 'The old brick town up the highway: an opera house, a festival field and an arts crowd that drives both ways.' }
  ],

  rooms: [
    { id: 'court-basement', kind: 'HOUSE', hood: 'court-blocks', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 50, start: true, note: 'A basement in an old frame house on the student blocks. Shows are by invitation, and the hill carries the bass two streets over.' },
    { id: 'south-house', kind: 'HOUSE', hood: 'stimson', cap: 80, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 55, note: 'A bigger house on the south end with a slab and a yard. The neighbors and the yearly turnover decide how long it lasts.' },
    { id: 'west-house', kind: 'HOUSE', hood: 'west-side', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 40, note: 'An older house across the river with a landlord who does not look. When the river comes up, nobody plays here.' },
    { id: 'bottoms-warehouse', kind: 'DIY', hood: 'bottoms', cap: 120, rent: 70, deposit: 0, pa: .5, curfew: 1380, ac: false, sketch: 45, standing: [55, 60, 45],
      pressure: 60, needs: ['VOUCH'], note: 'A warehouse room by the rail line. The best size for a real bill, and the likeliest to be shut by a fire inspector.' },
    { id: 'uptown-bar', kind: 'BAR', hood: 'uptown', cap: 200, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'The rock bar on the strip that books a band every week. The next step up from a house, if the door money works.' },
    { id: 'saloon', kind: 'BAR', hood: 'uptown', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 20,
      standing: [45, 65, 65], pressure: 55, note: 'A rough room with weekend bands. It lost its liquor license once and the shows stopped the same day.' },
    { id: 'co-op', kind: 'BAR', hood: 'uptown', cap: 150, soundFee: 30, pa: .6, ages: ['ALL'], curfew: 1380, ac: true, following: .2, sketch: 10,
      standing: [65, 65, 70], note: 'A co-op restaurant with music Wednesday through Saturday. All genres, folk first, and a loud bill is a hard sell.' },
    { id: 'coffee-shop', kind: 'SHOP', hood: 'uptown', cap: 60, pa: .4, curfew: 1290, ac: true, sketch: 5, standing: [70, 70, 75], following: .2,
      note: 'A coffee shop with a corner for soft bills. It closes early, so the night is over by half past nine.' }
  ],

  contacts: ['columbus', 'huntington-wv', 'pittsburgh', 'akron-oh'],

  calendar: [
    { id: 'fall-party', label: 'the big fall party weekend', tag: 'festival', month: 10, week: 4, dows: [5], can: [.80, .85, .90], hoods: ['uptown', 'court-blocks'], elsewhere: [.95, .97, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.85, .95, .95] },
    { id: 'move-in', label: 'move-in weekend', tag: 'holiday', month: 8, week: 4, dows: [4, 5, 6], can: [1.08, 1.05, 1] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 8, weeks: [1, 2], dows: [4, 5, 6], can: [.95, .92, .90], hoods: ['west-side'], elsewhere: [1, 1, 1] },
    { id: 'roots-fest', label: 'the roots music festival', tag: 'festival', month: 6, week: 3, dows: [4, 5, 6], can: [.95, .90, .90], hoods: ['nelsonville-hood'], elsewhere: [.97, .95, .95] },
    { id: 'graduation', label: 'the end of the school year', tag: 'graduation', month: 5, weeks: [1, 2], dows: [4, 5, 6], can: [.80, .90, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.0, pop: 2200000 },
    { name: 'Charleston', state: 'WV', lat: 38.35, lon: -81.63, pop: 210000 },
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80.0, pop: 2400000 },
    { name: 'Cincinnati', state: 'OH', lat: 39.1, lon: -84.51, pop: 2200000 }
  ],
  roads: ['US 33', 'US 50', 'OH 13', 'OH 682'],

  words: {
    street: ['Court Street', 'State Street', 'Union Street', 'Richland Avenue', 'Mill Street', 'Stimson Avenue'],
    water: ['the Hocking', 'the river bottoms'],
    hood: ['Uptown', 'East State', 'Stimson', 'The Plains', 'Chauncey', 'Eclipse', 'Palmer Street', 'Nelsonville'],
    thing: ['porch', 'hill', 'river', 'donation jar', 'basement ladder', 'bike rack', 'co-op', 'folk set'],
    weather: ['cold rain', 'river fog', 'ice on the hill', 'spring flood']
  },

  events: [
    { id: 'ATHENS_OH_BASS_UP_THE_HILL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'A band booked from the Pennsylvania side is loading into a house where the hill carries every kick drum two streets up.',
      title: 'Somebody up the hill calls at 9:40',
      body: 'The van with the Pennsylvania plate is barely unloaded and a neighbor two streets up has already called. The hills pass sound, and a city officer is on the porch before the second band.',
      options: [
        { id: 'QUIET', label: 'Turn it down and go acoustic for the last sets', likely: 'Quieter, thinner, and the house keeps its night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The drums came down to brushes, and the officer nodded and left.' },
        { id: 'EARLY', label: 'Move the start up and finish before ten', likely: 'A short night, and nobody gets a ticket.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started at seven, and the last chord rang out before ten.' },
        { id: 'ACCEPT', label: 'Play it loud and see what happens', likely: 'The cops come back, and the host will not forget it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The second visit ended the night, and the host was not happy.' }
      ] },

    { id: 'ATHENS_OH_FALL_PARTY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [10] },
      telegraph: 'The big fall party weekend is coming, and the whole uptown will be shoulder to shoulder.',
      title: 'The strip is full and the houses are empty',
      body: 'Half the town and thousands of visitors will be on the bar strip on Saturday. The best house show is the one away from the crowd, with the cops stretched thin, but nobody wants to leave the street.',
      options: [
        { id: 'LATE', label: 'Open late and let the strip empty out into you', likely: 'A late crowd, loud and happy.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'People wandered in at midnight with painted faces, and the room caught fire.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The strip wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The strip took everyone, and the regulars played to the regulars.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'Breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the ones who could still come did.' }
      ] },

    { id: 'ATHENS_OH_FLOOD_WARNING', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN', months: [2, 3, 4, 5, 6] },
      telegraph: 'The river is rising and a flood warning is out for the low ground.',
      title: 'The bottoms are underwater',
      body: 'The river is over the road by the rail line, and the warehouse show is a night away. Half the crowd lives on the west side, where the water is too.',
      options: [
        { id: 'MOVE', label: 'Move it a day, when the water drops', likely: 'Breaks the date and costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the water went down in time for most of them.' },
        { id: 'HILL', label: 'Move the bill up to a house on the hill', likely: 'Smaller and louder, and dry.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'A house on the hill took the bill, and the basement was packed.' },
        { id: 'ACCEPT', label: 'Wait and see', likely: 'The road may not clear.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .6 }],
          result: 'The road stayed under, and most of the list stayed on the dry side.' }
      ] }
  ]
});
