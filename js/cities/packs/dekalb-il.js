SB.Cities.register('dekalb-il', {
  v: 1,
  slug: 'dekalb-il',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['northern illinois university', 'niu', 'huskie', 'huskies', 'huskie stadium', 'northern star', 'daily chronicle', 'shaw local', 'shaw media',
           'wnij', 'wniu', 'dekalb county', 'dekalb corn fest', 'corn fest', 'sycamore pumpkin festival', 'pumpkin fest', 'hands off our fest',
           'kishwaukee community hospital', 'kishwaukee river', 'kishwaukee', 'dekalb genetics', 'rockford register star', 'on the waterfront',
           'aurora beacon-news', 'elgin courier-news', 'kishwaukee college', 'dekalb high school', 'sycamore high school', 'indie-guides',
           'union pacific', 'chicago tribune', 'daily herald', 'hard rock live', 'bandsintown', 'songkick', 'hypebot', 'eventbrite', 'gigsalad',
           'reverbnation', 'sonicbids', 'chicago bears', 'barb city', 'egyptian theatre', 'ellwood house', 'amtrak', 'metra'],
  blocklist: ['northern illinois university*', 'northern star*', 'daily chronicle*', 'shaw local*', 'corn fest*', 'pumpkin fest*', 'kishwaukee*'],

  blurb: ['A university town in the northern Illinois cornfields. The all-ages cafe closed years ago, and the scene has been starting over ever since.',
          'Chicago is close enough to steal the crowd and far enough that nobody drives in on a weeknight. The students turn over every four years.'],
  hard: 'Bars are 21 and up, and the scene resets every fall.',
  region: 'northern Illinois',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 },
    { name: 'Madison', state: 'WI', lat: 43.07, lon: -89.40 },
    { name: 'Milwaukee', state: 'WI', lat: 43.04, lon: -87.91 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'DeKalb' },
    { id: 'sycamore', kind: 'FEEDER', name: 'Sycamore', minutes: 10, bearing: 75, scene: 100, note: 'The county seat with a square, a bar that books heavier bills and a big fall pumpkin weekend. Its kids go to the rival schools.', rooms: [
      { id: 'social-bar', kind: 'BAR', hood: 'sycamore-hood', cap: 200, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
          standing: [50, 65, 70], note: 'A social-club bar that books the punk and metal dates in the county. It could just as easily be a DeKalb room.' }
    ] },
    { id: 'cortland', kind: 'FEEDER', name: 'Cortland', minutes: 5, bearing: 90, note: 'The bedroom edge of DeKalb. Teens live here and drive in.' },
    { id: 'genoa', kind: 'FEEDER', name: 'Genoa and Kingston', minutes: 15, bearing: 5, note: 'Small farm towns. A few kids, no rooms.' },
    { id: 'sandwich', kind: 'FEEDER', name: 'Sandwich', minutes: 25, bearing: 160, note: 'A small town to the south with some kids.' },
    { id: 'rochelle', kind: 'FEEDER', name: 'Rochelle', minutes: 25, bearing: 270, note: 'A rail town to the west. A few kids.' },
    { id: 'elgin', kind: 'FEEDER', name: 'Elgin', minutes: 40, bearing: 65, scene: 140, note: 'A bigger town on the way to Chicago with punk and metal rooms of its own. Some DeKalb bands play here, and a promoter collective books across both.' },
    { id: 'aurora', kind: 'FEEDER', name: 'Aurora', minutes: 40, bearing: 115, scene: 160, note: 'A downtown of stage rooms, one all-ages club and a brewery stage with a cash cover.', rooms: [
      { id: 'aurora-club', kind: 'CLUB', hood: 'aurora-hood', cap: 400, houseCosts: 150, split: .8, pa: .9, ages: ['ALL'], curfew: 1380, ac: true, following: .4, sketch: 10,
          standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 35, needs: ['FULL_BILL'], note: 'A downtown club that lists pop-punk and punk bills, some all ages with standing room. The step up toward Chicago, and wrong for a small bill.' }
    ] },
    { id: 'rockford', kind: 'PEER', name: 'Rockford', state: 'IL', minutes: 45, bearing: 330, slug: 'rockford-il', note: 'A long garage and punk history and a bigger-venue circuit.' },
    { id: 'belvidere', kind: 'PEER', name: 'Belvidere', state: 'IL', minutes: 45, bearing: 335, note: 'Listed for punk shows, and not much else is known.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown DeKalb', route: 'downtown', note: 'The old highway blocks by the rail crossing: a movie palace, bars and a skate shop. The 21-and-over rooms are here.' },
    { id: 'campus-blocks', name: 'the campus blocks', route: 'campus', note: 'Student rentals and old two-story houses around the university\'s east and north edges. Basements are common.' },
    { id: 'west-strip', name: 'the west strip', route: 'campus', note: 'Apartments and fast food west of campus, full of students and kids without cars.' },
    { id: 'old-north', name: 'the old north side', route: 'old-side', note: 'Older frame houses and churches north of downtown. Families and a few rentals; quiet.' },
    { id: 'retail-south', name: 'the retail strip and the southeast', route: 'work-side', note: 'Big-box stores, warehouses and a few industrial buildings. Where a practice space might be.' },
    { id: 'rail-yards', name: 'the rail yards', route: 'work-side', note: 'Cheap rentals, plants and a few old shops on the southwest side.' },
    { id: 'east-edge', name: 'the east edge', route: 'campus', note: 'New subdivisions toward Sycamore. Teens live here and drive in.' },
    { id: 'sycamore-hood', name: 'Sycamore', route: 'town:sycamore', note: 'The county seat east, with a square and bar stages. The same crowd goes to both towns.' },
    { id: 'elgin-hood', name: 'Elgin', route: 'town:elgin', note: 'The bigger town on the way to Chicago, with a few punk and metal bars.' },
    { id: 'aurora-hood', name: 'Aurora', route: 'town:aurora', note: 'Downtown stage rooms in the near suburbs, and the step toward Chicago.' }
  ],

  rooms: [
    { id: 'campus-basement', kind: 'HOUSE', hood: 'campus-blocks', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A basement in an old two-story rental near campus. A landlord who lives in the suburbs, a noise call, and the fall turnover are all risks.' },
    { id: 'north-side-living-room', kind: 'HOUSE', hood: 'old-north', cap: 30, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: false, sketch: 25, standing: [60, 60, 45],
      pressure: 55, note: 'A living room or a garage on the older streets. The neighbors keep the clock, and ten is the line.' },
    { id: 'downtown-diy', kind: 'DIY', hood: 'downtown', cap: 100, rent: 60, deposit: 0, pa: .5, curfew: 1350, ac: false, sketch: 35, standing: [60, 60, 45],
      pressure: 55, needs: ['VOUCH'], note: 'An independent downtown space and the other local option since the cafe closed. A short list of volunteers and rent to cover.' },
    { id: 'skate-shop', kind: 'SHOP', hood: 'downtown', cap: 100, pa: .5, curfew: 1320, ac: true, sketch: 10, standing: [70, 65, 60], following: .2,
      note: 'An indoor skatepark and shop on the old highway, with a ramp for a stage. Five dollars to stand, ten to skate, and a crowd near twenty.' },
    { id: 'cafe-bar', kind: 'BAR', hood: 'downtown', cap: 250, soundFee: 60, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 15,
      standing: [45, 65, 70], note: 'A bar and music room in the old all-ages cafe\'s seat. A bar stage now, and hard on anyone under twenty-one.' },
    { id: 'brewery', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1320, ac: true, following: .3, sketch: 5,
      standing: [50, 65, 65], note: 'A brewery that now books most of the local bands. The seats can be cleared for standing room, and last call is early.' },
    { id: 'movie-house', kind: 'HALL', hood: 'downtown', cap: 700, rent: 400, deposit: 150, pa: .8, curfew: 1380, ac: true, sketch: 5, standing: [55, 65, 70],
      owner: 'HALL_MANAGER', note: 'A historic movie house for festival nights and big tribute shows. The room is huge for a small bill, and the rental is steep.' }
  ],

  contacts: ['rockford-il', 'chicago', 'madison-wi', 'milwaukee', 'davenport-ia'],

  calendar: [
    { id: 'fall-term', label: 'the fall term starts', tag: 'graduation', month: 8, weeks: [4, 5], dows: [3, 4, 5, 6], can: [1.05, 1.10, 1.08], hoods: ['campus-blocks', 'downtown'], elsewhere: [1, 1, 1] },
    { id: 'corn-boil', label: 'the free downtown corn-boil weekend', tag: 'festival', month: 8, week: 4, dows: [4, 5, 6], can: [.82, .78, .80], hoods: ['downtown'], elsewhere: [.95, .92, .92] },
    { id: 'pumpkin-weekend', label: 'the pumpkin festival and parade', tag: 'parade', month: 10, week: 4, dows: [4, 5, 6], can: [.90, .85, .85], hoods: ['sycamore-hood'], elsewhere: [.97, .95, .95] },
    { id: 'punk-festival', label: 'the local punk festival at the movie house', tag: 'festival', month: 10, week: 2, dows: [5], can: [.88, .85, .85], hoods: ['downtown'], elsewhere: [1, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.88, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 4], dows: [5], can: [.88, .95, .95] },
    { id: 'december-commencement', label: 'December commencement', tag: 'graduation', month: 12, week: 2, dows: [4, 5, 6], can: [.80, .75, .75] },
    { id: 'spring-break', label: 'spring break', tag: 'holiday', month: 3, week: 2, dows: [3, 4, 5, 6], can: [.72, .70, .70], hoods: ['campus-blocks'], elsewhere: [.9, .88, .88] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1320 },

  points: [
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63, pop: 9400000 },
    { name: 'Madison', state: 'WI', lat: 43.07, lon: -89.40, pop: 680000 },
    { name: 'Milwaukee', state: 'WI', lat: 43.04, lon: -87.91, pop: 1570000 },
    { name: 'Davenport', state: 'IA', lat: 41.56, lon: -90.60, pop: 380000 }
  ],
  roads: ['I-88', 'Route 23', 'US 30', 'Lincoln Highway', 'Route 64'],

  words: {
    street: ['Lincoln Highway', 'Fourth Street', 'Annie Glidden Road', 'Locust Street', 'Hillcrest Drive', 'Sycamore Road', 'Seventh Street'],
    water: ['the creek', 'the south branch', 'the farm ditches'],
    hood: ['the campus blocks', 'the old north side', 'the west strip', 'the rail yards', 'Sycamore', 'Cortland', 'Aurora', 'Elgin'],
    thing: ['corn boil', 'freight train', 'snow tires', 'skate ramp', 'bean field', 'wind turbine', 'whiteboard'],
    weather: ['lake wind', 'blowing snow', 'harvest dust']
  },

  events: [
    { id: 'DEKALB_IL_CORN_BOIL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 4], months: [8] },
      telegraph: 'The free corn boil is this weekend and the downtown blocks are closing for it.',
      title: 'Every block is closed',
      body: 'The festival has shut down the downtown streets and the only load-in door for the little DIY room. Everyone in town is on the same three blocks, eating corn.',
      options: [
        { id: 'EARLY', label: 'Load in early and open before the crowds', likely: 'A short, tight night.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'You loaded in before the barricades went up, and the show started while the street was still empty.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The corn wins.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The festival kept the whole town in the street, and the room got the ones who wanted a break from it.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new date.' }
      ] },

    { id: 'DEKALB_IL_FREIGHT_TRAIN', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'A freight sits across the downtown crossing at all hours.',
      title: 'The opener is on the wrong side',
      body: 'A long train has blocked the crossing while the bands are loading in. The first band\'s van, and the amp, are on the other side of it.',
      options: [
        { id: 'WAIT', label: 'Hold doors until the train clears', likely: 'A late start.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'The train finally moved on, the amp came across, and the room waited it out.' },
        { id: 'SWAP', label: 'Open with whoever is already inside', likely: 'The bill gets reshuffled.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'The headliner went on first on borrowed gear, and the order of the night was scrambled.' }
      ] },

    { id: 'DEKALB_IL_FIRST_SNOW', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2], months: [11, 12, 1, 2] },
      telegraph: 'The first real snow of the term is coming in on a hard wind across the fields.',
      title: 'Snow on the Friday show',
      body: 'The snow started at four and the roads are bad. The show at the skate shop was going to be forty people, and now it might be twelve.',
      options: [
        { id: 'PLAY', label: 'Play it for whoever shows up', likely: 'A small, warm night.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .6 }, { op: 'SHOW_MOD', key: 'qAdd', v: 1 }],
          result: 'Twelve people stood at the ramp and the bands played like it was forty, and everyone stayed to the end.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs you some trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the plows had been through by then.' },
        { id: 'BASEMENT', label: 'Move the bill to a basement', likely: 'It\'s smaller and warmer.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 0, toKind: 'HOUSE', respect: false }, { op: 'SHOW_MOD', key: 'capMul', v: .6 }],
          result: 'The bill played in a basement three blocks closer to everybody, and the room stayed warm.' }
      ] },

    { id: 'DEKALB_IL_LAST_CALL', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 6] },
      telegraph: 'A promoter wants a touring band at the brewery, and the brewery closes the taps at ten.',
      title: 'The headliner and the ten o\'clock bell',
      body: 'The touring band is headlining the brewery and the headliner is not on until nine thirty. The bartender says last call is at ten, and the kitchen is already stacking chairs.',
      options: [
        { id: 'EARLY', label: 'Move the whole bill an hour earlier', likely: 'A short night for the people who work.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You started at six, and the headliner finished before the last call.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The headliner gets cut off.',
          effects: [{ op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The lights came up at ten, and the headliner played their last song in the parking lot.' }
      ] }
  ]
});
