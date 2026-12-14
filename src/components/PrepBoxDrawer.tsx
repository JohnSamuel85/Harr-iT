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
        className="absolute inset-0 bg-[#06140d]/60 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Slide-out Cream & Forest Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'specs' && specsVeg ? `${specsVeg.name} Prep Specs` : 'My Prep Box'}
        className="relative z-10 flex h-full w-full max-w-[520px] flex-col bg-[#F6F4EA] text-[#0F2D1E] shadow-2xl"
      >
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#0F2D1E]/15 px-6 py-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#14532D]">
              {mode === 'specs' ? 'Prep Specs & Nutrition' : 'Insulated Fresh Crate'}
            </p>
            <h2 className="font-display mt-0.5 text-3xl uppercase tracking-tight">
              {mode === 'specs' && specsVeg ? specsVeg.name : 'MY PREP BOX'}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#0F2D1E]/25 text-[#0F2D1E] transition hover:bg-[#0F2D1E] hover:text-[#A3E635]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {mode === 'specs' && specsVeg ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4 rounded-3xl bg-[#0F2D1E] p-5 text-[#F6F4EA]">
                <img
                  src={specsVeg.sprites.half}
                  alt={specsVeg.name}
                  className="h-24 w-24 shrink-0 object-contain drop-shadow-xl"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A3E635]">
                    {specsVeg.botanicalName} · {specsVeg.weightGrams}g Pack
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#F6F4EA]/90">{specsVeg.description}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#14532D]">
                  Nutrition & Hydration (per 100g)
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {Object.entries(specsVeg.nutrition).map(([k, val]) => (
                    <div key={k} className="rounded-2xl border border-[#0F2D1E]/12 bg-white p-3.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#27543B]">
                        {k}
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#0F2D1E]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#14532D]">
                  Cold-Chain Prep Standard
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[#27543B]">
                  {specsVeg.prepNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#14532D]" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#14532D]">
                  Available Prep Cuts
                </h3>
                <div className="mt-3 space-y-2">
                  {specsVeg.cuts.map((cut) => (
                    <div
                      key={cut.id}
                      className="flex items-center justify-between rounded-2xl border border-[#0F2D1E]/12 bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0F2D1E]">{cut.name}</p>
                        <p className="text-xs text-[#27543B]">
                          {cut.spec} · Saves {cut.timeSavedMin} min
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onAddPack(specsVeg, cut.id);
                          onSwitchToBox();
                        }}
                        className="rounded-full bg-[#0F2D1E] px-4 py-1.5 text-xs font-bold text-[#A3E635] transition hover:bg-[#14532D]"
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
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#14532D]">
                  Crate Capacity
                </span>
                <div className="flex gap-2">
                  {([6, 12] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => onChangeBoxSize(sz)}
                      className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                        boxSize === sz
                          ? 'border-[#0F2D1E] bg-[#0F2D1E] text-[#A3E635]'
                          : 'border-[#0F2D1E]/25 bg-white text-[#0F2D1E]'
                      }`}
                    >
                      {sz} Packs
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Tray Grid (Protein Snap Shop Crate Adaptation) */}
              <div className="rounded-2xl border border-[#14532D]/25 bg-gradient-to-br from-[#14532D] to-[#0B2217] p-3 shadow-inner">
                <div className="grid grid-cols-6 gap-2 rounded-xl bg-[#0B2217]/80 p-2.5">
                  {slots.map((slot, i) => (
                    <div
                      key={slot ? slot.uid : `empty-${i}`}
                      title={slot ? `${slot.veg.name} — ${slot.cutName}` : 'Empty harvest slot'}
                      className={`flex aspect-square items-center justify-center rounded-lg border transition ${
                        slot
                          ? 'pack-drop border-[#A3E635]/40 bg-[#1B4D32]/90 shadow-md'
                          : 'border-dashed border-[#F6F4EA]/20 bg-white/5'
                      }`}
                      style={{ '--delay': `${(i % 6) * 35}ms` } as React.CSSProperties}
                    >
                      {slot ? (
                        <img
                          src={slot.veg.sprites.half}
                          alt={slot.veg.name}
                          className="h-10 w-10 object-contain drop-shadow"
                        />
                      ) : (
                        <Plus className="h-3.5 w-3.5 text-[#F6F4EA]/30" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2D1E]/20 bg-white px-4 py-2 text-xs font-bold text-[#0F2D1E] transition hover:border-[#14532D] hover:bg-[#A3E635]/30"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#14532D]" />
                  <span>Auto-Fill Balanced Veggie Mix</span>
                </button>
                {totalCount > 0 && (
                  <button
                    onClick={onEmptyBox}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6f2c22] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear crate</span>
                  </button>
                )}
              </div>

              {/* Itemized List */}
              {entries.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#0F2D1E]/20 bg-white/70 p-8 text-center">
                  <RotateCcw className="mx-auto h-7 w-7 text-[#14532D]/50" />
                  <p className="mt-3 text-sm font-bold text-[#0F2D1E]">Your Prep Box is empty</p>
                  <p className="mt-1 text-xs text-[#27543B]">
                    Add pre-washed Tomato, Onion, Carrot, or Ridge Gourd cuts—or tap Auto-Fill above.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#0F2D1E]/12 rounded-2xl border border-[#0F2D1E]/12 bg-white px-4">
                  {entries.map((entry) => {
                    const veg = VEGETABLES.find((v) => v.id === entry.vegId);
                    const cut = veg?.cuts.find((c) => c.id === entry.cutId);
                    if (!veg || !cut) return null;
                    const price = (veg.pricePerPack + cut.priceDelta) * entry.qty;
                    return (
                      <div key={`${entry.vegId}-${entry.cutId}`} className="flex items-center gap-3 py-3.5">
                        <img
                          src={veg.sprites.slice}
                          alt={veg.name}
                          className="h-12 w-12 shrink-0 object-contain drop-shadow"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#0F2D1E]">{veg.name}</p>
                          <p className="truncate text-xs text-[#27543B]">
                            {cut.name} · {veg.weightGrams}g
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-full border border-[#0F2D1E]/25 px-1 py-0.5">
                            <button
                              onClick={() => onUpdateQty(entry.vegId, entry.cutId, -1)}
                              aria-label={`Remove one ${veg.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full hover:bg-[#0F2D1E]/10"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                              {entry.qty}
                            </span>
                            <button
                              onClick={() => onUpdateQty(entry.vegId, entry.cutId, 1)}
                              aria-label={`Add one ${veg.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full hover:bg-[#0F2D1E]/10"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="min-w-12 text-right text-xs font-bold tabular-nums text-[#0F2D1E]">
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
        <footer className="border-t border-[#0F2D1E]/15 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#27543B]">
                Saves ~{totalTimeSaved} min kitchen prep
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#0F2D1E]">
                ${subtotal.toFixed(2)}
              </p>
            </div>

            {mode === 'specs' ? (
              <button
                onClick={onSwitchToBox}
                className="rounded-full bg-[#0F2D1E] px-6 py-3 text-sm font-bold text-[#A3E635] transition hover:bg-[#14532D]"
              >
                View My Prep Box ({totalCount})
              </button>
            ) : (
              <button
                onClick={totalCount === 0 ? onFillMix : onClose}
                className="rounded-full bg-[#0F2D1E] px-6 py-3 text-sm font-bold text-[#A3E635] transition hover:bg-[#14532D]"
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
