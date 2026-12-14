import { VEGETABLES } from '@/data/vegetables';

let started = false;
const retainedImages: HTMLImageElement[] = [];

/**
 * Preloads and decodes every Google Stitch vegetable image upfront so switching
 * vegetables during transitions incurs zero main-thread image decode stalls.
 */
export function preloadAllVegetableImages(): void {
  if (started || typeof window === 'undefined') return;
  started = true;

  const urls = new Set<string>();
  for (const veg of VEGETABLES) {
    urls.add(veg.sprites.whole);
    urls.add(veg.sprites.burst);
    urls.add(veg.sprites.half);
    urls.add(veg.sprites.slice);
    urls.add(veg.sprites.herbs);
    urls.add(veg.sprites.studioWholeCard);
    urls.add(veg.sprites.studioSlicedCard);
    veg.splitRig.forEach((p) => urls.add(p.src));
    veg.floatingPieces.forEach((p) => urls.add(p.src));
  }

  urls.forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    retainedImages.push(img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}
