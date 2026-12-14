import { useEffect, useRef } from 'react';
import type { CutMode, VegetableItem } from '@/data/vegetables';

interface StitchVegetableStageProps {
  vegetable: VegetableItem;
  cutMode: CutMode;
  /** Continuous 0..1 scrub value for scroll-driven Slicing Lab */
  scrubProgress?: number;
  sliceTrigger?: number;
  onCanvasSlice?: () => void;
}

function getSplitFactor(cutMode: CutMode, scrubProgress?: number): number {
  if (typeof scrubProgress === 'number') {
    return Math.max(0, Math.min(1, scrubProgress));
  }
  switch (cutMode) {
    case 'whole':
      return 0;
    case 'halved':
      return 0.48;
    case 'sliced':
      return 0.78;
    case 'exploded':
      return 1;
  }
}

export function StitchVegetableStage({
  vegetable,
  cutMode,
  scrubProgress,
  sliceTrigger = 0,
  onCanvasSlice,
}: StitchVegetableStageProps) {
  const slashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sliceTrigger <= 0 || !slashRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    slashRef.current.animate(
      [
        { transform: 'translateX(-110%) rotate(-22deg) scaleX(0.45)', opacity: 0 },
        { transform: 'translateX(0%) rotate(-22deg) scaleX(1.05)', opacity: 0.95, offset: 0.42 },
        { transform: 'translateX(110%) rotate(-22deg) scaleX(0.4)', opacity: 0 },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)' }
    );
  }, [sliceTrigger]);

  const split = getSplitFactor(cutMode, scrubProgress);
  const showWhole = split < 0.14;
  const wholeOpacity = showWhole ? 1 - split * 5 : 0;
  const slicedOpacity = split < 0.08 ? 0 : Math.min(1, (split - 0.05) * 3.5);

  return (
    <div
      onClick={onCanvasSlice}
      role="button"
      tabIndex={0}
      aria-label={`Slice ${vegetable.name} mid-air`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onCanvasSlice?.();
        }
      }}
      className="stitch-stage-root group relative flex h-full w-full cursor-pointer items-center justify-center outline-none"
      style={{ perspective: '1200px' }}
    >
      {/* Dynamic soft botanical drop shadow on floor */}
      <div
        className="produce-floor-shadow pointer-events-none absolute bottom-2 left-1/2 h-7 w-[64%] -translate-x-1/2 rounded-full transition-transform duration-500 ease-out sm:bottom-4 sm:h-9 sm:w-[66%]"
        style={{
          transform: `translate(-50%, 0) scale(${1 + split * 0.25}, 1)`,
          opacity: 0.75 - split * 0.15,
        }}
      />

      {/* 3D Perspective Container tracking smoothed CSS cursor vars (--cx, --cy) with 0 React re-renders */}
      <div
        className="relative flex h-full w-full items-center justify-center will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(calc(var(--cy, 0) * -9deg)) rotateY(calc(var(--cx, 0) * 12deg))',
        }}
      >
        {/* 1. Whole Harvest Vegetable Photograph (Stitch Native) */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            opacity: wholeOpacity,
            transform: `scale(${showWhole ? 1 - split * 0.25 : 0.72}) rotate(${split * -14}deg)`,
          }}
        >
          <img
            src={vegetable.sprites.whole}
            alt={vegetable.name}
            draggable={false}
            decoding="async"
            loading="eager"
            className="produce-bob max-h-[82%] max-w-[82%] object-contain drop-shadow-[0_28px_36px_rgba(4,16,10,0.52)] sm:max-h-[380px] sm:max-w-[380px] lg:max-h-[410px] lg:max-w-[410px]"
            style={{ '--r0': '0deg', '--dur': '4.4s', '--delay': '0s' } as React.CSSProperties}
          />
        </div>

        {/* 2. Separated Mid-Air Slicing Pieces (Extracted individually from Stitch Bursts) */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300"
          style={{ opacity: slicedOpacity }}
        >
          {vegetable.splitRig.map((piece, idx) => {
            const easeSplit = Math.min(1, Math.max(0, (split - 0.12) / 0.88));
            const tx = piece.restX + (piece.spreadX - piece.restX) * easeSplit;
            const ty = piece.restY + (piece.spreadY - piece.restY) * easeSplit;
            const rot = piece.restRot + (piece.spreadRot - piece.restRot) * easeSplit;
            const sc = piece.scaleRest + (piece.scaleExplode - piece.scaleRest) * easeSplit;

            return (
              <div
                key={`${vegetable.id}-split-${idx}`}
                className="absolute flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{
                  zIndex: piece.zIndex,
                  width: `clamp(${Math.round(piece.baseWidthPx * 0.48)}px, ${Math.round(piece.baseWidthPx / 12)}vw, ${piece.baseWidthPx}px)`,
                  transform: `translate3d(calc(${tx}px * var(--split-scale, 1) + var(--cx, 0) * ${piece.depthParallax}px), calc(${ty}px * var(--split-scale, 1) + var(--cy, 0) * ${piece.depthParallax * 0.7}px), ${idx * 18}px) rotate(${rot}deg) scale(${sc})`,
                }}
              >
                <img
                  src={piece.src}
                  alt={piece.alt}
                  draggable={false}
                  decoding="async"
                  loading="eager"
                  className="produce-bob h-auto w-full object-contain drop-shadow-[0_24px_30px_rgba(4,16,10,0.48)]"
                  style={
                    {
                      '--r0': '0deg',
                      '--dur': `${3.4 + idx * 0.45}s`,
                      '--delay': `${-idx * 0.7}s`,
                    } as React.CSSProperties
                  }
                />
              </div>
            );
          })}
        </div>

        {/* 3. Metallic Diagonal Chef-Blade Cleave Flash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
        >
          <div
            ref={slashRef}
            className="h-[3px] w-[125%] rounded-full bg-gradient-to-r from-transparent via-[var(--theme-accent-bright)] to-transparent opacity-0 shadow-[0_0_24px_var(--theme-accent)]"
          />
        </div>
      </div>
    </div>
  );
}
