export type LocationId = 'rave_hall' | 'harbor' | 'mainstage' | 'toilet' | 'outside';

export type VerbId = 'walk' | 'look' | 'pickup' | 'talk' | 'use' | 'give';

export type ItemId =
  | 'speen'
  | 'muntje'
  | 'cassette'
  | 'aansteker'
  | 'energiedrank'
  | 'sleutel'
  | 'flyer'
  | 'poeder'
  | 'nepmuntje';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type EndingId =
  | 'good_king_of_rave'
  | 'death_overdose'
  | 'death_shot'
  | 'death_stabbed';

export type SpeakerRole = 'player' | 'npc_yellow' | 'npc_pink' | 'narrator';

export interface FloatingLine {
  id: number;
  speaker: SpeakerRole;
  speakerName: string;
  text: string;
  /** Percentage anchor (0-100) inside the scene viewport */
  x: number;
  y: number;
}

export interface DialogueOption {
  id: string;
  label: string;
  requiresItem?: ItemId;
  requiresFlag?: keyof GameFlags;
  hideIfFlag?: keyof GameFlags;
}

export interface ActiveDialogue {
  npcId: 'red_gabber' | 'dealer' | 'girlfriend' | 'toilet_stranger';
  npcName: string;
  prompt: string;
  options: DialogueOption[];
}

export interface HotspotDef {
  id: string;
  name: string;
  location: LocationId;
  /** Bounds in % relative to cropped scene viewport */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Default action verb label shown when hovering with walk/default or custom override */
  customHoverLabel?: string;
  isExit?: boolean;
  exitDirection?: 'left' | 'right' | 'up';
  hideExitSign?: boolean;
  targetLocation?: LocationId;
  zIndex?: number;
  /** Only visible under certain state conditions */
  visibleWhen?: (state: GameState) => boolean;
}

export interface NpcProfile {
  id: 'red_gabber' | 'dealer' | 'girlfriend' | 'toilet_stranger';
  name: string;
  level: number;
  exp: number;
  maxExp: number;
  /** Optional portrait image source & normalized crop rect (0..1) */
  portrait?: {
    src: string;
    sx: number;
    sy: number;
    sw: number;
    sh: number;
  };
}

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
  description: string;
}

export interface EndingDef {
  id: EndingId;
  isVictory: boolean;
  codeTitle: string;
  headline: string;
  body: string;
  effectType: 'victory' | 'overdose' | 'gunshot' | 'stab';
}

export interface GameFlags {
  pickedUpFlyer: boolean;
  pickedUpFakeCoin: boolean;
  pickedUpRealCoin: boolean;
  gaveCoinToRedGabber: boolean;
  dealerRespected: boolean;
  boughtPowder: boolean;
  doseCount: number;
  usedPacifier: boolean;
  gaveTapeToGirlfriend: boolean;
  girlfriendReadyForToilet: boolean;
  toiletFinaleUnlocked: boolean;
  kissedGirlfriend: boolean;
  examinedToiletCoinHint: boolean;
  drankEnergySober: boolean;
}

export interface GameState {
  phase: GamePhase;
  location: LocationId;
  selectedVerb: VerbId;
  selectedItem: ItemId | null;
  inventory: ItemId[];
  exp: number;
  maxExp: number;
  level: number;
  actionsCount: number;
  flags: GameFlags;
  speechQueue: FloatingLine[];
  activeDialogue: ActiveDialogue | null;
  ending: EndingId | null;
  pendingDeathEffect: 'overdose' | 'gunshot' | 'stab' | null;
  visitedLocations: LocationId[];
  discoveredHints: string[];
  lastSoundCue: SoundCue | null;
  lineSeq: number;
}

export type SoundCue =
  | 'click'
  | 'pickup'
  | 'walk'
  | 'talk'
  | 'levelup'
  | 'error'
  | 'dose'
  | 'overdose'
  | 'gunshot'
  | 'stab'
  | 'victory';
