import type { ToolId } from '../types/game';

export type MechanicOutfitId = 'navy' | 'amber' | 'crimson' | 'charcoal';

const OUTFIT_COLORS: Record<
  MechanicOutfitId,
  { suit: string; suitDark: string; accent: string; cap: string }
> = {
  navy: { suit: '#1e3a5f', suitDark: '#12243d', accent: '#f59e0b', cap: '#1e3a5f' },
  amber: { suit: '#a16207', suitDark: '#713f12', accent: '#fef08a', cap: '#1f2937' },
  crimson: { suit: '#881337', suitDark: '#4c0519', accent: '#f8fafc', cap: '#1f242c' },
  charcoal: { suit: '#272c35', suitDark: '#16191f', accent: '#10b981', cap: '#181c22' },
};

interface MechanicCharacterProps {
  /** Horizontal position across stage in percent (10..88) */
  xPct: number;
  facing: 'left' | 'right';
  activeTool: ToolId;
  isWorking: boolean;
  isWalking: boolean;
  paintHex?: string;
  outfit?: MechanicOutfitId;
  speech?: string | null;
  pose?: 'work' | 'proud';
}

export function MechanicCharacter({
  xPct,
  facing,
  activeTool,
  isWorking,
  isWalking,
  paintHex = '#b4232c',
  outfit = 'navy',
  speech = null,
  pose = 'work',
}: MechanicCharacterProps) {
  const colors = OUTFIT_COLORS[outfit];
  const flipX = facing === 'left' ? -1 : 1;

  return (
    <div
      style={{
        left: `${Math.max(10, Math.min(88, xPct))}%`,
        transition: isWalking ? 'left 0.22s linear' : 'left 0.14s ease-out',
      }}
      className="absolute bottom-[3%] sm:bottom-[5%] -translate-x-1/2 z-20 pointer-events-none select-none flex flex-col items-center"
    >
      {/* Speech Bubble in Uzbek */}
      {speech && (
        <div className="mb-1.5 px-3 py-1.5 rounded-lg bg-[#11151b]/95 border border-amber-400/50 text-[11px] sm:text-xs font-medium text-white whitespace-nowrap shadow-lg animate-soft-in">
          {speech}
        </div>
      )}

      {/* Articulated SVG Mechanic Character */}
      <svg
        viewBox="0 0 110 175"
        className="w-[74px] h-[116px] sm:w-[98px] sm:h-[154px] drop-shadow-[0_14px_18px_rgba(0,0,0,0.65)] overflow-visible"
        aria-label="Usta yordamchi"
      >
        {/* Ground shadow */}
        <ellipse cx="55" cy="166" rx="28" ry="7" fill="rgba(0,0,0,0.55)" />

        <g transform={`translate(55, 0) scale(${flipX}, 1) translate(-55, 0)`}>
          {/* Back Leg */}
          <g className={isWalking ? 'animate-leg-back' : ''} style={{ transformOrigin: '48px 110px' }}>
            <rect x="42" y="108" width="13" height="44" rx="5" fill={colors.suitDark} />
            <path d="M 38 148 L 58 148 Q 64 148 64 156 L 64 162 L 38 162 Z" fill="#181b20" />
          </g>

          {/* Front Leg */}
          <g className={isWalking ? 'animate-leg-front' : ''} style={{ transformOrigin: '60px 110px' }}>
            <rect x="54" y="108" width="13" height="44" rx="5" fill={colors.suit} />
            <path d="M 50 148 L 72 148 Q 77 148 77 156 L 77 162 L 50 162 Z" fill="#1f242c" />
          </g>

          {/* Torso / Jumpsuit */}
          <g className={isWorking && pose === 'work' ? 'animate-torso-bob' : ''} style={{ transformOrigin: '55px 108px' }}>
            <path
              d="M 36 68 Q 36 58 48 56 L 64 56 Q 74 58 74 68 L 72 114 L 38 114 Z"
              fill={colors.suit}
              stroke="#0c0f13"
              strokeWidth="1.5"
            />
            {/* Jumpsuit center zipper stripe */}
            <line x1="56" y1="58" x2="56" y2="112" stroke={colors.suitDark} strokeWidth="2" />
            {/* Amber chest pocket */}
            <rect x="60" y="70" width="9" height="8" rx="1.5" fill={colors.accent} />
            {/* Waist belt */}
            <rect x="38" y="96" width="34" height="6" rx="2" fill="#14181e" />
            <rect x="51" y="95" width="9" height="8" rx="1" fill="#cbd5e1" />
            {/* Back Arm */}
            <path
              d="M 39 66 L 28 92 L 36 96 L 46 72 Z"
              fill={colors.suitDark}
            />

            {/* Head */}
            <g className={isWorking && pose === 'work' ? 'animate-head-nod' : ''} style={{ transformOrigin: '55px 52px' }}>
              {/* Neck */}
              <rect x="49" y="47" width="12" height="11" rx="3" fill="#e0ab82" />
              {/* Face */}
              <circle cx="55" cy="36" r="15" fill="#e8b891" stroke="#c9936a" strokeWidth="1" />
              {/* Ear */}
              <circle cx="41" cy="37" r="4" fill="#e0ab82" />
              {/* Eyes & eyebrow */}
              <circle cx="60" cy="35" r="1.9" fill="#1e242c" />
              <circle cx="67" cy="35" r="1.6" fill="#1e242c" />
              <path d="M 57 30 L 63 30" stroke="#3b281c" strokeWidth="2" strokeLinecap="round" />
              {/* Friendly smile / mustache */}
              <path d="M 57 42 Q 62 46 67 42" fill="none" stroke="#593524" strokeWidth="2" strokeLinecap="round" />
              {/* Mechanic Cap */}
              <path
                d="M 39 30 Q 40 16 56 16 Q 71 16 72 30 Z"
                fill={colors.cap}
                stroke="#0c0f13"
                strokeWidth="1.2"
              />
              {/* Cap visor */}
              <path d="M 52 29 L 78 29 Q 81 31 76 33 L 50 32 Z" fill={colors.accent} />
            </g>

            {/* Front Arm + Active Tool */}
            {pose === 'proud' ? (
              <g>
                <path
                  d="M 67 66 L 86 58 L 88 67 L 70 76 Z"
                  fill={colors.suit}
                  stroke="#0c0f13"
                  strokeWidth="1"
                />
                {/* Hand + Thumbs up */}
                <circle cx="90" cy="60" r="6" fill="#e8b891" />
                <rect x="88" y="48" width="5" height="11" rx="2.5" fill="#e8b891" />
              </g>
            ) : (
              <g
                className={isWorking ? 'animate-arm-work' : ''}
                style={{ transformOrigin: '66px 66px' }}
              >
                {/* Upper & lower arm */}
                <path
                  d="M 65 65 L 86 80 L 94 74 L 98 81 L 84 91 L 61 74 Z"
                  fill={colors.suit}
                  stroke="#0c0f13"
                  strokeWidth="1"
                />
                {/* Glove / Hand */}
                <circle cx="96" cy="77" r="6" fill="#e8b891" />

                {/* Held Tool matching Active Tool */}
                {activeTool === 'wash' && (
                  <g transform="translate(94, 65)">
                    {/* Foam Power-Washer Wand & Sponge */}
                    <rect x="-2" y="6" width="16" height="5" rx="2" fill="#334155" />
                    <rect x="12" y="4" width="18" height="4" rx="1.5" fill="#cbd5e1" />
                    {isWorking && (
                      <path
                        d="M 30 6 L 56 -6 L 58 18 Z"
                        fill="#7dd3fc"
                        opacity="0.45"
                      />
                    )}
                    {/* Foam bubble tip */}
                    <circle cx="28" cy="4" r="4" fill="#e0f2fe" opacity={isWorking ? 0.9 : 0.4} />
                  </g>
                )}

                {activeTool === 'rust' && (
                  <g transform="translate(94, 66)">
                    {/* Angle Grinder */}
                    <rect x="0" y="2" width="18" height="9" rx="3" fill="#ea580c" stroke="#111" strokeWidth="1" />
                    <circle cx="20" cy="7" r="9" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
                    {isWorking && (
                      <circle cx="26" cy="7" r="5" fill="#fde047" opacity="0.85" />
                    )}
                  </g>
                )}

                {activeTool === 'dents' && (
                  <g transform="translate(92, 54)">
                    {/* Hammer */}
                    <rect x="4" y="4" width="4" height="24" rx="1.5" fill="#92400e" />
                    <rect x="-3" y="0" width="18" height="9" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="1" />
                  </g>
                )}

                {activeTool === 'paint' && (
                  <g transform="translate(94, 62)">
                    {/* Spray Paint Gun + Cup */}
                    <rect x="0" y="8" width="16" height="5" rx="2" fill="#cbd5e1" />
                    <rect x="6" y="-2" width="9" height="11" rx="2" fill={paintHex} stroke="#0f172a" strokeWidth="1" />
                    {isWorking && (
                      <path
                        d="M 16 10 L 48 -4 L 48 24 Z"
                        fill={paintHex}
                        opacity="0.4"
                      />
                    )}
                  </g>
                )}

                {activeTool === 'polish' && (
                  <g transform="translate(93, 64)">
                    {/* Orbital Polisher Buffer */}
                    <rect x="-2" y="2" width="14" height="8" rx="3" fill="#f59e0b" />
                    <ellipse cx="18" cy="6" rx="9" ry="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    {isWorking && (
                      <circle cx="22" cy="4" r="3" fill="#fef08a" opacity="0.95" />
                    )}
                  </g>
                )}

                {(activeTool === 'engine' || activeTool === 'tires' || activeTool === 'tuning') && (
                  <g transform="translate(93, 60)">
                    {/* Chrome Wrench */}
                    <rect x="3" y="6" width="5" height="20" rx="2" fill="#cbd5e1" transform="rotate(35 5 16)" />
                    <circle cx="13" cy="6" r="5" fill="#cbd5e1" />
                    <circle cx="15" cy="4" r="2.3" fill="#0e1115" />
                  </g>
                )}
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
