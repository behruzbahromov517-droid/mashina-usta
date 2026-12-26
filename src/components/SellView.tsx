import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  MessageSquare,
  Store,
  UserRound,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/catalog';
import type { BuyerOffer, CarInstance, UpgradeId } from '../types/game';
import {
  estimateCarValue,
  evaluateCounterOffer,
  formatMoney,
  generateBuyerOffer,
  getConditionBreakdown,
} from '../utils/economy';
import { sound } from '../utils/sound';
import { CarVisual } from './CarVisual';
import { MechanicCharacter, type MechanicOutfitId } from './MechanicCharacter';

interface SaleReceipt {
  carName: string;
  year: number;
  boughtPrice: number;
  investedCost: number;
  soldPrice: number;
  profit: number;
  buyerName: string;
  repGain: number;
}

interface SellViewProps {
  car: CarInstance | null;
  upgrades: Record<UpgradeId, number>;
  mechanicOutfit: MechanicOutfitId;
  onCompleteSale: (soldPrice: number, buyerName: string) => SaleReceipt;
  onGoToGarage: () => void;
  onGoToMarket: () => void;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'info') => void;
}

export function SellView({
  car,
  upgrades,
  mechanicOutfit,
  onCompleteSale,
  onGoToGarage,
  onGoToMarket,
  onNotify,
}: SellViewProps) {
  const [receipt, setReceipt] = useState<SaleReceipt | null>(null);
  const [askingPrice, setAskingPrice] = useState<number>(() =>
    car ? Math.round((estimateCarValue(car, upgrades) * 1.08) / 50) * 50 : 0,
  );
  const [buyer, setBuyer] = useState<BuyerOffer | null>(null);
  const [counterPrice, setCounterPrice] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showBefore, setShowBefore] = useState(false);

  if (receipt) {
    return (
      <div className="relative min-h-[calc(100vh-73px)] flex items-center justify-center p-6 overflow-hidden">
        <img
          src={ASSETS.showroomBg}
          alt="Shourum"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d11] via-[#0b0d11]/70 to-[#0b0d11]/55" />
        <div className="relative z-10 w-full max-w-md bg-[#14181f]/95 border border-emerald-500/35 rounded-xl p-8 text-center animate-soft-in">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
            <Check className="w-7 h-7 text-emerald-400" />
          </div>
          <div className="text-xs font-medium text-emerald-400 mb-1">
            Bitim muvaffaqiyatli yakunlandi
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-1">
            {receipt.carName} sotildi!
          </h2>
          <p className="text-sm text-[#9ca3af] mb-6">
            Xaridor: {receipt.buyerName} · +{receipt.repGain} obro‘
          </p>

          <div className="space-y-2.5 text-sm border-y border-white/10 py-4 mb-6 text-left">
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Sotib olingan narx</span>
              <span className="font-mono tabular-nums text-white">{formatMoney(receipt.boughtPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Ta’mir xarajati</span>
              <span className="font-mono tabular-nums text-white">{formatMoney(receipt.investedCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Sotuv narxi</span>
              <span className="font-mono tabular-nums text-amber-400 font-semibold">
                {formatMoney(receipt.soldPrice)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/10 text-base">
              <span className="font-semibold text-white">Sof foyda</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  receipt.profit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {receipt.profit >= 0 ? '+' : ''}
                {formatMoney(receipt.profit)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setReceipt(null);
              onGoToMarket();
            }}
            className="w-full py-3 px-6 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] font-semibold transition-colors whitespace-nowrap"
          >
            Keyingi mashina olish
          </button>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="relative min-h-[calc(100vh-73px)] flex items-center justify-center p-6 overflow-hidden">
        <img
          src={ASSETS.showroomBg}
          alt="Shourum"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1115] via-[#0e1115]/75 to-[#0e1115]/55" />
        <div className="relative z-10 max-w-md text-center px-8 py-12 bg-[#14181f]/90 border border-white/10 rounded-xl">
          <Store className="w-10 h-10 text-amber-400 mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-white mb-2">
            Sotish uchun mashina yo‘q
          </h2>
          <p className="text-sm text-[#9ca3af] mb-6">
            Avval bozordan eski mashina sotib oling va garajda sozlab chiqing.
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onGoToMarket();
            }}
            className="px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold transition-colors"
          >
            Bozorga o‘tish
          </button>
        </div>
      </div>
    );
  }

  const bd = getConditionBreakdown(car);
  const marketVal = estimateCarValue(car, upgrades);
  const totalIn = car.boughtPrice + car.investedCost;
  const minAsk = Math.round((marketVal * 0.75) / 50) * 50;
  const maxAsk = Math.round((marketVal * 1.45) / 50) * 50;
  const effectiveAsk = askingPrice >= minAsk && askingPrice <= maxAsk ? askingPrice : Math.round((marketVal * 1.08) / 50) * 50;

  const priceZone =
    effectiveAsk <= marketVal * 0.98
      ? { label: 'Tez sotiladi', color: 'text-emerald-400' }
      : effectiveAsk <= marketVal * 1.15
        ? { label: 'Optimal narx', color: 'text-amber-400' }
        : { label: 'Qimmat (xaridorlar savdolashadi)', color: 'text-orange-400' };

  const inviteBuyer = () => {
    sound.playClick();
    const next = generateBuyerOffer(car, effectiveAsk, upgrades);
    setBuyer(next);
    setCounterPrice(Math.min(effectiveAsk, Math.round(((next.offerPrice + effectiveAsk) / 2) / 25) * 25));
    setFeedback(null);
  };

  const handleAccept = () => {
    if (!buyer) return;
    sound.playCash();
    const r = onCompleteSale(buyer.offerPrice, buyer.name);
    setReceipt(r);
    setBuyer(null);
  };

  const handleCounter = () => {
    if (!buyer) return;
    const res = evaluateCounterOffer(buyer, counterPrice, upgrades.haggle);
    if (res.status === 'accepted') {
      sound.playCash();
      const r = onCompleteSale(counterPrice, buyer.name);
      setReceipt(r);
      setBuyer(null);
    } else if (res.status === 'counter' && res.newBuyer) {
      sound.playClick();
      setBuyer(res.newBuyer);
      setCounterPrice(
        Math.round(((res.newBuyer.offerPrice + counterPrice) / 2) / 25) * 25,
      );
      setFeedback(res.message);
    } else {
      sound.playError();
      setFeedback(res.message);
      setBuyer(null);
      onNotify('Xaridor ketib qoldi. Boshqa xaridor chaqiring!', 'warning');
    }
  };

  const handleDecline = () => {
    sound.playClick();
    setBuyer(null);
    setFeedback('Xaridor rad etildi. Yangi taklif kuting.');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 7-8 COLS: Spotlight Showroom Stage */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xs text-[#9ca3af]">
                Shourum · {car.category} · {car.year}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                {car.name}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onGoToGarage();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Garajga qaytish
            </button>
          </div>

          <div className="relative w-full aspect-[16/9] min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-white/10 bg-[#0b0d11]">
            <img
              src={ASSETS.showroomBg}
              alt="Shourum podium"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f]/75 via-transparent to-[#090b0f]/35" />

            <div className="absolute inset-0 flex items-end justify-center pb-[7%] px-4">
              <div className="relative w-full max-w-[720px]">
                <CarVisual
                  car={car}
                  showBeforeMode={showBefore}
                  lightsOn={!showBefore && bd.overall >= 80}
                  showShineSweep={!showBefore && bd.polish >= 70}
                  className="w-full h-auto drop-shadow-[0_28px_36px_rgba(0,0,0,0.8)]"
                />
                {car.plateCode && !showBefore && (
                  <div className="absolute bottom-[3%] right-[14%] px-2 py-0.5 rounded bg-white text-[#111418] border-2 border-[#1f2937] font-mono text-[10px] sm:text-xs font-bold tracking-wider shadow pointer-events-none">
                    {car.plateCode}
                  </div>
                )}
              </div>
              {!showBefore && (
                <MechanicCharacter
                  xPct={15}
                  facing="right"
                  activeTool="polish"
                  isWorking={false}
                  isWalking={false}
                  outfit={mechanicOutfit}
                  pose="proud"
                  speech={buyer ? 'Yaxshi narx bering, aka!' : 'Tayyor mashina!'}
                />
              )}
            </div>

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 text-xs text-[#e5e7eb]">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowBefore((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
                  showBefore
                    ? 'bg-amber-500 border-amber-400 text-[#111418] font-semibold'
                    : 'bg-black/65 border-white/15 text-white hover:bg-black/80'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                {showBefore ? 'Keyin (Hozirgi)' : 'Oldin'}
              </button>
              <span className="bg-black/60 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-md font-mono tabular-nums">
                Bozor qiymati: <strong className="text-white">{formatMoney(marketVal)}</strong>
              </span>
            </div>
          </div>

          {/* Asking price guide strip */}
          <div className="p-5 rounded-xl bg-[#14181f] border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Sotuv narxini belgilang</h2>
                <p className={`text-xs ${priceZone.color}`}>{priceZone.label}</p>
              </div>
              <div className="font-mono tabular-nums text-2xl font-semibold text-amber-400">
                {formatMoney(effectiveAsk)}
              </div>
            </div>
            <input
              type="range"
              min={minAsk}
              max={maxAsk}
              step={50}
              value={effectiveAsk}
              onChange={(e) => setAskingPrice(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#9ca3af] mt-1">
              <span>{formatMoney(minAsk)}</span>
              <span>Tavsiya: {formatMoney(marketVal)}</span>
              <span>{formatMoney(maxAsk)}</span>
            </div>
          </div>
        </div>

        {/* RIGHT 4-5 COLS: Buyer Desk */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 bg-[#14181f] border border-white/10 rounded-xl p-5">
          <div className="space-y-2 pb-4 border-b border-white/10 text-sm">
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              Xaridorlar bilan savdo
            </h2>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Jami xarajatingiz</span>
              <span className="font-mono tabular-nums text-white">{formatMoney(totalIn)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Belgilangan narxda foyda</span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  effectiveAsk - totalIn >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {effectiveAsk - totalIn >= 0 ? '+' : ''}
                {formatMoney(effectiveAsk - totalIn)}
              </span>
            </div>
          </div>

          {feedback && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#1b2029] border border-white/10 text-xs text-[#e5e7eb]">
              {feedback}
            </div>
          )}

          {buyer ? (
            <div className="space-y-4 animate-soft-in">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
                  <UserRound className="w-5 h-5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-base font-semibold text-white">{buyer.name}</div>
                  <div className="text-xs text-[#9ca3af]">
                    {buyer.personalityLabel} · Sabri: {buyer.patience}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0e1115] border border-white/10 text-sm text-[#e5e7eb] flex items-start gap-2.5">
                <MessageSquare className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <span>«{buyer.comment}»</span>
              </div>

              <div className="flex items-baseline justify-between py-2 border-y border-white/10">
                <span className="text-sm text-[#9ca3af]">Taklif narxi</span>
                <div className="text-right">
                  <div className="font-mono tabular-nums text-2xl font-bold text-white">
                    {formatMoney(buyer.offerPrice)}
                  </div>
                  <div
                    className={`text-xs font-mono tabular-nums ${
                      buyer.offerPrice - totalIn >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    Foyda: {buyer.offerPrice - totalIn >= 0 ? '+' : ''}
                    {formatMoney(buyer.offerPrice - totalIn)}
                  </div>
                </div>
              </div>

              {/* Counter offer slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#9ca3af]">Qarshi narx aytish</span>
                  <span className="font-mono tabular-nums text-amber-400 font-semibold">
                    {formatMoney(counterPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={buyer.offerPrice}
                  max={Math.max(buyer.offerPrice + 100, Math.round((effectiveAsk * 1.1) / 25) * 25)}
                  step={25}
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleAccept}
                  className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Qabul qilish ({formatMoney(buyer.offerPrice)})
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCounter}
                    className="py-2.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Qarshi narx
                  </button>
                  <button
                    type="button"
                    onClick={handleDecline}
                    className="py-2.5 px-3 rounded-lg bg-[#1d232d] hover:bg-[#272f3c] border border-white/10 text-xs font-medium text-[#e5e7eb] inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" />
                    Rad etish
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Mashina shourumda tayyor turibdi. E’lonni faollashtirib birinchi xaridor taklifini oling.
              </p>
              <button
                type="button"
                onClick={inviteBuyer}
                className="w-full py-3 px-5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Xaridor chaqirish
              </button>
            </div>
          )}

          {bd.overall < 70 && (
            <p className="text-xs text-[#9ca3af] pt-2 border-t border-white/10">
              Maslahat: mashinani garajda ko‘proq tiklasangiz, xaridorlar ancha yuqori narx taklif qiladi.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
