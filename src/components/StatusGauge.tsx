import { usePetStore } from '../store/petStore';
import { getAttributeColors } from './PetSVG';
import { EVOLUTION_MUTATION_THRESHOLD, STAGE_NAMES } from '../utils/feedEngine';
import { Activity, Zap, Clock, AlertTriangle } from 'lucide-react';

function RingProgress({
  value,
  max,
  size = 120,
  strokeWidth = 10,
  color,
  bgColor = 'rgba(255,255,255,0.1)',
  label,
  sublabel,
  isDashed = false,
  icon,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  bgColor?: string;
  label: string;
  sublabel?: string;
  isDashed?: boolean;
  icon?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = Math.min(value / max, 1);
  const offset = circumference - progress * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="ring-progress">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={bgColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={isDashed ? '6 4' : undefined}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: `drop-shadow(0 0 6px ${color})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {icon && <div className="mb-1" style={{ color }}>{icon}</div>}
          <span className="font-display font-bold text-2xl" style={{ color, textShadow: `0 0 10px ${color}80` }}>
            {value.toFixed(0)}
          </span>
          <span className="font-mono text-xs text-white/50">/ {max}</span>
        </div>
      </div>
      <p className="mt-2 font-display text-sm text-white/80 tracking-wider">{label}</p>
      {sublabel && <p className="font-mono text-xs text-white/50 mt-0.5">{sublabel}</p>}
    </div>
  );
}

export function StatusGauge() {
  const { pet } = usePetStore();
  const colors = getAttributeColors(pet.dominantAttribute);
  const isDanger = pet.satiety < 20;
  const evolutionThreshold = (pet.stage + 1) * EVOLUTION_MUTATION_THRESHOLD;
  const evolutionProgress = pet.stage >= 4 ? 100 : Math.min((pet.mutation / evolutionThreshold) * 100, 100);

  const totalExp = pet.fireExp + pet.iceExp + pet.psyExp;
  const firePct = totalExp > 0 ? (pet.fireExp / totalExp) * 100 : 33.33;
  const icePct = totalExp > 0 ? (pet.iceExp / totalExp) * 100 : 33.33;
  const psyPct = totalExp > 0 ? (pet.psyExp / totalExp) * 100 : 33.33;

  return (
    <div className="glass-card rounded-3xl p-5 flex flex-col gap-5 h-full">
      <div>
        <h3 className="font-display font-bold text-neon-cyan tracking-widest text-sm mb-4 flex items-center gap-2">
          <Activity size={16} /> 生命体征监测
        </h3>

        <div className="flex justify-around items-center mb-5">
          <RingProgress
            value={pet.satiety}
            max={100}
            color={isDanger ? '#ef4444' : '#00f0ff'}
            label="饱食度"
            sublabel={isDanger ? '危险！' : pet.satiety < 50 ? '偏低' : '健康'}
            icon={isDanger ? <AlertTriangle size={14} /> : <Clock size={14} />}
          />
          <RingProgress
            value={pet.mutation}
            max={100}
            color={colors.primary}
            label="变异值"
            sublabel={pet.stage >= 4 ? '已达终极' : `距下一阶段 ${Math.max(0, evolutionThreshold - pet.mutation).toFixed(1)}`}
            isDashed
            icon={<Zap size={14} />}
          />
        </div>
      </div>

      <div>
        <h4 className="font-display text-xs text-white/60 tracking-wider mb-3">进化进度</h4>
        <div className="relative h-3 bg-white/5 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${evolutionProgress}%`,
              background: `linear-gradient(90deg, ${colors.secondary}, ${colors.accent})`,
              boxShadow: `0 0 15px ${colors.glow}`,
            }}
          />
          {pet.stage < 4 && (
            <div
              className="absolute top-0 h-full w-1 bg-white/80"
              style={{ left: `${evolutionProgress}%`, transform: 'translateX(-50%)' }}
            />
          )}
        </div>
        <div className="flex justify-between mt-2">
          <span className="font-mono text-xs text-white/50">{STAGE_NAMES[pet.stage]}</span>
          <span className="font-mono text-xs" style={{ color: colors.accent }}>
            {pet.stage >= 4 ? '✦ 究极 ✦' : `→ ${STAGE_NAMES[(pet.stage + 1) as 0 | 1 | 2 | 3 | 4]}`}
          </span>
        </div>
      </div>

      <div>
        <h4 className="font-display text-xs text-white/60 tracking-wider mb-3">基因属性分布</h4>
        <div className="flex h-4 rounded-full overflow-hidden gap-0.5 bg-white/5 p-0.5">
          <div
            className="h-full rounded-l-full transition-all duration-500"
            style={{
              width: `${firePct}%`,
              background: 'linear-gradient(90deg, #ff8c42, #ff6b35)',
              boxShadow: firePct > 20 ? '0 0 8px rgba(255,107,53,0.5)' : 'none',
            }}
          />
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${icePct}%`,
              background: 'linear-gradient(90deg, #67e8f9, #00f0ff)',
              boxShadow: icePct > 20 ? '0 0 8px rgba(0,240,255,0.5)' : 'none',
            }}
          />
          <div
            className="h-full rounded-r-full transition-all duration-500"
            style={{
              width: `${psyPct}%`,
              background: 'linear-gradient(90deg, #c084fc, #a855f7)',
              boxShadow: psyPct > 20 ? '0 0 8px rgba(168,85,247,0.5)' : 'none',
            }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs font-mono">
          <span className="text-fire-400">🔥 {pet.fireExp.toFixed(0)}</span>
          <span className="text-ice-400">❄️ {pet.iceExp.toFixed(0)}</span>
          <span className="text-psy-400">✨ {pet.psyExp.toFixed(0)}</span>
        </div>
      </div>
    </div>
  );
}
