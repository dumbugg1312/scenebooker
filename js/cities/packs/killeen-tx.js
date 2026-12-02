SB.Cities.register('killeen-tx', {
  v: 1,
  slug: 'killeen-tx',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['fort hood', 'fort cavazos', 'cavazos', 'ironhorse', '1st cavalry division', 'first cavalry', 'killeen daily herald', 'the daily herald',
           'central texas college', 'texas a&m university-central texas', 'university of mary hardin-baylor', 'mary hardin-baylor', 'baylor', 'tarleton',
           'baylor scott & white', 'scott & white', 'darnall', 'killeen kangaroos', 'kangaroos', 'grey wolves', 'harker heights knights', 'copperas cove bulldawgs',
           'bulldawgs', 'whataburger', 'dairy queen', 'sonic drive-in', 'waffle house', 'shiner', 'lone star beer', 'dr pepper', 'vfw', 'american legion',
           'amtrak', 'atsf', 'santa fe railway',
           'the motor pool annex', 'motor pool annex', 'rancier rec room', 'ironhorse hall', 'gate nine tire & lube', 'gate nine', 'trimmier ballroom',
           'the cantonment', 'cantonment', 'nolan creek pavilion', 'santa fe depot annex', 'clear creek carport', 'bunny trail bowl',
           'post 4414', 'post 4414 social hall', 'lone star laundromat', 'the lone star laundromat back room',
           'killeen civic and conference center', 'killeen civic center', 'killeen special events center', 'rodeo killeen', 'red white and blue music festival',
           'red white & blue festival', 'celebrate killeen', 'motown downtown', 'festival of holidays', 'killeen police department', 'killeen police',
           'ktem', 'us105', 'kiss 103.1', 'kxxv', 'killeen isd', 'jeep jam', 'eventbrite', 'bandsintown', 'gigsalad', 'thebash',
           'schoepf\'s', 'central texas state fair', 'cadence bank center', 'baylor lariat', 'destination waco', 'waco insider', 'texas music office', 'hypebot', 'macaroni kid'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. The post is written only as 'the post' or 'the base' in game text. */
  blocklist: ['fort hood*', 'killeen daily herald*', 'whataburger*', 'waffle house*', 'dairy queen*', 'ironhorse*', 'central texas college*', 'baylor*'],

  blurb: ['An Army gate town in central Texas, all strip malls and tire shops, where the scene forms fast around whoever just arrived with a box of records.',
          'Shows are hot garages and rented halls, and lineups change with every set of orders. It\'s small and loyal and runs on word of mouth.'],
  hard: 'People rotate out on orders, and landlords and neighbors shut garages down.',
  region: 'Texas',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 },
    { name: 'San Antonio', state: 'TX', lat: 29.42, lon: -98.49 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Killeen' },
    { id: 'harker-heights', kind: 'FEEDER', name: 'Harker Heights', minutes: 10, bearing: 100, scene: 60, note: 'The nicer suburb next door; officers\' kids with garages, and the police pay more attention.',
      rooms: [
        { id: 'heights-backyard-bar', kind: 'BAR', hood: 'heights-hood', zone: 'harker-heights', cap: 150, ages: ['A21'], curfew: 1380, ac: false, outdoor: true, following: .2,
          note: 'A barbecue place with a backyard stage, a brewery and a pub on the same run of road. Country nights, so a punk bill is a stretch.' },
        { id: 'heights-skatepark', kind: 'OUTDOOR', hood: 'heights-hood', zone: 'harker-heights', cap: 80, curfew: 1260,
          note: 'A skatepark and a park pavilion where the skate kids hang out. Afternoon sets, over by nine.' }
      ] },
    { id: 'copperas-cove', kind: 'FEEDER', name: 'Copperas Cove', minutes: 20, bearing: 270, note: 'A separate base town to the west with its own skate crowd and church-run all-ages nights.' },
    { id: 'belton', kind: 'FEEDER', name: 'Belton', minutes: 25, bearing: 85, scene: 60, note: 'A county seat with a small church college; a churchy, polite crowd.',
      rooms: [
        { id: 'belton-schoolhouse', kind: 'HALL', hood: 'belton-hood', zone: 'belton', cap: 150, ages: ['ALL'], curfew: 1320, ac: false, pressure: 40,
          note: 'An old schoolhouse turned community hall on the edge of town: tile floor, bands on the floor, a patio, and nobody on the door. It was the one local room years ago, and nobody has confirmed it is still open.' }
      ] },
    { id: 'temple', kind: 'FEEDER', name: 'Temple', minutes: 30, bearing: 75, scene: 60, note: 'A hospital and railroad town, the other half of the same metro; a small scene is plausible.',
      rooms: [
        { id: 'temple-brewery-bar', kind: 'BAR', hood: 'temple-hood', zone: 'temple', cap: 120, ages: ['A21'], curfew: 1440, ac: true, following: .2,
          note: 'A downtown bar with a brewery stage. Country, rock and acoustic most nights, but an opening slot is possible.' }
      ] },
    { id: 'salado', kind: 'FEEDER', name: 'Salado', minutes: 35, bearing: 135, note: 'A small wealthy tourist village; its high-school kids drive up I-35.' },
    { id: 'lampasas', kind: 'FEEDER', name: 'Lampasas', minutes: 40, bearing: 285, note: 'A ranching and springs town with a small-town high-school crowd.' },
    { id: 'gatesville', kind: 'FEEDER', name: 'Gatesville', minutes: 45, bearing: 330, note: 'A prison and farm town to the northwest; a few kids drive in.' },
    { id: 'waco', kind: 'PEER', name: 'Waco', minutes: 60, bearing: 20, slug: 'waco-tx', note: 'The nearest equal, an hour up the interstate: the bigger, more cultural sibling.' },
    { id: 'college-station', kind: 'PEER', name: 'College Station', minutes: 105, bearing: 115, slug: 'college-station-tx', note: 'A big college town; shows trade seasonally.' },
    { id: 'san-marcos', kind: 'PEER', name: 'San Marcos', minutes: 90, bearing: 185, scene: 900, note: 'A small college town on the interstate with a strong DIY streak.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown Killeen', route: 'downtown', note: 'The old railroad main street: low brick storefronts, pawn and barber shops, a few vacant fronts and halls to rent.' },
    { id: 'gate-side', name: 'the gate strip', route: 'downtown', note: 'Bars, tattoo and vape shops built for soldiers. Shows here are 18 and up or 21 and up, and kids rarely get in.' },
    { id: 'south-killeen', name: 'south Killeen', route: 'campus', note: 'Chain-store sprawl and new subdivisions toward Harker Heights; military families, garages and backyards.' },
    { id: 'west-killeen', name: 'Westcliff and west Killeen', route: 'campus', note: 'Newer, nicer subdivisions near the colleges; big garages and carports.' },
    { id: 'east-killeen', name: 'east Killeen', route: 'work-side', note: 'Older strip, motels, car lots and flex-industrial units; the best bet for a warehouse room.' },
    { id: 'old-killeen', name: 'old Killeen', route: 'old-side', note: 'Older tract streets near downtown; working-class renters and long-time families.' },
    { id: 'nolanville', name: 'Nolanville and the east edge', route: 'work-side', note: 'Trailers and farmland along the creek; cheap yards well out of earshot.' },
    { id: 'heights-hood', name: 'Harker Heights', route: 'town:harker-heights', note: 'The suburb next door, ten minutes off: country bars, a skatepark and officers\' kids with garages.' },
    { id: 'belton-hood', name: 'Belton', route: 'town:belton', note: 'The county seat up the road, with an old schoolhouse hall on its outskirts and a polite, churchy crowd.' },
    { id: 'temple-hood', name: 'Temple', route: 'town:temple', note: 'The hospital and railroad town, with breweries and bars that book mostly country.' }
  ],

  rooms: [
    { id: 'south-garage', kind: 'HOUSE', hood: 'south-killeen', zone: 'city', cap: 60, curfew: 1350, ac: false, pressure: 55, start: true,
      note: 'A two-car garage in a newer subdivision toward Harker Heights. The neighbors call early and the heat is the other problem.' },
    { id: 'west-carport', kind: 'HOUSE', hood: 'west-killeen', zone: 'city', cap: 80, curfew: 1350, ac: false, pressure: 50,
      note: 'A big garage with a carport in a nicer subdivision on the west side. The neighbors are particular and the afternoon sun is brutal.' },
    { id: 'nolanville-yard', kind: 'HOUSE', hood: 'nolanville', zone: 'city', cap: 100, curfew: 1380, ac: false, outdoor: true, pressure: 30,
      note: 'A yard show on farmland well out of earshot. No neighbors to call, and a long dark drive home.' },
    { id: 'gate-bar', kind: 'BAR', hood: 'gate-side', zone: 'city', cap: 150, ages: ['A18'], curfew: 1440, ac: true, following: .2,
      note: 'A bar on the gate strip with a small stage, built for soldiers on a weekend off. An early kids\' set is rare.' },
    { id: 'civic-hall', kind: 'BIG', hood: 'downtown', zone: 'city', cap: 800, curfew: 1380, ac: true, owner: 'TALENT_BUYER',
      note: 'The municipal hall downtown that hosts touring shows. It costs real money and it is not a punk room.' }
  ],

  contacts: ['waco-tx', 'college-station-tx', 'austin', 'san-antonio'],

  calendar: [
    { id: 'july-fourth', label: 'the Fourth of July festival', tag: 'festival', month: 7, week: 1, dows: [5], can: [.85, .85, .85], hoods: ['downtown', 'gate-side'], elsewhere: [.97, .95, .95] },
    { id: 'rodeo', label: 'the rodeo', tag: 'fair', month: 5, week: 3, dows: [3, 4, 5], can: [.92, .90, .88] },
    { id: 'spring-festival', label: 'the downtown spring festival', tag: 'festival', month: 4, week: 4, dows: [5], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'christmas-parade', label: 'the Christmas parade', tag: 'parade', month: 12, week: 2, dows: [5], can: [.88, .90, .90], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'soul-night', label: 'the downtown soul night', tag: 'festival', month: 2, week: 4, dows: [5], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-nov', label: 'home football', tag: 'game', month: 11, weeks: [1, 2], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1380, curfewMinors: { weeknight: 1380, weekend: 1440, inForce: true } },

  points: [
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74, pop: 2300000 },
    { name: 'Waco', state: 'TX', lat: 31.55, lon: -97.15, pop: 270000 },
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8, pop: 7500000 },
    { name: 'San Antonio', state: 'TX', lat: 29.42, lon: -98.49, pop: 2600000 }
  ],
  roads: ['US 190', 'I-14', 'I-35', 'TX 195', 'Loop 121', 'Business 190'],

  words: {
    street: ['Rancier Avenue', 'Trimmier Road', 'Clear Creek Road', 'Stan Schlueter Loop', 'Rosewood Drive', 'Elms Road'],
    water: ['Nolan Creek', 'the Lampasas River', 'Lake Belton', 'Stillhouse Hollow Lake'],
    hood: ['Westcliff', 'Harker Heights', 'Nolanville', 'Copperas Cove'],
    thing: ['window unit', 'kolache', 'breakfast taco', 'carport', 'tire shop', 'pawn shop', 'barracks', 'veterans hall', 'group chat'],
    weather: ['flash flood', 'norther', 'hail storm']
  },

  events: [
    { id: 'KILLEEN_TX_NOISE_WAIVER', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival' },
      telegraph: 'The city fireworks are on the same weekend as your yard show, and the noise waiver cleared for the daytime only.',
      title: 'The fireworks drown the last band',
      body: 'The waiver got you a daytime yard show, but the festival is shooting off the biggest fireworks in the region at dusk, right over your last two bands.',
      options: [
        { id: 'EARLY', label: 'Start at noon and finish before dusk', likely: 'It is hot, but nobody fights the fireworks.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -120 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You were done before the first rocket, and the people who came in the heat were glad to see the bands.' },
        { id: 'WAIT', label: 'Hold the last band until the show is over', likely: 'It is a late start and the neighbors are patient for exactly one night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The last band went on after the sky quit, to half a crowd and a lot of smoke.' },
        { id: 'ACCEPT', label: 'Play through it', likely: 'You cannot hear a thing.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'Nobody heard a note of the last set, but everybody stayed to watch the sky.' }
      ] },

    { id: 'KILLEEN_TX_CURFEW_CLOCK', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'Half the kids on the list are under seventeen, and the weeknight curfew is eleven.',
      title: 'The parents leave at 10:45',
      body: 'The hall show is mid-set when the parents of the under-seventeens start gathering their kids to beat the eleven o\'clock curfew. The headliner has not played yet.',
      options: [
        { id: 'SWAP', label: 'Swap the headliner up and play them next', likely: 'They are not ready, but the kids hear them.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The headliner played a rushed set to a full floor, and the kids got home on time.' },
        { id: 'ACCEPT', label: 'Run the order as written', likely: 'The room thins out.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The headliner played to the older crowd and a few stubborn fifteen-year-olds.' },
        { id: 'MOVE', label: 'Move the next one to a daytime start', likely: 'It costs you a Saturday night.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day and started in the afternoon, and everyone got home with time to spare.' }
      ] },

    { id: 'KILLEEN_TX_RODEO_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'fair' },
      telegraph: 'The rodeo is in town and every motel is full.',
      title: 'No beds, no lot',
      body: 'The rodeo has taken every motel bed and the arena has taken every parking space. The touring band is due tonight and has nowhere to put the van.',
      options: [
        { id: 'FLEX', label: 'Park them behind a flex unit and let them sleep in the van', likely: 'It is free, and it is hot.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The van sat behind a flex unit all afternoon and the set came out sweaty and tired.' },
        { id: 'FLOOR', label: 'Put them on a floor in south Killeen', likely: 'It is a favor, and the crowd likes it.',
          effects: [{ op: 'REGULARS', pct: .02 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'They slept on a living room floor and played like they owed somebody.' },
        { id: 'ACCEPT', label: 'Let them figure it out', likely: 'They get there late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 90 }],
          result: 'They found a lot across town and rolled in at nine, so doors went late.' }
      ] }
  ]
});
