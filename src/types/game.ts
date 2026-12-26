export type GameScreen = 'TITLE_MENU' | 'PLAYING';
export type ActiveTab = 'MARKET' | 'GARAGE' | 'ZOMBIE' | 'SELL' | 'UPGRADES' | 'HISTORY';

export type ToolId =
  | 'wash'
  | 'rust'
  | 'dents'
  | 'engine'
  | 'tires'
  | 'paint'
  | 'polish'
  | 'tuning'
  | 'weapons';

export type RamType = 'none' | 'spikes' | 'plow';
export type WeaponType = 'none' | 'smg' | 'minigun' | 'rocket';
export type ArmorType = 'none' | 'plates' | 'heavy';

export interface CarWeapons {
  ram: RamType;
  weapon: WeaponType;
  armor: ArmorType;
}

export type ApocUpgradeId = 'fuel' | 'apocEngine' | 'nitro' | 'suspension';

export interface ApocUpgradeDef {
  id: ApocUpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
  effectLabel: (level: number) => string;
}

export interface ZombieStageDef {
  id: 1 | 2 | 3;
  name: string;
  subtitle: string;
  distanceMeters: number;
  skyTop: string;
  skyBottom: string;
  horizonColor: string;
  groundColor: string;
  groundTop: string;
  rewardBonus: number;
  zombieDensity: number;
}

export type TintLevel = 'none' | 'light' | 'dark';
export type SpoilerType = 'none' | 'sport';
export type HeadlightType = 'standard' | 'led' | 'xenon';
export type ExhaustType = 'stock' | 'chrome' | 'dual';

export interface CarTuning {
  tint: TintLevel;
  spoiler: SpoilerType;
  headlights: HeadlightType;
  exhaust: ExhaustType;
}

export type CarBodyType =
  | 'jiguli'
  | 'matiz'
  | 'nexia'
  | 'volga'
  | 'damas'
  | 'coupe'
  | 'executive'
  | 'sport';

export type RimStyleId = 'steel' | 'sport' | 'chrome' | 'gold';

export interface PaintColor {
  id: string;
  name: string;
  hex: string;
  light: string;
  dark: string;
  cost: number;
}

export interface RimStyle {
  id: RimStyleId;
  name: string;
  cost: number;
  description: string;
}

export interface CarModelSpec {
  id: string;
  name: string;
  bodyType: CarBodyType;
  category: string;
  tier: 1 | 2 | 3;
  yearRange: [number, number];
  basePriceRange: [number, number];
  restoredValueRange: [number, number];
  description: string;
}

export interface DentSpot {
  id: string;
  x: number; // percentage of SVG viewBox width (0-100)
  y: number; // percentage of SVG viewBox height (0-100)
  radius: number;
  fixed: boolean;
  label: string;
}

export interface EnginePartState {
  id: string;
  name: string;
  x: number; // percent on engine bay image
  y: number;
  cost: number;
  condition: number; // 0..100 before repair, 100 after
  fixed: boolean;
  hint: string;
}

export interface TireState {
  id: 'rear' | 'front';
  label: string;
  replaced: boolean;
  cost: number;
}

export interface CarInstance {
  uid: string;
  modelId: string;
  name: string;
  bodyType: CarBodyType;
  category: string;
  tier: 1 | 2 | 3;
  year: number;
  mileage: number;
  sellerName: string;
  sellerStory: string;
  askingPrice: number;
  boughtPrice: number;
  investedCost: number;
  baseRestoredValue: number;

  // Appearance
  originalColorId: string;
  currentColorId: string;
  targetPaintColorId: string | null;
  rimStyle: RimStyleId;

  // Progress values 0..100 (100 = completely clean/restored)
  washProgress: number;
  rustProgress: number;
  paintProgress: number;
  polishProgress: number;

  // Interactive discrete parts
  dents: DentSpot[];
  engineParts: EnginePartState[];
  tires: TireState[];

  // Optional initial severity for visual dirt/rust/faded look
  initialDirt: number;
  initialRust: number;
  hasCustomPaint: boolean;

  // Market / Selling state
  listedPrice: number | null;
  daysInGarage: number;

  // Visual Tuning, Weapons & Test Drive
  tuning?: CarTuning;
  weapons?: CarWeapons;
  testDriven?: boolean;
  plateCode?: string;
}

export type BuyerPersonality =
  | 'bargainer'
  | 'collector'
  | 'fast'
  | 'picky'
  | 'youth';

export interface BuyerOffer {
  id: string;
  name: string;
  personality: BuyerPersonality;
  personalityLabel: string;
  offerPrice: number;
  maxWillingPrice: number;
  patience: number; // 1..3 remaining counter attempts
  comment: string;
  mood: 'happy' | 'neutral' | 'skeptical';
  prefersColorId?: string;
}

export interface SaleRecord {
  id: string;
  carName: string;
  year: number;
  category: string;
  bodyType: CarBodyType;
  colorHex: string;
  boughtPrice: number;
  investedCost: number;
  soldPrice: number;
  profit: number;
  conditionPct: number;
  buyerName: string;
  day: number;
}

export type UpgradeId = 'tools' | 'spray' | 'marketing' | 'haggle';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
  effectLabel: (level: number) => string;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  rewardRep: number;
  target: number;
}

export interface GameSaveState {
  cash: number;
  day: number;
  reputation: number; // 0..1000+
  totalProfit: number;
  carsSold: number;
  bestFlipProfit: number;
  marketListings: CarInstance[];
  activeCar: CarInstance | null;
  history: SaleRecord[];
  upgrades: Record<UpgradeId, number>;
  muted: boolean;
  claimedQuests?: string[];
  tuningInstalledCount?: number;
  testDrivesDone?: number;
  perfectCarsRestored?: number;
  haggleSavedTotal?: number;
  mechanicOutfit?: 'navy' | 'amber' | 'crimson' | 'charcoal';
  apocUpgrades?: Record<ApocUpgradeId, number>;
  zombiesKilled?: number;
  zombieBestDistance?: number;
  zombieStagesCleared?: number[];
}
