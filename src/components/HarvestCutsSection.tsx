import { useEffect, useRef } from 'react';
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
      className="relative overflow-hidden bg-[#F6F4EA] py-20 text-[#0F2D1E] md:py-28"
    >
      {/* Subtle pale sage wash */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          background:
            'radial-gradient(circle at 88% 15%, rgba(163, 230, 53, 0.22), transparent 46%), radial-gradient(circle at 10% 85%, rgba(20, 83, 45, 0.09), transparent 48%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: OptionWheel Vegetable Dial + Editorial Intro */}
          <div className="lg:col-span-5">
            <AnimatedContent distance={24} duration={0.7}>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#14532D]">
                <Scissors className="h-4 w-4 text-[#4d8b15]" />
                Whole-to-Cut Transformations
              </p>
              <h2 className="font-display mt-2 text-4xl uppercase leading-[0.95] tracking-[-0.02em] text-[#0F2D1E] sm:text-6xl">
                PREP SPECS.
                <br />
                ZERO WASTE.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#27543B] md:text-base">
                Spin the wheel or tap a vegetable to inspect its chilled wash standard, precision cut options, and flip
                any card for its internal cross-section.
              </p>
            </AnimatedContent>

            {/* React Bits OptionWheel inside forest-emerald container */}
            <div className="mt-7 overflow-hidden rounded-3xl border border-[#14532D]/15 bg-[#0F2D1E] shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                <span>Scroll or drag dial</span>
                <span>{activeVeg.indexLabel}</span>
              </div>
              <div className="h-[235px] w-full">
                <OptionWheel
                  items={VEGETABLES.map((v) => v.name)}
                  defaultSelected={activeIdx}
                  onChange={(idx) => onSelectVegetable(idx)}
                  side="left"
                  inset={32}
                  fontSize={2.1}
                  spacing={1.45}
                  curve={1.1}
                  tilt={12}
                  blur={1.2}
                  fade={0.28}
                  textColor="rgba(246,244,234,0.42)"
                  activeColor="#B7F04F"
                />
              </div>
            </div>
          </div>

          {/* Right: Interactive 3D Flippable Tilted Cards (Whole vs Prepped Cross-Section) */}
          <div ref={cardsWrapRef} className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Card A: Whole Harvest -> Tap/Click to Flip to Sliced Interior */}
              <div className="flex flex-col items-center">
                <TiltedCard
                  containerWidth="100%"
                  containerHeight="380px"
                  imageWidth="100%"
                  imageHeight="380px"
                  radius="28px"
                  rotateAmplitude={12}
                  scaleOnHover={1.03}
                  glare={0.45}
                  flipOnClick
                  captionText="Click card to slice-flip"
                  showTooltip
                  className="w-full"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[#14532D] p-6 text-[#F6F4EA]">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#A3E635] px-3 py-1 text-[11px] font-bold uppercase text-[#0F2D1E]">
                          Interior Cross-Section
                        </span>
                        <RotateCw className="h-4 w-4 text-[#A3E635]" />
                      </div>
                      <img
                        src={activeVeg.sprites.burst}
                        alt={`${activeVeg.name} sliced cross-section`}
                        className="mx-auto h-48 w-56 object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.4)]"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[#F6F4EA]">{activeVeg.nutrition.vitamin}</h3>
                        <p className="mt-1 text-xs text-[#F6F4EA]/80">
                          {activeVeg.nutrition.calories} · {activeVeg.nutrition.hydration}
                        </p>
                      </div>
                    </div>
                  }
                >
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0F2D1E] text-[#F6F4EA]">
                    <img
                      src={activeVeg.sprites.studioWholeCard}
                      alt={activeVeg.name}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081910]/90 via-[#081910]/15 to-[#081910]/55"
                    />
                    <div className="relative z-10 flex items-center justify-between p-6">
                      <span className="rounded-full border border-[#F6F4EA]/30 bg-[#0F2D1E]/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F6F4EA] backdrop-blur-md">
                        Whole Harvest
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-[#0F2D1E]/70 px-3 py-1 text-xs font-semibold text-[#A3E635] backdrop-blur-md">
                        <RotateCw className="h-3.5 w-3.5" />
                        Flip to slice
                      </span>
                    </div>

                    <div className="relative z-10 p-6">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A3E635]">
                        {activeVeg.origin}
                      </p>
                      <h3 className="font-display mt-1 text-3xl uppercase tracking-wide text-[#F6F4EA]">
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
                  containerHeight="380px"
                  imageWidth="100%"
                  imageHeight="380px"
                  radius="28px"
                  rotateAmplitude={12}
                  scaleOnHover={1.03}
                  glare={0.4}
                  flipOnClick
                  captionText="Click to view prep checklist"
                  showTooltip
                  className="w-full"
                  backContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[#0F2D1E] p-6 text-[#F6F4EA]">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-[#A3E635]/40 px-3 py-1 text-[11px] font-bold uppercase text-[#A3E635]">
                          Chilled Prep Notes
                        </span>
                        <RotateCw className="h-4 w-4 text-[#A3E635]" />
                      </div>
                      <ul className="my-auto space-y-3 text-xs leading-relaxed text-[#F6F4EA]/90">
                        {activeVeg.prepNotes.map((note) => (
                          <li key={note} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A3E635]" />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="font-hand text-xl text-[#A3E635]">Prepped at 4°C before dawn.</p>
                    </div>
                  }
                >
                  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#14532D] text-[#F6F4EA]">
                    <img
                      src={activeVeg.sprites.studioSlicedCard}
                      alt={`${activeVeg.name} freshly sliced studio shot`}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081910]/90 via-[#081910]/15 to-[#081910]/50"
                    />
                    <div className="relative z-10 flex items-center justify-between p-6">
                      <span className="rounded-full bg-[#A3E635] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0F2D1E]">
                        Precision Prepped
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-[#0F2D1E]/75 px-3 py-1 text-xs font-bold text-[#A3E635] backdrop-blur-md">
                        <Timer className="h-3.5 w-3.5" />
                        Saves {activeVeg.prepTimeSavedMin} min
                      </span>
                    </div>

                    <div className="relative z-10 p-6">
                      <p className="text-xs font-medium text-[#F6F4EA]/90">
                        {activeVeg.cuts.map((c) => c.name).join(' · ')}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-lg font-extrabold text-[#F6F4EA]">
                          ${activeVeg.pricePerPack.toFixed(2)}{' '}
                          <span className="text-xs font-medium text-[#F6F4EA]/75">/ {activeVeg.weightGrams}g</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A3E635]">
                          <RotateCw className="h-3 w-3" /> Notes
                        </span>
                      </div>
                    </div>
                  </div>
                </TiltedCard>
              </div>
            </div>

            {/* Quick Add Bar for all 4 Signature Cuts */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#14532D]/15 bg-white/85 px-6 py-4 shadow-sm backdrop-blur">
              <div>
                <p className="text-sm font-bold text-[#0F2D1E]">
                  Ready to add crisp {activeVeg.name} ({activeVeg.weightGrams}g)?
                </p>
                <p className="text-xs text-[#27543B]">{activeVeg.description}</p>
              </div>
              <button
                onClick={(e) =>
                  onAddToBox(activeVeg, activeVeg.cuts[0].id, 1, e.currentTarget.getBoundingClientRect())
                }
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0F2D1E] px-5 py-2.5 text-xs font-bold text-[#A3E635] transition hover:bg-[#14532D] active:scale-95"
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
