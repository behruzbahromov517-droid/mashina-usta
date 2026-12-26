import { useEffect, useState } from 'react';
import { Download, RotateCcw, RotateCw, Smartphone, Volume2, VolumeX, ArrowRight, X } from 'lucide-react';
import { ASSETS, APOC_UPGRADES, QUESTS, UPGRADES, getPaintColor } from './data/catalog';
import type {
  ActiveTab,
  ApocUpgradeId,
  CarInstance,
  GameSaveState,
  GameScreen,
  SaleRecord,
  ToolId,
  UpgradeId,
} from './types/game';
import {
  createInitialState,
  formatMoney,
  generateMarketListings,
  getConditionBreakdown,
  loadSavedState,
  saveGameState,
} from './utils/economy';
import { sound } from './utils/sound';
import { CarVisual } from './components/CarVisual';
import { MechanicCharacter, type MechanicOutfitId } from './components/MechanicCharacter';
import { GarageView } from './components/GarageView';
import { MarketView } from './components/MarketView';
import { SellView } from './components/SellView';
import { ZombieEscapeView } from './components/ZombieEscapeView';
import { HistoryView, UpgradesView } from './components/HistoryAndUpgrades';

const TITLE_SHOWCASE_CAR: CarInstance = {
  uid: 'title_showcase',
  modelId: 'e30coupe',
  name: 'Bavaria E30 Kupe',
  bodyType: 'coupe',
  category: 'Sport kupe',
  tier: 2,
  year: 1990,
  mileage: 142000,
  sellerName: '',
  sellerStory: '',
  askingPrice: 0,
  boughtPrice: 0,
  investedCost: 0,
  baseRestoredValue: 14000,
  originalColorId: 'crimson',
  currentColorId: 'crimson',
  targetPaintColorId: 'crimson',
  rimStyle: 'gold',
  washProgress: 100,
  rustProgress: 100,
  paintProgress: 100,
  polishProgress: 100,
  dents: [],
  engineParts: [
    { id: 'r', name: '', x: 0, y: 0, cost: 0, condition: 100, fixed: true, hint: '' },
  ],
  tires: [
    { id: 'rear', label: '', replaced: true, cost: 0 },
    { id: 'front', label: '', replaced: true, cost: 0 },
  ],
  initialDirt: 0,
  initialRust: 0,
  hasCustomPaint: true,
  listedPrice: null,
  daysInGarage: 0,
};

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'warning' | 'info';
}

export default function App() {
  const [hasSavedGame] = useState<boolean>(() => Boolean(loadSavedState()));
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [state, setState] = useState<GameSaveState>(() => loadSavedState() ?? createInitialState());
  const [tab, setTab] = useState<ActiveTab>(() =>
    state.activeCar ? 'GARAGE' : 'MARKET',
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [forcedLandscape, setForcedLandscape] = useState(false);
  const [showPortraitBanner, setShowPortraitBanner] = useState(false);
  const [garageInitialTool, setGarageInitialTool] = useState<ToolId | undefined>(undefined);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleDownloadZip = async () => {
    if (downloadingZip) return;
    sound.playClick();
    setDownloadingZip(true);
    try {
      const res = await fetch('/ustaxona-tuliq-oyin.zip?v=2', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = await res.arrayBuffer();
      const head = new Uint8Array(buffer.slice(0, 4));
      const isValidZip =
        head.length === 4 &&
        head[0] === 0x50 &&
        head[1] === 0x4b &&
        (head[2] === 0x03 || head[2] === 0x05);
      if (!isValidZip) {
        throw new Error('ZIP format noto‘g‘ri qaytdi');
      }
      const blob = new Blob([buffer], { type: 'application/zip' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'ustaxona-tuliq-oyin.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      notify('ZIP fayl tekshirildi va yuklab olindi!', 'success');
    } catch {
      notify('Yuklashda xato bo‘ldi — qayta urinib ko‘ring.', 'warning');
    } finally {
      setDownloadingZip(false);
    }
  };

  // Detect small portrait phones to offer a quick landscape rotate button
  useEffect(() => {
    const check = () => {
      const isPortrait = window.innerHeight > window.innerWidth;
      const isSmall = window.innerWidth < 720;
      setShowPortraitBanner(isPortrait && isSmall && !forcedLandscape);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, [forcedLandscape]);

  // Toggle real orientation lock + fullscreen on mobile, with CSS 90° fallback
  const handleToggleRotate = async () => {
    sound.playClick();
    if (forcedLandscape) {
      setForcedLandscape(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
        const ori = window.screen.orientation as unknown as { unlock?: () => void };
        ori?.unlock?.();
      } catch {
        // Ignore browser restrictions
      }
      return;
    }

    let lockedRealLandscape = false;
    try {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen && !document.fullscreenElement) {
        await docEl.requestFullscreen();
      }
      const ori = window.screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
      if (ori?.lock) {
        await ori.lock('landscape');
        lockedRealLandscape = true;
      }
    } catch {
      // Fall back to CSS rotated landscape shell
    }

    if (!lockedRealLandscape) {
      setForcedLandscape(true);
      notify('Ekran gorizontal rejimga burildi! Chiqish uchun yana bosing.', 'info');
    } else {
      notify('Gorizontal rejim yoqildi.', 'success');
    }
  };

  // Persist save state automatically
  useEffect(() => {
    saveGameState(state);
    sound.setMuted(state.muted);
  }, [state]);

  const notify = (text: string, tone: 'success' | 'warning' | 'info' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const handleBuyCar = (car: CarInstance, agreedPrice: number, savedAmount = 0) => {
    if (state.activeCar) {
      notify('Avval garajdagi mashinani soting.', 'warning');
      return;
    }
    if (state.cash < agreedPrice) {
      notify('Mablag‘ yetarli emas.', 'warning');
      return;
    }
    sound.playCash();
    const purchased: CarInstance = {
      ...car,
      boughtPrice: agreedPrice,
      investedCost: 0,
      daysInGarage: 0,
    };
    setState((prev) => ({
      ...prev,
      cash: prev.cash - agreedPrice,
      activeCar: purchased,
      haggleSavedTotal: (prev.haggleSavedTotal ?? 0) + savedAmount,
      marketListings: prev.marketListings.filter((m) => m.uid !== car.uid),
    }));
    setTab('GARAGE');
    notify(
      savedAmount > 0
        ? `${car.name} olindi! Savdolashib ${formatMoney(savedAmount)} tejadingiz.`
        : `${car.name} garajga olib kelindi — ${formatMoney(agreedPrice)}!`,
      'success',
    );
  };

  const handleSpendCash = (amount: number): boolean => {
    if (state.cash < amount) return false;
    setState((prev) => ({ ...prev, cash: prev.cash - amount }));
    return true;
  };

  const handleUpdateCar = (updater: (prev: CarInstance) => CarInstance) => {
    setState((prev) => {
      if (!prev.activeCar) return prev;
      return { ...prev, activeCar: updater(prev.activeCar) };
    });
  };

  const handleRefreshMarket = () => {
    const cost = 120;
    if (state.cash < cost) {
      notify(`Bozorni yangilash uchun ${formatMoney(cost)} kerak.`, 'warning');
      return;
    }
    setState((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      day: prev.day + 1,
      marketListings: generateMarketListings(prev.reputation),
    }));
    notify('Bozorga yangi eski mashinalar olib kelindi.', 'info');
  };

  const handleCompleteSale = (soldPrice: number, buyerName: string) => {
    const car = state.activeCar!;
    const bd = getConditionBreakdown(car);
    const totalIn = car.boughtPrice + car.investedCost;
    const profit = soldPrice - totalIn;
    const repGain = Math.max(8, Math.round(bd.overall * 0.25 + Math.max(0, profit) / 320));
    const paintHex = getPaintColor(car.currentColorId).hex;

    const record: SaleRecord = {
      id: `sale_${Date.now()}`,
      carName: car.name,
      year: car.year,
      category: car.category,
      bodyType: car.bodyType,
      colorHex: paintHex,
      boughtPrice: car.boughtPrice,
      investedCost: car.investedCost,
      soldPrice,
      profit,
      conditionPct: bd.overall,
      buyerName,
      day: state.day,
    };

    const nextRep = state.reputation + repGain;
    setState((prev) => ({
      ...prev,
      cash: prev.cash + soldPrice,
      day: prev.day + 1,
      reputation: nextRep,
      totalProfit: prev.totalProfit + profit,
      carsSold: prev.carsSold + 1,
      bestFlipProfit: Math.max(prev.bestFlipProfit, profit),
      perfectCarsRestored:
        (prev.perfectCarsRestored ?? 0) + (bd.overall >= 95 ? 1 : 0),
      activeCar: null,
      history: [record, ...prev.history],
      marketListings: generateMarketListings(nextRep),
    }));

    return {
      carName: car.name,
      year: car.year,
      boughtPrice: car.boughtPrice,
      investedCost: car.investedCost,
      soldPrice,
      profit,
      buyerName,
      repGain,
    };
  };

  const handleTuningInstalled = () => {
    setState((prev) => ({
      ...prev,
      tuningInstalledCount: (prev.tuningInstalledCount ?? 0) + 1,
    }));
  };

  const handleTestDriveComplete = () => {
    setState((prev) => ({
      ...prev,
      testDrivesDone: (prev.testDrivesDone ?? 0) + 1,
    }));
  };

  const handleClaimQuest = (questId: string) => {
    const q = QUESTS.find((item) => item.id === questId);
    if (!q) return;
    if ((state.claimedQuests ?? []).includes(questId)) return;
    sound.playCash();
    setState((prev) => ({
      ...prev,
      cash: prev.cash + q.rewardCash,
      reputation: prev.reputation + q.rewardRep,
      claimedQuests: [...(prev.claimedQuests ?? []), questId],
    }));
    notify(`Bonus olindi: +${formatMoney(q.rewardCash)} va +${q.rewardRep} obro‘!`, 'success');
  };

  const handleBuyUpgrade = (id: UpgradeId) => {
    const def = UPGRADES.find((u) => u.id === id)!;
    const current = state.upgrades[id];
    if (current >= def.maxLevel) return;
    const cost = def.costs[current];
    if (state.cash < cost) {
      sound.playError();
      notify(`Yangilash uchun ${formatMoney(cost)} kerak.`, 'warning');
      return;
    }
    sound.playStepComplete();
    setState((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      upgrades: {
        ...prev.upgrades,
        [id]: current + 1,
      },
    }));
    notify(`${def.name} — Daraja ${current + 1} ga ko‘tarildi!`, 'success');
  };

  const handleBuyApocUpgrade = (id: ApocUpgradeId) => {
    const def = APOC_UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const apoc = state.apocUpgrades ?? { fuel: 1, apocEngine: 1, nitro: 1, suspension: 1 };
    const current = apoc[id] ?? 1;
    if (current >= def.maxLevel) return;
    const cost = def.costs[current];
    if (state.cash < cost) {
      sound.playError();
      notify(`Yangilash uchun ${formatMoney(cost)} kerak.`, 'warning');
      return;
    }
    sound.playStepComplete();
    setState((prev) => ({
      ...prev,
      cash: prev.cash - cost,
      apocUpgrades: {
        ...(prev.apocUpgrades ?? { fuel: 1, apocEngine: 1, nitro: 1, suspension: 1 }),
        [id]: current + 1,
      },
    }));
    notify(`${def.name} — Daraja ${current + 1} ga o‘tdi!`, 'success');
  };

  const handleFinishZombieRun = (result: {
    stageId: number;
    distanceMeters: number;
    kills: number;
    earnedCash: number;
    cleared: boolean;
  }) => {
    setState((prev) => {
      const prevCleared = prev.zombieStagesCleared ?? [];
      const nextCleared =
        result.cleared && !prevCleared.includes(result.stageId)
          ? [...prevCleared, result.stageId]
          : prevCleared;
      return {
        ...prev,
        cash: prev.cash + result.earnedCash,
        totalProfit: prev.totalProfit + result.earnedCash,
        reputation: prev.reputation + (result.cleared ? 20 : Math.min(8, Math.floor(result.kills / 3))),
        zombiesKilled: (prev.zombiesKilled ?? 0) + result.kills,
        zombieBestDistance: Math.max(prev.zombieBestDistance ?? 0, result.distanceMeters),
        zombieStagesCleared: nextCleared,
      };
    });
    notify(
      result.cleared
        ? `Evakuatsiya! +${formatMoney(result.earnedCash)} mukofot qo‘shildi.`
        : `Poyga yakunlandi: +${formatMoney(result.earnedCash)} ishlandi.`,
      'success',
    );
  };

  const handleResetGame = () => {
    sound.playClick();
    const fresh = createInitialState();
    setState(fresh);
    setTab('MARKET');
    setConfirmResetOpen(false);
    notify('O‘yin qaytadan boshlandi.', 'info');
  };

  // TITLE SCREEN
  if (screen === 'TITLE_MENU') {
    return (
      <div className={`${forcedLandscape ? 'forced-landscape-shell' : 'relative min-h-screen'} flex flex-col justify-between overflow-hidden bg-[#0b0d11]`}>
        <img
          src={ASSETS.garageBg}
          alt="Ustaxona"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090b0f]/95 via-[#090b0f]/75 to-[#090b0f]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f] via-transparent to-[#090b0f]/55" />

        {/* Subtle Top Title Bar */}
        <header className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-6 flex items-center justify-between gap-8">
          <div className="font-display text-2xl font-bold tracking-wide text-white whitespace-nowrap shrink-0">
            USTAXONA
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleRotate}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#e5e7eb] hover:text-white rounded-lg border border-white/15 bg-[#14181f]/80 transition-colors whitespace-nowrap min-h-[38px]"
              aria-label="Telefon ekranini burish"
            >
              <RotateCw className="w-3.5 h-3.5 text-amber-400" />
              {forcedLandscape ? 'Oddiy' : 'Gorizontal'}
            </button>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, muted: !prev.muted }))}
              className="p-2 text-[#cbd5e1] hover:text-white rounded-lg border border-white/10 bg-[#14181f]/70 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label={state.muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
            >
              {state.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Hero Split */}
        <main className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6 animate-soft-in">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[0.98] tracking-tight text-balance">
              Eski mashina oling.{' '}
              <span className="text-amber-400">Mukammal sozlang.</span> Foyda bilan soting.
            </h1>
            <p className="text-base sm:text-lg text-[#cbd5e1] leading-relaxed max-w-xl">
              Bozordan arzon loyiha mashinasini savdolashib sotib oling. Yuvish, zang tozalash, kuzovni tekislash, dvigatelni ta’mirlash va yangi bo‘yoq sepish — hammasi o‘z qo‘lingizda.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setTab(state.activeCar ? 'GARAGE' : 'MARKET');
                  setScreen('PLAYING');
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-base font-semibold transition-colors whitespace-nowrap"
              >
                {hasSavedGame && (state.carsSold > 0 || state.activeCar)
                  ? 'Davom ettirish'
                  : 'O‘yinni boshlash'}
                <ArrowRight className="w-5 h-5" />
              </button>
              {hasSavedGame && (state.carsSold > 0 || state.activeCar) && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    const fresh = createInitialState();
                    setState(fresh);
                    setTab('MARKET');
                    setScreen('PLAYING');
                  }}
                  className="px-6 py-3.5 rounded-lg bg-[#14181f]/85 hover:bg-[#1d232d] border border-white/15 text-sm font-medium text-white transition-colors whitespace-nowrap"
                >
                  Yangi o‘yin
                </button>
              )}
              <button
                type="button"
                disabled={downloadingZip}
                onClick={handleDownloadZip}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#14181f]/85 hover:bg-[#1d232d] border border-white/15 text-sm font-medium text-[#e5e7eb] hover:text-white transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-4 h-4 text-amber-400" />
                {downloadingZip ? 'Tekshirilmoqda...' : 'ZIP yuklab olish'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[680px]">
              <CarVisual
                car={TITLE_SHOWCASE_CAR}
                lightsOn
                showShineSweep
                className="w-full h-auto drop-shadow-[0_32px_40px_rgba(0,0,0,0.85)]"
              />
              <MechanicCharacter
                xPct={18}
                facing="right"
                activeTool="wash"
                isWorking={false}
                isWalking={false}
                outfit={state.mechanicOutfit ?? 'navy'}
                pose="proud"
                speech="Yuvib, sozlab beraman!"
              />
            </div>
          </div>
        </main>

        {/* Bottom 3-Step Gameplay Loop Strip */}
        <footer className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-6 border-t border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <div className="font-display text-lg font-bold text-white">01. Bozordan arzon oling</div>
              <p className="text-[#9ca3af] mt-0.5">
                Eski mashinalarni ko‘rib chiqing va sotuvchi bilan savdolashing.
              </p>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-white">02. Garajda tiklang</div>
              <p className="text-[#9ca3af] mt-0.5">
                Yuving, zangni tozalang, bolg‘a bilan tekislang, motor va rangini yangilang.
              </p>
            </div>
            <div>
              <div className="font-display text-lg font-bold text-white">03. Qimmatga soting</div>
              <p className="text-[#9ca3af] mt-0.5">
                Xaridorlar bilan kelishing va ustaxonangizni yanada kengaytiring.
              </p>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  const unclaimedQuestCount = QUESTS.filter((q) => {
    if ((state.claimedQuests ?? []).includes(q.id)) return false;
    let progress = 0;
    if (q.id === 'first_sale' || q.id === 'master_flipper') progress = state.carsSold;
    if (q.id === 'first_tuning') progress = state.tuningInstalledCount ?? 0;
    if (q.id === 'test_drive_pro') progress = state.testDrivesDone ?? 0;
    if (q.id === 'perfect_restoration') progress = state.perfectCarsRestored ?? 0;
    if (q.id === 'haggle_king') progress = state.haggleSavedTotal ?? 0;
    return progress >= q.target;
  }).length;

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'MARKET', label: 'Bozor' },
    { id: 'GARAGE', label: 'Garaj' },
    { id: 'ZOMBIE', label: 'Zombi' },
    { id: 'SELL', label: 'Sotuv' },
    { id: 'UPGRADES', label: unclaimedQuestCount > 0 ? `Jihozlar (${unclaimedQuestCount})` : 'Jihozlar' },
    { id: 'HISTORY', label: 'Tarix' },
  ];

  return (
    <div className={`${forcedLandscape ? 'forced-landscape-shell' : 'min-h-screen'} bg-[#0e1115] text-[#f4f4f6] flex flex-col safe-b`}>
      {/* Portrait Phone Rotate Suggestion Banner */}
      {showPortraitBanner && (
        <div className="sm:hidden bg-amber-500/15 border-b border-amber-500/30 px-3 py-2 flex items-center justify-between gap-2 text-xs text-amber-100">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-amber-400 rotate-90 shrink-0" />
            <span className="truncate">Qulayroq o‘ynash uchun ekranni burishingiz mumkin</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleRotate}
              className="px-2.5 py-1 rounded bg-amber-500 text-[#111418] font-semibold whitespace-nowrap"
            >
              Burish
            </button>
            <button
              type="button"
              onClick={() => setShowPortraitBanner(false)}
              className="p-1 text-amber-200 hover:text-white"
              aria-label="Yopish"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-[64px] sm:h-[72px] landscape-header bg-[#111419]/95 backdrop-blur-md border-b border-white/10 safe-x sm:px-6 lg:px-8">
        <div className="max-w-[1440px] h-full mx-auto flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setScreen('TITLE_MENU');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors"
          >
            USTAXONA
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="flex items-center gap-3 sm:gap-7 overflow-x-auto no-scrollbar"
            aria-label="Asosiy bo‘limlar"
          >
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    if (item.id === 'GARAGE') setGarageInitialTool(undefined);
                    setTab(item.id);
                  }}
                  className={`relative py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-amber-400' : 'text-[#a3acb9] hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-amber-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Cash Balance + rotate, mute & reset controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="text-right">
              <div className="font-mono tabular-nums text-sm sm:text-lg font-semibold text-white leading-none">
                {formatMoney(state.cash)}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#9ca3af] font-mono tabular-nums leading-tight hidden sm:block">
                Kun {state.day}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleRotate}
              className={`p-2 rounded-md transition-colors ${
                forcedLandscape
                  ? 'bg-amber-500 text-[#111418]'
                  : 'text-[#a3acb9] hover:text-white hover:bg-white/5'
              }`}
              aria-label="Telefon ekranini burish"
              title="Gorizontal rejim"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, muted: !prev.muted }))}
              className="p-2 text-[#a3acb9] hover:text-white rounded-md hover:bg-white/5 transition-colors"
              aria-label={state.muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
            >
              {state.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setConfirmResetOpen(true);
              }}
              className="p-2 text-[#a3acb9] hover:text-white rounded-md hover:bg-white/5 transition-colors"
              aria-label="O‘yinni qayta boshlash"
              title="O‘yinni qayta boshlash"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Active Tab Surface */}
      <main className="flex-1">
        {tab === 'MARKET' && (
          <MarketView
            listings={state.marketListings}
            cash={state.cash}
            reputation={state.reputation}
            hasActiveCar={Boolean(state.activeCar)}
            upgrades={state.upgrades}
            onBuyCar={handleBuyCar}
            onRefreshMarket={handleRefreshMarket}
            onNotify={notify}
          />
        )}

        {tab === 'GARAGE' && (
          <GarageView
            car={state.activeCar}
            cash={state.cash}
            upgrades={state.upgrades}
            mechanicOutfit={state.mechanicOutfit ?? 'navy'}
            initialTool={garageInitialTool}
            onChangeOutfit={(outfit: MechanicOutfitId) =>
              setState((prev) => ({ ...prev, mechanicOutfit: outfit }))
            }
            onUpdateCar={handleUpdateCar}
            onSpendCash={handleSpendCash}
            onTuningInstalled={handleTuningInstalled}
            onTestDriveComplete={handleTestDriveComplete}
            onGoToMarket={() => setTab('MARKET')}
            onGoToSell={() => setTab('SELL')}
            onGoToZombie={() => setTab('ZOMBIE')}
            onNotify={notify}
          />
        )}

        {tab === 'ZOMBIE' && (
          <ZombieEscapeView
            activeCar={state.activeCar}
            cash={state.cash}
            apocUpgrades={state.apocUpgrades ?? { fuel: 1, apocEngine: 1, nitro: 1, suspension: 1 }}
            zombiesKilledTotal={state.zombiesKilled ?? 0}
            bestDistance={state.zombieBestDistance ?? 0}
            stagesCleared={state.zombieStagesCleared ?? []}
            onBuyApocUpgrade={handleBuyApocUpgrade}
            onFinishRun={handleFinishZombieRun}
            onGoToGarageWeapons={() => {
              setGarageInitialTool('weapons');
              setTab('GARAGE');
            }}
            onNotify={notify}
          />
        )}

        {tab === 'SELL' && (
          <SellView
            car={state.activeCar}
            upgrades={state.upgrades}
            mechanicOutfit={state.mechanicOutfit ?? 'navy'}
            onCompleteSale={handleCompleteSale}
            onGoToGarage={() => setTab('GARAGE')}
            onGoToMarket={() => setTab('MARKET')}
            onNotify={notify}
          />
        )}

        {tab === 'UPGRADES' && (
          <UpgradesView
            cash={state.cash}
            reputation={state.reputation}
            upgrades={state.upgrades}
            state={state}
            onBuyUpgrade={handleBuyUpgrade}
            onClaimQuest={handleClaimQuest}
          />
        )}

        {tab === 'HISTORY' && (
          <HistoryView
            history={state.history}
            totalProfit={state.totalProfit}
            carsSold={state.carsSold}
            bestFlipProfit={state.bestFlipProfit}
            onGoToMarket={() => setTab('MARKET')}
          />
        )}
      </main>

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#14181f] border border-white/15 rounded-xl p-6 animate-soft-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              O‘yinni qayta boshlaysizmi?
            </h2>
            <p className="text-sm text-[#9ca3af] mb-6">
              Hozirgi pulingiz, garajdagi mashina va savdo tarixi tozalanadi.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetGame}
                className="flex-1 py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors"
              >
                Ha, qayta boshlash
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="py-2.5 px-4 rounded-lg bg-[#1d232d] hover:bg-[#272f3c] text-white text-sm font-medium transition-colors"
              >
                Bekor qilish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-2.5 rounded-lg border text-sm font-medium shadow-xl animate-soft-in ${
                t.tone === 'success'
                  ? 'bg-[#10261d] border-emerald-500/45 text-emerald-100'
                  : t.tone === 'warning'
                    ? 'bg-[#2a1a10] border-amber-500/45 text-amber-100'
                    : 'bg-[#14181f] border-white/15 text-white'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
