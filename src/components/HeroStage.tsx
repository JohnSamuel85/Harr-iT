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
  const stageSlotRef = useRef<HTMLDivElement>(null);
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

  // Apply current motionRef values directly to GPU DOM styles (keep layers warm, skip idle slides)
  const paintSlides = useCallback(() => {
    motionRef.current.forEach((st, idx) => {
      const refs = slideRefs.current[idx];
      if (!refs?.slide) return;
      const isVisible = st.opacity > 0.005 || st.targetOpacity > 0;
      refs.slide.style.opacity = st.opacity.toFixed(4);
      refs.slide.style.zIndex = String(st.zIndex);

      if (!isVisible && refs.slide.dataset.paintedIdle === '1') {
        return;
      }
      refs.slide.dataset.paintedIdle = isVisible ? '0' : '1';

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

  // Keep the middle hero stage cleanly aligned between top HUD and bottom dock without forced reflows on switch
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    const slotEl = stageSlotRef.current;
    if (!stageEl || !slotEl) return;

    let lastTop = -1;
    let lastHeight = -1;
    let rafId = 0;

    const updateSlotBounds = () => {
      const stageRect = stageEl.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      const top = Math.max(0, Math.round(slotRect.top - stageRect.top));
      const height = Math.max(220, Math.round(slotRect.height));
      if (top !== lastTop) {
        lastTop = top;
        stageEl.style.setProperty('--stage-slot-top', `${top}px`);
      }
      if (height !== lastHeight) {
        lastHeight = height;
        stageEl.style.setProperty('--stage-slot-h', `${height}px`);
      }
    };

    const scheduleMeasure = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateSlotBounds();
      });
    };

    updateSlotBounds();
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(stageEl);
    ro.observe(slotEl);
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  // Sliding underline on top vegetable tabs
  useEffect(() => {
    const syncUnderline = () => {
      const btn = tabRefs.current[activeIdx];
      const line = ulineRef.current;
      if (!btn || !line) return;
      line.style.width = `${btn.offsetWidth}px`;
      line.style.transform = `translateX(${btn.offsetLeft}px)`;
    };
    syncUnderline();
    window.addEventListener('resize', syncUnderline);
    return () => window.removeEventListener('resize', syncUnderline);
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
    if (e.pointerType === 'touch' || !stageRef.current) return;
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
      aria-label="HARR-!T Fresh Vegetable Showcase"
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden select-none bg-[var(--theme-bg)]"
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
              data-slide-active={isCurrent ? 'true' : 'false'}
              aria-hidden={!isCurrent}
              className="absolute inset-0 overflow-hidden will-change-[opacity]"
              style={{
                backgroundColor: veg.theme.backdrop,
                backgroundImage: `radial-gradient(ellipse 68% 58% at 52% 46%, ${veg.theme.backdropSecondary}cc, ${veg.theme.backdrop})`,
              }}
            >
              {/* Slide center stage locked cleanly inside the unobstructed HUD stage slot */}
              <div
                className="pointer-events-none absolute inset-x-0 mx-auto flex max-w-[1440px] items-center justify-center px-4 md:px-10"
                style={{
                  top: 'var(--stage-slot-top, 112px)',
                  height: 'var(--stage-slot-h, 360px)',
                }}
              >
                <div
                  className={`relative flex h-full w-full items-center justify-center transition-[padding] duration-300 ${
                    showSliceHint ? 'pb-11 sm:pb-12' : ''
                  }`}
                >
                  {/* Layer 1: Blendy Giant Word Framed Clearly Behind Vegetable */}
                  <div
                    ref={(el) => {
                      slideRefs.current[idx].word = el;
                    }}
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden will-change-transform"
                  >
                    <div
                      className="flex h-full w-full flex-col items-center justify-center"
                      style={{
                        transform: 'translate3d(calc(var(--cx, 0) * -12px), calc(var(--cy, 0) * -8px), 0)',
                      }}
                    >
                      {veg.wordLineTwo ? (
                        <div className="flex h-full w-full max-w-[1240px] flex-col items-center justify-between py-2 leading-[0.86] sm:py-4 lg:h-auto lg:justify-center lg:py-0">
                          <span
                            className="font-display self-start pl-2 uppercase tracking-[-0.02em] drop-shadow-sm sm:pl-12"
                            style={{
                              fontSize: 'clamp(4.1rem, 13.5vw, 13rem)',
                              color: veg.theme.wordTint,
                            }}
                          >
                            {veg.wordLineOne}
                          </span>
                          <span
                            className="font-display self-end pr-2 uppercase tracking-[-0.02em] drop-shadow-sm sm:pr-12"
                            style={{
                              fontSize: 'clamp(4.1rem, 13.5vw, 13rem)',
                              color: veg.theme.wordTint,
                            }}
                          >
                            {veg.wordLineTwo}
                          </span>
                        </div>
                      ) : (
                        <div className="flex h-full w-full items-start justify-center pt-2 sm:pt-4 lg:pt-1">
                          <span
                            className="font-display m-0 whitespace-nowrap text-center uppercase leading-[0.9] tracking-[-0.02em]"
                            style={{
                              fontSize:
                                veg.id === 'onion'
                                  ? 'clamp(5.4rem, 24.5vw, 18.5rem)'
                                  : 'clamp(4.9rem, 21.8vw, 17.5rem)',
                              color: veg.theme.wordTint,
                            }}
                          >
                            {veg.wordLineOne}
                          </span>
                        </div>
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
                            width: `clamp(84px, ${piece.widthPx / 12}vw, ${piece.widthPx}px)`,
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
                    className={`relative z-20 h-[min(100%,290px)] w-[min(78vw,310px)] max-w-full will-change-transform sm:h-[min(100%,370px)] sm:w-[400px] lg:h-[min(100%,430px)] lg:w-[490px] ${
                      isCurrent ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <StitchVegetableStage
                      vegetable={veg}
                      cutMode={cutMode}
                      sliceTrigger={isCurrent ? sliceTrigger : 0}
                      onCanvasSlice={triggerHeroSlice}
                    />
                  </div>
                </div>
              </div>

              {/* Layer 4: Blendy Blurred Foreground Corner Herbs & Produce framing viewport perimeter */}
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
          );
        })}
      </div>

      {/* Subtle Shared Atmospheric Grain Overlay over All Slides */}
      <div className="pointer-events-none absolute inset-0 z-[5] opacity-30 mix-blend-soft-light">
        <Grainient
          colors={activeVeg.theme.grainColors}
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
      <header className="relative z-30 mx-auto flex w-full max-w-[1440px] shrink-0 items-center justify-between gap-3 px-4 pt-3 sm:px-5 sm:pt-4 md:px-10 md:pt-5">
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2 text-[var(--theme-cream)] no-underline sm:gap-2.5"
          aria-label="HARR-!T Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--theme-accent)]/40 bg-[var(--theme-bg)]/75 shadow-lg backdrop-blur-md transition-[transform,background-color,border-color] duration-300 group-hover:-rotate-6 group-hover:scale-105 sm:h-10 sm:w-10 sm:rounded-2xl">
            <Leaf className="h-4 w-4 text-[var(--theme-accent)] sm:h-5 sm:w-5" />
          </span>
          <span className="font-logo text-2xl font-extrabold tracking-tight text-[var(--theme-cream)] sm:text-3xl md:text-4xl">
            HARR-<span className="text-[var(--theme-accent)]">!T</span>
          </span>
        </a>

        {/* Blendy Vegetable Tabs with animated theme-accent underline */}
        <nav
          aria-label="Select featured vegetable"
          className="relative hidden items-center gap-5 text-sm font-semibold tracking-wide text-[var(--theme-cream)]/90 lg:flex xl:gap-11 xl:text-base"
        >
          {VEGETABLES.map((veg, idx) => (
            <button
              key={veg.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              onClick={() => switchTo(idx)}
              aria-current={idx === activeIdx ? 'true' : undefined}
              className={`relative whitespace-nowrap py-2 transition-colors ${
                idx === activeIdx ? 'text-[var(--theme-accent-bright)]' : 'text-[var(--theme-cream)]/80 hover:text-[var(--theme-cream)]'
              }`}
            >
              {veg.name}
            </button>
          ))}
          <span
            ref={ulineRef}
            className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-[var(--theme-accent)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </nav>

        {/* Quick Anchors + My Prep Box CTA Pill */}
        <div className="flex shrink-0 items-center gap-3 md:gap-5">
          <a
            href="#slicing-lab"
            className="hidden whitespace-nowrap text-sm font-medium text-[var(--theme-cream)]/85 underline-offset-4 hover:text-[var(--theme-accent)] hover:underline sm:inline-block"
          >
            Slicing Lab
          </a>
          <a
            href="#prep-process"
            className="hidden whitespace-nowrap text-sm font-medium text-[var(--theme-cream)]/85 underline-offset-4 hover:text-[var(--theme-accent)] hover:underline xl:inline-block"
          >
            How It Preps
          </a>
          <button
            ref={boxPillRef}
            onClick={onOpenBoxDrawer}
            aria-label={`Open My Prep Box (${totalPacked} packs)`}
            className="flex items-center gap-2 rounded-full border border-[var(--theme-cream)]/25 bg-[var(--theme-cream)] px-3.5 py-1.5 text-xs font-bold text-[var(--theme-accent-ink)] shadow-xl transition-[transform,background-color,color,border-color] duration-300 hover:scale-[1.03] active:scale-95 sm:gap-2.5 sm:px-4 sm:py-2 sm:text-sm md:px-5 md:py-2.5"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[var(--theme-bg-secondary)] sm:h-4 sm:w-4" />
            <span className="whitespace-nowrap">My Prep Box</span>
            <span
              ref={badgeRef}
              className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--theme-bg)] px-1.5 text-[11px] font-extrabold text-[var(--theme-accent)] sm:h-6 sm:min-w-6 sm:text-xs"
            >
              {totalPacked}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile tab strip */}
      <div className="relative z-30 mt-2.5 shrink-0 px-4 lg:hidden">
        <div className="no-scrollbar mx-auto flex max-w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto sm:justify-center sm:gap-2">
          {VEGETABLES.map((veg, idx) => (
            <button
              key={veg.id}
              onClick={() => switchTo(idx)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                idx === activeIdx
                  ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] shadow'
                  : 'border border-[var(--theme-cream)]/14 bg-[var(--theme-bg)]/55 text-[var(--theme-cream)]/85 backdrop-blur'
              }`}
            >
              {veg.id === 'tomato' ? 'Tomato' : veg.id === 'onion' ? 'Onion' : veg.id === 'carrot' ? 'Carrot' : 'Ridge Gourd'}
            </button>
          ))}
        </div>
      </div>

      {/* Foreground HUD Frame: Top Bar, Synced Stage Slot, Bottom Dock */}
      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-2 px-4 pb-4 pt-2 sm:px-5 md:px-10 md:pb-5">
        {/* Top Eyebrow & Cut Mode Pill Bar */}
        <div className="pointer-events-auto flex shrink-0 flex-col gap-2 pt-1 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--theme-cream)]/90 sm:gap-3 sm:text-xs sm:tracking-[0.22em]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)] sm:h-4 sm:w-4" />
            <span>Fresh Harvest</span>
            <span className="h-[1.5px] w-5 bg-[var(--theme-accent)]/70 sm:w-7" />
            <span className="tabular-nums text-[var(--theme-accent)]">{activeVeg.indexLabel}</span>
            {activeVeg.badge && (
              <span className="rounded-full border border-[var(--theme-accent)]/40 bg-[var(--theme-bg)]/60 px-2 py-0.5 text-[10px] tracking-[0.14em] text-[var(--theme-accent-bright)] sm:px-2.5 sm:tracking-[0.16em]">
                {activeVeg.badge}
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label="Mid-air slicing mode"
            className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 self-start overflow-x-auto rounded-full border border-[var(--theme-cream)]/18 bg-[var(--theme-bg)]/65 p-1 backdrop-blur-md md:self-auto"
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
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                    active
                      ? 'bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] shadow-sm'
                      : 'text-[var(--theme-cream)]/80 hover:text-[var(--theme-cream)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated unobstructed stage viewport slot (auto-measured onto background slide layers) */}
        <div
          ref={stageSlotRef}
          className="relative flex min-h-[250px] w-full flex-1 items-end justify-center pb-1 sm:min-h-[310px] sm:pb-2 lg:min-h-[340px]"
        >
          {showSliceHint && (
            <button
              ref={hintBtnRef}
              onClick={triggerHeroSlice}
              className="pointer-events-auto group mb-1 flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--theme-accent)]/50 bg-[var(--theme-bg)]/85 px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-cream)] shadow-lg backdrop-blur-md transition hover:border-[var(--theme-accent)] hover:bg-[var(--theme-bg-secondary)] active:scale-95 sm:mb-2 sm:px-4"
            >
              <Scissors className="h-3.5 w-3.5 text-[var(--theme-accent)] transition-transform duration-300 group-hover:rotate-[-18deg]" />
              <span>Click vegetable to slice mid-air</span>
            </button>
          )}
        </div>

        {/* Bottom Dock: Protein Snap Shop Buy/Prep Bar (Left) + Scroll Hint + Tilted Vegetable Lineup Carousel (Right) */}
        <div className="pointer-events-auto grid shrink-0 grid-cols-1 items-end gap-3.5 sm:gap-4 lg:grid-cols-[minmax(0,1.08fr)_auto_minmax(0,1fr)]">
          {/* Bottom-Left Prep & Cut Block */}
          <div className="min-w-0">
            <div
              ref={infoCardRef}
              className="rounded-3xl border border-[var(--theme-cream)]/15 bg-[var(--theme-bg)]/80 p-3.5 backdrop-blur-md transition-colors duration-300 sm:p-4"
            >
              <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--theme-accent)] sm:text-[11px] sm:tracking-[0.16em]">
                    {activeVeg.botanicalName} · {activeVeg.weightGrams}g Prepped
                  </p>
                  <h2 className="font-display mt-0.5 text-xl uppercase tracking-wide text-[var(--theme-cream)] sm:text-2xl">
                    {activeVeg.name}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--theme-cream)]/90 sm:text-sm">{activeVeg.tagline}</p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--theme-accent)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--theme-accent-bright)]">
                  Saves {activeCut.timeSavedMin}m
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-3">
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
                      className={`rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 sm:py-1 sm:text-xs ${
                        selected
                          ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)] font-semibold text-[var(--theme-accent-ink)]'
                          : 'border-[var(--theme-cream)]/20 bg-white/5 text-[var(--theme-cream)]/85 hover:border-[var(--theme-accent)]/50'
                      }`}
                    >
                      {cut.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <button
                  onClick={() => onOpenSpecsDrawer(activeVeg)}
                  className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--theme-cream)]/90 underline decoration-[var(--theme-accent)]/70 underline-offset-4 hover:text-[var(--theme-accent)]"
                >
                  <span>Prep specs & nutrition</span>
                  <Plus className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-90" />
                </button>
                <span className="text-[11px] text-[var(--theme-cream)]/65 sm:text-xs">Fresh {activeVeg.shelfLifeDays}d cold-chain</span>
              </div>

              <div className="mt-2.5 flex items-center gap-2 sm:gap-3">
                <div className="flex h-10 shrink-0 items-center rounded-full border border-[var(--theme-cream)]/30 bg-[var(--theme-surface-dark)]/75 px-0.5 sm:h-11 sm:px-1">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease pack quantity"
                    className="grid h-8 w-8 place-items-center rounded-full text-[var(--theme-cream)] transition hover:bg-white/10 disabled:opacity-35 sm:h-9 sm:w-9"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <output className="min-w-6 text-center text-xs font-bold tabular-nums text-[var(--theme-cream)] sm:min-w-7 sm:text-sm">
                    {qty}
                  </output>
                  <button
                    onClick={() => setQty((q) => Math.min(6, q + 1))}
                    aria-label="Increase pack quantity"
                    className="grid h-8 w-8 place-items-center rounded-full text-[var(--theme-cream)] transition hover:bg-white/10 sm:h-9 sm:w-9"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Magnet padding={10} magnetStrength={6} maxOffset={8} className="min-w-0 flex-1">
                  <button
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      onAddToBox(activeVeg, activeCut.id, qty, rect);
                      setQty(1);
                    }}
                    className="flex h-10 w-full items-center justify-between gap-2 whitespace-nowrap rounded-full bg-[var(--theme-accent)] px-3.5 text-xs font-bold text-[var(--theme-accent-ink)] shadow-[0_12px_30px_rgba(var(--theme-accent-rgb),0.28)] transition hover:bg-[var(--theme-accent-bright)] active:scale-[0.97] sm:h-11 sm:px-5 sm:text-sm"
                  >
                    <span>Add to Prep Box</span>
                    <span className="border-l border-[var(--theme-accent-ink)]/25 pl-2.5 tabular-nums sm:pl-3">
                      ${(unitPrice * qty).toFixed(2)}
                    </span>
                  </button>
                </Magnet>
              </div>
            </div>
          </div>

          {/* Center Scroll Hint */}
          <div className="order-last flex justify-center lg:order-none lg:pb-2">
            <a
              href="#slicing-lab"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--theme-cream)]/20 bg-[var(--theme-bg)]/60 px-4 py-2 text-xs font-medium tracking-wide text-[var(--theme-cream)]/85 backdrop-blur transition hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
            >
              <span>Scroll Slicing Lab</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[var(--theme-accent)]" />
            </a>
          </div>

          {/* Bottom-Right Angled Vegetable Lineup (Protein Snap Shop Archetype) */}
          <div className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-3 lg:justify-end">
            <button
              onClick={() => switchTo((activeIdx - 1 + VEGETABLES.length) % VEGETABLES.length)}
              aria-label="Previous vegetable"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--theme-cream)]/35 bg-[var(--theme-bg)]/65 text-[var(--theme-cream)] backdrop-blur transition hover:border-[var(--theme-accent)] hover:bg-[var(--theme-accent)] hover:text-[var(--theme-accent-ink)] active:scale-95 sm:h-11 sm:w-11"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex items-end gap-1.5 sm:gap-3">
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
                    className="group relative flex h-[74px] w-12 flex-col items-center justify-center rounded-2xl transition-all duration-300 min-[420px]:w-14 sm:h-28 sm:w-20"
                  >
                    <span className="pointer-events-none absolute -top-9 left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--theme-cream)] px-2.5 py-1 text-[11px] font-bold text-[var(--theme-accent-ink)] opacity-0 shadow-lg transition group-hover:opacity-100 md:block">
                      {veg.name}
                    </span>

                    {count > 0 && (
                      <span className="absolute right-0 top-0 z-20 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--theme-accent)] px-1 text-[9px] font-extrabold text-[var(--theme-accent-ink)] shadow sm:right-0.5 sm:top-0.5 sm:h-5 sm:min-w-5 sm:text-[10px]">
                        {count}
                      </span>
                    )}

                    <img
                      src={veg.sprites.whole}
                      alt={veg.name}
                      decoding="async"
                      loading="eager"
                      className="h-12 w-12 object-contain transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] min-[420px]:h-14 min-[420px]:w-14 sm:h-20 sm:w-20"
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
                        className="mt-1 block h-1 w-7 rounded-full bg-[var(--theme-accent)] shadow-[0_0_12px_var(--theme-accent)] sm:w-9"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => switchTo((activeIdx + 1) % VEGETABLES.length)}
              aria-label="Next vegetable"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--theme-cream)]/35 bg-[var(--theme-bg)]/65 text-[var(--theme-cream)] backdrop-blur transition hover:border-[var(--theme-accent)] hover:bg-[var(--theme-accent)] hover:text-[var(--theme-accent-ink)] active:scale-95 sm:h-11 sm:w-11"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
