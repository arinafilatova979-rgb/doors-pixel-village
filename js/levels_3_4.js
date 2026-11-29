window.DG = window.DG || {};
DG.LEVELS = DG.LEVELS || [];

// ROOM 003: Тёмная Башня (Ink Reaper stealth + Star Stalker flashlight freeze + Screech + Crate/Plate)
DG.LEVELS[2] = {
  id: 3,
  roomCode: '003',
  nextCode: '004',
  title: 'Тёмная Башня',
  darkness: 0.72,
  keysRequired: 2,
  rushInterval: 22,
  screechEnabled: true,
  spawn: { col: 2, row: 14 },
  introToast: 'ДВЕРЬ 003: Крадись [S] мимо Синего Жнеца! Свети фонариком [F] на Звёздного Сталкера, чтобы заморозить его!',
  grid: [
    '##################################################',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#.....................H====================......#',
    '#.....................H..........................#',
    '#.....................H..........................#',
    '#...............====..H..........................#',
    '#.....................H..........................#',
    '#.....................H..........................#',
    '##################################################',
    '##################################################'
  ],
  props: [
    { type: 'board', col: 5, row: 15, behind: true, note: 'Синий Жнец слышит шаги! Зажми [S] чтобы красться бесшумно. В темноте слушай «Пссст!» от Screech!' },
    { type: 'scarecrow', col: 10, row: 15, behind: true },
    { type: 'stoneWall', col: 15, row: 15, behind: true },
    { type: 'statue', col: 25, row: 9, behind: true },
    { type: 'signpost', col: 23, row: 9, behind: true, note: 'Звёздный Сталкер боится света: держи фонарик [F] на него! Толкни ящик на плиту наверху.' },
    { type: 'well', col: 36, row: 15, behind: true },
    { type: 'banner', col: 44, row: 12, behind: true }
  ],
  torches: [
    { col: 3, row: 13 }, { col: 22, row: 7 }, { col: 34, row: 7 }, { col: 46, row: 13 }
  ],
  wardrobes: [
    { col: 4, row: 15 }, { col: 25, row: 15 }, { col: 41, row: 15 }
  ],
  crates: [
    { col: 28, row: 8 }
  ],
  plates: [
    { id: 'p3', col: 33, row: 9 }
  ],
  levers: [
    { id: 'L_cage', col: 16, row: 12, label: 'З', on: false }
  ],
  gates: [
    { id: 'g_reap', col: 19, row: 12, heightTiles: 3, reqLevers: ['L_cage'], invert: true }
  ],
  spikes: [
    { id: 's3', col: 42, row: 15, widthTiles: 2, disableByPlate: 'p3' }
  ],
  chests: [
    { col: 39, row: 9, style: 2, loot: 'key' }
  ],
  keys: [
    { col: 18, row: 14, gold: false }
  ],
  doors: [
    { col: 45, row: 15, code: '006', dupe: true },
    { col: 47, row: 15, code: '004', dupe: false }
  ],
  enemies: [
    { type: 'ink_reaper', col: 14, row: 15, minCol: 8, maxCol: 20 },
    { type: 'star_stalker', col: 35, row: 9, minCol: 24, maxCol: 40 }
  ]
};

// ROOM 004: Коридор Сущностей — ФИНАЛ (All 5 custom enemies + Rush + Seek Chase -> Door 005!)
DG.LEVELS[3] = {
  id: 4,
  roomCode: '004',
  nextCode: '005',
  title: 'Коридор Сущностей (Финал)',
  darkness: 0.58,
  keysRequired: 2,
  rushInterval: 21,
  screechEnabled: true,
  seekOnKeysReady: true,
  spawn: { col: 2, row: 14 },
  introToast: 'ФИНАЛ 004: Собери 2 ключа, обходя всех монстров. Как только соберёшь — беги от SEEK к Двери 005!',
  grid: [
    '########################################################',
    '#......................................................#',
    '#......................................................#',
    '#......................................................#',
    '#......................................................#',
    '#......................................................#',
    '#......................................................#',
    '#......................................................#',
    '#.............H=========...............................#',
    '#.............H.......................H==========......#',
    '#.............H.......................H................#',
    '#.......===...H.......................H................#',
    '#.............H...........====........H................#',
    '#.............H.......................H................#',
    '#.............H.......................H................#',
    '########################################################',
    '########################################################'
  ],
  props: [
    { type: 'treeBig', col: 2, row: 15, behind: true },
    { type: 'board', col: 5, row: 15, behind: true, note: 'Финал: 1) Сундук наверху за Сталкером. 2) Ключ у плиты за Стражем. Как возьмёшь оба — БЕГИ от SEEK к 005!' },
    { type: 'bench', col: 19, row: 15, behind: true },
    { type: 'statue', col: 27, row: 15, behind: true },
    { type: 'grave2', col: 33, row: 15, behind: true },
    { type: 'campfire', col: 44, row: 15, behind: true },
    { type: 'signpost', col: 47, row: 15, behind: true, note: 'Выход из деревни: ДВЕРЬ 005! Дверь 007 — ловушка Dupe!' }
  ],
  torches: [
    { col: 4, row: 13 }, { col: 16, row: 6 }, { col: 26, row: 13 },
    { col: 40, row: 7 }, { col: 51, row: 13 }
  ],
  wardrobes: [
    { col: 6, row: 15 }, { col: 24, row: 15 }, { col: 37, row: 15 }
  ],
  crates: [
    { col: 9, row: 14 },
    { col: 18, row: 14 }
  ],
  plates: [
    { id: 'p4', col: 12, row: 15 }
  ],
  levers: [
    { id: 'L4', col: 41, row: 9, label: '★', on: false }
  ],
  gates: [
    { id: 'g4', col: 23, row: 12, heightTiles: 3, reqPlates: ['p4'] }
  ],
  spikes: [
    { id: 's4', col: 45, row: 15, widthTiles: 2, disableByLever: 'L4' }
  ],
  chests: [
    { col: 46, row: 9, style: 3, loot: 'key' }
  ],
  keys: [
    { col: 25, row: 14, gold: true }
  ],
  doors: [
    { col: 49, row: 15, code: '007', dupe: true },
    { col: 52, row: 15, code: '005', dupe: false, finale: true }
  ],
  enemies: [
    { type: 'bone_watcher', col: 19, row: 15, minCol: 15, maxCol: 22 },
    { type: 'spike_eye', col: 30, row: 11 },
    { type: 'ink_reaper', col: 33, row: 15, minCol: 27, maxCol: 38 },
    { type: 'winged_eye', col: 20, row: 6, minCol: 14, maxCol: 26 },
    { type: 'star_stalker', col: 43, row: 9, minCol: 39, maxCol: 47 }
  ]
};
