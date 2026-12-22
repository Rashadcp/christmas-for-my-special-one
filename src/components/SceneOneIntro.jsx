import SantaFlight from './SantaFlight.jsx';
import { useState, useEffect, useMemo } from 'react';
import { playBalloonPop, playChime } from '../utils/sound.js';

const BALLOONS = [
  { id: 0, color: '#e63946', glow: '#ff6b77', delay: '0s', bobDur: '3.0s', offsetClass: 'mt-4' },
  { id: 1, color: '#f4b942', glow: '#ffe082', delay: '0.16s', bobDur: '3.4s', offsetClass: '-mt-6' },
  { id: 2, color: '#2a9d8f', glow: '#6fe3d4', delay: '0.3s', bobDur: '2.9s', offsetClass: 'mt-2' },
  { id: 3, color: '#f2a2c0', glow: '#ffd6e6', delay: '0.44s', bobDur: '3.6s', offsetClass: '-mt-4' },
];

function BurstEffect({ color }) {
  const dots = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const dist = 48 + Math.random() * 44;
        return {
          id: i,
          tx: `${Math.cos(angle) * dist}px`,
          ty: `${Math.sin(angle) * dist}px`,
          size: 5 + (i % 3) * 3,
          col: i % 2 === 0 ? color : '#fff8ee',
        };
      }),
    [color]
  );

  return (
    <div className="pointer-events-none relative flex h-24 w-24 items-center justify-center">
      {dots.map((d) => (
        <span
          key={d.id}
          className="pop-particle absolute rounded-full"
          style={{
            width: d.size,
            height: d.size,
            backgroundColor: d.col,
            '--tx': d.tx,
            '--ty': d.ty,
          }}
        />
      ))}
    </div>
  );
}

export function SceneOneIntro({ onComplete }) {
  const [phase, setPhase] = useState('sleigh'); // 'sleigh' | 'balloons'
  const [popped, setPopped] = useState([]);
  const [justPopped, setJustPopped] = useState([]);

  const stars = useMemo(
    () =>
      Array.from({ length: 68 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 23) % 68}%`,
        size: 1.5 + (i % 3) * 1.1,
        dur: `${2.2 + (i % 5) * 0.55}s`,
        delay: `${(i % 7) * 0.35}s`,
      })),
    []
  );

  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 29) % 100}%`,
        size: 2.5 + (i % 4) * 1.5,
        dur: `${7 + (i % 6) * 1.6}s`,
        delay: `-${(i * 1.1) % 10}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 12)}px`,
      })),
    []
  );

  // After Santa finishes gliding left -> right, bring up the 4 balloons
  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('balloons');
    }, 6400);
    return () => clearTimeout(timer);
  }, []);

  const handlePop = (id) => {
    if (popped.includes(id)) return;
    playBalloonPop();
    const nextPopped = [...popped, id];
    setPopped(nextPopped);
    setJustPopped((prev) => [...prev, id]);

    setTimeout(() => {
      setJustPopped((prev) => prev.filter((item) => item !== id));
    }, 700);

    if (nextPopped.length === 4) {
      playChime(1046.5, 0.7, 0.08);
      setTimeout(() => {
        onComplete();
      }, 650);
    }
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#04101d] via-[#0a2239] to-[#13384a]">
      {/* Crescent Moon */}
      <div className="pointer-events-none absolute right-[8%] top-[8%] h-16 w-16 rounded-full bg-[#fff6d6] shadow-[0_0_60px_rgba(255,244,200,0.55)] sm:right-[12%] sm:top-[10%] sm:h-28 sm:w-28">
        <div className="absolute -right-1.5 -top-1.5 h-16 w-16 rounded-full bg-[#061524] sm:-right-2 sm:-top-2 sm:h-28 sm:w-28" />
      </div>

      {/* Twinkling starfield */}
      <div className="pointer-events-none absolute inset-0">
        {stars.map((s) => (
          <span
            key={s.id}
            className="star-twinkle absolute rounded-full bg-[#fff9e8]"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              '--dur': s.dur,
              '--delay': s.delay,
            }}
          />
        ))}
      </div>

      {/* Falling snow */}
      <div className="pointer-events-none absolute inset-0">
        {flakes.map((f) => (
          <span
            key={f.id}
            className="snowflake absolute top-0 rounded-full bg-white/85"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              '--dur': f.dur,
              '--delay': f.delay,
              '--drift': f.drift,
            }}
          />
        ))}
      </div>

      {/* Glowing aurora mist */}
      <div className="pointer-events-none absolute inset-x-0 top-[18%] h-56 bg-gradient-to-r from-emerald-400/0 via-emerald-300/[0.08] to-sky-300/0 blur-3xl" />

      {phase === 'sleigh' && (
        <>
          <SantaFlight />
          <div className="flight-greeting font-script">Merry Christmas</div>
        </>
      )}

      {/* 4 Poppable Balloons floating from bottom to center */}
      {phase === 'balloons' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center px-6">
          <div className="grid grid-cols-2 place-items-center gap-x-10 gap-y-4 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-12">
            {BALLOONS.map((b) => {
              const isPopped = popped.includes(b.id);
              const isBursting = justPopped.includes(b.id);

              if (isPopped && isBursting) {
                return (
                  <div key={b.id} className={b.offsetClass}>
                    <BurstEffect color={b.color} />
                  </div>
                );
              }
              if (isPopped) {
                return <div key={b.id} className="h-24 w-20 sm:h-36 sm:w-28" />;
              }

              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handlePop(b.id)}
                  className={`balloon-rise group cursor-pointer border-0 bg-transparent p-0 focus:outline-none ${b.offsetClass}`}
                  style={{ animationDelay: b.delay }}
                  aria-label="Pop balloon"
                >
                  <div
                    className="balloon-bob flex flex-col items-center transition-transform duration-150 group-hover:scale-110 group-active:scale-90"
                    style={{ '--dur': b.bobDur, '--delay': b.delay }}
                  >
                    {/* Glossy balloon body */}
                    <div
                      className="relative h-28 w-24 rounded-[50%_50%_46%_46%/56%_56%_44%_44%] sm:h-36 sm:w-28"
                      style={{
                        background: `radial-gradient(circle at 32% 28%, #ffffffcc 0%, ${b.glow} 22%, ${b.color} 68%, #00000044 100%)`,
                        boxShadow: `0 18px 42px ${b.color}66, inset -6px -10px 18px rgba(0,0,0,0.22)`,
                      }}
                    >
                      <span className="absolute left-5 top-5 h-7 w-3.5 rotate-[24deg] rounded-full bg-white/55 blur-[1px]" />
                    </div>
                    {/* Knot */}
                    <div
                      className="-mt-1 h-2.5 w-3.5"
                      style={{
                        backgroundColor: b.color,
                        clipPath: 'polygon(0 0, 100% 0, 65% 100%, 35% 100%)',
                      }}
                    />
                    {/* Curly string */}
                    <svg width="20" height="58" viewBox="0 0 20 58" className="-mt-0.5 opacity-80">
                      <path
                        d="M10 0 Q18 14 10 28 T10 58"
                        stroke="#fff8ee"
                        strokeWidth="1.6"
                        fill="none"
                      />
                    </svg>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Layered snowy hills & pine silhouettes at bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-36 w-full sm:h-48">
          <path
            d="M0 150 Q260 90 540 140 T1120 110 T1440 145 L1440 220 L0 220 Z"
            fill="#0d2638"
          />
          <path
            d="M0 170 Q320 125 680 165 T1280 140 L1440 155 L1440 220 L0 220 Z"
            fill="#eaf4fb"
          />
          {/* Minimalist winter pines */}
          {[90, 145, 220, 420, 1060, 1130, 1210, 1340].map((x, idx) => {
            const h = 48 + (idx % 3) * 18;
            const y = 166 + (idx % 2) * 8;
            return (
              <g key={x} transform={`translate(${x}, ${y})`}>
                <polygon points={`0,-${h} -16,0 16,0`} fill="#0b2e26" />
                <polygon points={`0,-${h + 14} -12,-${h * 0.4} 12,-${h * 0.4}`} fill="#103d32" />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
