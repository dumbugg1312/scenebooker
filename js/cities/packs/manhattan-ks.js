SB.Cities.register('manhattan-ks', {
  v: 1,
  slug: 'manhattan-ks',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['kansas state university', 'k-state', 'kstate', 'wildcats', 'powercat', 'bill snyder family stadium', 'bramlage coliseum', 'kansas state collegian',
           'manhattan mercury', 'kmkf', '1350 kman', 'kman', 'fort riley', 'big red one', '1st infantry division', 'ft. riley', 'aggieville',
           'aggieville business association', 'fake patty\'s day', 'fake patty\'s', 'flint hills festival', 'frog wizard festival', 'manhattan municipal band',
           'manhattan brewing', 'little apple', 'manhattan arts center', 'nbaf', 'national bio and agro-defense facility', 'tuttle creek',
           'manhattan area chamber', 'country stampede', 'rock the plains', 'riley county', 'mercy regional', 'ascension via christi', 'fort riley boulevard',
           'little apple pride', 'wamego theater', 'university of kansas', 'kansas jayhawks', 'jayhawks', 'wichita state', 'kansas city chiefs', 'chiefs',
           'topeka capital-journal', 'lawrence journal-world', 'lawrence journal world', 'kansas city star', 'kansas state fair', 'kansas turnpike',
           'bandsintown', 'reverbnation', 'songkick', 'waffle house', 'amtrak', 'dillons', 'fort riley army', 'camp funston', 'marshall army airfield'],
  blocklist: ['k-state*', 'fort riley*', 'aggieville*', 'fake patty*', 'manhattan mercury*', 'manhattan brewing*', 'frog wizard*', 'country stampede*', 'wamego theater*'],

  blurb: ['A student scene in a purple football town in the Flint Hills, with an army post next door. Bands play bars, barns and the odd basement, and the crowd is a hundred at most.',
          'Heavy bills and real all-ages rooms are an hour east in Lawrence, so the town runs on bar nights and one big festival day.'],
  hard: 'Few all-ages rooms; students and soldiers come and go.',
  region: 'the Plains',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Lawrence', state: 'KS', lat: 38.97, lon: -95.24 },
    { name: 'Kansas City', state: 'MO', lat: 39.10, lon: -94.58 },
    { name: 'Wichita', state: 'KS', lat: 37.69, lon: -97.34 },
    { name: 'Omaha', state: 'NE', lat: 41.26, lon: -95.93 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Manhattan' },
    { id: 'ogden', kind: 'FEEDER', name: 'Ogden', minutes: 10, bearing: 235, note: 'A small town on the road to the post. Soldiers and their families live here.' },
    { id: 'riley', kind: 'FEEDER', name: 'Riley', minutes: 15, bearing: 305, note: 'A farm town northwest. A few kids with trucks.' },
    { id: 'wamego', kind: 'FEEDER', name: 'Wamego', minutes: 20, bearing: 85, note: 'A small downtown with an old theater and a few hall shows. Punk is not what it is for.' },
    { id: 'junction-city', kind: 'FEEDER', name: 'Junction City', minutes: 25, bearing: 245, note: 'The post-side city with chain bars and some metal and rock nights. Soldiers are the crowd.', scene: 80, rooms: [
      { id: 'post-side-bar', kind: 'BAR', hood: 'junction-city-hood', cap: 300, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
        standing: [45, 65, 70], pressure: 50, note: 'A bar with a stage on the post-side strip. Soldiers fill it, and it is a long drive for a band that is not already coming.' }
    ] },
    { id: 'clay-center', kind: 'FEEDER', name: 'Clay Center', minutes: 45, bearing: 340, note: 'A farm town north. Rare.' },
    { id: 'lawrence', kind: 'FEEDER', name: 'Lawrence', state: 'KS', minutes: 70, bearing: 85, note: 'The real DIY town of the area, an hour east on I-70, with basements and an all-ages hall.', scene: 250, rooms: [
      { id: 'lawrence-basement', kind: 'DIY', hood: 'lawrence-hood', cap: 80, rent: 0, deposit: 0, pa: .5, curfew: 1380, ac: false, sketch: 35, standing: [65, 60, 45],
        ages: ['ALL'], pressure: 55, needs: ['VOUCH'], note: 'A basement house venue with donations at the door. Floods and police noise calls have closed others like it.' },
      { id: 'schoolhouse-hall', kind: 'HALL', hood: 'lawrence-hood', cap: 250, rent: 120, deposit: 50, pa: .6, curfew: 1350, ac: true, sketch: 10, standing: [60, 60, 60],
        owner: 'HALL_MANAGER', pressure: 40, note: 'A converted schoolhouse that hosts all-ages shows a couple of times a month. Rent and the neighbors decide how many.' }
    ] },
    { id: 'topeka', kind: 'PEER', name: 'Topeka', state: 'KS', minutes: 55, bearing: 100, note: 'The state capital, with a modest scene.' },
    { id: 'salina', kind: 'PEER', name: 'Salina', state: 'KS', minutes: 65, bearing: 250, note: 'A small city with rock and country nights.' },
    { id: 'wichita', kind: 'PEER', name: 'Wichita', state: 'KS', minutes: 120, bearing: 195, slug: 'wichita-ks', note: 'A much bigger scene two hours south on the turnpike.' }
  ],

  hoods: [
    { id: 'bar-strip', name: 'the Moro Street strip', route: 'campus', note: 'Six blocks of bars, tattoo shops and restaurants beside campus. The nightlife and most live music, and loud and crowded on game nights.' },
    { id: 'downtown', name: 'downtown Poyntz Avenue', route: 'downtown', note: 'Brick storefronts, a brewery with an outdoor stage block, and a few bars with small stages.' },
    { id: 'old-town', name: 'Old Town and Westside', route: 'old-side', note: 'Old frame houses and shared rentals with basements. Where a house show would start.' },
    { id: 'campus-rentals', name: 'the campus rentals', route: 'campus', note: 'Student houses and apartments on the avenues near campus. Parties and noise calls.' },
    { id: 'seth-child', name: 'Seth Child Road and Stagg Hill', route: 'work-side', note: 'A shopping strip, the hospital and apartments. No rooms.' },
    { id: 'north-manhattan', name: 'North Manhattan and the lake road', route: 'work-side', note: 'Cheap storefronts, auto lots and the road to the lake. Practice-space country.' },
    { id: 'westloop', name: 'Westloop and the post road', route: 'work-side', note: 'Chain bars, strip malls and the road out to the post.' },
    { id: 'city-park', name: 'City Park', route: 'old-side', note: 'A park with a pavilion, used for all-day local band fests.' },
    { id: 'lawrence-hood', name: 'Lawrence', route: 'town:lawrence', note: 'The DIY town an hour east. Basements and an all-ages hall, and the bands everybody here wants to play with.' },
    { id: 'junction-city-hood', name: 'Junction City', route: 'town:junction-city', note: 'The post-side strip to the west. Chain bars where soldiers fill the back row on a Thursday.' }
  ],

  rooms: [
    { id: 'old-town-basement', kind: 'HOUSE', hood: 'old-town', cap: 40, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 55, start: true, note: 'A basement behind a shared rental with a single egress window. The lease turns over every spring, and game weekends bring the police.' },
    { id: 'campus-rental', kind: 'HOUSE', hood: 'campus-rentals', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 60, note: 'A student living room with the couches stacked. The neighbors call and the roommates graduate.' },
    { id: 'big-bar', kind: 'BAR', hood: 'bar-strip', cap: 250, soundFee: 60, pa: .7, ages: ['A18', 'A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [45, 65, 70], pressure: 50, note: 'A bar with a small stage that mostly books cover bands. A heavy bill is rare, and game-day crowds decide the night.' },
    { id: 'back-room', kind: 'BAR', hood: 'bar-strip', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], pressure: 50, note: 'A bar with a back-room stage the size of a pool table. Weekday bills of local acts, and noise calls after midnight.' },
    { id: 'downtown-pub', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], pressure: 45, note: 'A neighborhood pub with a corner stage. The quiet hour comes early, and the owner likes it that way.' },
    { id: 'brewery-block', kind: 'OUTDOOR', hood: 'downtown', cap: 600, rent: 150, pa: .6, curfew: 1350, sketch: 10, standing: [55, 60, 60],
      ages: ['ALL'], note: 'A closed street and a brewery lot with a stage, once a year. All ages and the best crowd of the spring, if it does not rain.' },
    { id: 'park-pavilion', kind: 'OUTDOOR', hood: 'city-park', cap: 300, rent: 40, pa: .4, curfew: 1140, sketch: 15, standing: [60, 55, 50],
      ages: ['ALL'], note: 'A park pavilion for a daytime mini-fest. Weather and the permit decide, and it is over by seven.' }
  ],

  contacts: ['lawrence-ks', 'kansas-city', 'wichita-ks', 'omaha', 'lincoln-ne'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4, 5], can: [.85, .88, .92], hoods: ['bar-strip'], elsewhere: [.92, .95, .97] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4, 5], can: [.85, .88, .92], hoods: ['bar-strip'], elsewhere: [.92, .95, .97] },
    { id: 'street-party', label: 'the spring street party weekend', tag: 'festival', month: 3, week: 2, dows: [4, 5, 6], can: [.70, .75, .80], hoods: ['bar-strip'], elsewhere: [.90, .90, .92] },
    { id: 'lights-night', label: 'the downtown holiday lights night', tag: 'festival', month: 11, week: 4, dows: [4], can: [.90, .92, .95], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'brewery-fest', label: 'the spring all-ages festival day', tag: 'festival', month: 5, week: 1, dows: [5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'finals-dec', label: 'finals and fall graduation', tag: 'graduation', month: 12, weeks: [2, 3], dows: [0, 1, 2, 3, 4], can: [.78, .90, .98] },
    { id: 'spring-break', label: 'spring break', tag: 'springbreak', month: 3, week: 3, dows: [0, 1, 2, 3, 4, 5, 6], can: [.85, .90, .95] },
    { id: 'graduation', label: 'graduation weekend', tag: 'graduation', month: 5, weeks: [2, 3], dows: [4, 5, 6], can: [.65, .85, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Topeka', state: 'KS', lat: 39.05, lon: -95.68, pop: 125000 },
    { name: 'Kansas City', state: 'MO', lat: 39.10, lon: -94.58, pop: 2200000 },
    { name: 'Wichita', state: 'KS', lat: 37.69, lon: -97.34, pop: 400000 },
    { name: 'Omaha', state: 'NE', lat: 41.26, lon: -95.93, pop: 970000 }
  ],
  roads: ['I-70', 'US 24', 'K-18', 'K-177', 'Tuttle Road'],

  words: {
    street: ['Poyntz Avenue', 'Anderson Avenue', 'Claflin Road', 'Moro Street', 'Seth Child Road', 'Denison Avenue'],
    water: ['the Kansas River', 'the Big Blue', 'the lake'],
    hood: ['Moro Street', 'Old Town', 'Westside', 'Stagg Hill', 'Westloop', 'Ogden', 'Riley', 'Wamego', 'Junction City'],
    thing: ['purple', 'flint hills', 'tailgate', 'basement', 'bike rack', 'burning grass', 'grain elevator', 'bar night', 'barn show'],
    weather: ['ice storm', 'tornado watch', 'wind']
  },

  events: [
    { id: 'MANHATTAN_KS_GAME_LANE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game is on Saturday, and the whole bar strip will be in purple.',
      title: 'The load-in lane is a tailgate',
      body: 'The street is purple, the load-in lane is somebody\'s tailgate, and the touring band is circling the block with a trailer.',
      options: [
        { id: 'LATE', label: 'Push doors back until the game crowd thins', likely: 'The ones who want a night out show up late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened an hour late, and the crowd came in from the game, loud and happy.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The casual crowd is at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd stayed with the game, and the regulars came.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'MANHATTAN_KS_ICE_BRIDGE', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2, 3] },
      telegraph: 'An ice storm is coming in off the plains and the road south is already slick.',
      title: 'The van is stuck at the river',
      body: 'The Lawrence band\'s van is stuck behind a wreck at the river bridge, the wind is tipping trailers on K-177, and the doors open in two hours.',
      options: [
        { id: 'SHORT', label: 'Start with the locals and play on', likely: 'A thin night, but the ones who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was two local bands and a long, loose night, and the room was half full and warm.' },
        { id: 'WAIT', label: 'Hold the doors and wait for them', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at ten, so you started late, and nobody left.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] },

    { id: 'MANHATTAN_KS_STREET_PARTY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [3] },
      telegraph: 'The spring street party is this weekend, and the city is bringing in extra police.',
      title: 'The cops are out and the lease clause is on the fridge',
      body: 'Thousands of people in green are on the bar strip, the police are walking the side streets, and your basement show is two blocks off the route.',
      options: [
        { id: 'EARLY', label: 'Move the start up and finish before dark', likely: 'A short night, and nobody has to explain themselves to a cop.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started in the afternoon and finished before the street filled, and the neighbors saw nothing.' },
        { id: 'BAR', label: 'Move the bill to a bar with a door guy', likely: 'The crowd is bigger and drunker, and it costs a fee.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'BAR', respect: false }, { op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'A bar took the bill and the crowd was loud and green, and nobody asked what the music was.' },
        { id: 'ACCEPT', label: 'Run it as planned and keep it low', likely: 'The cops pass twice.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'A squad car passed twice, and half the list stayed away rather than answer for it.' }
      ] }
  ]
});
