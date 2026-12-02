SB.Cities.register('la-crosse-wi', {
  v: 1,
  slug: 'la-crosse-wi',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['university of wisconsin-la crosse', 'uw-la crosse', 'uwl', 'viterbo university', 'viterbo', 'western technical college', 'la crosse tribune',
           'wxow', 'wkbt', 'la crosse center', 'oktoberfest usa', 'riverfest', 'la crosse loggers', 'loggers', 'la crosse river rats', 'river rats',
           'gundersen health', 'gundersen', 'mayo clinic health system', 'mayo clinic', 'la crosse county', 'la crescent apple festival', 'applefest',
           'valleyview mall', 'la crosse queen', 'minnesota state', 'winona state university', 'winona state', 'uw-eau claire', 'volume one',
           'state of wisconsin', 'city brewery', 'heileman', 'g. heileman brewing', 'spring flood', 'bandsintown', 'reverbnation', 'gigsalad',
           'coulee region', 'grandad bluff', 'riverside park', 'pettibone park', 'hixon forest'],
  blocklist: ['city brewery*', 'la crosse center*', 'oktoberfest usa*', 'riverfest*', 'valleyview*', 'volume one*'],

  blurb: ['A river town under the bluffs, with one café stage, a few bars and a hardcore collective that rents the back room.',
          'The big all-ages hall closed in 2023, so the kids rely on a basement or a drive. Blues covers fill the taverns.'],
  hard: 'Blues bars, a closed all-ages hall and long winters.',
  region: 'the Driftless',
  houseType: 'BASEMENT',
  whereGo: [
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27 },
    { name: 'Madison', state: 'WI', lat: 43.07, lon: -89.4 },
    { name: 'Milwaukee', state: 'WI', lat: 43.04, lon: -87.91 },
    { name: 'Chicago', state: 'IL', lat: 41.88, lon: -87.63 }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'La Crosse' },
    { id: 'onalaska', kind: 'FEEDER', name: 'Onalaska', minutes: 10, bearing: 60, scene: 80, note: 'A mall and strip-bar suburb across the bottoms. Kids drive in, and a bar there has weekend music.', rooms: [
      { id: 'onalaska-bar', kind: 'BAR', hood: 'onalaska-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .2, sketch: 10,
        standing: [50, 65, 65], note: 'A strip-mall bar with weekend music. Easy parking, and a crowd that wants covers.' }
    ] },
    { id: 'la-crescent', kind: 'FEEDER', name: 'La Crescent', state: 'MN', minutes: 10, bearing: 245, scene: 40, beyond: 'river-bridges', note: 'Across the river in Minnesota, apple orchards and small bars. Kids cross the bridge for shows.' },
    { id: 'holmen', kind: 'FEEDER', name: 'Holmen', minutes: 15, bearing: 35, scene: 60, note: 'A small town north with a couple of bars that book live acts.', rooms: [
      { id: 'holmen-bar', kind: 'BAR', hood: 'holmen-hood', cap: 100, soundFee: 40, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .2, sketch: 10,
        standing: [50, 65, 65], note: 'A small-town bar with a corner stage. They like a live act, and they like it quiet by the second set.' }
    ] },
    { id: 'west-salem', kind: 'FEEDER', name: 'West Salem', minutes: 15, bearing: 75, scene: 40, note: 'A farm-edge village. A few kids come in for every show.' },
    { id: 'winona', kind: 'FEEDER', name: 'Winona', state: 'MN', minutes: 40, bearing: 295, scene: 120, lean: ['metal'], note: 'A college river town up the Minnesota side with a metal night and a yearly metal fest.', rooms: [
      { id: 'winona-bar', kind: 'BAR', hood: 'winona-hood', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1500, ac: true, following: .4, sketch: 10,
        standing: [50, 65, 70], note: 'A downtown bar in Winona that hosts punk and a yearly metal fest. The bluffs and the river stand between it and La Crosse.' }
    ] },
    { id: 'eau-claire', kind: 'PEER', name: 'Eau Claire', minutes: 90, bearing: 25, slug: 'eau-claire-wi', note: 'A bigger college scene with coffee-bar hardcore and a basement history.' },
    { id: 'rochester', kind: 'PEER', name: 'Rochester', state: 'MN', minutes: 85, bearing: 305, scene: 900, note: 'A much bigger medical city west on the highway. Few people in the DIY crowd go there.' },
    { id: 'madison', kind: 'PEER', name: 'Madison', minutes: 120, bearing: 120, slug: 'madison-wi', note: 'The capital scene two hours down the interstate. Tours pass between it and the Twin Cities.' }
  ],

  chokepoints: [{ id: 'river-bridges', name: 'the river bridges to Minnesota', p: .02 }],

  hoods: [
    { id: 'downtown', name: 'downtown', note: 'Bars, restaurants and a few stages along the main drag. 21-plus rooms, a café and a warehouse hall.', route: 'downtown' },
    { id: 'campus', name: 'the campus area', note: 'Student rentals and big old houses. Where the basement and living-room shows are, when they happen.', route: 'campus' },
    { id: 'washburn', name: 'Washburn', note: 'Old brick houses and corner bars on the north-central side. Some of the cheapest rent near downtown.', route: 'old-side' },
    { id: 'powell-poage', name: 'Powell-Poage-Hamilton', note: 'Blue-collar homes near the river. Garages and basements, and a train that blocks the road.', route: 'old-side' },
    { id: 'north-la-crosse', name: 'North La Crosse', note: 'Rail yards, small industry and quiet streets. Warehouses and not many neighbors.', route: 'work-side' },
    { id: 'southside', name: 'the Southside', note: 'Houses, taverns and small shops running south toward the bluffs.', route: 'work-side' },
    { id: 'french-island', name: 'French Island', note: 'A low flat island north of the city. Trailers, garages and small industry.', route: 'work-side' },
    { id: 'onalaska-hood', name: 'Onalaska', note: 'The strip-mall suburb across the Black River. Everything is a car ride.', route: 'town:onalaska' },
    { id: 'holmen-hood', name: 'Holmen', note: 'A small town up the road with bars that book a live night now and then.', route: 'town:holmen' },
    { id: 'winona-hood', name: 'Winona', note: 'The Minnesota college river town, forty minutes up the river, with a bar for metal.', route: 'town:winona' }
  ],

  rooms: [
    { id: 'washburn-basement', kind: 'HOUSE', hood: 'washburn', cap: 40, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [65, 60, 45],
      pressure: 50, start: true, note: 'A shared basement under an old brick duplex. The neighbors are on the other side of a thin wall, and it ends by ten thirty.' },
    { id: 'campus-house', kind: 'HOUSE', hood: 'campus', cap: 50, hostCut: 0, pa: .4, curfew: 1350, ac: false, outdoor: false, sketch: 25, standing: [70, 55, 40],
      pressure: 55, note: 'A student rental near the university. The landlord and the police are the risk, and it empties for the summer.' },
    { id: 'cafe-stage', kind: 'SHOP', hood: 'downtown', cap: 120, rent: 80, pa: .5, curfew: 1350, ac: true, sketch: 10, standing: [65, 65, 70], following: .3,
      note: 'A café with a small stage that lends the room to the hardcore collective. All ages, and done by ten thirty.' },
    { id: 'warehouse-hall', kind: 'HALL', hood: 'downtown', cap: 250, rent: 200, deposit: 100, pa: .6, curfew: 1350, ac: true, sketch: 15, standing: [55, 60, 60],
      owner: 'HALL_MANAGER', pressure: 45, note: 'A warehouse-style hall that has taken metal bills. Who owns it now is unclear, since the big club shut.' },
    { id: 'downtown-tavern', kind: 'BAR', hood: 'downtown', cap: 120, soundFee: 50, pa: .6, ages: ['A21'], curfew: 1500, ac: true, following: .3, sketch: 10,
      standing: [50, 65, 65], note: 'A downtown tavern with local-band nights. The Friday meat raffle gets the same crowd.' },
    { id: 'civic-arena', kind: 'BIG', hood: 'downtown', cap: 8000, pa: 1, ages: ['ALL'], curfew: 1380, ac: true, following: .6, sketch: 5, standing: [40, 70, 70],
      owner: 'TALENT_BUYER', notice: 60, needs: ['FULL_BILL'], note: 'The civic arena by the river. It books a metalcore headliner and nobody local, unless you have a name.' }
  ],

  contacts: ['eau-claire-wi', 'madison-wi', 'minneapolis', 'milwaukee'],

  calendar: [
    { id: 'beer-polka', label: 'the beer-and-polka festival', tag: 'festival', month: 9, weeks: [4, 5], dows: [3, 4, 5, 6], can: [.90, .85, .85], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'river-festival', label: 'the July river festival', tag: 'festival', month: 7, week: 1, dows: [3, 4, 5, 6], can: [.90, .85, .88], hoods: ['downtown'], elsewhere: [.95, .92, .92] },
    { id: 'apple-fest', label: 'the apple festival', tag: 'fair', month: 9, week: 3, dows: [5, 6], can: [.95, .92, .92] },
    { id: 'move-in', label: 'campus move-in week', tag: 'holiday', month: 8, week: 4, dows: [4, 5, 6], can: [.95, 1, 1], hoods: ['campus'], elsewhere: [1, 1, 1] },
    { id: 'finals', label: 'finals week', tag: 'graduation', month: 5, week: 2, dows: [2, 3, 4, 5], can: [.80, .95, .95], hoods: ['campus'], elsewhere: [.92, 1, 1] },
    { id: 'football-sep', label: 'home football', tag: 'game', month: 9, weeks: [1, 5], dows: [5], can: [.85, .95, .95] },
    { id: 'football-oct', label: 'home football', tag: 'game', month: 10, weeks: [1, 5], dows: [5], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  points: [
    { name: 'Minneapolis', state: 'MN', lat: 44.98, lon: -93.27, pop: 3700000 },
    { name: 'Madison', state: 'WI', lat: 43.07, lon: -89.4, pop: 680000 },
    { name: 'Dubuque', state: 'IA', lat: 42.5, lon: -90.66, pop: 98000 }
  ],
  roads: ['I-90', 'Highway 14/61', 'Highway 35', 'Highway 16', 'Highway 53', 'the Great River Road'],

  words: {
    street: ['Main Street', 'Losey Boulevard', 'King Street', 'Mormon Coulee Road', 'Rose Street', 'Highway 35'],
    water: ['the Mississippi', 'the Black River', 'the La Crosse River', 'the bottoms'],
    hood: ['Washburn', 'Powell-Poage-Hamilton', 'French Island', 'the Southside', 'Onalaska', 'Holmen', 'West Salem', 'La Crescent'],
    thing: ['bluff', 'river', 'coulee', 'brat', 'meat raffle', 'barge', 'bluff stairs', 'brewery smell'],
    weather: ['river fog', 'bluff ice', 'spring melt']
  },

  events: [
    { id: 'LA_CROSSE_WI_BRIDGE_BARGE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [4, 5, 6, 7, 8, 9, 10] },
      telegraph: 'A barge is stuck at the river bridge, and the bridge to Minnesota is closed to traffic.',
      title: 'The band on the wrong side of the river',
      body: 'The bridge from La Crescent is shut for a barge and the opener from the Minnesota side is sitting in a line of cars on the far bank.',
      options: [
        { id: 'DETOUR', label: 'Send them the long way around', likely: 'It takes an hour, but they get here.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'They came the long way and set up in the dark, and the room waited.' },
        { id: 'SHORT', label: 'Run the bill without them', likely: 'A shorter night, and a favor owed.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You ran two bands and a long loose night, and the Minnesota kids stayed on their side.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and not everyone could make the new date.' }
      ] },

    { id: 'LA_CROSSE_WI_FESTIVAL_WEEK', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 4], calendar: 'festival' },
      telegraph: 'The festival tents are going up downtown, and every bar is advertising a polka band.',
      title: 'Your show against a polka tent',
      body: 'Festival week has filled every bar and every parking lot downtown. People who would have come to the show are in a tent with a beer and an accordion.',
      options: [
        { id: 'LATE', label: 'Push doors back until the tent closes', likely: 'The ones who want more come late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .95 }],
          result: 'You opened doors late, and the tent crowd wandered in, loud and happy.' },
        { id: 'ACCEPT', label: 'Run it as planned', likely: 'The tent wins most of the crowd.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .75 }],
          result: 'The casual crowd stayed in the tent, and only the regulars came.' },
        { id: 'MOVE', label: 'Move the show a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and it cost you a few who had planned for the first.' }
      ] },

    { id: 'LA_CROSSE_WI_BLUFF_FOG', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3], months: [10, 11, 12, 1, 2, 3, 4] },
      telegraph: 'Fog is sitting on the river, and the bluff road is closed for ice.',
      title: 'Fog on the bluff road',
      body: 'The van from the Cities is crawling down the bluff road in fog and ice, and a friend who is supposed to run the door says she can only come if the roads are clear.',
      options: [
        { id: 'WAIT', label: 'Hold the doors and wait for the van', likely: 'A late start, and the crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 75 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'The van pulled in at nine thirty, so you started late, and the room stayed.' },
        { id: 'SHORT', label: 'Start with the locals', likely: 'It is thinner, but the people who came are glad.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'The locals played first and long, and the headliner got in for the end.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'It breaks the date and costs some trust.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the roads were clear for the ones who could make it.' }
      ] }
  ]
});
