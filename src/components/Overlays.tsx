import React, { useEffect, useState } from 'react';
import { ENDINGS, SCENES, SPLASH_ASSET } from '../game/data';
import type { EndingId, GameState, LocationId } from '../game/types';
import { FireworksCanvas } from './FireworksCanvas';

interface TitleScreenProps {
  onStart: () => void;
  onLoadGame: () => boolean;
  savedSummary: {
    location: LocationId;
    level: number;
    exp: number;
  } | null;
  onClearSave: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  splashNeedsTap?: boolean;
  onUnlockSplash?: () => void;
}

type TitleMenuAction = 'start' | 'load' | 'options' | 'quit';

const TITLE_MENU_ITEMS: { id: TitleMenuAction; label: string }[] = [
  { id: 'start', label: 'START AVONTUUR' },
  { id: 'load', label: 'LAAD SPEL' },
  { id: 'options', label: 'OPTIES' },
  { id: 'quit', label: 'AFSLUITEN' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onLoadGame,
  savedSummary,
  onClearSave,
  isMuted,
  onToggleMute,
  splashNeedsTap = false,
  onUnlockSplash,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activeSubModal, setActiveSubModal] = useState<'options' | 'quit' | null>(
    null
  );
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const triggerAction = (action: TitleMenuAction) => {
    setStatusNotice(null);
    switch (action) {
      case 'start':
        onStart();
        break;
      case 'load': {
        const loaded = onLoadGame();
        if (!loaded) {
          setStatusNotice('Geen opgeslagen spel gevonden — start eerst een avontuur!');
        }
        break;
      }
      case 'options':
        setActiveSubModal('options');
        break;
      case 'quit':
        setActiveSubModal('quit');
        break;
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeSubModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setActiveSubModal(null);
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % TITLE_MENU_ITEMS.length);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setSelectedIndex(
          (prev) => (prev - 1 + TITLE_MENU_ITEMS.length) % TITLE_MENU_ITEMS.length
        );
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerAction(TITLE_MENU_ITEMS[selectedIndex].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      data-testid="title-screen"
      className="relative w-full h-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-0 p-3 md:p-0 overflow-hidden bg-[#06070a]"
    >
      {/* Tap-to-enable intro music prompt when mobile browsers (iOS Safari) block autoplay */}
      {splashNeedsTap && !isMuted && onUnlockSplash && (
        <button
          type="button"
          data-testid="splash-sound-unlock"
          onClick={(e) => {
            e.stopPropagation();
            onUnlockSplash();
          }}
          className="svga-btn absolute top-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 text-[12px] sm:text-[13px] font-extrabold uppercase tracking-wider text-[#fde047] cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <span>TIK VOOR INTRO-MUZIEK</span>
        </button>
      )}

      {/* Responsive Container: Stacked artwork + big touch menu on mobile; locked 4:3 embedded menu on desktop */}
      <div className="relative w-full max-w-[460px] md:max-w-none md:w-full md:aspect-[4/3] md:max-h-full flex flex-col items-center gap-3 md:block overflow-hidden select-none">
        {/* 4:3 Splash Artwork */}
        <div className="relative w-full aspect-[4/3] md:absolute md:inset-0 md:aspect-auto overflow-hidden border border-[#2a2e38] md:border-0">
          <img
            src={SPLASH_ASSET}
            alt="Gabber Quest — Rotterdam 1997"
            referrerPolicy="no-referrer"
            draggable={false}
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          />

          {/* Mobile-only dark smoke mask covering the tiny baked-in menu box so users tap the big touch menu below */}
          <div
            aria-hidden="true"
            className="md:hidden absolute z-10 pointer-events-none rounded-[6px]"
            style={{
              left: '39.4%',
              top: '76.4%',
              width: '21.2%',
              height: '20.8%',
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(16,18,24,0.98) 62%, rgba(16,18,24,0.82) 82%, rgba(16,18,24,0) 100%)',
            }}
          />

          {/* Crisp bottom-right publisher text ("ID&T GABBER GAMES") with no icon */}
          <div
            aria-label="ID&T Gabber Games"
            className="absolute z-10 flex flex-col items-center justify-center text-center pointer-events-none"
            style={{
              right: '0.8%',
              bottom: '0.8%',
              width: '8.4%',
              height: '4.6%',
              background:
                'radial-gradient(ellipse at 50% 55%, rgba(16,13,12,0.97) 58%, rgba(16,13,12,0) 100%)',
            }}
          >
            <span
              className="font-extrabold uppercase tracking-[0.12em] text-white leading-none text-[clamp(7px,1.25vw,16px)]"
              style={{ textShadow: '0 1px 3px #000' }}
            >
              ID&amp;T
            </span>
            <span
              className="font-bold uppercase tracking-[0.06em] text-[#e5e7eb] leading-none mt-[1px] text-[clamp(4px,0.62vw,8px)] whitespace-nowrap"
              style={{ textShadow: '0 1px 2px #000' }}
            >
              GABBER GAMES
            </span>
          </div>
        </div>

        {/* Inline notice when clicking LAAD SPEL without an existing save */}
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="md:absolute md:left-1/2 md:-translate-x-1/2 md:top-[72.2%] z-30 px-3 py-1 bg-[#141821]/95 border border-[#f59e0b] text-[#fde047] text-[12px] sm:text-[14px] font-bold tracking-wide text-center shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
          >
            {statusNotice}
          </div>
        )}

        {/* Interactive SVGA Beveled Menu Box: Large touch stack on mobile, embedded inside splash frame on desktop */}
        <nav
          aria-label="Hoofdmenu"
          className="relative md:absolute z-20 w-full max-w-[320px] md:max-w-none md:left-[40.15%] md:top-[77.25%] md:w-[19.7%] md:h-[18.95%] flex flex-col justify-between gap-2 md:gap-0 p-2.5 md:p-[0.9%] rounded-[5px]"
          style={{
            background:
              'linear-gradient(180deg, #252b3b 0%, #171c28 52%, #111520 100%)',
            border: '2px solid #b8c2d4',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 0 rgba(0,0,0,0.75), 0 0 0 2px #090c12, 0 8px 20px rgba(0,0,0,0.88)',
          }}
        >
          {TITLE_MENU_ITEMS.map((item, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                data-start={item.id === 'start' ? 'true' : undefined}
                data-menu-action={item.id}
                onMouseEnter={() => setSelectedIndex(idx)}
                onFocus={() => setSelectedIndex(idx)}
                onClick={() => triggerAction(item.id)}
                className={`w-full min-h-[42px] md:min-h-0 md:flex-1 flex items-center justify-center font-extrabold uppercase tracking-[0.05em] leading-none transition-colors cursor-pointer rounded-[3px] text-[16px] md:text-[clamp(10px,1.45vw,19px)] ${
                  isSelected
                    ? 'text-[#fde68a] border border-[#f59e0b] shadow-[inset_0_1px_0_rgba(255,245,190,0.45),0_0_10px_rgba(245,158,11,0.45)]'
                    : 'text-[#e5e7eb] hover:text-white border border-transparent'
                }`}
                style={
                  isSelected
                    ? {
                        background:
                          'linear-gradient(180deg, rgba(168,108,24,0.88) 0%, rgba(114,68,16,0.92) 100%)',
                        textShadow: '0 1px 2px #000',
                      }
                    : {
                        textShadow: '0 1px 2px #000',
                      }
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* OPTIES Sub-Modal */}
        {activeSubModal === 'options' && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Opties"
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
          >
            <div className="svga-hud w-full max-w-sm p-4 sm:p-5 text-[#e5e7eb]">
              <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
                <h2 className="text-[20px] font-extrabold tracking-wider uppercase text-[#fde047]">
                  OPTIES
                </h2>
                <span className="text-[12px] font-bold uppercase text-[#9ca3af]">
                  GABBER QUEST &apos;97
                </span>
              </div>

              <div className="space-y-2.5 mb-4">
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="svga-btn w-full py-2 px-3 text-[15px] font-bold uppercase text-[#e5e7eb] flex items-center justify-between cursor-pointer"
                >
                  <span>GELUID &amp; RAVE-BEAT</span>
                  <span className={isMuted ? 'text-[#f87171]' : 'text-[#4ade80]'}>
                    {isMuted ? 'UIT' : 'AAN'}
                  </span>
                </button>

                <div className="bg-[#14171c] border border-white/10 px-3 py-2 text-[13px] text-[#cbd5e1]">
                  <div className="font-bold uppercase text-[11px] tracking-wider text-[#9ca3af] mb-1">
                    OPGESLAGEN SPEL
                  </div>
                  {savedSummary ? (
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {SCENES[savedSummary.location].title} · LVL {savedSummary.level}
                      </span>
                      <button
                        type="button"
                        onClick={onClearSave}
                        className="svga-btn px-2 py-0.5 text-[11px] font-bold uppercase text-[#fca5a5] cursor-pointer"
                      >
                        WIS
                      </button>
                    </div>
                  ) : (
                    <span className="text-[#9ca3af]">Geen opgeslagen spel</span>
                  )}
                </div>

                <div className="bg-[#14171c] border border-white/10 px-3 py-2 text-[13px] text-[#cbd5e1] leading-snug">
                  <div className="font-bold uppercase text-[11px] tracking-wider text-[#9ca3af] mb-1">
                    BESTURING
                  </div>
                  <div>1–6: Werkwoord · Klik: Interactie · M: Geluid · Esc: Menu</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSubModal(null)}
                className="svga-btn w-full py-2 text-[15px] font-bold uppercase tracking-wider text-[#7dd3fc] cursor-pointer"
              >
                SLUITEN
              </button>
            </div>
          </div>
        )}

        {/* AFSLUITEN Sub-Modal (90s Sierra-style cheeky Dutch quit dialog) */}
        {activeSubModal === 'quit' && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Afsluiten"
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/78 p-4"
          >
            <div className="svga-hud w-full max-w-sm p-4 sm:p-5 text-center text-[#e5e7eb]">
              <h2 className="text-[22px] font-extrabold tracking-wider uppercase text-[#fde047]">
                AFSLUITEN?
              </h2>
              <p className="mt-2.5 text-[15px] text-[#e2e8f0] leading-snug">
                Weet je het zeker, kale? Een echte gabber stopt pas als de lichten
                aangaan en de muntjes op zijn!
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubModal(null);
                    onStart();
                  }}
                  className="svga-btn py-2 text-[15px] font-extrabold uppercase tracking-wider text-[#fde047] cursor-pointer"
                >
                  TOCH DOORHAKKEN
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubModal(null)}
                  className="svga-btn py-1.5 text-[13px] font-bold uppercase text-[#cbd5e1] cursor-pointer"
                >
                  TERUG NAAR MENU
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface PauseMenuModalProps {
  state: GameState;
  isMuted: boolean;
  onResume: () => void;
  onTravel: (location: LocationId) => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onToTitle: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  state,
  isMuted,
  onResume,
  onTravel,
  onToggleMute,
  onRestart,
  onToTitle,
}) => {
  const locations: LocationId[] = state.flags.toiletFinaleUnlocked
    ? ['rave_hall', 'harbor', 'mainstage', 'toilet', 'outside']
    : ['rave_hall', 'harbor', 'mainstage', 'toilet'];

  const currentTip = !state.flags.pickedUpRealCoin
    ? 'Tip: Rico bij de speakers mist zijn echte muntje. Kijk eens rond op het smerige toilet.'
    : !state.flags.gaveCoinToRedGabber
      ? 'Tip: Geef het gevonden muntje aan Rico bij de speakers.'
      : !state.flags.boughtPowder
        ? 'Tip: Ga naar de Haven van Rotterdam en handel respectvol met Sjakie De Hosselaer. Beledig zijn Manta NIET.'
        : state.flags.doseCount === 0
          ? 'Tip: Gebruik het zakje poeder één keer met mate (klik 2x met GEBRUIK) — niet mixen met energiedrank!'
          : !state.flags.usedPacifier && !state.flags.gaveTapeToGirlfriend
            ? 'Tip: Doe je speen in of geef je cassettebandje aan Anita op de dansvloer.'
            : !state.flags.toiletFinaleUnlocked
              ? 'Tip: Praat met Anita op de dansvloer en laat je 190 BPM hak-moves zien!'
              : 'Tip: Klik op Anita buiten achter de club voor het zeldzame goede einde!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spelmenu"
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="svga-hud w-full max-w-md p-4 sm:p-5 text-[#e5e7eb]">
        <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
          <h2 className="text-[22px] font-extrabold tracking-wider uppercase text-[#fde047]">
            GABBER QUEST — MENU
          </h2>
          <span className="text-[13px] font-bold text-[#9ca3af] tabular-nums">
            LVL {state.level} · {state.exp}/{state.maxExp} EXP
          </span>
        </div>

        {/* Fast Travel Map */}
        <div className="mb-3">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#9ca3af] mb-1.5">
            Direct lopen naar locatie
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {locations.map((locId) => {
              const isCurrent = state.location === locId;
              return (
                <button
                  key={locId}
                  type="button"
                  onClick={() => onTravel(locId)}
                  className={`svga-btn px-2.5 py-2 text-[14px] font-bold uppercase text-left truncate cursor-pointer ${
                    isCurrent ? 'svga-btn-active' : 'text-[#e5e7eb]'
                  }`}
                >
                  {SCENES[locId].title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contextual Hint */}
        <p className="text-[14px] text-[#cbd5e1] bg-[#14171c] border border-white/10 px-3 py-2 mb-4 leading-snug">
          {currentTip}
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="svga-btn py-2 text-[16px] font-bold uppercase tracking-wider text-[#7dd3fc] cursor-pointer"
          >
            VERDER SPELEN
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              className="svga-btn py-2 text-[14px] font-bold uppercase text-[#e5e7eb] cursor-pointer"
            >
              GELUID: {isMuted ? 'UIT' : 'AAN'}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="svga-btn py-2 text-[14px] font-bold uppercase text-[#fde047] cursor-pointer"
            >
              OPNIEUW STARTEN
            </button>
          </div>
          <button
            type="button"
            onClick={onToTitle}
            className="svga-btn py-1.5 text-[13px] font-bold uppercase text-[#9ca3af] hover:text-white cursor-pointer"
          >
            TERUG NAAR TITELSCHERM
          </button>
        </div>
      </div>
    </div>
  );
};

interface EndingModalProps {
  endingId: EndingId;
  state: GameState;
  onRestart: () => void;
  onToTitle: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({
  endingId,
  state,
  onRestart,
  onToTitle,
}) => {
  const ending = ENDINGS[endingId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ending.isVictory ? 'The End — Overwinning' : 'Game Over'}
      data-testid="ending-modal"
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-4 overflow-hidden ${
        ending.isVictory ? 'bg-black/58' : 'bg-black/82'
      }`}
    >
      {ending.isVictory && <FireworksCanvas />}

      {ending.isVictory && (
        <div
          data-testid="the-end-banner"
          className="relative z-20 mb-3 sm:mb-4 text-center select-none pointer-events-none"
        >
          <h1
            className="text-[48px] sm:text-[66px] md:text-[76px] font-black tracking-[0.1em] leading-none text-[#fde047]"
            style={{
              textShadow:
                '0 4px 0 #7c2d12, 0 0 22px rgba(253,224,71,0.65), -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000',
            }}
          >
            The End
          </h1>
        </div>
      )}

      <div className="svga-hud relative z-20 w-full max-w-lg p-5 sm:p-6 text-center">
        <p
          className={`text-[13px] sm:text-[14px] font-bold uppercase tracking-[0.2em] ${
            ending.isVictory ? 'text-[#4ade80]' : 'text-[#f87171]'
          }`}
        >
          {ending.codeTitle}
        </p>

        <h2
          className={`mt-1 text-[30px] sm:text-[38px] font-extrabold uppercase tracking-wide leading-none drop-shadow-[0_2px_4px_#000] ${
            ending.isVictory ? 'text-[#fde047]' : 'text-[#ef4444]'
          }`}
        >
          {ending.headline}
        </h2>

        <p className="mt-3 sm:mt-4 text-[16px] sm:text-[18px] text-[#f1f5f9] leading-snug">
          {ending.body}
        </p>

        {/* 3 Clean Tabular Stats */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/15 py-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
              LEVEL
            </div>
            <div className="text-[22px] font-extrabold text-white tabular-nums">
              {ending.isVictory ? 'MAX' : state.level}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
              EXP
            </div>
            <div className="text-[22px] font-extrabold text-[#4ade80] tabular-nums">
              {state.exp}/{state.maxExp}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
              ACTIES
            </div>
            <div className="text-[22px] font-extrabold text-[#7dd3fc] tabular-nums">
              {state.actionsCount}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="svga-btn w-full sm:w-auto px-7 py-2.5 text-[18px] font-extrabold uppercase tracking-wider text-[#fde047] cursor-pointer focus-visible:outline-2 focus-visible:outline-yellow-300"
          >
            {ending.isVictory ? 'OPNIEUW SPELEN' : 'OPNIEUW PROBEREN'}
          </button>
          <button
            type="button"
            onClick={onToTitle}
            className="svga-btn w-full sm:w-auto px-5 py-2.5 text-[15px] font-bold uppercase tracking-wider text-[#d1d5db] cursor-pointer"
          >
            TITELSCHERM
          </button>
        </div>
      </div>
    </div>
  );
};
