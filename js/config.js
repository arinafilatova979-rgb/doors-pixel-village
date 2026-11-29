window.DG = window.DG || {};

DG.CFG = {
  W: 960,
  H: 540,
  TILE: 32,
  GRAVITY: 1350,
  MAX_FALL: 720,
  PLAYER_SPEED: 210,
  CROUCH_SPEED: 100,
  JUMP_VEL: -545,
  CLIMB_SPEED: 165,
  COYOTE: 0.11,
  JUMP_BUF: 0.11,
  HIDE_MAX: 6.5,
  FLASH_RANGE: 230
};

// Exact tight crop coordinates from TX Village Props.png (1024x1024)
DG.PROPS = {
  crateBig:   { x: 42, y: 19, w: 45, h: 45 },
  crateSmall: { x: 127, y: 29, w: 35, h: 35 },
  barrel:     { x: 195, y: 29, w: 27, h: 35 },
  bench:      { x: 453, y: 89, w: 85, h: 39 },
  board:      { x: 189, y: 163, w: 95, h: 61 },
  brazier:    { x: 797, y: 33, w: 39, h: 31 },
  bush1:      { x: 348, y: 556, w: 65, h: 53 },
  campfire:   { x: 354, y: 265, w: 61, h: 23 },
  grave1:     { x: 447, y: 167, w: 34, h: 25 },
  grave2:     { x: 511, y: 145, w: 35, h: 47 },
  banner:     { x: 642, y: 226, w: 28, h: 59 },
  ladder:     { x: 320, y: 480, w: 32, h: 96 },
  lanternLit: { x: 969, y: 6, w: 13, h: 18 },
  lanternOff: { x: 1002, y: 6, w: 13, h: 18 },
  platformW:  { x: 513, y: 629, w: 126, h: 44 },
  runeStone:  { x: 161, y: 574, w: 31, h: 34 },
  scarecrow:  { x: 704, y: 230, w: 64, h: 90 },
  signpost:   { x: 376, y: 11, w: 71, h: 61 },
  spikeBall:  { x: 867, y: 99, w: 27, h: 27 },
  spikes:     { x: 799, y: 117, w: 33, h: 11 },
  statue:     { x: 703, y: 115, w: 45, h: 77 },
  stoneWall:  { x: 733, y: 629, w: 136, h: 43 },
  torchWall:  { x: 653, y: 37, w: 8, h: 24 },
  treeBig:    { x: 832, y: 447, w: 153, h: 162 },
  treeSmall:  { x: 693, y: 471, w: 120, h: 138 },
  well:       { x: 32, y: 165, w: 87, h: 91 }
};

DG.IMG_PATHS = {
  tiles:        'assets/village/TX Tileset Ground.png',
  props:        'assets/village/TX Village Props.png',
  chest:        'assets/village/TX Chest Animation.png',
  torchFlame:   'assets/village/TX FX Torch Flame.png',
  fxFlame:      'assets/village/TX FX Flame.png',
  player:       'assets/sprites/player.png',
  bone_watcher: 'assets/sprites/bone_watcher.png',
  ink_reaper:   'assets/sprites/ink_reaper.png',
  spike_eye:    'assets/sprites/spike_eye.png',
  star_stalker: 'assets/sprites/star_stalker.png',
  winged_eye:   'assets/sprites/winged_eye.png',
  doors_rush:   'assets/sprites/doors_rush.png',
  doors_seek:   'assets/sprites/doors_seek.png',
  doors_screech:'assets/sprites/doors_screech.png',
  doors_keys:   'assets/sprites/doors_keys.png'
};

DG.SPRITES = {
  player:        { fw: 32, fh: 48, frames: 5 },
  bone_watcher:  { fw: 48, fh: 64, frames: 2 },
  ink_reaper:    { fw: 48, fh: 64, frames: 2 },
  spike_eye:     { fw: 48, fh: 48, frames: 2 },
  star_stalker:  { fw: 40, fh: 72, frames: 2 },
  winged_eye:    { fw: 56, fh: 32, frames: 2 },
  doors_rush:    { fw: 48, fh: 48, frames: 2 },
  doors_seek:    { fw: 32, fh: 48, frames: 2 },
  doors_screech: { fw: 32, fh: 32, frames: 2 },
  doors_keys:    { fw: 24, fh: 24, frames: 2 }
};

DG.BESTIARY = [
  {
    key: 'bone_watcher', name: 'Костяной Страж (Фото 1)',
    tip: 'Сканирует комнату лучом глаза. Прячься за ящиками или приседай [S] в укрытии!'
  },
  {
    key: 'ink_reaper', name: 'Синий Жнец (Фото 2)',
    tip: 'Слышит бег и прыжки (как Figure). Крадись на [S] — он не услышит тебя!'
  },
  {
    key: 'spike_eye', name: 'Шипастый Глаз (Фото 3)',
    tip: 'Как Eyes из DOORS: НЕ СМОТРИ на него, когда глаз открыт! Проходи спиной или жди моргания.'
  },
  {
    key: 'star_stalker', name: 'Звёздный Сталкер (Фото 4)',
    tip: 'Преследует в темноте, но каменеет под лучом фонарика [F]!'
  },
  {
    key: 'winged_eye', name: 'Крылатый Глаз (Фото 5)',
    tip: 'Патрулирует сверху с конусом света. Присядь [S] и выключи фонарик [F], чтобы пройти незамеченным.'
  },
  {
    key: 'doors_rush', name: 'Rush (DOORS)',
    tip: 'Если замигали факелы и послышался гул — немедленно прячься в шкаф [E]!'
  },
  {
    key: 'doors_screech', name: 'Screech (DOORS)',
    tip: 'В темноте шепчет «Пссст!» за спиной. Быстро повернись к нему лицом!'
  },
  {
    key: 'doors_seek', name: 'Seek (DOORS)',
    tip: 'Появляется в финальном зале. Не останавливайся — беги к двери 005!'
  }
];
