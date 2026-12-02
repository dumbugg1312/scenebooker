SB.Cities.register('st-petersburg-fl', {
  v: 1,
  slug: 'st-petersburg-fl',
  confidence: { geography: 'PARTLY', scene: 'PARTLY', names: 'UNCHECKED' },
  banned: ['st. pete', 'st pete', 'saint pete', 'tampa bay times', 'tampa bay rays', 'creative loafing', 'st pete catalyst', 'wusf', 'wmnf', 'axios tampa bay', 'fox 13',
           'visit st. pete-clearwater', 'tropicana field', 'tampa bay lightning', 'tampa bay buccaneers', 'buccaneers', 'firestone grand prix', 'grand prix', 'winter pride',
           'holidays in the sunshine city', 'snowfest', 'shopapalooza', 'festivals of speed', 'tampa death fest', 'destroyer fest', 'antiwarpt fest', 'warped tour',
           'howard frankland', 'sunshine skyway', 'gandy bridge', 'courtney campbell', 'macdill', 'hurricane helene', 'hurricane milton', 'girls rock st. pete',
           'bandsintown', 'songkick', 'university of south florida', 'usf st. petersburg', 'eckerd college', 'st. petersburg college', 'dali museum', 'salvador dali museum',
           'pier 60', 'sunsets at pier 60', 'sunken gardens', 'bayfront health', 'tampa general', 'mahaffey theater', 'duke energy center', 'florida orchestra',
           'st. pete pride', 'jabil', 'raymond james', 'clearwater marine aquarium', 'busch gardens'],
  blocklist: ['tampa bay times*', 'creative loafing*', 'tropicana field*', 'tampa death fest*', 'destroyer fest*', 'antiwarpt*', 'firestone grand prix*', 'snowfest*'],

  blurb: ['A bay town of snowbirds and storms. Hall shows, a tattoo-shop room and brewery stages, with a small hardcore scene that holds the place together.',
          'The same few rooms get used, and the kids all know each other.'],
  hard: 'Fire marshals and noise rules close rooms; storms cancel nights.',
  region: 'the Gulf',
  houseType: 'GARAGE',
  whereGo: [
    { name: 'Tampa', state: 'FL', lat: 27.95, lon: -82.46 },
    { name: 'Orlando', state: 'FL', lat: 28.54, lon: -81.38 },
    { name: 'Miami', state: 'FL', lat: 25.76, lon: -80.19 }
  ],

  tilt: [
    { fan: 'hardcore', band: 'hardcore', d: .08, reason: 'Hardcore is the overlooked backbone of the town.' }
  ],

  zones: [
    { id: 'city', kind: 'CITY', name: 'St. Petersburg' },
    { id: 'gulfport', kind: 'FEEDER', name: 'Gulfport', minutes: 10, bearing: 195, scene: 80, note: 'A small arts town on the water. Punk matinees and all-ages showcases.', rooms: [
      { id: 'gulfport-theater', kind: 'HALL', hood: 'gulfport-hood', cap: 200, rent: 100, deposit: 50, pa: .6, ages: ['ALL'], curfew: 1320, ac: true, sketch: 10, standing: [60, 60, 60],
        owner: 'HALL_MANAGER', pressure: 45, note: 'An old theater with all-ages showcases for five dollars, and an ice house with a monthly matinee. The city has opinions.' }
    ] },
    { id: 'pinellas-park', kind: 'FEEDER', name: 'Pinellas Park', minutes: 20, bearing: 5, scene: 90, note: 'A strip-mall suburb with an all-ages tattoo-shop room and a park for big bills.', rooms: [
      { id: 'tattoo-room', kind: 'SHOP', hood: 'pinellas-park-hood', cap: 120, pa: .6, ages: ['ALL'], curfew: 1380, ac: true, following: .3, sketch: 20, standing: [65, 65, 65],
        pressure: 50, note: 'A tattoo-shop room that is the all-ages anchor for punk, hardcore and metal. The neighbors in the strip mall are the limit.' },
      { id: 'park-stage', kind: 'OUTDOOR', hood: 'pinellas-park-hood', cap: 800, rent: 25, pa: .5, ages: ['ALL'], curfew: 1320, ac: false, sketch: 25, standing: [60, 55, 45],
        note: 'A park that has held a big hardcore bill. An afternoon thunderstorm ends it.' }
    ] },
    { id: 'largo', kind: 'FEEDER', name: 'Largo', minutes: 25, bearing: 340, note: 'A middle suburb. Kids drive out, and no heavy room has turned up.' },
    { id: 'clearwater', kind: 'FEEDER', name: 'Clearwater', minutes: 30, bearing: 350, note: 'A beach town with a mid-size rock room. Heavy bills are sparse.' },
    { id: 'dunedin', kind: 'FEEDER', name: 'Dunedin', minutes: 40, bearing: 350, scene: 80, note: 'A brewery with an outdoor stage takes punk and metal bills.', rooms: [
      { id: 'brewery-patio', kind: 'BAR', hood: 'dunedin-hood', cap: 250, soundFee: 40, pa: .6, ages: ['A18'], curfew: 1380, ac: false, outdoor: true, following: .3, sketch: 10,
        standing: [55, 65, 70], note: 'A brewery stage that once sold out a punk fest. Outdoors, so the weather decides.' }
    ] },
    { id: 'tampa', kind: 'PEER', name: 'Tampa', minutes: 25, bearing: 25, slug: 'tampa', note: 'The bigger metro across the bay, with bigger rooms.' },
    { id: 'sarasota', kind: 'PEER', name: 'Sarasota', minutes: 60, bearing: 165, slug: 'sarasota-fl', note: 'Retirees and art. The heavy scene is thin.' },
    { id: 'orlando', kind: 'PEER', name: 'Orlando', minutes: 100, bearing: 55, slug: 'orlando', note: 'The inland stop on a Florida loop.' }
  ],

  hoods: [
    { id: 'downtown', name: 'downtown', route: 'downtown', note: 'Bars, galleries and a waterfront. Rooms get squeezed by neighbors and new condos.' },
    { id: 'central-ave', name: 'Central Avenue', route: 'downtown', note: 'The main drag east to west. A veterans\' post here has long hosted punk bills.' },
    { id: 'warehouse-district', name: 'the Warehouse Arts District', route: 'work-side', note: 'Warehouses, studios and a DIY space in the industrial park. The fire marshal is a regular.' },
    { id: 'kenwood', name: 'Kenwood and Uptown', route: 'old-side', note: 'Small bungalows with porches and renters. House shows live here.' },
    { id: 'childs-park', name: 'Childs Park and Gandy', route: 'work-side', note: 'Flat cheap blocks and strip malls.' },
    { id: 'disston', name: 'Disston and Lakewood', route: 'campus', note: 'Older ranch houses and garages near the bay.' },
    { id: 'beach', name: 'the beach strip', route: 'downtown', note: 'Tourists, condos and noise fights over live music.' },
    { id: 'gulfport-hood', name: 'Gulfport', route: 'town:gulfport', note: 'A small waterfront arts town just south.' },
    { id: 'pinellas-park-hood', name: 'Pinellas Park', route: 'town:pinellas-park', note: 'Strip malls, a tattoo-shop room and a park for big bills.' },
    { id: 'dunedin-hood', name: 'Dunedin', route: 'town:dunedin', note: 'A brewery town up the coast.' }
  ],

  rooms: [
    { id: 'kenwood-yard', kind: 'HOUSE', hood: 'kenwood', cap: 40, hostCut: 0, pa: .4, curfew: 1320, ac: false, outdoor: true, sketch: 25, standing: [65, 60, 50],
      pressure: 50, start: true, note: 'A bungalow yard and a porch with renters. Donation at the door, bring your own, and a neighbor who has a lawyer.' },
    { id: 'post-hall', kind: 'HALL', hood: 'central-ave', cap: 200, rent: 150, deposit: 75, pa: .6, ages: ['ALL'], curfew: 1380, ac: true, sketch: 10, standing: [60, 60, 65],
      owner: 'HALL_MANAGER', pressure: 45, note: 'A veterans\' post with a bar, a flag and a sign on the wall about the cap. Punk bills, matinees and memorial shows, and the post\'s board has the last word.' },
    { id: 'arts-warehouse', kind: 'DIY', hood: 'warehouse-district', cap: 150, rent: 80, deposit: 0, pa: .6, ages: ['ALL'], curfew: 1350, ac: false, sketch: 45, standing: [55, 60, 45],
      pressure: 60, needs: ['VOUCH'], note: 'An arts warehouse in the industrial park. A different one was shut by the fire marshal, and this one knows it.' },
    { id: 'dive-bar', kind: 'BAR', hood: 'downtown', cap: 150, soundFee: 50, pa: .7, ages: ['A21'], curfew: 1560, ac: true, following: .3, sketch: 10,
      standing: [45, 65, 70], pressure: 50, note: 'A dive bar that books punk, hardcore and industrial. Noise rules and rising rent are both close.' },
    { id: 'brewery-stage', kind: 'BAR', hood: 'downtown', cap: 250, soundFee: 40, pa: .6, ages: ['A18'], curfew: 1440, ac: false, outdoor: true, following: .3, sketch: 10,
      standing: [55, 65, 65], note: 'A brewery stage that hosted a five-dollar punk and hardcore show. The owner likes it as long as the beer sells.' },
    { id: 'open-air', kind: 'BIG', hood: 'downtown', cap: 900, rent: 1500, deposit: 500, pa: .9, ages: ['ALL'], curfew: 1380, ac: false, outdoor: true, following: .5, sketch: 10,
      standing: [45, 70, 70], owner: 'TALENT_BUYER', notice: 70, needs: ['FULL_BILL'], note: 'An open-air room for the big touring night. Hardcore-leaning bills, and a storm can wash out the whole bill.' }
  ],

  contacts: ['tampa', 'sarasota-fl', 'orlando', 'lakeland-fl', 'gainesville-fl'],

  calendar: [
    { id: 'street-race', label: 'the street race weekend', tag: 'race', month: 3, week: 2, dows: [4, 5, 6], can: [.85, .82, .82], hoods: ['downtown', 'central-ave'], elsewhere: [.97, .95, .95] },
    { id: 'pride-week', label: 'the winter festival week', tag: 'festival', month: 2, week: 3, dows: [4, 5, 6], can: [.92, .88, .88], hoods: ['central-ave', 'downtown'], elsewhere: [1, .98, .98] },
    { id: 'holiday-lights', label: 'the holiday parade and lights', tag: 'parade', month: 12, week: 2, dows: [4, 5, 6], can: [.90, .88, .88], hoods: ['downtown'], elsewhere: [.97, .95, .95] },
    { id: 'spring-break', label: 'spring break', tag: 'graduation', month: 3, week: 3, dows: [4, 5, 6], can: [.92, .95, .98], hoods: ['beach'], elsewhere: [1, 1, 1] },
    { id: 'football-fall', label: 'home football', tag: 'game', month: 10, weeks: [2, 4], dows: [4], can: [.85, .95, .95] },
    { id: 'halloween', label: 'Halloween weekend', tag: 'holiday', month: 10, weeks: [4, 5], dows: [4, 5], can: [1.08, 1.05, 1] },
    { id: 'thanksgiving-eve', label: 'the night before Thanksgiving', tag: 'holiday', month: 11, week: 4, dows: [2], can: [1.05, 1.15, 1.10] }
  ],

  rules: { quiet: 1380, curfewMinors: { weeknight: 1380, weekend: 1440, inForce: false } },

  points: [
    { name: 'Tampa', state: 'FL', lat: 27.95, lon: -82.46, pop: 3200000 },
    { name: 'Orlando', state: 'FL', lat: 28.54, lon: -81.38, pop: 2700000 },
    { name: 'Sarasota', state: 'FL', lat: 27.34, lon: -82.53, pop: 430000 },
    { name: 'Miami', state: 'FL', lat: 25.76, lon: -80.19, pop: 6100000 }
  ],
  roads: ['I-275', 'I-175', 'US 19', 'Central Avenue', '34th Street', '22nd Avenue'],

  words: {
    street: ['Central Avenue', '4th Street', '34th Street', '22nd Avenue', 'Gandy Boulevard'],
    water: ['Tampa Bay', 'Boca Ciega Bay', 'the Gulf', 'Lake Maggiore'],
    hood: ['Kenwood', 'Grand Central', 'Disston', 'Lakewood', 'Childs Park', 'Snell Isle', 'Old Northeast', 'Treasure Island'],
    thing: ['bungalow', 'lanai', 'thunderstorm', 'bridge', 'snowbird', 'mural', 'pelican', 'ice house'],
    weather: ['afternoon thunderstorm', 'heat advisory', 'storm surge']
  },

  events: [
    { id: 'ST_PETERSBURG_FL_THUNDERSTORM', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 2], weather: 'RAIN', months: [5, 6, 7, 8, 9, 10] },
      telegraph: 'The afternoon thunderstorm is on the radar, right over the park and the outdoor stage.',
      title: 'The outdoor bill and the thunder',
      body: 'The sky went dark an hour before doors and the generator is already coughing. The hall across town has an open night and a bar that can take the overflow.',
      options: [
        { id: 'HALL', label: 'Move the bill to the hall', likely: 'A smaller room, but dry.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You loaded the gear into the hall in the rain, and the kids followed.' },
        { id: 'WAIT', label: 'Wait it out and start late', likely: 'Late and wet.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'The storm passed at eight and the crowd came back, but the generator did not.' },
        { id: 'MOVE', label: 'Move it a day', likely: 'Breaks the date. Costs trust with the bands.',
          effects: [{ op: 'MOVE_SHOW', dayShift: 1, respect: false }],
          result: 'You moved it a day, and the sky was clear but half the list was gone.' }
      ] },

    { id: 'ST_PETERSBURG_FL_FIRE_MARSHAL', when: 'WEEK', tier: 'HARD', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'Word is the fire marshal shut down a warehouse show across town last month.',
      title: 'The fire marshal counts heads',
      body: 'A woman with a badge is at the door of the warehouse, counting the room. The sign on the wall says one number, and the room is full of another.',
      options: [
        { id: 'CUT', label: 'Cut the door to the number on the sign', likely: 'Kids in the lot. The room stays open.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .7 }, { op: 'SHOW_MOD', key: 'qAdd', v: -1 }],
          result: 'You cut the door at the number on the sign, and the lot filled with kids who waited for the second set.' },
        { id: 'ACCEPT', label: 'Say nothing and hope', likely: 'A warning, or a shutdown.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .85 }],
          result: 'She wrote something down and left, and nobody knows yet what it says.' }
      ] },

    { id: 'ST_PETERSBURG_FL_BRIDGE_JAM', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 40, bind: ['show'],
      if: { daysOut: [0, 3] },
      telegraph: 'The bridge from Tampa is backed up for miles and the headliner is on it.',
      title: 'The headliner is on the bridge',
      body: 'The van from Tampa has been sitting on the bridge for an hour, and the opener has already played the same three songs twice.',
      options: [
        { id: 'SHIFT', label: 'Flip the bill and let the locals go on', likely: 'The locals play long. The headliner closes late.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: 45 }, { op: 'SHOW_MOD', key: 'headsMul', v: .92 }],
          result: 'The locals stretched their sets, and the headliner walked in for the last hour.' },
        { id: 'ACCEPT', label: 'Wait and run it as planned', likely: 'The crowd gets restless.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The crowd stood around in the lot, and some went home before the van showed.' }
      ] },

    { id: 'ST_PETERSBURG_FL_SNOWBIRD_NOISE', when: 'WEEK', tier: 'REAL', weight: 2, cooldown: 45, bind: ['show'],
      if: { daysOut: [0, 3], months: [12, 1, 2, 3] },
      telegraph: 'The winter neighbors are back in town, and one of them keeps a clock.',
      title: 'The call at eight',
      body: 'A neighbor who came down for the winter called about the noise at eight o\'clock. The show is still two bands from the headliner.',
      options: [
        { id: 'EARLY', label: 'Turn it down and finish early', likely: 'Quieter and shorter.',
          effects: [{ op: 'SHOW_MOD', key: 'lateMin', v: -60 }, { op: 'SHOW_MOD', key: 'headsMul', v: .9 }],
          result: 'You turned everything down and finished by ten, and the neighbor stayed home.' },
        { id: 'ACCEPT', label: 'Keep going', likely: 'The next call is the police.',
          effects: [{ op: 'SHOW_MOD', key: 'headsMul', v: .8 }],
          result: 'The second call came before the headliner and a squad car sat across the street.' }
      ] }
  ]
});
