import SantaFlight from './SantaFlight.jsx';
import InfiniteSpiral from './InfiniteSpiral.jsx';
import { useState, useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { playChime } from '../utils/sound.js';

const CAROUSEL_AUDIO_SRC = encodeURI('/Sia_-_Snowman_Instrumental_by_Djancarlo_Shatunov_(mp3.pm).mp3');

const POLAROID_IMAGES = [
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.24.26 PM.jpeg'), alt: 'Polaroid memory 1' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.09 PM.jpeg'), alt: 'Polaroid memory 2' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM.jpeg'), alt: 'Polaroid memory 3' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM (1).jpeg'), alt: 'Polaroid memory 4' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.10 PM (2).jpeg'), alt: 'Polaroid memory 5' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM.jpeg'), alt: 'Polaroid memory 6' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM (1).jpeg'), alt: 'Polaroid memory 7' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.11 PM (2).jpeg'), alt: 'Polaroid memory 8' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM.jpeg'), alt: 'Polaroid memory 9' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM (1).jpeg'), alt: 'Polaroid memory 10' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.12 PM (2).jpeg'), alt: 'Polaroid memory 11' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM.jpeg'), alt: 'Polaroid memory 12' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM (1).jpeg'), alt: 'Polaroid memory 13' },
  { src: encodeURI('/polaroid/WhatsApp Image 2026-12-23 at 3.27.13 PM (2).jpeg'), alt: 'Polaroid memory 14' },
];

export function SceneOneIntro({ onComplete }) {
  const [phase, setPhase] = useState('sleigh'); // 'sleigh' | 'memories' | 'shooting-star'
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicBlocked, setIsMusicBlocked] = useState(false);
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

  // After Santa finishes gliding left -> right, show the polaroid InfiniteSpiral
  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('memories');
    }, 6400);
    return () => clearTimeout(timer);
  }, []);

  // Play the Christmas mp3 only while the InfiniteSpiral carousel is running
  useEffect(() => {
    const audio = carouselAudioRef.current;
    if (!audio) return undefined;

    if (phase !== 'memories') {
      audio.pause();
      audio.currentTime = 0;
      setIsMusicPlaying(false);
      setIsMusicBlocked(false);
      return undefined;
    }

    audio.currentTime = 0;
    audio.volume = 0.85;
    audio.muted = false;
    let cleanedUp = false;

    const unlockEvents = ['touchend', 'click', 'keydown'];

    const removeUnlockListeners = () => {
      unlockEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUnlock, true);
      });
    };

    const handleUnlock = () => {
      if (cleanedUp) return;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!cleanedUp) {
              setIsMusicPlaying(true);
              setIsMusicBlocked(false);
              removeUnlockListeners();
            }
          })
          .catch(() => {});
      }
    };

    const startPromise = audio.play();
    if (startPromise !== undefined) {
      startPromise
        .then(() => {
          if (!cleanedUp) {
            setIsMusicPlaying(true);
            setIsMusicBlocked(false);
          }
        })
        .catch(() => {
          if (!cleanedUp) {
            setIsMusicPlaying(false);
            setIsMusicBlocked(true);
            unlockEvents.forEach((evt) => {
              window.addEventListener(evt, handleUnlock, { capture: true, passive: true });
            });
          }
        });
    }

    return () => {
      cleanedUp = true;
      removeUnlockListeners();
      audio.pause();
      audio.currentTime = 0;
      setIsMusicPlaying(false);
      setIsMusicBlocked(false);
    };
  }, [phase]);

  const handleToggleMusic = () => {
    const audio = carouselAudioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
          setIsMusicBlocked(false);
        })
        .catch(() => {});
    } else {
      audio.pause();
      setIsMusicPlaying(false);
    }
  };

  const handleSpiralEnd = () => {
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

      {phase === 'sleigh' && (
        <>
          <SantaFlight />
          <div className="flight-greeting font-script">Merry Christmas</div>
        </>
      )}

      {/* InfiniteSpiral Polaroid Gallery */}
      {phase === 'memories' && (
        <div className="scene-reveal absolute inset-0 z-30 flex flex-col items-center justify-center px-4 pb-10">
          <button
            type="button"
            onClick={handleToggleMusic}
            className="absolute right-4 top-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#fff6d6]/30 bg-[#04101d]/60 px-3.5 py-2 text-xs font-medium text-[#fff6d6] backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
            aria-label={isMusicPlaying ? 'Mute music' : 'Play music'}
          >
            {isMusicPlaying ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#f4b942]" />
                <span>Music on</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#fff6d6]/80" />
                <span>{isMusicBlocked ? 'Tap for music' : 'Music off'}</span>
              </>
            )}
          </button>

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
              edgeBlur={6}
              cardsPerTurn={7}
              pauseOnHover
              direction="up"
              rotation={0}
              cardTilt={0}
              edgeFade={0.3}
              imageFit="contain"
              grayscale={1}
              onCycleEnd={handleSpiralEnd}
            />
          </div>

          <button
            type="button"
            onClick={handleSpiralEnd}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#fff6d6]/30 bg-[#fff6d6]/10 px-6 py-2.5 text-xs font-semibold tracking-wide text-[#fff6d6] backdrop-blur-sm transition-transform hover:scale-[1.04] hover:bg-[#fff6d6]/20 active:scale-[0.97]"
          >
            <span>Make a Wish</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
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
