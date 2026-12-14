import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HeroStage } from '@/components/HeroStage';
import { ScrollSlicingLab } from '@/components/ScrollSlicingLab';
import { HarvestCutsSection } from '@/components/HarvestCutsSection';
import { PrepWorkflowFooter } from '@/components/PrepWorkflowFooter';
import { PrepBoxDrawer, type BoxEntry } from '@/components/PrepBoxDrawer';
import { VEGETABLES, type CutMode, type VegetableId, type VegetableItem } from '@/data/vegetables';

interface ToastState {
  veg: VegetableItem;
  cutName: string;
  qty: number;
  prevEntries: BoxEntry[];
}

interface FlyingState {
  id: number;
  src: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export function App() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [cutMode, setCutMode] = useState<CutMode>('halved');
  const [selectedCutId, setSelectedCutId] = useState<Record<VegetableId, string>>({
    tomato: 'dice-10',
    onion: 'julienne',
    carrot: 'coins',
    'ridge-gourd': 'peeled-cubes',
  });

  const [entries, setEntries] = useState<BoxEntry[]>([
    { vegId: 'tomato', cutId: 'dice-10', qty: 1 },
    { vegId: 'ridge-gourd', cutId: 'peeled-cubes', qty: 1 },
  ]);
  const [boxSize, setBoxSize] = useState<6 | 12>(6);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'box' | 'specs'>('box');
  const [specsVeg, setSpecsVeg] = useState<VegetableItem | null>(null);
  const [badgeBumpKey, setBadgeBumpKey] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [flying, setFlying] = useState<FlyingState | null>(null);

  const boxPillRef = useRef<HTMLButtonElement | null>(null);
  const flyingElRef = useRef<HTMLImageElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeVeg = VEGETABLES[activeIdx];

  // Apply the active vegetable's palette across root CSS variables and mobile browser chrome
  useLayoutEffect(() => {
    const t = activeVeg.theme;
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', t.backdrop);
    root.style.setProperty('--theme-bg-secondary', t.backdropSecondary);
    root.style.setProperty('--theme-surface-dark', t.surfaceDark);
    root.style.setProperty('--theme-surface-card', t.surfaceCard);
    root.style.setProperty('--theme-accent', t.accentLime);
    root.style.setProperty('--theme-accent-bright', t.accentBright);
    root.style.setProperty('--theme-accent-ink', t.accentInk);
    root.style.setProperty('--theme-accent-rgb', t.accentRgb);
    root.style.setProperty('--theme-bg-rgb', t.bgRgb);
    root.style.setProperty('--theme-light-bg', t.lightBg);
    root.style.setProperty('--theme-light-ink', t.lightInk);
    root.style.setProperty('--theme-light-muted', t.lightMuted);
    root.style.setProperty('--theme-light-rgb', t.lightRgb);
    root.style.setProperty('--theme-cream', t.creamTint);
    root.style.setProperty('--theme-cream-rgb', t.creamRgb);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', t.backdrop);
    }
  }, [activeVeg]);

  const packedCounts = useMemo(() => {
    const map: Record<VegetableId, number> = {
      tomato: 0,
      onion: 0,
      carrot: 0,
      'ridge-gourd': 0,
    };
    entries.forEach((e) => {
      map[e.vegId] += e.qty;
    });
    return map;
  }, [entries]);

  const totalPacked = useMemo(() => entries.reduce((sum, e) => sum + e.qty, 0), [entries]);

  // Animate flying vegetable arc when spawned (Protein Snap Shop WAAPI trajectory)
  useEffect(() => {
    if (!flying || !flyingElRef.current) return;
    const el = flyingElRef.current;
    const { fromX, fromY, toX, toY } = flying;
    const anim = el.animate(
      [
        { transform: `translate(${fromX}px, ${fromY}px) rotate(-14deg) scale(0.6)`, opacity: 0 },
        {
          transform: `translate(${fromX + 26}px, ${fromY - 46}px) rotate(-6deg) scale(1.25)`,
          opacity: 1,
          offset: 0.22,
        },
        {
          transform: `translate(${fromX * 0.44 + toX * 0.56}px, ${toY + 0.18 * (fromY - toY)}px) rotate(18deg) scale(0.95)`,
          opacity: 0.95,
          offset: 0.66,
        },
        { transform: `translate(${toX}px, ${toY}px) rotate(-18deg) scale(0.36)`, opacity: 0 },
      ],
      { duration: 620, easing: 'cubic-bezier(0.35, 0.26, 0.28, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => setFlying(null);
  }, [flying]);

  const handleAddToBox = useCallback(
    (veg: VegetableItem, cutId: string, qty: number, originRect?: DOMRect) => {
      const cut = veg.cuts.find((c) => c.id === cutId) || veg.cuts[0];
      const nextEntries = [...entries];
      const idx = nextEntries.findIndex((e) => e.vegId === veg.id && e.cutId === cutId);
      if (idx >= 0) {
        nextEntries[idx] = { ...nextEntries[idx], qty: nextEntries[idx].qty + qty };
      } else {
        nextEntries.push({ vegId: veg.id, cutId, qty });
      }

      const newTotal = nextEntries.reduce((s, e) => s + e.qty, 0);
      if (newTotal > 6 && boxSize === 6) {
        setBoxSize(12);
      }

      const snapshot = entries.map((e) => ({ ...e }));
      setEntries(nextEntries);
      setBadgeBumpKey((k) => k + 1);

      if (originRect && boxPillRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const dest = boxPillRef.current.getBoundingClientRect();
        setFlying({
          id: Date.now(),
          src: veg.sprites.half,
          fromX: originRect.left + originRect.width * 0.68 - 20,
          fromY: originRect.top - 22,
          toX: dest.right - 44,
          toY: dest.top + 4,
        });
      }

      setToast({ veg, cutName: cut.name, qty, prevEntries: snapshot });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 4600);
    },
    [entries, boxSize]
  );

  const handleUpdateQty = (vegId: VegetableId, cutId: string, delta: number) => {
    setEntries((prev) =>
      prev
        .map((e) => (e.vegId === vegId && e.cutId === cutId ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
    setBadgeBumpKey((k) => k + 1);
  };

  const handleFillMix = () => {
    setEntries([
      { vegId: 'tomato', cutId: 'dice-10', qty: 2 },
      { vegId: 'onion', cutId: 'julienne', qty: 1 },
      { vegId: 'carrot', cutId: 'coins', qty: 1 },
      { vegId: 'ridge-gourd', cutId: 'peeled-cubes', qty: 2 },
    ]);
    setBadgeBumpKey((k) => k + 1);
  };

  const handleEmptyBox = () => {
    setEntries([]);
    setBadgeBumpKey((k) => k + 1);
  };

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[var(--theme-bg)] text-[var(--theme-cream)] transition-colors duration-300">
      <HeroStage
        activeIdx={activeIdx}
        onSelectVegetable={(idx) => {
          setActiveIdx(idx);
          setToast(null);
        }}
        cutMode={cutMode}
        onChangeCutMode={setCutMode}
        selectedCutId={selectedCutId}
        onSelectCutStyle={(vegId, cutId) =>
          setSelectedCutId((prev) => ({ ...prev, [vegId]: cutId }))
        }
        onOpenSpecsDrawer={(veg) => {
          setSpecsVeg(veg);
          setDrawerMode('specs');
          setDrawerOpen(true);
        }}
        onOpenBoxDrawer={() => {
          setDrawerMode('box');
          setDrawerOpen(true);
        }}
        onAddToBox={handleAddToBox}
        packedCounts={packedCounts}
        totalPacked={totalPacked}
        badgeBumpKey={badgeBumpKey}
        boxPillRef={boxPillRef}
      />

      <ScrollSlicingLab
        activeIdx={activeIdx}
        onSelectVegetable={setActiveIdx}
        onAddToBox={handleAddToBox}
      />

      <HarvestCutsSection
        activeIdx={activeIdx}
        onSelectVegetable={setActiveIdx}
        onAddToBox={handleAddToBox}
      />

      <PrepWorkflowFooter
        activeVeg={activeVeg}
        onOpenBoxDrawer={() => {
          setDrawerMode('box');
          setDrawerOpen(true);
        }}
        onJumpToVeg={setActiveIdx}
        totalPacked={totalPacked}
      />

      {/* Flying produce arc */}
      {flying && (
        <img
          ref={flyingElRef}
          key={flying.id}
          src={flying.src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50 h-11 w-11 object-contain drop-shadow-2xl"
        />
      )}

      {/* Undoable Toast (Protein Snap Shop UX) */}
      {toast && (
        <aside
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 top-auto z-40 mx-auto flex max-w-[380px] items-center gap-3 rounded-2xl border border-[var(--theme-light-ink)]/15 bg-[var(--theme-light-bg)] p-3 text-[var(--theme-light-ink)] shadow-2xl transition-colors duration-300 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-20"
        >
          <img src={toast.veg.sprites.slice} alt="" className="h-11 w-11 shrink-0 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold">
              Added {toast.qty} × {toast.veg.name}
            </p>
            <p className="truncate text-[11px] text-[var(--theme-light-muted)]">{toast.cutName}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEntries(toast.prevEntries);
                setToast(null);
                setBadgeBumpKey((k) => k + 1);
              }}
              className="text-xs font-bold underline underline-offset-2 hover:text-[var(--theme-bg-secondary)]"
            >
              Undo
            </button>
            <button
              onClick={() => {
                setToast(null);
                setDrawerMode('box');
                setDrawerOpen(true);
              }}
              className="rounded-full bg-[var(--theme-bg)] px-3 py-1.5 text-xs font-bold text-[var(--theme-accent)] transition-colors duration-300 hover:bg-[var(--theme-bg-secondary)]"
            >
              View box
            </button>
          </div>
        </aside>
      )}

      <PrepBoxDrawer
        open={drawerOpen}
        mode={drawerMode}
        specsVeg={specsVeg || VEGETABLES[activeIdx]}
        boxSize={boxSize}
        onChangeBoxSize={setBoxSize}
        entries={entries}
        onUpdateQty={handleUpdateQty}
        onFillMix={handleFillMix}
        onEmptyBox={handleEmptyBox}
        onClose={() => setDrawerOpen(false)}
        onSwitchToBox={() => setDrawerMode('box')}
        onAddPack={(veg, cutId) => handleAddToBox(veg, cutId, 1)}
      />
    </div>
  );
}

export default App;
