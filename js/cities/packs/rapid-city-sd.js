SB.Cities.register('rapid-city-sd', {
  v: 1,
  slug: 'rapid-city-sd',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['south dakota school of mines', 'school of mines', 'black hills state university', 'bhsu', 'university of south dakota', 'western dakota tech',
           'rapid city journal', 'rapid city post', 'kotatv', 'krtv', 'sdpb', 'south dakota public broadcasting', 'rushmore plaza civic center',
           'summit arena', 'rapid city rush', 'rapid city rush hockey', 'main street square', 'central states fair', 'black hills stock show and rodeo',
           'black hills stock show', 'sturgis motorcycle rally', 'sturgis rally', 'ellsworth air force base', 'ellsworth afb', 'ellsworth', 'salute to ellsworth',
           'monument health', 'rapid city regional hospital', 'mount rushmore', 'mt. rushmore', 'rushmore', 'crazy horse memorial', 'crazy horse', 'reptile gardens',
           'wall drug', 'rapid city stevens', 'rapid city central', 'rapid city high school', 'rapid city arts council', 'visit rapid city',
           'bandsintown', 'jambase', 'songkick', 'badlands', 'sturgis buffalo chip', 'buffalo chip', 'jackalope', 'vfw', 'american legion', 'elks',
           'waffle house', 'amtrak', 'cheyenne river', 'pine ridge', 'rosebud', 'dakota territory', 'sioux falls arena'],
  blocklist: ['rapid city journal*', 'ellsworth*', 'sturgis*rally*', 'sturgis motorcycle*', 'black hills stock*', 'rushmore*', 'monument health*', 'wall drug*'],

  blurb: ['A foothill city on the edge of the Black Hills, five hours from any big town in every direction. One downtown storefront and a few booking groups hold the all-ages punk scene.',
          'Everybody knows everybody and everybody has two bands. Rooms are either too pricey or booked, rally summer empties the stages, and winter closes the interstate.'],
  hard: 'Few rooms, 300 miles from anywhere, rally summer and blizzard winter.',
  region: 'the northern plains',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Sioux Falls', state: 'SD', lat: 43.54, lon: -96.73 },
    { name: 'Denver', state: 'CO', lat: 39.74, lon: -104.99 },
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 },
    { name: 'Billings', state: 'MT', lat: 45.78, lon: -108.5 },
    { name: 'Salt Lake City', state: 'UT', lat: 40.76, lon: -111.89 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'Rapid City' },
    { id: 'box-elder', kind: 'FEEDER', name: 'Box Elder', minutes: 15, bearing: 65, note: 'The base town northeast: houses, trailers, and kids who drive in. One bar tried its first live night not long ago.' },
    { id: 'piedmont', kind: 'FEEDER', name: 'Black Hawk and Piedmont', minutes: 15, bearing: 315, note: 'Foothill subdivisions whose teenagers commute to Rapid for school and everything else.' },
    { id: 'hermosa', kind: 'FEEDER', name: 'Hermosa', minutes: 20, bearing: 190, note: 'A small ranch town to the south with a few kids who will ride in.' },
    { id: 'sturgis', kind: 'FEEDER', name: 'Sturgis', minutes: 30, bearing: 340, note: 'A rally town that is quiet most of the year. A couple of pub rooms keep live music going.', scene: 60, rooms: [
      { id: 'sturgis-pub', kind: 'BAR', hood: 'sturgis-hood', cap: 200, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 10,
          standing: [45, 60, 65], note: 'A year-round downtown pub with a real stage. It goes quiet after rally week, and most bands that play it lean country.' }
    ] },
    { id: 'hill-city', kind: 'FEEDER', name: 'Hill City and Keystone', minutes: 30, bearing: 235, note: 'Tourist towns up in the Hills. Not much for a punk bill, but a few kids drive down.' },
    { id: 'custer', kind: 'FEEDER', name: 'Custer', minutes: 45, bearing: 210, note: 'A small mountain town to the southwest. Rare, but it happens.' },
    { id: 'spearfish', kind: 'FEEDER', name: 'Spearfish', minutes: 50, bearing: 330, note: 'A college town northwest on I-90 with a dive bar and a taproom that book live music.', scene: 90, rooms: [
      { id: 'spearfish-bar', kind: 'BAR', hood: 'spearfish-hood', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 10,
          standing: [50, 65, 65], note: 'A long-running downtown dive in a college town. Students fill it when school is in and the road is clear.' }
    ] },
    { id: 'deadwood', kind: 'FEEDER', name: 'Deadwood', minutes: 55, bearing: 320, note: 'A casino town with bar bands, where metal bills sometimes land on the road.' },
    { id: 'gillette', kind: 'PEER', name: 'Gillette', state: 'WY', minutes: 135, bearing: 275, note: 'An oil town west across the line. Bands pass through on the way to Montana.' },
    { id: 'pierre', kind: 'PEER', name: 'Pierre', minutes: 150, bearing: 85, note: 'A small capital on the river. Some touring stops, but not many.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'The square, Main Street and 7th: bars, a storefront all-ages collective and street concerts in summer.' },
    { id: 'robbinsdale', name: 'Robbinsdale', route: 'work-side', note: 'An older east-central neighborhood along the highway strip, with a bar that books bands Thursday to Saturday.' },
    { id: 'north-rapid', name: 'North Rapid', route: 'work-side', note: 'Cheaper rentals and old single-story houses north of the creek. Garages and a few small basements.' },
    { id: 'west-side', name: 'the old west side', route: 'old-side', note: 'Older houses under the hills near the mining school. Students and renters.' },
    { id: 'canyon-lake', name: 'Canyon Lake and Jackson Boulevard', route: 'old-side', note: 'Hillside homes with views and neighbors who call about noise.' },
    { id: 'southwest', name: 'Southwest Rapid and Highway 16', route: 'campus', note: 'Newer suburbs and strip malls toward the Hills. Kids with cars and sheds.' },
    { id: 'box-elder-side', name: 'the Box Elder side', route: 'work-side', note: 'Base-town houses and trailers northeast of the city.' },
    { id: 'hills-canyon', name: 'the canyon west of town', route: 'old-side', note: 'A gravel road into the Hills where an old cave room hosted bands for years. No signal out there.' },
    { id: 'sturgis-hood', name: 'Sturgis', route: 'town:sturgis', note: 'The rally town up I-90: a pub with a stage, quiet except for one week in August.' },
    { id: 'spearfish-hood', name: 'Spearfish', route: 'town:spearfish', note: 'The college town northwest: a dive bar and a taproom, and students who drive both ways.' }
  ],

  tilt: [],

  rooms: [
    { id: 'north-garage', kind: 'HOUSE', hood: 'north-rapid', cap: 35, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A living room or a garage in an old single-story house with a borrowed PA. The neighbors and the noise rule are the risk.' },
    { id: 'storefront', kind: 'DIY', hood: 'downtown', cap: 120, rent: 50, deposit: 0, pa: .5, ages: ['ALL'], curfew: 1350, ac: true, sketch: 10, standing: [70, 60, 55],
      pressure: 45, needs: ['VOUCH'], note: 'A downtown storefront run by a youth collective. Sober, safer-space rules on the door, a donation jar and old carpet.' },
    { id: 'edge-shed', kind: 'DIY', hood: 'southwest', cap: 80, rent: 30, deposit: 0, pa: .5, curfew: 1350, ac: false, outdoor: true, sketch: 40, standing: [60, 60, 45],
      pressure: 50, note: 'A shop, a shed or a yard on the edge of town where the booking groups run gutter shows. The weather decides.' },
    { id: 'canyon-room', kind: 'OUTDOOR', hood: 'hills-canyon', cap: 150, rent: 0, pa: .3, curfew: 1380, sketch: 50, standing: [55, 55, 40],
      pressure: 55, note: 'A cave room out a long gravel road, with no cell service and no heat. It may not be there anymore.' },
    { id: 'downtown-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21', 'ALL'], curfew: 1470, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 70], note: 'A downtown bar with a stage that has taken an all-ages punk bill. The owner says yes if the drinks sell.' },
    { id: 'strip-lounge', kind: 'BAR', hood: 'robbinsdale', cap: 120, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1470, ac: true, following: .3, sketch: 15,
      standing: [45, 65, 65], note: 'A lounge on the highway strip that bills itself a music showcase. Cover bands and original sets mix.' },
    { id: 'arena', kind: 'BIG', hood: 'downtown', cap: 10000, pa: 1, ages: ['ALL'], curfew: 1380, ac: true, sketch: 0, standing: [40, 70, 80],
      owner: 'TALENT_BUYER', notice: 60, needs: ['FULL_BILL'], note: 'The arena complex. It opens for touring packages, not local bills.' }
  ],

  contacts: ['casper-wy', 'sioux-falls-sd', 'cheyenne-wy', 'billings-mt'],

  rules: { quiet: 1320 },

  calendar: [
    { id: 'stock-show', label: 'the winter stock show', tag: 'fair', month: 1, week: 5, dows: [3, 4, 5, 6], can: [.90, .85, .85], hoods: ['downtown'], elsewhere: [1, .95, .95] },
    { id: 'street-concerts', label: 'the Thursday street concerts', tag: 'festival', month: 6, weeks: [1, 4], dows: [3], can: [.85, 1, 1], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'rally', label: 'the big motorcycle rally', tag: 'festival', month: 8, weeks: [2, 3], dows: [3, 4, 5, 6], can: [.75, .70, .70], elsewhere: [.90, .85, .85] },
    { id: 'county-fair', label: 'the county fair', tag: 'fair', month: 8, weeks: [3, 4], dows: [4, 5], can: [.95, .90, .90] },
    { id: 'base-open-house', label: 'the base open-house weekend', tag: 'airshow', month: 9, week: 2, dows: [5, 6], can: [.92, .90, .90], hoods: ['box-elder-side'], elsewhere: [1, .97, .97] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [4], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Sioux Falls', state: 'SD', lat: 43.54, lon: -96.73, pop: 200000 },
    { name: 'Denver', state: 'CO', lat: 39.74, lon: -104.99, pop: 3000000 },
    { name: 'Billings', state: 'MT', lat: 45.78, lon: -108.5, pop: 190000 },
    { name: 'Casper', state: 'WY', lat: 42.87, lon: -106.31, pop: 80000 }
  ],
  roads: ['I-90', 'Highway 16', 'Highway 79', 'Highway 44'],

  words: {
    street: ['Main Street', 'Omaha Street', 'Disney Road', '5th Street', 'Haines Avenue', 'Elk Vale Road', 'Highway 16', 'Highway 79'],
    water: ['Rapid Creek', 'Canyon Lake', 'Pactola', 'the Cheyenne'],
    hood: ['Robbinsdale', 'North Rapid', 'Canyon Lake', 'Black Hawk', 'Piedmont', 'Box Elder', 'Elk Vale', 'Sturgis', 'Spearfish', 'Hill City', 'Hermosa'],
    thing: ['chinook', 'trailer', 'gutter', 'hillside', 'hogback', 'pickup', 'spare tire', 'storefront', 'donation jar', 'hail'],
    weather: ['blizzard', 'chinook', 'hailstorm', 'ground blizzard']
  },

  events: [
    { id: 'RAPID_CITY_SD_RALLY_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 5], calendar: 'festival', months: [8] },
      telegraph: 'Rally week is coming, and every bar in the Hills is renting its stage to a cover band.',
      title: 'The cash gigs are calling',
      body: 'Half your bands have been offered a stage at the rally for real money. A cover band down the street offers to lend you its PA if you keep your bill on the night.',
      options: [
        { id: 'KEEP', label: 'Keep the bill and take the borrowed PA', likely: 'You lose a band or two, and the room is thin, but it happens.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'Two bands backed out for the cash, and the rest played through a borrowed PA to a small, loyal room.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new date.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The town is gone for the week.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }],
          result: 'The locals left town for the week, and the room was mostly bands.' }
      ] },

    { id: 'RAPID_CITY_SD_CHINOOK', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3] },
      telegraph: 'A warm chinook wind is melting the snow, and the forecast says it freezes again by dark.',
      title: 'Mud at three, ice at eight',
      body: 'The warm wind turned the yard into a mud bath this afternoon. By load-out it will be a skating rink, and the van doors are likely to freeze shut.',
      options: [
        { id: 'INSIDE', label: 'Move the bill indoors to a garage', likely: 'Smaller and louder, and the mud stays outside.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'A garage took the bill with an hour to spare, and the floor was packed.' },
        { id: 'EARLY', label: 'Start early and be done before the freeze', likely: 'A short night, and everyone gets home.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -90 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started early and finished before the lot froze, so everyone slid home safe.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The mud wins, then the ice.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The yard was a mess, and half the list stayed home rather than risk the roads.' }
      ] },

    { id: 'RAPID_CITY_SD_STREET_CONCERT', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], months: [6] },
      telegraph: 'The downtown street concert closes a block of 7th Street on Thursday, right where you load in.',
      title: 'The block is closed',
      body: 'A free concert has the street barricaded just as your first band shows up, so everyone carries gear around the corner while a cover band plays a block away.',
      options: [
        { id: 'CARRY', label: 'Carry it in around the barricade', likely: 'It costs you an hour and some tempers.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'Everybody hauled amps around the barricade, and the show started late and loud.' },
        { id: 'ACCEPT', label: 'Run it and let the crowd find the door', likely: 'Some of them think it is a gift shop.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'A few tourists wandered in looking for souvenirs, and the people who knew about it found the door.' }
      ] },

    { id: 'RAPID_CITY_SD_BLIZZARD', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [11, 12, 1, 2, 3, 4] },
      telegraph: 'A blizzard is closing the interstate, and the touring band is somewhere on it.',
      title: 'Stuck up the highway',
      body: 'The interstate is shut for two days. The touring band is stuck in Sturgis with a full van and says they will play anything, anywhere, if you can get them there.',
      options: [
        { id: 'FILL', label: 'Take the stuck band and run whoever can walk in', likely: 'A thin, strange night that people remember.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'The van made it down the last day, and a small, snowed-in crowd got a long night.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with everyone.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the people who could come, came.' }
      ] }
  ]
});
