import { useState, useRef, useEffect } from 'react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { WISH_CONTENT } from '../data/wishContent.js';
import { playYesSparkle, playBalloonPop } from '../utils/sound.js';

export function SceneThreeQuestion({ onReplay }) {
  const [noStatus, setNoStatus] = useState('visible'); // 'visible' | 'hiding' | 'hidden'
  const [answeredYes, setAnsweredYes] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  const handleTryNo = () => {
    if (noStatus !== 'visible') return;
    playBalloonPop();
    setNoStatus('hiding');
    setTimeout(() => {
      setNoStatus('hidden');
    }, 380);
  };

  const handleYes = () => {
    playYesSparkle();
    setAnsweredYes(true);
  };

  useEffect(() => {
    if (answeredYes) {
      if (videoRef.current) {
        videoRef.current.muted = true;
        videoRef.current.play().catch(() => {});
      }
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {
          // Song file not added yet or autoplay blocked
        });
      }
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [answeredYes]);

  const handleVideoEnded = () => {
    setVideoEnded(true);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  if (answeredYes) {
    return (
      <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={WISH_CONTENT.videoSrc}
          muted
          playsInline
          autoPlay
          onEnded={handleVideoEnded}
          className="h-full w-full object-contain sm:object-cover"
        />
        <audio ref={audioRef} src={WISH_CONTENT.songSrc} preload="auto" />

        {videoEnded && (
          <div className="scene-reveal fixed inset-0 z-20 flex flex-col items-center justify-center bg-black/65 px-6 text-center backdrop-blur-sm">
            <p
              className="max-w-xl whitespace-pre-line font-serif text-2xl italic leading-relaxed text-[#fff6e6] sm:text-3xl"
              style={{
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.7), 0 0 28px rgba(244, 185, 66, 0.35)',
              }}
            >
              {'Of all the memories this year, I’m so glad I got to make some with you.\nMerry Christmas, Yoshi. I cherish you and the little moments we share. 🤍'}
            </p>
            <button
              type="button"
              onClick={onReplay}
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-transform hover:scale-105 hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Watch Again from Start</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="scene-reveal relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#14132e] via-[#261a3d] to-[#11192e] px-6 text-center">
      {/* Soft ambient glows */}
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-80 w-80 rounded-full bg-[#e63946]/18 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-[#f4b942]/16 blur-[130px]" />

      <div className="z-10 flex max-w-lg flex-col items-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#f2a2c0]/35 bg-[#f2a2c0]/12 shadow-[0_0_40px_rgba(242,162,192,0.3)]">
          <Heart className="h-8 w-8 fill-[#f2a2c0] text-[#f2a2c0]" />
        </div>

        <h2 className="font-serif text-4xl font-semibold leading-tight text-[#FFF8EE] sm:text-6xl">
          Do you miss me?
        </h2>

        <div className="mt-8 flex min-h-[64px] flex-wrap items-center justify-center gap-4 sm:mt-10 sm:gap-5">
          <button
            type="button"
            onClick={handleYes}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#e63946] to-[#f46b78] px-10 py-4 text-base font-bold text-white shadow-[0_14px_40px_rgba(230,57,70,0.45)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <Sparkles className="h-4 w-4" />
            <span>Yes</span>
          </button>

          {noStatus !== 'hidden' && (
            <button
              type="button"
              onMouseEnter={handleTryNo}
              onClick={handleTryNo}
              onTouchStart={handleTryNo}
              className={`rounded-full border border-[#FFF8EE]/25 bg-[#FFF8EE]/10 px-9 py-4 text-base font-semibold text-[#FFF8EE]/85 backdrop-blur-sm transition-transform hover:scale-95 ${
                noStatus === 'hiding' ? 'no-poof' : ''
              }`}
            >
              No
            </button>
          )}
        </div>

        {noStatus === 'hidden' && (
          <p className="scene-reveal mt-5 text-base font-medium text-[#ffd6e6] sm:text-lg">
            Are you sureeee? 👀🫤
          </p>
        )}
      </div>
    </div>
  );
}
