import React, { useEffect, useRef, useState } from 'react';
import { getLocationNpc, ITEMS, SCENE_ASSETS, SCENES, VERBS } from '../game/data';
import { getHoverActionLabel, getVisibleHotspots } from '../game/engine';
import type { GameState, HotspotDef } from '../game/types';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { NpcHud } from './NpcHud';
import { PlayerHud } from './PlayerHud';

interface SceneViewportProps {
  state: GameState;
  onHotspotClick: (hotspotId: string) => void;
  onSelectDialogueOption: (optionId: string) => void;
  onCloseDialogue: () => void;
}

export const SceneViewport: React.FC<SceneViewportProps> = ({
  state,
  onHotspotClick,
  onSelectDialogueOption,
  onCloseDialogue,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<HotspotDef | null>(null);
  const isDesktop = useIsDesktop();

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

  const activeVerbDef = VERBS.find((v) => v.id === state.selectedVerb) ?? VERBS[1];
  const activeActionSummary = state.selectedItem
    ? `${activeVerbDef.label}: ${ITEMS[state.selectedItem].shortName}`
    : activeVerbDef.label;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !stageRef.current) return;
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
      data-testid="scene-viewport"
      className={`relative w-full flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0b0d10] select-none ${
        isOverdose ? 'animate-overdose-shake' : ''
      }`}
    >
      {/* TOP HUD BAR: Side-by-side strip on mobile, floating SVGA overlays on desktop via md:contents */}
      <div className="flex md:contents items-stretch gap-1 px-1.5 py-1 bg-[#0b0d10] border-b border-white/10 shrink-0">
        <PlayerHud
          level={state.level}
          exp={state.exp}
          maxExp={state.maxExp}
          doseCount={state.flags.doseCount}
        />
        {activeNpc && <NpcHud npc={activeNpc} />}
      </div>

      {/* MOBILE LOCATION + ACTIVE VERB STRIP */}
      <div className="flex md:hidden items-center justify-between gap-2 px-2.5 py-1 bg-[#141820] border-b border-white/10 shrink-0">
        <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#fde047] truncate">
          {sceneMeta.title}
        </span>
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#7dd3fc] whitespace-nowrap">
          ACTIE: {activeActionSummary}
        </span>
      </div>

      {/* DESKTOP COMPACT TOP-CENTER LOCATION PLAQUE (covers baked-in header cleanly) */}
      <div
        data-testid="location-hud"
        className="svga-hud hidden md:flex items-center justify-center absolute top-[1.0%] left-1/2 -translate-x-1/2 z-35 px-4 py-1.5 min-w-[230px] max-w-[38%] pointer-events-none"
      >
        <div className="text-center leading-tight min-w-0">
          <div className="text-[14px] font-extrabold tracking-wider uppercase text-[#fde047] truncate drop-shadow-[0_1px_1px_#000]">
            {sceneMeta.title}
          </div>
          <div className="text-[11px] font-semibold tracking-wide text-[#cbd5e1] truncate">
            {sceneMeta.subtitle}
          </div>
        </div>
      </div>

      {/* SCENE STAGE: Exact 4:3 full-width framing on mobile (top baked HUD cropped cleanly), full frame on desktop */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="svga-cursor-stage relative w-full overflow-hidden bg-black shrink-0 md:flex-1 md:min-h-0"
      >
        <div className="relative w-full aspect-[4/3] -mt-[11.5%] md:mt-0 md:aspect-auto md:h-full">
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

          {/* Interactive Scene Hotspots (pixel-accurate on both mobile 4:3 and desktop 4:3) */}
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
                {/* Crisp High-Contrast Directional Location Exit Signs */}
                {hotspot.isExit && (!hotspot.hideExitSign || isHovered) && (
                  <span className="svga-exit-sign pointer-events-none w-full h-full inline-flex items-center justify-center gap-0.5 sm:gap-1.5 md:gap-2 px-1 sm:px-2 md:px-3 py-0.5 md:py-1 text-[9px] sm:text-[13px] md:text-[20px] font-extrabold uppercase tracking-wide md:tracking-wider text-white whitespace-nowrap">
                    {hotspot.exitDirection === 'left' && (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-2.5 h-2.5 sm:w-4 sm:h-4 md:w-5 md:h-5 shrink-0"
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
                        className="w-2.5 h-2.5 sm:w-4 sm:h-4 md:w-5 md:h-5 shrink-0"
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
                        className="w-2.5 h-2.5 sm:w-4 sm:h-4 md:w-5 md:h-5 shrink-0"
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

          {/* DESKTOP: Iconic Floating White Comic Speech Balloons with Directional Tails */}
          {isDesktop && state.speechQueue.length > 0 && (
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
                      className="svga-balloon relative flex items-center justify-center px-5 py-3.5 text-center"
                      style={{
                        minHeight: isLong ? '106px' : '114px',
                        borderRadius: isLong ? '46px' : '50% / 50%',
                      }}
                    >
                      <p
                        className={`svga-speech ${
                          isLong ? 'text-[17px] lg:text-[19px]' : 'text-[19px] lg:text-[22px]'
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
                          <line
                            x1="9"
                            y1="0"
                            x2="29"
                            y2="0"
                            stroke="#ffffff"
                            strokeWidth="5"
                          />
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
                          <line
                            x1="7"
                            y1="0"
                            x2="27"
                            y2="0"
                            stroke="#ffffff"
                            strokeWidth="5"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* White Pixel-Art Hand Cursor + Dynamic Hover Action Tooltip (Desktop) */}
          {isDesktop && cursorPos && !state.activeDialogue && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-50 flex items-center gap-2"
              style={{
                left: `${cursorPos.x}px`,
                top: `${cursorPos.y}px`,
                transform: 'translate(-4px, -2px)',
              }}
            >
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
      </div>

      {/* MOBILE: Dedicated Non-Overlapping Comic Speech Area directly beneath the 4:3 scene */}
      {!isDesktop && (
        <div
          aria-live="polite"
          data-testid="speech-balloons"
          className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 bg-[#0c0f15] border-t border-white/15 flex flex-col justify-center gap-1.5"
        >
          {state.speechQueue.length > 0 ? (
            state.speechQueue.map((line) => {
              const isPlayer = line.speaker === 'player';
              const speakerLabel = isPlayer
                ? 'GABBER'
                : line.speaker === 'npc_pink'
                  ? 'ANITA'
                  : activeNpc?.name ?? 'REACTIE';
              const badgeColor = isPlayer
                ? 'bg-[#0284c7] text-white'
                : line.speaker === 'npc_pink'
                  ? 'bg-[#db2777] text-white'
                  : 'bg-[#ca8a04] text-black';
              const alignClass = isPlayer ? 'self-start mr-4' : 'self-end ml-4';

              return (
                <div
                  key={line.id}
                  data-testid="speech-balloon"
                  className={`${alignClass} max-w-[94%] bg-white border-2 border-black rounded-2xl px-3 py-1.5 shadow-[0_3px_8px_rgba(0,0,0,0.65)]`}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider shrink-0 mt-0.5 ${badgeColor}`}
                    >
                      {speakerLabel}
                    </span>
                    <p className="text-[14px] font-extrabold leading-snug text-[#0f172a]">
                      {line.text}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center text-[12px] font-semibold tracking-wide text-[#94a3b8]">
              Tik op een persoon, voorwerp of bordje in de scène
            </p>
          )}
        </div>
      )}

      {/* Sierra-Style Branching Dialogue Choice Panel */}
      {state.activeDialogue && (
        <div
          role="dialog"
          aria-label={`Gesprek met ${state.activeDialogue.npcName}`}
          onMouseEnter={() => setHoveredHotspot(null)}
          className="absolute left-2 right-2 md:left-3 md:right-3 bottom-2 md:bottom-3 z-40 svga-hud p-2.5 sm:p-3 max-w-2xl mx-auto max-h-[75%] overflow-y-auto"
          style={{ cursor: 'default' }}
        >
          <div className="flex items-center justify-between gap-2 mb-2 border-b border-white/15 pb-1.5">
            <span className="text-[13px] sm:text-[15px] font-bold uppercase tracking-wider text-[#fde047]">
              {state.activeDialogue.npcName}
            </span>
            <button
              type="button"
              onClick={onCloseDialogue}
              className="svga-btn px-2.5 py-1 text-[12px] font-bold uppercase text-gray-200 cursor-pointer"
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
                className="text-left px-2.5 py-2 md:py-1.5 bg-[#1b1e23] hover:bg-[#2a3440] border border-[#434a54] hover:border-sky-400 text-[#e5e7eb] hover:text-[#7dd3fc] text-[14px] sm:text-[16px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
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
    </div>
  );
};
