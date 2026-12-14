import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Leaf, Minus, Plus, Scissors, ShoppingBag, Sparkles } from 'lucide-react';
import Grainient from '@/components/Grainient';
import Magnet from '@/components/Magnet';
import { StitchVegetableStage } from '@/components/StitchVegetableStage';
import { preloadAllVegetableImages } from '@/lib/preloadImages';
import type { CutMode, VegetableId, VegetableItem } from '@/data/vegetables';
import { VEGETABLES } from '@/data/vegetables';

interface HeroStageProps {
  activeIdx: number;
  onSelectVegetable: (idx: number) => void;
  cutMode: CutMode;
  onChangeCutMode: (mode: CutMode) => void;
  selectedCutId: Record<VegetableId, string>;
  onSelectCutStyle: (vegId: VegetableId, cutId: string) => void;
  onOpenSpecsDrawer: (veg: VegetableItem) => void;
  onOpenBoxDrawer: () => void;
  onAddToBox: (veg: VegetableItem, cutId: string, qty: number, originRect?: DOMRect) => void;
  packedCounts: Record<VegetableId, number>;
  totalPacked: number;
  badgeBumpKey: number;
  boxPillRef: React.RefObject<HTMLButtonElement | null>;
}

interface SlideRefs {
  slide: HTMLDivElement | null;
  word: HTMLDivElement | null;
  center: HTMLDivElement | null;
  mid: HTMLDivElement | null;
  corner: HTMLDivElement | null;
}

interface SlideMotionState {
  opacity: number;
  targetOpacity: number;
  wordX: number;
  targetWordX: number;
  centerX: number;
  targetCenterX: number;
  midX: number;
  targetMidX: number;
  cornerX: number;
  targetCornerX: number;
  scale: number;
  targetScale: number;
  rot: number;
  targetRot: number;
  zIndex: number;
}

const CUT_MODE_TABS: { id: CutMode; label: string }[] = [
  { id: 'whole', label: 'Whole Harvest' },
  { id: 'halved', label: 'Mid-Air Snap' },
  { id: 'sliced', label: 'Chopped Fan' },
  { id: 'exploded', label: 'Exploded View' },
];

const SLICE_HINT_STORAGE_KEY = 'prepit_slice_hint_dismissed_v1';

function makeInitialStates(active: number): SlideMotionState[] {
  return VEGETABLES.map((_, i) => ({
    opacity: i === active ? 1 : 0,
    targetOpacity: i === active ? 1 : 0,
    wordX: 0,
    targetWordX: 0,
    centerX: 0,
    targetCenterX: 0,
    midX: 0,
    targetMidX: 0,
    cornerX: 0,
    targetCornerX: 0,
    scale: i === active ? 1 : 0.9,
    targetScale: i === active ? 1 : 0.9,
    rot: 0,
    targetRot: 0,
    zIndex: i === active ? 2 : 0,
  }));
}

export function HeroStage({
  activeIdx,
  onSelectVegetable,
  cutMode,
  onChangeCutMode,
  selectedCutId,
  onSelectCutStyle,
  onOpenSpecsDrawer,
  onOpenBoxDrawer,
  onAddToBox,
  packedCounts,
  totalPacked,
  badgeBumpKey,
  boxPillRef,
}: HeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<SlideRefs[]>(
    VEGETABLES.map(() => ({ slide: null, word: null, center: null, mid: null, corner: null }))
  );
  const motionRef = useRef<SlideMotionState[]>(makeInitialStates(activeIdx));
  const motionRafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ulineRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const infoCardRef = useRef<HTMLDivElement>(null);
  const hintBtnRef = useRef<HTMLButtonElement>(null);
  const dismissingHintRef = useRef(false);

  const [qty, setQty] = useState(1);
  const [sliceTrigger, setSliceTrigger] = useState(1);
  const [showSliceHint, setShowSliceHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(SLICE_HINT_STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const lastIdxRef = useRef(activeIdx);

  // Zero-re-render damped cursor CSS vars (--cx, --cy)
  const targetCursorRef = useRef({ x: 0, y: 0 });
  const currentCursorRef = useRef({ x: 0, y: 0 });
  const cursorRafRef = useRef<number | null>(null);

  const activeVeg = VEGETABLES[activeIdx];
  const activeCut = useMemo(() => {
    const id = selectedCutId[activeVeg.id] || activeVeg.cuts[0].id;
    return activeVeg.cuts.find((c) => c.id === id) || activeVeg.cuts[0];
  }, [activeVeg, selectedCutId]);

  const unitPrice = activeVeg.pricePerPack + activeCut.priceDelta;

  // Apply current motionRef values directly to GPU DOM styles
  const paintSlides = useCallback(() => {
    motionRef.current.forEach((st, idx) => {
      const refs = slideRefs.current[idx];
      if (!refs?.slide) return;
      const visible = st.opacity > 0.005 || st.targetOpacity > 0;
      refs.slide.style.visibility = visible ? 'visible' : 'hidden';
      refs.slide.style.opacity = st.opacity.toFixed(4);
      refs.slide.style.zIndex = String(st.zIndex);

      if (refs.word) {
        refs.word.style.transform = `translate3d(${st.wordX.toFixed(1)}px, 0, 0)`;
      }
      if (refs.center) {
        refs.center.style.transform = `translate3d(${st.centerX.toFixed(1)}px, 0, 0) scale(${st.scale.toFixed(4)}) rotate(${st.rot.toFixed(2)}deg)`;
      }
      if (refs.mid) {
        refs.mid.style.transform = `translate3d(${st.midX.toFixed(1)}px, 0, 0) scale(${(0.92 + st.opacity * 0.08).toFixed(4)})`;
      }
      if (refs.corner) {
        refs.corner.style.transform = `translate3d(${st.cornerX.toFixed(1)}px, 0, 0)`;
      }
    });
  }, []);

  const startPhysicsLoop = useCallback(() => {
    if (motionRafRef.current != null) return;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      // Exponential smoothing rates: silky overlap with staggered depth lag
      const kCore = 1 - Math.exp(-8.5 * dt);
      const kWord = 1 - Math.exp(-7.5 * dt);
      const kMid = 1 - Math.exp(-6.2 * dt);
      const kCorner = 1 - Math.exp(-5.4 * dt);

      let anyMoving = false;
      motionRef.current.forEach((st, idx) => {
        st.opacity += (st.targetOpacity - st.opacity) * kCore;
        st.wordX += (st.targetWordX - st.wordX) * kWord;
        st.centerX += (st.targetCenterX - st.centerX) * kCore;
        st.midX += (st.targetMidX - st.midX) * kMid;
        st.cornerX += (st.targetCornerX - st.cornerX) * kCorner;
        st.scale += (st.targetScale - st.scale) * kCore;
        st.rot += (st.targetRot - st.rot) * kCore;

        const done =
          Math.abs(st.targetOpacity - st.opacity) < 0.004 &&
          Math.abs(st.targetWordX - st.wordX) < 0.4 &&
          Math.abs(st.targetCenterX - st.centerX) < 0.4 &&
          Math.abs(st.targetMidX - st.midX) < 0.4 &&
          Math.abs(st.targetCornerX - st.cornerX) < 0.4 &&
          Math.abs(st.targetScale - st.scale) < 0.003 &&
          Math.abs(st.targetRot - st.rot) < 0.08;

        if (done) {
          st.opacity = st.targetOpacity;
          st.wordX = st.targetWordX;
          st.centerX = st.targetCenterX;
          st.midX = st.targetMidX;
          st.cornerX = st.targetCornerX;
          st.scale = st.targetScale;
          st.rot = st.targetRot;
          st.zIndex = idx === lastIdxRef.current ? 2 : 0;
        } else {
          anyMoving = true;
        }
      });

      paintSlides();

      if (anyMoving) {
        motionRafRef.current = requestAnimationFrame(step);
      } else {
        motionRafRef.current = null;
      }
    };

    motionRafRef.current = requestAnimationFrame(step);
  }, [paintSlides]);

  // Preload & pre-decode all 38 Stitch images immediately on mount
  useEffect(() => {
    preloadAllVegetableImages();
  }, []);

  // Synchronous layout setup + smooth continuous physics transition on activeIdx change
  useLayoutEffect(() => {
    paintSlides();
  }, [paintSlides]);

  useLayoutEffect(() => {
    const oldIdx = lastIdxRef.current;
    if (oldIdx === activeIdx) return;

    const dir: 1 | -1 =
      (activeIdx > oldIdx && !(oldIdx === 0 && activeIdx === VEGETABLES.length - 1)) ||
      (oldIdx === VEGETABLES.length - 1 && activeIdx === 0)
        ? 1
        : -1;

    lastIdxRef.current = activeIdx;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = stageRef.current?.getBoundingClientRect().width || window.innerWidth;
    const span = Math.min(w, 1280);

    if (reduce) {
      motionRef.current.forEach((st, idx) => {
        const isOn = idx === activeIdx;
        st.opacity = st.targetOpacity = isOn ? 1 : 0;
        st.wordX = st.targetWordX = 0;
        st.centerX = st.targetCenterX = 0;
        st.midX = st.targetMidX = 0;
        st.cornerX = st.targetCornerX = 0;
        st.scale = st.targetScale = isOn ? 1 : 0.92;
        st.rot = st.targetRot = 0;
        st.zIndex = isOn ? 2 : 0;
      });
      paintSlides();
      return;
    }

    // Position incoming slide off-center synchronously BEFORE browser paint if nearly invisible,
    // or smoothly redirect momentum if interrupted mid-flight!
    motionRef.current.forEach((st, idx) => {
      if (idx === activeIdx) {
        if (st.opacity < 0.08) {
          st.opacity = 0;
          st.wordX = dir * span * 0.24;
          st.centerX = dir * span * 0.19;
          st.midX = dir * span * 0.34;
          st.cornerX = dir * span * 0.46;
          st.scale = 0.88;
          st.rot = dir * 9;
        }
        st.targetOpacity = 1;
        st.targetWordX = 0;
        st.targetCenterX = 0;
        st.targetMidX = 0;
        st.targetCornerX = 0;
        st.targetScale = 1;
        st.targetRot = 0;
        st.zIndex = 3;
      } else {
        st.targetOpacity = 0;
        st.targetWordX = -dir * span * 0.18;
        st.targetCenterX = -dir * span * 0.22;
        st.targetMidX = -dir * span * 0.34;
        st.targetCornerX = -dir * span * 0.46;
        st.targetScale = 0.9;
        st.targetRot = -dir * 9;
        st.zIndex = idx === oldIdx ? 2 : st.opacity > 0.02 ? 1 : 0;
      }
    });

    paintSlides();
    startPhysicsLoop();
  }, [activeIdx, paintSlides, startPhysicsLoop]);

  // Sliding underline on top vegetable tabs
  useEffect(() => {
    const btn = tabRefs.current[activeIdx];
    const line = ulineRef.current;
    if (!btn || !line) return;
    line.style.width = `${btn.offsetWidth}px`;
    line.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, [activeIdx]);

  // Bump counter pill animation on box update
  useEffect(() => {
    if (!badgeRef.current || badgeBumpKey === 0) return;
    badgeRef.current.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.36)' }, { transform: 'scale(1)' }],
      { duration: 385, easing: 'cubic-bezier(0.2, 0.86, 0.31, 1.09)' }
    );
  }, [badgeBumpKey]);

  const switchTo = useCallback(
    (nextIdx: number) => {
      if (nextIdx === activeIdx) return;
      setQty(1);
      setSliceTrigger((v) => v + 1);
      if (infoCardRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        infoCardRef.current.animate(
          [
            { opacity: 0.45, transform: 'translate3d(0, 6px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
      onSelectVegetable(nextIdx);
    },
    [activeIdx, onSelectVegetable]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') switchTo((activeIdx + 1) % VEGETABLES.length);
      if (e.key === 'ArrowLeft') switchTo((activeIdx - 1 + VEGETABLES.length) % VEGETABLES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, switchTo]);

  // Cleanup animation loops on unmount
  useEffect(() => {
    return () => {
      if (cursorRafRef.current != null) cancelAnimationFrame(cursorRafRef.current);
      if (motionRafRef.current != null) cancelAnimationFrame(motionRafRef.current);
    };
  }, []);

  const scheduleCursorLerp = () => {
    if (cursorRafRef.current != null) return;
    const tick = () => {
      const cur = currentCursorRef.current;
      const tgt = targetCursorRef.current;
      cur.x += (tgt.x - cur.x) * 0.14;
      cur.y += (tgt.y - cur.y) * 0.14;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--cx', cur.x.toFixed(4));
        stageRef.current.style.setProperty('--cy', cur.y.toFixed(4));
      }
      if (Math.abs(tgt.x - cur.x) > 0.002 || Math.abs(tgt.y - cur.y) > 0.002) {
        cursorRafRef.current = requestAnimationFrame(tick);
      } else {
        cursorRafRef.current = null;
      }
    };
    cursorRafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    targetCursorRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
    scheduleCursorLerp();
  };

  // Swipe support for touch/drag
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, canvas')) return;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) switchTo((activeIdx + 1) % VEGETABLES.length);
      else switchTo((activeIdx - 1 + VEGETABLES.length) % VEGETABLES.length);
    }
  };

  const dismissSliceHint = useCallback(() => {
    if (!showSliceHint || dismissingHintRef.current) return;
    dismissingHintRef.current = true;
    try {
      window.localStorage.setItem(SLICE_HINT_STORAGE_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }
    const el = hintBtnRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShowSliceHint(false);
      return;
    }
    el.style.pointerEvents = 'none';
    const anim = el.animate(
      [
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(8px) scale(0.92)' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => setShowSliceHint(false);
  }, [showSliceHint]);

  const triggerHeroSlice = () => {
    dismissSliceHint();
    setSliceTrigger((k) => k + 1);
    if (cutMode === 'whole') {
      onChangeCutMode('halved');
    } else if (cutMode === 'halved') {
      onChangeCutMode('sliced');
    } else if (cutMode === 'sliced') {
      onChangeCutMode('exploded');
    } else {
      onChangeCutMode('halved');
    }
  };

  return (
    <section
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      aria-label="PrepIt Fresh Vegetable Showcase"
      className="relative min-h-[100svh] w-full overflow-hidden select-none bg-[#0F2D1E]"
      style={{ '--cx': 0, '--cy': 0 } as React.CSSProperties}
    >
      {/* Persistent Pre-Mounted 4-Slide Pool driven exclusively by GPU rAF physics (zero React style conflicts) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden={false}>
        {VEGETABLES.map((veg, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <div
              key={veg.id}
              ref={(el) => {
                slideRefs.current[idx].slide = el;
              }}
              aria-hidden={!isCurrent}
              className="absolute inset-0 overflow-hidden will-change-[opacity]"
              style={{
                backgroundColor: veg.theme.backdrop,
                backgroundImage: `radial-gradient(ellipse 68% 58% at 52% 46%, ${veg.theme.backdropSecondary}cc, ${veg.theme.backdrop})`,
              }}
            >
              {/* Slide center stage positioning matching Hero UI layout */}
              <div className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center px-5 md:px-10">
                <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[400px] lg:h-[min(46svh,440px)]">
                  {/* Layer 1: Blendy Giant Word Behind Vegetable */}
                  <div
                    ref={(el) => {
                      slideRefs.current[idx].word = el;
                    }}
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden will-change-transform"
                  >
                    <div
                      className="flex w-full flex-col items-center justify-center"
                      style={{
                        transform: 'translate3d(calc(var(--cx, 0) * -12px), calc(var(--cy, 0) * -8px), 0)',
                      }}
                    >
                      {veg.wordLineTwo ? (
                        <div className="flex w-full max-w-[1240px] flex-col items-center justify-center leading-[0.86]">
                          <span
                            className="font-display self-start pl-3 uppercase tracking-[-0.02em] drop-shadow-sm sm:pl-12"
                            style={{
                              fontSize: 'clamp(4.4rem, 13.5vw, 12.6rem)',
                              color: veg.theme.wordTint,
                            }}
                          >
                            {veg.wordLineOne}
                          </span>
                          <span
                            className="font-display self-end pr-3 uppercase tracking-[-0.02em] drop-shadow-sm sm:pr-12"
                            style={{
                              fontSize: 'clamp(4.4rem, 13.5vw, 12.6rem)',
                              color: veg.theme.wordTint,
                            }}
                          >
                            {veg.wordLineTwo}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="font-display m-0 whitespace-nowrap text-center uppercase leading-none tracking-[-0.02em]"
                          style={{
                            fontSize:
                              veg.id === 'tomato' || veg.id === 'carrot'
                                ? 'clamp(5.2rem, 18.5vw, 18rem)'
                                : 'clamp(5.5rem, 19.5vw, 19rem)',
                            color: veg.theme.wordTint,
                          }}
                        >
                          {veg.wordLineOne}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Layer 2: Blendy Midground Floating Slices & Moving Fresh Herbs */}
                  <div
                    ref={(el) => {
                      slideRefs.current[idx].mid = el;
                    }}
                    className="pointer-events-none absolute inset-0 will-change-transform"
                  >
                    {veg.floatingPieces
                      .filter((p) => !p.blurredCorner)
                      .map((piece, pIdx) => (
                        <div
                          key={`${veg.id}-mid-${pIdx}`}
                          className="absolute hidden sm:block"
                          style={{
                            left: `${piece.xPct}%`,
                            top: `${piece.yPct}%`,
                            width: `clamp(96px, ${piece.widthPx / 12}vw, ${piece.widthPx}px)`,
                            transform: `translate(-50%, -50%) translate3d(calc(var(--cx, 0) * ${piece.parallaxFactor * 36}px), calc(var(--cy, 0) * ${piece.parallaxFactor * 26}px), 0) ${piece.flipX ? 'scaleX(-1)' : ''}`,
                          }}
                        >
                          <img
                            src={piece.src}
                            alt={isCurrent ? piece.alt : ''}
                            decoding="async"
                            loading="eager"
                            className="produce-bob h-auto w-full object-contain drop-shadow-[0_18px_22px_rgba(4,16,10,0.45)]"
                            style={
                              {
                                '--r0': `${piece.rotateDeg}deg`,
                                '--dur': `${piece.bobDuration}s`,
                                '--delay': `${piece.bobDelay}s`,
                              } as React.CSSProperties
                            }
                          />
                        </div>
                      ))}
                  </div>

                  {/* Layer 3: Centerpiece Google Stitch Slicing Stage */}
                  <div
                    ref={(el) => {
                      slideRefs.current[idx].center = el;
                    }}
                    className="pointer-events-auto relative z-20 h-[330px] w-[330px] will-change-transform sm:h-[390px] sm:w-[410px] lg:h-[min(44svh,430px)] lg:w-[490px]"
                  >
                    <StitchVegetableStage
                      vegetable={veg}
                      cutMode={cutMode}
                      sliceTrigger={isCurrent ? sliceTrigger : 0}
                      onCanvasSlice={triggerHeroSlice}
                    />
                  </div>

                  {/* Layer 4: Blendy Blurred Foreground Corner Herbs & Produce */}
                  <div
                    ref={(el) => {
                      slideRefs.current[idx].corner = el;
                    }}
                    className="pointer-events-none absolute inset-0 z-20 will-change-transform"
                  >
                    {veg.floatingPieces
                      .filter((p) => p.blurredCorner)
                      .map((piece, cIdx) => (
                        <div
                          key={`${veg.id}-corner-${cIdx}`}
                          className="absolute hidden md:block"
                          style={{
                            left: `${piece.xPct}%`,
                            top: `${piece.yPct}%`,
                            width: `${piece.widthPx}px`,
                            transform: `translate(-50%, -50%) translate3d(calc(var(--cx, 0) * ${piece.parallaxFactor * 52}px), calc(var(--cy, 0) * ${piece.parallaxFactor * 38}px), 0)`,
                            filter: 'blur(7px)',
                            opacity: 0.85,
                          }}
                        >
                          <img
                            src={piece.src}
                            alt=""
                            aria-hidden="true"
                            decoding="async"
                            loading="eager"
                            className="produce-bob h-auto w-full object-contain"
                            style={
                              {
                                '--r0': `${piece.rotateDeg}deg`,
                                '--dur': `${piece.bobDuration}s`,
                                '--delay': `${piece.bobDelay}s`,
                              } as React.CSSProperties
                            }
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle Shared Atmospheric Grain Overlay over All Slides */}
      <div className="pointer-events-none absolute inset-0 z-[5] opacity-30 mix-blend-soft-light">
        <Grainient
          colors={['#0F2D1E', '#1E462F', '#295736', '#A3E635']}
          type="radial"
          speed={0.42}
          flow={0.4}
          contrast={1.08}
          saturation={1.0}
          grainAmount={0.07}
          interactive
          stir={0.45}
        />
      </div>
      <div className="botanical-grain pointer-events-none absolute inset-0 z-[6]" />

      {/* Subtle top navigation anchored above slides (z-30) */}
      <header className="relative z-30 mx-auto flex max-w-[1440px] items-center justify-between px-5 pt-3.5 md:px-10 md:pt-5">
        <a
          href="#top"
          className="group flex items-center gap-2.5 text-[#F6F4EA] no-underline"
          aria-label="PrepIt Home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#A3E635]/40 bg-[#0F2D1E]/75 shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <Leaf className="h-5 w-5 text-[#A3E635]" />
          </span>
          <span className="font-logo text-3xl font-extrabold tracking-tight text-[#F6F4EA] md:text-4xl">
            Prep<span className="text-[#A3E635]">It</span>
          </span>
        </a>

        {/* Blendy Vegetable Tabs with animated fresh-lime underline */}
        <nav
          aria-label="Select featured vegetable"
          className="relative hidden items-center gap-8 text-sm font-semibold tracking-wide text-[#F6F4EA]/90 lg:flex xl:gap-11 xl:text-base"
        >
          {VEGETABLES.map((veg, idx) => (
            <button
              key={veg.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              onClick={() => switchTo(idx)}
              aria-current={idx === activeIdx ? 'true' : undefined}
              className={`relative py-2 transition-colors ${
                idx === activeIdx ? 'text-[#B7F04F]' : 'text-[#F6F4EA]/80 hover:text-[#F6F4EA]'
              }`}
            >
              {veg.name}
            </button>
          ))}
          <span
            ref={ulineRef}
            className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-[#A3E635] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </nav>

        {/* Quick Anchors + My Prep Box CTA Pill */}
        <div className="flex items-center gap-3 md:gap-5">
          <a
            href="#slicing-lab"
            className="hidden text-sm font-medium text-[#F6F4EA]/85 underline-offset-4 hover:text-[#A3E635] hover:underline sm:inline-block"
          >
            Slicing Lab
          </a>
          <a
            href="#prep-process"
            className="hidden text-sm font-medium text-[#F6F4EA]/85 underline-offset-4 hover:text-[#A3E635] hover:underline xl:inline-block"
          >
            How It Preps
          </a>
          <button
            ref={boxPillRef}
            onClick={onOpenBoxDrawer}
            aria-label={`Open My Prep Box (${totalPacked} packs)`}
            className="flex items-center gap-2.5 rounded-full border border-[#F6F4EA]/25 bg-[#F6F4EA] px-4 py-2 text-sm font-bold text-[#0F2D1E] shadow-xl transition-transform hover:scale-[1.03] active:scale-95 md:px-5 md:py-2.5"
          >
            <ShoppingBag className="h-4 w-4 text-[#14532D]" />
            <span>My Prep Box</span>
            <span
              ref={badgeRef}
              className="grid h-6 min-w-6 place-items-center rounded-full bg-[#0F2D1E] px-1.5 text-xs font-extrabold text-[#A3E635]"
            >
              {totalPacked}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile tab strip */}
      <div className="relative z-30 mt-2 flex justify-center gap-2 px-4 lg:hidden">
        {VEGETABLES.map((veg, idx) => (
          <button
            key={veg.id}
            onClick={() => switchTo(idx)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              idx === activeIdx
                ? 'bg-[#A3E635] text-[#0F2D1E] shadow'
                : 'bg-[#0F2D1E]/55 text-[#F6F4EA]/85 backdrop-blur'
            }`}
          >
            {veg.id === 'tomato' ? 'Tomato' : veg.id === 'onion' ? 'Onion' : veg.id === 'carrot' ? 'Carrot' : 'Ridge Gourd'}
          </button>
        ))}
      </div>

      {/* Foreground HUD Frame: Top Bar, Center Click Trigger, Bottom Dock */}
      <div className="pointer-events-none relative z-30 mx-auto flex min-h-[calc(100svh-76px)] max-w-[1440px] flex-col justify-between px-5 pb-4 pt-2 md:px-10 md:pb-5">
        {/* Top Eyebrow & Cut Mode Pill Bar */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#F6F4EA]/90">
            <Sparkles className="h-4 w-4 text-[#A3E635]" />
            <span>Fresh Harvest</span>
            <span className="h-[1.5px] w-7 bg-[#A3E635]/70" />
            <span className="tabular-nums text-[#A3E635]">{activeVeg.indexLabel}</span>
            {activeVeg.badge && (
              <span className="rounded-full border border-[#A3E635]/40 bg-[#0F2D1E]/60 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#B7F04F]">
                {activeVeg.badge}
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label="Mid-air slicing mode"
            className="flex items-center gap-1 rounded-full border border-[#F6F4EA]/18 bg-[#0F2D1E]/65 p-1 backdrop-blur-md"
          >
            {CUT_MODE_TABS.map((tab) => {
              const active = cutMode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    onChangeCutMode(tab.id);
                    setSliceTrigger((v) => v + 1);
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition sm:text-xs ${
                    active
                      ? 'bg-[#A3E635] text-[#0F2D1E] shadow-sm'
                      : 'text-[#F6F4EA]/80 hover:text-[#F6F4EA]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spacer keeping first-time click-to-slice prompt centered below the hero vegetable */}
        <div className="relative my-auto flex h-[340px] w-full items-end justify-center sm:h-[400px] lg:h-[min(46svh,440px)]">
          {showSliceHint && (
            <button
              ref={hintBtnRef}
              onClick={triggerHeroSlice}
              className="pointer-events-auto group mb-2 flex items-center gap-2 rounded-full border border-[#A3E635]/50 bg-[#0F2D1E]/85 px-4 py-1.5 text-xs font-semibold text-[#F6F4EA] shadow-lg backdrop-blur-md transition hover:border-[#A3E635] hover:bg-[#14532D] active:scale-95"
            >
              <Scissors className="h-3.5 w-3.5 text-[#A3E635] transition-transform duration-300 group-hover:rotate-[-18deg]" />
              <span>Click vegetable to slice mid-air</span>
            </button>
          )}
        </div>

        {/* Bottom Dock: Protein Snap Shop Buy/Prep Bar (Left) + Tilted Vegetable Lineup Carousel (Right) */}
        <div className="pointer-events-auto grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
          {/* Bottom-Left Prep & Cut Block */}
          <div className="lg:col-span-5">
            <div
              ref={infoCardRef}
              className="rounded-3xl border border-[#F6F4EA]/15 bg-[#0F2D1E]/75 p-3.5 backdrop-blur-xl md:p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3E635]">
                    {activeVeg.botanicalName} · {activeVeg.weightGrams}g Prepped
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#F6F4EA]/90">{activeVeg.tagline}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#A3E635]/15 px-2.5 py-1 text-[11px] font-semibold text-[#B7F04F]">
                  Saves {activeCut.timeSavedMin}m
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeVeg.cuts.map((cut) => {
                  const selected = cut.id === activeCut.id;
                  return (
                    <button
                      key={cut.id}
                      onClick={() => {
                        onSelectCutStyle(activeVeg.id, cut.id);
                        setSliceTrigger((s) => s + 1);
                        if (cutMode === 'whole') onChangeCutMode('sliced');
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        selected
                          ? 'border-[#A3E635] bg-[#A3E635] font-semibold text-[#0F2D1E]'
                          : 'border-[#F6F4EA]/20 bg-white/5 text-[#F6F4EA]/85 hover:border-[#A3E635]/50'
                      }`}
                    >
                      {cut.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => onOpenSpecsDrawer(activeVeg)}
                  className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6F4EA]/90 underline decoration-[#A3E635]/70 underline-offset-4 hover:text-[#A3E635]"
                >
                  <span>Prep specs & nutrition</span>
                  <Plus className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-90" />
                </button>
                <span className="text-xs text-[#F6F4EA]/65">Fresh {activeVeg.shelfLifeDays}d cold-chain</span>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="flex h-11 items-center rounded-full border border-[#F6F4EA]/30 bg-[#0B2216]/75 px-1">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease pack quantity"
                    className="grid h-9 w-9 place-items-center rounded-full text-[#F6F4EA] transition hover:bg-white/10 disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <output className="min-w-7 text-center text-sm font-bold tabular-nums text-[#F6F4EA]">
                    {qty}
                  </output>
                  <button
                    onClick={() => setQty((q) => Math.min(6, q + 1))}
                    aria-label="Increase pack quantity"
                    className="grid h-9 w-9 place-items-center rounded-full text-[#F6F4EA] transition hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Magnet padding={40} magnetStrength={0.28} className="flex-1">
                  <button
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      onAddToBox(activeVeg, activeCut.id, qty, rect);
                      setQty(1);
                    }}
                    className="flex h-11 w-full items-center justify-between rounded-full bg-[#A3E635] px-5 text-sm font-bold text-[#0F2D1E] shadow-[0_12px_30px_rgba(163,230,53,0.28)] transition hover:bg-[#B7F04F] active:scale-[0.97]"
                  >
                    <span>Add to Prep Box</span>
                    <span className="border-l border-[#0F2D1E]/25 pl-3 tabular-nums">
                      ${(unitPrice * qty).toFixed(2)}
                    </span>
                  </button>
                </Magnet>
              </div>
            </div>
          </div>

          {/* Center Scroll Hint */}
          <div className="order-last flex justify-center lg:order-none lg:col-span-2 lg:pb-2">
            <a
              href="#slicing-lab"
              className="inline-flex items-center gap-2 rounded-full border border-[#F6F4EA]/20 bg-[#0F2D1E]/60 px-4 py-2 text-xs font-medium tracking-wide text-[#F6F4EA]/85 backdrop-blur transition hover:border-[#A3E635] hover:text-[#A3E635]"
            >
              <span>Scroll Slicing Lab</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#A3E635]" />
            </a>
          </div>

          {/* Bottom-Right Angled Vegetable Lineup (Protein Snap Shop Archetype) */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 lg:col-span-5 lg:justify-end">
            <button
              onClick={() => switchTo((activeIdx - 1 + VEGETABLES.length) % VEGETABLES.length)}
              aria-label="Previous vegetable"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#F6F4EA]/35 bg-[#0F2D1E]/65 text-[#F6F4EA] backdrop-blur transition hover:border-[#A3E635] hover:bg-[#A3E635] hover:text-[#0F2D1E] active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex items-end gap-2 sm:gap-3">
              {VEGETABLES.map((veg, idx) => {
                const isSelected = idx === activeIdx;
                const leans = [-9, -3, 4, 10];
                const lean = leans[idx] ?? 0;
                const count = packedCounts[veg.id] ?? 0;

                return (
                  <button
                    key={veg.id}
                    onClick={() => switchTo(idx)}
                    aria-pressed={isSelected}
                    aria-label={`Select ${veg.name}`}
                    className="group relative flex h-24 w-16 flex-col items-center justify-center rounded-2xl transition-all duration-300 sm:h-28 sm:w-20"
                  >
                    <span className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F6F4EA] px-2.5 py-1 text-[11px] font-bold text-[#0F2D1E] opacity-0 shadow-lg transition group-hover:opacity-100">
                      {veg.name}
                    </span>

                    {count > 0 && (
                      <span className="absolute right-0.5 top-0.5 z-20 grid h-5 min-w-5 place-items-center rounded-full bg-[#A3E635] px-1 text-[10px] font-extrabold text-[#0F2D1E] shadow">
                        {count}
                      </span>
                    )}

                    <img
                      src={veg.sprites.whole}
                      alt={veg.name}
                      decoding="async"
                      loading="eager"
                      className="h-16 w-16 object-contain transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-20 sm:w-20"
                      style={{
                        transform: isSelected
                          ? 'translateY(-10px) scale(1.22) rotate(0deg)'
                          : `rotate(${lean}deg)`,
                        filter: isSelected
                          ? 'drop-shadow(0 12px 16px rgba(0,0,0,0.48))'
                          : 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))',
                      }}
                    />

                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="mt-1 block h-1 w-9 rounded-full bg-[#A3E635] shadow-[0_0_12px_#A3E635]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => switchTo((activeIdx + 1) % VEGETABLES.length)}
              aria-label="Next vegetable"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#F6F4EA]/35 bg-[#0F2D1E]/65 text-[#F6F4EA] backdrop-blur transition hover:border-[#A3E635] hover:bg-[#A3E635] hover:text-[#0F2D1E] active:scale-95"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
