import SantaFlight from './SantaFlight.jsx';
import InfiniteSpiral from './InfiniteSpiral.jsx';
import { useState, useEffect, useMemo, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { playChime } from '../utils/sound.js';

const CAROUSEL_AUDIO_SRC = encodeURI('/Justin Bieber - Mistletoe.mp3');

const POLAROID_IMAGES = [
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.00 PM.jpeg'), alt: 'Polaroid memory 1' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.00 PM (1).jpeg'), alt: 'Polaroid memory 2' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.01 PM.jpeg'), alt: 'Polaroid memory 3' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.01 PM (1).jpeg'), alt: 'Polaroid memory 4' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.01 PM (2).jpeg'), alt: 'Polaroid memory 5' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.02 PM.jpeg'), alt: 'Polaroid memory 6' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.02 PM (1).jpeg'), alt: 'Polaroid memory 7' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.03 PM.jpeg'), alt: 'Polaroid memory 8' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.04 PM.jpeg'), alt: 'Polaroid memory 9' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.04 PM (1).jpeg'), alt: 'Polaroid memory 10' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.05 PM.jpeg'), alt: 'Polaroid memory 11' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.17 PM.jpeg'), alt: 'Polaroid memory 12' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.26 PM.jpeg'), alt: 'Polaroid memory 13' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.41 PM.jpeg'), alt: 'Polaroid memory 14' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.09 PM.jpeg'), alt: 'Polaroid memory 15' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM.jpeg'), alt: 'Polaroid memory 16' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM (1).jpeg'), alt: 'Polaroid memory 17' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM (2).jpeg'), alt: 'Polaroid memory 18' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM.jpeg'), alt: 'Polaroid memory 19' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM (1).jpeg'), alt: 'Polaroid memory 20' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM (2).jpeg'), alt: 'Polaroid memory 21' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM.jpeg'), alt: 'Polaroid memory 22' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM (1).jpeg'), alt: 'Polaroid memory 23' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM (2).jpeg'), alt: 'Polaroid memory 24' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM.jpeg'), alt: 'Polaroid memory 25' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM (1).jpeg'), alt: 'Polaroid memory 26' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM (2).jpeg'), alt: 'Polaroid memory 27' },
];

export function SceneOneIntro({ onComplete }) {
  const [phase, setPhase] = useState('sleigh'); // 'sleigh' | 'welcome' | 'memories' | 'shooting-star'
  const [spiralFinished, setSpiralFinished] = useState(false);
  const carouselAudioRef = useRef(null);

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

  // After Santa finishes gliding left -> right, show the Tap to open overlay
  useEffect(() => {
    if (phase !== 'sleigh') return undefined;
    const timer = setTimeout(() => {
      setPhase('welcome');
    }, 6400);
    return () => clearTimeout(timer);
  }, [phase]);

  // Clean up audio when leaving SceneOneIntro
  useEffect(() => {
    return () => {
      const audio = carouselAudioRef.current;
      if (audio) {
        audio.pause();
        if (audio.readyState > 0) audio.currentTime = 0;
      }
    };
  }, []);

  // Unlock and play music directly inside the user's tap gesture (required on iOS/Android)
  const handleStart = () => {
    const audio = carouselAudioRef.current;
    if (audio) {
      audio.volume = 0.85;
      audio.muted = false;
      if (audio.readyState > 0 && audio.currentTime > 0) {
        audio.currentTime = 0;
      }
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
    setPhase('memories');
  };

  const handleSpiralComplete = () => {
    setSpiralFinished(true);
  };

  const handleMakeWish = () => {
    playChime(784, 0.9, 0.06);
    setPhase('shooting-star');
  };

  const handleContinue = () => {
    playChime(1046.5, 0.7, 0.08);
    onComplete();
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#04101d] via-[#0a2239] to-[#13384a]">
      <audio ref={carouselAudioRef} src={CAROUSEL_AUDIO_SRC} preload="auto" playsInline loop />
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

      {phase === 'welcome' && (
        <div
          className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center"
          onClick={handleStart}
        >
          <p className="mb-3 font-serif text-sm italic tracking-wide text-[#ffedbb]/80 sm:text-base">
            A little Christmas surprise
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleStart();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f4b942] to-[#ffcf70] px-9 py-3.5 text-sm font-bold tracking-wide text-[#2b0b12] shadow-[0_14px_40px_rgba(244,185,66,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <span>Tap to open</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {phase === 'sleigh' && (
        <>
          <SantaFlight />
          <div className="flight-greeting font-script">Merry Christmas</div>
        </>
      )}

      {/* InfiniteSpiral Polaroid Gallery */}
      {phase === 'memories' && (
        <div className="scene-reveal absolute inset-0 z-30 flex flex-col items-center justify-center px-4 pb-10">
          <div style={{ height: '600px', maxHeight: '72dvh', width: '100%', position: 'relative', overflow: 'hidden' }}>
            <InfiniteSpiral
              items={POLAROID_IMAGES}
              animationMode="auto"
              speed={0.55}
              radius={170}
              cardWidth={180}
              cardHeight={150}
              verticalSpacing={64}
              perspective={1000}
              cardRadius={10}
              centerScale={1.2}
              edgeBlur={0}
              cardsPerTurn={7}
              pauseOnHover
              direction="up"
              rotation={0}
              cardTilt={0}
              edgeFade={0.3}
              imageFit="contain"
              grayscale={0}
              loop={false}
              onCycleEnd={handleSpiralComplete}
            />
          </div>

          {spiralFinished && (
            <button
              type="button"
              onClick={handleMakeWish}
              className="scene-reveal mt-5 inline-flex items-center justify-center gap-2.5 rounded-full border border-[#fff6d6]/35 bg-[#fff6d6]/15 px-10 py-4 text-base font-semibold tracking-wide text-[#fff6d6] shadow-[0_12px_36px_rgba(4,16,29,0.45)] backdrop-blur-md transition-transform hover:scale-[1.05] hover:bg-[#fff6d6]/25 active:scale-[0.97]"
            >
              <span>Make a Wish</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}

      {/* Shooting Star & New Year Greeting */}
      {phase === 'shooting-star' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden px-6 text-center">
          {/* Main bright shooting star + two softer companions */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span
              className="shooting-star"
              style={{
                '--star-top': '16%',
                '--star-len': '260px',
                '--star-dur': '2.1s',
                '--star-delay': '0.1s',
              }}
            />
            <span
              className="shooting-star"
              style={{
                '--star-top': '32%',
                '--star-len': '160px',
                '--star-dur': '1.8s',
                '--star-delay': '0.65s',
              }}
            />
            <span
              className="shooting-star"
              style={{
                '--star-top': '10%',
                '--star-len': '180px',
                '--star-dur': '2.3s',
                '--star-delay': '1.4s',
              }}
            />
          </div>

          <p
            className="wish-greeting-in max-w-2xl font-serif text-2xl italic leading-relaxed text-[#ffedbb] sm:text-4xl"
            style={{
              '--wish-delay': '1.1s',
              textShadow: '0 4px 18px rgba(4, 16, 29, 0.85), 0 0 32px rgba(244, 185, 66, 0.42)',
            }}
          >
            “I  hope the coming year brings you as much happiness as this one did.🫶”
          </p>

          <button
            type="button"
            onClick={handleContinue}
            className="wish-greeting-in mt-10 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f4b942] to-[#ffcf70] px-8 py-3.5 text-sm font-bold text-[#2b0b12] shadow-[0_14px_38px_rgba(244,185,66,0.42)] transition-transform hover:scale-[1.05] active:scale-[0.97]"
            style={{ '--wish-delay': '2.0s' }}
          >
            <span>Open Your Gifts</span>
            <ArrowRight className="h-4 w-4" />
          </button>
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
