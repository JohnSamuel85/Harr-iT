import { Check, Minus, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { VEGETABLES, type VegetableId, type VegetableItem } from '@/data/vegetables';

export interface BoxEntry {
  vegId: VegetableId;
  cutId: string;
  qty: number;
}

interface PrepBoxDrawerProps {
  open: boolean;
  mode: 'box' | 'specs';
  specsVeg: VegetableItem | null;
  boxSize: 6 | 12;
  onChangeBoxSize: (size: 6 | 12) => void;
  entries: BoxEntry[];
  onUpdateQty: (vegId: VegetableId, cutId: string, delta: number) => void;
  onFillMix: () => void;
  onEmptyBox: () => void;
  onClose: () => void;
  onSwitchToBox: () => void;
  onAddPack: (veg: VegetableItem, cutId: string) => void;
}

export function PrepBoxDrawer({
  open,
  mode,
  specsVeg,
  boxSize,
  onChangeBoxSize,
  entries,
  onUpdateQty,
  onFillMix,
  onEmptyBox,
  onClose,
  onSwitchToBox,
  onAddPack,
}: PrepBoxDrawerProps) {
  if (!open) return null;

  const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);
  const totalTimeSaved = entries.reduce((sum, e) => {
    const v = VEGETABLES.find((item) => item.id === e.vegId);
    const c = v?.cuts.find((cut) => cut.id === e.cutId);
    return sum + (c?.timeSavedMin ?? v?.prepTimeSavedMin ?? 10) * e.qty;
  }, 0);

  const subtotal = entries.reduce((sum, e) => {
    const v = VEGETABLES.find((item) => item.id === e.vegId);
    const c = v?.cuts.find((cut) => cut.id === e.cutId);
    const price = (v?.pricePerPack ?? 0) + (c?.priceDelta ?? 0);
    return sum + price * e.qty;
  }, 0);

  // Build slot grid representation like Protein Snap Shop crate
  const slots: ({ veg: VegetableItem; cutName: string; uid: string } | null)[] = [];
  entries.forEach((entry) => {
    const v = VEGETABLES.find((item) => item.id === entry.vegId);
    const c = v?.cuts.find((cut) => cut.id === entry.cutId);
    if (!v) return;
    for (let i = 0; i < entry.qty; i++) {
      if (slots.length < boxSize) {
        slots.push({ veg: v, cutName: c?.name ?? v.cuts[0].name, uid: `${entry.vegId}-${entry.cutId}-${i}` });
      }
    }
  });
  while (slots.length < boxSize) {
    slots.push(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[var(--theme-surface-dark)]/65 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Slide-out Cream & Theme Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'specs' && specsVeg ? `${specsVeg.name} Prep Specs` : 'My Prep Box'}
        className="relative z-10 flex h-full w-full max-w-[520px] flex-col bg-[var(--theme-light-bg)] text-[var(--theme-light-ink)] shadow-2xl transition-colors duration-500"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-[var(--theme-light-ink)]/15 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--theme-light-muted)]">
              {mode === 'specs' ? 'Prep Specs & Nutrition' : 'Insulated Fresh Crate'}
            </p>
            <h2 className="font-display mt-0.5 truncate text-2xl uppercase tracking-tight sm:text-3xl">
              {mode === 'specs' && specsVeg ? specsVeg.name : 'MY PREP BOX'}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--theme-light-ink)]/25 text-[var(--theme-light-ink)] transition hover:bg-[var(--theme-bg)] hover:text-[var(--theme-accent)]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {mode === 'specs' && specsVeg ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3.5 rounded-3xl bg-[var(--theme-bg)] p-4 text-[var(--theme-cream)] transition-colors duration-500 sm:gap-4 sm:p-5">
                <img
                  src={specsVeg.sprites.half}
                  alt={specsVeg.name}
                  className="h-20 w-20 shrink-0 object-contain drop-shadow-xl sm:h-24 sm:w-24"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-[var(--theme-accent)]">
                    {specsVeg.botanicalName} · {specsVeg.weightGrams}g Pack
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--theme-cream)]/90 sm:text-sm">{specsVeg.description}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-light-muted)]">
                  Nutrition & Hydration (per 100g)
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {Object.entries(specsVeg.nutrition).map(([k, val]) => (
                    <div key={k} className="rounded-2xl border border-[var(--theme-light-ink)]/12 bg-white p-3.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--theme-light-muted)]">
                        {k}
                      </span>
                      <p className="mt-1 text-sm font-bold text-[var(--theme-light-ink)]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-light-muted)]">
                  Cold-Chain Prep Standard
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[var(--theme-light-muted)]">
                  {specsVeg.prepNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-bg-secondary)]" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-light-muted)]">
                  Available Prep Cuts
                </h3>
                <div className="mt-3 space-y-2">
                  {specsVeg.cuts.map((cut) => (
                    <div
                      key={cut.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--theme-light-ink)]/12 bg-white px-3.5 py-3 sm:px-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--theme-light-ink)]">{cut.name}</p>
                        <p className="text-xs text-[var(--theme-light-muted)]">
                          {cut.spec} · Saves {cut.timeSavedMin} min
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onAddPack(specsVeg, cut.id);
                          onSwitchToBox();
                        }}
                        className="shrink-0 whitespace-nowrap rounded-full bg-[var(--theme-bg)] px-4 py-1.5 text-xs font-bold text-[var(--theme-accent)] transition hover:bg-[var(--theme-bg-secondary)]"
                      >
                        + ${(specsVeg.pricePerPack + cut.priceDelta).toFixed(2)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Box Size Selector */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-light-muted)]">
                  Crate Capacity
                </span>
                <div className="flex gap-2">
                  {([6, 12] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => onChangeBoxSize(sz)}
                      className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                        boxSize === sz
                          ? 'border-[var(--theme-bg)] bg-[var(--theme-bg)] text-[var(--theme-accent)]'
                          : 'border-[var(--theme-light-ink)]/25 bg-white text-[var(--theme-light-ink)]'
                      }`}
                    >
                      {sz} Packs
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Tray Grid (Protein Snap Shop Crate Adaptation) */}
              <div className="rounded-2xl border border-[var(--theme-bg-secondary)]/25 bg-gradient-to-br from-[var(--theme-bg-secondary)] to-[var(--theme-surface-dark)] p-2.5 shadow-inner transition-colors duration-500 sm:p-3">
                <div className="grid grid-cols-6 gap-1.5 rounded-xl bg-[var(--theme-surface-dark)]/80 p-2 sm:gap-2 sm:p-2.5">
                  {slots.map((slot, i) => (
                    <div
                      key={slot ? slot.uid : `empty-${i}`}
                      title={slot ? `${slot.veg.name} — ${slot.cutName}` : 'Empty harvest slot'}
                      className={`flex aspect-square items-center justify-center rounded-lg border transition ${
                        slot
                          ? 'pack-drop border-[var(--theme-accent)]/40 bg-[var(--theme-bg)]/90 shadow-md'
                          : 'border-dashed border-[var(--theme-cream)]/20 bg-white/5'
                      }`}
                      style={{ '--delay': `${(i % 6) * 35}ms` } as React.CSSProperties}
                    >
                      {slot ? (
                        <img
                          src={slot.veg.sprites.half}
                          alt={slot.veg.name}
                          className="h-7 w-7 object-contain drop-shadow sm:h-10 sm:w-10"
                        />
                      ) : (
                        <Plus className="h-3.5 w-3.5 text-[var(--theme-cream)]/30" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                  <span>KEEP CHILLED · 4°C</span>
                  <span>
                    {Math.min(totalCount, boxSize)} / {boxSize} SLOTS
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={onFillMix}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-light-ink)]/20 bg-white px-4 py-2 text-xs font-bold text-[var(--theme-light-ink)] transition hover:border-[var(--theme-bg-secondary)] hover:bg-[var(--theme-accent)]/25"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--theme-bg-secondary)]" />
                  <span>Auto-Fill Balanced Veggie Mix</span>
                </button>
                {totalCount > 0 && (
                  <button
                    onClick={onEmptyBox}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7f2b21] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear crate</span>
                  </button>
                )}
              </div>

              {/* Itemized List */}
              {entries.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[var(--theme-light-ink)]/20 bg-white/70 p-8 text-center">
                  <RotateCcw className="mx-auto h-7 w-7 text-[var(--theme-light-muted)]/60" />
                  <p className="mt-3 text-sm font-bold text-[var(--theme-light-ink)]">Your Prep Box is empty</p>
                  <p className="mt-1 text-xs text-[var(--theme-light-muted)]">
                    Add pre-washed Tomato, Onion, Carrot, or Ridge Gourd cuts—or tap Auto-Fill above.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--theme-light-ink)]/12 rounded-2xl border border-[var(--theme-light-ink)]/12 bg-white px-3 sm:px-4">
                  {entries.map((entry) => {
                    const veg = VEGETABLES.find((v) => v.id === entry.vegId);
                    const cut = veg?.cuts.find((c) => c.id === entry.cutId);
                    if (!veg || !cut) return null;
                    const price = (veg.pricePerPack + cut.priceDelta) * entry.qty;
                    return (
                      <div key={`${entry.vegId}-${entry.cutId}`} className="flex items-center gap-2.5 py-3 sm:gap-3 sm:py-3.5">
                        <img
                          src={veg.sprites.slice}
                          alt={veg.name}
                          className="h-10 w-10 shrink-0 object-contain drop-shadow sm:h-12 sm:w-12"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-[var(--theme-light-ink)] sm:text-sm">{veg.name}</p>
                          <p className="truncate text-[11px] text-[var(--theme-light-muted)] sm:text-xs">
                            {cut.name} · {veg.weightGrams}g
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                          <div className="flex items-center rounded-full border border-[var(--theme-light-ink)]/25 px-1 py-0.5">
                            <button
                              onClick={() => onUpdateQty(entry.vegId, entry.cutId, -1)}
                              aria-label={`Remove one ${veg.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full hover:bg-[var(--theme-light-ink)]/10"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                              {entry.qty}
                            </span>
                            <button
                              onClick={() => onUpdateQty(entry.vegId, entry.cutId, 1)}
                              aria-label={`Add one ${veg.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full hover:bg-[var(--theme-light-ink)]/10"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="min-w-11 text-right text-xs font-bold tabular-nums text-[var(--theme-light-ink)] sm:min-w-12">
                            ${price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="border-t border-[var(--theme-light-ink)]/15 bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-light-muted)]">
                Saves ~{totalTimeSaved} min kitchen prep
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[var(--theme-light-ink)]">
                ${subtotal.toFixed(2)}
              </p>
            </div>

            {mode === 'specs' ? (
              <button
                onClick={onSwitchToBox}
                className="shrink-0 whitespace-nowrap rounded-full bg-[var(--theme-bg)] px-5 py-3 text-xs font-bold text-[var(--theme-accent)] transition hover:bg-[var(--theme-bg-secondary)] sm:px-6 sm:text-sm"
              >
                View My Prep Box ({totalCount})
              </button>
            ) : (
              <button
                onClick={totalCount === 0 ? onFillMix : onClose}
                className="shrink-0 whitespace-nowrap rounded-full bg-[var(--theme-bg)] px-5 py-3 text-xs font-bold text-[var(--theme-accent)] transition hover:bg-[var(--theme-bg-secondary)] sm:px-6 sm:text-sm"
              >
                {totalCount === 0 ? 'Fill Balanced Box' : 'Continue Prepping ✓'}
              </button>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
}
