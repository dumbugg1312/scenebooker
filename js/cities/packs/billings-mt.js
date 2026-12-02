SB.Cities.register('billings-mt', {
  v: 1,
  slug: 'billings-mt',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['montana state university billings', 'msu billings', 'rocky mountain college', 'billings gazette', 'billings gazette communications', 'ktvq', 'kulr', 'kfbb',
           'kmhk', 'ypradio', 'yellowstone public radio', 'metrapark', 'first interstate arena', 'montanafair', 'rodeo billings', 'billings mustangs',
           'big sky state games', 'strawberry festival', 'big sky balloon rally', 'julia louis dreyfest', 'billings clinic', 'riverstone health',
           'st. vincent healthcare', 'billings logan international airport', 'billings public schools', 'billings senior', 'billings west', 'skyview',
           'rimrock mall', 'visit billings', 'billings365', 'downtown billings alliance', 'yellowstone country', 'cenex', 'phillips 66', 'exxon',
           'big sky country', 'simply local billings', 'bandcamp daily', 'montana state university', 'university of montana', 'grizzlies', 'bobcats',
           'wolf point', 'crow fair', 'little bighorn', 'yellowstone national park', 'beartooth', 'amtrak', 'bandsintown', 'jambase', 'songkick',
           'vfw', 'american legion', 'elks', 'waffle house'],
  blocklist: ['billings gazette*', 'metrapark*', 'first interstate*', 'montanafair*', 'billings mustangs*', 'big sky state games*', 'strawberry festival*', 'rimrock mall*', 'cenex*'],

  blurb: ['A big high-plains city under a line of sandstone cliffs, two and a half hours from the next real scene. An art gallery in an old grocery, a bar-gallery and a touring club carry the punk.',
          'People tell bands that Billings has no scene, and locals say it shockingly does. A summer fest fills the downtown bars with dozens of bands, and the winter closes the road.'],
  hard: 'Small crowd, long drives, and a winter that cancels the road.',
  region: 'the northern plains',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Bozeman', state: 'MT', lat: 45.68, lon: -111.04 },
    { name: 'Missoula', state: 'MT', lat: 46.87, lon: -114.03 },
    { name: 'Denver', state: 'CO', lat: 39.74, lon: -104.99 },
    { name: 'Salt Lake City', state: 'UT', lat: 40.76, lon: -111.89 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Billings' },
    { id: 'lockwood', kind: 'FEEDER', name: 'Lockwood', minutes: 10, bearing: 95, note: 'A refinery suburb east of the river with a few bars and no punk room. The flare lights up the sky at night.' },
    { id: 'laurel', kind: 'FEEDER', name: 'Laurel', minutes: 20, bearing: 265, note: 'A rail and refinery town to the west. Nothing for kids there, so they drive east.' },
    { id: 'shepherd', kind: 'FEEDER', name: 'Shepherd', minutes: 20, bearing: 45, note: 'A small town north where the kids are in the city for school.' },
    { id: 'huntley', kind: 'FEEDER', name: 'Huntley and Worden', minutes: 25, bearing: 80, note: 'Farm towns east along the river.' },
    { id: 'absarokee', kind: 'FEEDER', name: 'Absarokee', minutes: 55, bearing: 245, note: 'A small mountain-edge town with a few kids in punk bands.' },
    { id: 'red-lodge', kind: 'FEEDER', name: 'Red Lodge', minutes: 65, bearing: 235, note: 'A ski and tourist town with summer music. A long drive home on a winter night.' },
    { id: 'sheridan', kind: 'PEER', name: 'Sheridan', state: 'WY', minutes: 130, bearing: 130, note: 'A small town south over the line. A touring stop between here and the plains.' },
    { id: 'bozeman', kind: 'PEER', name: 'Bozeman', minutes: 150, bearing: 270, slug: 'bozeman-mt', note: 'A bigger college and ski town west. Bands play there first and come here for the fill date.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'The old railroad grid around Montana Avenue: bars, taprooms, a touring club, a historic theater and a bar-gallery with a stage.' },
    { id: 'south-side', name: 'the South Side', route: 'old-side', note: 'The old neighborhood south of the tracks: rentals, small shops and an art-gallery room in a former grocery.' },
    { id: 'montana-ave', name: 'the Montana Avenue corridor', route: 'downtown', note: 'A warehouse and gallery strip on the north edge of downtown.' },
    { id: 'heights', name: 'the Heights', route: 'work-side', note: 'A big bench above the river: suburbs, chain stores and kids with their parents\' cars. Garages everywhere.' },
    { id: 'west-end', name: 'the West End', route: 'campus', note: 'Newer subdivisions out Grand and King with the big west-side high schools.' },
    { id: 'rimrocks', name: 'the Rimrocks', route: 'old-side', note: 'Cliff-top homes and the airport. A place for a view, not a show.' },
    { id: 'industrial', name: 'the refinery corridor', route: 'work-side', note: 'Cheap warehouses and trucks along the river, with the smell and the flare.' },
    { id: 'south-park', name: 'South Park', route: 'old-side', note: 'The old neighborhood around the city park, busy with summer events.' }
  ],

  tilt: [],

  rooms: [
    { id: 'south-basement', kind: 'HOUSE', hood: 'south-side', cap: 35, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A basement or living room in an old rental house near downtown. The neighbors and the landlord are the risk.' },
    { id: 'heights-garage', kind: 'HOUSE', hood: 'heights', cap: 30, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 45],
      pressure: 45, note: 'A suburban garage with space heaters, and a kid\'s band\'s first gig. Parents upstairs.' },
    { id: 'gallery', kind: 'DIY', hood: 'south-side', cap: 100, rent: 60, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, sketch: 15, standing: [70, 60, 55],
      pressure: 45, needs: ['VOUCH'], note: 'An art gallery in a former grocery, with the shelving still up and the cashier\'s counter as the merch table. Donation or cash at the door, all ages.' },
    { id: 'bar-gallery', kind: 'BAR', hood: 'montana-ave', cap: 150, soundFee: 40, pa: .6, ages: ['A18'], curfew: 1410, ac: true, following: .3, sketch: 15,
      standing: [55, 65, 65], pressure: 50, note: 'A bar-gallery that the musicians and neighbors saved from closing. Mostly 18 and over, with some all-ages dates and mostly local artists.' },
    { id: 'touring-club', kind: 'CLUB', hood: 'downtown', cap: 700, houseCosts: 200, split: .8, pa: .9, ages: ['A21', 'ALL'], curfew: 1440, ac: true, following: .5, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 42, needs: ['FULL_BILL'], note: 'The independent touring room with a taproom. It runs a punk night, and it is the one place to see a national package.' },
    { id: 'taproom', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 65], note: 'A taproom with a corner stage. Folk and cover bands are the usual, and punk gets in on a slow night.' },
    { id: 'theater', kind: 'BIG', hood: 'downtown', cap: 750, pa: 1, ages: ['ALL'], curfew: 1380, ac: true, sketch: 0, standing: [40, 70, 80],
      owner: 'TALENT_BUYER', notice: 60, needs: ['FULL_BILL'], note: 'A historic seated theater for big names. The marquee seldom has a local bill.' },
    { id: 'fest-street', kind: 'OUTDOOR', hood: 'downtown', cap: 400, rent: 0, pa: .5, ages: ['ALL'], curfew: 1320, sketch: 20, standing: [65, 60, 60],
      note: 'The weekend when the bar-gallery patio and the street fill up with dozens of bands. It only happens once a summer.' },
    { id: 'label-shop', kind: 'SHOP', hood: 'downtown', cap: 50, pa: .4, curfew: 1140, ac: true, sketch: 5, standing: [70, 70, 80], following: .2,
      note: 'A DIY label and record shop that presses its own releases. In-stores on release days, over by seven.' }
  ],

  contacts: ['bozeman-mt', 'casper-wy', 'missoula-mt', 'rapid-city-sd'],

  rules: { quiet: 1320, curfewMinors: { weeknight: 1380, weekend: 1380, inForce: true } },

  calendar: [
    { id: 'summer-fest', label: 'the summer punk fest', tag: 'festival', month: 6, week: 4, dows: [4, 5, 6], can: [1.10, 1.15, 1.10], hoods: ['downtown', 'montana-ave'], elsewhere: [.95, .95, .95] },
    { id: 'fruit-festival', label: 'the downtown street festival', tag: 'festival', month: 7, week: 2, dows: [5], can: [.88, .85, .85], hoods: ['downtown', 'montana-ave'], elsewhere: [1, .97, .97] },
    { id: 'state-games', label: 'the summer games weekend', tag: 'game', month: 7, week: 3, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['south-park'], elsewhere: [1, .97, .97] },
    { id: 'balloon-rally', label: 'the balloon rally', tag: 'airshow', month: 7, week: 4, dows: [4, 5, 6], can: [.95, .92, .92] },
    { id: 'rodeo', label: 'the rodeo', tag: 'fair', month: 8, week: 2, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'state-fair', label: 'the state fair', tag: 'fair', month: 8, weeks: [3, 4], dows: [4, 5], can: [.95, .92, .92] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 4], dows: [4], can: [.85, .95, .95] },
    { id: 'hunting', label: 'the hunting season opener', tag: 'holiday', month: 10, week: 4, dows: [4, 5, 6], can: [.88, .82, .82] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Bozeman', state: 'MT', lat: 45.68, lon: -111.04, pop: 120000 },
    { name: 'Rapid City', state: 'SD', lat: 44.08, lon: -103.23, pop: 150000 },
    { name: 'Casper', state: 'WY', lat: 42.87, lon: -106.31, pop: 80000 },
    { name: 'Denver', state: 'CO', lat: 39.74, lon: -104.99, pop: 3000000 }
  ],
  roads: ['I-90', 'I-94', 'Highway 3', 'Highway 87', 'Highway 212'],

  words: {
    street: ['Montana Avenue', 'Grand Avenue', 'King Avenue', '27th Street', 'Minnesota Avenue', 'Main Street'],
    water: ['the Yellowstone', 'the river', 'Riverfront Park', 'Zimmerman Park'],
    hood: ['the Heights', 'the South Side', 'South Park', 'the West End', 'the Rimrocks', 'Lockwood', 'Laurel', 'Shepherd', 'Absarokee', 'Red Lodge'],
    thing: ['chinook', 'rimrock', 'refinery', 'strawberry', 'pickup', 'dog in the cab', 'space heater', 'flare', 'tire chain', 'basement'],
    weather: ['chinook', 'cold snap', 'hailstorm', 'wildfire smoke']
  },

  events: [
    { id: 'BILLINGS_MT_CHINOOK_ICE', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'A chinook wind is thawing the lots, and the forecast says they freeze solid by midnight.',
      title: 'The van is welded to the lot',
      body: 'The warm wind melted everything this afternoon and the cold is sliding back in. By load-out the van will be frozen to the pavement outside the gallery.',
      options: [
        { id: 'EARLY', label: 'Start early and load out before the freeze', likely: 'A short night, but everyone drives home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened early and the bands loaded out while the lot was still soft.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'People stay home rather than risk the ice.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The lot froze at ten, the van stayed put until morning, and half the list stayed home.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date and costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new one.' }
      ] },

    { id: 'BILLINGS_MT_STREET_FESTIVAL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival', months: [7] },
      telegraph: 'The street festival closes downtown this weekend and puts a stage a block from your show.',
      title: 'A stage a block away',
      body: 'The street is closed, the festival stage is a block over, and its bass is drowning out the gallery\'s quiet set. Folks keep walking past with strollers.',
      options: [
        { id: 'LATE', label: 'Push doors back until the festival stage goes dark', likely: 'The crowd that wants a real night shows up, later than planned.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The festival stage cut out at nine and the room filled up right after.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The quiet set is lost.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The festival drowned out the first two bands, and the room only filled for the last.' }
      ] },

    { id: 'BILLINGS_MT_COLD_SNAP', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2] },
      telegraph: 'A cold snap is on the way, and the bar-gallery has a heat problem.',
      title: 'Cold enough to see the music',
      body: 'It is far below zero outside, and the room is empty except for the bands. One of them wants to play under the patio heat lamp, and the other says that is a bad idea.',
      options: [
        { id: 'LAMP', label: 'Play it under the heat lamp', likely: 'Small and strange, and people who come remember it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'Three bands and a heat lamp, with the whole crowd standing close and friends of friends dropping in.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date and costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the room was a few degrees warmer.' },
        { id: 'ACCEPT', label: 'Run it and take what you get', likely: 'It is a thin night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The cold kept most of the town home, and the bands played to each other.' }
      ] },

    { id: 'BILLINGS_MT_FLARE_FILL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [1, 6] },
      telegraph: 'A touring band wrote from the road asking for a last-minute fill date.',
      title: 'A band with a free night',
      body: 'A touring band between Bozeman and the Dakotas has a free night and a van that smells like the river and the refinery flare. They will play for gas and a floor to sleep on.',
      options: [
        { id: 'YES', label: 'Put them on the bill and cover the gas', likely: 'They bring a better night, and it costs you a little.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'They slept on a floor near the Rimrocks and played a loud, tight set that sent the room home happy.' },
        { id: 'NO', label: 'Pass, the bill is full', likely: 'They remember it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'You wrote back that the bill was full, and they said maybe next time.' }
      ] }
  ]
});
