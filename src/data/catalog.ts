import type {
  ApocUpgradeDef,
  ArmorType,
  CarModelSpec,
  ExhaustType,
  HeadlightType,
  PaintColor,
  QuestDef,
  RamType,
  RimStyle,
  SpoilerType,
  TintLevel,
  UpgradeDef,
  WeaponType,
  ZombieStageDef,
} from '../types/game';

export const ASSETS = {
  garageBg: '/src/assets/images/garage_workshop_bay_1798268056985.jpg',
  garageNightBg: '/src/assets/images/garage_night_bay_1798270435594.jpg',
  marketBg: '/src/assets/images/market_lot_bg_1798268058459.jpg',
  showroomBg: '/src/assets/images/showroom_sale_bg_1798268058121.jpg',
  engineBg: '/src/assets/images/engine_bay_closeup_1798268058380.jpg',
  zombieStage1Bg: '/src/assets/images/zombie_stage_highway_1798270434087.jpg',
  zombieStage2Bg: '/src/assets/images/zombie_stage_city_1798270435800.jpg',
  zombieStage3Bg: '/src/assets/images/zombie_stage_port_1798270436667.jpg',
} as const;

export const PAINT_COLORS: PaintColor[] = [
  { id: 'white', name: 'Marvarid oq', hex: '#d8dce2', light: '#f4f6f9', dark: '#98a2b0', cost: 220 },
  { id: 'black', name: 'Obsidian qora', hex: '#1f242c', light: '#454e5d', dark: '#0c0f13', cost: 260 },
  { id: 'silver', name: 'Kumush metallik', hex: '#8b95a3', light: '#c3cbd6', dark: '#545d6b', cost: 240 },
  { id: 'crimson', name: 'Yoqut qizil', hex: '#b4232c', light: '#e5535c', dark: '#6d1117', cost: 290 },
  { id: 'amber', name: 'Oltin qahrabo', hex: '#c87d1a', light: '#f0b14d', dark: '#784509', cost: 310 },
  { id: 'cobalt', name: 'Sapfir ko‘k', hex: '#1e4e8c', light: '#4b82c7', dark: '#102b52', cost: 280 },
  { id: 'emerald', name: 'Zumrad yashil', hex: '#1a6849', light: '#3f9d76', dark: '#0c3b28', cost: 300 },
  { id: 'burgundy', name: 'Olcha bordo', hex: '#6c1f35', light: '#a3445f', dark: '#390d1a', cost: 320 },
  { id: 'slate', name: 'Po‘lat kulrang', hex: '#4a5565', light: '#7b8799', dark: '#28303b', cost: 230 },
  { id: 'sand', name: 'Qumrang retro', hex: '#a8926e', light: '#d1bfa0', dark: '#69583e', cost: 250 },
];

export const FADED_BASE_COLORS = ['sand', 'slate', 'white', 'burgundy', 'silver', 'cobalt'];

export const RIM_STYLES: RimStyle[] = [
  { id: 'steel', name: 'Klassik po‘lat', cost: 180, description: 'Oddiy va mustahkam zavod diski' },
  { id: 'sport', name: 'Sport qora', cost: 360, description: 'Yengil 5-spitsali sport diski (+qadr)' },
  { id: 'chrome', name: 'Xrom yaltiroq', cost: 490, description: 'Ko‘zgu kabi porlaydigan klassik disk' },
  { id: 'gold', name: 'Oltin retro', cost: 640, description: 'Kolleksionerlar yoqtiradigan noyob disk' },
];

export const CAR_MODELS: CarModelSpec[] = [
  {
    id: 'jiguli06',
    name: 'Jiguli 06 Klassik',
    bodyType: 'jiguli',
    category: 'Klassik sedan',
    tier: 1,
    yearRange: [1982, 1995],
    basePriceRange: [1100, 1750],
    restoredValueRange: [3400, 4400],
    description: 'To‘rtburchak chiroqlari va mustahkam kuzovi bilan mashhur retro klassika.',
  },
  {
    id: 'matiz',
    name: 'Matiz Kompakt',
    bodyType: 'matiz',
    category: 'Shahar xetchbeki',
    tier: 1,
    yearRange: [2003, 2012],
    basePriceRange: [1450, 2100],
    restoredValueRange: [3900, 4900],
    description: 'Kam xarajatli, shaharga qulay va bozorda tez sotiladigan mashina.',
  },
  {
    id: 'damas',
    name: 'Damas Mini Van',
    bodyType: 'damas',
    category: 'Kichik furgon',
    tier: 1,
    yearRange: [2004, 2014],
    basePriceRange: [1650, 2400],
    restoredValueRange: [4400, 5600],
    description: 'Tadbirkorlar va oilalar orasida doimiy talabga ega amaliy van.',
  },
  {
    id: 'nexia2',
    name: 'Nexia 2 Sedan',
    bodyType: 'nexia',
    category: 'Oila sedani',
    tier: 1,
    yearRange: [2008, 2015],
    basePriceRange: [2100, 3100],
    restoredValueRange: [5600, 6900],
    description: 'Ehtiyot qismlari mo‘l, ishonchli va qayta sotishga juda qulay sedan.',
  },
  {
    id: 'volga24',
    name: 'Volga GAZ-24',
    bodyType: 'volga',
    category: 'Retro limuzin',
    tier: 2,
    yearRange: [1972, 1985],
    basePriceRange: [3200, 4600],
    restoredValueRange: [8800, 11200],
    description: 'Keng saloni va og‘ir xrom detallari bilan kolleksionerlar orzusi.',
  },
  {
    id: 'e30coupe',
    name: 'Bavaria E30 Kupe',
    bodyType: 'coupe',
    category: 'Sport kupe',
    tier: 2,
    yearRange: [1986, 1992],
    basePriceRange: [4600, 6400],
    restoredValueRange: [12200, 15200],
    description: 'Yosh haydovchilar va klassika ishqibozlari talashadigan afsonaviy kupe.',
  },
  {
    id: 'w124',
    name: 'Stuttgart W124',
    bodyType: 'executive',
    category: 'Biznes sedan',
    tier: 3,
    yearRange: [1990, 1996],
    basePriceRange: [6900, 9600],
    restoredValueRange: [17800, 22400],
    description: 'Abadiy nemis sifati — to‘liq tiklanganda narxi keskin oshadi.',
  },
  {
    id: 'apexgt',
    name: 'Apex GT Sport',
    bodyType: 'sport',
    category: 'Sport avtomobil',
    tier: 3,
    yearRange: [1998, 2005],
    basePriceRange: [9500, 13200],
    restoredValueRange: [24500, 31500],
    description: 'Tezlik va nafis aerodinamika uyg‘unligi. Eng katta foyda keltiradi.',
  },
];

export const SELLER_NAMES = [
  'Baxtiyor aka',
  'Shuhrat',
  'Nodira opa',
  'Akmaljon',
  'Farrux',
  'Komil bobo',
  'Suhrob',
  'Azizbek',
  'G‘ulom aka',
  'Sanjar',
];

export const SELLER_STORIES = [
  'Uch yildan beri hovlida chang bosib yotgan, yangi loyiha uchun sotyapman.',
  'Ishga qatnab yurgan mashina, ozgina vaqt ajratsangiz yana yillab yuradi.',
  'Garajni bo‘shatish kerak, jiddiy oladigan odamga narxidan tushib beraman.',
  'Usta topishga vaqtim bo‘lmadi, o‘z qo‘lingiz bilan sozlab olsangiz arziydi.',
  'Hujjatlari joyida, dvigateliga ozgina e’tibor va chiroyli bo‘yoq yetishmaydi.',
  'Ko‘chib ketyapmiz, shuning uchun bozordagidan ancha arzonga beraman.',
];

export const BUYER_PROFILES = [
  {
    name: 'Rustam aka',
    personality: 'bargainer' as const,
    personalityLabel: 'Savdolashuvchi',
  },
  {
    name: 'Madina opa',
    personality: 'picky' as const,
    personalityLabel: 'Talabchan xaridor',
  },
  {
    name: 'Dilshod',
    personality: 'fast' as const,
    personalityLabel: 'Shoshilinch xaridor',
  },
  {
    name: 'Jahongir',
    personality: 'collector' as const,
    personalityLabel: 'Kolleksioner',
  },
  {
    name: 'Sardor',
    personality: 'youth' as const,
    personalityLabel: 'Yosh haydovchi',
  },
  {
    name: 'Otabek',
    personality: 'bargainer' as const,
    personalityLabel: 'Savdolashuvchi',
  },
  {
    name: 'Malika',
    personality: 'fast' as const,
    personalityLabel: 'Tez bitim tarafdori',
  },
  {
    name: 'Kamron',
    personality: 'collector' as const,
    personalityLabel: 'Klassika ixlosmandi',
  },
];

export const ENGINE_PART_TEMPLATES = [
  {
    id: 'radiator',
    name: 'Radiator va sovutish',
    x: 49,
    y: 16,
    baseCost: 140,
    hint: 'Qizib ketishni oldini oladi',
  },
  {
    id: 'battery',
    name: 'Akkumulyator',
    x: 74,
    y: 25,
    baseCost: 110,
    hint: 'Bir kalitda o‘t oldiradi',
  },
  {
    id: 'spark',
    name: 'Shamlar (Svecha)',
    x: 49,
    y: 44,
    baseCost: 95,
    hint: 'Dvigatel ravon ishlashini ta’minlaydi',
  },
  {
    id: 'filter',
    name: 'Havo filtri',
    x: 27,
    y: 72,
    baseCost: 85,
    hint: 'Quvvatni oshiradi va sarfni kamaytiradi',
  },
  {
    id: 'belt',
    name: 'Generator va kamar',
    x: 68,
    y: 66,
    baseCost: 125,
    hint: 'Barqaror zaryad va silliq ovoz',
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'tools',
    name: 'Professional asboblar',
    description: 'Yuvish va zang tozalash cho‘tkasi kattalashadi hamda tezroq ishlaydi.',
    maxLevel: 4,
    costs: [0, 950, 2200, 4600],
    effectLabel: (lvl) => `+${(lvl - 1) * 35}% tozalash kuchi`,
  },
  {
    id: 'spray',
    name: 'Bo‘yoq kamerasi',
    description: 'Bo‘yoq sepish va polirovka sifatini oshiradi, mashinaga qo‘shimcha qadr qo‘shadi.',
    maxLevel: 4,
    costs: [0, 1200, 2800, 5400],
    effectLabel: (lvl) => `+${(lvl - 1) * 5}% yakuniy qiymat`,
  },
  {
    id: 'marketing',
    name: 'Reklama va shourum',
    description: 'Boy kolleksionerlar va ko‘proq pul to‘laydigan xaridorlar tez-tez keladi.',
    maxLevel: 4,
    costs: [0, 1100, 2600, 5200],
    effectLabel: (lvl) => `+${(lvl - 1) * 6}% taklif narxi`,
  },
  {
    id: 'haggle',
    name: 'Savdolashish mahorati',
    description: 'Bozorda arzonroq sotib olish va sotuvda xaridorlarning sabrini oshirish.',
    maxLevel: 4,
    costs: [0, 850, 1950, 4100],
    effectLabel: (lvl) => `+${(lvl - 1) * 4}% savdo ustunligi`,
  },
];

export function getPlayerRank(reputation: number): {
  title: string;
  tier: 1 | 2 | 3;
  nextThreshold: number | null;
} {
  if (reputation >= 420) {
    return { title: 'Afsonaviy Avto Diler', tier: 3, nextThreshold: null };
  }
  if (reputation >= 240) {
    return { title: 'Avto Baron', tier: 3, nextThreshold: 420 };
  }
  if (reputation >= 120) {
    return { title: 'Garaj Egasi', tier: 2, nextThreshold: 240 };
  }
  if (reputation >= 45) {
    return { title: 'Tajribali Usta', tier: 2, nextThreshold: 120 };
  }
  return { title: 'Yangi Shogird', tier: 1, nextThreshold: 45 };
}

export function getPaintColor(id: string): PaintColor {
  return PAINT_COLORS.find((c) => c.id === id) ?? PAINT_COLORS[0];
}

export function getRimStyle(id: string): RimStyle {
  return RIM_STYLES.find((r) => r.id === id) ?? RIM_STYLES[0];
}

export const DEFAULT_TUNING = {
  tint: 'none' as TintLevel,
  spoiler: 'none' as SpoilerType,
  headlights: 'standard' as HeadlightType,
  exhaust: 'stock' as ExhaustType,
};

export const TINT_OPTIONS: Array<{ id: TintLevel; name: string; cost: number; bonus: number }> = [
  { id: 'none', name: 'Oddiy oyna', cost: 0, bonus: 0 },
  { id: 'light', name: 'Yengil tonirovka', cost: 160, bonus: 280 },
  { id: 'dark', name: 'Qora sport', cost: 280, bonus: 480 },
];

export const SPOILER_OPTIONS: Array<{ id: SpoilerType; name: string; cost: number; bonus: number }> = [
  { id: 'none', name: 'Zavod ko‘rinish', cost: 0, bonus: 0 },
  { id: 'sport', name: 'Sport qanot', cost: 340, bonus: 590 },
];

export const HEADLIGHT_OPTIONS: Array<{ id: HeadlightType; name: string; cost: number; bonus: number }> = [
  { id: 'standard', name: 'Sariq galogen', cost: 0, bonus: 0 },
  { id: 'led', name: 'Oq LED', cost: 210, bonus: 360 },
  { id: 'xenon', name: 'Ko‘k Ksenon', cost: 320, bonus: 550 },
];

export const EXHAUST_OPTIONS: Array<{ id: ExhaustType; name: string; cost: number; bonus: number }> = [
  { id: 'stock', name: 'Oddiy truba', cost: 0, bonus: 0 },
  { id: 'chrome', name: 'Xrom glushitel', cost: 190, bonus: 320 },
  { id: 'dual', name: 'Ikkitalik sport', cost: 350, bonus: 610 },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'first_sale',
    title: 'Birinchi bitim',
    description: 'Istalgan mashinani sozlab xaridorga soting.',
    rewardCash: 450,
    rewardRep: 15,
    target: 1,
  },
  {
    id: 'first_tuning',
    title: 'Birinchi tyuning',
    description: 'Mashinaga tonirovka, spoyler, fara yoki glushitel o‘rnating.',
    rewardCash: 350,
    rewardRep: 10,
    target: 1,
  },
  {
    id: 'test_drive_pro',
    title: 'Dvigatel sinovi',
    description: 'Mashinani «Sinab ko‘rish» bo‘limida tekshiruvdan o‘tkazing.',
    rewardCash: 300,
    rewardRep: 12,
    target: 1,
  },
  {
    id: 'perfect_restoration',
    title: '100% ideal holat',
    description: 'Bitta mashinani kamida 95% holatgacha tiklab soting.',
    rewardCash: 900,
    rewardRep: 25,
    target: 1,
  },
  {
    id: 'master_flipper',
    title: '3 ta mashina soting',
    description: 'Ustaxona obro‘sini ko‘tarish uchun 3 ta muvaffaqiyatli bitim qiling.',
    rewardCash: 1400,
    rewardRep: 40,
    target: 3,
  },
  {
    id: 'haggle_king',
    title: 'Mohir savdogar',
    description: 'Bozorda savdolashib jami $300 yoki undan ko‘p tejang.',
    rewardCash: 650,
    rewardRep: 20,
    target: 300,
  },
];

export const VIP_PLATES: Array<{ code: string; label: string; cost: number; bonus: number }> = [
  { code: '', label: 'Oddiy raqam', cost: 0, bonus: 0 },
  { code: '01 · 101 AA', label: '01 · 101 AA', cost: 180, bonus: 320 },
  { code: '01 · 555 UX', label: '01 · 555 UX', cost: 340, bonus: 600 },
  { code: '01 · 777 UZ', label: '01 · 777 UZ', cost: 520, bonus: 920 },
  { code: '30 · 001 VIP', label: '30 · 001 VIP', cost: 680, bonus: 1180 },
];

export const MECHANIC_OUTFITS: Array<{
  id: 'navy' | 'amber' | 'crimson' | 'charcoal';
  label: string;
  swatch: string;
}> = [
  { id: 'navy', label: 'Aziz (Ko‘k)', swatch: '#1e3a5f' },
  { id: 'amber', label: 'Bekzod (Sariq)', swatch: '#ca8a04' },
  { id: 'crimson', label: 'Jasur (Qizil)', swatch: '#be123c' },
  { id: 'charcoal', label: 'Sardor (Qora)', swatch: '#272c35' },
];

export const DEFAULT_WEAPONS = {
  ram: 'none' as RamType,
  weapon: 'none' as WeaponType,
  armor: 'none' as ArmorType,
};

export const RAM_OPTIONS: Array<{
  id: RamType;
  name: string;
  description: string;
  cost: number;
  bonus: number;
  crushPower: number;
}> = [
  { id: 'none', name: 'Oddiy bamper', description: 'Asosiy bamper', cost: 0, bonus: 0, crushPower: 1 },
  { id: 'spikes', name: 'Tikanli bamper', description: 'Zombilarni osonroq urib o‘tadi', cost: 280, bonus: 460, crushPower: 1.65 },
  { id: 'plow', name: 'Og‘ir zirhli taran', description: 'To‘siq va mutanlarni yorib o‘tadi', cost: 640, bonus: 1050, crushPower: 2.5 },
];

export const WEAPON_OPTIONS: Array<{
  id: WeaponType;
  name: string;
  description: string;
  cost: number;
  bonus: number;
  fireRateMs: number;
  damage: number;
  range: number;
}> = [
  { id: 'none', name: 'Qurolsiz', description: 'Faqat bamper bilan urish', cost: 0, bonus: 0, fireRateMs: 0, damage: 0, range: 0 },
  { id: 'smg', name: 'Tom pulemyoti', description: 'Avto-otish, zombilarni sekinlashtiradi', cost: 420, bonus: 720, fireRateMs: 260, damage: 1.2, range: 430 },
  { id: 'minigun', name: 'Og‘ir Minigun', description: 'Juda tez o‘q otadi, to‘dani tozalaydi', cost: 920, bonus: 1550, fireRateMs: 115, damage: 1.6, range: 510 },
  { id: 'rocket', name: 'Raketa pushka', description: 'Portlovchi snaryadlar bilan yo‘lni ochadi', cost: 1650, bonus: 2700, fireRateMs: 560, damage: 6, range: 620 },
];

export const ARMOR_OPTIONS: Array<{
  id: ArmorType;
  name: string;
  description: string;
  cost: number;
  bonus: number;
  hpBonus: number;
}> = [
  { id: 'none', name: 'Zirhsiz', description: 'Oddiy kuzov chidamliligi', cost: 0, bonus: 0, hpBonus: 0 },
  { id: 'plates', name: 'Temir plastina', description: '+60 chidamlilik va himoya', cost: 320, bonus: 540, hpBonus: 60 },
  { id: 'heavy', name: 'Apokalipsis zirh', description: '+135 chidamlilik, og‘ir to‘qnashuvga dosh beradi', cost: 780, bonus: 1320, hpBonus: 135 },
];

export const APOC_UPGRADES: ApocUpgradeDef[] = [
  {
    id: 'fuel',
    name: 'Yoqilg‘i baki',
    description: 'Benzin ko‘proq ketadi va uzoqroq masofaga yurasiz.',
    maxLevel: 5,
    costs: [0, 260, 560, 1050, 1800],
    effectLabel: (lvl) => `${100 + (lvl - 1) * 45} litr`,
  },
  {
    id: 'apocEngine',
    name: 'Jangovar motor',
    description: 'Tepaliklarga tez chiqish va yuqori maksimal tezlik.',
    maxLevel: 5,
    costs: [0, 320, 680, 1250, 2100],
    effectLabel: (lvl) => `+${(lvl - 1) * 18}% quvvat`,
  },
  {
    id: 'nitro',
    name: 'Turbo / Nitro',
    description: 'Zombi to‘dalari va chuqurliklardan uchib o‘tish uchun.',
    maxLevel: 5,
    costs: [0, 290, 620, 1180, 1950],
    effectLabel: (lvl) => `${100 + (lvl - 1) * 35}% turbo`,
  },
  {
    id: 'suspension',
    name: 'Osma va g‘ildirak',
    description: 'Yumshoq sakrash, barqarorlik va yo‘lda yaxshi tishlash.',
    maxLevel: 5,
    costs: [0, 240, 520, 980, 1650],
    effectLabel: (lvl) => `+${(lvl - 1) * 16}% barqarorlik`,
  },
];

export const ZOMBIE_STAGES: ZombieStageDef[] = [
  {
    id: 1,
    name: '1. Tashlandiq trassa',
    subtitle: 'Quyosh botishida vayron yo‘ldan qochib chiqing',
    distanceMeters: 600,
    skyTop: '#1f1621',
    skyBottom: '#8c3d22',
    horizonColor: '#3c1e1d',
    groundColor: '#1a1715',
    groundTop: '#4e3f35',
    rewardBonus: 900,
    zombieDensity: 1.0,
  },
  {
    id: 2,
    name: '2. Zombi shahar',
    subtitle: 'To‘siqlar, portlovchi bochkalar va tez mutantlar',
    distanceMeters: 900,
    skyTop: '#141720',
    skyBottom: '#6a1f24',
    horizonColor: '#261419',
    groundColor: '#16171a',
    groundTop: '#3e4249',
    rewardBonus: 1750,
    zombieDensity: 1.4,
  },
  {
    id: 3,
    name: '3. Zavod va port',
    subtitle: 'Qutqaruv kemasiga yetib boring va omon qoling!',
    distanceMeters: 1200,
    skyTop: '#0d1915',
    skyBottom: '#2d593f',
    horizonColor: '#11261e',
    groundColor: '#141816',
    groundTop: '#3a4a40',
    rewardBonus: 3200,
    zombieDensity: 1.85,
  },
];



