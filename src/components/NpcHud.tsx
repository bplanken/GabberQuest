import React, { useEffect, useRef, useState } from 'react';
import type { NpcProfile } from '../game/types';

interface NpcHudProps {
  npc: NpcProfile;
}

export const NpcHud: React.FC<NpcHudProps> = ({ npc }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [portraitReady, setPortraitReady] = useState(false);

  useEffect(() => {
    setPortraitReady(false);
    if (!npc.portrait) return;

    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const crop = npc.portrait;

    img.onload = () => {
      if (!active || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const sx = Math.round(w * crop.sx);
      const sy = Math.round(h * crop.sy);
      const sw = Math.round(w * crop.sw);
      const sh = Math.round(h * crop.sh);
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(
        img,
        sx,
        sy,
        sw,
        sh,
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height
      );
      setPortraitReady(true);
    };
    img.src = crop.src;

    return () => {
      active = false;
    };
  }, [npc.id, npc.portrait]);

  const pct = Math.max(0, Math.min(100, Math.round((npc.exp / npc.maxExp) * 100)));
  const isLongName = npc.name.length > 14;

  return (
    <aside
      aria-label={`Gesprekspartner: ${npc.name}`}
      data-testid="npc-hud"
      className="svga-hud pointer-events-none select-none flex items-center gap-2 sm:gap-2.5 p-1.5 sm:p-2"
      style={{
        position: 'absolute',
        right: '0.5%',
        top: '1.0%',
        width: '28.0%',
        minWidth: '185px',
        height: '14.8%',
        minHeight: '68px',
        zIndex: 35,
      }}
    >
      {/* NPC Portrait Box */}
      <div className="relative h-full aspect-square shrink-0 bg-[#181a1f] border border-[#0b0c0f] shadow-[inset_0_1px_4px_rgba(0,0,0,0.85)] overflow-hidden">
        {npc.portrait && (
          <canvas
            ref={canvasRef}
            width={96}
            height={96}
            className={`w-full h-full object-cover ${portraitReady ? 'opacity-100' : 'opacity-0'}`}
            aria-label={`${npc.name} portret`}
          />
        )}
        {(!npc.portrait || !portraitReady) && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#23262c]">
            <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
              <rect x="6" y="4" width="36" height="40" fill="#2c3038" stroke="#111" strokeWidth="2" />
              <ellipse cx="24" cy="20" rx="9" ry="11" fill="#d6b49c" />
              <path d="M16 18 L22 20 M32 18 L26 20" stroke="#111" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="19.5" cy="21.5" r="2" fill="#111" />
              <circle cx="28.5" cy="21.5" r="2" fill="#111" />
              <path d="M19 27 Q24 24 29 27" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
              <path d="M11 44 Q24 33 37 44 Z" fill="#b91c1c" />
            </svg>
          </div>
        )}
      </div>

      {/* NPC Stats Column */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-0.5 pr-1">
        <div className="leading-none space-y-0.5">
          <div
            className={`${
              isLongName
                ? 'text-[11px] sm:text-[13px] md:text-[14px]'
                : 'text-[13px] sm:text-[15px] md:text-[17px]'
            } font-bold tracking-wide text-[#f3f4f6] uppercase truncate drop-shadow-[0_1px_1px_#000]`}
            title={`NAME: ${npc.name}`}
          >
            NAME: {npc.name}
          </div>
          <div className="text-[12px] sm:text-[14px] md:text-[16px] font-bold tracking-wide text-[#e5e7eb] uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000] tabular-nums">
            LEVEL: {npc.level}
          </div>
        </div>

        {/* Classic Green EXP Bar matching PlayerHud */}
        <div
          className="relative w-full h-4 sm:h-5 bg-[#121417] border border-[#525864] shadow-[inset_0_1px_4px_rgba(0,0,0,0.9)] overflow-hidden"
          aria-label={`${npc.name} niveau ${npc.level}`}
        >
          <div
            className="h-full transition-[width] duration-300 ease-out"
            style={{
              width: `${pct}%`,
              background:
                'linear-gradient(180deg, #4ade80 0%, #22c55e 45%, #15803d 100%)',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-between px-1.5 text-[11px] sm:text-[12px] md:text-[13px] font-bold text-white leading-none tabular-nums drop-shadow-[0_1px_1px_#000]">
            <span>EXP:</span>
            <span className="mx-auto pr-2">
              {npc.exp}/{npc.maxExp}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
