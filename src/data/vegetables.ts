export type VegetableId = 'tomato' | 'onion' | 'carrot' | 'ridge-gourd';

export type CutMode = 'whole' | 'halved' | 'sliced' | 'exploded';

export interface FloatingPiece {
  src: string;
  alt: string;
  xPct: number;
  yPct: number;
  widthPx: number;
  rotateDeg: number;
  flipX?: boolean;
  blurredCorner?: boolean;
  parallaxFactor: number;
  bobDuration: number;
  bobDelay: number;
}

export interface AnatomyCallout {
  label: string;
  detail: string;
  side: 'left' | 'right';
  topPct: number;
}

export interface PrepCutOption {
  id: string;
  name: string;
  spec: string;
  timeSavedMin: number;
  priceDelta: number;
}

export interface SplitPieceRig {
  src: string;
  alt: string;
  baseWidthPx: number;
  restX: number;
  restY: number;
  restRot: number;
  spreadX: number;
  spreadY: number;
  spreadRot: number;
  scaleRest: number;
  scaleExplode: number;
  zIndex: number;
  depthParallax: number;
}

export interface VegetableItem {
  id: VegetableId;
  indexLabel: string;
  name: string;
  wordLineOne: string;
  wordLineTwo?: string;
  botanicalName: string;
  tagline: string;
  description: string;
  badge?: string;
  pricePerPack: number;
  weightGrams: number;
  shelfLifeDays: number;
  prepTimeSavedMin: number;
  origin: string;
  theme: {
    backdrop: string;
    backdropSecondary: string;
    surfaceDark: string;
    surfaceCard: string;
    grainColors: [string, string, string, string];
    accentLime: string;
    accentBright: string;
    accentInk: string;
    accentRgb: string;
    bgRgb: string;
    wordTint: string;
    cardTint: string;
    lightBg: string;
    lightInk: string;
    lightMuted: string;
    lightRgb: string;
    creamTint: string;
    creamRgb: string;
  };
  sprites: {
    whole: string;
    burst: string;
    half: string;
    slice: string;
    herbs: string;
    studioWholeCard: string;
    studioSlicedCard: string;
  };
  /** Independent Stitch pieces choreographed for Mid-Air Split / Fan / Exploded animations */
  splitRig: SplitPieceRig[];
  floatingPieces: FloatingPiece[];
  cuts: PrepCutOption[];
  nutrition: {
    calories: string;
    fiber: string;
    vitamin: string;
    hydration: string;
  };
  prepNotes: string[];
  anatomy: AnatomyCallout[];
}

export const VEGETABLES: VegetableItem[] = [
  {
    id: 'tomato',
    indexLabel: '01 / 04',
    name: 'Country Tomato',
    wordLineOne: 'TOMATO',
    botanicalName: 'Solanum lycopersicum · Naatu Tamata',
    tagline: 'Vine-ripened crimson tomatoes, RO-washed & cleanly sliced for instant curries.',
    description:
      'Hand-picked at field cool on leafy stems. Crisp pericarp walls and sweet locular gel seal cleanly after stainless precision slicing.',
    badge: 'HARVEST PICK',
    pricePerPack: 3.4,
    weightGrams: 400,
    shelfLifeDays: 5,
    prepTimeSavedMin: 9,
    origin: 'Morning Harvest · 3-Stage RO Washed',
    theme: {
      backdrop: '#280D0B',
      backdropSecondary: '#782019',
      surfaceDark: '#1E0907',
      surfaceCard: '#36120F',
      grainColors: ['#1A0706', '#3B110E', '#7E1E17', '#FF7E5F'],
      accentLime: '#FF7E5F',
      accentBright: '#FF9B82',
      accentInk: '#220806',
      accentRgb: '255, 126, 95',
      bgRgb: '40, 13, 11',
      wordTint: 'rgba(255, 243, 238, 0.94)',
      cardTint: '#36120F',
      lightBg: '#FDF4F0',
      lightInk: '#2B0C09',
      lightMuted: '#732D26',
      lightRgb: '43, 12, 9',
      creamTint: '#FDF4F0',
      creamRgb: '253, 244, 240',
    },
    sprites: {
      whole: '/stitch/tomato-whole.png',
      burst: '/stitch/tomato-burst.png',
      half: '/stitch/tomato-piece-2.png',
      slice: '/stitch/tomato-piece-3.png',
      herbs: '/stitch/tomato-piece-4.png',
      studioWholeCard: '/stitch/cards/01_tomato_whole.png',
      studioSlicedCard: '/stitch/cards/02_tomato_sliced.png',
    },
    splitRig: [
      {
        src: '/stitch/tomato-burst.png',
        alt: 'Mid-air sliced heirloom tomato burst',
        baseWidthPx: 460,
        restX: 0,
        restY: 0,
        restRot: 0,
        spreadX: 0,
        spreadY: -8,
        spreadRot: 0,
        scaleRest: 0.92,
        scaleExplode: 1.08,
        zIndex: 10,
        depthParallax: 18,
      },
      {
        src: '/stitch/tomato-piece-2.png',
        alt: 'Halved juicy heirloom tomato',
        baseWidthPx: 155,
        restX: -14,
        restY: 6,
        restRot: -12,
        spreadX: -155,
        spreadY: -45,
        spreadRot: -22,
        scaleRest: 0.55,
        scaleExplode: 0.96,
        zIndex: 14,
        depthParallax: 32,
      },
      {
        src: '/stitch/tomato-piece-3.png',
        alt: 'Round tomato medallion with juicy seeds',
        baseWidthPx: 145,
        restX: 16,
        restY: -4,
        restRot: 14,
        spreadX: 165,
        spreadY: 48,
        spreadRot: 28,
        scaleRest: 0.52,
        scaleExplode: 1.0,
        zIndex: 16,
        depthParallax: 36,
      },
      {
        src: '/stitch/tomato-piece-6.png',
        alt: 'Sweet basil leaf',
        baseWidthPx: 95,
        restX: -10,
        restY: -18,
        restRot: -18,
        spreadX: -115,
        spreadY: -115,
        spreadRot: -34,
        scaleRest: 0.45,
        scaleExplode: 1.05,
        zIndex: 18,
        depthParallax: 44,
      },
    ],
    floatingPieces: [
      {
        src: '/stitch/tomato-piece-4.png',
        alt: 'Fresh basil leaf with dew',
        xPct: 15,
        yPct: 22,
        widthPx: 106,
        rotateDeg: -16,
        parallaxFactor: 0.48,
        bobDuration: 3.7,
        bobDelay: -1.1,
      },
      {
        src: '/stitch/tomato-piece-3.png',
        alt: 'Floating tomato round slice',
        xPct: 80,
        yPct: 24,
        widthPx: 144,
        rotateDeg: 18,
        parallaxFactor: 0.58,
        bobDuration: 4.3,
        bobDelay: -2.4,
      },
      {
        src: '/stitch/tomato-piece-2.png',
        alt: 'Sliced heirloom tomato half',
        xPct: 17,
        yPct: 55,
        widthPx: 152,
        rotateDeg: -10,
        parallaxFactor: 0.52,
        bobDuration: 3.8,
        bobDelay: -0.6,
      },
      {
        src: '/stitch/tomato-piece-6.png',
        alt: 'Floating basil sprig',
        xPct: 83,
        yPct: 52,
        widthPx: 112,
        rotateDeg: 26,
        flipX: true,
        parallaxFactor: 0.62,
        bobDuration: 4.4,
        bobDelay: -3.1,
      },
      {
        src: '/stitch/tomato-whole.png',
        alt: 'Blurred foreground vine tomato',
        xPct: 4,
        yPct: 79,
        widthPx: 235,
        rotateDeg: -14,
        blurredCorner: true,
        parallaxFactor: 0.86,
        bobDuration: 5.1,
        bobDelay: -1.8,
      },
      {
        src: '/stitch/tomato-piece-5.png',
        alt: 'Blurred foreground sweet basil leaf',
        xPct: 93,
        yPct: 14,
        widthPx: 180,
        rotateDeg: 30,
        blurredCorner: true,
        parallaxFactor: 0.9,
        bobDuration: 4.9,
        bobDelay: -2.7,
      },
    ],
    cuts: [
      { id: 'dice-10', name: 'Medium Cubes 10mm', spec: 'Zero seed purge', timeSavedMin: 9, priceDelta: 0 },
      { id: 'fine-chop', name: 'Fine Curry Chop', spec: 'Fast tadka soften', timeSavedMin: 11, priceDelta: 0.2 },
      { id: 'slices', name: '5mm Salad Rounds', spec: 'Uniform steak cut', timeSavedMin: 8, priceDelta: 0.35 },
    ],
    nutrition: {
      calories: '18 kcal / 100g',
      fiber: '1.2 g dietary fiber',
      vitamin: '28% DV Vitamin C · Lycopene',
      hydration: '94% natural juice retention',
    },
    prepNotes: [
      '3-stage RO water wash & chilled spin dry at 4°C before cutting.',
      'Sharp micro-bevel slicing keeps gel cavities sealed until cooking.',
      'Delivered net-weighed with zero stem waste inside breathable punnets.',
    ],
    anatomy: [
      { label: 'Emerald Calyx Crown', detail: 'Field-fresh vine stem & aromatic sepal leaves preserved', side: 'left', topPct: 24 },
      { label: 'Glossy Pericarp Wall', detail: 'High-brix thick flesh resists bruising when diced', side: 'right', topPct: 30 },
      { label: 'Locular Seed Chambers', detail: 'Juicy umami gel pockets sealed by crisp cut', side: 'left', topPct: 68 },
      { label: 'Sweet Basil Pairing', detail: 'De-stemmed morning leaves lock bright aroma', side: 'right', topPct: 72 },
    ],
  },
  {
    id: 'onion',
    indexLabel: '02 / 04',
    name: 'Red Onion',
    wordLineOne: 'ONION',
    botanicalName: 'Allium cepa · Nasik Ullipaya',
    tagline: 'Tear-free peeled, translucent ruby rings & chef slivers ready for the pan.',
    description:
      'Cured Nasik burgundy bulbs skinned completely to zero papery waste and sliced crisp into glistening purple-white concentric rings.',
    pricePerPack: 2.9,
    weightGrams: 350,
    shelfLifeDays: 6,
    prepTimeSavedMin: 12,
    origin: 'Nasik Ridge Harvest · Net-Weighed After Peeling',
    theme: {
      backdrop: '#1F0D22',
      backdropSecondary: '#621E5A',
      surfaceDark: '#160818',
      surfaceCard: '#2B1230',
      grainColors: ['#140616', '#2F1034', '#681E5E', '#F08AE6'],
      accentLime: '#F08AE6',
      accentBright: '#F7AEEF',
      accentInk: '#1E0721',
      accentRgb: '240, 138, 230',
      bgRgb: '31, 13, 34',
      wordTint: 'rgba(252, 242, 251, 0.94)',
      cardTint: '#2B1230',
      lightBg: '#FCF5FB',
      lightInk: '#260B29',
      lightMuted: '#6B2F6E',
      lightRgb: '38, 11, 41',
      creamTint: '#FCF5FB',
      creamRgb: '252, 245, 251',
    },
    sprites: {
      whole: '/stitch/onion-whole.png',
      burst: '/stitch/onion-burst.png',
      half: '/stitch/onion-burst.png',
      slice: '/stitch/onion-piece-2.png',
      herbs: '/stitch/onion-piece-3.png',
      studioWholeCard: '/stitch/cards/03_onion_whole.png',
      studioSlicedCard: '/stitch/cards/04_onion_sliced.png',
    },
    splitRig: [
      {
        src: '/stitch/onion-burst.png',
        alt: 'Halved red onion bursting with rings and water mist',
        baseWidthPx: 465,
        restX: 0,
        restY: 0,
        restRot: 0,
        spreadX: 0,
        spreadY: -6,
        spreadRot: 0,
        scaleRest: 0.9,
        scaleExplode: 1.07,
        zIndex: 10,
        depthParallax: 18,
      },
      {
        src: '/stitch/onion-piece-2.png',
        alt: 'Floating purple onion outer ring',
        baseWidthPx: 145,
        restX: -12,
        restY: 0,
        restRot: -8,
        spreadX: -175,
        spreadY: -65,
        spreadRot: -25,
        scaleRest: 0.45,
        scaleExplode: 1.05,
        zIndex: 15,
        depthParallax: 34,
      },
      {
        src: '/stitch/onion-piece-3.png',
        alt: 'Angled concentric onion ring',
        baseWidthPx: 130,
        restX: 12,
        restY: 4,
        restRot: 12,
        spreadX: 170,
        spreadY: -45,
        spreadRot: 28,
        scaleRest: 0.45,
        scaleExplode: 1.08,
        zIndex: 17,
        depthParallax: 38,
      },
      {
        src: '/stitch/onion-piece-4.png',
        alt: 'Inner crispy onion ring',
        baseWidthPx: 110,
        restX: 0,
        restY: 10,
        restRot: 0,
        spreadX: 125,
        spreadY: 115,
        spreadRot: -18,
        scaleRest: 0.4,
        scaleExplode: 1.05,
        zIndex: 19,
        depthParallax: 44,
      },
    ],
    floatingPieces: [
      {
        src: '/stitch/onion-piece-2.png',
        alt: 'Crisp purple onion ring',
        xPct: 15,
        yPct: 24,
        widthPx: 138,
        rotateDeg: -14,
        parallaxFactor: 0.48,
        bobDuration: 3.9,
        bobDelay: -0.9,
      },
      {
        src: '/stitch/onion-piece-3.png',
        alt: 'Angled separated onion ring',
        xPct: 79,
        yPct: 22,
        widthPx: 146,
        rotateDeg: 18,
        parallaxFactor: 0.62,
        bobDuration: 4.1,
        bobDelay: -1.6,
      },
      {
        src: '/stitch/onion-piece-4.png',
        alt: 'Crisp ruby inner ring',
        xPct: 17,
        yPct: 55,
        widthPx: 128,
        rotateDeg: -18,
        parallaxFactor: 0.52,
        bobDuration: 3.5,
        bobDelay: -2.2,
      },
      {
        src: '/stitch/onion-piece-2.png',
        alt: 'Floating purple onion ring',
        xPct: 83,
        yPct: 53,
        widthPx: 134,
        rotateDeg: -22,
        flipX: true,
        parallaxFactor: 0.58,
        bobDuration: 4.4,
        bobDelay: -0.4,
      },
      {
        src: '/stitch/onion-whole.png',
        alt: 'Blurred foreground red onion bulb',
        xPct: 4,
        yPct: 79,
        widthPx: 220,
        rotateDeg: 14,
        blurredCorner: true,
        parallaxFactor: 0.85,
        bobDuration: 5.0,
        bobDelay: -3.0,
      },
      {
        src: '/stitch/onion-piece-3.png',
        alt: 'Blurred foreground onion ring',
        xPct: 92,
        yPct: 15,
        widthPx: 195,
        rotateDeg: -26,
        blurredCorner: true,
        parallaxFactor: 0.88,
        bobDuration: 4.8,
        bobDelay: -1.4,
      },
    ],
    cuts: [
      { id: 'julienne', name: 'Fine Chop 3mm', spec: 'Tear-free brunoise', timeSavedMin: 12, priceDelta: 0 },
      { id: 'rings', name: 'Mandoline Rings 2mm', spec: 'Crisp ring separation', timeSavedMin: 10, priceDelta: 0.25 },
      { id: 'cubes', name: 'Sauté Cubes 10mm', spec: 'Curry & biryani base', timeSavedMin: 11, priceDelta: 0.2 },
    ],
    nutrition: {
      calories: '40 kcal / 100g',
      fiber: '1.7 g dietary fiber',
      vitamin: 'Quercetin & Anthocyanins',
      hydration: '89% crisp cellular snap',
    },
    prepNotes: [
      'Peeled & root-trimmed zero-waste — 100% edible weight in every gram.',
      'Chilled dry-blade slicing eliminates stinging sulfenic vapor.',
      'Vacuum-sealed for odor-free crispness up to 6 days chilled.',
    ],
    anatomy: [
      { label: 'Nasik Burgundy Coat', detail: 'Dry papery tunic stripped clean before weighing', side: 'left', topPct: 24 },
      { label: 'Concentric Ruby Rings', detail: 'Crisp layered rings separate effortlessly mid-air', side: 'right', topPct: 30 },
      { label: 'Trimmed Root Plate', detail: 'Clean basal trim maximizes usable onion yield', side: 'left', topPct: 68 },
      { label: 'Chive Mist Finish', detail: 'Chilled herb wash locks crisp aromatics', side: 'right', topPct: 72 },
    ],
  },
  {
    id: 'carrot',
    indexLabel: '03 / 04',
    name: 'Ooty Carrot',
    wordLineOne: 'CARROT',
    botanicalName: 'Daucus carota · Sweet Highland',
    tagline: 'Sweet highland Ooty roots, light-brushed & bias-cut into medallions and cubes.',
    description:
      'Picked early in cool mountain soil for high-brix crunch. Gently peeled and sliced into even bias coins and batons that roast evenly.',
    pricePerPack: 3.1,
    weightGrams: 450,
    shelfLifeDays: 7,
    prepTimeSavedMin: 11,
    origin: 'Ooty Highland Soil · Hydro-Cooled at 1°C',
    theme: {
      backdrop: '#241206',
      backdropSecondary: '#82390B',
      surfaceDark: '#1A0C04',
      surfaceCard: '#331A09',
      grainColors: ['#170A03', '#3A1C08', '#873B0B', '#FFA03A'],
      accentLime: '#FFA03A',
      accentBright: '#FFB866',
      accentInk: '#210F03',
      accentRgb: '255, 160, 58',
      bgRgb: '36, 18, 6',
      wordTint: 'rgba(255, 246, 235, 0.94)',
      cardTint: '#331A09',
      lightBg: '#FDF7EE',
      lightInk: '#291405',
      lightMuted: '#753D14',
      lightRgb: '41, 20, 5',
      creamTint: '#FDF7EE',
      creamRgb: '253, 247, 238',
    },
    sprites: {
      whole: '/stitch/carrot-whole.png',
      burst: '/stitch/carrot-burst.png',
      half: '/stitch/carrot-piece-1.png',
      slice: '/stitch/carrot-piece-3.png',
      herbs: '/stitch/carrot-piece-6.png',
      studioWholeCard: '/stitch/cards/05_carrot_whole.png',
      studioSlicedCard: '/stitch/cards/06_carrot_sliced.png',
    },
    splitRig: [
      {
        src: '/stitch/carrot-piece-1.png',
        alt: 'Upper sliced carrot crown half',
        baseWidthPx: 230,
        restX: -48,
        restY: -54,
        restRot: 0,
        spreadX: -125,
        spreadY: -108,
        spreadRot: -12,
        scaleRest: 0.96,
        scaleExplode: 1.05,
        zIndex: 12,
        depthParallax: 20,
      },
      {
        src: '/stitch/carrot-piece-2.png',
        alt: 'Tapered lower carrot tip half',
        baseWidthPx: 205,
        restX: 52,
        restY: 58,
        restRot: 0,
        spreadX: 135,
        spreadY: 112,
        spreadRot: 14,
        scaleRest: 0.94,
        scaleExplode: 1.04,
        zIndex: 12,
        depthParallax: 22,
      },
      {
        src: '/stitch/carrot-piece-3.png',
        alt: 'Center carrot coin medallion 1',
        baseWidthPx: 145,
        restX: -22,
        restY: -12,
        restRot: -6,
        spreadX: -45,
        spreadY: -22,
        spreadRot: -22,
        scaleRest: 0.72,
        scaleExplode: 1.08,
        zIndex: 15,
        depthParallax: 30,
      },
      {
        src: '/stitch/carrot-piece-4.png',
        alt: 'Center carrot coin medallion 2',
        baseWidthPx: 148,
        restX: 4,
        restY: 8,
        restRot: 8,
        spreadX: 15,
        spreadY: 12,
        spreadRot: 18,
        scaleRest: 0.72,
        scaleExplode: 1.12,
        zIndex: 17,
        depthParallax: 34,
      },
      {
        src: '/stitch/carrot-piece-5.png',
        alt: 'Center carrot coin medallion 3',
        baseWidthPx: 138,
        restX: 28,
        restY: 26,
        restRot: 12,
        spreadX: 68,
        spreadY: 42,
        spreadRot: 32,
        scaleRest: 0.7,
        scaleExplode: 1.06,
        zIndex: 16,
        depthParallax: 38,
      },
      {
        src: '/stitch/carrot-piece-6.png',
        alt: 'Fresh emerald parsley leaf sprig',
        baseWidthPx: 120,
        restX: 40,
        restY: -36,
        restRot: 10,
        spreadX: 145,
        spreadY: -92,
        spreadRot: 28,
        scaleRest: 0.65,
        scaleExplode: 1.1,
        zIndex: 19,
        depthParallax: 46,
      },
    ],
    floatingPieces: [
      {
        src: '/stitch/carrot-piece-6.png',
        alt: 'Fresh parsley foliage',
        xPct: 16,
        yPct: 22,
        widthPx: 128,
        rotateDeg: -10,
        parallaxFactor: 0.48,
        bobDuration: 3.7,
        bobDelay: -0.7,
      },
      {
        src: '/stitch/carrot-piece-3.png',
        alt: 'Crisp carrot medallion coin',
        xPct: 79,
        yPct: 23,
        widthPx: 136,
        rotateDeg: 18,
        parallaxFactor: 0.6,
        bobDuration: 4.2,
        bobDelay: -2.0,
      },
      {
        src: '/stitch/carrot-piece-7.png',
        alt: 'Fresh parsley leaf',
        xPct: 17,
        yPct: 55,
        widthPx: 124,
        rotateDeg: -14,
        parallaxFactor: 0.5,
        bobDuration: 3.9,
        bobDelay: -1.4,
      },
      {
        src: '/stitch/carrot-piece-4.png',
        alt: 'Sliced carrot round',
        xPct: 83,
        yPct: 52,
        widthPx: 132,
        rotateDeg: 16,
        parallaxFactor: 0.64,
        bobDuration: 4.3,
        bobDelay: -2.9,
      },
      {
        src: '/stitch/carrot-whole.png',
        alt: 'Blurred foreground Ooty carrot with greens',
        xPct: 4,
        yPct: 78,
        widthPx: 255,
        rotateDeg: -16,
        blurredCorner: true,
        parallaxFactor: 0.85,
        bobDuration: 5.2,
        bobDelay: -1.2,
      },
      {
        src: '/stitch/carrot-piece-5.png',
        alt: 'Blurred foreground carrot coin',
        xPct: 92,
        yPct: 14,
        widthPx: 195,
        rotateDeg: 24,
        blurredCorner: true,
        parallaxFactor: 0.9,
        bobDuration: 4.8,
        bobDelay: -2.5,
      },
    ],
    cuts: [
      { id: 'coins', name: 'Bias Coins 6mm', spec: 'Sambar & stir-fry ready', timeSavedMin: 11, priceDelta: 0 },
      { id: 'julienne', name: 'Matchstick Julienne', spec: 'Crisp Asian slaw cut', timeSavedMin: 15, priceDelta: 0.4 },
      { id: 'cubes', name: 'Small Cubes 8mm', spec: 'Fried rice & biryani ready', timeSavedMin: 12, priceDelta: 0.2 },
    ],
    nutrition: {
      calories: '41 kcal / 100g',
      fiber: '2.8 g dietary fiber',
      vitamin: '334% DV Vitamin A (Beta-Carotene)',
      hydration: '88% crisp cell turgor',
    },
    prepNotes: [
      'Hydro-cooled at 1°C within two hours of highland pull for loud crunch.',
      'Gentle micro-peeling strips bitterness while preserving beta-carotene.',
      'Trimmed ends & inspected for tender sweetness before dicing.',
    ],
    anatomy: [
      { label: 'Feathery Leaf Crown', detail: 'Vibrant green indicator of same-day farm pull', side: 'left', topPct: 24 },
      { label: 'Sweet Phloem Cortex', detail: 'Rich orange outer ring packed with carotene sugars', side: 'right', topPct: 30 },
      { label: 'Tender Xylem Star', detail: 'Bias slices expose more golden caramelization surface', side: 'left', topPct: 68 },
      { label: 'Crisp Parsley Mist', detail: 'Herb aroma locked with chilled ozonated mist', side: 'right', topPct: 72 },
    ],
  },
  {
    id: 'ridge-gourd',
    indexLabel: '04 / 04',
    name: 'Ridge Gourd',
    wordLineOne: 'RIDGE',
    wordLineTwo: 'GOURD',
    botanicalName: 'Luffa acutangula · Beerakaya / Turai',
    tagline: 'Young 10-ribbed emerald gourds, ridge-planed & star-sliced with silky white flesh.',
    description:
      'Picked early while seeds remain tender and milky-sweet. We cleanly shave tough longitudinal ridges to exact thickness or cut star coins.',
    badge: 'CHEF SIGNATURE',
    pricePerPack: 3.6,
    weightGrams: 400,
    shelfLifeDays: 5,
    prepTimeSavedMin: 16,
    origin: 'Trellis Greenbelt · Tender Young Selection',
    theme: {
      backdrop: '#0F2D1E',
      backdropSecondary: '#1E5B32',
      surfaceDark: '#0B2217',
      surfaceCard: '#133926',
      grainColors: ['#0A2015', '#15442A', '#266E36', '#A3E635'],
      accentLime: '#A3E635',
      accentBright: '#B7F04F',
      accentInk: '#0F2D1E',
      accentRgb: '163, 230, 53',
      bgRgb: '15, 45, 30',
      wordTint: 'rgba(246, 244, 234, 0.95)',
      cardTint: '#133926',
      lightBg: '#F6F4EA',
      lightInk: '#0F2D1E',
      lightMuted: '#27543B',
      lightRgb: '15, 45, 30',
      creamTint: '#F6F4EA',
      creamRgb: '246, 244, 234',
    },
    sprites: {
      whole: '/stitch/ridge-gourd-whole.png',
      burst: '/stitch/ridge-gourd-burst.png',
      half: '/stitch/ridge-gourd-piece-2.png',
      slice: '/stitch/ridge-gourd-piece-3.png',
      herbs: '/stitch/ridge-gourd-piece-6.png',
      studioWholeCard: '/stitch/cards/07_ridge_gourd_whole.png',
      studioSlicedCard: '/stitch/cards/08_ridge_gourd_sliced.png',
    },
    splitRig: [
      {
        src: '/stitch/ridge-gourd-piece-2.png',
        alt: 'Upper halved ridge gourd revealing tender seeded flesh',
        baseWidthPx: 335,
        restX: -12,
        restY: -34,
        restRot: -4,
        spreadX: -58,
        spreadY: -86,
        spreadRot: -14,
        scaleRest: 0.94,
        scaleExplode: 1.04,
        zIndex: 11,
        depthParallax: 18,
      },
      {
        src: '/stitch/ridge-gourd-piece-1.png',
        alt: 'Lower halved ridge gourd showing emerald skin and pith',
        baseWidthPx: 355,
        restX: 8,
        restY: 36,
        restRot: 4,
        spreadX: 38,
        spreadY: 88,
        spreadRot: 12,
        scaleRest: 0.94,
        scaleExplode: 1.04,
        zIndex: 12,
        depthParallax: 20,
      },
      {
        src: '/stitch/ridge-gourd-piece-3.png',
        alt: 'Star-ribbed ridge gourd cross section slice 1',
        baseWidthPx: 146,
        restX: 46,
        restY: -22,
        restRot: -8,
        spreadX: 162,
        spreadY: -78,
        spreadRot: 20,
        scaleRest: 0.65,
        scaleExplode: 1.06,
        zIndex: 16,
        depthParallax: 34,
      },
      {
        src: '/stitch/ridge-gourd-piece-4.png',
        alt: 'Star-ribbed ridge gourd cross section slice 2',
        baseWidthPx: 150,
        restX: 54,
        restY: 8,
        restRot: 10,
        spreadX: 184,
        spreadY: 16,
        spreadRot: -22,
        scaleRest: 0.66,
        scaleExplode: 1.1,
        zIndex: 18,
        depthParallax: 40,
      },
      {
        src: '/stitch/ridge-gourd-piece-5.png',
        alt: 'Star-ribbed ridge gourd cross section slice 3',
        baseWidthPx: 142,
        restX: 42,
        restY: 42,
        restRot: -12,
        spreadX: 138,
        spreadY: 106,
        spreadRot: 32,
        scaleRest: 0.64,
        scaleExplode: 1.05,
        zIndex: 17,
        depthParallax: 36,
      },
      {
        src: '/stitch/ridge-gourd-piece-6.png',
        alt: 'Fresh spearmint leaf',
        baseWidthPx: 92,
        restX: -48,
        restY: -12,
        restRot: -20,
        spreadX: -175,
        spreadY: -16,
        spreadRot: -45,
        scaleRest: 0.55,
        scaleExplode: 1.15,
        zIndex: 20,
        depthParallax: 48,
      },
    ],
    floatingPieces: [
      {
        src: '/stitch/ridge-gourd-piece-6.png',
        alt: 'Fresh green mint leaf',
        xPct: 15,
        yPct: 23,
        widthPx: 98,
        rotateDeg: -14,
        parallaxFactor: 0.45,
        bobDuration: 3.8,
        bobDelay: -1.0,
      },
      {
        src: '/stitch/ridge-gourd-piece-3.png',
        alt: 'Star-ribbed ridge gourd medallion',
        xPct: 80,
        yPct: 22,
        widthPx: 140,
        rotateDeg: 15,
        parallaxFactor: 0.62,
        bobDuration: 4.1,
        bobDelay: -1.9,
      },
      {
        src: '/stitch/ridge-gourd-piece-4.png',
        alt: 'Second star-ribbed ridge gourd slice',
        xPct: 17,
        yPct: 55,
        widthPx: 142,
        rotateDeg: -20,
        parallaxFactor: 0.54,
        bobDuration: 3.6,
        bobDelay: -0.5,
      },
      {
        src: '/stitch/ridge-gourd-piece-7.png',
        alt: 'Fresh curry leaf with dew',
        xPct: 83,
        yPct: 54,
        widthPx: 112,
        rotateDeg: 18,
        parallaxFactor: 0.65,
        bobDuration: 4.5,
        bobDelay: -2.6,
      },
      {
        src: '/stitch/ridge-gourd-whole.png',
        alt: 'Blurred foreground fluted ridge gourd',
        xPct: 5,
        yPct: 79,
        widthPx: 255,
        rotateDeg: -18,
        blurredCorner: true,
        parallaxFactor: 0.85,
        bobDuration: 5.0,
        bobDelay: -1.5,
      },
      {
        src: '/stitch/ridge-gourd-piece-5.png',
        alt: 'Blurred foreground star medallion',
        xPct: 92,
        yPct: 14,
        widthPx: 200,
        rotateDeg: 28,
        blurredCorner: true,
        parallaxFactor: 0.9,
        bobDuration: 4.7,
        bobDelay: -2.2,
      },
    ],
    cuts: [
      { id: 'peeled-cubes', name: 'Ridge-Planed Cubes', spec: 'No tough ribs · Silky cook', timeSavedMin: 16, priceDelta: 0 },
      { id: 'star-coins', name: 'Star-Edge Medallions', spec: 'Full fluted silhouette', timeSavedMin: 12, priceDelta: 0 },
      { id: 'half-moons', name: 'Split Crescent Cuts', spec: 'Dal & curry ready', timeSavedMin: 15, priceDelta: 0.3 },
    ],
    nutrition: {
      calories: '20 kcal / 100g',
      fiber: '2.0 g soluble & insoluble fiber',
      vitamin: 'Low-GI · Vitamin C & Manganese',
      hydration: '95% silky cooling hydration',
    },
    prepNotes: [
      'Precision ridge-planing removes fibrous splines while keeping emerald peel flavor.',
      'Only young sweet pods (<220g) pass tenderness QC before slicing.',
      'Packed fresh with curry leaves & mint so tempering starts straight in the pan.',
    ],
    anatomy: [
      { label: '10 Longitudinal Flutes', detail: 'Sharp emerald ribs cleanly shaved or cut into star coins', side: 'left', topPct: 24 },
      { label: 'Spongy Creamy Flesh', detail: 'Silky pale white interior absorbs tempering effortlessly', side: 'right', topPct: 30 },
      { label: 'Tender Milky Seeds', detail: 'Soft young edible seeds prove peak early harvest', side: 'left', topPct: 68 },
      { label: 'Curry Leaf & Mint Pair', detail: 'Aromatic leaves washed & packed fresh', side: 'right', topPct: 72 },
    ],
  },
];
