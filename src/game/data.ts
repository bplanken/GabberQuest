import type {
  EndingDef,
  EndingId,
  GameState,
  HotspotDef,
  ItemDef,
  ItemId,
  LocationId,
  NpcProfile,
  VerbId,
} from './types';

export const SCENE_ASSETS: Record<LocationId, string> = {
  rave_hall: './assets/aistudio/hal_a10caa93.jpeg',
  harbor: './assets/aistudio/haven_2cfa4c14.jpeg',
  mainstage: './assets/aistudio/dansvloer_9676025e.jpeg',
  toilet: './assets/aistudio/toiletten_8a9b479d.jpeg',
  outside: './assets/aistudio/einde_1b641919.jpeg',
};

export const SPLASH_ASSET = './src/assets/images/splash_no_logo_1797791271910.jpg';

export const PORTRAIT_SOURCE_ASSET =
  './assets/aistudio/hal_a10caa93.jpeg';

export const RICO_PORTRAIT_SOURCE_ASSET =
  './assets/aistudio/hal_a10caa93.jpeg';

export const NPC_PROFILES: Record<NpcProfile['id'], NpcProfile> = {
  red_gabber: {
    id: 'red_gabber',
    name: 'RICO',
    level: 1,
    exp: 120,
    maxExp: 500,
    portrait: {
      src: RICO_PORTRAIT_SOURCE_ASSET,
      sx: 0.727,
      sy: 0.029,
      sw: 0.077,
      sh: 0.112,
    },
  },
  dealer: {
    id: 'dealer',
    name: 'SJAKIE DE HOSSELAER',
    level: 3,
    exp: 380,
    maxExp: 500,
    portrait: {
      src: SCENE_ASSETS.harbor,
      sx: 0.724,
      sy: 0.020,
      sw: 0.083,
      sh: 0.114,
    },
  },
  girlfriend: {
    id: 'girlfriend',
    name: 'ANITA',
    level: 2,
    exp: 290,
    maxExp: 500,
    portrait: {
      src: SCENE_ASSETS.mainstage,
      sx: 0.724,
      sy: 0.020,
      sw: 0.083,
      sh: 0.114,
    },
  },
  toilet_stranger: {
    id: 'toilet_stranger',
    name: 'BOZE GABBER',
    level: 2,
    exp: 210,
    maxExp: 500,
  },
};

export function getLocationNpc(state: GameState): NpcProfile | null {
  switch (state.location) {
    case 'rave_hall':
      return state.flags.gaveCoinToRedGabber
        ? { ...NPC_PROFILES.red_gabber, level: 2, exp: 260 }
        : NPC_PROFILES.red_gabber;
    case 'harbor':
      return state.flags.boughtPowder
        ? { ...NPC_PROFILES.dealer, exp: 460 }
        : NPC_PROFILES.dealer;
    case 'mainstage':
      return state.flags.girlfriendReadyForToilet
        ? { ...NPC_PROFILES.girlfriend, level: 3, exp: 420 }
        : NPC_PROFILES.girlfriend;
    case 'toilet':
      return null;
    case 'outside':
      return { ...NPC_PROFILES.girlfriend, level: 3, exp: 450 };
  }
}

export interface SceneMeta {
  id: LocationId;
  title: string;
  subtitle: string;
  playerSpeechPos: { x: number; y: number };
  npcSpeechPos: { x: number; y: number };
}

export const SCENES: Record<LocationId, SceneMeta> = {
  rave_hall: {
    id: 'rave_hall',
    title: 'De Rave-hal',
    subtitle: 'Ingang & Muntjeskraam · 180 BPM',
    playerSpeechPos: { x: 33.5, y: 14.5 },
    npcSpeechPos: { x: 63.0, y: 17.5 },
  },
  harbor: {
    id: 'harbor',
    title: 'Haven van Rotterdam',
    subtitle: 'Schemering aan de Maas · Containerkade',
    playerSpeechPos: { x: 38.0, y: 17.0 },
    npcSpeechPos: { x: 66.0, y: 21.5 },
  },
  mainstage: {
    id: 'mainstage',
    title: 'Dansvloer',
    subtitle: 'Lasers, Rook & 195 BPM Hakken',
    playerSpeechPos: { x: 35.5, y: 15.5 },
    npcSpeechPos: { x: 65.5, y: 18.0 },
  },
  toilet: {
    id: 'toilet',
    title: 'Smerig Toilet',
    subtitle: 'Graffiti, Stickers & Pure Sfeer',
    playerSpeechPos: { x: 36.5, y: 17.0 },
    npcSpeechPos: { x: 66.5, y: 19.5 },
  },
  outside: {
    id: 'outside',
    title: 'Achter de Club',
    subtitle: 'Buiten in de frisse lucht · Stille Plek',
    playerSpeechPos: { x: 33.5, y: 15.0 },
    npcSpeechPos: { x: 65.5, y: 16.5 },
  },
};

export const VERBS: { id: VerbId; label: string; hoverPrefix: string; hotkey: string }[] = [
  { id: 'walk', label: 'LOOP NAAR', hoverPrefix: 'Loop naar', hotkey: '1' },
  { id: 'look', label: 'BEKIJK', hoverPrefix: 'Bekijk', hotkey: '2' },
  { id: 'pickup', label: 'PAK OP', hoverPrefix: 'Pak op', hotkey: '3' },
  { id: 'talk', label: 'PRAAT MET', hoverPrefix: 'Praat met', hotkey: '4' },
  { id: 'use', label: 'GEBRUIK', hoverPrefix: 'Gebruik', hotkey: '5' },
  { id: 'give', label: 'GEEF', hoverPrefix: 'Geef', hotkey: '6' },
];

export const ITEMS: Record<ItemId, ItemDef> = {
  speen: {
    id: 'speen',
    name: 'Gele Speen',
    shortName: 'Speen',
    description: 'Gele gabber-speen. Essentieel tegen tandenknarsen op 190 BPM.',
  },
  muntje: {
    id: 'muntje',
    name: 'Verloren Muntje',
    shortName: 'Muntje',
    description: 'Een glimmend echt Thunderdome-muntje. Rico bij de speakers mist deze heel erg.',
  },
  cassette: {
    id: 'cassette',
    name: 'Cassettebandje',
    shortName: 'Cassette',
    description: "Thunderdome '97 Mixtape. Kant A: 185 BPM. Kant B: burengerucht.",
  },
  aansteker: {
    id: 'aansteker',
    name: 'Aansteker',
    shortName: 'Aansteker',
    description: 'Goedkope plastic aansteker. Half leeg, net als mijn bankrekening.',
  },
  energiedrank: {
    id: 'energiedrank',
    name: 'Blikje Energiedrank',
    shortName: 'Energie',
    description: 'Ijskoud blikje energiedrank. Vloeibare hartkloppingen — pas op met mixen!',
  },
  sleutel: {
    id: 'sleutel',
    name: 'VIP Kluissleutel',
    shortName: 'Sleutel',
    description: 'Garderobesleutel van Rico aan een zwart krulkoord met een strak briefje van 50 gulden eraan.',
  },
  flyer: {
    id: 'flyer',
    name: 'Rave Flyer',
    shortName: 'Rave Flyer',
    description:
      "THUNDERDOME '97. Achterop gekrabbeld: 'Haven van Rotterdam, appelgroene Manta van Sjakie De Hosselaer. Respecteer de lak!'",
  },
  poeder: {
    id: 'poeder',
    name: 'Zakje Poeder',
    shortName: 'Spul',
    description: 'Het beste spul van Sjakie De Hosselaer. Gebruik met mate — NOOIT te veel of met energiedrank!',
  },
  nepmuntje: {
    id: 'nepmuntje',
    name: 'Nep-muntje',
    shortName: 'Nep-munt',
    description: 'Een zielig plastic kermismuntje. Alleen een blinde zou hierin trappen.',
  },
};

export const ENDINGS: Record<EndingId, EndingDef> = {
  good_king_of_rave: {
    id: 'good_king_of_rave',
    isVictory: true,
    codeTitle: 'GOED EINDE — ZELDZAAM',
    headline: 'Koning van de Rave',
    body: 'Je hebt het verloren muntje van Rico teruggebracht, de Opel Manta van Sjakie De Hosselaer met respect behandeld, precies de juiste dosis gepakt en de Thunderdome-dansvloer gesloopt. Buiten achter de club, onder de lasers en de Rotterdamse nachtlucht, heb je het hart van Anita veroverd. Hardcore will never die!',
    effectType: 'victory',
  },
  death_overdose: {
    id: 'death_overdose',
    isVictory: false,
    codeTitle: 'DOOD 1 — OVERDOSIS',
    headline: '300 BPM Hartstilstand',
    body: 'Je hartslag ging sneller dan een Thunderdome-remix. Zelfs de EHBO kon hier niet op hakken.',
    effectType: 'overdose',
  },
  death_shot: {
    id: 'death_shot',
    isVictory: false,
    codeTitle: 'DOOD 2 — NEERGESCHOTEN DOOR SJAKIE DE HOSSELAER',
    headline: 'Lood in je trainingspak',
    body: 'Je trainingspak is nu voorzien van extra ventilatiegaten. Les voor de volgende keer: blijf van de Manta af.',
    effectType: 'gunshot',
  },
  death_stabbed: {
    id: 'death_stabbed',
    isVictory: false,
    codeTitle: 'DOOD 3 — MESSTEKEN',
    headline: 'Verkeerde Gabber',
    body: 'Iemand vond jouw opmerking niet zo hardcore. Je ligt naast de muntjeskraam. Geen geld terug.',
    effectType: 'stab',
  },
};

export const HOTSPOTS: HotspotDef[] = [
  // ==================== 1. DE RAVE-HAL ====================
  {
    id: 'rave_flyer',
    name: 'Rave Flyer',
    location: 'rave_hall',
    x: 35.5,
    y: 77,
    width: 9,
    height: 11,
    customHoverLabel: 'Pak op: Rave Flyer',
    zIndex: 25,
    visibleWhen: (state) => !state.flags.pickedUpFlyer,
  },
  {
    id: 'red_gabber',
    name: 'Rico',
    location: 'rave_hall',
    x: 58,
    y: 27,
    width: 19,
    height: 69,
    zIndex: 22,
  },
  {
    id: 'rave_speakers',
    name: 'Speakers',
    location: 'rave_hall',
    x: 64,
    y: 15,
    width: 20,
    height: 16,
    zIndex: 15,
  },
  {
    id: 'muntjeskraam',
    name: 'Muntjeskraam',
    location: 'rave_hall',
    x: 84,
    y: 23,
    width: 15,
    height: 50,
    zIndex: 18,
  },
  {
    id: 'barrier_trash',
    name: 'Dranghek & blikjes',
    location: 'rave_hall',
    x: 0.5,
    y: 52,
    width: 17,
    height: 44,
    zIndex: 18,
  },
  {
    id: 'exit_to_mainstage',
    name: 'DANSVLOER',
    location: 'rave_hall',
    x: 36,
    y: 35,
    width: 22,
    height: 36,
    isExit: true,
    exitDirection: 'up',
    hideExitSign: true,
    targetLocation: 'mainstage',
    zIndex: 17,
  },
  {
    id: 'exit_to_harbor',
    name: 'HAVEN',
    location: 'rave_hall',
    x: 0.9,
    y: 33.1,
    width: 11.7,
    height: 6.8,
    isExit: true,
    exitDirection: 'left',
    targetLocation: 'harbor',
    zIndex: 26,
  },
  {
    id: 'exit_to_toilet',
    name: 'TOILETTEN',
    location: 'rave_hall',
    x: 83.4,
    y: 82.6,
    width: 15.4,
    height: 6.9,
    isExit: true,
    exitDirection: 'right',
    targetLocation: 'toilet',
    zIndex: 26,
  },

  // ==================== 2. HAVEN VAN ROTTERDAM ====================
  {
    id: 'dealer',
    name: 'Sjakie De Hosselaer',
    location: 'harbor',
    x: 46,
    y: 26,
    width: 17,
    height: 68,
    customHoverLabel: 'Praat met: Sjakie De Hosselaer',
    zIndex: 24,
  },
  {
    id: 'opel_manta',
    name: 'Appelgroene Opel Manta',
    location: 'harbor',
    x: 63,
    y: 45,
    width: 31,
    height: 41,
    zIndex: 20,
  },
  {
    id: 'harbor_cranes',
    name: 'Havenkranen & containers',
    location: 'harbor',
    x: 32,
    y: 16,
    width: 58,
    height: 24,
    zIndex: 10,
  },
  {
    id: 'harbor_bollard',
    name: 'Verroeste bolder',
    location: 'harbor',
    x: 5,
    y: 63,
    width: 16,
    height: 20,
    zIndex: 16,
  },
  {
    id: 'exit_harbor_to_rave',
    name: 'RAVE-HAL',
    location: 'harbor',
    x: 1.2,
    y: 32,
    width: 15.5,
    height: 12,
    isExit: true,
    exitDirection: 'left',
    targetLocation: 'rave_hall',
    zIndex: 26,
  },

  // ==================== 3. DANSVLOER ====================
  {
    id: 'girlfriend',
    name: 'Anita',
    location: 'mainstage',
    x: 52,
    y: 29,
    width: 20,
    height: 67,
    customHoverLabel: 'Dans met: Anita',
    zIndex: 24,
  },
  {
    id: 'thunderdome_banner',
    name: 'Thunderdome Dansvloer',
    location: 'mainstage',
    x: 26,
    y: 14,
    width: 48,
    height: 20,
    zIndex: 14,
  },
  {
    id: 'mainstage_crowd',
    name: 'Hakkende menigte',
    location: 'mainstage',
    x: 3,
    y: 38,
    width: 23,
    height: 44,
    zIndex: 15,
  },
  {
    id: 'exit_mainstage_to_rave',
    name: 'RAVE-HAL',
    location: 'mainstage',
    x: 82.5,
    y: 80,
    width: 16.5,
    height: 12,
    isExit: true,
    exitDirection: 'right',
    targetLocation: 'rave_hall',
    zIndex: 26,
  },

  // ==================== 4. SMERIG TOILET ====================
  {
    id: 'toilet_bowl',
    name: 'Smerige WC-pot',
    location: 'toilet',
    x: 42,
    y: 44,
    width: 24,
    height: 36,
    zIndex: 18,
  },
  {
    id: 'lost_coin',
    name: 'Verloren Muntje',
    location: 'toilet',
    x: 33.0,
    y: 81.8,
    width: 4.0,
    height: 4.5,
    customHoverLabel: 'Pak op: Verloren Muntje',
    zIndex: 26,
    visibleWhen: (state) => !state.flags.pickedUpRealCoin,
  },
  {
    id: 'toilet_graffiti',
    name: 'Graffiti (HARDCORE ROTTERDAM)',
    location: 'toilet',
    x: 34,
    y: 18,
    width: 34,
    height: 24,
    zIndex: 15,
  },
  {
    id: 'toilet_neighbor',
    name: 'Boze Gabber (hokje naast je)',
    location: 'toilet',
    x: 73,
    y: 24,
    width: 24,
    height: 64,
    zIndex: 20,
  },
  {
    id: 'exit_toilet_to_rave',
    name: 'RAVE-HAL',
    location: 'toilet',
    x: 1.5,
    y: 34,
    width: 16,
    height: 12,
    isExit: true,
    exitDirection: 'left',
    targetLocation: 'rave_hall',
    zIndex: 26,
  },

  // ==================== 5. ACHTER DE CLUB (FINALE MET ANITA) ====================
  {
    id: 'girlfriend_outside',
    name: 'Anita',
    location: 'outside',
    x: 33,
    y: 22,
    width: 36,
    height: 72,
    customHoverLabel: 'Kus: Anita',
    zIndex: 28,
  },
  {
    id: 'outside_club_door',
    name: 'Achterdeur Thunderdome',
    location: 'outside',
    x: 73,
    y: 28,
    width: 16,
    height: 44,
    zIndex: 15,
  },
];
