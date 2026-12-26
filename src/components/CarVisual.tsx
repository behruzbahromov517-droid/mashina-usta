import type { CarBodyType, CarInstance, RimStyleId } from '../types/game';
import { getPaintColor } from '../data/catalog';

export interface CarGeometry {
  bodyPath: string;
  windowPaths: string[];
  pillarX: number[];
  doorLines: string[];
  rearWheel: { cx: number; cy: number; r: number };
  frontWheel: { cx: number; cy: number; r: number };
  headlight: { x: number; y: number; w: number; h: number };
  taillight: { x: number; y: number; w: number; h: number };
  frontBumper: { x: number; y: number; w: number; h: number };
  rearBumper: { x: number; y: number; w: number; h: number };
  handlePositions: Array<{ x: number; y: number }>;
  mirrorPos: { x: number; y: number };
  chromeTrimY?: number;
  spoilerPath?: string;
}

export const VIEWBOX_W = 800;
export const VIEWBOX_H = 340;

export const CAR_GEOMETRY: Record<CarBodyType, CarGeometry> = {
  jiguli: {
    bodyPath:
      'M 86 226 L 86 184 Q 86 172 104 170 L 210 162 L 260 112 Q 272 102 292 102 L 494 102 Q 518 102 536 116 L 598 160 L 708 172 Q 724 174 724 188 L 724 226 L 672 228 Q 666 176 610 176 Q 554 176 548 228 L 284 228 Q 278 176 222 176 Q 166 176 160 228 Z',
    windowPaths: [
      'M 232 162 L 274 116 Q 282 110 298 110 L 392 110 L 392 162 Z',
      'M 404 110 L 494 110 Q 510 110 524 120 L 578 162 L 404 162 Z',
    ],
    pillarX: [398],
    doorLines: [
      'M 292 164 L 292 220',
      'M 398 108 L 398 222',
      'M 526 164 L 526 220',
    ],
    rearWheel: { cx: 222, cy: 232, r: 47 },
    frontWheel: { cx: 610, cy: 232, r: 47 },
    headlight: { x: 706, y: 179, w: 18, h: 20 },
    taillight: { x: 86, y: 182, w: 16, h: 24 },
    frontBumper: { x: 696, y: 214, w: 38, h: 14 },
    rearBumper: { x: 72, y: 214, w: 42, h: 14 },
    handlePositions: [{ x: 314, y: 178 }, { x: 426, y: 178 }],
    mirrorPos: { x: 540, y: 158 },
    chromeTrimY: 196,
  },
  matiz: {
    bodyPath:
      'M 136 228 Q 124 206 132 172 Q 144 128 190 108 Q 250 92 384 94 Q 466 96 516 122 L 580 158 Q 656 164 686 184 Q 702 196 700 226 L 656 228 Q 648 178 596 178 Q 544 178 536 228 L 284 228 Q 276 178 224 178 Q 172 178 164 228 Z',
    windowPaths: [
      'M 192 158 Q 204 120 250 108 L 368 106 L 368 158 Z',
      'M 380 106 Q 456 108 504 130 L 552 158 L 380 158 Z',
    ],
    pillarX: [374],
    doorLines: [
      'M 250 162 L 250 220',
      'M 374 104 L 374 222',
      'M 526 160 L 526 220',
    ],
    rearWheel: { cx: 224, cy: 234, r: 44 },
    frontWheel: { cx: 596, cy: 234, r: 44 },
    headlight: { x: 676, y: 184, w: 22, h: 18 },
    taillight: { x: 128, y: 174, w: 18, h: 24 },
    frontBumper: { x: 662, y: 214, w: 46, h: 16 },
    rearBumper: { x: 118, y: 214, w: 42, h: 16 },
    handlePositions: [{ x: 274, y: 176 }, { x: 404, y: 176 }],
    mirrorPos: { x: 526, y: 156 },
  },
  damas: {
    bodyPath:
      'M 132 228 L 132 98 Q 134 78 160 76 L 560 76 Q 598 76 620 112 L 664 176 L 666 228 L 622 228 Q 614 178 564 178 Q 514 178 506 228 L 284 228 Q 276 178 226 178 Q 176 178 168 228 Z',
    windowPaths: [
      'M 152 146 L 152 96 Q 154 90 166 90 L 312 90 L 312 146 Z',
      'M 326 90 L 468 90 L 468 146 L 326 146 Z',
      'M 482 90 L 558 90 Q 582 90 598 114 L 626 146 L 482 146 Z',
    ],
    pillarX: [319, 475],
    doorLines: [
      'M 318 88 L 318 222',
      'M 476 88 L 476 222',
      'M 604 150 L 604 222',
    ],
    rearWheel: { cx: 226, cy: 234, r: 44 },
    frontWheel: { cx: 564, cy: 234, r: 44 },
    headlight: { x: 646, y: 186, w: 20, h: 18 },
    taillight: { x: 132, y: 184, w: 14, h: 28 },
    frontBumper: { x: 636, y: 214, w: 38, h: 16 },
    rearBumper: { x: 122, y: 214, w: 36, h: 16 },
    handlePositions: [{ x: 342, y: 168 }, { x: 502, y: 168 }],
    mirrorPos: { x: 626, y: 152 },
    chromeTrimY: 160,
  },
  nexia: {
    bodyPath:
      'M 80 226 L 84 184 Q 90 166 116 164 L 204 156 L 268 110 Q 288 100 322 100 L 478 100 Q 512 100 542 122 L 600 158 L 700 172 Q 724 176 728 196 L 728 226 L 670 228 Q 664 176 608 176 Q 552 176 546 228 L 284 228 Q 278 176 222 176 Q 166 176 160 228 Z',
    windowPaths: [
      'M 228 156 L 282 114 Q 294 108 318 108 L 388 108 L 388 156 Z',
      'M 400 108 L 474 108 Q 500 108 524 126 L 574 156 L 400 156 Z',
    ],
    pillarX: [394],
    doorLines: [
      'M 284 160 L 284 220',
      'M 394 108 L 394 222',
      'M 526 160 L 526 220',
    ],
    rearWheel: { cx: 222, cy: 232, r: 47 },
    frontWheel: { cx: 608, cy: 232, r: 47 },
    headlight: { x: 702, y: 180, w: 24, h: 16 },
    taillight: { x: 80, y: 178, w: 22, h: 18 },
    frontBumper: { x: 690, y: 212, w: 46, h: 16 },
    rearBumper: { x: 70, y: 212, w: 44, h: 16 },
    handlePositions: [{ x: 306, y: 174 }, { x: 424, y: 174 }],
    mirrorPos: { x: 540, y: 154 },
  },
  volga: {
    bodyPath:
      'M 58 224 L 62 178 Q 66 164 90 162 L 222 158 L 274 108 Q 290 98 318 98 L 496 98 Q 524 98 548 118 L 604 158 L 728 166 Q 746 168 748 184 L 748 224 L 686 228 Q 680 176 624 176 Q 568 176 562 228 L 278 228 Q 272 176 216 176 Q 160 176 154 228 Z',
    windowPaths: [
      'M 244 158 L 288 112 Q 298 106 320 106 L 398 106 L 398 158 Z',
      'M 412 106 L 492 106 Q 514 106 534 122 L 582 158 L 412 158 Z',
    ],
    pillarX: [405],
    doorLines: [
      'M 294 162 L 294 220',
      'M 405 106 L 405 222',
      'M 534 162 L 534 220',
    ],
    rearWheel: { cx: 216, cy: 232, r: 48 },
    frontWheel: { cx: 624, cy: 232, r: 48 },
    headlight: { x: 730, y: 174, w: 18, h: 20 },
    taillight: { x: 58, y: 174, w: 18, h: 24 },
    frontBumper: { x: 716, y: 212, w: 40, h: 14 },
    rearBumper: { x: 46, y: 212, w: 46, h: 14 },
    handlePositions: [{ x: 318, y: 174 }, { x: 432, y: 174 }],
    mirrorPos: { x: 548, y: 152 },
    chromeTrimY: 192,
  },
  coupe: {
    bodyPath:
      'M 82 224 L 84 180 Q 90 166 112 166 L 204 162 L 266 108 Q 284 98 318 98 L 474 98 Q 504 98 528 118 L 584 158 L 716 168 Q 736 172 738 190 L 738 224 L 680 228 Q 674 174 616 174 Q 558 174 552 228 L 284 228 Q 278 174 220 174 Q 162 174 156 228 Z',
    windowPaths: [
      'M 232 160 L 280 112 Q 294 106 320 106 L 392 106 L 392 160 Z',
      'M 404 106 L 472 106 Q 496 106 516 122 L 564 160 L 404 160 Z',
    ],
    pillarX: [398],
    doorLines: [
      'M 346 162 L 346 220',
      'M 526 162 L 526 220',
    ],
    rearWheel: { cx: 220, cy: 232, r: 49 },
    frontWheel: { cx: 616, cy: 232, r: 49 },
    headlight: { x: 718, y: 176, w: 20, h: 16 },
    taillight: { x: 82, y: 176, w: 18, h: 18 },
    frontBumper: { x: 706, y: 210, w: 40, h: 16 },
    rearBumper: { x: 72, y: 210, w: 44, h: 16 },
    handlePositions: [{ x: 376, y: 176 }],
    mirrorPos: { x: 526, y: 152 },
    chromeTrimY: 192,
    spoilerPath: 'M 90 166 L 84 148 L 116 150 L 122 166 Z',
  },
  executive: {
    bodyPath:
      'M 64 226 L 68 178 Q 74 164 100 162 L 210 156 L 268 106 Q 288 96 324 96 L 502 96 Q 532 96 558 118 L 614 156 L 730 166 Q 748 170 748 190 L 748 226 L 686 228 Q 680 174 624 174 Q 568 174 562 228 L 278 228 Q 272 174 216 174 Q 160 174 154 228 Z',
    windowPaths: [
      'M 234 156 L 282 110 Q 294 104 322 104 L 404 104 L 404 156 Z',
      'M 418 104 L 498 104 Q 522 104 544 122 L 592 156 L 418 156 Z',
    ],
    pillarX: [411],
    doorLines: [
      'M 294 160 L 294 220',
      'M 411 104 L 411 222',
      'M 540 160 L 540 220',
    ],
    rearWheel: { cx: 216, cy: 232, r: 49 },
    frontWheel: { cx: 624, cy: 232, r: 49 },
    headlight: { x: 722, y: 174, w: 26, h: 16 },
    taillight: { x: 64, y: 174, w: 22, h: 18 },
    frontBumper: { x: 710, y: 212, w: 46, h: 16 },
    rearBumper: { x: 52, y: 212, w: 46, h: 16 },
    handlePositions: [{ x: 318, y: 172 }, { x: 438, y: 172 }],
    mirrorPos: { x: 552, y: 152 },
    chromeTrimY: 196,
  },
  sport: {
    bodyPath:
      'M 78 224 L 84 184 Q 98 164 134 160 L 222 152 L 298 104 Q 326 94 374 94 L 478 96 Q 512 98 552 130 L 604 156 L 722 172 Q 748 178 750 202 L 748 224 L 686 228 Q 680 174 622 174 Q 564 174 558 228 L 284 228 Q 278 174 220 174 Q 162 174 156 228 Z',
    windowPaths: [
      'M 252 152 L 314 112 Q 332 104 372 104 L 430 104 L 430 152 Z',
      'M 442 104 L 478 106 Q 504 108 536 132 L 576 154 L 442 154 Z',
    ],
    pillarX: [436],
    doorLines: [
      'M 340 158 L 340 220',
      'M 544 158 L 544 220',
    ],
    rearWheel: { cx: 220, cy: 232, r: 50 },
    frontWheel: { cx: 622, cy: 232, r: 50 },
    headlight: { x: 716, y: 184, w: 30, h: 12 },
    taillight: { x: 80, y: 174, w: 26, h: 14 },
    frontBumper: { x: 706, y: 210, w: 48, h: 16 },
    rearBumper: { x: 68, y: 210, w: 48, h: 16 },
    handlePositions: [{ x: 378, y: 172 }],
    mirrorPos: { x: 534, y: 148 },
    spoilerPath: 'M 94 162 L 76 128 L 136 128 L 132 158 L 118 158 L 122 138 L 96 138 L 106 162 Z',
  },
};

function WheelSvg({
  cx,
  cy,
  r,
  rimStyle,
  isNew,
  onClick,
  interactive,
  label,
}: {
  cx: number;
  cy: number;
  r: number;
  rimStyle: RimStyleId;
  isNew: boolean;
  onClick?: () => void;
  interactive?: boolean;
  label?: string;
}) {
  const tireColor = isNew ? '#14171c' : '#352f2a';
  const rimOuter = isNew ? r * 0.65 : r * 0.6;
  const rimColors = {
    steel: { fill: isNew ? '#b8c0cc' : '#7b736a', light: '#e2e8f0', spoke: isNew ? '#5b6370' : '#4a413b', center: '#1f242c' },
    sport: { fill: '#1e242e', light: '#4b5563', spoke: '#3a4352', center: '#f59e0b' },
    chrome: { fill: '#dce2ea', light: '#ffffff', spoke: '#8b95a5', center: '#191d24' },
    gold: { fill: '#d4a13c', light: '#fbe088', spoke: '#8a6219', center: '#16191f' },
  }[rimStyle];

  return (
    <g
      onClick={onClick}
      className={interactive ? 'cursor-pointer transition-transform duration-150 hover:opacity-95' : undefined}
      role={interactive ? 'button' : undefined}
      aria-label={label}
    >
      {/* Deep recessed wheel well shadow */}
      <circle cx={cx} cy={cy - 3} r={r + 10} fill="#040507" />
      <circle cx={cx} cy={cy - 2} r={r + 6} fill="#090c11" />
      {/* Subtle wheel arch lip highlight */}
      <path
        d={`M ${cx - r - 8} ${cy - 4} A ${r + 8} ${r + 8} 0 0 1 ${cx + r + 8} ${cy - 4}`}
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      {/* Rubber tire with outer tread ring */}
      <circle cx={cx} cy={cy} r={r} fill={tireColor} stroke="#090b0f" strokeWidth="2.5" />
      <circle
        cx={cx}
        cy={cy}
        r={r - 2}
        fill="none"
        stroke={isNew ? '#262c36' : '#463d35'}
        strokeWidth="3.5"
        strokeDasharray="6 4"
        opacity="0.8"
      />
      {/* Tire sidewall molded rib & subtle shine */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.83}
        fill="none"
        stroke={isNew ? '#2d3440' : '#4b4139'}
        strokeWidth={isNew ? 2 : 1.5}
      />
      <path
        d={`M ${cx - r * 0.72} ${cy - r * 0.38} A ${r * 0.82} ${r * 0.82} 0 0 1 ${cx + r * 0.72} ${cy - r * 0.38}`}
        fill="none"
        stroke="rgba(255,255,255,0.11)"
        strokeWidth="2.2"
      />
      {/* Dark interior barrel behind spokes */}
      <circle cx={cx} cy={cy} r={rimOuter} fill="#0d1015" />
      {/* Cross-drilled brake rotor */}
      <circle cx={cx} cy={cy} r={rimOuter * 0.8} fill="#646d7a" stroke="#374151" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={rimOuter * 0.68} fill="none" stroke="#475569" strokeWidth="3.5" />
      {isNew &&
        [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={`rot_${deg}`}
            cx={cx + Math.cos((deg * Math.PI) / 180) * (rimOuter * 0.68)}
            cy={cy + Math.sin((deg * Math.PI) / 180) * (rimOuter * 0.68)}
            r={1.1}
            fill="#1f2937"
          />
        ))}
      {/* Performance brake caliper */}
      {isNew && (
        <path
          d={`M ${cx - rimOuter * 0.74} ${cy - 10} A ${rimOuter * 0.74} ${rimOuter * 0.74} 0 0 1 ${cx - rimOuter * 0.28} ${cy - rimOuter * 0.68} L ${cx - rimOuter * 0.14} ${cy - rimOuter * 0.42} A ${rimOuter * 0.45} ${rimOuter * 0.45} 0 0 0 ${cx - rimOuter * 0.44} ${cy - 4} Z`}
          fill={rimStyle === 'sport' || rimStyle === 'gold' ? '#dc2626' : '#4b5563'}
          stroke="#0f172a"
          strokeWidth="0.9"
        />
      )}
      {/* Rim outer metallic lip */}
      <circle
        cx={cx}
        cy={cy}
        r={rimOuter}
        fill={rimStyle === 'steel' ? rimColors.fill : 'none'}
        stroke={rimColors.fill}
        strokeWidth={rimStyle === 'steel' ? 3.5 : 5.5}
      />
      <circle
        cx={cx}
        cy={cy}
        r={rimOuter - (rimStyle === 'steel' ? 1.5 : 2)}
        fill="none"
        stroke={rimColors.light}
        strokeWidth="1.2"
        opacity="0.6"
      />
      {/* Spokes */}
      {rimStyle === 'steel' ? (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <circle
              key={deg}
              cx={cx + Math.cos((deg * Math.PI) / 180) * (rimOuter * 0.6)}
              cy={cy + Math.sin((deg * Math.PI) / 180) * (rimOuter * 0.6)}
              r={3.8}
              fill="#151920"
              stroke="#333942"
              strokeWidth="0.8"
            />
          ))}
        </>
      ) : (
        <>
          {(rimStyle === 'gold' ? [0, 36, 72, 108, 144, 180, 216, 252, 288, 324] : [0, 72, 144, 216, 288]).map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x2 = cx + Math.cos(rad) * (rimOuter - 2);
            const y2 = cy + Math.sin(rad) * (rimOuter - 2);
            return (
              <g key={deg}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke="#0b0e13"
                  strokeWidth={rimStyle === 'gold' ? 5.2 : 8.8}
                  strokeLinecap="round"
                  opacity="0.5"
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke={rimColors.fill}
                  strokeWidth={rimStyle === 'gold' ? 3.6 : 6.8}
                  strokeLinecap="round"
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + Math.cos(rad) * (rimOuter - 4)}
                  y2={cy + Math.sin(rad) * (rimOuter - 4)}
                  stroke={rimColors.light}
                  strokeWidth={rimStyle === 'gold' ? 1.1 : 1.8}
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </g>
            );
          })}
        </>
      )}
      {/* Hub cap & 5 metallic lug nuts */}
      <circle cx={cx} cy={cy} r={rimOuter * 0.31} fill={rimColors.center} stroke={rimColors.fill} strokeWidth="2" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={`lug_${deg}`}
          cx={cx + Math.cos((deg * Math.PI) / 180) * (rimOuter * 0.2)}
          cy={cy + Math.sin((deg * Math.PI) / 180) * (rimOuter * 0.2)}
          r={1.5}
          fill="#d1d5db"
        />
      ))}
      <circle cx={cx} cy={cy} r={rimOuter * 0.11} fill={rimColors.fill} opacity="0.9" />
      {/* Contact compression glow/shadow at bottom tire edge */}
      <ellipse cx={cx} cy={cy + r - 1} rx={r * 0.55} ry={3.5} fill="rgba(0,0,0,0.68)" />
      {!isNew && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 4}
          fill="none"
          stroke="#ea580c"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          opacity={interactive ? 0.95 : 0}
        />
      )}
    </g>
  );
}

// Deterministic pseudo-random patches for consistent dirt & rust visuals
const DIRT_PATCHES = [
  { x: 185, y: 205, rx: 64, ry: 22 },
  { x: 315, y: 212, rx: 86, ry: 18 },
  { x: 475, y: 210, rx: 92, ry: 20 },
  { x: 635, y: 204, rx: 68, ry: 22 },
  { x: 390, y: 175, rx: 62, ry: 15 },
  { x: 260, y: 168, rx: 45, ry: 13 },
  { x: 560, y: 178, rx: 48, ry: 14 },
  { x: 135, y: 196, rx: 40, ry: 18 },
  { x: 680, y: 192, rx: 38, ry: 16 },
];

const RUST_PATCHES = [
  { x: 175, y: 192, rx: 28, ry: 15 },
  { x: 274, y: 210, rx: 30, ry: 12 },
  { x: 412, y: 216, rx: 36, ry: 11 },
  { x: 545, y: 204, rx: 26, ry: 14 },
  { x: 654, y: 190, rx: 24, ry: 13 },
  { x: 326, y: 116, rx: 26, ry: 9 },
  { x: 492, y: 122, rx: 22, ry: 9 },
  { x: 132, y: 180, rx: 22, ry: 12 },
];

interface CarVisualProps {
  car: CarInstance;
  className?: string;
  showShineSweep?: boolean;
  hideStaticDirtRust?: boolean;
  showDentsOverlay?: boolean;
  activeTireMode?: boolean;
  onDentClick?: (dentId: string) => void;
  onTireClick?: (tireId: 'rear' | 'front') => void;
  overrideColorId?: string;
  disableShadow?: boolean;
  showBeforeMode?: boolean;
  lightsOn?: boolean;
}

export function CarVisual({
  car,
  className = '',
  showShineSweep = false,
  hideStaticDirtRust = false,
  showDentsOverlay = false,
  activeTireMode = false,
  onDentClick,
  onTireClick,
  overrideColorId,
  disableShadow = false,
  showBeforeMode = false,
  lightsOn = false,
}: CarVisualProps) {
  const geo = CAR_GEOMETRY[car.bodyType];
  const color = getPaintColor(
    showBeforeMode ? car.originalColorId : (overrideColorId ?? car.currentColorId),
  );
  const clipId = `car-clip-${car.uid}`;
  const gradId = `car-grad-${car.uid}`;
  const glassGradId = `car-glass-${car.uid}`;
  const dirtAmount = showBeforeMode
    ? Math.max(0.75, car.initialDirt / 100)
    : Math.max(0, 1 - car.washProgress / 100);
  const rustAmount = showBeforeMode
    ? Math.max(0.72, car.initialRust / 100)
    : Math.max(0, 1 - car.rustProgress / 100);
  const polishGloss = showBeforeMode ? 0 : car.polishProgress / 100;
  const paintFresh = showBeforeMode ? 0 : car.paintProgress / 100;

  const tuning = showBeforeMode
    ? { tint: 'none' as const, spoiler: 'none' as const, headlights: 'standard' as const, exhaust: 'stock' as const }
    : (car.tuning ?? { tint: 'none' as const, spoiler: 'none' as const, headlights: 'standard' as const, exhaust: 'stock' as const });

  const weapons = showBeforeMode
    ? { ram: 'none' as const, weapon: 'none' as const, armor: 'none' as const }
    : (car.weapons ?? { ram: 'none' as const, weapon: 'none' as const, armor: 'none' as const });

  // Faded tone when not yet painted
  const fadeOpacity = showBeforeMode
    ? 0.28
    : car.hasCustomPaint
      ? 0
      : Math.max(0, (1 - paintFresh) * 0.28);

  const glassOpacity =
    tuning.tint === 'dark' ? 0.99 : tuning.tint === 'light' ? 0.95 : 0.86;
  const glassTopColor =
    tuning.tint === 'dark' ? '#04060a' : tuning.tint === 'light' ? '#101622' : '#1e293b';
  const glassMidColor =
    tuning.tint === 'dark' ? '#020305' : tuning.tint === 'light' ? '#0a0f18' : '#0f172a';

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
      className={`select-none overflow-visible ${className}`}
      role="img"
      aria-label={`${car.name} (${car.year})`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={geo.bodyPath} />
        </clipPath>
        {/* Multi-stop PBR-style metallic clearcoat paint gradient */}
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color.light} />
          <stop offset="22%" stopColor={color.hex} />
          <stop offset="46%" stopColor={color.light} stopOpacity="1" />
          <stop offset="52%" stopColor={color.hex} />
          <stop offset="82%" stopColor={color.dark} />
          <stop offset="94%" stopColor="#121418" />
          <stop offset="100%" stopColor={color.dark} />
        </linearGradient>
        {/* Specular roof & hood rim reflection */}
        <linearGradient id={`top-spec-${car.uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="30%" stopColor="#ffffff" stopOpacity={0.22 + polishGloss * 0.35} />
          <stop offset="55%" stopColor="#e0f2fe" stopOpacity={0.14 + polishGloss * 0.28} />
          <stop offset="80%" stopColor="#ffffff" stopOpacity={0.26 + polishGloss * 0.34} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={glassGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" stopOpacity={Math.max(0.45, glassOpacity * 0.7)} />
          <stop offset="16%" stopColor={glassTopColor} stopOpacity={glassOpacity} />
          <stop offset="58%" stopColor={glassMidColor} stopOpacity={glassOpacity} />
          <stop offset="100%" stopColor="#020617" stopOpacity={Math.min(1, glassOpacity + 0.06)} />
        </linearGradient>
        <linearGradient id={`sheen-${car.uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={0.22 + polishGloss * 0.44} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        {/* Brushed steel gradient for armor/rams/weapons */}
        <linearGradient id={`steel-${car.uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="40%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        {/* Realistic headlight volumetric beam gradient */}
        <linearGradient id={`beam-${car.uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop
            offset="0%"
            stopColor={
              tuning.headlights === 'xenon'
                ? '#7dd3fc'
                : tuning.headlights === 'led'
                  ? '#ffffff'
                  : '#fef08a'
            }
            stopOpacity="0.52"
          />
          <stop
            offset="100%"
            stopColor={
              tuning.headlights === 'xenon'
                ? '#38bdf8'
                : tuning.headlights === 'led'
                  ? '#f8fafc'
                  : '#fbbf24'
            }
            stopOpacity="0"
          />
        </linearGradient>
        {/* Organic rough corrosion/mud displacement filter */}
        <filter id={`grunge-${car.uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="11" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id={`shadow-ao-${car.uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.82" />
          <stop offset="55%" stopColor="#000000" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Multi-layered grounded contact shadow + ambient occlusion */}
      {!disableShadow && (
        <g>
          <ellipse cx="412" cy="285" rx="358" ry="26" fill={`url(#shadow-ao-${car.uid})`} />
          <ellipse cx="412" cy="283" rx="292" ry="11" fill="rgba(0,0,0,0.68)" />
          {/* Subtle floor paint reflection bounce */}
          <ellipse cx="412" cy="296" rx="235" ry="9" fill={color.hex} opacity={0.12 + polishGloss * 0.14} />
        </g>
      )}

      {/* Exhaust Pipe (Rear under-bumper) */}
      {tuning.exhaust !== 'stock' && (
        <g>
          <rect
            x={geo.rearBumper.x - 10}
            y={geo.rearBumper.y + geo.rearBumper.h - 2}
            width="24"
            height={tuning.exhaust === 'dual' ? 6 : 8}
            rx="2"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="1"
          />
          {tuning.exhaust === 'dual' && (
            <rect
              x={geo.rearBumper.x - 12}
              y={geo.rearBumper.y + geo.rearBumper.h + 5}
              width="22"
              height="6"
              rx="2"
              fill="#e2e8f0"
              stroke="#334155"
              strokeWidth="1"
            />
          )}
          <circle
            cx={geo.rearBumper.x - 16}
            cy={geo.rearBumper.y + geo.rearBumper.h + 4}
            r="6"
            fill="#cbd5e1"
            opacity="0.35"
            className="animate-exhaust"
          />
        </g>
      )}

      {/* Spoiler (rear) if model has one OR tuning spoiler installed */}
      {(geo.spoilerPath || tuning.spoiler === 'sport') && (
        <path
          d={geo.spoilerPath ?? `M ${geo.rearBumper.x + 28} 166 L ${geo.rearBumper.x + 14} 138 L ${geo.rearBumper.x + 56} 140 L ${geo.rearBumper.x + 52} 164 Z`}
          fill={tuning.spoiler === 'sport' && !geo.spoilerPath ? '#181d24' : color.dark}
          stroke="#0f1318"
          strokeWidth="2"
        />
      )}

      {/* Main car body silhouette */}
      <g clipPath={`url(#${clipId})`}>
        <path d={geo.bodyPath} fill={`url(#${gradId})`} />

        {/* Subtle matte fade haze before repaint */}
        {fadeOpacity > 0.01 && (
          <rect x="0" y="60" width="800" height="200" fill="#a89f8d" opacity={fadeOpacity} />
        )}

        {/* Crisp automotive clearcoat shoulder/horizon reflection */}
        <path
          d="M 40 166 L 760 166 L 760 184 Q 410 174 40 183 Z"
          fill="#ffffff"
          opacity={0.14 + polishGloss * 0.24}
        />
        <path
          d="M 40 183 Q 410 174 760 184 L 760 198 Q 410 191 40 198 Z"
          fill="#0b1016"
          opacity={0.24 + (1 - polishGloss) * 0.08}
        />
        {/* Warm asphalt / concrete floor bounce reflection along lower doors */}
        <rect
          x="40"
          y="206"
          width="720"
          height="14"
          fill="#d6d3d1"
          opacity={0.07 + polishGloss * 0.12}
        />
        {/* Top roof & hood studio lamp highlight ribbon */}
        <rect
          x="70"
          y="96"
          width="680"
          height="18"
          fill={`url(#top-spec-${car.uid})`}
        />

        {/* Lower rocker panel ambient occlusion shadow */}
        <rect x="40" y="218" width="720" height="24" fill="#000000" opacity="0.42" />

        {/* Chrome waist trim if retro car */}
        {geo.chromeTrimY && (
          <g>
            <line
              x1="50"
              y1={geo.chromeTrimY + 1.5}
              x2="755"
              y2={geo.chromeTrimY + 1.5}
              stroke="#0f172a"
              strokeWidth="2.5"
              opacity="0.65"
            />
            <line
              x1="50"
              y1={geo.chromeTrimY}
              x2="755"
              y2={geo.chromeTrimY}
              stroke="#f1f5f9"
              strokeWidth="2.2"
              opacity={0.55 + polishGloss * 0.42}
            />
          </g>
        )}

        {/* Clearcoat animated sheen sweep when polished */}
        {(showShineSweep || polishGloss >= 0.7) && (
          <g className="animate-glint-sweep" style={{ transformOrigin: '400px 180px' }}>
            <rect
              x="160"
              y="60"
              width="120"
              height="200"
              fill={`url(#sheen-${car.uid})`}
            />
          </g>
        )}

        {/* Static Rust patches with organic jagged corrosion texture */}
        {!hideStaticDirtRust && rustAmount > 0.05 && (
          <g opacity={Math.min(0.95, rustAmount * 1.15)} filter={`url(#grunge-${car.uid})`}>
            {RUST_PATCHES.map((p, i) => (
              <g key={`rust_${i}`}>
                <ellipse
                  cx={p.x}
                  cy={p.y}
                  rx={p.rx * (0.7 + rustAmount * 0.48)}
                  ry={p.ry * (0.7 + rustAmount * 0.48)}
                  fill={i % 2 === 0 ? '#6b2410' : '#852e12'}
                  opacity={0.86}
                />
                <ellipse
                  cx={p.x + 3}
                  cy={p.y + 1}
                  rx={p.rx * 0.48 * rustAmount}
                  ry={p.ry * 0.42 * rustAmount}
                  fill="#b45309"
                  opacity={0.62}
                />
              </g>
            ))}
          </g>
        )}

        {/* Static Dirt/Mud splatters with realistic organic edges */}
        {!hideStaticDirtRust && dirtAmount > 0.05 && (
          <g opacity={Math.min(0.9, dirtAmount * 0.96)} filter={`url(#grunge-${car.uid})`}>
            {DIRT_PATCHES.map((p, i) => (
              <ellipse
                key={`dirt_${i}`}
                cx={p.x}
                cy={p.y}
                rx={p.rx * (0.72 + dirtAmount * 0.42)}
                ry={p.ry * (0.72 + dirtAmount * 0.42)}
                fill={i % 2 === 0 ? '#423325' : '#2e241b'}
                opacity={0.84}
              />
            ))}
          </g>
        )}
      </g>

      {/* Body outline */}
      <path
        d={geo.bodyPath}
        fill="none"
        stroke="rgba(10, 14, 20, 0.85)"
        strokeWidth="2.5"
      />

      {/* Subtle interior seat headrests & steering wheel silhouette inside glass */}
      {tuning.tint !== 'dark' && (
        <g opacity={tuning.tint === 'light' ? 0.25 : 0.45} pointerEvents="none">
          <rect x="330" y="130" width="22" height="32" rx="6" fill="#090c12" />
          <rect x="444" y="128" width="22" height="34" rx="6" fill="#090c12" />
          <line x1="510" y1="158" x2="528" y2="140" stroke="#090c12" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* Windows */}
      {geo.windowPaths.map((d, i) => (
        <g key={`win_${i}`}>
          <path d={d} fill={`url(#${glassGradId})`} stroke="#0f141c" strokeWidth="2.8" />
          <path
            d={d}
            fill="none"
            stroke="rgba(255,255,255,0.26)"
            strokeWidth="1.4"
          />
        </g>
      ))}

      {/* Diagonal softbox light reflection inside glass */}
      <g opacity={0.18 + polishGloss * 0.16} pointerEvents="none">
        <path d="M 290 108 L 328 108 L 288 158 L 250 158 Z" fill="#f1f5f9" />
        <path d="M 340 108 L 352 108 L 312 158 L 300 158 Z" fill="#e2e8f0" opacity="0.65" />
        <path d="M 432 108 L 478 108 L 434 158 L 392 158 Z" fill="#f1f5f9" />
      </g>

      {/* Door seams */}
      {geo.doorLines.map((d, i) => (
        <path
          key={`door_${i}`}
          d={d}
          fill="none"
          stroke="rgba(0,0,0,0.42)"
          strokeWidth="1.6"
        />
      ))}

      {/* Door handles */}
      {geo.handlePositions.map((pos, i) => (
        <rect
          key={`h_${i}`}
          x={pos.x}
          y={pos.y}
          width="24"
          height="5"
          rx="2.5"
          fill={car.rimStyle === 'chrome' || car.rimStyle === 'gold' ? '#e2e8f0' : '#181d24'}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.8"
        />
      ))}

      {/* Side mirror */}
      <rect
        x={geo.mirrorPos.x}
        y={geo.mirrorPos.y}
        width="22"
        height="13"
        rx="4"
        fill={color.dark}
        stroke="#0e1217"
        strokeWidth="1.5"
      />

      {/* Headlight */}
      <rect
        x={geo.headlight.x}
        y={geo.headlight.y}
        width={geo.headlight.w}
        height={geo.headlight.h}
        rx="3"
        fill={
          tuning.headlights === 'xenon'
            ? '#bae6fd'
            : tuning.headlights === 'led'
              ? '#f8fafc'
              : car.engineParts.every((p) => p.fixed) && !showBeforeMode
                ? '#fef3c7'
                : '#d6d3d1'
        }
        stroke="#1c2026"
        strokeWidth="1.5"
      />
      {/* Realistic volumetric headlight beam cone */}
      {(lightsOn || tuning.headlights !== 'standard' || (car.engineParts.every((p) => p.fixed) && !showBeforeMode)) && (
        <g pointerEvents="none">
          {lightsOn && (
            <path
              d={`M ${geo.headlight.x + geo.headlight.w} ${geo.headlight.y} L 850 ${geo.headlight.y - 44} L 850 ${geo.headlight.y + geo.headlight.h + 62} L ${geo.headlight.x + geo.headlight.w} ${geo.headlight.y + geo.headlight.h} Z`}
              fill={`url(#beam-${car.uid})`}
            />
          )}
          <ellipse
            cx={geo.headlight.x + geo.headlight.w + 18}
            cy={geo.headlight.y + geo.headlight.h / 2}
            rx={tuning.headlights === 'standard' ? 34 : 54}
            ry={tuning.headlights === 'standard' ? 14 : 22}
            fill={
              tuning.headlights === 'xenon'
                ? '#7dd3fc'
                : tuning.headlights === 'led'
                  ? '#ffffff'
                  : '#fde68a'
            }
            opacity={lightsOn ? 0.58 : tuning.headlights === 'standard' ? 0.2 : 0.34}
          />
        </g>
      )}

      {/* Taillight */}
      <rect
        x={geo.taillight.x}
        y={geo.taillight.y}
        width={geo.taillight.w}
        height={geo.taillight.h}
        rx="3"
        fill="#dc2626"
        stroke="#450a0a"
        strokeWidth="1.5"
      />

      {/* Bumpers */}
      <rect
        x={geo.frontBumper.x}
        y={geo.frontBumper.y}
        width={geo.frontBumper.w}
        height={geo.frontBumper.h}
        rx="5"
        fill="#232830"
        stroke="#4b5563"
        strokeWidth="1"
      />
      <rect
        x={geo.rearBumper.x}
        y={geo.rearBumper.y}
        width={geo.rearBumper.w}
        height={geo.rearBumper.h}
        rx="5"
        fill="#232830"
        stroke="#4b5563"
        strokeWidth="1"
      />

      {/* Dents */}
      {car.dents
        .filter((d) => showBeforeMode || !d.fixed)
        .map((dent) => {
          const cx = (dent.x / 100) * VIEWBOX_W;
          const cy = (dent.y / 100) * VIEWBOX_H;
          return (
            <g
              key={dent.id}
              onClick={onDentClick && !showBeforeMode ? () => onDentClick(dent.id) : undefined}
              className={showDentsOverlay && !showBeforeMode ? 'cursor-pointer' : undefined}
            >
              {/* Metallic dent crease shadow */}
              <ellipse
                cx={cx}
                cy={cy}
                rx={dent.radius * 0.9}
                ry={dent.radius * 0.62}
                fill="rgba(0,0,0,0.42)"
              />
              <ellipse
                cx={cx - 4}
                cy={cy - 3}
                rx={dent.radius * 0.55}
                ry={dent.radius * 0.34}
                fill="rgba(255,255,255,0.16)"
              />
              <path
                d={`M ${cx - 10} ${cy - 4} Q ${cx} ${cy + 6} ${cx + 12} ${cy - 2}`}
                fill="none"
                stroke="rgba(0,0,0,0.55)"
                strokeWidth="2"
              />
              {/* Interactive hammer target ring when Dents tool is active */}
              {showDentsOverlay && !showBeforeMode && (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={dent.radius + 7}
                    fill="rgba(245,158,11,0.16)"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx={cx} cy={cy} r="5" fill="#fbbf24" />
                </>
              )}
            </g>
          );
        })}

      {/* Riveted Side Armor Plating */}
      {weapons.armor !== 'none' && (
        <g pointerEvents="none">
          {/* Lower armored skirt & side plate with brushed steel shading */}
          <rect
            x={geo.rearWheel.cx + geo.rearWheel.r + 6}
            y="182"
            width={Math.max(80, geo.frontWheel.cx - geo.frontWheel.r - geo.rearWheel.cx - geo.rearWheel.r - 12)}
            height={weapons.armor === 'heavy' ? 40 : 28}
            rx="3"
            fill={`url(#steel-${car.uid})`}
            stroke="#0b0f14"
            strokeWidth="2.2"
            opacity="0.98"
          />
          <line
            x1={geo.rearWheel.cx + geo.rearWheel.r + 8}
            y1="184"
            x2={geo.frontWheel.cx - geo.frontWheel.r - 8}
            y2="184"
            stroke="rgba(226,232,240,0.4)"
            strokeWidth="1.2"
          />
          {/* Steel rivets */}
          {[0.12, 0.3, 0.5, 0.7, 0.88].map((t, i) => {
            const xStart = geo.rearWheel.cx + geo.rearWheel.r + 6;
            const span = Math.max(80, geo.frontWheel.cx - geo.frontWheel.r - geo.rearWheel.cx - geo.rearWheel.r - 12);
            return (
              <circle
                key={`rivet_${i}`}
                cx={xStart + span * t}
                cy="190"
                r="2.4"
                fill="#cbd5e1"
              />
            );
          })}
          {/* Heavy armor window cage bars */}
          {weapons.armor === 'heavy' && (
            <g stroke="#1e293b" strokeWidth="3.5" opacity="0.88">
              <line x1="275" y1="108" x2="275" y2="158" />
              <line x1="325" y1="108" x2="325" y2="158" />
              <line x1="445" y1="108" x2="445" y2="158" />
              <line x1="495" y1="108" x2="495" y2="158" />
              <line x1="252" y1="133" x2="545" y2="133" strokeWidth="2.5" />
            </g>
          )}
        </g>
      )}

      {/* Front Spiked Ram / Armored Plow */}
      {weapons.ram === 'spikes' && (
        <g pointerEvents="none">
          <rect
            x={geo.frontBumper.x + geo.frontBumper.w - 4}
            y={geo.frontBumper.y - 26}
            width="11"
            height="46"
            rx="2"
            fill="#334155"
            stroke="#0f172a"
            strokeWidth="2"
          />
          {[0, 12, 24, 36].map((off) => (
            <polygon
              key={`spk_${off}`}
              points={`${geo.frontBumper.x + geo.frontBumper.w + 6},${geo.frontBumper.y - 24 + off} ${geo.frontBumper.x + geo.frontBumper.w + 26},${geo.frontBumper.y - 19 + off} ${geo.frontBumper.x + geo.frontBumper.w + 6},${geo.frontBumper.y - 14 + off}`}
              fill="#cbd5e1"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
          ))}
        </g>
      )}

      {weapons.ram === 'plow' && (
        <g pointerEvents="none">
          <path
            d={`M ${geo.frontBumper.x + geo.frontBumper.w - 4} ${geo.frontBumper.y - 44} L ${geo.frontBumper.x + geo.frontBumper.w + 26} ${geo.frontBumper.y - 20} L ${geo.frontBumper.x + geo.frontBumper.w + 46} ${geo.frontBumper.y + 24} L ${geo.frontBumper.x + geo.frontBumper.w - 8} ${geo.frontBumper.y + 24} Z`}
            fill="#374151"
            stroke="#111827"
            strokeWidth="2.5"
          />
          {/* Hazard stripes */}
          <line
            x1={geo.frontBumper.x + geo.frontBumper.w + 6}
            y1={geo.frontBumper.y - 12}
            x2={geo.frontBumper.x + geo.frontBumper.w + 22}
            y2={geo.frontBumper.y + 18}
            stroke="#f59e0b"
            strokeWidth="5"
          />
          <line
            x1={geo.frontBumper.x + geo.frontBumper.w + 18}
            y1={geo.frontBumper.y - 14}
            x2={geo.frontBumper.x + geo.frontBumper.w + 35}
            y2={geo.frontBumper.y + 18}
            stroke="#f59e0b"
            strokeWidth="5"
          />
        </g>
      )}

      {/* Roof-Mounted Turret Weapon */}
      {weapons.weapon !== 'none' && (
        <g transform="translate(390, 96)" pointerEvents="none">
          {/* Turret mount base */}
          <rect x="-24" y="-8" width="48" height="11" rx="3" fill="#1e293b" stroke="#0b0f14" strokeWidth="1.5" />
          <path d="M -14 -8 L -8 -28 L 12 -28 L 18 -8 Z" fill="#334155" stroke="#0b0f14" strokeWidth="1.5" />

          {weapons.weapon === 'smg' && (
            <g transform="translate(4, -22)">
              <rect x="-14" y="-7" width="38" height="13" rx="2.5" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
              <rect x="24" y="-4" width="36" height="6" rx="1.5" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.2" />
              <rect x="-2" y="6" width="12" height="10" rx="2" fill="#92400e" />
            </g>
          )}

          {weapons.weapon === 'minigun' && (
            <g transform="translate(4, -24)">
              <rect x="-20" y="-10" width="42" height="18" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1.8" />
              <rect x="22" y="-8" width="52" height="4" rx="1" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
              <rect x="22" y="-2" width="54" height="4" rx="1" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />
              <rect x="22" y="4" width="52" height="4" rx="1" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
              <rect x="52" y="-10" width="7" height="20" rx="1.5" fill="#f59e0b" />
              <rect x="-14" y="8" width="18" height="10" rx="2" fill="#b45309" />
            </g>
          )}

          {weapons.weapon === 'rocket' && (
            <g transform="translate(0, -28)">
              <rect x="-26" y="-16" width="66" height="26" rx="4" fill="#3f4a3c" stroke="#0f172a" strokeWidth="2" />
              <rect x="-26" y="-16" width="66" height="7" fill="#5b6b57" opacity="0.65" />
              <circle cx="40" cy="-7" r="4.5" fill="#dc2626" />
              <circle cx="40" cy="4" r="4.5" fill="#dc2626" />
              <rect x="8" y="-18" width="12" height="30" fill="#f59e0b" opacity="0.85" />
            </g>
          )}
        </g>
      )}

      {/* Rear & Front Wheels */}
      <WheelSvg
        cx={geo.rearWheel.cx}
        cy={geo.rearWheel.cy}
        r={geo.rearWheel.r}
        rimStyle={showBeforeMode ? 'steel' : car.rimStyle}
        isNew={showBeforeMode ? false : (car.tires.find((t) => t.id === 'rear')?.replaced ?? false)}
        interactive={activeTireMode && !showBeforeMode}
        onClick={activeTireMode && !showBeforeMode && onTireClick ? () => onTireClick('rear') : undefined}
        label="Orqa balonni almashtirish"
      />
      <WheelSvg
        cx={geo.frontWheel.cx}
        cy={geo.frontWheel.cy}
        r={geo.frontWheel.r}
        rimStyle={showBeforeMode ? 'steel' : car.rimStyle}
        isNew={showBeforeMode ? false : (car.tires.find((t) => t.id === 'front')?.replaced ?? false)}
        interactive={activeTireMode && !showBeforeMode}
        onClick={activeTireMode && !showBeforeMode && onTireClick ? () => onTireClick('front') : undefined}
        label="Old balonni almashtirish"
      />
    </svg>
  );
}
