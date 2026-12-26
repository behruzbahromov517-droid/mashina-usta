import { useEffect, useRef, useState } from 'react';
import { Check, Gauge, X } from 'lucide-react';
import type { CarInstance } from '../types/game';
import { getConditionBreakdown } from '../utils/economy';
import { sound } from '../utils/sound';

interface TestDriveModalProps {
  car: CarInstance;
  onClose: () => void;
  onCertified: () => void;
}

export function TestDriveModal({ car, onClose, onCertified }: TestDriveModalProps) {
  const bd = getConditionBreakdown(car);
  const [rpm, setRpm] = useState(900);
  const [speed, setSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [pressingGas, setPressingGas] = useState(false);
  const [completed, setCompleted] = useState(Boolean(car.testDriven));
  const soundTickRef = useRef(0);

  const maxRpm = bd.engine >= 85 ? 7400 : 5400;
  const maxSpeed = Math.round(125 + bd.engine * 0.75 + bd.tires * 0.35);

  useEffect(() => {
    const interval = setInterval(() => {
      setRpm((prev) => {
        const next = pressingGas
          ? Math.min(maxRpm, prev + (bd.engine >= 75 ? 340 : 210))
          : Math.max(850, prev - 290);

        const now = Date.now();
        if (pressingGas && now - soundTickRef.current > 110) {
          soundTickRef.current = now;
          sound.playEngineRev((next - 800) / Math.max(1, maxRpm - 800), bd.engine);
        }
        return next;
      });

      setSpeed((prev) => {
        if (pressingGas) {
          return Math.min(maxSpeed, prev + (bd.engine >= 75 ? 5.5 : 3.2));
        }
        return Math.max(0, prev - 4.2);
      });

      if (pressingGas) {
        setDistance((d) => {
          const next = Math.min(100, d + (bd.engine >= 75 ? 4.2 : 2.8));
          return next;
        });
      }
    }, 55);
    return () => clearInterval(interval);
  }, [pressingGas, maxRpm, maxSpeed, bd.engine]);

  useEffect(() => {
    if (distance >= 100 && !completed) {
      setCompleted(true);
      sound.playStepComplete();
      onCertified();
    }
  }, [distance, completed, onCertified]);

  const rpmRatio = Math.min(1, Math.max(0, (rpm - 800) / 7000));
  const needleDeg = -115 + rpmRatio * 230;
  const isHealthy = bd.engine >= 75 && bd.tires >= 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#14181f] border border-white/15 rounded-xl p-6 animate-soft-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="text-xs text-amber-400 font-medium flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5" />
              Dvigatel va yurish sinovi
            </div>
            <h2 className="font-display text-3xl font-bold text-white leading-tight">
              {car.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#9ca3af] hover:text-white rounded-md"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tachometer Gauge */}
        <div className="flex flex-col items-center bg-[#0c0f14] border border-white/10 rounded-xl p-6 mb-5">
          <div className="relative w-52 h-32 flex items-end justify-center overflow-hidden">
            <svg viewBox="0 0 220 120" className="w-full h-full overflow-visible">
              <path
                d="M 22 108 A 88 88 0 0 1 198 108"
                fill="none"
                stroke="#252c38"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 162 40 A 88 88 0 0 1 198 108"
                fill="none"
                stroke="#dc2626"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.7"
              />
              <g transform={`translate(110, 108) rotate(${needleDeg})`}>
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="-72"
                  stroke="#f59e0b"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="0" r="8" fill="#e2e8f0" />
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-8 w-full mt-2 pt-3 border-t border-white/10 text-center">
            <div>
              <div className="text-[11px] text-[#9ca3af]">Tezlik</div>
              <div className="font-mono tabular-nums text-2xl font-bold text-white">
                {Math.round(speed)} <span className="text-xs text-[#9ca3af]">km/s</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#9ca3af]">Aylanish</div>
              <div className="font-mono tabular-nums text-2xl font-bold text-amber-400">
                {Math.round(rpm)} <span className="text-xs text-[#9ca3af]">rpm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Distance Progress */}
        <div className="mb-5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-[#9ca3af]">
              {isHealthy
                ? 'Dvigatel silliq ishlamoqda!'
                : 'Dvigatel yoki balon hali to‘liq ta’mirlanmagan'}
            </span>
            <span className="font-mono tabular-nums text-white">{Math.round(distance)}%</span>
          </div>
          <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full origin-left transition-transform duration-75 ${
                completed ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ transform: `scaleX(${Math.max(0.02, distance / 100)})` }}
            />
          </div>
        </div>

        {completed ? (
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-sm text-emerald-100">
            <span className="flex items-center gap-2 font-medium">
              <Check className="w-4 h-4 text-emerald-400" />
              Sinovdan o‘tdi! Sotish narxi +4% oshdi.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
            >
              Tayyor
            </button>
          </div>
        ) : (
          <button
            type="button"
            onPointerDown={() => setPressingGas(true)}
            onPointerUp={() => setPressingGas(false)}
            onPointerLeave={() => setPressingGas(false)}
            onPointerCancel={() => setPressingGas(false)}
            className={`w-full py-4 rounded-xl font-display text-2xl font-bold tracking-wide transition-colors select-none touch-none ${
              pressingGas
                ? 'bg-amber-400 text-[#0e1115]'
                : 'bg-amber-500 hover:bg-amber-400 text-[#111418]'
            }`}
          >
            {pressingGas ? 'GAZ BOSILMOQDA...' : 'GAZNI BOSIB TURING'}
          </button>
        )}
      </div>
    </div>
  );
}
