import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLevel,
  clickInventoryItem,
  createInitialState,
  getHoverActionLabel,
  getVisibleHotspots,
  interactWithHotspot,
  selectDialogueOption,
  selectVerb,
  travelTo,
} from './engine';
import { ENDINGS, getLocationNpc } from './data';
import { getNextTrackIndex, MUSIC_TRACKS, SPLASH_MUSIC_SRC } from './music';

test('initial state matches reference HUD baseline (120/500 EXP, LEVEL 1) and shows Rico', () => {
  const s = createInitialState(true);
  assert.equal(s.phase, 'playing');
  assert.equal(s.location, 'rave_hall');
  assert.equal(s.exp, 120);
  assert.equal(s.maxExp, 500);
  assert.equal(s.level, 1);
  assert.equal(getLocationNpc(s)?.name, 'RICO');
  assert.equal(getLocationNpc(travelTo(s, 'harbor'))?.name, 'SJAKIE DE HOSSELAER');
  assert.equal(getLocationNpc(travelTo(s, 'mainstage'))?.name, 'ANITA');
  assert.equal(getLocationNpc(travelTo(s, 'toilet')), null);
  assert.ok(s.inventory.includes('speen'));
  assert.ok(s.inventory.includes('cassette'));
  assert.ok(s.inventory.includes('aansteker'));
  assert.ok(s.inventory.includes('energiedrank'));
  assert.equal(calculateLevel(120), 1);
  assert.equal(calculateLevel(260), 2);
  assert.equal(calculateLevel(380), 3);
  assert.equal(calculateLevel(500), 4);
});

test('Good Ending path ("Koning van de Rave") completes end-to-end', () => {
  let s = createInitialState(true);

  // 1. Pick up Rave Flyer in Rave-hal
  s = selectVerb(s, 'pickup');
  s = interactWithHotspot(s, 'rave_flyer');
  assert.ok(s.inventory.includes('flyer'));
  assert.equal(s.flags.pickedUpFlyer, true);
  assert.ok(s.exp > 120);

  // 2. Travel to Smerig Toilet and pick up lost real Muntje
  s = travelTo(s, 'toilet');
  assert.equal(s.location, 'toilet');
  s = selectVerb(s, 'pickup');
  s = interactWithHotspot(s, 'lost_coin');
  assert.ok(s.inventory.includes('muntje'));

  // 3. Return to Rave-hal and give Muntje to Rico -> receives Sleutel
  s = travelTo(s, 'rave_hall');
  s = selectVerb(s, 'give');
  s = clickInventoryItem(s, 'muntje');
  s = interactWithHotspot(s, 'red_gabber');
  assert.ok(!s.inventory.includes('muntje'));
  assert.ok(s.inventory.includes('sleutel'));
  assert.equal(s.flags.gaveCoinToRedGabber, true);
  assert.ok(s.level >= 2);

  // 4. Travel to Haven van Rotterdam, compliment Sjakie's Manta respectfully, trade Sleutel for Zakje Poeder
  s = travelTo(s, 'harbor');
  s = selectVerb(s, 'talk');
  s = interactWithHotspot(s, 'dealer');
  assert.equal(s.activeDialogue?.npcId, 'dealer');
  assert.equal(s.activeDialogue?.npcName, 'Sjakie De Hosselaer');
  s = selectDialogueOption(s, 'dl_compliment_manta');
  assert.equal(s.flags.dealerRespected, true);
  s = selectDialogueOption(s, 'dl_trade_key');
  assert.ok(s.inventory.includes('poeder'));
  assert.equal(s.flags.boughtPowder, true);

  // 5. Take a single moderate dose of Poeder + put in Speen
  s = selectVerb(s, 'use');
  s = clickInventoryItem(s, 'poeder');
  s = clickInventoryItem(s, 'poeder');
  assert.equal(s.flags.doseCount, 1);
  assert.equal(s.phase, 'playing');

  s = selectVerb(s, 'use');
  s = clickInventoryItem(s, 'speen');
  s = clickInventoryItem(s, 'speen');
  assert.equal(s.flags.usedPacifier, true);

  // 6. Travel to Dansvloer, impress Anita, accept outdoor finale behind the club
  s = travelTo(s, 'mainstage');
  s = selectVerb(s, 'talk');
  s = interactWithHotspot(s, 'girlfriend');
  assert.equal(s.activeDialogue?.npcName, 'Anita');
  s = selectDialogueOption(s, 'gf_dance');
  assert.equal(s.flags.girlfriendReadyForToilet, true);
  s = selectDialogueOption(s, 'gf_go_outside');
  assert.equal(s.location, 'outside');
  assert.equal(s.flags.toiletFinaleUnlocked, true);
  assert.equal(getLocationNpc(s)?.name, 'ANITA');

  // 7. Kiss Anita outside behind the club -> Good Ending!
  const hotspots = getVisibleHotspots(s);
  const gfHotspot = hotspots.find((h) => h.id === 'girlfriend_outside');
  assert.ok(gfHotspot);
  assert.equal(getHoverActionLabel(s, gfHotspot!), 'Kus: Anita');

  s = interactWithHotspot(s, 'girlfriend_outside');
  assert.equal(s.phase, 'gameover');
  assert.equal(s.ending, 'good_king_of_rave');
  assert.equal(ENDINGS[s.ending!].headline, 'Koning van de Rave');
});

test('Death 1 (Overdose) triggers on second powder dose or mixing with energy drink', () => {
  // Route A: taking powder twice
  let s = createInitialState(true);
  s = { ...s, inventory: [...s.inventory, 'poeder'] };
  s = selectVerb(s, 'use');
  s = clickInventoryItem(s, 'poeder');
  s = clickInventoryItem(s, 'poeder');
  assert.equal(s.phase, 'playing');

  s = clickInventoryItem(s, 'poeder');
  s = clickInventoryItem(s, 'poeder');
  assert.equal(s.phase, 'gameover');
  assert.equal(s.ending, 'death_overdose');
  assert.equal(ENDINGS[s.ending!].headline, '300 BPM Hartstilstand');

  // Route B: combining powder + energiedrank directly in inventory
  let s2 = createInitialState(true);
  s2 = { ...s2, inventory: [...s2.inventory, 'poeder'] };
  s2 = selectVerb(s2, 'use');
  s2 = clickInventoryItem(s2, 'poeder');
  s2 = clickInventoryItem(s2, 'energiedrank');
  assert.equal(s2.phase, 'gameover');
  assert.equal(s2.ending, 'death_overdose');
});

test('Death 2 (Shot by Dealer) triggers on insulting Manta, stealing keys, or fake coin scam', () => {
  // Insulting Opel Manta
  let s1 = travelTo(createInitialState(true), 'harbor');
  s1 = selectVerb(s1, 'talk');
  s1 = interactWithHotspot(s1, 'dealer');
  s1 = selectDialogueOption(s1, 'dl_insult_manta');
  assert.equal(s1.phase, 'gameover');
  assert.equal(s1.ending, 'death_shot');
  assert.equal(ENDINGS[s1.ending!].headline, 'Lood in je trainingspak');

  // Trying to steal Manta keys
  let s2 = travelTo(createInitialState(true), 'harbor');
  s2 = selectVerb(s2, 'pickup');
  s2 = interactWithHotspot(s2, 'opel_manta');
  assert.equal(s2.phase, 'gameover');
  assert.equal(s2.ending, 'death_shot');

  // Giving fake coin to dealer
  let s3 = createInitialState(true);
  s3 = selectVerb(s3, 'pickup');
  s3 = interactWithHotspot(s3, 'barrier_trash');
  assert.ok(s3.inventory.includes('nepmuntje'));
  s3 = travelTo(s3, 'harbor');
  s3 = selectVerb(s3, 'give');
  s3 = clickInventoryItem(s3, 'nepmuntje');
  s3 = interactWithHotspot(s3, 'dealer');
  assert.equal(s3.phase, 'gameover');
  assert.equal(s3.ending, 'death_shot');
});

test('Death 3 (Stabbed) triggers on grabbing pacifier, refusing coin, or aggressive toilet option', () => {
  // Grabbing red gabber's pacifier
  let s1 = createInitialState(true);
  s1 = selectVerb(s1, 'pickup');
  s1 = interactWithHotspot(s1, 'red_gabber');
  assert.equal(s1.phase, 'gameover');
  assert.equal(s1.ending, 'death_stabbed');
  assert.equal(ENDINGS[s1.ending!].headline, 'Verkeerde Gabber');

  // Aggressive dialogue at toilet stall
  let s2 = travelTo(createInitialState(true), 'toilet');
  s2 = selectVerb(s2, 'talk');
  s2 = interactWithHotspot(s2, 'toilet_neighbor');
  s2 = selectDialogueOption(s2, 'ts_aggressive');
  assert.equal(s2.phase, 'gameover');
  assert.equal(s2.ending, 'death_stabbed');
});

test('Humorous rejection feedback for giving Speen to Dealer', () => {
  let s = travelTo(createInitialState(true), 'harbor');
  s = selectVerb(s, 'give');
  s = clickInventoryItem(s, 'speen');
  s = interactWithHotspot(s, 'dealer');
  assert.equal(s.phase, 'playing');
  assert.equal(
    s.speechQueue[0]?.text,
    'Ik ga m’n speen echt niet aan die dealer geven.'
  );
});

test('Music playlist contains 8 hardcore MP3 tracks and cycles cleanly', () => {
  assert.equal(MUSIC_TRACKS.length, 8);
  assert.equal(MUSIC_TRACKS[0].artist, 'Panic');
  assert.equal(MUSIC_TRACKS[0].title, 'Close Your Eyes');
  assert.equal(
    MUSIC_TRACKS.some((t) => t.title === 'Voices In My Head'),
    false
  );
  for (const track of MUSIC_TRACKS) {
    assert.ok(track.artist.length > 0);
    assert.ok(track.title.length > 0);
    assert.ok(track.src.startsWith('./assets/aistudio/'));
    assert.ok(track.src.endsWith('.mp3'));
  }
  assert.equal(SPLASH_MUSIC_SRC, './assets/aistudio/splash_32a543c9.mp3');
  assert.equal(
    MUSIC_TRACKS.some((t) => t.src === SPLASH_MUSIC_SRC),
    false
  );
  assert.equal(getNextTrackIndex(0), 1);
  assert.equal(getNextTrackIndex(6), 7);
  assert.equal(getNextTrackIndex(7), 0);
});
