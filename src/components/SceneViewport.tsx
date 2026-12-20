import React, { useEffect, useRef, useState } from 'react';
import { getLocationNpc, SCENE_ASSETS, SCENES } from '../game/data';
import { getHoverActionLabel, getVisibleHotspots } from '../game/engine';
import type { MusicTrack } from '../game/music';
import type { GameState, HotspotDef } from '../game/types';
import { NpcHud } from './NpcHud';
import { PlayerHud } from './PlayerHud';

interface SceneViewportProps {
  state: GameState;
  isMuted: boolean;
  currentTrack: MusicTrack;
  onToggleMute: () => void;
  onNextTrack: () => void;
  onHotspotClick: (hotspotId: string) => void;
  onSelectDialogueOption: (optionId: string) => void;
  onCloseDialogue: () => void;
}

export const SceneViewport: React.FC<SceneViewportProps> = ({
  state,
  isMuted,
  currentTrack,
  onToggleMute,
  onNextTrack,
  onHotspotClick,
  onSelectDialogueOption,
  onCloseDialogue,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<HotspotDef | null>(null);

  useEffect(() => {
    setHoveredHotspot(null);
  }, [state.location]);

  const sceneMeta = SCENES[state.location];
  const activeNpc = getLocationNpc(state);
  const visibleHotspots = getVisibleHotspots(state);
  const isFullFrameAsset = state.location === 'rave_hall';
  const isToiletSolo = state.location === 'toilet';
  const isOverdose = state.pendingDeathEffect === 'overdose';
  const isGunshot = state.pendingDeathEffect === 'gunshot';
  const isStab = state.pendingDeathEffect === 'stab';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseLeave = () => {
    setCursorPos(null);
    setHoveredHotspot(null);
  };

  const hoverLabel = hoveredHotspot
    ? getHoverActionLabel(state, hoveredHotspot)
    : null;

  return (
    <div
      ref={stageRef}
      data-testid="scene-viewport"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`svga-cursor-stage relative w-full flex-1 min-h-0 overflow-hidden bg-black select-none ${
        isOverdose ? 'animate-overdose-shake' : ''
      }`}
    >
      {/* Scene Photographic Background (hiding baked-in bottom bar on 4:3 scenes) */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={SCENE_ASSETS[state.location]}
          alt={sceneMeta.title}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full object-cover object-top block"
          style={{
            height: isFullFrameAsset ? '100%' : '110.5%',
          }}
        />
      </div>

      {/* Subtle 90s SVGA CRT scanline sheen */}
      <div className="svga-scanlines absolute inset-0 z-10 opacity-30" />

      {/* Subtle glinting cue on the lost real coin in the solo toilet */}
      {isToiletSolo && !state.flags.pickedUpRealCoin && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-15 w-2.5 h-2.5 rounded-full opacity-75"
          style={{
            left: '34.5%',
            top: '83.4%',
            background:
              'radial-gradient(circle, rgba(254,249,195,0.9) 0%, rgba(250,204,21,0.35) 50%, transparent 78%)',
          }}
        />
      )}

      {/* TOP-LEFT: Player HUD */}
      <PlayerHud
        level={state.level}
        exp={state.exp}
        maxExp={state.maxExp}
        doseCount={state.flags.doseCount}
      />

      {/* TOP-CENTER: Unified Location & Hardcore Music Deck (Artist, Title, Icon-Only Mute & Next Track) */}
      <div
        data-testid="music-hud"
        className="svga-hud absolute top-[16.5%] sm:top-[1.0%] left-1/2 -translate-x-1/2 z-35 flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 min-w-[240px] sm:min-w-[275px] max-w-[94%] sm:max-w-[40.5%]"
        onMouseEnter={() => setHoveredHotspot(null)}
      >
        <div className="flex-1 text-center leading-tight pointer-events-none min-w-0">
          <div className="text-[11px] sm:text-[12px] md:text-[13px] font-bold tracking-wider uppercase text-[#cbd5e1] truncate">
            {sceneMeta.title}
          </div>
          <div className="border-t border-white/15 my-0.5" />
          <div
            data-testid="music-artist"
            className="text-[10px] sm:text-[11px] md:text-[12px] font-extrabold tracking-wide text-[#fde047] truncate drop-shadow-[0_1px_1px_#000]"
            title={currentTrack.artist}
          >
            {currentTrack.artist}
          </div>
          <div
            data-testid="music-title"
            className="text-[10px] sm:text-[11px] md:text-[12px] font-semibold text-[#f8fafc] truncate drop-shadow-[0_1px_1px_#000]"
            title={currentTrack.title}
          >
            {currentTrack.title}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="music-mute-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={isMuted ? 'Muziek aanzetten' : 'Muziek dempen'}
            aria-pressed={isMuted}
            title={isMuted ? 'Geluid aanzetten (M)' : 'Geluid dempen (M)'}
            className={`svga-btn w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center cursor-pointer shrink-0 ${
              isMuted ? 'text-[#f87171]' : 'text-[#e5e7eb]'
            }`}
          >
            {isMuted ? (
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            data-testid="music-next-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onNextTrack();
            }}
            aria-label="Volgende track"
            title="Volgende track (N)"
            className="svga-btn w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-[#e5e7eb] cursor-pointer shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="5 4 15 12 5 20 5 4" fill="currentColor" />
              <line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>
        </div>
      </div>

      {/* TOP-RIGHT: Active Location NPC HUD (only shown when an NPC is visibly present) */}
      {activeNpc && <NpcHud npc={activeNpc} />}

      {/* Interactive Scene Hotspots (native accessible buttons) */}
      {visibleHotspots.map((hotspot) => {
        const actionLabel = getHoverActionLabel(state, hotspot);
        const isHovered = hoveredHotspot?.id === hotspot.id;

        return (
          <button
            key={hotspot.id}
            type="button"
            data-hotspot-id={hotspot.id}
            aria-label={actionLabel}
            onMouseEnter={() => setHoveredHotspot(hotspot)}
            onMouseLeave={() =>
              setHoveredHotspot((prev) => (prev?.id === hotspot.id ? null : prev))
            }
            onFocus={() => setHoveredHotspot(hotspot)}
            onBlur={() =>
              setHoveredHotspot((prev) => (prev?.id === hotspot.id ? null : prev))
            }
            onClick={() => onHotspotClick(hotspot.id)}
            style={{
              position: 'absolute',
              left: `${hotspot.x}%`,
              top: `${hotspot.y}%`,
              width: `${hotspot.width}%`,
              height: `${hotspot.height}%`,
              zIndex: hotspot.zIndex ?? 20,
            }}
            className={`bg-transparent border flex items-center justify-center transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-yellow-300 ${
              hotspot.isExit
                ? 'border-transparent'
                : isHovered
                  ? 'border-yellow-300/45 bg-white/[0.06]'
                  : 'border-transparent hover:border-yellow-300/40'
            }`}
          >
            {/* Bold, High-Contrast Directional Location Exit Signs matching reference screenshot */}
            {hotspot.isExit && (!hotspot.hideExitSign || isHovered) && (
              <span className="svga-exit-sign pointer-events-none w-full h-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 text-[14px] sm:text-[18px] md:text-[21px] font-extrabold uppercase tracking-wider text-white whitespace-nowrap">
                {hotspot.exitDirection === 'left' && (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="20" y1="12" x2="5" y2="12" />
                    <polyline points="11 6 5 12 11 18" />
                  </svg>
                )}
                {hotspot.exitDirection === 'up' && (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="20" x2="12" y2="5" />
                    <polyline points="6 11 12 5 18 11" />
                  </svg>
                )}
                <span>{hotspot.name}</span>
                {hotspot.exitDirection === 'right' && (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="4" y1="12" x2="19" y2="12" />
                    <polyline points="13 6 19 12 13 18" />
                  </svg>
                )}
              </span>
            )}
          </button>
        );
      })}

      {/* White Comic Speech Balloons with Directional Tails above Characters */}
      {state.speechQueue.length > 0 && (
        <div
          aria-live="polite"
          data-testid="speech-balloons"
          className="pointer-events-none absolute inset-0 z-30"
        >
          {state.speechQueue.map((line) => {
            const isPlayer = line.speaker === 'player';
            const colorClass = isPlayer
              ? 'text-[#38bdf8]'
              : line.speaker === 'npc_pink'
                ? 'text-[#f472b6]'
                : 'text-[#facc15]';

            const leftPct = isPlayer
              ? sceneMeta.playerSpeechPos.x
              : sceneMeta.npcSpeechPos.x;
            const topPct = isPlayer
              ? sceneMeta.playerSpeechPos.y
              : sceneMeta.npcSpeechPos.y;

            const isLong = line.text.length > 52;

            return (
              <div
                key={line.id}
                data-testid="speech-balloon"
                style={{
                  position: 'absolute',
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: 'translate(-50%, 0)',
                  width: isLong ? '32%' : '22.4%',
                  minWidth: '180px',
                  maxWidth: isLong ? '360px' : '270px',
                }}
                className="relative"
              >
                <div
                  className="svga-balloon relative flex items-center justify-center px-4 sm:px-6 py-3 sm:py-4 text-center"
                  style={{
                    minHeight: isLong ? '106px' : '114px',
                    borderRadius: isLong ? '46px' : '50% / 50%',
                  }}
                >
                  <p
                    className={`svga-speech ${
                      isLong
                        ? 'text-[14px] sm:text-[17px] md:text-[19px]'
                        : 'text-[15px] sm:text-[19px] md:text-[22px]'
                    } leading-[1.08] ${colorClass}`}
                  >
                    {line.text}
                  </p>

                  {/* Crisp Black-Outlined White Comic Balloon Tail */}
                  {isPlayer ? (
                    <svg
                      viewBox="0 0 36 28"
                      className="absolute -bottom-[20px] left-[22%] w-8 h-6 overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d="M 10 -2 L 2 24 L 28 2 Z"
                        fill="#ffffff"
                        stroke="#000000"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />
                      <line x1="9" y1="0" x2="29" y2="0" stroke="#ffffff" strokeWidth="5" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 36 28"
                      className="absolute -bottom-[19px] right-[16%] w-8 h-6 overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d="M 8 2 L 34 24 L 26 -2 Z"
                        fill="#ffffff"
                        stroke="#000000"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />
                      <line x1="7" y1="0" x2="27" y2="0" stroke="#ffffff" strokeWidth="5" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sierra-Style Branching Dialogue Choice Panel */}
      {state.activeDialogue && (
        <div
          role="dialog"
          aria-label={`Gesprek met ${state.activeDialogue.npcName}`}
          onMouseEnter={() => setHoveredHotspot(null)}
          className="absolute left-3 right-3 bottom-3 z-40 svga-hud p-2.5 sm:p-3 max-w-2xl mx-auto"
          style={{ cursor: 'default' }}
        >
          <div className="flex items-center justify-between gap-2 mb-2 border-b border-white/15 pb-1.5">
            <span className="text-[13px] sm:text-[15px] font-bold uppercase tracking-wider text-[#fde047]">
              {state.activeDialogue.npcName}
            </span>
            <button
              type="button"
              onClick={onCloseDialogue}
              className="svga-btn px-2 py-0.5 text-[12px] font-bold uppercase text-gray-200 cursor-pointer"
            >
              Sluiten
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            {state.activeDialogue.options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectDialogueOption(opt.id)}
                className="text-left px-2.5 py-1.5 bg-[#1b1e23] hover:bg-[#2a3440] border border-[#434a54] hover:border-sky-400 text-[#e5e7eb] hover:text-[#7dd3fc] text-[14px] sm:text-[16px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <span className="text-[#9ca3af] mr-2 tabular-nums">
                  {idx + 1}.
                </span>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Death / Impact Screen FX */}
      {isOverdose && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-45"
          style={{
            background:
              'radial-gradient(circle, rgba(236,72,153,0.18) 25%, rgba(185,28,28,0.72) 100%)',
          }}
        />
      )}
      {isGunshot && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-45 animate-impact-flash bg-amber-100"
        />
      )}
      {isStab && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-45 animate-impact-flash bg-red-600/80"
        />
      )}

      {/* White Pixel-Art Hand Cursor + Dynamic Hover Action Tooltip */}
      {cursorPos && !state.activeDialogue && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-50 hidden md:flex items-center gap-2"
          style={{
            left: `${cursorPos.x}px`,
            top: `${cursorPos.y}px`,
            transform: 'translate(-4px, -2px)',
          }}
        >
          {/* Classic White Pixel-Hand Pointer SVG */}
          <svg
            viewBox="0 0 28 28"
            className="w-8 h-8 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)]"
          >
            <path
              d="M8 2 L12 2 L12 10 L15 8 L18 9 L18 11 L21 10 L23 12 L23 14 L25 14 L26 16 L24 23 L19 26 L11 26 L7 22 L3 15 L5 12 L8 14 Z"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="2.2"
              strokeLinejoin="miter"
            />
            <line x1="12" y1="10" x2="12" y2="16" stroke="#000000" strokeWidth="1.6" />
            <line x1="17" y1="10" x2="17" y2="16" stroke="#000000" strokeWidth="1.6" />
            <line x1="21" y1="12" x2="21" y2="17" stroke="#000000" strokeWidth="1.6" />
          </svg>

          {hoverLabel && (
            <span className="svga-tooltip-text text-[18px] text-white whitespace-nowrap">
              {hoverLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
