import { ArrowUpRight, Award, Check, Trophy, TrendingUp, Wrench } from 'lucide-react';
import { QUESTS, UPGRADES, getPlayerRank } from '../data/catalog';
import type { GameSaveState, SaleRecord, UpgradeId } from '../types/game';
import { formatMoney } from '../utils/economy';
import { sound } from '../utils/sound';

interface UpgradesViewProps {
  cash: number;
  reputation: number;
  upgrades: Record<UpgradeId, number>;
  state: GameSaveState;
  onBuyUpgrade: (id: UpgradeId) => void;
  onClaimQuest: (questId: string) => void;
}

export function UpgradesView({
  cash,
  reputation,
  upgrades,
  state,
  onBuyUpgrade,
  onClaimQuest,
}: UpgradesViewProps) {
  const rank = getPlayerRank(reputation);
  const progressPct = rank.nextThreshold
    ? Math.min(100, Math.round((reputation / rank.nextThreshold) * 100))
    : 100;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10 mb-8">
        <div>
          <h1 className="font-display text-4xl font-bold text-white leading-tight">
            Ustaxona jihozlari
          </h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            Asboblar, bo‘yoq kamerasi va reklamani kuchaytirib ko‘proq foyda oling.
          </p>
        </div>
        <div className="sm:text-right">
          <div className="text-xs text-[#9ca3af] flex sm:justify-end items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            {rank.title}
          </div>
          <div className="font-mono tabular-nums text-sm text-white mt-0.5">
            Obro‘: {reputation}
            {rank.nextThreshold ? ` / ${rank.nextThreshold}` : ' (Maksimal)'}
          </div>
          <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mt-1.5 sm:ml-auto">
            <div
              className="h-full bg-amber-500 origin-left transition-transform duration-200"
              style={{ transform: `scaleX(${Math.max(0.03, progressPct / 100)})` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {UPGRADES.map((u) => {
          const level = upgrades[u.id];
          const isMax = level >= u.maxLevel;
          const cost = isMax ? 0 : u.costs[level];
          const canAfford = cash >= cost;

          return (
            <div
              key={u.id}
              className="p-6 rounded-xl bg-[#14181f] border border-white/10 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Wrench className="w-4 h-4 text-amber-400" />
                    <h2 className="font-display text-2xl font-bold text-white">
                      {u.name}
                    </h2>
                  </div>
                  <p className="text-sm text-[#9ca3af] leading-relaxed">
                    {u.description}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-amber-400 whitespace-nowrap shrink-0">
                  Daraja {level}/{u.maxLevel}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: u.maxLevel }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-sm ${
                      i < level ? 'bg-amber-500' : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 mt-auto gap-3">
                <div className="text-xs text-emerald-400 font-medium">
                  {u.effectLabel(level)}
                </div>
                {isMax ? (
                  <span className="text-xs font-semibold text-emerald-400">
                    Maksimal daraja
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      sound.playClick();
                      onBuyUpgrade(u.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    Yangilash ({formatMoney(cost)})
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quests & Bonus Rewards Section */}
      <div className="mt-12 pt-8 border-t border-white/10">
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2 className="font-display text-3xl font-bold text-white">
            Maqsadlar va bonuslar
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUESTS.map((q) => {
            const claimed = (state.claimedQuests ?? []).includes(q.id);
            let progress = 0;
            if (q.id === 'first_sale' || q.id === 'master_flipper') progress = state.carsSold;
            if (q.id === 'first_tuning') progress = state.tuningInstalledCount ?? 0;
            if (q.id === 'test_drive_pro') progress = state.testDrivesDone ?? 0;
            if (q.id === 'perfect_restoration') progress = state.perfectCarsRestored ?? 0;
            if (q.id === 'haggle_king') progress = state.haggleSavedTotal ?? 0;

            const ratio = Math.min(1, progress / q.target);
            const canClaim = !claimed && progress >= q.target;

            return (
              <div
                key={q.id}
                className={`p-5 rounded-xl border flex flex-col gap-3 ${
                  claimed
                    ? 'bg-[#11151b] border-emerald-500/25 opacity-80'
                    : canClaim
                      ? 'bg-[#1a1f27] border-amber-500/60'
                      : 'bg-[#14181f] border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{q.title}</h3>
                    <p className="text-xs text-[#9ca3af] mt-0.5 leading-relaxed">
                      {q.description}
                    </p>
                  </div>
                  {claimed && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>

                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full origin-left ${claimed || canClaim ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ transform: `scaleX(${Math.max(0.03, ratio)})` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 mt-auto text-xs">
                  <span className="font-mono tabular-nums text-amber-400 font-semibold">
                    +{formatMoney(q.rewardCash)} · +{q.rewardRep} obro‘
                  </span>
                  {claimed ? (
                    <span className="text-emerald-400 font-medium">Olingan</span>
                  ) : canClaim ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(q.id)}
                      className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors whitespace-nowrap"
                    >
                      Bonusni olish
                    </button>
                  ) : (
                    <span className="font-mono tabular-nums text-[#9ca3af]">
                      {Math.min(progress, q.target)}/{q.target}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface HistoryViewProps {
  history: SaleRecord[];
  totalProfit: number;
  carsSold: number;
  bestFlipProfit: number;
  onGoToMarket: () => void;
}

export function HistoryView({
  history,
  totalProfit,
  carsSold,
  bestFlipProfit,
  onGoToMarket,
}: HistoryViewProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="pb-6 border-b border-white/10 mb-6">
        <h1 className="font-display text-4xl font-bold text-white leading-tight">
          Savdo tarixi
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          Sotilgan mashinalar va jami sof foyda hisoboti.
        </p>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-5 rounded-xl bg-[#14181f] border border-white/10">
          <div className="text-xs text-[#9ca3af] mb-1">Jami sof foyda</div>
          <div
            className={`font-mono tabular-nums text-3xl font-semibold ${
              totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {totalProfit >= 0 ? '+' : ''}
            {formatMoney(totalProfit)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[#14181f] border border-white/10">
          <div className="text-xs text-[#9ca3af] mb-1">Sotilgan mashinalar</div>
          <div className="font-mono tabular-nums text-3xl font-semibold text-white">
            {carsSold} ta
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[#14181f] border border-white/10">
          <div className="text-xs text-[#9ca3af] mb-1">Eng katta bitta foyda</div>
          <div className="font-mono tabular-nums text-3xl font-semibold text-amber-400">
            {bestFlipProfit > 0 ? `+${formatMoney(bestFlipProfit)}` : '$0'}
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="p-12 rounded-xl bg-[#14181f] border border-white/10 text-center">
          <TrendingUp className="w-8 h-8 text-[#9ca3af] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-white mb-1">
            Hali birorta mashina sotilmagan
          </h2>
          <p className="text-sm text-[#9ca3af] mb-6">
            Birinchi mashinangizni sozlab soting — natijalar shu yerda saqlanadi.
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onGoToMarket();
            }}
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold transition-colors"
          >
            Bozorga o‘tish
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#14181f]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-[#9ca3af]">
                <th className="py-3.5 px-4 font-medium">Mashina</th>
                <th className="py-3.5 px-4 font-medium">Holat</th>
                <th className="py-3.5 px-4 font-medium">Xaridor</th>
                <th className="py-3.5 px-4 font-medium text-right">Xarajat</th>
                <th className="py-3.5 px-4 font-medium text-right">Sotuv</th>
                <th className="py-3.5 px-4 font-medium text-right">Foyda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {history.map((rec) => (
                <tr key={rec.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: rec.colorHex }}
                      />
                      <div>
                        <div className="font-semibold text-white whitespace-nowrap">
                          {rec.carName}
                        </div>
                        <div className="text-xs text-[#9ca3af] tabular-nums">
                          {rec.year} · Kun {rec.day}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-[#cbd5e1]">
                    {rec.conditionPct}%
                  </td>
                  <td className="py-3.5 px-4 text-[#cbd5e1] whitespace-nowrap">
                    {rec.buyerName}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#cbd5e1]">
                    {formatMoney(rec.boughtPrice + rec.investedCost)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-white">
                    {formatMoney(rec.soldPrice)}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono tabular-nums font-semibold ${
                      rec.profit >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {rec.profit >= 0 ? '+' : ''}
                    {formatMoney(rec.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
