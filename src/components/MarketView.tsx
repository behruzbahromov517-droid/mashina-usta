import { useState } from 'react';
import { RefreshCw, Handshake, ShoppingBag, X } from 'lucide-react';
import { ASSETS, getPlayerRank } from '../data/catalog';
import type { CarInstance, UpgradeId } from '../types/game';
import {
  formatKm,
  formatMoney,
  getConditionBreakdown,
} from '../utils/economy';
import { sound } from '../utils/sound';
import { CarVisual } from './CarVisual';

interface MarketViewProps {
  listings: CarInstance[];
  cash: number;
  reputation: number;
  hasActiveCar: boolean;
  upgrades: Record<UpgradeId, number>;
  onBuyCar: (car: CarInstance, agreedPrice: number, savedAmount: number) => void;
  onRefreshMarket: () => void;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'info') => void;
}

export function MarketView({
  listings,
  cash,
  reputation,
  hasActiveCar,
  upgrades,
  onBuyCar,
  onRefreshMarket,
  onNotify,
}: MarketViewProps) {
  const [haggleCar, setHaggleCar] = useState<CarInstance | null>(null);
  const [offerPct, setOfferPct] = useState(88);
  const [sellerReply, setSellerReply] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(2);
  const [lockedDiscountPrice, setLockedDiscountPrice] = useState<number | null>(null);

  const rank = getPlayerRank(reputation);
  const refreshCost = 120;

  const openHaggle = (car: CarInstance) => {
    sound.playClick();
    setHaggleCar(car);
    setOfferPct(88);
    setSellerReply(null);
    setAttemptsLeft(2 + (upgrades.haggle >= 3 ? 1 : 0));
    setLockedDiscountPrice(null);
  };

  const closeHaggle = () => {
    setHaggleCar(null);
    setSellerReply(null);
    setLockedDiscountPrice(null);
  };

  const handleSubmitHaggle = () => {
    if (!haggleCar || attemptsLeft <= 0) return;
    const haggleEdge = (upgrades.haggle - 1) * 0.04;
    const minAccept = Math.round((haggleCar.askingPrice * (0.83 - haggleEdge)) / 25) * 25;
    const offered = Math.round(((haggleCar.askingPrice * offerPct) / 100) / 25) * 25;

    if (offered >= minAccept) {
      sound.playStepComplete();
      setLockedDiscountPrice(offered);
      setAttemptsLeft(0);
      setSellerReply(`Mayli, ${formatMoney(offered)} ga baraka qildik! Kalit sizniki.`);
    } else if (attemptsLeft > 1) {
      sound.playClick();
      const counter = Math.round(((offered + haggleCar.askingPrice) * 0.54) / 25) * 25;
      setAttemptsLeft((p) => p - 1);
      setSellerReply(`Uka, ${formatMoney(offered)} kamroq. ${formatMoney(counter)} bersangiz berib yuboraman.`);
      setLockedDiscountPrice(counter);
    } else {
      sound.playError();
      const finalPrice = Math.round((haggleCar.askingPrice * 0.94) / 25) * 25;
      setAttemptsLeft(0);
      setLockedDiscountPrice(finalPrice);
      setSellerReply(`Oxirgi narxim ${formatMoney(finalPrice)}. Undan arzoniga bera olmayman.`);
    }
  };

  const handleDirectBuy = (car: CarInstance, price: number) => {
    if (hasActiveCar) {
      sound.playError();
      onNotify('Garajda boshqa mashina bor. Avval uni soting!', 'warning');
      return;
    }
    if (cash < price) {
      sound.playError();
      onNotify(`Mablag‘ yetarli emas. Kerak: ${formatMoney(price)}`, 'warning');
      return;
    }
    const saved = Math.max(0, car.askingPrice - price);
    onBuyCar(car, price, saved);
    closeHaggle();
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Banner Header over Sunny Bazaar Photo */}
      <div className="relative rounded-xl overflow-hidden border border-white/10 mb-6">
        <img
          src={ASSETS.marketBg}
          alt="Avto bozor"
          referrerPolicy="no-referrer"
          className="w-full h-44 sm:h-52 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0d11]/95 via-[#0b0d11]/70 to-[#0b0d11]/35" />
        <div className="absolute inset-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs text-amber-400 font-medium mb-1">
              Avto Bozor · {rank.title}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none mb-2">
              Arzon eski mashina tanlang
            </h1>
            <p className="text-sm text-[#cbd5e1] max-w-xl">
              Ta’mirga muhtoj mashinani savdolashib arzonroqqa oling, ustaxonada tiklang va qimmatga soting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (cash < refreshCost) {
                sound.playError();
                onNotify(`Bozorni yangilash uchun ${formatMoney(refreshCost)} kerak.`, 'warning');
                return;
              }
              sound.playClick();
              onRefreshMarket();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14181f]/90 hover:bg-[#1e242e] border border-white/15 rounded-lg text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" />
            Yangilash ({formatMoney(refreshCost)})
          </button>
        </div>
      </div>

      {hasActiveCar && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm text-amber-100">
          Garajingizda hozir mashina bor. Yangi mashina sotib olishdan oldin uni sozlab soting.
        </div>
      )}

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.map((car) => {
          const bd = getConditionBreakdown(car);
          const estMaxVal = Math.round(car.baseRestoredValue * (1 + (upgrades.spray - 1) * 0.05));
          const canAfford = cash >= car.askingPrice;

          return (
            <article
              key={car.uid}
              className="flex flex-col bg-[#14181f] border border-white/10 rounded-xl overflow-hidden transition-colors hover:border-white/20"
            >
              {/* Car Preview Stage */}
              <div className="relative h-52 sm:h-56 bg-gradient-to-b from-[#1e232b] to-[#111419] px-4 pt-4 pb-2 flex items-end justify-center overflow-hidden">
                <div className="w-full max-w-[440px]">
                  <CarVisual car={car} className="w-full h-auto" />
                </div>
                <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#cbd5e1]">
                  <span>
                    {car.category} · {car.year}
                  </span>
                  <span className="font-mono tabular-nums">
                    Holat: <strong className="text-amber-400">{bd.overall}%</strong>
                  </span>
                </div>
              </div>

              {/* Listing Details */}
              <div className="p-5 flex-1 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                      {car.name}
                    </h2>
                    <div className="text-xs text-[#9ca3af] mt-0.5 tabular-nums">
                      {formatKm(car.mileage)} · Sotuvchi: {car.sellerName}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono tabular-nums text-2xl font-semibold text-white">
                      {formatMoney(car.askingPrice)}
                    </div>
                    <div className="text-[11px] text-emerald-400 font-mono tabular-nums">
                      Tiklansa: ~{formatMoney(estMaxVal)}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#a3acb9] leading-relaxed">
                  «{car.sellerStory}»
                </p>

                {/* Quiet condition text strip (no pills!) */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9ca3af] pt-3 border-t border-white/10 tabular-nums">
                  <span>Kuzov tozaligi: {bd.wash}%</span>
                  <span aria-hidden="true">·</span>
                  <span>Zang holati: {bd.rust}%</span>
                  <span aria-hidden="true">·</span>
                  <span>Dvigatel: {bd.engine}%</span>
                  <span aria-hidden="true">·</span>
                  <span>Botilgan joylar: {car.dents.length} ta</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-1 mt-auto">
                  <button
                    type="button"
                    disabled={hasActiveCar}
                    onClick={() => openHaggle(car)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1d232d] hover:bg-[#272f3c] border border-white/10 text-sm font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <Handshake className="w-4 h-4 text-amber-400" />
                    Savdolashish
                  </button>
                  <button
                    type="button"
                    disabled={hasActiveCar || !canAfford}
                    onClick={() => handleDirectBuy(car, car.askingPrice)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Sotib olish
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Haggle Negotiation Modal */}
      {haggleCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={closeHaggle}
        >
          <div
            className="w-full max-w-lg bg-[#14181f] border border-white/15 rounded-xl p-6 animate-soft-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-xs text-amber-400 font-medium">
                  Sotuvchi bilan savdolashish
                </div>
                <h3 className="font-display text-3xl font-bold text-white">
                  {haggleCar.name}
                </h3>
                <p className="text-xs text-[#9ca3af]">
                  {haggleCar.sellerName} · So‘ralgan narx:{' '}
                  <span className="font-mono tabular-nums text-white">
                    {formatMoney(haggleCar.askingPrice)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeHaggle}
                className="p-1.5 text-[#9ca3af] hover:text-white rounded-md"
                aria-label="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-lg bg-[#0e1115] p-3 mb-4">
              <CarVisual car={haggleCar} className="w-full h-36" />
            </div>

            {sellerReply && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-[#1b2029] border border-white/10 text-sm text-[#e5e7eb]">
                <strong className="text-amber-400">{haggleCar.sellerName}:</strong> «{sellerReply}»
              </div>
            )}

            {attemptsLeft > 0 ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-[#9ca3af]">Sizning taklifingiz</span>
                    <span className="font-mono tabular-nums text-xl font-semibold text-white">
                      {formatMoney(Math.round(((haggleCar.askingPrice * offerPct) / 100) / 25) * 25)}
                      <span className="text-xs text-amber-400 ml-2">(-{100 - offerPct}%)</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={72}
                    max={98}
                    step={1}
                    value={offerPct}
                    onChange={(e) => setOfferPct(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                  <div className="flex justify-between text-[11px] text-[#9ca3af] font-mono tabular-nums mt-1">
                    <span>-28% (Juda arzon)</span>
                    <span>Qolgan urinish: {attemptsLeft}</span>
                    <span>-2%</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSubmitHaggle}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Narx taklif qilish
                  </button>
                  {lockedDiscountPrice && (
                    <button
                      type="button"
                      onClick={() => handleDirectBuy(haggleCar, lockedDiscountPrice)}
                      className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      Olish ({formatMoney(lockedDiscountPrice)})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleDirectBuy(
                      haggleCar,
                      lockedDiscountPrice ?? haggleCar.askingPrice,
                    )
                  }
                  disabled={cash < (lockedDiscountPrice ?? haggleCar.askingPrice)}
                  className="flex-1 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  Baraka — {formatMoney(lockedDiscountPrice ?? haggleCar.askingPrice)} ga olish
                </button>
                <button
                  type="button"
                  onClick={closeHaggle}
                  className="py-3 px-4 rounded-lg bg-[#1d232d] hover:bg-[#262e3b] text-white text-sm font-medium transition-colors"
                >
                  Bekor qilish
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
