import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CircleDot,
  Crosshair,
  Droplets,
  Eye,
  Flame,
  Gauge,
  Hammer,
  Lightbulb,
  Moon,
  Paintbrush,
  Pause,
  Play,
  Skull,
  Sparkles,
  Tag,
  Volume2,
  Wrench,
  ArrowRight,
  Store,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  ARMOR_OPTIONS,
  DEFAULT_TUNING,
  DEFAULT_WEAPONS,
  EXHAUST_OPTIONS,
  HEADLIGHT_OPTIONS,
  MECHANIC_OUTFITS,
  PAINT_COLORS,
  RAM_OPTIONS,
  RIM_STYLES,
  SPOILER_OPTIONS,
  TINT_OPTIONS,
  VIP_PLATES,
  WEAPON_OPTIONS,
  getPaintColor,
} from '../data/catalog';
import type {
  CarInstance,
  CarTuning,
  CarWeapons,
  RimStyleId,
  ToolId,
  UpgradeId,
} from '../types/game';
import {
  estimateCarValue,
  formatMoney,
  getConditionBreakdown,
} from '../utils/economy';
import { sound } from '../utils/sound';
import { CarVisual, VIEWBOX_H, VIEWBOX_W } from './CarVisual';
import { MechanicCharacter, type MechanicOutfitId } from './MechanicCharacter';
import { TestDriveModal } from './TestDriveModal';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface GarageViewProps {
  car: CarInstance | null;
  cash: number;
  upgrades: Record<UpgradeId, number>;
  mechanicOutfit: MechanicOutfitId;
  initialTool?: ToolId;
  onChangeOutfit: (outfit: MechanicOutfitId) => void;
  onUpdateCar: (updater: (prev: CarInstance) => CarInstance) => void;
  onSpendCash: (amount: number) => boolean;
  onTuningInstalled: () => void;
  onTestDriveComplete: () => void;
  onGoToMarket: () => void;
  onGoToSell: () => void;
  onGoToZombie: () => void;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'info') => void;
}

const TOOL_META: Array<{
  id: ToolId;
  label: string;
  shortHint: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'wash', label: 'Yuvish', shortHint: 'Kuzov bo‘ylab surib loyni yuving', Icon: Droplets },
  { id: 'rust', label: 'Zang', shortHint: 'Zang dog‘larini charxlab tozalang', Icon: Flame },
  { id: 'dents', label: 'Kuzov', shortHint: 'Botilgan joylarga bolg‘a bilan bosing', Icon: Hammer },
  { id: 'engine', label: 'Dvigatel', shortHint: 'Kapot ostidagi qismlarni almashtiring', Icon: Wrench },
  { id: 'tires', label: 'Balon', shortHint: 'Yangi balon va disk o‘rnating', Icon: CircleDot },
  { id: 'paint', label: 'Bo‘yash', shortHint: 'Rang tanlang va kuzovga seping', Icon: Paintbrush },
  { id: 'polish', label: 'Polirovka', shortHint: 'Kuzovni yaltiraguncha silliqlang', Icon: Sparkles },
  { id: 'tuning', label: 'Tyuning', shortHint: 'Tonirovka, spoyler, fara va VIP raqam', Icon: Zap },
  { id: 'weapons', label: 'Qurol', shortHint: 'Taran, pulemyot, minigun, raketa va zirh', Icon: Crosshair },
];

export function GarageView({
  car,
  cash,
  upgrades,
  mechanicOutfit,
  initialTool,
  onChangeOutfit,
  onUpdateCar,
  onSpendCash,
  onTuningInstalled,
  onTestDriveComplete,
  onGoToMarket,
  onGoToSell,
  onGoToZombie,
  onNotify,
}: GarageViewProps) {
  const [activeTool, setActiveTool] = useState<ToolId>(initialTool ?? 'wash');
  const [shaking, setShaking] = useState(false);
  const [floats, setFloats] = useState<FloatingText[]>([]);
  const [selectedPaintId, setSelectedPaintId] = useState<string>('crimson');
  const [showBeforeMode, setShowBeforeMode] = useState(false);
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [autoWork, setAutoWork] = useState(false);
  const [mechX, setMechX] = useState(24);
  const [mechFacing, setMechFacing] = useState<'left' | 'right'>('right');
  const [mechWorking, setMechWorking] = useState(false);
  const [mechSpeech, setMechSpeech] = useState<string | null>(null);

  const mechSpeechTimerRef = useRef<number | null>(null);
  const mechIdleTimerRef = useRef<number | null>(null);
  const autoDirRef = useRef<1 | -1>(1);

  const sayMechanic = (line: string) => {
    setMechSpeech(line);
    if (mechSpeechTimerRef.current) window.clearTimeout(mechSpeechTimerRef.current);
    mechSpeechTimerRef.current = window.setTimeout(() => setMechSpeech(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (mechSpeechTimerRef.current) window.clearTimeout(mechSpeechTimerRef.current);
      if (mechIdleTimerRef.current) window.clearTimeout(mechIdleTimerRef.current);
    };
  }, []);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerDownRef = useRef(false);
  const lastBrushPointRef = useRef<{ x: number; y: number } | null>(null);
  const floatIdRef = useRef(1);
  const completedRef = useRef<Record<string, boolean>>({});
  const lastUpdateRef = useRef(0);

  // Sync paint selection if car already chose a target paint
  useEffect(() => {
    if (car?.targetPaintColorId) {
      setSelectedPaintId(car.targetPaintColorId);
    } else if (car?.currentColorId) {
      // Pick a nice contrasting fresh color suggestion by default
      const alt = PAINT_COLORS.find((c) => c.id !== car.currentColorId);
      if (alt) setSelectedPaintId(alt.id);
    }
  }, [car?.uid]);

  // Reset completion chime tracker when switching cars
  useEffect(() => {
    completedRef.current = {};
  }, [car?.uid]);

  // Particle animation loop
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const canvas = particleCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i--) {
            const p = list[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.color === '#fb923c' ? 0.14 : 0.08;
            p.life += 1;
            const alpha = Math.max(0, 1 - p.life / p.maxLife) * p.alpha;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            if (p.life >= p.maxLife) {
              list.splice(i, 1);
            }
          }
          ctx.globalAlpha = 1;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Auto-work loop: Mechanic walks back & forth and actively washes/grinds/paints/polishes the car!
  useEffect(() => {
    if (!autoWork || !car || showBeforeMode) return;
    const isBrush =
      activeTool === 'wash' ||
      activeTool === 'rust' ||
      activeTool === 'paint' ||
      activeTool === 'polish';
    if (!isBrush) return;
    if (activeTool === 'paint' && car.targetPaintColorId !== selectedPaintId) return;

    const timer = window.setInterval(() => {
      setMechWorking(true);
      setMechX((prev) => {
        let next = prev + autoDirRef.current * 4.5;
        if (next >= 76) {
          next = 76;
          autoDirRef.current = -1;
          setMechFacing('left');
        } else if (next <= 22) {
          next = 22;
          autoDirRef.current = 1;
          setMechFacing('right');
        }
        // Spawn water/spark/paint/polish particles at mechanic's hand position
        const canvas = particleCanvasRef.current;
        if (canvas) {
          const handX = (next + (autoDirRef.current === 1 ? 8 : -8)) / 100;
          const handY = 0.56 + (Math.random() - 0.5) * 0.14;
          const pal =
            activeTool === 'wash'
              ? ['#bae6fd', '#e0f2fe', '#7dd3fc']
              : activeTool === 'rust'
                ? ['#fb923c', '#f59e0b', '#fde047']
                : activeTool === 'paint'
                  ? [getPaintColor(selectedPaintId).hex, getPaintColor(selectedPaintId).light]
                  : ['#fef08a', '#ffffff'];
          for (let i = 0; i < 4; i++) {
            particlesRef.current.push({
              x: handX * canvas.width,
              y: handY * canvas.height,
              vx: (Math.random() - 0.5) * 4,
              vy: (Math.random() - 0.7) * 3,
              size: activeTool === 'paint' ? 4.5 : 2.8,
              color: pal[i % pal.length],
              alpha: 0.75,
              life: 0,
              maxLife: 22,
            });
          }
        }
        return next;
      });

      const step = 3.2 * (1 + (upgrades.tools - 1) * 0.3);
      onUpdateCar((curr) => {
        if (activeTool === 'wash') {
          if (curr.washProgress >= 100) {
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Top-toza bo‘ldi, aka!');
            return curr;
          }
          const next = Math.min(100, curr.washProgress + step);
          if (next >= 100) {
            sound.playStepComplete();
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Yuvish 100% tayyor!');
          }
          return { ...curr, washProgress: next };
        }
        if (activeTool === 'rust') {
          if (curr.rustProgress >= 100) {
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Zangdan asar ham qolmadi!');
            return curr;
          }
          const next = Math.min(100, curr.rustProgress + step);
          if (next >= 100) {
            sound.playStepComplete();
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Kuzov toza bo‘ldi!');
          }
          return { ...curr, rustProgress: next };
        }
        if (activeTool === 'paint') {
          if (curr.paintProgress >= 100) {
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Rangi juda zo‘r chiqdi!');
            return curr;
          }
          const next = Math.min(100, curr.paintProgress + step * 1.1);
          if (next >= 100) {
            sound.playStepComplete();
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Bo‘yash tugadi!');
          }
          return {
            ...curr,
            paintProgress: next,
            currentColorId: next >= 35 ? selectedPaintId : curr.currentColorId,
            hasCustomPaint: true,
          };
        }
        if (activeTool === 'polish') {
          if (curr.polishProgress >= 100) {
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Ko‘zgu kabi yaltiradi!');
            return curr;
          }
          const next = Math.min(100, curr.polishProgress + step * 1.1);
          if (next >= 100) {
            sound.playStepComplete();
            setAutoWork(false);
            setMechWorking(false);
            sayMechanic('Polirovka zo‘r chiqdi!');
          }
          return { ...curr, polishProgress: next };
        }
        return curr;
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, [autoWork, activeTool, car?.uid, car?.targetPaintColorId, selectedPaintId, showBeforeMode, upgrades.tools]);

  if (!car) {
    return (
      <div className="relative min-h-[calc(100vh-73px)] flex items-center justify-center p-6 overflow-hidden">
        <img
          src={ASSETS.garageBg}
          alt="Ustaxona"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1115] via-[#0e1115]/75 to-[#0e1115]/55" />
        <div className="relative z-10 max-w-lg text-center px-8 py-12 bg-[#14181f]/90 border border-white/10 rounded-xl animate-soft-in">
          <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Store className="w-7 h-7 text-amber-400" />
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white mb-3">
            Garaj hozircha bo‘sh
          </h2>
          <p className="text-[#a3acb9] text-base leading-relaxed mb-8">
            Bozorga o‘ting va arzonroq eski mashina sotib oling. Uni yuvib, zangini tozalab, ta’mirlab va yangi bo‘yoq sepib, foyda bilan sotasiz.
          </p>
          <button
            onClick={() => {
              sound.playClick();
              onGoToMarket();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-[#111418] font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Bozordan mashina tanlash
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const bd = getConditionBreakdown(car);
  const marketVal = estimateCarValue(car, upgrades);
  const totalIn = car.boughtPrice + car.investedCost;
  const estProfit = marketVal - totalIn;
  const toolPowerMult = 1 + (upgrades.tools - 1) * 0.35;
  const selectedColor = getPaintColor(selectedPaintId);
  const activePaintCost = selectedColor.cost;
  const activeToolInfo = TOOL_META.find((t) => t.id === activeTool)!;
  const isBrushTool =
    activeTool === 'wash' ||
    activeTool === 'rust' ||
    activeTool === 'paint' ||
    activeTool === 'polish';

  const tuning = car.tuning ?? DEFAULT_TUNING;
  const tuningCount =
    (tuning.tint !== 'none' ? 1 : 0) +
    (tuning.spoiler !== 'none' ? 1 : 0) +
    (tuning.headlights !== 'standard' ? 1 : 0) +
    (tuning.exhaust !== 'stock' ? 1 : 0);

  const weapons = car.weapons ?? DEFAULT_WEAPONS;
  const weaponsCount =
    (weapons.ram !== 'none' ? 1 : 0) +
    (weapons.weapon !== 'none' ? 1 : 0) +
    (weapons.armor !== 'none' ? 1 : 0);

  const progressByTool: Record<ToolId, number> = {
    wash: bd.wash,
    rust: bd.rust,
    dents: bd.dents,
    engine: bd.engine,
    tires: bd.tires,
    paint: bd.paint,
    polish: bd.polish,
    tuning: Math.round((tuningCount / 4) * 100),
    weapons: Math.round((weaponsCount / 3) * 100),
  };

  const spawnFloat = (xPct: number, yPct: number, text: string, color = '#fbbf24') => {
    const id = floatIdRef.current++;
    setFloats((prev) => [...prev.slice(-6), { id, x: xPct, y: yPct, text, color }]);
    setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 850);
  };

  const spawnParticles = (normX: number, normY: number, tool: ToolId, count = 7) => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const cx = normX * canvas.width;
    const cy = normY * canvas.height;

    const palette: Record<ToolId, string[]> = {
      wash: ['#bae6fd', '#e0f2fe', '#7dd3fc', '#ffffff'],
      rust: ['#fb923c', '#f59e0b', '#fde047', '#ea580c'],
      dents: ['#d6d3d1', '#a8a29e', '#fbbf24'],
      engine: ['#fbbf24', '#f8fafc'],
      tires: ['#d6d3d1', '#9ca3af'],
      paint: [selectedColor.hex, selectedColor.light, selectedColor.hex],
      polish: ['#fef08a', '#ffffff', '#fde68a'],
      tuning: ['#fbbf24', '#f59e0b', '#ffffff'],
      weapons: ['#fb923c', '#ef4444', '#fde047'],
    };

    const colors = palette[tool];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = tool === 'rust' ? 2 + Math.random() * 5 : 1 + Math.random() * 3.5;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 18,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (tool === 'wash' ? 1.5 : 0.8),
        size: tool === 'paint' ? 4 + Math.random() * 6 : tool === 'rust' ? 1.8 + Math.random() * 2.5 : 2.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: tool === 'paint' ? 0.55 : 0.9,
        life: 0,
        maxLife: 18 + Math.random() * 20,
      });
    }
  };

  const triggerStepChime = (key: string, label: string) => {
    if (completedRef.current[key]) return;
    completedRef.current[key] = true;
    sound.playStepComplete();
    onNotify(`${label} — 100% tayyor!`, 'success');
  };

  const applyBrushAt = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el || !isBrushTool) return;
    const rect = el.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    // Only apply inside approximate car bounding box
    const inCarZone = normX >= 0.08 && normX <= 0.94 && normY >= 0.2 && normY <= 0.78;
    if (!inCarZone) return;

    // Require paying for paint before starting a new color coat
    if (activeTool === 'paint' && car.targetPaintColorId !== selectedPaintId) {
      return;
    }

    const prev = lastBrushPointRef.current;
    const dist = prev ? Math.hypot(normX - prev.x, normY - prev.y) : 0.03;
    if (dist < 0.008) return;
    lastBrushPointRef.current = { x: normX, y: normY };

    const now = performance.now();
    spawnParticles(normX, normY, activeTool, activeTool === 'rust' ? 9 : 6);
    sound.playBrush(activeTool);

    // Move mechanic right beside user's hand/cursor!
    const targetMechX = Math.max(12, Math.min(84, normX * 100));
    setMechFacing(targetMechX >= mechX ? 'right' : 'left');
    setMechX(targetMechX);
    setMechWorking(true);
    if (mechIdleTimerRef.current) window.clearTimeout(mechIdleTimerRef.current);
    mechIdleTimerRef.current = window.setTimeout(() => setMechWorking(false), 450);

    if (now - lastUpdateRef.current < 45) return;
    lastUpdateRef.current = now;

    const deltaBase = Math.min(12, Math.max(3.4, dist * 78)) * toolPowerMult;

    onUpdateCar((curr) => {
      if (activeTool === 'wash') {
        if (curr.washProgress >= 100) return curr;
        const next = Math.min(100, curr.washProgress + deltaBase * 1.15);
        if (next >= 100) triggerStepChime('wash', 'Yuvish');
        return { ...curr, washProgress: next };
      }
      if (activeTool === 'rust') {
        if (curr.rustProgress >= 100) return curr;
        const next = Math.min(100, curr.rustProgress + deltaBase * 1.05);
        if (next >= 100) triggerStepChime('rust', 'Zang tozalash');
        return { ...curr, rustProgress: next };
      }
      if (activeTool === 'paint') {
        if (curr.paintProgress >= 100) return curr;
        const next = Math.min(100, curr.paintProgress + deltaBase * 1.25);
        if (next >= 100) triggerStepChime('paint', 'Bo‘yash');
        return {
          ...curr,
          paintProgress: next,
          currentColorId: next >= 35 ? selectedPaintId : curr.currentColorId,
          hasCustomPaint: true,
        };
      }
      if (activeTool === 'polish') {
        if (curr.polishProgress >= 100) return curr;
        const next = Math.min(100, curr.polishProgress + deltaBase * 1.2);
        if (next >= 100) triggerStepChime('polish', 'Polirovka');
        return { ...curr, polishProgress: next };
      }
      return curr;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBrushTool) return;
    if (activeTool === 'paint' && car.targetPaintColorId !== selectedPaintId) {
      onNotify('Avval bo‘yoqni tanlab «Bo‘yoqni ochish» tugmasini bosing.', 'info');
      return;
    }
    pointerDownRef.current = true;
    lastBrushPointRef.current = null;
    applyBrushAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !isBrushTool) return;
    applyBrushAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    pointerDownRef.current = false;
    lastBrushPointRef.current = null;
  };

  const handleStartPaintColor = (colorId: string) => {
    setSelectedPaintId(colorId);
    const chosen = getPaintColor(colorId);
    if (car.targetPaintColorId === colorId && car.paintProgress >= 100) {
      return;
    }
    if (car.targetPaintColorId !== colorId) {
      if (cash < chosen.cost) {
        sound.playError();
        onNotify(`Bo‘yoq uchun ${formatMoney(chosen.cost)} kerak.`, 'warning');
        return;
      }
      const ok = onSpendCash(chosen.cost);
      if (!ok) return;
      sound.playClick();
      completedRef.current.paint = false;
      onUpdateCar((curr) => ({
        ...curr,
        targetPaintColorId: colorId,
        currentColorId: colorId,
        paintProgress: Math.max(22, curr.paintProgress === 100 ? 22 : curr.paintProgress),
        investedCost: curr.investedCost + chosen.cost,
        hasCustomPaint: true,
      }));
      onNotify(`${chosen.name} bo‘yog‘i tayyor — kuzov bo‘ylab surib seping!`, 'info');
    }
  };

  const handleQuickFinish = () => {
    sound.playStepComplete();
    onUpdateCar((curr) => {
      if (activeTool === 'wash') return { ...curr, washProgress: 100 };
      if (activeTool === 'rust') return { ...curr, rustProgress: 100 };
      if (activeTool === 'paint') {
        const cid = curr.targetPaintColorId ?? selectedPaintId;
        return {
          ...curr,
          paintProgress: 100,
          currentColorId: cid,
          targetPaintColorId: cid,
          hasCustomPaint: true,
        };
      }
      if (activeTool === 'polish') return { ...curr, polishProgress: 100 };
      return curr;
    });
    spawnParticles(0.5, 0.5, activeTool, 22);
  };

  const handleDentClick = (dentId: string) => {
    const target = car.dents.find((d) => d.id === dentId);
    if (!target || target.fixed) return;
    setMechFacing(target.x >= mechX ? 'right' : 'left');
    setMechX(Math.max(12, Math.min(84, target.x - 6)));
    setMechWorking(true);
    setTimeout(() => setMechWorking(false), 380);
    sayMechanic('Mana tekisladik!');
    sound.playHammer();
    setShaking(true);
    setTimeout(() => setShaking(false), 210);
    spawnParticles(target.x / 100, target.y / 100, 'dents', 14);
    spawnFloat(target.x, target.y - 6, 'Tekislandi!', '#fbbf24');

    onUpdateCar((curr) => {
      const dents = curr.dents.map((d) => (d.id === dentId ? { ...d, fixed: true } : d));
      if (dents.every((d) => d.fixed)) {
        triggerStepChime('dents', 'Kuzov tekislash');
      }
      return { ...curr, dents };
    });
  };

  const handleTireClick = (tireId: 'rear' | 'front') => {
    const tire = car.tires.find((t) => t.id === tireId);
    if (!tire || tire.replaced) return;
    if (cash < tire.cost) {
      sound.playError();
      onNotify(`Yangi balon uchun ${formatMoney(tire.cost)} kerak.`, 'warning');
      return;
    }
    if (!onSpendCash(tire.cost)) return;
    sound.playWrench();
    spawnFloat(tireId === 'rear' ? 28 : 76, 62, `Yangi balon (-${formatMoney(tire.cost)})`, '#10b981');
    onUpdateCar((curr) => {
      const tires = curr.tires.map((t) => (t.id === tireId ? { ...t, replaced: true } : t));
      if (tires.every((t) => t.replaced)) {
        triggerStepChime('tires', 'Balonlar');
      }
      return {
        ...curr,
        tires,
        investedCost: curr.investedCost + tire.cost,
      };
    });
  };

  const handleRimSelect = (rimId: RimStyleId) => {
    if (car.rimStyle === rimId) return;
    const rim = RIM_STYLES.find((r) => r.id === rimId)!;
    if (cash < rim.cost) {
      sound.playError();
      onNotify(`${rim.name} diski uchun ${formatMoney(rim.cost)} kerak.`, 'warning');
      return;
    }
    if (!onSpendCash(rim.cost)) return;
    sound.playWrench();
    setShaking(true);
    setTimeout(() => setShaking(false), 180);
    onUpdateCar((curr) => ({
      ...curr,
      rimStyle: rimId,
      investedCost: curr.investedCost + rim.cost,
    }));
    onNotify(`${rim.name} o‘rnatildi!`, 'success');
  };

  const handleFixEnginePart = (partId: string) => {
    const part = car.engineParts.find((p) => p.id === partId);
    if (!part || part.fixed) return;
    if (cash < part.cost) {
      sound.playError();
      onNotify(`${part.name} uchun ${formatMoney(part.cost)} kerak.`, 'warning');
      return;
    }
    if (!onSpendCash(part.cost)) return;
    sound.playWrench();
    onUpdateCar((curr) => {
      const engineParts = curr.engineParts.map((p) =>
        p.id === partId ? { ...p, fixed: true, condition: 100 } : p,
      );
      if (engineParts.every((p) => p.fixed)) {
        triggerStepChime('engine', 'Dvigatel ta’miri');
      }
      return {
        ...curr,
        engineParts,
        investedCost: curr.investedCost + part.cost,
      };
    });
  };

  const handleInstallTuning = <K extends keyof CarTuning>(
    category: K,
    value: CarTuning[K],
    cost: number,
    label: string,
  ) => {
    const current = car.tuning ?? DEFAULT_TUNING;
    if (current[category] === value) return;
    if (cost > 0 && cash < cost) {
      sound.playError();
      onNotify(`${label} uchun ${formatMoney(cost)} kerak.`, 'warning');
      return;
    }
    if (cost > 0 && !onSpendCash(cost)) return;
    sound.playTuning();
    setShaking(true);
    setTimeout(() => setShaking(false), 180);
    onUpdateCar((curr) => ({
      ...curr,
      tuning: { ...(curr.tuning ?? DEFAULT_TUNING), [category]: value },
      investedCost: curr.investedCost + cost,
    }));
    if (cost > 0) {
      onTuningInstalled();
      onNotify(`${label} o‘rnatildi!`, 'success');
    }
  };

  const canQuickFinish =
    isBrushTool &&
    progressByTool[activeTool] >= 30 &&
    progressByTool[activeTool] < 100 &&
    (activeTool !== 'paint' || car.targetPaintColorId === selectedPaintId);

  const cursorStyle =
    isBrushTool && !showBeforeMode && (activeTool !== 'paint' || car.targetPaintColorId === selectedPaintId)
      ? 'cursor-crosshair'
      : 'cursor-default';

  const handleInstallWeapon = <K extends keyof CarWeapons>(
    category: K,
    value: CarWeapons[K],
    cost: number,
    label: string,
  ) => {
    const current = car.weapons ?? DEFAULT_WEAPONS;
    if (current[category] === value) return;
    if (cost > 0 && cash < cost) {
      sound.playError();
      onNotify(`${label} uchun ${formatMoney(cost)} kerak.`, 'warning');
      return;
    }
    if (cost > 0 && !onSpendCash(cost)) return;
    sound.playWrench();
    setShaking(true);
    setTimeout(() => setShaking(false), 200);
    onUpdateCar((curr) => ({
      ...curr,
      weapons: { ...(curr.weapons ?? DEFAULT_WEAPONS), [category]: value },
      investedCost: curr.investedCost + cost,
    }));
    if (cost > 0) {
      onTuningInstalled();
      sayMechanic('Zombilar endi qochadi!');
      onNotify(`${label} mashinaga o‘rnatildi!`, 'success');
    }
  };

  const coreTools = TOOL_META.filter((t) => t.id !== 'tuning' && t.id !== 'weapons');
  const nextIncompleteTool = coreTools.find((t) => progressByTool[t.id] < 100);

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 landscape-garage-wrap">
      {/* Main Split: Workshop Stage + Right Project Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* LEFT 8-9 COLS: Interactive Garage Bay */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-3 sm:gap-4">
          {/* Top Car Heading Strip */}
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
                <span>{car.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono">{car.year}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono">
                  {car.mileage.toLocaleString('en-US')} km
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight landscape-title">
                {car.name}
              </h1>
            </div>

            <div className="flex items-end gap-4">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowBeforeMode((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                  showBeforeMode
                    ? 'bg-amber-500 border-amber-400 text-[#111418] font-semibold'
                    : 'bg-[#14181f] border-white/15 text-[#cbd5e1] hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                {showBeforeMode ? 'Hozirgi holat' : 'Oldingi holat'}
              </button>

              <div className="text-right">
                <div className="text-[11px] text-[#9ca3af]">Umumiy holat</div>
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-white leading-none">
                  {bd.overall}%{' '}
                  <span className="text-xs sm:text-sm font-sans font-medium text-amber-400">
                    {bd.overall >= 95
                      ? 'A’lo'
                      : bd.overall >= 75
                        ? 'Yaxshi'
                        : bd.overall >= 50
                          ? 'O‘rtacha'
                          : 'Ta’mir talab'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Workshop Bay Canvas */}
          <div
            ref={stageRef}
            onPointerDown={showBeforeMode ? undefined : handlePointerDown}
            onPointerMove={showBeforeMode ? undefined : handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`relative w-full aspect-[16/9] min-h-[260px] sm:min-h-[360px] landscape-stage rounded-xl overflow-hidden border border-white/10 bg-[#0b0d11] touch-none select-none ${activeTool !== 'engine' ? cursorStyle : ''}`}
          >
            {/* Background photo */}
            <img
              src={
                activeTool === 'engine'
                  ? ASSETS.engineBg
                  : nightMode
                    ? ASSETS.garageNightBg
                    : ASSETS.garageBg
              }
              alt={activeTool === 'engine' ? 'Dvigatel bo‘limi' : 'Avto ustaxona'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
              draggable={false}
            />
            <div
              className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${
                nightMode && activeTool !== 'engine'
                  ? 'bg-gradient-to-t from-[#05070b]/82 via-transparent to-[#05070b]/55'
                  : 'bg-gradient-to-t from-[#090b0f]/75 via-[#090b0f]/10 to-[#090b0f]/40'
              }`}
            />
            {/* Overhead realistic workshop softbox light cone */}
            {activeTool !== 'engine' && (
              <div
                className="pointer-events-none absolute inset-x-[12%] top-0 bottom-[14%] transition-opacity duration-500"
                style={{
                  background: nightMode
                    ? 'radial-gradient(ellipse 60% 42% at 50% 4%, rgba(254, 243, 199, 0.22), rgba(186, 230, 253, 0.08) 45%, transparent 78%)'
                    : 'radial-gradient(ellipse 58% 36% at 50% 0%, rgba(255, 255, 255, 0.14), transparent 72%)',
                }}
              />
            )}
            {/* Subtle wet-concrete floor reflection under car */}
            {activeTool !== 'engine' && (
              <div
                className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-[16%] rounded-full blur-xl transition-opacity duration-500"
                style={{
                  background: nightMode
                    ? 'radial-gradient(ellipse at center, rgba(251, 191, 36, 0.16), rgba(14, 165, 233, 0.08) 55%, transparent 80%)'
                    : 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.07), transparent 75%)',
                }}
              />
            )}

            {/* Tool guidance hint overlay & quick stage buttons */}
            <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="bg-[#0e1115]/80 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-lg text-[11px] sm:text-xs text-[#e5e7eb] flex items-center gap-2 max-w-full">
                <activeToolInfo.Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  <strong className="font-semibold text-white">{activeToolInfo.label}:</strong>{' '}
                  {activeToolInfo.shortHint}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap">
                {activeTool !== 'engine' && (
                  <>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        sound.playHorn();
                        setLightsOn(true);
                        setTimeout(() => setLightsOn(nightMode), 450);
                        sayMechanic('Bi-biip! Ovoz zo‘r ekan!');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#14181f]/85 hover:bg-[#1e2530] border border-white/15 text-white text-[11px] font-medium rounded-md transition-colors whitespace-nowrap"
                      title="Klakson"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                      Signal
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        sound.playClick();
                        setLightsOn((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 border text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                        lightsOn
                          ? 'bg-amber-500 border-amber-400 text-[#111418] font-semibold'
                          : 'bg-[#14181f]/85 hover:bg-[#1e2530] border-white/15 text-white'
                      }`}
                      title="Faralarni yoqish"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      Fara
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => {
                        sound.playClick();
                        setNightMode((v) => {
                          const next = !v;
                          if (next) setLightsOn(true);
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 border text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                        nightMode
                          ? 'bg-sky-500/90 border-sky-300 text-[#0c1118] font-semibold'
                          : 'bg-[#14181f]/85 hover:bg-[#1e2530] border-white/15 text-white'
                      }`}
                      title="Tungi rejim"
                    >
                      <Moon className="w-3.5 h-3.5" />
                      {nightMode ? 'Kun' : 'Tun'}
                    </button>
                  </>
                )}

                {isBrushTool && progressByTool[activeTool] < 100 && !showBeforeMode && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => {
                      sound.playClick();
                      if (activeTool === 'paint' && car.targetPaintColorId !== selectedPaintId) {
                        onNotify('Avval bo‘yoq rangini oching!', 'info');
                        return;
                      }
                      setAutoWork((v) => {
                        const next = !v;
                        if (next) sayMechanic('O‘zim eplab qo‘yaman!');
                        else setMechWorking(false);
                        return next;
                      });
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 border text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      autoWork
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'bg-amber-500 hover:bg-amber-400 border-amber-400 text-[#111418]'
                    }`}
                  >
                    {autoWork ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoWork ? 'To‘xtatish' : 'Usta yordami'}
                  </button>
                )}

                {canQuickFinish && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleQuickFinish}
                    className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-[#111418] text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Tez yakunlash
                  </button>
                )}
              </div>
            </div>

            {activeTool === 'engine' ? (
              /* Interactive Engine Bay Overlay */
              <div className="absolute inset-0 z-10">
                {car.engineParts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleFixEnginePart(part.id)}
                    disabled={part.fixed}
                    style={{ left: `${part.x}%`, top: `${part.y}%` }}
                    className={`group -translate-x-1/2 -translate-y-1/2 absolute flex flex-col items-center gap-1 transition-transform duration-150 ${
                      part.fixed ? 'cursor-default' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 shadow-lg transition-colors ${
                        part.fixed
                          ? 'bg-emerald-600/90 border-emerald-300 text-white'
                          : 'bg-[#14181f]/95 border-amber-400 text-amber-400 group-hover:bg-amber-500 group-hover:text-[#111418]'
                      }`}
                    >
                      {part.fixed ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#0c0f14]/90 border border-white/10 text-[11px] font-medium text-white whitespace-nowrap">
                      {part.name}
                      {!part.fixed && (
                        <span className="ml-1.5 font-mono tabular-nums text-amber-400">
                          {formatMoney(part.cost)}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              /* Side-Profile Car Stage + Live Animated Mechanic Character */
              <div className="absolute inset-0 flex items-end justify-center pb-[5%] sm:pb-[7%] px-2 sm:px-6 z-10">
                <div
                  className={`relative w-full max-w-[820px] ${shaking ? 'animate-car-shake' : ''}`}
                >
                  <CarVisual
                    car={car}
                    showBeforeMode={showBeforeMode}
                    lightsOn={lightsOn && !showBeforeMode}
                    className="w-full h-auto drop-shadow-[0_24px_30px_rgba(0,0,0,0.65)]"
                    showDentsOverlay={activeTool === 'dents' && !showBeforeMode}
                    activeTireMode={activeTool === 'tires' && !showBeforeMode}
                    onDentClick={handleDentClick}
                    onTireClick={handleTireClick}
                    showShineSweep={bd.polish >= 80 && !showBeforeMode}
                  />
                  {/* Live Plate Display badge under car center-right */}
                  {car.plateCode && !showBeforeMode && (
                    <div className="absolute bottom-[3%] right-[14%] px-2 py-0.5 rounded bg-white text-[#111418] border-2 border-[#1f2937] font-mono text-[10px] sm:text-xs font-bold tracking-wider shadow pointer-events-none">
                      {car.plateCode}
                    </div>
                  )}
                </div>

                {/* Our Mechanic Character working right next to the car! */}
                {!showBeforeMode && (
                  <MechanicCharacter
                    xPct={mechX}
                    facing={mechFacing}
                    activeTool={activeTool}
                    isWorking={mechWorking || autoWork}
                    isWalking={autoWork}
                    paintHex={selectedColor.hex}
                    outfit={mechanicOutfit}
                    speech={mechSpeech}
                  />
                )}
              </div>
            )}

            {/* Particles Overlay Canvas */}
            <canvas
              ref={particleCanvasRef}
              width={VIEWBOX_W}
              height={VIEWBOX_H * 1.32}
              className="absolute inset-0 w-full h-full pointer-events-none z-20"
            />

            {/* Floating Feedback Labels */}
            {floats.map((f) => (
              <div
                key={f.id}
                style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color }}
                className="absolute z-30 pointer-events-none font-display text-xl font-bold tracking-wide animate-float-up drop-shadow"
              >
                {f.text}
              </div>
            ))}

            {/* Bottom-center progress bar inside stage */}
            <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center gap-3 pointer-events-none">
              <div className="flex-1 h-2 bg-black/55 rounded-full overflow-hidden border border-white/10">
                <div
                  className={`h-full transition-transform duration-150 origin-left ${
                    progressByTool[activeTool] >= 100 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{
                    transform: `scaleX(${Math.max(0.01, progressByTool[activeTool] / 100)})`,
                  }}
                />
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-white bg-black/65 px-2 py-0.5 rounded">
                {progressByTool[activeTool]}%
              </span>
            </div>
          </div>

          {/* 9-Tool Rack */}
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5 sm:gap-2">
            {TOOL_META.map((tool) => {
              const pct = progressByTool[tool.id];
              const isActive = activeTool === tool.id;
              const isDone = tool.id !== 'tuning' && tool.id !== 'weapons' ? pct >= 100 : pct === 100;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowBeforeMode(false);
                    setActiveTool(tool.id);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-lg border text-center transition-colors min-h-[60px] landscape-tool-btn ${
                    isActive
                      ? tool.id === 'weapons'
                        ? 'bg-red-500/20 border-red-400 text-white'
                        : 'bg-amber-500/15 border-amber-500 text-white'
                      : isDone
                        ? 'bg-[#14181f] border-emerald-500/35 text-[#e5e7eb] hover:border-emerald-400/60'
                        : 'bg-[#14181f] border-white/10 text-[#cbd5e1] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {isDone ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <tool.Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive
                            ? tool.id === 'weapons'
                              ? 'text-red-400'
                              : 'text-amber-400'
                            : 'text-[#9ca3af]'
                        }`}
                      />
                    )}
                    <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">{tool.label}</span>
                  </div>
                  <span
                    className={`font-mono tabular-nums text-[10px] sm:text-[11px] ${
                      isDone ? 'text-emerald-400' : isActive ? 'text-amber-400' : 'text-[#8b94a3]'
                    }`}
                  >
                    {tool.id === 'tuning'
                      ? `${tuningCount}/4`
                      : tool.id === 'weapons'
                        ? `${weaponsCount}/3`
                        : `${pct}%`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Contextual Sub-Panel below Tool Rack */}
          {activeTool === 'paint' && (
            <div className="p-4 rounded-xl bg-[#14181f] border border-white/10 animate-soft-in">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Bo‘yoq rangini tanlang</h3>
                  <p className="text-xs text-[#9ca3af]">
                    Tanlangan: <span className="text-white">{selectedColor.name}</span> ·{' '}
                    <span className="font-mono tabular-nums text-amber-400">
                      {formatMoney(activePaintCost)}
                    </span>
                  </p>
                </div>
                {car.targetPaintColorId !== selectedPaintId ? (
                  <button
                    type="button"
                    onClick={() => handleStartPaintColor(selectedPaintId)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-[#111418] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                  >
                    Bo‘yoqni ochish ({formatMoney(activePaintCost)})
                  </button>
                ) : (
                  <span className="text-xs font-medium text-emerald-400">
                    {car.paintProgress >= 100
                      ? 'Bo‘yash tugallandi'
                      : 'Kuzov bo‘ylab surib seping'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {PAINT_COLORS.map((swatch) => {
                  const chosen = swatch.id === selectedPaintId;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => handleStartPaintColor(swatch.id)}
                      title={`${swatch.name} — ${formatMoney(swatch.cost)}`}
                      className={`group flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors ${
                        chosen
                          ? 'border-amber-400 bg-white/5'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-full border border-white/25"
                        style={{
                          background: `linear-gradient(135deg, ${swatch.light}, ${swatch.hex} 55%, ${swatch.dark})`,
                        }}
                      />
                      <span className="text-[10px] font-mono tabular-nums text-[#9ca3af]">
                        ${swatch.cost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTool === 'tires' && (
            <div className="p-4 rounded-xl bg-[#14181f] border border-white/10 animate-soft-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-2">Yangi balonlar</h3>
                  <div className="flex flex-wrap gap-2">
                    {car.tires.map((tire) => (
                      <button
                        key={tire.id}
                        type="button"
                        disabled={tire.replaced}
                        onClick={() => handleTireClick(tire.id)}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                          tire.replaced
                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 cursor-default'
                            : 'bg-[#1b2029] border-white/15 text-white hover:border-amber-400'
                        }`}
                      >
                        {tire.label}{' '}
                        {tire.replaced ? '· Tayyor' : `· ${formatMoney(tire.cost)}`}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-2">Disk uslubi</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {RIM_STYLES.map((rim) => {
                      const active = car.rimStyle === rim.id;
                      return (
                        <button
                          key={rim.id}
                          type="button"
                          onClick={() => handleRimSelect(rim.id)}
                          className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          <div className="text-xs font-semibold flex items-center justify-between gap-2">
                            <span className="truncate">{rim.name}</span>
                            <span className="font-mono tabular-nums text-[11px] text-amber-400 shrink-0">
                              {active ? '✓' : `$${rim.cost}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'tuning' && (
            <div className="p-4 rounded-xl bg-[#14181f] border border-white/10 animate-soft-in space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Oyna tonirovkasi</h3>
                  <div className="flex flex-wrap gap-2">
                    {TINT_OPTIONS.map((opt) => {
                      const active = tuning.tint === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallTuning('tint', opt.id, opt.cost, opt.name)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {opt.name} {active ? '· ✓' : opt.cost > 0 ? `· $${opt.cost}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Orqa spoyler</h3>
                  <div className="flex flex-wrap gap-2">
                    {SPOILER_OPTIONS.map((opt) => {
                      const active = tuning.spoiler === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallTuning('spoiler', opt.id, opt.cost, opt.name)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {opt.name} {active ? '· ✓' : opt.cost > 0 ? `· $${opt.cost}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Old faralar</h3>
                  <div className="flex flex-wrap gap-2">
                    {HEADLIGHT_OPTIONS.map((opt) => {
                      const active = tuning.headlights === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallTuning('headlights', opt.id, opt.cost, opt.name)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {opt.name} {active ? '· ✓' : opt.cost > 0 ? `· $${opt.cost}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Glushitel</h3>
                  <div className="flex flex-wrap gap-2">
                    {EXHAUST_OPTIONS.map((opt) => {
                      const active = tuning.exhaust === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallTuning('exhaust', opt.id, opt.cost, opt.name)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {opt.name} {active ? '· ✓' : opt.cost > 0 ? `· $${opt.cost}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* VIP License Plate Selector + Mechanic Outfit Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Davlat raqami (VIP qimmatroq)</h3>
                  <div className="flex flex-wrap gap-2">
                    {VIP_PLATES.map((plate) => {
                      const active = (car.plateCode ?? '') === plate.code;
                      return (
                        <button
                          key={plate.code || 'std'}
                          type="button"
                          onClick={() => {
                            if (active) return;
                            if (plate.cost > 0 && cash < plate.cost) {
                              sound.playError();
                              onNotify(`${plate.label} uchun ${formatMoney(plate.cost)} kerak.`, 'warning');
                              return;
                            }
                            if (plate.cost > 0 && !onSpendCash(plate.cost)) return;
                            sound.playTuning();
                            onUpdateCar((curr) => ({
                              ...curr,
                              plateCode: plate.code,
                              investedCost: curr.investedCost + plate.cost,
                            }));
                            if (plate.cost > 0) {
                              onTuningInstalled();
                              sayMechanic('Chiroyli raqam tushdi!');
                              onNotify(`${plate.label} raqami o‘rnatildi!`, 'success');
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                            active
                              ? 'bg-white text-[#111418] border-amber-400'
                              : 'bg-[#1b2029] border-white/15 text-white hover:border-white/35'
                          }`}
                        >
                          {plate.label}
                          {!active && plate.cost > 0 ? ` ($${plate.cost})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#cbd5e1] mb-2">Ustani tanlang</h3>
                  <div className="flex flex-wrap gap-2">
                    {MECHANIC_OUTFITS.map((m) => {
                      const active = mechanicOutfit === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onChangeOutfit(m.id);
                            sayMechanic('Ishga tayyorman, aka!');
                          }}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: m.swatch }}
                          />
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'weapons' && (
            <div className="p-4 rounded-xl bg-[#14181f] border border-red-500/30 animate-soft-in space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <div>
                  <h3 className="text-sm font-semibold text-white">Apokalipsis qurol-yarog‘i</h3>
                  <p className="text-xs text-[#9ca3af]">
                    Bu jihozlar mashinaga o‘rnatiladi va Zombi poygasida ham, sotuv narxida ham ishlaydi!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playHorn();
                    onGoToZombie();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Skull className="w-3.5 h-3.5" />
                  Zombi poygaga kirish
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#cbd5e1] mb-2">Old taran / Bamper</div>
                  <div className="flex flex-col gap-2">
                    {RAM_OPTIONS.map((opt) => {
                      const active = weapons.ram === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallWeapon('ram', opt.id, opt.cost, opt.name)}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'bg-red-500/15 border-red-400 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{opt.name}</span>
                            <span className="font-mono tabular-nums text-amber-400">
                              {active ? '✓' : opt.cost > 0 ? `$${opt.cost}` : 'Standart'}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#9ca3af] mt-0.5">{opt.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#cbd5e1] mb-2">Tom quroli</div>
                  <div className="flex flex-col gap-2">
                    {WEAPON_OPTIONS.map((opt) => {
                      const active = weapons.weapon === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallWeapon('weapon', opt.id, opt.cost, opt.name)}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'bg-red-500/15 border-red-400 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{opt.name}</span>
                            <span className="font-mono tabular-nums text-amber-400">
                              {active ? '✓' : opt.cost > 0 ? `$${opt.cost}` : 'Yo‘q'}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#9ca3af] mt-0.5">{opt.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#cbd5e1] mb-2">Yon zirh va himoya</div>
                  <div className="flex flex-col gap-2">
                    {ARMOR_OPTIONS.map((opt) => {
                      const active = weapons.armor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleInstallWeapon('armor', opt.id, opt.cost, opt.name)}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'bg-red-500/15 border-red-400 text-white'
                              : 'bg-[#1b2029] border-white/10 text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{opt.name}</span>
                            <span className="font-mono tabular-nums text-amber-400">
                              {active ? '✓' : opt.cost > 0 ? `$${opt.cost}` : 'Yo‘q'}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#9ca3af] mt-0.5">{opt.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'engine' && (
            <div className="p-4 rounded-xl bg-[#14181f] border border-white/10 animate-soft-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {car.engineParts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    disabled={part.fixed}
                    onClick={() => handleFixEnginePart(part.id)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                      part.fixed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 cursor-default'
                        : 'bg-[#1b2029] border-white/10 text-white hover:border-amber-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{part.name}</div>
                      <div className="text-[11px] text-[#9ca3af] truncate">{part.hint}</div>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-amber-400 shrink-0">
                      {part.fixed ? 'Tayyor' : formatMoney(part.cost)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 3-4 COLS: Project Valuation & Sale Panel */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4 bg-[#14181f] border border-white/10 rounded-xl p-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-white mb-1">
              Loyiha hisobi
            </h2>
            <p className="text-xs text-[#9ca3af]">
              Har bir sozlash mashinaning bozor qiymatini oshiradi.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-white/10 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#9ca3af]">Sotib olingan narx</span>
              <span className="font-mono tabular-nums text-white">
                {formatMoney(car.boughtPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9ca3af]">Ta’mir xarajati</span>
              <span className="font-mono tabular-nums text-white">
                {formatMoney(car.investedCost)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[#cbd5e1] font-medium">Jami xarajat</span>
              <span className="font-mono tabular-nums font-semibold text-white">
                {formatMoney(totalIn)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9ca3af]">Taxminiy sotish narxi</span>
              <span className="font-mono tabular-nums text-lg font-semibold text-amber-400">
                {formatMoney(marketVal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9ca3af]">Kutilayotgan foyda</span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  estProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {estProfit >= 0 ? '+' : ''}
                {formatMoney(estProfit)}
              </span>
            </div>
          </div>

          {/* Restoration Checklist */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="text-xs font-medium text-[#9ca3af]">Bajarilgan ishlar</div>
            {TOOL_META.map((item) => {
              const pct = progressByTool[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveTool(item.id);
                  }}
                  className="w-full flex items-center justify-between gap-2 text-xs py-1 hover:text-white text-[#cbd5e1] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-sm flex items-center justify-center border ${
                        pct >= 100
                          ? 'bg-emerald-500 border-emerald-400 text-[#0d1117]'
                          : 'border-white/20 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      pct >= 100 ? 'text-emerald-400' : 'text-[#9ca3af]'
                    }`}
                  >
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {nextIncompleteTool && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveTool(nextIncompleteTool.id);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1d232d] hover:bg-[#252c39] border border-white/10 text-sm font-medium text-white transition-colors whitespace-nowrap"
              >
                Keyingi: {nextIncompleteTool.label} ({progressByTool[nextIncompleteTool.id]}%)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTestDriveOpen(true);
              }}
              className={`w-full py-2.5 px-4 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                car.testDriven
                  ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                  : 'bg-[#1d232d] hover:bg-[#252c39] border-white/15 text-white'
              }`}
            >
              <Gauge className="w-4 h-4 text-amber-400" />
              {car.testDriven ? 'Sinovdan o‘tdi (+4%)' : 'Dvigatelni sinash'}
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playHorn();
                onGoToZombie();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-red-600/90 hover:bg-red-500 border border-red-400/50 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Skull className="w-4 h-4" />
              Zombi poyga
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onGoToSell();
              }}
              className="w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Tag className="w-4 h-4" />
              Sotuvga qo‘yish
            </button>
          </div>
        </aside>
      </div>

      {testDriveOpen && (
        <TestDriveModal
          car={car}
          onClose={() => setTestDriveOpen(false)}
          onCertified={() => {
            onUpdateCar((curr) => ({ ...curr, testDriven: true }));
            onTestDriveComplete();
            onNotify('Sinov muvaffaqiyatli o‘tdi — mashina qiymati +4% oshdi!', 'success');
          }}
        />
      )}
    </div>
  );
}
