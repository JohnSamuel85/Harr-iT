import { useEffect, useRef, useState } from 'react';
import { Plus, RotateCw, Scissors, Timer } from 'lucide-react';
import AnimatedContent from '@/components/AnimatedContent';
import OptionWheel from '@/components/OptionWheel';
import TiltedCard from '@/components/TiltedCard';
import { VEGETABLES, type VegetableItem } from '@/data/vegetables';

interface HarvestCutsSectionProps {
  activeIdx: number;
  onSelectVegetable: (idx: number) => void;
  onAddToBox: (veg: VegetableItem, cutId: string, qty: number, originRect?: DOMRect) => void;
}

export function HarvestCutsSection({ activeIdx, onSelectVegetable, onAddToBox }: HarvestCutsSectionProps) {
  const activeVeg = VEGETABLES[activeIdx];
  const cardsWrapRef = useRef<HTMLDivElement>(null);
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsCompact(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!cardsWrapRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cardsWrapRef.current.animate(
      [
        { opacity: 0.55, transform: 'translate3d(0, 10px, 0) scale(0.985)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [activeIdx]);

  return (
    <section
      id="prep-cuts"
      className="relative overflow-hidden bg-[var(--theme-light-bg)] py-16 text-[var(--theme-light-ink)] transition-colors duration-300 sm:py-20 md:py-28"
    >
      {/* Subtle vegetable-matched glow wash */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 88% 15%, rgba(var(--theme-accent-rgb), 0.2), transparent 46%), radial-gradient(circle at 10% 85%, rgba(var(--theme-light-rgb), 0.08), transparent 48%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-5 md:px-10">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Left: OptionWheel Vegetable Dial + Editorial Intro */}
          <div className="lg:col-span-5">
            <AnimatedContent distance={24} duration={0.7}>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-light-muted)]">
                <Scissors className="h-4 w-4 text-[var(--theme-bg-secondary)]" />
                Whole-to-Cut Transformations
              </p>
              <h2 className="font-display mt-2 text-4xl uppercase leading-[0.95] tracking-[-0.02em] text-[var(--theme-light-ink)] sm:text-6xl">
                PREP SPECS.
                <br />
                ZERO WASTE.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--theme-light-muted)] md:text-base">
                Spin the wheel or tap a vegetable to inspect its chilled wash standard, precision cut options, and flip
                any card for its internal cross-section.
              </p>
            </AnimatedContent>

            {/* React Bits OptionWheel inside vegetable-themed container */}
            <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--theme-light-ink)]/15 bg-[var(--theme-bg)] shadow-xl transition-colors duration-300 sm:mt-7">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)] sm:px-5">
                <span>Scroll or drag dial</span>
                <span>{activeVeg.indexLabel}</span>
              </div>
              <div className="h-[195px] w-full sm:h-[235px]">
                <OptionWheel
                  items={VEGETABLES.map((v) => v.name)}
                  defaultSelected={activeIdx}
                  onChange={(idx) => onSelectVegetable(idx)}
                  side="left"
                  inset={isCompact ? 20 : 32}
                  fontSize={isCompact ? 1.55 : 2.1}
                  spacing={1.45}
                  curve={1.1}
                  tilt={12}
                  blur={1.2}
                  fade={0.28}
                  textColor={`rgba(${activeVeg.theme.creamRgb}, 0.44)`}
                  activeColor={activeVeg.theme.accentBright}
                />
              </div>
            </div>
          </div>

          {/* Right: Interactive 3D Flippable Tilted Cards (Whole vs Prepped Cross-Section) */}
          <div ref={cardsWrapRef} className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
              {/* Card A: Whole Harvest -> Tap/Click to Flip to Sliced Interior */}
              <div className="flex flex-col items-center">
                <TiltedCard
                  containerWidth="100%"
                  containerHeight={isCompact ? '350px' : '380px'}
                  imageWidth="100%"
                  imageHeight={isCompact ? '350px' : '380px'}
                  radius="28px"
                  rotateAmplitude={12}
                  scaleOnHover={1.03}
                  glare={0.45}
                  flipOnClick
                  captionText="Click card to slice-flip"
                  showTooltip
                  className="w-full"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[var(--theme-bg-secondary)] p-5 text-[var(--theme-cream)] transition-colors duration-500 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--theme-accent)] px-3 py-1 text-[11px] font-bold uppercase text-[var(--theme-accent-ink)]">
                          Interior Cross-Section
                        </span>
                        <RotateCw className="h-4 w-4 shrink-0 text-[var(--theme-accent)]" />
                      </div>
                      <img
                        src={activeVeg.sprites.burst}
                        alt={`${activeVeg.name} sliced cross-section`}
                        className="mx-auto h-40 w-52 object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.4)] sm:h-48 sm:w-56"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[var(--theme-cream)]">{activeVeg.nutrition.vitamin}</h3>
                        <p className="mt-1 text-xs text-[var(--theme-cream)]/80">
                          {activeVeg.nutrition.calories} · {activeVeg.nutrition.hydration}
                        </p>
                      </div>
                    </div>
                  }
                >
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--theme-bg)] text-[var(--theme-cream)] transition-colors duration-500">
                    <img
                      src={activeVeg.sprites.studioWholeCard}
                      alt={activeVeg.name}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--theme-surface-dark)]/90 via-[var(--theme-surface-dark)]/15 to-[var(--theme-surface-dark)]/55"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2 p-5 sm:p-6">
                      <span className="rounded-full border border-[var(--theme-cream)]/30 bg-[var(--theme-bg)]/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--theme-cream)] backdrop-blur-md">
                        Whole Harvest
                      </span>
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--theme-bg)]/70 px-3 py-1 text-xs font-semibold text-[var(--theme-accent)] backdrop-blur-md">
                        <RotateCw className="h-3.5 w-3.5" />
                        Flip to slice
                      </span>
                    </div>

                    <div className="relative z-10 p-5 sm:p-6">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--theme-accent)]">
                        {activeVeg.origin}
                      </p>
                      <h3 className="font-display mt-1 text-3xl uppercase tracking-wide text-[var(--theme-cream)]">
                        {activeVeg.name}
                      </h3>
                    </div>
                  </div>
                </TiltedCard>
              </div>

              {/* Card B: Prepped Pack & Cut Details */}
              <div className="flex flex-col items-center">
                <TiltedCard
                  containerWidth="100%"
                  containerHeight={isCompact ? '350px' : '380px'}
                  imageWidth="100%"
                  imageHeight={isCompact ? '350px' : '380px'}
                  radius="28px"
                  rotateAmplitude={12}
                  scaleOnHover={1.03}
                  glare={0.4}
                  flipOnClick
                  captionText="Click to view prep checklist"
                  showTooltip
                  className="w-full"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[var(--theme-bg)] p-5 text-[var(--theme-cream)] transition-colors duration-500 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[var(--theme-accent)]/40 px-3 py-1 text-[11px] font-bold uppercase text-[var(--theme-accent)]">
                          Chilled Prep Notes
                        </span>
                        <RotateCw className="h-4 w-4 shrink-0 text-[var(--theme-accent)]" />
                      </div>
                      <ul className="my-auto space-y-2.5 text-xs leading-relaxed text-[var(--theme-cream)]/90 sm:space-y-3">
                        {activeVeg.prepNotes.map((note) => (
                          <li key={note} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-accent)]" />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="font-hand text-xl text-[var(--theme-accent)]">Prepped at 4°C before dawn.</p>
                    </div>
                  }
                >
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--theme-bg-secondary)] text-[var(--theme-cream)] transition-colors duration-500">
                    <img
                      src={activeVeg.sprites.studioSlicedCard}
                      alt={`${activeVeg.name} freshly sliced studio shot`}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--theme-surface-dark)]/90 via-[var(--theme-surface-dark)]/15 to-[var(--theme-surface-dark)]/50"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2 p-5 sm:p-6">
                      <span className="rounded-full bg-[var(--theme-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--theme-accent-ink)]">
                        Precision Prepped
                      </span>
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--theme-bg)]/75 px-3 py-1 text-xs font-bold text-[var(--theme-accent)] backdrop-blur-md">
                        <Timer className="h-3.5 w-3.5" />
                        Saves {activeVeg.prepTimeSavedMin} min
                      </span>
                    </div>

                    <div className="relative z-10 p-5 sm:p-6">
                      <p className="text-xs font-medium text-[var(--theme-cream)]/90">
                        {activeVeg.cuts.map((c) => c.name).join(' · ')}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-lg font-extrabold text-[var(--theme-cream)]">
                          ${activeVeg.pricePerPack.toFixed(2)}{' '}
                          <span className="text-xs font-medium text-[var(--theme-cream)]/75">/ {activeVeg.weightGrams}g</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--theme-accent)]">
                          <RotateCw className="h-3 w-3" /> Notes
                        </span>
                      </div>
                    </div>
                  </div>
                </TiltedCard>
              </div>
            </div>

            {/* Quick Add Bar for all 4 Signature Cuts */}
            <div className="mt-5 flex flex-col items-stretch justify-between gap-4 rounded-3xl border border-[var(--theme-light-ink)]/15 bg-white/85 px-5 py-4 shadow-sm backdrop-blur transition-colors duration-300 sm:mt-6 sm:flex-row sm:items-center sm:px-6">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--theme-light-ink)]">
                  Ready to add crisp {activeVeg.name} ({activeVeg.weightGrams}g)?
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--theme-light-muted)]">{activeVeg.description}</p>
              </div>
              <button
                onClick={(e) =>
                  onAddToBox(activeVeg, activeVeg.cuts[0].id, 1, e.currentTarget.getBoundingClientRect())
                }
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--theme-bg)] px-5 py-3 text-xs font-bold text-[var(--theme-accent)] transition hover:bg-[var(--theme-bg-secondary)] active:scale-95 sm:w-auto sm:py-2.5"
              >
                <Plus className="h-4 w-4" />
                <span>Pack {activeVeg.name}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
