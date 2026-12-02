SB.Cities.register('denton-tx', {
  v: 1,
  slug: 'denton-tx',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of north texas', 'unt', 'texas woman\'s university', 'twu', 'mean green', 'north texas daily', 'denton record-chronicle', 'dallas observer',
           'dmagazine', 'd magazine', 'kera', 'fort worth weekly', 'the dentonite', 'discover denton', 'denton arts and jazz festival', 'arts and jazz festival',
           'day of the dead festival', 'fry street fair', 'texas motor speedway', 'denton regional medical center', 'denton isd', 'lake lewisville',
           'dallas cowboys', 'texas rangers', 'free week', 'denton blues festival', 'denton black film festival', 'robson ranch',
           'dallas mavericks', 'dallas stars', 'fc dallas', 'fort worth stockyards', 'six flags', 'bandsintown', 'reverbnation', 'amtrak', 'a-train', 'waffle house', 'whataburger', 'texas a&m', 'north central texas college', 'denton county', 'the dallas morning news', 'wfaa'],
  blocklist: ['north texas daily*', 'denton record-chronicle*', 'dallas observer*', 'fort worth weekly*', 'arts and jazz festival*', 'fry street fair*', 'which house*'],

  blurb: ['An old college town on the north edge of the Dallas sprawl, with a long memory for house venues and a courthouse square ringed by club stages.',
          'The houses rise and close on a landlord\'s word, and parents wait in the lot while the kids go in.'],
  hard: 'Rooms keep closing; the old houses go to landlords and police.',
  region: 'North Texas',
  houseType: 'LIVING_ROOM',
  whereGo: [
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.80 },
    { name: 'Fort Worth', state: 'TX', lat: 32.75, lon: -97.33 },
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Denton' },
    { id: 'lewisville', kind: 'FEEDER', name: 'Lewisville', minutes: 20, bearing: 135, pop: 130000, note: 'A big lake suburb. Teens drive up to Denton for shows because there is little at home.' },
    { id: 'flower-mound', kind: 'FEEDER', name: 'Flower Mound', minutes: 25, bearing: 150, pop: 80000, note: 'A wealthy suburb of pop-punk and cover-band kids. Parents drive and wait in the lot.' },
    { id: 'sanger', kind: 'FEEDER', name: 'Sanger', minutes: 15, bearing: 5, note: 'A small exurb on the interstate. A few kids, no rooms.' },
    { id: 'krum', kind: 'FEEDER', name: 'Krum', minutes: 15, bearing: 320, note: 'A tiny farm town. A few kids with cars.' },
    { id: 'corinth', kind: 'FEEDER', name: 'Corinth', minutes: 15, bearing: 130, note: 'A lake suburb of high schoolers.' },
    { id: 'argyle', kind: 'FEEDER', name: 'Argyle', minutes: 20, bearing: 220, note: 'Horse country. A handful of kids.' },
    { id: 'fort-worth', kind: 'PEER', name: 'Fort Worth', minutes: 50, bearing: 195, scene: 2400, note: 'All-ages halls and metal: the regional DIY hub.' },
    { id: 'dallas', kind: 'PEER', name: 'Dallas', minutes: 45, bearing: 150, slug: 'dallas', note: 'The big metro that Denton orbits.' },
    { id: 'plano', kind: 'PEER', name: 'Plano', minutes: 45, bearing: 130, scene: 900, note: 'Suburban all-ages rooms and a skatepark that hosts bills.' }
  ],

  hoods: [
    { id: 'square', name: 'the Square', route: 'downtown', note: 'The courthouse square ringed by bars, coffee shops and stages. Most club shows are a walk from each other.' },
    { id: 'fry-street', name: 'Fry Street', route: 'campus', note: 'The student strip by the big campus: bars, tattoo shops and late food. Loud, and jammed on game days.' },
    { id: 'oak-hickory', name: 'Oak-Hickory', route: 'old-side', note: 'Big old houses cut into rentals. The classic house-venue stock, and the landlords know it.' },
    { id: 'southeast', name: 'Southeast Denton and Mingo Road', route: 'work-side', note: 'Warehouses, rental duplexes and cheap houses off the highway. A past house venue lived out here.' },
    { id: 'industrial', name: 'Industrial Street', route: 'work-side', note: 'Rail-side blocks of old industrial buildings near downtown, with bars and rehearsal spaces.' },
    { id: 'loop-288', name: 'the Loop 288 apartments', route: 'campus', note: 'Student complexes ringing the city. Roommate shows in garages and living rooms.' },
    { id: 'bell-wilshire', name: 'Bell Avenue and Wilshire', route: 'old-side', note: 'Older ranch-house streets with garages and carports.' },
    { id: 'northlake', name: 'Northlake and the north side', route: 'work-side', note: 'New-build suburbs and retirement communities. The noise calls come from here.' }
  ],

  rooms: [
    { id: 'back-room-house', kind: 'HOUSE', hood: 'oak-hickory', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A big old house with a back room, one of the last official house venues. The landlord and the police are the threat.' },
    { id: 'southeast-punk-house', kind: 'HOUSE', hood: 'southeast', cap: 80, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 30, standing: [70, 60, 40],
      pressure: 60, note: 'A punk house that books a few nights most weeks. The address stays quiet, and the neighbors decide how long it lasts.' },
    { id: 'complex-garage', kind: 'HOUSE', hood: 'loop-288', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 40],
      pressure: 55, note: 'A garage and a living room in a student complex. The manager ends it the first time somebody complains.' },
    { id: 'square-club', kind: 'CLUB', hood: 'square', cap: 300, houseCosts: 150, split: .8, pa: .9, ages: ['A18', 'A21'], curfew: 1440, ac: true, following: .5, sketch: 15,
      standing: [50, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'A long-running club with two stages and a rehearsal studio. Punk and metal in the week, and the age rule changes by show.' },
    { id: 'industrial-bar', kind: 'BAR', hood: 'industrial', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], note: 'A roots bar that also books death metal and rock bills. Loud on purpose, and 21 and over.' },
    { id: 'square-coffee-bar', kind: 'BAR', hood: 'square', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A bar and coffee shop for funk and rock. Karaoke takes some of the nights.' },
    { id: 'fry-bar', kind: 'BAR', hood: 'fry-street', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], pressure: 50, note: 'A student bar with a stage in the back room. Fine in term time, dead in a break.' },
    { id: 'hickory-hall', kind: 'HALL', hood: 'square', cap: 250, rent: 200, deposit: 75, pa: .6, curfew: 1380, ac: true, sketch: 10, standing: [60, 60, 60],
      owner: 'HALL_MANAGER', pressure: 50, note: 'A commercial all-ages room for punk and metal on weekends. Nobody is sure whether it is still open.' },
    { id: 'industrial-lot', kind: 'OUTDOOR', hood: 'industrial', cap: 400, rent: 25, pa: .5, curfew: 1320, sketch: 35, standing: [60, 55, 50],
      note: 'The outdoor stage behind the club on Industrial. Festival days only, and everyone is out by ten.' }
  ],

  contacts: ['dallas', 'waco-tx', 'oklahoma-city', 'austin', 'tyler-tx'],

  calendar: [
    { id: 'arts-fest', label: 'the spring arts and jazz weekend', tag: 'festival', month: 4, week: 4, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['square'], elsewhere: [1, .97, .97] },
    { id: 'street-fair', label: 'the spring street fair', tag: 'fair', month: 4, week: 3, dows: [5], can: [.92, .90, .90], hoods: ['fry-street'], elsewhere: [1, 1, 1] },
    { id: 'july-parade', label: 'the Fourth of July parade', tag: 'parade', month: 7, week: 1, dows: [3, 4, 5, 6], can: [.90, .85, .85], hoods: ['square'], elsewhere: [1, .97, .97] },
    { id: 'coffin-races', label: 'the late-October street festival', tag: 'festival', month: 10, week: 4, dows: [5], can: [.88, .85, .85], hoods: ['square'], elsewhere: [1, .97, .97] },
    { id: 'lighting', label: 'the holiday lighting night', tag: 'festival', month: 12, week: 1, dows: [4, 5], can: [.92, .90, .90], hoods: ['square'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [2, 4], dows: [5], can: [.85, .95, .95], hoods: ['fry-street'], elsewhere: [.95, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.85, .95, .95], hoods: ['fry-street'], elsewhere: [.95, 1, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.80, pop: 1300000 },
    { name: 'Fort Worth', state: 'TX', lat: 32.75, lon: -97.33, pop: 950000 },
    { name: 'Oklahoma City', state: 'OK', lat: 35.47, lon: -97.52, pop: 700000 },
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74, pop: 980000 }
  ],
  roads: ['I-35E', 'I-35W', 'Loop 288', 'US 380', 'I-35'],

  words: {
    street: ['Hickory Street', 'Sycamore Street', 'Locust Street', 'Mulberry Street', 'Industrial Street', 'Fry Street', 'Bell Avenue', 'Mingo Road', 'Loop 288'],
    water: ['the lake', 'Pecan Creek', 'Clear Creek'],
    hood: ['the Square', 'Fry Street', 'Oak-Hickory', 'Mingo Road', 'Wilshire', 'Northlake'],
    thing: ['back room', 'the Square', 'rehearsal studio', 'dumpster alley', 'roommates', 'ice storm', 'parents in the lot', 'the other branch of the interstate'],
    weather: ['ice storm', 'tornado watch', 'heat dome']
  },

  events: [
    { id: 'DENTON_TX_LANDLORD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4] },
      telegraph: 'The landlord of the big old house found out what the back room is for.',
      title: 'The landlord finds the back room',
      body: 'He drove by and saw the line on the porch. The host is scared, and the club on the Square says it could take the bill if you can get everyone across town.',
      options: [
        { id: 'CLUB', label: 'Move the bill to the club on the Square', likely: 'It is bigger, older, and costs more.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'CLUB', respect: false }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The club took the bill with two hours to spare, and some of the house crowd was too young to get in.' },
        { id: 'OTHER', label: 'Find another house', likely: 'Small, loud, and the same risk.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .8 }],
          result: 'A duplex near the highway took it, and the floor was packed.' },
        { id: 'ACCEPT', label: 'Run it and hope', likely: 'The host is shaking all night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The host watched the street the whole night, and half the crowd left early.' }
      ] },

    { id: 'DENTON_TX_ICE', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2] },
      telegraph: 'An ice storm is closing the interstate north of town.',
      title: 'The interstate is glass',
      body: 'The ice is on I-35 and the bands from Dallas are crawling up behind a salt truck. The local half of the bill is already at the room.',
      options: [
        { id: 'SHORT', label: 'Run the local bands first and wait', likely: 'A long night, but the room stays warm.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The locals played long sets, and the van from Dallas rolled in at ten.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the ice was gone by then.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The crowd stays home.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .65 }],
          result: 'Most of the list stayed in, and the bands from Dallas never made it.' }
      ] },

    { id: 'DENTON_TX_GAME_DAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game on Saturday means Fry Street is going to be circled all afternoon.',
      title: 'Circling Fry Street',
      body: 'The strip is packed from noon, and the band has been circling the block with a trailer for an hour looking for a spot to unload.',
      options: [
        { id: 'LATE', label: 'Push load-in until the game lets out', likely: 'A late start, and the crowd is loud.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You loaded in at seven when the traffic broke, and the crowd came in from the bars.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'Everyone is stressed, and the casual crowd is at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'Load-in ate an hour, and the room was half empty at doors.' }
      ] }
  ]
});
