import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomBar } from './components/BottomBar';
import { EndingModal, PauseMenuModal, TitleScreen } from './components/Overlays';
import { SceneViewport } from './components/SceneViewport';
import { audioEngine } from './game/audio';
import { VERBS } from './game/data';
import {
  clickInventoryItem,
  createInitialState,
  interactWithHotspot,
  selectDialogueOption,
  selectVerb,
  travelTo,
} from './game/engine';
import { getNextTrackIndex, MUSIC_TRACKS, SPLASH_MUSIC_SRC } from './game/music';
import type { GameState, ItemId, LocationId, VerbId } from './game/types';

const SAVE_STORAGE_KEY = 'gabber_quest_save_v1';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

function readSavedState(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed !== 'object' || !parsed.location || !parsed.flags) {
      return null;
    }
    return {
      ...parsed,
      phase: 'playing',
      activeDialogue: null,
      lastSoundCue: null,
    };
  } catch {
    return null;
  }
}

function writeSavedState(gameState: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(gameState));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function clearSavedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const [state, setState] = useState<GameState>(() =>
    createInitialState(shouldAutostart())
  );
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [showEndingModal, setShowEndingModal] = useState<boolean>(false);
  const [splashNeedsTap, setSplashNeedsTap] = useState<boolean>(false);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const splashAudioRef = useRef<HTMLAudioElement | null>(null);
  const [savedSummary, setSavedSummary] = useState<{
    location: LocationId;
    level: number;
    exp: number;
  } | null>(() => {
    const saved = readSavedState();
    return saved
      ? { location: saved.location, level: saved.level, exp: saved.exp }
      : null;
  });

  const currentTrack = MUSIC_TRACKS[currentTrackIndex] ?? MUSIC_TRACKS[0];

  const attemptMusicPlay = useCallback(() => {
    const audio = musicAudioRef.current;
    if (!audio || isMuted) return;
    audio.volume = 0.45;
    audio.muted = false;
    void audio.play().catch(() => {
      // Autoplay may wait for first user gesture
    });
  }, [isMuted]);

  const stopSplashAudio = useCallback(() => {
    const splash = splashAudioRef.current;
    setSplashNeedsTap(false);
    if (!splash) return;
    splash.pause();
    splash.currentTime = 0;
  }, []);

  const unlockSplashNow = useCallback(() => {
    const splash = splashAudioRef.current;
    if (!splash || isMuted) return;
    splash.volume = 0.45;
    splash.muted = false;
    void splash
      .play()
      .then(() => setSplashNeedsTap(false))
      .catch(() => setSplashNeedsTap(true));
  }, [isMuted]);

  // Mirror state machine phase to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = state.phase;
  }, [state.phase]);

  // Persist current adventure progress in localStorage while playing
  useEffect(() => {
    if (state.phase === 'playing') {
      writeSavedState(state);
      setSavedSummary({
        location: state.location,
        level: state.level,
        exp: state.exp,
      });
    }
  }, [state]);

  // Trigger SFX audio cues cleanly on state changes
  useEffect(() => {
    if (state.lastSoundCue) {
      audioEngine.playCue(state.lastSoundCue);
    }
  }, [state.lastSoundCue, state.actionsCount, state.lineSeq]);

  // Sync MP3 music player with phase, mute state, and selected track
  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = 0.45;
    audio.muted = isMuted;

    if (state.phase === 'title') {
      audio.pause();
      return;
    }

    if (isMuted) {
      audio.pause();
      return;
    }

    void audio.play().catch(() => {
      // Browser autoplay gate: unlocked on first pointer/keyboard interaction below
    });
  }, [state.phase, currentTrackIndex, isMuted]);

  // Sync title-screen-only splash track (plays strictly while on the title screen)
  useEffect(() => {
    const splash = splashAudioRef.current;
    if (!splash) return;

    splash.volume = 0.45;
    splash.muted = isMuted;

    if (state.phase !== 'title') {
      splash.pause();
      splash.currentTime = 0;
      setSplashNeedsTap(false);
      return;
    }

    if (isMuted) {
      splash.pause();
      setSplashNeedsTap(false);
      return;
    }

    void splash
      .play()
      .then(() => {
        setSplashNeedsTap(false);
      })
      .catch(() => {
        // Browser / iOS Safari autoplay gate: show tap prompt & unlock on first interaction
        setSplashNeedsTap(true);
      });
  }, [state.phase, isMuted]);

  // Unlock title-screen splash audio on first touch/click/key interaction while on the title screen
  useEffect(() => {
    if (state.phase !== 'title' || isMuted) return;

    const unlockSplash = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key.toLowerCase() === 'm') return;
      if (e.target instanceof HTMLElement) {
        const btnText = e.target.closest('button')?.textContent ?? '';
        if (btnText.includes('START AVONTUUR') || btnText.includes('LAAD SPEL')) {
          return;
        }
      }
      const splash = splashAudioRef.current;
      if (splash && splash.paused && !splash.muted && !isMuted) {
        splash.volume = 0.45;
        splash.muted = false;
        void splash
          .play()
          .then(() => setSplashNeedsTap(false))
          .catch(() => {});
      }
    };

    window.addEventListener('touchstart', unlockSplash, { passive: true });
    window.addEventListener('touchend', unlockSplash, { passive: true });
    window.addEventListener('pointerdown', unlockSplash, { passive: true });
    window.addEventListener('click', unlockSplash, { passive: true });
    window.addEventListener('keydown', unlockSplash, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlockSplash);
      window.removeEventListener('touchend', unlockSplash);
      window.removeEventListener('pointerdown', unlockSplash);
      window.removeEventListener('click', unlockSplash);
      window.removeEventListener('keydown', unlockSplash);
    };
  }, [state.phase, isMuted]);

  // Unlock music playback on first user interaction when entering directly via ?autostart=1
  useEffect(() => {
    if (state.phase === 'title' || isMuted) return;

    const unlock = () => {
      const audio = musicAudioRef.current;
      if (audio && audio.paused && !isMuted) {
        audio.volume = 0.45;
        audio.muted = false;
        void audio.play().catch(() => {});
      }
    };

    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('touchend', unlock, { passive: true });
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('touchend', unlock);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [state.phase, isMuted]);

  // Brief dramatic beat before showing Game Over / Victory modal
  useEffect(() => {
    if (state.phase !== 'gameover' || !state.ending) {
      setShowEndingModal(false);
      return;
    }
    const delayMs = state.ending === 'death_overdose' ? 950 : 600;
    const timer = window.setTimeout(() => {
      setShowEndingModal(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.ending]);

  const handleStart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopSplashAudio();
    audioEngine.playCue('walk');
    setShowEndingModal(false);
    setState(createInitialState(true));
    attemptMusicPlay();
  }, [attemptMusicPlay, stopSplashAudio]);

  const handleLoadGame = useCallback((): boolean => {
    const saved = readSavedState();
    if (!saved) {
      audioEngine.playCue('error');
      setSavedSummary(null);
      return false;
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopSplashAudio();
    audioEngine.playCue('walk');
    setShowEndingModal(false);
    setState(saved);
    attemptMusicPlay();
    return true;
  }, [attemptMusicPlay, stopSplashAudio]);

  const handleClearSave = useCallback(() => {
    clearSavedState();
    setSavedSummary(null);
    audioEngine.playCue('click');
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      const audio = musicAudioRef.current;
      if (audio) {
        audio.muted = next;
        if (next) {
          audio.pause();
        } else if (state.phase !== 'title') {
          audio.volume = 0.45;
          void audio.play().catch(() => {});
        }
      }
      const splash = splashAudioRef.current;
      if (splash) {
        splash.muted = next;
        if (next) {
          splash.pause();
        } else if (state.phase === 'title') {
          splash.volume = 0.45;
          void splash.play().catch(() => {});
        }
      }
      return next;
    });
  }, [state.phase]);

  const handleNextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => getNextTrackIndex(prev));
  }, []);

  const handleSelectVerb = useCallback((verb: VerbId) => {
    setState((prev) => (prev.phase === 'playing' ? selectVerb(prev, verb) : prev));
  }, []);

  const handleClickItem = useCallback((item: ItemId) => {
    setState((prev) =>
      prev.phase === 'playing' ? clickInventoryItem(prev, item) : prev
    );
  }, []);

  const handleHotspotClick = useCallback((hotspotId: string) => {
    setState((prev) =>
      prev.phase === 'playing' ? interactWithHotspot(prev, hotspotId) : prev
    );
  }, []);

  const handleSelectDialogueOption = useCallback((optionId: string) => {
    setState((prev) =>
      prev.phase === 'playing' ? selectDialogueOption(prev, optionId) : prev
    );
  }, []);

  const handleCloseDialogue = useCallback(() => {
    setState((prev) => ({ ...prev, activeDialogue: null, lastSoundCue: 'click' }));
  }, []);

  const handleOpenMenu = useCallback(() => {
    setState((prev) =>
      prev.phase === 'playing'
        ? { ...prev, phase: 'paused', activeDialogue: null }
        : prev.phase === 'paused'
          ? { ...prev, phase: 'playing' }
          : prev
    );
  }, []);

  const handleTravelFromMenu = useCallback((loc: LocationId) => {
    setState((prev) => travelTo({ ...prev, phase: 'playing' }, loc));
  }, []);

  const handleToTitle = useCallback(() => {
    setShowEndingModal(false);
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }
    setState(createInitialState(false));
    const splash = splashAudioRef.current;
    if (splash && !isMuted) {
      splash.currentTime = 0;
      splash.volume = 0.45;
      splash.muted = false;
      void splash.play().catch(() => {});
    }
  }, [isMuted]);

  // Keyboard shortcuts: Escape for Menu, M for Mute, N for Next Track, 1-6 for Verbs
  // (TitleScreen handles Enter/Space/Arrow keys directly so sub-modals work cleanly)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.phase === 'title') {
        if (e.key.toLowerCase() === 'm') {
          e.preventDefault();
          handleToggleMute();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (state.activeDialogue) {
          handleCloseDialogue();
        } else if (state.phase === 'playing' || state.phase === 'paused') {
          handleOpenMenu();
        }
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNextTrack();
        return;
      }

      if (state.phase === 'playing' && !state.activeDialogue) {
        const matchedVerb = VERBS.find((v) => v.hotkey === e.key);
        if (matchedVerb) {
          e.preventDefault();
          handleSelectVerb(matchedVerb.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    state.phase,
    state.activeDialogue,
    handleCloseDialogue,
    handleOpenMenu,
    handleToggleMute,
    handleNextTrack,
    handleSelectVerb,
  ]);

  return (
    <main className="w-full h-[100dvh] bg-[#07080a] flex items-center justify-center p-0 md:p-3 overflow-hidden">
      <audio
        ref={splashAudioRef}
        data-testid="splash-audio"
        src={SPLASH_MUSIC_SRC}
        loop
        playsInline
        preload="auto"
      />
      <audio
        ref={musicAudioRef}
        data-testid="music-audio"
        src={currentTrack.src}
        playsInline
        preload="metadata"
        onEnded={handleNextTrack}
      />

      {/* Locked 4:3 SVGA Monitor Frame on Desktop, full dynamic-height console on Mobile */}
      <div
        data-testid="game-cabinet"
        className="relative w-full h-full md:w-[min(96vw,calc(96vh*4/3))] md:h-[min(96vh,calc(96vw*3/4))] flex flex-col bg-[#0d0e11] border-0 md:border-2 md:border-[#2c3037] shadow-[0_18px_50px_rgba(0,0,0,0.92)] overflow-hidden"
      >
        {state.phase === 'title' ? (
          <TitleScreen
            onStart={handleStart}
            onLoadGame={handleLoadGame}
            savedSummary={savedSummary}
            onClearSave={handleClearSave}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            splashNeedsTap={splashNeedsTap}
            onUnlockSplash={unlockSplashNow}
          />
        ) : (
          <>
            <SceneViewport
              state={state}
              onHotspotClick={handleHotspotClick}
              onSelectDialogueOption={handleSelectDialogueOption}
              onCloseDialogue={handleCloseDialogue}
            />

            <BottomBar
              selectedVerb={state.selectedVerb}
              selectedItem={state.selectedItem}
              inventory={state.inventory}
              currentTrack={currentTrack}
              isMuted={isMuted}
              onSelectVerb={handleSelectVerb}
              onClickItem={handleClickItem}
              onToggleMute={handleToggleMute}
              onNextTrack={handleNextTrack}
              onOpenMenu={handleOpenMenu}
            />

            {state.phase === 'paused' && (
              <PauseMenuModal
                state={state}
                isMuted={isMuted}
                onResume={handleOpenMenu}
                onTravel={handleTravelFromMenu}
                onToggleMute={handleToggleMute}
                onRestart={handleStart}
                onToTitle={handleToTitle}
              />
            )}

            {state.phase === 'gameover' && state.ending && showEndingModal && (
              <EndingModal
                endingId={state.ending}
                state={state}
                onRestart={handleStart}
                onToTitle={handleToTitle}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
