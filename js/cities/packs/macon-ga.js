SB.Cities.register('macon-ga', {
  v: 1,
  slug: 'macon-ga',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['mercer university', 'middle georgia state university', 'wesleyan college', 'macon-bibb county', 'macon-bibb', 'bibb county', 'macon telegraph', '13wmaz',
           '41nbc', 'macon newsroom', 'maconmelody', 'macon365', 'visit macon', 'robins air force base', 'robins afb', 'georgia national fair', 'international cherry blossom festival',
           'cherry blossom festival', 'king of soul festival', 'macon pride', 'macon christmas light extravaganza', 'middle georgia arts festival', 'macon coliseum',
           'macon city auditorium', 'macon centreplex', 'capitol theatre', 'mercer music at capricorn', 'ocmulgee national historical park',
           'bibb county sheriff\'s office', 'ocmulgee river', 'georgia college', 'visit milledgeville', 'bandsintown', 'eventbrite', 'allman brothers', 'otis redding',
           'little richard', 'macon music hall of fame', 'georgia music hall of fame', 'rock candy tours', 'wild adventures'],
  blocklist: ['capricorn records*', 'macon telegraph*', 'robins air force base*', 'cherry blossom festival*', 'allman brothers*', 'otis redding*'],

  blurb: ['A river city at the fall line with a tiny scene and a big music reputation nobody uses. Metal days at an arts center and 21+ lounges carry it.',
          'A dozen bands, friends-run, with day jobs at the base, the hospital or a warehouse. Everybody says Atlanta like it is a plane flight.'],
  hard: 'All-ages rooms are rare, and Atlanta is the only place bands think about.',
  region: 'middle Georgia',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39 },
    { name: 'Athens', state: 'GA', lat: 33.95, lon: -83.37 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Macon' },
    { id: 'gray', kind: 'FEEDER', name: 'Gray and Jeffersonville', minutes: 25, bearing: 55, note: 'Pine-country towns east of the interstate. Kids drive in.' },
    { id: 'warner-robins', kind: 'FEEDER', name: 'Warner Robins', minutes: 25, bearing: 170, scene: 120, note: 'The big air-base town down I-75. Pay weekends fill its bars, and the bands go to Macon for the punk rooms.', rooms: [
      { id: 'base-town-bar', kind: 'BAR', hood: 'warner-robins-hood', cap: 200, soundFee: 50, pa: .7, ages: ['A18'], curfew: 1440, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 65], note: 'A stage bar in the base town. It sells out on pay weekends and sits empty in between.' }
    ] },
    { id: 'perry', kind: 'FEEDER', name: 'Perry', minutes: 30, bearing: 195, note: 'A small interstate town with a fairground. The fall fair pulls the south side of the county.' },
    { id: 'forsyth', kind: 'FEEDER', name: 'Forsyth', minutes: 30, bearing: 340, note: 'A county seat up I-75 with a summer concert series and no heavy rooms. Kids drive south to Macon.' },
    { id: 'milledgeville', kind: 'FEEDER', name: 'Milledgeville', minutes: 40, bearing: 40, scene: 80, note: 'A college town where one downtown bar books touring indie and emo bands.', rooms: [
      { id: 'milledgeville-bar', kind: 'BAR', hood: 'milledgeville-hood', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A downtown bar in the college town with a stage for touring indie and emo bands.' }
    ] },
    { id: 'atlanta', kind: 'PEER', name: 'Atlanta', minutes: 95, bearing: 330, slug: 'atlanta', note: 'The real metro scene. Macon bands go north to play, and the tours do not come south.' },
    { id: 'columbus', kind: 'PEER', name: 'Columbus', minutes: 100, bearing: 245, slug: 'columbus-ga', note: 'A bigger town west on US 80 with its own rooms.' },
    { id: 'athens', kind: 'PEER', name: 'Athens', minutes: 110, bearing: 25, slug: 'athens-ga', note: 'The college-town punk and hardcore scene.' },
    { id: 'augusta', kind: 'PEER', name: 'Augusta', minutes: 120, bearing: 60, slug: 'augusta-ga', note: 'East along the fall line on US 80.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown and Cherry Street', route: 'downtown', note: 'Tall brick, bars, restaurants, a few stages and old theaters. The 21+ rooms and the festivals live here.' },
    { id: 'mulberry', name: 'Mulberry and Walnut Street', route: 'old-side', note: 'Old buildings near downtown that held small art and music spaces. An all-ages room sat here once.' },
    { id: 'vineville', name: 'Vineville and Intown', route: 'old-side', note: 'Old houses and porches in the historic district. Landlords who put up with a band in the front room.' },
    { id: 'college-hill', name: 'College Hill by the private university', route: 'campus', note: 'Student rentals and soft spots for yard parties. The neighbors call after ten.' },
    { id: 'east-macon', name: 'East Macon and Pio Nono Avenue', route: 'work-side', note: 'Strip malls and an arts center with a big hall. Cheap and loud-tolerant.' },
    { id: 'riverside', name: 'the river bottoms', route: 'work-side', note: 'Trails and cheap rentals along the Ocmulgee. Floods when the river comes up.' },
    { id: 'bloomfield', name: 'Bloomfield and Pleasant Hill', route: 'work-side', note: 'Rows of cheap houses with big yards and carports. Flood-prone, with few neighbors to complain.' },
    { id: 'northside', name: 'North Macon', route: 'campus', note: 'Suburban sprawl toward the interstate. Church halls, rec centers and teenagers with cars.' },
    { id: 'milledgeville-hood', name: 'Milledgeville', route: 'town:milledgeville', note: 'The college town forty minutes up the road, with a downtown bar that books touring bands.' },
    { id: 'warner-robins-hood', name: 'Warner Robins', route: 'town:warner-robins', note: 'The air-base town down I-75. The stage bars sell out on pay weekends.' }
  ],

  rooms: [
    { id: 'vineville-porch', kind: 'HOUSE', hood: 'vineville', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A porch-and-living-room house in the old district with a friend\'s amp rig. Landlords vary, and the wasps own the porch light.' },
    { id: 'college-yard', kind: 'HOUSE', hood: 'college-hill', cap: 60, hostCut: 0, pa: .4, ages: ['A18'], curfew: 1320, ac: false, outdoor: true, sketch: 30, standing: [70, 55, 40],
      pressure: 55, note: 'A yard-party house in the student rentals. Eighteen and up, and the neighbors call after ten.' },
    { id: 'bloomfield-carport', kind: 'DIY', hood: 'bloomfield', cap: 70, rent: 20, deposit: 0, pa: .4, curfew: 1350, ac: false, outdoor: true, sketch: 35, standing: [55, 60, 45],
      pressure: 45, needs: ['VOUCH'], note: 'A carport and shop on a cheap street with few neighbors. Rained out half the time.' },
    { id: 'arts-hall', kind: 'HALL', hood: 'east-macon', cap: 400, rent: 200, deposit: 100, pa: .6, ages: ['ALL'], curfew: 1350, ac: true, sketch: 10, standing: [55, 60, 70],
      owner: 'HALL_MANAGER', pressure: 45, note: 'A big arts-center hall on Pio Nono Avenue. It holds a dozen local metal bands once a year, and it is rarely open for anything else.' },
    { id: 'lounge', kind: 'BAR', hood: 'downtown', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10, standing: [50, 65, 70],
      note: 'A downtown lounge with rock and live-music nights and now and then a heavy bill. Twenty-one and up keeps the kids out.' },
    { id: 'taproom-stage', kind: 'CLUB', hood: 'downtown', cap: 300, houseCosts: 120, split: .8, pa: .8, ages: ['A18'], curfew: 1440, ac: true, following: .4, sketch: 15,
      standing: [50, 70, 70], owner: 'TALENT_BUYER', notice: 28, needs: ['FULL_BILL'], note: 'A stage and taproom that mixes pop-punk and emo tours. The age policy changes by night.' },
    { id: 'garden', kind: 'CLUB', hood: 'downtown', cap: 350, houseCosts: 150, split: .8, pa: .8, ages: ['ALL'], curfew: 1440, ac: false, outdoor: true, following: .4, sketch: 15,
      standing: [50, 70, 70], owner: 'TALENT_BUYER', notice: 30, needs: ['FULL_BILL'], note: 'A garden-style venue, half outdoors, with alternative and grunge nights. Some nights are all ages with no alcohol.' }
  ],

  contacts: ['atlanta', 'athens-ga', 'columbus-ga', 'augusta-ga', 'savannah-ga'],

  calendar: [
    { id: 'blossom-fest', label: 'the blossom festival', tag: 'festival', month: 3, weeks: [3, 4], dows: [4, 5, 6], can: [.85, .82, .82], hoods: ['downtown'], elsewhere: [.95, .93, .93] },
    { id: 'soul-fest', label: 'the soul-music festival', tag: 'festival', month: 9, week: 3, dows: [4, 5], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'pride-weekend', label: 'the pride festival', tag: 'festival', month: 9, week: 4, dows: [5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'state-fair', label: 'the state fair', tag: 'fair', month: 10, weeks: [2, 3], dows: [4, 5, 6], can: [.88, .90, .95] },
    { id: 'metal-day', label: 'the metal day at the arts center', tag: 'metal', month: 12, week: 3, dows: [5], can: [.95, .95, 1], hoods: ['east-macon'], elsewhere: [.9, .95, 1] },
    { id: 'light-drive', label: 'the Christmas light drive-through', tag: 'lights', month: 12, weeks: [1, 4], dows: [4, 5, 6], can: [.94, .92, .92], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { curfewMinors: { weeknight: 1440, weekend: 1440, inForce: false } },

  points: [
    { name: 'Savannah', state: 'GA', lat: 32.08, lon: -81.09, pop: 147000 },
    { name: 'Jacksonville', state: 'FL', lat: 30.33, lon: -81.66, pop: 950000 },
    { name: 'Valdosta', state: 'GA', lat: 30.83, lon: -83.28, pop: 56000 }
  ],
  roads: ['I-75', 'I-16', 'I-475', 'US 129', 'US 41', 'US 80'],

  words: {
    street: ['Mulberry Street', 'Cherry Street', 'Poplar Street', 'Riverside Drive', 'Forsyth Road', 'Vineville Avenue', 'Pio Nono Avenue'],
    water: ['the Ocmulgee', 'the fall line', 'Rocky Creek'],
    hood: ['Vineville', 'College Hill', 'Bloomfield', 'Pleasant Hill', 'East Macon', 'Pio Nono', 'Intown'],
    thing: ['the fall line', 'kudzu', 'red clay', 'I-75', 'peach crate', 'porch light wasps', 'night shift', 'the base'],
    weather: ['afternoon thunderstorm', 'tornado watch', 'red-clay mud', 'heat index']
  },

  events: [
    { id: 'MACON_GA_STORM_SIREN', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [3, 4, 5, 6], weather: 'RAIN' },
      telegraph: 'The radio says storms are coming through middle Georgia by evening.',
      title: 'The siren goes off',
      body: 'At half past nine the storm siren starts across the river and everyone on the lot looks at the sky. The nearest shelter is a shop\'s back bay, fifty feet away.',
      options: [
        { id: 'SHELTER', label: 'Stop the set and pack everyone into the back bay', likely: 'A long wait, and some people drift home.',
          effects: [{ op: 'SHOW_MOD', key: 'endEarly', v: 1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'REGULARS', pct: .02 }],
          result: 'Forty people sat on amp cases in the dark while the sky cleared, and the band played the last song unplugged.' },
        { id: 'PUSH', label: 'Keep playing and watch the radar', likely: 'It might blow over, and it might not.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'STRESS', d: 3 }],
          result: 'The band kept going, half the crowd watched the sky, and the lights flickered twice.' },
        { id: 'MOVE', label: 'Call it and move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'MACON_GA_METAL_DAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 5], calendar: 'metal' },
      telegraph: 'The metal day at the arts center is this Saturday: twelve local bands in one afternoon.',
      title: 'Twelve bands and one sound person',
      body: 'The whole scene is at the arts center for the long day. Your show is the same night, and everyone who would have come is standing in line for the one bathroom.',
      options: [
        { id: 'AFTER', label: 'Start late and play to the people leaving the big day', likely: 'They come in tired and loud.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: 1.05 }],
          result: 'You waited until the long day ended, and the room filled up with sunburned people who still wanted more.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The metal crowd is across town.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The metal kids were across town, and your room was the ones who skipped it.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the room was calmer but not everyone could make it.' }
      ] },

    { id: 'MACON_GA_VAN_BREAKDOWN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 2] },
      telegraph: 'The band from Atlanta texted that their van is making a noise on I-75.',
      title: 'The van dies at the Warner Robins exit',
      body: 'The headliner from Atlanta is on the shoulder of I-75 with the hood up, forty minutes from the room, and a tow truck is quoting two hours.',
      options: [
        { id: 'FETCH', label: 'Drive down and haul the gear yourself', likely: 'It costs you the afternoon and gas, but the band makes it.',
          effects: [{ op: 'HOURS', d: -3, when: 'TODAY' }, { op: 'MONEY', amount: -25 }, { op: 'REGULARS', pct: .01 }],
          result: 'You loaded three amps into your back seat, and the band played in borrowed shoes.' },
        { id: 'LATE', label: 'Hold the doors and wait for the tow', likely: 'A late start, and a restless room.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'They rolled in at ten, set up in the dark, and the room waited with them.' },
        { id: 'LOCALS', label: 'Run it with the local bands only', likely: 'A shorter bill, and nobody is mad at you.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The locals played longer sets, and the ones who came for the headliner went home early.' }
      ] },

    { id: 'MACON_GA_LIGHT_LINE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'lights' },
      telegraph: 'The drive-through lights are open every night this month, and the line wraps down the block.',
      title: 'The light line blocks the load-in',
      body: 'A mile of cars is crawling past reindeer made of wire, right across the alley where the bands need to unload. Nobody can get a van near the door.',
      options: [
        { id: 'EARLY', label: 'Load in at four, before the line starts', likely: 'Everyone has a long wait, but the gear is inside.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The gear was inside by five, and the line crawled past the window all night.' },
        { id: 'CARRY', label: 'Park far away and carry it', likely: 'It is a hard night for the drummers.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .92 }, { op: 'STRESS', d: 2 }],
          result: 'The drummers walked three blocks with kick drums, and the show started thirty minutes late.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The line wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The people who could not get through the line stayed home.' }
      ] }
  ]
});
