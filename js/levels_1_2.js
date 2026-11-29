window.DG = window.DG || {};
DG.LEVELS = DG.LEVELS || [];

// ROOM 001: Зал Прибытия (Bone Watcher + Crate/Plate Vault + Rush + Dupe 004 vs 002)
DG.LEVELS[0] = {
  id: 1,
  roomCode: '001',
  nextCode: '002',
  title: 'Зал Прибытия',
  darkness: 0.42,
  keysRequired: 1,
  rushInterval: 17,
  screechEnabled: false,
  spawn: { col: 2, row: 14 },
  introToast: 'ДВЕРЬ 001: Толкни ящик на плиту, чтобы убрать шипы и открыть ворота к ключу от Двери 002!',
  grid: [
    '##############################################',
    '#............................................#',
    '#............................................#',
    '#............................................#',
    '#............................................#',
    '#............................................#',
    '#............................................#',
    '#............................................#',
    '#.................H=======...................#',
    '#.................H..........................#',
    '#.................H..........................#',
    '#...........===...H......######..............#',
    '#.................H......#....#...====.......#',
    '#.................H...........#..............#',
    '#.................H...........#..............#',
    '##############################################',
    '##############################################'
  ],
  props: [
    { type: 'treeSmall', col: 1, row: 15, behind: true },
    { type: 'stoneWall', col: 5, row: 15, behind: true },
    { type: 'banner', col: 11, row: 11, behind: true },
    { type: 'statue', col: 22, row: 8, behind: true },
    { type: 'bench', col: 20, row: 15, behind: true },
    { type: 'treeBig', col: 33, row: 15, behind: true },
    { type: 'signpost', col: 34, row: 15, behind: true, note: 'Подсказка: ты вошёл через 001. Следующая дверь — 002! Дверь 004 — обманка Dupe!' },
    { type: 'board', col: 7, row: 15, behind: true, note: 'Логика: толкни тяжёлый ящик [D] на каменную плиту, чтобы отключить шипы и открыть железные ворота!' }
  ],
  torches: [
    { col: 4, row: 13 }, { col: 13, row: 13 }, { col: 20, row: 7 },
    { col: 28, row: 13 }, { col: 39, row: 13 }
  ],
  wardrobes: [
    { col: 5, row: 15 }, { col: 32, row: 15 }
  ],
  crates: [
    { col: 9, row: 14 },
    { col: 22, row: 14 }
  ],
  plates: [
    { id: 'p1', col: 14, row: 15 }
  ],
  levers: [],
  gates: [
    { id: 'g1', col: 25, row: 13, heightTiles: 2, reqPlates: ['p1'] }
  ],
  spikes: [
    { id: 's1', col: 23, row: 15, widthTiles: 2, disableByPlate: 'p1' }
  ],
  chests: [
    { col: 27, row: 15, style: 3, loot: 'key' }
  ],
  keys: [],
  doors: [
    { col: 37, row: 15, code: '004', dupe: true },
    { col: 42, row: 15, code: '002', dupe: false }
  ],
  enemies: [
    { type: 'bone_watcher', col: 20, row: 15, minCol: 17, maxCol: 24 }
  ]
};

// ROOM 002: Склеп Глаз (3-Lever Code + Spike-Eye + Winged Eye + Rush + Dupe 005 vs 003)
DG.LEVELS[1] = {
  id: 2,
  roomCode: '002',
  nextCode: '003',
  title: 'Склеп Глаз',
  darkness: 0.56,
  keysRequired: 2,
  rushInterval: 19,
  screechEnabled: false,
  spawn: { col: 2, row: 14 },
  introToast: 'ДВЕРЬ 002: Разгадай шифр 3 рычагов (1-0-1), не смотри на Шипастый Глаз и прячься от Крылатого!',
  grid: [
    '################################################',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#..............................................#',
    '#........====.....====.........................#',
    '#...................................====.......#',
    '#.....===.............===......................#',
    '#...===...................=====................#',
    '#..............................................#',
    '################################################',
    '################################################'
  ],
  props: [
    { type: 'grave2', col: 3, row: 15, behind: true },
    { type: 'board', col: 6, row: 15, behind: true, note: 'Шифр шипов: Рычаг I = ВКЛ, II = ВЫКЛ, III = ВКЛ (код 1-0-1)!' },
    { type: 'runeStone', col: 18, row: 15, behind: true },
    { type: 'grave1', col: 28, row: 15, behind: true },
    { type: 'bench', col: 34, row: 15, behind: true },
    { type: 'statue', col: 38, row: 15, behind: true },
    { type: 'signpost', col: 40, row: 15, behind: true, note: 'Крылатый Глаз не видит, если присесть [S] и выключить фонарик [F]! Следующая дверь: 003.' }
  ],
  torches: [
    { col: 4, row: 13 }, { col: 14, row: 13 }, { col: 25, row: 13 },
    { col: 36, row: 13 }, { col: 44, row: 13 }
  ],
  wardrobes: [
    { col: 4, row: 15 }, { col: 23, row: 15 }, { col: 41, row: 15 }
  ],
  crates: [],
  plates: [],
  levers: [
    { id: 'L1', col: 9, row: 10, label: 'I', on: false },
    { id: 'L2', col: 13, row: 15, label: 'II', on: true },
    { id: 'L3', col: 18, row: 10, label: 'III', on: false }
  ],
  gates: [],
  spikes: [
    {
      id: 's_code', col: 19, row: 15, widthTiles: 3,
      codeLevers: { L1: true, L2: false, L3: true }
    }
  ],
  chests: [
    { col: 21, row: 15, style: 0, loot: 'key' }
  ],
  keys: [
    { col: 37, row: 14, gold: true }
  ],
  doors: [
    { col: 43, row: 15, code: '005', dupe: true },
    { col: 45, row: 15, code: '003', dupe: false }
  ],
  enemies: [
    { type: 'spike_eye', col: 28, row: 11 },
    { type: 'winged_eye', col: 35, row: 8, minCol: 30, maxCol: 42 }
  ]
};
