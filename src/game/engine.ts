import { ENDINGS, HOTSPOTS, ITEMS, SCENES, VERBS } from './data';
import type {
  ActiveDialogue,
  EndingId,
  FloatingLine,
  GameState,
  HotspotDef,
  ItemId,
  LocationId,
  SpeakerRole,
  SoundCue,
  VerbId,
} from './types';

export const STARTING_EXP = 120;
export const MAX_EXP = 500;

export function calculateLevel(exp: number): number {
  if (exp >= 480) return 4;
  if (exp >= 340) return 3;
  if (exp >= 220) return 2;
  return 1;
}

export function createInitialState(autostart = false): GameState {
  const initialLines: FloatingLine[] = [
    {
      id: 1,
      speaker: 'player',
      speakerName: 'Gabber',
      text: 'Yo, weet jij waar de garderobe is?',
      x: SCENES.rave_hall.playerSpeechPos.x,
      y: SCENES.rave_hall.playerSpeechPos.y,
    },
    {
      id: 2,
      speaker: 'npc_yellow',
      speakerName: 'Rico',
      text: 'Eerst m’n verloren muntje vinden, kale!',
      x: SCENES.rave_hall.npcSpeechPos.x,
      y: SCENES.rave_hall.npcSpeechPos.y,
    },
  ];

  return {
    phase: autostart ? 'playing' : 'title',
    location: 'rave_hall',
    selectedVerb: 'look',
    selectedItem: null,
    inventory: ['speen', 'cassette', 'aansteker', 'energiedrank'],
    exp: STARTING_EXP,
    maxExp: MAX_EXP,
    level: calculateLevel(STARTING_EXP),
    actionsCount: 0,
    flags: {
      pickedUpFlyer: false,
      pickedUpFakeCoin: false,
      pickedUpRealCoin: false,
      gaveCoinToRedGabber: false,
      dealerRespected: false,
      boughtPowder: false,
      doseCount: 0,
      usedPacifier: false,
      gaveTapeToGirlfriend: false,
      girlfriendReadyForToilet: false,
      toiletFinaleUnlocked: false,
      kissedGirlfriend: false,
      examinedToiletCoinHint: false,
      drankEnergySober: false,
    },
    speechQueue: initialLines,
    activeDialogue: null,
    ending: null,
    pendingDeathEffect: null,
    visitedLocations: ['rave_hall'],
    discoveredHints: [],
    lastSoundCue: null,
    lineSeq: 3,
  };
}

function makeLine(
  state: GameState,
  speaker: SpeakerRole,
  speakerName: string,
  text: string,
  customPos?: { x: number; y: number }
): { line: FloatingLine; nextSeq: number } {
  const scene = SCENES[state.location];
  const fallbackPos =
    speaker === 'player' ? scene.playerSpeechPos : scene.npcSpeechPos;
  return {
    line: {
      id: state.lineSeq,
      speaker,
      speakerName,
      text,
      x: customPos?.x ?? fallbackPos.x,
      y: customPos?.y ?? fallbackPos.y,
    },
    nextSeq: state.lineSeq + 1,
  };
}

function withSpeech(
  state: GameState,
  lines: Array<{
    speaker: SpeakerRole;
    speakerName: string;
    text: string;
    pos?: { x: number; y: number };
  }>,
  opts?: {
    expGain?: number;
    sound?: SoundCue;
    dialogue?: ActiveDialogue | null;
    clearItem?: boolean;
  }
): GameState {
  let seq = state.lineSeq;
  const built: FloatingLine[] = [];
  for (const item of lines) {
    const res = makeLine(
      { ...state, lineSeq: seq },
      item.speaker,
      item.speakerName,
      item.text,
      item.pos
    );
    built.push(res.line);
    seq = res.nextSeq;
  }

  const expGain = opts?.expGain ?? 0;
  const nextExp = Math.min(state.maxExp, state.exp + expGain);
  const nextLevel = calculateLevel(nextExp);
  const leveledUp = nextLevel > state.level;

  return {
    ...state,
    exp: nextExp,
    level: nextLevel,
    actionsCount: state.actionsCount + 1,
    speechQueue: built,
    activeDialogue: opts?.dialogue !== undefined ? opts.dialogue : null,
    selectedItem: opts?.clearItem ? null : state.selectedItem,
    lastSoundCue: leveledUp ? 'levelup' : opts?.sound ?? 'click',
    lineSeq: seq,
  };
}

function triggerEnding(
  state: GameState,
  endingId: EndingId,
  finalLines: Array<{
    speaker: SpeakerRole;
    speakerName: string;
    text: string;
  }>,
  expGain = 0
): GameState {
  const endingDef = ENDINGS[endingId];
  const withLines = withSpeech(state, finalLines, {
    expGain,
    sound:
      endingDef.effectType === 'victory'
        ? 'victory'
        : endingDef.effectType === 'overdose'
          ? 'overdose'
          : endingDef.effectType === 'gunshot'
            ? 'gunshot'
            : 'stab',
    dialogue: null,
    clearItem: true,
  });

  return {
    ...withLines,
    phase: 'gameover',
    ending: endingId,
    pendingDeathEffect:
      endingDef.effectType === 'victory' ? null : endingDef.effectType,
  };
}

export function getVisibleHotspots(state: GameState): HotspotDef[] {
  return HOTSPOTS.filter(
    (h) => h.location === state.location && (!h.visibleWhen || h.visibleWhen(state))
  );
}

export function getHoverActionLabel(
  state: GameState,
  hotspot: HotspotDef
): string {
  if (state.selectedItem) {
    const itemName = ITEMS[state.selectedItem].shortName;
    if (state.selectedVerb === 'give') {
      return `Geef ${itemName} aan: ${hotspot.name}`;
    }
    return `Gebruik ${itemName} op: ${hotspot.name}`;
  }

  if (hotspot.isExit) {
    return `Loop naar: ${hotspot.name}`;
  }

  if (hotspot.id === 'girlfriend_outside') {
    return 'Kus: Anita';
  }

  if (hotspot.id === 'girlfriend' && (state.selectedVerb === 'walk' || state.selectedVerb === 'use')) {
    return 'Dans met: Anita';
  }

  if (hotspot.id === 'rave_flyer' && state.selectedVerb === 'pickup') {
    return 'Pak op: Rave Flyer';
  }

  if (hotspot.id === 'dealer' && state.selectedVerb === 'talk') {
    return 'Praat met: Sjakie De Hosselaer';
  }

  if (hotspot.id === 'red_gabber' && state.selectedVerb === 'talk') {
    return 'Praat met: Rico';
  }

  const verbObj = VERBS.find((v) => v.id === state.selectedVerb) ?? VERBS[1];
  return `${verbObj.hoverPrefix}: ${hotspot.name}`;
}

export function selectVerb(state: GameState, verb: VerbId): GameState {
  return {
    ...state,
    selectedVerb: verb,
    selectedItem: verb === 'use' || verb === 'give' ? state.selectedItem : null,
    activeDialogue: null,
    lastSoundCue: 'click',
  };
}

export function travelTo(state: GameState, target: LocationId): GameState {
  if (state.location === target) {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Ik sta hier al, kale. Misschien iets minder hard hakken.',
      },
    ]);
  }

  const visited = state.visitedLocations.includes(target)
    ? state.visitedLocations
    : [...state.visitedLocations, target];

  const baseState: GameState = {
    ...state,
    location: target,
    visitedLocations: visited,
    activeDialogue: null,
    selectedItem: null,
  };

  const lines: Array<{ speaker: SpeakerRole; speakerName: string; text: string }> = [];

  if (target === 'rave_hall') {
    lines.push({
      speaker: 'player',
      speakerName: 'Gabber',
      text: state.flags.gaveCoinToRedGabber
        ? 'Lekker bezig met die jas weer, Rico!'
        : 'Yo, weet jij waar de garderobe is?',
    });
    lines.push({
      speaker: 'npc_yellow',
      speakerName: 'Rico',
      text: state.flags.gaveCoinToRedGabber
        ? 'Thanks voor het muntje, kale! Ga los!'
        : 'Eerst m’n verloren muntje vinden, kale!',
    });
  } else if (target === 'harbor') {
    lines.push({
      speaker: 'player',
      speakerName: 'Gabber',
      text: 'Heb je nog wat voor vanavond, Sjakie?',
    });
    lines.push({
      speaker: 'npc_yellow',
      speakerName: 'Sjakie De Hosselaer',
      text: 'Alleen het beste spul, maat. Blijf van m’n Manta af.',
    });
  } else if (target === 'mainstage') {
    lines.push({
      speaker: 'player',
      speakerName: 'Gabber',
      text: 'Lekker hakken, Anita!',
    });
    lines.push({
      speaker: 'npc_pink',
      speakerName: 'Anita',
      text: 'Hakkûh tot de lichten aangaan!',
    });
  } else if (target === 'toilet') {
    lines.push({
      speaker: 'player',
      speakerName: 'Gabber',
      text: 'Pfoe... die lucht hier is puur chemisch afval. Maar misschien ligt Rico’s muntje hier!',
    });
  } else if (target === 'outside') {
    lines.push({
      speaker: 'player',
      speakerName: 'Gabber',
      text: 'Je bent de mooiste gabberin van de hele zaal...',
    });
    lines.push({
      speaker: 'npc_pink',
      speakerName: 'Anita',
      text: 'Mmmm... lekker rustig hier buiten achter de club. Kus me nou maar, kale!',
    });
  }

  return withSpeech(baseState, lines, { sound: 'walk' });
}

function buildRedGabberDialogue(state: GameState): ActiveDialogue {
  const options: ActiveDialogue['options'] = [];
  if (!state.flags.gaveCoinToRedGabber) {
    options.push({
      id: 'rg_where_coin',
      label: 'Waar ben je dat muntje kwijtgeraakt dan, Rico?',
    });
    if (state.inventory.includes('muntje')) {
      options.push({
        id: 'rg_give_coin',
        label: 'Kijk eens Rico, ik heb je verloren muntje gevonden.',
      });
      options.push({
        id: 'rg_refuse_coin',
        label: 'Ik heb je muntje, maar ik hou ’m lekker zelf.',
      });
    }
    options.push({
      id: 'rg_insult',
      label: 'Zoek je stomme muntje zelf maar, sukkel!',
    });
  } else {
    options.push({
      id: 'rg_after_chat',
      label: 'Nog tips voor de rest van de nacht, Rico?',
    });
    options.push({
      id: 'rg_bye',
      label: 'Ik ga hakken, later!',
    });
  }

  return {
    npcId: 'red_gabber',
    npcName: 'Rico',
    prompt: state.flags.gaveCoinToRedGabber
      ? 'Eindelijk m’n jas weer terug! Wat kan ik voor je doen, maat?'
      : 'Eerst m’n verloren muntje vinden, kale! Zonder muntje geen jas, zonder jas geen stijl.',
    options,
  };
}

function buildDealerDialogue(state: GameState): ActiveDialogue {
  const options: ActiveDialogue['options'] = [];

  if (!state.flags.dealerRespected) {
    options.push({
      id: 'dl_compliment_manta',
      label: 'Strakke bak Sjakie, echte klassieker die appelgroene Opel Manta.',
    });
  }

  options.push({
    id: 'dl_insult_manta',
    label: 'Leuke kleur, appelgroen. Had je oma die over?',
  });

  if (!state.flags.boughtPowder) {
    if (state.inventory.includes('sleutel')) {
      options.push({
        id: 'dl_trade_key',
        label: 'Ik heb een VIP-kluissleutel met 50 gulden eraan. Deal, Sjakie?',
      });
    }
    if (state.inventory.includes('nepmuntje')) {
      options.push({
        id: 'dl_scam_fake_coin',
        label: 'Hier heb je een zeldzaam gouden muntje. Geef het spul maar.',
      });
    }
  }

  options.push({
    id: 'dl_leave',
    label: 'Rustig aan Sjakie, ik kijk wel uit voor je lak.',
  });

  return {
    npcId: 'dealer',
    npcName: 'Sjakie De Hosselaer',
    prompt:
      'Alleen het beste spul, maat. Vers uit de container. En kijk uit waar je staat, je ademt op m’n Manta.',
    options,
  };
}

function buildGirlfriendDialogue(state: GameState): ActiveDialogue {
  const options: ActiveDialogue['options'] = [
    {
      id: 'gf_dance',
      label: 'Kijk deze 190 BPM hak-moves eens, Anita!',
    },
  ];

  if (state.flags.girlfriendReadyForToilet) {
    options.unshift({
      id: 'gf_go_outside',
      label: 'Zullen we samen even naar buiten lopen, achter de club, Anita?',
    });
  }

  if (state.inventory.includes('cassette') && !state.flags.gaveTapeToGirlfriend) {
    options.push({
      id: 'gf_give_tape',
      label: "Ik heb een exclusieve Thunderdome '97 mixtape voor je!",
    });
  }

  options.push({
    id: 'gf_chill',
    label: 'Even bijkomen hoor, m’n kuiten staan in de fik.',
  });

  return {
    npcId: 'girlfriend',
    npcName: 'Anita',
    prompt: 'Hakkûh tot de lichten aangaan! Maar als je uit de maat stapt, ben ik weg.',
    options,
  };
}

function buildToiletStrangerDialogue(): ActiveDialogue {
  return {
    npcId: 'toilet_stranger',
    npcName: 'Boze Gabber',
    prompt: 'HEE! Wat klop je op m’n hokje, kale?! Ik ben hier bezig!',
    options: [
      {
        id: 'ts_sorry',
        label: 'Sorry maat, verkeerde deur! Hak ze straks.',
      },
      {
        id: 'ts_aggressive',
        label: 'Schiet eens op, droeftoeter, ik ram die deur eruit!',
      },
    ],
  };
}

function handleItemSelfUse(state: GameState, itemId: ItemId): GameState {
  if (itemId === 'poeder') {
    if (state.flags.doseCount >= 1) {
      return triggerEnding(
        {
          ...state,
          flags: { ...state.flags, doseCount: state.flags.doseCount + 1 },
        },
        'death_overdose',
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Nog een schepje erbij... WHOA... m’n hart slaat op 300 BPM!!',
          },
        ]
      );
    }

    return withSpeech(
      {
        ...state,
        flags: { ...state.flags, doseCount: 1 },
      },
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Kijk, precies een bescheiden puntje. M’n benen voelen als veren op 195 BPM! Absoluut niet méér nemen en niet mixen met energiedrank.',
        },
      ],
      { expGain: 75, sound: 'dose', clearItem: true }
    );
  }

  if (itemId === 'energiedrank') {
    if (state.flags.doseCount >= 1) {
      return triggerEnding(state, 'death_overdose', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Even wegspoelen met energiedrank... NEE! M’n hele borstkas trilt op 300 BPM!!',
        },
      ]);
    }
    return withSpeech(
      {
        ...state,
        flags: { ...state.flags, drankEnergySober: true },
      },
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Slokje ijskoude energiedrank. Lekker, maar ik bewaar de rest—dit mixen met zwaar spul zou levensgevaarlijk zijn.',
        },
      ],
      { expGain: 15, sound: 'click', clearItem: true }
    );
  }

  if (itemId === 'speen') {
    const already = state.flags.usedPacifier;
    return withSpeech(
      {
        ...state,
        flags: { ...state.flags, usedPacifier: true },
      },
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: already
            ? 'Speen zit al strak in de bek. Maximale jaren ’90 gabber-stijl.'
            : 'Hoppa, gele speen in. Kaken beschermd en direct 400% meer rave-uitstraling.',
        },
      ],
      { expGain: already ? 0 : 40, sound: 'pickup', clearItem: true }
    );
  }

  if (itemId === 'flyer') {
    const hint = 'Haven van Rotterdam: handel respectvol met de dealer bij de appelgroene Manta.';
    const hints = state.discoveredHints.includes(hint)
      ? state.discoveredHints
      : [...state.discoveredHints, hint];
    return withSpeech(
      { ...state, discoveredHints: hints },
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: "Op de achterkant van de flyer staat: 'Haven van Rotterdam, appelgroene Opel Manta. Alleen serieus spul of geld. Raak z’n lak niet aan!'",
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  if (itemId === 'cassette') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: "Mijn originele Thunderdome '97 cassettebandje. Misschien wordt een echte gabberin op de dansvloer hier heel blij van.",
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  if (itemId === 'aansteker') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Klik-klik. Een klein vlammetje. Handig in het donker, maar niet bij een appelgroene Opel Manta gebruiken.',
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  if (itemId === 'muntje') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Een echt muntje! Die gabber in het rode trainingspak bij de speakers zocht precies deze.',
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  if (itemId === 'sleutel') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Een VIP-garderobesleutel met 50 gulden eraan. Daar kun je in de haven serieuze zaken mee doen.',
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  return withSpeech(
    state,
    [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Een nep kermismuntje van plastic. Als ik hier iemand mee probeer op te lichten, loopt dat slecht af.',
      },
    ],
    { sound: 'click', clearItem: true }
  );
}

export function clickInventoryItem(state: GameState, itemId: ItemId): GameState {
  // Combining two items in inventory!
  if (state.selectedItem && state.selectedItem !== itemId) {
    const pair = [state.selectedItem, itemId];
    if (pair.includes('poeder') && pair.includes('energiedrank')) {
      return triggerEnding(state, 'death_overdose', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Ik gooi het poeder rechtstreeks in het blikje energiedrank en tik ’m achterover... OEI... 300 BPM!!',
        },
      ]);
    }

    if (pair.includes('aansteker') && pair.includes('flyer')) {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Ik ga m’n mooie Rave Flyer echt niet in de fik steken, straks vergeet ik waar de afterparty is.',
          },
        ],
        { sound: 'error', clearItem: true }
      );
    }

    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: `Ik zie niet echt hoe ${ITEMS[state.selectedItem].shortName} en ${ITEMS[itemId].shortName} samen een beter feestje maken.`,
        },
      ],
      { sound: 'error', clearItem: true }
    );
  }

  if (state.selectedVerb === 'look') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: ITEMS[itemId].description,
        },
      ],
      { sound: 'click', clearItem: true }
    );
  }

  if (state.selectedVerb === 'use') {
    // Clicking an item with GEBRUIK either uses self-usable items directly on second click or selects it
    if (state.selectedItem === itemId) {
      return handleItemSelfUse(state, itemId);
    }
    // Directly activate immediate self-consumables if clicked with GEBRUIK? Let's make
    // Poeder / Energiedrank / Speen selectable first OR usable directly?
    // Even clearer UX: if already selected -> use on self; for Speen/Poeder/Energiedrank, clicking once when in 'use' triggers a prompt OR uses immediately!
    // Wait: what if player wants to combine Poeder + Energiedrank, OR use Poeder on self?
    // Solution: selecting an item highlights it AND shows a quick "[Gebruik zelf]" / clicking it a second time uses it on self!
    // AND even better for intuitive gameplay: if verb is 'use' and item is 'poeder' or 'speen' or 'energiedrank' and player clicks it AGAIN, it uses on self; clicking another item combines them!
    // Wait: let's also allow clicking 'use' on 'poeder' / 'speen' in Toilet or Mainstage to work seamlessly, AND clicking an item twice with GEBRUIK uses it immediately.
    return {
      ...state,
      selectedItem: itemId,
      lastSoundCue: 'click',
      speechQueue: [
        makeLine(
          state,
          'player',
          'Gabber',
          itemId === 'poeder'
            ? 'Zakje Poeder geselecteerd. Klik nogmaals op het zakje om een bescheiden dosis te nemen, of klik op een ander item.'
            : itemId === 'speen'
              ? 'Speen geselecteerd. Klik nogmaals op de speen om ’m in te doen, of gebruik op iemand.'
              : itemId === 'energiedrank'
                ? 'Blikje Energiedrank geselecteerd. Klik nogmaals om te drinken, of klik op iets in de scène.'
                : `${ITEMS[itemId].name} geselecteerd. Klik op een doelwit in de scène (of klik nogmaals om zelf te gebruiken).`
        ).line,
      ],
      lineSeq: state.lineSeq + 1,
    };
  }

  if (state.selectedVerb === 'give') {
    return {
      ...state,
      selectedItem: state.selectedItem === itemId ? null : itemId,
      lastSoundCue: 'click',
      speechQueue:
        state.selectedItem === itemId
          ? state.speechQueue
          : [
              makeLine(
                state,
                'player',
                'Gabber',
                `Aan wie wil ik ${ITEMS[itemId].name} geven?`
              ).line,
            ],
      lineSeq: state.lineSeq + 1,
    };
  }

  // Clicking an inventory item with any other verb (walk/pickup/talk) inspects it and selects it for GEBRUIK
  return {
    ...withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: ITEMS[itemId].description,
        },
      ],
      { sound: 'click' }
    ),
    selectedVerb: 'use',
    selectedItem: itemId,
  };
}

function giveOrUseItemOnHotspot(
  state: GameState,
  hotspot: HotspotDef,
  itemId: ItemId
): GameState {
  // === RODE GABBER ===
  if (hotspot.id === 'red_gabber') {
    if (itemId === 'muntje') {
      const nextInv = state.inventory.filter((i) => i !== 'muntje');
      if (!nextInv.includes('sleutel')) nextInv.push('sleutel');
      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: { ...state.flags, gaveCoinToRedGabber: true },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Alsjeblieft maat, je verloren muntje. Gevonden bij de plee.',
          },
          {
            speaker: 'npc_yellow',
            speakerName: 'Rico',
            text: 'Held! Eindelijk m’n jas terug! Hier, pak mijn VIP-kluissleutel met 50 gulden eraan. Doe er wat moois mee in de haven!',
          },
        ],
        { expGain: 100, sound: 'pickup', clearItem: true }
      );
    }

    if (itemId === 'nepmuntje') {
      return triggerEnding(state, 'death_stabbed', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Hier is je muntje weer, maat.',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Rico',
          text: 'Dit is een plastic kermismuntje, gek! Maak je een grapje over m’n jas?!',
        },
      ]);
    }

    if (itemId === 'speen') {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Hij heeft al een enorme gele speen om z’n nek hangen. Dat zou dubbelop zijn.',
          },
        ],
        { sound: 'error', clearItem: true }
      );
    }
  }

  // === DEALER ===
  if (hotspot.id === 'dealer') {
    if (itemId === 'speen') {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Ik ga m’n speen echt niet aan die dealer geven.',
          },
        ],
        { sound: 'error', clearItem: true }
      );
    }

    if (itemId === 'nepmuntje') {
      return triggerEnding(state, 'death_shot', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Hier, een antiek muntje voor het beste spul.',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Sjakie De Hosselaer',
          text: 'Probeer je mij nou op te lichten met een kermismuntje?! Verkeerde keuze, pik.',
        },
      ]);
    }

    if (itemId === 'sleutel') {
      if (state.flags.boughtPowder) {
        return withSpeech(
          state,
          [
            {
              speaker: 'npc_yellow',
              speakerName: 'Sjakie De Hosselaer',
              text: 'Je hebt je spul al, maat. En gebruik het met mate, ik wil geen ambulance bij m’n Manta.',
            },
          ],
          { sound: 'talk', clearItem: true }
        );
      }

      const nextInv = state.inventory.filter((i) => i !== 'sleutel');
      if (!nextInv.includes('poeder')) nextInv.push('poeder');

      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: { ...state.flags, boughtPowder: true, dealerRespected: true },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Hier, een VIP-kluissleutel met een strak briefje van vijftig. Mooie Manta trouwens.',
          },
          {
            speaker: 'npc_yellow',
            speakerName: 'Sjakie De Hosselaer',
            text: 'Kijk, jij snapt hoe het werkt. Hier heb je het beste spul uit de container. Neem een klein beetje—niet te gulzig en niet mixen met energiedrank.',
          },
        ],
        { expGain: 100, sound: 'pickup', clearItem: true }
      );
    }

    if (itemId === 'muntje') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_yellow',
            speakerName: 'Sjakie De Hosselaer',
            text: 'Wat moet ik met één enkel drankmuntje, kale? Kom terug met echt geld of iets met waarde.',
          },
        ],
        { sound: 'talk', clearItem: true }
      );
    }
  }

  // === OPEL MANTA ===
  if (hotspot.id === 'opel_manta') {
    if (itemId === 'aansteker' || itemId === 'sleutel') {
      return triggerEnding(state, 'death_shot', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Even kijken of die appelgroene lak een beetje krasvast is...',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Sjakie De Hosselaer',
          text: 'MIJN MANTA!! Niemand krast op mijn appelgroene Manta!',
        },
      ]);
    }
  }

  // === VRIENDIN (MAINSTAGE) ===
  if (hotspot.id === 'girlfriend') {
    if (itemId === 'cassette') {
      const nextInv = state.inventory.filter((i) => i !== 'cassette');
      const ready = state.flags.doseCount === 1;
      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: {
            ...state.flags,
            gaveTapeToGirlfriend: true,
            girlfriendReadyForToilet: ready || state.flags.girlfriendReadyForToilet,
          },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: "Voor jou, schatje: mijn originele Thunderdome '97 mixtape.",
          },
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: ready
              ? "THUNDERDOME '97?! En je hakt ook nog eens strakker dan iedereen hier! Zullen we samen even naar buiten glippen, achter de club?"
              : "THUNDERDOME '97?! Vet! Nou nog een beetje meer energie op de vloer, dan praten we verder!",
          },
        ],
        { expGain: 60, sound: 'pickup', clearItem: true }
      );
    }

    if (itemId === 'poeder') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Nee joh, ik ga al hard op de bass. Neem zelf maar een klein beetje, kale—maar overdrijf niet!',
          },
        ],
        { sound: 'talk', clearItem: true }
      );
    }

    if (itemId === 'speen') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Schattig, maar ik heb er zelf al een om m’n nek! Doe ’m lekker zelf in.',
          },
        ],
        { sound: 'talk', clearItem: true }
      );
    }
  }

  // === TOILET + POEDER / ENERGIEDRANK ===
  if (hotspot.id === 'toilet_bowl') {
    if (itemId === 'poeder') {
      return handleItemSelfUse(state, 'poeder');
    }
    if (itemId === 'energiedrank') {
      return handleItemSelfUse(state, 'energiedrank');
    }
  }

  // Default humorous rejection
  return withSpeech(
    state,
    [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: `Ik denk niet dat ${ITEMS[itemId].shortName} gebruiken op ${hotspot.name} veel uithaalt. Typisch weer zo’n 3 uur ’s nachts idee.`,
      },
    ],
    { sound: 'error', clearItem: true }
  );
}

export function interactWithHotspot(state: GameState, hotspotId: string): GameState {
  const hotspot = HOTSPOTS.find(
    (h) => h.id === hotspotId && h.location === state.location
  );
  if (!hotspot) return state;

  // 1. If an inventory item is active, handle item + hotspot interaction
  if (state.selectedItem) {
    return giveOrUseItemOnHotspot(state, hotspot, state.selectedItem);
  }

  // 2. Exit hotspots always travel immediately when clicked
  if (hotspot.isExit && hotspot.targetLocation) {
    return travelTo(state, hotspot.targetLocation);
  }

  // 3. Finale Outdoor Kiss Hotspot (Achter de Club)!
  if (hotspot.id === 'girlfriend_outside') {
    return triggerEnding(
      {
        ...state,
        flags: { ...state.flags, kissedGirlfriend: true },
      },
      'good_king_of_rave',
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Je bent de mooiste gabberin van de hele zaal...',
        },
        {
          speaker: 'npc_pink',
          speakerName: 'Anita',
          text: 'Mmmm... kus me nou maar, kale! Geen vieze wc’s, gewoon wij twee onder de lasers.',
        },
      ],
      120
    );
  }

  const verb = state.selectedVerb;

  // ==================== DE RAVE-HAL HOTSPOTS ====================
  if (hotspot.id === 'rave_flyer') {
    if (verb === 'pickup' || verb === 'use') {
      const nextInv = state.inventory.includes('flyer')
        ? state.inventory
        : [...state.inventory, 'flyer' as ItemId];
      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: { ...state.flags, pickedUpFlyer: true },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: "Hebbes! Een Rave Flyer. Achterop staat gekrabbeld: 'Haven van Rotterdam, appelgroene Manta. Geen grappen over de kleur.'",
          },
        ],
        { expGain: 40, sound: 'pickup' }
      );
    }
    if (verb === 'look') {
      return withSpeech(state, [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: "Een verfomfaaide Thunderdome '97 Rave Flyer op de betonnen vloer. Er staat iets op de achterkant geschreven.",
        },
      ]);
    }
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Tegen een flyer praten? Zo ver ben ik vanavond gelukkig nog niet.',
        },
      ],
      { sound: 'error' }
    );
  }

  if (hotspot.id === 'red_gabber') {
    if (verb === 'talk' || verb === 'walk') {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: state.flags.gaveCoinToRedGabber
              ? 'Lekker bezig met die jas weer, maat!'
              : 'Yo, weet jij waar de garderobe is?',
          },
          {
            speaker: 'npc_yellow',
            speakerName: 'Rico',
            text: state.flags.gaveCoinToRedGabber
              ? 'Thanks voor het muntje, kale! Ga even in de haven kijken als je nog energie nodig hebt.'
              : 'Eerst m’n verloren muntje vinden, kale! Zonder muntje geen jas, zonder jas geen stijl.',
          },
        ],
        { sound: 'talk', dialogue: buildRedGabberDialogue(state) }
      );
    }
    if (verb === 'pickup') {
      return triggerEnding(state, 'death_stabbed', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Mooie speen heb je daar, laat mij die even lenen...',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Rico',
          text: 'BLIJF VAN M’N SPEEN AF, GEK!!',
        },
      ]);
    }
    if (verb === 'look') {
      return withSpeech(state, [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Rood trainingspak, enorme gele speen om z’n nek, korte lont. Leunt nonchalant tegen de speakers alsof hij doof is.',
        },
      ]);
    }
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Kies eerst een item uit je inventory als je iets wilt geven of gebruiken.',
        },
      ],
      { sound: 'error' }
    );
  }

  if (hotspot.id === 'rave_speakers') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text:
          verb === 'look'
            ? 'Torenhoge speakers die 185 BPM rechtstreeks door m’n nieren pompen. Oordopjes? Die zijn voor mietjes (zeg ik nu, over tien jaar hoor ik alleen piep).'
            : 'Ik blijf maar even van de speakers af, ze trillen al bijna van het podium.',
      },
    ]);
  }

  if (hotspot.id === 'muntjeskraam') {
    if (verb === 'talk') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_yellow',
            speakerName: 'Muntjesverkoper',
            text: 'Muntjes op! En als je vriend z’n muntje kwijt is, kijk maar in dat smerige toilet!',
          },
        ],
        { sound: 'talk' }
      );
    }
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'De muntjeskraam. Een lange rij zwetende trainingspakken. Zonder echt muntje kom je nergens.',
      },
    ]);
  }

  if (hotspot.id === 'barrier_trash') {
    if (verb === 'pickup') {
      if (state.flags.pickedUpFakeCoin) {
        return withSpeech(state, [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Verder alleen nog platgetrapte bekers en lauwe bierresten.',
          },
        ]);
      }
      const nextInv = [...state.inventory, 'nepmuntje' as ItemId];
      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: { ...state.flags, pickedUpFakeCoin: true },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Kijk, een muntje tussen de blikjes! Oh wacht... hij is van licht plastic. Een nep kermismuntje.',
          },
        ],
        { expGain: 20, sound: 'pickup' }
      );
    }
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Een stalen dranghek en een berg lege blikjes. Er glimt iets lichtgewicht tussen het vuil.',
      },
    ]);
  }

  // ==================== HAVEN VAN ROTTERDAM HOTSPOTS ====================
  if (hotspot.id === 'dealer') {
    if (verb === 'talk' || verb === 'walk') {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Heb je nog wat voor vanavond?',
          },
          {
            speaker: 'npc_yellow',
            speakerName: 'Sjakie De Hosselaer',
            text: 'Alleen het beste spul, maat. Vers uit de container. En kijk uit waar je staat, je ademt op m’n Manta.',
          },
        ],
        { sound: 'talk', dialogue: buildDealerDialogue(state) }
      );
    }
    if (verb === 'pickup') {
      return triggerEnding(state, 'death_shot', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Even snel in z’n bomberjack graaien...',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Sjakie De Hosselaer',
          text: 'Foute beweging, kale. Niemand rolt mij op m’n eigen kade.',
        },
      ]);
    }
    if (verb === 'look') {
      return withSpeech(state, [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Zwart bomberjack, gouden ketting en de uitstraling van iemand die z’n appelgroene Opel Manta liever ziet dan z’n eigen moeder.',
        },
      ]);
    }
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Kies eerst een item uit je inventory als je zaken wilt doen met de dealer.',
        },
      ],
      { sound: 'error' }
    );
  }

  if (hotspot.id === 'opel_manta') {
    if (verb === 'pickup' || verb === 'use') {
      return triggerEnding(state, 'death_shot', [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Die sleutels zitten nog in het contact van de Manta! Even proberen...',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Sjakie De Hosselaer',
          text: 'AFBLIJVEN VAN M’N OPEL MANTA!!',
        },
      ]);
    }
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Een appelgroene Opel Manta. Strak in de lak, nul deuken. De dealer kijkt me nu al dodelijk aan omdat ik ernaar wijs.',
      },
    ]);
  }

  if (hotspot.id === 'harbor_cranes') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'De Rotterdamse haven in de schemering. Kranen, containers en grijze wolken. Mooier wordt het leven niet.',
      },
    ]);
  }

  if (hotspot.id === 'harbor_bollard') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Een loeizware verroeste bolder. Die krijg ik zelfs met drie blikjes energiedrank niet in m’n heuptasje.',
      },
    ]);
  }

  // ==================== THUNDERDOME MAINSTAGE HOTSPOTS ====================
  if (hotspot.id === 'girlfriend') {
    if (verb === 'talk' || verb === 'walk' || verb === 'use') {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Lekker hakken, schatje!',
          },
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Hakkûh tot de lichten aangaan! Maar als je uit de maat stapt, ben ik weg.',
          },
        ],
        { sound: 'talk', dialogue: buildGirlfriendDialogue(state) }
      );
    }
    if (verb === 'look') {
      return withSpeech(state, [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Opgeschoren zijkanten, strakke staart, roze-zwart trainingspak, ronde zonnebril. Ze hakt iedereen de zaal uit.',
        },
      ]);
    }
    if (verb === 'pickup') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Ho eens even, kale! Eerst laten zien dat je kan hakken voordat je me optilt!',
          },
        ],
        { sound: 'error' }
      );
    }
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Selecteer eerst een item uit je inventory als je haar iets wilt geven.',
        },
      ],
      { sound: 'error' }
    );
  }

  if (hotspot.id === 'thunderdome_banner') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'De gigantische Thunderdome-banner met de tovenaar. Groene en blauwe lasers schieten door de hele hal!',
      },
    ]);
  }

  if (hotspot.id === 'mainstage_crowd') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Duizenden gabbers die tegelijk op de maat hakken. De vloer golft gewoon onder m’n Air Max.',
      },
    ]);
  }

  // ==================== SMERIG TOILET HOTSPOTS ====================
  if (hotspot.id === 'lost_coin') {
    if (verb === 'pickup' || verb === 'use') {
      const nextInv = state.inventory.includes('muntje')
        ? state.inventory
        : [...state.inventory, 'muntje' as ItemId];
      return withSpeech(
        {
          ...state,
          inventory: nextInv,
          flags: { ...state.flags, pickedUpRealCoin: true },
        },
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Bingo! Een echt, zwaar Thunderdome-muntje tussen de tegels! Even afvegen aan m’n trainingspak...',
          },
        ],
        { expGain: 60, sound: 'pickup' }
      );
    }
    return withSpeech(
      {
        ...state,
        flags: { ...state.flags, examinedToiletCoinHint: true },
      },
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Wacht eens... tussen het vuil naast de pot glinstert een echt zilverkleurig muntje!',
        },
      ]
    );
  }

  if (hotspot.id === 'toilet_bowl') {
    if (verb === 'look') {
      return withSpeech(state, [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: state.flags.pickedUpRealCoin
            ? 'Een wc-pot waar zelfs chloor bang voor is. Gelukkig heb ik het muntje al.'
            : 'Een walgelijke wc-pot. Kijk! Links naast de voet op de vloer glinstert iets van metaal!',
        },
      ]);
    }
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'No way dat ik mijn handen in die pot steek. Mijn Air Max hebben al trauma genoeg.',
        },
      ],
      { sound: 'error' }
    );
  }

  if (hotspot.id === 'toilet_graffiti') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: "Muur vol kunst: 'HARDCORE', 'ROTTERDAM', 'HAKKÛH' en 'THUNDERDOME '97'. Cultureel erfgoed dit.",
      },
    ]);
  }

  if (hotspot.id === 'outside_club_door') {
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'De stalen achterdeur van Thunderdome. Zelfs hier buiten dreunt de 190 BPM bass nog door de bakstenen.',
      },
    ]);
  }

  if (hotspot.id === 'toilet_neighbor') {
    if (verb === 'talk' || verb === 'use') {
      return withSpeech(
        state,
        [
          {
            speaker: 'npc_yellow',
            speakerName: 'Boze Gabber',
            text: 'HEE! Wat klop je op m’n hokje, kale?! Ik ben hier bezig!',
          },
        ],
        { sound: 'talk', dialogue: buildToiletStrangerDialogue() }
      );
    }
    return withSpeech(state, [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'De deur van het hokje ernaast zit op slot. Er komt een hoop gesnuif en gemopper vandaan.',
      },
    ]);
  }

  return withSpeech(state, [
    {
      speaker: 'player',
      speakerName: 'Gabber',
      text: `Niks bijzonders aan ${hotspot.name}.`,
    },
  ]);
}

export function selectDialogueOption(
  state: GameState,
  optionId: string
): GameState {
  // === RED GABBER OPTIONS ===
  if (optionId === 'rg_where_coin') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Waar ben je dat muntje kwijtgeraakt dan?',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Rico',
          text: 'Ik denk op dat smerige toilet rechts achterin! Het stonk daar zo hard dat ik snel weer wegrende.',
        },
      ],
      { expGain: 20, sound: 'talk', dialogue: null }
    );
  }

  if (optionId === 'rg_give_coin') {
    const hotspot = HOTSPOTS.find((h) => h.id === 'red_gabber')!;
    return giveOrUseItemOnHotspot(state, hotspot, 'muntje');
  }

  if (optionId === 'rg_refuse_coin' || optionId === 'rg_insult') {
    return triggerEnding(state, 'death_stabbed', [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text:
          optionId === 'rg_refuse_coin'
            ? 'Ik heb je muntje, maar ik hou ’m lekker zelf.'
            : 'Zoek je stomme muntje zelf maar, sukkel!',
      },
      {
        speaker: 'npc_yellow',
        speakerName: 'Rico',
        text: 'Grote bek voor iemand zonder jas, kale. Kijk eens wat ik in m’n zak heb!',
      },
    ]);
  }

  if (optionId === 'rg_after_chat') {
    return withSpeech(
      state,
      [
        {
          speaker: 'npc_yellow',
          speakerName: 'Rico',
          text: 'Ga met die VIP-sleutel naar de Haven van Rotterdam. En doe normaal tegen die dealer z’n Opel Manta!',
        },
      ],
      { sound: 'talk', dialogue: null }
    );
  }

  if (optionId === 'rg_bye') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Later maat, hak ze!',
        },
      ],
      { sound: 'click', dialogue: null }
    );
  }

  // === DEALER OPTIONS ===
  if (optionId === 'dl_compliment_manta') {
    const nextState = {
      ...state,
      flags: { ...state.flags, dealerRespected: true },
    };
    return withSpeech(
      nextState,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Strakke bak man, echte klassieker die appelgroene Opel Manta.',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Sjakie De Hosselaer',
          text: 'Eindelijk een gabber met verstand van zaken! Heb je iets met echte waarde? Dan regelen we het meteen.',
        },
      ],
      {
        expGain: state.flags.dealerRespected ? 0 : 45,
        sound: 'talk',
        dialogue: buildDealerDialogue(nextState),
      }
    );
  }

  if (optionId === 'dl_insult_manta') {
    return triggerEnding(state, 'death_shot', [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Leuke kleur, appelgroen. Had je oma die over?',
      },
      {
        speaker: 'npc_yellow',
        speakerName: 'Sjakie De Hosselaer',
        text: 'Verkeerde antwoord, pik.',
      },
    ]);
  }

  if (optionId === 'dl_trade_key') {
    const hotspot = HOTSPOTS.find((h) => h.id === 'dealer')!;
    return giveOrUseItemOnHotspot(state, hotspot, 'sleutel');
  }

  if (optionId === 'dl_scam_fake_coin') {
    const hotspot = HOTSPOTS.find((h) => h.id === 'dealer')!;
    return giveOrUseItemOnHotspot(state, hotspot, 'nepmuntje');
  }

  if (optionId === 'dl_leave') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Ik hou m’n adem wel in bij je Manta. Spreek je zo.',
        },
      ],
      { sound: 'click', dialogue: null }
    );
  }

  // === GIRLFRIEND OPTIONS ===
  if (optionId === 'gf_give_tape') {
    const hotspot = HOTSPOTS.find((h) => h.id === 'girlfriend')!;
    return giveOrUseItemOnHotspot(state, hotspot, 'cassette');
  }

  if (optionId === 'gf_dance') {
    if (state.flags.doseCount === 0) {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'Check dit voetenwerk dan!',
          },
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Haha, je hakt als m’n oom op een bruiloft! Ga eerst maar even wat energie regelen in de haven, kale.',
          },
        ],
        { sound: 'talk', dialogue: null }
      );
    }

    if (!state.flags.usedPacifier && !state.flags.gaveTapeToGirlfriend) {
      return withSpeech(
        state,
        [
          {
            speaker: 'player',
            speakerName: 'Gabber',
            text: 'En? Zit ik een beetje op de beat?!',
          },
          {
            speaker: 'npc_pink',
            speakerName: 'Anita',
            text: 'Wauw, je hebt het ritme echt te pakken! Doe je speen nog even in of geef me een vette cassette, dan ben ik helemaal verkocht!',
          },
        ],
        { expGain: 30, sound: 'talk', dialogue: null }
      );
    }

    const updatedState: GameState = {
      ...state,
      flags: { ...state.flags, girlfriendReadyForToilet: true },
    };

    return withSpeech(
      updatedState,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: '195 BPM, loepzuiver op de maat, witte Air Max in vuur en vlam!',
        },
        {
          speaker: 'npc_pink',
          speakerName: 'Anita',
          text: 'Oef, jij bent echt de koning van deze dansvloer! Zullen we even... naar buiten lopen, achter de club? Weg van de drukte?',
        },
      ],
      {
        expGain: state.flags.girlfriendReadyForToilet ? 0 : 75,
        sound: 'levelup',
        dialogue: buildGirlfriendDialogue(updatedState),
      }
    );
  }

  if (optionId === 'gf_go_outside') {
    const unlockedState: GameState = {
      ...state,
      flags: { ...state.flags, toiletFinaleUnlocked: true },
    };
    return travelTo(unlockedState, 'outside');
  }

  if (optionId === 'gf_chill') {
    return withSpeech(
      state,
      [
        {
          speaker: 'npc_pink',
          speakerName: 'Anita',
          text: 'Uitblazen doen we maandag pas! Kom terug als je klaar bent om te vlammen.',
        },
      ],
      { sound: 'talk', dialogue: null }
    );
  }

  // === TOILET STRANGER OPTIONS ===
  if (optionId === 'ts_sorry') {
    return withSpeech(
      state,
      [
        {
          speaker: 'player',
          speakerName: 'Gabber',
          text: 'Rustig maat, verkeerde deur. Excuses!',
        },
        {
          speaker: 'npc_yellow',
          speakerName: 'Boze Gabber',
          text: 'Mooi zo. En kijk eens op de grond naast de pot als je iets kwijt bent.',
        },
      ],
      { expGain: 15, sound: 'talk', dialogue: null }
    );
  }

  if (optionId === 'ts_aggressive') {
    return triggerEnding(state, 'death_stabbed', [
      {
        speaker: 'player',
        speakerName: 'Gabber',
        text: 'Schiet eens op, droeftoeter, ik ram die deur eruit!',
      },
      {
        speaker: 'npc_yellow',
        speakerName: 'Boze Gabber',
        text: 'WIE NOEM JIJ EEN DROEFTOETER?! *KLIK*',
      },
    ]);
  }

  return { ...state, activeDialogue: null };
}
