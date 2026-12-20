import React, { useEffect, useRef, useState } from 'react';
import { PORTRAIT_SOURCE_ASSET } from '../game/data';

interface PlayerHudProps {
  level: number;
  exp: number;
  maxExp: number;
  doseCount: number;
}

export const PlayerHud: React.FC<PlayerHudProps> = ({
  level,
  exp,
  maxExp,
  doseCount,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [portraitReady, setPortraitReady] = useState(false);

  // Crop the exact Gabber avatar portrait from the reference image
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      // Portrait frame inside the 2474x1664 hal_253ca1e1.jpeg reference image
      const sx = Math.round(w * 0.015);
      const sy = Math.round(h * 0.025);
      const sw = Math.round(w * 0.078);
      const sh = Math.round(h * 0.118);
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
    img.src = PORTRAIT_SOURCE_ASSET;
    return () => {
      active = false;
    };
  }, []);

  const pct = Math.max(0, Math.min(100, Math.round((exp / maxExp) * 100)));

  return (
    <aside
      aria-label="Spelerstatus"
      data-testid="player-hud"
      className="svga-hud pointer-events-none select-none flex items-center gap-2 sm:gap-2.5 p-1.5 sm:p-2"
      style={{
        position: 'absolute',
        left: '0.5%',
        top: '1.0%',
        width: '28.0%',
        minWidth: '210px',
        height: '14.8%',
        minHeight: '68px',
        zIndex: 35,
      }}
    >
      {/* Avatar Portrait Box */}
      <div className="relative h-full aspect-square shrink-0 bg-[#181a1f] border border-[#0b0c0f] shadow-[inset_0_1px_4px_rgba(0,0,0,0.85)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={96}
          height={96}
          className={`w-full h-full object-cover ${portraitReady ? 'opacity-100' : 'opacity-0'}`}
          aria-label="Gabber portret"
        />
        {!portraitReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#2b2e35]">
            <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
              <ellipse cx="24" cy="21" rx="11" ry="13" fill="#e2b698" />
              <circle cx="19" cy="21" r="4" fill="#111" stroke="#444" strokeWidth="1" />
              <circle cx="29" cy="21" r="4" fill="#111" stroke="#444" strokeWidth="1" />
              <line x1="23" y1="21" x2="25" y2="21" stroke="#222" strokeWidth="1.5" />
              <path d="M10 46 Q24 34 38 46 Z" fill="#a21caf" />
            </svg>
          </div>
        )}
      </div>

      {/* Stats Column */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-0.5 pr-1">
        <div className="leading-none space-y-0.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[13px] sm:text-[15px] md:text-[17px] font-bold tracking-wide text-[#f3f4f6] uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000]">
              NAME: GABBER
            </span>
            {doseCount > 0 && (
              <span className="text-[10px] sm:text-[11px] font-bold text-[#4ade80] tracking-wider whitespace-nowrap">
                195 BPM
              </span>
            )}
          </div>
          <div className="text-[12px] sm:text-[14px] md:text-[16px] font-bold tracking-wide text-[#e5e7eb] uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000] tabular-nums">
            LEVEL: {level}
          </div>
        </div>

        {/* Classic Green EXP Bar */}
        <div
          className="relative w-full h-4 sm:h-5 bg-[#121417] border border-[#525864] shadow-[inset_0_1px_4px_rgba(0,0,0,0.9)] overflow-hidden"
          role="progressbar"
          aria-valuenow={exp}
          aria-valuemin={0}
          aria-valuemax={maxExp}
          aria-label={`Ervaringspunten ${exp} van ${maxExp}`}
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
              {exp}/{maxExp}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
