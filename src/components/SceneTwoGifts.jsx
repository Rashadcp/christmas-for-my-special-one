import { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowRight, Check, Gift, Heart, Sparkles, X } from 'lucide-react';
import { WISH_CONTENT } from '../data/wishContent.js';
import { playGiftOpen } from '../utils/sound.js';

function SingleGiftBox3D({ position, gift, opened, onSelect }) {
  const groupRef = useRef();
  const lidRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const d = Math.min(delta, 0.05);

    if (groupRef.current) {
      const targetScale = hovered && !opened ? 1.1 : opened ? 0.96 : 1.0;
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.12);
      groupRef.current.scale.setScalar(s);

      groupRef.current.rotation.y += d * (opened ? 0.2 : hovered ? 1.1 : 0.42);
      groupRef.current.position.y =
        position[1] +
        (opened ? -0.1 : Math.sin(t * 2.1 + gift.id * 1.4) * 0.09);
      groupRef.current.rotation.z =
        hovered && !opened ? Math.sin(t * 14) * 0.065 : Math.sin(t * 1.2 + gift.id) * 0.025;
    }

    if (lidRef.current) {
      if (opened) {
        lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, 1.58, 0.08);
        lidRef.current.position.x = THREE.MathUtils.lerp(lidRef.current.position.x, 0.55, 0.08);
        lidRef.current.rotation.z = THREE.MathUtils.lerp(lidRef.current.rotation.z, -0.62, 0.08);
      } else {
        lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, 0.64, 0.12);
        lidRef.current.position.x = THREE.MathUtils.lerp(lidRef.current.position.x, 0, 0.12);
        lidRef.current.rotation.z = THREE.MathUtils.lerp(lidRef.current.rotation.z, 0, 0.12);
      }
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(gift);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
    >
      {/* Box Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.28, 1.12, 1.28]} />
        <meshPhysicalMaterial
          color={gift.boxColor}
          roughness={0.34}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
        />
      </mesh>
      {/* Vertical ribbon cross */}
      <mesh>
        <boxGeometry args={[1.31, 1.13, 0.21]} />
        <meshStandardMaterial color={gift.ribbonColor} metalness={0.72} roughness={0.22} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.21, 1.13, 1.31]} />
        <meshStandardMaterial color={gift.ribbonColor} metalness={0.72} roughness={0.22} />
      </mesh>

      {/* Lid */}
      <group ref={lidRef} position={[0, 0.64, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.24, 1.42]} />
          <meshPhysicalMaterial color={gift.lidColor} roughness={0.3} clearcoat={0.55} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.45, 0.26, 0.22]} />
          <meshStandardMaterial color={gift.ribbonColor} metalness={0.74} roughness={0.2} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.22, 0.26, 1.45]} />
          <meshStandardMaterial color={gift.ribbonColor} metalness={0.74} roughness={0.2} />
        </mesh>

        {/* Bow loops */}
        {[-0.2, 0.2].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 0.24, 0]}
            rotation={[Math.PI / 2, idx === 0 ? 0.45 : -0.45, 0]}
          >
            <torusGeometry args={[0.16, 0.05, 14, 24]} />
            <meshStandardMaterial color={gift.ribbonColor} metalness={0.78} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[0, 0.19, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color={gift.ribbonColor} metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {opened && (
        <pointLight position={[0, 0.4, 0]} intensity={4.5} color="#ffd98a" distance={4.5} />
      )}
    </group>
  );
}

function ResponsiveGiftStage({ openedIds, onSelect }) {
  const { size } = useThree();
  const isMobile = size.width < 640;
  const spread = isMobile ? 1.95 : 2.25;
  const boxScale = isMobile ? 0.62 : 1.0;

  return (
    <>
      <ambientLight intensity={0.6} color="#fff1dc" />
      <directionalLight position={[4, 7, 5]} intensity={2.1} color="#fff4de" castShadow />
      <directionalLight position={[-5, 3, -3]} intensity={1.0} color="#ffd1dc" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="circle" intensity={2.4} position={[4, 5, 4]} scale={4.5} color="#fff6e6" />
        <Lightformer form="circle" intensity={1.6} position={[-4, 2, 2]} scale={3.5} color="#ffe0e9" />
      </Environment>

      <group scale={boxScale}>
        <SingleGiftBox3D
          position={[-spread, -0.1, 0]}
          gift={WISH_CONTENT.gifts[0]}
          opened={openedIds.includes(1)}
          onSelect={onSelect}
        />
        <SingleGiftBox3D
          position={[0, -0.1, 0.25]}
          gift={WISH_CONTENT.gifts[1]}
          opened={openedIds.includes(2)}
          onSelect={onSelect}
        />
        <SingleGiftBox3D
          position={[spread, -0.1, 0]}
          gift={WISH_CONTENT.gifts[2]}
          opened={openedIds.includes(3)}
          onSelect={onSelect}
        />
      </group>

      <ContactShadows position={[0, -0.85, 0]} opacity={0.42} scale={10} blur={2.4} far={3} />
    </>
  );
}

export function SceneTwoGifts({ onNext }) {
  const [openedIds, setOpenedIds] = useState([]);
  const [activeGift, setActiveGift] = useState(null);

  const handleOpenGift = (gift) => {
    if (!openedIds.includes(gift.id)) {
      setOpenedIds((prev) => [...prev, gift.id]);
    }
    playGiftOpen();
    setActiveGift(gift);
  };

  const allOpened = openedIds.length === 3;

  return (
    <div className="scene-reveal relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#2d0b14] via-[#4a1220] to-[#1f0a11] px-4 py-6">
      {/* Warm golden fireplace bokeh glows */}
      <div className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#f4b942]/15 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#ff758f]/15 blur-[130px]" />

      {/* Header */}
      <div className="z-20 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#f4b942]/35 bg-[#f4b942]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#f4b942]">
          <Gift className="h-3.5 w-3.5" />
          <span>{openedIds.length}/3 Opened</span>
        </div>
        <h2 className="mt-3 font-serif text-4xl font-semibold text-[#FFF8EE] sm:text-5xl">
          Open your three gifts
        </h2>
        <p className="mt-1.5 text-sm text-[#e7cfd5]">
          Tap each box to reveal what’s inside
        </p>
      </div>

      {/* 3D Canvas with 3 Gift Boxes side-by-side */}
      <div className="relative z-10 h-[240px] w-full max-w-5xl sm:h-[370px]">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.85, 6.8], fov: 36 }}>
          <ResponsiveGiftStage openedIds={openedIds} onSelect={handleOpenGift} />
        </Canvas>
      </div>

      {/* Accessible quick-tap labels under the 3D boxes */}
      <div className="z-20 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
        {WISH_CONTENT.gifts.map((gift) => {
          const isOpen = openedIds.includes(gift.id);
          return (
            <button
              key={gift.id}
              type="button"
              onClick={() => handleOpenGift(gift)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all hover:scale-[1.04] active:scale-[0.96] sm:text-sm ${
                isOpen
                  ? 'border border-[#f4b942]/45 bg-[#f4b942]/15 text-[#ffe6a7]'
                  : 'bg-[#FFF8EE] text-[#2d0b14] shadow-lg'
              }`}
            >
              {isOpen ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5 text-[#c91f2a]" />}
              <span>{isOpen ? `${gift.label} (View Again)` : `Open ${gift.label}`}</span>
            </button>
          );
        })}
      </div>

      {/* Continue button once all 3 boxes are opened */}
      {allOpened && (
        <button
          type="button"
          onClick={onNext}
          className="scene-reveal z-20 mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f4b942] to-[#ffcf70] px-8 py-3.5 text-sm font-bold text-[#2b0b12] shadow-[0_14px_38px_rgba(244,185,66,0.42)] transition-transform hover:scale-[1.05] active:scale-[0.97]"
        >
          <span>One More Question</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      {/* Reveal Modal Overlay */}
      {activeGift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setActiveGift(null)}
        >
          <div
            className={`scene-reveal relative max-h-[88dvh] w-full overflow-y-auto ${
              activeGift.type === 'letter'
                ? 'vintage-letter-paper max-w-xl rounded-md p-3.5 sm:p-5'
                : 'max-w-lg rounded-[2rem] bg-[#FFF8EE] p-6 text-[#2b1418] shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:p-9'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveGift(null)}
              className={`absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                activeGift.type === 'letter'
                  ? 'bg-[#3a2314]/10 text-[#3a2314] hover:bg-[#3a2314] hover:text-[#fbf1dc]'
                  : 'bg-[#2b1418]/10 text-[#2b1418] hover:bg-[#2b1418] hover:text-[#FFF8EE]'
              }`}
              aria-label="Close gift"
            >
              <X className="h-4 w-4" />
            </button>

            {activeGift.type === 'image-panda' && (
              <div className="flex flex-col items-center text-center">
                <span className="rounded-full bg-[#fde8ec] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#c91f2a]">
                  Gift 1
                </span>
                <div className="mt-4 overflow-hidden rounded-3xl bg-[#fff4e6] p-3 shadow-inner">
                  <img
                    src={activeGift.image}
                    alt={activeGift.title}
                    className="h-56 w-56 rounded-2xl object-contain sm:h-64 sm:w-64"
                  />
                </div>
                <h3 className="mt-5 font-serif text-3xl font-semibold text-[#2b1418]">
                  {activeGift.title}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#6b4d52]">
                  {activeGift.caption}
                </p>
              </div>
            )}

            {activeGift.type === 'image-flowers' && (
              <div className="relative flex flex-col items-center overflow-hidden text-center">
                <span className="rounded-full bg-[#fde8ec] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#c91f2a]">
                  Gift 2
                </span>
                <div className="relative mt-4 rounded-3xl bg-[#fff6ef] p-3 shadow-inner">
                  <img
                    src={activeGift.image}
                    alt={activeGift.title}
                    className="flower-alive h-56 w-56 rounded-2xl object-contain sm:h-64 sm:w-64"
                  />
                  {/* Floating pink hearts */}
                  {[18, 48, 76].map((left, idx) => (
                    <Heart
                      key={left}
                      className="float-heart pointer-events-none absolute bottom-6 h-4 w-4 fill-[#f48ca3] text-[#f48ca3]"
                      style={{
                        left: `${left}%`,
                        '--dur': `${2.4 + idx * 0.45}s`,
                        '--delay': `${idx * 0.6}s`,
                        '--hx': `${idx % 2 === 0 ? 14 : -14}px`,
                      }}
                    />
                  ))}
                </div>
                <h3 className="mt-5 font-serif text-3xl font-semibold text-[#2b1418]">
                  {activeGift.title}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#6b4d52]">
                  {activeGift.caption}
                </p>
              </div>
            )}

            {activeGift.type === 'letter' && (
              <div className="vintage-letter-frame rounded-sm px-5 py-7 text-left sm:px-9 sm:py-9">
                <div className="border-b border-[#704522]/30 pb-3 text-center">
                  <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#7a3c22]">
                    {activeGift.eyebrow}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl italic leading-snug text-[#3a2314] sm:text-3xl">
                  {activeGift.title}
                </h3>
                <div className="mt-5 space-y-4 whitespace-pre-line text-[15px] leading-[1.8] text-[#452b19] sm:text-base">
                  {activeGift.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:font-bold first-letter:leading-none first-letter:text-[#7c231c]' : ''}
                    >
                      {p}
                    </p>
                  ))}
                </div>
                <div className="mt-7 flex items-end justify-between gap-4 border-t border-[#704522]/30 pt-5">
                  <div
                    className="vintage-wax-seal flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                    aria-hidden="true"
                  >
                    <Heart className="h-5 w-5 fill-[#f6d9d2] text-[#f6d9d2]" />
                  </div>
                  <p className="whitespace-pre-line text-right font-serif text-lg italic leading-relaxed text-[#3a2314]">
                    {activeGift.closing}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setActiveGift(null)}
                className={`rounded-full px-7 py-2.5 text-xs font-semibold transition-transform hover:scale-[1.03] ${
                  activeGift.type === 'letter'
                    ? 'bg-[#5e2a1d] text-[#fbf1dc] shadow-md'
                    : 'bg-[#2b1418] text-[#FFF8EE]'
                }`}
              >
                {allOpened && activeGift.id === 3 ? 'Done Reading' : 'Back to Gifts'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
