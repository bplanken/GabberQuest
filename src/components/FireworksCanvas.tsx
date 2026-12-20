import React, { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  twinkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

const PALETTE = [
  '#fde047', // gold
  '#f472b6', // gabber pink
  '#38bdf8', // laser cyan
  '#4ade80', // rave green
  '#fb923c', // warm orange
  '#c084fc', // ultraviolet
  '#ffffff', // flash white
];

export const FireworksCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let rafId = 0;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    const pickColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

    const explode = (cx: number, cy: number, primaryColor: string) => {
      const secondaryColor = pickColor();
      const count = 42 + Math.floor(Math.random() * 26);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.6 + Math.random() * 4.4;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: i % 3 === 0 ? secondaryColor : primaryColor,
          size: 1.8 + Math.random() * 2.2,
          gravity: 0.045 + Math.random() * 0.02,
          twinkle: Math.random() < 0.35,
        });
      }

      // Bright core flash sparks
      for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 1.6;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.035,
          color: '#ffffff',
          size: 2.4,
          gravity: 0.02,
          twinkle: false,
        });
      }
    };

    const launchRocket = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const targetY = height * (0.10 + Math.random() * 0.42);
      rockets.push({
        x,
        y: height + 8,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(6.8 + Math.random() * 3.2),
        targetY,
        color: pickColor(),
        trail: [],
      });
    };

    // Immediate opening salvo so fireworks are visible right away
    explode(width * 0.22, height * 0.24, '#fde047');
    explode(width * 0.78, height * 0.22, '#f472b6');
    explode(width * 0.5, height * 0.16, '#38bdf8');
    launchRocket();

    let lastLaunch = performance.now();
    let nextInterval = 420;

    const tick = (now: number) => {
      // Gently fade previous frame for luminous trails without darkening the scene
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (now - lastLaunch >= nextInterval) {
        launchRocket();
        if (Math.random() < 0.35) {
          launchRocket();
        }
        lastLaunch = now;
        nextInterval = 420 + Math.random() * 440;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.055;

        // Draw rocket trail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.beginPath();
          ctx.fillStyle = r.color;
          ctx.globalAlpha = ratio * 0.85;
          ctx.arc(pt.x, pt.y, 1.5 + ratio * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + s.gravity;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() < 0.35 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="fireworks-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
};
