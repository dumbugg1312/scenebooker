SB.Cities.register('tyler-tx', {
  v: 1,
  slug: 'tyler-tx',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['tyler morning telegraph', 'rose queen', 'rose parade', 'rose garden', 'tyler municipal rose garden', 'state fair of east texas', 'red dirt bbq festival',
           'brick street revival', 'tyler paper', 'cbs19', 'ketk', 'knue', 'visit tyler', 'bandsintown', 'jambase', 'tjc', 'cascades of texas', 'texas standard',
           'texas public radio', 'dallas observer', 'fort worth weekly', 'tyler area chamber of commerce', 'texas rose festival', 'rose festival', 'rose capital of america', 'azalea trail', 'east texas state fair',
           'whataburger', 'waffle house', 'sonic drive-in', 'dairy queen', 'shiner', 'dr pepper', 'topo chico', 'warped tour', 'tabc', 'vfw',
           'american legion', 'canton trade days', 'first monday trade days', 'dallas cowboys', 'texas longhorns', 'texas a&m',
           'tyler junior college', 'ut tyler', 'university of texas at tyler', 'texas college', 'stephen f. austin', 'lamar university',
           'east texas baptist university', 'ice storm of 2021', 'winter storm uri', 'the pine shed', 'loop annex', 'rosebud hall', 'back forty',
           'cotton yard', 'the fellowship room', 'tin roof tyler', 'gentry street garage', 'second pew', 'smith road barn',
           'livability', 'tru vine', 'bricks bar', 'songkick', 'concertarchives', 'underside records', 'eventbrite', 'allevents', 'dallas news'],
  /* The dossier's invented venue names are in banned: research, not content, unchecked. */
  blocklist: ['tyler morning telegraph*', 'rose festival*', 'whataburger*', 'waffle house*', 'dairy queen*', 'warped tour*'],

  blurb: ['An East Texas hospital and rose-nursery hub in the Piney Woods: tidy, churchgoing and built around the car, with a big retail loop and no cheap bohemian district.',
          'The scene is a few kids from the suburbs and the pine towns around, one all-ages room at a time, and Dallas is close enough to take anyone serious.'],
  hard: 'Few rooms, no transit, and anyone serious has left for Dallas.',
  region: 'East Texas',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8 },
    { name: 'Denton', state: 'TX', lat: 33.21, lon: -97.13 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37 },
    { name: 'Austin', state: 'TX', lat: 30.27, lon: -97.74 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Tyler' },
    { id: 'whitehouse', kind: 'FEEDER', name: 'Whitehouse', minutes: 10, bearing: 150, note: 'The bedroom suburb to the southeast; kids carpool in.' },
    { id: 'bullard', kind: 'FEEDER', name: 'Bullard', minutes: 15, bearing: 190, scene: 60, note: 'A wealthy suburb to the south with big lots, barns and high school kids.',
      rooms: [
        { id: 'bullard-barn', kind: 'HOUSE', hood: 'bullard-hood', zone: 'bullard', cap: 60, curfew: 1350, ac: false, outdoor: true, pressure: 40,
          note: 'A pole barn on family land in the wealthy suburb to the south. The parents and the sheriff are the risk, not the city police.' }
      ] },
    { id: 'lindale', kind: 'FEEDER', name: 'Lindale', minutes: 15, bearing: 10, scene: 60, note: 'A small town to the north at the interstate corner.',
      rooms: [
        { id: 'lindale-shed', kind: 'HOUSE', hood: 'lindale-hood', zone: 'lindale', cap: 50, curfew: 1350, ac: false, pressure: 45,
          note: 'A garage or a shed on a small-town lot at the interstate corner. Nothing louder than country has ever been heard here.' }
      ] },
    { id: 'chandler', kind: 'FEEDER', name: 'Chandler and Brownsboro', minutes: 25, bearing: 265, scene: 60, note: 'Small farm and lake towns to the west.',
      rooms: [
        { id: 'lake-pines', kind: 'OUTDOOR', hood: 'lake-hood', zone: 'chandler', cap: 80, curfew: 1380, rent: 15, pressure: 30,
          note: 'A clearing in the pines by the lake, with a generator and no neighbors. Warm weather only, and a long way out.' }
      ] },
    { id: 'jacksonville', kind: 'FEEDER', name: 'Jacksonville', minutes: 30, bearing: 185, note: 'A small town down US 69 with its own college and high school kids.' },
    { id: 'kilgore', kind: 'FEEDER', name: 'Kilgore', minutes: 35, bearing: 80, note: 'An oil town and college town that shares kids with Longview.' },
    { id: 'henderson', kind: 'FEEDER', name: 'Henderson', minutes: 40, bearing: 115, note: 'A small county seat to the east.' },
    { id: 'athens', kind: 'FEEDER', name: 'Athens', minutes: 40, bearing: 270, note: 'A lake-country town to the west with a community college.' },
    { id: 'mineola', kind: 'FEEDER', name: 'Mineola and Winnsboro', minutes: 40, bearing: 5, note: 'Rural railroad towns on the interstate corridor.' },
    { id: 'canton', kind: 'FEEDER', name: 'Canton', minutes: 40, bearing: 300, note: 'A town on the interstate known for its giant monthly flea market.' },
    { id: 'palestine', kind: 'FEEDER', name: 'Palestine', minutes: 55, bearing: 215, note: 'A rail town to the southwest with prisons and not much else.' },
    { id: 'longview', kind: 'PEER', name: 'Longview', minutes: 45, bearing: 75, slug: 'longview-tx', note: 'The closest peer: an oilfield town of similar size, trading crowds with Tyler.' },
    { id: 'nacogdoches', kind: 'PEER', name: 'Nacogdoches and Lufkin', minutes: 90, bearing: 160, note: 'A university town and a mill town down US 69, with student scenes of their own.' },
    { id: 'shreveport', kind: 'PEER', name: 'Shreveport', state: 'LA', minutes: 120, bearing: 85, slug: 'shreveport-la', note: 'The next stop east on I-20, a casino city with a small music community.' },
    { id: 'texarkana', kind: 'PEER', name: 'Texarkana', minutes: 120, bearing: 25, note: 'A border town to the north-northeast, a long drive for a fill date.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown and the square', route: 'downtown', note: 'Brick streets and restored storefronts around the courthouse. A few bars and one-off shows, and rents rising with the revival.' },
    { id: 'rail-side', name: 'the old rail district', route: 'old-side', note: 'Depot-era warehouses and industrial strips just north and east of downtown: the likeliest place for a practice space or a long-lived room.' },
    { id: 'north-side', name: 'the north and northeast side', route: 'work-side', note: 'Older cheap rentals and some of the cheapest housing in town, with yards for backyard shows. Neighbors and police are the problem.' },
    { id: 'loop-belt', name: 'South Broadway and the Loop', route: 'campus', note: 'Strip malls, chains and empty retail units with huge parking lots. The likeliest modern show spaces, with landlords who hate amps.' },
    { id: 'midtown', name: 'the old tree-lined districts', route: 'old-side', note: 'Big old houses and preservation money. Not a show neighborhood: a noise complaint comes at once.' },
    { id: 'medical', name: 'the medical district', route: 'work-side', note: 'Hospitals, clinics and parking garages. The day jobs that pay for the scene, not rooms.' },
    { id: 'south-side', name: 'the south side and the college edge', route: 'campus', note: 'Student apartments and rentals near the colleges, a source of audience and bands.' },
    { id: 'bullard-hood', name: 'Bullard', route: 'town:bullard', note: 'Big lots, barns and sheds south of the city. Family land and no city police.' },
    { id: 'lindale-hood', name: 'Lindale', route: 'town:lindale', note: 'A small town up the interstate; garages and sheds, and not much heard louder than country.' },
    { id: 'lake-hood', name: 'the lake and pine land', route: 'town:chandler', note: 'Lake shores and pine woods to the west. Generator shows, if the weather holds.' }
  ],

  rooms: [
    { id: 'north-carport', kind: 'HOUSE', hood: 'north-side', zone: 'city', cap: 40, curfew: 1320, ac: false, pressure: 60, start: true,
      note: 'A carport and a backyard on a cheap rental on the north side. The generator is loud, and the neighbors and the police are the threat.' },
    { id: 'rail-warehouse', kind: 'DIY', hood: 'rail-side', zone: 'city', cap: 100, curfew: 1380, ac: false, pressure: 55,
      note: 'A warehouse bay near the old depot. The only cheap industrial space in town, until a landlord or a fire inspector shuts it.' },
    { id: 'loop-unit', kind: 'DIY', hood: 'loop-belt', zone: 'city', cap: 120, curfew: 1350, ac: true, pressure: 60,
      note: 'An empty strip-mall unit on the retail belt. Plenty of parking, and a permit and a fire code that end it within months.' },
    { id: 'south-hall', kind: 'HALL', hood: 'south-side', zone: 'city', cap: 150, curfew: 1320, ac: true,
      note: 'A rentable church or civic hall near the colleges. All ages, no beer, and out by ten.' },
    { id: 'south-music-hall', kind: 'CLUB', hood: 'south-side', zone: 'city', cap: 400, ages: ['A18'], curfew: 1470, ac: true, following: .5, owner: 'TALENT_BUYER',
      note: 'A standalone music hall on a commercial road on the south side. It once hosted heavy touring bills, and nobody is sure it is still booking.' },
    { id: 'loop-rock-bar', kind: 'BAR', hood: 'loop-belt', zone: 'city', cap: 300, ages: ['A18'], curfew: 1500, ac: true, following: .4,
      note: 'A rock bar with a real stage that books national and regional metal. The one bar in town that might say yes to a heavy bill.' },
    { id: 'square-bar', kind: 'BAR', hood: 'downtown', zone: 'city', cap: 120, ages: ['A21'], curfew: 1500, ac: true, following: .3,
      note: 'A bar and brewery on the square. Indie, country and Americana most nights, and a back room that has hosted a local rock act.' },
    { id: 'theater-hall', kind: 'CLUB', hood: 'downtown', zone: 'city', cap: 300, ages: ['A18'], curfew: 1470, ac: true, following: .4, owner: 'TALENT_BUYER',
      note: 'A theater-style hall downtown with comedy, film and concerts. It was closed for repairs, and the comedy nights are crowding out the bands.' }
  ],

  contacts: ['longview-tx', 'shreveport-la', 'dallas', 'waco-tx'],

  calendar: [
    { id: 'flower-fest', label: 'the autumn flower festival', tag: 'festival', month: 10, week: 3, dows: [3, 4, 5, 6], can: [.88, .85, .85], hoods: ['downtown', 'midtown'], elsewhere: [.97, .95, .95] },
    { id: 'state-fair', label: 'the state fair and rodeo', tag: 'fair', month: 9, week: 4, dows: [4, 5], can: [.90, .88, .88], hoods: ['loop-belt'], elsewhere: [.95, .93, .93] },
    { id: 'bbq-fest', label: 'the barbecue festival', tag: 'festival', month: 5, week: 2, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'songwriter-fest', label: 'the singer-songwriter festival', tag: 'festival', month: 7, week: 3, dows: [4, 5, 6], can: [.92, .90, .90], hoods: ['downtown'], elsewhere: [1, .97, .97] },
    { id: 'football-sep', label: 'high school football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, 1, .97] },
    { id: 'football-oct', label: 'high school football', tag: 'game', month: 10, weeks: [1, 5], dows: [4], can: [.85, 1, .97] },
    { id: 'football-nov', label: 'high school football', tag: 'game', month: 11, weeks: [1, 2], dows: [4], can: [.85, 1, .97] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Dallas', state: 'TX', lat: 32.78, lon: -96.8, pop: 1300000 },
    { name: 'Denton', state: 'TX', lat: 33.21, lon: -97.13, pop: 150000 },
    { name: 'Houston', state: 'TX', lat: 29.76, lon: -95.37, pop: 2300000 },
    { name: 'Texarkana', state: 'TX', lat: 33.43, lon: -94.05, pop: 37000 },
    { name: 'Nacogdoches', state: 'TX', lat: 31.6, lon: -94.65, pop: 33000 },
    { name: 'Lufkin', state: 'TX', lat: 31.34, lon: -94.73, pop: 34000 }
  ],
  roads: ['US 69', 'TX 31', 'TX 64', 'US 271', 'Loop 323', 'I-20'],

  words: {
    street: ['US 69', 'Texas 31', 'Texas 64', 'Loop 323', 'South Broadway'],
    water: ['Lake Tyler', 'Lake Palestine', 'Lake Fork'],
    hood: ['Charnwood', 'Azalea District', 'Bullard', 'Whitehouse', 'Lindale', 'South Broadway', 'Front Street', 'Beckham Avenue'],
    thing: ['pole barn', 'carport', 'generator', 'breakfast taco', 'barbecue pit', 'drive-in', 'tornado siren', 'rose bush', 'shed', 'church lot', 'strip-mall unit'],
    weather: ['spring thunderstorm', 'tornado watch', 'ice storm']
  },

  events: [
    { id: 'TYLER_TX_FESTIVAL_VAN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival' },
      telegraph: 'The festival weekend has every motel full and every lot near downtown roped off.',
      title: 'The van with nowhere to park',
      body: 'The touring van is due Friday, and the festival has taken every motel bed and parking space near downtown. They cannot cancel and they cannot park.',
      options: [
        { id: 'LOT', label: 'Park them in a church lot out on the Loop', likely: 'It\'s a long walk and a late load-in.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van sat in a lot on the Loop and the gear came in on a borrowed truck, so doors went late.' },
        { id: 'FLOOR', label: 'Put them up on a floor on the north side', likely: 'It\'s free, and the crowd is better for it.',
          effects: [{ op: 'REGULARS', pct: .02 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'They slept on a living-room floor and played like they owed somebody.' },
        { id: 'ACCEPT', label: 'Let them sort it out and run the night', likely: 'They get there, tired.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'They found a spot six blocks off and played a flat set.' }
      ] },

    { id: 'TYLER_TX_GENERATOR_STORM', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], weather: 'RAIN', months: [3, 4, 5, 6] },
      telegraph: 'A tornado watch covers the whole county and the power company is warning about outages.',
      title: 'The power goes out mid-set',
      body: 'A spring storm took the lines down halfway through the second band. The crowd is in the carport, and somebody has a generator in the truck.',
      options: [
        { id: 'GEN', label: 'Run the rest of the set off the generator', likely: 'It\'s loud, and the neighbor will call.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'MONEY', amount: -25 }],
          result: 'The generator coughed on and the set went on in the dark, and the neighbor called at ten.' },
        { id: 'SHORT', label: 'Cut it short and send everyone home', likely: 'It\'s safe, but a thin night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'You called it with the sirens going, and half the bill never played.' },
        { id: 'MOVE', label: 'Move the rest of the bill a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the ones who could come, came.' }
      ] },

    { id: 'TYLER_TX_HALL_CLOSED', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 50, bind: ['show'],
      if: { daysOut: [0, 4], months: [8, 9, 10, 11, 12, 1, 2] },
      telegraph: 'The big events hall near the fairgrounds is closed for good, and nobody knows where the big shows will go.',
      title: 'The big room is gone',
      body: 'The thousand-person hall is shut, so a promoter is holding a one-off in a feed barn out past the fairgrounds. You have a slot, and the sheriff is counting heads at the gate.',
      options: [
        { id: 'BARN', label: 'Take the slot in the barn', likely: 'It is a real crowd, and a lot of eyes.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: 1.1 }, { op: 'MONEY', amount: -20 }],
          result: 'The barn was packed and hot, and the deputy at the gate counted every head twice.' },
        { id: 'SKIP', label: 'Keep your own show and ignore it', likely: 'Half the kids go to the barn.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The barn took the crowd and you ran a small night for the people who stayed.' },
        { id: 'MOVE', label: 'Move your show a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] },

    { id: 'TYLER_TX_LONGVIEW_BILL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The better hardcore bill is at the skatepark in Longview this weekend, forty-five minutes east.',
      title: 'Half your crowd drives east',
      body: 'A skatepark show in Longview has a better bill than yours, and the people who might have come are loading into cars and heading down the interstate.',
      options: [
        { id: 'LATE', label: 'Push your start back so they can do both', likely: 'A few come in after the drive back.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You pushed doors back an hour and a few carloads rolled in tired and loud.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'It is a thin night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The regulars came, and the rest of the town was on the road east.' },
        { id: 'MOVE', label: 'Move your show a day', likely: 'It breaks the date and costs you some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who had made the drive back came.' }
      ] }
  ]
});
