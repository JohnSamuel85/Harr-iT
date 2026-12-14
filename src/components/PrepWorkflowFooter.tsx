import { ArrowUpRight, Clock, Droplets, Leaf, PackageCheck, ShoppingBag } from 'lucide-react';
import AnimatedContent from '@/components/AnimatedContent';
import Grainient from '@/components/Grainient';
import Magnet from '@/components/Magnet';
import { VEGETABLES, type VegetableId, type VegetableItem } from '@/data/vegetables';

interface PrepWorkflowFooterProps {
  activeVeg: VegetableItem;
  onOpenBoxDrawer: () => void;
  onJumpToVeg: (idx: number) => void;
  totalPacked: number;
}

const STEPS = [
  {
    time: '04:30 AM',
    title: 'Dawn Harvest',
    desc: 'Tomatoes on the vine, tender ridge gourds, sweet red onions & crispy sandy-loam carrots pulled at field cool.',
    icon: Leaf,
  },
  {
    time: '07:45 AM',
    title: 'Triple Chilled Wash',
    desc: 'Multi-stage ozonated spring rinse at 4°C removes 99.9% surface sediment while boosting cellular crunch.',
    icon: Droplets,
  },
  {
    time: '09:15 AM',
    title: 'Precision Blade Cut',
    desc: 'Ultrasonic & ceramic blades dice, ring, julienne, or ridge-shave cleanly—zero tearing, zero sogginess.',
    icon: Clock,
  },
  {
    time: 'SAME DAY',
    title: 'Insulated Prep Box',
    desc: 'Packed in breathable moisture-balanced punnets inside reusable insulated crates direct to your kitchen counter.',
    icon: PackageCheck,
  },
];

export function PrepWorkflowFooter({ activeVeg, onOpenBoxDrawer, onJumpToVeg, totalPacked }: PrepWorkflowFooterProps) {
  return (
    <footer
      id="prep-process"
      className="relative overflow-hidden bg-[var(--theme-surface-dark)] py-16 text-[var(--theme-cream)] transition-colors duration-300 sm:py-20 md:py-24"
    >
      <div className="pointer-events-none absolute inset-0 opacity-50">
        <Grainient
          colors={activeVeg.theme.grainColors}
          type="linear"
          angle={130}
          speed={0.35}
          flow={0.4}
          grainAmount={0.07}
          interactive
          stir={0.35}
        />
      </div>
      <div className="botanical-grain absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-5 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--theme-cream)]/12 pb-10 md:flex-row md:items-end md:pb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-accent)]">
              How HARR-!T Keeps Vegetables Electric
            </p>
            <h2 className="font-display mt-2 text-4xl uppercase leading-[0.94] tracking-[-0.02em] sm:text-6xl">
              FARM COOL TO PAN READY.
            </h2>
          </div>

          <Magnet padding={16} magnetStrength={6} maxOffset={8} className="w-full sm:w-auto">
            <button
              onClick={onOpenBoxDrawer}
              className="inline-flex w-full items-center justify-center gap-3 whitespace-nowrap rounded-full bg-[var(--theme-accent)] px-6 py-3.5 text-sm font-bold text-[var(--theme-accent-ink)] shadow-xl transition hover:bg-[var(--theme-accent-bright)] active:scale-95 sm:w-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Build Your Prep Box ({totalPacked})</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </Magnet>
        </div>

        {/* 4-Step Workflow Strip */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <AnimatedContent key={step.title} distance={32} delay={i * 0.08} duration={0.65}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-[var(--theme-cream)]/12 bg-[var(--theme-bg)]/75 p-6 backdrop-blur-md transition-colors duration-300">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[var(--theme-accent)]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[var(--theme-accent-bright)]">
                        {step.time}
                      </span>
                      <Icon className="h-5 w-5 text-[var(--theme-accent)]" />
                    </div>
                    <h3 className="font-display mt-5 text-2xl uppercase tracking-wide text-[var(--theme-cream)]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--theme-cream)]/80">{step.desc}</p>
                  </div>

                  <p className="font-hand mt-6 text-lg text-[var(--theme-accent)]/90">0{i + 1} · Verified Cold-Chain</p>
                </div>
              </AnimatedContent>
            );
          })}
        </div>

        {/* Bottom Brand Row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[var(--theme-cream)]/12 pt-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="font-logo text-3xl font-extrabold text-[var(--theme-cream)]">
              HARR-<span className="text-[var(--theme-accent)]">!T</span>
            </span>
            <span className="text-xs text-[var(--theme-cream)]/60">
              Fresh Tomato · Red Onion · Organic Carrot · Ridge Gourd
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-[var(--theme-cream)]/80">
            {VEGETABLES.map((veg, idx) => (
              <button
                key={veg.id as VegetableId}
                onClick={() => {
                  onJumpToVeg(idx);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="underline-offset-4 hover:text-[var(--theme-accent)] hover:underline"
              >
                {veg.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
