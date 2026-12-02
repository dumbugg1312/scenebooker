SB.Cities.register('gulfport-ms', {
  v: 1,
  slug: 'gulfport-ms',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['naval construction battalion center', 'seabee', 'seabees', 'keesler', 'keesler air force base', 'university of southern mississippi', 'southern miss',
           'usm', 'gulf park campus', 'gulfport-biloxi international', 'sun herald', 'world\'s largest fishing rodeo', 'fishing rodeo', 'cruisin\' the coast',
           'cruisin the coast', 'smokin\' the sound', 'smokin the sound', 'black spring break', 'new orleans saints', 'barq\'s', 'barqs', 'waffle house',
           'sonic drive-in', 'taco bell', 'amtrak', 'katrina', 'hurricane katrina', 'vfw', 'american legion', 'elks',
           'the slab', 'tidewater hall', 'seabee row annex', 'dock nineteen', 'the pump house', 'fellowship hall no. 3', 'bayou carport', 'seawall social club',
           'the drydock', 'harbor lot pavilion', 'pine hill shed',
           'mississippi gulf coast community college', 'gulf coast community college', 'mississippi coast coliseum', 'coast coliseum',
           'mississippi deep sea fishing rodeo', 'deep sea fishing rodeo', 'view the cruise', 'boo bash', 'gulfport arts festival', 'sky lantern festival',
           'memorial day blowout', 'gulfport dragway', 'gulfport little theatre', 'lynn meadows discovery center', 'wlox', 'coast observer',
           'mississippi today', 'mississippi folklife', 'hattiesburg american', 'jackson free press', 'mississippi abc',
           'harrison county campus', 'jones park', 'mississippi department of revenue', 'the sound amphitheater', 'gulfport city hall', 'harrison county',
           'sm2media', 'gazebo gazette', 'hard rock live', 'national folk festival', 'bandsintown', 'reverbnation', 'gigsalad'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. The storm is written only as 'the storm' in game text. */
  blocklist: ['sun herald*', 'keesler*', 'cruisin the coast*', 'seabee*', 'waffle house*', 'barq*'],

  blurb: ['A working port and naval construction city on the Mississippi Gulf Coast: a long flat strip of beach towns and casino bars an hour from New Orleans.',
          'Everyone dates things before the storm or after it. Rooms are borrowed and temporary, the faces are the same at every bill, and the scene keeps restarting on generators and carports.'],
  hard: 'Rooms vanish to storms, sales and nervous owners; all-ages is scarce.',
  region: 'the Gulf',
  houseType: 'CARPORT',
  whereGo: [
    { name: 'New Orleans', state: 'LA', lat: 29.95, lon: -90.07 },
    { name: 'Atlanta', state: 'GA', lat: 33.75, lon: -84.39 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37 },
    { name: 'Nashville', state: 'TN', lat: 36.16, lon: -86.78 },
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Gulfport' },
    { id: 'pass-christian', kind: 'FEEDER', name: 'Pass Christian', minutes: 20, bearing: 255, note: 'A wealthy-leaning beach town to the west; kids come in by car.' },
    { id: 'ocean-springs', kind: 'FEEDER', name: 'Ocean Springs', minutes: 25, bearing: 85, note: 'An artsy, bohemian town with its own music culture; the likeliest DIY crossover.', scene: 100, rooms: [
      { id: 'springs-bar', kind: 'BAR', hood: 'ocean-springs-hood', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
          standing: [50, 65, 65], note: 'A juke-joint-style room and a bayou-side bar that take original bands. Blues pulls the crowd, and the season pulls it back.' }
    ] },
    { id: 'bay-st-louis', kind: 'FEEDER', name: 'Bay St. Louis and Waveland', minutes: 35, bearing: 257, note: 'Arts-minded and storm-battered, with a small art-bar scene of its own.' },
    { id: 'diamondhead', kind: 'FEEDER', name: 'Diamondhead', minutes: 35, bearing: 270, note: 'A gated retiree and golf suburb; its teenagers drive east.' },
    { id: 'wiggins', kind: 'FEEDER', name: 'Wiggins and Perkinston', minutes: 40, bearing: 355, note: 'Pine-woods county seat and a community college town up US 49.' },
    { id: 'gautier', kind: 'FEEDER', name: 'Gautier', minutes: 40, bearing: 85, note: 'A suburb of the Pascagoula shipyard.' },
    { id: 'slidell', kind: 'FEEDER', name: 'Slidell', state: 'LA', minutes: 45, bearing: 262, note: 'A New Orleans suburb; Louisiana kids sometimes come across.' },
    { id: 'poplarville', kind: 'FEEDER', name: 'Poplarville', minutes: 45, bearing: 320, note: 'A farm town with a community college campus.' },
    { id: 'pascagoula', kind: 'FEEDER', name: 'Pascagoula and Moss Point', minutes: 50, bearing: 90, note: 'Shipbuilding and refinery towns east on I-10. Moss Point is the rougher one.' },
    { id: 'picayune', kind: 'FEEDER', name: 'Picayune', minutes: 50, bearing: 287, note: 'A mill and farm town near the Louisiana line.' },
    { id: 'lucedale', kind: 'FEEDER', name: 'Lucedale', minutes: 75, bearing: 37, note: 'A small farm county seat to the northeast.' },
    { id: 'mobile', kind: 'PEER', name: 'Mobile', state: 'AL', minutes: 65, bearing: 70, slug: 'mobile-al', note: 'An hour east on I-10: the bigger town and the trading partner on tours.' },
    { id: 'hattiesburg', kind: 'PEER', name: 'Hattiesburg', minutes: 75, bearing: 350, scene: 350, note: 'The nearest college town, up US 49, where the students are.' },
    { id: 'pensacola', kind: 'PEER', name: 'Pensacola', state: 'FL', minutes: 125, bearing: 88, slug: 'pensacola', note: 'The same coastal-military profile. Crowds travel both ways for big shows.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Gulfport', route: 'downtown', note: 'A small grid by the port where the highway ends: a few bars and restaurants, vacant lots, storefronts and a small hall.' },
    { id: 'biloxi', name: 'Biloxi and D\'Iberville', route: 'downtown', note: 'The casino cluster and old tourist strip just east. The same crowd goes to shows in both towns.' },
    { id: 'handsboro', name: 'Handsboro and Bayou View', route: 'work-side', note: 'Cheap old streets along the bayou, some rebuilt on stilts. Backyards and carports, and the flood risk.' },
    { id: 'north-gulfport', name: 'North Gulfport and Turkey Creek', route: 'old-side', note: 'A long-standing Black community with church halls and community centers. Not a place to treat as a cheap punk district.' },
    { id: 'soria-city', name: 'Soria City and central Gulfport', route: 'work-side', note: 'A cheap grid of ranch houses, auto shops and strip malls. Garages and practice rooms.' },
    { id: 'north-side', name: 'Orange Grove, Lyman and the north side', route: 'campus', note: 'Newer subdivisions and big-box retail north of the interstate. Suburban teenagers and strip-center units.' },
    { id: 'mississippi-city', name: 'Mississippi City and East Beach', route: 'old-side', note: 'Older beach-side streets toward Biloxi. Pricier, with retirees.' },
    { id: 'long-beach', name: 'Long Beach', route: 'campus', note: 'The beach suburb to the west with a branch campus. In effect Gulfport\'s west side.' },
    { id: 'ocean-springs-hood', name: 'Ocean Springs', route: 'town:ocean-springs', note: 'The bohemian town east across the bay: bar stages for original bands, blues-leaning, and a crowd that drives both ways.' }
  ],

  rooms: [
    { id: 'handsboro-carport', kind: 'HOUSE', hood: 'handsboro', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 50],
      pressure: 50, start: true, note: 'A carport on a slab house on the bayou streets. A generator after a storm, and a neighbor who calls before the cops do.' },
    { id: 'soria-garage', kind: 'HOUSE', hood: 'soria-city', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, note: 'A detached garage in the ranch-house grid with the door rolled up. The landlord and the noise calls are the risk.' },
    { id: 'soria-unit', kind: 'DIY', hood: 'soria-city', cap: 60, rent: 60, deposit: 0, pa: .5, curfew: 1320, ac: false, sketch: 40, standing: [55, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'A strip-center unit in auto-shop row that is half practice room and half venue. The lease and the fire inspector rule it.' },
    { id: 'long-beach-bar', kind: 'BAR', hood: 'long-beach', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [50, 65, 70], pressure: 50, note: 'A bar that hosts metal and local rock bills. All ages is not happening, and the owner could tire of the door money.' },
    { id: 'biloxi-bar', kind: 'BAR', hood: 'biloxi', cap: 120, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A rooftop-style bar stage inside the casino-strip crowd. Tourist hours decide when anyone is listening.' },
    { id: 'harbor-lounge', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1440, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A bistro lounge that now and then takes a heavy bill. The shows are a side line to the food and drink.' },
    { id: 'downtown-club', kind: 'CLUB', hood: 'downtown', cap: 300, houseCosts: 150, split: .8, pa: .9, ages: ['A18'], curfew: 1500, ac: true, following: .5, sketch: 15,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A dance club that fills for a monthly collective night. The wrong genre, but the door and the room can be rented.' },
    { id: 'turkey-creek-hall', kind: 'HALL', hood: 'north-gulfport', cap: 120, rent: 100, deposit: 50, pa: .5, curfew: 1320, ac: true, sketch: 5, standing: [60, 60, 60],
      owner: 'CHURCH_CONTACT', pressure: 45, note: 'A fellowship hall or community center. Rentable only with a sponsoring adult, and out by ten.' },
    { id: 'post-hall', kind: 'HALL', hood: 'biloxi', cap: 150, rent: 150, deposit: 75, pa: .5, curfew: 1320, ac: true, sketch: 10, standing: [55, 60, 65],
      owner: 'HALL_MANAGER', note: 'A veterans\' post hall. A member has to sponsor the rental, and one complaint can end it.' }
  ],

  contacts: ['mobile-al', 'pensacola', 'slidell-la', 'daphne-al', 'new-orleans-la'],

  calendar: [
    { id: 'car-week', label: 'the classic-car week', tag: 'festival', month: 10, week: 1, dows: [4, 5, 6], can: [.88, .85, .85], hoods: ['downtown', 'mississippi-city'], elsewhere: [.97, .95, .95] },
    { id: 'fishing-weekend', label: 'the big fishing weekend', tag: 'festival', month: 7, week: 1, dows: [4, 5, 6], can: [.92, .90, .88], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'mardi-gras', label: 'Mardi Gras parade weekend', tag: 'parade', month: 2, weeks: [2, 4], dows: [4, 5, 6], can: [.85, .80, .80], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'arts-festival', label: 'the arts festival', tag: 'festival', month: 9, week: 3, dows: [5], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'dragway-weekend', label: 'Memorial Day race weekend', tag: 'race', month: 5, week: 4, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['north-side'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'New Orleans', state: 'LA', lat: 29.95, lon: -90.07, pop: 1000000 },
    { name: 'Hattiesburg', state: 'MS', lat: 31.33, lon: -89.29, pop: 170000 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37, pop: 7500000 },
    { name: 'Panama City', state: 'FL', lat: 30.16, lon: -85.66, pop: 200000 }
  ],
  roads: ['I-10', 'US 90', 'US 49', 'I-110', 'Highway 53', 'Highway 67'],

  words: {
    street: ['Highway 90', 'Highway 49', 'Highway 53', 'Highway 67'],
    water: ['the Mississippi Sound', 'the Sound', 'Turkey Creek', 'Back Bay'],
    hood: ['Handsboro', 'Bayou View', 'Turkey Creek', 'Soria City', 'Orange Grove', 'Lyman', 'Mississippi City', 'East Beach', 'West Beach', 'Long Beach', 'Broadmoor', 'Pine Hills'],
    thing: ['snoball stand', 'shrimp boat', 'bait shop', 'carport', 'generator', 'daiquiri stand', 'boudin', 'stilt house', 'carport fan', 'casino gig'],
    weather: ['afternoon thunderstorm', 'storm watch']
  },

  events: [
    { id: 'GULFPORT_MS_GENERATOR', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [6, 7, 8, 9, 10] },
      telegraph: 'A storm cut the power on the bayou streets and the show is at a carport.',
      title: 'The generator and the neighbor',
      body: 'The lights are out all over Handsboro and the carport show is on. Someone has a generator and it is loud, and the neighbor knows exactly where the noise is coming from.',
      options: [
        { id: 'QUIET', label: 'Run the bill acoustic and keep it low', likely: 'Quieter, thinner, and nobody calls.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'It was one guitar at a time under a work light, and the street left you alone.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the power came back for the ones who could make it.' },
        { id: 'ACCEPT', label: 'Run it loud and take what you get', likely: 'The neighbor calls before the second band.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The generator droned, the neighbor called, and the room thinned out early.' }
      ] },

    { id: 'GULFPORT_MS_CAR_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [10] },
      telegraph: 'The classic-car week is parking cars across every lot downtown.',
      title: 'Every lot is taken',
      body: 'Old cars are parked bumper to bumper along the highway and in every lot near the harbor, and the people who would have come downtown cannot find a place to leave theirs.',
      options: [
        { id: 'EARLY', label: 'Open early and make people park at the edge of town', likely: 'They walk, and it is a long night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You opened early and sent people to the far lot, and most of them walked in.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The parking wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'Half the list circled the block and went home.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new date.' }
      ] },

    { id: 'GULFPORT_MS_CURFEW_CLOCK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [1, 2, 3, 4, 5, 9, 10, 11, 12] },
      telegraph: 'Someone says the city has a curfew for kids under eighteen, a little after eleven on school nights.',
      title: 'Half the room has a curfew',
      body: 'The city has a curfew for minors and nobody agrees on the age or the hour. The under-eighteen half of the crowd is looking at the clock in the middle of the set.',
      options: [
        { id: 'EARLY', label: 'Move the start up and finish before eleven', likely: 'A short night, and everyone gets home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You started early and finished before the clock mattered, so the kids saw every band.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The kids leave mid-set.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The kids left in a wave just before eleven, and the headliner played to the grown-ups.' }
      ] },

    { id: 'GULFPORT_MS_NORTH_BAND', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [1, 6] },
      telegraph: 'A band from the house scene up in Hattiesburg wrote and asked if they could play.',
      title: 'A band from up the highway',
      body: 'A house-show band from Hattiesburg will drive down for your bill if somebody covers gas and gives them a floor to sleep on.',
      options: [
        { id: 'YES', label: 'Put them on the bill and cover the gas', likely: 'They bring friends, and it costs you a little.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'They slept on the floor and brought a carload of friends, and the room was better for it.' },
        { id: 'NO', label: 'Pass, the bill is full', likely: 'They remember it.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1 }],
          result: 'You wrote back that the bill was full, and they said maybe next time.' }
      ] }
  ]
});
