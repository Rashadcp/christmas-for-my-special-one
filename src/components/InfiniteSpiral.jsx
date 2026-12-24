import { useEffect, useMemo, useRef, useState } from 'react';
import './InfiniteSpiral.css';

function wrapModulo(value, max) {
  return ((value % max) + max) % max;
}

export default function InfiniteSpiral({
  items = [],
  animationMode = 'auto',
  speed = 0.55,
  radius = 170,
  cardWidth = 100,
  cardHeight = 100,
  verticalSpacing = 60,
  perspective = 1000,
  cardRadius = 10,
  centerScale = 1.2,
  edgeBlur = 6,
  cardsPerTurn = 7,
  pauseOnHover = false,
  direction = 'up',
  rotation = 0,
  cardTilt = 0,
  edgeFade = 0.3,
  imageFit = 'cover',
  grayscale = 1,
  loop = true,
  onCycleEnd,
  className = '',
  style = {},
}) {
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const progressRef = useRef(0);
  const traveledRef = useRef(0);
  const cycleEndedRef = useRef(false);
  const onCycleEndRef = useRef(onCycleEnd);
  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const dragLastYRef = useRef(0);
  const velocityRef = useRef(0);
  const [containerHeight, setContainerHeight] = useState(600);

  onCycleEndRef.current = onCycleEnd;

  const count = items.length;
  const totalHeight = useMemo(
    () => Math.max(count * verticalSpacing, 1),
    [count, verticalSpacing]
  );

  // Measure container height so wrapping and edge fade stay accurate on resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      setContainerHeight(el.clientHeight || 600);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Main GPU-accelerated 3D helix animation loop
  useEffect(() => {
    if (count === 0) return undefined;

    const autoEnabled = animationMode === 'auto' || animationMode === 'all';
    const dirSign = direction === 'down' ? 1 : -1;
    const angleStep = (Math.PI * 2) / Math.max(cardsPerTurn, 1);
    const halfSpan = totalHeight / 2;
    const fadeBand = Math.max(containerHeight * edgeFade, 1);
    const grayFilter = grayscale > 0 ? `grayscale(${Math.min(Math.max(grayscale, 0), 1)})` : '';

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const isPaused = pauseOnHover && hoveredRef.current;

      if (autoEnabled && !draggingRef.current && !isPaused && (loop || !cycleEndedRef.current)) {
        const delta = speed * verticalSpacing * dt;
        const stopDistance = loop ? totalHeight : Math.max((count - 1) * verticalSpacing, 0);
        const nextTraveled = traveledRef.current + delta;

        if (!loop && nextTraveled >= stopDistance) {
          const remaining = Math.max(stopDistance - traveledRef.current, 0);
          progressRef.current += dirSign * remaining;
          traveledRef.current = stopDistance;
          cycleEndedRef.current = true;
          if (onCycleEndRef.current) {
            onCycleEndRef.current();
          }
        } else {
          progressRef.current += dirSign * delta;
          traveledRef.current = nextTraveled;

          if (!cycleEndedRef.current && traveledRef.current >= stopDistance) {
            cycleEndedRef.current = true;
            if (onCycleEndRef.current) {
              onCycleEndRef.current();
            }
          }
        }
      }

      if (!draggingRef.current && Math.abs(velocityRef.current) > 0.1) {
        progressRef.current += velocityRef.current;
        velocityRef.current *= 0.92;
      } else if (!draggingRef.current) {
        velocityRef.current = 0;
      }

      const halfContainer = containerHeight / 2;

      for (let i = 0; i < count; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const rawY = i * verticalSpacing + progressRef.current;
        const wrappedY = loop ? wrapModulo(rawY + halfSpan, totalHeight) - halfSpan : rawY;

        // Continuous angle tied to vertical position for a true endless helix
        const indexPosition = wrappedY / verticalSpacing;
        const theta = indexPosition * angleStep;

        const x = Math.sin(theta) * radius;
        const z = Math.cos(theta) * radius;
        const depthNorm = (z + radius) / (2 * radius || 1); // 0 = back, 1 = front

        // Distance from vertical center (0 at center, 1+ toward edges)
        const distFromCenter = Math.abs(wrappedY) / Math.max(halfContainer, 1);
        const centerFactor = Math.max(0, 1 - distFromCenter);

        // Scale blends depth proximity and center focus
        const scale = (0.72 + depthNorm * 0.28) * (1 + (centerScale - 1) * centerFactor);

        // Opacity fades near top/bottom edges and slightly for back cards
        const distToEdge = halfContainer - Math.abs(wrappedY);
        const edgeOpacity = Math.max(0, Math.min(1, distToEdge / fadeBand));
        const depthOpacity = 0.35 + depthNorm * 0.65;
        const opacity = edgeOpacity * depthOpacity;

        // Blur increases for back-facing and edge cards
        const blurAmount = ((1 - depthNorm) * edgeBlur * 0.65) + ((1 - centerFactor) * edgeBlur * 0.35);

        const angleDeg = (theta * 180) / Math.PI;
        const tiltDeg = cardTilt * Math.cos(theta);

        el.style.transform =
          `translate3d(-50%, -50%, 0) ` +
          `translate3d(${x.toFixed(2)}px, ${wrappedY.toFixed(2)}px, ${z.toFixed(2)}px) ` +
          `rotateY(${angleDeg.toFixed(2)}deg) rotateX(${tiltDeg.toFixed(2)}deg) ` +
          `scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round((z + radius) * 10));

        const blurFilter = blurAmount > 0.05 ? `blur(${blurAmount.toFixed(2)}px)` : '';
        el.style.filter = [grayFilter, blurFilter].filter(Boolean).join(' ') || 'none';
        el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    animationMode,
    cardTilt,
    cardsPerTurn,
    centerScale,
    containerHeight,
    count,
    direction,
    edgeBlur,
    edgeFade,
    grayscale,
    loop,
    pauseOnHover,
    radius,
    speed,
    totalHeight,
    verticalSpacing,
  ]);

  // Optional drag support when animationMode is "drag" or "all"
  const dragEnabled = animationMode === 'drag' || animationMode === 'all';
  const scrollEnabled = animationMode === 'scroll' || animationMode === 'all';

  const handlePointerDown = (e) => {
    if (!dragEnabled) return;
    draggingRef.current = true;
    dragLastYRef.current = e.clientY;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!dragEnabled || !draggingRef.current) return;
    const dy = e.clientY - dragLastYRef.current;
    dragLastYRef.current = e.clientY;
    progressRef.current += dy;
    velocityRef.current = dy * 0.5;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleWheel = (e) => {
    if (!scrollEnabled) return;
    progressRef.current -= e.deltaY * 0.5 * speed;
    velocityRef.current = -e.deltaY * 0.08;
  };

  const fadeStop = Math.round(Math.min(Math.max(edgeFade, 0), 0.48) * 100);
  const maskValue =
    fadeStop > 0
      ? `linear-gradient(to bottom, transparent 0%, black ${fadeStop}%, black ${100 - fadeStop}%, transparent 100%)`
      : 'none';

  return (
    <div
      ref={containerRef}
      className={`infinite-spiral-root ${dragEnabled ? 'is-draggable' : ''} ${className}`}
      style={{
        perspective: `${perspective}px`,
        WebkitMaskImage: maskValue,
        maskImage: maskValue,
        ...style,
      }}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        draggingRef.current = false;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
    >
      <div
        className="infinite-spiral-stage"
        style={{
          transform: rotation ? `rotateZ(${rotation}deg)` : undefined,
        }}
      >
        {items.map((item, idx) => (
          <div
            key={`${item.src}-${idx}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="infinite-spiral-card"
            style={{
              width: imageFit === 'contain' ? 'auto' : `${cardWidth}px`,
              height: imageFit === 'contain' ? 'auto' : `${cardHeight}px`,
              maxWidth: `${cardWidth}px`,
              maxHeight: `${cardHeight}px`,
              borderRadius: `${cardRadius}px`,
            }}
          >
            <img
              src={item.src}
              alt={item.alt || `Memory ${idx + 1}`}
              loading="eager"
              draggable={false}
              style={{
                width: imageFit === 'contain' ? 'auto' : '100%',
                height: imageFit === 'contain' ? 'auto' : '100%',
                maxWidth: `${cardWidth}px`,
                maxHeight: `${cardHeight}px`,
                objectFit: imageFit,
                borderRadius: `${cardRadius}px`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
