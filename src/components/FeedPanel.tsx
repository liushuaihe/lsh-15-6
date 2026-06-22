import { useState } from 'react';
import { Flame, Snowflake, Sparkles } from 'lucide-react';
import type { AttributeType } from '../types/pet';
import { FEED_CONFIGS } from '../utils/feedEngine';
import { usePetStore } from '../store/petStore';
import { getDailyFeedRemaining } from '../utils/feedEngine';

const ATTR_ICONS = {
  fire: Flame,
  ice: Snowflake,
  psy: Sparkles,
};

const ATTR_STYLES = {
  fire: {
    gradient: 'from-fire-400/20 via-fire-500/10 to-fire-600/20',
    border: 'border-fire-400/40',
    hoverBorder: 'hover:border-fire-400',
    glow: 'hover:shadow-[0_0_30px_rgba(255,107,53,0.3)]',
    text: 'text-fire-400',
    textGlow: 'hover:text-glow-fire',
    ring: 'ring-fire-400/30',
    iconGlow: 'drop-shadow-[0_0_6px_rgba(255,107,53,0.7)]',
  },
  ice: {
    gradient: 'from-ice-400/20 via-ice-500/10 to-ice-600/20',
    border: 'border-ice-400/40',
    hoverBorder: 'hover:border-ice-400',
    glow: 'hover:shadow-[0_0_30px_rgba(0,240,255,0.3)]',
    text: 'text-ice-400',
    textGlow: 'hover:text-glow-ice',
    ring: 'ring-ice-400/30',
    iconGlow: 'drop-shadow-[0_0_6px_rgba(0,240,255,0.7)]',
  },
  psy: {
    gradient: 'from-psy-400/20 via-psy-500/10 to-psy-600/20',
    border: 'border-psy-400/40',
    hoverBorder: 'hover:border-psy-400',
    glow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]',
    text: 'text-psy-400',
    textGlow: 'hover:text-glow-psy',
    ring: 'ring-psy-400/30',
    iconGlow: 'drop-shadow-[0_0_6px_rgba(168,85,247,0.7)]',
  },
};

function FeedCard({ attr }: { attr: AttributeType }) {
  const { pet, feed } = usePetStore();
  const [isPressed, setIsPressed] = useState(false);
  const config = FEED_CONFIGS[attr];
  const style = ATTR_STYLES[attr];
  const Icon = ATTR_ICONS[attr];
  const remaining = getDailyFeedRemaining(pet);
  const disabled = remaining <= 0;
  const perAttrRemaining = Math.ceil(remaining / 3);

  const handleClick = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 150);
    feed(attr, e.clientX, e.clientY);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        relative flex flex-col items-center justify-center p-5 rounded-2xl
        bg-gradient-to-br ${style.gradient}
        backdrop-blur-md border ${style.border}
        transition-all duration-300 ease-out
        ${!disabled ? `glass-card-hover ${style.hoverBorder} ${style.glow} cursor-pointer` : 'opacity-40 cursor-not-allowed grayscale'}
        ${isPressed ? 'scale-95' : 'scale-100'}
        min-w-[140px] md:min-w-[160px]
      `}
    >
      {perAttrRemaining > 0 && !disabled && (
        <div className={`absolute -top-2 -right-2 w-7 h-7 rounded-full bg-cosmic-800 border ${style.border} flex items-center justify-center font-mono text-xs font-bold ${style.text} ring-2 ${style.ring}`}>
          {perAttrRemaining}
        </div>
      )}

      <div className={`mb-3 ${!disabled ? style.iconGlow : ''} transition-all duration-300`}>
        <Icon size={36} strokeWidth={1.5} className={style.text} />
      </div>

      <p className={`font-display font-bold text-base ${style.text} ${!disabled ? style.textGlow : ''}`}>
        {config.name}
      </p>

      <div className="mt-2 flex flex-col items-center gap-0.5">
        <p className="font-mono text-xs text-white/50">
          饱食 +{config.satietyGain} · 变异 ×{config.mutationFactor}
        </p>
      </div>
    </button>
  );
}

export function FeedPanel() {
  const { pet } = usePetStore();
  const remaining = getDailyFeedRemaining(pet);

  return (
    <div className="glass-card rounded-3xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-neon-cyan tracking-widest text-sm">
          ⚗️ 基因饲料实验室
        </h3>
        <div className={`px-3 py-1 rounded-full font-mono text-xs font-bold ${
          remaining > 0 ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'
        }`}>
          今日剩余 {remaining} / 9
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center sm:items-stretch">
        <FeedCard attr="fire" />
        <FeedCard attr="ice" />
        <FeedCard attr="psy" />
      </div>

      <p className="mt-4 text-center font-mono text-xs text-white/40">
        每日0点重置投喂次数 · 持续投喂同属性饲料可促进显性基因表达
      </p>
    </div>
  );
}
