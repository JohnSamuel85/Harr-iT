import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, Scissors, Sparkles } from 'lucide-react';
import SplitText from '@/components/SplitText';
import AnimatedContent from '@/components/AnimatedContent';
import { StitchVegetableStage } from '@/components/StitchVegetableStage';
import { VEGETABLES, type VegetableItem } from '@/data/vegetables';

gsap.registerPlugin(ScrollTrigger);

interface ScrollSlicingLabProps {
  activeIdx: number;
  onSelectVegetable: (idx: number) => void;
  onAddToBox: (veg: VegetableItem, cutId: string, qty: number, originRect?: DOMRect) => void;
}

const STAGE_STOPS = [
  { threshold: 0.0, label: '01 · Whole Harvest', sub: 'Peak field turgor & stem calyx checked at dawn.' },
  { threshold: 0.28, label: '02 · Precision Blade Cleave', sub: 'Cold stainless blade splits cleanly with zero bruising.' },
  { threshold: 0.58, label: '03 · Uniform Slice Fan', sub: 'Medallions & rings calibrated to exact cook thickness.' },
  { threshold: 0.85, label: '04 · Exploded Anatomy', sub: 'Seeds, outer peel & crisp herbs sorted for freshness.' },
];

export function ScrollSlicingLab({ activeIdx, onSelectVegetable, onAddToBox }: ScrollSlicingLabProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const labCanvasRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.42);
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [sliceTrigger, setSliceTrigger] = useState(0);

  const targetCur = useRef({ x: 0, y: 0 });
  const currentCur = useRef({ x: 0, y: 0 });
  const curRaf = useRef<number | null>(null);

  const activeVeg = VEGETABLES[activeIdx];
  const progress = manualOverride !== null ? manualOverride : scrollProgress;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 65%',
      end: 'bottom 35%',
      scrub: true,
      onUpdate: (self) => {
        setManualOverride(null);
        setScrollProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
      if (curRaf.current != null) cancelAnimationFrame(curRaf.current);
    };
  }, []);

  const scheduleCursor = () => {
    if (curRaf.current != null) return;
    const tick = () => {
      const c = currentCur.current;
      const t = targetCur.current;
      c.x += (t.x - c.x) * 0.14;
      c.y += (t.y - c.y) * 0.14;
      if (labCanvasRef.current) {
        labCanvasRef.current.style.setProperty('--cx', c.x.toFixed(4));
        labCanvasRef.current.style.setProperty('--cy', c.y.toFixed(4));
      }
      if (Math.abs(t.x - c.x) > 0.002 || Math.abs(t.y - c.y) > 0.002) {
        curRaf.current = requestAnimationFrame(tick);
      } else {
        curRaf.current = null;
      }
    };
    curRaf.current = requestAnimationFrame(tick);
  };

  const currentStage =
    STAGE_STOPS.reduce((acc, s) => (progress >= s.threshold ? s : acc), STAGE_STOPS[0]);

  return (
    <section
      id="slicing-lab"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[var(--theme-cream)]/10 bg-[var(--theme-bg)] py-16 text-[var(--theme-cream)] transition-colors duration-300 sm:py-20 md:py-28"
    >
      {/* Ambient botanical radial depth synced with active vegetable theme */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 48%, rgba(var(--theme-accent-rgb), 0.14) 0%, transparent 72%)',
        }}
      />
      <div className="botanical-grain absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-5 md:px-10">
        {/* Section Heading */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end md:gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-accent)]">
              <Scissors className="h-4 w-4" />
              Scroll-Driven Anatomy Lab
            </p>
            <div className="mt-2">
              <SplitText
                text="SLICE IN MID-AIR. COOK IN MINUTES."
                tag="h2"
                effect="rise"
                delay={30}
                duration={0.9}
                textAlign="left"
                className="font-display text-4xl uppercase leading-[0.95] tracking-[-0.015em] text-[var(--theme-cream)] sm:text-6xl"
              />
            </div>
          </div>

          {/* 4-Vegetable Quick Pill Bar */}
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap lg:shrink-0 lg:flex-nowrap">
            {VEGETABLES.map((veg, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={veg.id}
                  onClick={() => {
                    onSelectVegetable(idx);
                    setSliceTrigger((k) => k + 1);
                  }}
                  className={`flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition sm:justify-start sm:py-1.5 ${
                    active
                      ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] shadow-lg'
                      : 'border-[var(--theme-cream)]/20 bg-white/5 text-[var(--theme-cream)]/85 hover:border-[var(--theme-accent)]/60'
                  }`}
                >
                  <img src={veg.sprites.whole} alt="" className="h-5 w-5 shrink-0 object-contain" />
                  <span className="truncate">{veg.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Exploded 3D Stage + Floating Studio Cutout Ring + Botanical Callouts */}
        <div className="mt-9 grid grid-cols-1 items-center gap-7 sm:mt-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Timeline & Progress Controls */}
          <div className="space-y-4 lg:col-span-4">
            <AnimatedContent distance={30} duration={0.7}>
              <div className="rounded-3xl border border-[var(--theme-cream)]/14 bg-[var(--theme-surface-card)]/82 p-4 backdrop-blur-md transition-colors duration-300 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                    Cut Progression
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--theme-cream)]">
                    {Math.round(progress * 100)}%
                  </span>
                </div>

                {/* Scrub Slider + Auto-Scroll Sync */}
                <div className="mt-4">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(progress * 100)}
                    aria-label="Scrub vegetable slicing progression"
                    onChange={(e) => setManualOverride(Number(e.target.value) / 100)}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--theme-surface-dark)] accent-[var(--theme-accent)]"
                  />
                </div>

                <div className="mt-6 space-y-3">
                  {STAGE_STOPS.map((stop, sIdx) => {
                    const reached = progress >= stop.threshold - 0.04;
                    const isCurrent = currentStage.label === stop.label;
                    return (
                      <button
                        key={stop.label}
                        onClick={() => {
                          setManualOverride(stop.threshold + 0.06);
                          setSliceTrigger((k) => k + 1);
                        }}
                        className={`block w-full rounded-2xl border p-3.5 text-left transition ${
                          isCurrent
                            ? 'border-[var(--theme-accent)] bg-[var(--theme-bg-secondary)]/55 shadow-md'
                            : reached
                              ? 'border-[var(--theme-cream)]/18 bg-white/5'
                              : 'border-transparent bg-black/15 opacity-55 hover:opacity-85'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-bright)]">
                            {stop.label}
                          </span>
                          <span className="text-[10px] font-semibold text-[var(--theme-cream)]/60">0{sIdx + 1}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--theme-cream)]/85">{stop.sub}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      const nextVal = progress > 0.75 ? 0.02 : 0.92;
                      setManualOverride(nextVal);
                      setSliceTrigger((k) => k + 1);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--theme-accent)]/50 bg-[var(--theme-bg)] py-2.5 text-xs font-bold text-[var(--theme-accent)] transition hover:bg-[var(--theme-accent)] hover:text-[var(--theme-accent-ink)]"
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    <span>{progress > 0.75 ? 'Reassemble Whole' : 'Animate Full Split'}</span>
                  </button>
                  <button
                    onClick={(e) => onAddToBox(activeVeg, activeVeg.cuts[0].id, 1, e.currentTarget.getBoundingClientRect())}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--theme-cream)] px-4 py-2.5 text-xs font-bold text-[var(--theme-accent-ink)] transition hover:bg-[var(--theme-accent)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Pack</span>
                  </button>
                </div>
              </div>
            </AnimatedContent>
          </div>

          {/* Center-Right: Oversized Background Typography + Smooth Crossfaded Stitch Scrubbing */}
          <div className="space-y-4 lg:col-span-8">
            <div
              ref={labCanvasRef}
              onPointerMove={(e) => {
                if (e.pointerType === 'touch') return;
                const r = e.currentTarget.getBoundingClientRect();
                targetCur.current = {
                  x: ((e.clientX - r.left) / r.width) * 2 - 1,
                  y: ((e.clientY - r.top) / r.height) * 2 - 1,
                };
                scheduleCursor();
              }}
              style={{ '--cx': 0, '--cy': 0 } as React.CSSProperties}
              className="relative flex h-[320px] items-center justify-center overflow-hidden rounded-[2rem] border border-[var(--theme-cream)]/14 bg-[var(--theme-surface-dark)]/82 shadow-2xl transition-colors duration-300 sm:h-[440px] sm:rounded-[2.25rem] lg:h-[540px]"
            >
              {/* Editorial Huge Type Behind Scrubbed Vegetable */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                <span
                  className="font-display select-none uppercase leading-none text-[var(--theme-cream)]/[0.07] transition-all duration-500"
                  style={{ fontSize: 'clamp(4.4rem, 15.5vw, 15rem)' }}
                >
                  {activeVeg.id === 'ridge-gourd' ? 'TURAI' : activeVeg.wordLineOne}
                </span>
              </div>

              {/* Expanding Photorealistic Studio Accent Slices in clean mid corridors */}
              <img
                src={activeVeg.sprites.slice}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-[12%] top-[44%] hidden h-20 w-20 -translate-y-1/2 object-contain drop-shadow-2xl transition-all duration-500 sm:block lg:left-[18%] lg:h-24 lg:w-24 xl:h-28 xl:w-28"
                style={{
                  transform: `translate(${-progress * 20}px, ${-progress * 14}px) rotate(${progress * 38}deg) scale(${0.68 + progress * 0.36})`,
                  opacity: 0.35 + progress * 0.65,
                }}
              />
              <img
                src={activeVeg.sprites.herbs}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[12%] top-[42%] hidden h-20 w-20 -translate-y-1/2 object-contain drop-shadow-2xl transition-all duration-500 sm:block lg:right-[18%] lg:h-24 lg:w-24 xl:h-28 xl:w-28"
                style={{
                  transform: `translate(${progress * 22}px, ${progress * 14}px) rotate(${-progress * 28}deg) scale(${0.7 + progress * 0.32})`,
                  opacity: 0.4 + progress * 0.6,
                }}
              />

              {/* Smoothly Crossfading Persistent Produce Stages inside Slicing Lab */}
              <div className="relative z-10 h-[270px] w-full max-w-[330px] sm:h-[370px] sm:max-w-[420px] lg:h-[430px] lg:max-w-[440px]">
                {VEGETABLES.map((veg, idx) => {
                  const isCur = idx === activeIdx;
                  return (
                    <div
                      key={veg.id}
                      aria-hidden={!isCur}
                      className="absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]"
                      style={{
                        opacity: isCur ? 1 : 0,
                        transform: isCur ? 'scale(1) translateY(0px)' : 'scale(0.92) translateY(14px)',
                        pointerEvents: isCur ? 'auto' : 'none',
                      }}
                    >
                      <StitchVegetableStage
                        vegetable={veg}
                        cutMode="halved"
                        scrubProgress={progress}
                        sliceTrigger={isCur ? sliceTrigger : 0}
                        onCanvasSlice={() => {
                          const target = progress > 0.72 ? 0.05 : 0.94;
                          setManualOverride(target);
                          setSliceTrigger((k) => k + 1);
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Desktop Anatomical Spec Callout Cards pinned cleanly in 4 outer corners */}
              {activeVeg.anatomy.map((item, idx) => {
                const show = progress > 0.22 + idx * 0.14;
                const isTop = item.topPct < 50;
                return (
                  <div
                    key={item.label}
                    className={`pointer-events-none absolute z-20 hidden max-w-[184px] rounded-2xl border border-[var(--theme-accent)]/35 bg-[var(--theme-bg)]/92 p-3 shadow-xl backdrop-blur-md transition-all duration-500 lg:block xl:max-w-[196px] ${
                      item.side === 'left' ? 'left-4' : 'right-4'
                    } ${isTop ? 'top-5' : 'bottom-5'}`}
                    style={{
                      opacity: show ? 1 : 0.12,
                      transform: show
                        ? 'translateY(0) scale(1)'
                        : `translateX(${item.side === 'left' ? '-18px' : '18px'}) scale(0.92)`,
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--theme-accent)]">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--theme-cream)]/85">{item.detail}</p>
                  </div>
                );
              })}
            </div>

            {/* Clean Mobile & Tablet Anatomy Callouts below canvas so nothing overlaps the vegetable */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden">
              {activeVeg.anatomy.map((item, idx) => {
                const show = progress > 0.22 + idx * 0.14;
                return (
                  <div
                    key={`mob-${item.label}`}
                    className="rounded-2xl border border-[var(--theme-accent)]/25 bg-[var(--theme-surface-card)]/80 p-3.5 transition-[opacity,background-color,border-color] duration-300"
                    style={{ opacity: show ? 1 : 0.55 }}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--theme-accent)]">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[var(--theme-cream)]/85">{item.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
