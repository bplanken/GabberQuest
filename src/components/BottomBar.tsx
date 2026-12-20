import React, { useState } from 'react';
import { ITEMS, VERBS } from '../game/data';
import type { MusicTrack } from '../game/music';
import type { ItemId, VerbId } from '../game/types';
import { useIsDesktop } from '../hooks/useIsDesktop';
import { ItemIcon } from './ItemIcons';

interface BottomBarProps {
  selectedVerb: VerbId;
  selectedItem: ItemId | null;
  inventory: ItemId[];
  currentTrack: MusicTrack;
  isMuted: boolean;
  onSelectVerb: (verb: VerbId) => void;
  onClickItem: (item: ItemId) => void;
  onToggleMute: () => void;
  onNextTrack: () => void;
  onOpenMenu: () => void;
}

const SLOT_COUNT = 6;

export const BottomBar: React.FC<BottomBarProps> = ({
  selectedVerb,
  selectedItem,
  inventory,
  currentTrack,
  isMuted,
  onSelectVerb,
  onClickItem,
  onToggleMute,
  onNextTrack,
  onOpenMenu,
}) => {
  const [pageOffset, setPageOffset] = useState(0);
  const isDesktop = useIsDesktop();

  const maxOffset = Math.max(0, inventory.length - SLOT_COUNT);
  const clampedOffset = Math.min(pageOffset, maxOffset);
  const visibleItems: Array<ItemId | null> = Array.from(
    { length: SLOT_COUNT },
    (_, i) => inventory[clampedOffset + i] ?? null
  );

  return (
    <section
      aria-label="Spelbesturing, muziek en inventory"
      className="svga-panel w-full shrink-0 px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] md:px-3 md:py-2"
    >
      {/* INTEGRATED HARDCORE MUSIC DECK (and compact MENU button on mobile) */}
      <div
        data-testid="music-hud"
        className="flex items-center justify-between gap-2 mb-1.5 px-2 py-1 bg-[#14171c] border border-[#0b0c0e] shadow-[inset_0_1px_4px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1 leading-tight">
          <svg
            viewBox="0 0 24 24"
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
              isMuted ? 'text-[#64748b]' : 'text-[#4ade80]'
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>

          <div className="flex items-baseline gap-1.5 min-w-0 truncate">
            <span
              data-testid="music-artist"
              className="text-[11px] sm:text-[12px] md:text-[13px] font-extrabold tracking-wide text-[#fde047] shrink-0 drop-shadow-[0_1px_1px_#000]"
              title={currentTrack.artist}
            >
              {currentTrack.artist}
            </span>
            <span className="text-white/35 text-[11px] shrink-0" aria-hidden="true">
              —
            </span>
            <span
              data-testid="music-title"
              className="text-[11px] sm:text-[12px] md:text-[13px] font-semibold text-[#f8fafc] truncate drop-shadow-[0_1px_1px_#000]"
              title={currentTrack.title}
            >
              {currentTrack.title}
            </span>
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
            className={`svga-btn w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center cursor-pointer shrink-0 ${
              isMuted ? 'text-[#f87171]' : 'text-[#e5e7eb]'
            }`}
          >
            {isMuted ? (
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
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
                className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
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
            className="svga-btn w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-[#e5e7eb] cursor-pointer shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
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

          {!isDesktop && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open spelmenu"
              className="svga-btn h-7 px-2.5 ml-0.5 text-[12px] font-bold tracking-wider uppercase text-[#fde047] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              MENU
            </button>
          )}
        </div>
      </div>

      {/* MAIN SVGA CONTROL ROW: Verbs + Inventory (+ Desktop MENU & Logo) */}
      <div className="flex flex-col md:flex-row items-stretch justify-between gap-1.5 md:gap-3">
        {/* LEFT: 2x3 Verb Grid */}
        <div
          className="grid grid-cols-3 gap-1 md:gap-1.5 md:w-[34%] shrink-0"
          role="group"
          aria-label="Actiewerkwoorden"
        >
          {VERBS.map((verb) => {
            const isActive = selectedVerb === verb.id;
            return (
              <button
                key={verb.id}
                type="button"
                onClick={() => onSelectVerb(verb.id)}
                aria-pressed={isActive}
                title={`${verb.label} (toets ${verb.hotkey})`}
                className={`svga-btn min-h-[32px] md:min-h-[36px] px-1 py-0.5 md:px-1.5 md:py-1 text-[12px] sm:text-[13px] md:text-[15px] lg:text-[16px] font-bold tracking-wide uppercase whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isActive ? 'svga-btn-active' : 'text-[#e5e7eb]'
                }`}
              >
                {verb.label}
              </button>
            );
          })}
        </div>

        {/* CENTER: 6 Square Inventory Slots */}
        <div className="flex items-center justify-center gap-1 flex-1 min-w-0 md:border-x md:border-[#141619] md:px-2.5">
          {inventory.length > SLOT_COUNT && (
            <button
              type="button"
              onClick={() => setPageOffset((p) => Math.max(0, p - 1))}
              disabled={clampedOffset === 0}
              aria-label="Vorige items"
              className="svga-btn w-6 h-11 md:h-12 flex items-center justify-center text-sm font-bold text-gray-200 disabled:opacity-35 cursor-pointer"
            >
              ‹
            </button>
          )}

          <div
            className="grid grid-cols-6 gap-1 md:gap-1.5 w-full max-w-[460px]"
            role="group"
            aria-label="Inventory"
          >
            {visibleItems.map((itemId, idx) => {
              if (!itemId) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="svga-slot aspect-square max-h-[52px] md:max-h-none mx-auto w-full flex items-center justify-center opacity-70"
                    aria-label={`Leeg vakje ${idx + 1}`}
                  />
                );
              }

              const def = ITEMS[itemId];
              const isSelected = selectedItem === itemId;
              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => onClickItem(itemId)}
                  aria-label={`${def.name}${isSelected ? ' (geselecteerd)' : ''}`}
                  aria-pressed={isSelected}
                  title={`${def.name}: ${def.description}`}
                  className={`relative aspect-square max-h-[52px] md:max-h-none mx-auto w-full p-1 flex flex-col items-center justify-center cursor-pointer transition-transform duration-100 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected ? 'svga-slot-active' : 'svga-slot'
                  }`}
                >
                  <ItemIcon
                    itemId={itemId}
                    className="w-[84%] h-[84%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]"
                  />
                  <span className="sr-only">{def.shortName}</span>
                </button>
              );
            })}
          </div>

          {inventory.length > SLOT_COUNT && (
            <button
              type="button"
              onClick={() => setPageOffset((p) => Math.min(maxOffset, p + 1))}
              disabled={clampedOffset >= maxOffset}
              aria-label="Volgende items"
              className="svga-btn w-6 h-11 md:h-12 flex items-center justify-center text-sm font-bold text-gray-200 disabled:opacity-35 cursor-pointer"
            >
              ›
            </button>
          )}
        </div>

        {/* RIGHT (Desktop only): MENU Button & GABBER QUEST Stacked Logo */}
        {isDesktop && (
          <div className="flex items-center justify-end gap-3 md:w-[22%] shrink-0 px-1">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open spelmenu"
              className="svga-btn min-h-[38px] px-4 py-1.5 text-[15px] sm:text-[16px] font-bold tracking-wider uppercase text-[#e5e7eb] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              MENU
            </button>

            <div
              className="svga-logo-text flex flex-col items-center justify-center leading-[0.88] select-none shrink-0"
              aria-hidden="true"
            >
              <span className="text-[22px] sm:text-[25px] lg:text-[27px] tracking-wider">
                GABBER
              </span>
              <span className="text-[22px] sm:text-[25px] lg:text-[27px] tracking-widest">
                QUEST
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
