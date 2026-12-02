SB.Cities.register('morgantown-wv', {
  v: 1,
  slug: 'morgantown-wv',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['west virginia university', 'wvu', 'mountaineers', 'mountaineer field', 'milan puskar stadium', 'the daily athenaeum', 'daily athenaeum', 'the dominion post',
           'dominion post', 'wvpublic', 'west virginia public broadcasting', 'u92', 'wvu medical center', 'ruby memorial', 'monongalia county', 'monongalia general',
           'mylan', 'mountain state arts and crafts fair', 'the mountaineer', 'morgantown utility board', 'wvu coliseum', 'personal rapid transit',
           'mountain line transit', 'fairmont state university', 'rock the roost', 'palatine park', 'clarksburg amphitheater', 'robinson grand', 'deckers creek',
           'article 527', 'ticketfairy', 'bandsintown', 'songkick', 'shazam', 'gigsalad', 'visit mountaineer country', 'downtown morgantown',
           'first fridays for the arts', 'balloons over morgantown', 'international street festival', 'wv tourism', 'weelunk', 'pittsburgh steelers', 'pittsburgh pirates',
           'penn state', 'marshall university'],
  blocklist: ['west virginia university*', 'daily athenaeum*', 'dominion post*', 'rock the roost*', 'balloons over morgantown*', 'first fridays for the arts*'],

  blurb: ['A steep river city in the north-central West Virginia hills, ten miles from the Pennsylvania line, run by a big university and its football Saturdays.',
          'Basement shows, an 18-plus club and a volunteer all-ages gallery keep a stubborn punk core going. The people who do the work stay a long time, and Pittsburgh is a van ride away.'],
  hard: 'Hills, football Saturdays and student leases keep houses short-lived.',
  region: 'the Appalachians',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80.0 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.0 },
    { name: 'Washington', state: 'DC', lat: 38.91, lon: -77.04 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Morgantown' },
    { id: 'star-city', kind: 'FEEDER', name: 'Star City', minutes: 5, bearing: 340, note: 'A river suburb of rentals and neighbors.' },
    { id: 'westover', kind: 'FEEDER', name: 'Westover', minutes: 5, bearing: 290, scene: 80, note: 'Across the river, with cheaper houses and students priced out of town.',
      rooms: [
        { id: 'westover-house', kind: 'HOUSE', hood: 'westover-hood', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
          pressure: 45, note: 'A cheap rental across the river. The landlord changes every couple of years, and so does the crowd.' }
      ] },
    { id: 'fairmont', kind: 'FEEDER', name: 'Fairmont', minutes: 30, bearing: 205, note: 'A smaller river city with a state college and a park that runs an all-ages summer series.' },
    { id: 'waynesburg', kind: 'FEEDER', name: 'Waynesburg', state: 'PA', minutes: 40, bearing: 340, note: 'A small college town over the state line.' },
    { id: 'uniontown', kind: 'FEEDER', name: 'Uniontown', state: 'PA', minutes: 40, bearing: 40, note: 'A county seat with taverns and church halls. No confirmed punk room.' },
    { id: 'clarksburg', kind: 'FEEDER', name: 'Clarksburg', minutes: 45, bearing: 220, scene: 100,
      note: 'A bigger old glass-and-gas town with a theater, an amphitheater and a cafe that once took a death-metal bill.',
      rooms: [
        { id: 'clarksburg-theater', kind: 'HALL', hood: 'clarksburg-hood', cap: 300, rent: 200, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 5, standing: [55, 60, 65],
          owner: 'HALL_MANAGER', note: 'A historic theater and a riverside stage for country and tribute bills. A punk night is a stretch, but it can be rented.' }
      ] },
    { id: 'pittsburgh', kind: 'PEER', name: 'Pittsburgh', state: 'PA', minutes: 75, bearing: 5, slug: 'pittsburgh', note: 'The big scene, where bands and kids go.' },
    { id: 'wheeling', kind: 'PEER', name: 'Wheeling', minutes: 90, bearing: 340, scene: 600, note: 'A river town with a DIY punk hall.' },
    { id: 'huntington', kind: 'PEER', name: 'Huntington', minutes: 150, bearing: 205, slug: 'huntington-wv', note: 'A house-show scene and an all-ages room, far down the state.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'The bar strip on High and Walnut, the long-running 18-plus club, the all-ages gallery on a side street and the river walk.' },
    { id: 'sunnyside', name: 'Sunnyside', route: 'campus', note: 'The student rental hillside by the old campus: porches, couches and basements. Where house shows start, and where there is nowhere to park.' },
    { id: 'wiles-hill', name: 'Wiles Hill and South Park', route: 'old-side', note: 'Older houses on steep streets, students and families mixed. Porches, basements and watchful neighbors.' },
    { id: 'evansdale', name: 'Evansdale', route: 'campus', note: 'The newer campus, dorms and apartments. Mostly twenty-one-plus student life and no room space.' },
    { id: 'sabraton', name: 'Sabraton and Cheat Road', route: 'work-side', note: 'The strip road east: restaurants, auto shops, warehouses and a newer food-and-music place with some 18-plus shows.' },
    { id: 'suncrest', name: 'Suncrest', route: 'old-side', note: 'Suburban hills to the west: family houses and cul-de-sacs.' },
    { id: 'cheat-lake', name: 'Cheat Lake', route: 'old-side', note: 'A reservoir suburb east, boat-and-lake houses. Quiet money.' },
    { id: 'westover-hood', name: 'Westover', route: 'town:westover', note: 'Across the river: working-class streets and student rentals priced below the hill.' },
    { id: 'clarksburg-hood', name: 'Clarksburg', route: 'town:clarksburg', note: 'The old downtown down I-79, with a historic stage and a few bars.' }
  ],

  rooms: [
    { id: 'sunnyside-basement', kind: 'HOUSE', hood: 'sunnyside', cap: 60, hostCut: 0, pa: .4, curfew: 1380, ac: false, outdoor: false, sketch: 25, standing: [70, 60, 45],
      pressure: 55, start: true, note: 'A basement on a hillside student street. Loud and packed, with a landlord to worry about and nowhere to park.' },
    { id: 'wiles-house', kind: 'HOUSE', hood: 'wiles-hill', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 20, standing: [65, 60, 50],
      pressure: 45, note: 'An older house with a basement and a porch on a steep street. Family neighbors a few doors up, and they call.' },
    { id: 'gallery', kind: 'DIY', hood: 'downtown', cap: 120, rent: 50, deposit: 0, pa: .5, curfew: 1350, ac: true, sketch: 15, standing: [70, 65, 65],
      pressure: 40, needs: ['VOUCH'], note: 'A volunteer all-ages gallery on a downtown side street, with open mics, bands and benefits. The volunteers burn out before the rent does.' },
    { id: 'club', kind: 'CLUB', hood: 'downtown', cap: 250, houseCosts: 120, split: .8, pa: .9, ages: ['A18'], curfew: 1500, ac: true, following: .5, sketch: 10,
      standing: [45, 70, 75], owner: 'TALENT_BUYER', notice: 28, needs: ['FULL_BILL'], note: 'The long-running concert club. Most nights are 18-plus, the door puts a mark on the hands of the under-twenty-ones, and a hardcore bill is not unheard of.' },
    { id: 'high-street-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], note: 'A college pub with a corner stage and a cover. A punk bill happens now and then, if the owner is feeling brave.' },
    { id: 'cheat-road-bar', kind: 'BAR', hood: 'sabraton', cap: 200, soundFee: 60, pa: .7, ages: ['A18'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A restaurant and music place on the strip road with a big room and some 18-plus nights.' },
    { id: 'record-store', kind: 'SHOP', hood: 'downtown', cap: 50, pa: .4, curfew: 1320, ac: true, sketch: 5, standing: [70, 70, 75], following: .2,
      note: 'A record-store floor set up for in-stores. Done by ten, and the lease is the risk.' }
  ],

  contacts: ['pittsburgh', 'huntington-wv', 'akron-oh', 'columbus', 'youngstown-oh'],

  calendar: [
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.82, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.82, .95, .95] },
    { id: 'homecoming', label: 'homecoming weekend', tag: 'festival', month: 10, week: 3, dows: [4, 5, 6], can: [.85, .90, .92], hoods: ['downtown', 'evansdale'], elsewhere: [.97, .97, 1] },
    { id: 'move-in', label: 'move-in weeks', tag: 'holiday', month: 8, week: 4, dows: [4, 5, 6], can: [1.08, 1.05, 1] },
    { id: 'balloons', label: 'the balloon festival', tag: 'festival', month: 9, week: 3, dows: [5, 6], can: [.95, .92, .90], hoods: ['cheat-lake', 'evansdale'], elsewhere: [1, 1, 1] },
    { id: 'graduation', label: 'the end of the school year', tag: 'graduation', month: 5, weeks: [1, 2], dows: [4, 5, 6], can: [.80, .90, 1] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Pittsburgh', state: 'PA', lat: 40.44, lon: -80.0, pop: 2400000 },
    { name: 'Charleston', state: 'WV', lat: 38.35, lon: -81.63, pop: 210000 },
    { name: 'Columbus', state: 'OH', lat: 39.96, lon: -83.0, pop: 2200000 },
    { name: 'Charlottesville', state: 'VA', lat: 38.03, lon: -78.48, pop: 220000 }
  ],
  roads: ['I-79', 'I-68', 'US 119', 'US 19'],

  words: {
    street: ['High Street', 'Pleasant Street', 'Walnut Street', 'University Avenue', 'Fayette Street', 'Beechurst Avenue', 'Cheat Road'],
    water: ['the Mon', 'the Monongahela', 'the rail trail', 'Cheat Lake'],
    hood: ['Sunnyside', 'Wiles Hill', 'South Park', 'Evansdale', 'Sabraton', 'Suncrest', 'Star City', 'Westover'],
    thing: ['couch', 'hill', 'rail trail', 'porch', 'tailgate', 'pepperoni roll', 'hillside basement', 'steep street'],
    weather: ['river fog', 'ice on the hills', 'snow on I-79']
  },

  events: [
    { id: 'MORGANTOWN_WV_FOOTBALL_PARKING', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'game' },
      telegraph: 'A home game is Saturday, and every parking space on the hillside will be gone by noon.',
      title: 'No place to park on Sunnyside',
      body: 'Every spot on the student streets is taken by noon, the bars are packed and the touring van has circled the hill for forty minutes. The first band is going to start late.',
      options: [
        { id: 'LATE', label: 'Push doors back and let the van find a spot', likely: 'A late start, and the crowd comes in after the game.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The van parked on a bad hill at last, and doors opened an hour late to a happy crowd.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The casual crowd is stuck at the game.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The regulars walked up from downtown and the casual crowd stayed on the couch.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'Breaks the date and costs some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make it.' }
      ] },

    { id: 'MORGANTOWN_WV_PORCH_ABOVE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [4, 5, 6, 7, 8, 9, 10] },
      telegraph: 'The porch show is on a steep street, and the neighbor above has a clear view of the whole crowd.',
      title: 'The neighbor above has a phone',
      body: 'The porch show is packed, and the neighbor on the hill above can see everyone, count the cars and hear every word. The phone is out already.',
      options: [
        { id: 'INSIDE', label: 'Move the bands into the basement', likely: 'Smaller, hotter and louder, but out of sight.',
          effects: [{ op: 'SHOW_MOD', key: 'capMul', v: .7 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The bands moved into the basement and the crowd squeezed in after them, and the phone stayed in a pocket.' },
        { id: 'EARLY', label: 'Cut it short and wrap up before the calls', likely: 'A short night, but the host keeps the house.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The last band played its set at half speed, and the street was quiet by ten.' },
        { id: 'ACCEPT', label: 'Keep going on the porch', likely: 'The police come, and the landlord hears.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'A patrol car parked at the bottom of the hill, and the crowd thinned out.' }
      ] },

    { id: 'MORGANTOWN_WV_SNOW_ON_79', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2, 3] },
      telegraph: 'Snow is falling on I-79 north of town, and the Pittsburgh bands are watching the road.',
      title: 'The interstate is shut north of town',
      body: 'Snow on I-79 has closed the Pittsburgh run, and two of the bands on the bill have cancelled. A local band has a van and a free night.',
      options: [
        { id: 'FILLIN', label: 'Call a local band to fill in', likely: 'A short bill and a looser night, with a local crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'A local band took the slot and played to a crowd of friends.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'Breaks the date and costs some trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the road was clear for the ones who could stay.' },
        { id: 'CANCEL', label: 'Cancel and wait for a better week', likely: 'Nobody is happy, but nobody is hurt.',
          effects: [{ op: 'CANCEL_SHOW', why: 'PLAYER' }],
          result: 'You called the bands, the snow kept falling, and everyone stayed in.' }
      ] },

    { id: 'MORGANTOWN_WV_GALLERY_OPEN_MIC', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The open mic at the all-ages gallery has been running long every week.',
      title: 'The open mic ate the bill',
      body: 'The gallery open mic ran long, and the headliners are watching the clock. The volunteers lock up at ten-thirty sharp, with or without a band on stage.',
      options: [
        { id: 'CUT', label: 'Cut every set short and play on', likely: 'Everyone plays less, and nobody is mad.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'Every band got fifteen minutes, and the volunteers turned the lights on at ten-thirty.' },
        { id: 'LATE', label: 'Ask the volunteers for an extra half hour', likely: 'They say yes, once.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 30 }],
          result: 'They gave you the half hour and made it clear that it was the last one.' }
      ] }
  ]
});
