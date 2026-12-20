import React, { useState } from 'react';
import { ITEMS, VERBS } from '../game/data';
import type { ItemId, VerbId } from '../game/types';
import { ItemIcon } from './ItemIcons';

interface BottomBarProps {
  selectedVerb: VerbId;
  selectedItem: ItemId | null;
  inventory: ItemId[];
  onSelectVerb: (verb: VerbId) => void;
  onClickItem: (item: ItemId) => void;
  onOpenMenu: () => void;
}

const SLOT_COUNT = 6;

export const BottomBar: React.FC<BottomBarProps> = ({
  selectedVerb,
  selectedItem,
  inventory,
  onSelectVerb,
  onClickItem,
  onOpenMenu,
}) => {
  const [pageOffset, setPageOffset] = useState(0);

  const maxOffset = Math.max(0, inventory.length - SLOT_COUNT);
  const clampedOffset = Math.min(pageOffset, maxOffset);
  const visibleItems: Array<ItemId | null> = Array.from(
    { length: SLOT_COUNT },
    (_, i) => inventory[clampedOffset + i] ?? null
  );

  return (
    <section
      aria-label="Spelbesturing en inventory"
      className="svga-panel w-full shrink-0 px-2 py-1.5 sm:px-3 sm:py-2"
    >
      <div className="flex flex-col md:flex-row items-stretch justify-between gap-2 md:gap-3">
        {/* LEFT: 2x3 Verb Grid */}
        <div
          className="grid grid-cols-3 gap-1.5 md:w-[34%] shrink-0"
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
                className={`svga-btn min-h-[36px] sm:min-h-[38px] px-1.5 py-1 text-[13px] sm:text-[15px] lg:text-[16px] font-bold tracking-wide uppercase whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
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
              className="svga-btn w-6 h-12 flex items-center justify-center text-sm font-bold text-gray-200 disabled:opacity-35 cursor-pointer"
            >
              ‹
            </button>
          )}

          <div
            className="grid grid-cols-6 gap-1.5 w-full max-w-[460px]"
            role="group"
            aria-label="Inventory"
          >
            {visibleItems.map((itemId, idx) => {
              if (!itemId) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="svga-slot aspect-square flex items-center justify-center opacity-70"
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
                  className={`relative aspect-square p-1 flex flex-col items-center justify-center cursor-pointer transition-transform duration-100 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected ? 'svga-slot-active' : 'svga-slot'
                  }`}
                >
                  <ItemIcon
                    itemId={itemId}
                    className="w-[82%] h-[82%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]"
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
              className="svga-btn w-6 h-12 flex items-center justify-center text-sm font-bold text-gray-200 disabled:opacity-35 cursor-pointer"
            >
              ›
            </button>
          )}
        </div>

        {/* RIGHT: MENU Button & GABBER QUEST Stacked Logo */}
        <div className="flex items-center justify-between md:justify-end gap-3 md:w-[22%] shrink-0 px-1">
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
            <span className="text-[22px] sm:text-[26px] lg:text-[28px] tracking-wider">
              GABBER
            </span>
            <span className="text-[22px] sm:text-[26px] lg:text-[28px] tracking-widest">
              QUEST
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
