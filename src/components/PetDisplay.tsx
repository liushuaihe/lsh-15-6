import { useEffect, useState } from 'react';
import { usePetStore } from '../store/petStore';
import { getAttributeColors, PetStageSVG } from './PetSVG';
import { STAGE_NAMES } from '../utils/feedEngine';

interface FloatParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
}

export function PetDisplay() {
  const { pet, isEvolving, feedAnimations, removeFeedAnimation } = usePetStore();
  const colors = getAttributeColors(pet.dominantAttribute);
  const isDanger = pet.satiety < 20;
  const [particles, setParticles] = useState<FloatParticle[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newParticle: FloatParticle = {
        id: Date.now() + Math.random(),
        x: 20 + Math.random() * 60,
        y: 100,
        size: 2 + Math.random() * 6,
        color: colors.accent,
        duration: 4 + Math.random() * 3,
      };
      setParticles((prev) => [...prev.slice(-12), newParticle]);
    }, 800);

    return () => clearInterval(interval);
  }, [colors.accent]);

  useEffect(() => {
    if (feedAnimations.length > 0) {
      const timers = feedAnimations.map((anim) =>
        setTimeout(() => removeFeedAnimation(anim.id), 1200)
      );
      return () => timers.forEach(clearTimeout);
    }
  }, [feedAnimations, removeFeedAnimation]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div
        className="absolute inset-0 rounded-3xl opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 60%, ${colors.glow} 0%, transparent 60%)`,
        }}
      />

      <div
        className="absolute w-[85%] h-[85%] rounded-full opacity-50"
        style={{
          background: `radial-gradient(circle, ${colors.primary}20 0%, transparent 70%)`,
        }}
      />

      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${p.x}%`,
            bottom: `15%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
            animation: `floatUp ${p.duration}s ease-out forwards`,
            opacity: 0.6,
          }}
        />
      ))}

      <div
        className={`relative w-72 h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 transition-all duration-500 ${
          isDanger ? 'animate-danger-pulse rounded-full' : ''
        } ${isEvolving ? 'scale-110' : 'animate-breathe'}`}
      >
        {isEvolving && (
          <div className="absolute inset-0 rounded-full animate-ping opacity-75"
            style={{
              background: `radial-gradient(circle, ${colors.accent} 0%, transparent 70%)`,
            }}
          />
        )}
        {isEvolving && (
          <div className="absolute inset-0 rounded-full animate-pulse"
            style={{
              background: `radial-gradient(circle, white 0%, ${colors.accent}40 50%, transparent 70%)`,
            }}
          />
        )}

        <PetStageSVG stage={pet.stage} colors={colors} isDanger={isDanger} />
      </div>

      {feedAnimations.map((anim) => {
        const animColors = getAttributeColors(anim.type);
        return (
          <div
            key={anim.id}
            className="absolute pointer-events-none font-display font-bold text-xl animate-float-up"
            style={{
              left: '50%',
              top: '30%',
              transform: 'translateX(-50%)',
              color: animColors.accent,
              textShadow: `0 0 10px ${animColors.glow}`,
            }}
          >
            +{anim.value.toFixed(1)}
          </div>
        );
      })}

      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        <div className="glass-card rounded-xl px-4 py-2">
          <p className="font-display text-sm text-neon-cyan/80 tracking-wider">形态阶段</p>
          <p className="font-display font-bold text-lg" style={{ color: colors.accent, textShadow: `0 0 8px ${colors.glow}` }}>
            {STAGE_NAMES[pet.stage]}
          </p>
        </div>
        {pet.dominantAttribute && (
          <div className="glass-card rounded-xl px-4 py-2" style={{
            boxShadow: `0 0 15px ${colors.glow}, inset 0 1px 0 rgba(255,255,255,0.1)`,
          }}>
            <p className="font-display text-sm text-white/80 tracking-wider">显性属性</p>
            <p className="font-display font-bold text-lg" style={{ color: colors.accent, textShadow: `0 0 8px ${colors.glow}` }}>
              {pet.dominantAttribute === 'fire' ? '🔥 火焰' : pet.dominantAttribute === 'ice' ? '❄️ 冰霜' : '✨ 灵能'}
            </p>
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass-card rounded-full px-6 py-2 pointer-events-none">
        <p className="font-display text-white/90 tracking-widest text-sm">{pet.name}</p>
      </div>
    </div>
  );
}
