SB.Cities.register('new-brunswick-nj', {
  v: 1,
  slug: 'new-brunswick-nj',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['rutgers', 'rutgers university', 'scarlet knights', 'rutgers-new brunswick', 'new brunswick today', 'daily targum', 'the daily targum', 'middlesex county',
           'robert wood johnson', 'rwj barnabas', 'johnson & johnson', 'hub city music festival', 'hub city', 'nj transit', 'new jersey transit',
           'new brunswick development corporation', 'devco', 'highland park arts in the park', 'jersey arts', 'njarts.net', 'new jersey stage', 'new jersey monthly',
           'nj monthly', 'new jersey turnpike authority', 'alt press', 'altpress', 'nj spark', 'bandsintown', 'songkick', 'hypebot', 'eventbrite',
           'george street', 'state theatre', 'new jersey state theatre', 'rutgers stadium', 'high point solutions stadium', 'sce stadium', 'big ten', 'njit',
           'princeton university', 'busch campus', 'livingston campus', 'douglass campus', 'cook campus', 'star-ledger', 'home news tribune', 'mycentraljersey',
           'amtrak', 'new jersey devils', 'metlife stadium', 'main street highland park', 'visit somerset', 'groupme', 'wawa', 'dunkin'],
  /* The note's real institutions are in banned: research, not content. The group chat the note names is written only as 'the group chat'. */
  blocklist: ['rutgers*', 'scarlet knights*', 'daily targum*', 'johnson & johnson*', 'devco*', 'hub city*'],

  blurb: ['A small river city wrapped around a huge state school: old frame houses rented to students, a train that makes New York feel one stop away.',
          'The shows are in basements, announced in a group chat of thousands. The last rock club is gone and the police know the house addresses.'],
  hard: 'No all-ages hall, and the police know the house addresses.',
  region: 'the Northeast',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'New Brunswick' },
    { id: 'highland-park', kind: 'FEEDER', name: 'Highland Park', minutes: 5, bearing: 275, scene: 60, note: 'The borough across the river bridge: grad students, a street fair and older houses with basements.',
      rooms: [
        { id: 'highland-park-house', kind: 'HOUSE', hood: 'highland-park-hood', zone: 'highland-park', cap: 50, hostCut: 0, pa: .4, curfew: 1290, ac: false, outdoor: false, sketch: 20,
          standing: [60, 60, 50], pressure: 55, note: 'A quiet older house across the bridge with a real basement. The borough is small and the police get there fast.' }
      ] },
    { id: 'piscataway', kind: 'FEEDER', name: 'Piscataway', minutes: 15, bearing: 325, scene: 70, note: 'The campus annex and suburban housing, plus a big club-sized room out on the highway.',
      rooms: [
        { id: 'highway-club', kind: 'CLUB', hood: 'highway-hood', zone: 'piscataway', cap: 700, houseCosts: 350, split: .8, pa: .9, ages: ['ALL'], curfew: 1410, ac: true, following: .5, sketch: 10,
          standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'A big club room on the highway that books touring punk and hardcore. Far for anyone without a car, and not a first room.' }
      ] },
    { id: 'edison', kind: 'FEEDER', name: 'Edison', minutes: 15, bearing: 5, scene: 80, note: 'A sprawling suburb of families, garages and kids with a ride.',
      rooms: [
        { id: 'suburb-basement', kind: 'HOUSE', hood: 'suburb-hood', zone: 'edison', cap: 60, hostCut: 0, pa: .4, curfew: 1290, ac: false, outdoor: false, sketch: 20,
          standing: [60, 60, 45], pressure: 45, note: 'A finished basement or a garage in a suburban cul-de-sac. Kids drive in from three high schools, and a parent is always upstairs.' }
      ] },
    { id: 'north-brunswick', kind: 'FEEDER', name: 'North Brunswick', minutes: 10, bearing: 195, note: 'A suburban strip with high schools that feed bands.' },
    { id: 'east-brunswick', kind: 'FEEDER', name: 'East Brunswick', minutes: 15, bearing: 130, note: 'A suburb with a big high school and more basements than the city.' },
    { id: 'metuchen', kind: 'FEEDER', name: 'Metuchen', minutes: 15, bearing: 340, note: 'A small commuter borough with shows at a few venues.' },
    { id: 'somerville', kind: 'FEEDER', name: 'Somerville', minutes: 25, bearing: 295, scene: 70, note: 'A county-seat town with a small all-ages room attached to a music school.',
      rooms: [
        { id: 'school-hall', kind: 'HALL', hood: 'somerville-hood', zone: 'somerville', cap: 150, rent: 150, deposit: 50, pa: .6, ages: ['ALL'], curfew: 1320, ac: true, sketch: 5,
          standing: [60, 60, 70], owner: 'HALL_MANAGER', note: 'A small live room attached to a music school on a side street. Punk, alt and metal nights, a parent crowd, and out by ten.' }
      ] },
    { id: 'rahway', kind: 'FEEDER', name: 'Rahway', minutes: 30, bearing: 20, note: 'An older city to the north; its punk listings point at rooms in the towns around it.' },
    { id: 'asbury', kind: 'PEER', name: 'Asbury Park', state: 'NJ', minutes: 45, bearing: 105, slug: 'asbury-park-nj', note: 'The shore scene, down the line and the highway.' },
    { id: 'trenton', kind: 'PEER', name: 'Trenton', state: 'NJ', minutes: 45, bearing: 235, slug: 'trenton-nj', note: 'The capital and its rooms, a short train ride south.' },
    { id: 'nyc', kind: 'PEER', name: 'New York', state: 'NY', minutes: 60, bearing: 40, slug: 'new-york', note: 'An hour up the line: where the bands come from and where the crowd goes.' },
    { id: 'philly', kind: 'PEER', name: 'Philadelphia', state: 'PA', minutes: 75, bearing: 240, slug: 'philadelphia', note: 'The other big neighbor, and a steady trading partner on tours.' }
  ],

  hoods: [
    { id: 'college-ave', name: 'College Avenue', route: 'campus', note: 'Old frame houses rented to students: the classic basement-show blocks. Backyards and stairwells, and every neighbor is somebody\'s roommate.' },
    { id: 'easton-ave', name: 'Easton Avenue and the river blocks', route: 'campus', note: 'More off-campus rentals, rougher and cheaper, close to the river. Louder crowds and landlord problems.' },
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'A few blocks of restaurants, a theater district and new towers. The bars with stages are here, and housing is expensive.' },
    { id: 'somerset', name: 'Somerset Street and the Fifth Ward', route: 'old-side', note: 'Long-time Latino and Black blocks of row-style frame houses. Families next door and fewer student neighbors.' },
    { id: 'rail-edge', name: 'Livingston Avenue and the rail edge', route: 'work-side', note: 'Warehouses and light industry along the tracks. Practice spaces, and rooms the fire inspector eventually finds.' },
    { id: 'highland-park-hood', name: 'Highland Park', route: 'town:highland-park', note: 'The borough across the bridge. Quieter older houses, grad students, and police who arrive fast.' },
    { id: 'highway-hood', name: 'Piscataway', route: 'town:piscataway', note: 'Campus annex apartments and a big club room on the highway. Nothing is walkable.' },
    { id: 'suburb-hood', name: 'Edison', route: 'town:edison', note: 'Cul-de-sacs, garages and finished basements. Parents drive the kids in and sit in the car.' },
    { id: 'somerville-hood', name: 'Somerville', route: 'town:somerville', note: 'The county-seat town to the northwest, with a small all-ages room and a parent crowd.' }
  ],

  rooms: [
    { id: 'college-basement', kind: 'HOUSE', hood: 'college-ave', cap: 60, hostCut: 0, pa: .4, curfew: 1410, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A basement in an old student rental. The cash box is a coffee can on the stairs, and the police and the neighbors are the threat.' },
    { id: 'easton-basement', kind: 'HOUSE', hood: 'easton-ave', cap: 80, hostCut: 0, pa: .4, curfew: 1410, ac: false, outdoor: false, sketch: 30, standing: [70, 60, 40],
      pressure: 60, note: 'A bigger basement near the bridge. The rents are cheap, the crowds are loud, and the landlord is always one phone call from ending it.' },
    { id: 'somerset-basement', kind: 'HOUSE', hood: 'somerset', cap: 50, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 45, note: 'A family-sized basement on the street where a famous band got started. Fewer students next door and more families, so the night ends earlier.' },
    { id: 'rail-warehouse', kind: 'DIY', hood: 'rail-edge', cap: 100, rent: 70, deposit: 0, pa: .5, curfew: 1380, ac: false, sketch: 45, standing: [55, 60, 45],
      pressure: 60, needs: ['VOUCH'], note: 'A back room in a warehouse by the tracks. Possible because of the industrial blocks, and short-lived because of the fire code.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10, standing: [45, 65, 70],
      note: 'A bar with a back stage that books original bands. Twenty-one at the door, and the old rock clubs it replaced are gone.' }
  ],

  contacts: ['asbury-park-nj', 'trenton-nj', 'new-york', 'philadelphia', 'brooklyn-ny'],

  calendar: [
    { id: 'move-in', label: 'move-in and the first weeks of term', tag: 'holiday', month: 9, weeks: [1, 2], dows: [4, 5, 6], can: [1.06, 1.0, .95], hoods: ['college-ave', 'easton-ave'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [2, 4], dows: [5], can: [.85, .95, .95], hoods: ['downtown', 'college-ave'], elsewhere: [.95, 1, 1] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 3], dows: [5], can: [.85, .95, .95], hoods: ['downtown', 'college-ave'], elsewhere: [.95, 1, 1] },
    { id: 'jazz-weekend', label: 'the jazz weekend', tag: 'festival', month: 9, week: 4, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'arts-fair', label: 'the arts street fair', tag: 'fair', month: 9, week: 3, dows: [5], can: [.92, .90, .90], hoods: ['highland-park-hood'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'graduation week', tag: 'graduation', month: 5, week: 2, dows: [3, 4, 5, 6], can: [.85, .90, .90] },
    { id: 'winter-break', label: 'winter break', tag: 'holiday', month: 12, weeks: [3, 4], dows: [4, 5, 6], can: [.70, .85, .90] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  tilt: [
    { fan: 'emo', band: 'emo', d: .08, reason: 'The basements here started a national emo wave, and the crowd still shows up for it.' },
    { fan: 'hardcore', band: 'hardcore', d: .06, reason: 'Hardcore has been in these basements since the eighties, and the old heads still stand at the back.' }
  ],

  weather: { preset: 'NORTHEAST', fineMonths: [5, 9, 10], coolMonths: [10] },

  points: [
    { name: 'New York', state: 'NY', lat: 40.71, lon: -74.01, pop: 8300000 },
    { name: 'Newark', state: 'NJ', lat: 40.74, lon: -74.17, pop: 310000 },
    { name: 'Philadelphia', state: 'PA', lat: 39.95, lon: -75.17, pop: 1600000 }
  ],
  roads: ['Route 18', 'Route 1', 'the Turnpike', 'I-287', 'the Northeast Corridor'],

  words: {
    street: ['Easton Avenue', 'Albany Street', 'Hamilton Street', 'Church Street', 'Livingston Avenue', 'College Avenue', 'Somerset Street', 'Route 18'],
    water: ['the Raritan', 'the Raritan River', 'the canal'],
    hood: ['College Avenue', 'Easton Avenue', 'the Fifth Ward', 'Highland Park', 'Piscataway', 'Edison', 'North Brunswick', 'East Brunswick', 'Metuchen', 'Somerville', 'Rahway'],
    thing: ['basement', 'stairwell', 'group chat', 'porch', 'tower', 'coffee can', 'cash box', 'low pipe', 'sump pump', 'last train', 'bagel'],
    weather: ['river wind', 'nor\'easter', 'ice on the stairs']
  },

  events: [
    { id: 'NEW_BRUNSWICK_NJ_GROUP_CHAT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], roomKind: ['HOUSE'] },
      telegraph: 'The address is in a group chat of thousands, and it is not a secret anymore.',
      title: 'Twice the cap by eight',
      body: 'Somebody posted the basement address in the big group chat, and there are twice as many people on the porch as the stairs can hold. The cops always come around nine.',
      options: [
        { id: 'CAP', label: 'Hold the line at the cap and turn people away', likely: 'A lot of angry people on the sidewalk, and the neighbors see all of it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You kept the door at the number and half the street went home mad, but the stairs stayed clear.' },
        { id: 'EARLY', label: 'Start an hour early and finish before nine', likely: 'A packed, loud, short night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'capMul', v: 1.1 }],
          result: 'You went on at seven with the whole porch in the basement and were done before the cars came.' },
        { id: 'ACCEPT', label: 'Let everyone in and run it as planned', likely: 'The cops come, and so does trouble.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The floor sagged, the neighbor called, and the third band played to an empty basement.' }
      ] },

    { id: 'NEW_BRUNSWICK_NJ_GAME_DAY', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'It is a home football Saturday, and every parking spot within a mile is gone by morning.',
      title: 'The van cannot get in',
      body: 'The streets are shut for the stadium and the headliner\'s van is stuck on the river road behind a line of tailgates. Your show is at eight, a few blocks from the stadium bridge.',
      options: [
        { id: 'LATE', label: 'Push doors back until the van is through', likely: 'A late start, but the bill stays whole.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The van got in at nine with the amps on the sidewalk, and the night started late and loud.' },
        { id: 'CARRY', label: 'Have the band carry the gear in on foot', likely: 'A hassle, but it saves the set.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'Four of you hauled the amps six blocks, and the band played a rough, sweaty set.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The casual crowd is at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The casual crowd stayed home for the game, and the regulars made it down the stairs.' }
      ] },

    { id: 'NEW_BRUNSWICK_NJ_GRADUATION', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [5], roomKind: ['HOUSE', 'DIY'] },
      telegraph: 'It is graduation week, and half the house is packing up and heading home.',
      title: 'The basement is emptying out',
      body: 'Families are loading cars and half the house moved out the night before. The drum kit and the PA belonged to someone who left with the keys.',
      options: [
        { id: 'BORROW', label: 'Borrow a kit and a PA from another house', likely: 'It works, but it is a rougher night.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'A friend two blocks over lent a kit with a cracked head, and the show happened on borrowed gear.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who were still in town came.' },
        { id: 'ACCEPT', label: 'Run it with what is left', likely: 'A thin crowd and a thin sound.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'Most of the crowd was already on the road, and the last bands played to the people who still had a couch.' }
      ] }
  ]
});
