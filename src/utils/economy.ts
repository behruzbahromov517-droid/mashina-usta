import {
  ARMOR_OPTIONS,
  BUYER_PROFILES,
  CAR_MODELS,
  DEFAULT_TUNING,
  DEFAULT_WEAPONS,
  ENGINE_PART_TEMPLATES,
  EXHAUST_OPTIONS,
  FADED_BASE_COLORS,
  HEADLIGHT_OPTIONS,
  PAINT_COLORS,
  RAM_OPTIONS,
  SELLER_NAMES,
  SELLER_STORIES,
  SPOILER_OPTIONS,
  TINT_OPTIONS,
  VIP_PLATES,
  WEAPON_OPTIONS,
  getPlayerRank,
  getRimStyle,
} from '../data/catalog';
import type {
  BuyerOffer,
  CarInstance,
  DentSpot,
  EnginePartState,
  GameSaveState,
  UpgradeId,
} from '../types/game';

export const SAVE_KEY = 'ustaxona_car_flipper_save_v1';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatMoney(value: number): string {
  const rounded = Math.round(value);
  const abs = Math.abs(rounded).toLocaleString('en-US');
  return rounded < 0 ? `-$${abs}` : `$${abs}`;
}

export function formatKm(km: number): string {
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

function makeDents(count: number): DentSpot[] {
  const presets: Array<{ x: number; y: number; radius: number; label: string }> = [
    { x: 25, y: 54, radius: 22, label: 'Orqa qanot' },
    { x: 43, y: 58, radius: 24, label: 'Orqa eshik' },
    { x: 58, y: 56, radius: 24, label: 'Old eshik' },
    { x: 75, y: 55, radius: 22, label: 'Old qanot' },
    { x: 49, y: 34, radius: 19, label: 'Tom qismi' },
  ];
  const shuffled = [...presets].sort(() => Math.random() - 0.5).slice(0, count);
  return shuffled.map((p, idx) => ({
    id: `dent_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    ...p,
    fixed: false,
  }));
}

function makeEngineParts(tier: 1 | 2 | 3): EnginePartState[] {
  const costMult = tier === 1 ? 1 : tier === 2 ? 1.65 : 2.5;
  return ENGINE_PART_TEMPLATES.map((tpl) => {
    const startCond = randInt(15, 58);
    return {
      id: tpl.id,
      name: tpl.name,
      x: tpl.x,
      y: tpl.y,
      cost: Math.round((tpl.baseCost * costMult) / 10) * 10,
      condition: startCond,
      fixed: false,
      hint: tpl.hint,
    };
  });
}

export function generateCarListing(
  reputation: number,
  forcedTier?: 1 | 2 | 3,
): CarInstance {
  const maxTier = getPlayerRank(reputation).tier;
  const available = CAR_MODELS.filter((m) =>
    forcedTier ? m.tier === forcedTier : m.tier <= maxTier,
  );
  const spec = pick(available.length ? available : CAR_MODELS);

  const year = randInt(spec.yearRange[0], spec.yearRange[1]);
  const baseRestored =
    Math.round(randInt(spec.restoredValueRange[0], spec.restoredValueRange[1]) / 50) * 50;
  const askRaw = randInt(spec.basePriceRange[0], spec.basePriceRange[1]);
  const askingPrice = Math.round(askRaw / 50) * 50;
  const mileage = randInt(135, 390) * 1000;

  const washStart = randInt(6, 26);
  const rustStart = randInt(8, 28);
  const dentCount = spec.tier === 1 ? randInt(3, 4) : randInt(3, 5);
  const originalColorId = pick(FADED_BASE_COLORS);

  return {
    uid: `car_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    modelId: spec.id,
    name: spec.name,
    bodyType: spec.bodyType,
    category: spec.category,
    tier: spec.tier,
    year,
    mileage,
    sellerName: pick(SELLER_NAMES),
    sellerStory: pick(SELLER_STORIES),
    askingPrice,
    boughtPrice: 0,
    investedCost: 0,
    baseRestoredValue: baseRestored,
    originalColorId,
    currentColorId: originalColorId,
    targetPaintColorId: null,
    rimStyle: 'steel',
    washProgress: washStart,
    rustProgress: rustStart,
    paintProgress: 0,
    polishProgress: 0,
    dents: makeDents(dentCount),
    engineParts: makeEngineParts(spec.tier),
    tires: [
      { id: 'rear', label: 'Orqa balon', replaced: false, cost: spec.tier === 1 ? 110 : spec.tier === 2 ? 170 : 250 },
      { id: 'front', label: 'Old balon', replaced: false, cost: spec.tier === 1 ? 110 : spec.tier === 2 ? 170 : 250 },
    ],
    initialDirt: 100 - washStart,
    initialRust: 100 - rustStart,
    hasCustomPaint: false,
    listedPrice: null,
    daysInGarage: 0,
    tuning: { ...DEFAULT_TUNING },
    weapons: { ...DEFAULT_WEAPONS },
    testDriven: false,
  };
}

export function generateMarketListings(reputation: number): CarInstance[] {
  const listings: CarInstance[] = [];
  // Always ensure at least 2 starter/affordable cars so players never get soft-locked
  listings.push(generateCarListing(reputation, 1));
  listings.push(generateCarListing(reputation, 1));
  listings.push(generateCarListing(reputation));
  listings.push(generateCarListing(reputation));
  return listings;
}

export interface ConditionBreakdown {
  wash: number;
  rust: number;
  dents: number;
  engine: number;
  tires: number;
  paint: number;
  polish: number;
  overall: number;
}

export function getConditionBreakdown(car: CarInstance): ConditionBreakdown {
  const wash = Math.round(Math.min(100, Math.max(0, car.washProgress)));
  const rust = Math.round(Math.min(100, Math.max(0, car.rustProgress)));

  const fixedDents = car.dents.filter((d) => d.fixed).length;
  const dents = car.dents.length === 0 ? 100 : Math.round((fixedDents / car.dents.length) * 100);

  const engineAvg =
    car.engineParts.length === 0
      ? 100
      : car.engineParts.reduce((sum, p) => sum + (p.fixed ? 100 : p.condition), 0) /
        car.engineParts.length;
  const engine = Math.round(engineAvg);

  const replacedTires = car.tires.filter((t) => t.replaced).length;
  const tires = car.tires.length === 0 ? 100 : Math.round((replacedTires / car.tires.length) * 100);

  const paint = Math.round(Math.min(100, Math.max(0, car.paintProgress)));
  const polish = Math.round(Math.min(100, Math.max(0, car.polishProgress)));

  // Weighted score reflecting real car resale value
  const overall = Math.round(
    wash * 0.14 +
      rust * 0.16 +
      dents * 0.14 +
      engine * 0.22 +
      tires * 0.1 +
      paint * 0.14 +
      polish * 0.1,
  );

  return { wash, rust, dents, engine, tires, paint, polish, overall };
}

export function estimateCarValue(
  car: CarInstance,
  upgrades: Record<UpgradeId, number>,
): number {
  const bd = getConditionBreakdown(car);
  const startFloor = Math.max(car.boughtPrice || car.askingPrice, car.baseRestoredValue * 0.38);

  // Non-linear curve: a clean, polished 100% car earns a strong showroom bonus!
  const ratio = bd.overall / 100;
  const curvedRatio = ratio * 0.65 + ratio * ratio * 0.35;

  let value = startFloor + (car.baseRestoredValue - startFloor) * curvedRatio;

  // Rim bonus
  const rimBonusMap = { steel: 0, sport: 260, chrome: 420, gold: 650 };
  value += rimBonusMap[car.rimStyle] || 0;

  // Visual tuning bonus
  const tuning = car.tuning ?? DEFAULT_TUNING;
  value += TINT_OPTIONS.find((o) => o.id === tuning.tint)?.bonus ?? 0;
  value += SPOILER_OPTIONS.find((o) => o.id === tuning.spoiler)?.bonus ?? 0;
  value += HEADLIGHT_OPTIONS.find((o) => o.id === tuning.headlights)?.bonus ?? 0;
  value += EXHAUST_OPTIONS.find((o) => o.id === tuning.exhaust)?.bonus ?? 0;

  // Test drive certification bonus
  if (car.testDriven) {
    value += Math.round(car.baseRestoredValue * 0.04);
  }

  // VIP License plate bonus
  if (car.plateCode) {
    value += VIP_PLATES.find((p) => p.code === car.plateCode)?.bonus ?? 0;
  }

  // Apocalypse Weapons & Armor bonus
  const weapons = car.weapons ?? DEFAULT_WEAPONS;
  value += RAM_OPTIONS.find((r) => r.id === weapons.ram)?.bonus ?? 0;
  value += WEAPON_OPTIONS.find((w) => w.id === weapons.weapon)?.bonus ?? 0;
  value += ARMOR_OPTIONS.find((a) => a.id === weapons.armor)?.bonus ?? 0;

  // Upgrade bonus (spray booth & marketing raise market ceiling)
  const sprayBonus = (upgrades.spray - 1) * 0.05;
  value *= 1 + sprayBonus;

  // Perfect restoration bonus
  if (bd.overall >= 98) {
    value *= 1.09;
  }

  return Math.round(value / 25) * 25;
}

export function getCostToFixRemaining(car: CarInstance): number {
  const engineRemaining = car.engineParts
    .filter((p) => !p.fixed)
    .reduce((sum, p) => sum + p.cost, 0);
  const tiresRemaining = car.tires
    .filter((t) => !t.replaced)
    .reduce((sum, t) => sum + t.cost, 0);
  const paintCost = car.paintProgress < 100 ? getRimPaintFee(car) : 0;
  return engineRemaining + tiresRemaining + paintCost;
}

function getRimPaintFee(car: CarInstance): number {
  if (car.targetPaintColorId) return 0;
  const c = PAINT_COLORS[0];
  return c.cost;
}

export function generateBuyerOffer(
  car: CarInstance,
  listedPrice: number,
  upgrades: Record<UpgradeId, number>,
): BuyerOffer {
  const profile = pick(BUYER_PROFILES);
  const marketVal = estimateCarValue(car, upgrades);
  const bd = getConditionBreakdown(car);
  const marketingBoost = 1 + (upgrades.marketing - 1) * 0.06;
  const haggleBonus = upgrades.haggle - 1;

  // Multiplier based on buyer personality
  let willingMult = 1.0;
  if (profile.personality === 'collector') willingMult = bd.overall >= 88 ? 1.14 : 0.94;
  if (profile.personality === 'fast') willingMult = 1.02;
  if (profile.personality === 'bargainer') willingMult = 0.97;
  if (profile.personality === 'picky') willingMult = bd.engine >= 85 && bd.rust >= 85 ? 1.1 : 0.88;
  if (profile.personality === 'youth') {
    const isSporty = ['sport', 'chrome', 'gold'].includes(car.rimStyle) || car.bodyType === 'coupe' || car.bodyType === 'sport';
    willingMult = isSporty ? 1.12 : 0.98;
  }

  const maxWilling = Math.round((marketVal * willingMult * marketingBoost) / 25) * 25;

  // Initial offer sits below listed price (and within buyer max)
  const discountPct =
    profile.personality === 'bargainer'
      ? randInt(12, 22) / 100
      : profile.personality === 'fast'
        ? randInt(4, 10) / 100
        : randInt(7, 15) / 100;

  const anchor = Math.min(listedPrice * (1 - discountPct), maxWilling * 0.94);
  const offerPrice = Math.max(
    Math.round(car.boughtPrice * 0.72),
    Math.round(anchor / 25) * 25,
  );

  // Build authentic Uzbek reaction comment
  const comments: string[] = [];
  if (bd.overall >= 95) {
    comments.push('Voy, mashina salondan chiqqandek yaltirab turibdi!');
  } else if (bd.overall >= 75) {
    comments.push('Holati ancha yaxshi ekan, yaxshilab qaralgan.');
  } else {
    comments.push('Hali ustaxonaga kirishi kerak ekan, shuni hisobga olib narx aytdim.');
  }

  if (bd.wash < 60) comments.push('Kuzovi biroz kir ekan.');
  else if (bd.rust < 65) comments.push('Zang joylari ko‘rinib turibdi.');
  else if (bd.engine < 75) comments.push('Dvigatelini yana ko‘rsatish kerak.');
  else if (bd.polish >= 90 && bd.paint >= 90) comments.push('Bo‘yog‘i bilan polirovkasi zo‘r chiqqan!');
  else if (car.rimStyle !== 'steel') {
    comments.push(`${getRimStyle(car.rimStyle).name} disklari mashinaga juda yarashibdi!`);
  }

  const mood: BuyerOffer['mood'] =
    listedPrice <= maxWilling * 0.98
      ? 'happy'
      : listedPrice <= maxWilling * 1.15
        ? 'neutral'
        : 'skeptical';

  return {
    id: `buyer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: profile.name,
    personality: profile.personality,
    personalityLabel: profile.personalityLabel,
    offerPrice,
    maxWillingPrice: maxWilling,
    patience: (profile.personality === 'bargainer' ? 3 : 2) + (haggleBonus >= 2 ? 1 : 0),
    comment: comments.slice(0, 2).join(' '),
    mood,
  };
}

export function evaluateCounterOffer(
  buyer: BuyerOffer,
  counterPrice: number,
  haggleLevel: number,
): { status: 'accepted' | 'counter' | 'walkaway'; newBuyer?: BuyerOffer; message: string } {
  const flexMult = 1 + (haggleLevel - 1) * 0.04;
  const ceiling = Math.round((buyer.maxWillingPrice * flexMult) / 25) * 25;

  if (counterPrice <= buyer.offerPrice) {
    return { status: 'accepted', message: 'Zo‘r! Aynan shu narxga olaman.' };
  }

  if (counterPrice <= ceiling) {
    // High chance of immediate acceptance if reasonable
    if (counterPrice <= ceiling * 0.95 || buyer.patience <= 1) {
      return {
        status: 'accepted',
        message: 'Kelishdik! Hozirroq kalitni olaman.',
      };
    }
    const split = Math.round(((buyer.offerPrice + counterPrice) * 0.52) / 25) * 25;
    return {
      status: 'counter',
      newBuyer: {
        ...buyer,
        offerPrice: Math.min(ceiling, split),
        patience: buyer.patience - 1,
        mood: 'neutral',
        comment: `Sal balandroq ekan, lekin ${formatMoney(Math.min(ceiling, split))} bersam baraka qilamizmi?`,
      },
      message: 'Xaridor yangi taklif berdi.',
    };
  }

  // Over buyer's ceiling
  if (buyer.patience <= 1 || counterPrice > ceiling * 1.24) {
    return {
      status: 'walkaway',
      message: `Kechirasiz, ${formatMoney(counterPrice)} men uchun juda qimmat. Boshqa mashina ko‘raman.`,
    };
  }

  const nudge = Math.round(((buyer.offerPrice + ceiling) / 2) / 25) * 25;
  return {
    status: 'counter',
    newBuyer: {
      ...buyer,
      offerPrice: nudge,
      patience: buyer.patience - 1,
      mood: 'skeptical',
      comment: `Usta, unday qimmat ololmayman. Oxirgi narxim — ${formatMoney(nudge)}.`,
    },
    message: 'Xaridor biroz ikkilanmoqda.',
  };
}

export function createInitialState(): GameSaveState {
  const startRep = 0;
  return {
    cash: 3800,
    day: 1,
    reputation: startRep,
    totalProfit: 0,
    carsSold: 0,
    bestFlipProfit: 0,
    marketListings: generateMarketListings(startRep),
    activeCar: null,
    history: [],
    upgrades: {
      tools: 1,
      spray: 1,
      marketing: 1,
      haggle: 1,
    },
    muted: false,
    claimedQuests: [],
    tuningInstalledCount: 0,
    testDrivesDone: 0,
    perfectCarsRestored: 0,
    haggleSavedTotal: 0,
    mechanicOutfit: 'navy',
    apocUpgrades: {
      fuel: 1,
      apocEngine: 1,
      nitro: 1,
      suspension: 1,
    },
    zombiesKilled: 0,
    zombieBestDistance: 0,
    zombieStagesCleared: [],
  };
}

export function loadSavedState(): GameSaveState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSaveState;
    if (typeof parsed.cash !== 'number' || !Array.isArray(parsed.marketListings)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveGameState(state: GameSaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
